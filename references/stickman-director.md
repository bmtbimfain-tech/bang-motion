# Stickman Director: Panduan 21 Gaya, Rig Deterministik & Hybrid AI Sprite

Modul **Stickman Director** memadukan 21 gaya visual (`B1`-`B8` Code Engine, `A1`-`A9` adaptasi Mode A, dan `C1`-`C4` gaya ekstra) dengan arsitektur **Hybrid AI Asset + Deterministic Stage** di Bang Motion Studio. Semua adegan dikemas sebagai satu berkas HTML mandiri (`file://`) dengan sinkronisasi Audio-First, rig sendi SVG manual `J()`, dukungan sprite/latar AI (`window.STAGE_ASSETS`), serta gerak mikro yang 100% deterministik.

---

## 1. Kontrak Arsitektur & Standar Kanvas

Setiap keluaran Stickman Director wajib mematuhi seluruh aturan inti berikut:

1. **Rasio & Kanvas Default 9:16:**
   - Default `ASPECT = '9:16'` (`1080x1920`, `CX = 540`, `CY = 960`), mendukung `16:9` (`1920x1080`) serta parameter URL `?ratio=9:16` / `?ratio=16:9` dan `?style=B1`..`C4`.
   - **Safe Zone UI Vertikal (9:16):** area aman `.safe { inset: 190px 72px 260px }`:
     - Batas atas `>= 190 px` bebas dari judul penting atau kepala tokoh.
     - Batas bawah `>= 260 px` (`y <= 1660`) untuk menempatkan caption agar tidak tertimpa antarmuka Shorts/Reels/TikTok.
     - Sisi kiri dan kanan `>= 72 px` bebas dari elemen kunci.
   - Susun komposisi vertikal bertingkat (atas: tajuk konteks, tengah: tokoh dan properti kontak, bawah aman: caption), bukan sekadar memotong tengah kanvas `16:9`.

2. **Kontrak Global `window.OPENER`:**
   - Wajib mengekspos lengkap `window.OPENER = { W, H, DURATION, tl, ready, seek, seekFrame, clipsReady, play, setStyle, setAssets, ACTING_PRESETS, act }`.
   - `seek(t)` memanggil `tl.pause(t, false)`, mengeksekusi `live(t)`, dan memicu `gsap.ticker.tick()`.
   - `window.OPENER.ready` baru bernilai `true` setelah `document.fonts.ready` dan seluruh gambar di `window.STAGE_ASSETS` selesai dimuat (preload deterministik).

3. **Kompatibilitas Standalone (`file://`) & Panel `?debug=1`:**
   - CSS, JS, dan SVG ditulis inline dalam satu berkas HTML tanpa bundler.
   - Tanpa pemutar di layar (autoplay + loop `onComplete -> play(0)`, `R` ulang, `Space` jeda; `?clean=1` menahan autoplay untuk ekspor CLI).
   - Panel `#dbg` hanya tampil saat `?debug=1` di luar `#stage`, dengan seluruh tombol, dropdown 21 gaya `#dStyle`, dan slider memiliki `min-height: 48px` plus tombol **Export Video** (`WebCodecs` + `mp4-muxer@5.1.3` / cadangan `MediaRecorder`).

4. **Sinkronisasi Audio-First Sync (Wajib):**
   - Teks/caption `say(sel, SEG[i] + 0.12)` muncul tepat `0.12` detik setelah awal segmen ucapan `SEG[i]` (maksimal `0.15` detik).
   - Gerak kamera (`cam()`) dan masuknya aksi berjalan paralel sejak awal segmen, tidak pernah menunda `say()`.
   - Puncak aksi visual (kontak tangan dengan properti, perubahan ekspresi, perubahan pose sprite, `bump()`, atau transisi panggung) terjadi di dalam rentang aktif `[SEG[i], SEG[i+1]]` tepat pada kata kunci.
   - Teks keluar `unsay(sel, end - 0.58)` selesai bersih `0.30` detik sebelum `SEG[i+1]` (atau `0.30` detik sebelum `DUR` pada segmen terakhir).

