#!/usr/bin/env python3
"""
Comprehensive Unit & API Verification Suite for Prompt Builder Studio v3.3 Backend Catalog & Engine.
Covers:
- 4 canonical domain categories, 20 domain presets (with updated v3.3 recommended_arch), legacy alias resolution
- 27 canonical prompt architectures (14 model_native + 6 strategic_frameworks + 7 advanced_reasoning),
  distinct Markdown/XML/Plain renderings, malformed input resilience
- LEGACY_ARCHITECTURE_ALIASES backward compatibility (claude_anthropic, gemini_structured, claude_fable, etc.)
- Reasoning model CoT auto-stripping across all 5 pillars (openai_reasoning, deepseek_r1 -> cot_stripped=True)
- Structural invariants for Claude Sonnet 4.6, Opus 4.6, Fable 5.2, Gemini 4 Neon/Carbon/Argon/Hydrogen,
  Antigravity Agent, OpenAI GPT-5/4.1, OpenAI o3/o4-mini, DeepSeek R1, Local Small LLM, Visual Gen, etc.
- reasoning_mode handling without breaking legacy standard_5pillar output
- Word-boundary entity extraction (0 false positives on assets/results/google/glowing/algorithm/logo)
- Heuristic invariants (Software Architect, Beauty Copywriter, Indonesian 'DILARANG menggunakan basa-basi')
- POST /api/generate with target_architecture/architecture/target_arch, legacy aliases, unknown fallback,
  conditional CLI prompt rules, and all 20 presets
- Static file security (resolve_safe_static_path allows /prompt_catalog.js, blocks /prompt_catalog.py and /*.json)
- Telegram bot compatibility with both legacy VALID_PRESETS and 20 canonical IDs
- PyInstaller spec packaging entries for prompt_catalog.js and prompt_catalog
"""

import json
import os
import sys
import tempfile
import unittest
from unittest.mock import MagicMock, patch

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

import prompt_catalog
import server
import telegram_bot
from tests.test_backend import execute_mock_request


EXPECTED_CATEGORIES = {
    "engineering": "Engineering & Data",
    "ai_agents": "AI, Agents & Quality",
    "business_ops": "Business, Product & Ops",
    "research_creative": "Research, Education & Creative",
}

EXPECTED_PRESETS = {
    # engineering (6)
    "code_architecture": ("engineering", "coding_agent"),
    "frontend_ui": ("engineering", "claude_sonnet_4_6"),
    "data_sql": ("engineering", "data_sql_analytics"),
    "data_science_ml": ("engineering", "openai_reasoning"),
    "devops_cloud": ("engineering", "risen"),
    "cybersecurity_audit": ("engineering", "red_team_audit"),
    # ai_agents (4)
    "agentic": ("ai_agents", "antigravity_agent"),
    "meta_prompting": ("ai_agents", "claude_opus_4_6"),
    "qa_debugging": ("ai_agents", "cove_audit"),
    "api_schema_design": ("ai_agents", "structured_json_api"),
    # business_ops (5)
    "business": ("business_ops", "costar"),
    "marketing_copywriting": ("business_ops", "costar"),
    "product_management": ("business_ops", "crispe"),
    "finance_analysis": ("business_ops", "cove_audit"),
    "legal_compliance": ("business_ops", "gemini_4_argon"),
    # research_creative (5)
    "academic": ("research_creative", "tot_research"),
    "education_tutor": ("research_creative", "socratic_tutor"),
    "technical_writing": ("research_creative", "care_framework"),
    "creative_visual": ("research_creative", "visual_gen"),
    "content_video": ("research_creative", "rtf_compact"),
}

# Exact canonical order & metadata for all 27 architectures (14 + 6 + 7)
EXPECTED_ARCHITECTURES = [
    # model_native (14)
    ("standard_5pillar", "model_native", "Standard 5-Pillar (Universal)", "Standard 5-Pillar", "standard", "markdown", "5-Pillar", "indigo"),
    ("claude_sonnet_4_6", "model_native", "Claude Sonnet 4.6 (Precision XML)", "Sonnet 4.6 XML", "xml_thinking", "xml", "Sonnet 4.6", "cyan"),
    ("claude_opus_4_6", "model_native", "Claude Opus 4.6 (Adaptive Deep Synthesis)", "Opus 4.6 Deep", "adaptive_thinking", "xml", "Opus 4.6", "indigo"),
    ("claude_fable_5_2", "model_native", "Claude Fable 5.2 (Outcome Ownership & Long-Horizon)", "Fable 5.2 Harness", "autonomous_effort", "xml", "Fable 5.2", "amber"),
    ("gemini_4_neon", "model_native", "Gemini 4 Neon (Balanced Workhorse)", "Gemini 4 Neon", "standard", "markdown", "Context-First", "cyan"),
    ("gemini_4_carbon", "model_native", "Gemini 4 Carbon (Frontier Deep Architecture)", "Gemini 4 Carbon", "adaptive_thinking", "markdown", "1M Frontier", "indigo"),
    ("gemini_4_argon", "model_native", "Gemini 4 Argon (Enterprise Multi-Domain)", "Gemini 4 Argon", "standard", "markdown", "Enterprise", "cyan"),
    ("gemini_4_hydrogen", "model_native", "Gemini 4 Hydrogen (Fast Imperative Executor)", "Gemini 4 Hydrogen", "none", "markdown", "Fast Executor", "emerald"),
    ("antigravity_agent", "model_native", "Antigravity Agent (Orchestrator-Executor + MCP)", "Antigravity Agent", "standard", "xml", "Agent Loop", "emerald"),
    ("openai_gpt", "model_native", "OpenAI GPT-5 / 4.1 (Instructions-First)", "GPT-5 / 4.1", "standard", "markdown", "GPT-5 / 4.1", "indigo"),
    ("openai_reasoning", "model_native", "OpenAI o3 / o4-mini (CoT-Stripped)", "o3 / o4-mini", "strip_cot", "markdown", "CoT Auto-Stripped", "amber"),
    ("deepseek_r1", "model_native", "DeepSeek R1 (Zero-Shot Direct User-Turn)", "DeepSeek R1", "strip_cot", "plain", "CoT Auto-Stripped", "amber"),
    ("coding_agent", "model_native", "Coding Agent (Surgical Diff)", "Coding Agent", "standard", "markdown", "Surgical Diff", "emerald"),
    ("local_small_llm", "model_native", "Local / Small LLM (7B–14B Compact)", "Local LLM 7B-14B", "none", "plain", "Low-Token", "muted"),
    # strategic_frameworks (6)
    ("costar", "strategic_frameworks", None, None, "standard", "markdown", "CO-STAR", "indigo"),
    ("risen", "strategic_frameworks", None, None, "standard", "markdown", "RISEN", "indigo"),
    ("crispe", "strategic_frameworks", None, None, "standard", "markdown", "CRISPE", "indigo"),
    ("care_framework", "strategic_frameworks", None, None, "standard", "markdown", "CARE", "indigo"),
    ("rtf_compact", "strategic_frameworks", None, None, "none", "plain", "Ultra-Compact", "muted"),
    ("structured_json_api", "strategic_frameworks", None, None, "none", "markdown", "Schema-Locked", "cyan"),
    # advanced_reasoning (7)
    ("react_mcp", "advanced_reasoning", None, None, "standard", "xml", "ReAct Loop", "emerald"),
    ("tot_research", "advanced_reasoning", None, None, "standard", "markdown", "Multi-Branch", "cyan"),
    ("cove_audit", "advanced_reasoning", None, None, "standard", "markdown", "4-Stage CoVe", "amber"),
    ("red_team_audit", "advanced_reasoning", None, None, "standard", "xml", "Red Team", "rose"),
    ("socratic_tutor", "advanced_reasoning", None, None, "standard", "markdown", "Socratic", "emerald"),
    ("visual_gen", "advanced_reasoning", None, None, "none", "plain", "Visual Syntax", "cyan"),
    ("data_sql_analytics", "advanced_reasoning", None, None, "standard", "markdown", "SQL Safe", "emerald"),
]

