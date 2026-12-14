---
name: python-testing
description: Python testing patterns for stdlib unittest and pytest — TDD Red-Green-Refactor, fixtures, subTest parametrization, unittest.mock patching for subprocess/HTTP/file I/O, and temp isolation.
metadata:
  origin: ECC
  source: D:/CODE-REPO/ECC/skills/python-testing/SKILL.md
---

# Python Testing Patterns

Testing workflow and patterns tailored for `prompt-builder_ps`, which runs stdlib `unittest` and standalone Python verification scripts via `uv run python`.

For concrete templates mocking `subprocess.run` (`agy.exe`), `ThreadingHTTPServer`, `urllib.request` (Telegram API), and isolated `tempfile.TemporaryDirectory` fixtures, see [unittest-and-mocking.md](references/unittest-and-mocking.md).

## Core Workflow (TDD)

1. **RED**: Write a focused failing test describing the contract or reproducing the bug.
2. **GREEN**: Write the minimal production change to pass the test.
3. **REFACTOR**: Clean up while keeping the entire affected suite green.

## Design Principles

- **Zero external test dependencies in core suites**: Prefer stdlib `unittest`, `unittest.mock`, `tempfile`, and `http.client` so every test runs cleanly via `uv run python`.
- **Arrange-Act-Assert**: Keep each test focused on one behavior; use descriptive names (`test_blocks_ntfs_ads_path`, `test_falls_back_when_cli_times_out`).
- **Parametrize with `subTest`**: Test matrices of edge cases (malicious static paths, empty/unicode prompts, CORS origins) cleanly without copy-pasting test methods.
- **Full isolation**: Never write to the real repo `history.json` or live `.env` during tests — always redirect `DATA_DIR` / file paths into `tempfile.TemporaryDirectory()` and clean up in `tearDown` / `addCleanup`.
- **Test real boundaries**: Mock external I/O (`agy.exe` subprocess, Telegram HTTPS calls, browser/WebView2), not the internal logic under test.

## Project Test Suite Commands

```powershell
# Core backend & production hardening
uv run python tests/test_backend.py
uv run python tests/test_prod_fixes.py
uv run python tests/test_m2.py

# Unit & security suites
uv run python -m unittest tests/test_agy_cli_reliability.py
uv run python -m unittest tests/test_prompt_catalog_backend.py
uv run python -m unittest tests/test_desktop_lifecycle.py
uv run python -m unittest tests/test_telegram_bot.py
uv run python -m unittest tests/test_audit_boost_hardening.py
uv run python -m unittest tests/test_personalization_anti_template.py
```

## Edge Case Checklist

- [ ] Empty, whitespace-only, non-UTF8, and >256 KB payloads
- [ ] Subprocess timeout (`subprocess.TimeoutExpired`), non-zero exit, and malformed JSON stdout
- [ ] Concurrent thread access to `history.json` and `_CLI_SEMAPHORE`
- [ ] Security boundaries: traversal (`..`), dot paths (`.env`, `.agent`), NTFS ADS (`:`), non-loopback `Origin`, unauthorized Telegram `chat_id`
