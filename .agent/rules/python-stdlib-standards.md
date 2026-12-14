---
trigger: glob
globs: "*.py, tests/*.py, scripts/*.py"
description: "Python 3 stdlib coding, security, concurrency, and unittest rules for prompt-builder_ps."
---

<!-- Adapted from D:\CODE-REPO\ECC\rules\python\{coding-style,patterns,security,testing}.md -->

# Python Stdlib Standards (`prompt-builder_ps`)

- **Zero-dep core**: Keep `server.py`, `prompt_catalog.py`, and `telegram_bot.py` strictly on Python 3 stdlib (third-party desktop deps stay isolated in `.venv-desktop` / `desktop_app.py`).
- **Type hints & immutability**: Annotate public function signatures (Python 3.10+ syntax), use `@dataclass(frozen=True)` / `NamedTuple` for DTOs, and never use mutable defaults (`def f(x=None)`).
- **Resource & error hygiene**: Use `with` context managers for files, locks, and sockets; catch specific exceptions with `raise ... from exc`; never use bare `except:` or silent `except Exception: pass`.
- **Subprocess & path security**: Pass list args with `shell=False`, explicit timeouts, and `CREATE_NO_WINDOW` on Windows; preserve `ALLOWED_STATIC_EXTENSIONS`, `resolve_safe_static_path`, `LOOPBACK_ORIGIN_REGEX`, and `MAX_POST_BODY_BYTES`.
- **Atomic persistence & frozen paths**: Route `history.json` mutations through the locked atomic writer; resolve bundled assets via `get_asset_dir()` and writable user data via `get_data_dir()`.
- **Verification**: Run affected `uv run python tests/...` and `unittest` suites with temp-directory isolation (never mutate live `.env` or repo `history.json`).
