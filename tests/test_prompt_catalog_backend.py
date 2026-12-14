#!/usr/bin/env python3
"""
Comprehensive Unit & API Verification Suite for Prompt Builder Studio Backend Catalog & Engine.
Covers:
- 4 canonical domain categories, 20 domain presets (mapped to 8 canonical architectures), legacy preset alias resolution
- 2 architecture groups ('popular_ai', 'specialized') & 8 curated popular AI architectures
- 100% parity between prompt_catalog.py and prompt_catalog.js (groups, 8 architectures, 65 legacy aliases, 20 preset mappings)
- Complete LEGACY_ARCHITECTURE_ALIASES backward compatibility (all removed 19+ legacy IDs & aliases)
- Localized EN & ID rendering across Markdown/XML/Plain with ZERO cryptic internal codenames/jargon
- standard_5pillar EN legacy compatibility + crisp ID localized headings
- Audience & tone propagation via options (append when missing, deduplicate when present, no-op when omitted)
- Reasoning model CoT auto-stripping across all 5 pillars (openai_reasoning, deepseek_r1 -> cot_stripped=True)
- Model-optimal structural invariants for all 8 architectures
- Word-boundary entity extraction (0 false positives on assets/results/google/glowing/algorithm/logo)
- Heuristic invariants (Software Architect, Beauty Copywriter, Indonesian 'DILARANG menggunakan basa-basi')
- POST /api/generate with target_architecture/architecture/target_arch, legacy aliases, unknown fallback,
  conditional CLI prompt rules for all 8 architectures, and all 20 presets
- Static file security, Telegram bot compatibility, and PyInstaller spec packaging entries
"""

import json
import os
import subprocess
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

EXPECTED_ARCHITECTURE_GROUPS = {
    "popular_ai": "Model AI Populer",
    "specialized": "Spesialis & Kreatif",
}

EXPECTED_PRESETS = {
    # engineering (6)
    "code_architecture": ("engineering", "coding_agent"),
    "frontend_ui": ("engineering", "claude_anthropic"),
    "data_sql": ("engineering", "openai_gpt"),
    "data_science_ml": ("engineering", "openai_reasoning"),
    "devops_cloud": ("engineering", "standard_5pillar"),
    "cybersecurity_audit": ("engineering", "claude_anthropic"),
    # ai_agents (4)
    "agentic": ("ai_agents", "coding_agent"),
    "meta_prompting": ("ai_agents", "claude_anthropic"),
    "qa_debugging": ("ai_agents", "openai_reasoning"),
    "api_schema_design": ("ai_agents", "openai_gpt"),
    # business_ops (5)
    "business": ("business_ops", "standard_5pillar"),
    "marketing_copywriting": ("business_ops", "standard_5pillar"),
    "product_management": ("business_ops", "standard_5pillar"),
    "finance_analysis": ("business_ops", "openai_reasoning"),
    "legal_compliance": ("business_ops", "gemini_structured"),
    # research_creative (5)
    "academic": ("research_creative", "openai_reasoning"),
    "education_tutor": ("research_creative", "standard_5pillar"),
    "technical_writing": ("research_creative", "standard_5pillar"),
    "creative_visual": ("research_creative", "visual_gen"),
    "content_video": ("research_creative", "standard_5pillar"),
}

# Exact canonical order & metadata for all 8 architectures (6 popular_ai + 2 specialized)
EXPECTED_ARCHITECTURES = [
    ("standard_5pillar", "popular_ai", "Universal (Semua AI)", "Universal 5-Pillar", "standard", "markdown", "Universal", "indigo"),
    ("openai_gpt", "popular_ai", "ChatGPT (GPT-4o / GPT-5)", "ChatGPT", "standard", "markdown", "GPT-4o / 5", "indigo"),
    ("claude_anthropic", "popular_ai", "Claude (Sonnet & Opus)", "Claude", "xml_thinking", "xml", "Claude", "cyan"),
    ("gemini_structured", "popular_ai", "Google Gemini (Pro & Flash)", "Google Gemini", "standard", "markdown", "Gemini", "cyan"),
    ("openai_reasoning", "popular_ai", "OpenAI Reasoning (o1 / o3 / o4-mini)", "OpenAI o1 / o3", "strip_cot", "markdown", "Reasoning", "amber"),
    ("deepseek_r1", "popular_ai", "DeepSeek R1 (Reasoning)", "DeepSeek R1", "strip_cot", "plain", "Zero-Shot", "amber"),
    ("coding_agent", "specialized", "Coding Agent (Cursor / Claude Code / Copilot)", "Coding Agent", "standard", "markdown", "Coding", "emerald"),
    ("visual_gen", "specialized", "Image AI (Midjourney / Flux / Imagen)", "Image AI", "none", "plain", "Visual", "cyan"),
]

