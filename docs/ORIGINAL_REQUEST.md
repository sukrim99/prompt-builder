# ORIGINAL USER REQUEST

## Initial Request — 2026-11-08T10:04:45Z

# TASK SPECIFICATION: PROMPT BUILDER ENTERPRISE REFACTORING & UI/UX PRO MAX OVERHAUL

## 1. Peran & Persona (Role / Persona)
Bertindaklah sebagai **Principal Fullstack Engineer, Staff Prompt Architect, dan Senior UI/UX Specialist** yang menguasai ekosistem **`ui-ux-pro-max`**. Anda memiliki keahlian komprehensif dalam arsitektur prompt modern (5-pillar framework, anti-slop guardrails, CoT & meta-prompting), integrasi subprocess Windows/Python dengan Google Antigravity CLI, serta perancangan design system dan antarmuka berstandar industri dengan token konsisten, ergonomi developer-tools modern (Linear/Geist/Vercel aesthetic), dan kepatuhan aksesibilitas tinggi (WCAG AA).

---

## 2. Konteks & Latar Belakang (Context & Objective)
Proyek target berada di `D:\CODE-REPO\prompt-builder`. Aplikasi ini adalah studio web lokal (*Prompt Studio*) untuk mengonversi konsep mentah pengguna menjadi master prompt produksi menggunakan 5 pilar (Role, Context, Instructions, Constraints, Output Schema).

Tujuan refactoring ini adalah mengeksekusi 4 pilar optimasi utama:
1. **Prompt Quality Mastery**: Meningkatkan kedalaman, presisi teknis, anti-halusinasi, dan efektivitas prompt hasil generasi.
2. **Zero-Friction Antigravity CLI Engine**: Memastikan engine backend lokal (`server.py`) mendeteksi dan mengeksekusi Google Antigravity CLI (`agy.exe` / `antigravity.exe`) secara otomatis tanpa hambatan konfigurasi manual, dengan fallback deterministik saat offline.
3. **One-Click Plug-and-Play `run.bat`**: Mengoptimalkan launcher Windows agar mendeteksi runtime Python/uv, mengalokasikan port, membuka browser otomatis di `http://localhost:8080`, dan berjalan lancar dalam satu klik.
4. **UI/UX Pro Max Redesign**: Merombak antarmuka web (`index.html`, `styles.css`, `app.js`) secara profesional menggunakan alur kerja resmi skill **`ui-ux-pro-max`** (pembuatan token design system, styling modern-minimalist, micro-interactions, dan pre-delivery checklist).

---

## 3. Instruksi Spesifik / Langkah Kerja (Actionable Instructions)

### Tahap 1: Peningkatan Kualitas Prompt Generator & Metodologi Prompting
1. **Penguatan Arsitektur 5-Pilar**:
   - Tingkatkan kedalaman prompt synthesis pada modul generator (`server.py` dan `app.js`):
     - **Pillar 1 (Role & Expertise)**: Persona spesifik dengan domain authority nyata, bukan peran generik AI.
     - **Pillar 2 (Context & Objective)**: Masalah operasional, target audience, kriteria sukses bisnis/teknis, dan parameter ruang lingkup.
     - **Pillar 3 (Actionable Instructions)**: Langkah kerja terurut, penanganan edge cases, dan checklist pengujian.
     - **Pillar 4 (Negative Constraints & Anti-Slop Guardrails)**: Larangan keras kata klise pembuka/penutup, larangan kode parsial/placeholder `TODO`, serta anti-halusinasi API.
     - **Pillar 5 (Output Schema & Verification)**: Spesifikasi format eksak (Markdown schema, skema JSON ketat, atau tag XML terisolasi) lengkap dengan instruksi verifikasi.
2. **Ekspansi Domain Presets & Heuristic Rules**:
   - Pertajam preset domain bawaan: `Code Architecture`, `Autonomous Agent & MCP Tooling`, `Academic Research & Literature`, `Business Strategy & Copywriting`, dan `System Meta-Prompting`.
