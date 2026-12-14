---
name: security-review
description: Security review checklist and safe patterns for local HTTP servers, static path containment, loopback CORS, Telegram bot whitelists, subprocess execution, DOM XSS prevention, and secret hygiene.
metadata:
  origin: ECC
  source: D:/CODE-REPO/ECC/skills/security-review/SKILL.md
---

# Security Review (Local Server, Bot & Offline Web Studio)

Practical security review checklist tailored to **Master Prompt Architect (`prompt-builder_ps`)**.

## 1. Secrets & `.env` Protection

- Never hardcode tokens, API keys, or chat IDs in `.py`, `.js`, `.ps1`, or tests.
- Keep `.env` opaque (gitignored and blocked from static HTTP serving); document schemas only in `.env.example`.
- Redact `TELEGRAM_BOT_TOKEN` in all logs, URLs, and exception messages.

## 2. Static File Containment (`server.py`)

Verify `resolve_safe_static_path` enforces all six guards:
- **Allowlisted extensions only** (`ALLOWED_STATIC_EXTENSIONS`).
- **Dot-path denial**: Reject any segment starting with `.` (`.env`, `.git`, `.agent`, `.archive`).
- **Path traversal denial**: Normalize and verify resolved realpath remains strictly inside `ASSET_DIR`.
- **Windows-specific attacks**: Reject NTFS Alternate Data Streams (`:` in path) and Windows 8.3 short names (`~1`).
- **Sensitive runtime files**: Explicitly deny `/history.json` over static GET.
- **No symlink escape**: Reject symlinked targets resolving outside `ASSET_DIR`.

## 3. Loopback CORS, Host & Request Caps

- Bind HTTP listener strictly to `127.0.0.1` (never `0.0.0.0` by default).
- Validate `Origin` strictly against `LOOPBACK_ORIGIN_REGEX` (`http(s)://(localhost|127.0.0.1|[::1])(:port)?`) to block cross-site local API invocation and DNS rebinding.
- Enforce `MAX_POST_BODY_BYTES` (256 KB) before reading request payloads into memory.

## 4. Subprocess & Command Safety (`agy.exe` & PowerShell)

- Invoke `agy.exe` with `subprocess.run([...], shell=False)` — never concatenate user prompt text into a shell string.
- Validate model names with `_MODEL_NAME_RE` (`^[a-zA-Z0-9._:/-]{1,64}$`).
- Cap concurrent subprocesses with `_CLI_SEMAPHORE(2)` and enforce hard timeouts.

## 5. Telegram Bot Authorization (`telegram_bot.py`)

- Enforce `ALLOWED_CHAT_IDS` fail-closed before executing prompt generation or modifying `history.json`.
- Treat incoming Telegram text as untrusted input (length-cap, sanitize Markdown/HTML formatting output).

## 6. Frontend DOM XSS Prevention (`app.js`, `index.html`)

- Render user prompts, AI responses, history entries, and error strings via `textContent` / `createElement` — never raw `innerHTML = userInput`.
- When rendering controlled SVG icons from `icons.js`, use static trusted icon constants only.
- Preserve zero-CDN offline loading; avoid injecting remote third-party scripts into the Studio shell.

## Verification Gate

```powershell
uv run python -m unittest tests/test_audit_boost_hardening.py
uv run python tests/test_prod_fixes.py
uv run python -m unittest tests/test_telegram_bot.py
```
