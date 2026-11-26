# Design System Master File — Prompt Builder Desktop Studio v3.0

> **LOGIC:** When building a specific page, first check `design-system/pages/[page-name].md`.
> If that file exists, its rules **override** this Master file.
> If not, strictly follow the rules below.

---

**Project:** prompt-builder  
**Version:** v3.0 Desktop Studio (Zero-CDN Offline Architecture)  
**Design References:** Linear (`linear.app/DESIGN.md`) + Raycast (`raycast/DESIGN.md`)  
**Category:** Native Windows 11 Desktop IDE Workbench — 5-Pillar AI Prompt Engineering Studio  
**Source Token File:** `tokens.css` (Themeable via `:root` Dark Studio default & `[data-theme="light"]` Light Studio)

---

## Global Rules

### 1. Dual-Theme Token Architecture (`tokens.css`)

All UI surfaces, borders, inks, and semantic states are defined strictly via CSS custom properties in `tokens.css`. Zero external CDNs or utility frameworks are loaded.

#### Dark Studio (Default `:root`)

| Role | Hex / Value | CSS Variable | Usage |
|------|-------------|--------------|-------|
| App Canvas | `#09090b` | `--bg-canvas` | Deep Obsidian workbench canvas |
| Surface 1 | `#0f0f12` | `--bg-surface-1` | 48px Command Titlebar, Docked Left Rail, Right Output Pane |
| Surface 2 | `#141418` | `--bg-surface-2` | Studio panels, cards, titlebar controls, dropdown menus |
| Surface 3 | `#1b1b21` | `--bg-surface-3` | Secondary buttons, micro badges, version tags |
| Inset / Code | `#0b0b0e` | `--bg-inset` / `--bg-code` | Textareas, search inputs, Master Prompt & Sandbox code canvas |
| Hairline Border | `#23252a` | `--border-hairline` | Universal 1px panel, card, and pane divider borders |
| Strong Border | `#34363d` | `--border-strong` | Hover / elevated control borders |
| Ink Primary | `#f4f4f6` | `--ink` | Primary headings, body copy, code content (>14:1 contrast) |
| Ink Secondary | `#a1a1aa` | `--ink-secondary` | Labels, preset rows, secondary actions (>7:1 contrast) |
| Ink Muted | `#8e929b` | `--ink-muted` | Eyebrows, hints, counters, metadata (>=5.5:1 contrast) |
| Accent Indigo | `#6366f1` | `--accent` | Brand mark, focus rings, active tabs, primary CTA |
| Emerald | `#10b981` / `#047857` | `--emerald` / `--emerald-btn` | Ready CLI status, high quality meter, Copy Prompt CTA |
| Amber | `#f59e0b` | `--amber` | Locked pillar highlight, CLI fallback warning |
| Rose | `#ef4444` | `--rose` | Guardrail alerts, destructive actions, low quality meter |

#### Light Studio (`[data-theme="light"]`)

| Role | Hex / Value | CSS Variable | Usage |
|------|-------------|--------------|-------|
| App Canvas | `#f6f7f9` | `--bg-canvas` | Crisp cool-gray studio canvas |
| Surface 1 & 2 | `#ffffff` | `--bg-surface-1` / `--bg-surface-2` | Titlebar, sidebar, studio panels, cards |
| Surface 3 | `#eef0f4` | `--bg-surface-3` | Secondary buttons, tags, subtle chips |
| Inset / Code | `#f9fafb` | `--bg-inset` / `--bg-code` | Textareas, search input, code editor canvas |
| Hairline Border | `#e2e4e9` | `--border-hairline` | 1px dividers and card boundaries |
| Strong Border | `#cbd0d8` | `--border-strong` | Hovered control borders |
| Ink Primary | `#111318` | `--ink` | High-contrast primary copy (>16:1 contrast) |
| Ink Secondary | `#4b5262` | `--ink-secondary` | Secondary labels and rows (>7.5:1 contrast) |
| Ink Muted | `#5c6475` | `--ink-muted` | Eyebrows, metadata, placeholders (>=5.3:1 contrast) |
| Accent Indigo | `#4f46e5` | `--accent` | Primary CTA, active pills, focus-visible ring |
| Emerald / Amber / Rose | `#059669` / `#b45309` / `#dc2626` | `--emerald` / `--amber` / `--rose` | Semantic telemetry with WCAG AA ink counterparts |

### 2. Native Offline Typography (Zero Google Fonts)

- **UI Sans:** `--font-sans: 'Segoe UI Variable', 'Segoe UI', 'Inter', system-ui, -apple-system, sans-serif;` with `font-feature-settings: "calt" 1, "kern" 1, "liga" 1, "ss03" 1;`
- **Monospace / Prompt Code:** `--font-mono: 'Cascadia Code', 'JetBrains Mono', 'Consolas', ui-monospace, monospace;` with ligatures enabled.
- **Instant Cold Start:** Zero network requests for fonts, CSS, or icon packs.

