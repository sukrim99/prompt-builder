# Master Prompt Architect 🚀
> **AI Prompt Builder yang Terhubung Langsung ke Antigravity CLI Lokal (Tanpa Butuh API Key Eksternal)** yang secara otomatis membedah ide singkat menjadi **Master Prompt** berstandar industri dengan formula 4 pilar: **Persona • Task • Context • Format**.

---

## 📌 Contoh Struktur Prompt Rujukan

Aplikasi ini dirancang khusus untuk menghasilkan prompt yang mengikuti pola presisi:

```text
"Bertindaklah sebagai seorang copywriter profesional (Persona). Tuliskan teks caption promosi untuk produk skincare lokal baru (Task). Target konsumennya adalah wanita karier usia 25-35 tahun yang sibuk, dan gunakan gaya bahasa yang elegan namun persuasif (Context). Berikan 3 opsi variasi caption yang masing-masing terdiri dari headline dan isi teks (Format)."
```

### 4 Pilar Utama:
1. **Persona**: Menetapkan identitas peran spesialis/ahli yang harus diemban AI (`Bertindaklah sebagai...`).
2. **Task**: Menjelaskan tugas spesifik, terukur, dan berorientasi aksi (`Tuliskan / Rancang / Analisis...`).
3. **Context**: Menjelaskan target audiens, situasi, batasan, dan *tone of voice* (`Target konsumennya adalah... dan gunakan gaya bahasa...`).
4. **Format**: Menentukan bentuk keluaran, jumlah variasi, dan komponen struktur hasil (`Berikan X opsi variasi yang masing-masing terdiri dari...`).

---

## ⚡ Fitur Utama & Integrasi AI

- **Powered by Local Antigravity CLI (`agy.exe`)**:
  - Web app terhubung langsung ke **Antigravity CLI** (`C:\Users\darma\AppData\Local\agy\bin\agy.exe`) yang terpasang di perangkat ini melalui jembatan API lokal (`server.py`).
  - **100% Bebas API Key**: Memanfaatkan autentikasi dan model AI bawaan Antigravity tanpa perlu mendaftar atau menyalin API key dari luar.
- **Sistem Multi-Engine Otomatis (Dengan Fallback)**:
  - **Engine 1 (Utama)**: `Antigravity CLI (Local Device)` via `server.py`.
  - **Engine 2 (Fallback Cloud)**: `Pollinations.ai` (Gratis tanpa login).
  - **Engine 3 (Fallback Client)**: `Puter.js` (Langsung dari browser).
  - **Engine 4 (Offline)**: `Smart Local Heuristic NLP` (Bekerja instan <20ms tanpa internet).
- **Omnichannel Telegram Bot Input (`telegram_bot.py`)**:
  - Ketik ide prompt kasar dari mana saja lewat obrolan Telegram di HP atau desktop.
  - Bot secara instan meracik Master Prompt 5 Pilar dengan formatting mobile yang rapi, tombol copy satu-tap, dan inline keyboards.
  - Sinkronisasi otomatis ke Riwayat Web Studio (`history.json` & drawer riwayat).
  - Berjalan lokal via **Long Polling** tanpa perlu IP publik/ngrok.
  - Dilengkapi whitelist keamanan (`ALLOWED_CHAT_IDS`).
- **Dua Tampilan Master Prompt**:
  - **Clean Mode (Siap Pakai)**: Teks bersih tanpa label, siap disalin dan langsung ditempel ke ChatGPT, Claude, atau Gemini.
  - **Annotated Mode (Edukasi)**: Teks dengan tag `(Persona)`, `(Task)`, `(Context)`, dan `(Format)` untuk pembelajaran struktur.
- **Interactive Breakdown Cards**:
  - 4 kartu terpisah (Persona, Task, Context, Format) yang dapat diedit langsung. Setiap perubahan teks pada kartu otomatis menyinkronkan Master Prompt secara *real-time*.
- **Integrated Live AI Tester ("Uji Langsung ke AI")**:
  - Jalankan Master Prompt yang baru dibuat langsung ke Antigravity CLI di dalam aplikasi untuk melihat hasil responsnya seketika.
- **Ekspor & Riwayat**:
  - Salin ke clipboard sekali klik.
  - Unduh sebagai berkas Markdown (`.md`).
  - Riwayat prompt tersimpan otomatis di `localStorage` peramban.

---

## 🛠️ Cara Menjalankan Aplikasi

### Opsi 1: Mode Aplikasi Desktop Native Windows 11 (Rekomendasi Utama)
Menjalankan **Prompt Builder Studio** di jendela desktop native (WebView2, tanpa membuka Chrome/browser eksternal) dengan tema Dark/Light dan aset 100% offline:

