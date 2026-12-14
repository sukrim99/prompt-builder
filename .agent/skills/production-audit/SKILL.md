---
name: production-audit
description: Local-evidence release readiness audit for Prompt Builder Studio (web server, Telegram bot, and Windows 11 PromptBuilder.exe desktop build) scoring blockers and ship readiness with zero external data egress.
metadata:
  origin: ECC
  source: D:/CODE-REPO/ECC/skills/production-audit/SKILL.md
---

# Production & Release Readiness Audit

Evaluates whether **Master Prompt Architect (`prompt-builder_ps`)** is ready to ship or package (`PromptBuilder.exe`) using strictly local, reproducible evidence — zero remote scanners or third-party code upload.

## Audit Order

1. **Workspace & Diff State**: Inspect `git status --short --branch` and recent changes; ensure `.env`, `history.json`, `dist/`, `build/`, and `.venv-desktop/` remain gitignored.
2. **Security Boundaries**:
   - `server.py`: `ALLOWED_STATIC_EXTENSIONS`, `resolve_safe_static_path` (blocks `.env`, `.agent`, `.archive`, `/history.json`, traversal, NTFS ADS), `LOOPBACK_ORIGIN_REGEX`, 256 KB body cap.
   - `telegram_bot.py`: `ALLOWED_CHAT_IDS` fail-closed enforcement, zero token leakage.
   - `app.js`: zero unsanitized `innerHTML`, zero stray `console.log`, zero external CDN script dependencies.
3. **Resilience & Data Integrity**:
   - Fallback chain (`agy.exe` -> Pollinations -> Puter -> Heuristic) degrades cleanly without hanging or leaking `_CLI_SEMAPHORE`.
   - `history.json` uses atomic locked writes safely across `server.py` and `telegram_bot.py`.
4. **Packaging & Startup (`desktop_app.py`, `PromptBuilder.spec`)**:
   - All offline assets (`index.html`, `tokens.css`, `styles.css`, `icons.js`, `prompt_catalog.js`, `app.js`, app icons) included in `PromptBuilder.spec`.
   - Frozen paths resolve read-only assets from `_MEIPASS` and writable data from `%LOCALAPPDATA%\PromptBuilder`.
   - Clean shutdown closes embedded HTTP server and frees port.
5. **Executable Verification**: Confirm all Python + Node test suites pass and Browser QA passes on `http://127.0.0.1:8080`.

## Readiness Scoring Bands

| Band | Score | Meaning |
|------|-------|---------|
| Blocked | 0–49 | Do not ship/build release until blockers fixed |
| Risky | 50–69 | Internal dev use only |
| Launchable With Caveats | 70–84 | Ship if owners accept documented caveats |
| Strong | 85–100 | All checks green, no launch blockers |

Cap score at `69` if any secret exposure, static-path bypass, broken Telegram whitelist, or unguarded crash exists. Cap at `84` if any required test suite or UI smoke check was skipped.

## Output Format

Lead with one summary line:
`Production audit: <score>/100 (<band>) — <primary finding>.`
Follow with: `Blockers`, `High-value fixes`, `Evidence checked`, `Evidence missing`, and one concrete `Next action`.
