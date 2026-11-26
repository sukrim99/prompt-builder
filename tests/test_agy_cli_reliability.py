#!/usr/bin/env python3
"""
TDD Unit Test Suite for Antigravity CLI (agy.exe) Reliability Fixes in server.py.
Covers:
- _build_agy_cmd: --model / --effort exclusion, --output-format json & --json-schema flags
- Auto-retry without --effort on conflict stderr in handle_api_generate and handle_api_test
- Auto-retry without --output-format / --json-schema on rc=2 unknown-flag stderr
- _coerce_pillar_text normalization for list/dict/str while rejecting bool/None
- Structured JSON envelope unwrapping + list/dict pillar coercion in handle_api_generate
- Differentiated fallback_code (cli_not_found, cli_busy, cli_invalid_model, cli_timeout, cli_parse_error, cli_exec_error)
- Negative cache TTL (CLI_NEGATIVE_CACHE_TTL=3), 10s probe timeout, cold-start force re-probe
- Preservation of SUBPROCESS_CREATION_FLAGS on all subprocess.run calls and 120s timeout on handle_api_test
"""

import json
import os
import subprocess
import sys
import unittest
from unittest.mock import MagicMock, patch

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

import server
from tests.test_backend import execute_mock_request


def _post_json(path, payload_dict):
    raw_body = json.dumps(payload_dict).encode("utf-8")
    raw_req = (
        f"POST {path} HTTP/1.1\r\nHost: localhost\r\n"
        f"Content-Type: application/json\r\nContent-Length: {len(raw_body)}\r\n\r\n"
    )
    status, headers, body = execute_mock_request(raw_req + raw_body.decode("utf-8"))
    return status, headers, json.loads(body.decode("utf-8"))


class TestBuildAgyCmd(unittest.TestCase):
    """Validates _build_agy_cmd argv assembly and _PILLAR_JSON_SCHEMA contract."""

    def test_includes_effort_low_when_model_empty(self):
        cmd = server._build_agy_cmd("C:\\fake\\agy.exe", "hello prompt")
        self.assertEqual(cmd[0], "C:\\fake\\agy.exe")
        self.assertIn("-p", cmd)
        self.assertEqual(cmd[cmd.index("-p") + 1], "hello prompt")
        self.assertIn("--disable-slash-commands", cmd)
        self.assertIn("--effort", cmd)
        self.assertEqual(cmd[cmd.index("--effort") + 1], "low")
        self.assertNotIn("--model", cmd)

    def test_omits_effort_whenever_model_provided(self):
        cmd = server._build_agy_cmd(
            "C:\\fake\\agy.exe",
            "hello prompt",
            model_arg="gemini-4-neon-high",
            include_effort=True,
        )
        self.assertNotIn("--effort", cmd)
        self.assertIn("--model", cmd)
        self.assertEqual(cmd[cmd.index("--model") + 1], "gemini-4-neon-high")

    def test_omits_effort_when_include_effort_false(self):
        cmd = server._build_agy_cmd(
            "C:\\fake\\agy.exe",
            "hello prompt",
            model_arg="",
            include_effort=False,
        )
        self.assertNotIn("--effort", cmd)
        self.assertNotIn("--model", cmd)

    def test_includes_output_format_and_valid_pillar_json_schema(self):
        schema_str = server._PILLAR_JSON_SCHEMA
        self.assertIsInstance(schema_str, str)
        schema = json.loads(schema_str)
        expected_keys = ["role", "context", "instructions", "constraints", "output_schema", "explanation"]
        self.assertEqual(schema.get("type"), "object")
        for key in expected_keys:
            self.assertEqual(schema["properties"][key]["type"], "string")
            self.assertIn(key, schema["required"])

        cmd = server._build_agy_cmd(
            "C:\\fake\\agy.exe",
            "hello prompt",
            output_format="json",
            json_schema=schema_str,
        )
        self.assertIn("--output-format", cmd)
        self.assertEqual(cmd[cmd.index("--output-format") + 1], "json")
        self.assertIn("--json-schema", cmd)
        self.assertEqual(cmd[cmd.index("--json-schema") + 1], schema_str)


