# GEMINI.md — Master Prompt Architect (`prompt-builder_back`)

Project-specific instructions only. Global and plugin protocols (`ponytail`, `superpowers`, `rtk`, `ui-ux-pro-max`, `graphify`, `chrome-devtools, modern-web-guidance`) live in their own rules and are not duplicated here.

## Architecture & Runtime

- **Zero-dep core + isolated desktop shell**: Pure Python 3 stdlib backend (`server.py`, `prompt_catalog.py`, `telegram_bot.py`) + zero-CDN offline vanilla HTML/CSS/JS frontend (`index.html`, `tokens.css`, `styles.css`, `icons.js`, `prompt_catalog.js`, `app.js`). Optional standalone Windows 11 desktop wrapper (`desktop_app.py`) runs in isolated `.venv-desktop` (`pywebview` Edge WebView2 + `PyInstaller` `--onedir` via `PromptBuilder.spec`).
- **5-pillar + 22-architecture catalog**: Prompts decompose into `role`, `context`, `instructions`, `constraints`, `output`, and compile across **20 categorized domain presets** and **22 target AI/goal architectures** (`standard_5pillar`, `claude_anthropic`, `antigravity_agent`, `openai_gpt`, `openai_reasoning`, `gemini_structured`, `deepseek_r1`, `coding_agent`, `local_small_llm`, `costar`, `risen`, `crispe`, `care_framework`, `rtf_compact`, `structured_json_api`, `react_mcp`, `tot_research`, `cove_audit`, `red_team_audit`, `socratic_tutor`, `visual_gen`, `data_sql_analytics`) with weighted multi-match dynamic context suggestions (`prompt_catalog.js` / `prompt_catalog.py`).
- **Local server (`127.0.0.1:8080`)**: `server.py` serves static assets from `get_asset_dir()` (`sys._MEIPASS` when frozen, else `DIRECTORY`) and persists `history.json` in `get_data_dir()` (`%LOCALAPPDATA%\PromptBuilder` when frozen, else `DIRECTORY`). APIs: `GET /api/health`, `/api/status`, `/api/history`; `POST /api/generate`, `/api/test`, `/api/history` with port fallback `8080..8099` (then `0` in background mode). Launch web headless via `uv run python server.py --no-browser`; launch desktop dev via `scripts/dev_desktop.ps1`; build `.exe` via `scripts/build_desktop.ps1`.
- **Engine fallback chain**: Local Antigravity CLI (`agy.exe`, capped by `_CLI_SEMAPHORE(2)`, silent `CREATE_NO_WINDOW` on Windows) → browser cloud fallbacks (`Pollinations.ai`, `Puter.js`) → local 5-pillar heuristic engine.
- **Telegram omnichannel**: `telegram_bot.py` runs Long Polling, bridges to `POST /api/generate`, fails over to `server.py` heuristics when offline, and syncs entries into `history.json`.
- **Non-git workspace**: No `.git` directory exists here; check freshness via file mtimes and `graphify check-update .` instead of `git`.

## Context Pointers

Load only when the task enters that branch:

- **Codebase map & change impact** → Query MCP `graphify` (`project_path: "D:\\CODE-REPO\\prompt-builder_back"`) or read `graphify-out/GRAPH_REPORT.md` before opening large files (`server.py`, `app.js`, `telegram_bot.py`).
- **UI, layout, or tokens** → Read `design-system/prompt-builder/MASTER.md` (Linear/Geist Deep Obsidian; check `design-system/pages/<page>.md` for page overrides).
- **Prompt engine, ambiguity chips, pillar locking, or auto-repair** → Read `docs/PROMPT_ENGINE_EVOLUTION_ROADMAP.md`.
- **Telegram bot UX & feedback loop** → Read `docs/PRD.md` (implementation uses stdlib, not `python-telegram-bot`/`google-generativeai`).
- **Original specification** → Read `docs/ORIGINAL_REQUEST.md`.
- **Bot environment schema** → Read `.env.example`.

## Invariants & Gotchas

- **Keep it zero-dep**: Keep `server.py` and `telegram_bot.py` on Python stdlib and the frontend bundler-free unless the user explicitly approves adding a dependency.
- **Keep `app.js` dual-env**: Preserve both browser globals and the CommonJS `module.exports` block so `node tests/test_challenger_m2.js` and `node tests/test_evolution_features.js` import pure helpers cleanly.
- **Keep server hardening intact**: Preserve `ALLOWED_STATIC_EXTENSIONS`, `resolve_safe_static_path` (blocks traversal, hidden/dot paths including `.env` and `.archive/`, NTFS ADS, Windows 8.3 names, `/history.json`), `LOOPBACK_ORIGIN_REGEX` CORS, and the 256 KB `MAX_POST_BODY_BYTES` cap.
- **Atomic shared history**: Route all `history.json` writes through the locked atomic writer (`telegram_bot.save_to_history` / `/api/history`) to prevent cross-process corruption.
- **Port `8080`, not `8000`**: `server.py`, `run.bat`, and `.env.example` default to `8080`. Verify the live port printed at startup.
- **Opaque secrets**: Treat `.env` (`TELEGRAM_BOT_TOKEN`, `ALLOWED_CHAT_IDS`) as opaque; inspect `.env.example` instead.
- **Historical archive**: One-off forensic scripts, regex benchmarks, and old teamwork logs live in `.archive/` (hidden from HTTP static serving by `resolve_safe_static_path`).

## Verification & Completion Criteria

Finish only when every affected surface is **green**:

- **Backend & Desktop (`server.py`, `prompt_catalog.py`, `desktop_app.py`)**: `uv run python tests/test_backend.py`, `uv run python tests/test_prod_fixes.py`, `uv run python -m unittest tests/test_agy_cli_reliability.py`, `uv run python -m unittest tests/test_prompt_catalog_backend.py`, `uv run python -m unittest tests/test_desktop_lifecycle.py`, and (for security/CORS/compression/locking changes) `uv run python -m unittest tests/test_audit_boost_hardening.py`.
- **Telegram bot (`telegram_bot.py`)**: `uv run python -m unittest tests/test_telegram_bot.py` (plus `test_audit_boost_hardening.py` when touching whitelist or locking).
- **Frontend logic (`prompt_catalog.js`, `app.js`)**: `node tests/test_prompt_catalog_frontend.js`, `node tests/test_challenger_m2.js`, `node tests/test_evolution_features.js`, and `uv run python tests/test_m2.py`.
- **Frontend UI (`index.html`, `styles.css`, `app.js`)**: Serve on `http://127.0.0.1:8080` (`--no-browser`), inspect via Chrome DevTools MCP (`navigate_page` → `take_snapshot` → interact → `take_screenshot` → `list_console_messages` with zero runtime errors) across affected flows (history drawer, 5-pillar locking, ambiguity chips, auto-repair).
- **Graph sync**: After editing code files (`.py`, `.js`, `.html`, `.css`), run `graphify update .` once at task end and confirm `graphify-out/graph.json` and `GRAPH_REPORT.md` refreshed. Keep `graphify-out/` and `graphify-out/cache/` managed exclusively by Graphify. Report graph usage or updates in one line.
