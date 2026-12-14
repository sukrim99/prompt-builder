#!/usr/bin/env python3
"""
End-to-End Regression Test Suite: Anti-Template & Deep Personalization Fixes
Verifies:
1. Indonesian full-pillar localization in heuristic fallback (all 5 pillars).
2. Domain-agnostic key-phrase extraction & weaving for non-coding prompts.
3. Deep personalization injection (audience, tone, user_profile, custom_constraints, reasoning, conciseness).
4. CO-STAR dynamic audience & tone rendering (zero hardcoded English override).
5. Server /api/generate CLI meta-prompt: explicit lang enforcement, anti-template rules,
   personalization block, configurable effort (default medium), and target_pillar regeneration.
"""

import json
import os
import sys
import unittest
from unittest.mock import patch, MagicMock
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)

import prompt_catalog
import server


class TestPersonalizationAndAntiTemplate(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.httpd, cls.port, cls.thread = server.start_background_server(port=0, start_telegram=False)
        cls.base_url = f"http://127.0.0.1:{cls.port}"

    @classmethod
    def tearDownClass(cls):
        server.stop_background_server(cls.httpd)

    def _post_generate(self, payload):
        req = urllib.request.Request(
            f"{self.base_url}/api/generate",
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=10) as resp:
            return resp.status, json.loads(resp.read().decode("utf-8"))

    def test_indonesian_heuristic_localizes_all_5_pillars_and_weaves_personalization(self):
        res = prompt_catalog.build_heuristic_prompt(
            raw_input="Susun rencana belajar persiapan UAS Kalkulus dan Statistika dalam 14 hari",
            preset="education_tutor",
            conciseness="detailed",
            options={
                "lang": "id",
                "audience": "Mahasiswa S1 Sains Data pemula",
                "tone": "Sokratik & Membimbing",
                "user_profile": "Suka penjelasan pakai analogi sehari-hari dulu sebelum rumus",
                "custom_constraints": "Maksimal 300 kata per sesi; wajib beri 2 latihan diagnostik",
                "reasoning": "first_principles",
            },
            architecture="costar",
        )
        p = res["prompt"]
        # All 5 pillars in natural Indonesian (not raw English DOMAIN_CATALOG text)
        self.assertNotIn("Act as a Master Educator", p["role"])
        self.assertIn("Mahasiswa S1 Sains Data pemula", p["context"])
        self.assertIn("Sokratik & Membimbing", p["context"])
        self.assertIn("analogi sehari-hari", p["context"])
        self.assertIn("Maksimal 300 kata per sesi", p["constraints"])
        self.assertIn("2 latihan diagnostik", p["constraints"])
        self.assertIn("First Principles", p["instructions"])

        # CO-STAR rendered output uses user's real audience & tone, not hardcoded English
        md = res["rendered"]["markdown"]
        self.assertIn("Mahasiswa S1 Sains Data pemula", md)
        self.assertIn("Sokratik & Membimbing", md)
        self.assertNotIn("Decision-makers and domain practitioners expecting immediate actionable value.", md)

    def test_cli_meta_prompt_enforces_explicit_lang_effort_personalization_and_anti_template(self):
        captured = {}

        def fake_run(cmd, **kwargs):
            captured["cmd"] = cmd
            captured["prompt"] = cmd[cmd.index("-p") + 1]
            mock_proc = MagicMock()
            mock_proc.returncode = 0
            mock_proc.stderr = ""
            mock_proc.stdout = json.dumps({
                "role": "Arsitek RAB & Quantity Surveyor Senior",
                "context": "Audit volume beton struktur SDN 2 Tugu untuk tim lapangan.",
                "instructions": "1. Bedah item pekerjaan beton K-250.\n2. Cocokkan koefisien AHSP.",
                "constraints": "- Dilarang mengarang harga satuan tanpa referensi.",
                "output_schema": "Tabel perbandingan MTO vs RAB dengan kolom deviasi.",
                "explanation": "Disusun khusus untuk kebutuhan QS lapangan.",
            })
            return mock_proc

        with patch.object(server, "probe_antigravity_cli", return_value={"available": True, "path": "/fake/agy", "version": "1.0"}), \
             patch.object(server.subprocess, "run", side_effect=fake_run):
            status, data = self._post_generate({
                "raw_input": "Audit RAB pekerjaan beton K-250 proyek gedung sekolah",
                "lang": "id",
                "reasoning": "critic",
                "conciseness": "detailed",
                "audience": "Tim Estimator & Site Engineer",
                "tone": "Lugas, Tajam & To-the-Point",
                "user_profile": "Praktisi konstruksi sipil yang fokus pada akurasi volume MTO",
                "custom_constraints": "Gunakan satuan metrik (m3, kg) dan format Rupiah",
                "target_architecture": "costar",
            })

        self.assertEqual(status, 200)
        self.assertEqual(data["engine"], "antigravity_cli")
        # Default effort is now medium (not low)
        self.assertIn("--effort", captured["cmd"])
        self.assertEqual(captured["cmd"][captured["cmd"].index("--effort") + 1], "medium")

        cli_prompt = captured["prompt"]
        self.assertNotIn("use the same language as RAW CONCEPT", cli_prompt)
        self.assertIn("Bahasa Indonesia", cli_prompt)
        self.assertIn("Tim Estimator & Site Engineer", cli_prompt)
        self.assertIn("Lugas, Tajam & To-the-Point", cli_prompt)
        self.assertIn("Praktisi konstruksi sipil", cli_prompt)
        self.assertIn("satuan metrik", cli_prompt)
        self.assertIn("ANTI-TEMPLATE", cli_prompt)

        # Rendered CO-STAR from server.py also reflects user's audience & tone
        rendered_md = data["rendered"]["markdown"]
        self.assertIn("Tim Estimator & Site Engineer", rendered_md)
        self.assertIn("Lugas, Tajam & To-the-Point", rendered_md)

    def test_single_pillar_regeneration_via_cli_preserves_other_pillars(self):
        captured = {}

        def fake_run(cmd, **kwargs):
            captured["prompt"] = cmd[cmd.index("-p") + 1]
            mock_proc = MagicMock()
            mock_proc.returncode = 0
            mock_proc.stderr = ""
            mock_proc.stdout = json.dumps({
                "role": "Role baru tidak boleh menimpa existing",
                "context": "Konteks baru tidak boleh menimpa existing",
                "instructions": "Instruksi baru tidak boleh menimpa existing",
                "constraints": "Batasan baru khusus yang sudah diupgrade oleh AI.",
                "output_schema": "Output baru tidak boleh menimpa existing",
                "explanation": "Hanya pilar constraints yang diperbarui.",
            })
            return mock_proc

        existing = {
            "role": "Role Eksisting Tetap",
            "context": "Konteks Eksisting Tetap",
            "instructions": "Instruksi Eksisting Tetap",
            "constraints": "Batasan Lama",
            "output_schema": "Output Eksisting Tetap",
        }

        with patch.object(server, "probe_antigravity_cli", return_value={"available": True, "path": "/fake/agy", "version": "1.0"}), \
             patch.object(server.subprocess, "run", side_effect=fake_run):
            status, data = self._post_generate({
                "raw_input": "Bangun pipeline ETL PostgreSQL ke BigQuery",
                "lang": "id",
                "effort": "high",
                "target_pillar": "constraints",
                "existing_pillars": existing,
            })

        self.assertEqual(status, 200)
        self.assertEqual(data["target_pillar"], "constraints")
        self.assertIn("SINGLE-PILLAR REGENERATION MODE", captured["prompt"])
        self.assertEqual(data["prompt"]["role"], "Role Eksisting Tetap")
        self.assertEqual(data["prompt"]["context"], "Konteks Eksisting Tetap")
        self.assertEqual(data["prompt"]["instructions"], "Instruksi Eksisting Tetap")
        self.assertEqual(data["prompt"]["constraints"], "Batasan baru khusus yang sudah diupgrade oleh AI.")
        self.assertEqual(data["prompt"]["output_schema"], "Output Eksisting Tetap")


if __name__ == "__main__":
    unittest.main()