5. **Larangan Anti-PPT & Kausalitas Visual:**
   - Dilarang memakai `<section>` statis yang di-fade antar-adegan. Pergantian panggung memakai cut tegas atau geser kamera `96 px` (`blur <= 10px`).
   - Wajib memiliki minimal **3 lapis kedalaman** (latar hidup/bertekstur, subjek berlapis + properti kontak berbayangan, dan elemen latar depan ber-parallax).
   - Dilarang menumpuk kartu kaku (`.cut.card`) atau label klise (`BUKTI 01`, `POIN 1`, `STEP 1`).
   - Batas stagnasi gambar utama maksimal `2.5` detik (`3.0` detik pada gaya `B4`).

---

## 2. Katalog Lengkap 21 Gaya Stickman Director

Semua 21 tema di bawah mengunci pasangan warna caption berkontras tinggi **WCAG AA (`>= 4.5:1`)** dan memiliki ciri gambar spesifik di `assets/starter-stickman.html`.

### Kelompok B: 8 Gaya Code Engine (`B1`-`B8`)

| Kode | Nama Gaya | Latar & Palet Utama | Ciri Karakter & Properti | Caption (Kontras AA) |
|---|---|---|---|---|
| **B1** | Minimal Line Art | Kertas `#FDFDFC` + grid persegi tipis `64px` | Ramping 4.5 kepala, outline `#1A1D24` (`5px`), ekspresi besar + keringat, spidol `#D94136`/`#F4C430`/`#2F9E66` | `#1A1D24` di pita `#FDFDFC` |
| **B2** | Colorful Hand-Drawn | Kertas krem `#F6EFE2` tanpa grid | Kepala bulat sederhana, mata titik, mulut pendek, properti muted `#D46A4C`/`#6E9475`/`#547C99` | `#1E1A16` di label `#FFF9EC` |
| **B3** | Retro TV | Bidang gelap `#0F1218` + garis scan CRT | Siluet `#F2F4F8` (`9px`), kepala lingkaran kosong (blank head), sendi membulat, indikator `#E04F45`/`#F0A830` | `#F7F9FC` di pita `#141821` |
| **B4** | Survival Thriller | Malam cel `#141E2B`/`#213145`, bahaya `#CF3B32`/`#F0B938` | Kepala putih ekspresi tegang, headset tunggal, tubuh `#0E141D`, sarung tangan putih membulat | `#FFF9F0` di pita `#121B28` |
| **B5** | Avatar Explainer | Kertas hangat `#F5EFE4` + merah `#D1382E` | Presenter avatar bicara di sudut kanan bawah `.safe` + aktor panggung & properti metafora besar | `#1A1816` di blok `#FFF8ED` |
| **B6** | Dynamic Meme | Latar lukis hangat `#F2E5CE` + `#E89B3C`/`#D6453A` | Garis kuas tebal `#1E171C` (`13px`), jambul rambut, ekspresi meme tajam | `#FFFFFF` di blok `#171319` (`Archivo Black`) |
| **B7** | Pixel Theater | Kanvas piksel gelap `#141926` (`crispEdges`) | Garis `#F4F6FA` + anggota belakang `#C7CBD2` + topi/rompi piksel `#71C4C0`/`#F2B84B` | `#FFF0CC` di pita `#111622` (`IBM Plex Mono`) |
| **B8** | Greek Mythology | Langit Aegea `#2A5C8A`, marmer `#F2E6D0`, emas `#E5AD3B` | Outline `#2B1D14` (`8px`), titik kilau putih di mata, mahkota daun & selempang, pilar kuil | `#FFF6E0` di pita `#241812` (`Cinzel`) |

### Kelompok A: 9 Adaptasi Gaya Mode A (`A1`-`A9`)