class TestCoercePillarText(unittest.TestCase):
    """Validates _coerce_pillar_text while confirming _safe_str/sanitize_locked_pillars stay strict."""

    def test_rejects_none_and_booleans(self):
        self.assertEqual(server._coerce_pillar_text(None), "")
        self.assertEqual(server._coerce_pillar_text(True), "")
        self.assertEqual(server._coerce_pillar_text(False), "")

    def test_strips_strings(self):
        self.assertEqual(server._coerce_pillar_text("  Principal Architect \n "), "Principal Architect")
        self.assertEqual(server._coerce_pillar_text("   "), "")

    def test_joins_list_of_steps_and_skips_bool_and_none(self):
        val = ["1. Audit schema", True, None, "2. Run migrations", False, "  ", "- Check logs"]
        self.assertEqual(
            server._coerce_pillar_text(val),
            "1. Audit schema\n2. Run migrations\n- Check logs",
        )

    def test_joins_dict_key_values_and_skips_bool_and_none(self):
        val = {
            "Format": "Markdown",
            "Strict": True,
            "Disabled": False,
            "Missing": None,
            "Sections": ["Overview", "Checklist"],
        }
        result = server._coerce_pillar_text(val)
        self.assertIn("Format: Markdown", result)
        self.assertIn("Sections: Overview\nChecklist", result)
        self.assertNotIn("True", result)
        self.assertNotIn("False", result)
        self.assertNotIn("None", result)

    def test_safe_str_and_sanitize_locked_pillars_remain_strict(self):
        self.assertEqual(server._safe_str(["a", "b"]), "")
        self.assertEqual(server._safe_str({"a": "b"}), "")
        self.assertEqual(server._safe_str(True), "")
        self.assertEqual(
            server.sanitize_locked_pillars({"role": True, "instructions": ["1. Step"], "context": {"k": "v"}}),
            {},
        )


