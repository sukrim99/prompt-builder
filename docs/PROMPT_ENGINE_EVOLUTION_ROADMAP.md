# ROADMAP EVOLUSI PROMPT ENGINE: INTELLIGENT CONTEXT ABSORPTION & REAL-TIME SELF-LEARNING

Dokumen spesifikasi arsitektur dan peta jalan (roadmap) peningkatan kualitas output *Prompt Builder* berbasis analisis keluhan pengguna nyata: **mengatasi masalah prompt template kaku ("cap stempel"), penyerapan konteks dinamis, interaktivitas klarifikasi niat, dan mekanisme pembelajaran mandiri secara real-time.**

---

## 1. Latar Belakang & Identifikasi Akar Masalah (Root Causes)

Berdasarkan audit teknis pada modul generator (`server.py` dan `app.js`), ditemukan 4 alasan mendasar mengapa prompt yang dihasilkan saat ini sering terasa tidak mewakili apa yang diinginkan pengguna:

1. **The "Rubber Stamp" Heuristic Trap**:
   - Baik di `app.js` (`generateWithLocalHeuristics`) maupun di `server.py` (`generate_heuristic_fallback`), butir langkah kerja pada **Pilar 3 (Instructions)**, aturan pada **Pilar 4 (Constraints)**, dan format pada **Pilar 5 (Output Schema)** bersifat **statis dan ter-hardcode**.
   - Input tambahan pengguna hanya disisipkan sebagai kutipan string pasif di **Pilar 2 (Context)**, tanpa pernah mengubah logika instruksi atau batasan secara dinamis.
   - *Dampaknya*: Menambahkan konteks tambahan sedalam apa pun tidak mengubah langkah operasional yang dihasilkan mesin.
2. **The Underspecification Gap & One-Shot Blind Guessing**:
   - Ketika pengguna mengetik konsep singkat (misal: *"bikin sistem login"*), terdapat puluhan asumsi teknis yang belum terdefinisi (stack, metode auth, database, tingkat keamanan).
   - Mesin saat ini langsung memaksakan diri memproduksi 5 pilar dalam 1 tarikan napas tanpa mengurai entitas teknis atau melakukan klarifikasi niat (*intent clarification*).
3. **Open-Loop Generation (Ketiadaan Feedback Loop)**:
   - Hasil uji eksekusi AI di panel uji (`#testResultSection`) hanya ditampilkan secara pasif. Kesalahan, halusinasi, atau format yang meleset dari hasil uji tidak pernah diumpankan balik (*feedback loop*) untuk memperbaiki prompt awal.
4. **All-or-Nothing Generation (Ketiadaan Kunci & Regenerasi Per-Pilar)**:
   - Pengguna tidak bisa meregenerasi satu pilar tertentu saja. Jika pilar 1, 2, dan 3 sudah bagus tetapi pilar 4 kurang tajam, mengklik "Racik" akan menimpa dan menghapus seluruh 5 pilar sekaligus.

---

## 2. Arsitektur Solusi Menyeluruh

```mermaid
flowchart TD
    A[Ide Mentah User] --> B{Panjang & Ambiguitas?}
    B -->|< 15 kata / Ambigu| C[Smart Ambiguity Chips / Grill-Me Lite]
    B -->|Cukup Jelas| D[Dynamic Context & Entity Parser]
    C -->|Konteks Diperkaya| D
    D --> E[Hardened Meta-Prompt + Inner CoT Intent Deconstruction]
    E --> F[Pre-Delivery Critic Loop / Self-Reflection]
    F --> G[5-Pillar Master Prompt di Editor]
    G --> H[Pillar Locking & Per-Pillar Regeneration]
    G --> I[Panel Uji Eksekusi AI]
    I -->|Deteksi Celah / Halusinasi| J[Closed-Loop Real-Time Auto-Repair]
    J -->|Suntikkan Guardrail Baru| G
    G -->|Tandai Bintang ⭐| K[Golden Exemplars Memory Bank]
    K -->|In-Context Few-Shot Injection| E
```

---

## 3. Rincian Pilar Peningkatan Sistem

