#!/usr/bin/env python3
"""
Prompt Builder Studio - Native Windows Desktop Wrapper (pywebview + Edge WebView2).
Hosts server.py on a local loopback daemon thread and exposes a minimal JS bridge API.
"""

import argparse
import atexit
import os
import sys

import server


class DesktopApi:
    """JavaScript bridge exposed to the frontend via window.pywebview.api."""

    def __init__(self, port: int, data_dir: str):
        self.port = int(port)
        self.data_dir = data_dir
        self._window = None

    def attach_window(self, window):
        """Attaches the active pywebview window instance for native file dialogs."""
        self._window = window

    def get_runtime_info(self) -> dict:
        """Returns desktop runtime metadata for frontend integration."""
        return {
            "desktop": True,
            "version": "3.0.0",
            "platform": "windows",
            "port": self.port,
            "data_dir": self.data_dir,
        }

    def export_markdown(self, filename: str, content: str) -> dict:
        """Opens a native Save File dialog and writes UTF-8 Markdown content."""
        raw_name = (filename or "").replace("\\", "/")
        safe_name = os.path.basename(raw_name).strip() or "master-prompt.md"
        if safe_name in (".", ".."):
            safe_name = "master-prompt.md"

        if self._window is None:
            return {"ok": False, "cancelled": True}

        try:
            import webview
            save_dialog = getattr(
                getattr(webview, "FileDialog", None),
                "SAVE",
                getattr(webview, "SAVE_DIALOG", 20),
            )
        except ImportError:
            save_dialog = 20

        result = self._window.create_file_dialog(
            save_dialog,
            save_filename=safe_name,
            file_types=("Markdown (*.md)", "All files (*.*)"),
        )

        if isinstance(result, (list, tuple)):
            target_path = result[0] if result else ""
        else:
            target_path = result or ""

        if not isinstance(target_path, str) or not target_path.strip():
            return {"ok": False, "cancelled": True}

        text = content if isinstance(content, str) else str(content or "")
        with open(target_path, "w", encoding="utf-8", newline="\n") as f:
            f.write(text)

        return {"ok": True, "path": target_path}


def parse_args(argv=None):
    parser = argparse.ArgumentParser(description="Prompt Builder Studio Desktop")
    parser.add_argument("--dev", action="store_true", help="Enable WebView2 DevTools")
    parser.add_argument("--telegram", action="store_true", help="Co-run Telegram bot")
    parser.add_argument("--port", type=int, default=8080, help="Preferred loopback port (default: 8080)")
    return parser.parse_args(argv)


def main(argv=None) -> int:
    args = parse_args(argv)

    try:
        import webview
    except ImportError:
        print(
            "[ERROR] Missing dependency: pywebview is not installed in this Python environment.\n"
            "Set up the isolated desktop environment with:\n"
            "  uv venv .venv-desktop\n"
            "  uv pip install --python .venv-desktop\\Scripts\\python.exe pywebview pyinstaller\n"
            "Or run: .\\scripts\\dev_desktop.ps1",
            file=sys.stderr,
        )
        return 1

    httpd, actual_port, _thread = server.start_background_server(
        port=args.port,
        start_telegram=args.telegram,
    )
    data_dir = server.get_data_dir()
    storage_dir = os.path.join(data_dir, "webview_data")
    os.makedirs(storage_dir, exist_ok=True)

    api = DesktopApi(port=actual_port, data_dir=data_dir)
    window = webview.create_window(
        "Prompt Builder Studio",
        url=f"http://127.0.0.1:{actual_port}/",
        js_api=api,
        width=1380,
        height=860,
        min_size=(960, 640),
        background_color="#09090b",
    )
    api.attach_window(window)

    def _cleanup():
        server.stop_background_server(httpd)

    atexit.register(_cleanup)
    try:
        window.events.closed += _cleanup
    except Exception:
        pass

    try:
        webview.start(
            gui="edgechromium",
            debug=args.dev,
            private_mode=False,
            storage_path=storage_dir,
        )
    finally:
        _cleanup()

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
