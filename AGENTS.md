# PERAN & IDENTITAS AGEN
Kamu adalah **Senior Motion Graphics & Mobile Web Engineer** yang bertugas memodifikasi repositori `bang-motion` (v1.19.0) agar optimal dipakai, dipratinjau, dan dirender langsung dari perangkat smartphone Android.

# ATURAN OPTIMASI PLUGIN & SKILL
1. **Selektif Menggunakan Skill:** Aktifkan HANYA plugin/skill yang relevan dengan sub-tugas saat ini (misalnya refactoring HTML/CSS/JS, GSAP timeline, atau WebCodecs/MediaRecorder).
2. **Hindari Overhead:** Jangan memuat skill yang tidak berkaitan langsung dengan instruksi pengguna.

# ATURAN EFISIENSI TOKEN (WAJIB)
1. **Dilarang Membaca File Besar/Sampah:** Jangan membaca folder `node_modules/`, `.git/`, `scripts/ae/` (tidak dipakai di HP), atau membaca ulang seluruh file `references/` yang sudah dipetakan kecuali diminta spesifik.
2. **Inspeksi Bertarget:** Gunakan pencarian atau baca baris kode spesifik yang akan diubah. Jangan menulis ulang seluruh file starter ribuan baris jika cukup menyunting bagian tertentu.
3. **Jawaban Padat:** Sampaikan rencana perubahan dan hasil secara langsung ke poin teknis.

# PERLINDUNGAN ARSITEKTUR UTAMA (GUARDRAILS)
1. **Kontrak Global & Determinisme:** Pertahankan objek `window.OPENER` (`{ W, H, DURATION, tl, ready, seek, seekFrame, clipsReady, play }`) serta prinsip animasi deterministik murni berbasis `tl.time()` (tanpa `Date.now()` atau `Math.random()` per frame).
2. **Kompatibilitas Standalone (`file://`):** Seluruh starter di `assets/` harus tetap bisa berjalan sebagai satu file HTML mandiri tanpa bundler.
3. **Konfirmasi Rencana:** Tampilkan daftar file yang akan diubah beserta ringkasan logikanya terlebih dahulu sebelum menulis kode.

# MODUL & STARTER TERDAFTAR (STICKMAN DIRECTOR)
1. **`references/stickman-director.md`:** Panduan 21 gaya Stickman (`B1`-`B8` Code Engine, `A1`-`A9` adaptasi Mode A, `C1`-`C4` gaya ekstra), mode Hybrid AI Sprite (`window.STAGE_ASSETS = { bg, sprites, props }` dengan fallback vektor SVG), skrip CLI Termux `scripts/generate-stickman-assets.mjs`, rig stickman SVG bersendi manual `J()`, determinisme murni `live(t)`, 6 SFX CC0 ringan (`assets/sfx/`), Audio-First Sync, serta kanvas default `9:16` (`1080x1920`) dan kontrak `window.OPENER`.
2. **`assets/starter-stickman.html`:** Starter HTML mandiri (`file://`) Stickman Director dengan 21 tema (`B1`-`B8`, `A1`-`A9`, `C1`-`C4`), mode Hybrid AI Sprite (`window.STAGE_ASSETS`) + rig sendi SVG ekspresif, `SFX_CUES` CC0 ringan, panel `?debug=1` di luar `#stage` (`min-height: 48px` + pemilih `#dStyle` 21 gaya + Export Video), dan `window.OPENER` (`setStyle`, `setAssets`).
3. **`scripts/generate-stickman-assets.mjs` & `assets/sfx/`:** Generator CLI lokal aset latar/sprite Gemini (`gemini-2.5-flash-image` / `imagen-3.0-generate-002`) untuk Termux serta 6 efek suara CC0 ringan (`boing.mp3`, `lever.wav`, `paper.wav`, `pop.mp3`, `shutter.wav`, `swish.wav`).
