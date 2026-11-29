# Stickman Director: Panduan Modul 8 Gaya & Rig Deterministik

Modul **Stickman Director** mengadaptasi delapan gaya visual Code Engine (`B1` sampai `B8`) ke dalam arsitektur Bang Motion Studio. Semua adegan dibangun sebagai satu berkas HTML mandiri berbasis SVG + GSAP timeline dengan rig sendi manual, panggung berlapis, sinkronisasi Audio-First, dan gerak mikro yang 100% deterministik.

---

## 1. Kontrak Arsitektur & Standar Kanvas

Setiap output Stickman Director wajib mematuhi seluruh kontrak berikut:

1. **Rasio & Kanvas Default 9:16:**
   - Default `ASPECT = '9:16'` (`1080x1920`, `CX = 540`, `CY = 960`), mendukung `16:9` (`1920x1080`) dan parameter URL `?ratio=9:16` / `?ratio=16:9` serta `?style=B1`..`B8`.
   - **Safe Zone UI Vertikal (9:16):** area aman `.safe { inset: 190px 72px 260px }`:
     - Batas atas `>= 190 px` bebas dari judul penting atau kepala tokoh agar tidak tertutup status bar dan judul platform.
     - Batas bawah `>= 260 px` (`y <= 1660`) untuk menempatkan caption agar tidak tertimpa deskripsi video dan bilah audio Shorts/Reels/TikTok.
     - Sisi kiri dan kanan `>= 72 px` bebas dari elemen kunci atau tombol aksi sosial.
   - Komposisi vertikal disusun bertingkat dari atas ke bawah (ruang tajuk/konteks, zona aksi karakter dan properti kontak di tengah, pita caption aman di bagian bawah zona aman), bukan sekadar memotong tengah komposisi `16:9`.

2. **Kontrak Global `window.OPENER`:**
   - Wajib mengekspos lengkap `window.OPENER = { W, H, DURATION, tl, ready, seek, seekFrame, clipsReady, play }`.
   - `seek(t)` memanggil `tl.pause(t, false)`, mengeksekusi `live(t)`, dan memicu `gsap.ticker.tick()` agar pratinjau scrub `?debug=1` dan renderer frame MP4 menghasilkan frame identik.
   - `seekFrame(t)` sinkron dengan layer klip video (`clipsReady()`).

3. **Kompatibilitas Standalone (`file://`) & Panel `?debug=1`:**
   - Seluruh CSS, JS, dan SVG ditulis inline dalam satu berkas HTML tanpa bundler atau permintaan `fetch()` ke berkas lokal.
   - Tanpa panel pemutar di layar (autoplay + loop `onComplete -> play(0)`, `R` ulang, `Space` jeda; `?clean=1` menahan autoplay untuk ekspor CLI).
   - Panel `#dbg` hanya tampil saat `?debug=1`, ditempatkan di luar `#stage` agar tidak ikut terskala, dengan semua tombol, pemilih gaya `B1`..`B8`, dan slider memiliki `min-height: 48px` plus tombol **Export Video** (`WebCodecs` + `mp4-muxer@5.1.3` / cadangan `MediaRecorder`).

4. **Sinkronisasi Audio-First Sync (Wajib):**
   - Teks/caption `say(sel, SEG[i] + 0.12)` muncul tepat `0.12` detik setelah awal segmen ucapan `SEG[i]` (maksimal `0.15` detik).
   - Gerak kamera (`cam()`) dan aksi masuk karakter berjalan paralel sejak awal segmen, tidak pernah menunda `say()`.
   - Puncak aksi visual (kontak tangan dengan properti, perubahan ekspresi wajah, lonjakan indikator, `bump()`, atau transisi panggung) wajib terjadi di dalam rentang `[SEG[i], SEG[i+1]]` tepat pada kata kunci.
   - Teks keluar `unsay(sel, end - 0.58)` (durasi keluar `0.28` detik + blur) sehingga selesai bersih `0.30` detik sebelum `SEG[i+1]` dimulai (atau `0.30` detik sebelum `DUR` pada segmen terakhir), mencegah tumpang tindih antar-caption.