class TestHandleApiGenerateReliability(unittest.TestCase):
    """Validates handle_api_generate CLI execution, retries, coercion, and fallback codes."""

    def _valid_pillars_dict(self):
        return {
            "role": "Principal Distributed Systems Engineer",
            "context": "Design an idempotent payment settlement pipeline.",
            "instructions": "1. Define ledger schema.\n2. Implement idempotency keys.",
            "constraints": "- Never use float for currency.",
            "output_schema": "Markdown architecture spec with DDL.",
            "explanation": "Synthesized with strict transactional invariants.",
        }

    def test_generate_with_model_omits_effort_passes_schema_and_creationflags(self):
        mock_proc = MagicMock(
            returncode=0,
            stdout=json.dumps({"status": "SUCCESS", "response": json.dumps(self._valid_pillars_dict())}),
            stderr="",
        )
        with patch.object(server, "probe_antigravity_cli", return_value={"available": True, "path": "C:\\fake\\agy.exe", "version": "1.5.14"}), \
             patch("subprocess.run", return_value=mock_proc) as mock_run:
            code, _, data = _post_json("/api/generate", {
                "raw_input": "Design a payment settlement pipeline",
                "model": "gemini-4-neon-high",
            })
            self.assertEqual(code, 200)
            self.assertEqual(data["engine"], "antigravity_cli")
            self.assertEqual(data["model_used"], "gemini-4-neon-high")
            cmd, kwargs = mock_run.call_args[0][0], mock_run.call_args[1]
            self.assertNotIn("--effort", cmd)
            self.assertIn("--model", cmd)
            self.assertEqual(cmd[cmd.index("--model") + 1], "gemini-4-neon-high")
            self.assertIn("--output-format", cmd)
            self.assertEqual(cmd[cmd.index("--output-format") + 1], "json")
            self.assertIn("--json-schema", cmd)
            self.assertEqual(kwargs.get("timeout"), 150)
            self.assertEqual(kwargs.get("creationflags"), server.SUBPROCESS_CREATION_FLAGS)

    def test_generate_auto_retries_without_effort_on_conflict_stderr(self):
        conflict_proc = MagicMock(
            returncode=1,
            stdout="",
            stderr='Error: --effort is not supported for model "gemini-4-neon-high"',
        )
        ok_proc = MagicMock(
            returncode=0,
            stdout=json.dumps({"status": "SUCCESS", "response": json.dumps(self._valid_pillars_dict())}),
            stderr="",
        )
        with patch.object(server, "probe_antigravity_cli", return_value={"available": True, "path": "C:\\fake\\agy.exe", "version": "1.5.14"}), \
             patch("subprocess.run", side_effect=[conflict_proc, ok_proc]) as mock_run:
            code, _, data = _post_json("/api/generate", {
                "raw_input": "Build an idempotent payment ledger",
            })
            self.assertEqual(code, 200)
            self.assertEqual(data["engine"], "antigravity_cli")
            self.assertEqual(mock_run.call_count, 2)
            first_cmd = mock_run.call_args_list[0][0][0]
            second_cmd = mock_run.call_args_list[1][0][0]
            self.assertIn("--effort", first_cmd)
            self.assertNotIn("--effort", second_cmd)
            for call in mock_run.call_args_list:
                self.assertEqual(call[1].get("creationflags"), server.SUBPROCESS_CREATION_FLAGS)

    def test_generate_auto_retries_without_schema_flags_on_rc2_unknown_flag(self):
        rc2_proc = MagicMock(
            returncode=2,
            stdout="",
            stderr="flag provided but not defined: -json-schema",
        )
        ok_proc = MagicMock(
            returncode=0,
            stdout=json.dumps(self._valid_pillars_dict()),
            stderr="",
        )
        with patch.object(server, "probe_antigravity_cli", return_value={"available": True, "path": "C:\\fake\\agy.exe", "version": "1.0.0"}), \
             patch("subprocess.run", side_effect=[rc2_proc, ok_proc]) as mock_run:
            code, _, data = _post_json("/api/generate", {
                "raw_input": "Design a caching layer",
            })
            self.assertEqual(code, 200)
            self.assertEqual(data["engine"], "antigravity_cli")
            self.assertEqual(mock_run.call_count, 2)
            first_cmd = mock_run.call_args_list[0][0][0]
            second_cmd = mock_run.call_args_list[1][0][0]
            self.assertIn("--json-schema", first_cmd)
            self.assertIn("--output-format", first_cmd)
            self.assertNotIn("--json-schema", second_cmd)
            self.assertNotIn("--output-format", second_cmd)

    def test_generate_succeeds_with_json_envelope_and_list_instructions(self):
        inner_payload = {
            "role": "Senior Database Reliability Engineer",
            "context": "PostgreSQL high-throughput reporting cluster.",
            "instructions": [
                "1. Inspect EXPLAIN (ANALYZE, BUFFERS) plans.",
                "2. Add composite covering indexes for hot predicates.",
                "3. Verify query latency p99 under 50ms.",
            ],
            "constraints": [
                "- Never run blocking ALTER TABLE on production peak.",
                "- Avoid SELECT * in production queries.",
            ],
            "output_schema": {
                "Format": "Markdown + SQL DDL",
                "Verification": "Benchmark diff table",
            },
            "explanation": "Coerced cleanly from structured list/dict JSON fields.",
        }
        envelope = {"status": "SUCCESS", "response": json.dumps(inner_payload)}
        mock_proc = MagicMock(returncode=0, stdout=json.dumps(envelope), stderr="")

        with patch.object(server, "probe_antigravity_cli", return_value={"available": True, "path": "C:\\fake\\agy.exe", "version": "1.5.14"}), \
             patch("subprocess.run", return_value=mock_proc):
            code, _, data = _post_json("/api/generate", {
                "raw_input": "Optimize slow PostgreSQL reporting queries",
                "preset": "data_sql",
            })
            self.assertEqual(code, 200)
            self.assertEqual(data["engine"], "antigravity_cli")
            self.assertIn("1. Inspect EXPLAIN (ANALYZE, BUFFERS) plans.", data["prompt"]["instructions"])
            self.assertIn("3. Verify query latency p99 under 50ms.", data["prompt"]["instructions"])
            self.assertIn("- Never run blocking ALTER TABLE", data["prompt"]["constraints"])
            self.assertIn("Format: Markdown + SQL DDL", data["prompt"]["output_schema"])

    def test_fallback_code_cli_not_found(self):
        with patch.object(server, "probe_antigravity_cli", return_value={"available": False, "path": None, "version": None}):
            code, _, data = _post_json("/api/generate", {"raw_input": "Build REST API"})
            self.assertEqual(code, 200)
            self.assertEqual(data["engine"], "heuristic_fallback")
            self.assertEqual(data["fallback_code"], "cli_not_found")

    def test_fallback_code_cli_busy_and_semaphore_timeout_15s(self):
        with patch.object(server, "probe_antigravity_cli", return_value={"available": True, "path": "C:\\fake\\agy.exe", "version": "1.5.14"}), \
             patch.object(server._CLI_SEMAPHORE, "acquire", return_value=False) as mock_acq:
            code, _, data = _post_json("/api/generate", {"raw_input": "Build REST API"})
            self.assertEqual(code, 200)
            self.assertEqual(data["engine"], "heuristic_fallback")
            self.assertEqual(data["fallback_code"], "cli_busy")
            mock_acq.assert_called_once_with(timeout=15)

    def test_fallback_code_cli_invalid_model(self):
        bad_model_proc = MagicMock(
            returncode=1,
            stdout="",
            stderr="Error: unknown model 'nonexistent-model-99' not found",
        )
        with patch.object(server, "probe_antigravity_cli", return_value={"available": True, "path": "C:\\fake\\agy.exe", "version": "1.5.14"}), \
             patch("subprocess.run", return_value=bad_model_proc):
            code, _, data = _post_json("/api/generate", {
                "raw_input": "Build REST API",
                "model": "nonexistent-model-99",
            })
            self.assertEqual(code, 200)
            self.assertEqual(data["engine"], "heuristic_fallback")
            self.assertEqual(data["fallback_code"], "cli_invalid_model")
            self.assertIn("nonexistent-model-99", data["fallback_reason"])
            self.assertIn("Model", data["fallback_reason"])

    def test_fallback_code_cli_timeout_150s(self):
        with patch.object(server, "probe_antigravity_cli", return_value={"available": True, "path": "C:\\fake\\agy.exe", "version": "1.5.14"}), \
             patch("subprocess.run", side_effect=subprocess.TimeoutExpired(cmd=["agy"], timeout=150)):
            code, _, data = _post_json("/api/generate", {"raw_input": "Build REST API"})
            self.assertEqual(code, 200)
            self.assertEqual(data["engine"], "heuristic_fallback")
            self.assertEqual(data["fallback_code"], "cli_timeout")
            self.assertIn("150", data["fallback_reason"])

    def test_fallback_code_cli_parse_error(self):
        bad_json_proc = MagicMock(returncode=0, stdout="Sorry, I cannot comply in JSON.", stderr="")
        with patch.object(server, "probe_antigravity_cli", return_value={"available": True, "path": "C:\\fake\\agy.exe", "version": "1.5.14"}), \
             patch("subprocess.run", return_value=bad_json_proc):
            code, _, data = _post_json("/api/generate", {"raw_input": "Build REST API"})
            self.assertEqual(code, 200)
            self.assertEqual(data["engine"], "heuristic_fallback")
            self.assertEqual(data["fallback_code"], "cli_parse_error")

    def test_fallback_code_cli_exec_error(self):
        with patch.object(server, "probe_antigravity_cli", return_value={"available": True, "path": "C:\\fake\\agy.exe", "version": "1.5.14"}), \
             patch("subprocess.run", side_effect=OSError("binary execution failed")):
            code, _, data = _post_json("/api/generate", {"raw_input": "Build REST API"})
            self.assertEqual(code, 200)
            self.assertEqual(data["engine"], "heuristic_fallback")
            self.assertEqual(data["fallback_code"], "cli_exec_error")

    def test_generate_cold_start_reprobes_once_before_fallback(self):
        ok_proc = MagicMock(
            returncode=0,
            stdout=json.dumps(self._valid_pillars_dict()),
            stderr="",
        )
        with patch.object(
            server,
            "probe_antigravity_cli",
            side_effect=[
                {"available": False, "path": "C:\\fake\\agy.exe", "version": None},
                {"available": True, "path": "C:\\fake\\agy.exe", "version": "1.5.14"},
            ],
        ) as mock_probe, patch("subprocess.run", return_value=ok_proc):
            code, _, data = _post_json("/api/generate", {"raw_input": "Build REST API"})
            self.assertEqual(code, 200)
            self.assertEqual(data["engine"], "antigravity_cli")
            self.assertEqual(mock_probe.call_count, 2)
            mock_probe.assert_called_with(force=True)