### Pilar I: Dynamic Context & Entity-Aware Synthesis
*Memastikan setiap kata konteks tambahan yang diketik user secara aktif merombak instruksi dan batasan.*

1. **Entity & Keyword Extraction Engine**:
   - Engine tidak lagi menggunakan template statis. Sebelum meracik pilar, parser mengekstrak entitas kunci dari input:
     - **Tech Stack & Libraries**: Jika user menyebut *FastAPI, Next.js, Pytest, Docker, Supabase*, langkah kerja wajib menguraikan dependency injection, skema tabel, atau struktur testing spesifik stack tersebut.
     - **Fitur Spesifik**: Jika user menyebut *JWT Refresh Token Rotation*, batasan wajib memuat proteksi *Replay Attack*, *Token Family Revocation*, dan *HTTP-only Cookie storage*.
     - **Domain & Skala Operasional**: Jika user menyebut *10 Cabang F&B*, konteks dan langkah kerja wajib menguraikan sinkronisasi *offline-first POS* dan konsolidasi data multi-outlet.
2. **Dedicated UI Inputs (Parameter Konteks Terstruktur)**:
   - Menyediakan input pendukung opsional di bawah `rawInput`:
     - *Tech Stack / Lingkungan* (contoh: FastAPI, PostgreSQL, Redis).
     - *Kondisi Khusus & Pantangan* (contoh: Tanpa ORM berat, wajib offline-first, low-memory).
3. **Pillar Locking (Kunci Pilar Terpilih)**:
   - Menambahkan ikon gembok pada masing-masing kartu textarea 5 pilar.
   - Pengguna dapat mengunci Pilar 2 (Konteks) yang sudah diedit manual, sehingga ketika tombol *Racik Ulang* ditekan, pilar yang terkunci tidak akan ditimpa, melainkan menjadi dasar acuan untuk meregenerasi pilar lainnya.
4. **Modular Pillar-Specific Regeneration (Refresh Per-Kartu)**:
   - Menambahkan tombol *Regenerate* kecil di header masing-masing kartu pilar.
   - User dapat memperdalam atau merombak salah satu pilar saja (misal hanya Pilar 4: *Constraints*) tanpa merusak pilar lain yang sudah sesuai.

---

### Pilar II: Interaktivitas & Klarifikasi Niat (Ambiguity Resolution)
*Menjembatani ide mentah yang singkat agar mesin tidak menebak-nebak secara sepihak.*

1. **Smart Ambiguity Chips di Bawah Input Mentah**:
   - Jika mendeteksi konsep teknis umum atau kata kunci luas pada ide mentah (< 15 kata), tampilkan chip pilihan cepat yang dapat diklik untuk memperjelas konteks:
     - Kata *"auth / login"* ➔ Chip: `[NextAuth / Auth.js]` `[Supabase Auth]` `[JWT Cookie]` `[OAuth Google]`
     - Kata *"database"* ➔ Chip: `[PostgreSQL]` `[MongoDB]` `[MySQL]` `[Redis Caching]`
     - Kata *"landing page / website"* ➔ Chip: `[Aesthetic Visual]` `[High-Conversion Sales]` `[B2B Corporate]`
   - Mengklik chip langsung menyuntikkan spesifikasi tersebut ke dalam `rawInput`.
2. **"Grill-Me" Lite (Mode Klarifikasi Interaktif Opsional)**:
   - Tombol opsional di samping tombol Racik: **`[Tanyakan Detail / Clarify First]`**.
   - Alih-alih langsung menebak, AI mengajukan **2–3 pertanyaan pilihan ganda terarah** mengenai asumsi teknis yang krusial sebelum draf 5 pilar diracik.
3. **Dynamic Template Parameter Detection (`{{variable}}`) Otomatis**:
   - Engine mengenali bagian fleksibel dari ide user dan menyusun placeholder parameter dinamis:
     - `Bertindaklah sebagai Senior Reviewer untuk bahasa {{bahasa_pemrograman}}...`
     - `Audit performa database {{nama_database}} dengan target latensi di bawah {{target_latensi_ms}}ms...`
   - Form isian parameter akan otomatis muncul di panel Uji AI untuk pengujian skenario variabel yang berbeda.

---

