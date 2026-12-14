---
name: python-patterns
description: Python 3 stdlib idioms, PEP 8, type annotations, dataclasses, context managers, threading safety, and subprocess hygiene for server.py, prompt_catalog.py, telegram_bot.py, and desktop_app.py.
metadata:
  origin: ECC
  source: D:/CODE-REPO/ECC/skills/python-patterns/SKILL.md
---

# Python Development Patterns (Zero-Dep Stdlib)

Idiomatic Python 3 patterns tailored for **Master Prompt Architect (`prompt-builder_ps`)**, where core backend services run exclusively on Python 3 stdlib (no third-party runtime packages in `server.py`, `prompt_catalog.py`, `telegram_bot.py`).

For extended examples on decorators, generators, concurrency locks, and atomic Windows file I/O, see [idioms-and-concurrency.md](references/idioms-and-concurrency.md).

## Core Principles

1. **Readability & Explicitness**: Prefer obvious control flow, descriptive names, and explicit arguments over clever one-liners or import-time side effects.
2. **EAFP over LBYL**: Handle expected lookup/IO failures with targeted `try / except KeyError` or `FileNotFoundError` rather than racy pre-checks.
3. **Modern Type Hints (Python 3.10+)**: Annotate all public function signatures using built-in generics (`list[str]`, `dict[str, Any]`, `str | None`).
4. **Immutability by Default**: Use `@dataclass(frozen=True)` or `NamedTuple` for parsed prompt records, config snapshots, and confidence flags; avoid mutating caller-supplied dicts/lists.
5. **Zero Mutable Defaults**: Always write `def fn(items: list[str] | None = None) -> ...:` instead of `items=[]`.

## Error Handling & Resource Hygiene

- Catch specific exceptions (`json.JSONDecodeError`, `subprocess.TimeoutExpired`, `OSError`) and chain with `raise ... from exc`. Never write bare `except:` or silent `except Exception: pass`.
- Manage files, locks, sockets, and semaphores with `with` context managers (`with _CLI_SEMAPHORE:` or `try / finally`).
- Log structured context via `logging` rather than raw `print()` in server/bot modules; never log secrets or `.env` values.

## Project-Specific Python Invariants

- **Subprocess invocations (`agy.exe`)**: Always pass an argument list with `shell=False`, explicit `timeout`, UTF-8 decoding (`errors="replace"`), and `subprocess.CREATE_NO_WINDOW` on Windows (`os.name == "nt"`).
- **Frozen PyInstaller compatibility**: Resolve read-only assets via `get_asset_dir()` (`sys._MEIPASS` when frozen) and writable state (`history.json`) via `get_data_dir()` (`%LOCALAPPDATA%\PromptBuilder` when frozen).
- **HTTP server safety**: Validate request sizes (`MAX_POST_BODY_BYTES`) before reading full bodies; normalize and confine static paths strictly inside `ASSET_DIR`.

## Checklist Before Completing Python Edits

- [ ] No third-party imports added to `server.py`, `prompt_catalog.py`, or `telegram_bot.py`
- [ ] All public functions have Python 3.10+ type hints and clean docstrings
- [ ] Every file/lock/subprocess uses context managers or `try/finally` with timeouts
- [ ] Zero bare `except:` or swallowed exceptions
- [ ] Verified with `uv run python tests/...`
