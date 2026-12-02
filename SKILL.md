---
name: bang-motion
description: Membangun motion graphic sinematik di browser (promo video, opener, intro, bumper, kinetic typography, explainer/video penjelasan bergambar 16:9 atau 9:16) memakai HTML + CSS + GSAP (+ Three.js bila perlu), dengan hasil yang bergerak seperti video sungguhan, bukan slide presentasi. Gunakan skill ini setiap kali user meminta "video promo", "opener", "intro animasi", "motion graphic", "bumper", "kinetic typography", "animasi teks sinematik", "explainer", "video penjelasan" (jurnalisme visual, kartun edukasi, kolase), atau menunjukkan referensi video promosi/explainer dan ingin dibuatkan versi web-nya, bahkan bila mereka tidak menyebut kata "motion graphic" secara eksplisit. Juga gunakan bila user mengeluh hasil animasi web "seperti PPT/presentasi" dan ingin lebih sinematik, atau ingin merender animasi web menjadi file video MP4, atau ingin explainer kartun/animasi dibangun LANGSUNG di After Effects lewat bridge/MCP Higgsfield.
license: MIT
metadata:
  author: Bang Tutorial
  author_url: https://youtube.com/bangtutorial
  version: "1.19.0"
  updated: "2026-09-14"
  homepage: https://github.com/bangtutorial/bang-motion
---

# Bang Motion: motion graphic web yang bukan PPT

