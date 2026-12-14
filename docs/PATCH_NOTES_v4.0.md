# Patch Notes — Master Prompt Architect Studio v4.0

**Tanggal Rilis Patch:** 14 Desember 2026  
**Target Branch:** `main`  
**Ruang Lingkup:** Redesign UI/UX Studio v4.0 (Stitch `Obsidian Workbench`), Markdown Reader Anti-XSS, Kurasi & Upgrade 8 Target Architecture Populer, Perbaikan Click-Path / Parity / Aksesibilitas, serta Perbaikan Packaging Desktop `.exe` (`_cffi_backend`).

---

## Ringkasan Perubahan Utama

### 1. Output Preview: Zero-Dep Markdown Reader (`Pratinjau | Edit Mentah`)
- Mengganti tampilan mentah pada panel output utama menjadi **Markdown Reader** yang merender **heading, bold, italic, daftar bernomor/bullet, inline code, fenced code block, blockquote, tabel, dan tautan aman** tanpa menampilkan sintaks mentah (`#`, `**`, `-`) saat mode baca aktif.
- Menambahkan parser linier O(N) bebas dependensi eksternal (`renderMarkdownToSafeHtml()` dan `sanitizeSafeUrl()`) di [app.js](../app.js) dengan sanitasi XSS ketat terhadap tag `<script>`, atribut `on*`, karakter kontrol, dan skema berbahaya (`javascript:`, `data:`, `vbscript:`).
- Menyediakan sub-toggle **Pratinjau | Edit Mentah** di header reader tab **Hasil**: teks Markdown asli tetap utuh di `#finalPromptOutput` untuk operasi **Salin**, ekspor `.MD`, **Simpan ke Riwayat**, **Buka di AI**, dan **Uji Langsung di AI**.

### 2. Upgrade Kualitas & Kurasi Target Architecture (27 -> 8 Model AI Populer)
- Merampingkan pilihan menu _Target Architecture_ dari 27 opsi internal yang membingungkan menjadi **8 arsitektur AI populer** dalam 2 kelompok ([prompt_catalog.py](../prompt_catalog.py), [prompt_catalog.js](../prompt_catalog.js), [index.html](../index.html)):
  - **Model AI Populer (6):** `standard_5pillar` (`Universal (Semua AI)`), `openai_gpt` (`ChatGPT (GPT-4o / GPT-5)`), `claude_anthropic` (`Claude (Sonnet & Opus)`), `gemini_structured` (`Google Gemini (Pro & Flash)`), `openai_reasoning` (`OpenAI Reasoning (o1 / o3 / o4-mini)`), `deepseek_r1` (`DeepSeek R1 (Reasoning)`).
  - **Spesialis & Kreatif (2):** `coding_agent` (`Coding Agent (Cursor / Claude Code / Copilot)`), `visual_gen` (`Image AI (Midjourney / Flux / Imagen)`).
