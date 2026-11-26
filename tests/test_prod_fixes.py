"""
tests/test_prod_fixes.py
Comprehensive Verification Suite for R1 & R2 Backend Production Fixes.
Tests boolean sanitization, 120s timeout configuration, error differentiation, and /favicon.ico route.
"""

import sys
import os
import io
import json
import subprocess
from unittest.mock import patch, MagicMock

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

import server
import tests.test_backend as tb


def test_sanitize_locked_pillars_function():
    """AC-1.1: sanitize_locked_pillars filters out non-string and boolean values."""
    assert server.sanitize_locked_pillars(None) == {}, "None should return empty dict"
    assert server.sanitize_locked_pillars([1, 2, 3]) == {}, "List should return empty dict"
    assert server.sanitize_locked_pillars("invalid") == {}, "String should return empty dict"
    assert server.sanitize_locked_pillars(True) == {}, "Boolean should return empty dict"

    # Boolean values filtered out
    bool_input = {"role": True, "context": False, "instructions": True, "constraints": False, "output": True}
    assert server.sanitize_locked_pillars(bool_input) == {}, "All booleans must be filtered out"

    # Mixed inputs
    mixed_input = {
        "role": "  Senior Backend Engineer  ",
        "context": False,
        "instructions": "Implement resilient microservice",
        "constraints": 12345,
        "output": "  JSON schema only  ",
        "unknown_key": "some value"
    }
    sanitized = server.sanitize_locked_pillars(mixed_input)
    assert sanitized == {
        "role": "Senior Backend Engineer",
        "instructions": "Implement resilient microservice",
        "output_schema": "JSON schema only"
    }, f"Unexpected sanitization output: {sanitized}"
    print("  [PASS] test_sanitize_locked_pillars_function")


def test_render_prompt_formats_sanitization():
    """AC-1.1: render_prompt_formats handles non-string and boolean values safely."""
    adversarial_inputs = [
        {"role": True, "context": False, "instructions": True, "constraints": False, "output_schema": True},
        {"role": None, "context": 123, "instructions": ["step 1"], "constraints": {"rule": "none"}, "output_schema": None},
        {"role": False, "output": True},
        {}
    ]
    for payload in adversarial_inputs:
        result = server.render_prompt_formats(payload)
        assert isinstance(result, dict), "Must return dict"
        for key in ["markdown", "xml", "plain"]:
            assert key in result, f"Key '{key}' must be in result"
            assert isinstance(result[key], str), f"Result '{key}' must be string"
    print("  [PASS] test_render_prompt_formats_sanitization")


def test_generate_heuristic_fallback_boolean_locks():
    """AC-1.1: generate_heuristic_fallback ignores boolean locked pillars and generates strings."""
    res = server.generate_heuristic_fallback(
        "Rancang API autentikasi",
        preset="code_architecture",
        options={"locked_pillars": {"role": True, "context": False, "instructions": True}}
    )
    assert res["success"] is True, "Fallback should succeed"
    assert isinstance(res["prompt"]["role"], str) and len(res["prompt"]["role"]) > 5, "Role must be string"
    assert isinstance(res["prompt"]["context"], str) and len(res["prompt"]["context"]) > 5, "Context must be string"
    assert isinstance(res["prompt"]["instructions"], str) and len(res["prompt"]["instructions"]) > 5, "Instructions must be string"
    assert isinstance(res["rendered"]["markdown"], str), "Markdown must be string"
    print("  [PASS] test_generate_heuristic_fallback_boolean_locks")


def test_generate_heuristic_fallback_string_locks():
    """AC-1.1: generate_heuristic_fallback honors valid string locked pillars."""
    custom_role = "Pakar Keamanan Cyber Khusus Red Team"
    res = server.generate_heuristic_fallback(
        "Audit keamanan sistem",
        options={"locked_pillars": {"role": custom_role}}
    )
    assert res["prompt"]["role"] == custom_role, "Custom locked role must be preserved"
    print("  [PASS] test_generate_heuristic_fallback_string_locks")