```powershell
# Mode Dev (auto-setup .venv-desktop & buka jendela native dengan DevTools)
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\dev_desktop.ps1

# Build Standalone Windows Executable (dist\PromptBuilder\PromptBuilder.exe)
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\build_desktop.ps1

# Jalankan langsung (memakai dist\PromptBuilder\PromptBuilder.exe jika sudah di-build)
.\run_desktop.bat
```

### Opsi 2: Mode Web Browser (`run.bat` atau Terminal)
Klik dua kali `run.bat` atau jalankan di PowerShell:
```powershell
uv run python server.py
```
Server lokal akan berjalan di `http://localhost:8080`.

### Opsi 3: Buka Langsung `index.html` (Tanpa Server)
Jika dibuka langsung tanpa server (`index.html`), aplikasi akan otomatis beralih menggunakan AI peramban (Puter.js / Pollinations / Local NLP) dan menampilkan panduan untuk menyalakan `run.bat` jika ingin menggunakan Antigravity CLI lokal.

### Opsi 4: Jalankan Bersama Telegram Bot
1. Salin `.env.example` menjadi `.env`:
   ```cmd
   copy .env.example .env
   ```
2. Hubungi `@BotFather` di Telegram, kirim `/newbot`, lalu masukkan token yang diperoleh ke `.env`:
   ```env
   TELEGRAM_BOT_TOKEN=123456789:ABCdefGhIJKlmNoPQRsTUVwxyZ
   ```
3. Jalankan server beserta bot secara simultan:
   ```cmd
   run.bat --telegram
   ```
   Atau jalankan bot saja di terminal terpisah:
   ```cmd
   run_bot.bat
   ```
4. Kirim pesan apa saja ke bot Anda di Telegram untuk melihat Chat ID Anda, lalu tambahkan ke `ALLOWED_CHAT_IDS` di `.env` untuk mengunci keamanan.

> **Pembaruan Studio v4.0:** Redesign UI/UX 2-kolom (`Obsidian Workbench`), **Markdown Reader** zero-dep anti-XSS (`Pratinjau | Edit Mentah`), kurasi **8 Target AI Populer** dengan peningkatan kualitas prompt human-readable, perbaikan click-path/a11y, dan perbaikan packaging `.exe` (`_cffi_backend`). Rincian lengkap tersedia di [docs/PATCH_NOTES_v4.0.md](docs/PATCH_NOTES_v4.0.md).

---

## 📁 Struktur Berkas

```text
prompt-builder_ps/
│
├── index.html          # Antarmuka web Studio v4.0 (Obsidian Workbench Dark/Light, Slide-Over Drawer, Zero-CDN)
├── tokens.css          # Design tokens Dark Studio, Light Studio & Markdown Reader (WCAG AA)
├── styles.css          # Layout desktop 2-kolom (45%/55%), Markdown Reader, popover, & komponen semantik
├── icons.js            # Ikon SVG vektor offline terkurasi (zero external CDN)
├── prompt_catalog.js   # Katalog 20 Domain Presets, 8 Curated Architectures (+61 legacy aliases) & Context Analyzer
├── app.js              # Logika 5-pilar, Markdown Reader anti-XSS, Antigravity CLI, Cloud & fallback engines
├── server.py           # Local HTTP server & API bridge (port 8080, /api/*)
├── prompt_catalog.py   # Katalog backend 20 preset, 8 arsitektur (+61 alias) & entity extractor stdlib
├── desktop_app.py      # Native Windows 11 WebView2 desktop shell (PyWebView)
├── telegram_bot.py     # Telegram Bot Omnichannel service (Long Polling & Failover)
├── PromptBuilder.spec  # PyInstaller --onedir build spec (dist/PromptBuilder/PromptBuilder.exe)
├── .env.example        # Template konfigurasi token bot & whitelist chat ID
├── run_desktop.bat     # Peluncur satu klik aplikasi Desktop native Windows 11
├── run.bat             # Skrip peluncur satu klik untuk Web Server Studio
├── run_bot.bat         # Skrip peluncur satu klik untuk Telegram Bot
├── GEMINI.md           # Panduan ringkas proyek untuk AI coding agents
├── README.md           # Dokumentasi proyek
├── scripts/            # dev_desktop.ps1, build_desktop.ps1, generate_icon.py
├── design-system/      # Master design system (prompt-builder/MASTER.md)
├── docs/               # Patch notes v4.0, PRD, roadmap evolusi prompt engine, dan spesifikasi awal
├── tests/              # 13 suite verifikasi backend, catalog, desktop, bot, & JS engine
└── .archive/           # Arsip historis skrip audit, benchmark, & log orkestrasi
```
