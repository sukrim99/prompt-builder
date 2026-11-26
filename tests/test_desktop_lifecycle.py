#!/usr/bin/env python3
"""
Unit & Lifecycle Tests for Prompt Builder Studio Desktop Wrapper.
Covers:
- server.py frozen vs unfrozen path resolution (get_asset_dir, get_data_dir)
- SUBPROCESS_CREATION_FLAGS on Windows and creationflags passed to all 3 subprocess.run calls
- start_background_server / stop_background_server (mocked + live loopback)
- DesktopApi.get_runtime_info() and DesktopApi.export_markdown() (save str, save tuple, cancel, path traversal)
- Multi-res PNG-in-ICO validation for assets/app.ico (when present)
"""

import io
import json
import os
import struct
import subprocess
import sys
import tempfile
import threading
import unittest
import urllib.error
import urllib.request
from unittest.mock import MagicMock, patch

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

import server
from tests.test_backend import execute_mock_request


class TestServerPathResolution(unittest.TestCase):
    """Tests frozen vs unfrozen asset/data directory resolution."""

    def test_unfrozen_paths_return_directory(self):
        with patch.object(sys, "frozen", False, create=True):
            self.assertEqual(server.get_asset_dir(), server.DIRECTORY)
            self.assertEqual(server.get_data_dir(), server.DIRECTORY)

    def test_frozen_asset_dir_uses_meipass(self):
        with tempfile.TemporaryDirectory() as tmp_meipass:
            with patch.object(sys, "frozen", True, create=True), \
                 patch.object(sys, "_MEIPASS", tmp_meipass, create=True):
                self.assertEqual(server.get_asset_dir(), tmp_meipass)

    def test_frozen_data_dir_uses_localappdata_and_creates_dir(self):
        with tempfile.TemporaryDirectory() as tmp_local:
            expected = os.path.join(tmp_local, "PromptBuilder")
            self.assertFalse(os.path.exists(expected))
            with patch.object(sys, "frozen", True, create=True), \
                 patch.dict(os.environ, {"LOCALAPPDATA": tmp_local}, clear=False):
                resolved = server.get_data_dir()
                self.assertEqual(resolved, expected)
                self.assertTrue(os.path.isdir(expected))

    def test_module_level_exports_present(self):
        self.assertTrue(hasattr(server, "IS_FROZEN"))
        self.assertTrue(hasattr(server, "ASSET_DIR"))
        self.assertTrue(hasattr(server, "DATA_DIR"))
        self.assertEqual(server.DIRECTORY, BASE_DIR)


class TestSubprocessCreationFlags(unittest.TestCase):
    """Tests Windows CREATE_NO_WINDOW flag across all 3 subprocess.run calls."""

    def test_subprocess_creation_flags_constant(self):
        if os.name == "nt":
            self.assertEqual(server.SUBPROCESS_CREATION_FLAGS, subprocess.CREATE_NO_WINDOW)
        else:
            self.assertEqual(server.SUBPROCESS_CREATION_FLAGS, 0)

    def test_probe_antigravity_cli_passes_creationflags(self):
        mock_proc = MagicMock(returncode=0, stdout="1.0.0", stderr="")
        with patch.object(server, "find_antigravity_cli", return_value="C:\\fake\\agy.exe"), \
             patch("subprocess.run", return_value=mock_proc) as mock_run:
            res = server.probe_antigravity_cli(force=True)
            self.assertTrue(res["available"])
            self.assertTrue(mock_run.called)
            _, kwargs = mock_run.call_args
            self.assertEqual(kwargs.get("creationflags"), server.SUBPROCESS_CREATION_FLAGS)

    def test_handle_api_generate_passes_creationflags(self):
        mock_proc = MagicMock(
            returncode=0,
            stdout=json.dumps({
                "role": "Architect",
                "context": "Context",
                "instructions": "1. Step",
                "constraints": "- None",
                "output_schema": "Markdown",
                "explanation": "OK",
            }),
            stderr="",
        )
        with patch.object(server, "probe_antigravity_cli", return_value={"available": True, "path": "C:\\fake\\agy.exe", "version": "1.0"}), \
             patch("subprocess.run", return_value=mock_proc) as mock_run:
            payload = json.dumps({"raw_input": "Build a desktop app"}).encode("utf-8")
            raw_req = (
                f"POST /api/generate HTTP/1.1\r\nHost: localhost\r\n"
                f"Content-Type: application/json\r\nContent-Length: {len(payload)}\r\n\r\n"
            )
            status, _, _ = execute_mock_request(raw_req + payload.decode("utf-8"))
            self.assertEqual(status, 200)
            self.assertTrue(mock_run.called)
            _, kwargs = mock_run.call_args
            self.assertEqual(kwargs.get("creationflags"), server.SUBPROCESS_CREATION_FLAGS)

    def test_handle_api_test_passes_creationflags(self):
        mock_proc = MagicMock(returncode=0, stdout="Output OK", stderr="")
        with patch.object(server, "probe_antigravity_cli", return_value={"available": True, "path": "C:\\fake\\agy.exe", "version": "1.0"}), \
             patch("subprocess.run", return_value=mock_proc) as mock_run:
            payload = json.dumps({"prompt": "Run test"}).encode("utf-8")
            raw_req = (
                f"POST /api/test HTTP/1.1\r\nHost: localhost\r\n"
                f"Content-Type: application/json\r\nContent-Length: {len(payload)}\r\n\r\n"
            )
            status, _, _ = execute_mock_request(raw_req + payload.decode("utf-8"))
            self.assertEqual(status, 200)
            self.assertTrue(mock_run.called)
            _, kwargs = mock_run.call_args
            self.assertEqual(kwargs.get("creationflags"), server.SUBPROCESS_CREATION_FLAGS)