- Menjaga kompatibilitas mundur penuh melalui **61 pemetaan alias** di `LEGACY_ARCHITECTURE_ALIASES` (termasuk riwayat lama dan panggilan API/CLI eksternal).
- Meningkatkan kualitas output agar **optimal bagi model tujuan sekaligus nyaman dibaca manusia**:
  - Heading terlokalisasi alami (`id`/`en`) bebas codename teknis internal.
  - Aturan kompilasi khusus per arsitektur di [prompt_catalog.py](../prompt_catalog.py), [prompt_catalog.js](../prompt_catalog.js), dan [server.py](../server.py#L1070-L1112): *context-first* untuk Claude & Gemini, *instructions-first* untuk ChatGPT, alur *Read -> Surgical Diff -> CLI Verify* untuk Coding Agent, serta penghapusan paksa direktif Chain-of-Thought (`strip_cot`) lintas **semua 5 pilar** untuk model reasoning (`openai_reasoning` & `deepseek_r1`).
- Menyamakan 100% konfigurasi **20 Domain Preset** (`format_mode`, `conciseness`, `recommended_arch`) serta alias preset (`coding`, `visual`) antara backend Python dan frontend JavaScript (`0 diffs`).

### 3. Redesign UI/UX Studio v4.0 (`Stitch Obsidian Workbench`)
- Mendesain ulang antarmuka menggunakan Stitch Design System **Obsidian Workbench** (disinkronkan ke [.stitch/DESIGN.md](../.stitch/DESIGN.md), [.stitch/metadata.json](../.stitch/metadata.json), dan [design-system/prompt-builder/MASTER.md](../design-system/prompt-builder/MASTER.md)), tetap **100% offline tanpa CDN eksternal**:
  - **Layout 2 Kolom Lega (`45%` Input Kiri | `55%` Output Kanan)**: Memindahkan `Riwayat` dan `Preset Domain` ke **slide-over drawer** (`#historyDrawer`) dari tombol header/shortcut `Ctrl+H` (tanpa sidebar permanen).
  - **Alur Input Bebas Scroll**: Tombol utama **`Racik Prompt` (`Ctrl+Enter`)** selalu terlihat tepat di bawah textarea ide, didahului 1 baris ringkas (`Target AI`, `Bahasa`, `Lanjutan`).
  - **Panel `Pengaturan Lanjutan` Kolapsibel**: Menyembunyikan opsi sekunder (`Domain`, `Reasoning`, `Kepadatan`, `Kedalaman CLI`, `Personalisasi`, `Saran Konteks`) hingga dibutuhkan, disertai lencana jumlah pengaturan aktif.
  - **Eliminasi Kontrol Duplikat**: Switcher format (`MD | XML | Teks`) hanya berada di header output; status engine diringkas menjadi 1 pill di header (`CLI Ready • Default Model`) yang membuka `#enginePopover`.
  - **Header Output 1 Baris & Tab `5 Pilar`**: Header output ringkas (lencana Target AI, sumber engine, switcher format, tab `Hasil | 5 Pilar`, tombol emerald `Salin`, menu overflow `•••` untuk `Simpan`, `.MD`, `Perluas`, `Uji AI`, `Buka di AI`) + footer telemetri tipis sehingga >85% panel kanan didedikasikan untuk membaca hasil prompt.

### 4. Perbaikan Click-Path, Keamanan & Aksesibilitas
- **Auto-Detect Domain (`CLICK-PATH-001`)**: Boot awal (`loadExample(..., true)`), tombol `Bersihkan` (`clearRawInput()`), dan `Reset default` (`resetPersonalization()`) kini mengembalikan pilihan preset eksplisit ke `Auto-Detect (general)` agar ide baru non-coding tidak lagi terkunci sebagai `code_architecture`.
- **Engine Popover Eye Toggle (`CLICK-PATH-002`)**: Menambahkan `pointer-events: none` pada `.icon` ([styles.css](../styles.css)), `stopPropagation()` di `toggleApiKeyVisibility(event)`, serta pengecekan `e.composedPath()` pada listener `document` agar klik ikon mata API Key tidak langsung menutup `#enginePopover`.
- **Auto-Resize Editor 5 Pilar (`CLICK-PATH-003`)**: Memulihkan blok `@supports (field-sizing: content)` untuk `.pillar-textarea` dan meneruskan objek `event` pada seluruh handler `oninput="scheduleCompileFinalPrompt(event)"` di [index.html](../index.html).
- **Sinkronisasi State & Concurrency (`CLICK-PATH-004`–`007`)**:
  - Memperbarui label `#readerModeCaption` secara akurat pada mode `Edit Mentah`.
  - Memperbarui lencana `#outputSourceBadge` menjadi `Heuristic Lokal` / `Preset Domain` di seluruh jalur fallback/preset.
  - Menjaga label asli tombol `#btnCopyPrompt` via `btn.dataset.originalLabel` agar klik ganda dalam 2 detik tidak membuat teks tombol tersangkut pada `Tersalin!`.
  - Menambahkan guard `AbortController` pada `testPromptWithAI()`, `regenerateSinglePillar()`, dan `callLLMProvider()`.
- **Hardening XSS & Aksesibilitas (`UI-A11Y-001`)**:
  - Memvalidasi angka finite & escape pada `showAiTip()` (`data.elapsed_sec`, `cleanTip`), menambahkan `Object.prototype.hasOwnProperty.call` pada lookup ikon di [icons.js](../icons.js), serta memperbaiki penutup tanda kutip kontekstual menjadi markdown blockquote (`> ${cleanRaw}`).
  - Memperbaiki posisi `#outputMoreMenu` di viewport sempit agar tidak terpotong `overflow: hidden`, serta menyertakan `.titlebar` ke atribut `inert` dan memindahkan fokus ke input pencarian saat `#historyDrawer` dibuka.

### 5. Perbaikan Packaging Desktop `.exe` (`_cffi_backend`)
- Menemukan penyebab crash runtime `.NET` / `clr_loader` pada `PromptBuilder.exe` (`ModuleNotFoundError: No module named '_cffi_backend'` akibat ekstensi biner `_cffi_backend.cp314-win_amd64.pyd` hilang dari `.venv-desktop`).
- Memulihkan paket `cffi==2.1.1` di `.venv-desktop`, menambahkan `'_cffi_backend'` dan `'cffi'` ke `hiddenimports` di [PromptBuilder.spec](../PromptBuilder.spec), serta memperbarui [scripts/build_desktop.ps1](../scripts/build_desktop.ps1):
  - Memperketat pre-flight check (`import webview, PyInstaller, _cffi_backend, clr`) dengan auto-repair `--reinstall-package cffi`.
  - Menggunakan `& $VenvPython -m PyInstaller` untuk menghindari kegagalan `uv trampoline` pada jalur skrip.
  - Menambahkan validasi pasca-build untuk memastikan `_cffi_backend*.pyd` benar-benar masuk ke `dist\PromptBuilder\_internal\`.

---

## Ringkasan Berkas Terdampak

| Area | Berkas | Perubahan Inti |
| :--- | :--- | :--- |
| Katalog & Compiler | [prompt_catalog.py](../prompt_catalog.py), [prompt_catalog.js](../prompt_catalog.js) | 8 Target Architecture populer, 61 legacy aliases, `strip_cot` lintas 5 pilar (EN/ID), 100% parity 20 domain preset |
| Backend HTTP & CLI | [server.py](../server.py) | Aturan sintesis CLI untuk 8 arsitektur + Human Readability Rule (hardening statik, CORS, lock & semaphore tetap utuh) |
| Antarmuka Studio v4.0 | [index.html](../index.html), [tokens.css](../tokens.css), [styles.css](../styles.css), [icons.js](../icons.js), [app.js](../app.js) | Desain Obsidian Workbench 2-kolom, Slide-Over Drawer, Pengaturan Lanjutan, Engine Popover, Markdown Reader Anti-XSS, perbaikan click-path & a11y |
| Build Desktop Windows | [PromptBuilder.spec](../PromptBuilder.spec), [scripts/build_desktop.ps1](../scripts/build_desktop.ps1) | `hiddenimports` `_cffi_backend` & `cffi`, invoke via `python -m PyInstaller`, post-build verification |
| Dokumentasi & Desain | [README.md](../README.md), [GEMINI.md](../GEMINI.md), [MASTER.md](../design-system/prompt-builder/MASTER.md), [.stitch/DESIGN.md](../.stitch/DESIGN.md), [.stitch/metadata.json](../.stitch/metadata.json) | Dokumentasi arsitektur v4.0, token desain Stitch, dan catatan patch |
| Pengujian Otomatis | [test_backend.py](../tests/test_backend.py), [test_prompt_catalog_backend.py](../tests/test_prompt_catalog_backend.py), [test_prompt_catalog_frontend.js](../tests/test_prompt_catalog_frontend.js) | Cakupan 8 arsitektur, parity ID/EN CoT & alias, Markdown Reader XSS/ReDoS, regression click-path & `_cffi_backend` `.spec` |

---

## Verifikasi Pasca-Patch

- **Python Backend, Desktop & Bot Suites:**
  - `tests/test_backend.py`: **123/123 PASS**
  - `tests/test_prod_fixes.py`: **10/10 PASS**
  - `tests/test_m2.py`: **7/7 PASS**
  - `unittest` (`test_agy_cli_reliability.py`, `test_prompt_catalog_backend.py`, `test_desktop_lifecycle.py`, `test_telegram_bot.py`, `test_audit_boost_hardening.py`, `test_personalization_anti_template.py`): **120/120 PASS**
  - `py_compile` modul inti Python (`server.py`, `prompt_catalog.py`, `telegram_bot.py`, `desktop_app.py`) & PY ↔ JS Preset Parity: **PASS (`0` diff)**
- **Node.js Frontend Suites & Static Checks:**
  - `tests/test_prompt_catalog_frontend.js`: **40/40 PASS**
  - `tests/test_challenger_m2.js`: **55/55 PASS**
  - `tests/test_evolution_features.js`: **6/6 PASS**
  - `.agent/tools/check-console-log.js` & `.agent/tools/design-quality-check.js`: **PASS (`0` temuan)**
- **Live Browser QA (`chrome-devtools` MCP):** **PASS** (0 console error, seluruh aset `?v=4.0` HTTP 200 tanpa CDN eksternal, verifikasi Dark/Light mode, drawer, popover, tab `5 Pilar`, dan viewport responsif).
- **Desktop Executable (`dist\PromptBuilder\PromptBuilder.exe`):** Build `--onedir` selesai (`5.28 MB`, `_cffi_backend.cp314-win_amd64.pyd` terverifikasi, `WARN_CFFI_COUNT: 0`) dan lulus smoke-launch jendela `Prompt Builder Studio`.