### Pilar III: Meta-Prompt Hardening & Pre-Delivery Critic Loop
*Mencegah draf mentah yang cacat atau generik sampai ke mata pengguna.*

1. **Inner Chain-of-Thought (Intent Deconstruction) pada Backend**:
   - Di `server.py`, meta-prompt generator diwajibkan melakukan 3 tahap dekonstruksi sebelum merumuskan JSON pilar:
     ```text
     1. PRIMARY_GOAL: Apa hasil akhir konkret yang diinginkan user?
     2. IMPLICIT_ASSUMPTIONS: Standar industri modern apa yang wajib diterapkan jika user tidak menyebutkan stack?
     3. HIDDEN_TRAPS & BLINDSPOTS: Celah kegagalan apa yang sering diabaikan (race condition, timeout, sanitasi payload)?
     ```
2. **Anti-Generic Ban Enforcement**:
   - Melarang keras frasa klise AI seperti: *"Lakukan analisis kebutuhan"*, *"Terapkan best practice"*, atau *"Pastikan kode rapi"*.
   - Setiap butir instruksi wajib diawali dengan kata kerja operasional dan objek teknis yang jelas.
3. **Actor-Critic Self-Reflection Pipeline**:
   - **Tahap 1 (Drafting)**: Generator menyusun draf 5 pilar awal.
   - **Tahap 2 (Internal Critic Audit)**: Mesin memeriksa drafnya sendiri:
     - *Apakah instruksi menyebutkan nama library/entitas yang diminta user?*
     - *Apakah ada kontradiksi antara objektif user dengan guardrail yang dipasang?*
     - *Apakah output schema sudah memiliki checklist verifikasi yang dapat diuji?*
   - **Tahap 3 (Polishing / Refinement)**: Jika skor audit di bawah standar, mesin merevisi drafnya sendiri dalam hitungan milidetik sebelum dikirim ke frontend.

---

### Pilar IV: Closed-Loop Testing & Real-Time Auto-Repair
*Belajar secara aktif dari kegagalan hasil eksekusi prompt di panel uji AI.*

1. **Feedback Loop dari Panel Uji AI (`#testResultSection`)**:
   - Menambahkan tombol: **`[⚡ Auto-Repair Prompt dari Hasil Uji]`** di samping output hasil tes.
2. **Deteksi Pola Kegagalan Respons**:
   - Ketika hasil uji menunjukkan AI melanggar instruksi (misalnya AI memunculkan teks basa-basi di luar format JSON, menggunakan mock data padahal dilarang, atau melupakan verifikasi error):
     - Fitur *Auto-Repair* menganalisis celah prompt yang menyebabkan AI gagal.
     - Mesin secara otomatis menyuntikkan *Negative Constraint* baru ke Pilar 4 (Batasan) atau memperketat skema verifikasi di Pilar 5.
   - Prompt di editor langsung diperbarui dan disempurnakan secara real-time.

---

### Pilar V: Adaptive Memory & In-Context Few-Shot Learning
*Mesin semakin cerdas dan mengenali gaya serta standar pengguna seiring berjalannya waktu.*

1. **Golden Exemplars (Tandai Prompt Terbaik ⭐)**:
   - Pengguna dapat menandai prompt yang hasilnya sempurna dengan tombol bintang.
   - Prompt ini disimpan ke dalam `localStorage` / backend memory sebagai **Golden Few-Shot Exemplar**.
2. **Few-Shot In-Context Injection**:
   - Pada sesi pembuatan prompt berikutnya, sistem secara otomatis mengambil 1–2 contoh emas tersebut dan menyuntikkannya ke meta-prompt generator:
     ```text
     "Berikut adalah standar kedalaman, gaya, dan presisi yang disukai user ini pada tugas sebelumnya:
     [Contoh Prompt Bintang]
     Sesuaikan gaya dan ketajaman prompt baru ini dengan standar di atas."
     ```
3. **Preference Tracking (Belajar dari Koreksi Manual)**:
   - Jika pengguna konsisten menambahkan guardrail tertentu (misalnya selalu menambahkan aturan keamanan OWASP atau aturan penulisan kode tanpa komentar berlebih), sistem mencatat preferensi ini ke dalam `user_preferences` dan menyuntikkannya secara otomatis ke prompt-prompt mendatang.