class TestHandleApiTestReliability(unittest.TestCase):
    """Validates handle_api_test model/effort conflict fix, retry, and 120s timeout preservation."""

    def test_api_test_with_model_omits_effort_and_keeps_120s_timeout(self):
        ok_proc = MagicMock(returncode=0, stdout="Sandbox response OK", stderr="")
        with patch.object(server, "probe_antigravity_cli", return_value={"available": True, "path": "C:\\fake\\agy.exe", "version": "1.5.14"}), \
             patch("subprocess.run", return_value=ok_proc) as mock_run:
            code, _, data = _post_json("/api/test", {
                "prompt": "Run diagnostics",
                "model": "gemini-4-neon-high",
            })
            self.assertEqual(code, 200)
            self.assertTrue(data["ok"])
            self.assertEqual(data["output"], "Sandbox response OK")
            cmd, kwargs = mock_run.call_args[0][0], mock_run.call_args[1]
            self.assertNotIn("--effort", cmd)
            self.assertIn("--model", cmd)
            self.assertEqual(cmd[cmd.index("--model") + 1], "gemini-4-neon-high")
            self.assertEqual(kwargs.get("timeout"), 120)
            self.assertEqual(kwargs.get("creationflags"), server.SUBPROCESS_CREATION_FLAGS)

    def test_api_test_auto_retries_without_effort_on_conflict_stderr(self):
        conflict_proc = MagicMock(
            returncode=1,
            stdout="",
            stderr="--model default conflicts with --effort=low",
        )
        ok_proc = MagicMock(returncode=0, stdout="Recovered sandbox output", stderr="")
        with patch.object(server, "probe_antigravity_cli", return_value={"available": True, "path": "C:\\fake\\agy.exe", "version": "1.5.14"}), \
             patch("subprocess.run", side_effect=[conflict_proc, ok_proc]) as mock_run:
            code, _, data = _post_json("/api/test", {"prompt": "Run diagnostics"})
            self.assertEqual(code, 200)
            self.assertTrue(data["ok"])
            self.assertEqual(data["output"], "Recovered sandbox output")
            self.assertEqual(mock_run.call_count, 2)
            self.assertIn("--effort", mock_run.call_args_list[0][0][0])
            self.assertNotIn("--effort", mock_run.call_args_list[1][0][0])
            for call in mock_run.call_args_list:
                self.assertEqual(call[1].get("timeout"), 120)
                self.assertEqual(call[1].get("creationflags"), server.SUBPROCESS_CREATION_FLAGS)

    def test_api_test_cold_start_reprobes_once(self):
        ok_proc = MagicMock(returncode=0, stdout="Live after reprobe", stderr="")
        with patch.object(
            server,
            "probe_antigravity_cli",
            side_effect=[
                {"available": False, "path": "C:\\fake\\agy.exe", "version": None},
                {"available": True, "path": "C:\\fake\\agy.exe", "version": "1.5.14"},
            ],
        ) as mock_probe, patch("subprocess.run", return_value=ok_proc):
            code, _, data = _post_json("/api/test", {"prompt": "Ping"})
            self.assertEqual(code, 200)
            self.assertTrue(data["ok"])
            self.assertEqual(data["output"], "Live after reprobe")
            self.assertEqual(mock_probe.call_count, 2)
            mock_probe.assert_called_with(force=True)