EXPECTED_ARCH_IDS = [row[0] for row in EXPECTED_ARCHITECTURES]

EXPECTED_LEGACY_ARCH_ALIASES = {
    "claude_anthropic": "claude_sonnet_4_6",
    "claude_4": "claude_sonnet_4_6",
    "claude_sonnet": "claude_sonnet_4_6",
    "sonnet_4_6": "claude_sonnet_4_6",
    "claude_opus": "claude_opus_4_6",
    "opus_4_6": "claude_opus_4_6",
    "claude_fable": "claude_fable_5_2",
    "fable_5": "claude_fable_5_2",
    "fable_5_2": "claude_fable_5_2",
    "gemini_structured": "gemini_4_neon",
    "gemini": "gemini_4_neon",
    "gemini_4": "gemini_4_neon",
    "gemini_neon": "gemini_4_neon",
    "neon": "gemini_4_neon",
    "gemini_2_5": "gemini_4_neon",
    "gemini_3": "gemini_4_neon",
    "gemini_carbon": "gemini_4_carbon",
    "carbon": "gemini_4_carbon",
    "gemini_argon": "gemini_4_argon",
    "argon": "gemini_4_argon",
    "gemini_hydrogen": "gemini_4_hydrogen",
    "hydrogen": "gemini_4_hydrogen",
    "gpt_5": "openai_gpt",
    "gpt5": "openai_gpt",
    "gpt_4_1": "openai_gpt",
    "openai_gpt5": "openai_gpt",
    "o1": "openai_reasoning",
    "o3": "openai_reasoning",
    "o4_mini": "openai_reasoning",
    "openai_o3": "openai_reasoning",
    "deepseek": "deepseek_r1",
    "r1": "deepseek_r1",
}

SAMPLE_PILLARS = {
    "role": "Act as a Principal Systems Architect with deep mastery in distributed services.",
    "context": "Design a multi-region payment ledger for high-throughput fintech workloads.",
    "instructions": (
        "1. Map idempotency keys and ledger schema.\n"
        "2. Think step by step and show your reasoning for double-entry invariants.\n"
        "3. Provide rollback and reconciliation steps."
    ),
    "constraints": (
        "- DO NOT skip idempotency validation.\n"
        "- DO NOT use floating-point arithmetic for currency.\n"
        "- Avoid blurry or vague wording."
    ),
    "output_schema": "Structured architecture spec with DDL SQL, API contracts, and verification checklist.",
}


