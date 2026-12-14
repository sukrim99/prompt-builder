---
trigger: model_decision
description: "Mandatory security review and verification checklist when modifying server.py endpoints, static file serving, CORS, Telegram bot authorization, agy.exe subprocess calls, or history.json persistence."
---

<!-- Adapted from D:\CODE-REPO\ECC\rules\common\{security,testing}.md -->

# Security & Verification Gate

Apply before completing any change touching HTTP endpoints, static serving, Telegram bot handlers, subprocess calls, or shared persistence:

1. **Secrets opacity**: Never read raw `.env` values into output or commit credentials; reference `.env.example` only.
2. **Hardening invariants**: Keep `ALLOWED_STATIC_EXTENSIONS`, `resolve_safe_static_path` (blocking traversal, dot-paths including `.env`/`.agent`/`.archive`, NTFS ADS, Windows 8.3 names, `/history.json`), `LOOPBACK_ORIGIN_REGEX`, `MAX_POST_BODY_BYTES`, `_CLI_SEMAPHORE`, and `ALLOWED_CHAT_IDS` intact.
3. **Fail-closed error paths**: Verify timeouts, malformed inputs, and unauthorized chat IDs fail safely without leaking stack traces or tokens.
4. **Mandatory regression suites**:
   - `uv run python -m unittest tests/test_audit_boost_hardening.py`
   - `uv run python tests/test_prod_fixes.py`
   - `uv run python -m unittest tests/test_telegram_bot.py` (when touching `telegram_bot.py` or `history.json`)
   - `uv run python -m unittest tests/test_agy_cli_reliability.py` (when touching `agy.exe` invocation)