def test_api_generate_with_boolean_locked_pillars():
    """AC-1.1: POST /api/generate handles boolean locked_pillars without AttributeError."""
    payload = json.dumps({
        "raw_input": "Buat arsitektur backend e-commerce",
        "preset": "code_architecture",
        "locked_pillars": {"role": True, "instructions": True, "context": False}
    }).encode("utf-8")
    raw_req = f"POST /api/generate HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\nContent-Length: {len(payload)}\r\n\r\n"
    code, headers, body = tb.execute_mock_request(raw_req + payload.decode("utf-8"))
    assert code == 200, f"Expected HTTP 200, got {code}"
    data = json.loads(body.decode("utf-8"))
    assert data.get("success") is True or data.get("ok") is True, "Response success must be True"
    assert isinstance(data["prompt"]["role"], str), "Prompt role must be string"
    assert data["prompt"]["role"] != "True", "Prompt role must not be boolean string 'True'"
    print("  [PASS] test_api_generate_with_boolean_locked_pillars")


def test_favicon_ico_route():
    """AC-2.2: GET /favicon.ico returns HTTP 204 and never HTTP 404."""
    raw_req = "GET /favicon.ico HTTP/1.1\r\nHost: localhost\r\n\r\n"
    code, headers, body = tb.execute_mock_request(raw_req)
    assert code == 204, f"Expected HTTP 204 for /favicon.ico, got {code}"
    assert code != 404, "Favicon route must not return 404"
    assert headers.get("content-type") == "image/x-icon", f"Expected image/x-icon content type, got {headers.get('content-type')}"
    print("  [PASS] test_favicon_ico_route")


def test_handle_api_test_timeout_config():
    """AC-1.3: handle_api_test uses 120s timeout in subprocess.run."""
    with patch("subprocess.run") as mock_run:
        mock_proc = MagicMock()
        mock_proc.returncode = 0
        mock_proc.stdout = "Mock LLM output"
        mock_proc.stderr = ""
        mock_run.return_value = mock_proc

        payload = json.dumps({"prompt": "Uji sistem"}).encode("utf-8")
        raw_req = f"POST /api/test HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\nContent-Length: {len(payload)}\r\n\r\n"
        code, headers, body = tb.execute_mock_request(raw_req + payload.decode("utf-8"))
        assert code == 200, "Should return HTTP 200"
        assert mock_run.called, "subprocess.run must be called"
        _, kwargs = mock_run.call_args
        assert kwargs.get("timeout") == 120, f"Expected timeout=120, got {kwargs.get('timeout')}"
    print("  [PASS] test_handle_api_test_timeout_config")


def test_handle_api_test_timeout_differentiation():
    """AC-1.3 & AC-1.4: handle_api_test returns distinguishable timeout message and error_type."""
    with patch("subprocess.run", side_effect=subprocess.TimeoutExpired(cmd=["agy"], timeout=120)):
        payload = json.dumps({"prompt": "Uji timeout"}).encode("utf-8")
        raw_req = f"POST /api/test HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\nContent-Length: {len(payload)}\r\n\r\n"
        code, headers, body = tb.execute_mock_request(raw_req + payload.decode("utf-8"))
        assert code == 200, "Should return HTTP 200 with error payload"
        data = json.loads(body.decode("utf-8"))
        assert data.get("ok") is False, "Response ok must be False"
        assert data.get("error_type") == "model_timeout", f"Expected error_type 'model_timeout', got {data.get('error_type')}"
        assert "120" in data.get("error", "") and "timeout" in data.get("error", "").lower(), "Error must indicate 120s timeout"
    print("  [PASS] test_handle_api_test_timeout_differentiation")