EXPECTED_ARCH_IDS = [row[0] for row in EXPECTED_ARCHITECTURES]

EXPECTED_LEGACY_ARCH_ALIASES = {
    # -> claude_anthropic
    "claude": "claude_anthropic",
    "claude_4": "claude_anthropic",
    "claude_sonnet": "claude_anthropic",
    "sonnet_4_6": "claude_anthropic",
    "claude_sonnet_4_6": "claude_anthropic",
    "claude_opus": "claude_anthropic",
    "opus_4_6": "claude_anthropic",
    "claude_opus_4_6": "claude_anthropic",
    "claude_fable": "claude_anthropic",
    "fable_5": "claude_anthropic",
    "fable_5_2": "claude_anthropic",
    "claude_fable_5_2": "claude_anthropic",
    "red_team_audit": "claude_anthropic",
    # -> gemini_structured
    "gemini": "gemini_structured",
    "google_gemini": "gemini_structured",
    "gemini_4": "gemini_structured",
    "gemini_neon": "gemini_structured",
    "neon": "gemini_structured",
    "gemini_2_5": "gemini_structured",
    "gemini_3": "gemini_structured",
    "gemini_4_neon": "gemini_structured",
    "gemini_carbon": "gemini_structured",
    "carbon": "gemini_structured",
    "gemini_4_carbon": "gemini_structured",
    "gemini_argon": "gemini_structured",
    "argon": "gemini_structured",
    "gemini_4_argon": "gemini_structured",
    "gemini_hydrogen": "gemini_structured",
    "hydrogen": "gemini_structured",
    "gemini_4_hydrogen": "gemini_structured",
    # -> openai_gpt
    "chatgpt": "openai_gpt",
    "gpt": "openai_gpt",
    "gpt_4o": "openai_gpt",
    "gpt4o": "openai_gpt",
    "gpt_5": "openai_gpt",
    "gpt5": "openai_gpt",
    "gpt_4_1": "openai_gpt",
    "openai_gpt5": "openai_gpt",
    "structured_json_api": "openai_gpt",
    "data_sql_analytics": "openai_gpt",
    # -> openai_reasoning
    "o1": "openai_reasoning",
    "o3": "openai_reasoning",
    "o4_mini": "openai_reasoning",
    "openai_o3": "openai_reasoning",
    "tot_research": "openai_reasoning",
    "cove_audit": "openai_reasoning",
    # -> deepseek_r1
    "deepseek": "deepseek_r1",
    "r1": "deepseek_r1",
    # -> coding_agent
    "cursor": "coding_agent",
    "claude_code": "coding_agent",
    "copilot": "coding_agent",
    "antigravity_agent": "coding_agent",
    "react_mcp": "coding_agent",
    # -> visual_gen
    "midjourney": "visual_gen",
    "flux": "visual_gen",
    "imagen": "visual_gen",
    "image_ai": "visual_gen",
    # -> standard_5pillar
    "universal": "standard_5pillar",
    "costar": "standard_5pillar",
    "risen": "standard_5pillar",
    "crispe": "standard_5pillar",
    "care_framework": "standard_5pillar",
    "rtf_compact": "standard_5pillar",
    "socratic_tutor": "standard_5pillar",
    "local_small_llm": "standard_5pillar",
}