**v1.19.0 · by [Bang Tutorial](https://youtube.com/bangtutorial) · MIT.** Riwayat perubahan di `CHANGELOG.md`;
cara pasang di `README.md`.

Skill ini untuk AI coding agent apa pun (format Agent Skills terbuka).
Isinya hukum dan resep untuk motion graphic yang bergerak seperti video, bukan
presentasi: patuhi sebelum menulis kode.

## Prasyarat: hanya browser

Deliverable (`index.html`) hanya butuh browser modern + internet untuk CDN
(GSAP, font). Python dan Node **opsional**, dipakai hanya untuk alat kerja:
`scripts/serve.py` (server no-cache, cuma perlu bila memakai module lokal),
puppeteer (snapshot/verifikasi otomatis, `scripts/export-frames.mjs` -> MP4).
Kalau user tidak punya keduanya (misalnya langsung dari browser HP):
(1) tetap bangun satu-berkas, buka lewat klik dua kali;
(2) verifikasi visual lewat `?debug=1` (panel scrub) dan screenshot manual per detik kunci;
(3) untuk export video langsung tanpa Node/Puppeteer, buka `?debug=1` lalu tekan
**Export Video** (merekam deterministik per frame memakai `WebCodecs` + `mp4-muxer`
atau cadangan `MediaRecorder` pada resolusi penuh `1920x1080` / `1080x1920`,
bebas drop frame walau FPS layar HP turun). Jangan pernah membuat deliverable yang butuh
`npm install` untuk DITONTON.

**ffmpeg juga opsional.** Cek dulu (`ffmpeg -version`); bila tidak ada:

| Kebutuhan | Dengan ffmpeg | Tanpa ffmpeg |
|---|---|---|
| Sinkron VO (batas kalimat/paragraf) | `silencedetect` | `scripts/vo-pauses.html` (buka di browser, pilih audio, salin `SEG`/`PARA`; hasilnya sama persis berbasis Web Audio, tanpa instal) |
| Durasi/format audio | `ffprobe` | angka `DUR` dari vo-pauses.html; browser memutar wav/mp3/m4a/ogg langsung |
| Export MP4 | gabung PNG dari export-frames.mjs | buka `?debug=1` dan tekan tombol **Export Video** langsung di browser/HP (WebCodecs MP4 / MediaRecorder, tanpa instal) |
| Mempelajari video referensi (ekstrak frame) | `fps=` + `tile=` | minta user mengirim screenshot di detik kunci, atau buka videonya di browser dan potret pada detik tertentu |

Tanpa ffmpeg alur explainer tetap lengkap sampai sinkron VO maupun export video client-side; CLI Node + ffmpeg hanya diperlukan bila ingin render batch headless 60 fps di desktop.

## Player: tidak ada, autoplay, loop

Default deliverable: **tanpa panel/player apa pun di layar**, langsung
memutar saat dibuka, dan mengulang dari awal saat selesai (`onComplete →
play(0)`; bila ada suara, audio ikut diulang). Kontrol tersembunyi: R ulang,
Space jeda. Panel kontrol hanya muncul dengan `?debug=1` (alat review dan
export di luar `#stage` agar tombol Play/Pause, Reset, Export Video, dan slider
timeline tetap besar, responsif, dan nyaman digeser jari di layar HP),
dan `?clean=1` menahan autoplay untuk export. Ada suara? Coba `play()`
langsung; bila diblokir browser, tahan di frame 0 dan mulai pada klik
pertama, tanpa teks "ketuk untuk mulai". Ini sudah tertanam di semua
starter.

## Panggung & Rasio Aspek: 16:9 vs 9:16 (Shorts / Reels / TikTok)

Semua starter di `assets/` mendukung dua rasio panggung melalui satu
konstanta `ASPECT` (`'16:9'` untuk `1920x1080` atau `'9:16'` untuk `1080x1920`)
serta override URL `?ratio=9:16` / `?ratio=16:9` untuk pratinjau instan:

- **Deteksi otomatis (wajib):** bila user menyebut **Shorts**, **Reels**,
  **TikTok**, **Story**, atau **video vertikal / portrait**, otomatis setel
  `ASPECT = '9:16'` (`1080x1920`) tanpa perlu bertanya ulang soal rasio.
  Untuk topik umum tanpa penyebutan format vertikal, pertahankan default
  `16:9` (`1920x1080`).
- **Reflow vertikal, bukan sekadar mengecilkan 16:9:** jangan memeras
  komposisi horizontal ke lebar `1080`. Susun elemen secara vertikal
  (atas, tengah, bawah), bungkus baris teks judul menjadi 2 sampai 3 baris
  pendek (`max-width: 860px` sampai `920px`), gunakan gerak kamera vertikal
  (`y`) dan kedalaman (`z`) berpusat pada `(CX, CY) = (W/2, H/2)`, serta
  pastikan gambar latar/kanvas tetap full-bleed `1080x1920`.
- **Safe zone UI platform (Shorts/Reels/TikTok):** pada `9:16`, jaga teks
  penting, angka utama, dan subjek agar bebas dari batas atas `>= 190 px`
  (status bar/judul), batas bawah `>= 260 px` (caption/audio bar), dan
  tepi kanan `>= 72 px` (ikon aksi sosial). Semua starter menyediakan CSS
  helper `.safe` (`inset: 190px 72px 260px` saat `data-ratio="9:16"`).

## Larangan struktural: uji PPT yang bisa diperiksa mekanis

Model lain (dan kamu, bila lelah) akan jatuh ke pola ini walau sudah membaca
hukum di bawah. Sebelum menyerahkan, cek KODE, bukan perasaan:

1. `grep -c "class=\"scene\"\|<section" index.html` (bila >= 3 adegan
   berupa `<section>` yang dinyalakan-dimatikan dengan `autoAlpha`/opacity
   → itu slide deck). Adegan harus berganti karena DUNIA/KAMERA bergerak
   (kamera bergerak, whip ke sudut lain, push-through, latar berganti),
   bukan karena section di-fade. Pengecualian yang sah: **kartun panggung**
   (`references/kartun-panggung.md`) memakai cut/geser 96 px antar panggung:
   boleh, karena tiap panggung hidup penuh (>= 10 benda beraksi), bukan
   gambar diam yang di-fade.
2. Ada benang merah visual yang bertahan: satu subjek (aksi kontinu) ATAU
   satu dunia kolase/kertas/putih yang disusuri kamera (kartun, foto,
   katalog, sketsa). Foto full-bleed berganti-ganti tanpa dunia bersama →
   PPT. Satu gambar + satu kalimat per adegan, berganti tiap adegan →
   tetap slideshow walau kameranya bergerak: tiap adegan minimal punya
   3 lapis kedalaman (latar bergradien/bertekstur hidup, subjek utama multi-lapis
   dengan bayangan & cahaya konsisten, elemen latar depan) yang masuk bertahap
   dengan stagger 50-90ms (explainer.md "Satu adegan = 3-5 elemen").
3. Per adegan hitung node teks: eyebrow/kicker + judul + body/kredit = 3
   tingkat → PPT. Maksimum dua: satu angka/kalimat besar + satu label dunia.
   Dilarang menumpuk kotak kartu kaku (`.cut.card`) atau label arsip klise
   (`BUKTI 01`, `POIN 1`, `BAGIAN 1`, `STEP 1`) kecuali konsep `visual-journalism`
   atau `white-catalog` dipilih eksplisit. Dokumen/stempel berisi <= 3 baris
   pendek dihitung objek, bukan tingkat teks.
4. Ken Burns (scale 1.0→1.05 pada foto) sebagai satu-satunya gerak → PPT.
   Gerak tiap detik harus datang dari fungsi deterministik `live(t)` berbasis
   `t = tl.time()` di `onUpdate` dan BAHASA GERAK LATAR yang dipilih di
   style brief dari menu `techniques.md` §7c (partikel atmosfer, kilau cahaya,
   jarum/meteran, gelombang, kedipan, ayunan halus). Batang/garis/potongan yang
   melintas ke samping ("lane", "range", "streak", hujan partikel horizontal)
   SUDAH dipakai dua proyek berturut-turut dengan nama berbeda: itu bukan default;
   hanya bila tema memang kecepatan/aliran, dan tidak boleh dua proyek berturut-turut.
5. Transisi hanya fade + scale bump + light leak di semua cut → template PPT.
   Whip ke sudut lain, cut ke instrumen (peta/speedometer/profil), push-through.
6. Explainer dimulai dari starter GAYANYA: `starter-explainer-kartun`,
   `-jurnalisme`, `-katalog`, `-sketsa` (mode kolase: siluet SVG berlapis bertepi
   kertas `#F3EEDD` + selotip bergerigi `.tape`, tanpa URL gambar eksternal),
   `starter-explainer` (aksi kontinu: dunia mengalir), atau
   `starter-explainer-panggung` (kartun panggung: satu panggung per adegan,
   rig sendi, kamera hanya di dalam panggung). Yang kolase satu rig; yang
   panggung rignya lain. BUKAN dari `assets/starter-opener.html`
   (opener teks), dan bukan dari nol.

7. **Miniatur adalah slide.** Kamera zoom < 1,08 sehingga rumah sebesar ibu
   jari dan tanah kosong mengisi separuh layar → PPT walau semua bergerak.
   Dunia dipecah jadi panggung seukuran frame, bukan satu peta besar yang
   dijelajahi (`kartun-panggung.md` Hukum 1).

8. **Kerangka template (opener/promo).** Cek rundown dan kode: adegan pertama
   berupa teks yang diperbesar lalu keluar ke kiri; tiga tile/kartu fitur
   sejajar; kotak input/searchbar yang diketik; urutan hook → fitur → fitur →
   janji → logo → CTA. Dua atau lebih tanpa tuntutan konsep → template, walau
   kulitnya baru. Pilih ulang kerangka dari `references/opener-konsep.md`.

Gagal satu poin saja → rombak sebelum ditunjukkan ke user.

## Jenis pekerjaan yang dicakup

Skill ini untuk motion graphic web secara UMUM. Explainer hanya salah satu
jenis: ia punya dokumen sendiri karena strukturnya beda, bukan karena ia
yang utama.

Starter dinamai menurut kategorinya: `starter-opener.html` untuk opener, promo,
bumper, intro, dan kinetic typography; `starter-explainer-*.html` untuk explainer,
dengan akhiran mode/gaya (`-kartun`, `-jurnalisme`, `-katalog`, `-sketsa` = kolase;
tanpa akhiran = aksi kontinu; `-panggung` = kartun panggung);
`starter-canvas-shorts.html` (Paket C) untuk video vertikal/landscape multi-scene
berbasis HTML5 Canvas 2D `(ctx, s)`; `starter-stickman.html` (Stickman Director)
untuk animasi karakter berartikulasi penuh 4 preset utama (`SD1`-`SD4`) plus
kompatibilitas 21 tema legacy (`B1`-`C4`), 8 pose Anticipation/Follow-Through,
rotasi 5 shot framing anti-monoton, 4 mode `STYLE_CAP`, Word-Synced Caption
berbobot tanda baca + CJK/RTL, One-World Camera (`#world`), Hybrid AI Sprite
& rig sendi `J()`; `starter-paper-diorama.html` untuk panggung 3D berlapis
(`PD1`, `PD5`-`PD8` kertas vs `PD2`-`PD4` non-kertas);
`starter-captions-greenscreen.html` untuk overlay takarir chroma-key `#00FF00`;
serta `starter-cartoon-story.html` (Starter #12 Cartoon & 3D Character Story)
untuk cerita karakter 2.5D/3D (`CS1`-`CS4`) 100% bebas kertas dengan lingkungan
4 lapis DoF statis. Kartun panggung adalah mode explainer (gaya 6), bukan
kategori sendiri: tujuannya tetap menjelaskan dengan VO, yang berbeda hanya cara
produksinya.

| Jenis | Durasi lazim | Ciri | Resep |
|---|---|---|---|
| Opener / promo produk | 25–40 dtk | satu konsep dari menu (kerangka lahir dari produk, bukan urutan baku), satu momen istimewa, penutup brand | `references/opener-konsep.md` + alur kerja di bawah + `references/techniques.md` |
| Bumper / ident / logo sting | 3–8 dtk | logo build-on, satu gerak tanda tangan, selesai sebelum penonton sadar | `techniques.md` (logo build-on, light leak) |
| Intro / outro kanal | 5–12 dtk | nama kanal + tanda tangan gerak yang sama tiap episode | alur kerja di bawah |
| Kinetic typography / lirik | 15–60 dtk | teks adalah subjek; split per kata/huruf; ritme mengikuti audio | `techniques.md` (split + blur berarah, pan 3D per kata) |
| Title / lower third / bumper segmen | 2–6 dtk | elemen kecil di atas footage, masuk-keluar bersih, latar transparan | `techniques.md` |
| Explainer / video penjelasan | 30–90 dtk | fakta bersumber, entitas tampil, sudut pandang berganti, lima gaya | `references/explainer.md` + starter per gaya |
| Shorts / klip geometri Canvas 2D | 5–30 dtk | grafis kanvas 2D cepat, audio synth prosedural tanpa aset eksternal, subtitle kata-per-kata, default 9:16 | `assets/starter-canvas-shorts.html` (Paket C di bawah) |
| Stickman Director (SD1-SD4 + Legacy) | 10–60 dtk | `SD1`-`SD4` + legacy `B1`-`C4`, rig artikulasi penuh `J()` & rig wajah multi-lapis, 8 pose Anticipation/Follow-Through, rotasi 5 shot framing anti-monoton, 4 `STYLE_CAP` + CJK/RTL, One-World `#world`, Hybrid AI Sprite (`window.STAGE_ASSETS`), SFX CC0 (`assets/sfx/`), default 9:16 | `references/stickman-director.md` + `assets/starter-stickman.html` |
| Paper Diorama (Multi-Material) | 10–60 dtk | `PD1`/`PD5`-`PD8` kertas karton (`paperEdge`, `feTurbulence`, `feDropShadow`) vs `PD2`-`PD4` non-kertas (cat air, clay 3D, voxel `crispEdges`), >= 4 lapis kedalaman, paralaks `#world` deterministik, 4 `STYLE_CAP` + CJK/RTL, default 9:16 | `references/paper-diorama.md` + `assets/starter-paper-diorama.html` |
| Green-Screen Captions (Chroma #00FF00) | 10–70 dtk | latar chroma `#00FF00` (+ `?bg=dark`/`transparent`), Word-Synced Caption kinetik kontras tinggi anti-spill, terkunci dalam safe zone 9:16 | `assets/starter-captions-greenscreen.html` |
| Cartoon & 3D Character Story (`CS1`-`CS4`) | 10–180+ dtk | preset `CS1` 2.5D, `CS2` Blocky 3D, `CS3` Soft Clay 3D, `CS4` Ink-Painted Anime; 100% bebas kertas/diorama; lingkungan 4 lapis DoF statis; rotasi 4 shot framing; napas + kedip + pupil + lip-sync 4 bentuk di `live(t)`; 4 `STYLE_CAP` + CJK/RTL | `references/cartoon-story.md` + `assets/starter-cartoon-story.html` |

## Explainer dan karakter: baca sebelum menentukan shot

Untuk explainer kartun edukasi flat berkarakter (gaya keenam, **kartun
panggung**), atau revisi yang terasa seperti slideshow/miniatur, baca
`references/kartun-panggung.md`: satu panggung per adegan, zoom 1,08–1,95,
kontinu di dalam panggung dan cut/geser 96 px di antaranya, rig sendi dengan
transform manual, nol caption, palet flat cerah. Bedakan kalimat, beat visual,
framing, dan pergantian panggung. Untuk membangunnya langsung di After Effects, baca
`references/ae-bridge-higgsfield.md`. Pedoman khusus explainer ini memperjelas
aturan opener di bawah; contoh font, jumlah scene, dan efek bukan resep universal.

## Paket C: HTML5 Canvas 2D Multi-Scene (starter-canvas-shorts.html)

Untuk video **Shorts/Reels/TikTok** bergaya grafis prosedural, diagram hidup, atau
geometri kertas di **HTML5 Canvas 2D** yang ringan di perangkat mobile, mulai dari
`assets/starter-canvas-shorts.html` (standalone `file://`, default `ASPECT = '9:16'`
1080x1920 dan mendukung `'16:9'` 1920x1080 atau `?ratio=`). Semua animasi tetap
didorong oleh GSAP master timeline `tl` dan kontrak penuh `window.OPENER`.

Susun daftar adegan di array `SCENES = [{ id, dur, draw(ctx, s) }]`. Setiap frame,
runner menghitung waktu adegan aktif dan menyuntikkan `(ctx, s)` ke `draw(ctx, s)`:

- **Waktu & ruang panggung:** `s.t` (waktu lokal adegan dalam detik), `s.dur`
  (durasi adegan), `s.p` (progres `0..1`), `s.gt` / `s.gdur` (waktu global),
  serta dimensi (`s.w`, `s.h`, `s.cx`, `s.cy`, `s.portrait`).
- **PRNG deterministik `s.rand(seed)`:** mengembalikan angka `[0, 1)` yang
  selalu sama di setiap seek/frame export. Dilarang memakai `Math.random()`.
- **Efek suara prosedural `s.sfx(type, at, vol, pitch)`:** memicu synthesizer Web
  Audio bawaan secara otomatis hanya saat timeline berjalan maju (aman saat scrub
  & render). Tujuh tipe suara yang tersedia: `'tick'`, `'pop'`, `'thud'`,
  `'paper'`, `'click'`, `'ding'`, dan `'swish'`.
- **Subtitle otomatis `s.caption(words, opts)`:** menggambar teks kata-per-kata di
  zona aman panggung. Tiap entri berbentuk `{ text: 'kata', at: 0.35, key: true }`
  (`key: true` menyorot kata kunci dengan blok aksen kontras tinggi).
- **Ekspor video langsung:** tombol **Export Video** di panel `?debug=1` langsung
  menangkap `<canvas id="cv">` via `WebCodecs` / `MediaRecorder` pada resolusi
  penuh tanpa overhead tangkapan DOM.

## Hukum #1: Ini video, bukan slide (Audio-First Sync & Kedalaman >= 3 Lapis)

Penyakit paling umum: model menyusun adegan seperti slide (judul + sub-judul
+ body copy + deretan badge). Itu langsung terbaca "PPT" dan akan ditolak.

Aturan kerasnya:

- **Audio-First Sync (wajib di semua starter):**
  1. Setiap potongan ucapan `SEG[i]` wajib memunculkan teks (`say('#l...', SEG[i] + 0.12)`)
     paling lambat 0.15 detik setelah suara mulai, lalu menghilangkannya (`unsay`)
     sekitar 0.30 detik sebelum `SEG[i+1]` dimulai agar tidak terlambat maupun tumpang tindih.
  2. Gerak kamera (`look`, `home`, `into`, `settle`) berjalan bersamaan (paralel)
     dengan kemunculan teks dan objek, tidak pernah menunda `say()`.
  3. Puncak aksi visual (stempel dibanting + `bump()`, benturan objek, grafik
     melonjak, transisi adegan) wajib terjadi di dalam rentang aktif `SEG[i]`
     hingga `SEG[i+1]` tepat saat kata kunci diucapkan.
- **Video bukan slide PPT (kedalaman minimal 3 lapis):** Dilarang memakai `<section>`
  statis atau fade antar-kartu; setiap adegan wajib memiliki gerak kamera aktif
  (`#world`) dan minimal 3 lapis kedalaman: (1) latar bergradien/bertekstur hidup,
  (2) subjek utama multi-lapis dengan bayangan dan pencahayaan konsisten, serta
  (3) elemen latar depan yang bergerak ber-parallax.
- **Untuk opener: satu kalimat pendek + maksimal satu objek utama per adegan.** Tidak ada
  kicker ("01 - FITUR"), sub-judul, paragraf keterangan, chip/badge fitur,
  atau metadata teknis (nama package, URL panjang). Chip, tombol, dan label yang
  merupakan bagian UI produk yang sedang dipakai tidak termasuk.
- **Anti-Kartu Kaku & Anti-Label Klise:** Bangun visual konkret yang lahir dari narasi;
  dilarang menumpuk kotak kartu generik (`.cut.card`) atau label nomor arsip klise
  (`BUKTI 01`, `POIN 1`, `BAGIAN 1`, `STEP 1`) kecuali konsep `visual-journalism`
  atau `white-catalog` dipilih eksplisit. Mode kolase wajib memakai siluet SVG
  berlapis bertepi kertas (`#F3EEDD`) dan selotip bergerigi (`.tape`), tanpa
  URL gambar eksternal.
- **Informasi baru = respons visual baru.** Pada explainer, ubah keadaan/aksi
  di dunia yang sama bila masih berhubungan; pergantian kalimat tidak wajib mengganti shot.
- **Daftar poin diganti visual, bukan otomatis tiga tile.** Pilih cara dari
  menu fitur di `references/opener-konsep.md` (satu fitur didemokan, kata
  berganti, objek bertransformasi, kartu dikocok, grid tile…); dua opener
  berturut-turut tidak memakai cara yang sama.
- **Adegan harus hidup.** Kamera boleh menetap saat objek membawa aksi.
  Gerakkan kamera untuk mengikuti atau mengungkap sesuatu; jangan mengandalkan
  teks fade/slide di atas latar diam, atau pan/zoom berulang di semua segmen.
- **"Zoom in-out" = ukuran shot, bukan napas kamera.** Bila video terasa statis atau
  user meminta zoom, kamera mendekat ke elemen yang sedang bercerita (medium close-up
  / close-up) lalu mundur ke wide mengikuti ketukan isi; napas beberapa persen hampir
  tak terlihat (`techniques.md` §3b).

Baca `references/anti-ppt.md` SEBELUM mendesain adegan, berisi daftar
pelanggaran nyata beserta perbaikannya.

## Hukum #2: Fisika Keyframe, Deterministik, dan Zero Dead Frame (`live(t)`)

Tidak ada satu baris pun yang membaca jam sistem. Semua visual dan gerak mikro
adalah fungsi murni `t = tl.time()` (waktu timeline GSAP) di `onUpdate`:

- **Fisika keyframe & stagger:** Gunakan kurva akselerasi alami (`power3.out`,
  `back.out`, `expo.out`) dan *stagger* 50-90ms antar-elemen agar gerakan berbobot
  dan tidak kaku (`back.out` hanya untuk aksen mikro elemen lokal, dilarang pada `#world` atau lapisan latar).
- **Zero Dead Frame (`live(t)`):** Setiap detik wajib memiliki gerak hidup mikro
  (partikel atmosfer, kilau cahaya, jarum/meteran, gelombang, kedipan, atau ayunan
  halus) yang dihitung deterministik di `live(t)` pada `tl`'s `onUpdate`.
- **Dilarang non-determinisme:** Nol pemakaian `repeat: -1`, `Math.random()`, atau
  `Date.now()`. Spektrum, angka berjalan, partikel, getar kamera (sinus frekuensi
  tinggi), dan objek mengalir (tween JARAK, bukan akumulasi kecepatan per frame)
  menjamin scrub dan render MP4 per frame selalu identik.

## Standar Global Gerak Mulus & Penyutradaraan (Seluruh 12 Starter)

Aturan wajib berikut berlaku untuk seluruh video yang dihasilkan dari starter `01` sampai `12`:

1. **Gentle Camera Glide:** Perpindahan kamera `#world` antar-segmen `SEG[i]` dibatasi
   maksimal `60px` pada sumbu X/Y dan perubahan skala maksimal `0.06` (`1.00` ke `1.06`)
   dengan kurva easing halus `sine.inOut` atau `power1.inOut` berdurasi `0.9s` hingga
   `1.2s`. Dilarang keras lonjakan kamera instan atau easing `back.out`/`elastic` pada
   `#world` maupun lapisan latar.
2. **Zero Filter Shimmer:** Dilarang keras menerapkan osilasi `Math.sin` atau gerak
   berulang pada grup maupun elemen SVG yang memiliki atribut `filter="url(#...)"`
   (`feDropShadow`, `feGaussianBlur`, `feTurbulence`). Elemen berfilter harus statis
   atau hanya ikut bergeser linear bersama kamera `#world` dengan `will-change: transform`,
   sedangkan gerak lokal ditempatkan pada grup saudara tanpa atribut `filter`.
3. **Clean Scene Handover:** Sebelum properti, karakter, atau ilustrasi adegan baru
   masuk pada `SEG[i]`, objek adegan sebelumnya wajib sudah selesai keluar (`autoAlpha: 0`)
   minimal `0.25s` sebelum `SEG[i]` dimulai agar tidak pernah ada dua objek adegan
   bertumpuk di layar.
4. **Standar Penyutradaraan Profesional Per Segmen `SEG`:**
   - Setiap `SEG[i]` wajib merinci keempat unsur nyata: `[Shot Framing & Posisi Karakter]` (wajib berganti dari segmen sebelumnya, anti-monoton tengah), `[Akting Tubuh, Ekspresi Wajah & Secondary Motion]` (rig berartikulasi/2.5D/3D + Anticipation 0.12-0.18s & Follow-Through + napas/kedip/pupil/lip-sync 4 bentuk di `live(t)`), `[Latar Lingkungan 4 Lapis & Properti Interaktif]` (mematuhi pemisahan Kertas vs Non-Kertas), serta `[Takarir Verbatim]` (potongan 100% kata demi kata naskah aktif berbobot panjang huruf & tanda baca dalam 4 mode `STYLE_CAP` + CJK/RTL WCAG AA >= 4.5:1).
   - Untuk produksi ber-VO & proyek panjang: gunakan `buildVoiceDeliveryPrompt()` 4 babak + pelafalan asli bahasa target (`OUTPUT_LANGUAGES`) serta mode **Longform Multi-Babak 16:9** saat membuat chapter panjang (`studio.js` + `brief.html`).

## Hukum #3: Gaya lahir dari tema, bukan dari starter, bukan dari referensi

Kegagalan yang umum: opener untuk produk lain keluar dengan kulit PERSIS
opener produk sebelumnya (gelap, aksen biru, glow, nebula, font yang sama),
karena model mengambil gayanya dari starter. Animasinya bisa bagus, tetap
gagal: opener adalah wajah produk, dan dua produk tidak boleh berwajah sama.

1. **Style brief dulu, kode belakangan.** Sebelum menyentuh starter, tulis
   enam baris ini dan tunjukkan ke user bersama rundown adegan:
   - tema/produk + tiga kata sifat perasaan yang ingin ditinggalkan;
   - **konsep & sidik jari struktur** (opener/promo): tiga kandidat konsep dari
     `references/opener-konsep.md`, satu dipilih dengan alasan dari produk, lalu
     `konsep · jumlah adegan · objek utama tiap adegan · pembuka · penutup`;
   - palet: satu warna utama DARI brand/tema (logo, ikon aplikasi, situs,
     kemasan), satu warna latar, satu aksen: sebutkan hex DAN sumber tiap
     warna; warna yang bukan dari brand ditulis "turunan: alasan";
   - font display yang punya karakter sesuai perasaan itu (bukan
     Poppins/Inter/Roboto/Montserrat/Arial) + font pendamping; pengecualian:
     konsep klaim → cara → hasil memakai font UI produk sendiri
     (`references/opener-konsep.md`);
   - penekanan teks: tanpa sorotan kata, atau satu bentuk sorotan (sebutkan).
     Sorotan kata OPSIONAL, bukan bawaan setiap opener;
   - bahasa latar per segmen: satu arah dari tabel "Arah gaya" untuk semua,
     atau rencana pergantian (segmen mana ganti, ke apa, kenapa, dipicu apa);
   - tanda tangan gerak: satu jenis gerak yang diulang sebagai identitas
     (wipe objek, roll 3D per kata, kertas terbang, garis yang menggambar,
     blok warna menabrak tepi…);
   - gerak latar: satu bahasa dari menu `techniques.md` §7c, bukan hal yang
     sama dengan tanda tangan gerak dan bukan otomatis "benda melintas";
   - permukaan latar: dari menu §7d (gradien/cahaya/tekstur/grainy gradient,
     >= 2 lapis), bukan flat;
   - gaya render objek: satu keluarga dari menu `techniques.md` §7e (flat, clay,
     glossy, kaca, isometrik, realistis, garis neon…);
   - aset foto (bila konsep memakai foto orang/tempat/produk): sumbernya (foto
     user, generate lewat MCP Higgsfield, atau stok berlisensi) DITANYAKAN ke
     user, plus daftar shot per babak (`references/opener-konsep.md` "Foto dalam
     opener");
   - transisi: tentukan batas mana yang memerlukan efek dan mana yang cukup cut;
     pilih dari menu §4c sesuai konteks, bukan wajib dua jenis atau wajib 3D;
   - satu momen istimewa (di mana efek termahal dipakai, sekali).
2. **Starter adalah arsitektur, bukan gaya.** Warna abu-abu, font sistem,
   dan latar WebGL di `assets/starter-opener.html` adalah PLACEHOLDER. Kalau salah
   satunya masih terlihat di hasil, gaya belum diturunkan. Latar WebGL
   (nebula, debu, grid, bloom) hanya satu bahasa latar dari delapan;
   matikan bila arah gayanya lain.
3. **Referensi = ritme, bukan kulit.** Dari video referensi ambil: durasi per
   shot, jenis transisi, hierarki atensi, energi, bahasa gerak. JANGAN ambil:
   palet, font, tekstur, tata letak, bentuk ornamen, kalimat, urutan adegan,
   dan momen unik (pembuka/penutup khas, gimmick satu kali). "Buatkan
   seperti ini" berarti "seenergik ini", bukan "berwarna seperti ini";
   "pakai style X" berarti kulit dan bahasa gerak X, bukan adegan X. Contoh
   urutan di `references/opener-konsep.md` diperlakukan sama: prinsip, bukan
   naskah (Hukum kerangka #7).
   Menjiplak kulit referensi = pelanggaran, walau user yang menyodorkannya:
   sebutkan itu satu kalimat lalu tawarkan versi yang lahir dari tema.
4. **Berbeda dari proyek sebelumnya: kulit DAN kerangka.** Dua produk berbeda harus berbeda di
   minimal tiga dari empat: palet, font, bahasa latar, tanda tangan gerak,
   termasuk bentuk sorotan kata bila dipakai (pill + bintang milik satu
   proyek tidak boleh muncul lagi di proyek lain). Kerangkanya juga: konsep
   berbeda, atau >= 3 dari 5 elemen sidik jari struktur berbeda
   (`references/opener-konsep.md`). Warna baru di atas urutan adegan lama
   tetap template.
   Jangan membuka folder proyek lama untuk "contoh", yang boleh diwarisi
   hanya aturan di skill ini.
5. **Latar tidak default gelap.** Tanpa aturan ini semua opener cenderung
   keluar gelap dengan nebula karena starter dan contoh-contohnya gelap. Latar mengikuti
   tema: gradien terang, warna lembut, blok warna, kertas, foto, atau gelap;
   tabel "Arah gaya" punya sepuluh pilihan dan sebagian besar tidak gelap.
   Contoh-contoh di skill ini (kertas terang, nebula) hanya contoh, bukan
   templat yang dikunci.
   **Latar tidak pernah statis.** Selalu ada gerak latar (§7c), dan warna
   latar BOLEH berganti kapan pun dibutuhkan: mood/topik segmen berubah
   (masuk ke produk, masalah → solusi, klaim → CTA), brand warna-warni
   menuntut ritme warna, atau aksi di layar memang mengubahnya (toggle
   dinyalakan, benda menutup lensa, ikon membesar memenuhi frame). Yang
   dijaga hanya dua: pergantian punya pemicu yang terlihat (wipe, benda, aksi
   UI, push ke bidang warna, cut di ketukan), bukan cross-fade tanpa sebab
   yang terasa "ganti slide", dan latar tidak dibiarkan satu warna diam
   hanya karena tidak pernah dipertimbangkan. Rencananya ditulis di style brief.
6. **Bebas berekspresi.** Hukum-hukum di sini mengunci STRUKTUR (bukan
   slide), KONTRAS (teks terbaca), dan KEBARUAN (tidak mengulang proyek
   lain), bukan ekspresi. Gradien kaya, cahaya, 3D, kedalaman, tekstur,
   warna berani dianjurkan bila cocok dengan tema. Yang dilarang hanya
   mengambil default termurah dan mengulanginya: balok datar menyapu, garis
   melintas, latar flat, kulit proyek lain. Kalau dua pilihan sama-sama
   memenuhi hukum, pilih yang lebih berani.
7. **Yang boleh sama di semua pekerjaan:** hukum anti-PPT, rig kamera,
   determinisme, ritme masuk-keluar asimetris, ukuran teks minimum.

### Arah gaya (pilih satu; boleh memadukan dua dengan sadar)

| Arah | Latar | Tipografi | Gerak khas | Cocok untuk |
|---|---|---|---|---|
| Sinematik gelap | gradasi nyaris hitam, partikel/nebula WebGL, bloom hanya di objek | grotesk tebal bersih | push-through, cahaya di depan lensa | alat kreatif, gaming, teknologi |
| Poster color-block | bidang warna solid besar berganti tiap adegan, tanpa gradasi | display sangat tebal, huruf raksasa terpotong tepi | wipe blok, teks menabrak tepi frame | app konsumen, musik, event |
| Editorial terang | putih/krem, ruang kosong luas, garis tipis | serif display + grotesk kecil | geser halus, garis menggambar, kamera tenang | produktivitas, finansial, SaaS |
| Kertas & cetak | tekstur kertas, potongan kolase, stempel, selotip | tulisan tangan + serif | benda terbang lalu mendarat, sudut miring | edukasi, komunitas, kuliner |
| Retro / analog | warna pudar, grain, garis scan, bingkai VHS | geometris 70–90-an | glitch terkendali, zoom kasar, freeze | nostalgia, musik, hiburan |
| Brutalis mono | hitam-putih, grid keras, kotak bergaris | monospace + kondensasi | cut keras, blok bergeser, kursor berkedip | developer tools, teknis |
| Pastel ceria | pastel bertumpuk, bentuk bulat besar | rounded sans tebal | mantul elastis, bentuk mekar | anak, kesehatan, lifestyle |
| Mewah gelap | hitam + emas/perunggu, bayangan lembut, kilau | serif tinggi berspasi lebar | gerak lambat, sinar menyapu, kedalaman | fashion, otomotif, properti |
| Flat pop berfoto | netral terang bergantian dengan medan warna brand user yang solid; bentuk flat dan stiker turunan geometri logo user + ilustrasi 3D lembut | sans geometris membulat tebal + kata raksasa terpotong tepi | foto orang potongan pop dari bawah, stiker meletup elastis, medan warna menyapu/snap di ketukan | app konsumen, fintech, e-commerce, brand anak muda |
| Grainy gradient | dasar gelap/warna dalam; bentuk bergradien jenuh 2–3 warna yang bercahaya dari dalam; butiran halus di seluruh frame | grotesk bersih kecil, atau display tebal minimal | lapisan bentuk membuka/berputar pelan, kamera menembus lubang bentuk, bola cahaya pemandu | tech, AI, musik, fintech, peluncuran kreatif |

Dua opener berturut-turut memakai baris tabel yang sama = tanda bahaya;
pilih baris lain atau padukan dua baris dengan cara yang belum dipakai.

## Hukum #4: Teks hidup, latar tunduk

Dua opener dengan rig yang sama bisa berakhir sangat baik atau sangat buruk
hanya karena tipografi dan kontrasnya. Yang buruk: setiap judul KAPITAL
SEMUA bobot 800 di tengah, masuk dengan cara yang sama, di atas ladang cahaya
putih yang lebih terang daripada hurufnya. Yang baik: sentence case bobot
500, penekanan pada kata kunci (mis. pill + bintang, itu tanda tangan
satu proyek, bukan aturan; sorotan kata sendiri opsional), tanda baca
hanya bila perlu, ukuran/arah/
posisi bergantian, latar tenang di bawah teks, latar berganti mengikuti
segmen. Resep lengkap dengan kode: `techniques.md`
bagian 1 dan 1b. Ringkasnya:

- Sentence case bobot 500-600. Kapital-tebal hanya untuk satu adegan penekanan.
- Judul, klaim, dan frase pendek DEFAULT TANPA TITIK, terutama frase <= 4 kata
  dan kalimat satu baris. Tanda baca hanya bila mengubah arti atau irama: `?`
  untuk pertanyaan sungguhan, titik untuk gaya dua kalimat pendek berturut-turut
  yang disengaja, `!` sangat jarang. Gaya tanda baca diputuskan sekali di style
  brief dan konsisten; bila dipakai, ia elemen terpisah yang muncul terakhir.
- Sorotan kata (pill, garis bawah, marker, kotak, warna, coret) OPSIONAL dan
  diputuskan di style brief. Tanpa sorotan pun kalimat tetap punya penekanan:
  kata per kata dari redup ke penuh, ukuran/bobot, jeda, atau objek (ikon,
  UI) yang berdiri di samping kata. Bila dipakai: satu bentuk per video,
  tidak wajib di setiap kalimat, berbeda dari proyek lain; ornamen hanya bila
  diturunkan dari bentuk brand.
- Dua adegan berturut-turut tidak boleh sama dalam ukuran, arah masuk, dan
  posisi teks.
- Di KANTONG TEKS (bukan seluruh frame), latar harus GELAP (<= 25 %
  luminance) atau TERANG (>= 80 %), tidak pernah "ramai sedang". Di luar
  kantong, latar justru harus kaya: gradien, cahaya, tekstur (§7d), flat
  satu warna ditolak. Elemen latar apa pun (partikel, bentuk,
  tekstur, garis): warna dari sisi gelap palet, opacity <= .35 di kantong
  teks, <= 40 elemen terang terlihat.
- Pertimbangkan selang-seling gelap-terang bila segmennya memang berganti
  mood; bukan kewajiban mekanis.

## Alur kerja

0. **Kenali jenisnya** (tabel "Jenis pekerjaan"). Bila permintaan menyebut
   **Shorts / Reels / TikTok / Story / vertikal / portrait**, kunci rasio
   panggung ke `9:16` (`1080x1920`). Explainer → buka `references/explainer.md`
   dan ikuti "Langkah nol" di sana: SATU pertanyaan berisi gaya (lima pilihan
   + rekomendasi), rasio (bila belum tersirat), durasi, suara, plus pagar durasi.
   Jenis lain → lanjut; tanya hanya hal yang benar-benar tidak bisa diturunkan
   dari brief (rasio bila ambigu, durasi, ada musik/VO atau tidak), dalam satu
   pertanyaan.
0b. **Tulis style brief** (Hukum #3) dan tunjukkan bersama rundown. Tanpa
   style brief yang disetujui, jangan menyentuh kode.
1. **Serap referensi & sumber brand.** Minta screenshot/potongan video
   referensi bila ada; petakan per shot (durasi, gerakan, jenis transisi,
   urutan atensi): hanya RITMENYA, bukan kulitnya (Hukum #3). Warna, logo
   (path vektor ASLI, jangan digambar ulang), font, dan klaim fitur diambil
   dari sumber resmi PRODUK yang sedang dibuat, bukan dari referensi, bukan
   dari proyek lain, bukan karangan.
2. **Tulis rundown dari konsep yang dipilih**, tabel `detik | adegan |
   kalimat | visual`. Jumlah dan jenis adegan mengikuti konsep
   (`references/opener-konsep.md`), bukan pola hook → fitur → fitur → janji →
   logo → CTA. Total 25-40 detik. Minta persetujuan user atas rundown ini
   sebelum menulis kode; merombak rundown murah, merombak kode mahal.
3. **Scaffold arsitektur.** Opener/promo/bumper/typography: salin
   `assets/starter-opener.html` (stage `1920x1080` atau `1080x1920`, rig kamera `#world`,
   kilau 3D, angka/grafik hidup `live(t)`, transisi dibawa benda/kamera, `SEG`/`PARA`/`bump()`,
   helper timeline) lalu SEGERA setel `ASPECT` (`'16:9'` atau `'9:16'`), ganti token warna, font,
   dan bahasa latarnya sesuai style brief (starter sengaja abu-abu). Explainer: salin starter sesuai gaya:
   `starter-explainer-kartun/-jurnalisme/-katalog/-sketsa.html` (mode kolase:
   siluet SVG berlapis bertepi kertas `#F3EEDD` + selotip `.tape` + stempel dampak,
   tanpa kotak kartu kaku dan tanpa URL gambar eksternal; kamera close-up → meluncur → zoom out
   paralel dengan `say()` Audio-First Sync + `live(t)`),
   `starter-explainer.html` (aksi kontinu: dunia mengalir ber-parallax, garis/diagram menggambar diri,
   angka/label menyatu di ruang), `starter-explainer-panggung.html` (kartun panggung: rig sendi
   tanpa GSAP menyentuh sendi langsung, >= 10 elemen panggung hidup lewat `live(t)`, nol caption overlay,
   teks diegetik), `starter-canvas-shorts.html` (Canvas 2D deterministik bergradasi cahaya berlapis,
   bayangan lembut, transisi mulus ~0.35s antar-adegan, dan Web Audio `SFX` sinkron),
   `starter-stickman.html` (`references/stickman-director.md`: `SD1`-`SD4` + legacy `B1`-`C4`, rig artikulasi penuh & wajah multi-lapis via `J()`, 8 pose Anticipation/Follow-Through, rotasi 5 shot framing anti-monoton, 4 mode `STYLE_CAP`, Word-Synced Caption berbobot tanda baca + CJK/RTL, `window.STAGE_ASSETS`, SFX CC0 `assets/sfx/`, default `9:16`),
   `starter-paper-diorama.html` (`references/paper-diorama.md`: pemisahan tegas `PD1`/`PD5`-`PD8` kertas karton vs `PD2`-`PD4` non-kertas, >= 4 lapis kedalaman, `feDropShadow`, paralaks `#world` deterministik, 4 `STYLE_CAP`, default `9:16`),
   `starter-captions-greenscreen.html` (overlay takarir kinetik Word-Synced berlatar chroma `#00FF00` + `?bg=dark`/`transparent`, default `9:16`), atau
   `starter-cartoon-story.html` (`references/cartoon-story.md`: Starter #12 `CS1`-`CS4` 100% bebas kertas/diorama, lingkungan ruangan 4 lapis DoF statis, rotasi 4 shot framing, napas + kedip + pupil + lip-sync 4 bentuk di `live(t)`, 4 `STYLE_CAP` + CJK/RTL, default `9:16`).
   Jika format `9:16`, pastikan seluruh adegan, posisi kamera `(CX, CY)`, dan
   bungkus teks di-reflow vertikal di dalam safe zone (`atas >= 190px`, `bawah >= 260px`, `sisi >= 72px`).
   Semua sudah autoplay + loop tanpa player (`?debug=1` untuk kontrol sentuh HP). Struktur multi-file dan
   penjelasan tiap keputusan ada di `references/architecture.md`.
4. **Bangun adegan satu per satu** dengan Audio-First Sync (`say(..., SEG[i] + 0.12)`,
   `unsay` ~0.30s sebelum `SEG[i+1]`, kamera paralel, `bump()` di kata kunci), kurva akselerasi
   alami (`power3.out`, `back.out`, `expo.out`), stagger 50-90ms, serta gerak hidup mikro `live(t)`
   di `onUpdate` tanpa `repeat: -1`. Resep `references/techniques.md` adalah perkakas, bukan daftar belanja:
   pakai hanya yang dituntut konsep.
5. **Verifikasi VISUAL, bukan cuma "kode jalan".** Kamu tidak bisa menonton
   video; kamu hanya bisa melihat FRAME. Potret 6-20 detik kunci (awal
   tiap adegan, saat teks muncul `SEG[i]+0.15s`, puncak aksi, transisi) dengan `scripts/snap.mjs`
   (puppeteer, buka `file://`, tanpa server), susun jadi lembar kontak, dan
   nilai seperti sutradara: teks kepotong? tumpang tindih dengan teks berikutnya?
   teks terlambat muncul (> +0.15s dari `SEG[i]`) atau kamera mengunci layar kosong? masih terasa slide?
   Perbaiki, potret lagi. JANGAN merender semua frame untuk mengecek karena itu ribuan gambar dan bukan
   verifikasi; render penuh hanya untuk export MP4 (langkah 6) bila user
   memintanya. Tanpa Node: buka `?debug=1`, scrub manual, screenshot.
6. **Serahkan sebagai SATU `index.html` yang bisa diklik dua kali.** Output
   akhir tidak boleh butuh server/Node: CSS dan JS ditulis INLINE di dalam
   berkas (module lokal `<script type="module" src="…">` diblokir CORS saat
   dibuka lewat `file://`, module inline tidak), library dari CDN, aset
   relative di folder yang sama bila memakai audio lokal. Server no-cache
   (`scripts/serve.py`) hanya alat KERJA saat mengedit, bukan syarat
   menonton. Tanpa player di layar (lihat "Player"); sebutkan `?debug=1`
   untuk scrub dan tombol **Export Video** langsung di browser/HP.
   **Export MP4 via CLI hanya bila diminta (desktop/headless)**: `scripts/export-frames.mjs`
   merender tiap frame (60 fps) ke PNG lalu ffmpeg menggabungkannya. Di HP atau tanpa Node,
   gunakan tombol **Export Video** pada mode `?debug=1` (WebCodecs / MediaRecorder deterministik
   per frame). Kedua jalur tidak menjadi alat pengecekan rutin saat membangun adegan.

7. **Khusus explainer: naskah VO + ajakan merekam.** Pesan penutup wajib
   memuat naskah VO lengkap dan meminta user merekam/generate lalu mengirim
   ulang audionya untuk disinkronkan. Detail bentuk naskah, petunjuk rekam,
   dan retime di `references/explainer.md` -> "Penyerahan".

## Checklist sebelum menyerahkan

- [ ] **Audio-First Sync:** `say('#l...', SEG[i] + 0.12)` muncul paling lambat
      0.15 detik setelah suara mulai, keluar (`unsay`) ~0.30 detik sebelum
      `SEG[i+1]`, kamera bergerak paralel (tidak menunda `say()`), dan puncak
      aksi visual (`bump()`, stempel, lonjakan grafik) terjadi di dalam rentang
      `SEG[i]..SEG[i+1]` tepat di kata kunci.
- [ ] Style brief (tema, palet dari brand, font display berkarakter, satu
      bahasa latar, tanda tangan gerak, momen istimewa) ditulis dan disetujui
      SEBELUM kode
- [ ] Tidak ada sisa placeholder starter (abu-abu, font sistem, nebula bila
      arah gayanya lain) dan tidak ada kulit referensi yang disalin (palet,
      font, tekstur, tata letak, kalimat)
- [ ] Berbeda dari opener/promo sebelumnya: minimal tiga dari palet, font,
      bahasa latar, tanda tangan gerak
- [ ] Opener/promo: tiga kandidat konsep ditulis dan satu dipilih; sidik jari
      struktur tertulis dan berbeda dari opener sebelumnya; paling banyak dua
      komponen kanonik (teks zoom → keluar kiri, tiga tile, input diketik,
      push-through, light leak, logo + CTA di tengah), masing-masing dituntut
      konsep (`references/opener-konsep.md`); tidak menyalin contoh konsep
      (pembuka/penutup berbeda dari contohnya, <= 1 momen istimewa yang ditransformasi,
      palet dan bentuk dari brand user)
- [ ] App/SaaS: minimal satu babak UI hidup (dirakit, dipakai, menghasilkan)
      dari komponen produk user, bukan screenshot diam yang di-zoom
      (`references/opener-konsep.md` bagian animasi UI); bila demo terasa
      statis, klik penting diikuti kamera (dekat → klik → mundur/geser),
      tidak di setiap klik (`techniques.md` §8)
- [ ] Teks hidup (Hukum #4): sentence case bobot 500-600, penekanan jelas,
      tanpa titik otomatis (tanda baca hanya bila mengubah arti/irama),
      ukuran/arah/posisi bergantian antar adegan;
      kapital-tebal hanya di satu adegan. Sorotan kata hanya bila style brief
      memilihnya (bukan otomatis di setiap kalimat, bukan pill + bintang
      warisan proyek lain)
- [ ] Latar tunduk (Hukum #4): di bawah teks luminance <= 25 % atau >= 80 %,
      elemen latar redup dan berwarna gelap di kantong teks; uji grayscale:
      tidak ada latar seterang huruf
- [ ] Transisi dipilih pada batas yang membutuhkan; tidak otomatis semua
      batas diberi efek atau semua efek dihapus. Objek penyapu punya makna
      dalam adegan; kecepatan, amplitudo, dan jeda sudah diperiksa.
- [ ] Permukaan latar dari menu §7d: >= 2 lapis (dasar + cahaya/tekstur/blob),
      dan adegan punya >= 3 lapis kedalaman (latar hidup + subjek multi-lapis
      + elemen latar depan), warna dari palet, tidak flat satu warna, bukan
      hitam/putih murni
- [ ] Gaya render objek satu keluarga (§7e), atau pergantiannya dijadikan momen
- [ ] Opener berfoto: sumber foto disepakati user (foto user / generate MCP /
      stok berlisensi), wajah fiktif bila di-generate, logo/teks brand ditambahkan
      di kode, foto dianimasikan (pop, parallax, wadah), bukan Ken Burns saja
- [ ] Bila memakai grainy gradient/butiran: butiran masih terlihat di MP4 hasil encode
      dan gradien tidak banding
- [ ] Bila memakai video: klip dipasang lewat `clip()` (tanpa `autoplay`/`loop`), dibungkus
      elemen yang dianimasikan, sumbernya disepakati user, folder `assets/` disebutkan saat
      penyerahan, dan detik yang berisi klip sudah dipotret (`snap.mjs`)
- [ ] Gerak latar dipilih dari menu §7c dan BERBEDA dari proyek sebelumnya;
      tidak ada batang/garis melintas ke samping kecuali tema kecepatan/
      aliran dan belum dipakai di proyek sebelumnya
- [ ] Latar bergerak di setiap adegan (tidak ada latar diam); pergantian warna
      latar boleh kapan dibutuhkan asal punya pemicu terlihat
- [ ] Lolos 8 poin "Larangan struktural" (bukan section yang di-fade, ada
      benang merah visual, <= 2 tingkat teks, gerak tiap detik via `live(t)`,
      transisi bervariasi, starter yang benar, tanpa `.cut.card` / label
      `BUKTI 01` / `POIN 1` / `BAGIAN 1` / `STEP 1` kecuali `visual-journalism`
      atau `white-catalog` eksplisit)
- [ ] Tanpa player di layar; autoplay; loop; `?debug=1` untuk scrub
- [ ] Opener: satu gagasan utama tanpa tumpukan badge; explainer: satu
      peristiwa dapat memuat beberapa beat dan objek yang saling berhubungan.
- [ ] Kamera, cut, dan gerak objek dipilih sesuai konteks; saat kamera bergerak,
      seluruh dunia ikut, berjalan paralel dengan `say()`, tidak menunda teks.
- [ ] **Fisika Keyframe & Zero Dead Frame (`live(t)`):** memakai kurva alami
      (`power3.out`, `back.out` khusus aksen elemen lokal, `expo.out`) dan stagger 50-90ms; setiap detik
      berisi gerak mikro deterministik di `live(t)` pada `onUpdate`; label
      layar di luar rig, tidak terpotong zoom
- [ ] **Standar Global Gerak Mulus (Anti-Geter 12 Starter):** perpindahan kamera `#world`
      antar-segmen `SEG[i]` maks `60px` X/Y dan delta skala maks `0.06` (`1.00`-`1.06`)
      dengan `sine.inOut` atau `power1.inOut` (`0.9s`-`1.2s`) tanpa `back.out`/`elastic`
      di `#world`/latar; nol osilasi `Math.sin` pada node SVG beratribut `filter="url(#...)"`
      (`will-change: transform`); serta objek adegan sebelumnya selesai keluar `autoAlpha: 0`
      minimal `0.25s` sebelum `SEG[i]` dimulai
- [ ] **Standar Penyutradaraan Profesional:** setiap `SEG[i]` memutar shot framing
      sinematik tanpa duplikat berurutan, karakter bergerak hidup di `live(t)` (rig
      artikulasi/2.5D/3D, napas, kedip, pupil, lip-sync), patuh aturan anti-paper
      pada gaya non-kertas (`CS1`-`CS4`, `PD2`-`PD4`), dan memakai takarir verbatim +
      4 mode `STYLE_CAP` + CJK/RTL + kontras WCAG AA `>= 4.5:1`
- [ ] Motion blur berarah pada semua teks masuk/keluar
- [ ] Latar lahir dari tema (tidak otomatis gelap; terang bisa gradien,
      warna lembut, blok warna, kertas), punya kedalaman (bukan satu warna
      flat), TIDAK lebih ramai daripada subjek; pergantian latar diputuskan
      per segmen di style brief dan, bila ada, terjadi di balik wipe/cut
- [ ] Glow dipakai pada objek (tile, bar, ikon dekor), judul teks BERSIH
      (putih penuh + drop shadow tipis), kecuali user minta sebaliknya
- [ ] Font display != font mockup UI; mockup memakai font produk aslinya
      (konsep klaim → cara → hasil: seluruh teks memakai font UI produk)
- [ ] Nol pemakaian `repeat: -1`, `Date.now()`, atau `Math.random()` di jalur render
- [ ] Sudah dipotret di detik kunci (snap.mjs / ?debug=1) dan dilihat dengan
      mata (bukan render penuh; MP4 hanya bila diminta)
- [ ] Ada suara? Halaman menahan di frame awal bila autoplay diblokir dan mulai
      bersama suara pada gestur pertama, tidak pernah mulai tanpa suara; tanpa
      file peluncur (`.cmd`/`.bat`)
- [ ] Explainer kolase: memakai siluet SVG berlapis bertepi kertas `#F3EEDD`
      + selotip `.tape` (tanpa URL eksternal dan tanpa `.cut.card`), kamera
      punya koreografi (close-up → meluncur → zoom out) paralel dengan teks
      (`explainer.md` "Kamera explainer"). Kartun panggung: tidak ada frame dengan
      zoom < 1,08; kamera hanya bergerak di dalam panggung; antar panggung cut atau
      geser 96/72 px
- [ ] Kartun panggung: sendi diputar lewat proxy transform manual (tidak ada
      `transformOrigin`/`rotation` GSAP pada sendi, tidak ada tween `x/y`
      pada grup ber-`translate`); tiap panggung >= 10 benda bergerak lewat `live(t)`;
      nol caption overlay (hanya teks diegetik); kepala raster punya varian kedip + ekspresi
- [ ] Build lewat bridge AE: CAM di-nol-kan sebelum parenting, semua layer dunia
      ber-parent ke CAM, layer dibuat belakang → depan, keyframe bagian tubuh
      dalam ruang induk, contact sheet tiap panggung + master sudah dilihat,
      pesan penutup memuat Ctrl+S + hapus comp uji + perintah aerender
      (`references/ae-bridge-higgsfield.md`)
- [ ] Explainer: pesan penutup memuat naskah VO lengkap + ajakan merekam atau
      generate sendiri dan mengirim ulang audionya untuk disinkronkan;
      `vo-script.md` tersimpan di folder proyek
- [ ] Explainer: gaya, rasio, durasi, dan suara sudah ditanya dalam SATU
      pertanyaan (kecuali yang sudah disebut user) sebelum menulis kode;
      durasi mengikuti brief/VO; jumlah adegan mengikuti konteks, bukan durasi / 6
- [ ] Rasio default 16:9 (1920x1080); otomatis `ASPECT = '9:16'` (1080x1920)
      bila diminta Shorts/Reels/TikTok/vertikal, dengan reflow tata letak
      vertikal dan subjek/teks berada dalam safe zone (atas >= 190 px, bawah
      >= 260 px, tepi >= 72 px). Tanpa subtitle/caption kecuali diminta.
      Tata letak referensi (panel, subtitle) tidak disalin, hanya prinsipnya
- [ ] Explainer topik aksi/kecepatan: satu subjek hadir dari awal sampai
      akhir, latar terus mengalir, angka hidup di dalam dunia (subjek
      melintas di depannya) (`explainer.md` "Gaya kelima: aksi kontinu")
- [ ] Sudut pandang berganti: tidak ada tiga adegan berturut-turut dengan
      sudut yang sama; tiap fakta dapat instrumennya (speedometer, peta,
      profil ketinggian, balapan peta, interior, tampak depan) (`explainer.md`
      "Sudut pandang WAJIB berganti"); kamera bernapas
- [ ] Tidak ada teks di bawah 30 px pada panggung 1080 (body >= 44, label >= 34,
      kredit >= 30), karena ditonton di HP; teks hantu & anotasi bervariasi, bukan
      selalu outline / lingkaran putus-putus
- [ ] Explainer: tiap orang/perusahaan/tempat/produk yang DISEBUT tampil
      fotonya/visualnya di adegan itu (lihat `explainer.md` -> "Entitas yang disebut")
- [ ] `index.html` terbuka langsung lewat `file://` (klik dua kali) tanpa
      server: CSS/JS inline, tidak ada `src` module lokal
- [ ] Angka yang berubah tiap frame (jam, counter) memakai
      `font-variant-numeric:tabular-nums` + `min-width` supaya wadahnya
      tidak berubah lebar

## Jebakan yang sudah memakan korban

Detail dan perbaikannya di `references/techniques.md` bagian "Jebakan":
bloom threshold rendah → layar putih; nebula additive → menumpuk lewat bloom;
selector CSS lebih spesifik mengalahkan state awal `opacity:0` → elemen
muncul mendahului animasinya; module JS di-cache browser → edit "tidak
ngefek" (pakai server `Cache-Control: no-store`); objek 3D pipih diputar
penuh di sumbu Y → jadi sebatang garis (goyangkan, jangan putar penuh);
kotak filter SVG default memotong ekor blur (lebarkan `x/y/width/height`).

## After Effects: langsung lewat bridge Higgsfield

Bila After Effects sudah terbuka, MCP bridge `ae_*` Higgsfield tersambung, dan user
meminta animasi/explainer dibangun di AE, bangun langsung lewat perintah bridge. Baca
`references/ae-bridge-higgsfield.md`: kerangka comp lewat satu Lottie kecil, null
`CAM` per panggung (anchor & position di-nol-kan SEBELUM parenting), ilustrasi
dari SVG-kode → PNG 2× (`scripts/ae/bridge/aset-svg.py` + `svg2png.cjs`), karakter
sebagai shape asli AE bersendi (`scripts/ae/bridge/rig-tokoh.py`, ±90 op per tokoh),
keyframe bagian tubuh dalam ruang induk, verifikasi lewat contact sheet (relay
bila r2.dev diblokir). Hukum kartun panggung tetap berlaku penuh. Bridge tidak
bisa menyimpan/merender dan tidak bisa menyusun ulang urutan layer, sebutkan itu
dan buat layer dari belakang ke depan. Build 10 panggung ≈ 1 jam, 0 kredit.

## Isi paket

| Berkas | Kapan dibaca |
|---|---|
| `references/kartun-panggung.md` | KARTUN PANGGUNG: satu panggung per adegan, kamera >= 1,08, cut/geser 96 px, rig sendi + transform manual, kepala raster + ekspresi lokal, nol caption overlay (teks diegetik), palet flat |
| `assets/starter-explainer-panggung.html` | EXPLAINER kartun panggung: sistem panggung + kamera per panggung, `J()` sendi, `character()`, whoosh 96 px, `live(t)` deterministik >= 10 elemen hidup, Audio-First Sync |
| `scripts/kepala-ekspresi.py` | kepala hasil generate → varian senang/cemas/kaget + kedip, dibuat lokal (deteksi pupil & mulut) |
| `references/ae-bridge-higgsfield.md` | BRIDGE: membangun kartun panggung langsung di AE lewat MCP Higgsfield: batas bridge, jebakan (null 960,540; parent ke CAM berkeyframe; reorder rusak), arsitektur CAM per panggung, rig native, relay contact sheet, penyerahan |
| `scripts/ae/bridge/aset-svg.py`, `svg2png.cjs`, `rig-tokoh.py` | BRIDGE: aset ilustrasi dari kode → SVG + manifest → PNG 2× (puppeteer); generator ±90 op `ae_batch` untuk satu karakter bersendi |
| `references/anti-ppt.md` | sebelum mendesain adegan |
| `references/opener-konsep.md` | OPENER/PROMO sebelum rundown: tiga kandidat konsep, menu 19 konsep (estafet benda, pamer sistem brand, klaim → cara → hasil, ekosistem UI hidup, pop flat berfoto, menembus bentuk bergradien, tur produk berselang klaim), kilau 3D, angka/grafik hidup, transisi dibawa benda/kamera, menghindari pola klise hook → 3 kartu → CTA |
| `references/explainer.md` | bila yang diminta explainer/video penjelasan (kartun+VO, jurnalisme visual, katalog putih, sketsa vintage, atau aksi kontinu; default 16:9, 9:16 hanya bila diminta) |
| `references/architecture.md` | saat scaffold / butuh alasan di balik struktur |
| `references/techniques.md` | saat membangun adegan & efek (termasuk ukuran shot §3b, grainy gradient §7d, menu gaya render objek §7e, dan video sebagai layer footage §9b) |
| `references/roadmap.md` | saat mengembangkan skill ini lebih lanjut |
| `assets/starter-opener.html` | titik awal OPENER/promo: arsitektur + perkakas (kilau 3D, `live(t)`, `SEG`/`PARA`/`bump()`, Audio-First Sync); SENGAJA tanpa urutan adegan contoh, kerangka dari `opener-konsep.md` |
| `assets/starter-explainer.html` | EXPLAINER gaya aksi kontinu (vektor): dunia kontinu ber-parallax, garis/diagram menggambar diri, angka/label menyatu di ruang, Audio-First Sync + `live(t)` |
| `assets/starter-explainer-kartun.html` | EXPLAINER kartun kolase: kertas krem + grain + noda, stiker SVG berlapis `#F3EEDD` + `.tape`, `live(t)`, Audio-First Sync, Bricolage + Caveat |
| `assets/starter-explainer-jurnalisme.html` | EXPLAINER jurnalisme visual: hitam + grain, stiker `#F3EEDD` + tag sumber, Barlow Condensed + Plex Mono, highlighter kuning/merah, `live(t)`, Audio-First Sync |
| `assets/starter-explainer-katalog.html` | EXPLAINER katalog putih: grid samar, stiker `#F3EEDD` + `.tape`, `live(t)`, Audio-First Sync, Archivo Black + Caveat + Inter |
| `assets/starter-explainer-sketsa.html` | EXPLAINER sketsa vintage: kertas sepia (tekstur CSS), stiker SVG `#F3EEDD` multiply + `.tape`, Playfair + Garamond + Cinzel, `live(t)`, Audio-First Sync |
| `references/stickman-director.md` | STICKMAN DIRECTOR: 4 preset pro (`SD1`-`SD4`) + 21 gaya legacy (`B1`-`C4`), rig karakter berartikulasi penuh & wajah multi-lapis `J()`, 8 pose Anticipation/Follow-Through, rotasi 5 shot framing anti-monoton, 4 mode `STYLE_CAP` + CJK/RTL WCAG AA, Hybrid AI Sprite (`window.STAGE_ASSETS`), 6 SFX CC0, `live(t)`, default `9:16` safe zone |
| `assets/starter-stickman.html` | STICKMAN DIRECTOR: starter #09 HTML mandiri `SD1`-`SD4` + legacy `B1`-`C4`, rig artikulasi + wajah ekspresif, 8 pose `POSE_LIBRARY`, rotasi 5 shot framing, Word-Synced Caption berbobot tanda baca (`STYLE_CAP` 4 mode), Hybrid AI Sprite, `SFX_CUES` CC0, `window.OPENER` (`setStyle`, `setCapStyle`, `setAssets`, `ACTING_PRESETS`, `act`), panel `?debug=1` (`min-height: 48px` + Export Video) |
| `references/paper-diorama.md` | PAPER DIORAMA: panduan 8 gaya (`PD1`/`PD5`-`PD8` kertas karton vs `PD2`-`PD4` non-kertas: cat air, clay 3D, voxel), >= 4 depth layers SVG/voxel, `feDropShadow`, paralaks `#world`, 4 mode `STYLE_CAP` + CJK/RTL WCAG AA safe zone `9:16`, `window.OPENER` |
| `assets/starter-paper-diorama.html` | PAPER DIORAMA: starter #10 HTML mandiri 8 gaya (`PD1`-`PD8` via `?style=PD1..PD8`, `applyTheme()`, `setStyle`, `setCapStyle`, `#dStyle`), 5 depth layers + mode `[data-mode="voxel"]` `crispEdges`, paralaks `live(t)`, Word-Synced Caption 4 `STYLE_CAP` WCAG AA `9:16`, `?debug=1` (`min-height: 48px` + Export Video) |
| `assets/starter-captions-greenscreen.html` | GREEN-SCREEN CAPTIONS: starter #11 HTML mandiri 4 gaya takarir terkalibrasi `skills/captions/` (`GC1`-`GC4` via `?style=GC1..GC4`, `setStyle`, `#dStyle`), latar chroma `#00FF00` (+ `?bg=dark`/`transparent`, `#dBg`, `setBg`), chunking anti-glue-word + pop 5-frame, outline bebas green-spill di safe zone `9:16`, `?debug=1` (`min-height: 48px` + Export Video) |
| `references/cartoon-story.md` | CARTOON & 3D STORY: panduan starter #12 (`CS1`-`CS4`: 2.5D, Blocky 3D, Clay 3D, Anime) 100% bebas kertas/diorama, lingkungan 4 lapis DoF statis, rotasi 4 shot framing, rig hidup `live(t)`, 4 `STYLE_CAP` + CJK/RTL WCAG AA |
| `assets/starter-cartoon-story.html` | CARTOON & 3D STORY: starter #12 HTML mandiri `CS1`-`CS4` (?style/?capStyle), 100% anti-paper, 4 lapis ruangan DoF statis, rotasi 4 shot framing tanpa duplikat berurutan, napas + kedip + pupil + lip-sync 4 bentuk di `live(t)`, `?debug=1` (`min-height: 48px` + Export Video), `window.OPENER` lengkap |
| `assets/sfx/` | 6 berkas efek suara CC0 ringan (< 150 KB: `boing.mp3`, `lever.wav`, `paper.wav`, `pop.mp3`, `shutter.wav`, `swish.wav`) untuk `SFX_CUES` Stickman Director |
| `assets/starter-canvas-shorts.html` | PAKET C (Canvas 2D Shorts): multi-scene deterministik `(ctx, s)` gradasi pencahayaan berlapis, bayangan lembut, transisi mulus ~0.35s antar-adegan, dual-rasio `9:16` & `16:9`, PRNG `s.rand`, Web Audio `s.sfx` sinkron, `s.caption`, ekspor kanvas langsung |
| `scripts/generate-stickman-assets.mjs` | TERMUX HELPER: generator CLI latar panggung & sprite Stickman via Gemini API (`gemini-2.5-flash-image` / `imagen-3.0-generate-002`) sesuai style-lock `SD1`-`SD4` dan legacy `B1`-`C4` |
| `scripts/serve.py` | dev server no-cache (opsional, butuh Python; hanya bila memakai module lokal) |
| `scripts/snap.mjs` | VERIFIKASI: potret detik kunci + Numeric Safe-Zone Gate `9:16` (`y >= 190`, `y + height <= 1660`) dengan status `PASS/WARN` non-blokir `16:9` (opsional, butuh Node + puppeteer) |
| `scripts/vo-pauses.html` | deteksi jeda VO di browser (pengganti ffmpeg silencedetect, tanpa instal) |
| `scripts/export-frames.mjs` | EXPORT: render semua frame -> MP4, hanya bila diminta (opsional, butuh Node + puppeteer + ffmpeg) |
