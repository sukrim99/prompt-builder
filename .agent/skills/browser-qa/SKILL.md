---
name: browser-qa
description: Structured browser UI verification via Chrome DevTools MCP on http://127.0.0.1:8080 — console/network smoke checks, 5-pillar/drawer/theme interaction tests, breakpoint screenshots, and accessibility checks ending in a SHIP / DO-NOT-SHIP verdict.
metadata:
  origin: ECC
  source: D:/CODE-REPO/ECC/skills/browser-qa/SKILL.md
---

# Browser QA (Prompt Builder Studio)

Automated, evidence-backed browser verification workflow for `index.html`, `tokens.css`, `styles.css`, and `app.js` using Chrome DevTools MCP.

## Setup (Local Server)

Start `server.py` headless on `127.0.0.1:8080` (remember Windows sandbox rule: probe from the same session or run outside sandbox only when user opens in their browser):

```powershell
uv run python server.py --no-browser
```

## 4-Phase Verification Protocol

### Phase 1: Smoke & Console/Network Check
1. `navigate_page` to `http://127.0.0.1:8080`.
2. `list_console_messages` -> verify **0 runtime errors** and 0 uncaught promise rejections.
3. `list_network_requests` -> verify all local assets (`tokens.css`, `styles.css`, `icons.js`, `prompt_catalog.js`, `app.js`) return `200`, zero unexpected external CDN requests, and `/api/health` + `/api/status` succeed.

### Phase 2: Critical Studio Interaction Flows
Use `take_snapshot` (`uid`) + `click`/`fill`/`hover` to verify:
1. **Prompt generation**: Enter an Indonesian or English idea -> click Generate -> verify all 5 pillars populate cleanly.
2. **Pillar locking & editing**: Lock a pillar, edit a breakdown card, regenerate/auto-repair -> confirm locked pillar stays unchanged and Master Prompt stays synchronized.
3. **Ambiguity chips & mode toggle**: Trigger ambiguity suggestions and switch Clean vs Annotated view.
4. **History Drawer**: Open drawer, reload a past entry, close via Escape / button, confirm focus returns.
5. **Theme toggle**: Switch Dark Studio <-> Light Studio and inspect contrast & border legibility.

### Phase 3: Visual & Breakpoint Check
Capture `take_screenshot` across desktop (`1440px`), compact laptop (`1024px`), and narrow (`768px` / `375px`) viewports in both themes. Flag horizontal overflow, clipped buttons, overlapping text, or broken icons.

### Phase 4: Accessibility Sanity Pass
Inspect `take_snapshot` accessibility tree for missing button labels, heading order, form label associations, keyboard focus visibility, and `aria-live` status updates.

## Output Verdict Format

```markdown
## Browser QA Report — http://127.0.0.1:8080
- Smoke: Console 0 errors | Network all 200 | Zero CDN leakage
- Interactions: [PASS/FAIL per flow]
- Visual: [PASS/FAIL across viewports & Dark/Light themes]
- A11y: [Findings or clean]
- Verdict: SHIP | SHIP WITH FIXES | DO NOT SHIP
```