### 3. Self-Contained SVG Icon System (`icons.js`)

- Pure 24x24 vector stroke icons (`stroke-width="1.75"`, `stroke-linecap="round"`, `stroke-linejoin="round"`).
- Exposes `window.PB_ICONS`, `window.renderIcon()`, and drop-in `window.lucide.createIcons({ root })` supporting in-place SVG updates while preserving `id`, `class`, and `data-lucide`.
- Zero emojis as UI icons anywhere in HTML, CSS, or JS.

### 4. Spacing, Radii & Motion

- **Spacing Scale:** `4px` base (`--space-1: 4px`, `--space-2: 8px`, `--space-3: 12px`, `--space-4: 16px`, `--space-5: 20px`, `--space-6: 24px`).
- **Radii:** `--radius-xs: 4px` (keycaps, lock badges), `--radius-sm: 6px` (controls, sidebar rows), `--radius-md: 8px` (buttons, pillar cards, code blocks), `--radius-lg: 10px` (studio panels), `--radius-pill: 9999px` (status pills, chips).
- **Motion:** `--ease: cubic-bezier(0.16, 1, 0.3, 1)`, durations `120ms / 160ms / 240ms`, strictly honoring `@media (prefers-reduced-motion: reduce)`.

---

## Layout & Component Specifications (3-Zone Desktop IDE Workbench)

### 1. Fixed 48px Command Titlebar (`.titlebar`)
- **Left Cluster:** Sidebar toggle (`#btnHistoryDrawer` + `#historyCountBadge`), Brand mark + `PromptBuilder` + `Studio v3.0` + `#desktopModeBadge` (revealed inside pywebview desktop mode), and live Antigravity CLI telemetry pill (`#cliStatusBadge`).
- **Right Cluster:** AI Engine provider selector (`#apiProvider`), conditional Cloud API key input (`#apiKeyContainer`), model ID input (`#modelInputContainer`), CLI refresh button, and Dark/Light Studio theme toggle (`#btnThemeToggle`).

### 2. Three-Zone Full-Height Workbench (`.workbench`, `calc(100vh - 48px)`)
- **Zone 1 — Left Rail (`#historyDrawer`, `268px`):**
  - Docked collapsible sidebar on desktop (`>= 1100px`) with zero dimming overlay; smooth slide-over drawer + `#historyBackdrop` on narrow viewports (`< 1100px`).
  - Houses Domain Preset list (`.preset-chip`), Quick Examples 2x2 grid, and Searchable Prompt History (`#historySearchInput` + `#historyList`).
- **Zone 2 — Center Builder Pane (`.pane-builder`, `flex: 1`, independently scrollable):**
  - Raw Concept Studio (`#rawInput`), Raycast `.keycap` shortcuts, Smart Ambiguity Chips (`#ambiguityChipsContainer`), 4-column Control Matrix (`#presetSelect`, `#outputLang`, `#reasoningMode`, `#outputFormatMode`), Density selector (`#promptConciseness`), and Primary CTA (`#btnGenerate`).
  - 5-Pillar Architectural Editor (`#cardPillarRole`..`Output`) with 3px semantic left accent stripes, single-pillar regenerate (`#btnRegen*`), and amber lock state (`#btnLock*`, `#badgeLock*`, `.pillar-card-locked`).
- **Zone 3 — Right Output & Sandbox Pane (`.pane-output`, `44%`, `min-width: 400px`, independently scrollable):**
  - Live Compiled Master Prompt with quality meter (`#qualityBadge`, `#qualityBar`, `#qualityDiagnostics`), format pills (`Markdown` / `XML` / `Plain`), Clean vs Breakdown tabs, action toolbar (`Salin`, `Buka di AI`, `Simpan`, `.MD`, `Uji AI`), AI Tips banner (`#aiTipsBox`), and Integrated Sandbox Execution + Auto-Repair panel (`#testResultSection`).

---

## Pre-Delivery Verification Checklist (`ui-ux-pro-max` + `web-design-guidelines`)

- [x] Zero external CDN URLs (`index.html`, `tokens.css`, `styles.css`, `icons.js`)
- [x] Dual theme Dark Studio (default) + Light Studio toggle persisted in `prompt_builder_theme_v1` with anti-flash `<head>` initializer
- [x] Pure SVG vector icons only (`icons.js`), zero emojis as UI icons
- [x] `cursor: pointer` on all interactive buttons, selects, chips, and tabs
- [x] Text contrast >= 4.5:1 WCAG AA in both Dark and Light Studio themes
- [x] Visible `:focus-visible` ring (`2px solid var(--accent)`, `outline-offset: 2px`)
- [x] `@media (prefers-reduced-motion: reduce)` enforced in `styles.css`
- [x] Clean desktop proportions at `960px`, `1280px`, `1440px` with zero horizontal overflow
- [x] All 30 CommonJS `module.exports` in `app.js` and all automated test suites preserved 100%
