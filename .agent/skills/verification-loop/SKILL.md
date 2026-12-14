---
name: verification-loop
description: Six-phase verification gate tailored for prompt-builder_ps on Windows PowerShell — Python backend/desktop tests, Node frontend tests, console/design lint tools, security checks, Browser QA, and diff review.
license: MIT
metadata:
  origin: ECC
  source: D:/CODE-REPO/ECC/skills/verification-loop/SKILL.md
---

# Verification Loop (`prompt-builder_ps`)

Run every applicable phase before claiming a task, refactor, or release is complete. Evidence before assertions always.

## Phase 1: Python Backend, Catalog, Bot & Desktop Suites

```powershell
uv run python tests/test_backend.py
uv run python tests/test_prod_fixes.py
uv run python tests/test_m2.py
uv run python -m unittest tests/test_agy_cli_reliability.py tests/test_prompt_catalog_backend.py tests/test_desktop_lifecycle.py tests/test_telegram_bot.py tests/test_audit_boost_hardening.py tests/test_personalization_anti_template.py
```

## Phase 2: Frontend Logic Suites (Node CommonJS)

```powershell
node tests/test_prompt_catalog_frontend.js
node tests/test_challenger_m2.js
node tests/test_evolution_features.js
```

## Phase 3: Local `.agent/tools` Hygiene Checks

```powershell
node .agent/tools/check-console-log.js app.js prompt_catalog.js icons.js
node .agent/tools/design-quality-check.js index.html styles.css tokens.css
```

## Phase 4: Security & Secret Hygiene

- Confirm zero hardcoded tokens/keys and `.env` remains untracked/unexposed.
- Confirm `test_audit_boost_hardening.py` and `test_prod_fixes.py` pass whenever touching `server.py`, `telegram_bot.py`, or static serving.

## Phase 5: Browser UI Verification (When Frontend Files Changed)

Serve `uv run python server.py --no-browser` on `http://127.0.0.1:8080` and verify via Chrome DevTools MCP (`navigate_page` -> `take_snapshot` -> interact -> `take_screenshot` -> `list_console_messages` with 0 runtime errors). Mark `NOT APPLICABLE` for backend-only edits.

## Phase 6: Diff & Freshness Review

```powershell
git status --short
git diff --stat
```

## Output Report Format

```text
VERIFICATION REPORT
===================
Python Suites:   [PASS/FAIL/SKIP] (exact counts)
Node JS Suites:  [PASS/FAIL/SKIP] (exact counts)
Hygiene Tools:   [PASS/FAIL/SKIP]
Security Checks: [PASS/FAIL]
Browser QA:      [PASS/FAIL/NOT APPLICABLE]
Diff Scope:      [N files changed]
Overall:         [READY | BLOCKED]
```