5. **Larangan Anti-PPT & Kausalitas Visual:**
   - Dilarang memakai `<section>` statis yang di-fade antar-adegan. Pergantian panggung memakai cut tegas atau geser kamera `96 px` (`blur <= 10px`) atau reframe kamera dalam panggung yang sama.
   - Wajib memiliki minimal **3 lapis kedalaman**:
     1. Latar hidup (gradien, grid kertas halus, awan/partikel atmosfer, atau tekstur non-datar sesuai gaya).
     2. Panggung utama & rig karakter stickman bersendi + properti kontak dengan bayangan kaki konsisten.
     3. Elemen latar depan ber-parallax atau bingkai atmosfer (atau presenter PIP pada gaya `B5`).
   - Dilarang menumpuk kotak kartu generik (`.cut.card`) atau label klise (`BUKTI 01`, `POIN 1`, `STEP 1`).
   - Batas stagnasi gambar utama maksimal `2.5` detik (`3.0` detik pada gaya `B4`). Setiap ketukan aksi mengikuti urutan kausal: antisipasi -> pendekatan/kontak -> respons objek/dunia -> reaksi ekspresi -> jeda baca (`settle`).

---

## 2. Adaptasi 8 Gaya Code Engine (`B1` sampai `B8`)

| Kode | Nama Gaya | Latar & Suasana | Ciri Karakter Stickman | Tipografi & Caption (Safe Zone) |
|---|---|---|---|---|
| **B1** | Minimal Line Art | Kertas putih hangat `#FDFDFC` + grid persegi sangat samar `64px` | Ramping 4.5 kepala, garis hitam tipis `#1A1D24` (`5px`), ekspresi besar + tetes keringat | Judul `Caveat`, caption `Plus Jakarta Sans` `#1A1D24` di pita `#FDFDFC` |
| **B2** | Colorful Hand-Drawn | Kertas krem hangat `#F6EFE2` tanpa grid, properti berwarna muted | Kepala bulat sederhana, mata titik, mulut garis pendek, kontak fisik rapi | Judul tulisan tangan, caption `#1E1A16` pada label gading membulat `#FFF9EC` |
| **B3** | Retro TV | Bidang gelap `#0F1218` + garis scan CRT lembut | Siluet putih `#F2F4F8` (`9px`), kepala kosong (tanpa fitur wajah), sendi membulat | Judul kapital bersih, caption `#F7F9FC` di atas `#141821` tanpa efek CRT pada teks |
| **B4** | Survival Thriller | Malam dramatis blok cel (`#182433`, aksen bahaya `#F0B938`/`#CF3B32`) | Kepala putih ekspresi tegang, tubuh hitam (`10px`), sarung tangan putih membulat | Judul poster atas tegas, caption `#FFF9F0` beroutline gelap di `#121B28` |
| **B5** | Avatar Explainer | Kertas hangat `#F5EFE4` + tinta `#1C1A18` + merah editorial `#D1382E` | Presenter avatar bicara di sudut kanan bawah + aktor stickman panggung utama | Judul editorial besar, caption `#1A1816` pada blok `#FFF8ED` (1-3 baris pendek) |
| **B6** | Dynamic Meme | Dunia lukis lembut `#F2E5CE` + aksen `#E89B3C` dan `#D6453A` | Garis kuas tebal `#1E171C` (`13px`), ekspresi meme tajam + jambul rambut khas | `Archivo Black` putih `#FFFFFF` + outline `#171319` (`4px`), frasa cepat |
| **B7** | Pixel Theater | Kanvas piksel gelap `#141926` + `crispEdges` tanpa anti-alias | Garis putih `#F4F6FA` + bayangan offset `#0C101C` + 1-2 aksesori kerja menempel | Monospace piksel `#FFF0CC` di `#111622`, satu baris pendek (`<= 65%` lebar) |
| **B8** | Greek Mythology | Lapisan awan, kuil marmer `#F2E6D0`, biru Aegea `#2A5C8A`, emas `#E5AD3B` | Outline cokelat tua `#2B1D14` (`8px`), titik kilau putih di mata + mahkota daun/jubah | Serif klasik `Cinzel`, caption `#FFF6E0` kontras tinggi di pita `#241812` |

