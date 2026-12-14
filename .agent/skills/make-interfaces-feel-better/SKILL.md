---
name: make-interfaces-feel-better
description: Concrete design-engineering polish rules for Studio UI spacing, concentric radius, optical SVG alignment, layered shadows, tabular numerals, text wrapping, hit areas, and scoped CSS transitions.
metadata:
  origin: ECC
  source: D:/CODE-REPO/ECC/skills/make-interfaces-feel-better/SKILL.md
---

# Make Interfaces Feel Better

Applies concrete design-engineering craft details to `index.html`, `tokens.css`, `styles.css`, and `icons.js` without departing from `design-system/prompt-builder/MASTER.md`.

## Core Craft Principles

### 1. Concentric Border Radius
For tightly nested rounded surfaces (e.g., card padding around inner button/chip):
```text
outer radius = inner radius + padding
```
Keep radii optically coherent rather than reusing identical `8px` corners on nested layers.

### 2. Optical Alignment
Geometric centering is not always visual centering. Asymmetric icons in `icons.js` (play triangles, send arrows, copy icons) may need a 1px optical offset so they look centered inside buttons.

### 3. Borders vs Layered Shadows
- Use crisp hairline borders (`1px solid var(--border-subtle)`) for surface separation and focus rings in Deep Obsidian Dark & Light Studio modes.
- Reserve soft layered shadows for elevated popovers, dropdowns, and the History Drawer.

### 4. Typography & Numeric Stability
- Apply `text-wrap: balance` on short headings/titles and `text-wrap: pretty` on short descriptions (not on long prompt code blocks).
- Apply `font-variant-numeric: tabular-nums` on character counters, token estimates, latency timers (`<20ms`), and pillar indices so digits never jitter during live edits.

### 5. Scoped Motion & Tactile Feedback
- Never write `transition: all` or `will-change: all`. Specify exact properties:
```css
.studio-btn {
  transition-property: transform, background-color, border-color, color;
  transition-duration: 150ms;
  transition-timing-function: ease-out;
}
.studio-btn:active:not(:disabled) {
  transform: scale(0.97);
}
```
- Make exit transitions shorter and quieter than enter transitions (~120–150ms), and honor `@media (prefers-reduced-motion: reduce)`.

### 6. Usable Hit Areas
Ensure compact toolbar/icon controls maintain >= 36–40px comfortable hit areas (minimum 24x24px WCAG SC 2.5.8) using padding or non-overlapping hit regions.

## Review Output Format

Report concrete polish edits in before/after rows (omit unchanged principles):

| Principle | File | Before | After |
|-----------|------|--------|-------|
| Transition scope | `styles.css:142` | `transition: all 0.2s` | Explicit `background-color, border-color, transform` |
| Tabular numbers | `styles.css:218` | Counter shifts on typing | `font-variant-numeric: tabular-nums` |
