# Panduan Render Video Cloud (`renders/`)

Taruh file HTML animasi (dan opsional audio VO) di folder ini untuk dirender otomatis menjadi `.mp4` di GitHub Actions.

## 1. Aturan Pasangan File

Gunakan **nama dasar (basename) yang sama** untuk HTML dan audionya:

```text
renders/
├── video.html        # Wajib (target animasi)
└── video.mp3         # Opsional: audio VO (.mp3 / .wav / .m4a)
```

- **Prioritas deteksi audio:** `.mp3` → `.wav` → `.m4a`.
- **Tanpa file audio pendamping:** Workflow tetap berjalan dan menghasilkan `.mp4` video saja (tanpa track audio).
- **Subfolder:** Boleh menaruh pasangan file di subfolder, misalnya `renders/episode-1/scene.html` + `renders/episode-1/scene.mp3`.

## 2. Kontrak Animasi

- File HTML wajib mengekspos objek `window.OPENER` (`{ W, H, DURATION, tl, ready, seek, ... }`) dan mendukung query `?clean=1` agar panel kontrol/autoplay tertahan saat frame dirender (semua starter di `assets/` sudah mendukungnya).
- Penggabungan audio VO dilakukan langsung oleh `ffmpeg` di server (`libx264`, `yuv420p`, `-crf 18`, `aac 192k`, `-shortest`) supaya sinkron dan jernih.

## 3. Cara Memicu Render (Hemat Kuota)

Workflow **Render Video** hanya menyalakan runner jika dipicu dengan salah satu cara berikut:

1. **Manual (`workflow_dispatch`):**
   - Buka tab **Actions** → pilih **Render Video** → klik **Run workflow**.
   - Isi `file_name` (contoh: `video.html` atau `video`, atau `episode-1/scene.html`).
   - Pilih `fps`: `30` (default, hemat kuota) atau `60`.

2. **Otomatis via Push (`[render]`):**
   - Commit dan push file ke `renders/` dengan menyertakan teks `[render]` pada pesan commit:
     - Default **30 FPS**: `Upload animasi baru [render]`
     - Pilih **60 FPS**: `Upload animasi baru [render] [60fps]`
   - Commit biasa tanpa `[render]` atau perubahan di luar `renders/` tidak akan menyalakan runner sama sekali.

## 4. Mengunduh Hasil

1. Buka tab **Actions** dan pilih proses **Render Video** yang sudah selesai.
2. Unduh file `.mp4` final di bagian **Artifacts** (tersimpan selama **3 hari** untuk menghemat storage).
