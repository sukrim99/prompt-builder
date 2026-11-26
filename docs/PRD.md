📋 Product Requirements Document (PRD): Adaptive Prompt-Master Telegram Bot

1. Project Overview

Name: Adaptive Prompt-Master Bot

Objective: Membangun Telegram Bot berbasis Python yang bertindak sebagai Prompt Optimizer interaktif. Bot ini menerima ide kasar dari pengguna, mengklarifikasi jika konteksnya kurang, dan menghasilkan instruksi (prompt) tingkat tinggi yang terstruktur untuk di-copy-paste ke AI lain (ChatGPT/Claude/Gemini).

Target User: Pengguna tunggal (Personal Use) yang sering menggunakan CLI dan AI untuk tugas akademik/profesional.

2. Tech Stack & Architecture

Language: Python 3.10+

Interface: Telegram Bot API (menggunakan python-telegram-bot versi terbaru/v20+).

AI Engine: Google Gemini API (google-generativeai).

Memory/Storage: File JSON lokal (untuk MVP/Fase 1), dirancang agar modular sehingga mudah di-upgrade ke Vector Database (ChromaDB) di masa depan.

Deployment: Dijalankan secara lokal melalui terminal Windows (Fase 1).

3. Core Workflow (Alur Eksekusi)

Input: Pengguna mengirimkan pesan teks (ide prompt kasar) ke bot Telegram.

Evaluation (Agentic Check): Bot menggunakan Gemini untuk mengevaluasi pesan:

Kondisi A (Kurang Konteks): Jika ide terlalu singkat, bot membalas dengan 1-2 pertanyaan klarifikasi spesifik (Interaktif).

Kondisi B (Cukup Konteks): Bot langsung memproses pesan ke tahap Optimasi.

Optimization: Menggunakan framework prompt-master bawaan pengguna + riwayat memori untuk meracik prompt akhir yang detail, deskriptif, dan dinamis.

Output: Bot mengirimkan prompt akhir ke pengguna dalam format code block Markdown agar mudah di-copy.

Feedback Loop: Bot memberikan opsi (bisa berupa Inline Keyboard Buttons: [👍 Setuju & Simpan] atau [🔄 Ulangi]). Jika disetujui, prompt asal dan hasil akhirnya disimpan ke file JSON lokal sebagai konteks pembelajaran (few-shot) untuk request berikutnya.

4. System Prompts & Logic

Prompt Master Integration: Prompt sistem untuk Gemini API harus menginstruksikan LLM untuk menyusun hasil akhir secara dinamis dan tidak kaku, namun tetap memuat elemen esensial (Persona, Konteks, Tugas, Batasan, Format Output) tanpa harus memakai header blok yang kaku.

Memory Retrieval (JSON): Saat bot menerima request baru, bot membaca file JSON (misal memory.json) untuk melihat 3-5 prompt terakhir yang disetujui pengguna, lalu menyisipkannya ke dalam system prompt Gemini sebagai referensi gaya bahasa (Few-Shot Prompting).

5. Implementation Phases (Instruksi untuk AI Coder)

Phase 1 (MVP): Buat struktur folder proyek, set up requirements.txt, koneksi dasar Telegram Bot, pemanggilan dasar Gemini API, dan fitur chat sederhana.

Phase 2: Implementasi logika evaluasi (bertanya balik vs langsung optimasi) dan format output.

Phase 3: Implementasi Feedback Loop (Tombol Inline) dan penyimpanan/pengambilan memori dari file memory.json.

6. Developer Guidelines

Tulis kode yang modular (pisahkan logika Telegram, pemanggilan Gemini API, dan manajemen file JSON ke dalam file/module yang berbeda).

Berikan instruksi yang jelas tentang cara melakukan setup .env untuk token Telegram dan API Key Gemini.

Tambahkan logging dasar ke terminal (menggunakan modul logging bawaan Python) untuk mempermudah debugging lokal.