| Kode | Nama Gaya | Latar & Palet Utama | Ciri Karakter & Properti | Caption (Kontras AA) |
|---|---|---|---|---|
| **A1** | Classic Black & White | Kanvas putih murni datar `#FFFFFF` (tanpa tekstur) | Kepala berongga putih, garis hitam seragam `#111111` (`6px`), aksen properti jenuh terbatas `#E11D48`/`#2563EB`/`#EAB308` | `#111111` di pita `#FFFFFF` |
| **A2** | Modern Pop | Studio putih `#F8FAFC` + grid lantai perspektif + aksen cyan `#06B6D4` | Stickman berkepala bulat dengan **kupluk merah halus** (`#E11D48`, tanpa pom-pom) dan **kaos kuning** (`#FACC15`) | `#141820` di pita `#F8FAFC` |
| **A3** | Prehistoric Cave | Dinding gua hangat `#593E2B`/`#8A6240` + obor api berkedip di `live(t)` | Kepala putih ekspresi komedi + busana kulit binatang bertotol + garis hitam kasar | `#FFF7E8` di pita `#2B1B12` |
| **A4** | Cozy Storytelling | Latar cerita kartun penuh warna hangat `#FDE8D7` -> `#F5C7A9` | Kepala bulat putih, **torso ramping tertutup isi putih** beroutline `#241E1A`, anggota tubuh garis gelap | `#241E1A` di label `#FFF8EE` |
| **A5** | Historical Cartoon | Latar lukis cerah sejarah + langit biru `#7DB5D8` | Kepala bulat putih dengan **leher putih pendek terhubung**, tunik merah sejarah `#B93829`, **telapak mitten hitam kompak** | `#FFF9EC` di pita `#261C15` |
| **A6** | Amber Noir | Malam plum gelap `#160E1A` + tiang **lampu jalan amber** berpendar di `live(t)` | Kepala hitam matte (`#0F0A12`) bermata krem, **hoodie oranye-merah** (`#E85D2A`), kontras amber hangat | `#FFF4DC` di pita `#160E1A` |
| **A7** | Rubber Hose 1930s | Palet vintage 1930-an sage `#C9CFC4` & gading `#EAE4D3` | Dua jambul lengkung, **mata pie-cut** (belahan segitiga), dan **lengan/kaki melengkung elastis** di `live(t)` | `#1C1B18` di pita `#F4EFE4` |
| **A8** | Studio Ghibli | Langit biru cerah `#63B3ED`, awan putih, bukit hijau gouache `#68A357` | Kepala gading `#FFF8E7`, dua titik mata kecil, garis tinta ramping `#2C2623`, **syal merah berkibar tertiup angin** di `live(t)` | `#1D2922` di pita `#F7F5EA` |
| **A9** | Voxel Sandbox | Dunia kotak isometrik hijau `#5A9E4B` & tanah `#7D5A3B` | **Kepala kubus putih solid**, 2 jambul kotak, mata persegi hitam, torso & tungkai berprofil kotak | `#FFFDF5` di pita `#1B2518` |

### Kelompok C: 4 Gaya Ekstra (`C1`-`C4`)

| Kode | Nama Gaya | Latar & Palet Utama | Ciri Karakter & Properti | Caption (Kontras AA) |
|---|---|---|---|---|
| **C1** | Whiteboard Marker | Papan tulis putih `#FFFFFF` + bingkai aluminium tipis | Spidol hitam `#161B22` dengan **animasi garis menggambar diri (`stroke-dashoffset`)** deterministik di awal panggung pada `live(t)` + spidol merah/biru | `#161B22` di pita `#FFFFFF` |
| **C2** | Chalkboard | Papan kapur hijau tua `#1E382B` + bingkai kayu `#6E472B` | Garis kapur putih gading `#F4F1DE` dan kuning pucat `#F2CC8F` dengan nuansa debu kapur lembut | `#FAF8F0` di pita `#192E24` |
| **C3** | Kinetic Stick Fight | Arena aksi abu muda `#ECEFF4` + lantai keras | Siluet laga tegas `#111318`, **smear frame lengkung deterministik** saat gerak cepat, serta **kilat benturan (impact flash)** sinkron `bump()` di `live(t)` | `#FFFFFF` di blok `#121216` |
| **C4** | Technical Blueprint | Cetak biru teknik `#0E3460` + grid ganda `32px`/`128px` | Garis vektor presisi `#E8F3FF` & cyan `#64DFDF` dengan **garis ukur dimensi** (`430mm`, `9:16`) di sekitar tokoh | `#F0F7FF` di pita `#0B2545` |

---

## 3. Arsitektur Hybrid AI Asset + Deterministic Stage (`window.STAGE_ASSETS`)

Stickman Director mendukung mode **Hybrid AI Asset**: latar dan sprite karakter berkualitas tinggi (hasil API gambar Gemini atau skrip CLI Termux) dipasang di atas rig panggung deterministik:

```js
window.STAGE_ASSETS = window.STAGE_ASSETS || {
  bg: '',       // URL atau data:image/webp|png;base64,... untuk latar panggung bertekstur (tanpa teks)
  sprites: [],  // Daftar URL/dataURL sprite pose karakter per segmen SEG[i]
  props: []     // Daftar URL/dataURL properti panggung utama
};
```

