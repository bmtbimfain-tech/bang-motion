# Paper Diorama: Panggung Karton 3D Berlapis, Paralaks & Word-Synced Caption

Modul **Paper Diorama** (Starter ke-10: `assets/starter-paper-diorama.html`) menghadirkan estetika panggung potongan kertas karton 3D berlapis dengan bayangan jatuh bertingkat, tekstur serat kertas halus, pergerakan kamera paralaks `#world` yang deterministik di `live(t)`, serta tipografi *Word-Synced Caption* di dalam zona aman vertikal `9:16`.

---

## 1. Estetika Panggung Karton 3D Berlapis (>= 4 Lapis)

Setiap adegan Paper Diorama wajib memiliki **minimal 4 lapis kedalaman fisik** yang disusun terurut dari belakang ke depan di dalam `<svg id="scene">` (starter standar menyediakan 5 lapis):

| Lapisan | ID Grup | Faktor Paralaks | Fungsi & Elemen Visual | Filter Bayangan |
|---|---|---|---|---|
| **Lapis 1 (Terjauh)** | `#layerSky` | `0.18` | Latar langit gradien karton, bulan/matahari cincin kertas, bintang gantung benang, dan awan potongan tipis | `#shadowFar` |
| **Lapis 2 (Jauh)** | `#layerFarHills` | `0.38` | Siluet pegunungan dan perbukitan kertas bertingkat dengan sorotan tepi potongan tipis | `#shadowFar` |
| **Lapis 3 (Tengah)** | `#layerMidArch` | `0.62` | Arsitektur kertas tengah lintas zona: deretan rumah berjendela hangat, kincir angin berputar, jembatan lengkung, dan pohon pinus berlapis | `#shadowMid` |
| **Lapis 4 (Subjek Utama)** | `#layerHero` | `1.00` | Objek pencerita utama tiap segmen (kompas origami, balon udara kertas, roda gigi, mercusuar bersinar, kapal kertas di atas dua lapis ombak berombak, plus partikel cahaya deterministik) | `#shadowHero` |
| **Lapis 5 (Latar Depan)** | `#layerFg` | `1.38` | Bingkai proscenium karton gelap, cabang pepohonan, dan daun pakis sudut yang membingkai komposisi tanpa menutupi caption | `#shadowFg` |

### Bayangan Jatuh Bertingkat (`feDropShadow`) & Serat Kertas (`feTurbulence`)

1. **Bayangan bertingkat:** Definisikan `<filter>` terpisah (`#shadowFar`, `#shadowMid`, `#shadowHero`, `#shadowFg`) dengan `feDropShadow` yang semakin dalam dan melebar ke arah depan. Lebarkan kotak filter (`x="-25%" y="-25%" width="150%" height="150%"`) agar ekor bayangan tidak terpotong batas grup SVG.
2. **Tekstur serat kertas halus:** Gunakan `<filter id="paperGrain">` berbasis `<feTurbulence type="fractalNoise" baseFrequency="0.68" numOctaves="3" seed="7" />` + `<feColorMatrix type="saturate" values="0" />` pada lapisan overlay tipis (`opacity` sekitar `0.10`, `pointer-events: none`) agar seluruh bidang karton terasa taktil tanpa menurunkan kontras teks.
3. **Tepi potongan kertas:** Berikan `stroke` tipis bernuansa krem hangat (`#F5EFE2` dengan opasitas rendah) pada tepi bukit dan objek utama untuk meniru ketebalan sisi karton yang terpotong pisau.

---

## 2. Kontrak Arsitektur, Rasio 9:16 & `window.OPENER`

1. **Rasio & Safe Zone 9:16:**
   - Default `ASPECT = '9:16'` (`1080x1920`, `CX = 540`, `CY = 960`), mendukung `16:9` (`1920x1080`) serta parameter URL `?ratio=9:16` / `?ratio=16:9`.
   - Area aman `.safe` pada `9:16`: `inset: 190px 72px 260px` sehingga elemen teks utama dan *Word-Synced Caption* selalu berada pada rentang vertikal `y >= 190` dan `y + height <= 1660`, serta bebas sisi `>= 72px`.
   - Lapisan `#layerSky` diperlebar melewati batas kanvas (`x="-2400" y="-2400" width="6800" height="6800"`) agar kamera dapat menyusuri seluruh zona cerita tanpa menyingkap tepi kosong.
2. **Kontrak Global `window.OPENER`:**
   - Wajib mengekspos lengkap `window.OPENER = { W, H, DURATION, tl, ready, seek, seekFrame, clipsReady, play }`.
   - `seek(t)` menjalankan `tl.pause(t, false)`, mengeksekusi `live(t)`, dan memanggil `gsap.ticker.tick()`.
   - `window.OPENER.ready` bernilai `true` setelah `document.fonts.ready` selesai.