class TestCatalogSchemaAndParity(unittest.TestCase):
    """Validates canonical counts, required keys, ordering, and alias mappings."""

    def test_categories_exact_parity(self):
        self.assertEqual(len(prompt_catalog.DOMAIN_CATEGORIES), 4)
        self.assertEqual(prompt_catalog.DOMAIN_CATEGORIES, EXPECTED_CATEGORIES)

    def test_domain_catalog_20_presets_and_required_fields(self):
        self.assertEqual(len(prompt_catalog.DOMAIN_CATALOG), 20)
        self.assertEqual(set(prompt_catalog.DOMAIN_CATALOG.keys()), set(EXPECTED_PRESETS.keys()))

        required_fields = {
            "id", "category", "label", "icon", "recommended_arch",
            "format_mode", "conciseness", "raw_idea", "role", "context",
            "instructions", "constraints", "output_schema", "keywords",
        }
        for preset_id, (exp_cat, exp_arch) in EXPECTED_PRESETS.items():
            entry = prompt_catalog.DOMAIN_CATALOG[preset_id]
            self.assertTrue(required_fields.issubset(entry.keys()), f"Missing fields on preset {preset_id}")
            self.assertEqual(entry["id"], preset_id)
            self.assertEqual(entry["category"], exp_cat)
            self.assertEqual(entry["recommended_arch"], exp_arch)
            self.assertIn(entry["recommended_arch"], prompt_catalog.PROMPT_ARCHITECTURES)
            self.assertIsInstance(entry["keywords"], (list, tuple))
            self.assertGreater(len(entry["keywords"]), 0)
            for str_field in ("label", "icon", "format_mode", "conciseness", "raw_idea", "role", "context", "instructions", "constraints", "output_schema"):
                self.assertIsInstance(entry[str_field], str)
                self.assertTrue(entry[str_field].strip(), f"Empty {str_field} in {preset_id}")

    def test_prompt_architectures_27_entries_order_and_metadata(self):
        self.assertEqual(len(prompt_catalog.PROMPT_ARCHITECTURES), 27)
        self.assertEqual(list(prompt_catalog.PROMPT_ARCHITECTURES.keys()), EXPECTED_ARCH_IDS)

        group_counts = {"model_native": 0, "strategic_frameworks": 0, "advanced_reasoning": 0}
        required_fields = {
            "id", "group", "label", "short_label", "reasoning_policy",
            "default_format", "badge", "badge_tone", "hint", "llm_guidance",
        }
        for arch_id, exp_group, exp_label, exp_short, exp_policy, exp_fmt, exp_badge, exp_tone in EXPECTED_ARCHITECTURES:
            arch = prompt_catalog.PROMPT_ARCHITECTURES[arch_id]
            group_counts[arch["group"]] += 1
            self.assertTrue(required_fields.issubset(arch.keys()), f"Missing fields on arch {arch_id}")
            self.assertEqual(arch["id"], arch_id)
            self.assertEqual(arch["group"], exp_group)
            if exp_label is not None:
                self.assertEqual(arch["label"], exp_label)
            if exp_short is not None:
                self.assertEqual(arch["short_label"], exp_short)
            self.assertEqual(arch["reasoning_policy"], exp_policy)
            self.assertEqual(arch["default_format"], exp_fmt)
            self.assertEqual(arch["badge"], exp_badge)
            self.assertEqual(arch["badge_tone"], exp_tone)
            for str_field in ("label", "short_label", "badge_tone", "hint", "llm_guidance"):
                self.assertIsInstance(arch[str_field], str)
                self.assertTrue(arch[str_field].strip(), f"Empty {str_field} in {arch_id}")

        self.assertEqual(group_counts, {
            "model_native": 14,
            "strategic_frameworks": 6,
            "advanced_reasoning": 7,
        })

    def test_legacy_preset_alias_resolution(self):
        self.assertEqual(prompt_catalog.resolve_preset_id("code"), "code_architecture")
        self.assertEqual(prompt_catalog.resolve_preset_id("CODE"), "code_architecture")
        self.assertEqual(prompt_catalog.resolve_preset_id("creative"), "creative_visual")
        self.assertEqual(prompt_catalog.resolve_preset_id("general"), "general")
        for preset_id in EXPECTED_PRESETS:
            self.assertEqual(prompt_catalog.resolve_preset_id(preset_id), preset_id)
        for invalid in ("unknown_xyz", "", "   ", None, True, False, 123, [], {}):
            self.assertEqual(prompt_catalog.resolve_preset_id(invalid), "general")

    def test_legacy_architecture_aliases_and_resolution(self):
        self.assertTrue(hasattr(prompt_catalog, "LEGACY_ARCHITECTURE_ALIASES"))
        for alias, canonical in EXPECTED_LEGACY_ARCH_ALIASES.items():
            self.assertEqual(prompt_catalog.LEGACY_ARCHITECTURE_ALIASES.get(alias), canonical)
            self.assertEqual(prompt_catalog.resolve_architecture_id(alias), canonical)
            self.assertEqual(prompt_catalog.resolve_architecture_id(alias.upper()), canonical)
        for arch_id in EXPECTED_ARCH_IDS:
            self.assertEqual(prompt_catalog.resolve_architecture_id(arch_id), arch_id)
        for invalid in ("unknown_arch", "", "   ", None, True, False, 123, [], {}):
            self.assertEqual(prompt_catalog.resolve_architecture_id(invalid), "standard_5pillar")

    def test_get_architecture_meta_includes_badge_tone_and_resolves_aliases(self):
        meta = prompt_catalog.get_architecture_meta("claude_anthropic")
        self.assertEqual(meta["id"], "claude_sonnet_4_6")
        self.assertEqual(meta["badge"], "Sonnet 4.6")
        self.assertEqual(meta["badge_tone"], "cyan")
        self.assertFalse(meta["cot_stripped"])

        meta_fable = prompt_catalog.get_architecture_meta("claude_fable")
        self.assertEqual(meta_fable["id"], "claude_fable_5_2")
        self.assertEqual(meta_fable["badge_tone"], "amber")