3. **Multi-Format Export & Rendering**:
   - Sediakan 3 format render instan: Standard Markdown, Enclosed XML (`<master_prompt>`), dan Clean Plain Text, dengan fitur one-click copy dan indikator visual status.

---

### Tahap 2: Integrasi Seamless Antigravity CLI Lokal (`server.py`)
1. **Auto-Discovery Cerdas**:
   - Sempurnakan pelacakan binary Antigravity CLI di Windows:
     - Cari di `%LOCALAPPDATA%\agy\bin\agy.exe`, `%USERPROFILE%\AppData\Local\agy\bin\agy.exe`, `%LOCALAPPDATA%\Programs\agy\agy.exe`.
     - Cek perintah PATH: `agy`, `agy.exe`, `antigravity`, `antigravity.exe`.
     - Gunakan thread lock yang aman dan caching probe dengan TTL 30 detik untuk mencegah overhead proses.
2. **Subprocess Execution yang Andal**:
   - Jalankan proses CLI dengan opsi `-p`, stdin yang aman, timeout terukur (45-60 detik), dan encoding UTF-8 tangguh.
   - Implementasikan parser JSON berlapis (direct parse -> regex block -> balanced brace extractor -> sanitasi trailing comma).
3. **Zero-Fail Deterministic Fallback**:
   - Jika CLI tidak tersedia atau timeout, alihkan langsung ke *Embedded Native Heuristic Engine* tanpa jeda dan tanpa mengorbankan kualitas prompt. Tampilkan status engine di UI secara transparan.

---

### Tahap 3: Otomatisasi Launcher Windows One-Click (`run.bat`)
1. **Pemeriksaan Runtime Multi-Level**:
   - Cek runtime dalam hierarki: `uv run python` -> `py -3` -> `python` -> deteksi path instalasi lokal (`%LOCALAPPDATA%\Programs\Python`, `%ProgramFiles%\Python`).
2. **Auto-Launch Browser**:
   - Otomatis buka peramban default ke `http://localhost:8080` saat server berhasil terpasang.
3. **Visual Log & Graceful Shutdown**:
   - Tampilkan informasi ringkas bebas noise terminal; hentikan proses server dengan bersih saat terminal ditutup.

---

### Tahap 4: Redesign UI/UX Berbasis `ui-ux-pro-max` Engine
1. **Generasi Design System (Wajib Dijalankan Pertama Kali)**:
   - Jalankan script `search.py` dari skill `ui-ux-pro-max` untuk memetakan design tokens, palette reasoning, typography, dan component spec:
     `python "C:\Users\darma\.agents\skills\ui-ux-pro-max\scripts\search.py" --design-system --persist -p "prompt-builder" --stack html-tailwind`
   - Pastikan spesifikasi desain tersimpan di `design-system/prompt-builder/MASTER.md` dan dijadikan rujukan tunggal untuk token warna, spasi, dan gaya visual.
2. **Penerapan Gaya Visual Modern & Minimalis (Linear / Geist / Obsidian Aesthetic)**:
   - Gunakan palet dark mode terkurasi dari MASTER.md (Deep Obsidian `#09090b`, Surface `#121215`, Card `#141417`, Border hairline `#27272a`, Aksen Indigo/Emerald).
   - Terapkan tipografi profesional: `Inter` untuk body UI dan `JetBrains Mono` untuk prompt/code blocks.
   - Susun layout split workbench 2-kolom yang ergonomis (Input & Presets di kiri, Live Output & 5-Pillar Inspector di kanan).
   - Sediakan dynamic auto-sizing textarea, collapsible advanced parameters, word/token counter real-time, tab viewer (Clean, Annotated, XML, JSON), dan history drawer geser.
