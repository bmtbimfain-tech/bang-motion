# Arsitektur: struktur proyek dan alasannya

Tiap keputusan di sini pernah salah dulu sebelum benar. Bagian "kenapa"
lebih penting daripada kodenya.

## Struktur berkas

```
proyek/
├── index.html          markup semua adegan + filter SVG motion blur
├── css/app.css         token warna, layout adegan, state awal tersembunyi
├── js/three-scene.js   dunia WebGL ber-state (latar, partikel, ornamen, bloom)
├── js/timeline.js      SATU-SATUNYA tempat waktu ditulis (GSAP master timeline)
├── js/util.js          splitChars + blurTween (motion blur berarah)
├── js/main.js          perekat: fit stage, loop render, panel kontrol
└── tools/
    ├── serve.py        dev server Cache-Control: no-store
    └── export-frames.mjs  render frame-by-frame (puppeteer)
```

Boleh dipadatkan jadi satu berkas (lihat `assets/starter-opener.html`) untuk
prototipe; pecah ke struktur di atas begitu adegan > 3.

## Panggung: 1920×1080 (16:9) atau 1080×1920 (9:16), lalu di-scale

```css
:root{--w:1920px;--h:1080px}
#stage{position:fixed;left:50%;top:50%;width:var(--w);height:var(--h);
  transform:translate(-50%,-50%) scale(1);overflow:hidden}
.safe{position:absolute;inset:0;pointer-events:none}
[data-ratio="9:16"] .safe{inset:190px 72px 260px}
```
```js
const Q=new URLSearchParams(location.search);
const ASPECT='16:9'; // ubah ke '9:16' untuk Shorts/Reels/TikTok, atau uji via ?ratio=9:16
const RATIO=Q.get('ratio')==='9:16'?'9:16':(Q.get('ratio')==='16:9'?'16:9':ASPECT);
const PORTRAIT=RATIO==='9:16', W=PORTRAIT?1080:1920, H=PORTRAIT?1920:1080, CX=W/2, CY=H/2;
const s = Math.min(innerWidth/W, innerHeight/H);
```

**Kenapa:** komposisi tidak boleh berubah karena ukuran jendela atau rasio layar HP.
Posisi yang disetujui di monitor desktop maupun ponsel harus identik saat direkam.
Ukuran jendela hanya mengubah zoom (`scale`), bukan layout. Seluruh starter menurunkan
titik pusat kamera dari `(CX, CY)` (bukan hardcode `960, 540`) agar kamera dan
efek WebGL tetap terpusat baik di `1920x1080` maupun `1080x1920`. Pada mode `9:16`,
elemen penting dijaga masuk di dalam area `.safe` (atas 190 px, bawah 260 px, kanan/kiri
72 px) supaya tidak tertutup UI Shorts/Reels/TikTok, sementara latar tetap full-bleed.

## Rig kamera `#world`

```
#stage
└── #world            ← rig kamera: DI-SCALE/TRANSLATE oleh timeline
    ├── <canvas>      ← WebGL (latar 3D)
    ├── .bgfx         ← gradient overlay (blend screen)
    └── #dom          ← semua adegan teks/UI
├── .leak             ← light leak: DI LUAR world, lapisan paling atas
├── .vignette, .grain
```

**Kenapa world membungkus canvas juga:** saat kamera zoom, yang ikut membesar
harus teks DAN latarnya.
Men-zoom layer teks saja terasa palsu; men-zoom seluruh dunia terasa kamera.
Light leak justru HARUS di luar world: ia cahaya di depan lensa, bukan
bagian dunia.

## Standar Global Gerak Mulus (Anti-Geter)

Berlaku wajib untuk seluruh 11 starter di Bang Motion Studio:

1. **Gentle Camera Glide:** perpindahan kamera `#world` antar-segmen `SEG[i]`
   dibatasi maksimal `60px` pada sumbu X/Y dan perubahan skala maksimal `0.06`
   (`1.00` ke `1.06`) memakai kurva easing halus `sine.inOut` atau `power1.inOut`
   berdurasi `0.9s` hingga `1.2s`. Dilarang lonjakan kamera instan maupun easing
   `back.out`/`elastic` pada `#world` atau lapisan latar.
2. **Zero Filter Shimmer:** dilarang keras menerapkan osilasi `Math.sin` atau
   gerak berulang pada grup maupun elemen SVG yang memiliki atribut
   `filter="url(#...)"` (`feDropShadow`, `feGaussianBlur`, `feTurbulence`).
   Elemen berfilter harus statis atau hanya ikut bergeser linear bersama `#world`
   dengan `will-change: transform`.