class TestArchitectureRendering(unittest.TestCase):
    """Validates all 27 architectures produce distinct, safe, contract-accurate formats."""

    def test_all_27_architectures_render_distinct_non_empty_formats(self):
        md_outputs = {}
        xml_outputs = {}
        plain_outputs = {}

        for arch_id in EXPECTED_ARCH_IDS:
            rendered = server.render_prompt_formats(SAMPLE_PILLARS, architecture=arch_id)
            self.assertIsInstance(rendered, dict)
            for fmt in ("markdown", "xml", "plain"):
                self.assertIn(fmt, rendered)
                self.assertIsInstance(rendered[fmt], str)
                self.assertGreater(len(rendered[fmt].strip()), 30, f"Empty {fmt} for {arch_id}")
            md_outputs[arch_id] = rendered["markdown"]
            xml_outputs[arch_id] = rendered["xml"]
            plain_outputs[arch_id] = rendered["plain"]

        self.assertEqual(len(set(md_outputs.values())), 27, "All 27 architectures must have distinct markdown outputs")
        self.assertEqual(len(set(xml_outputs.values())), 27, "All 27 architectures must have distinct xml outputs")
        self.assertEqual(len(set(plain_outputs.values())), 27, "All 27 architectures must have distinct plain outputs")

    def test_all_27_architectures_survive_malformed_and_boolean_inputs(self):
        bad_inputs = [
            None,
            "not-a-dict",
            {},
            {"role": True, "context": False, "instructions": 123, "constraints": None, "output_schema": ["x"]},
        ]
        for arch_id in EXPECTED_ARCH_IDS:
            for bad in bad_inputs:
                res = server.render_prompt_formats(bad, architecture=arch_id)
                for fmt in ("markdown", "xml", "plain"):
                    self.assertIsInstance(res[fmt], str)
                    self.assertNotIn("True", res[fmt])
                    self.assertNotIn("False", res[fmt])

    def test_standard_5pillar_matches_exact_legacy_output_and_respects_reasoning_mode(self):
        rendered = server.render_prompt_formats(SAMPLE_PILLARS)
        self.assertIn("## 1. Role & Expertise\n" + SAMPLE_PILLARS["role"], rendered["markdown"])
        self.assertIn("## 5. Output Schema & Verification\n" + SAMPLE_PILLARS["output_schema"], rendered["markdown"])
        self.assertTrue(rendered["xml"].startswith("<master_prompt>"))
        self.assertIn("<role>\n    " + SAMPLE_PILLARS["role"] + "\n  </role>", rendered["xml"])
        self.assertTrue(rendered["xml"].endswith("</master_prompt>"))
        self.assertIn("ROLE & EXPERTISE:\n" + SAMPLE_PILLARS["role"], rendered["plain"])
        self.assertIn("\n\n---\n\n", rendered["plain"])
        self.assertFalse(rendered.get("cot_stripped", False))
        self.assertNotIn("Reasoning Protocol", rendered["markdown"])

        # Explicit "direct" also keeps exact legacy output
        rendered_direct = server.render_prompt_formats(SAMPLE_PILLARS, architecture="standard_5pillar", reasoning_mode="direct")
        self.assertEqual(rendered_direct["markdown"], rendered["markdown"])

        # Non-empty reasoning_mode appends Reasoning Protocol when policy == standard
        rendered_cot = server.render_prompt_formats(SAMPLE_PILLARS, architecture="standard_5pillar", reasoning_mode="cot")
        self.assertIn("Reasoning Protocol", rendered_cot["markdown"])
        self.assertIn("Reasoning Protocol", rendered_cot["xml"])
        self.assertIn("Reasoning Protocol", rendered_cot["plain"])

    def test_strip_cot_on_openai_reasoning_and_deepseek_r1(self):
        cot_pillars = {
            "role": "Expert mathematician using Chain-of-Thought (CoT) scaffolding.",
            "context": "Solve optimization task. Let's think step by step.",
            "instructions": (
                "1. Formulate equations.\n"
                "2. Think step by step and show your reasoning.\n"
                "3. Berpikir langkah demi langkah sebelum menjawab.\n"
                "4. Output final proof.\n"
                "<thinking>internal scratchpad</thinking>"
            ),
            "constraints": "- Be concise. Never think step by step in final text.",
            "output_schema": "Final theorem proof. Show your reasoning.",
        }
        for arch_id in ("openai_reasoning", "deepseek_r1"):
            rendered = server.render_prompt_formats(cot_pillars, architecture=arch_id, reasoning_mode="cot")
            self.assertTrue(rendered["cot_stripped"], f"{arch_id} must set cot_stripped=True")
            for fmt in ("markdown", "xml", "plain"):
                low = rendered[fmt].lower()
                self.assertNotIn("think step by step", low, f"{arch_id}/{fmt} leaked CoT directive")
                self.assertNotIn("show your reasoning", low, f"{arch_id}/{fmt} leaked reasoning directive")
                self.assertNotIn("berpikir langkah demi langkah", low, f"{arch_id}/{fmt} leaked Indonesian CoT")
                self.assertNotIn("internal scratchpad", low, f"{arch_id}/{fmt} leaked <thinking> block")
                self.assertIn("formulate equations", low)
                self.assertIn("output final proof", low)

    def test_claude_family_structural_distinctions(self):
        # 1. Claude Sonnet 4.6 (Precision XML, Context-First, NO '## <role>' bug)
        sonnet = server.render_prompt_formats(SAMPLE_PILLARS, architecture="claude_sonnet_4_6")
        self.assertNotIn("## <role>", sonnet["markdown"])
        self.assertIn("## Context (Grounding First)", sonnet["markdown"])
        self.assertIn("## Role", sonnet["markdown"])
        self.assertIn("## Explicit Instructions", sonnet["markdown"])
        self.assertIn("## Constraints & Rationale", sonnet["markdown"])
        self.assertIn("## Output Format", sonnet["markdown"])
        self.assertIn("## Success Criteria", sonnet["markdown"])
        self.assertLess(sonnet["markdown"].index("## Context (Grounding First)"), sonnet["markdown"].index("## Role"))
        self.assertTrue(sonnet["xml"].startswith('<claude_sonnet_prompt architecture="claude_sonnet_4_6" caching_prefix="context-first">'))
        for tag in ("<context>", "<role>", "<instructions>", "<constraints>", "<output_format>", "<success_criteria>"):
            self.assertIn(tag, sonnet["xml"])
        self.assertLess(sonnet["xml"].index("<context>"), sonnet["xml"].index("<role>"))

        # Legacy alias claude_anthropic renders identically to claude_sonnet_4_6
        legacy_claude = server.render_prompt_formats(SAMPLE_PILLARS, architecture="claude_anthropic")
        self.assertEqual(legacy_claude["architecture"], "claude_sonnet_4_6")
        self.assertEqual(legacy_claude["xml"], sonnet["xml"])

        # 2. Claude Opus 4.6 (Adaptive Deep Synthesis)
        opus = server.render_prompt_formats(SAMPLE_PILLARS, architecture="claude_opus_4_6")
        for heading in (
            "## 1. Grounding Context",
            "## 2. Expert Identity",
            "## 3. Adaptive Deep Synthesis Protocol",
            "## 4. Execution Objective",
            "## 5. Boundary Guardrails",
            "## 6. Output Contract",
            "## 7. Self-Critique Gate",
        ):
            self.assertIn(heading, opus["markdown"])
        self.assertTrue(opus["xml"].startswith('<claude_opus_prompt architecture="claude_opus_4_6" effort="high">'))
        for tag in (
            "<grounding_context>", "<expert_identity>", "<adaptive_synthesis_protocol>",
            "<execution_objective>", "<boundary_guardrails>", "<output_contract>", "<self_critique_gate>",
        ):
            self.assertIn(tag, opus["xml"])

        # 3. Claude Fable 5.2 (Outcome Ownership & Long-Horizon Harness)
        fable = server.render_prompt_formats(SAMPLE_PILLARS, architecture="claude_fable_5_2")
        for heading in (
            "## 1. Context & Rationale (The Why)",
            "## 2. Objective & Definition of Done",
            "## 3. Ownership & Autonomy Contract",
            "## 4. Scope Boundaries (Principle-Based)",
            "## 5. Verification Gate",
            "## 6. Deliverable Contract",
        ):
            self.assertIn(heading, fable["markdown"])
        self.assertTrue(fable["xml"].startswith('<claude_fable_harness architecture="claude_fable_5_2" effort="high" mode="long-horizon">'))
        for tag in (
            "<context_and_why>", "<objective_definition_of_done>", "<ownership_and_autonomy>",
            "<scope_boundaries>", "<verification_gate>", "<deliverable_contract>",
        ):
            self.assertIn(tag, fable["xml"])
        self.assertIn("early-stop", fable["markdown"].lower())

        # All 3 Claude architectures are genuinely distinct
        self.assertEqual(len({sonnet["markdown"], opus["markdown"], fable["markdown"]}), 3)
        self.assertEqual(len({sonnet["xml"], opus["xml"], fable["xml"]}), 3)

    def test_gemini_4_family_structural_distinctions(self):
        # 1. Gemini 4 Neon (Context-First 1M Cache Prefix)
        neon = server.render_prompt_formats(SAMPLE_PILLARS, architecture="gemini_4_neon")
        for heading in (
            "## 1. Grounding Context (1M Cache Prefix)",
            "## 2. System Persona & Scope",
            "## 3. Direct Imperative Task",
            "## 4. Grounding & Anti-Hallucination Rules",
            "## 5. Deterministic Output Schema",
        ):
            self.assertIn(heading, neon["markdown"])
        self.assertLess(neon["markdown"].index("## 1. Grounding Context"), neon["markdown"].index("## 2. System Persona"))
        self.assertIn("Based strictly on the grounding context above", neon["markdown"])
        self.assertTrue(neon["xml"].startswith('<gemini_4_prompt model="gemini-4-neon" thinking_level="high" cache_order="context-first">'))
        for tag in ("<grounding_context>", "<system_persona>", "<direct_task>", "<grounding_rules>", "<output_schema>"):
            self.assertIn(tag, neon["xml"])

        # Legacy alias gemini_structured resolves to gemini_4_neon
        legacy_gem = server.render_prompt_formats(SAMPLE_PILLARS, architecture="gemini_structured")
        self.assertEqual(legacy_gem["architecture"], "gemini_4_neon")
        self.assertEqual(legacy_gem["markdown"], neon["markdown"])

        # 2. Gemini 4 Carbon (Frontier Deep Architecture)
        carbon = server.render_prompt_formats(SAMPLE_PILLARS, architecture="gemini_4_carbon")
        for heading in (
            "## 1. Static Reference & System Context (1M Cache Prefix)",
            "## 2. Frontier Architect Identity",
            "## 3. Long-Horizon Architectural Objective",
            "## 4. Deep Verification, Trade-offs & Risk Analysis",
            "## 5. Hard Invariants",
            "## 6. Complete Deliverable Specification",
        ):
            self.assertIn(heading, carbon["markdown"])
        self.assertTrue(carbon["xml"].startswith('<gemini_4_prompt model="gemini-4-carbon" thinking_level="high" decode_mode="long-horizon">'))
        for tag in ("<static_context>", "<architect_identity>", "<architectural_objective>", "<deep_verification_protocol>", "<hard_invariants>", "<deliverable_spec>"):
            self.assertIn(tag, carbon["xml"])

        # 3. Gemini 4 Argon (Enterprise Multi-Domain)
        argon = server.render_prompt_formats(SAMPLE_PILLARS, architecture="gemini_4_argon")
        for heading in (
            "## 1. Enterprise Domain Context & Evidence",
            "## 2. Domain Authority & Governance Role",
            "## 3. Structured Analytical Workflow",
            "## 4. Governance, Audit & Compliance Guardrails",
            "## 5. Executive & Structured Output Contract",
        ):
            self.assertIn(heading, argon["markdown"])
        self.assertTrue(argon["xml"].startswith('<gemini_4_prompt model="gemini-4-argon" thinking_level="high" profile="enterprise">'))
        for tag in ("<enterprise_context>", "<governance_role>", "<analytical_workflow>", "<compliance_guardrails>", "<output_contract>"):
            self.assertIn(tag, argon["xml"])

        # 4. Gemini 4 Hydrogen (Fast Imperative Executor — Action-First)
        hydrogen = server.render_prompt_formats(SAMPLE_PILLARS, architecture="gemini_4_hydrogen")
        for heading in ("### TARGET ACTION", "### INPUT CONTEXT", "### EXECUTION RULES", "### EXACT OUTPUT"):
            self.assertIn(heading, hydrogen["markdown"])
        self.assertLess(hydrogen["markdown"].index("### TARGET ACTION"), hydrogen["markdown"].index("### INPUT CONTEXT"))
        self.assertTrue(hydrogen["xml"].startswith('<gemini_4_executor model="gemini-4-hydrogen" thinking_level="low" mode="fast-execution">'))
        for tag in ("<target_action>", "<input_context>", "<execution_rules>", "<exact_output>"):
            self.assertIn(tag, hydrogen["xml"])

        # All 4 Gemini architectures are distinct
        self.assertEqual(len({neon["markdown"], carbon["markdown"], argon["markdown"], hydrogen["markdown"]}), 4)
        self.assertEqual(len({neon["xml"], carbon["xml"], argon["xml"], hydrogen["xml"]}), 4)

    def test_openai_deepseek_antigravity_and_small_llm_structural_markers(self):
        # OpenAI GPT-5 / 4.1 (Instructions-First)
        gpt = server.render_prompt_formats(SAMPLE_PILLARS, architecture="openai_gpt")
        for heading in ("# Role and Objective", "# Instructions", "# Reference Context", "# Constraints", "# Output Format", "# Final Persistence Reminder"):
            self.assertIn(heading, gpt["markdown"])
        self.assertLess(gpt["markdown"].index("# Instructions"), gpt["markdown"].index("# Reference Context"))
        self.assertTrue(gpt["xml"].startswith('<openai_gpt_spec architecture="openai_gpt">'))

        # OpenAI o3 / o4-mini (CoT-Stripped)
        o3 = server.render_prompt_formats(SAMPLE_PILLARS, architecture="openai_reasoning")
        for heading in ("# Objective & Context", "# Expert Lens", "# Requirements & Specification", "# Hard Constraints", "# Acceptance Criteria"):
            self.assertIn(heading, o3["markdown"])
        self.assertTrue(o3["xml"].startswith('<reasoning_spec architecture="openai_reasoning" cot="stripped">'))
        for tag in ("<objective_context>", "<expert_lens>", "<requirements_specification>", "<hard_constraints>", "<acceptance_criteria>"):
            self.assertIn(tag, o3["xml"])

        # DeepSeek R1 (Zero-Shot Direct User-Turn, temp=0.6)
        r1 = server.render_prompt_formats(SAMPLE_PILLARS, architecture="deepseek_r1")
        for heading in ("### OBJECTIVE & CONTEXT", "### TASK SPECIFICATION", "### CONSTRAINTS", "### OUTPUT FORMAT"):
            self.assertIn(heading, r1["markdown"])
        self.assertIn("0.6", r1["markdown"])
        self.assertTrue(r1["xml"].startswith('<deepseek_r1_prompt architecture="deepseek_r1" cot="stripped" mode="zero-shot-user-turn">'))
        for tag in ("<objective_and_context>", "<task_specification>", "<constraints>", "<output_format>"):
            self.assertIn(tag, r1["xml"])

        # Antigravity Agent (Orchestrator -> Parallel Executor + MCP)
        agy = server.render_prompt_formats(SAMPLE_PILLARS, architecture="antigravity_agent")
        self.assertTrue(agy["xml"].startswith('<antigravity_agent_spec architecture="antigravity_agent">'))
        self.assertIn("Plan -> Execute -> Observe -> Verify", agy["xml"])
        self.assertIn("Gemini 4 Hydrogen", agy["markdown"])
        self.assertIn("Orchestrator", agy["markdown"])

        # Local / Small LLM
        small = server.render_prompt_formats(SAMPLE_PILLARS, architecture="local_small_llm")
        for heading in ("### ROLE", "### GOAL", "### STEPS", "### RULES (DO NOT)", "### OUTPUT TEMPLATE"):
            self.assertIn(heading, small["markdown"])
        self.assertTrue(small["xml"].startswith('<compact_prompt architecture="local_small_llm">'))

    def test_visual_gen_outputs_prompt_and_aspect_ratio_parameters(self):
        rendered = server.render_prompt_formats(SAMPLE_PILLARS, architecture="visual_gen")
        self.assertIn("PROMPT:", rendered["plain"])
        self.assertIn("NEGATIVE PROMPT / --no:", rendered["plain"])
        self.assertIn("PARAMETERS:", rendered["plain"])
        self.assertIn("--ar", rendered["plain"])
        self.assertIn("--ar", rendered["markdown"])
        self.assertIn("--ar", rendered["xml"])

    def test_key_architectural_markers_present(self):
        # Spot-check distinct contract markers across specialized architectures
        self.assertIn("max_iterations", server.render_prompt_formats(SAMPLE_PILLARS, architecture="react_mcp")["xml"])
        self.assertIn("RFC 8259", server.render_prompt_formats(SAMPLE_PILLARS, architecture="structured_json_api")["markdown"])
        self.assertIn("4-Stage CoVe Protocol", server.render_prompt_formats(SAMPLE_PILLARS, architecture="cove_audit")["markdown"])
        self.assertIn("<red_team_persona>", server.render_prompt_formats(SAMPLE_PILLARS, architecture="red_team_audit")["xml"])
        self.assertIn("CTE-First Query Protocol", server.render_prompt_formats(SAMPLE_PILLARS, architecture="data_sql_analytics")["markdown"])