3. **Standalone (`file://`) & Panel `?debug=1`:**
   - Seluruh CSS, JS, dan SVG ditulis inline dalam satu berkas HTML mandiri tanpa bundler.
   - Autoplay + loop (`onComplete -> start()`), pintasan papan ketik `R` (ulang) dan `Space` (jeda/putar), serta `?clean=1` untuk menahan autoplay dan panel saat ekspor CLI.
   - Panel `#dbg` berada di luar `#stage` dengan seluruh tombol dan slider ber-`min-height: 48px` serta tombol **Export Video** (`WebCodecs` + `mp4-muxer@5.1.3` / cadangan `MediaRecorder`).

---

## 3. Kamera Paralaks `#world` & Determinisme `live(t)`

1. **Prinsip One-World Shotlist:** Semua zona adegan (`SEG[0]`, `SEG[1]`, `SEG[2]`) berada di dalam satu dunia panggung yang saling terhubung. Kamera `CAM = { x, y, z, bx, by }` meluncur menyusuri zona dengan `power2.inOut` atau `power3.inOut` tanpa cut fade antar-kartu kosong.
2. **Paralaks Deterministik:** Di dalam `live(t)`, setiap lapis membaca `CAM` dan faktor `data-depth`:
   ```js
   const dx = (CX - (CAM.x + bx)) * depth;
   const dy = (CY - (CAM.y + by)) * depth;
   const layerScale = Math.max(0.55, 1 + (CAM.z - 1) * (0.35 + 0.65 * depth));
   ```
3. **Zero Dead Frame & Larangan Non-Determinisme:**
   - Seluruh gerak mikro (bintang bergoyang, awan melayang, kincir angin berputar, balon udara naik-turun, roda gigi, sapuan lampu mercusuar, dua lapis ombak, kapal kertas, kunang-kunang kertas, serta daun pakis depan) dihitung sebagai fungsi murni `t = tl.time()` di `live(t)`.
   - Dilarang keras memakai `repeat: -1`, `Math.random()`, `Date.now()`, `performance.now()`, atau loop `requestAnimationFrame` mandiri.

---

## 4. Tipografi *Word-Synced Caption* (`say()`) & Kontras WCAG AA

1. **Sinkronisasi Audio-First:** `say(sel, SEG[i] + 0.12)` muncul paling lambat `0.15` detik setelah segmen suara dimulai, dan otomatis menghilang `0.30` detik sebelum `SEG[i+1]` (atau `DUR - 0.30` pada segmen akhir).
2. **Pemecahan & Sorotan Per-Kata Deterministik:**
   - Saat inisialisasi `say()`, kalimat dipecah ke elemen `.w` per kata (mempertahankan penanda kata kunci `.kw`) dan dihitung batas progres terboboti berdasarkan panjang karakter tiap kata (`bounds`).
   - Pada setiap pemanggilan `live(t)`, progres `p = (t - start) / (end - start)` menentukan indeks kata aktif untuk memasang kelas `.is-active` dan `.is-spoken` secara identik baik saat diputar normal maupun di-`seek(t)`.
3. **Kontras Tinggi WCAG AA (`>= 4.5:1`):**
   - Pita caption dasar memakai teks `#E6ECF5` di atas kartu gelap `#18202B` (`13.81:1`).
   - Pill sorotan kata aktif (`.w.is-active`) memakai teks gelap `#14181F` di atas latar amber hangat `#F5C249` (`10.76:1`).

---

## 5. Checklist Audit Sebelum Penyerahan

- [ ] Minimal 4 lapis kedalaman SVG kertas (`#layerSky`, `#layerFarHills`, `#layerMidArch`, `#layerHero`, `#layerFg`) dengan filter `feDropShadow` bertingkat dan tekstur `feTurbulence`.
- [ ] Kamera `#world` / `CAM` meluncur menyusuri zona dengan faktor paralaks berbeda antar-lapis tanpa menyingkap tepi kosong kanvas.
- [ ] Seluruh animasi dan partikel dihitung deterministik di `live(t)` (nol `repeat: -1`, `Math.random()`, `Date.now()`, `performance.now()`).
- [ ] *Word-Synced Caption* muncul di `SEG[i] + 0.12`, menyorot kata aktif berdasarkan progres `t`, keluar bersih `0.30` dtk sebelum `SEG[i+1]`, dan terkunci di safe zone `9:16` (`y >= 190`, `y + height <= 1660`).
- [ ] `window.OPENER` lengkap, panel `?debug=1` di luar `#stage` (`min-height: 48px`), berjalan mandiri via `file://`, dan nol karakter em dash (`\u2014`).