class TestProbeNegativeCacheTTL(unittest.TestCase):
    """Validates CLI_NEGATIVE_CACHE_TTL=3, CLI_CACHE_TTL=30, and 10s probe timeout."""

    def setUp(self):
        self._orig_cache = dict(server._CLI_CACHE)

    def tearDown(self):
        server._CLI_CACHE.update(self._orig_cache)

    def test_negative_cache_expires_after_3s_and_uses_10s_probe_timeout(self):
        self.assertEqual(server.CLI_CACHE_TTL, 30)
        self.assertEqual(server.CLI_NEGATIVE_CACHE_TTL, 3)

        fail_proc = MagicMock(returncode=1, stdout="", stderr="cold start error")
        ok_proc = MagicMock(returncode=0, stdout="1.5.14", stderr="")

        with patch.object(server, "find_antigravity_cli", return_value="C:\\fake\\agy.exe"), \
             patch("subprocess.run", side_effect=[fail_proc, ok_proc]) as mock_run, \
             patch("server.time.time") as mock_time:
            # t=1000: cold start fails
            mock_time.return_value = 1000.0
            res1 = server.probe_antigravity_cli(force=True)
            self.assertFalse(res1["available"])
            self.assertEqual(mock_run.call_count, 1)
            self.assertEqual(mock_run.call_args[1].get("timeout"), 10)
            self.assertEqual(mock_run.call_args[1].get("creationflags"), server.SUBPROCESS_CREATION_FLAGS)

            # t=1002: still within 3s negative TTL -> returns cached False without spawning subprocess
            mock_time.return_value = 1002.0
            res2 = server.probe_antigravity_cli(force=False)
            self.assertFalse(res2["available"])
            self.assertEqual(mock_run.call_count, 1)

            # t=1004: past 3s negative TTL -> re-probes and succeeds
            mock_time.return_value = 1004.0
            res3 = server.probe_antigravity_cli(force=False)
            self.assertTrue(res3["available"])
            self.assertEqual(res3["version"], "1.5.14")
            self.assertEqual(mock_run.call_count, 2)

            # t=1020: within 30s positive TTL -> cached True without spawning subprocess
            mock_time.return_value = 1020.0
            res4 = server.probe_antigravity_cli(force=False)
            self.assertTrue(res4["available"])
            self.assertEqual(mock_run.call_count, 2)