### Ketentuan Khusus Tiap Gaya

1. **B1 Minimal Line Art:**
   - Latar `#FDFDFC` dengan garis grid tipis `rgba(76,90,105,0.045)` (bukan tekstur parchment gelap).
   - Gunakan maksimal 3-4 warna spidol aksen (`#F4C430`, `#D94136`, `#2F9E66`, `#23395B`).
   - Eksploitasi ekspresi wajah lebar (alis naik/menukik asimetris, mulut terbuka/menyeringai, tetes keringat) dan bangun elemen diagram/prop berurutan sesuai narasi.
2. **B2 Colorful Hand-Drawn:**
   - Jangan gunakan grid kotak B1; pakai bidang kertas krem hangat `#F6EFE2` dan properti berwarna muted (terakota `#D46A4C`, sage `#6E9475`, biru debu `#547C99`, oker `#DFAA4B`).
   - Pertahankan pose stabil dengan kontak nyata antara tangan dan benda (misalnya tuas, papan, buku, tombol).
3. **B3 Retro TV:**
   - Figur manusia memakai **kepala lingkaran kosong** (`blankHead: true`); orientasi dan emosi dibaca dari posisi kepala, bahu, dan gestur lengan.
   - Sertakan celah jelas antara lengan dan batang tubuh serta lengkungan sendi membulat. Gunakan aksen merah/amber hanya pada indikator peringatan atau diagram konektor sumber-tujuan.
   - Garis scanline/vignette TV hanya berlaku di lapisan panggung, tidak mengaburkan keterbacaan caption.
4. **B4 Survival Thriller:**
   - Pertahankan **white-glove lock**: sarung tangan putih membulat dengan ibu jari terbaca pada ujung lengan (`Lhand`, `Rhand`).
   - Berikan eskalasi visual atau bahaya terbaca dalam 3 detik pertama, serta batasi durasi diam satu pose utama maksimal `3.0` detik.
   - Pada `9:16`, tajuk/hook diletakkan di bagian atas poster di dalam safe zone sambil menjaga seluruh figur dan aksi kontak tetap penuh.
5. **B5 Avatar Explainer:**
   - Pisahkan dua peran dengan jelas: presenter avatar di sudut kanan bawah (dalam batas `.safe`) yang mulut dan anggukannya bergerak deterministik mengikuti jendela segmen ucapan aktif, dan panggung utama di tengah/kiri dengan stickman anonim serta properti metafora berukuran besar (oversized props) yang saling berestafet.
6. **B6 Dynamic Meme:**
   - Paling kuat pada rasio `9:16`. Gunakan bobot garis anggota tubuh lebih tebal (`13px`) dan ekspresi meme kontras (terkejut, curiga, menang).
   - Tiap aksi fisik melalui fase lengkap: antisipasi -> pendekatan -> kontak -> tahan -> lepas -> pulih.
   - Caption memakai huruf tebal (`Archivo Black`) dengan outline gelap dan pergantian frasa semantik instan tanpa mengecilkan ukuran huruf per baris.
7. **B7 Pixel Theater:**
   - Aktifkan `shape-rendering="crispEdges"` pada `<svg id="scene">` dan pakai geometri kotak/tangga piksel tegas.
   - Anggota tubuh belakang diberi nada abu kebiruan `#C7CBD2` untuk pemisahan kedalaman, dan setiap tokoh membawa 1-2 aksesori kecil yang melekat pada tulang (misalnya topi atau tas kerja).
   - Cocok menutup segmen akhir dengan tampilan reflektif gaya mesin tik dan denyut opacity deterministik `0.42..1.00` berperiode `1.2` detik.
8. **B8 Greek Mythology:**
   - Gunakan panggung berlapis kedalaman (gunung/awan jauh, altar atau bangunan kuil tengah, kolom pilar latar depan).
   - Mata hitam tokoh diberi titik kilau putih kecil agar ekspresif, ditambah aksesori mitologi (mahkota daun emas, selempang jubah terakota).
   - Gerakan kamera selalu berhenti mantap (`settle`) setelah mengungkap fakta atau konsekuensi agar hubungan spasial terbaca jelas.

