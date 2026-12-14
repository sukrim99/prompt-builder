---
name: accessibility
description: Design, implement, and audit accessible web UI to WCAG 2.2 Level AA — semantic HTML5, WAI-ARIA roles/labels, keyboard navigation, focus containment, contrast ratios, and 24px+ target sizing.
metadata:
  origin: ECC
  source: D:/CODE-REPO/ECC/skills/accessibility/SKILL.md
---

# Accessibility (WCAG 2.2 Level AA)

Ensures **Prompt Builder Studio** (`index.html`, `tokens.css`, `styles.css`, `icons.js`, `app.js`) satisfies Perceivable, Operable, Understandable, and Robust (POUR) standards across both Dark Studio and Light Studio themes.

## Core Implementation Steps

1. **Semantic HTML First**: Use native `<button>`, `<label for>`, `<main>`, `<header>`, `<nav>`, `<aside>`, and `<dialog>` instead of clickable `<div>`/`<span>`.
2. **Perceivable Contrast & Labels**:
   - Normal text contrast >= **4.5:1**; large text, icons, and UI borders >= **3:1** in both Dark and Light `tokens.css` palettes.
   - Every icon-only button (`icons.js`) includes an explicit `aria-label` (and `aria-hidden="true"` on decorative `<svg>`).
   - Never convey state (locked pillar, error, active engine) by color alone; pair with icon/text/attribute (`aria-pressed`, `aria-invalid`).
3. **Operable Keyboard & Focus**:
   - Minimum **24x24 CSS px** target size (WCAG 2.2 SC 2.5.8); prefer 36–44px for primary studio actions.
   - High-contrast visible `:focus-visible` indicator (SC 2.4.11).
   - Drawers and modals contain focus while open, close on `Escape` (SC 2.1.2), and restore focus to the trigger element on close.
   - Support `prefers-reduced-motion: reduce` for CSS transitions.
4. **Understandable Forms & Status**:
   - Pair every input/textarea/select with `<label for="...">` or `aria-label`.
   - Link validation/error feedback with `aria-describedby` and `aria-invalid="true"`.
5. **Robust Live Regions**:
   - Announce clipboard copy, generation status, engine fallback, and errors using `aria-live="polite"` (`role="status"`) or `role="alert"`.

## Vanilla HTML/ARIA Pattern Example

```html
<button type="button" id="toggle-history" aria-expanded="false" aria-controls="history-drawer" aria-label="Buka riwayat prompt">
  <svg aria-hidden="true" focusable="false">...</svg>
</button>
<div id="status-announcer" class="sr-only" role="status" aria-live="polite"></div>
```

## Anti-Patterns to Reject

- Div/span click handlers missing `role="button"`, `tabindex="0"`, and `Enter`/`Space` handling.
- Empty icon buttons with no accessible name.
- Modals/drawers trapping keyboard users or losing focus on close.
- Color-only badges with no text or `aria-*` equivalent.

## Audit Checklist

- [ ] Contrast verified for Dark Studio and Light Studio in `tokens.css`
- [ ] Full keyboard-only walkthrough (Tab / Shift+Tab / Enter / Space / Escape) works end-to-end
- [ ] All interactive hit targets >= 24x24 CSS px
- [ ] Dynamic generation/copy/error feedback exposed via `aria-live`
- [ ] Live accessibility tree verified via Chrome DevTools MCP (`take_snapshot`)