### Aturan Eksekusi Hybrid Sprite di `starter-stickman.html`:
1. **Preload Sebelum `ready`:** Saat halaman memuat, seluruh URL pada `STAGE_ASSETS.bg`, `STAGE_ASSETS.sprites`, dan `STAGE_ASSETS.props` di-preload secara asinkron (dengan batas aman offline) sebelum `window.OPENER.ready = true` dinyalakan.
2. **Pemetaan Pose per Segmen `SEG[i]` & Gerak Deterministik:**
   - Bila `STAGE_ASSETS.sprites.length > 0`, lapis sprite `<image>` menggantikan vektor stickman dan berganti pose deterministik berdasarkan indeks segmen `SEG[i]` aktif pada waktu `t = tl.time()`.
   - Sprite tetap dianimasikan secara hidup di `live(t)` memakai *squash-and-stretch* pernapasan (`sx = 1 + 0.02 * sin(t * 3.1)`, `sy = 1 - 0.02 * sin(t * 3.1)`), perpindahan jalan/lompat, bayangan kontak di lantai, dan paralaks kamera `#world`.
3. **Cadangan Vektor Otomatis:** Bila `STAGE_ASSETS` kosong (`bg === ''` dan `sprites.length === 0`), panggung otomatis merender rig vektor berlapis lengkap sesuai tema aktif (`B1`-`C4`) sehingga deliverable tetap berjalan 100% offline.

### Instruksi Produksi Termux untuk Antigravity (`scripts/generate-stickman-assets.mjs`)

Saat Antigravity diminta merakit video Stickman di Termux/Android dengan aset sprite AI yang menyaingi kualitas repositori `stickman-video-director`, gunakan `GEMINI_API_KEY` dan skrip lokal `scripts/generate-stickman-assets.mjs` sebelum menyusun berkas HTML final:

1. **Siapkan kunci API di lingkungan Termux:**
   ```sh
   export GEMINI_API_KEY="isi-api-key-anda"
   ```
2. **Generate latar bertekstur (tanpa teks di dalam gambar) dan sprite karakter per segmen `SEG[i]`:**
   ```sh
   node scripts/generate-stickman-assets.mjs --kind bg --style A6 --topic "Lampu Jalan Malam Kota" --ratio 9:16 --output tmp/bg.png --emit-json tmp/stage-assets.json --allow-network
   node scripts/generate-stickman-assets.mjs --kind sprite --style A6 --topic "Karakter berpikir" --cue "pose kaget menatap ke atas" --ratio 9:16 --output tmp/sprite-0.png --emit-json tmp/stage-assets.json --allow-network
   node scripts/generate-stickman-assets.mjs --kind sprite --style A6 --topic "Karakter menarik tuas" --cue "pose beraksi menarik tuas" --ratio 9:16 --output tmp/sprite-1.png --emit-json tmp/stage-assets.json --allow-network
   node scripts/generate-stickman-assets.mjs --kind prop --style A6 --topic "Lentera energi" --ratio 9:16 --output tmp/prop-0.png --emit-json tmp/stage-assets.json --allow-network
   ```
   Gunakan `--model imagen-3.0-generate-002` bila ingin memakai model Imagen, atau biarkan default `gemini-2.5-flash-image`.
3. **Suntikkan manifest `tmp/stage-assets.json` ke `window.STAGE_ASSETS`:**
   Salin isi `tmp/stage-assets.json` ke dalam `window.STAGE_ASSETS = ...` pada berkas HTML hasil modifikasi `assets/starter-stickman.html` agar satu berkas HTML tetap mandiri (`file://`).

---

## 4. Rig Sendi Manual `J()`, Determinisme `live(t)`, & `SFX_CUES`

### A. Hierarki Sendi & Proxy `J()`

Grup penempatan statis `place` dipisahkan dari `root` dan sendi anak (`Rthigh/Rshin/Rfoot`, `Lthigh/Lshin/Lfoot`, `torso -> Rarm/Rfore/Rhand, head, Larm/Lfore/Lhand`). GSAP dilarang menyentuh `transformOrigin` atau `rotation` secara langsung pada grup sendi SVG; seluruh putaran ditulis manual lewat `J(el, tx, ty)` agar sumbu putar selalu terkunci di titik engsel lokal.

### B. Larangan Keras Non-Determinisme