class TestEntityExtractionAndHeuristics(unittest.TestCase):
    """Validates word-boundary entity extraction and domain/heuristic invariants."""

    def test_word_boundary_entity_extraction_zero_false_positives(self):
        tricky_text = (
            "Review brand assets and survey results on google for a glowing skincare logo "
            "using a creative ranking algorithm with strong trust and fast reaction."
        )
        entities = server.extract_context_entities(tricky_text)
        self.assertNotIn("TypeScript", entities["stacks"], "False positive TypeScript on assets/results")
        self.assertNotIn("Go / Golang", entities["stacks"], "False positive Go on google/glowing/algorithm/logo")
        self.assertNotIn("Rust", entities["stacks"], "False positive Rust on trust")
        self.assertNotIn("React", entities["stacks"], "False positive React on reaction")

    def test_word_boundary_entity_extraction_true_positives(self):
        tech_text = (
            "Build a FastAPI service in Python with PostgreSQL, TypeScript frontend, "
            "Go microservice worker, JWT refresh token rotation, and pytest suite."
        )
        entities = server.extract_context_entities(tech_text)
        self.assertIn("FastAPI (Python)", entities["stacks"])
        self.assertIn("PostgreSQL", entities["stacks"])
        self.assertIn("TypeScript", entities["stacks"])
        self.assertIn("Go / Golang", entities["stacks"])
        self.assertIn("JWT Auth & Token Rotation", entities["features"])
        self.assertIn("Pytest", entities["testing"])

    def test_heuristic_invariants_code_beauty_indonesian(self):
        res_code = server.generate_heuristic_fallback(
            "Buat service REST API Python FastAPI untuk manajemen inventaris",
            preset="code",
        )
        self.assertEqual(res_code["detected_domain"], "code_architecture")
        self.assertIn("Software Architect", res_code["prompt"]["role"])
        self.assertIn("DILARANG menggunakan basa-basi", res_code["prompt"]["constraints"])

        res_beauty = server.generate_heuristic_fallback(
            "Bikin caption promosi produk skincare glowing serum untuk wanita 25-35 tahun",
            preset="general",
        )
        self.assertIn("Beauty Copywriter", res_beauty["prompt"]["role"])
        self.assertIn("DILARANG menggunakan basa-basi", res_beauty["prompt"]["constraints"])

    def test_heuristic_fallback_all_20_presets(self):
        for preset_id in EXPECTED_PRESETS:
            res = server.generate_heuristic_fallback(
                f"Build a complete deliverable for {preset_id} domain workflow",
                preset=preset_id,
                architecture=EXPECTED_PRESETS[preset_id][1],
            )
            self.assertTrue(res["success"])
            self.assertEqual(res["detected_domain"], preset_id)
            self.assertEqual(res["target_architecture"], EXPECTED_PRESETS[preset_id][1])
            self.assertEqual(res["architecture_meta"]["id"], EXPECTED_PRESETS[preset_id][1])
            for key in ("role", "context", "instructions", "constraints", "output_schema"):
                self.assertGreater(len(res["prompt"][key]), 15, f"Short {key} on {preset_id}")