def test_handle_api_test_offline_differentiation():
    """AC-1.4: handle_api_test returns server_offline when CLI is missing or connection refused."""
    # Subtest 1: Missing CLI binary
    with patch("server.probe_antigravity_cli", return_value={"available": False, "path": None, "version": None}):
        payload = json.dumps({"prompt": "Uji offline"}).encode("utf-8")
        raw_req = f"POST /api/test HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\nContent-Length: {len(payload)}\r\n\r\n"
        code, headers, body = tb.execute_mock_request(raw_req + payload.decode("utf-8"))
        assert code == 200, "Should return HTTP 200"
        data = json.loads(body.decode("utf-8"))
        assert data.get("ok") is False
        assert data.get("error_type") == "server_offline", f"Expected 'server_offline', got {data.get('error_type')}"

    # Subtest 2: Connection refused / daemon offline in stderr
    with patch("subprocess.run") as mock_run:
        mock_proc = MagicMock()
        mock_proc.returncode = 1
        mock_proc.stdout = ""
        mock_proc.stderr = "Error: daemon not running. connection refused."
        mock_run.return_value = mock_proc

        payload = json.dumps({"prompt": "Uji daemon offline"}).encode("utf-8")
        raw_req = f"POST /api/test HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\nContent-Length: {len(payload)}\r\n\r\n"
        code, headers, body = tb.execute_mock_request(raw_req + payload.decode("utf-8"))
        assert code == 200
        data = json.loads(body.decode("utf-8"))
        assert data.get("ok") is False
        assert data.get("error_type") == "server_offline", f"Expected 'server_offline', got {data.get('error_type')}"

    # Subtest 3: Normal execution error
    with patch("subprocess.run") as mock_run:
        mock_proc = MagicMock()
        mock_proc.returncode = 2
        mock_proc.stdout = ""
        mock_proc.stderr = "SyntaxError in script"
        mock_run.return_value = mock_proc

        payload = json.dumps({"prompt": "Uji exec error"}).encode("utf-8")
        raw_req = f"POST /api/test HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\nContent-Length: {len(payload)}\r\n\r\n"
        code, headers, body = tb.execute_mock_request(raw_req + payload.decode("utf-8"))
        assert code == 200
        data = json.loads(body.decode("utf-8"))
        assert data.get("ok") is False
        assert data.get("error_type") == "execution_error", f"Expected 'execution_error', got {data.get('error_type')}"

    print("  [PASS] test_handle_api_test_offline_differentiation")


def test_handle_api_test_busy_differentiation():
    """AC-1.4: handle_api_test returns server_busy when semaphore times out."""
    with patch.object(server._CLI_SEMAPHORE, "acquire", return_value=False):
        payload = json.dumps({"prompt": "Uji server busy"}).encode("utf-8")
        raw_req = f"POST /api/test HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\nContent-Length: {len(payload)}\r\n\r\n"
        code, headers, body = tb.execute_mock_request(raw_req + payload.decode("utf-8"))
        assert code == 200
        data = json.loads(body.decode("utf-8"))
        assert data.get("ok") is False
        assert data.get("error_type") == "server_busy", f"Expected 'server_busy', got {data.get('error_type')}"
    print("  [PASS] test_handle_api_test_busy_differentiation")


if __name__ == "__main__":
    print("==================================================")
    print("  Running Master Prompt Architect Fixes Suite     ")
    print("==================================================")
    test_sanitize_locked_pillars_function()
    test_render_prompt_formats_sanitization()
    test_generate_heuristic_fallback_boolean_locks()
    test_generate_heuristic_fallback_string_locks()
    test_api_generate_with_boolean_locked_pillars()
    test_favicon_ico_route()
    test_handle_api_test_timeout_config()
    test_handle_api_test_timeout_differentiation()
    test_handle_api_test_offline_differentiation()
    test_handle_api_test_busy_differentiation()
    print("==================================================")
    print("  ALL PRODUCTION FIX VERIFICATION TESTS PASSED!   ")
    print("==================================================")
