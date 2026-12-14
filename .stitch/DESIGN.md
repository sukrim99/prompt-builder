# Design System: Prompt Builder Studio v4.0 — Obsidian Workbench

**Stitch Project:** `projects/631723933925719259` (`Prompt Builder Studio v4.0 Redesign`)  
**Stitch Design System:** `assets/844901061706487133` (`Obsidian Workbench`, v2)  
**Stitch Screen:** `projects/631723933925719259/screens/f2d3312a681741dca96658f692ccb368`  
**Local Runtime Invariant:** Zero-CDN offline vanilla HTML/CSS/JS (`tokens.css`, `styles.css`, `icons.js`)

## Brand & Style
A serene, precision-engineered desktop studio aesthetic inspired by Linear and Raycast. High signal-to-noise ratio, generous breathing room, crisp 1px hairline borders, subtle dark depth layering, and scannable editorial typography for the Markdown Reader preview.

## Layout & Spacing
- **Header**: Single compact 52px sticky bar (History drawer trigger + badge, Domain Presets trigger, Brand `PromptBuilder v4.0`, consolidated Engine Status dropdown pill `CLI Ready • Default Model`, Dark/Light theme toggle).
- **Workspace**: Spacious 2-column split (`45%` Left Input | `55%` Right Output), 16px gutters (`1rem`), 20–24px outer margins, zero permanent left sidebar.
- **Hidden Drawers**: Slide-over left drawer (`Riwayat` & `Preset Domain` tabs + search) triggered only on click or `Ctrl+H`.
- **Left Column**: Card header (`Ide Prompt`, active domain badge, `Contoh ▾`, `Bersihkan`), generous textarea, single compact control row (`Target AI` 8 popular options, `Bahasa`, `Lanjutan` collapsible toggle with active badge), hidden-by-default `Pengaturan Lanjutan` panel (`Domain`, `Reasoning`, `Personalisasi`, `Saran Konteks`, `Kepadatan`), and always-visible full-width `Racik Prompt` (`Ctrl+Enter`) CTA above the fold.
- **Right Column**: Single-row header (`Target AI` badge, source/quality badge, Format Switcher `MD | XML | Teks`, View Switcher `Hasil | 5 Pilar`, primary emerald `Salin` CTA, compact `•••` secondary actions menu), 85%+ reading canvas (Formatted Markdown Reader with `Pratinjau | Edit Mentah` toggle on `Hasil`, 5-Pillar Editor with Lock & Per-Pillar Regen on `5 Pilar`), and 1-line slim footer (`Skor Kualitas`, word/token telemetry, status note).

## Color System (Stitch Obsidian Workbench + Dual Theme)
### Dark Studio (Default `:root`)
- Canvas / Lowest Surface: `#0B0D14` / `#0C0E15`
- Surface 1 (Header & Cards): `#11131A` / `#111420`
- Surface 2 (Elevated Popovers & Menus): `#191B23` / `#1D1F27`
- Surface 3 (Secondary Controls & Pills): `#282A31`
- Inset / Reader & Input Wells: `#0A0C12`
- Hairline Borders: `#1F2536` / `#282C3D` (Strong / Hover: `#3B4259`)
- Primary Ink: `#E2E2EC` / `#F1F5F9` | Secondary Ink: `#A1A6BC` | Muted Ink: `#868DA4`
- Primary Accent (Indigo): `#6366F1` (Primary CTA fill `#4F46E5` -> hover `#6366F1`, Ink `#C0C1FF`)
- Secondary / Success (Emerald): `#10B981` (Copy CTA `#047857`, Ink `#4EDEA3`)
- Tertiary / Model Info (Sky/Cyan): `#38BDF8` (Ink `#7BD0FF`)
- Semantic States: Amber `#F59E0B` (locked pillar / CoT stripped) | Rose `#EF4444` (destructive / guardrails)

### Light Studio (`[data-theme="light"]`)
- Canvas: `#F6F7F9` | Surface 1/2: `#FFFFFF` | Surface 3: `#EEF0F4` | Inset: `#F9FAFB`
- Borders: `#E2E4E9` (Strong: `#CBD0D8`)
- Inks: `#111318` (Primary) | `#4B5262` (Secondary) | `#5C6475` (Muted)
- Accents: Indigo `#4F46E5` | Emerald `#059669` | Sky `#0284C7` | Amber `#B45309` | Rose `#DC2626`

## Typography (Offline Native Stack)
- **UI & Markdown Reader Sans**: `'Segoe UI Variable', 'Segoe UI', 'Inter', system-ui, -apple-system, sans-serif`
- **Code & Telemetry Mono**: `'Cascadia Code', 'JetBrains Mono', 'Consolas', ui-monospace, monospace` (`font-variant-numeric: tabular-nums`)
- **Scale**: Body `14px/22px`, Markdown Reader `14px/1.65`, Title `14px–16px` (`600`, `-0.015em`), Labels `11px–12px` (`500`).

## Radii & Elevation
- Cards: `14px` | Controls & Buttons: `10px` | Compact Pills/Segmented Buttons: `8px` | Badges: `9999px`
- Crisp 1px hairline borders over heavy glow; soft deep elevation shadows reserved for floating popovers, overflow menus, and slide-over drawers.
