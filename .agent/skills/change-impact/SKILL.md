---
name: change-impact
description: Evidence-backed pre-change blast-radius analysis and post-implementation alignment check across Python/JS catalog parity, HTTP APIs, history.json schema, desktop PyInstaller build, tests, and docs.
metadata:
  origin: ECC
  source: D:/CODE-REPO/ECC/skills/change-impact/SKILL.md
---

# Change Impact Analysis

Read-only by default. Proves the blast radius from real imports, call paths, and tests before modifying cross-cutting modules in `prompt-builder_ps`, then reconciles planned impact against the actual diff after implementation.

## When to Activate

- Before modifying shared contracts: `/api/*` payloads, 5-pillar schema, `history.json` format, or `prompt_catalog.py` / `prompt_catalog.js` presets & architectures.
- Before modifying security boundaries (`resolve_safe_static_path`, CORS, `ALLOWED_CHAT_IDS`) or desktop packaging (`desktop_app.py`, `PromptBuilder.spec`).
- After implementation, to confirm zero unintended scope drift or missed consumers.

## Pre-Change Analysis (Answer in Order Using Real Code Evidence)

1. **Code & Callers**: Which modules, entry points, and dual-env exports (`app.js` / `prompt_catalog.js`) call or depend on the target?
2. **Parity Surface**: Does this change touch presets, architectures, scoring, or heuristics that must stay aligned between `prompt_catalog.py` and `prompt_catalog.js`?
3. **Data & Persistence**: Does `history.json`, `localStorage`, or `.env.example` schema change? Is backward compatibility preserved for existing saved history?
4. **Interfaces & Security**: Do HTTP routes (`/api/health`, `/api/status`, `/api/generate`, `/api/test`, `/api/history`), Telegram bot bridges, or static serving rules change?
5. **Desktop & Packaging**: Does frozen PyInstaller execution (`get_asset_dir()`, `get_data_dir()`, `PromptBuilder.spec` hidden/data files) need updates?
6. **Tests & Docs**: Which suites in `tests/` and docs (`GEMINI.md`, `README.md`, `docs/`) verify or document this behavior?

Mark anything not directly inspected as `unverified` — never infer coupling from filenames alone.

## Post-Implementation Alignment Check

1. Does the actual diff match the declared scope? Flag any unauthorized spillover.
2. Did every affected test suite (Python + Node + Browser UI if frontend changed) actually run and pass?
3. Are Python/JS catalog parity and dual-env CommonJS exports intact?
4. Are `GEMINI.md` / `README.md` / `.env.example` synchronized if behavior or config changed?