---

### Pilar VI: Ekosistem & Infrastruktur Studio (DX & Offline Readiness)

1. **Granular Sub-Domain Presets Matrix**:
   - Memperluas preset dari 5 domain makro menjadi sub-spesialisasi tajam:
     - *API Backend & Microservices Security*
     - *Frontend Architecture, State & Web Vitals*
     - *Database Indexing & Query Tuning*
     - *Agentic MCP Tooling & Multi-Agent Swarm*
     - *Academic Empirical Research & Citation Methodology*
     - *Direct-Response Sales Copywriting & Funnels*
2. **Preset Library Import/Export (JSON/YAML)**:
   - Kemampuan mengekspor dan mengimpor pustaka template prompt kustom untuk kolaborasi tim atau backup lokal.
3. **Air-Gapped / Fully Self-Contained Offline Asset Bundling**:
   - Menyertakan bundel lokal untuk ikon Lucide SVG dan utilitas styling Tailwind CSS agar aplikasi dapat dijalankan 100% tanpa koneksi internet sama sekali (air-gapped deployment).

---

## 4. Matriks Prioritas & Tahapan Implementasi (Action Plan)

| Tahap | Fitur / Peningkatan | Dampak Langsung | Lokasi Komponen | Prioritas |
|---|---|---|---|---|
| **Fase 1** | **Dynamic Keyword/Entity Injection** (Rombak template statis heuristic menjadi dinamis berbasis entitas input) | Konteks tambahan user langsung mengubah butir langkah dan batasan secara nyata. | `server.py` (`generate_heuristic_fallback`) & `app.js` (`generateWithLocalHeuristics`) | **P0** (Critical) |
| **Fase 1** | **Meta-Prompt Hardening & Anti-Generic Ban** (Wajib serap 100% entitas input ke pilar output) | Prompt hasil racikan AI menjadi sangat tajam dan spesifik domain. | `server.py` (`handle_api_generate`) | **P0** (Critical) |
| **Fase 2** | **Pillar Locking (Kunci Pilar Manual)** | User bebas mengedit/mengisi Pilar Konteks tanpa takut terhapus saat klik Racik. | `index.html` (UI) & `app.js` (`generateMasterPrompt`) | **P1** (High) |
| **Fase 2** | **Smart Ambiguity Chips** di bawah input mentah | Membimbing user pemula menambahkan konteks teknis instan. | `index.html` (UI) & `app.js` | **P1** (High) |
| **Fase 2** | **Per-Pillar Regeneration** | Bisa meregenerasi hanya 1 pilar tanpa merombak 4 pilar lainnya. | `index.html` (UI) & `app.js` | **P1** (High) |
| **Fase 3** | **Closed-Loop Auto-Repair dari Hasil Uji AI** | Prompt bisa belajar dan memperbaiki diri dari kegagalan hasil tes AI secara instan. | `index.html` & `app.js` (`testPromptWithAI`) | **P1** (High) |
| **Fase 3** | **Dynamic Variable Extraction (`{{variable}}`) Otomatis** | Prompt menjadi reusable dan parameter terdeteksi otomatis. | `app.js` (`compileFinalPrompt`) | **P2** (Medium) |
| **Fase 4** | **Golden Exemplars & In-Context Memory** | Engine mengingat gaya dan standar kualitas prompt yang disukai user antar sesi. | `app.js` (`STORAGE_KEYS.MEMORY`) & `server.py` | **P2** (Medium) |
| **Fase 4** | **Pre-Delivery Actor-Critic Loop** | Draf yang cacat/kurang lengkap diperbaiki otomatis di backend sebelum sampai ke UI. | `server.py` (`handle_api_generate`) | **P2** (Medium) |
| **Fase 5** | **Preset Library Import/Export & Air-Gapped Bundling** | Portabilitas template tim dan kesiapan offline penuh tanpa CDN eksternal. | `index.html`, `server.py` | **P3** (Nice-to-Have) |

---

*Dokumen ini dirancang sebagai panduan arsitektural resmi untuk pengembangan iteratif engine Master Prompt Architect.*
