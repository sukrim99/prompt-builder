---
name: click-path-audit
description: Trace every interactive UI button, toggle, chip, and drawer through its full JS state-mutation sequence to catch silent state-undo bugs, async races, and contradictory final UI states in app.js and index.html.
metadata:
  origin: ECC
  source: D:/CODE-REPO/ECC/skills/click-path-audit/SKILL.md
---

# Click-Path Audit (Behavioural UI Flow Audit)

Finds interactive bugs that static reading and unit tests miss: sequential handlers that silently undo each other, async races between `/api/generate` and fallback engines, stale DOM state, and toggles whose final UI contradicts their button label.

## When to Activate

- A Studio button, toggle, ambiguity chip, pillar lock, or drawer "does nothing" or resets unexpectedly.
- After refactors touching shared state in `app.js` (active pillars, locked pillars, Clean/Annotated mode, History Drawer, theme state, live AI tester).
- Before releasing UI changes to `index.html` and `app.js`.

## 3-Step Audit Procedure

### Step 1: Map Shared State & Side-Effect Resets
Before auditing individual buttons, map every state mutator in `app.js` and `localStorage`:

```text
STATE MUTATOR MAP (app.js):
  setMode(mode)         -> sets: {viewMode}
  applyPreset(presetId) -> sets: {preset, pillars} RESETS: {unlockedPillars? / ambiguityChips?}
  loadHistoryItem(item) -> sets: {idea, pillars, mode} RESETS: {lockState? / testOutput?}
  toggleHistoryDrawer() -> sets: {drawerOpen, focusTarget}
```

Flag **dangerous resets**: any helper that resets state owned by another control (e.g., applying an ambiguity chip accidentally clearing a locked pillar or closing an active panel).

### Step 2: Trace Every Interactive Touchpoint in Scope
For each control (`addEventListener('click' | 'input' | 'change' | 'keydown')`), trace every call in order and check six bug patterns:
1. **Sequential Undo**: Call 1 sets `X = true`; Call 2's side effect resets `X = false`.
2. **Async Race**: Fast second click on Generate or Test resolves out of order and overwrites newer state (missing abort/request-ID guard).
3. **DOM vs State Drift**: JS state updates without re-rendering DOM (or DOM `textarea.value` mutates without syncing Master Prompt state).
4. **Missing State Transition**: Button validates or toggles visual class without calling the actual persistence/API handler.
5. **Conditional Dead Path**: Guard condition is always false at click time (e.g., disabled flag or stale mode check).
6. **Event Listener Interference**: Document-level `keydown`/`click` listener (e.g., outside-click drawer close) fires synchronously on the open button click.

### Step 3: Report Findings

```text
CLICK-PATH-001 [CRITICAL | HIGH | MEDIUM]
  Touchpoint: [Control label] (index.html:line -> app.js:line)
  Pattern:    [Sequential Undo | Async Race | DOM Drift | Missing Transition | Dead Path | Listener Interference]
  Trace:
    1. handlerA() -> sets {field: value}
    2. handlerB() -> RESETS {field: value} <- CONFLICT
  Expected:   [What the control promises]
  Actual:     [Observed final UI/DOM state]
  Fix:        [Minimal targeted fix + regression test]
```