FORBIDDEN_INTERNAL_JARGON = (
    "1M Cache Prefix",
    'thinking_level="high"',
    'thinking_level="low"',
    'effort="high"',
    "Fable 5.2",
    "Gemini 4 Neon",
    "Gemini 4 Carbon",
    "Gemini 4 Argon",
    "Gemini 4 Hydrogen",
    "Orchestrator -> Parallel Executor",
)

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
    """Validates canonical counts, required keys, ordering, aliases, and PY/JS parity."""

    def test_categories_and_architecture_groups_exact_parity(self):
        self.assertEqual(len(prompt_catalog.DOMAIN_CATEGORIES), 4)
        self.assertEqual(prompt_catalog.DOMAIN_CATEGORIES, EXPECTED_CATEGORIES)
        self.assertTrue(hasattr(prompt_catalog, "ARCHITECTURE_GROUPS"))
        self.assertEqual(prompt_catalog.ARCHITECTURE_GROUPS, EXPECTED_ARCHITECTURE_GROUPS)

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

    def test_prompt_architectures_8_entries_order_and_metadata(self):
        self.assertEqual(len(prompt_catalog.PROMPT_ARCHITECTURES), 8)
        self.assertEqual(list(prompt_catalog.PROMPT_ARCHITECTURES.keys()), EXPECTED_ARCH_IDS)

        group_counts = {"popular_ai": 0, "specialized": 0}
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
            self.assertEqual(arch["label"], exp_label)
            self.assertEqual(arch["short_label"], exp_short)
            self.assertEqual(arch["reasoning_policy"], exp_policy)
            self.assertEqual(arch["default_format"], exp_fmt)
            self.assertEqual(arch["badge"], exp_badge)
            self.assertEqual(arch["badge_tone"], exp_tone)
            for str_field in ("label", "short_label", "badge_tone", "hint", "llm_guidance"):
                self.assertIsInstance(arch[str_field], str)
                self.assertTrue(arch[str_field].strip(), f"Empty {str_field} in {arch_id}")
            meta_blob = " ".join(arch[f] for f in ("label", "short_label", "badge", "hint", "llm_guidance"))
            for banned in FORBIDDEN_INTERNAL_JARGON:
                self.assertNotIn(banned, meta_blob, f"Forbidden jargon '{banned}' in metadata for {arch_id}")

        self.assertEqual(group_counts, {"popular_ai": 6, "specialized": 2})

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
        self.assertEqual(prompt_catalog.LEGACY_ARCHITECTURE_ALIASES, EXPECTED_LEGACY_ARCH_ALIASES)
        for alias, canonical in EXPECTED_LEGACY_ARCH_ALIASES.items():
            self.assertIn(canonical, prompt_catalog.PROMPT_ARCHITECTURES)
            self.assertEqual(prompt_catalog.resolve_architecture_id(alias), canonical)
            self.assertEqual(prompt_catalog.resolve_architecture_id(alias.upper()), canonical)
        for arch_id in EXPECTED_ARCH_IDS:
            self.assertEqual(prompt_catalog.resolve_architecture_id(arch_id), arch_id)
        for invalid in ("unknown_arch", "", "   ", None, True, False, 123, [], {}):
            self.assertEqual(prompt_catalog.resolve_architecture_id(invalid), "standard_5pillar")

    def test_get_architecture_meta_includes_badge_tone_and_resolves_aliases(self):
        meta = prompt_catalog.get_architecture_meta("claude_sonnet_4_6")
        self.assertEqual(meta["id"], "claude_anthropic")
        self.assertEqual(meta["badge"], "Claude")
        self.assertEqual(meta["badge_tone"], "cyan")
        self.assertFalse(meta["cot_stripped"])

        meta_fable = prompt_catalog.get_architecture_meta("claude_fable")
        self.assertEqual(meta_fable["id"], "claude_anthropic")

        meta_o3 = prompt_catalog.get_architecture_meta("cove_audit")
        self.assertEqual(meta_o3["id"], "openai_reasoning")
        self.assertEqual(meta_o3["badge_tone"], "amber")
        self.assertTrue(meta_o3["cot_stripped"])

    def test_python_and_javascript_catalog_100_percent_parity(self):
        js_path = os.path.join(BASE_DIR, "prompt_catalog.js").replace("\\", "/")
        probe_script = (
            f"const c = require({json.dumps(js_path)});\n"
            "console.log(JSON.stringify({\n"
            "  groups: Object.fromEntries(Object.entries(c.ARCHITECTURE_GROUPS).map(([k, v]) => [k, v.label])),\n"
            "  archOrder: Object.keys(c.PROMPT_ARCHITECTURES),\n"
            "  archs: Object.fromEntries(Object.entries(c.PROMPT_ARCHITECTURES).map(([k, v]) => [k, {\n"
            "    id: v.id, group: v.group, label: v.label, short_label: v.shortLabel,\n"
            "    reasoning_policy: v.reasoningPolicy, default_format: v.defaultFormat,\n"
            "    badge: v.badge, badge_tone: v.badgeTone\n"
            "  }])),\n"
            "  aliases: c.LEGACY_ARCHITECTURE_ALIASES,\n"
            "  presets: Object.fromEntries(Object.entries(c.DOMAIN_CATALOG).map(([k, v]) => [k, [v.category, v.recommendedArch]]))\n"
            "}));\n"
        )
        proc = subprocess.run(["node", "-e", probe_script], capture_output=True, text=True, check=True)
        js_data = json.loads(proc.stdout)

        self.assertEqual(js_data["groups"], prompt_catalog.ARCHITECTURE_GROUPS)
        self.assertEqual(js_data["archOrder"], list(prompt_catalog.PROMPT_ARCHITECTURES.keys()))
        self.assertEqual(js_data["aliases"], prompt_catalog.LEGACY_ARCHITECTURE_ALIASES)

        for arch_id, py_arch in prompt_catalog.PROMPT_ARCHITECTURES.items():
            py_slice = {
                "id": py_arch["id"],
                "group": py_arch["group"],
                "label": py_arch["label"],
                "short_label": py_arch["short_label"],
                "reasoning_policy": py_arch["reasoning_policy"],
                "default_format": py_arch["default_format"],
                "badge": py_arch["badge"],
                "badge_tone": py_arch["badge_tone"],
            }
            self.assertEqual(js_data["archs"][arch_id], py_slice, f"JS/PY metadata mismatch for {arch_id}")

        py_presets = {
            k: [v["category"], v["recommended_arch"]]
            for k, v in prompt_catalog.DOMAIN_CATALOG.items()
        }
        self.assertEqual(js_data["presets"], py_presets)