class TestBackgroundServerLifecycle(unittest.TestCase):
    """Tests start_background_server and idempotent stop_background_server."""

    def test_start_background_server_mocked_no_chdir_no_browser(self):
        started_event = threading.Event()
        mock_httpd = MagicMock()
        mock_httpd.server_address = ("127.0.0.1", 8081)

        def fake_serve_forever(poll_interval=0.5):
            started_event.set()

        mock_httpd.serve_forever.side_effect = fake_serve_forever

        call_count = {"n": 0}

        def fake_threaded_server(addr, handler_cls):
            call_count["n"] += 1
            if addr[1] == 8080:
                raise OSError("Port in use")
            return mock_httpd

        with patch.object(server, "ThreadedServer", side_effect=fake_threaded_server), \
             patch("os.chdir") as mock_chdir, \
             patch("webbrowser.open_new_tab") as mock_browser:
            httpd, actual_port, thread = server.start_background_server(port=8080, start_telegram=False)
            self.assertIs(httpd, mock_httpd)
            self.assertEqual(actual_port, 8081)
            self.assertTrue(thread.daemon)
            self.assertTrue(started_event.wait(timeout=2.0))
            mock_chdir.assert_not_called()
            mock_browser.assert_not_called()

            # Idempotent stop
            server.stop_background_server(httpd)
            server.stop_background_server(httpd)
            mock_httpd.shutdown.assert_called_once()
            mock_httpd.server_close.assert_called_once()

    def test_start_background_server_falls_back_to_ephemeral_port_zero(self):
        mock_httpd = MagicMock()
        mock_httpd.server_address = ("127.0.0.1", 54321)
        mock_httpd.serve_forever.return_value = None

        seen_ports = []

        def fake_threaded_server(addr, handler_cls):
            seen_ports.append(addr[1])
            if addr[1] != 0:
                raise OSError("Busy")
            return mock_httpd

        with patch.object(server, "ThreadedServer", side_effect=fake_threaded_server):
            httpd, actual_port, thread = server.start_background_server(port=8080, start_telegram=False)
            thread.join(timeout=2.0)
            self.assertEqual(actual_port, 54321)
            self.assertEqual(seen_ports[-1], 0)
            server.stop_background_server(httpd)

    def test_stop_background_server_is_exception_safe(self):
        server.stop_background_server(None)
        broken = MagicMock()
        broken.shutdown.side_effect = RuntimeError("already closed")
        broken.server_close.side_effect = OSError("bad fd")
        # Must not raise
        server.stop_background_server(broken)
        server.stop_background_server(broken)

    def test_live_loopback_start_and_stop(self):
        try:
            httpd, actual_port, thread = server.start_background_server(port=0, start_telegram=False)
        except PermissionError as exc:
            if getattr(exc, "winerror", None) == 10013:
                self.skipTest(f"Loopback socket bind blocked by Windows sandbox (WinError 10013): {exc}")
            raise

        try:
            self.assertGreater(actual_port, 0)
            self.assertTrue(thread.is_alive())
            try:
                with urllib.request.urlopen(f"http://127.0.0.1:{actual_port}/api/health", timeout=3) as resp:
                    self.assertEqual(resp.status, 200)
                    data = json.loads(resp.read().decode("utf-8"))
                    self.assertEqual(data.get("status"), "ok")
            except urllib.error.URLError as exc:
                reason = exc.reason
                if isinstance(reason, PermissionError) and getattr(reason, "winerror", None) == 10013:
                    # Outbound connect is blocked in sandbox, but live bind + clean shutdown are still verified below
                    pass
                else:
                    raise
        finally:
            server.stop_background_server(httpd)
            server.stop_background_server(httpd)
            thread.join(timeout=2.0)
            self.assertFalse(thread.is_alive())


