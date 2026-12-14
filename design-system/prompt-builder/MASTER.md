# Design System Master File — Prompt Builder Desktop Studio v4.0

> **LOGIC:** When building a specific page, first check `design-system/pages/[page-name].md`.
> If that file exists, its rules **override** this Master file.
> If not, strictly follow the rules below.

---

**Project:** prompt-builder  
**Version:** v4.0 Desktop Studio (Zero-CDN Offline Architecture)  
**Design References:** Stitch Obsidian Workbench (`assets/844901061706487133`, `projects/631723933925719259`) + Linear / Raycast  
**Category:** Native Windows 11 Desktop IDE Workbench — 5-Pillar AI Prompt Engineering Studio  
**Source Token File:** `tokens.css` (Themeable via `:root` Dark Studio default & `[data-theme="light"]` Light Studio)

---

## Global Rules

### 1. Dual-Theme Token Architecture (`tokens.css`)

All UI surfaces, borders, inks, Markdown Reader typography, and semantic states are defined strictly via CSS custom properties in `tokens.css`. Zero external CDNs or utility frameworks are loaded.

#### Dark Studio (Default `:root` — Stitch Obsidian Workbench)

| Role | Hex / Value | CSS Variable | Usage |
|------|-------------|--------------|-------|
| App Canvas | `#0b0d14` | `--bg-canvas` | Deep Obsidian workbench canvas |
| Surface 1 | `#111420` | `--bg-surface-1` | 52px Command Header, Input & Output Cards, Slide-Over Drawer |
| Surface 2 | `#161b2a` | `--bg-surface-2` | Popovers, overflow menus, elevated interactive containers |
| Surface 3 | `#1d2233` | `--bg-surface-3` | Secondary controls, segmented tracks, version pills |
| Inset / Code | `#0a0c12` | `--bg-inset` / `--bg-code` | Idea textarea, raw Markdown editor, Sandbox output |
| Markdown Reader | `#0c0f17` | `--bg-reader` | Formatted Markdown Reader preview canvas |
| Hairline Border | `#1f2536` | `--border-hairline` | Universal 1px panel, card, and divider borders |
| Strong Border | `#333c54` | `--border-strong` | Hover / elevated control borders |
| Ink Primary | `#eef0f8` | `--ink` | Primary headings, body copy, reader content (>14:1 contrast) |
| Ink Secondary | `#a4adc4` | `--ink-secondary` | Labels, preset rows, secondary actions (>7:1 contrast) |
| Ink Muted | `#8b94ad` | `--ink-muted` | Eyebrows, hints, counters, metadata (>=5.5:1 contrast) |
| Accent Indigo | `#6366f1` / `#4f46e5` | `--accent` / `--accent-btn` | Brand mark, focus rings, active tabs, primary `Racik Prompt` CTA |
| Emerald | `#10b981` / `#047857` | `--emerald` / `--emerald-btn` | Ready CLI pill, high quality meter, primary `Salin` CTA |
| Sky / Cyan | `#38bdf8` | `--cyan` | Target AI badge, model hints |
| Amber | `#f59e0b` | `--amber` | Locked pillar highlight, CoT-stripped reasoning badge, fallback status |
| Rose | `#ef4444` | `--rose` | Guardrail alerts, destructive actions, low quality meter |

#### Light Studio (`[data-theme="light"]`)

| Role | Hex / Value | CSS Variable | Usage |
|------|-------------|--------------|-------|
| App Canvas | `#f5f7fb` | `--bg-canvas` | Crisp cool-gray studio canvas |
| Surface 1 & 2 | `#ffffff` | `--bg-surface-1` / `--bg-surface-2` | Header, cards, drawer, menus |
| Surface 3 | `#eef1f6` | `--bg-surface-3` | Segmented tracks, tags, subtle chips |
| Inset / Reader | `#f8fafc` / `#fcfdff` | `--bg-inset` / `--bg-reader` | Textareas, formatted Markdown Reader surface |
| Hairline Border | `#e2e6ef` | `--border-hairline` | 1px dividers and card boundaries |
| Ink Primary | `#0f172a` | `--ink` | High-contrast primary copy (>16:1 contrast) |
| Ink Secondary | `#475569` | `--ink-secondary` | Secondary labels and rows (>7:1 contrast) |
| Ink Muted | `#5b667a` | `--ink-muted` | Eyebrows, metadata, placeholders (>=5.3:1 contrast) |

### 2. Native Offline Typography (Zero Google Fonts)