class TestApiGenerateAndSecurity(unittest.TestCase):
    """Validates POST /api/generate architecture routing, conditional CLI rules, presets, static security, bot, and spec."""

    def _post_generate(self, payload_dict):
        raw_body = json.dumps(payload_dict).encode("utf-8")
        raw_req = (
            f"POST /api/generate HTTP/1.1\r\nHost: localhost\r\n"
            f"Content-Type: application/json\r\nContent-Length: {len(raw_body)}\r\n\r\n"
        )
        status, headers, body = execute_mock_request(raw_req + raw_body.decode("utf-8"))
        return status, json.loads(body.decode("utf-8"))

    def test_api_generate_architecture_aliases_and_unknown_fallback(self):
        with patch.object(server, "probe_antigravity_cli", return_value={"available": False, "path": None, "version": None}):
            # target_architecture canonical
            code, data = self._post_generate({
                "raw_input": "Audit SQL query performance on PostgreSQL",
                "preset": "data_sql",
                "target_architecture": "data_sql_analytics",
            })
            self.assertEqual(code, 200)
            self.assertEqual(data["target_architecture"], "data_sql_analytics")
            self.assertEqual(data["detected_domain"], "data_sql")
            self.assertEqual(data["architecture_meta"]["badge"], "SQL Safe")
            self.assertIn("CTE-First Query Protocol", data["rendered"]["markdown"])

            # Legacy architecture alias via API
            code, data = self._post_generate({
                "raw_input": "Review SaaS MSA clauses",
                "preset": "legal_compliance",
                "target_architecture": "gemini_structured",
            })
            self.assertEqual(code, 200)
            self.assertEqual(data["target_architecture"], "gemini_4_neon")
            self.assertIn("## 1. Grounding Context (1M Cache Prefix)", data["rendered"]["markdown"])

            code, data = self._post_generate({
                "raw_input": "Long horizon refactor harness",
                "preset": "code_architecture",
                "architecture": "claude_fable",
            })
            self.assertEqual(code, 200)
            self.assertEqual(data["target_architecture"], "claude_fable_5_2")
            self.assertIn("<claude_fable_harness", data["rendered"]["xml"])

            # architecture alias o3
            code, data = self._post_generate({
                "raw_input": "Optimize reasoning spec",
                "preset": "data_science_ml",
                "architecture": "o3",
            })
            self.assertEqual(code, 200)
            self.assertEqual(data["target_architecture"], "openai_reasoning")
            self.assertTrue(data["architecture_meta"]["cot_stripped"])

            # target_arch alias
            code, data = self._post_generate({
                "raw_input": "Create cinematic portrait prompt",
                "preset": "creative",
                "target_arch": "visual_gen",
            })
            self.assertEqual(code, 200)
            self.assertEqual(data["detected_domain"], "creative_visual")
            self.assertEqual(data["target_architecture"], "visual_gen")
            self.assertIn("PROMPT:", data["rendered"]["plain"])

            # unknown & non-string architecture fallbacks to standard_5pillar
            for bad_arch in ("nonexistent_arch", True, 42, ["xml"]):
                code, data = self._post_generate({
                    "raw_input": "Build backend service",
                    "target_architecture": bad_arch,
                })
                self.assertEqual(code, 200)
                self.assertEqual(data["target_architecture"], "standard_5pillar")
                self.assertIn("## 1. Role & Expertise", data["rendered"]["markdown"])

    def test_api_generate_cli_injects_conditional_architecture_rules(self):
        mock_proc = MagicMock(
            returncode=0,
            stdout=json.dumps({
                "role": "Lead Principal Engineer",
                "context": "Internal API service.",
                "instructions": "1. Analyze invariants.\n2. Implement fix.",
                "constraints": "- Authorized scope only.",
                "output_schema": "Structured report.",
                "explanation": "Architecture aligned.",
            }),
            stderr="",
        )
        cases = [
            ("openai_reasoning", ("think step-by-step", "chain-of-thought", "<thinking>")),
            ("claude_fable_5_2", ("definition-of-done", "ownership", "always/never")),
            ("claude_sonnet_4_6", ("all-caps", "context")),
            ("claude_opus_4_6", ("all-caps", "context")),
            ("gemini_4_neon", ("context-first", "1m")),
            ("gemini_4_hydrogen", ("imperative", "thinking_level")),
        ]
        for arch_id, expected_tokens in cases:
            with patch.object(server, "probe_antigravity_cli", return_value={"available": True, "path": "C:\\fake\\agy.exe", "version": "2.0"}), \
                 patch("subprocess.run", return_value=mock_proc) as mock_run:
                code, data = self._post_generate({
                    "raw_input": f"Build service tuned for {arch_id}",
                    "preset": "code_architecture",
                    "target_architecture": arch_id,
                })
                self.assertEqual(code, 200)
                self.assertEqual(data["engine"], "antigravity_cli")
                self.assertEqual(data["target_architecture"], arch_id)

                cmd_args = mock_run.call_args[0][0]
                prompt_sent = cmd_args[cmd_args.index("-p") + 1]
                self.assertIn("TARGET ARCHITECTURE:", prompt_sent)
                self.assertIn(arch_id, prompt_sent)
                self.assertIn("REASONING POLICY:", prompt_sent)
                self.assertIn("ARCHITECTURE GUIDANCE:", prompt_sent)
                self.assertIn(prompt_catalog.PROMPT_ARCHITECTURES[arch_id]["llm_guidance"], prompt_sent)
                low_prompt = prompt_sent.lower()
                for tok in expected_tokens:
                    self.assertIn(tok, low_prompt, f"CLI prompt for {arch_id} missing conditional rule token '{tok}'")

    def test_api_generate_all_20_presets(self):
        with patch.object(server, "probe_antigravity_cli", return_value={"available": False, "path": None, "version": None}):
            for preset_id, (_, rec_arch) in EXPECTED_PRESETS.items():
                code, data = self._post_generate({
                    "raw_input": f"Execute production task for {preset_id}",
                    "preset": preset_id,
                    "target_architecture": rec_arch,
                })
                self.assertEqual(code, 200, f"Failed HTTP 200 for preset {preset_id}")
                self.assertEqual(data["detected_domain"], preset_id)
                self.assertEqual(data["target_architecture"], rec_arch)

    def test_static_file_security_prompt_catalog_js_allowed_py_and_json_blocked(self):
        resolved_js = server.resolve_safe_static_path("/prompt_catalog.js", server.DIRECTORY)
        self.assertIsNotNone(resolved_js)
        self.assertTrue(resolved_js.endswith("prompt_catalog.js"))
        self.assertIsNone(server.resolve_safe_static_path("/prompt_catalog.py", server.DIRECTORY))
        self.assertIsNone(server.resolve_safe_static_path("/history.json", server.DIRECTORY))
        self.assertIsNone(server.resolve_safe_static_path("/catalog.json", server.DIRECTORY))

        with tempfile.TemporaryDirectory() as tmpdir:
            with open(os.path.join(tmpdir, "prompt_catalog.js"), "w", encoding="utf-8") as f:
                f.write("window.PROMPT_CATALOG = {};\n")
            with open(os.path.join(tmpdir, "prompt_catalog.py"), "w", encoding="utf-8") as f:
                f.write("# secret python source\n")
            with open(os.path.join(tmpdir, "catalog.json"), "w", encoding="utf-8") as f:
                f.write("{}\n")

            with patch.object(server, "get_asset_dir", return_value=tmpdir):
                status_js, headers_js, body_js = execute_mock_request("GET /prompt_catalog.js HTTP/1.1\r\nHost: localhost\r\n\r\n")
                self.assertEqual(status_js, 200)
                self.assertIn("application/javascript", headers_js.get("content-type", ""))
                self.assertIn(b"PROMPT_CATALOG", body_js)

                status_py, _, _ = execute_mock_request("GET /prompt_catalog.py HTTP/1.1\r\nHost: localhost\r\n\r\n")
                self.assertEqual(status_py, 403)

                status_json, _, _ = execute_mock_request("GET /catalog.json HTTP/1.1\r\nHost: localhost\r\n\r\n")
                self.assertEqual(status_json, 403)

    def test_telegram_bot_preserves_valid_presets_and_accepts_canonical_ids(self):
        self.assertEqual(
            telegram_bot.TelegramPromptBot.VALID_PRESETS,
            ("general", "code", "business", "academic", "creative", "agentic"),
        )
        cfg = telegram_bot.BotConfig(token="TEST", allowed_chat_ids={12345})
        bot = telegram_bot.TelegramPromptBot(cfg)

        reply = bot.handle_command(12345, "/preset data_sql")
        self.assertIn("data_sql", reply)
        self.assertEqual(bot.get_user_preset(12345), "data_sql")

        reply_bad = bot.handle_command(12345, "/preset not_a_real_preset")
        self.assertIn("tidak dikenali", reply_bad.lower())
        self.assertEqual(bot.get_user_preset(12345), "data_sql")

    def test_pyinstaller_spec_includes_prompt_catalog_assets_and_hiddenimport(self):
        spec_path = os.path.join(BASE_DIR, "PromptBuilder.spec")
        with open(spec_path, "r", encoding="utf-8") as f:
            spec_text = f.read()
        self.assertIn("('prompt_catalog.js', '.')", spec_text)
        self.assertIn("'prompt_catalog'", spec_text)


if __name__ == "__main__":
    unittest.main()