Dilarang keras memakai `repeat: -1`, `Math.random()`, `Date.now()`, `performance.now()`, atau loop `requestAnimationFrame` mandiri. Seluruh napas, kedip (`3.45s`), gerak bicara mulut di dalam `[SEG[i]+0.12, nextSeg-0.30]`, siklus jalan `addWalk()`, lompatan `addJump()`, animasi gaya khusus (`stroke-dashoffset` C1, obor A3, lampu jalan A6, kurva elastis A7, syal A8, smear + kilat C3), roda gigi, uap, dan partikel dihitung sebagai fungsi murni `t = tl.time()` di dalam `live(t)`.

### C. Pemetaan Efek Suara `SFX_CUES` (`assets/sfx/`)

Starter menyediakan 6 berkas SFX ringan berlisensi CC0 (`< 150 KB` per berkas) di `assets/sfx/`:
- `paper.wav`: sentuhan papan konsep/awal adegan (`SEG[0] + 0.15`).
- `pop.mp3`: puncak menyala/ide muncul (`SEG[0] + 2.30`).
- `swish.wav`: geser kamera antar-panggung (`SEG[1]`).
- `lever.wav`: tarikan tuas/kontak mekanik (`SEG[1] + 2.45`).
- `shutter.wav`: peluncuran/aksi klimaks (`SEG[2] + 0.65`).
- `boing.mp3`: pantulan selebrasi (`SEG[2] + 1.15`).

`syncSfx(t)` hanya memicu audio saat timeline diputar maju (`!tl.paused() && !recording && !q.has('clean')`) sehingga scrub di `?debug=1` dan export MP4 tetap senyap dan presisi.

---

## 5. Kamus `ACTING_PRESETS`, *Word-Synced Caption*, & Prinsip *One-World Shotlist*

### A. Kamus `ACTING_PRESETS` & Helper `act(presetName, t0, t1, t)`

Untuk mempercepat koreografi akting karakter tanpa menulis keyframe sendi berulang-ulang, `assets/starter-stickman.html` menyediakan kamus `ACTING_PRESETS` berisi 10 pose baku yang dievaluasi deterministik melalui `hero.act(presetName, t0, t1, t)` atau `act(presetName, t0, t1, t)` di dalam `LIVE_LOOPS`:

| Preset | Gerak Sendi & Tubuh | Ekspresi & Mulut | Konteks Adegan |
|---|---|---|---|
| `idle` | Ayunan napas halus badan, kepala, dan lengan | `neutral`, diam | Jeda berdiri alami atau mendengarkan |
| `talk` | Gestur kedua tangan bergantian + anggukan kepala | `neutral`, bicara aktif | Penjelasan langsung atau pembuka hook |
| `think` | Kepala sedikit miring, tangan kanan menyentuh dagu | `neutral`, diam | Merenung, mengajukan pertanyaan, atau jeda penasaran |
| `point` | Condong ke depan, lengan kanan lurus menunjuk properti | `determined`, bicara aktif | Menyorot grafik, papan ide, atau benda utama |
| `shock` | Badan tersentak mundur, kedua tangan terangkat, lompatan pendek | `surprised`, diam | Momen twist, temuan tak terduga, atau alarm |
| `celebrate` | Kedua tangan terangkat membentuk V, pantulan lompat ceria | `happy`, diam | Resolusi berhasil atau klimaks positif |
| `facepalm` | Kepala menunduk, telapak kiri menepuk dahi dengan gelengan pelan | `worried`, diam | Kesalahan fatal, frustrasi, atau ironi komedi |
| `walk` | Siklus langkah paha, betis, dan ayunan lengan berlawanan | `determined`, diam | Perpindahan posisi karakter di panggung |
| `panic` | Lengan bergetar cepat di udara dan langkah kaki panik di tempat | `worried`, bicara aktif | Situasi darurat, kejar-kejaran, atau eskalasi cepat |
| `pull_lever` | Tangan kanan menjangkau lalu menarik tuas dengan tumpuan badan | `determined`, diam | Interaksi mekanik dengan properti panggung |

```js
LIVE_LOOPS.push(t => {
  hero1.act('think', SEG[0] + 0.15, SEG[0] + 1.45, t);
  hero1.act('shock', SEG[0] + 1.65, SEG[0] + 2.35, t);
});
```