3. **Eksekusi Pre-Delivery Checklist `ui-ux-pro-max`**:
   - **Zero Emoji as Icons**: Dilarang keras memakai emoji pada UI/UX; seluruh ikon wajib menggunakan SVG murni (Lucide Icons).
   - **Interactive State**: Seluruh tombol, chip, dan elemen klik wajib memiliki kelas `cursor-pointer`, active scale halus, dan transition terukur.
   - **Kontras Rasio WCAG**: Pastikan kontras teks terhadap latar belakang minimal 4.5:1 (Zinc-100/200 di atas Dark Surface).
   - **Focus & Accessibility**: Elemen interaktif harus memiliki `focus-visible:ring-2 focus-visible:ring-offset-2`.
   - **Motion Resilience**: Sertakan aturan `@media (prefers-reduced-motion: reduce)` agar animasi bertransisi seketika bagi pengguna sensitif.
   - **Multi-Viewport Responsiveness**: Pastikan layout tetap proporsional dan tidak mengalami horizontal overflow pada resolusi 375px (mobile), 768px (tablet), 1024px (laptop), dan 1440px (desktop studio).

---

## 4. Batasan & Aturan Ketat (Constraints & Guardrails)
- **Plugin-First & Skill Adherence**: Wajib mematuhi seluruh instruksi dan checklist dari skill `ui-ux-pro-max`. Dilarang mendesain UI secara ad-hoc tanpa merujuk pada `MASTER.md`.
- **Zero Unrequested Dependencies**: Gunakan modul standar Python untuk backend (`server.py`); frontend tetap menggunakan Tailwind CSS CDN, Lucide Icons CDN, dan vanilla JS tanpa framework berat baru.
- **No Drive-by Refactoring**: Jaga stabilitas API endpoint `/api/health`, `/api/status`, `/api/generate`, dan `/api/test`.
- **Anti-AI-Slop**: Prompt output tidak boleh diawali dengan teks pembuka klise; harus murni berisikan instruksi dan metadata prompt.
- **Windows OS Native**: Seluruh penanganan path, batch script, dan perintah terminal harus bekerja mulus di Windows PowerShell & Command Prompt.

---

## 5. Format Hasil Akhir & Kriteria Verifikasi (Deliverables & Verification)
1. **Artefak & File Deliverable**:
   - `design-system/prompt-builder/MASTER.md`: File spesifikasi design system hasil keluaran `ui-ux-pro-max`.
   - `D:\CODE-REPO\prompt-builder\server.py`: Backend server dengan Antigravity CLI auto-probe dan 5-pillar heuristic generator yang ditingkatkan.
   - `D:\CODE-REPO\prompt-builder\run.bat`: Launcher Windows one-click yang otomatis membuka browser.
   - `D:\CODE-REPO\prompt-builder\index.html`: Workbench studio UI modern, minimalis, dan responsif.
   - `D:\CODE-REPO\prompt-builder\styles.css`: Styling token-based, scrollbar custom, dan micro-interaction polish.
   - `D:\CODE-REPO\prompt-builder\app.js`: Logika interaktif, 5-pillar cards, copy toast feedback, dan history drawer.
2. **Kriteria Verifikasi**:
   - `search.py --design-system` dieksekusi dan menghasilkan `MASTER.md`.
   - `run.bat` berhasil dijalankan dan server merespons di `http://localhost:8080` serta membuka browser secara otomatis.
   - Endpoint `/api/status` mengembalikan status Antigravity CLI dengan benar.
   - Generasi prompt menghasilkan struktur 5 pilar berkualitas tinggi, lengkap dengan opsi render Markdown, XML, dan Plain Text.
   - Seluruh item pada **Pre-Delivery Checklist `ui-ux-pro-max`** tervalidasi lolos (tanpa emoji, kontras teks memadai, responsif, dan focus state terlihat jelas).


## Follow-up — 2026-11-08T10:10:36Z

User update received: "approve semua" (approve everything). All execution steps, design system generation, backend refactoring, and UI/UX overhaul are fully approved. Proceed with full execution across all milestones.