3. **Clean Scene Handover:** sebelum properti, karakter, atau ilustrasi adegan
   baru masuk pada `SEG[i]`, objek adegan sebelumnya wajib selesai keluar
   (`autoAlpha: 0`) minimal `0.25s` sebelum `SEG[i]` dimulai agar tidak terjadi
   dua objek adegan bertumpuk di layar.

## State-driven WebGL

Scene Three.js tidak tahu apa-apa soal waktu. Ia mengekspos satu objek:

```js
const state = {
  grid: 0, dust: .5, nebula: .6, stars: 0, tunnel: 0, flow: 0,
  camX: 0, camY: 0, camZ: 16, camRoll: 0, bloom: .85, shake: 0,
  heroO: 0, heroS: 1, heroX: 0, heroY: 0, heroZ: 6,   // ornamen utama
};
```

dan timeline GSAP men-tween angka-angka itu. Fungsi `render(t)` menerima
`t = tl.time()`.

**Kenapa:** satu sumber kebenaran waktu. Scrub, pause, dan export otomatis
benar karena WebGL tidak punya jam sendiri.

**Aturan `flow`:** benda yang "mengalir" (tunnel, hujan partikel) disimpan
sebagai JARAK yang di-tween (`flow: '+=300'`), posisi tiap partikel =
`(seed + flow*speed) % span`. JANGAN `pos += speed*dt`, karena itu akumulasi yang
membuat scrub dan export tidak reproducible.

## Timeline: detik absolut

```js
tl.fromTo(chars, {...}, {...}, 8.10);   // ← angka absolut, bukan "+=0.3"
```

**Kenapa:** rundown adegan berisi angka detik; menulis angka yang sama di
kode membuat urutan terbaca sekali lihat, dan menggeser satu adegan tidak
merembet ke adegan lain. Sediakan konstanta `DURATION` di satu tempat.

## State awal di CSS, bukan di GSAP

```css
.hero, .line, .obj, .ornament { opacity: 0 }
```
```js
tl.fromTo(el, {opacity:0,y:60}, {opacity:1,y:0, immediateRender:false}, 8.1);
```

**Kenapa:** dengan `immediateRender:false`, CSS-lah yang memegang keadaan
sebelum tween mulai; tanpanya semua elemen berkedip di frame pertama.

**JEBAKAN yang pernah terjadi:** selector state awal kalah spesifisitas.
`.card.ghost{opacity:.85}` mengalahkan `.card{opacity:0}` sehingga elemen
muncul mendahului animasinya. Jangan pernah menulis `opacity` di selector
yang lebih spesifik dari selector state-awal; biarkan GSAP yang memberi
nilai akhirnya.

## Determinisme: daftar larangan

| Larangan | Gantinya |
|---|---|
| `Math.random()` di render loop | sinus frekuensi tinggi: `Math.sin(t*137.2)` |
| `Date.now()` / `performance.now()` | `tl.time()` diteruskan sebagai parameter |
| `setInterval` untuk teks berjalan/mengetik | tween `{i:0→n}` + `onUpdate` slice |
| akumulasi `pos += v*dt` | posisi = fungsi(seed, state.flow) |
| `Math.random()` saat SETUP boleh | seed dibuat sekali saat load, bukan per frame |

## Dev server wajib no-cache

`python -m http.server` membiarkan browser menahan module JS lama lewat
heuristic caching: edit "tidak ngefek", dan kamu akan mengejar hantu.
Selalu pakai server yang mengirim `Cache-Control: no-store`
(`scripts/serve.py`). ES module tidak jalan lewat `file://`, jadi server
memang wajib.

## Verifikasi vs export (dua hal berbeda)

- **Verifikasi** (setiap batch perubahan): `scripts/snap.mjs` memotret
  6–20 detik kunci lewat `OPENER.seek(t)`; hasilnya dilihat, bukan
  disimpan. Tanpa Node: `?debug=1` + screenshot manual.
- **Export** (hanya bila user minta MP4): render semua frame. Jangan
  tertukar, karena merender penuh untuk "ngetes" membuang ribuan gambar dan tidak
  memberi penilaian apa pun.

## Export ke video

Jangan merekam layar untuk hasil final (frame drop). Karena semuanya
deterministik, tersedia dua jalur ekspor bebas frame drop:

1. **Client-side di browser / HP (`?debug=1` -> Export Video):**
   Cocok untuk smartphone Android tanpa Node/Puppeteer/ffmpeg. Saat tombol
   **Export Video** diklik, panel mengunci kontrol, membaca `OPENER.seekFrame(t)`
   step demi step dari `t = 0` hingga `DURATION` (default `30 fps`, dapat diubah
   lewat `?fps=60`), meraster `#stage` pada ukuran penuh `W x H` (`1920x1080`
   atau `1080x1920`) memakai jalur cepat SVG serializer (untuk `starter-explainer-panggung`)
   atau `modern-screenshot` secara lazy, lalu mengemas frame lewat `WebCodecs`
   (`VideoEncoder` + `mp4-muxer` ke `.mp4` berbasis timestamp frame eksak) dengan
   cadangan `MediaRecorder` (`captureStream(0)` + `requestFrame()`). Hasilnya
   otomatis diunduh dan kebal terhadap naik-turunnya FPS layar perangkat.
2. **CLI Headless (`scripts/export-frames.mjs` + `ffmpeg`):**
   Untuk render batch di komputer desktop: set `tl.time(frame/fps)`, tunggu 2x rAF
   (satu untuk GSAP menulis style, satu untuk render loop menggambar), screenshot PNG
   pada viewport `W x H` dari `window.OPENER`, lalu gabungkan dengan:

```
ffmpeg -framerate 60 -i frames/f%05d.png -c:v libx264 -pix_fmt yuv420p -crf 16 out.mp4
```

Ekspos `window.OPENER = { W, H, DURATION, tl, ready, seek, seekFrame, clipsReady, play }`
supaya skrip export, `snap.mjs`, dan tombol ekspor browser bisa mengendalikan timeline
secara konsisten.

## Panel kontrol developer (tersembunyi)

Jangan tampilkan player di deliverable. Default: autoplay saat dibuka, loop
saat selesai, R ulang, Space jeda. Panel (Play/Pause, Reset, slider scrub,
jam `t.toFixed(2)`, serta Export Video) hanya aktif dengan `?debug=1`; `?clean=1`
menahan panel dan autoplay untuk skrip export CLI. Scrub tetap alat review utama user:
mereka berpikir dalam "detik ke-X", lewat URL debug, bukan di hasil akhir.

**Desain mobile Android (`?debug=1`):** panel `#ui` / `#dbg` WAJIB diletakkan
di luar `#stage` (bukan di dalam kontainer yang terkena `transform: scale(s)`)
agar ukurannya tetap 1:1 terhadap viewport layar sentuh, ditemani
`<meta name="viewport" content="width=device-width, initial-scale=1">`.
Tombol memakai `min-height: 48px` (memenuhi standar sentuh mobile), slider
memiliki area sentuh tinggi `48px` dengan thumb `26px` serta `touch-action: none`
agar geseran jari tidak memicu scroll halaman, tombol Export Video menampilkan
progres persentase pada latar tombol (`--p`) sambil mengunci kontrol lain selama
proses merekam, dan tata letak responsif membungkus slider ke baris atas pada
layar sempit (`<= 560px` / `<= 420px`).

## Verifikasi visual (bukan opsional)

Setelah tiap batch perubahan: buka di browser, `tl.pause(); tl.time(X)` di
konsol untuk tiap detik kunci, screenshot, nilai dengan heuristik di
`anti-ppt.md`. Kode yang jalan ≠ adegan yang benar; hampir semua revisi
user datang dari MELIHAT, bukan dari error.


## Bentuk deliverable: satu berkas, tanpa server

Selama pengembangan boleh multi-file (css/, js/) + server no-cache. Tapi yang
DISERAHKAN adalah satu `index.html` yang bisa diklik dua kali:

- `<style>` dan `<script type="module">` ditulis inline. Alasannya teknis:
  Chrome menolak `<script type="module" src="js/app.js">` dari `file://`
  (origin `null` → CORS), sedangkan module inline boleh meng-`import` dari
  CDN https tanpa masalah.
- Import map + GSAP/Three dari CDN tetap dipakai (butuh internet, tidak butuh
  server). Font Google juga.
- Aset lokal (ikon, gambar) cukup path relatif (`<img src="icon.png">`
  aman di `file://`).
- Hindari `fetch()`/XHR ke berkas lokal karena itu diblokir di `file://`.
- Node/puppeteer hanya untuk render MP4; jangan sampai user mengira opener
  butuh `node_modules`. Jelaskan itu di README. Tanpa Node: rekam layar
  (dengan catatan bisa drop frame). Tanpa Python: tidak ada yang hilang, karena
  server hanya perlu bila memakai module lokal, dan deliverable satu-berkas
  tidak memakainya.
- Skrip render/snap memakai default `pathToFileURL(process.cwd())` supaya
  bekerja tanpa server; URL http tetap bisa dioper lewat env `URL`.

Proses inline yang aman: baca css & js, ganti tag `<link>`/`<script src>`
dengan isinya, pastikan JS tidak mengandung `</script>`, lalu hapus folder
sumbernya supaya tidak ada dua kebenaran.