class TestStructuredOutputEnvelopeParsing(unittest.TestCase):
    """Regression tests for real agy.exe --output-format json --json-schema envelope and strict=False parsing."""

    def _real_agy_envelope(self, structured_output, response_text='{"role": "truncated...'):
        return {
            "conversation_id": "conv_abc123",
            "status": "SUCCESS",
            "response": response_text,
            "duration_seconds": 3.42,
            "num_turns": 1,
            "structured_output": structured_output,
            "json_schema": json.loads(server._PILLAR_JSON_SCHEMA),
            "usage": {"input_tokens": 320, "output_tokens": 180},
        }

    def test_parse_json_unwraps_agy_structured_output_dict_when_response_truncated(self):
        pillars = {
            "role": "Staff Platform Architect",
            "context": "Migrate monolith to event-driven services.",
            "instructions": "1. Define bounded contexts.\n2. Introduce outbox pattern.",
            "constraints": "- Zero downtime cutover.",
            "output_schema": "RFC Markdown + sequence diagram.",
            "explanation": "Extracted from structured_output dict.",
        }
        envelope_str = json.dumps(self._real_agy_envelope(pillars, response_text='{"role": "broken\nunterminated'))
        parsed = server.parse_json_from_text(envelope_str)
        self.assertIsInstance(parsed, dict)
        self.assertEqual(parsed.get("role"), "Staff Platform Architect")
        self.assertEqual(parsed.get("instructions"), pillars["instructions"])

    def test_parse_json_unwraps_agy_structured_output_string_with_raw_newlines(self):
        raw_inner = (
            '{"role": "Lead SRE",\n'
            ' "context": "Kubernetes multi-AZ cluster",\n'
            ' "instructions": "1. Inspect pod disruption budgets\n2. Drain nodes safely",\n'
            ' "constraints": "- Never evict stateful quorum",\n'
            ' "output_schema": "Runbook checklist",\n'
            ' "explanation": "String structured_output with literal newline"}'
        )
        envelope_str = json.dumps(self._real_agy_envelope(raw_inner, response_text="not valid json at all"))
        parsed = server.parse_json_from_text(envelope_str)
        self.assertIsInstance(parsed, dict)
        self.assertEqual(parsed.get("role"), "Lead SRE")
        self.assertIn("2. Drain nodes safely", parsed.get("instructions", ""))

    def test_parse_json_handles_raw_unescaped_newlines_via_strict_false(self):
        raw_with_literal_newlines = (
            '{\n'
            '  "role": "Security Engineer",\n'
            '  "instructions": "1. Audit OAuth2 PKCE\n2. Check JWT exp claim",\n'
            '  "constraints": "- Reject alg=none",\n'
            '}'
        )
        parsed = server.parse_json_from_text(raw_with_literal_newlines)
        self.assertIsInstance(parsed, dict)
        self.assertEqual(parsed.get("role"), "Security Engineer")
        self.assertIn("2. Check JWT exp claim", parsed.get("instructions", ""))

    def test_generate_succeeds_with_real_agy_structured_output_envelope(self):
        pillars = {
            "role": "Principal Data Engineer",
            "context": "Streaming CDC pipeline from PostgreSQL to ClickHouse.",
            "instructions": "1. Enable logical replication.\n2. Configure Debezium connector.",
            "constraints": "- Guarantee at-least-once delivery with deduplication.",
            "output_schema": "Docker Compose + Debezium JSON config.",
            "explanation": "Delivered via agy structured_output envelope.",
        }
        envelope = self._real_agy_envelope(pillars, response_text='{"role": "incomplete json')
        mock_proc = MagicMock(returncode=0, stdout=json.dumps(envelope), stderr="")

        with patch.object(server, "probe_antigravity_cli", return_value={"available": True, "path": "C:\\fake\\agy.exe", "version": "1.5.14"}), \
             patch("subprocess.run", return_value=mock_proc):
            code, _, data = _post_json("/api/generate", {
                "raw_input": "Build PostgreSQL to ClickHouse CDC pipeline",
                "preset": "data_sql",
            })
            self.assertEqual(code, 200)
            self.assertEqual(data["engine"], "antigravity_cli")
            self.assertNotIn("fallback_code", data)
            self.assertEqual(data["prompt"]["role"], "Principal Data Engineer")
            self.assertIn("Configure Debezium connector", data["prompt"]["instructions"])