---

## 3. Arsitektur Rig Stickman & Determinisme `live(t)`

### A. Hierarki Pohon Sendi SVG (Titik Nol Kaki di `y = 0`)

Setiap karakter dibangun lewat satu fungsi pabrik `createStickman(parent, x, ground, scale)` dengan dua lapisan grup terpisah (grup penempatan statis `place` dan grup gerak `root` + sendi):

```text
shadow (elips kontak di tanah, ikut x root dan mengecil saat melompat)
place  (statis: translate(x, ground) scale(scale), JANGAN di-tween x/y oleh GSAP)
└── root  (J() -> tx:0, ty:0)
    ├── Rthigh (J(18, -210)) -> Rshin (J(0, 104)) -> Rfoot (J(0, 104))
    ├── Lthigh (J(-18, -210)) -> Lshin (J(0, 104)) -> Lfoot (J(0, 104))
    └── torso  (J(0, -210))
        ├── Rarm (J(16, -148), digambar di belakang badan) -> Rfore (J(0, 84)) -> Rhand (J(0, 78))
        ├── bodySpine & aksesori kostum (apron / selempang)
        ├── head (J(0, -168))
        │   ├── headCircle (cx:0, cy:-46, r:46)
        │   ├── faceGroup (eyeGroup + eyeL/eyeR, browL, browR, mouth, sweatDrop)
        │   └── headAcc (topi / mahkota / headset / jambul)
        └── Larm (J(-16, -148), digambar di depan badan) -> Lfore (J(0, 84)) -> Lhand (J(0, 78))
```

**Proporsi baku (`scale = 1`, tinggi berdiri ~430 px):**
- Radius kepala `46 px` (diameter `92 px`), pusat kepala di `(0, -46)` relatif terhadap sendi leher `(0, -168)`.
- Panjang tulang tetap di semua pose: tulang belakang `168 px`, paha `104 px`, betis `104 px`, lengan atas `84 px`, lengan bawah `78 px`.
- Rasio total berdiri sekitar `4.6` tinggi kepala (ramping, terbaca jelas di layar ponsel 9:16).

### B. Aturan Keras Proxy Sendi Manual `J()`

GSAP `transformOrigin` dan `rotation` pada grup SVG bermasalah karena bounding box grup berubah setiap kali sendi anak berputar. Oleh karena itu **dilarang keras** membiarkan GSAP menyentuh `transformOrigin`, `rotation`, atau `x`/`y` langsung pada grup sendi SVG. Gunakan proxy manual `J(el, tx, ty)`:

```js
function J(el, tx = 0, ty = 0) {
  const j = {
    el, tx, ty,
    x: 0, y: 0, r: 0,
    lx: 0, ly: 0, lr: 0,
    sx: 1, sy: 1,
    apply() {
      el.setAttribute(
        'transform',
        `translate(${(j.tx + j.x + j.lx).toFixed(2)},${(j.ty + j.y + j.ly).toFixed(2)}) ` +
        `rotate(${(j.r + j.lr).toFixed(2)}) scale(${j.sx.toFixed(3)},${j.sy.toFixed(3)})`
      );
    }
  };
  j.apply();
  return j;
}
```

- Keyframe pose (misalnya mengangkat tangan menunjuk atau menggenggam tuas) cukup men-tween `{ r, x, y }` pada proxy `j` dengan `onUpdate: j.apply`.
- Osilasi periodik dari `live(t)` menulis ke `lx`, `ly`, `lr`, `sx`, `sy`, lalu `applyAll()` memperbarui seluruh matriks sendi tanpa saling menimpa keyframe pose utama.

### C. Determinisme Murni di `live(t)`

Semua animasi berulang dan keadaan siklik dihitung **100% dari parameter waktu tunggal `t = tl.time()`** di dalam fungsi `live(t)`:

| Kebutuhan Gerak | Rumus Deterministik Berbasis `t` | Larangan Keras |
|---|---|---|
| Napas & idle tokoh | `torso.lr = Math.sin(t * 2.1 + phase) * 1.4`, `head.lr = Math.cos(t * 1.7 + phase) * 2.0` | `repeat: -1` |
| Kedip mata | `cycle = (t + offset) % 3.45`; tutup saat `cycle >= 3.32` (`eyeGroup.sy = 0.08`) | `setInterval` / `setTimeout` |
| Gerak mulut bicara | Aktif saat `t` berada di rentang `[SEG[i]+0.12, nextSeg-0.30]`: buka-tutup dari `0.5 + 0.5 * Math.sin(t * 19.5)` | `Date.now()` / `performance.now()` |
| Siklus jalan `walk(t)` | `step = Math.sin(u * Math.PI * cycles)` dengan amplop `env`, kaki menapak sinkron pergeseran `root.lx` dan `shadow` | `Math.random()` per frame |
| Siklus lompat `jump(t)` | Busur parabola `4 * p * (1 - p)` di `root.ly`, lutut menekuk saat antisipasi & mendarat, bayangan mengecil `1 - 0.35 * arc` | Akumulasi `pos += v * dt` |
| Properti & atmosfer | Roda gigi `(t * speed) % 360`, jarum meter sinus, partikel modulo `((t + seed) % dur) / dur`, hentakan kamera `bump(t)` | Loop `requestAnimationFrame` independen |

### D. Ekspresi Wajah Dinamis Berbasis Timeline

Ekspresi wajah dicatat dalam daftar kronologis `rig.exprs = [{ at, expr }]` dan dievaluasi murni terhadap `t` di `evalFace(rig, t)` agar scrub maju maupun mundur di `?debug=1` selalu akurat:

- `neutral`: alis datar santai, mata terbuka penuh, garis senyum tipis (`M -14 -26 Q 0 -19 14 -26`).
- `happy`: alis terangkat simetris, mata cerah, lengkung senyum lebar (`M -18 -29 Q 0 -12 18 -29`).
- `surprised`: alis tinggi melengkung, mata membesar (`sx: 1.18, sy: 1.24`), mulut oval terbuka (`M -10 -25 A 10 11 0 1 0 10 -25 A 10 11 0 1 0 -10 -25`).
- `worried`: alis miring ke atas di bagian tengah, tetes keringat muncul, mulut melengkung turun (`M -15 -18 Q 0 -29 15 -18`).
- `determined`: alis menukik tajam ke tengah (bentuk V), mata menyipit fokus (`sy: 0.78`), mulut garis tegas (`M -14 -24 L 14 -24`).
- `talking`: mempertahankan bentuk alis dari ekspresi sebelumnya sambil membuka-tutup kontur mulut secara periodik mengikuti fungsi `t` di dalam segmen suara aktif.

---

## 4. Checklist Audit Sebelum Penyerahan

- [ ] Default rasio `9:16` (`1080x1920`) dengan seluruh subjek, tajuk, dan caption berada di dalam `.safe` (`atas >= 190px`, `bawah >= 260px`, `sisi >= 72px`).
- [ ] Tema gaya dipilih eksplisit dari `B1` sampai `B8` dengan kontras teks caption `>= 4.5:1` (WCAG AA).
- [ ] Seluruh karakter stickman memakai proxy sendi `J()`, panjang tulang tetap, ekspresi wajah berubah sesuai ketukan cerita, dan kontak tangan/kaki ke properti serta tanah akurat.
- [ ] Audio-First Sync aktif: `say()` di `SEG[i] + 0.12`, puncak aksi di `[SEG[i], SEG[i+1]]`, `unsay()` selesai `0.30` dtk sebelum `SEG[i+1]`, kamera `cam()` paralel.
- [ ] Minimal 3 lapis kedalaman + `>= 10` elemen bergerak deterministik lewat `live(t)` (nol `repeat: -1`, `Math.random()`, `Date.now()`, `performance.now()`, atau rAF loop mandiri).
- [ ] Berkas HTML mandiri berjalan langsung via `file://`, mengekspos `window.OPENER` lengkap, panel `?debug=1` berada di luar `#stage` dengan tombol `min-height: 48px` + Export Video, dan nol karakter em dash (`\u2014`).
