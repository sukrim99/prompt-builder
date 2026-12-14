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
      recommendedArch: 'claude_anthropic',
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
      recommendedArch: 'openai_gpt',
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
      recommendedArch: 'standard_5pillar',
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
      recommendedArch: 'claude_anthropic',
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
      recommendedArch: 'coding_agent',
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
      recommendedArch: 'claude_anthropic',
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
      recommendedArch: 'openai_reasoning',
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
      recommendedArch: 'openai_gpt',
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
      recommendedArch: 'standard_5pillar',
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
      recommendedArch: 'standard_5pillar',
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
      recommendedArch: 'standard_5pillar',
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
      recommendedArch: 'openai_reasoning',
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
      recommendedArch: 'gemini_structured',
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
      recommendedArch: 'openai_reasoning',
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
      recommendedArch: 'standard_5pillar',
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
      recommendedArch: 'standard_5pillar',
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
      recommendedArch: 'standard_5pillar',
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
  // 3. 8 CURATED CANONICAL PROMPT ARCHITECTURES (PROMPT_ARCHITECTURES)
  // ==========================================================================
  const ARCHITECTURE_GROUPS = {
    popular_ai: {
      id: 'popular_ai',
      label: 'Model AI Populer',
    },
    specialized: {
      id: 'specialized',
      label: 'Spesialis & Kreatif',
    },
  };

  const PROMPT_ARCHITECTURES = {
    // --- Group 1: popular_ai (6) ---
    standard_5pillar: {
      id: 'standard_5pillar',
      group: 'popular_ai',
      label: 'Universal (Semua AI)',
      shortLabel: 'Universal 5-Pillar',
      reasoningPolicy: 'standard',
      defaultFormat: 'markdown',
      badge: 'Universal',
      badgeTone: 'indigo',
      hint: 'Struktur 5 pilar seimbang (Peran, Konteks, Langkah Kerja, Batasan, Format Output) yang andal di semua AI.',
      llmGuidance: 'Synthesize a balanced, crystal-clear 5-pillar prompt (Role, Context, Instructions, Constraints, Output Format) that reads naturally for humans and performs reliably across all major AI models.',
    },
    openai_gpt: {
      id: 'openai_gpt',
      group: 'popular_ai',
      label: 'ChatGPT (GPT-4o / GPT-5)',
      shortLabel: 'ChatGPT',
      reasoningPolicy: 'standard',
      defaultFormat: 'markdown',
      badge: 'GPT-4o / 5',
      badgeTone: 'indigo',
      hint: 'Format Markdown instructions-first sesuai panduan resmi OpenAI untuk ChatGPT (GPT-4o & GPT-5) dengan pengingat akhir.',
      llmGuidance: 'Follow OpenAI ChatGPT (GPT-4o / GPT-5) best practices: use literal, unambiguous instructions, clear Markdown structure with instructions ahead of reference context, concrete constraints, and an exact output format.',
    },
    claude_anthropic: {
      id: 'claude_anthropic',
      group: 'popular_ai',
      label: 'Claude (Sonnet & Opus)',
      shortLabel: 'Claude',
      reasoningPolicy: 'xml_thinking',
      defaultFormat: 'xml',
      badge: 'Claude',
      badgeTone: 'cyan',
      hint: 'Konteks di awal dengan tag XML semantik bersih, instruksi tenang berbasis alasan, dan pemeriksaan kualitas untuk Claude.',
      llmGuidance: 'Follow Anthropic Claude (Sonnet & Opus) best practices: anchor background context first for strong grounding and caching, write calm rationale-driven instructions without aggressive ALL-CAPS shouting, and specify clear verification criteria.',
    },
    gemini_structured: {
      id: 'gemini_structured',
      group: 'popular_ai',
      label: 'Google Gemini (Pro & Flash)',
      shortLabel: 'Google Gemini',
      reasoningPolicy: 'standard',
      defaultFormat: 'markdown',
      badge: 'Gemini',
      badgeTone: 'cyan',
      hint: 'Menempatkan konteks & fakta referensi di awal sebelum tugas langsung, dilengkapi aturan anti-halusinasi untuk Google Gemini.',
      llmGuidance: 'Follow Google Gemini (Pro & Flash) best practices: place reference context and facts first, separate factual context cleanly from the direct imperative task, enforce explicit anti-hallucination grounding, and specify a structured output format.',
    },
    openai_reasoning: {
      id: 'openai_reasoning',
      group: 'popular_ai',
      label: 'OpenAI Reasoning (o1 / o3 / o4-mini)',
      shortLabel: 'OpenAI o1 / o3',
      reasoningPolicy: 'strip_cot',
      defaultFormat: 'markdown',
      badge: 'Reasoning',
      badgeTone: 'amber',
      hint: 'Spesifikasi ringkas berfokus tujuan akhir untuk model penalaran OpenAI (o1 / o3 / o4-mini); instruksi langkah berpikir manual dihapus otomatis.',
      llmGuidance: 'Follow OpenAI reasoning model (o1 / o3 / o4-mini) best practices: keep specifications minimalist, direct, and goal-first. NEVER include manual Chain-of-Thought (\'think step-by-step\') or <thinking> instructions; focus on exact requirements, hard constraints, and success criteria.',
    },
    deepseek_r1: {
      id: 'deepseek_r1',
      group: 'popular_ai',
      label: 'DeepSeek R1 (Reasoning)',
      shortLabel: 'DeepSeek R1',
      reasoningPolicy: 'strip_cot',
      defaultFormat: 'plain',
      badge: 'Zero-Shot',
      badgeTone: 'amber',
      hint: 'Format ringkas zero-shot siap tempel langsung untuk DeepSeek R1 tanpa basa-basi system prompt; instruksi CoT manual dihapus otomatis.',
      llmGuidance: 'Follow DeepSeek R1 best practices: write a compact, zero-shot single user-turn prompt with no separate system-prompt overhead, no few-shot clutter, and NO manual Chain-of-Thought or <thinking> directives. State goal, task, constraints, and expected output directly.',
    },

    // --- Group 2: specialized (2) ---
    coding_agent: {
      id: 'coding_agent',
      group: 'specialized',
      label: 'Coding Agent (Cursor / Claude Code / Copilot)',
      shortLabel: 'Coding Agent',
      reasoningPolicy: 'standard',
      defaultFormat: 'markdown',
      badge: 'Coding',
      badgeTone: 'emerald',
      hint: 'Alur Baca Kode -> Ubah Minimal -> Verifikasi Tes otomatis, ideal untuk Cursor, Claude Code, dan GitHub Copilot.',
      llmGuidance: 'Follow AI coding assistant (Cursor / Claude Code / GitHub Copilot) best practices: require inspecting existing codebase and invariants first, applying minimal surgical diffs, enforcing edge-case and security guardrails, and supplying exact CLI verification commands.',
    },
    visual_gen: {
      id: 'visual_gen',
      group: 'specialized',
      label: 'Image AI (Midjourney / Flux / Imagen)',
      shortLabel: 'Image AI',
      reasoningPolicy: 'none',
      defaultFormat: 'plain',
      badge: 'Visual',
      badgeTone: 'cyan',
      hint: 'Menyusun PROMPT visual siap tempel, NEGATIVE PROMPT (--no), parameter rasio (--ar), serta ringkasan visual yang mudah dicek.',
      llmGuidance: 'Follow generative image prompting (Midjourney / Flux / Imagen) best practices: specify concrete visual subject, framing, materials, lighting, lens/style descriptors, clean negative exclusions, and aspect-ratio parameters.',
    },
  };

  const LEGACY_ARCHITECTURE_ALIASES = {
    // -> claude_anthropic
    claude: 'claude_anthropic',
    claude_4: 'claude_anthropic',
    claude_sonnet: 'claude_anthropic',
    sonnet_4_6: 'claude_anthropic',
    claude_sonnet_4_6: 'claude_anthropic',
    claude_opus: 'claude_anthropic',
    opus_4_6: 'claude_anthropic',
    claude_opus_4_6: 'claude_anthropic',
    claude_fable: 'claude_anthropic',
    fable_5: 'claude_anthropic',
    fable_5_2: 'claude_anthropic',
    claude_fable_5_2: 'claude_anthropic',
    red_team_audit: 'claude_anthropic',
    // -> gemini_structured
    gemini: 'gemini_structured',
    google_gemini: 'gemini_structured',
    gemini_4: 'gemini_structured',
    gemini_neon: 'gemini_structured',
    neon: 'gemini_structured',
    gemini_2_5: 'gemini_structured',
    gemini_3: 'gemini_structured',
    gemini_4_neon: 'gemini_structured',
    gemini_carbon: 'gemini_structured',
    carbon: 'gemini_structured',
    gemini_4_carbon: 'gemini_structured',
    gemini_argon: 'gemini_structured',
    argon: 'gemini_structured',
    gemini_4_argon: 'gemini_structured',
    gemini_hydrogen: 'gemini_structured',
    hydrogen: 'gemini_structured',
    gemini_4_hydrogen: 'gemini_structured',
    // -> openai_gpt
    chatgpt: 'openai_gpt',
    gpt: 'openai_gpt',
    gpt_4o: 'openai_gpt',
    gpt4o: 'openai_gpt',
    gpt_5: 'openai_gpt',
    gpt5: 'openai_gpt',
    gpt_4_1: 'openai_gpt',
    openai_gpt5: 'openai_gpt',
    structured_json_api: 'openai_gpt',
    data_sql_analytics: 'openai_gpt',
    // -> openai_reasoning
    o1: 'openai_reasoning',
    o3: 'openai_reasoning',
    o4_mini: 'openai_reasoning',
    openai_o3: 'openai_reasoning',
    tot_research: 'openai_reasoning',
    cove_audit: 'openai_reasoning',
    // -> deepseek_r1
    deepseek: 'deepseek_r1',
    r1: 'deepseek_r1',
    // -> coding_agent
    cursor: 'coding_agent',
    claude_code: 'coding_agent',
    copilot: 'coding_agent',
    antigravity_agent: 'coding_agent',
    react_mcp: 'coding_agent',
    // -> visual_gen
    midjourney: 'visual_gen',
    flux: 'visual_gen',
    imagen: 'visual_gen',
    image_ai: 'visual_gen',
    // -> standard_5pillar
    universal: 'standard_5pillar',
    costar: 'standard_5pillar',
    risen: 'standard_5pillar',
    crispe: 'standard_5pillar',
    care_framework: 'standard_5pillar',
    rtf_compact: 'standard_5pillar',
    socratic_tutor: 'standard_5pillar',
    local_small_llm: 'standard_5pillar',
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
  // 4. ARCHITECTURE COMPILER / RENDERER (8 Curated Architectures x 3 Formats)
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
  const COT_LINE_ONLY_RE = /^[ \t]*(?:[-*•]\s*|\d+[.)]\s*)?(?:(?:\*{0,2})?(?:Protokol Penalaran|Reasoning Protocol)(?:\*{0,2})?\s*:|let['’]?s\s+think\s+step[-\s]by[-\s]step|think\s+step[-\s]by[-\s]step|reason\s+step[-\s]by[-\s]step|chain[-\s]of[-\s]thought|show\s+your\s+(?:step[-\s]by[-\s]step\s+)?(?:reasoning|thinking|work)|explain\s+your\s+(?:internal\s+)?(?:reasoning|thinking)|(?:berpikir(?:lah)?|pikirkan|uraikan\s+alur\s+penalaran)\s+(?:secara\s+sistematis\s+)?langkah\s+demi\s+langkah|tunjukkan\s+(?:proses|langkah)\s+berpikir)[^\n]{0,180}$/gim;
  const COT_LINE_PATTERNS = [
    /\b(?:let['’]?s\s+)?think\s+step[-\s]by[-\s]step\b[^.\n]{0,160}\.?/gi,
    /\breason\s+step[-\s]by[-\s]step\b[^.\n]{0,160}\.?/gi,
    /\(\s*chain[-\s]of[-\s]thought\s*\)/gi,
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
    out = out.replace(COT_LINE_ONLY_RE, '');
    for (let i = 0; i < COT_LINE_PATTERNS.length; i += 1) {
      out = out.replace(COT_LINE_PATTERNS[i], '');
    }
    return out
      .replace(/^[ \t]*(?:[-*•]|\d+[.)])[ \t]*$/gm, '')
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  function normalizeBlocks(blocks) {
    const b = blocks && typeof blocks === 'object' ? blocks : {};
    const outVal = b.outputSchema || b.outputFormat || b.output_schema || b.output_format || b.output || b.format || '';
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

  function extractNegativeVisualTerms(constraints) {
    if (!constraints) return '';
    const cleaned = [];
    const lines = String(constraints).split(/\r?\n/);
    for (let i = 0; i < lines.length; i += 1) {
      const item = lines[i]
        .replace(/^\s*[-*•]\s*/, '')
        .replace(/^(?:DO NOT|DILARANG|Avoid|Never)\s+/i, '')
        .replace(/^[\s.]+|[\s.]+$/g, '');
      if (item) cleaned.push(item);
    }
    return cleaned.join(', ');
  }

  function enrichContextWithAudienceTone(contextText, audience, tone, isId, hasAny) {
    if (!hasAny) return contextText;
    const extra = [];
    const ctxLow = String(contextText || '').toLowerCase();
    if (audience && !ctxLow.includes(audience.toLowerCase())) {
      const lbl = isId ? 'Audiens Target' : 'Target Audience';
      extra.push(`${lbl}: ${audience}`);
    }
    if (tone && !ctxLow.includes(tone.toLowerCase())) {
      const lbl = isId ? 'Gaya Bahasa' : 'Tone';
      extra.push(`${lbl}: ${tone}`);
    }
    if (extra.length === 0) return contextText;
    const block = extra.join('\n');
    return contextText ? `${contextText}\n${block}` : block;
  }

  function renderStandard5Pillar(nb, fmt, lang, reasoningDirective) {
    const anyContent = hasAnyBlock(nb);
    const isId = lang === 'id';
    const instParts = [];
    if (nb.instructions) instParts.push(nb.instructions);
    if (reasoningDirective && anyContent) {
      if (fmt === 'markdown') {
        const label = isId ? '**Protokol Penalaran:**' : '**Reasoning Protocol:**';
        instParts.push(`\n${label} ${reasoningDirective}`);
      } else {
        const label = isId ? 'Protokol Penalaran:' : 'Reasoning Protocol:';
        instParts.push(`${label} ${reasoningDirective}`);
      }
    }
    const instJoiner = fmt === 'markdown' ? '\n' : '\n\n';
    const instBody = instParts.join(instJoiner);

    const sections = isId
      ? [
          { md: '## 1. Peran & Keahlian', tag: 'role', plain: 'PERAN & KEAHLIAN:', body: nb.role },
          { md: '## 2. Konteks & Tujuan', tag: 'context', plain: 'KONTEKS & TUJUAN:', body: nb.context },
          { md: '## 3. Langkah Kerja', tag: 'instructions', plain: 'LANGKAH KERJA:', body: instBody },
          { md: '## 4. Batasan & Aturan', tag: 'constraints', plain: 'BATASAN & ATURAN:', body: nb.constraints },
          { md: '## 5. Format Output & Verifikasi', tag: 'output_schema', plain: 'FORMAT OUTPUT & VERIFIKASI:', body: nb.outputSchema },
        ]
      : [
          { md: '## 1. Role & Expertise', tag: 'role', plain: 'ROLE & EXPERTISE:', body: nb.role },
          { md: '## 2. Context & Objective', tag: 'context', plain: 'CONTEXT & OBJECTIVE:', body: nb.context },
          { md: '## 3. Step-by-Step Instructions', tag: 'instructions', plain: 'STEP-BY-STEP INSTRUCTIONS:', body: instBody },
          { md: '## 4. Negative Constraints & Guardrails', tag: 'constraints', plain: 'CONSTRAINTS & GUARDRAILS:', body: nb.constraints },
          { md: '## 5. Output Schema & Verification', tag: 'output_schema', plain: 'OUTPUT SCHEMA & VERIFICATION:', body: nb.outputSchema },
        ];
    return formatSections(sections, fmt, 'master_prompt', '', '\n\n---\n\n');
  }

  function renderArchitecturePrompt(archId, blocks, formatMode, options) {
    const opts = options && typeof options === 'object' ? options : {};
    const resolvedId = resolveArchitectureId(archId);
    const arch = PROMPT_ARCHITECTURES[resolvedId];
    const fmt = ['markdown', 'xml', 'plain'].includes(String(formatMode || '').trim().toLowerCase())
      ? String(formatMode).trim().toLowerCase()
      : 'markdown';
    const lang = opts.lang === 'en' ? 'en' : 'id';
    const isId = lang === 'id';
    const nb = normalizeBlocks(blocks);

    // Apply reasoningPolicy & CoT stripping across ALL 5 pillars + explicit audience/tone
    const policy = arch.reasoningPolicy || 'standard';
    const effectiveDirective = policy === 'standard' ? String(opts.reasoningDirective || '').trim() : '';
    const isStripCot = policy === 'strip_cot';

    const roleVal = isStripCot ? stripCotDirectives(nb.role) : nb.role;
    const rawCtxVal = isStripCot ? stripCotDirectives(nb.context) : nb.context;
    const instVal = isStripCot ? stripCotDirectives(nb.instructions) : nb.instructions;
    const conVal = isStripCot ? stripCotDirectives(nb.constraints) : nb.constraints;
    const outVal = isStripCot ? stripCotDirectives(nb.outputSchema) : nb.outputSchema;

    const rawAudience = typeof opts.audience === 'string' ? opts.audience.trim() : '';
    const rawTone = typeof opts.tone === 'string' ? opts.tone.trim() : '';
    const explicitAudience = isStripCot ? stripCotDirectives(rawAudience) : rawAudience;
    const explicitTone = isStripCot ? stripCotDirectives(rawTone) : rawTone;

    const anyContent = Boolean(roleVal || rawCtxVal || instVal || conVal || outVal);
    const ctxVal = enrichContextWithAudienceTone(rawCtxVal, explicitAudience, explicitTone, isId, anyContent);

    if (resolvedId === 'standard_5pillar') {
      return renderStandard5Pillar(
        {
          role: roleVal,
          context: ctxVal,
          instructions: instVal,
          constraints: conVal,
          outputSchema: outVal,
        },
        fmt,
        lang,
        effectiveDirective
      );
    }

    if (!anyContent) {
      return fmt === 'xml' ? `<prompt architecture="${resolvedId}">\n</prompt>` : '';
    }

    const appendDirective = (baseText) => {
      if (!effectiveDirective) return baseText;
      const prefix = isId ? 'Protokol Penalaran:' : 'Reasoning Protocol:';
      return baseText ? `${baseText}\n\n${prefix} ${effectiveDirective}` : `${prefix} ${effectiveDirective}`;
    };

    switch (resolvedId) {
      case 'openai_gpt': {
        const reminder = isId
          ? 'Ikuti bagian Instruksi Utama secara literal, patuhi seluruh Batasan tanpa terkecuali, dan susun jawaban sesuai Format Output di atas.'
          : 'Follow the Instructions literally, honor every Constraint without omission, and match the Output Format exactly.';
        return formatSections(
          [
            { md: isId ? '# Peran & Tujuan' : '# Role & Objective', tag: 'role_and_objective', plain: isId ? 'PERAN & TUJUAN:' : 'ROLE & OBJECTIVE:', body: roleVal },
            { md: isId ? '# Instruksi Utama' : '# Instructions', tag: 'instructions', plain: isId ? 'INSTRUKSI UTAMA:' : 'INSTRUCTIONS:', body: appendDirective(instVal) },
            { md: isId ? '# Konteks Referensi' : '# Reference Context', tag: 'reference_context', plain: isId ? 'KONTEKS REFERENSI:' : 'REFERENCE CONTEXT:', body: ctxVal },
            { md: isId ? '# Batasan' : '# Constraints', tag: 'constraints', plain: isId ? 'BATASAN:' : 'CONSTRAINTS:', body: conVal },
            { md: isId ? '# Format Output' : '# Output Format', tag: 'output_format', plain: isId ? 'FORMAT OUTPUT:' : 'OUTPUT FORMAT:', body: outVal },
            { md: isId ? '# Pengingat Akhir' : '# Final Reminder', tag: 'final_reminder', plain: isId ? 'PENGINGAT AKHIR:' : 'FINAL REMINDER:', body: reminder },
          ],
          fmt,
          'chatgpt_prompt',
          'architecture="openai_gpt"',
          '\n\n---\n\n'
        );
      }

      case 'claude_anthropic': {
        const claudeConstraints = [
          conVal,
          isId
            ? '- Terapkan setiap batasan di atas dengan jelas dan berbasis alasan yang konsisten tanpa basa-basi.'
            : '- Apply each constraint with calm clarity and sound rationale, avoiding unnecessary filler.',
        ].filter(Boolean).join('\n');
        const qualityCheck = isId
          ? 'Sebelum menyampaikan jawaban akhir, pastikan seluruh klaim berlandaskan Konteks di atas, setiap batasan telah dipatuhi, dan struktur sesuai Format Output.'
          : 'Before delivering the final response, verify that every claim is grounded in the Context above, all constraints are honored, and the structure matches the Output Format.';
        return formatSections(
          [
            { md: isId ? '## Konteks & Latar Belakang' : '## Context & Background', tag: 'context', plain: isId ? 'KONTEKS & LATAR BELAKANG:' : 'CONTEXT & BACKGROUND:', body: ctxVal },
            { md: isId ? '## Peran' : '## Role', tag: 'role', plain: isId ? 'PERAN:' : 'ROLE:', body: roleVal },
            { md: isId ? '## Instruksi Pelaksanaan' : '## Instructions', tag: 'instructions', plain: isId ? 'INSTRUKSI PELAKSANAAN:' : 'INSTRUCTIONS:', body: instVal },
            { md: isId ? '## Batasan & Prinsip' : '## Constraints & Principles', tag: 'constraints', plain: isId ? 'BATASAN & PRINSIP:' : 'CONSTRAINTS & PRINCIPLES:', body: claudeConstraints },
            { md: isId ? '## Format Output' : '## Output Format', tag: 'output_format', plain: isId ? 'FORMAT OUTPUT:' : 'OUTPUT FORMAT:', body: outVal },
            { md: isId ? '## Pemeriksaan Kualitas' : '## Quality Check', tag: 'quality_check', plain: isId ? 'PEMERIKSAAN KUALITAS:' : 'QUALITY CHECK:', body: qualityCheck },
          ],
          fmt,
          'claude_prompt',
          'architecture="claude_anthropic"',
          '\n\n---\n\n'
        );
      }

      case 'gemini_structured': {
        const geminiTask = [
          isId
            ? 'Berdasarkan konteks dan fakta referensi di atas, jalankan tugas berikut secara langsung:'
            : 'Based strictly on the reference context and facts above, execute the following task directly:',
          appendDirective(instVal),
        ].filter(Boolean).join('\n');
        const groundingRules = [
          conVal,
          isId
            ? '- Aturan Grounding: Jadikan Konteks di atas sebagai acuan utama; jika ada data yang belum tersedia, nyatakan secara eksplisit tanpa mengarang.'
            : '- Grounding Rule: Treat the Reference Context above as the primary source of truth; if required data is missing, state it explicitly rather than fabricating.',
        ].filter(Boolean).join('\n');
        return formatSections(
          [
            { md: isId ? '## 1. Konteks & Fakta Referensi' : '## 1. Reference Context & Facts', tag: 'reference_context', plain: isId ? '1. KONTEKS & FAKTA REFERENSI:' : '1. REFERENCE CONTEXT & FACTS:', body: ctxVal },
            { md: isId ? '## 2. Peran & Ruang Lingkup' : '## 2. Role & Scope', tag: 'role_and_scope', plain: isId ? '2. PERAN & RUANG LINGKUP:' : '2. ROLE & SCOPE:', body: roleVal },
            { md: isId ? '## 3. Tugas Utama' : '## 3. Direct Imperative Task', tag: 'direct_task', plain: isId ? '3. TUGAS UTAMA:' : '3. DIRECT IMPERATIVE TASK:', body: geminiTask },
            { md: isId ? '## 4. Batasan & Aturan Grounding' : '## 4. Constraints & Grounding Rules', tag: 'grounding_and_constraints', plain: isId ? '4. BATASAN & ATURAN GROUNDING:' : '4. CONSTRAINTS & GROUNDING RULES:', body: groundingRules },
            { md: isId ? '## 5. Format Output Terstruktur' : '## 5. Structured Output Format', tag: 'output_format', plain: isId ? '5. FORMAT OUTPUT TERSTRUKTUR:' : '5. STRUCTURED OUTPUT FORMAT:', body: outVal },
          ],
          fmt,
          'gemini_prompt',
          'architecture="gemini_structured"',
          '\n\n---\n\n'
        );
      }

      case 'openai_reasoning': {
        return formatSections(
          [
            { md: isId ? '# Tujuan & Konteks' : '# Objective & Context', tag: 'objective_and_context', plain: isId ? 'TUJUAN & KONTEKS:' : 'OBJECTIVE & CONTEXT:', body: ctxVal },
            { md: isId ? '# Sudut Pandang Pakar' : '# Expert Lens', tag: 'expert_lens', plain: isId ? 'SUDUT PANDANG PAKAR:' : 'EXPERT LENS:', body: roleVal },
            { md: isId ? '# Spesifikasi & Kebutuhan' : '# Requirements & Specification', tag: 'requirements', plain: isId ? 'SPESIFIKASI & KEBUTUHAN:' : 'REQUIREMENTS & SPECIFICATION:', body: instVal },
            { md: isId ? '# Batasan Mutlak' : '# Hard Constraints', tag: 'hard_constraints', plain: isId ? 'BATASAN MUTLAK:' : 'HARD CONSTRAINTS:', body: conVal },
            { md: isId ? '# Kriteria Keberhasilan' : '# Success Criteria', tag: 'success_criteria', plain: isId ? 'KRITERIA KEBERHASILAN:' : 'SUCCESS CRITERIA:', body: outVal },
          ],
          fmt,
          'reasoning_prompt',
          'architecture="openai_reasoning" cot="stripped"',
          '\n\n---\n\n'
        );
      }

      case 'deepseek_r1': {
        const lensLbl = isId ? 'Perspektif Pakar:' : 'Expert Perspective:';
        const objCtx = [ctxVal, roleVal ? `${lensLbl} ${roleVal}` : ''].filter(Boolean).join('\n');
        const r1Con = [
          conVal,
          isId
            ? '- Jawab langsung secara ringkas dan akurat dalam satu respons tanpa pengantar bertele-tele.'
            : '- Answer directly, concisely, and accurately in a single zero-shot response without preamble.',
        ].filter(Boolean).join('\n');
        return formatSections(
          [
            { md: isId ? '### Tujuan & Konteks' : '### Objective & Context', tag: 'objective_and_context', plain: isId ? 'TUJUAN & KONTEKS:' : 'OBJECTIVE & CONTEXT:', body: objCtx },
            { md: isId ? '### Tugas Utama' : '### Main Task', tag: 'main_task', plain: isId ? 'TUGAS UTAMA:' : 'MAIN TASK:', body: instVal },
            { md: isId ? '### Aturan & Batasan' : '### Rules & Constraints', tag: 'rules_and_constraints', plain: isId ? 'ATURAN & BATASAN:' : 'RULES & CONSTRAINTS:', body: r1Con },
            { md: isId ? '### Format Jawaban' : '### Answer Format', tag: 'answer_format', plain: isId ? 'FORMAT JAWABAN:' : 'ANSWER FORMAT:', body: outVal },
          ],
          fmt,
          'deepseek_r1_prompt',
          'architecture="deepseek_r1" cot="stripped"',
          '\n\n'
        );
      }

      case 'coding_agent': {
        const workPlan = [
          isId
            ? 'Alur Kerja: 1) Baca kode & invarian yang ada terlebih dahulu -> 2) Terapkan perubahan minimal yang tepat sasaran -> 3) Jalankan verifikasi & tes otomatis.'
            : 'Workflow: 1) Inspect existing code & invariants first -> 2) Apply minimal surgical diffs -> 3) Run automated tests & verification commands.',
          appendDirective(instVal),
        ].filter(Boolean).join('\n');
        const deliverables = [
          outVal,
          isId
            ? '- Sertakan perintah CLI verifikasi (tes/lint/build) yang dapat dijalankan langsung.'
            : '- Include exact CLI verification commands (test/lint/build) ready to run.',
        ].filter(Boolean).join('\n');
        return formatSections(
          [
            { md: isId ? '## Peran & Standar Teknis' : '## Role & Technical Standards', tag: 'role_and_standards', plain: isId ? 'PERAN & STANDAR TEKNIS:' : 'ROLE & TECHNICAL STANDARDS:', body: roleVal },
            { md: isId ? '## Konteks Kode & Invarian' : '## Codebase Context & Invariants', tag: 'codebase_context', plain: isId ? 'KONTEKS KODE & INVARIAN:' : 'CODEBASE CONTEXT & INVARIANTS:', body: ctxVal },
            { md: isId ? '## Rencana Kerja (Baca -> Ubah -> Verifikasi)' : '## Work Plan (Read -> Edit -> Verify)', tag: 'work_plan', plain: isId ? 'RENCANA KERJA (BACA -> UBAH -> VERIFIKASI):' : 'WORK PLAN (READ -> EDIT -> VERIFY):', body: workPlan },
            { md: isId ? '## Batasan Rekayasa' : '## Engineering Guardrails', tag: 'engineering_guardrails', plain: isId ? 'BATASAN REKAYASA:' : 'ENGINEERING GUARDRAILS:', body: conVal },
            { md: isId ? '## Deliverable & Perintah Verifikasi' : '## Deliverables & Verification Commands', tag: 'deliverables_and_verification', plain: isId ? 'DELIVERABLE & PERINTAH VERIFIKASI:' : 'DELIVERABLES & VERIFICATION COMMANDS:', body: deliverables },
          ],
          fmt,
          'coding_agent_prompt',
          'architecture="coding_agent"',
          '\n\n---\n\n'
        );
      }

      case 'visual_gen': {
        const ar = detectVisualAspectRatio({ ...nb, context: ctxVal }, opts.rawInput || opts.raw_input);
        const params = `--ar ${ar} --v 6.1 --style raw --stylize 150`;
        const promptBody = [ctxVal, instVal, roleVal]
          .filter(Boolean)
          .map((p) => p.replace(/\r?\n/g, ' ').trim())
          .join('; ');
        const negBody = extractNegativeVisualTerms(conVal)
          || 'blurry, lowres, watermark, deformed anatomy, oversaturated, text artifacts';

        const briefLines = [`- ${isId ? 'Rasio Aspek' : 'Aspect Ratio'}: ${ar}`];
        if (roleVal) briefLines.push(`- ${isId ? 'Arahan Gaya' : 'Art Direction'}: ${roleVal.split(/\r?\n/)[0]}`);
        if (ctxVal) briefLines.push(`- ${isId ? 'Fokus Subjek & Suasana' : 'Subject & Mood'}: ${ctxVal.split(/\r?\n/)[0]}`);
        if (outVal) briefLines.push(`- ${isId ? 'Catatan Output' : 'Output Notes'}: ${outVal.split(/\r?\n/)[0]}`);
        const visualBrief = briefLines.join('\n');

        if (fmt === 'plain') {
          return formatSections(
            [
              { md: '## PROMPT', tag: 'prompt', plain: 'PROMPT:', body: promptBody },
              { md: '## NEGATIVE PROMPT / --no', tag: 'negative_prompt', plain: 'NEGATIVE PROMPT / --no:', body: negBody },
              { md: '## PARAMETERS', tag: 'parameters', plain: 'PARAMETERS:', body: params },
            ],
            'plain',
            'visual_prompt',
            `architecture="visual_gen" ar="${ar}"`,
            '\n\n'
          );
        }

        return formatSections(
          [
            { md: isId ? '## RINGKASAN VISUAL' : '## VISUAL BRIEF', tag: 'visual_brief', plain: isId ? 'RINGKASAN VISUAL:' : 'VISUAL BRIEF:', body: visualBrief },
            { md: '## PROMPT', tag: 'prompt', plain: 'PROMPT:', body: promptBody },
            { md: '## NEGATIVE PROMPT / --no', tag: 'negative_prompt', plain: 'NEGATIVE PROMPT / --no:', body: negBody },
            { md: '## PARAMETERS', tag: 'parameters', plain: 'PARAMETERS:', body: fmt === 'markdown' ? `\`${params}\`` : params },
          ],
          fmt,
          'visual_prompt',
          `architecture="visual_gen" ar="${ar}"`,
          '\n\n'
        );
      }

      default:
        return renderStandard5Pillar(
          {
            role: roleVal,
            context: ctxVal,
            instructions: instVal,
            constraints: conVal,
            outputSchema: outVal,
          },
          fmt,
          lang,
          effectiveDirective
        );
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
    ['coding_agent', /\b(?:claude\s*code|github\s*copilot|copilot|cursor|windsurf|aider|cline|antigravity|mcp\s+server|model\s+context\s+protocol)\b|\bmcp\b/i],
    ['openai_reasoning', /\b(?:openai\s+)?(?:o3(?:-mini)?|o4-mini|o1)\b|\breasoning\s+model\b/i],
    ['deepseek_r1', /\bdeepseek(?:[-\s]?r1)?\b|\br1\s+model\b/i],
    ['claude_anthropic', /\b(?:claude(?:\s*(?:3|3\.5|3\.7|4|4\.6|sonnet|opus|haiku))?|sonnet|opus|anthropic)\b/i],
    ['gemini_structured', /\b(?:google\s+)?gemini(?:\s*(?:1\.5|2\.0|2\.5|3|4|pro|flash))?\b/i],
    ['openai_gpt', /\b(?:chatgpt|gpt-?5|gpt5|gpt-?4o|gpt4o|gpt-?4\.1|openai)\b/i],
    ['visual_gen', /\b(?:midjourney|flux(?:\.1)?|imagen(?:\s*[234])?|sdxl|stable\s+diffusion|dall-?e|ideogram)\b/i],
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