class TestModelResolutionAndAutoFailover(unittest.TestCase):
    """Tests VALID_AGY_MODELS, resolve_agy_model_name, /api/status models, auto-failover, and static Cache-Control."""

    def _ok_pillars(self):
        return {
            "role": "Staff Backend Engineer",
            "context": "High-availability REST API.",
            "instructions": "1. Validate requests.\n2. Handle retries.",
            "constraints": "- Keep zero external deps.",
            "output_schema": "Markdown specification.",
            "explanation": "Synthesized via CLI.",
        }

    def test_valid_agy_models_has_23_canonical_ids(self):
        self.assertEqual(len(server.VALID_AGY_MODELS), 23)
        self.assertIn("gemini-4-neon-low", server.VALID_AGY_MODELS)
        self.assertIn("gemini-3.8-flash-low", server.VALID_AGY_MODELS)
        self.assertIn("claude-sonnet-5-5-medium", server.VALID_AGY_MODELS)
        self.assertIn("gpt-oss-120b-medium", server.VALID_AGY_MODELS)

    def test_resolve_agy_model_name_shorthand_and_cloud_aliases(self):
        self.assertEqual(server.resolve_agy_model_name("gemini.neon"), "gemini-4-neon-low")
        self.assertEqual(server.resolve_agy_model_name("gemini-neon-high"), "gemini-4-neon-high")
        self.assertEqual(server.resolve_agy_model_name("gemini.neon.xhigh"), "gemini-4-neon-xhigh")
        self.assertEqual(server.resolve_agy_model_name("argon"), "gemini-4-argon-medium")
        self.assertEqual(server.resolve_agy_model_name("gemini.argon.high"), "gemini-4-argon-high")
        self.assertEqual(server.resolve_agy_model_name("hydrogen"), "gemini-4-hydrogen-medium")
        self.assertEqual(server.resolve_agy_model_name("flash"), "gemini-3.8-flash-low")
        self.assertEqual(server.resolve_agy_model_name("gemini-3.8-flash"), "gemini-3.8-flash-low")
        self.assertEqual(server.resolve_agy_model_name("claude.sonnet"), "claude-sonnet-5-5-medium")
        self.assertEqual(server.resolve_agy_model_name("claude-sonnet-5.5"), "claude-sonnet-5-5-medium")
        self.assertEqual(server.resolve_agy_model_name("claude.opus"), "claude-opus-5-5-medium")
        self.assertEqual(server.resolve_agy_model_name("gpt.oss"), "gpt-oss-120b-medium")
        self.assertEqual(server.resolve_agy_model_name("oss"), "gpt-oss-120b-medium")
        # Cloud-only models resolve to "" (Auto CLI)
        self.assertEqual(server.resolve_agy_model_name("anthropic/claude-3.5-sonnet"), "")
        self.assertEqual(server.resolve_agy_model_name("gemini-2.5-flash"), "")
        self.assertEqual(server.resolve_agy_model_name("gpt-4o"), "")
        self.assertEqual(server.resolve_agy_model_name("claude-3-5-sonnet"), "")
        # Unknown non-cloud models pass through unchanged
        self.assertEqual(server.resolve_agy_model_name("nonexistent-model-99"), "nonexistent-model-99")

    def test_api_status_exposes_available_models(self):
        status, _, body = execute_mock_request("GET /api/status HTTP/1.1\r\nHost: localhost\r\n\r\n")
        self.assertEqual(status, 200)
        data = json.loads(body.decode("utf-8"))
        self.assertEqual(data.get("available_models"), list(server.VALID_AGY_MODELS))

    def test_generate_with_shorthand_gemini_neon_resolves_and_succeeds(self):
        ok_proc = MagicMock(returncode=0, stdout=json.dumps(self._ok_pillars()), stderr="")
        with patch.object(server, "probe_antigravity_cli", return_value={"available": True, "path": "C:\\fake\\agy.exe", "version": "1.5.14"}), \
             patch("subprocess.run", return_value=ok_proc) as mock_run:
            code, _, data = _post_json("/api/generate", {
                "raw_input": "Build a clean REST API",
                "model": "gemini.neon",
            })
            self.assertEqual(code, 200)
            self.assertEqual(data["engine"], "antigravity_cli")
            self.assertEqual(data["model_used"], "gemini-4-neon-low")
            cmd = mock_run.call_args[0][0]
            self.assertIn("--model", cmd)
            self.assertEqual(cmd[cmd.index("--model") + 1], "gemini-4-neon-low")
            self.assertNotIn("--effort", cmd)

    def test_generate_invalid_model_auto_retries_with_default_and_succeeds(self):
        bad_proc = MagicMock(returncode=1, stdout="", stderr="Error: unknown model 'bad-model-x'")
        ok_proc = MagicMock(returncode=0, stdout=json.dumps(self._ok_pillars()), stderr="")
        with patch.object(server, "probe_antigravity_cli", return_value={"available": True, "path": "C:\\fake\\agy.exe", "version": "1.5.14"}), \
             patch("subprocess.run", side_effect=[bad_proc, ok_proc]) as mock_run:
            code, _, data = _post_json("/api/generate", {
                "raw_input": "Build a clean REST API",
                "model": "bad-model-x",
            })
            self.assertEqual(code, 200)
            self.assertEqual(data["engine"], "antigravity_cli")
            self.assertEqual(data["model_used"], "default (auto-fallback)")
            self.assertEqual(mock_run.call_count, 2)
            first_cmd = mock_run.call_args_list[0][0][0]
            second_cmd = mock_run.call_args_list[1][0][0]
            self.assertIn("--model", first_cmd)
            self.assertEqual(first_cmd[first_cmd.index("--model") + 1], "bad-model-x")
            self.assertNotIn("--model", second_cmd)
            self.assertNotIn("--effort", second_cmd)

    def test_generate_invalid_model_still_returns_cli_invalid_model_when_default_retry_also_fails(self):
        bad_proc = MagicMock(returncode=1, stdout="", stderr="Error: unknown model 'bad-model-y'")
        fail_default = MagicMock(returncode=1, stdout="", stderr="default model unavailable")
        with patch.object(server, "probe_antigravity_cli", return_value={"available": True, "path": "C:\\fake\\agy.exe", "version": "1.5.14"}), \
             patch("subprocess.run", side_effect=[bad_proc, fail_default]) as mock_run:
            code, _, data = _post_json("/api/generate", {
                "raw_input": "Build a clean REST API",
                "model": "bad-model-y",
            })
            self.assertEqual(code, 200)
            self.assertEqual(data["engine"], "heuristic_fallback")
            self.assertEqual(data["fallback_code"], "cli_invalid_model")
            self.assertIn("bad-model-y", data["fallback_reason"])
            self.assertEqual(mock_run.call_count, 2)

    def test_generate_quota_exhausted_auto_retries_with_flash_low(self):
        quota_proc = MagicMock(returncode=1, stdout="", stderr="Error: quota exhausted for gemini-4-neon-xhigh")
        ok_proc = MagicMock(returncode=0, stdout=json.dumps(self._ok_pillars()), stderr="")
        with patch.object(server, "probe_antigravity_cli", return_value={"available": True, "path": "C:\\fake\\agy.exe", "version": "1.5.14"}), \
             patch("subprocess.run", side_effect=[quota_proc, ok_proc]) as mock_run:
            code, _, data = _post_json("/api/generate", {
                "raw_input": "Build a clean REST API",
            })
            self.assertEqual(code, 200)
            self.assertEqual(data["engine"], "antigravity_cli")
            self.assertEqual(mock_run.call_count, 2)
            second_cmd = mock_run.call_args_list[1][0][0]
            self.assertIn("--model", second_cmd)
            self.assertEqual(second_cmd[second_cmd.index("--model") + 1], "gemini-3.8-flash-low")
            self.assertNotIn("--effort", second_cmd)

    def test_api_test_resolves_shorthand_gemini_neon(self):
        ok_proc = MagicMock(returncode=0, stdout="Sandbox OK", stderr="")
        with patch.object(server, "probe_antigravity_cli", return_value={"available": True, "path": "C:\\fake\\agy.exe", "version": "1.5.14"}), \
             patch("subprocess.run", return_value=ok_proc) as mock_run:
            code, _, data = _post_json("/api/test", {
                "prompt": "Ping",
                "model": "gemini.neon",
            })
            self.assertEqual(code, 200)
            self.assertTrue(data["ok"])
            cmd, kwargs = mock_run.call_args[0][0], mock_run.call_args[1]
            self.assertEqual(cmd[cmd.index("--model") + 1], "gemini-4-neon-low")
            self.assertNotIn("--effort", cmd)
            self.assertEqual(kwargs.get("timeout"), 120)

    def test_static_app_js_returns_no_cache_no_store_must_revalidate(self):
        status, headers, _ = execute_mock_request("GET /app.js HTTP/1.1\r\nHost: localhost\r\n\r\n")
        self.assertEqual(status, 200)
        self.assertEqual(headers.get("cache-control"), "no-cache, no-store, must-revalidate")


if __name__ == "__main__":
    unittest.main()