class TestDesktopApi(unittest.TestCase):
    """Tests DesktopApi JS bridge methods."""

    def setUp(self):
        import desktop_app
        self.desktop_app = desktop_app

    def test_get_runtime_info(self):
        api = self.desktop_app.DesktopApi(port=8085, data_dir="C:\\Temp\\PromptBuilder")
        info = api.get_runtime_info()
        self.assertEqual(info, {
            "desktop": True,
            "version": "3.0.0",
            "platform": "windows",
            "port": 8085,
            "data_dir": "C:\\Temp\\PromptBuilder",
        })

    def test_export_markdown_saves_utf8_from_str_dialog_result(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            target = os.path.join(tmpdir, "exported.md")
            mock_window = MagicMock()
            mock_window.create_file_dialog.return_value = target

            api = self.desktop_app.DesktopApi(port=8080, data_dir=tmpdir)
            api.attach_window(mock_window)

            content = "# Master Prompt\nHalo dunia — UTF-8 ✓\n"
            res = api.export_markdown("..\\..\\evil/dir\\my-prompt.md", content)

            self.assertEqual(res, {"ok": True, "path": target})
            with open(target, "r", encoding="utf-8") as f:
                self.assertEqual(f.read(), content)
            _, kwargs = mock_window.create_file_dialog.call_args
            self.assertEqual(kwargs.get("save_filename"), "my-prompt.md")

    def test_export_markdown_saves_utf8_from_tuple_dialog_result(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            target = os.path.join(tmpdir, "from_tuple.md")
            mock_window = MagicMock()
            mock_window.create_file_dialog.return_value = (target,)

            api = self.desktop_app.DesktopApi(port=8080, data_dir=tmpdir)
            api.attach_window(mock_window)

            res = api.export_markdown("", "Body content")
            self.assertEqual(res, {"ok": True, "path": target})
            with open(target, "r", encoding="utf-8") as f:
                self.assertEqual(f.read(), "Body content")
            _, kwargs = mock_window.create_file_dialog.call_args
            self.assertEqual(kwargs.get("save_filename"), "master-prompt.md")

    def test_export_markdown_cancelled(self):
        mock_window = MagicMock()
        api = self.desktop_app.DesktopApi(port=8080, data_dir=BASE_DIR)
        api.attach_window(mock_window)

        for cancel_val in (None, "", (), []):
            mock_window.create_file_dialog.return_value = cancel_val
            res = api.export_markdown("prompt.md", "content")
            self.assertEqual(res, {"ok": False, "cancelled": True})


class TestDesktopIconAsset(unittest.TestCase):
    """Validates generated multi-resolution Windows ICO structure."""

    def _assert_valid_multi_res_ico(self, ico_path: str):
        with open(ico_path, "rb") as f:
            data = f.read()

        self.assertGreater(len(data), 22)
        reserved, img_type, count = struct.unpack_from("<HHH", data, 0)
        self.assertEqual(reserved, 0)
        self.assertEqual(img_type, 1)
        self.assertEqual(count, 4)

        sizes = []
        for idx in range(count):
            offset = 6 + idx * 16
            w, h, _, _, planes, bpp, byte_len, img_offset = struct.unpack_from("<BBBBHHII", data, offset)
            sizes.append(256 if w == 0 else w)
            self.assertEqual(w, h)
            self.assertEqual(planes, 1)
            self.assertEqual(bpp, 32)
            blob = data[img_offset:img_offset + byte_len]
            self.assertTrue(blob.startswith(b"\x89PNG\r\n\x1a\n"), f"Entry {idx} is not a valid PNG")
            ihdr_w, ihdr_h = struct.unpack_from(">II", blob, 16)
            self.assertEqual(ihdr_w, 256 if w == 0 else w)
            self.assertEqual(ihdr_h, 256 if h == 0 else h)

        self.assertEqual(sizes, [16, 32, 48, 256])

    def test_generate_icon_produces_valid_multi_res_png_in_ico(self):
        from scripts.generate_icon import build_ico

        with tempfile.TemporaryDirectory() as tmpdir:
            out_ico = os.path.join(tmpdir, "app.ico")
            build_ico(out_ico)
            self.assertTrue(os.path.isfile(out_ico))
            self._assert_valid_multi_res_ico(out_ico)

    def test_repo_app_ico_if_present_is_valid(self):
        ico_path = os.path.join(BASE_DIR, "assets", "app.ico")
        if os.path.isfile(ico_path):
            self._assert_valid_multi_res_ico(ico_path)


if __name__ == "__main__":
    unittest.main()