- **UI & Reader Sans:** `--font-sans: 'Segoe UI Variable', 'Segoe UI', 'Inter', system-ui, -apple-system, sans-serif;`
- **Monospace / Raw Prompt / Telemetry:** `--font-mono: 'Cascadia Code', 'JetBrains Mono', 'Consolas', ui-monospace, monospace;` with `font-variant-numeric: tabular-nums` on word/token counters.

### 3. Self-Contained SVG Icon System (`icons.js`)

- Pure 24x24 vector stroke icons (`stroke-width="1.75"`). Zero emojis as UI icons.

### 4. Layout & Component Specifications (v4.0 Spacious 2-Column Studio)

1. **Single-Row Sticky Header (`.titlebar`, `52px`)**:
   - Left: History Drawer button (`#btnHistoryDrawer` + `#historyCountBadge`), Domain Presets Drawer button (`#btnPresetsDrawer`), Brand mark + `PromptBuilder` + `Studio v4.0` + `#desktopModeBadge`.
   - Right: One consolidated Engine Status pill (`#cliStatusBadge` / `#btnEngineMenu`) triggering `#enginePopover` (`#apiProvider`, `#apiKeyContainer`, `#modelInputContainer`, refresh CLI) + Dark/Light toggle (`#btnThemeToggle`). Zero duplicate controls.
2. **Slide-Over Drawer (`#historyDrawer` + `#historyBackdrop`, hidden by default)**:
   - Opens on header button click or `Ctrl+H`; houses segmented tabs (`Riwayat` | `Preset Domain`) with search, 20 categorized domain presets, and searchable prompt history. `Escape` closes and restores focus.
3. **2-Column Spacious Workspace (`.workbench` — `45%` Left Input | `55%` Right Output)**:
   - **Left Input Card (`.pane-builder`)**:
     - Header: `Ide Prompt`, active domain badge (`#activeDomainPill`), `Contoh ▾` quick-examples dropdown, `Bersihkan`.
     - Spacious `#rawInput` textarea.
     - 1 compact core row (`#targetArchSelect` with 8 popular AI targets, `#outputLang`, `#btnToggleAdvanced` with active badge) + compact 1-line `#archHintBar`.
     - Collapsible `#advancedSettingsPanel` (closed by default): Domain (`#presetSelect`), Reasoning (`#reasoningMode`), Kepadatan (`#promptConciseness`), Kedalaman CLI (`#cliEffortLevel`), Personalisasi (`#customAudience`, `#customTone`, `#userProfileInput`, `#customConstraintsInput`), and Saran Konteks (`#ambiguityChipsContainer`).
     - Always-visible full-width **`Racik Prompt`** (`#btnGenerate`) directly below.
   - **Right Output & Markdown Reader Card (`.pane-output`)**:
     - Single-row header: Active Target AI pill (`#activeArchBadge`) + Source badge (`#outputSourceBadge`); Format Switcher (`MD | XML | Teks` — ONLY here), View Switcher (`Hasil | 5 Pilar`), Primary emerald `Salin` (`#btnCopyPrompt`), and `•••` secondary actions menu (`Simpan`, `Unduh .MD`, `Buka di AI`, `Perluas`, `Uji AI`).
     - 85%+ Reading Body:
       - `Hasil` tab: Safe zero-dep **Markdown Reader** (`#markdownPreview`) by default with subtle `Pratinjau | Edit Mentah` toggle revealing `#finalPromptOutput` (always preserving raw Markdown underneath for Copy/`.MD`/Uji AI).
       - `5 Pilar` tab: Full interactive 5-Pillar Editor (`#blockRole..Output`) with Pillar Locking and Per-Pillar Regeneration.
     - Slim 1-line footer: `#qualityBadge`, `#wordCountBadge`, `#tokenEstimateBadge`, and `#outputStatusNote`.
     - Contextual `#aiTipsBox` and `#testResultSection` (Sandbox Test + Auto-Repair).

---

## Pre-Delivery Verification Checklist

- [x] Zero external CDN URLs (`index.html`, `styles.css`, `tokens.css`, `icons.js`, `prompt_catalog.js`)
- [x] Dual theme Dark Studio (default) + Light Studio persisted in `prompt_builder_theme_v1`
- [x] Pure SVG vector icons only (`icons.js`), zero emojis as UI icons
- [x] Scoped compositor-friendly CSS transitions (zero `transition: all`)
- [x] XSS-safe Markdown Reader (HTML-escaped before formatting; `javascript:`/`data:` URLs blocked)
- [x] WCAG 2.2 AA contrast >= 4.5:1, >= 24x24px targets, `:focus-visible`, `Escape` + focus restore on drawers/menus
