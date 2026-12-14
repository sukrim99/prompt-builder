# Python `unittest` & Mocking Templates Reference

Disclosed reference for [python-testing](../SKILL.md). Adapted from `D:\CODE-REPO\ECC\skills\python-testing\SKILL.md`.

## 1. Parametrized Matrix with `subTest`

```python
import unittest
import server

class TestStaticPathHardening(unittest.TestCase):
    def test_rejects_unsafe_paths(self) -> None:
        cases = [
            "/.env",
            "/.agent/hooks.json",
            "/.archive/old.py",
            "/history.json",
            "/../secret.txt",
            "/index.html::$DATA",
        ]
        for raw_path in cases:
            with self.subTest(raw_path=raw_path):
                self.assertIsNone(server.resolve_safe_static_path(raw_path, server.ASSET_DIR))
```

## 2. Mocking `agy.exe` Subprocess Timeouts & Malformed JSON

```python
import subprocess
import unittest
from unittest.mock import patch, MagicMock

class TestAgyCliFallback(unittest.TestCase):
    @patch("server.subprocess.run")
    def test_timeout_triggers_clean_fallback(self, mock_run: MagicMock) -> None:
        mock_run.side_effect = subprocess.TimeoutExpired(cmd=["agy"], timeout=30)
        # Call target function and assert clean structured fallback + semaphore released
```

## 3. Isolated Temp Directory & Ephemeral Loopback HTTP Server

```python
import http.client
import tempfile
import threading
import unittest
from http.server import ThreadingHTTPServer

class TestHttpEndpoint(unittest.TestCase):
    def setUp(self) -> None:
        self.tmpdir = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmpdir.cleanup)

        # Bind port 0 so OS picks a free ephemeral loopback port
        self.httpd = ThreadingHTTPServer(("127.0.0.1", 0), HandlerClass)
        self.port = self.httpd.server_address[1]
        self.thread = threading.Thread(target=self.httpd.serve_forever, daemon=True)
        self.thread.start()
        self.addCleanup(self.httpd.server_close)
        self.addCleanup(self.httpd.shutdown)

    def test_health_returns_200(self) -> None:
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=5)
        self.addCleanup(conn.close)
        conn.request("GET", "/api/health")
        resp = conn.getresponse()
        self.assertEqual(resp.status, 200)
```
