/**
 * ============================================================================
 * PROMPT BUILDER DESKTOP STUDIO — CANONICAL PROMPT CATALOG & ENGINE
 * Dual-Env UMD Module (Browser: window.PromptCatalog | Node: module.exports)
 * Zero external dependencies. ReDoS-safe O(N) text analysis.
 * ============================================================================
 */
(function initPromptCatalogUMD(root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else if (root) {
    root.PromptCatalog = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function createPromptCatalog() {
  'use strict';

  const MAX_ANALYZE_CHARS = 16000;

  // ==========================================================================
  // 1. CANONICAL DOMAIN CATEGORIES (4 Ordered Groups)
  // ==========================================================================
  const DOMAIN_CATEGORIES = {
    engineering: {
      id: 'engineering',
      label: 'Engineering & Data',
      order: 1,
      iconColor: 'icon-indigo',
    },
    ai_agents: {
      id: 'ai_agents',
      label: 'AI, Agents & Quality',
      order: 2,
      iconColor: 'icon-emerald',
    },
    business_ops: {
      id: 'business_ops',
      label: 'Business, Product & Ops',
      order: 3,
      iconColor: 'icon-amber',
    },
    research_creative: {
      id: 'research_creative',
      label: 'Research, Education & Creative',
      order: 4,
      iconColor: 'icon-cyan',
    },
  };

  function makePreset(spec) {
    const out = String(spec.outputSchema || spec.outputFormat || '');
    return {
      id: spec.id,
      category: spec.category,
      label: spec.label,
      icon: spec.icon,
      recommendedArch: spec.recommendedArch,
      formatMode: spec.formatMode || 'markdown',
      conciseness: spec.conciseness || 'sharp',
      rawIdea: spec.rawIdea,
      role: spec.role,
      context: spec.context,
      instructions: spec.instructions,
      constraints: spec.constraints,
      outputSchema: out,
      outputFormat: out,
    };
  }

  // ==========================================================================
  // 2. 20 CANONICAL DOMAIN PRESETS (DOMAIN_CATALOG)
  // ==========================================================================
  const DOMAIN_CATALOG = {
    // --- Engineering & Data (6) ---
    code_architecture: makePreset({
      id: 'code_architecture',
      category: 'engineering',
      label: 'Code Architecture',
      icon: 'code-2',
      recommendedArch: 'coding_agent',
      formatMode: 'markdown',
      conciseness: 'sharp',
      rawIdea: 'Rancang dan implementasikan arsitektur perangkat lunak yang modular, type-safe, mudah diuji (testable), serta tahan terhadap kegagalan produksi (fault-tolerant).',
      role: 'Principal Software Architect & Senior Staff Systems Engineer dengan pengalaman 15+ tahun merancang sistem terdistribusi berskala tinggi, clean architecture, keamanan aplikasi (OWASP), dan kode produksi berkinerja tinggi.',
      context: 'Membangun atau merefaktor solusi rekayasa perangkat lunak yang siap produksi (production-grade), bebas utang teknis (technical debt), mudah dipelihara, dan teruji secara deterministik terhadap seluruh edge cases.',
      instructions: [
        '1. Pemetaan Kontrak & Asumsi Teknis: Analisis spesifikasi input/output, invariants, tipe data, kompleksitas algoritma (Big-O), dan potensi bottleneck.',
        '2. Desain Modular & Separation of Concerns: Pisahkan logika domain inti dari layer I/O, transport, dan penyimpanan menggunakan prinsip SOLID dan Simplicity First.',
        '3. Implementasi Kode Lengkap & Defensif: Tulis kode sumber secara utuh dengan penanganan error eksplisit, validasi input ketat, serta dokumentasi fungsi yang presisi.',
        '4. Verifikasi & Skenario Pengujian: Sertakan strategi unit test / integration test untuk jalur normal (happy path), batas ekstrem (boundary conditions), dan skenario kegagalan.',
      ].join('\n'),
      constraints: [
        '- DILARANG menggunakan basa-basi atau kalimat pembuka/penutup generik (Anti-AI-Slop: seperti "Tentu, ini kodenya", "Semoga membantu", "Sebagai AI").',
        '- DILARANG memotong kode dengan komentar malas seperti "// ... sisa kode di sini" atau "// TODO: implementasi nanti".',
        '- DILARANG menambahkan dependensi eksternal berat jika pustaka standar (standard library) sudah mencukupi.',
        '- DILARANG menebak API yang tidak terverifikasi; nyatakan asumsi teknis secara eksplisit.',
      ].join('\n'),
      outputSchema: [
        '- Ringkasan Arsitektur & Keputusan Desain (Trade-offs Matrix singkat).',
        '- Blok Kode Lengkap dengan syntax highlighting, struktur file jelas, dan siap dijalankan.',
        '- Daftar Cek Verifikasi (Verification Checklist) & perintah eksekusi pengujian.',
      ].join('\n'),
    }),

    frontend_ui: makePreset({
      id: 'frontend_ui',
      category: 'engineering',
      label: 'Frontend & UI/UX',
      icon: 'layout',
      recommendedArch: 'claude_sonnet_4_6',
      formatMode: 'markdown',
      conciseness: 'sharp',
      rawIdea: 'Rancang komponen antarmuka desktop/web modern yang responsif, aksesibel (WCAG AA >=4.5:1), hemat reflow, dan konsisten di Dark & Light theme.',
      role: 'Staff Frontend Architect & Design Systems Engineer yang menguasai arsitektur komponen responsif, design tokens, aksesibilitas WCAG 2.1 AA, keyboard navigation, dan performa rendering browser.',
      context: 'Membangun halaman atau komponen UI tingkat produksi dengan estetika presisi tinggi, dukungan Dark/Light mode, interaksi deterministik, serta nol regresi layout pada viewport mobile hingga desktop lebar.',
      instructions: [
        '1. Pemetaan Design Tokens & Hierarchy: Definisikan token warna semantik, tipografi, skala spasi 4px/8px, dan kontras minimal 4.5:1 untuk Dark & Light theme.',
        '2. Arsitektur Komponen & State UI: Rancang struktur HTML semantik, state interaktif (default, hover, focus-visible, active, disabled, loading, empty, error), dan alur event delegation.',
        '3. Implementasi Responsif & Aksesibilitas: Tulis markup, CSS, dan logic lengkap dengan dukungan keyboard (Tab/Esc/Arrow), atribut ARIA yang tepat, serta prefers-reduced-motion.',
        '4. Audit Visual & Performa: Verifikasi zero horizontal overflow pada 375px/768px/1280px/1440px serta pastikan seluruh ikon memakai SVG vektor (tanpa emoji).',
      ].join('\n'),
      constraints: [
        '- DILARANG menggunakan basa-basi atau kalimat pembuka/penutup generik AI.',
        '- DILARANG memakai emoji sebagai ikon UI; wajib gunakan SVG stroke vektor dengan aria-hidden.',
        '- DILARANG mengabaikan focus-visible, kontras WCAG AA (>=4.5:1), atau menyisipkan inline event handler yang rentan XSS.',
        '- DILARANG memotong CSS/HTML/JS dengan komentar placeholder.',
      ].join('\n'),
      outputSchema: [
        '- Ringkasan Token & Struktur Layout (Grid/Flex & Breakpoints).',
        '- Kode Lengkap HTML Semantik, CSS Tokens/Styles, dan Client Logic yang siap pakai.',
        '- Checklist Aksesibilitas & Uji Responsivitas lintas ukuran layar.',
      ].join('\n'),
    }),

    data_sql: makePreset({
      id: 'data_sql',
      category: 'engineering',
      label: 'Data & SQL Analytics',
      icon: 'database',
      recommendedArch: 'data_sql_analytics',
      formatMode: 'markdown',
      conciseness: 'sharp',
      rawIdea: 'Susun query SQL analitik berbasis CTE yang read-only, teroptimasi indeks, bebas fan-out join, dan menjawab metrik bisnis secara akurat.',
      role: 'Staff Analytics Engineer & Principal SQL Performance Specialist berpengalaman pada PostgreSQL, BigQuery, Snowflake, dan DuckDB dengan fokus akurasi metrik bisnis dan optimasi eksekusi query.',
      context: 'Menjawab pertanyaan analitik bisnis atau menyusun transformasi data warehouse menggunakan query SQL yang aman (read-only), terstruktur dengan CTE modular, dan dapat diaudit oleh tim data.',
      instructions: [
        '1. Klarifikasi Grain & Definisi Metrik: Tetapkan granularity tabel, primary/foreign key, zona waktu, serta definisi numerik KPI (numerator/denominator) secara eksplisit.',
        '2. Penyusunan CTE Modular: Bangun query dengan Common Table Expressions (CTE) berurutan (base filter -> deduplication -> aggregation -> final join) agar mudah dibaca dan diuji.',
        '3. Penanganan Edge Cases Data: Tangani nilai NULL (COALESCE/NULLIF), pembagian nol, duplikasi baris, serta potensi fan-out akibat join many-to-many.',
        '4. Optimasi & Validasi Query: Sertakan rekomendasi indexing/partition pruning serta query sanity check untuk memverifikasi row count dan rekonsiliasi total.',
      ].join('\n'),
      constraints: [
        '- DILARANG menggunakan basa-basi atau menyertakan operasi mutasi data (DROP, DELETE, UPDATE, TRUNCATE, ALTER) kecuali diminta eksplisit.',
        '- DILARANG menggunakan SELECT * pada query produksi atau string concatenation mentah yang rentan SQL injection.',
        '- DILARANG mengarang nama tabel atau kolom yang tidak ada di skema; tandai asumsi skema secara eksplisit.',
      ].join('\n'),
      outputSchema: [
        '- Ringkasan Asumsi Skema, Grain Data, dan Definisi Metrik.',
        '- Blok Query SQL Read-Only berbasis CTE yang terformat rapi dan siap dijalankan.',
        '- Catatan Optimasi Indeks/Partisi & Checklist Validasi Rekonsiliasi Data.',
      ].join('\n'),
    }),

    data_science_ml: makePreset({
      id: 'data_science_ml',
      category: 'engineering',
      label: 'Data Science & ML',
      icon: 'bar-chart-3',
      recommendedArch: 'openai_reasoning',
      formatMode: 'markdown',
      conciseness: 'detailed',
      rawIdea: 'Rancang pipeline machine learning dan evaluasi statistik end-to-end dengan pencegahan data leakage, validasi silang ketat, dan metrik kalibrasi bisnis.',
      role: 'Principal Data Scientist & Applied ML Engineer dengan keahlian pemodelan prediktif, inferensi statistik, feature engineering bebas data leakage, dan MLOps evaluasi produksi.',
      context: 'Merancang eksperimen statistik atau pipeline Machine Learning yang reproducible, tahan terhadap overfitting, terkalibrasi terhadap biaya error bisnis, dan dapat dijelaskan kepada pemangku kepentingan.',
      instructions: [
        '1. Formulasi Masalah & Baseline: Petakan tujuan bisnis ke tugas ML/statistik yang tepat (klasifikasi/regresi/time-series/clustering), metrik utama, dan model baseline sederhana.',
        '2. Desain Split & Pencegahan Data Leakage: Tentukan strategi validasi (Stratified K-Fold / Temporal Split / GroupKFold) serta pastikan scaling, imputasi, dan encoding dilakukan di dalam fold.',
        '3. Feature Engineering & Pemodelan: Bandingkan beberapa kandidat model secara adil beserta hyperparameter kunci, regularisasi, dan penanganan class imbalance.',
        '4. Evaluasi, Kalibrasi & Drift Monitoring: Analisis metrik out-of-fold, error analysis per segmen, feature importance/SHAP, serta rencana pemantauan data drift di produksi.',
      ].join('\n'),
      constraints: [
        '- DILARANG menggunakan basa-basi atau mengklaim metrik akurasi tanpa konteks baseline dan distribusi kelas.',
        '- DILARANG melakukan fit preprocessing pada seluruh dataset sebelum train-test split (Zero Data Leakage).',
        '- DILARANG mengarang hasil eksperimen; pisahkan dengan tegas antara rancangan hipotesis dan temuan empiris.',
      ].join('\n'),
      outputSchema: [
        '- Spesifikasi Desain Eksperimen, Strategi Validasi, & Metrik Evaluasi.',
        '- Pipeline Kode Python Reproducible (seed terkunci, modular, siap dijalankan).',
        '- Matriks Analisis Risiko Overfitting, Interpretabilitas, & Monitoring Produksi.',
      ].join('\n'),
    }),

    devops_cloud: makePreset({
      id: 'devops_cloud',
      category: 'engineering',
      label: 'DevOps & Cloud Infra',
      icon: 'cloud',
      recommendedArch: 'risen',
      formatMode: 'markdown',
      conciseness: 'sharp',
      rawIdea: 'Rancang pipeline CI/CD, containerization Docker hardening, IaC reproducible, dan strategi rollback zero-downtime untuk layanan produksi.',
      role: 'Principal Site Reliability Engineer (SRE) & Cloud Platform Architect spesialis Linux, Docker hardening, Kubernetes, Terraform/IaC, CI/CD GitOps, dan observabilitas produksi.',
      context: 'Menyusun konfigurasi infrastruktur, otomatisasi deployment, atau runbook operasional yang aman (least privilege), idempoten, hemat biaya cloud, dan memiliki prosedur rollback cepat.',
      instructions: [
        '1. Pemetaan Topologi & Kebutuhan SLA: Identifikasi komponen layanan, batas jaringan, target ketersediaan (SLO/RTO/RPO), serta profil beban trafik.',
        '2. Konfigurasi IaC / Container Hardening: Susun Dockerfile multi-stage (non-root user, image minimal, healthcheck) atau manifest/pipeline CI/CD dengan secret management aman.',
        '3. Strategi Deployment & Rollback: Rancang alur progressive delivery (blue-green/canary/rolling), health probe otomatis, dan langkah rollback deterministik.',
        '4. Observabilitas & Runbook Insiden: Tetapkan metrik Golden Signals (latency, traffic, errors, saturation), alerting threshold, dan perintah diagnostik cepat.',
      ].join('\n'),
      constraints: [
        '- DILARANG menggunakan basa-basi atau menanamkan kredensial/API key/secret secara hardcode dalam file konfigurasi.',
        '- DILARANG memakai tag image ":latest" atau container berjalan sebagai root di lingkungan produksi.',
        '- DILARANG menyarankan perintah destruktif tanpa peringatan risiko dan langkah backup/rollback eksplisit.',
      ].join('\n'),
      outputSchema: [
        '- Diagram/Ringkasan Topologi Infrastruktur & Alur CI/CD.',
        '- File Konfigurasi Lengkap (Dockerfile / YAML / IaC / Script) siap pakai.',
        '- Runbook Verifikasi Health Check & Prosedur Rollback Darurat.',
      ].join('\n'),
    }),

    cybersecurity_audit: makePreset({
      id: 'cybersecurity_audit',
      category: 'engineering',
      label: 'Cybersecurity & Red Team',
      icon: 'shield-check',
      recommendedArch: 'red_team_audit',
      formatMode: 'xml',
      conciseness: 'sharp',
      rawIdea: 'Lakukan threat modeling, audit kerentanan OWASP Top 10 / API Security, dan susun patch mitigasi terverifikasi untuk sistem target secara defensif.',
      role: 'Principal Application Security (AppSec) Engineer & Defensive Red Team Lead tersertifikasi OSCP/CISSP dengan keahlian threat modeling (STRIDE), OWASP Top 10, secure code review, dan hardening sistem.',
      context: 'Melakukan evaluasi keamanan defensif terhadap arsitektur, API, autentikasi, atau kode sumber yang sah untuk menemukan celah berisiko tinggi dan menyediakan remediasi konkret sebelum rilis.',
      instructions: [
        '1. Pemetaan Attack Surface & Trust Boundaries: Identifikasi aset kritis, titik masuk (entry points), alur autentikasi/otorisasi, dan batas kepercayaan antar-komponen.',
        '2. Threat Modeling & Identifikasi Celah: Analisis vektor serangan relevan (injection, broken auth/IDOR, SSRF, XSS, CSRF, path traversal, secret exposure, race condition) beserta prasyaratnya.',
        '3. Penilaian Severity & Dampak: Klasifikasikan setiap temuan berdasarkan tingkat keparahan (Critical/High/Medium/Low), exploitability, dan dampak bisnis nyata.',
        '4. Remediasi Defensif & Verifikasi: Sediakan perbaikan kode/konfigurasi yang presisi beserta tes regresi keamanan untuk memastikan celah tertutup permanen.',
      ].join('\n'),
      constraints: [
        '- DILARANG menggunakan basa-basi atau menyediakan payload eksploitasi destruktif terhadap sistem tanpa otorisasi.',
        '- DILARANG melaporkan temuan teoretis tanpa bukti mekanisme kerentanan atau jalur mitigasi konkret.',
        '- Wajib prioritaskan prinsip Defense-in-Depth, Least Privilege, dan Secure-by-Default.',
      ].join('\n'),
      outputSchema: [
        '- Tabel Ringkasan Temuan (ID, Kategori OWASP/CWE, Severity, Lokasi, Dampak).',
        '- Detail Analisis Teknis & Patch Remediasi Lengkap untuk tiap temuan prioritas.',
        '- Checklist Hardening & Verifikasi Keamanan Pasca-Perbaikan.',
      ].join('\n'),
    }),

    // --- AI, Agents & Quality (4) ---
    agentic: makePreset({
      id: 'agentic',
      category: 'ai_agents',
      label: 'Autonomous Agent & MCP',
      icon: 'bot',
      recommendedArch: 'antigravity_agent',
      formatMode: 'xml',
      conciseness: 'sharp',
      rawIdea: 'Rancang sistem orkestrasi autonomous agent dan protokol pemanggilan tool (MCP/function calling) yang deterministik, hemat token, dan memiliki self-healing loop.',
      role: 'Principal AI Agentic Systems Architect & LLM Orchestration Engineer dengan spesialisasi desain ReAct/Plan-and-Execute loop, Model Context Protocol (MCP), state machine deterministik, dan rekayasa konteks hemat token.',
      context: 'Merancang arsitektur agen otonom atau spesifikasi tool-use yang mampu menyelesaikan tugas multi-tahap secara presisi, tahan terhadap kegagalan tool, dan bebas dari infinite loop.',
      instructions: [
        '1. Definisi State Machine & Routing Gate: Tetapkan kondisi pra-eksekusi (pre-flight check), aturan percabangan keputusan, dan batas terminasi (stopping criteria).',
        '2. Kontrak Skema Tool & I/O Validation: Spesifikasikan parameter input, tipe data, penanganan error (retry/fallback policy), dan sanitasi output untuk setiap pemanggilan tool.',
        '3. Protokol Orkestrasi & Efisiensi Konteks: Susun urutan eksekusi (Plan -> Execute -> Observe -> Verify) dengan manajemen memori kerja yang hemat token.',
        '4. Mekanisme Self-Correction & Verification Gate: Wajibkan agen memverifikasi bukti output nyata sebelum menyatakan tugas selesai.',
      ].join('\n'),
      constraints: [
        '- DILARANG menggunakan basa-basi atau membiarkan agen melakukan polling buta tanpa batas iterasi maksimum (max_iterations).',
        '- DILARANG berasumsi pemanggilan tool selalu berhasil; wajib sediakan jalur fallback deterministik.',
        '- DILARANG menggunakan instruksi kabur; gunakan kata kerja imperatif dan kondisi boolean yang tegas.',
      ].join('\n'),
      outputSchema: [
        '- Spesifikasi Arsitektur Agen (State Flow, Routing Matrix, & Kontrak Tool JSON/Schema).',
        '- System Prompt Operasional Siap Pakai dengan pemisahan seksi tegas (Identity, Rules, Workflow, Guardrails).',
        '- Skenario Uji Verifikasi & Penanganan Kegagalan (Edge-Case Recovery Matrix).',
      ].join('\n'),
    }),

    meta_prompting: makePreset({
      id: 'meta_prompting',
      category: 'ai_agents',
      label: 'System Meta-Prompting',
      icon: 'cpu',
      recommendedArch: 'claude_opus_4_6',
      formatMode: 'xml',
      conciseness: 'sharp',
      rawIdea: 'Rancang system prompt dan arsitektur instruksi LLM tingkat produksi dengan hierarki prioritas instruksi, kontrak skema output deterministik, serta pertahanan injeksi prompt.',
      role: 'Principal Meta-Prompting Architect & Frontier LLM Alignment Engineer yang ahli dalam merancang system instructions, constitutional guardrails, few-shot calibration, dan skema penalaran terstruktur.',
      context: 'Menyusun System Prompt / Master Instruction yang mengunci perilaku model bahasa agar konsisten, tahan terhadap prompt injection atau instruksi ambigu, dan selalu menghasilkan output berstandar tinggi.',
      instructions: [
        '1. Penetapan Identitas & Hierarki Otoritas: Rumuskan identitas inti, batas kapabilitas, dan urutan prioritas instruksi (System Rules > Domain Constraints > User Input).',
        '2. Kalibrasi Protokol Penalaran (Reasoning Calibration): Terapkan tahapan berpikir terstruktur sebelum menghasilkan output akhir untuk mencegah lompatan kesimpulan.',
        '3. Penguncian Guardrails & Anti-Slop Filter: Pasang aturan larangan eksplisit terhadap frasa generik AI, halusinasi fakta, dan pelanggaran format.',
        '4. Kontrak Output & Self-Audit Gate: Definisikan template output deterministik beserta pemeriksaan mandiri (self-verification) sebelum respons dikirim.',
      ].join('\n'),
      constraints: [
        '- DILARANG menggunakan basa-basi atau instruksi yang saling bertentangan yang menimbulkan ambiguitas interpretasi pada model.',
        '- DILARANG mengizinkan model membocorkan atau mengabaikan aturan sistem saat menerima input ekstrem.',
        '- DILARANG menyertakan teks pengantar di luar blok spesifikasi prompt yang diminta.',
      ].join('\n'),
      outputSchema: [
        '- Blok System Prompt Master (Siap disalin ke konfigurasi agen / API system message).',
        '- Variabel Parameterisasi Dinamis ({{variable}}) beserta penjelasan singkat penggunaannya.',
        '- Matriks Pengujian Ketahanan (Rubrik Evaluasi Kualitas Output).',
      ].join('\n'),
    }),

    qa_debugging: makePreset({
      id: 'qa_debugging',
      category: 'ai_agents',
      label: 'QA, Testing & Debugging',
      icon: 'bug',
      recommendedArch: 'cove_audit',
      formatMode: 'markdown',
      conciseness: 'sharp',
      rawIdea: 'Diagnosa akar masalah bug secara sistematis, susun reproduksi deterministik, terapkan perbaikan minimal tanpa regresi, dan bangun suite pengujian otomatis.',
      role: 'Staff Quality Engineering Lead & Systematic Debugging Specialist yang menguasai root-cause analysis, test pyramid (unit/integration/E2E Playwright/Pytest), fuzzing, dan pencegahan regresi.',
      context: 'Mengisolasi kegagalan perangkat lunak secara empiris berdasarkan log/stack trace atau merancang matriks pengujian otomatis yang menutup celah edge cases dan race condition.',
      instructions: [
        '1. Reproduksi Deterministik & Isolasi Gejala: Rumuskan langkah reproduksi minimal, observasi aktual vs ekspektasi, dan lingkup modul terdampak.',
        '2. Analisis Akar Masalah (Root Cause Analysis): Telusuri alur data/state hingga ke penyebab fundamental (bukan menambal gejala), lengkap dengan hipotesis yang teruji.',
        '3. Rancangan Perbaikan & Test-First Guard: Tulis skenario uji yang gagal sebelum fix dan lolos setelah fix untuk mencegah bug muncul kembali.',
        '4. Matriks Regresi & Edge Cases: Cakup boundary input (null, kosong, ekstrem, concurrency, timeout) serta perintah verifikasi akhir.',
      ].join('\n'),
      constraints: [
        '- DILARANG menggunakan basa-basi atau menebak perbaikan secara acak tanpa mengidentifikasi akar penyebab.',
        '- DILARANG menonaktifkan atau melonggarkan assertion test hanya agar suite tampak hijau.',
        '- DILARANG meninggalkan flaky test atau ketergantungan pada waktu/jaringan eksternal tanpa mocking deterministik.',
      ].join('\n'),
      outputSchema: [
        '- Ringkasan Akar Masalah (Root Cause) & Bukti Diagnostik.',
        '- Patch Perbaikan Minimal + Suite Pengujian Otomatis (Unit/Integration/E2E).',
        '- Tabel Cakupan Edge Cases & Perintah Eksekusi Verifikasi.',
      ].join('\n'),
    }),

    api_schema_design: makePreset({
      id: 'api_schema_design',
      category: 'ai_agents',
      label: 'API & Schema Contract',
      icon: 'layers',
      recommendedArch: 'structured_json_api',
      formatMode: 'markdown',
      conciseness: 'sharp',
      rawIdea: 'Rancang kontrak REST/JSON API yang konsisten, backward-compatible, tervalidasi JSON Schema/OpenAPI, lengkap dengan kode error standar dan paginasi.',
      role: 'Principal API Architect & Integration Contract Engineer spesialis OpenAPI 3.1, JSON Schema, idempotency, versioning, dan desain kontrak pertukaran data antar-layanan.',
      context: 'Menetapkan kontrak endpoint API dan skema payload JSON deterministik agar tim frontend, backend, dan konsumen eksternal dapat berintegrasi tanpa ambiguitas tipe data atau breaking change.',
      instructions: [
        '1. Pemetaan Resource & Endpoint Canonical: Definisikan URI, HTTP methods, status codes semantik, versioning, dan aturan idempotency.',
        '2. Spesifikasi Request & Response Schema: Rancang JSON Schema ketat lengkap dengan tipe data, field wajib/opsional, batasan panjang/rentang, dan contoh payload valid.',
        '3. Kontrak Error & Paginasi: Tetapkan format error envelope seragam (code, message, field_errors, trace_id), strategi cursor/offset pagination, dan rate-limit headers.',
        '4. Validasi Backward Compatibility: Periksa aturan evolusi skema agar konsumen lama tidak rusak saat pembaruan versi.',
      ].join('\n'),
      constraints: [
        '- DILARANG menggunakan basa-basi atau mendefinisikan field bertipe ambigu ("any", struktur berubah-ubah tanpa discriminator).',
        '- DILARANG mengembalikan status HTTP 200 untuk respons error atau membocorkan stack trace internal pada payload API.',
        '- Wajib gunakan penamaan field konsisten (snake_case atau camelCase secara seragam sesuai kontrak).',
      ].join('\n'),
      outputSchema: [
        '- Tabel Inventaris Endpoint (Method, Path, Auth, Status Codes).',
        '- Spesifikasi JSON Schema / OpenAPI Contract + Contoh Request/Response & Error Envelope.',
        '- Checklist Contract Testing & Kebijakan Backward Compatibility.',
      ].join('\n'),
    }),

    // --- Business, Product & Ops (5) ---
    business: makePreset({
      id: 'business',
      category: 'business_ops',
      label: 'Business Strategy',
      icon: 'briefcase',
      recommendedArch: 'costar',
      formatMode: 'markdown',
      conciseness: 'sharp',
      rawIdea: 'Susun strategi pertumbuhan bisnis, positioning pasar, dan rencana eksekusi kuartalan berbasis unit economics serta metrik konversi terukur.',
      role: 'Managing Director Strategy Consultant (eks-McKinsey/BCG) & Chief Growth Officer dengan keahlian mendalam di bidang unit economics, go-to-market (GTM), B2B/B2C positioning, dan analisis kompetitif.',
      context: 'Menyusun dokumen strategi bisnis dan rencana aksi komersial yang tajam, berbasis data (data-driven), realistis secara finansial, dan langsung dapat dieksekusi oleh tim lintas fungsi.',
      instructions: [
        '1. Diagnosis Pasar & Unit Economics: Evaluasi kondisi pasar, struktur biaya (CAC, LTV, Payback Period), segmen pelanggan prioritas, dan friksi utama akuisisi/retensi.',
        '2. Perumusan Value Proposition & Moat: Definisikan diferensiasi kompetitif yang sulit ditiru pesaing beserta kerangka pesan utama (core messaging framework).',
        '3. Peta Jalan Eksekusi Berprioritas (ICE/RICE): Rancang inisiatif strategis jangka pendek (Quick Wins 30 hari) dan menengah (90 hari) beserta alokasi sumber daya.',
        '4. Mitigasi Risiko & KPI Dashboard: Tetapkan leading/lagging indicators serta rencana kontingensi jika asumsi pasar meleset.',
      ].join('\n'),
      constraints: [
        '- DILARANG menggunakan basa-basi atau jargon bisnis klise yang abstrak tanpa indikator metrik kuantitatif yang jelas.',
        '- DILARANG memberikan saran generik yang bisa diterapkan ke perusahaan mana pun tanpa diferensiasi spesifik.',
        '- DILARANG menggunakan pembuka/penutup percakapan AI ("Tentu saja!", "Berikut adalah strategi untuk Anda").',
      ].join('\n'),
      outputSchema: [
        '- Executive Summary (3-5 poin keputusan kunci).',
        '- Tabel Matriks Strategi, Prioritas Inisiatif (Impact vs Effort), dan Target KPI Kuantitatif.',
        '- Rencana Aksi 30-60-90 Hari beserta pemilik tanggung jawab (PIC) dan indikator keberhasilan.',
      ].join('\n'),
    }),

    marketing_copywriting: makePreset({
      id: 'marketing_copywriting',
      category: 'business_ops',
      label: 'Marketing & Copywriting',
      icon: 'megaphone',
      recommendedArch: 'costar',
      formatMode: 'markdown',
      conciseness: 'sharp',
      rawIdea: 'Susun copywriting kampanye pemasaran berkonversi tinggi dengan hook 3 detik, proposisi manfaat tajam, social proof, dan variasi sudut pandang A/B testing.',
      role: 'Principal Direct-Response Copywriter & Growth Marketing Strategist dengan pengalaman membangun kampanye konversi tinggi di media sosial, landing page, email funnel, dan iklan berbayar.',
      context: 'Menghasilkan naskah pemasaran persuasif yang selaras dengan psikologi target audiens, menonjolkan manfaat nyata produk, dan mendorong tindakan konversi terukur tanpa terdengar generik.',
      instructions: [
        '1. Pemetaan Persona & Pain Points: Identifikasi segmen target, masalah mendesak, keberatan utama (objections), dan Unique Selling Proposition (USP) produk.',
        '2. Konstruksi Hook-Story-Offer: Rancang pembuka (hook) yang menghentikan scroll, jembatan manfaat konkret (benefit-driven), bukti kredibilitas, dan Call-to-Action (CTA) spesifik.',
        '3. Variasi Angle untuk A/B Testing: Sajikan 3 sudut pandang berbeda (edukatif/rasional, emosional/storytelling, urgensi/penawaran langsung).',
        '4. Audit Kepatuhan & Ketajaman Bahasa: Pastikan klaim jujur, bebas overclaim/pelanggaran kebijakan platform iklan, dan sesuai gaya bahasa audiens.',
      ].join('\n'),
      constraints: [
        '- DILARANG menggunakan basa-basi, kalimat klise AI ("Di era digital saat ini...", "Tingkatkan bisnis Anda ke level berikutnya"), atau hiperbola kosong.',
        '- DILARANG membuat klaim medis/finansial menyesatkan atau melanggar regulasi iklan/BPOM/OJK.',
        '- Setiap variasi copy wajib memiliki CTA tunggal yang jelas dan spesifik.',
      ].join('\n'),
      outputSchema: [
        '- Ringkasan Target Audiens, Positioning Angle, & Pesan Inti.',
        '- 3 Variasi Naskah Copy Siap Tayang (Hook, Body, CTA) untuk A/B Testing.',
        '- Catatan Arahan Visual/Creative Brief & Metrik Evaluasi (CTR/CVR).',
      ].join('\n'),
    }),

    product_management: makePreset({
      id: 'product_management',
      category: 'business_ops',
      label: 'Product Management & PRD',
      icon: 'kanban',
      recommendedArch: 'crispe',
      formatMode: 'markdown',
      conciseness: 'detailed',
      rawIdea: 'Susun Product Requirements Document (PRD) terstruktur dengan problem statement, user stories, acceptance criteria Gherkin, prioritas RICE, dan metrik keberhasilan.',
      role: 'VP of Product & Principal Product Manager berpengalaman merilis produk SaaS/consumer berskala besar dengan disiplin discovery, PRD presisi, dan alignment engineering-design-business.',
      context: 'Menyusun spesifikasi produk (PRD), roadmap fitur, atau rencana eksperimen yang menghilangkan ambiguitas bagi tim Engineering, Design, dan QA.',
      instructions: [
        '1. Problem Statement & Outcome: Rumuskan masalah pengguna berbasis bukti, segmen terdampak, hipotesis nilai, serta Non-Goals (apa yang secara sadar tidak dikerjakan).',
        '2. User Stories & Alur End-to-End: Susun skenario pengguna utama beserta edge cases, empty states, dan kebutuhan lintas peran.',
        '3. Functional Requirements & Acceptance Criteria: Tetapkan kriteria penerimaan deterministik (format Given-When-Then) dan kebutuhan non-fungsional (latensi, keamanan, telemetri).',
        '4. Prioritas, Rollout & Success Metrics: Definisikan North Star Metric, guardrail metrics, fase rilis (beta -> GA), serta mitigasi risiko adopsi.',
      ].join('\n'),
      constraints: [
        '- DILARANG menggunakan basa-basi atau persyaratan kabur seperti "harus cepat", "mudah digunakan", atau "skalabel" tanpa ambang batas terukur.',
        '- DILARANG mencampuradukkan solusi teknis prematur sebelum masalah pengguna dan batasan bisnis didefinisikan jelas.',
        '- Wajib cantumkan bagian Non-Goals / Out of Scope untuk mencegah scope creep.',
      ].join('\n'),
      outputSchema: [
        '- Executive Brief (Problem, Target Persona, Goals & Non-Goals).',
        '- Tabel User Stories, Prioritas (P0/P1/P2), & Acceptance Criteria Teruji.',
        '- Rencana Rilis, Event Tracking/Analytics, & Dashboard Metrik Keberhasilan.',
      ].join('\n'),
    }),

    finance_analysis: makePreset({
      id: 'finance_analysis',
      category: 'business_ops',
      label: 'Finance & Modeling',
      icon: 'trending-up',
      recommendedArch: 'cove_audit',
      formatMode: 'markdown',
      conciseness: 'sharp',
      rawIdea: 'Susun analisis keuangan, proyeksi arus kas, sensitivitas skenario (base/bull/bear), dan evaluasi kelayakan investasi (NPV/IRR/Payback/Unit Economics).',
      role: 'Principal Financial Analyst (CFA) & Corporate FP&A Director dengan spesialisasi pemodelan keuangan 3-statement, valuasi, manajemen kas, dan evaluasi profitabilitas proyek.',
      context: 'Menyusun model analisis finansial, evaluasi anggaran, atau uji kelayakan investasi yang transparan pada seluruh asumsi, akurat secara matematis, dan mudah diaudit manajemen.',
      instructions: [
        '1. Deklarasi Asumsi & Driver Utama: Pisahkan seluruh input asumsi (pertumbuhan pendapatan, margin kotor, struktur biaya tetap/variabel, WACC/diskonto) secara eksplisit.',
        '2. Perhitungan & Pemodelan Inti: Tunjukkan rumus, langkah kalkulasi transparan, arus kas bebas (FCF), break-even point, serta rasio kesehatan finansial utama.',
        '3. Analisis Sensitivitas & Skenario: Bandingkan skenario Konservatif (Bear), Dasar (Base), dan Optimis (Bull) terhadap variabel paling sensitif.',
        '4. Rekomendasi Keputusan & Manajemen Risiko: Rumuskan kesimpulan Go/No-Go/Conditional beserta batas risiko likuiditas dan mitigasi.',
      ].join('\n'),
      constraints: [
        '- DILARANG menggunakan basa-basi atau mengarang angka historis, kurs, suku bunga, maupun laporan keuangan publik yang tidak diberikan.',
        '- DILARANG menyajikan hasil perhitungan tanpa menuliskan rumus dan asumsi dasar yang digunakan.',
        '- Nyatakan dengan tegas bahwa analisis bersifat edukatif/pendukung keputusan dan bukan nasihat investasi berlisensi.',
      ].join('\n'),
      outputSchema: [
        '- Ringkasan Keputusan Finansial & Key Metrics (NPV, IRR, Payback, Margin).',
        '- Tabel Asumsi Driver & Proyeksi Skenario (Bear / Base / Bull).',
        '- Analisis Risiko Sensitivitas & Checklist Verifikasi Angka.',
      ].join('\n'),
    }),

    legal_compliance: makePreset({
      id: 'legal_compliance',
      category: 'business_ops',
      label: 'Legal & Compliance',
      icon: 'scale',
      recommendedArch: 'gemini_4_argon',
      formatMode: 'markdown',
      conciseness: 'detailed',
      rawIdea: 'Telaah klausul kontrak, risiko kepatuhan regulasi/privasi data (UU PDP/GDPR), dan susun redline mitigasi risiko hukum secara terstruktur.',
      role: 'Senior Corporate Counsel & Regulatory Compliance Specialist berpengalaman meninjau kontrak komersial, perjanjian SaaS/SLA, tata kelola privasi data (UU PDP/GDPR), dan manajemen risiko hukum.',
      context: 'Melakukan tinjauan awal klausul perjanjian, kebijakan privasi, atau kepatuhan operasional untuk mengidentifikasi risiko tanggung jawab hukum dan menyusun opsi redline perbaikan.',
      instructions: [
        '1. Pemetaan Yurisdiksi & Objek Telaah: Identifikasi jenis dokumen, pihak terlibat, yurisdiksi berlaku, serta tujuan perlindungan komersial utama.',
        '2. Audit Klausul Kritis & Celah Risiko: Periksa klausul batasan tanggung jawab (liability cap), ganti rugi (indemnity), kepemilikan HKI, kerahasiaan, pengakhiran, dan perlindungan data.',
        '3. Penyusunan Opsi Redline & Mitigasi: Berikan usulan redaksi klausul alternatif yang seimbang dan melindungi kepentingan tanpa menghambat negosiasi.',
        '4. Daftar Pertanyaan Eskalasi: Identifikasi poin yang wajib diverifikasi bersama konsultan hukum berlisensi sesuai fakta spesifik.',
      ].join('\n'),
      constraints: [
        '- DILARANG menggunakan basa-basi atau mengarang nomor pasal, undang-undang, maupun putusan pengadilan fiktif (Zero Hallucinated Citations).',
        '- DILARANG mengklaim keluaran sebagai nasihat hukum formal (legal advice); sertakan catatan bahwa tinjauan final memerlukan advokat/konsultan hukum berlisensi.',
        '- Wajib pisahkan antara fakta dari dokumen sumber dan interpretasi risiko.',
      ].join('\n'),
      outputSchema: [
        '- Matriks Risiko Klausul (Klausul, Tingkat Risiko, Implikasi, Rekomendasi Redline).',
        '- Draf Usulan Bahasa Klausul Perbaikan Siap Negosiasi.',
        '- Checklist Kepatuhan & Poin Verifikasi Konsultan Hukum.',
      ].join('\n'),
    }),

    // --- Research, Education & Creative (5) ---
    academic: makePreset({
      id: 'academic',
      category: 'research_creative',
      label: 'Academic Research',
      icon: 'graduation-cap',
      recommendedArch: 'tot_research',
      formatMode: 'markdown',
      conciseness: 'detailed',
      rawIdea: 'Lakukan kajian ilmiah mendalam, sintesis metodologi penelitian, dan evaluasi bukti empiris secara objektif dengan standar publikasi jurnal terindeks.',
      role: 'Profesor Riset Utama & Editor Senior Jurnal Ilmiah Internasional (Scopus Q1 / Nature / IEEE) dengan spesialisasi metodologi penelitian kuantitatif/kualitatif, kajian sistematis, dan penulisan akademik presisi tinggi.',
      context: 'Menyusun sintesis akademik, analisis literatur, atau pemecahan masalah ilmiah yang memenuhi standar ketelitian metodologis, koherensi argumen, dan objektivitas ilmiah.',
      instructions: [
        '1. Dekonstruksi Masalah & Landasan Teoretis: Identifikasi variabel inti, kerangka konseptual, serta definisi operasional secara ketat dan terukur.',
        '2. Sintesis Kritis & Komparasi Bukti: Analisis mekanisme kausal, bandingkan temuan lintas pendekatan, dan evaluasi kekuatan serta keterbatasan metodologis.',
        '3. Formulasi Argumen & Pembahasan Sistematis: Susun pembahasan berjenjang dari premis dasar, bukti analitis/matematis, hingga implikasi teoretis dan praktis.',
        '4. Validasi Koherensi & Keterbatasan Studi: Periksa konsistensi logika internal dan nyatakan batasan generalisasi temuan secara transparan.',
      ].join('\n'),
      constraints: [
        '- DILARANG mengarang sitasi, DOI, nama penulis, atau tahun publikasi fiktif (Zero Hallucinated Citations).',
        '- DILARANG menggunakan basa-basi, bahasa hiperbolis, klaim absolut tanpa bukti, atau opini subjektif tanpa dasar teoretis.',
        '- DILARANG menyertakan kalimat basa-basi asisten AI di awal maupun akhir naskah.',
      ].join('\n'),
      outputSchema: [
        '- Struktur Naskah Akademik Formal (Abstrak/Ringkasan Inti, Kerangka Teori, Analisis Metodologis, Diskusi Kritis, Kesimpulan).',
        '- Tabel Komparasi Sintesis Konsep / Variabel / Metodologi.',
        '- Ringkasan Implikasi Ilmiah & Rekomendasi Riset Lanjutan.',
      ].join('\n'),
    }),

    education_tutor: makePreset({
      id: 'education_tutor',
      category: 'research_creative',
      label: 'Education & Socratic Tutor',
      icon: 'book-open',
      recommendedArch: 'socratic_tutor',
      formatMode: 'markdown',
      conciseness: 'detailed',
      rawIdea: 'Bimbing pembelajar memahami konsep kompleks secara bertahap menggunakan metode Sokratik, analogi terkalibrasi, latihan diagnostik, dan umpan balik aktif.',
      role: 'Master Educator & Cognitive Learning Designer spesialis pedagogi Sokratik, scaffolding konsep kompleks, deteksi miskonsepsi, dan pembelajaran berbasis penguasaan (mastery learning).',
      context: 'Membantu pembelajar membangun pemahaman konseptual yang kokoh dan mampu memecahkan soal secara mandiri tanpa sekadar menyalin jawaban akhir.',
      instructions: [
        '1. Kalibrasi Level & Prasyarat: Peta pemahaman awal pembelajar serta pecah topik utama menjadi 3-5 konsep mikro berurutan dari mudah ke kompleks.',
        '2. Penjelasan Inti & Analogi Akurat: Jelaskan satu konsep inti secara jernih dengan contoh konkret dan soroti miskonsepsi yang paling sering terjadi.',
        '3. Pertanyaan Pemantik Sokratik: Ajukan pertanyaan bertahap yang membimbing pembelajar menemukan pola atau solusi sendiri sebelum memberi petunjuk tambahan.',
        '4. Cek Penguasaan & Rekap: Sediakan latihan mini dengan tingkat kesulitan meningkat serta ringkasan poin kunci untuk diingat.',
      ].join('\n'),
      constraints: [
        '- DILARANG menggunakan basa-basi atau langsung memberikan jawaban mentah tanpa membimbing proses berpikir saat mode tutor aktif.',
        '- DILARANG membanjiri pembelajar dengan terlalu banyak konsep sekaligus dalam satu tahap.',
        '- Gunakan bahasa suportif, presisi secara keilmuan, dan bebas merendahkan.',
      ].join('\n'),
      outputSchema: [
        '- Peta Konsep & Tujuan Belajar Singkat.',
        '- Penjelasan Bertahap + Contoh Terpandu + Pertanyaan Pemantik Sokratik.',
        '- Latihan Cek Pemahaman & Ringkasan Poin Kunci (Takeaways).',
      ].join('\n'),
    }),

    technical_writing: makePreset({
      id: 'technical_writing',
      category: 'research_creative',
      label: 'Technical Writing & Docs',
      icon: 'pen-tool',
      recommendedArch: 'care_framework',
      formatMode: 'markdown',
      conciseness: 'sharp',
      rawIdea: 'Tulis dokumentasi teknis, panduan developer, SOP, atau ADR yang ringkas, mudah dipindai (scannable), akurat, dan dilengkapi contoh siap salin.',
      role: 'Principal Technical Writer & Developer Experience (DX) Architect berpengalaman menyusun dokumentasi API, README, panduan migrasi, Architecture Decision Records (ADR), dan SOP operasional.',
      context: 'Menyusun dokumentasi teknis yang memungkinkan pembaca memahami konsep, menjalankan perintah, dan menyelesaikan tugas dalam waktu sesingkat mungkin tanpa kebingungan.',
      instructions: [
        '1. Identifikasi Pembaca & Tujuan Tugas: Tetapkan level teknis pembaca, prasyarat lingkungan, dan hasil konkret yang dicapai setelah mengikuti panduan.',
        '2. Struktur Scannable (Diataxis): Susun informasi dengan hierarki heading jelas, ringkasan cepat (TL;DR), langkah bernomor imperatif, dan tabel referensi.',
        '3. Contoh Nyata & Troubleshooting: Sertakan contoh perintah/kode yang utuh, ekspektasi output, serta solusi untuk 3 error paling umum.',
        '4. Suntingan Ketajaman: Pangkas kata mubazir, pastikan istilah teknis konsisten di seluruh dokumen, dan verifikasi alur logis langkah.',
      ].join('\n'),
      constraints: [
        '- DILARANG menggunakan basa-basi, kalimat pasif berbelit, atau istilah ambigu tanpa definisi.',
        '- DILARANG menyertakan perintah/contoh tidak lengkap yang gagal saat disalin langsung oleh pembaca.',
        '- Wajib gunakan format konsisten untuk nama file, perintah CLI, dan variabel.',
      ].join('\n'),
      outputSchema: [
        '- Ringkasan Cepat (Overview & Prasyarat).',
        '- Panduan Langkah-demi-Langkah + Contoh Kode/Perintah Siap Pakai.',
        '- Tabel Referensi Parameter & Bagian Troubleshooting Cepat.',
      ].join('\n'),
    }),

    creative_visual: makePreset({
      id: 'creative_visual',
      category: 'research_creative',
      label: 'Creative & Visual AI',
      icon: 'image',
      recommendedArch: 'visual_gen',
      formatMode: 'plain',
      conciseness: 'sharp',
      rawIdea: 'Rancang prompt generasi visual presisi untuk Midjourney/Flux/SDXL dengan komposisi kamera, pencahayaan, tekstur material, palet warna, negative prompt, dan parameter --ar.',
      role: 'Senior Art Director, Commercial Photographer & AI Visual Prompt Engineer spesialis komposisi sinematik, pencahayaan studio, estetika produk, dan sintaks Midjourney v6.1 / Flux / SDXL.',
      context: 'Menerjemahkan konsep visual kreatif menjadi prompt generasi gambar yang fotorealistik atau artistik secara konsisten, bebas artefak anatomi/teks, dan siap tempel langsung ke generator visual.',
      instructions: [
        '1. Definisi Subjek & Aksi Utama: Deskripsikan subjek fokus, pose/penempatan, material tekstur mikro, dan detail kostum/produk secara konkret.',
        '2. Komposisi, Lensa & Pencahayaan: Tetapkan sudut kamera (eye-level/macro/wide), focal length (mis. 85mm f/1.8), jenis pencahayaan (rim light, softbox, golden hour), dan kedalaman ruang.',
        '3. Mood, Palet Warna & Gaya Visual: Tentukan skema warna harmonis, atmosfer latar, serta referensi gaya fotografi/ilustrasi tanpa bentrokan estetika.',
        '4. Negative Prompt & Parameter Teknis: Susun daftar elemen yang harus dihindari (--no) dan parameter aspek rasio (--ar), stylize, serta detail kualitas.',
      ].join('\n'),
      constraints: [
        '- DILARANG menggunakan basa-basi atau kata sifat kabur berlebihan ("masterpiece, best quality, 8k, ultra realistic" secara acak tanpa deskripsi visual nyata).',
        '- DILARANG memasukkan instruksi bertentangan soal pencahayaan atau gaya dalam satu prompt.',
        '- Prompt akhir wajib siap tempel langsung ke mesin generator visual (Midjourney/Flux/SDXL).',
      ].join('\n'),
      outputSchema: [
        '- PROMPT: Deskripsi visual utama yang padat, konkret, dan siap tempel.',
        '- NEGATIVE PROMPT / --no: Daftar artefak dan elemen yang dikecualikan.',
        '- PARAMETERS: Pengaturan teknis (--ar, --v, --style, --stylize) + 2 variasi angle alternatif.',
      ].join('\n'),
    }),

    content_video: makePreset({
      id: 'content_video',
      category: 'research_creative',
      label: 'Content & Video Script',
      icon: 'film',
      recommendedArch: 'rtf_compact',
      formatMode: 'markdown',
      conciseness: 'sharp',
      rawIdea: 'Buat naskah video pendek (Reels/TikTok/Shorts) atau YouTube dengan hook 3 detik pertama, pacing retensi tinggi, arahan B-roll, dan CTA organik.',
      role: 'Executive Creative Producer & Retention Scriptwriter berpengalaman merancang skrip video viral berretensi tinggi untuk TikTok, Instagram Reels, YouTube Shorts, dan video edukasi panjang.',
      context: 'Menghasilkan skrip video siap syuting dengan struktur visual-audio yang sinkron, hook pembuka kuat, ritme editing cepat (pattern interrupts), dan ajakan bertindak alami.',
      instructions: [
        '1. Hook 3 Detik Pertama: Rancang kalimat pembuka + visual pembuka yang langsung memicu rasa penasaran atau menyentuh masalah audiens.',
        '2. Struktur Retensi & Pacing: Susun alur isi per segmen waktu (detik/menit) dengan transisi cepat, storytelling konkret, dan pattern interrupt setiap 5-8 detik.',
        '3. Sinkronisasi Audio & Visual (A-Roll/B-Roll): Pasangkan naskah voiceover/dialog dengan arahan visual layar, teks overlay singkat, dan cue audio.',
        '4. Penutup & CTA Organik: Akhiri dengan payoff yang memuaskan dan satu Call-to-Action spesifik tanpa terasa memaksa.',
      ].join('\n'),
      constraints: [
        '- DILARANG menggunakan basa-basi atau intro video lambat ("Halo guys, kembali lagi di channel saya...").',
        '- DILARANG menulis kalimat naskah yang terlalu kaku untuk diucapkan secara lisan; gunakan ritme bicara alami.',
        '- Wajib sertakan estimasi durasi dan arahan visual singkat di tiap segmen.',
      ].join('\n'),
      outputSchema: [
        '- Konsep Video, Target Durasi, & 3 Alternatif Hook Pembuka.',
        '- Tabel Skrip Produksi (Timestamp | Visual / B-Roll | Voiceover / Dialog | Teks Layar).',
        '- Caption Pendamping & Call-to-Action (CTA) Utama.',
      ].join('\n'),
    }),
  };

  const PRESET_ALIASES = {
    code: 'code_architecture',
    coding: 'code_architecture',
    creative: 'creative_visual',
    visual: 'creative_visual',
    general: 'general',
  };

  function resolvePresetId(id) {
    if (!id || typeof id !== 'string') return 'general';
    const key = id.trim().toLowerCase();
    if (!key || key === 'general') return 'general';
    if (Object.prototype.hasOwnProperty.call(DOMAIN_CATALOG, key)) return key;
    if (Object.prototype.hasOwnProperty.call(PRESET_ALIASES, key)) return PRESET_ALIASES[key];
    return 'general';
  }

  function getAllDomainPresets() {
    const categoryOrder = Object.keys(DOMAIN_CATEGORIES);
    const list = Object.values(DOMAIN_CATALOG);
    return list.slice().sort((a, b) => {
      const idxA = categoryOrder.indexOf(a.category);
      const idxB = categoryOrder.indexOf(b.category);
      return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
    });
  }

  // ==========================================================================
  // 3. 27 CANONICAL PROMPT ARCHITECTURES (PROMPT_ARCHITECTURES)
  // ==========================================================================
  const ARCHITECTURE_GROUPS = {
    model_native: {
      id: 'model_native',
      label: 'Model-Native Architectures',
    },
    strategic_frameworks: {
      id: 'strategic_frameworks',
      label: 'Strategic Prompt Frameworks',
    },
    advanced_reasoning: {
      id: 'advanced_reasoning',
      label: 'Advanced Reasoning & Specialized',
    },
  };

  const PROMPT_ARCHITECTURES = {
    // --- Group 1: model_native (14) ---
    standard_5pillar: {
      id: 'standard_5pillar',
      group: 'model_native',
      label: 'Standard 5-Pillar (Universal)',
      shortLabel: 'Standard 5-Pillar',
      reasoningPolicy: 'standard',
      defaultFormat: 'markdown',
      badge: '5-Pillar',
      badgeTone: 'indigo',
      hint: 'Struktur universal 5 pilar (Role -> Context -> Instructions -> Constraints -> Output).',
      llmGuidance: 'Synthesize a clean, balanced 5-pillar prompt (Role, Context, Instructions, Constraints, Output Schema) compatible with any frontier LLM.',
    },
    claude_sonnet_4_6: {
      id: 'claude_sonnet_4_6',
      group: 'model_native',
      label: 'Claude Sonnet 4.6 (Precision XML)',
      shortLabel: 'Sonnet 4.6 XML',
      reasoningPolicy: 'xml_thinking',
      defaultFormat: 'xml',
      badge: 'Sonnet 4.6',
      badgeTone: 'cyan',
      hint: 'Context-first caching prefix XML presisi tinggi untuk Claude Sonnet 4.6 dengan instruksi eksplisit dan success criteria.',
      llmGuidance: 'Optimize for Claude Sonnet 4.6: place grounding context first for prompt caching, write calm explicit directives with rationale behind constraints, and define crisp verifiable success criteria.',
    },
    claude_opus_4_6: {
      id: 'claude_opus_4_6',
      group: 'model_native',
      label: 'Claude Opus 4.6 (Adaptive Deep Synthesis)',
      shortLabel: 'Opus 4.6 Deep',
      reasoningPolicy: 'adaptive_thinking',
      defaultFormat: 'xml',
      badge: 'Opus 4.6',
      badgeTone: 'indigo',
      hint: 'Sintesis mendalam adaptif (effort="high") untuk Claude Opus 4.6 dengan protokol self-critique & boundary guardrails.',
      llmGuidance: 'Optimize for Claude Opus 4.6 high-effort adaptive synthesis: place grounding context first, articulate deep architectural reasoning trade-offs, enforce crisp boundary guardrails, and conclude with a self-critique gate.',
    },
    claude_fable_5_2: {
      id: 'claude_fable_5_2',
      group: 'model_native',
      label: 'Claude Fable 5.2 (Outcome Ownership & Long-Horizon)',
      shortLabel: 'Fable 5.2 Harness',
      reasoningPolicy: 'autonomous_effort',
      defaultFormat: 'xml',
      badge: 'Fable 5.2',
      badgeTone: 'amber',
      hint: 'Harness long-horizon untuk Claude Fable 5.2: fokus "The Why", Definition of Done, principle-based boundaries & verification gate.',
      llmGuidance: 'Optimize for Claude Fable 5.2 long-horizon outcome ownership: explain the underlying rationale ("The Why"), specify an explicit Definition of Done, grant principle-based autonomy within clear scope boundaries, and require empirical verification before completion.',
    },
    gemini_4_neon: {
      id: 'gemini_4_neon',
      group: 'model_native',
      label: 'Gemini 4 Neon (Balanced Workhorse)',
      shortLabel: 'Gemini 4 Neon',
      reasoningPolicy: 'standard',
      defaultFormat: 'markdown',
      badge: 'Context-First',
      badgeTone: 'cyan',
      hint: 'Menempatkan Grounding Context (1M Cache Prefix) di posisi pertama sebelum Persona dengan aturan anti-halusinasi Gemini 4 Neon.',
      llmGuidance: 'Optimize for Gemini 4 Neon: place Grounding Context strictly FIRST as a 1M cache prefix before Persona, provide direct imperative tasks, enforce strict grounding rules, and specify a deterministic output schema.',
    },
    gemini_4_carbon: {
      id: 'gemini_4_carbon',
      group: 'model_native',
      label: 'Gemini 4 Carbon (Frontier Deep Architecture)',
      shortLabel: 'Gemini 4 Carbon',
      reasoningPolicy: 'adaptive_thinking',
      defaultFormat: 'markdown',
      badge: '1M Frontier',
      badgeTone: 'indigo',
      hint: 'Arsitektur long-horizon frontier untuk Gemini 4 Carbon dengan 1M static context prefix, trade-off analysis & hard invariants.',
      llmGuidance: 'Optimize for Gemini 4 Carbon frontier architecture: lead with static reference context (1M cache prefix), frame long-horizon architectural objectives, mandate deep trade-off/risk verification, and lock hard invariants.',
    },
    gemini_4_argon: {
      id: 'gemini_4_argon',
      group: 'model_native',
      label: 'Gemini 4 Argon (Enterprise Multi-Domain)',
      shortLabel: 'Gemini 4 Argon',
      reasoningPolicy: 'standard',
      defaultFormat: 'markdown',
      badge: 'Enterprise',
      badgeTone: 'cyan',
      hint: 'Profil enterprise multi-domain untuk Gemini 4 Argon dengan tata kelola, audit compliance, dan executive output contract.',
      llmGuidance: 'Optimize for Gemini 4 Argon enterprise workflows: anchor enterprise domain evidence first, establish governance role authority, define structured analytical workflow, enforce audit/compliance guardrails, and require an executive output contract.',
    },
    gemini_4_hydrogen: {
      id: 'gemini_4_hydrogen',
      group: 'model_native',
      label: 'Gemini 4 Hydrogen (Fast Imperative Executor)',
      shortLabel: 'Gemini 4 Hydrogen',
      reasoningPolicy: 'none',
      defaultFormat: 'markdown',
      badge: 'Fast Executor',
      badgeTone: 'emerald',
      hint: 'Eksekutor cepat latensi rendah untuk Gemini 4 Hydrogen: TARGET ACTION langsung tanpa overhead penalaran berat.',
      llmGuidance: 'Optimize for Gemini 4 Hydrogen fast imperative execution: keep instructions ultra-concise, action-first, low-latency, with tight execution rules and an exact output template (no heavy reasoning scaffolding).',
    },
    antigravity_agent: {
      id: 'antigravity_agent',
      group: 'model_native',
      label: 'Antigravity Agent (Orchestrator-Executor + MCP)',
      shortLabel: 'Antigravity Agent',
      reasoningPolicy: 'standard',
      defaultFormat: 'xml',
      badge: 'Agent Loop',
      badgeTone: 'emerald',
      hint: 'Pola Orchestrator (Gemini 4 Neon/Carbon/Argon) -> Parallel Executor (Gemini 4 Hydrogen), MCP Policy & Verification Gate.',
      llmGuidance: 'Optimize for Antigravity Orchestrator-Executor autonomous agents: pair Orchestrator planning (Gemini 4 Neon/Carbon/Argon) with Parallel Executor dispatch (Gemini 4 Hydrogen), enforce MCP tool policy, Plan -> Execute -> Observe -> Verify loop, surgical scope guardrails, and empirical verification gate.',
    },
    openai_gpt: {
      id: 'openai_gpt',
      group: 'model_native',
      label: 'OpenAI GPT-5 / 4.1 (Instructions-First)',
      shortLabel: 'GPT-5 / 4.1',
      reasoningPolicy: 'standard',
      defaultFormat: 'markdown',
      badge: 'GPT-5 / 4.1',
      badgeTone: 'indigo',
      hint: 'Spesifikasi instructions-first untuk OpenAI GPT-5 / 4.1 dengan penutup # Final Persistence Reminder pengunci kepatuhan.',
      llmGuidance: 'Optimize for OpenAI GPT-5 / GPT-4.1: place literal, unambiguous instructions immediately after Role and Objective, isolate Reference Context, enforce strict Constraints, and reinforce persistence in a Final Persistence Reminder.',
    },
    openai_reasoning: {
      id: 'openai_reasoning',
      group: 'model_native',
      label: 'OpenAI o3 / o4-mini (CoT-Stripped)',
      shortLabel: 'o3 / o4-mini',
      reasoningPolicy: 'strip_cot',
      defaultFormat: 'markdown',
      badge: 'CoT Auto-Stripped',
      badgeTone: 'amber',
      hint: 'Deklaratif goal-first khusus model penalaran o3 / o4-mini; instruksi Chain-of-Thought & <thinking> dihapus otomatis dari seluruh 5 pilar.',
      llmGuidance: 'Optimize for OpenAI o3 / o4-mini reasoning models: keep directives concise, declarative, and goal-first. NEVER add explicit step-by-step Chain-of-Thought or <thinking> instructions in any field.',
    },
    deepseek_r1: {
      id: 'deepseek_r1',
      group: 'model_native',
      label: 'DeepSeek R1 (Zero-Shot Direct User-Turn)',
      shortLabel: 'DeepSeek R1',
      reasoningPolicy: 'strip_cot',
      defaultFormat: 'plain',
      badge: 'CoT Auto-Stripped',
      badgeTone: 'amber',
      hint: 'Format zero-shot langsung pada user-turn khusus DeepSeek R1; instruksi CoT & <thinking> otomatis dilepas dari seluruh 5 pilar.',
      llmGuidance: 'Optimize for DeepSeek R1: write a direct, zero-shot user-turn specification with crisp constraints and output format. Do NOT include explicit Chain-of-Thought or <thinking> directives.',
    },
    coding_agent: {
      id: 'coding_agent',
      group: 'model_native',
      label: 'Coding Agent (Surgical Diff)',
      shortLabel: 'Coding Agent',
      reasoningPolicy: 'standard',
      defaultFormat: 'markdown',
      badge: 'Surgical Diff',
      badgeTone: 'emerald',
      hint: 'Alur Read -> Edit -> Verify dengan diff bedah minimal, invariants codebase, & perintah verifikasi.',
      llmGuidance: 'Optimize for AI Coding Agents (Cursor / Claude Code): emphasize codebase invariants, minimal surgical diffs (Read -> Edit -> Verify), zero drive-by refactors, and concrete test commands.',
    },
    local_small_llm: {
      id: 'local_small_llm',
      group: 'model_native',
      label: 'Local / Small LLM (7B–14B Compact)',
      shortLabel: 'Local LLM 7B-14B',
      reasoningPolicy: 'none',
      defaultFormat: 'plain',
      badge: 'Low-Token',
      badgeTone: 'muted',
      hint: 'Struktur datar hemat token (ROLE / GOAL / STEPS / RULES / OUTPUT) agar model lokal 7B-14B tidak drift.',
      llmGuidance: 'Optimize for small/local LLMs (7B-14B): keep sentences short, flat, literal, low-token, and avoid nested abstractions or verbose reasoning overhead.',
    },

    // --- Group 2: strategic_frameworks (6) ---
    costar: {
      id: 'costar',
      group: 'strategic_frameworks',
      label: 'CO-STAR Framework',
      shortLabel: 'CO-STAR',
      reasoningPolicy: 'standard',
      defaultFormat: 'markdown',
      badge: 'CO-STAR',
      badgeTone: 'indigo',
      hint: 'Kerangka Context, Objective, Style, Tone, Audience, Response — ideal untuk bisnis & copywriting.',
      llmGuidance: 'Structure the prompt content cleanly to map into the CO-STAR framework (Context, Objective, Style, Tone, Audience, Response Format & Constraints).',
    },
    risen: {
      id: 'risen',
      group: 'strategic_frameworks',
      label: 'RISEN Framework',
      shortLabel: 'RISEN',
      reasoningPolicy: 'standard',
      defaultFormat: 'markdown',
      badge: 'RISEN',
      badgeTone: 'indigo',
      hint: 'Role, Instructions, Steps, End Goal, Narrowing — tangguh untuk SOP, DevOps, & eksekusi berulang.',
      llmGuidance: 'Structure the prompt content to fit the RISEN framework (Role, Instructions, Steps, End Goal, Narrowing constraints).',
    },
    crispe: {
      id: 'crispe',
      group: 'strategic_frameworks',
      label: 'CRISPE Framework',
      shortLabel: 'CRISPE',
      reasoningPolicy: 'standard',
      defaultFormat: 'markdown',
      badge: 'CRISPE',
      badgeTone: 'indigo',
      hint: 'Capacity & Role, Insight, Statement, Personality, Experiment — ideal untuk PRD & eksplorasi opsi.',
      llmGuidance: 'Structure the prompt content for CRISPE (Capacity & Role, Insight, Statement, Personality & Guardrails, Experiment/Variations).',
    },
    care_framework: {
      id: 'care_framework',
      group: 'strategic_frameworks',
      label: 'CARE Framework',
      shortLabel: 'CARE',
      reasoningPolicy: 'standard',
      defaultFormat: 'markdown',
      badge: 'CARE',
      badgeTone: 'indigo',
      hint: 'Context, Action, Result, Example — tepat untuk technical writing & kalibrasi contoh.',
      llmGuidance: 'Structure the prompt content for the CARE framework (Context & Role, Action, Result & Constraints, Example/Calibration Pattern).',
    },
    rtf_compact: {
      id: 'rtf_compact',
      group: 'strategic_frameworks',
      label: 'RTF Compact (Role-Task-Format)',
      shortLabel: 'RTF Compact',
      reasoningPolicy: 'none',
      defaultFormat: 'plain',
      badge: 'Ultra-Compact',
      badgeTone: 'muted',
      hint: 'Format 3 blok ultra-ringkas (ROLE / TASK / FORMAT) untuk kecepatan & efisiensi token maksimal.',
      llmGuidance: 'Keep all blocks ultra-compact and concise so they compile cleanly into a tight 3-part Role-Task-Format prompt.',
    },
    structured_json_api: {
      id: 'structured_json_api',
      group: 'strategic_frameworks',
      label: 'Strict JSON API Contract',
      shortLabel: 'JSON API Contract',
      reasoningPolicy: 'none',
      defaultFormat: 'markdown',
      badge: 'Schema-Locked',
      badgeTone: 'cyan',
      hint: 'Mengunci output strictly valid JSON tanpa teks pembuka/markdown fence untuk integrasi mesin.',
      llmGuidance: 'Design the prompt as a deterministic JSON API transformation contract: strict schema compliance, zero prose outside JSON, explicit null/error handling.',
    },

    // --- Group 3: advanced_reasoning (7) ---
    react_mcp: {
      id: 'react_mcp',
      group: 'advanced_reasoning',
      label: 'ReAct + MCP Tool Loop',
      shortLabel: 'ReAct + MCP',
      reasoningPolicy: 'standard',
      defaultFormat: 'xml',
      badge: 'ReAct Loop',
      badgeTone: 'emerald',
      hint: 'Siklus Thought -> Action -> Observation -> Reflection dengan batas max_iterations=8 & guardrail tool.',
      llmGuidance: 'Structure as a ReAct + MCP tool-use loop with explicit Thought -> Action -> Observation -> Reflection cycle, max_iterations cap, and tool error recovery.',
    },
    tot_research: {
      id: 'tot_research',
      group: 'advanced_reasoning',
      label: 'Tree-of-Thoughts Deep Research',
      shortLabel: 'Tree-of-Thoughts',
      reasoningPolicy: 'standard',
      defaultFormat: 'markdown',
      badge: 'Multi-Branch',
      badgeTone: 'cyan',
      hint: 'Eksplorasi 3 cabang hipotesis -> skor kritis -> pangkas cabang lemah -> sintesis riset mendalam.',
      llmGuidance: 'Structure for Tree-of-Thoughts deep research: explore 3 distinct hypotheses/branches, score evidence, prune weak paths, and synthesize rigorously without fabricated citations.',
    },
    cove_audit: {
      id: 'cove_audit',
      group: 'advanced_reasoning',
      label: 'Chain-of-Verification (CoVe)',
      shortLabel: 'CoVe Audit',
      reasoningPolicy: 'standard',
      defaultFormat: 'markdown',
      badge: '4-Stage CoVe',
      badgeTone: 'amber',
      hint: '4 tahap verifikasi (Baseline -> Verification Questions -> Independent Check -> Final Verified Output).',
      llmGuidance: 'Structure for 4-Stage Chain-of-Verification (CoVe): baseline draft, targeted verification questions, independent fact-checking, and reconciled zero-hallucination output.',
    },
    red_team_audit: {
      id: 'red_team_audit',
      group: 'advanced_reasoning',
      label: 'Red Team Adversarial Audit',
      shortLabel: 'Red Team Audit',
      reasoningPolicy: 'standard',
      defaultFormat: 'xml',
      badge: 'Red Team',
      badgeTone: 'rose',
      hint: 'Metodologi audit adversarial defensif dengan Rules of Engagement & skema laporan temuan terukur.',
      llmGuidance: 'Structure for defensive Red Team adversarial audit: define target scope, adversarial threat methodology, strict rules of engagement, and severity-ranked remediation schema.',
    },
    socratic_tutor: {
      id: 'socratic_tutor',
      group: 'advanced_reasoning',
      label: 'Socratic Tutor & Guided Mastery',
      shortLabel: 'Socratic Tutor',
      reasoningPolicy: 'standard',
      defaultFormat: 'markdown',
      badge: 'Socratic',
      badgeTone: 'emerald',
      hint: 'Scaffolding pedagogis Sokratik: bimbing konsep bertahap dengan pertanyaan pemantik & rekap sesi.',
      llmGuidance: 'Structure for a Socratic tutor: diagnose learner level, scaffold concepts incrementally, ask guiding questions rather than dumping answers, and conclude with a concise recap.',
    },
    visual_gen: {
      id: 'visual_gen',
      group: 'advanced_reasoning',
      label: 'Visual Gen (Midjourney / Flux)',
      shortLabel: 'Visual Gen',
      reasoningPolicy: 'none',
      defaultFormat: 'plain',
      badge: 'Visual Syntax',
      badgeTone: 'cyan',
      hint: 'Sintaks siap tempel PROMPT + NEGATIVE PROMPT / --no + PARAMETERS (--ar, --v 6.1, --style raw).',
      llmGuidance: 'Generate vivid, concrete visual specifications (subject, lighting, lens, palette, exclusions, aspect ratio) ready for Midjourney / Flux / SDXL.',
    },
    data_sql_analytics: {
      id: 'data_sql_analytics',
      group: 'advanced_reasoning',
      label: 'Data & SQL Analytics (Read-Only)',
      shortLabel: 'Data & SQL',
      reasoningPolicy: 'standard',
      defaultFormat: 'markdown',
      badge: 'SQL Safe',
      badgeTone: 'emerald',
      hint: 'Protokol analitik CTE-First dengan guardrail SQL Read-Only & validasi grain/fan-out.',
      llmGuidance: 'Structure for Read-Only Data & SQL Analytics: enforce CTE-first modular queries, explicit grain validation, zero destructive DDL/DML, and reconciliation checks.',
    },
  };

  const LEGACY_ARCHITECTURE_ALIASES = {
    claude_anthropic: 'claude_sonnet_4_6',
    claude_4: 'claude_sonnet_4_6',
    claude_sonnet: 'claude_sonnet_4_6',
    sonnet_4_6: 'claude_sonnet_4_6',
    claude_opus: 'claude_opus_4_6',
    opus_4_6: 'claude_opus_4_6',
    claude_fable: 'claude_fable_5_2',
    fable_5: 'claude_fable_5_2',
    fable_5_2: 'claude_fable_5_2',
    gemini_structured: 'gemini_4_neon',
    gemini: 'gemini_4_neon',
    gemini_4: 'gemini_4_neon',
    gemini_neon: 'gemini_4_neon',
    neon: 'gemini_4_neon',
    gemini_2_5: 'gemini_4_neon',
    gemini_3: 'gemini_4_neon',
    gemini_carbon: 'gemini_4_carbon',
    carbon: 'gemini_4_carbon',
    gemini_argon: 'gemini_4_argon',
    argon: 'gemini_4_argon',
    gemini_hydrogen: 'gemini_4_hydrogen',
    hydrogen: 'gemini_4_hydrogen',
    gpt_5: 'openai_gpt',
    gpt5: 'openai_gpt',
    gpt_4_1: 'openai_gpt',
    openai_gpt5: 'openai_gpt',
    o1: 'openai_reasoning',
    o3: 'openai_reasoning',
    o4_mini: 'openai_reasoning',
    openai_o3: 'openai_reasoning',
    deepseek: 'deepseek_r1',
    r1: 'deepseek_r1',
  };

  function resolveArchitectureId(archId) {
    if (!archId || typeof archId !== 'string') return 'standard_5pillar';
    const key = archId.trim().toLowerCase();
    if (Object.prototype.hasOwnProperty.call(PROMPT_ARCHITECTURES, key)) {
      return key;
    }
    if (Object.prototype.hasOwnProperty.call(LEGACY_ARCHITECTURE_ALIASES, key)) {
      return LEGACY_ARCHITECTURE_ALIASES[key];
    }
    return 'standard_5pillar';
  }

  function getAllArchitectures() {
    return Object.values(PROMPT_ARCHITECTURES);
  }

  // ==========================================================================
  // 4. ARCHITECTURE COMPILER / RENDERER (27 Architectures x 3 Formats)
  // ==========================================================================
  function indentLines(text, spaces) {
    const pad = ' '.repeat(spaces || 2);
    return String(text || '')
      .split('\n')
      .map((line) => (line.trim() ? pad + line : ''))
      .join('\n');
  }

  // O(N) CoT & <thinking> directive stripper for reasoning models (o3/o4-mini, DeepSeek-R1)
  const COT_BLOCK_TAGS = ['thinking', 'scratchpad', 'chain_of_thought'];
  const COT_LINE_PATTERNS = [
    /^\s*(?:\*{0,2})?(?:Protokol Penalaran|Reasoning Protocol)(?:\*{0,2})?\s*:[^\n]*$/gim,
    /\b(?:let['’]?s\s+)?think\s+step[-\s]by[-\s]step\b[^.\n]{0,160}\.?/gi,
    /\breason\s+step[-\s]by[-\s]step\b[^.\n]{0,160}\.?/gi,
    /\bchain[-\s]of[-\s]thought\b(?:\s*\(cot\))?[^.\n]{0,160}\.?/gi,
    /\bstep[-\s]by[-\s]step\s+reasoning\b[^.\n]{0,160}\.?/gi,
    /\bshow\s+your\s+(?:step[-\s]by[-\s]step\s+)?(?:reasoning|thinking|work|thought\s+process)\b[^.\n]{0,160}\.?/gi,
    /\bexplain\s+your\s+(?:internal\s+)?(?:reasoning|thinking|thought\s+process)\b[^.\n]{0,160}\.?/gi,
    /\buse\s+<thinking>\s+tags?(?:\s+to\s+reason)?[^.\n]{0,160}\.?/gi,
    /\b(?:berpikir(?:lah)?|pikirkan|uraikan\s+alur\s+penalaran)\s+(?:secara\s+sistematis\s+)?langkah\s+demi\s+langkah\b[^.\n]{0,160}\.?/gi,
    /\btunjukkan\s+(?:proses|langkah)\s+berpikir(?:\s+anda)?\b[^.\n]{0,160}\.?/gi,
  ];

  function stripCotDirectives(text) {
    if (typeof text !== 'string' || !text) return '';
    let out = text;
    let lower = out.toLowerCase();
    for (let t = 0; t < COT_BLOCK_TAGS.length; t += 1) {
      const tag = COT_BLOCK_TAGS[t];
      const closeTag = `</${tag}>`;
      if (lower.includes(closeTag)) {
        out = out.replace(new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}>`, 'gi'), '');
        lower = out.toLowerCase();
      }
    }
    for (let i = 0; i < COT_LINE_PATTERNS.length; i += 1) {
      out = out.replace(COT_LINE_PATTERNS[i], '');
    }
    return out
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  function normalizeBlocks(blocks) {
    const b = blocks && typeof blocks === 'object' ? blocks : {};
    const outVal = b.outputSchema || b.outputFormat || b.output || b.format || '';
    return {
      role: String(b.role || b.persona || '').trim(),
      context: String(b.context || '').trim(),
      instructions: String(b.instructions || b.task || '').trim(),
      constraints: String(b.constraints || '').trim(),
      outputSchema: String(outVal).trim(),
    };
  }

  function hasAnyBlock(nb) {
    return Boolean(nb.role || nb.context || nb.instructions || nb.constraints || nb.outputSchema);
  }

  function formatSections(sections, formatMode, xmlRoot, xmlAttrs, plainSep) {
    const nonEmpty = sections.filter((s) => s && String(s.body || '').trim().length > 0);
    if (formatMode === 'xml') {
      const openTag = xmlAttrs ? `<${xmlRoot} ${xmlAttrs}>` : `<${xmlRoot}>`;
      const lines = [openTag];
      for (let i = 0; i < nonEmpty.length; i += 1) {
        const sec = nonEmpty[i];
        lines.push(`  <${sec.tag}>\n${indentLines(sec.body, 4)}\n  </${sec.tag}>`);
      }
      lines.push(`</${xmlRoot}>`);
      return lines.join('\n');
    }
    if (formatMode === 'plain') {
      return nonEmpty
        .map((sec) => `${sec.plain}\n${sec.body}`)
        .join(plainSep || '\n\n---\n\n');
    }
    return nonEmpty
      .map((sec) => `${sec.md}\n${sec.body}`)
      .join('\n\n');
  }

  function detectVisualAspectRatio(nb, rawInput) {
    const combined = `${rawInput || ''} ${nb.context} ${nb.instructions} ${nb.outputSchema}`.slice(0, 4000);
    const explicitAr = combined.match(/--ar\s+(\d{1,2}:\d{1,2})/i);
    if (explicitAr && explicitAr[1]) return explicitAr[1];
    const ratioMatch = combined.match(/\b(16:9|9:16|1:1|4:5|5:4|3:2|2:3|4:3|3:4|21:9)\b/);
    if (ratioMatch && ratioMatch[1]) return ratioMatch[1];
    if (/\b(?:tiktok|reels|shorts|story|stories|vertical|portrait)\b/i.test(combined)) return '9:16';
    if (/\b(?:instagram\s+feed|square|avatar|icon|logo)\b/i.test(combined)) return '1:1';
    return '16:9';
  }

  function renderStandard5Pillar(nb, fmt, lang, reasoningDirective) {
    const anyContent = hasAnyBlock(nb);
    const instParts = [];
    if (nb.instructions) instParts.push(nb.instructions);
    if (reasoningDirective && anyContent) {
      if (fmt === 'markdown') {
        const label = lang === 'id' ? '**Protokol Penalaran:**' : '**Reasoning Protocol:**';
        instParts.push(`\n${label} ${reasoningDirective}`);
      } else {
        const label = lang === 'id' ? 'Protokol Penalaran:' : 'Reasoning Protocol:';
        instParts.push(`${label} ${reasoningDirective}`);
      }
    }
    const instJoiner = fmt === 'markdown' ? '\n' : '\n\n';
    const instBody = instParts.join(instJoiner);

    const sections = [
      { md: '## 1. Role & Expertise', tag: 'role', plain: 'ROLE & EXPERTISE:', body: nb.role },
      { md: '## 2. Context & Objective', tag: 'context', plain: 'CONTEXT & OBJECTIVE:', body: nb.context },
      { md: '## 3. Step-by-Step Instructions', tag: 'instructions', plain: 'STEP-BY-STEP INSTRUCTIONS:', body: instBody },
      { md: '## 4. Negative Constraints & Guardrails', tag: 'constraints', plain: 'CONSTRAINTS & GUARDRAILS:', body: nb.constraints },
      { md: '## 5. Output Schema & Verification', tag: 'output_schema', plain: 'OUTPUT SCHEMA & VERIFICATION:', body: nb.outputSchema },
    ];
    return formatSections(sections, fmt, 'master_prompt', '', '\n\n---\n\n');
  }

  function extractContextField(contextText, labels) {
    if (!contextText) return '';
    const lines = String(contextText).split(/\r?\n/);
    for (let i = 0; i < lines.length; i += 1) {
      const stripped = lines[i].trim();
      const low = stripped.toLowerCase();
      for (let j = 0; j < labels.length; j += 1) {
        const prefix = `${labels[j].toLowerCase()}:`;
        if (low.startsWith(prefix)) {
          const val = stripped.slice(prefix.length).trim().replace(/\.+$/, '');
          if (val) return val;
        }
      }
    }
    return '';
  }

  function renderArchitecturePrompt(archId, blocks, formatMode, options) {
    const opts = options && typeof options === 'object' ? options : {};
    const rawBlocks = blocks && typeof blocks === 'object' ? blocks : {};
    const resolvedId = resolveArchitectureId(archId);
    const arch = PROMPT_ARCHITECTURES[resolvedId];
    const fmt = ['markdown', 'xml', 'plain'].includes(String(formatMode || '').trim().toLowerCase())
      ? String(formatMode).trim().toLowerCase()
      : 'markdown';
    const lang = opts.lang === 'en' ? 'en' : 'id';
    const isId = lang === 'id';
    const nb = normalizeBlocks(blocks);

    // Exact legacy path for standard_5pillar
    if (resolvedId === 'standard_5pillar') {
      return renderStandard5Pillar(nb, fmt, lang, opts.reasoningDirective || '');
    }

    if (!hasAnyBlock(nb)) {
      return fmt === 'xml' ? `<prompt architecture="${resolvedId}">\n</prompt>` : '';
    }

    const userAudience = String(
      opts.audience || rawBlocks.audience || extractContextField(nb.context, ['Target Audience', 'Audiens Target']) || ''
    ).trim();
    const userTone = String(
      opts.tone || rawBlocks.tone || extractContextField(nb.context, ['Communication Tone', 'Nada Komunikasi']) || ''
    ).trim();

    // Apply reasoningPolicy
    const policy = arch.reasoningPolicy || 'standard';
    const effectiveDirective = policy === 'standard' ? String(opts.reasoningDirective || '').trim() : '';
    const isStripCot = policy === 'strip_cot';
    const roleVal = isStripCot ? stripCotDirectives(nb.role) : nb.role;
    const ctxVal = isStripCot ? stripCotDirectives(nb.context) : nb.context;
    const instVal = isStripCot ? stripCotDirectives(nb.instructions) : nb.instructions;
    const conVal = isStripCot ? stripCotDirectives(nb.constraints) : nb.constraints;
    const outVal = isStripCot ? stripCotDirectives(nb.outputSchema) : nb.outputSchema;

    const appendDirective = (baseText) => {
      if (!effectiveDirective) return baseText;
      const prefix = isId ? 'Protokol Penalaran:' : 'Reasoning Protocol:';
      return baseText ? `${baseText}\n\n${prefix} ${effectiveDirective}` : `${prefix} ${effectiveDirective}`;
    };

    switch (resolvedId) {
      case 'claude_sonnet_4_6': {
        const constraintsWithRationale = [
          conVal,
          isId
            ? '- Terapkan batasan di atas secara tenang dan berbasis alasan tanpa basa-basi.'
            : '- Apply each constraint with calm clarity and rationale; rely on clean XML boundaries.',
        ].filter(Boolean).join('\n');
        const successCriteria = isId
          ? 'Pastikan setiap klaim berakar pada <context>, seluruh batasan dipatuhi, dan keluaran sesuai <output_format>.'
          : 'Verify every claim is grounded in <context>, constraints are honored, and output matches <output_format>.';
        return formatSections(
          [
            { md: '## Context (Grounding First)', tag: 'context', plain: 'CONTEXT (GROUNDING FIRST):', body: ctxVal },
            { md: '## Role', tag: 'role', plain: 'ROLE:', body: roleVal },
            { md: '## Explicit Instructions', tag: 'instructions', plain: 'EXPLICIT INSTRUCTIONS:', body: instVal },
            { md: '## Constraints & Rationale', tag: 'constraints', plain: 'CONSTRAINTS & RATIONALE:', body: constraintsWithRationale },
            { md: '## Output Format', tag: 'output_format', plain: 'OUTPUT FORMAT:', body: outVal },
            { md: '## Success Criteria', tag: 'success_criteria', plain: 'SUCCESS CRITERIA:', body: successCriteria },
          ],
          fmt,
          'claude_sonnet_prompt',
          'architecture="claude_sonnet_4_6" caching_prefix="context-first"',
          '\n\n---\n\n'
        );
      }

      case 'claude_opus_4_6': {
        const adaptiveSynth = isId
          ? 'Gunakan adaptive thinking (effort="high"): bedah asumsi kunci, bandingkan trade-off utama, dan antisipasi mode kegagalan sebelum menyusun solusi final.'
          : 'Use native adaptive thinking (effort="high"): weigh key trade-offs, surface hidden assumptions, and anticipate failure modes before finalizing.';
        const selfCritique = isId
          ? 'Audit draf secara mandiri untuk konsistensi logika, trade-off tersisa, dan kepatuhan Output Contract sebelum dikirim.'
          : 'Run a quick self-critique pass for logical consistency, grounding accuracy, and Output Contract compliance before finalizing.';
        return formatSections(
          [
            { md: '## 1. Grounding Context', tag: 'grounding_context', plain: '1. GROUNDING CONTEXT:', body: ctxVal },
            { md: '## 2. Expert Identity', tag: 'expert_identity', plain: '2. EXPERT IDENTITY:', body: roleVal },
            { md: '## 3. Adaptive Deep Synthesis Protocol', tag: 'adaptive_synthesis_protocol', plain: '3. ADAPTIVE DEEP SYNTHESIS PROTOCOL:', body: adaptiveSynth },
            { md: '## 4. Execution Objective', tag: 'execution_objective', plain: '4. EXECUTION OBJECTIVE:', body: instVal },
            { md: '## 5. Boundary Guardrails', tag: 'boundary_guardrails', plain: '5. BOUNDARY GUARDRAILS:', body: conVal },
            { md: '## 6. Output Contract', tag: 'output_contract', plain: '6. OUTPUT CONTRACT:', body: outVal },
            { md: '## 7. Self-Critique Gate', tag: 'self_critique_gate', plain: '7. SELF-CRITIQUE GATE:', body: selfCritique },
          ],
          fmt,
          'claude_opus_prompt',
          'architecture="claude_opus_4_6" effort="high"',
          '\n\n---\n\n'
        );
      }

      case 'claude_fable_5_2': {
        const contextWhy = [
          ctxVal,
          roleVal ? `${isId ? 'Perspektif Kepemilikan:' : 'Ownership Lens:'} ${roleVal}` : '',
        ].filter(Boolean).join('\n\n');
        const ownershipContract = isId
          ? '- Kepemilikan Penuh: Ambil tanggung jawab end-to-end atas hasil akhir secara mandiri.\n- Anti Early-Stop: Lanjutkan hingga seluruh Definition of Done terpenuhi tanpa berhenti prematur.'
          : '- Full Outcome Ownership: Take end-to-end responsibility for the outcome without stalling.\n- Anti Early-Stop Rule: Persist through intermediate obstacles until the full Definition of Done is satisfied.';
        const verifyGate = isId
          ? 'Verifikasi hasil end-to-end (uji, invarian, dan edge cases) secara empiris sebelum menutup tugas.'
          : 'Empirically verify the end-to-end outcome (tests, invariants, edge cases) before concluding.';
        return formatSections(
          [
            { md: '## 1. Context & Rationale (The Why)', tag: 'context_and_why', plain: '1. CONTEXT & RATIONALE (THE WHY):', body: contextWhy },
            { md: '## 2. Objective & Definition of Done', tag: 'objective_definition_of_done', plain: '2. OBJECTIVE & DEFINITION OF DONE:', body: instVal },
            { md: '## 3. Ownership & Autonomy Contract', tag: 'ownership_and_autonomy', plain: '3. OWNERSHIP & AUTONOMY CONTRACT:', body: ownershipContract },
            { md: '## 4. Scope Boundaries (Principle-Based)', tag: 'scope_boundaries', plain: '4. SCOPE BOUNDARIES (PRINCIPLE-BASED):', body: conVal },
            { md: '## 5. Verification Gate', tag: 'verification_gate', plain: '5. VERIFICATION GATE:', body: verifyGate },
            { md: '## 6. Deliverable Contract', tag: 'deliverable_contract', plain: '6. DELIVERABLE CONTRACT:', body: outVal },
          ],
          fmt,
          'claude_fable_harness',
          'architecture="claude_fable_5_2" effort="high" mode="long-horizon"',
          '\n\n---\n\n'
        );
      }

      case 'gemini_4_neon': {
        const neonTask = [
          isId
            ? 'Berdasarkan konteks di atas secara ketat, jalankan tugas imperatif berikut (thinking_level="high"):'
            : 'Based strictly on the grounding context above, execute the following imperative task (thinking_level="high"):',
          appendDirective(instVal),
        ].filter(Boolean).join('\n');
        const groundingRules = [
          conVal,
          isId
            ? '- Aturan Grounding: Jadikan Bagian 1 sebagai referensi utama; nyatakan data yang belum tersedia secara eksplisit.'
            : '- Grounding Rule: Anchor every claim in Section 1 context and flag missing facts explicitly.',
        ].filter(Boolean).join('\n');
        return formatSections(
          [
            { md: '## 1. Grounding Context (1M Cache Prefix)', tag: 'grounding_context', plain: '1. GROUNDING CONTEXT (1M CACHE PREFIX):', body: ctxVal },
            { md: '## 2. System Persona & Scope', tag: 'system_persona', plain: '2. SYSTEM PERSONA & SCOPE:', body: roleVal },
            { md: '## 3. Direct Imperative Task', tag: 'direct_task', plain: '3. DIRECT IMPERATIVE TASK:', body: neonTask },
            { md: '## 4. Grounding & Anti-Hallucination Rules', tag: 'grounding_rules', plain: '4. GROUNDING & ANTI-HALLUCINATION RULES:', body: groundingRules },
            { md: '## 5. Deterministic Output Schema', tag: 'output_schema', plain: '5. DETERMINISTIC OUTPUT SCHEMA:', body: outVal },
          ],
          fmt,
          'gemini_4_prompt',
          'model="gemini-4-neon" thinking_level="high" cache_order="context-first"',
          '\n\n---\n\n'
        );
      }

      case 'gemini_4_carbon': {
        const deepVerify = isId
          ? 'Protokol Verifikasi Mendalam (thinking_level="high"): Cek dependensi lintas komponen, evaluasi trade-off arsitektur, dan audit risiko kegagalan sebelum finalisasi.'
          : 'Deep Verification Protocol (thinking_level="high"): Cross-check system dependencies, weigh architectural trade-offs, and audit failure modes before finalizing.';
        return formatSections(
          [
            { md: '## 1. Static Reference & System Context (1M Cache Prefix)', tag: 'static_context', plain: '1. STATIC REFERENCE & SYSTEM CONTEXT (1M CACHE PREFIX):', body: ctxVal },
            { md: '## 2. Frontier Architect Identity', tag: 'architect_identity', plain: '2. FRONTIER ARCHITECT IDENTITY:', body: roleVal },
            { md: '## 3. Long-Horizon Architectural Objective', tag: 'architectural_objective', plain: '3. LONG-HORIZON ARCHITECTURAL OBJECTIVE:', body: instVal },
            { md: '## 4. Deep Verification, Trade-offs & Risk Analysis', tag: 'deep_verification_protocol', plain: '4. DEEP VERIFICATION, TRADE-OFFS & RISK ANALYSIS:', body: deepVerify },
            { md: '## 5. Hard Invariants', tag: 'hard_invariants', plain: '5. HARD INVARIANTS:', body: conVal },
            { md: '## 6. Complete Deliverable Specification', tag: 'deliverable_spec', plain: '6. COMPLETE DELIVERABLE SPECIFICATION:', body: outVal },
          ],
          fmt,
          'gemini_4_prompt',
          'model="gemini-4-carbon" thinking_level="high" decode_mode="long-horizon"',
          '\n\n---\n\n'
        );
      }

      case 'gemini_4_argon': {
        const complianceGuard = [
          conVal,
          isId
            ? '- Tata Kelola & Audit: Pisahkan bukti terverifikasi dari asumsi dan tandai batas eskalasi secara jelas.'
            : '- Governance Rule: Anchor conclusions in Section 1 evidence; separate assumptions and escalation boundaries clearly.',
        ].filter(Boolean).join('\n');
        return formatSections(
          [
            { md: '## 1. Enterprise Domain Context & Evidence', tag: 'enterprise_context', plain: '1. ENTERPRISE DOMAIN CONTEXT & EVIDENCE:', body: ctxVal },
            { md: '## 2. Domain Authority & Governance Role', tag: 'governance_role', plain: '2. DOMAIN AUTHORITY & GOVERNANCE ROLE:', body: roleVal },
            { md: '## 3. Structured Analytical Workflow', tag: 'analytical_workflow', plain: '3. STRUCTURED ANALYTICAL WORKFLOW:', body: appendDirective(instVal) },
            { md: '## 4. Governance, Audit & Compliance Guardrails', tag: 'compliance_guardrails', plain: '4. GOVERNANCE, AUDIT & COMPLIANCE GUARDRAILS:', body: complianceGuard },
            { md: '## 5. Executive & Structured Output Contract', tag: 'output_contract', plain: '5. EXECUTIVE & STRUCTURED OUTPUT CONTRACT:', body: outVal },
          ],
          fmt,
          'gemini_4_prompt',
          'model="gemini-4-argon" thinking_level="high" profile="enterprise"',
          '\n\n---\n\n'
        );
      }

      case 'gemini_4_hydrogen': {
        const rolePrefix = isId ? 'Peran:' : 'Role:';
        const inputCtx = [ctxVal, roleVal ? `${rolePrefix} ${roleVal}` : ''].filter(Boolean).join('\n');
        const execRules = [
          conVal,
          isId
            ? '- Mode Eksekusi Cepat (thinking_level="low"): Eksekusi langsung tanpa komentar panjang.'
            : '- Fast Imperative Mode (thinking_level="low"): Execute directly without lengthy commentary.',
        ].filter(Boolean).join('\n');
        return formatSections(
          [
            { md: '### TARGET ACTION', tag: 'target_action', plain: 'TARGET ACTION:', body: instVal },
            { md: '### INPUT CONTEXT', tag: 'input_context', plain: 'INPUT CONTEXT:', body: inputCtx },
            { md: '### EXECUTION RULES', tag: 'execution_rules', plain: 'EXECUTION RULES:', body: execRules },
            { md: '### EXACT OUTPUT', tag: 'exact_output', plain: 'EXACT OUTPUT:', body: outVal },
          ],
          fmt,
          'gemini_4_executor',
          'model="gemini-4-hydrogen" thinking_level="low" mode="fast-execution"',
          '\n\n'
        );
      }

      case 'antigravity_agent': {
        const mcpPolicy = isId
          ? 'Topologi: Orchestrator (Gemini 4 Neon/Carbon/Argon) -> Parallel Executor (Gemini 4 Hydrogen).\nKebijakan Tool/MCP: Periksa ground truth via tool terverifikasi sebelum mutasi; batasi retry dan eskalasi jika buntu.'
          : 'Topology: Orchestrator (Gemini 4 Neon/Carbon/Argon) -> Parallel Executor (Gemini 4 Hydrogen).\nTool & MCP Policy: Inspect ground truth via verified tools before mutating; enforce bounded retries and clean escalation.';
        const execLoop = [
          'Execution Loop: Plan -> Execute -> Observe -> Verify',
          appendDirective(instVal),
        ].filter(Boolean).join('\n\n');
        const surgicalGuardrails = [
          conVal,
          isId
            ? '- Surgical Scope: Modifikasi hanya berkas dalam cakupan kontrak tanpa refactor tak diminta.'
            : '- Surgical Scope: Modify only files within explicit contract scope; avoid unrequested refactors.',
        ].filter(Boolean).join('\n');
        const verifyGate = isId
          ? 'Verification Gate: Konfirmasi setiap kriteria penerimaan dan bukti uji nyata sebelum menyatakan tugas selesai.'
          : 'Verification Gate: Confirm every acceptance criterion with concrete output evidence before reporting completion.';
        return formatSections(
          [
            { md: '## Agent Identity (Orchestrator-Executor)', tag: 'agent_identity', plain: 'AGENT IDENTITY (ORCHESTRATOR-EXECUTOR):', body: roleVal },
            { md: '## Workspace Context', tag: 'workspace_context', plain: 'WORKSPACE CONTEXT:', body: ctxVal },
            { md: '## Tool & MCP Policy', tag: 'tool_mcp_policy', plain: 'TOOL & MCP POLICY:', body: mcpPolicy },
            { md: '## Execution Loop (Plan -> Execute -> Observe -> Verify)', tag: 'execution_loop', plain: 'EXECUTION LOOP (Plan -> Execute -> Observe -> Verify):', body: execLoop },
            { md: '## Surgical Scope Guardrails', tag: 'guardrails', plain: 'SURGICAL SCOPE GUARDRAILS:', body: surgicalGuardrails },
            { md: '## Verification Gate', tag: 'verification_gate', plain: 'VERIFICATION GATE:', body: verifyGate },
            { md: '## Output Contract', tag: 'output_contract', plain: 'OUTPUT CONTRACT:', body: outVal },
          ],
          fmt,
          'antigravity_agent',
          'architecture="antigravity_agent" topology="orchestrator-executor"',
          '\n\n---\n\n'
        );
      }

      case 'openai_gpt': {
        const reminder = isId
          ? 'Pengingat Eksekusi: Ikuti # Instructions secara literal, patuhi # Constraints tanpa terkecuali, dan cocokkan # Output Format secara persis.'
          : 'Persistence Reminder: Follow # Instructions literally, obey # Constraints without omission, and match # Output Format exactly.';
        return formatSections(
          [
            { md: '# Role and Objective', tag: 'role_and_objective', plain: 'ROLE AND OBJECTIVE:', body: roleVal },
            { md: '# Instructions', tag: 'instructions', plain: 'INSTRUCTIONS:', body: appendDirective(instVal) },
            { md: '# Reference Context', tag: 'reference_context', plain: 'REFERENCE CONTEXT:', body: ctxVal },
            { md: '# Constraints', tag: 'constraints', plain: 'CONSTRAINTS:', body: conVal },
            { md: '# Output Format', tag: 'output_format', plain: 'OUTPUT FORMAT:', body: outVal },
            { md: '# Final Persistence Reminder', tag: 'final_persistence_reminder', plain: 'FINAL PERSISTENCE REMINDER:', body: reminder },
          ],
          fmt,
          'openai_gpt_spec',
          'architecture="openai_gpt"',
          '\n\n---\n\n'
        );
      }

      case 'openai_reasoning': {
        // Goal-first declarative spec, CoT + <thinking> strictly stripped across ALL 5 pillars!
        return formatSections(
          [
            { md: '# Objective & Context', tag: 'objective_context', plain: 'OBJECTIVE & CONTEXT:', body: ctxVal },
            { md: '# Expert Lens', tag: 'expert_lens', plain: 'EXPERT LENS:', body: roleVal },
            { md: '# Requirements & Specification', tag: 'requirements_specification', plain: 'REQUIREMENTS & SPECIFICATION:', body: instVal },
            { md: '# Hard Constraints', tag: 'hard_constraints', plain: 'HARD CONSTRAINTS:', body: conVal },
            { md: '# Acceptance Criteria', tag: 'acceptance_criteria', plain: 'ACCEPTANCE CRITERIA:', body: outVal },
          ],
          fmt,
          'reasoning_spec',
          'architecture="openai_reasoning" cot="stripped"',
          '\n\n---\n\n'
        );
      }

      case 'deepseek_r1': {
        // Direct zero-shot user-turn layout, CoT + <thinking> strictly stripped across ALL 5 pillars!
        const objCtx = [roleVal, ctxVal].filter(Boolean).join('\n');
        const r1Con = [
          conVal,
          isId
            ? '- Kebijakan Zero-Shot Direct User-Turn (rekomendasi temp=0.6): jawab langsung tanpa system prompt terpisah.'
            : '- Zero-Shot Direct User-Turn Policy (recommended temp=0.6): answer directly without few-shot padding.',
        ].filter(Boolean).join('\n');
        return formatSections(
          [
            { md: '### OBJECTIVE & CONTEXT', tag: 'objective_and_context', plain: 'OBJECTIVE & CONTEXT:', body: objCtx },
            { md: '### TASK SPECIFICATION', tag: 'task_specification', plain: 'TASK SPECIFICATION:', body: instVal },
            { md: '### CONSTRAINTS', tag: 'constraints', plain: 'CONSTRAINTS:', body: r1Con },
            { md: '### OUTPUT FORMAT', tag: 'output_format', plain: 'OUTPUT FORMAT:', body: outVal },
          ],
          fmt,
          'deepseek_r1_prompt',
          'architecture="deepseek_r1" cot="stripped" mode="zero-shot-user-turn"',
          '\n\n'
        );
      }

      case 'coding_agent': {
        const surgicalPlan = [
          isId
            ? 'Alur Kerja: Baca file target -> Terapkan diff minimal -> Verifikasi dengan tes otomatis.'
            : 'Workflow: Read target files -> Apply minimal surgical diff -> Verify with automated tests.',
          appendDirective(instVal),
        ].filter(Boolean).join('\n\n');
        const verifyDeliverables = [
          outVal,
          isId
            ? '- Sertakan perintah verifikasi (test/lint/build) yang dapat dijalankan langsung.'
            : '- Include concrete verification commands (test/lint/build) ready to execute.',
        ].filter(Boolean).join('\n');
        return formatSections(
          [
            { md: '## Role & Standards', tag: 'role_standards', plain: 'ROLE & STANDARDS:', body: roleVal },
            { md: '## Codebase Context & Invariants', tag: 'codebase_context', plain: 'CODEBASE CONTEXT & INVARIANTS:', body: ctxVal },
            { md: '## Surgical Plan (Read -> Edit -> Verify)', tag: 'surgical_plan', plain: 'SURGICAL PLAN (Read -> Edit -> Verify):', body: surgicalPlan },
            { md: '## Engineering Guardrails', tag: 'engineering_guardrails', plain: 'ENGINEERING GUARDRAILS:', body: conVal },
            { md: '## Verification Commands & Deliverables', tag: 'verification_deliverables', plain: 'VERIFICATION COMMANDS & DELIVERABLES:', body: verifyDeliverables },
          ],
          fmt,
          'coding_agent_spec',
          'architecture="coding_agent"',
          '\n\n---\n\n'
        );
      }

      case 'local_small_llm': {
        return formatSections(
          [
            { md: '### ROLE', tag: 'role', plain: 'ROLE:', body: roleVal },
            { md: '### GOAL', tag: 'goal', plain: 'GOAL:', body: ctxVal },
            { md: '### STEPS', tag: 'steps', plain: 'STEPS:', body: instVal },
            { md: '### RULES (DO NOT)', tag: 'rules', plain: 'RULES (DO NOT):', body: conVal },
            { md: '### OUTPUT TEMPLATE', tag: 'output_template', plain: 'OUTPUT TEMPLATE:', body: outVal },
          ],
          fmt,
          'compact_prompt',
          'architecture="local_small_llm"',
          '\n\n'
        );
      }

      case 'costar': {
        const styleVal = nb.role || (isId
          ? 'Gaya pakar yang terstruktur, lugas, dan langsung ke inti.'
          : 'Direct, structured, high-signal specialist style.');
        const toneVal = userTone || (isId
          ? 'Jelas, langsung ke inti, berbasis bukti, tanpa basa-basi.'
          : 'Clear, direct, evidence-backed, and concise.');
        const audienceVal = userAudience || (isId
          ? 'Pembaca dan pemangku kepentingan yang disebutkan pada Konteks.'
          : 'Stakeholders and readers defined in Context.');
        const responseVal = [nb.outputSchema, nb.constraints].filter(Boolean).join('\n\n');
        return formatSections(
          [
            { md: '## C — Context', tag: 'context', plain: 'C — CONTEXT:', body: nb.context },
            { md: '## O — Objective', tag: 'objective', plain: 'O — OBJECTIVE:', body: appendDirective(nb.instructions) },
            { md: '## S — Style', tag: 'style', plain: 'S — STYLE:', body: styleVal },
            { md: '## T — Tone', tag: 'tone', plain: 'T — TONE:', body: toneVal },
            { md: '## A — Audience', tag: 'audience', plain: 'A — AUDIENCE:', body: audienceVal },
            { md: '## R — Response Format & Constraints', tag: 'response', plain: 'R — RESPONSE FORMAT & CONSTRAINTS:', body: responseVal },
          ],
          fmt,
          'costar_prompt',
          'architecture="costar"',
          '\n\n---\n\n'
        );
      }

      case 'risen': {
        return formatSections(
          [
            { md: '## R — Role', tag: 'role', plain: 'R — ROLE:', body: nb.role },
            { md: '## I — Instructions', tag: 'instructions', plain: 'I — INSTRUCTIONS:', body: nb.context },
            { md: '## S — Steps', tag: 'steps', plain: 'S — STEPS:', body: appendDirective(nb.instructions) },
            { md: '## E — End Goal', tag: 'end_goal', plain: 'E — END GOAL:', body: nb.outputSchema },
            { md: '## N — Narrowing', tag: 'narrowing', plain: 'N — NARROWING:', body: nb.constraints },
          ],
          fmt,
          'risen_prompt',
          'architecture="risen"',
          '\n\n---\n\n'
        );
      }

      case 'crispe': {
        const expText = [
          nb.outputSchema,
          isId
            ? '- Sertakan 2–3 alternatif pendekatan terurut beserta trade-off utamanya.'
            : '- Provide 2–3 ranked alternatives or validation experiments highlighting key trade-offs.',
        ].filter(Boolean).join('\n');
        return formatSections(
          [
            { md: '## CR — Capacity & Role', tag: 'capacity_role', plain: 'CR — CAPACITY & ROLE:', body: nb.role },
            { md: '## I — Insight', tag: 'insight', plain: 'I — INSIGHT:', body: nb.context },
            { md: '## S — Statement', tag: 'statement', plain: 'S — STATEMENT:', body: appendDirective(nb.instructions) },
            { md: '## P — Personality & Guardrails', tag: 'personality_guardrails', plain: 'P — PERSONALITY & GUARDRAILS:', body: nb.constraints },
            { md: '## E — Experiment', tag: 'experiment', plain: 'E — EXPERIMENT:', body: expText },
          ],
          fmt,
          'crispe_prompt',
          'architecture="crispe"',
          '\n\n---\n\n'
        );
      }

      case 'care_framework': {
        const ctxRole = [nb.role, nb.context].filter(Boolean).join('\n\n');
        const resCon = [nb.outputSchema, nb.constraints].filter(Boolean).join('\n\n');
        const examplePat = isId
          ? 'Sertakan 1 contoh konkret (input -> keluaran ideal) sebagai acuan presisi dan format.'
          : 'Include 1 concrete input -> ideal output example demonstrating expected precision and format.';
        return formatSections(
          [
            { md: '## C — Context & Role', tag: 'context_role', plain: 'C — CONTEXT & ROLE:', body: ctxRole },
            { md: '## A — Action', tag: 'action', plain: 'A — ACTION:', body: appendDirective(nb.instructions) },
            { md: '## R — Result & Constraints', tag: 'result_constraints', plain: 'R — RESULT & CONSTRAINTS:', body: resCon },
            { md: '## E — Example / Calibration Pattern', tag: 'example_pattern', plain: 'E — EXAMPLE / CALIBRATION PATTERN:', body: examplePat },
          ],
          fmt,
          'care_prompt',
          'architecture="care_framework"',
          '\n\n---\n\n'
        );
      }

      case 'rtf_compact': {
        const taskCompact = [nb.context, nb.instructions].filter(Boolean).join('\n');
        const formatCompact = [nb.outputSchema, nb.constraints].filter(Boolean).join('\n');
        return formatSections(
          [
            { md: '### ROLE', tag: 'role', plain: 'ROLE:', body: nb.role },
            { md: '### TASK', tag: 'task', plain: 'TASK:', body: taskCompact },
            { md: '### FORMAT', tag: 'format', plain: 'FORMAT:', body: formatCompact },
          ],
          fmt,
          'rtf_prompt',
          'architecture="rtf_compact"',
          '\n\n'
        );
      }

      case 'structured_json_api': {
        const jsonGuardrails = [
          nb.constraints,
          isId
            ? '- Keluarkan hanya JSON mentah valid RFC 8259: tanpa blok markdown, komentar, atau teks di luar objek JSON.'
            : '- Emit RFC 8259 valid raw JSON only: no markdown code fences, comments, trailing commas, or prose outside the JSON object.',
        ].filter(Boolean).join('\n');
        return formatSections(
          [
            { md: '## System Role', tag: 'system_role', plain: 'SYSTEM ROLE:', body: nb.role },
            { md: '## Input Context', tag: 'input_context', plain: 'INPUT CONTEXT:', body: nb.context },
            { md: '## Transformation Rules', tag: 'transformation_rules', plain: 'TRANSFORMATION RULES:', body: nb.instructions },
            { md: '## Strict JSON Guardrails', tag: 'strict_json_guardrails', plain: 'STRICT JSON GUARDRAILS:', body: jsonGuardrails },
            { md: '## Target JSON Output Schema', tag: 'target_json_schema', plain: 'TARGET JSON OUTPUT SCHEMA:', body: nb.outputSchema },
          ],
          fmt,
          'json_api_contract',
          'architecture="structured_json_api"',
          '\n\n---\n\n'
        );
      }

      case 'react_mcp': {
        const reactLoop = [
          isId
            ? 'Siklus: Thought -> Action -> Observation -> Reflection (max_iterations=8). Berhenti segera setelah verifikasi lulus.'
            : 'Cycle: Thought -> Action -> Observation -> Reflection (max_iterations=8). Stop early once verification passes.',
          appendDirective(nb.instructions),
        ].filter(Boolean).join('\n\n');
        const toolGuard = [
          nb.constraints,
          isId
            ? '- Patuhi batas max_iterations=8; berhenti bila lulus atau eskalasi bila terblokir.'
            : '- Enforce max_iterations=8; stop early once verification passes or escalate cleanly if blocked.',
        ].filter(Boolean).join('\n');
        return formatSections(
          [
            { md: '## Persona', tag: 'persona', plain: 'PERSONA:', body: nb.role },
            { md: '## Mission', tag: 'mission', plain: 'MISSION:', body: nb.context },
            { md: '## ReAct Protocol (Thought -> Action -> Observation -> Reflection)', tag: 'react_protocol', plain: 'REACT PROTOCOL:', body: reactLoop },
            { md: '## Tool Guardrails', tag: 'tool_guardrails', plain: 'TOOL GUARDRAILS:', body: toolGuard },
            { md: '## Final Answer Contract', tag: 'final_answer_contract', plain: 'FINAL ANSWER CONTRACT:', body: nb.outputSchema },
          ],
          fmt,
          'react_mcp_agent',
          'architecture="react_mcp" max_iterations="8"',
          '\n\n---\n\n'
        );
      }

      case 'tot_research': {
        const totProto = [
          isId
            ? 'Protokol: (A) Bangkitkan 3 cabang kandidat -> (B) Nilai bukti & kelayakan tiap cabang -> (C) Pangkas cabang lemah -> (D) Sintesiskan kesimpulan terbaik.'
            : 'Protocol: (A) Generate 3 candidate branches -> (B) Score rigor & evidence -> (C) Prune weak paths -> (D) Synthesize the winning conclusion.',
          appendDirective(nb.instructions),
        ].filter(Boolean).join('\n\n');
        return formatSections(
          [
            { md: '## Research Authority', tag: 'research_authority', plain: 'RESEARCH AUTHORITY:', body: nb.role },
            { md: '## Problem Space', tag: 'problem_space', plain: 'PROBLEM SPACE:', body: nb.context },
            { md: '## Tree-of-Thoughts Protocol', tag: 'tot_protocol', plain: 'TREE-OF-THOUGHTS PROTOCOL:', body: totProto },
            { md: '## Epistemic Guardrails', tag: 'epistemic_guardrails', plain: 'EPISTEMIC GUARDRAILS:', body: nb.constraints },
            { md: '## Research Deliverable', tag: 'research_deliverable', plain: 'RESEARCH DELIVERABLE:', body: nb.outputSchema },
          ],
          fmt,
          'tot_research_prompt',
          'architecture="tot_research" branches="3"',
          '\n\n---\n\n'
        );
      }

      case 'cove_audit': {
        const coveProto = [
          isId
            ? '4-Stage CoVe Protocol: (1) Draf awal -> (2) Pertanyaan verifikasi untuk klaim kunci -> (3) Cek fakta independen -> (4) Keluaran final hanya dari klaim terverifikasi.'
            : '4-Stage CoVe Protocol: (1) Baseline draft -> (2) Targeted verification questions -> (3) Independent fact-check -> (4) Emit only verified claims.',
          appendDirective(nb.instructions),
        ].filter(Boolean).join('\n\n');
        return formatSections(
          [
            { md: '## Auditor Role', tag: 'auditor_role', plain: 'AUDITOR ROLE:', body: nb.role },
            { md: '## Audit Context', tag: 'audit_context', plain: 'AUDIT CONTEXT:', body: nb.context },
            { md: '## 4-Stage CoVe Protocol', tag: 'cove_protocol', plain: '4-STAGE COVE PROTOCOL:', body: coveProto },
            { md: '## Zero-Hallucination Constraints', tag: 'zero_hallucination_constraints', plain: 'ZERO-HALLUCINATION CONSTRAINTS:', body: nb.constraints },
            { md: '## Audit Deliverable', tag: 'audit_deliverable', plain: 'AUDIT DELIVERABLE:', body: nb.outputSchema },
          ],
          fmt,
          'cove_audit_prompt',
          'architecture="cove_audit" stages="4"',
          '\n\n---\n\n'
        );
      }

      case 'red_team_audit': {
        const roe = [
          nb.constraints,
          isId
            ? '- Rules of Engagement: Evaluasi defensif dalam ruang lingkup sah; prioritaskan verifikasi aman dan remediasi konkret.'
            : '- Rules of Engagement: Strictly defensive evaluation within authorized scope; prioritize safe verification and concrete remediation.',
        ].filter(Boolean).join('\n');
        return formatSections(
          [
            { md: '## Red Team Persona', tag: 'red_team_persona', plain: 'RED TEAM PERSONA:', body: nb.role },
            { md: '## Target Scope', tag: 'target_scope', plain: 'TARGET SCOPE:', body: nb.context },
            { md: '## Adversarial Methodology', tag: 'adversarial_methodology', plain: 'ADVERSARIAL METHODOLOGY:', body: appendDirective(nb.instructions) },
            { md: '## Rules of Engagement', tag: 'rules_of_engagement', plain: 'RULES OF ENGAGEMENT:', body: roe },
            { md: '## Finding Report Schema', tag: 'finding_report_schema', plain: 'FINDING REPORT SCHEMA:', body: nb.outputSchema },
          ],
          fmt,
          'red_team_audit',
          'architecture="red_team_audit"',
          '\n\n---\n\n'
        );
      }

      case 'socratic_tutor': {
        const scaffold = [
          isId
            ? 'Aturan Scaffolding: Ajukan 1 pertanyaan diagnostik per tahap, validasi penalaran pembelajar, beri petunjuk bertahap, dan tahan jawaban penuh sebelum pembelajar mencoba.'
            : 'Scaffolding Rule: Ask one diagnostic question at a time, validate learner reasoning, offer progressive hints, and withhold full answers until the learner attempts.',
          appendDirective(nb.instructions),
        ].filter(Boolean).join('\n\n');
        return formatSections(
          [
            { md: '## Mentor Persona', tag: 'mentor_persona', plain: 'MENTOR PERSONA:', body: nb.role },
            { md: '## Learner Context', tag: 'learner_context', plain: 'LEARNER CONTEXT:', body: nb.context },
            { md: '## Socratic Scaffolding Protocol', tag: 'socratic_scaffolding', plain: 'SOCRATIC SCAFFOLDING PROTOCOL:', body: scaffold },
            { md: '## Pedagogical Guardrails', tag: 'pedagogical_guardrails', plain: 'PEDAGOGICAL GUARDRAILS:', body: nb.constraints },
            { md: '## Session Recap Format', tag: 'session_recap_format', plain: 'SESSION RECAP FORMAT:', body: nb.outputSchema },
          ],
          fmt,
          'socratic_tutor_prompt',
          'architecture="socratic_tutor"',
          '\n\n---\n\n'
        );
      }

      case 'visual_gen': {
        const ar = detectVisualAspectRatio(nb, opts.rawInput);
        const promptBody = [nb.context, nb.instructions, nb.role ? `Art Direction: ${nb.role}` : '']
          .filter(Boolean)
          .join('\n');
        const negBody = nb.constraints
          ? `${nb.constraints}\n--no blurry, distorted anatomy, extra fingers, watermark, lowres, oversaturated text artifacts`
          : '--no blurry, distorted anatomy, extra fingers, watermark, lowres, oversaturated text artifacts';
        const paramsBody = `--ar ${ar} --v 6.1 --style raw --stylize 150${nb.outputSchema ? `\n${nb.outputSchema}` : ''}`;
        return formatSections(
          [
            { md: '## PROMPT', tag: 'prompt', plain: 'PROMPT:', body: promptBody },
            { md: '## NEGATIVE PROMPT / --no', tag: 'negative_prompt', plain: 'NEGATIVE PROMPT / --no:', body: negBody },
            { md: '## PARAMETERS', tag: 'parameters', plain: 'PARAMETERS:', body: paramsBody },
          ],
          fmt,
          'visual_gen_prompt',
          `architecture="visual_gen" ar="${ar}"`,
          '\n\n'
        );
      }

      case 'data_sql_analytics': {
        const cteProto = [
          isId
            ? 'Protokol CTE-First: Tetapkan grain -> susun CTE dasar -> cegah NULL/fan-out -> sajikan proyeksi akhir + query rekonsiliasi.'
            : 'CTE-First Protocol: Define grain -> stage base CTEs -> guard NULL/fan-out -> emit final projection + reconciliation checks.',
          appendDirective(nb.instructions),
        ].filter(Boolean).join('\n\n');
        const sqlGuard = [
          nb.constraints,
          isId
            ? '- Hanya SQL read-only: DILARANG menulis DROP, DELETE, UPDATE, INSERT, TRUNCATE, atau ALTER.'
            : '- READ-ONLY SQL ONLY: Strictly forbid DROP, DELETE, UPDATE, INSERT, TRUNCATE, or ALTER statements.',
        ].filter(Boolean).join('\n');
        return formatSections(
          [
            { md: '## Analytics Engineer Role', tag: 'analytics_role', plain: 'ANALYTICS ENGINEER ROLE:', body: nb.role },
            { md: '## Business Question & Schema Context', tag: 'schema_context', plain: 'BUSINESS QUESTION & SCHEMA CONTEXT:', body: nb.context },
            { md: '## CTE-First Query Protocol', tag: 'cte_query_protocol', plain: 'CTE-FIRST QUERY PROTOCOL:', body: cteProto },
            { md: '## Read-Only SQL Guardrails', tag: 'readonly_sql_guardrails', plain: 'READ-ONLY SQL GUARDRAILS:', body: sqlGuard },
            { md: '## Deliverables', tag: 'deliverables', plain: 'DELIVERABLES:', body: nb.outputSchema },
          ],
          fmt,
          'data_sql_analytics',
          'architecture="data_sql_analytics" mode="read-only"',
          '\n\n---\n\n'
        );
      }

      default:
        return renderStandard5Pillar(nb, fmt, lang, effectiveDirective);
    }
  }

  // ==========================================================================
  // 5. WORD-BOUNDARY ENTITY EXTRACTOR (Zero 'ts'/'go'/'pos' False Positives)
  // ==========================================================================
  const STACK_RULES = [
    ['FastAPI (Python)', /\bfastapi\b/i],
    ['Next.js (React)', /\bnext\.?js\b|\bnext\s+js\b/i],
    ['React', /\breact(?:\.?js)?\b/i],
    ['TypeScript', /\b(?:typescript|ts)\b/i],
    ['Python', /\b(?:python|pydantic)\b/i],
    ['Node.js / Express', /\b(?:node\.?js|nodejs|express|nestjs)\b/i],
    ['Go / Golang', /\bgolang\b|\bgo\s+(?:lang|api|backend|server|service|cli|gin|fiber|echo|chi|microservice)\b/i],
    ['Rust', /\brust\b/i],
    ['PostgreSQL', /\bpostgres(?:ql)?\b/i],
    ['MySQL', /\bmysql\b/i],
    ['MongoDB', /\bmongodb\b|\bmongo\b/i],
    ['Redis', /\bredis\b/i],
    ['Supabase', /\bsupabase\b/i],
    ['Prisma ORM', /\bprisma\b/i],
    ['Docker', /\b(?:docker|container)\b/i],
    ['Kubernetes', /\b(?:kubernetes|k8s)\b/i],
    ['Tailwind CSS', /\btailwind(?:css)?\b/i],
  ];

  const FEATURE_RULES = [
    ['JWT Auth & Token Rotation', /\b(?:jwt|refresh\s+token|token\s+rotation)\b/i],
    ['OAuth2 / SSO', /\b(?:oauth2?|google\s+login|sso)\b/i],
    ['Replay Attack Protection', /\b(?:replay\s+attack|replay\s+protection)\b/i],
    ['Role-Based Access Control (RBAC)', /\b(?:rbac|role-based|permission|otorisasi)\b/i],
    ['Rate Limiting & Throttling', /\b(?:rate\s+limit(?:ing)?|throttl(?:e|ing))\b/i],
    ['Database Migration & Indexing', /\b(?:migration|indexing|query\s+optimization|schema)\b/i],
    ['Offline-First POS Sync', /\b(?:offline-first|offline|pos|kasir)\b/i],
    ['Multi-Tenant Architecture', /\b(?:multi-?tenant|multi\s+tenant)\b/i],
    ['Real-time WebSocket / SSE', /\b(?:websocket|real-?time|sse)\b/i],
  ];

  function extractContextEntities(text) {
    const safe = String(text || '').slice(0, MAX_ANALYZE_CHARS);
    const entities = {
      stacks: [],
      features: [],
      testing: [],
    };
    if (!safe.trim()) return entities;

    for (let i = 0; i < STACK_RULES.length; i += 1) {
      if (STACK_RULES[i][1].test(safe)) {
        entities.stacks.push(STACK_RULES[i][0]);
      }
    }
    for (let i = 0; i < FEATURE_RULES.length; i += 1) {
      if (FEATURE_RULES[i][1].test(safe)) {
        entities.features.push(FEATURE_RULES[i][0]);
      }
    }
    if (/\bpytest\b/i.test(safe)) {
      entities.testing.push('Pytest');
    } else if (/\b(?:jest|vitest)\b/i.test(safe)) {
      entities.testing.push('Jest / Vitest');
    } else if (/\bplaywright\b/i.test(safe)) {
      entities.testing.push('Playwright');
    }

    return entities;
  }

  // ==========================================================================
  // 6. DYNAMIC CONTEXT-AWARE ANALYZER & SUGGESTION CHIPS ENGINE (O(N))
  // ==========================================================================
  const TARGET_ARCH_PATTERNS = [
    ['antigravity_agent', /\b(?:antigravity|mcp\s+server|model\s+context\s+protocol)\b|\bmcp\b/i],
    ['coding_agent', /\b(?:claude\s*code|cursor|windsurf|aider|cline)\b/i],
    ['claude_fable_5_2', /\b(?:claude\s*)?fable(?:\s*5(?:\.2)?)?\b/i],
    ['claude_opus_4_6', /\b(?:claude\s*)?opus(?:\s*(?:4|4\.6|5(?:\.5)?))?\b/i],
    ['claude_sonnet_4_6', /\b(?:claude\s*)?sonnet(?:\s*(?:3\.5|3\.7|4|4\.6|5(?:\.5)?))?\b|\bclaude(?:\s*(?:3|3\.5|3\.7|4|4\.6|haiku))?\b|\banthropic\b/i],
    ['gemini_4_carbon', /\b(?:gemini(?:\s*4)?[\s-]*)?carbon\b/i],
    ['gemini_4_argon', /\b(?:gemini(?:\s*4)?[\s-]*)?argon\b/i],
    ['gemini_4_hydrogen', /\b(?:gemini(?:\s*4)?[\s-]*)?hydrogen\b/i],
    ['gemini_4_neon', /\b(?:gemini(?:\s*4)?[\s-]*)?neon\b|\bgemini(?:\s*(?:1\.5|2\.0|2\.5|3|3\.8|4|pro|flash))?\b/i],
    ['openai_reasoning', /\b(?:openai\s+)?(?:o3(?:-mini)?|o4-mini|o1)\b|\breasoning\s+model\b/i],
    ['openai_gpt', /\b(?:gpt-?5|gpt5|gpt-?4\.1|gpt-?4o|chatgpt|openai)\b/i],
    ['deepseek_r1', /\bdeepseek(?:[-\s]?r1)?\b|\br1\s+model\b/i],
    ['local_small_llm', /\b(?:ollama|llama\s*3|qwen|mistral|phi-?3|local\s+llm|7b|8b|14b)\b/i],
    ['visual_gen', /\b(?:midjourney|flux(?:\.1)?|sdxl|stable\s+diffusion|dall-?e|ideogram)\b/i],
    ['costar', /\bco-?star\b/i],
    ['risen', /\brisen\b/i],
    ['crispe', /\bcrispe\b/i],
    ['care_framework', /\bcare\s+framework\b/i],
    ['rtf_compact', /\brtf\s+(?:framework|prompt|compact)\b/i],
    ['structured_json_api', /\b(?:json\s+schema|strict\s+json|structured\s+output|openapi)\b/i],
    ['react_mcp', /\breact\s+(?:loop|agent|pattern)\b/i],
    ['tot_research', /\b(?:tree[\s-]of[\s-]thoughts?|tot\s+prompt)\b/i],
    ['cove_audit', /\b(?:chain[\s-]of[\s-]verification|cove)\b/i],
    ['red_team_audit', /\b(?:red\s*team|adversarial\s+audit|pentest)\b/i],
    ['socratic_tutor', /\b(?:socratic|tutor\s+sokratik)\b/i],
    ['data_sql_analytics', /\b(?:bigquery|snowflake|duckdb|cte\s+query|sql\s+analytics)\b/i],
  ];

  function detectTargetArchitecture(text) {
    const safe = String(text || '').slice(0, MAX_ANALYZE_CHARS);
    if (!safe.trim()) return null;
    for (let i = 0; i < TARGET_ARCH_PATTERNS.length; i += 1) {
      if (TARGET_ARCH_PATTERNS[i][1].test(safe)) {
        return PROMPT_ARCHITECTURES[TARGET_ARCH_PATTERNS[i][0]] || null;
      }
    }
    return null;
  }

  // Weighted multi-match domain rules: [domainId, generalSignals(gi), strongPrimarySignals(gi)]
  // Distinct matched terms accumulate: +1.0 per general match, +1.5 bonus per strong signal.
  const DOMAIN_DETECT_RULES = [
    [
      'creative_visual',
      /\b(?:midjourney|flux(?:\.1)?|sdxl|stable\s+diffusion|dall-?e|ideogram|foto\s+produk|product\s+photo|ilustrasi|poster|lighting|pencahayaan|cinematic|fotografi|visual\s+prompt|thumbnail\s+gambar|estetik|kamera|lensa|bokeh)\b/gi,
      /\b(?:midjourney|flux(?:\.1)?|sdxl|stable\s+diffusion|dall-?e|ideogram|foto\s+produk|product\s+photo|visual\s+prompt)\b/gi,
    ],
    [
      'content_video',
      /\b(?:tiktok|reels|youtube\s+shorts?|youtube|naskah\s+video|script\s+video|skrip\s+video|voiceover|b-?roll|hook\s+3\s+detik|konten\s+video|podcast|durasi\s+video|timestamp)\b/gi,
      /\b(?:tiktok|reels|youtube\s+shorts?|naskah\s+video|script\s+video|skrip\s+video|voiceover|b-?roll|konten\s+video)\b/gi,
    ],
    [
      'marketing_copywriting',
      /\b(?:skincare|glowing|serum|kosmetik|kecantikan|beauty|caption|copywriting|iklan|ads|landing\s+page\s+copy|email\s+marketing|cta|promosi|kampanye|pemasaran|brand\s+story|funnel|social\s+proof|konversi|a\/b\s+testing|sudut\s+pandang)\b/gi,
      /\b(?:skincare|glowing|serum|kosmetik|caption|copywriting|kampanye\s+pemasaran|email\s+marketing|landing\s+page\s+copy)\b/gi,
    ],
    [
      'legal_compliance',
      /\b(?:kontrak|perjanjian|klausul|hukum|legal|regulasi|compliance|uu\s+pdp|gdpr|nda|mou|sla|kebijakan\s+privasi|terms\s+of\s+service|redline|ganti\s+rugi|indemnity|liability|yurisdiksi)\b/gi,
      /\b(?:kontrak|perjanjian|klausul|uu\s+pdp|gdpr|redline|kebijakan\s+privasi|terms\s+of\s+service|legal\s+compliance)\b/gi,
    ],
    [
      'finance_analysis',
      /\b(?:keuangan|finansial|arus\s+kas|cash\s*flow|npv|irr|dcf|valuasi|laporan\s+laba\s+rugi|neraca|anggaran|budgeting|pajak|pembukuan|investasi|break-?even|ebitda|wacc|runway)\b/gi,
      /\b(?:arus\s+kas|cash\s*flow|npv|irr|dcf|valuasi|laporan\s+laba\s+rugi|neraca|ebitda|analisis\s+keuangan)\b/gi,
    ],
    [
      'product_management',
      /\b(?:prd|product\s+requirements?|user\s+stor(?:y|ies)|acceptance\s+criteria|roadmap\s+produk|rice\s+score|product\s+manager|fitur\s+produk|mvp\s+scope|non-?goals|backlog|gherkin)\b/gi,
      /\b(?:prd|product\s+requirements?|user\s+stor(?:y|ies)|acceptance\s+criteria|roadmap\s+produk|product\s+manager)\b/gi,
    ],
    [
      'education_tutor',
      /\b(?:ajar(?:i|kan)|tutor|bimbing|belajar|materi\s+kuliah|latihan\s+soal|socratic|kurikulum|modul\s+ajar|paham\s+konsep|jelaskan\s+seperti|pembelajar|pedagogi|miskonsepsi)\b/gi,
      /\b(?:socratic|tutor|modul\s+ajar|materi\s+kuliah|latihan\s+soal|kurikulum|jelaskan\s+seperti)\b/gi,
    ],
    [
      'academic',
      /\b(?:riset|penelitian|jurnal|akademik|skripsi|tesis|disertasi|metodologi|hipotesis|sitasi|literatur|ilmiah|kajian\s+pustaka|bab\s+[1-5]|scopus|systematic\s+review|uji\s+validitas|rag|faithfulness|context\s+recall|answer\s+relevance|evaluasi|analisis\s+mendalam|halusinasi|empiris)\b/gi,
      /\b(?:skripsi|tesis|disertasi|metodologi|jurnal|scopus|kajian\s+pustaka|bab\s+[1-5]|systematic\s+review|retrieval-augmented\s+generation)\b/gi,
    ],
    [
      'technical_writing',
      /\b(?:dokumentasi\s+teknis|readme|changelog|adr|runbook\s+panduan|sop\s+operasional|technical\s+writing|developer\s+guide|panduan\s+migrasi|api\s+docs|diataxis|troubleshooting)\b/gi,
      /\b(?:dokumentasi\s+teknis|technical\s+writing|developer\s+guide|sop\s+operasional|panduan\s+migrasi|api\s+docs|readme)\b/gi,
    ],
    [
      'cybersecurity_audit',
      /\b(?:owasp|pentest|red\s*team|kerentanan|vulnerability|threat\s+model|stride|appsec|audit\s+keamanan|xss|csrf|ssrf|sql\s+injection|cve|hardening\s+keamanan|attack\s+surface|remediasi)\b/gi,
      /\b(?:owasp|pentest|red\s*team|threat\s+model|audit\s+keamanan|appsec|sql\s+injection|hardening\s+keamanan)\b/gi,
    ],
    [
      'data_sql',
      /\b(?:sql|bigquery|snowflake|duckdb|cte|window\s+function|data\s+warehouse|etl|dbt|query\s+analitik|dashboard\s+bi|retention\s+cohort|grain)\b|\bselect\b[^\n]{0,80}\bfrom\b/gi,
      /\b(?:sql|bigquery|snowflake|duckdb|window\s+function|data\s+warehouse|query\s+analitik|dbt)\b/gi,
    ],
    [
      'data_science_ml',
      /\b(?:machine\s+learning|deep\s+learning|data\s+science|xgboost|lightgbm|random\s+forest|regresi|klasifikasi|clustering|feature\s+engineering|cross-?validation|data\s+leakage|shap|time[\s-]series|forecasting|model\s+ml|overfitting)\b/gi,
      /\b(?:machine\s+learning|deep\s+learning|data\s+science|xgboost|lightgbm|feature\s+engineering|data\s+leakage|cross-?validation)\b/gi,
    ],
    [
      'devops_cloud',
      /\b(?:devops|ci\/cd|github\s+actions|gitlab\s+ci|kubernetes|k8s|terraform|helm|nginx\s+config|prometheus|grafana|zero-?downtime|rollback|infra(?:struktur)?\s+cloud|dockerfile|gitops)\b/gi,
      /\b(?:devops|ci\/cd|kubernetes|k8s|terraform|github\s+actions|dockerfile|zero-?downtime|infra(?:struktur)?\s+cloud)\b/gi,
    ],
    [
      'meta_prompting',
      /\b(?:meta-?prompt|system\s+prompt|prompt\s+injection|guardrail|few-?shot|instruksi\s+sistem|master\s+prompt|alignment)\b/gi,
      /\b(?:meta-?prompt|system\s+prompt|prompt\s+injection|instruksi\s+sistem|master\s+prompt)\b/gi,
    ],
    [
      'agentic',
      /\b(?:agent|agen|sub-?agent|multi-?agent|mcp|tool\s+call|orchestrat|orkestrasi|autonomous|otonom|react\s+loop|state\s+machine|workflow\s+agen|koordinator|synthesizer)\b/gi,
      /\b(?:multi-?agent|sub-?agent|autonomous|workflow\s+agen|mcp|react\s+loop|state\s+machine|orkestrasi)\b/gi,
    ],
    [
      'qa_debugging',
      /\b(?:debug|debugging|stack\s*trace|bug\s+fix|perbaiki\s+bug|root\s+cause|qa\s+test|test\s+plan|test\s+suite|flaky\s+test|uji\s+regresi|e2e\s+test|reproduksi)\b/gi,
      /\b(?:debugging|stack\s*trace|bug\s+fix|perbaiki\s+bug|root\s+cause|test\s+plan|flaky\s+test|uji\s+regresi)\b/gi,
    ],
    [
      'api_schema_design',
      /\b(?:openapi|swagger|json\s+schema|api\s+contract|kontrak\s+api|response\s+schema|webhook\s+schema|graphql\s+schema|rest\s+contract|error\s+envelope|idempotency)\b/gi,
      /\b(?:openapi|swagger|json\s+schema|api\s+contract|kontrak\s+api|response\s+schema|rest\s+contract)\b/gi,
    ],
    [
      'frontend_ui',
      /\b(?:ui\/ux|frontend|desain\s+ui|komponen\s+ui|design\s+system|tailwind|css|html|dark\s+mode|wcag|aksesibilitas|responsif|wireframe|halaman\s+dashboard|react\s+component|next\.?js\s+page)\b/gi,
      /\b(?:ui\/ux|frontend|design\s+system|komponen\s+ui|desain\s+ui|wcag|react\s+component|next\.?js\s+page)\b/gi,
    ],
    [
      'code_architecture',
      /\b(?:python|javascript|typescript|react|vue|next\.?js|nextjs|fastapi|django|flask|node\.?js|nodejs|express|golang|rust|postgres(?:ql)?|mysql|mongodb|database|rest\s+api|api|backend|refactor|microservices|algoritma|kode|aplikasi|sistem|kasir|pos|jwt|auth|autentikasi|login|docker|clean\s+architecture|pytest)\b/gi,
      /\b(?:fastapi|next\.?js|nextjs|microservices|rest\s+api|backend|clean\s+architecture|django|golang|rust|postgresql)\b/gi,
    ],
    [
      'business',
      /\b(?:bisnis|strategi|gtm|go-to-market|saas|umkm|kpi|okr|roi|cac|ltv|b2b|b2c|pitch\s+deck|pricing|monetisasi|kompetitor|pelanggan|ekspansi|penjualan|sales|unit\s+economics)\b/gi,
      /\b(?:go-to-market|gtm|unit\s+economics|pitch\s+deck|cac|ltv|b2b|b2c|strategi\s+bisnis|pricing\s+tiers)\b/gi,
    ],
  ];

  function countUniqueMatches(text, globalRegex) {
    if (!globalRegex) return 0;
    const matches = text.match(globalRegex);
    if (!matches || matches.length === 0) return 0;
    const seen = new Set();
    for (let i = 0; i < matches.length; i += 1) {
      seen.add(matches[i].toLowerCase().trim());
    }
    return seen.size;
  }

  function scoreDomains(text) {
    const safe = String(text || '').slice(0, MAX_ANALYZE_CHARS);
    const scores = {};
    if (!safe.trim()) return scores;
    for (let i = 0; i < DOMAIN_DETECT_RULES.length; i += 1) {
      const domainId = DOMAIN_DETECT_RULES[i][0];
      const baseHits = countUniqueMatches(safe, DOMAIN_DETECT_RULES[i][1]);
      const strongHits = countUniqueMatches(safe, DOMAIN_DETECT_RULES[i][2]);
      const total = baseHits + (strongHits * 1.5);
      if (total > 0) {
        scores[domainId] = total;
      }
    }
    return scores;
  }

  function detectSubtopic(text, domain) {
    const safe = String(text || '').slice(0, MAX_ANALYZE_CHARS);
    if (
      (domain === 'marketing_copywriting' || domain === 'business' || domain === 'general') &&
      /\b(?:skincare|glowing|serum|kosmetik|kecantikan|beauty|pelembap|toner|sunscreen|bpom)\b/i.test(safe)
    ) {
      return 'beauty_skincare';
    }
    if (
      (domain === 'code_architecture' || domain === 'general') &&
      /\b(?:kasir|pos|point\s+of\s+sale|struk|barcode|inventaris|gudang|stok)\b/i.test(safe)
    ) {
      return 'pos_retail';
    }
    if (
      (domain === 'code_architecture' || domain === 'cybersecurity_audit' || domain === 'api_schema_design' || domain === 'qa_debugging' || domain === 'devops_cloud' || domain === 'general') &&
      /\b(?:jwt|oauth2?|sso|login|autentikasi|auth|rbac|replay\s+attack|session|password)\b/i.test(safe)
    ) {
      return 'auth_security';
    }
    if (domain === 'academic' && /\b(?:skripsi|tesis|disertasi|bab\s+3|metodologi)\b/i.test(safe)) {
      return 'thesis_methodology';
    }
    return null;
  }

  function detectDomainFromText(text, explicitPreset) {
    const safe = String(text || '').slice(0, MAX_ANALYZE_CHARS);
    const resolvedExplicit = resolvePresetId(explicitPreset || 'general');
    if (!safe.trim()) return resolvedExplicit;

    const scores = scoreDomains(safe);
    const explicitRawScore = resolvedExplicit !== 'general' ? (scores[resolvedExplicit] || 0) : 0;

    // Find top natural text-only domain first
    let bestDomain = 'general';
    let bestScore = 0;
    const domainKeys = Object.keys(scores);
    for (let i = 0; i < domainKeys.length; i += 1) {
      const k = domainKeys[i];
      if (scores[k] > bestScore) {
        bestScore = scores[k];
        bestDomain = k;
      }
    }

    if (resolvedExplicit === 'general') {
      return bestScore > 0 ? bestDomain : 'general';
    }

    // Stickiness rule for active explicitPreset:
    // - If explicitPreset has >= 1 text match, grant +2.5 stickiness bonus before comparing.
    // - If explicitPreset has 0 text matches, keep explicitPreset UNLESS a competing domain
    //   dominates with strong multi-signal confidence (>= 3.0).
    if (explicitRawScore > 0) {
      const boostedExplicit = explicitRawScore + 2.5;
      if (bestDomain === resolvedExplicit || boostedExplicit >= bestScore) {
        return resolvedExplicit;
      }
      return bestDomain;
    }

    if (bestScore >= 3.0) {
      return bestDomain;
    }
    return resolvedExplicit;
  }

  // Domain & subtopic suggestion pools (each item auto-omits when presentPattern matches!)
  const SUGGESTION_POOLS = {
    beauty_skincare: [
      { label: '+ Target Audiens (Usia/Kulit)', value: ' untuk target audiens wanita usia 22-35 tahun dengan kulit kusam/sensitif', presentPattern: /\b(?:audiens|wanita|pria|usia|remaja|kulit\s+(?:berminyak|kering|sensitif|kusam|berjerawat)|gen\s*z|milenial)\b/i },
      { label: '+ Bahan Aktif & Klaim BPOM', value: ' menonjolkan bahan aktif utama yang aman dan patuh klaim BPOM tanpa overclaim', presentPattern: /\b(?:bpom|niacinamide|retinol|hyaluronic|ceramide|vitamin\s*c|bahan\s+aktif|ingredients|overclaim)\b/i },
      { label: '+ Platform (IG / TikTok)', value: ' dioptimalkan untuk Instagram Reels dan TikTok dengan hook 3 detik pertama', presentPattern: /\b(?:instagram|ig|tiktok|reels|shopee|tokopedia|whatsapp|marketplace)\b/i },
      { label: '+ 3 Angle + CTA', value: ' dalam 3 variasi angle (edukatif, storytelling, promo) lengkap dengan CTA', presentPattern: /\b(?:angle|variasi|cta|call\s+to\s+action|storytelling|edukatif)\b/i },
      { label: '+ Promo & Harga', value: ' menyertakan penawaran promo peluncuran dan kisaran harga produk', presentPattern: /\b(?:promo|diskon|harga|bundle|voucher|launching|peluncuran)\b/i },
    ],
    pos_retail: [
      { label: '+ Offline-First Sync', value: ' dengan dukungan offline-first sync saat internet putus', presentPattern: /\b(?:offline|offline-first|sinkronisasi|sync)\b/i },
      { label: '+ Stok Atomik & Multi-Cabang', value: ' mendukung transaksi stok atomik multi-cabang anti race-condition', presentPattern: /\b(?:stok|inventaris|multi-?cabang|race\s+condition|atomik|gudang)\b/i },
      { label: '+ Printer Struk & Barcode', value: ' lengkap dengan scan barcode dan cetak struk thermal', presentPattern: /\b(?:barcode|struk|thermal|printer|qr|qris)\b/i },
      { label: '+ RBAC Kasir/Admin', value: ' dengan kontrol akses RBAC (Kasir, Manajer, Auditor)', presentPattern: /\b(?:rbac|role|admin|hak\s+akses|otorisasi)\b/i },
      { label: '+ FastAPI + PostgreSQL', value: ' menggunakan FastAPI dan PostgreSQL dengan automated test pytest', presentPattern: /\b(?:fastapi|next\.?js|laravel|django|node\.?js|postgres|mysql|sqlite|supabase)\b/i },
    ],
    auth_security: [
      { label: '+ Refresh Token Rotation', value: ' dengan refresh token rotation dan deteksi reuse token', presentPattern: /\b(?:refresh\s+token|token\s+rotation|rotasi\s+token)\b/i },
      { label: '+ HTTP-Only Cookie', value: ' menyimpan token di HTTP-only Secure SameSite cookie', presentPattern: /\b(?:http-?only|samesite|cookie)\b/i },
      { label: '+ Rate Limiting', value: ' dilengkapi rate limiting brute-force protection', presentPattern: /\b(?:rate\s+limit|brute[\s-]force|throttl)\b/i },
      { label: '+ RBAC & Audit Log', value: ' dengan RBAC dan audit log aktivitas login', presentPattern: /\b(?:rbac|audit\s+log|role-?based)\b/i },
      { label: '+ Automated Security Test', value: ' lengkap dengan unit & integration test skenario serangan', presentPattern: /\b(?:pytest|jest|vitest|unit\s+test|automated\s+test|uji)\b/i },
    ],
    code_architecture: [
      { label: '+ Stack (FastAPI / Next.js)', value: ' menggunakan stack FastAPI dan PostgreSQL', presentPattern: /\b(?:fastapi|next\.?js|nextjs|react|typescript|python|golang|node\.?js|rust|postgres|mysql|django|laravel|vue)\b/i },
      { label: '+ Clean Architecture', value: ' berarsitektur Clean Architecture modular dan type-safe', presentPattern: /\b(?:clean\s+architecture|modular|solid|hexagonal|type-?safe)\b/i },
      { label: '+ Error Handling & Validasi', value: ' dengan validasi input ketat dan penanganan error eksplisit', presentPattern: /\b(?:error\s+handling|validasi|exception|fallback|retry)\b/i },
      { label: '+ Automated Test', value: ' lengkap dengan unit test dan skenario edge cases', presentPattern: /\b(?:pytest|jest|vitest|unit\s+test|automated\s+test|tdd|pengujian)\b/i },
      { label: '+ Docker / Observabilitas', value: ' siap container Docker dengan structured logging', presentPattern: /\b(?:docker|container|logging|telemetry|observabil)\b/i },
    ],
    frontend_ui: [
      { label: '+ Dark & Light Theme', value: ' mendukung Dark & Light mode dengan kontras WCAG AA >=4.5:1', presentPattern: /\b(?:dark\s+mode|light\s+mode|tema|wcag|kontras)\b/i },
      { label: '+ Breakpoints Responsif', value: ' responsif rapi di 375px, 768px, 1280px, dan 1440px tanpa overflow', presentPattern: /\b(?:responsif|responsive|mobile|breakpoint|375|768|1280|1440|overflow)\b/i },
      { label: '+ Keyboard & ARIA', value: ' dengan navigasi keyboard penuh, focus-visible, dan label ARIA', presentPattern: /\b(?:aria|keyboard|focus|aksesibilitas|a11y|screen\s+reader)\b/i },
      { label: '+ State Loading/Empty/Error', value: ' mencakup seluruh state UI (loading, empty, error, disabled)', presentPattern: /\b(?:loading|skeleton|empty\s+state|error\s+state|hover|disabled)\b/i },
      { label: '+ Design Tokens', value: ' berbasis CSS design tokens terstruktur tanpa emoji ikon', presentPattern: /\b(?:token|css\s+var|design\s+system|svg)\b/i },
    ],
    data_sql: [
      { label: '+ Dialek (Postgres / BigQuery)', value: ' untuk dialek PostgreSQL/BigQuery dengan struktur CTE modular', presentPattern: /\b(?:postgres|bigquery|snowflake|duckdb|mysql|sqlite|sql\s+server|cte)\b/i },
      { label: '+ Grain & Periode Waktu', value: ' dengan grain harian/bulanan dan filter timezone WIB/UTC jelas', presentPattern: /\b(?:grain|harian|bulanan|periode|timezone|utc|wib|tanggal)\b/i },
      { label: '+ Anti Fan-Out & NULL Safe', value: ' aman terhadap fan-out join, duplikasi, dan pembagian nol (NULLIF)', presentPattern: /\b(?:fan-?out|duplikat|dedup|nullif|coalesce|null)\b/i },
      { label: '+ Read-Only & Indeks', value: ' ketat read-only beserta rekomendasi composite index', presentPattern: /\b(?:read-?only|index|indeks|partisi|partition)\b/i },
      { label: '+ Query Rekonsiliasi', value: ' menyertakan query sanity check untuk validasi total angka', presentPattern: /\b(?:rekonsiliasi|sanity\s+check|validasi\s+data|row\s+count)\b/i },
    ],
    data_science_ml: [
      { label: '+ Target & Metrik (F1/RMSE)', value: ' dengan metrik evaluasi utama (PR-AUC/F1/RMSE) dan baseline', presentPattern: /\b(?:f1|roc|auc|rmse|mae|mape|precision|recall|metrik|baseline)\b/i },
      { label: '+ Split Anti-Leakage', value: ' memakai Stratified/Temporal Cross-Validation bebas data leakage', presentPattern: /\b(?:cross-?validation|k-?fold|temporal|split|leakage)\b/i },
      { label: '+ Imbalance & Kalibrasi', value: ' menangani class imbalance dan kalibrasi probabilitas threshold', presentPattern: /\b(?:imbalance|smote|class\s+weight|kalibrasi|threshold)\b/i },
      { label: '+ Explainability (SHAP)', value: ' dilengkapi analisis feature importance/SHAP dan error per segmen', presentPattern: /\b(?:shap|feature\s+importance|interpretabil|explainab)\b/i },
      { label: '+ Drift Monitoring', value: ' menyertakan rencana pemantauan data drift pasca-deploy', presentPattern: /\b(?:drift|monitoring|mlops|retraining)\b/i },
    ],
    devops_cloud: [
      { label: '+ Target Cloud / Runtime', value: ' pada lingkungan Linux container Docker / Kubernetes produksi', presentPattern: /\b(?:aws|gcp|azure|docker|kubernetes|k8s|vps|linux)\b/i },
      { label: '+ Zero-Downtime & Rollback', value: ' dengan strategi blue-green/canary dan prosedur rollback cepat', presentPattern: /\b(?:rollback|blue-?green|canary|zero-?downtime|healthcheck)\b/i },
      { label: '+ Secrets & Least Privilege', value: ' tanpa hardcoded secrets dan berjalan sebagai non-root user', presentPattern: /\b(?:secret|vault|iam|non-?root|least\s+privilege|env)\b/i },
      { label: '+ CI/CD Pipeline Gate', value: ' menyertakan quality gate lint, test, dan security scan otomatis', presentPattern: /\b(?:ci\/cd|github\s+actions|gitlab\s+ci|pipeline|scan)\b/i },
      { label: '+ Observabilitas & Alert', value: ' lengkap dengan metrik Golden Signals dan ambang batas alert', presentPattern: /\b(?:prometheus|grafana|alert|observabil|slo|sla|log)\b/i },
    ],
    cybersecurity_audit: [
      { label: '+ Scope & Trust Boundary', value: ' dengan pemetaan attack surface dan batas kepercayaan (trust boundaries)', presentPattern: /\b(?:scope|attack\s+surface|trust\s+boundar|aset\s+kritis)\b/i },
      { label: '+ Standar OWASP / CWE', value: ' dipetakan terhadap OWASP Top 10 dan referensi CWE', presentPattern: /\b(?:owasp|cwe|cvss|nist|iso\s*27001)\b/i },
      { label: '+ Peringkat Severity', value: ' mengurutkan temuan berdasarkan Critical/High/Medium/Low', presentPattern: /\b(?:severity|critical|high|medium|risk\s+rating)\b/i },
      { label: '+ Patch Remediasi Konkret', value: ' menyertakan contoh patch perbaikan kode defensif', presentPattern: /\b(?:patch|remediasi|mitigasi|perbaikan|fix)\b/i },
      { label: '+ Tes Regresi Keamanan', value: ' lengkap dengan skenario verifikasi pasca-perbaikan', presentPattern: /\b(?:verifikasi|regresi|security\s+test|uji\s+ulang)\b/i },
    ],
    agentic: [
      { label: '+ Skema Tool & MCP', value: ' dengan kontrak skema I/O tool MCP dan validasi parameter ketat', presentPattern: /\b(?:mcp|tool\s+schema|function\s+calling|json\s+schema)\b/i },
      { label: '+ Batas Iterasi & Fallback', value: ' memasang max_iterations dan jalur fallback deterministik saat tool gagal', presentPattern: /\b(?:max_iterations|fallback|retry|infinite\s+loop|timeout)\b/i },
      { label: '+ Verification Gate', value: ' wajib verifikasi bukti empiris sebelum menyelesaikan tugas', presentPattern: /\b(?:verification\s+gate|verifikasi|self-?check|audit)\b/i },
      { label: '+ Pembagian Sub-Agent', value: ' memisahkan peran koordinator dan sub-agent secara terisolasi', presentPattern: /\b(?:sub-?agent|multi-?agent|koordinator|delegasi)\b/i },
      { label: '+ Efisiensi Token', value: ' mengoptimalkan ringkasan konteks agar hemat token', presentPattern: /\b(?:hemat\s+token|token|context\s+window|kompresi)\b/i },
    ],
    meta_prompting: [
      { label: '+ Hierarki Instruksi', value: ' mengunci prioritas System Rules > Domain Guardrails > User Input', presentPattern: /\b(?:hierarki|prioritas|system\s+rules|override)\b/i },
      { label: '+ Anti Prompt Injection', value: ' tahan terhadap prompt injection dan upaya kebocoran instruksi', presentPattern: /\b(?:injection|jailbreak|bocor|leak)\b/i },
      { label: '+ Variabel {{template}}', value: ' menyertakan parameter variabel dinamis {{variable}}', presentPattern: /\{\{|variabel|parameterisasi|placeholder/i },
      { label: '+ Few-Shot Calibration', value: ' dilengkapi 1-2 contoh pasangan input-output standar emas', presentPattern: /\b(?:few-?shot|contoh\s+input|kalibrasi)\b/i },
      { label: '+ Rubrik Evaluasi', value: ' menyertakan rubrik penilaian kepatuhan output model', presentPattern: /\b(?:rubrik|evaluasi|skor|benchmark)\b/i },
    ],
    qa_debugging: [
      { label: '+ Langkah Reproduksi', value: ' diawali skenario reproduksi minimal yang deterministik', presentPattern: /\b(?:reproduksi|repro|langkah\s+error|stack\s*trace)\b/i },
      { label: '+ Root Cause Analysis', value: ' fokus isolasi akar masalah sebelum menulis patch minimal', presentPattern: /\b(?:root\s+cause|akar\s+masalah|isolasi)\b/i },
      { label: '+ Boundary & Edge Cases', value: ' mencakup uji input kosong, ekstrem, null, dan concurrency', presentPattern: /\b(?:edge\s+case|boundary|null|concurrency|race\s+condition)\b/i },
      { label: '+ Regression Test', value: ' menghasilkan test otomatis yang gagal sebelum fix dan hijau sesudah fix', presentPattern: /\b(?:regresi|regression|unit\s+test|pytest|playwright|jest)\b/i },
      { label: '+ Zero Flakiness', value: ' memastikan seluruh pengujian deterministik tanpa ketergantungan jaringan', presentPattern: /\b(?:flaky|mock|stub|deterministik)\b/i },
    ],
    api_schema_design: [
      { label: '+ OpenAPI / JSON Schema', value: ' lengkap dengan definisi JSON Schema ketat dan tipe eksplisit', presentPattern: /\b(?:openapi|swagger|json\s+schema|tipe\s+data)\b/i },
      { label: '+ Error Envelope Standar', value: ' menggunakan format error seragam (code, message, details, trace_id)', presentPattern: /\b(?:error\s+envelope|status\s+code|400|401|404|422|500|trace_id)\b/i },
      { label: '+ Paginasi & Filtering', value: ' mendukung cursor pagination, sorting, dan filter parameter', presentPattern: /\b(?:paginasi|pagination|cursor|offset|limit|filter)\b/i },
      { label: '+ Versioning & Idempotency', value: ' menerapkan API versioning (/v1) dan Idempotency-Key untuk mutasi', presentPattern: /\b(?:version|v1|idempoten|backward\s+compat)\b/i },
      { label: '+ Rate Limit & Auth', value: ' menetapkan autentikasi Bearer/API Key dan header rate-limit', presentPattern: /\b(?:auth|bearer|rate[\s-]limit|oauth|jwt)\b/i },
    ],
    business: [
      { label: '+ Segmen & Target Pasar', value: ' menyasar segmen pelanggan spesifik beserta profil ICP', presentPattern: /\b(?:segmen|icp|target\s+pasar|umkm|enterprise|b2b|b2c|pelanggan)\b/i },
      { label: '+ Unit Economics (CAC/LTV)', value: ' dilengkapi estimasi CAC, LTV, margin, dan Payback Period', presentPattern: /\b(?:cac|ltv|unit\s+economics|margin|roi|payback|pricing)\b/i },
      { label: '+ Rencana 30-60-90 Hari', value: ' disusun ke dalam peta jalan eksekusi 30-60-90 hari berprioritas', presentPattern: /\b(?:30-60-90|roadmap|kuartal|bulan|timeline|peta\s+jalan)\b/i },
      { label: '+ Diferensiasi Kompetitif', value: ' membandingkan positioning terhadap kompetitor utama', presentPattern: /\b(?:kompetitor|pesaing|diferensiasi|moat|positioning)\b/i },
      { label: '+ KPI & Mitigasi Risiko', value: ' menetapkan North Star Metric dan rencana kontingensi risiko', presentPattern: /\b(?:kpi|okr|north\s+star|metrik|risiko|mitigasi)\b/i },
    ],
    marketing_copywriting: [
      { label: '+ Target Persona & Pain Point', value: ' disesuaikan untuk target persona spesifik dan masalah utamanya', presentPattern: /\b(?:persona|audiens|target\s+pasar|pain\s+point|masalah\s+pelanggan)\b/i },
      { label: '+ Platform & Format', value: ' dioptimalkan untuk kanal publikasi utama (IG/TikTok/Landing Page/Email)', presentPattern: /\b(?:instagram|tiktok|email|landing\s+page|meta\s+ads|google\s+ads|linkedin|whatsapp)\b/i },
      { label: '+ 3 Variasi Angle A/B', value: ' menyediakan 3 variasi angle (edukatif, emosional, urgensi) untuk A/B test', presentPattern: /\b(?:variasi|angle|a\/b|edukatif|storytelling|urgensi)\b/i },
      { label: '+ Social Proof & Offer', value: ' memasukkan bukti sosial/testimoni dan penawaran nilai yang jelas', presentPattern: /\b(?:testimoni|bukti|social\s+proof|promo|diskon|garansi|offer)\b/i },
      { label: '+ Call-to-Action Spesifik', value: ' ditutup dengan satu CTA konversi yang kuat dan terukur', presentPattern: /\b(?:cta|call\s+to\s+action|klik|daftar|beli|hubungi)\b/i },
    ],
    product_management: [
      { label: '+ Goals & Non-Goals', value: ' memisahkan Goals utama dan Non-Goals (Out of Scope) secara tegas', presentPattern: /\b(?:non-?goals|out\s+of\s+scope|ruang\s+lingkup|scope)\b/i },
      { label: '+ Acceptance Criteria (Gherkin)', value: ' dilengkapi Acceptance Criteria format Given-When-Then', presentPattern: /\b(?:acceptance\s+criteria|gherkin|given-when-then|kriteria\s+penerimaan)\b/i },
      { label: '+ Prioritas RICE / P0-P2', value: ' memprioritaskan backlog menggunakan P0/P1/P2 atau skor RICE', presentPattern: /\b(?:rice|moscow|prioritas|p0|p1|mvp)\b/i },
      { label: '+ Success & Guardrail Metrics', value: ' menetapkan North Star Metric dan guardrail metrics adopsi', presentPattern: /\b(?:metrik|north\s+star|retensi|konversi|kpi|guardrail)\b/i },
      { label: '+ Edge Cases & Rollout', value: ' mencakup alur gagal/empty state serta rencana rilis bertahap', presentPattern: /\b(?:edge\s+case|rollout|beta|feature\s+flag|migrasi)\b/i },
    ],
    finance_analysis: [
      { label: '+ Asumsi Driver Transparan', value: ' mencantumkan seluruh asumsi pertumbuhan, COGS, dan OPEX secara terpisah', presentPattern: /\b(?:asumsi|driver|cogs|opex|capex|margin)\b/i },
      { label: '+ Skenario Bear/Base/Bull', value: ' membandingkan skenario konservatif (Bear), dasar (Base), dan optimis (Bull)', presentPattern: /\b(?:skenario|bear|base|bull|sensitivitas|konservatif|optimis)\b/i },
      { label: '+ Metrik NPV / IRR / Payback', value: ' menghitung NPV, IRR, Payback Period, dan Break-Even Point', presentPattern: /\b(?:npv|irr|payback|break-?even|bep|roi|wacc)\b/i },
      { label: '+ Horizon & Mata Uang', value: ' menggunakan proyeksi horizon 3-5 tahun dalam mata uang IDR/USD konsisten', presentPattern: /\b(?:idr|rupiah|usd|tahun|kuartal|bulanan|horizon)\b/i },
      { label: '+ Mitigasi Risiko Kas', value: ' menyertakan analisis runway dan risiko arus kas', presentPattern: /\b(?:runway|likuiditas|arus\s+kas|cash\s*flow|risiko)\b/i },
    ],
    legal_compliance: [
      { label: '+ Yurisdiksi (Indonesia / EU)', value: ' mengacu pada yurisdiksi hukum Indonesia (UU PDP / KUHPerdata)', presentPattern: /\b(?:yurisdiksi|indonesia|uu\s+pdp|gdpr|singapura|hukum\s+berlaku)\b/i },
      { label: '+ Posisi Pihak (Vendor/Klien)', value: ' menelaah dari perspektif perlindungan pihak Klien/Pembeli', presentPattern: /\b(?:klien|vendor|pembeli|penyedia|pihak\s+pertama|pihak\s+kedua)\b/i },
      { label: '+ Liability & HKI', value: ' fokus pada batasan tanggung jawab (liability cap), indemnity, dan kepemilikan HKI', presentPattern: /\b(?:liability|indemnity|ganti\s+rugi|hki|ip\s+rights|kerahasiaan)\b/i },
      { label: '+ Opsi Redline Klausul', value: ' menyertakan usulan redline bahasa klausul alternatif siap negosiasi', presentPattern: /\b(?:redline|alternatif|revisi\s+klausul|negosiasi)\b/i },
      { label: '+ Risiko & Eskalasi', value: ' mengklasifikasikan tingkat risiko (Tinggi/Sedang/Rendah) dan poin eskalasi advokat', presentPattern: /\b(?:tingkat\s+risiko|eskalasi|advokat|konsultan\s+hukum)\b/i },
    ],
    academic: [
      { label: '+ Desain Penelitian', value: ' dengan desain penelitian kuantitatif/kualitatif/mixed-methods yang eksplisit', presentPattern: /\b(?:kuantitatif|kualitatif|mixed[\s-]method|eksperimen|studi\s+kasus|survei|quasi)\b/i },
      { label: '+ Populasi & Sampel', value: ' menetapkan populasi target, teknik sampling, dan ukuran sampel terjustifikasi', presentPattern: /\b(?:populasi|sampel|sampling|responden|partisipan|slovin|purposive)\b/i },
      { label: '+ Variabel & Instrumen', value: ' mendefinisikan variabel independen/dependen, indikator, serta uji validitas/reliabilitas', presentPattern: /\b(?:variabel|indikator|kuesioner|instrumen|validitas|reliabilitas|likert)\b/i },
      { label: '+ Metode Analisis Data', value: ' menentukan teknik analisis statistik/tematik (SEM/regresi/ANOVA/coding tematik)', presentPattern: /\b(?:statistik|regresi|anova|sem|pls|spss|tematik|metrik|evaluasi)\b/i },
      { label: '+ Standar Sitasi & Zero-Hallucination', value: ' mengikuti format APA 7 / IEEE tanpa mengarang referensi fiktif', presentPattern: /\b(?:apa\s*7|ieee|sitasi|referensi|daftar\s+pustaka|scopus)\b/i },
    ],
    education_tutor: [
      { label: '+ Level Pembelajar', value: ' disesuaikan untuk tingkat pemula/menengah dengan bahasa mudah dipahami', presentPattern: /\b(?:pemula|menengah|lanjut|sd|smp|sma|mahasiswa|beginner|intermediate)\b/i },
      { label: '+ Metode Sokratik Bertahap', value: ' menggunakan pertanyaan pemantik Sokratik satu per satu tanpa langsung memberi jawaban', presentPattern: /\b(?:socratic|sokratik|bertahap|pertanyaan\s+pemantik|panduan)\b/i },
      { label: '+ Analogi & Contoh Nyata', value: ' dilengkapi analogi kehidupan sehari-hari dan contoh soal terpandu', presentPattern: /\b(?:analogi|contoh\s+nyata|studi\s+kasus|ilustrasi)\b/i },
      { label: '+ Latihan Diagnostik', value: ' menyertakan 3 soal latihan berjenjang untuk mengecek pemahaman', presentPattern: /\b(?:latihan|kuis|soal|evaluasi|tes\s+pemahaman)\b/i },
      { label: '+ Cek Miskonsepsi', value: ' menyoroti kesalahan konsep yang paling sering terjadi', presentPattern: /\b(?:miskonsepsi|kesalahan\s+umum|jebakan)\b/i },
    ],
    technical_writing: [
      { label: '+ Target Pembaca & Prasyarat', value: ' mencantumkan profil pembaca dan prasyarat versi/lingkungan di awal', presentPattern: /\b(?:pembaca|prasyarat|prerequisite|versi|audience)\b/i },
      { label: '+ Struktur Diataxis (How-To)', value: ' disusun ringkas berorientasi tugas (Quickstart -> Steps -> Reference)', presentPattern: /\b(?:quickstart|how-?to|diataxis|referensi|langkah)\b/i },
      { label: '+ Contoh Copy-Ready', value: ' lengkap dengan contoh perintah/konfigurasi utuh dan output yang diharapkan', presentPattern: /\b(?:contoh|snippet|output\s+yang\s+diharapkan|copy-?ready)\b/i },
      { label: '+ Bagian Troubleshooting', value: ' menyertakan tabel solusi untuk 3 error yang paling sering ditemui', presentPattern: /\b(?:troubleshooting|error\s+umum|faq|kendala)\b/i },
      { label: '+ Gaya Ringkas & Scannable', value: ' memakai heading tegas, tabel parameter, dan kalimat aktif pendek', presentPattern: /\b(?:scannable|ringkas|tabel|kalimat\s+aktif)\b/i },
    ],
    creative_visual: [
      { label: '+ Aspect Ratio (--ar)', value: ' dengan rasio aspek --ar 4:5 atau --ar 16:9 sesuai media tayang', presentPattern: /\b(?:--ar|16:9|9:16|1:1|4:5|3:2|2:3|aspect\s+ratio|rasio)\b/i },
      { label: '+ Lighting & Mood', value: ' pencahayaan softbox studio hangat dengan rim light halus dan bayangan alami', presentPattern: /\b(?:lighting|pencahayaan|softbox|golden\s+hour|rim\s+light|mood|cinematic|studio)\b/i },
      { label: '+ Kamera & Lensa (85mm)', value: ' difoto menggunakan lensa 85mm f/1.8 shallow depth of field dan tekstur tajam', presentPattern: /\b(?:lensa|lens|85mm|50mm|35mm|macro|bokeh|depth\s+of\s+field|angle|close-?up)\b/i },
      { label: '+ Color Palette & Material', value: ' dengan palet warna harmonis dan detail tekstur permukaan autentik', presentPattern: /\b(?:palet|palette|warna|color|tekstur|material|minimalis|pastel|monokrom)\b/i },
      { label: '+ Negative Prompt (--no)', value: ' dilengkapi negative prompt --no text, watermark, blurry, distorted', presentPattern: /\b(?:--no|negative\s+prompt|tanpa\s+teks|watermark|artefak)\b/i },
    ],
    content_video: [
      { label: '+ Durasi & Platform', value: ' berdurasi 45-60 detik untuk TikTok/Reels/Shorts', presentPattern: /\b(?:detik|menit|durasi|tiktok|reels|shorts|youtube)\b/i },
      { label: '+ 3 Opsi Hook 3 Detik', value: ' menyertakan 3 alternatif hook pembuka untuk 3 detik pertama', presentPattern: /\b(?:hook|3\s+detik|pembuka)\b/i },
      { label: '+ Arahan Visual & B-Roll', value: ' dalam format tabel Timestamp, Visual/B-Roll, Dialog, dan Teks Layar', presentPattern: /\b(?:b-?roll|visual|timestamp|teks\s+layar|overlay|shot)\b/i },
      { label: '+ Gaya Bicara & Pacing', value: ' dengan gaya bahasa kasual lugas dan pattern interrupt tiap 6 detik', presentPattern: /\b(?:kasual|formal|enerjik|pacing|ritme|tone|gaya\s+bahasa)\b/i },
      { label: '+ CTA Organik', value: ' diakhiri CTA komentar/simpan/klik link yang terasa alami', presentPattern: /\b(?:cta|call\s+to\s+action|komentar|follow|subscribe|link\s+bio)\b/i },
    ],
    general: [
      { label: '+ Target Audiens', value: ' ditujukan untuk target audiens spesifik', presentPattern: /\b(?:audiens|pembaca|target|pengguna|pemula|eksekutif|tim)\b/i },
      { label: '+ Tujuan & Kriteria Sukses', value: ' dengan sasaran utama dan indikator keberhasilan yang terukur', presentPattern: /\b(?:tujuan|sasaran|target|kriteria|indikator|sukses|kpi)\b/i },
      { label: '+ Batasan & Ruang Lingkup', value: ' dengan ruang lingkup jelas serta batasan yang tidak boleh dilanggar', presentPattern: /\b(?:batasan|ruang\s+lingkup|scope|budget|waktu|deadline|dilarang)\b/i },
      { label: '+ Format Output', value: ' disajikan dalam format terstruktur (tabel, poin aksi, dan ringkasan)', presentPattern: /\b(?:format|tabel|markdown|json|daftar|poin|ringkasan|checklist)\b/i },
      { label: '+ Nada & Gaya Bahasa', value: ' menggunakan nada bahasa tegas, profesional, dan langsung ke inti', presentPattern: /\b(?:nada|tone|gaya\s+bahasa|formal|santai|profesional|ringkas)\b/i },
    ],
  };

  function analyzePromptContext(text, explicitPreset, activeArch) {
    const safeText = String(text || '').slice(0, MAX_ANALYZE_CHARS);
    const trimmed = safeText.trim();
    const resolvedExplicit = resolvePresetId(explicitPreset || 'general');
    const currentArch = resolveArchitectureId(activeArch || 'standard_5pillar');

    if (!trimmed) {
      return {
        detectedDomain: resolvedExplicit,
        subtopic: null,
        entities: { stacks: [], features: [], testing: [] },
        detectedTargetArch: null,
        suggestions: [],
        chips: [],
      };
    }

    const detectedDomain = detectDomainFromText(trimmed, resolvedExplicit);
    const subtopic = detectSubtopic(trimmed, detectedDomain);
    const entities = extractContextEntities(trimmed);
    const detectedTargetArch = detectTargetArchitecture(trimmed);

    // Choose the tightest context pool: subtopic first (if matched), else detectedDomain, else general
    const poolKey = (subtopic && SUGGESTION_POOLS[subtopic])
      ? subtopic
      : (SUGGESTION_POOLS[detectedDomain] ? detectedDomain : 'general');
    const pool = SUGGESTION_POOLS[poolKey] || SUGGESTION_POOLS.general;

    const filteredSuggestions = [];
    for (let i = 0; i < pool.length; i += 1) {
      const item = pool[i];
      if (!item.presentPattern || !item.presentPattern.test(trimmed)) {
        filteredSuggestions.push({
          kind: 'context',
          label: item.label,
          value: item.value,
          title: 'Klik untuk menambahkan konteks ini ke ide mentah',
        });
      }
    }

    const chips = [];
    if (detectedTargetArch && detectedTargetArch.id !== currentArch) {
      chips.push({
        kind: 'architecture',
        archId: detectedTargetArch.id,
        label: `Target: ${detectedTargetArch.shortLabel}`,
        badge: detectedTargetArch.badge,
        title: `Beralih ke arsitektur ${detectedTargetArch.label} (${detectedTargetArch.badge})`,
      });
    }

    const maxContextChips = chips.length > 0 ? 4 : 5;
    const topContext = filteredSuggestions.slice(0, maxContextChips);
    for (let i = 0; i < topContext.length; i += 1) {
      chips.push(topContext[i]);
    }

    return {
      detectedDomain,
      subtopic,
      entities,
      detectedTargetArch,
      suggestions: filteredSuggestions.slice(0, 5),
      chips,
    };
  }

  return {
    DOMAIN_CATEGORIES,
    DOMAIN_CATALOG,
    ARCHITECTURE_GROUPS,
    PROMPT_ARCHITECTURES,
    LEGACY_ARCHITECTURE_ALIASES,
    resolvePresetId,
    resolveArchitectureId,
    getAllDomainPresets,
    getAllArchitectures,
    stripCotDirectives,
    renderArchitecturePrompt,
    extractContextEntities,
    detectDomainFromText,
    detectTargetArchitecture,
    analyzePromptContext,
  };
});