class TestArchitectureRendering(unittest.TestCase):
    """Validates all 8 architectures produce distinct, localized, jargon-free, model-optimal formats."""

    def test_all_8_architectures_render_distinct_non_empty_formats_in_en_and_id(self):
        for lang in ("en", "id"):
            md_outputs = {}
            xml_outputs = {}
            plain_outputs = {}

            for arch_id in EXPECTED_ARCH_IDS:
                rendered = server.render_prompt_formats(SAMPLE_PILLARS, architecture=arch_id, lang=lang)
                self.assertIsInstance(rendered, dict)
                for fmt in ("markdown", "xml", "plain"):
                    self.assertIn(fmt, rendered)
                    self.assertIsInstance(rendered[fmt], str)
                    self.assertGreater(len(rendered[fmt].strip()), 30, f"Empty {fmt} for {arch_id}/{lang}")
                    for banned in FORBIDDEN_INTERNAL_JARGON:
                        self.assertNotIn(
                            banned,
                            rendered[fmt],
                            f"Forbidden jargon '{banned}' leaked into {arch_id}/{fmt}/{lang}",
                        )
                md_outputs[arch_id] = rendered["markdown"]
                xml_outputs[arch_id] = rendered["xml"]
                plain_outputs[arch_id] = rendered["plain"]

            self.assertEqual(len(set(md_outputs.values())), 8, f"All 8 architectures must have distinct markdown ({lang})")
            self.assertEqual(len(set(xml_outputs.values())), 8, f"All 8 architectures must have distinct xml ({lang})")
            self.assertEqual(len(set(plain_outputs.values())), 8, f"All 8 architectures must have distinct plain ({lang})")

    def test_all_8_architectures_survive_malformed_and_boolean_inputs(self):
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

    def test_standard_5pillar_en_legacy_and_id_localized_headings(self):
        # EN legacy exact compatibility
        rendered_en = server.render_prompt_formats(SAMPLE_PILLARS, architecture="standard_5pillar", lang="en")
        self.assertIn("## 1. Role & Expertise\n" + SAMPLE_PILLARS["role"], rendered_en["markdown"])
        self.assertIn("## 2. Context & Objective\n" + SAMPLE_PILLARS["context"], rendered_en["markdown"])
        self.assertIn("## 3. Step-by-Step Instructions\n" + SAMPLE_PILLARS["instructions"], rendered_en["markdown"])
        self.assertIn("## 4. Negative Constraints & Guardrails\n" + SAMPLE_PILLARS["constraints"], rendered_en["markdown"])
        self.assertIn("## 5. Output Schema & Verification\n" + SAMPLE_PILLARS["output_schema"], rendered_en["markdown"])
        self.assertTrue(rendered_en["xml"].startswith("<master_prompt>"))
        self.assertIn("<role>\n    " + SAMPLE_PILLARS["role"] + "\n  </role>", rendered_en["xml"])
        self.assertTrue(rendered_en["xml"].endswith("</master_prompt>"))
        self.assertIn("ROLE & EXPERTISE:\n" + SAMPLE_PILLARS["role"], rendered_en["plain"])
        self.assertIn("\n\n---\n\n", rendered_en["plain"])
        self.assertFalse(rendered_en.get("cot_stripped", False))
        self.assertNotIn("Reasoning Protocol", rendered_en["markdown"])

        # Explicit "direct" also keeps exact legacy EN output
        rendered_direct = server.render_prompt_formats(SAMPLE_PILLARS, architecture="standard_5pillar", reasoning_mode="direct", lang="en")
        self.assertEqual(rendered_direct["markdown"], rendered_en["markdown"])

        # Non-empty reasoning_mode appends Reasoning Protocol when policy == standard
        rendered_cot = server.render_prompt_formats(SAMPLE_PILLARS, architecture="standard_5pillar", reasoning_mode="cot", lang="en")
        self.assertIn("Reasoning Protocol", rendered_cot["markdown"])
        self.assertIn("Reasoning Protocol", rendered_cot["xml"])
        self.assertIn("Reasoning Protocol", rendered_cot["plain"])

        # ID crisp localized headings
        rendered_id = server.render_prompt_formats(SAMPLE_PILLARS, architecture="standard_5pillar", lang="id")
        for heading in (
            "## 1. Peran & Keahlian",
            "## 2. Konteks & Tujuan",
            "## 3. Langkah Kerja",
            "## 4. Batasan & Aturan",
            "## 5. Format Output & Verifikasi",
        ):
            self.assertIn(heading, rendered_id["markdown"])
        for label in ("PERAN & KEAHLIAN:", "KONTEKS & TUJUAN:", "LANGKAH KERJA:", "BATASAN & ATURAN:", "FORMAT OUTPUT & VERIFIKASI:"):
            self.assertIn(label, rendered_id["plain"])
        self.assertTrue(rendered_id["xml"].startswith("<master_prompt>"))
        self.assertIn("<role>", rendered_id["xml"])

    def test_audience_and_tone_propagation_via_options(self):
        # When options.audience / options.tone are provided and absent from context, append cleanly
        res_id = server.render_prompt_formats(
            SAMPLE_PILLARS,
            architecture="standard_5pillar",
            lang="id",
            options={"audience": "Tim Produk & Engineer", "tone": "Ringkas & Tegas"},
        )
        self.assertIn("Audiens Target: Tim Produk & Engineer", res_id["markdown"])
        self.assertIn("Gaya Bahasa: Ringkas & Tegas", res_id["markdown"])

        res_en = server.render_prompt_formats(
            SAMPLE_PILLARS,
            architecture="openai_gpt",
            lang="en",
            options={"audience": "VP of Engineering", "tone": "Executive & Direct"},
        )
        self.assertIn("Target Audience: VP of Engineering", res_en["markdown"])
        self.assertIn("Tone: Executive & Direct", res_en["markdown"])

        # Deduplication: when already present in context, do not repeat
        pillars_with_ctx = {
            **SAMPLE_PILLARS,
            "context": "Target Audience: VP of Engineering.\nTone: Executive & Direct.\nBuild ledger.",
        }
        res_dedup = server.render_prompt_formats(
            pillars_with_ctx,
            architecture="standard_5pillar",
            lang="en",
            options={"audience": "VP of Engineering", "tone": "Executive & Direct"},
        )
        self.assertEqual(res_dedup["markdown"].count("VP of Engineering"), 1)
        self.assertEqual(res_dedup["markdown"].count("Executive & Direct"), 1)

        # No-op when omitted: legacy standard_5pillar EN has zero extra lines
        res_plain = server.render_prompt_formats(SAMPLE_PILLARS, architecture="standard_5pillar", lang="en")
        self.assertNotIn("Target Audience:", res_plain["markdown"])
        self.assertNotIn("Tone:", res_plain["markdown"])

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
            rendered = server.render_prompt_formats(cot_pillars, architecture=arch_id, reasoning_mode="cot", lang="en")
            self.assertTrue(rendered["cot_stripped"], f"{arch_id} must set cot_stripped=True")
            for fmt in ("markdown", "xml", "plain"):
                low = rendered[fmt].lower()
                self.assertNotIn("think step by step", low, f"{arch_id}/{fmt} leaked CoT directive")
                self.assertNotIn("show your reasoning", low, f"{arch_id}/{fmt} leaked reasoning directive")
                self.assertNotIn("berpikir langkah demi langkah", low, f"{arch_id}/{fmt} leaked Indonesian CoT")
                self.assertNotIn("internal scratchpad", low, f"{arch_id}/{fmt} leaked <thinking> block")
                self.assertIn("formulate equations", low)
                self.assertIn("output final proof", low)

    def test_openai_gpt_claude_and_gemini_model_native_structure(self):
        # 1. ChatGPT (openai_gpt): Instructions-First BEFORE Reference Context + Final Reminder
        gpt_en = server.render_prompt_formats(SAMPLE_PILLARS, architecture="openai_gpt", lang="en")
        for heading in ("# Role & Objective", "# Instructions", "# Reference Context", "# Constraints", "# Output Format", "# Final Reminder"):
            self.assertIn(heading, gpt_en["markdown"])
        self.assertLess(gpt_en["markdown"].index("# Instructions"), gpt_en["markdown"].index("# Reference Context"))
        self.assertTrue(gpt_en["xml"].startswith('<chatgpt_prompt architecture="openai_gpt">'))

        gpt_id = server.render_prompt_formats(SAMPLE_PILLARS, architecture="openai_gpt", lang="id")
        for heading in ("# Peran & Tujuan", "# Instruksi Utama", "# Konteks Referensi", "# Batasan", "# Format Output", "# Pengingat Akhir"):
            self.assertIn(heading, gpt_id["markdown"])
        self.assertLess(gpt_id["markdown"].index("# Instruksi Utama"), gpt_id["markdown"].index("# Konteks Referensi"))

        # 2. Claude (claude_anthropic): Context FIRST, clean semantic <claude_prompt> XML, localized MD/Plain
        claude_en = server.render_prompt_formats(SAMPLE_PILLARS, architecture="claude_anthropic", lang="en")
        self.assertTrue(claude_en["xml"].startswith('<claude_prompt architecture="claude_anthropic">'))
        for tag in ("<context>", "<role>", "<instructions>", "<constraints>", "<output_format>", "<quality_check>"):
            self.assertIn(tag, claude_en["xml"])
        self.assertLess(claude_en["xml"].index("<context>"), claude_en["xml"].index("<role>"))
        self.assertLess(claude_en["markdown"].index("## Context & Background"), claude_en["markdown"].index("## Role"))

        claude_id = server.render_prompt_formats(SAMPLE_PILLARS, architecture="claude_anthropic", lang="id")
        for heading in ("## Konteks & Latar Belakang", "## Peran", "## Instruksi Pelaksanaan", "## Batasan & Prinsip", "## Format Output", "## Pemeriksaan Kualitas"):
            self.assertIn(heading, claude_id["markdown"])
        self.assertLess(claude_id["markdown"].index("## Konteks & Latar Belakang"), claude_id["markdown"].index("## Peran"))

        # Legacy Claude aliases resolve to claude_anthropic
        legacy_claude = server.render_prompt_formats(SAMPLE_PILLARS, architecture="claude_fable_5_2", lang="en")
        self.assertEqual(legacy_claude["architecture"], "claude_anthropic")
        self.assertEqual(legacy_claude["xml"], claude_en["xml"])

        # 3. Google Gemini (gemini_structured): Context & Facts FIRST + explicit anti-hallucination grounding
        gem_en = server.render_prompt_formats(SAMPLE_PILLARS, architecture="gemini_structured", lang="en")
        for heading in (
            "## 1. Reference Context & Facts",
            "## 2. Role & Scope",
            "## 3. Direct Imperative Task",
            "## 4. Constraints & Grounding Rules",
            "## 5. Structured Output Format",
        ):
            self.assertIn(heading, gem_en["markdown"])
        self.assertLess(gem_en["markdown"].index("## 1. Reference Context & Facts"), gem_en["markdown"].index("## 3. Direct Imperative Task"))
        self.assertTrue(gem_en["xml"].startswith('<gemini_prompt architecture="gemini_structured">'))

        gem_id = server.render_prompt_formats(SAMPLE_PILLARS, architecture="gemini_structured", lang="id")
        for heading in (
            "## 1. Konteks & Fakta Referensi",
            "## 2. Peran & Ruang Lingkup",
            "## 3. Tugas Utama",
            "## 4. Batasan & Aturan Grounding",
            "## 5. Format Output Terstruktur",
        ):
            self.assertIn(heading, gem_id["markdown"])
        self.assertIn("tanpa mengarang", gem_id["markdown"].lower())

        # Legacy Gemini alias resolves to gemini_structured
        legacy_gem = server.render_prompt_formats(SAMPLE_PILLARS, architecture="gemini_4_neon", lang="en")
        self.assertEqual(legacy_gem["architecture"], "gemini_structured")
        self.assertEqual(legacy_gem["markdown"], gem_en["markdown"])

    def test_reasoning_deepseek_coding_and_visual_structural_markers(self):
        # OpenAI Reasoning (o1 / o3 / o4-mini)
        o3_id = server.render_prompt_formats(SAMPLE_PILLARS, architecture="openai_reasoning", lang="id")
        for heading in ("# Tujuan & Konteks", "# Sudut Pandang Pakar", "# Spesifikasi & Kebutuhan", "# Batasan Mutlak", "# Kriteria Keberhasilan"):
            self.assertIn(heading, o3_id["markdown"])
        self.assertTrue(o3_id["xml"].startswith('<reasoning_prompt architecture="openai_reasoning" cot="stripped">'))

        # DeepSeek R1 (Zero-Shot Direct 4-section flow)
        r1_id = server.render_prompt_formats(SAMPLE_PILLARS, architecture="deepseek_r1", lang="id")
        for heading in ("### Tujuan & Konteks", "### Tugas Utama", "### Aturan & Batasan", "### Format Jawaban"):
            self.assertIn(heading, r1_id["markdown"])
        self.assertTrue(r1_id["xml"].startswith('<deepseek_r1_prompt architecture="deepseek_r1" cot="stripped">'))

        # Coding Agent (Read -> Edit -> Verify)
        code_id = server.render_prompt_formats(SAMPLE_PILLARS, architecture="coding_agent", lang="id")
        for heading in (
            "## Peran & Standar Teknis",
            "## Konteks Kode & Invarian",
            "## Rencana Kerja (Baca -> Ubah -> Verifikasi)",
            "## Batasan Rekayasa",
            "## Deliverable & Perintah Verifikasi",
        ):
            self.assertIn(heading, code_id["markdown"])
        self.assertTrue(code_id["xml"].startswith('<coding_agent_prompt architecture="coding_agent">'))

        # Visual Gen (Image AI: PROMPT + NEGATIVE + PARAMETERS + RINGKASAN VISUAL / VISUAL BRIEF + auto --ar)
        vis_pillars = {**SAMPLE_PILLARS, "context": "Editorial studio skincare bottle portrait 4:5 on warm stone"}
        vis_id = server.render_prompt_formats(vis_pillars, architecture="visual_gen", lang="id")
        self.assertIn("## RINGKASAN VISUAL", vis_id["markdown"])
        self.assertIn("## PROMPT", vis_id["markdown"])
        self.assertIn("## NEGATIVE PROMPT / --no", vis_id["markdown"])
        self.assertIn("## PARAMETERS", vis_id["markdown"])
        self.assertIn("--ar 4:5", vis_id["plain"])
        self.assertIn("PROMPT:", vis_id["plain"])
        self.assertIn("NEGATIVE PROMPT / --no:", vis_id["plain"])
        self.assertIn("PARAMETERS:", vis_id["plain"])
        self.assertIn("<visual_brief>", vis_id["xml"])

        vis_en = server.render_prompt_formats(vis_pillars, architecture="visual_gen", lang="en")
        self.assertIn("## VISUAL BRIEF", vis_en["markdown"])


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
            # Legacy SQL architecture alias resolves to openai_gpt
            code, data = self._post_generate({
                "raw_input": "Audit SQL query performance on PostgreSQL",
                "preset": "data_sql",
                "target_architecture": "data_sql_analytics",
            })
            self.assertEqual(code, 200)
            self.assertEqual(data["target_architecture"], "openai_gpt")
            self.assertEqual(data["detected_domain"], "data_sql")
            self.assertEqual(data["architecture_meta"]["badge"], "GPT-4o / 5")
            self.assertIn("# Instructions", data["rendered"]["markdown"])

            # Legacy Gemini alias resolves to gemini_structured
            code, data = self._post_generate({
                "raw_input": "Review SaaS MSA clauses",
                "preset": "legal_compliance",
                "target_architecture": "gemini_4_argon",
            })
            self.assertEqual(code, 200)
            self.assertEqual(data["target_architecture"], "gemini_structured")
            self.assertIn("## 1. Reference Context & Facts", data["rendered"]["markdown"])

            # Legacy Claude Fable alias resolves to claude_anthropic
            code, data = self._post_generate({
                "raw_input": "Long horizon refactor harness",
                "preset": "code_architecture",
                "architecture": "claude_fable",
            })
            self.assertEqual(code, 200)
            self.assertEqual(data["target_architecture"], "claude_anthropic")
            self.assertIn("<claude_prompt", data["rendered"]["xml"])

            # Legacy o3 alias resolves to openai_reasoning
            code, data = self._post_generate({
                "raw_input": "Optimize reasoning spec",
                "preset": "data_science_ml",
                "architecture": "o3",
            })
            self.assertEqual(code, 200)
            self.assertEqual(data["target_architecture"], "openai_reasoning")
            self.assertTrue(data["architecture_meta"]["cot_stripped"])

            # target_arch visual_gen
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

    def test_api_generate_cli_injects_conditional_architecture_rules_for_all_8(self):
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
            ("standard_5pillar", ("universal 5-pillar", "human readability")),
            ("openai_gpt", ("instructions-first", "human readability")),
            ("claude_anthropic", ("all-caps", "context")),
            ("gemini_structured", ("anti-hallucination", "reference context")),
            ("openai_reasoning", ("think step-by-step", "chain-of-thought", "goal-first")),
            ("deepseek_r1", ("think step-by-step", "zero-shot")),
            ("coding_agent", ("surgical diffs", "cli verification")),
            ("visual_gen", ("visual descriptors", "aspect ratio")),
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
        self.assertIn("'_cffi_backend'", spec_text)

    def test_preset_alias_and_indonesian_cot_stripping_parity(self):
        self.assertEqual(prompt_catalog.resolve_preset_id("coding"), "code_architecture")
        self.assertEqual(prompt_catalog.resolve_preset_id("visual"), "creative_visual")

        indo_cot = (
            "1. Analisis arsitektur layanan.\n"
            "Protokol Penalaran: uraikan alur penalaran secara sistematis langkah demi langkah (Chain-of-Thought) untuk memvalidasi asumsi.\n"
            "2. Sajikan solusi final."
        )
        cleaned = prompt_catalog.strip_cot_directives(indo_cot)
        self.assertNotIn("Protokol Penalaran", cleaned)
        self.assertNotIn("langkah demi langkah", cleaned.lower())
        self.assertNotIn("chain-of-thought", cleaned.lower())
        self.assertNotIn("()", cleaned)
        self.assertIn("1. Analisis arsitektur layanan.", cleaned)
        self.assertIn("2. Sajikan solusi final.", cleaned)


if __name__ == "__main__":
    unittest.main()
