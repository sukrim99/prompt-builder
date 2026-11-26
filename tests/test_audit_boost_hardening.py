#!/usr/bin/env python3
"""
Test Suite for 360-Degree Audit Hardening and Optimizations:
- Windows Path Canonicalization Bypass (trailing dots, spaces, 8.3, directory traversal)
- Strict Dynamic CORS (loopback origins vs untrusted external origins)
- Defense-in-Depth HTTP Security Headers
- HTTP Gzip Compression Middleware (static files and JSON responses)
- Telegram Bot Fail-Closed Whitelist
- Concurrency & Multi-Process File Locking Resilience
"""

import os
import sys
import json
import gzip
import unittest
from unittest.mock import MagicMock, patch

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

import server
import telegram_bot
from tests.test_backend import execute_mock_request


class TestAuditHardeningSuite(unittest.TestCase):
    """Deep verification of all P0, P1, and P2 security and performance fixes."""

    # -------------------------------------------------------------------------
    # 1. Windows Static File Path Canonicalization & Allowlist Hardening
    # -------------------------------------------------------------------------
    def test_01_windows_dot_space_canonicalization_blocked(self):
        """Attempts to bypass suffix checks using Windows NTFS trailing dots/spaces, traversal, ADS, or 8.3 aliases must return 403."""
        bypass_paths = [
            "/server.py.",
            "/server.py%20",
            "/server.py.",
            "/server.py...",
            "/history.json.",
            "/history.json%20",
            "/.env.",
            "/.env%20",
            "/.env",
            "/.env.example",
            "/.env.example.",
            "/run.bat.",
            "/run.bat%20",
            "/design-system/../.env.",
            "/design-system/../server.py.",
            "/tests/test_backend.py.",
            "/graphify-out/graph.json.",
            "/.",
            "/..",
            "/...",
            "/....",
            "/..%20.",
            "/tests/...",
            "/server.py::$DATA",
            "/TELEGR~1.PY",
            "/index.html:stream",
        ]
        for path in bypass_paths:
            raw_req = f"GET {path} HTTP/1.1\r\nHost: localhost\r\n\r\n"
            status, headers, body = execute_mock_request(raw_req)
            self.assertEqual(
                status, 403,
                f"Path bypass {path} must be blocked with HTTP 403, got {status}"
            )

    def test_02_allowed_static_extensions_served(self):
        """Allowed static files (.html, .css, .js) within root must be served with HTTP 200."""
        for path in ["/", "/index.html", "/styles.css", "/app.js"]:
            raw_req = f"GET {path} HTTP/1.1\r\nHost: localhost\r\n\r\n"
            status, headers, body = execute_mock_request(raw_req)
            self.assertEqual(status, 200, f"Allowed static path {path} should return HTTP 200, got {status}")
            self.assertGreater(len(body), 0)

    # -------------------------------------------------------------------------
    # 2. Strict Dynamic CORS & Defense-in-Depth Headers
    # -------------------------------------------------------------------------
    def test_03_cors_loopback_allowed(self):
        """Loopback origins (localhost, 127.0.0.1, [::1]) must be reflected with Vary: Origin."""
        valid_origins = [
            "http://localhost",
            "http://localhost:8000",
            "http://localhost:3000",
            "http://127.0.0.1",
            "http://127.0.0.1:8080",
            "http://[::1]:8080",
            "https://localhost:8443",
        ]
        for origin in valid_origins:
            raw_req = f"GET /api/health HTTP/1.1\r\nHost: localhost\r\nOrigin: {origin}\r\n\r\n"
            status, headers, body = execute_mock_request(raw_req)
            self.assertEqual(status, 200)
            self.assertEqual(headers.get("access-control-allow-origin"), origin)
            self.assertIn("Origin", headers.get("vary", ""))

    def test_04_cors_external_untrusted_rejected(self):
        """Untrusted external origins must NOT receive Access-Control-Allow-Origin, but MUST receive Vary: Origin."""
        bad_origins = [
            "http://evil.com",
            "https://attacker.org",
            "http://localhost.evil.com",
            "http://127.0.0.1.attacker.net",
            "null",
        ]
        for origin in bad_origins:
            raw_req = f"GET /api/health HTTP/1.1\r\nHost: localhost\r\nOrigin: {origin}\r\n\r\n"
            status, headers, body = execute_mock_request(raw_req)
            self.assertEqual(status, 200)
            self.assertIsNone(headers.get("access-control-allow-origin"))
            self.assertIn("Origin", headers.get("vary", ""))

    def test_05_options_cors_preflight(self):
        """OPTIONS preflight with loopback origin returns 204 with CORS headers; untrusted origin does not."""
        # Valid loopback origin
        raw_req = "OPTIONS /api/generate HTTP/1.1\r\nHost: localhost\r\nOrigin: http://localhost:8080\r\n\r\n"
        status, headers, body = execute_mock_request(raw_req)
        self.assertEqual(status, 204)
        self.assertEqual(headers.get("access-control-allow-origin"), "http://localhost:8080")
        self.assertIn("POST", headers.get("access-control-allow-methods", ""))

        # Untrusted origin
        raw_bad = "OPTIONS /api/generate HTTP/1.1\r\nHost: localhost\r\nOrigin: http://malicious.com\r\n\r\n"
        status, headers, body = execute_mock_request(raw_bad)
        self.assertEqual(status, 204)
        self.assertIsNone(headers.get("access-control-allow-origin"))

    def test_06_defense_in_depth_security_headers(self):
        """Every response must contain nosniff, SAMEORIGIN, and strict-origin-when-cross-origin."""
        raw_req = "GET /index.html HTTP/1.1\r\nHost: localhost\r\n\r\n"
        status, headers, body = execute_mock_request(raw_req)
        self.assertEqual(headers.get("x-content-type-options"), "nosniff")
        self.assertEqual(headers.get("x-frame-options"), "SAMEORIGIN")
        self.assertEqual(headers.get("referrer-policy"), "strict-origin-when-cross-origin")

    # -------------------------------------------------------------------------
    # 3. HTTP Gzip Compression Middleware
    # -------------------------------------------------------------------------
    def test_07_gzip_compression_static_file(self):
        """Requests for static files > 1KB with Accept-Encoding: gzip must be compressed."""
        # /app.js is ~124 KB
        raw_req = "GET /app.js HTTP/1.1\r\nHost: localhost\r\nAccept-Encoding: gzip, deflate\r\n\r\n"
        status, headers, body = execute_mock_request(raw_req)
        self.assertEqual(status, 200)
        self.assertEqual(headers.get("content-encoding"), "gzip")
        decompressed = gzip.decompress(body)
        with open(os.path.join(BASE_DIR, "app.js"), "rb") as f:
            expected = f.read()
        self.assertEqual(decompressed, expected)
        self.assertLess(len(body), len(expected))

    def test_08_no_gzip_without_accept_encoding(self):
        """Requests without Accept-Encoding: gzip or with gzip;q=0 must return uncompressed content."""
        # Case A: No Accept-Encoding
        raw_req = "GET /styles.css HTTP/1.1\r\nHost: localhost\r\n\r\n"
        status, headers, body = execute_mock_request(raw_req)
        self.assertEqual(status, 200)
        self.assertIsNone(headers.get("content-encoding"))
        with open(os.path.join(BASE_DIR, "styles.css"), "rb") as f:
            expected = f.read()
        self.assertEqual(body, expected)

        # Case B: Explicit gzip;q=0
        raw_q0 = "GET /app.js HTTP/1.1\r\nHost: localhost\r\nAccept-Encoding: gzip;q=0\r\n\r\n"
        status, headers, body = execute_mock_request(raw_q0)
        self.assertEqual(status, 200)
        self.assertIsNone(headers.get("content-encoding"))
        with open(os.path.join(BASE_DIR, "app.js"), "rb") as f:
            expected_app = f.read()
        self.assertEqual(body, expected_app)

    def test_09_gzip_compression_api_json_large_payload(self):
        """API JSON responses > 1KB with Accept-Encoding: gzip must be compressed."""
        # Inject items to history to ensure payload > 1KB
        items = [{"id": 1000 + i, "title": f"History prompt item title number {i}", "raw": "Large text content " * 10} for i in range(10)]
        with patch.object(telegram_bot, "read_history", return_value=items):
            raw_req = "GET /api/history HTTP/1.1\r\nHost: localhost\r\nAccept-Encoding: gzip\r\n\r\n"
            status, headers, body = execute_mock_request(raw_req)
            self.assertEqual(status, 200)
            self.assertEqual(headers.get("content-encoding"), "gzip")
            decompressed = gzip.decompress(body)
            data = json.loads(decompressed.decode("utf-8"))
            self.assertTrue(data.get("success"))
            self.assertEqual(len(data.get("history")), 10)

    # -------------------------------------------------------------------------
    # 4. Telegram Bot Fail-Closed Whitelist
    # -------------------------------------------------------------------------
    def test_10_telegram_empty_whitelist_fails_closed(self):
        """is_chat_allowed with empty allowed_chat_ids must fail closed and reject any chat_id."""
        self.assertFalse(telegram_bot.is_chat_allowed(12345, set()))
        self.assertFalse(telegram_bot.is_chat_allowed("12345", set()))
        self.assertFalse(telegram_bot.is_chat_allowed(0, set()))
        self.assertFalse(telegram_bot.is_chat_allowed(None, set()))

    def test_11_telegram_bot_unauthorized_rejection_messaging(self):
        """When whitelist is empty, user prompt is rejected and informed of their chat_id."""
        config = telegram_bot.BotConfig(
            token="TEST_TOKEN",
            allowed_chat_ids=set(),  # Empty whitelist
        )
        bot = telegram_bot.TelegramPromptBot(config)
        bot.client.send_message = MagicMock()

        # Direct plain text process
        reply = bot.process_incoming_text(chat_id=778899, text="Ide prompt rahasia")
        self.assertIn("Akses Ditolak", reply)
        self.assertIn("778899", reply)
        self.assertIn("ALLOWED_CHAT_IDS=778899", reply)

        # Message dispatch
        bot.handle_message({"chat": {"id": 778899}, "text": "Ide prompt"})
        bot.client.send_message.assert_called_once()
        sent_reply = bot.client.send_message.call_args[0][1]
        self.assertIn("Akses Ditolak", sent_reply)
        self.assertIn("778899", sent_reply)

    # -------------------------------------------------------------------------
    # 5. Multi-Process Resilient History Concurrency
    # -------------------------------------------------------------------------
    def test_12_resilient_read_write_history_concurrency(self):
        """save_to_history and read_history handle concurrent writes and simulated lock contention."""
        import tempfile
        import threading

        with tempfile.NamedTemporaryFile("w+", delete=False, suffix=".json") as tf:
            tf.write("[]")
            hist_path = tf.name

        try:
            errors = []
            def writer_worker(idx):
                for j in range(5):
                    try:
                        telegram_bot.save_to_history(hist_path, {
                            "id": idx * 100 + j,
                            "title": f"Prompt {idx}-{j}",
                            "raw": f"Raw {idx}-{j}",
                        })
                    except Exception as e:
                        errors.append(e)

            def reader_worker():
                for _ in range(5):
                    try:
                        telegram_bot.read_history(hist_path)
                    except Exception as e:
                        errors.append(e)

            threads = []
            for i in range(4):
                threads.append(threading.Thread(target=writer_worker, args=(i,)))
                threads.append(threading.Thread(target=reader_worker))

            for t in threads:
                t.start()
            for t in threads:
                t.join()

            self.assertEqual(len(errors), 0, f"Concurrency errors encountered: {errors}")
            final_items = telegram_bot.read_history(hist_path)
            self.assertIsInstance(final_items, list)
            self.assertGreater(len(final_items), 0)
        finally:
            if os.path.exists(hist_path):
                os.remove(hist_path)

    # -------------------------------------------------------------------------
    # 6. HTTP HEAD Requests Spec Compliance (RFC 7231 / RFC 9110)
    # -------------------------------------------------------------------------
    def test_13_head_requests_handling(self):
        """HEAD requests to API and static files must return valid status and headers with strictly 0 body bytes."""
        endpoints = [
            ("/api/health", 200, "application/json"),
            ("/api/history", 200, "application/json"),
            ("/app.js", 200, "application/javascript"),
            ("/server.py.", 403, "application/json"),
            ("/favicon.ico", 204, "image/x-icon"),
        ]
        for path, exp_status, exp_content_type in endpoints:
            raw_req = f"HEAD {path} HTTP/1.1\r\nHost: localhost\r\n\r\n"
            status, headers, body = execute_mock_request(raw_req)
            self.assertEqual(status, exp_status, f"HEAD {path} expected status {exp_status}, got {status}")
            self.assertIn(exp_content_type, headers.get("content-type", ""))
            self.assertEqual(len(body), 0, f"HEAD {path} MUST NOT return a body, got {len(body)} bytes")

    # -------------------------------------------------------------------------
    # 7. Telegram Status Command Fail-Closed State Verification
    # -------------------------------------------------------------------------
    def test_14_telegram_status_command_empty_whitelist(self):
        """When whitelist is empty, /status output must indicate locked / fail-closed state instead of 'Terbuka'."""
        config = telegram_bot.BotConfig(
            token="TEST_TOKEN",
            allowed_chat_ids=set(),
            api_url="http://127.0.0.1:8080/api/generate",
        )
        bot = telegram_bot.TelegramPromptBot(config)
        reply = bot.handle_command(chat_id=12345, text="/status")
        self.assertIn("Terkunci (Fail-Closed / Kosong)", reply)
        self.assertNotIn("Terbuka", reply)


if __name__ == "__main__":
    unittest.main()