Seluruh nilai putaran sendi dihitung murni dari progres waktu `u = (t - t0) / (t1 - t0)` dengan amplop masuk-keluar halus (`smoothstep`) sehingga tetap 100% identik saat timeline di-`seek(t)` ke arah mana pun.

### B. Tipografi *Word-Synced Caption* di `say()`

Fungsi `say(sel, at, opts)` secara otomatis mendaftarkan rentang aktif `[at, end]` (bawaan `end = nextSeg - 0.30`) dan menghitung bobot durasi per panjang kata. Di setiap pembaruan `live(t)`, kata yang sedang aktif diberi kelas `.is-active` (`--cap-act-bg` dan `--cap-act-fg`), sementara kata yang sudah lewat ditandai `.is-spoken`.

- Warna sorotan `--cap-act-bg` (diambil dari `th.capKw`) dan teks `--cap-act-fg` (`#11141B` pada tema gelap, `#FFFFFF` pada tema terang) dikalkulasi di `applyTheme()` sehingga seluruh **21 tema (`B1`-`C4`)** memenuhi kontras WCAG AA `>= 4.5:1`.
- Wadah caption membawa kelas `.say cap-line` di dalam `.safe` sehingga terdeteksi otomatis oleh *Numeric Safe-Zone Gate* pada `scripts/snap.mjs`.

### C. Prinsip *One-World Shotlist* & Standar Gerak Mulus (`#world`)

Untuk menjaga narasi mengalir mulus tanpa getar maupun tumpang tindih, susun setiap segmen di dalam panggung `#world` yang mengikuti 3 hukum gerak mulus:

1. **Gentle Camera Glide:** Perpindahan kamera `#world` antar-segmen `SEG[i]` dibatasi maksimal `60px` pada sumbu X/Y dan perubahan skala maksimal `0.06` (`1.00` ke `1.06`) memakai easing `sine.inOut` atau `power1.inOut` berdurasi `0.9s` hingga `1.2s`. Dilarang lonjakan kamera instan atau easing `back.out`/`elastic` pada `#world` maupun lapisan latar.
2. **Zero Filter Shimmer:** Dilarang menerapkan osilasi `Math.sin` atau efek blur CSS/SVG (`filter="url(#...)"`) pada node bergerak maupun transisi `#world` (`will-change: transform`).
3. **Clean Scene Handover:** Sebelum panggung atau properti segmen baru masuk pada `SEG[i]`, panggung/properti segmen sebelumnya wajib selesai keluar (`autoAlpha: 0`) minimal `0.25s` sebelum `SEG[i]` dimulai agar dua adegan tidak bertumpuk di layar.

---

## 6. Checklist Audit Sebelum Penyerahan

- [ ] Generator naskah VO bebas dari metadata teknis (tidak menyebut "Stickman Director", kode gaya, "rig sendi", "SVG", `ACTING_PRESETS`, atau `live(t)`).
- [ ] `STYLE_ID` dikunci ke salah satu dari 21 gaya (`B1`-`B8`, `A1`-`A9`, `C1`-`C4`) dengan kontras caption dan sorotan *Word-Synced Caption* WCAG AA `>= 4.5:1`.
- [ ] Default rasio `9:16` (`1080x1920`) dengan seluruh elemen penting di dalam `.safe` (`atas >= 190 px`, `bawah >= 260 px`, `sisi >= 72 px`).
- [ ] Memenuhi Standar Global Gerak Mulus: kamera `#world` `sine.inOut`/`power1.inOut` (`0.9s`-`1.2s`, maks `60px` X/Y, skala `1.00`-`1.06`), nol osilasi/blur pada node berfilter SVG (`will-change: transform`), dan handover `autoAlpha: 0` selesai minimal `0.25s` sebelum `SEG[i]`.
- [ ] Bila `window.STAGE_ASSETS` terisi, gambar telah di-preload sebelum `OPENER.ready = true` dan dianimasikan di `live(t)`; bila kosong, rig vektor 21 gaya + `ACTING_PRESETS` tampil utuh.
- [ ] Audio-First Sync aktif (`say` di `SEG[i] + 0.12`, puncak aksi di `[SEG[i], SEG[i+1]]`, `unsay` selesai `0.30` dtk sebelum `SEG[i+1]`).
- [ ] Nol `repeat: -1`, `Math.random()`, `Date.now()`, `performance.now()`, dan nol karakter em dash (`\u2014`).
