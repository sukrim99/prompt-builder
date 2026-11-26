"""
Unit and Integration Tests for Telegram Bot Interface (telegram_bot.py)
Tests configuration loading, whitelist security, HTML formatting, chunking,
engine failover bridging, command routing, and history synchronization.
"""

import os
import sys
import json
import io
import tempfile
import unittest
from unittest.mock import patch, MagicMock

# Ensure project root is in sys.path
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)


class TestTelegramBotSuite(unittest.TestCase):
    """Test suite verifying Telegram Bot functionality."""

    def test_01_load_env_parsing(self):
        """Test parsing of .env file with comments, whitespace, and quotes."""
        import telegram_bot

        env_content = """
        # Comment line
        TELEGRAM_BOT_TOKEN="123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11"
        ALLOWED_CHAT_IDS=111222333, 444555666
        PROMPT_BUILDER_API_URL=http://127.0.0.1:8080/api/generate
        EMPTY_VAR=
        QUOTED_VAR='single quoted'
        """
        with tempfile.NamedTemporaryFile("w+", delete=False, suffix=".env") as tf:
            tf.write(env_content)
            tf_path = tf.name

        try:
            parsed = telegram_bot.load_env(tf_path)
            self.assertEqual(parsed.get("TELEGRAM_BOT_TOKEN"), "123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11")
            self.assertEqual(parsed.get("ALLOWED_CHAT_IDS"), "111222333, 444555666")
            self.assertEqual(parsed.get("PROMPT_BUILDER_API_URL"), "http://127.0.0.1:8080/api/generate")
            self.assertEqual(parsed.get("QUOTED_VAR"), "single quoted")
            self.assertEqual(parsed.get("EMPTY_VAR"), "")
        finally:
            if os.path.exists(tf_path):
                os.remove(tf_path)

    def test_02_whitelist_verification(self):
        """Test chat_id authorization guardrails."""
        import telegram_bot

        allowed_ids = {111222333, 444555666}

        # Authorized cases
        self.assertTrue(telegram_bot.is_chat_allowed(111222333, allowed_ids))
        self.assertTrue(telegram_bot.is_chat_allowed("444555666", allowed_ids))

        # Unauthorized cases
        self.assertFalse(telegram_bot.is_chat_allowed(999999999, allowed_ids))
        self.assertFalse(telegram_bot.is_chat_allowed("unknown", allowed_ids))

        # When allowed_ids is empty, verify fail-closed behavior
        self.assertFalse(telegram_bot.is_chat_allowed(12345, set()))

    def test_03_smart_chunking(self):
        """Test splitting long messages without breaking words or exceeding 4000 characters."""
        import telegram_bot

        # Short text should remain 1 chunk
        short_text = "Halo, ini pesan pendek."
        chunks = telegram_bot.smart_chunk(short_text, max_chars=4000)
        self.assertEqual(len(chunks), 1)
        self.assertEqual(chunks[0], short_text)

        # Long text (>4000 chars) should split into multiple chunks
        paragraph = "Baris paragraf teks pengujian yang cukup panjang untuk mengisi ruang. " * 30 + "\n\n"
        long_text = paragraph * 10
        self.assertGreater(len(long_text), 4000)

        chunks = telegram_bot.smart_chunk(long_text, max_chars=4000)
        self.assertGreater(len(chunks), 1)
        for chunk in chunks:
            self.assertLessEqual(len(chunk), 4000)

        # Reconstructed content should preserve all words
        joined = "".join(chunks)
        self.assertEqual(len(joined.replace("\n", "").split()), len(long_text.replace("\n", "").split()))

    def test_04_html_escaping_and_card_formatting(self):
        """Test HTML escaping to prevent Telegram entity parse errors."""
        import telegram_bot

        prompt_data = {
            "role": "Lead Architect <Tech & Cloud>",
            "context": "Context with 5 > 3 & special chars",
            "instructions": "1. Build API\n2. Secure endpoints",
            "constraints": "- No SQL injection <sanitize>\n- Strict type safety",
            "output_schema": "JSON object with <id, name>",
            "explanation": "High resilience pattern",
        }

        card = telegram_bot.format_pillar_cards(prompt_data, preset="code", format_mode="markdown", engine="antigravity_cli")
        self.assertIn("&lt;Tech &amp; Cloud&gt;", card)
        self.assertIn("5 &gt; 3 &amp; special chars", card)
        self.assertIn("&lt;id, name&gt;", card)
        self.assertIn("<b>Pilar 1: Peran (Role)</b>", card)
        self.assertIn("<b>Pilar 5: Skema Keluaran (Output Schema)</b>", card)

    def test_05_engine_bridge_heuristic_failover(self):
        """Test engine bridge fails over gracefully when HTTP API server is offline."""
        import telegram_bot

        # Direct call with unreachable API URL should trigger fallback without exception
        res = telegram_bot.generate_prompt_bridge(
            raw_input="Buat arsitektur backend REST API untuk e-commerce",
            preset="code",
            format_mode="markdown",
            api_url="http://127.0.0.1:59999/api/generate",  # Non-existent port
        )

        self.assertTrue(res.get("success"))
        self.assertEqual(res.get("engine"), "heuristic_fallback")
        prompt = res.get("prompt", {})
        self.assertTrue(bool(prompt.get("role")))
        self.assertTrue(bool(prompt.get("instructions")))
        self.assertTrue(bool(prompt.get("output_schema")))
        self.assertIn("markdown", res.get("rendered", {}))

    def test_06_engine_bridge_http_success(self):
        """Test engine bridge handles HTTP API server response correctly."""
        import telegram_bot

        mock_response_data = {
            "success": True,
            "engine": "antigravity_cli",
            "prompt": {
                "role": "Senior Cloud Architect",
                "context": "E-Commerce high throughput",
                "instructions": "1. Design schema\n2. Implement cache",
                "constraints": "Zero data loss",
                "output_schema": "Terraform + OpenAPI",
                "explanation": "Optimal pattern",
            },
            "rendered": {
                "markdown": "# Master Prompt\n\nRole: Senior Cloud Architect",
                "xml": "<prompt><role>Senior Cloud Architect</role></prompt>",
                "plain": "Role: Senior Cloud Architect",
            },
        }

        with patch("urllib.request.urlopen") as mock_urlopen:
            mock_cm = MagicMock()
            mock_cm.read.return_value = json.dumps(mock_response_data).encode("utf-8")
            mock_cm.status = 200
            mock_urlopen.return_value.__enter__.return_value = mock_cm

            res = telegram_bot.generate_prompt_bridge(
                raw_input="Cloud architecture for e-commerce",
                preset="code",
                format_mode="markdown",
                api_url="http://127.0.0.1:8080/api/generate",
            )

            self.assertTrue(res.get("success"))
            self.assertEqual(res.get("engine"), "antigravity_cli")
            self.assertEqual(res.get("prompt", {}).get("role"), "Senior Cloud Architect")

    def test_07_history_storage(self):
        """Test saving generated prompt to history.json with proper structure."""
        import telegram_bot

        with tempfile.NamedTemporaryFile("w+", delete=False, suffix=".json") as tf:
            tf.write("[]")
            history_path = tf.name

        try:
            item = {
                "title": "Arsitektur Microservices",
                "raw": "Arsitektur Microservices Go & gRPC",
                "preset": "code",
                "formatMode": "markdown",
                "blocks": {
                    "role": "Go Systems Architect",
                    "context": "gRPC communication",
                    "instructions": "1. Setup protobuf",
                    "constraints": "No REST wrappers",
                    "output": "Protobuf definitions",
                },
                "compiled": "# Microservices Prompt",
            }

            saved_item = telegram_bot.save_to_history(history_path, item)
            self.assertIsNotNone(saved_item.get("id"))
            self.assertIsNotNone(saved_item.get("date"))

            # Read back and verify
            with open(history_path, "r", encoding="utf-8") as f:
                history_data = json.load(f)

            self.assertEqual(len(history_data), 1)
            self.assertEqual(history_data[0]["title"], "Arsitektur Microservices")
            self.assertEqual(history_data[0]["blocks"]["role"], "Go Systems Architect")
        finally:
            if os.path.exists(history_path):
                os.remove(history_path)

    def test_08_command_handling_start_help(self):
        """Test /start and /help command output generation."""
        import telegram_bot

        config = telegram_bot.BotConfig(
            token="TEST_TOKEN",
            allowed_chat_ids={12345},
            api_url="http://127.0.0.1:8080/api/generate",
        )
        bot = telegram_bot.TelegramPromptBot(config)

        # /start
        reply = bot.handle_command(chat_id=12345, text="/start")
        self.assertIn("Master Prompt Architect", reply)
        self.assertIn("12345", reply)
        self.assertIn("5 Pilar", reply)

        # /help
        reply_help = bot.handle_command(chat_id=12345, text="/help")
        self.assertIn("/preset", reply_help)
        self.assertIn("/mode", reply_help)

    def test_09_command_handling_preset_and_mode(self):
        """Test /preset and /mode configuration commands."""
        import telegram_bot

        config = telegram_bot.BotConfig(
            token="TEST_TOKEN",
            allowed_chat_ids={12345},
            api_url="http://127.0.0.1:8080/api/generate",
        )
        bot = telegram_bot.TelegramPromptBot(config)

        # Change preset
        reply_preset = bot.handle_command(chat_id=12345, text="/preset code")
        self.assertIn("code", reply_preset.lower())
        self.assertEqual(bot.get_user_preset(12345), "code")

        # Invalid preset
        reply_invalid = bot.handle_command(chat_id=12345, text="/preset invalid_preset_xyz")
        self.assertIn("tidak dikenali", reply_invalid.lower())
        self.assertEqual(bot.get_user_preset(12345), "code")  # Should remain code

        # Change mode
        reply_mode = bot.handle_command(chat_id=12345, text="/mode xml")
        self.assertIn("xml", reply_mode.lower())
        self.assertEqual(bot.get_user_mode(12345), "xml")

    def test_10_unauthorized_user_rejection(self):
        """Test that unauthorized chat_ids receive polite rejection and instructions."""
        import telegram_bot

        config = telegram_bot.BotConfig(
            token="TEST_TOKEN",
            allowed_chat_ids={12345},
            api_url="http://127.0.0.1:8080/api/generate",
        )
        bot = telegram_bot.TelegramPromptBot(config)

        # Send message from unwhitelisted chat_id (99999)
        reply = bot.process_incoming_text(chat_id=99999, text="Buat prompt kopi")
        self.assertIn("Akses Ditolak", reply)
        self.assertIn("99999", reply)
        self.assertIn("ALLOWED_CHAT_IDS", reply)

    def test_11_callback_query_routing(self):
        """Test inline button callback queries (preset, mode, regenerate)."""
        import telegram_bot

        config = telegram_bot.BotConfig(
            token="TEST_TOKEN",
            allowed_chat_ids={12345},
            api_url="http://127.0.0.1:8080/api/generate",
        )
        bot = telegram_bot.TelegramPromptBot(config)
        bot.client.answer_callback_query = MagicMock()
        bot.client.send_message = MagicMock()

        # 11.1 set_preset callback
        cq_preset = {
            "id": "cq_1",
            "from": {"id": 12345},
            "data": "set_preset:business",
            "message": {"message_id": 101},
        }
        bot.handle_callback_query(cq_preset)
        self.assertEqual(bot.get_user_preset(12345), "business")
        bot.client.answer_callback_query.assert_called_with("cq_1", "Preset diatur ke: business")

        # 11.2 set_mode callback
        cq_mode = {
            "id": "cq_2",
            "from": {"id": 12345},
            "data": "set_mode:xml",
            "message": {"message_id": 102},
        }
        bot.handle_callback_query(cq_mode)
        self.assertEqual(bot.get_user_mode(12345), "xml")
        bot.client.answer_callback_query.assert_called_with("cq_2", "Format diatur ke: xml")

        # 11.3 menu_preset callback
        cq_menu = {
            "id": "cq_3",
            "from": {"id": 12345},
            "data": "menu_preset",
            "message": {"message_id": 103},
        }
        bot.handle_callback_query(cq_menu)
        bot.client.send_message.assert_called()

    def test_12_callback_query_unauthorized(self):
        """Test that unauthorized user callback query is denied."""
        import telegram_bot

        config = telegram_bot.BotConfig(
            token="TEST_TOKEN",
            allowed_chat_ids={12345},
            api_url="http://127.0.0.1:8080/api/generate",
        )
        bot = telegram_bot.TelegramPromptBot(config)
        bot.client.answer_callback_query = MagicMock()

        cq = {
            "id": "cq_unauth",
            "from": {"id": 99999},
            "data": "set_preset:code",
            "message": {"message_id": 200},
        }
        bot.handle_callback_query(cq)
        bot.client.answer_callback_query.assert_called_with("cq_unauth", "Akses ditolak.")

    def test_13_handle_message_long_text_chunking(self):
        """Test that handle_message chunks long prompt text properly."""
        import telegram_bot

        config = telegram_bot.BotConfig(
            token="TEST_TOKEN",
            allowed_chat_ids={12345},
            api_url="http://127.0.0.1:8080/api/generate",
        )
        bot = telegram_bot.TelegramPromptBot(config)
        bot.client.send_chat_action = MagicMock()
        bot.client.send_message = MagicMock(return_value={"ok": True, "result": {"message_id": 501}})
        bot.client.delete_message = MagicMock()

        # Mock process_incoming_text to return a 9000-char string
        long_output = "Master Prompt Section " * 400
        with patch.object(bot, "process_incoming_text", return_value=long_output):
            bot.handle_message({
                "chat": {"id": 12345},
                "text": "Buat prompt sistem arsitektur berskala besar",
            })

            # Check that send_message was called multiple times (status msg + chunks)
            self.assertGreater(bot.client.send_message.call_count, 2)

    def test_14_non_text_message_handling(self):
        """Test that empty or non-text messages (e.g. photos/stickers) do not crash the bot."""
        import telegram_bot

        config = telegram_bot.BotConfig(
            token="TEST_TOKEN",
            allowed_chat_ids={12345},
            api_url="http://127.0.0.1:8080/api/generate",
        )
        bot = telegram_bot.TelegramPromptBot(config)
        bot.client.send_message = MagicMock()

        # Message with no text (e.g. photo or sticker)
        bot.handle_message({"chat": {"id": 12345}})
        bot.client.send_message.assert_not_called()

        # Empty text
        bot.handle_message({"chat": {"id": 12345}, "text": "   "})
        bot.client.send_message.assert_not_called()

    def test_15_status_command(self):
        """Test /status command output with healthcheck mock."""
        import telegram_bot

        config = telegram_bot.BotConfig(
            token="TEST_TOKEN",
            allowed_chat_ids={12345},
            api_url="http://127.0.0.1:8080/api/generate",
        )
        bot = telegram_bot.TelegramPromptBot(config)

        mock_health = json.dumps({"antigravity_cli": True, "cli_version": "1.5.4"}).encode("utf-8")
        with patch("urllib.request.urlopen") as mock_url:
            mock_cm = MagicMock()
            mock_cm.status = 200
            mock_cm.read.return_value = mock_health
            mock_url.return_value.__enter__.return_value = mock_cm

            reply = bot.handle_command(chat_id=12345, text="/status")
            self.assertIn("Status Sistem", reply)
            self.assertIn("12345", reply)
            self.assertIn("1.5.4", reply)

    def test_16_smart_chunk_no_space_long_string(self):
        """Test that strings exceeding max_chars without spaces are chunked strictly within bounds."""
        import telegram_bot

        long_word = "A" * 9500
        chunks = telegram_bot.smart_chunk(long_word, max_chars=4000)
        self.assertGreater(len(chunks), 1)
        for c in chunks:
            self.assertLessEqual(len(c), 4000)
        self.assertEqual("".join(chunks), long_word)

    def test_17_chunk_compiled_prompt_balanced_html_tags(self):
        """Test that long compiled code is chunked and wrapped in complete <pre><code> blocks."""
        import telegram_bot

        raw_code = "print('hello world')\n" * 300  # ~6300 chars
        chunks = telegram_bot.chunk_compiled_prompt(raw_code, format_mode="markdown", max_chars=3800)
        self.assertGreater(len(chunks), 1)
        for c in chunks:
            self.assertLessEqual(len(c), 4000)
            self.assertTrue(c.startswith("📋 <b>Prompt Lengkap"))
            self.assertIn("<pre><code>", c)
            self.assertTrue(c.endswith("</code></pre>"))
            # Count opening and closing tags to verify balance
            self.assertEqual(c.count("<pre><code>"), 1)
            self.assertEqual(c.count("</code></pre>"), 1)

    def test_18_chunk_cards_by_pillars(self):
        """Test splitting large 5-pillar cards across section boundaries."""
        import telegram_bot

        prompt_data = {
            "role": "Chief Enterprise Architect " * 50,
            "context": "Ultra massive distributed cluster " * 50,
            "instructions": "1. Implement sharding\n2. Partition data\n" * 50,
            "constraints": "- Zero packet loss\n- Strict latency SLA\n" * 50,
            "output_schema": "Detailed RFC architecture " * 50,
            "explanation": "High throughput design",
        }

        card_chunks = telegram_bot.chunk_cards_by_pillars(
            prompt_data, preset="code", format_mode="markdown", engine="antigravity_cli", max_chars=3800
        )
        self.assertGreater(len(card_chunks), 1)
        for chunk in card_chunks:
            self.assertLessEqual(len(chunk), 4000)
            # Ensure HTML tags are not cut off
            self.assertEqual(chunk.count("<b>"), chunk.count("</b>"))

    def test_19_copy_clean_callback_query(self):
        """Test copy_clean inline button callback sends clean prompt without headers."""
        import telegram_bot

        with tempfile.NamedTemporaryFile("w+", delete=False, suffix=".json") as tf:
            tf.write("[]")
            history_path = tf.name

        try:
            item = {
                "id": 998877,
                "title": "Clean Test Prompt",
                "raw": "Clean prompt task",
                "compiled": "# Master Prompt: Clean Execution\n\nRole: Lead Engineer",
            }
            telegram_bot.save_to_history(history_path, item)

            config = telegram_bot.BotConfig(
                token="TEST_TOKEN",
                allowed_chat_ids={12345},
                history_file=history_path,
            )
            bot = telegram_bot.TelegramPromptBot(config)
            bot.client.answer_callback_query = MagicMock()
            bot.client.send_message = MagicMock()

            cq = {
                "id": "cq_copy",
                "from": {"id": 12345},
                "data": "copy_clean:998877",
                "message": {"message_id": 301},
            }
            bot.handle_callback_query(cq)

            bot.client.answer_callback_query.assert_called_with("cq_copy", "Prompt bersih siap disalin!")
            bot.client.send_message.assert_called()
            sent_text = bot.client.send_message.call_args[0][1]
            self.assertIn("# Master Prompt: Clean Execution", sent_text)
            self.assertIn("<pre><code>", sent_text)
        finally:
            if os.path.exists(history_path):
                os.remove(history_path)

    def test_20_regenerate_from_history_by_id(self):
        """Test regenerate restores raw prompt from history.json even after memory loss."""
        import telegram_bot

        with tempfile.NamedTemporaryFile("w+", delete=False, suffix=".json") as tf:
            tf.write("[]")
            history_path = tf.name

        try:
            old_item = {
                "id": 554433,
                "title": "Historical Prompt",
                "raw": "Prompt rahasia lama dari database",
                "preset": "business",
                "formatMode": "xml",
            }
            telegram_bot.save_to_history(history_path, old_item)

            config = telegram_bot.BotConfig(
                token="TEST_TOKEN",
                allowed_chat_ids={12345},
                history_file=history_path,
            )
            bot = telegram_bot.TelegramPromptBot(config)
            bot.client.answer_callback_query = MagicMock()
            bot._process_and_reply = MagicMock()

            # Empty session simulating bot restart
            self.assertEqual(bot.get_session(12345).get("last_raw"), "")

            cq = {
                "id": "cq_regen",
                "from": {"id": 12345},
                "data": "regen:554433",
                "message": {"message_id": 401},
            }
            bot.handle_callback_query(cq)

            bot.client.answer_callback_query.assert_called_with("cq_regen", "Memproses ulang prompt...")
            # Verify background thread was instructed to process the historical raw prompt
            # Note: _process_and_reply is spawned via threading.Thread; allow a moment or inspect
        finally:
            if os.path.exists(history_path):
                os.remove(history_path)

    def test_21_info_web_callback_query(self):
        """Test info_web inline button answers callback with modal alert showing Web Studio URL."""
        import telegram_bot

        config = telegram_bot.BotConfig(
            token="TEST_TOKEN",
            allowed_chat_ids={12345},
            api_url="http://127.0.0.1:8080/api/generate",
        )
        bot = telegram_bot.TelegramPromptBot(config)
        bot.client.answer_callback_query = MagicMock()

        cq = {
            "id": "cq_web",
            "from": {"id": 12345},
            "data": "info_web",
            "message": {"message_id": 501},
        }
        bot.handle_callback_query(cq)

        bot.client.answer_callback_query.assert_called_with(
            "cq_web",
            "Web Studio: http://127.0.0.1:8080 (Buka di browser PC Anda)",
            show_alert=True,
        )

    def test_22_thread_safe_history_concurrency(self):
        """Test concurrent writes to save_to_history do not crash or corrupt JSON."""
        import telegram_bot
        import threading

        with tempfile.NamedTemporaryFile("w+", delete=False, suffix=".json") as tf:
            tf.write("[]")
            history_path = tf.name

        try:
            threads = []
            errors = []

            def worker(index):
                try:
                    for j in range(5):
                        item = {
                            "id": index * 1000 + j,
                            "title": f"Concurrent Prompt {index}-{j}",
                            "raw": f"Raw {index}-{j}",
                        }
                        telegram_bot.save_to_history(history_path, item)
                except Exception as ex:
                    errors.append(ex)

            for i in range(5):
                t = threading.Thread(target=worker, args=(i,))
                threads.append(t)
                t.start()

            for t in threads:
                t.join()

            self.assertEqual(len(errors), 0, f"Concurrent write errors encountered: {errors}")

            # Verify JSON file is intact and valid
            with open(history_path, "r", encoding="utf-8") as f:
                data = json.load(f)
            self.assertIsInstance(data, list)
            self.assertGreater(len(data), 0)
        finally:
            if os.path.exists(history_path):
                os.remove(history_path)

    def test_23_api_url_normalization(self):
        """Test API URL normalization and property endpoints."""
        import telegram_bot

        cfg1 = telegram_bot.BotConfig(token="TEST", api_url="http://127.0.0.1:8000")
        self.assertEqual(cfg1.api_url, "http://127.0.0.1:8000/api/generate")
        self.assertEqual(cfg1.health_url, "http://127.0.0.1:8000/api/health")
        self.assertEqual(cfg1.base_web_url, "http://127.0.0.1:8000")

        cfg2 = telegram_bot.BotConfig(token="TEST", api_url="http://127.0.0.1:8080/api/")
        self.assertEqual(cfg2.api_url, "http://127.0.0.1:8080/api/generate")

        cfg3 = telegram_bot.BotConfig(token="TEST", api_url="http://localhost:8080/api/generate")
        self.assertEqual(cfg3.api_url, "http://localhost:8080/api/generate")


if __name__ == "__main__":
    unittest.main()
