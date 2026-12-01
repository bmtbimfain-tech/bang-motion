# Paper Diorama: 8 Gaya Karton 3D, Paralaks & Word-Synced Caption

Modul **Paper Diorama** (Starter ke-10: `assets/starter-paper-diorama.html`) menghadirkan panggung potongan kertas 3D berlapis yang dikalibrasi dari spesifikasi `cartoon-3d-short` (`PD1`-`PD4`) beserta 4 variasi suasana turunan (`PD5`-`PD8`), dengan bayangan jatuh bertingkat (`feDropShadow`), serat kertas (`feTurbulence`), kamera paralaks `#world` deterministik di `live(t)`, serta *Word-Synced Caption* WCAG AA di dalam safe zone vertikal `9:16`.

---

## 1. Katalog 8 Preset Gaya Turunan (`PD1`-`PD8`)

Pemilihan gaya aktif dapat diatur melalui konstanta `STYLE_ID`, parameter URL `?style=PD1`..`PD8`, dropdown `#dStyle` (`min-height: 48px`) di panel `?debug=1`, fungsi internal `applyTheme(code)`, maupun `window.OPENER.setStyle(code)`.

### A. Empat Gaya Utama Kalibrasi `cartoon-3d-short` (`PD1`-`PD4`)

| Kode | Nama Gaya | Sumber Kalibrasi & Karakter Visual SVG | Filter & Tekstur |
|---|---|---|---|
| **`PD1`** | **Paper Diorama** | Terinspirasi `templates/diorama/` + `bible/modes/pbr.md`: tepi potongan kertas hangat (`#FFF8EB`, `stroke-width: 3.5`), bukit zaitun hangat, kertas krem (`#FFF8EB -> #EAD8B8`), terakota (`#E06D4E`), cahaya sore hangat | `feDropShadow` 4 tingkat bertingkat + `feTurbulence` serat karton (`baseFrequency: 0.68`, `opacity: 0.11`) |
| **`PD2`** | **Ink-Painted** | Terinspirasi `bible/modes/painted.md` + `templates/rail/lights.ts` (day): outline tinta dunia hitam pekat (`#0B0A0C`, `stroke-width: 4`), outline subjek plum (`#241726`), langit biru cerah (`#3E7FD2 -> #B8D0EC`), sungai cyan-biru (`#22A7B6 -> #0E4A80`) | `feDropShadow` plum (`#241726`, blur sempit 3-9) + `feTurbulence` sapuan kuas cat air (`baseFrequency: 0.04 0.22`) |
| **`PD3`** | **PBR / Soft Clay** | Terinspirasi `templates/court/` + `bible/modes/pbr.md`: **tanpa outline tinta dunia** (`edgeStroke: none`), tepi dibentuk oleh batu/karton krem hangat (`#D7CFC0 -> #B4AA9A`), rumput hijau segar (`#57A020 -> #22400C`), pencahayaan lembut | `feDropShadow` AO lebar lembut (`stdDeviation: 12-30`, `opacity: 0.22-0.42`) + micro-grain tanah liat (`opacity: 0.05`) |
| **`PD4`** | **Minecraft Voxel** | Terinspirasi `bible/modes/minecraft.md` + `VoxelWorld.tsx`: sub-grup `[data-mode="voxel"]` persegi bertangga + `shape-rendering="crispEdges"`, tint plains resmi (`#91BD59` rumput, `#77AB2F` dedaunan, `#3F76E4` air), kayu oak & obor | `feDropShadow` piksel keras bernada `dx: 4..10`, `dy: 4..10`, `stdDeviation: 0..1` + overlay noise dimatikan (`opacity: 0`) |

### B. Empat Variasi Suasana Turunan (`PD5`-`PD8`)

| Kode | Nama Gaya | Karakter Suasana & Pencahayaan | Filter & Bayangan |
|---|---|---|---|
| **`PD5`** | **Midnight Nocturne** | Terinspirasi `lights.ts` (night): langit malam biru indigo (`#070B1F -> #1B2650`), bulan pucat (`#F5F8FF`), jendela & lentera amber hangat (`#FFB45A` / `#FFD88A`), siluet bukit biru-ungu gelap | Bayangan indigo pekat (`#040714`, `opacity: 0.48-0.76`) + serat malam (`opacity: 0.08`) |
| **`PD6`** | **Botanical Pastel** | Kertas linen tertekstur (`#FAF6EE -> #E8DFCE`), perbukitan sage & eucalyptus (`#8EAD95 -> #4A6D57`), aksen terakota debu (`#D47B63`), tepi kertas linen cerah (`stroke-opacity: 0.65`) | Bayangan sage lembut (`#26382E`, `opacity: 0.18-0.36`) + serat linen tinggi (`opacity: 0.12`) |
| **`PD7`** | **Noir Cutout** | Siluet teater bayangan hitam-arang (`#0B0D12`, `#1D2028`), bulan gading kontras (`#F4F1E8`), garis tepi perak tipis, satu aksen merah editorial (`#D93838`) | Bayangan diagonal dramatis (`dx: 10..28`, `dy: 12..30`, `stdDeviation: 3..8`, `#050609`) |
| **`PD8`** | **Retro Storybook** | Terinspirasi `lights.ts` (golden): langit senja ungu-persik (`#6A4F8C -> #E8967C -> #FFD08A`), bukit violet-plum (`#444380`), bangunan okera hangat & air senja | Bayangan plum hangat (`#241630`) + serat buku cerita vintage (`opacity: 0.14`) |

---

## 2. Arsitektur Panggung 5 Lapis Kedalaman

Setiap adegan Paper Diorama memiliki 5 grup kedalaman di dalam `<svg id="scene">` yang di-parallax linear dari `CAM` & `data-depth`:

| Lapisan | ID Grup | Faktor Paralaks | Mode Render & Elemen | Filter Bayangan |
|---|---|---|---|---|
| **Lapis 1 (Terjauh)** | `#layerSky` | `0.18` | Gradien langit, matahari/bulan & bintang gantung statis berbayangan (`#shadowFar`), halo matahari tanpa filter | `#shadowFar` (grup berfilter statis) |
| **Lapis 2 (Jauh)** | `#layerFarHills` | `0.38` | Siluet gunung & perbukitan lapis ganda atau bukit bertangga kubik pada `PD4` | `#shadowFar` (grup berfilter statis) |
| **Lapis 3 (Tengah)** | `#layerMidArch` | `0.62` | Rumah teras berjendela hangat/obor, menara kincir, jembatan, pepohonan statis di `#shadowMid`; bilah kincir berputar di grup saudara tanpa filter | `#shadowMid` (statis) + grup gerak tanpa filter |
| **Lapis 4 (Subjek Utama)** | `#layerHero` | `1.00` | `#scene1Wrap` (kompas), `#scene2Wrap` (roda gigi & balon), `#scene3Wrap` (mercusuar, ombak, kapal), partikel deterministik; elemen statis terpisah dari grup gerak tanpa filter | `#shadowHero` (statis) + grup gerak tanpa filter |
| **Lapis 5 (Latar Depan)** | `#layerFg` | `1.38` | Bingkai proscenium atas & pakis/dedaunan sudut yang membingkai komposisi | `#shadowFg` (grup berfilter statis) |

- **Gentle Camera Glide:** Perpindahan kamera `#world` antar-segmen `SEG[i]` dibatasi maksimal `60px` pada sumbu X/Y dan perubahan skala maksimal `0.06` (`1.00` ke `1.06`) memakai easing halus `sine.inOut` atau `power1.inOut` berdurasi `0.9s` hingga `1.2s` (dilarang lonjakan instan atau `back.out`/`elastic` pada `#world`/latar).
- **Zero Filter Shimmer:** Dilarang menerapkan osilasi `Math.sin` atau gerak berulang pada grup maupun elemen SVG yang memiliki atribut `filter="url(#...)"` (`feDropShadow`, `feGaussianBlur`, `feTurbulence`). Seluruh elemen berfilter tetap statis atau hanya bergeser linear bersama `#world` memakai `will-change: transform`, sementara gerak lokal diletakkan di grup saudara tanpa atribut `filter`.
- **Clean Scene Handover:** Setiap bungkus objek segmen (`#scene1Wrap`, `#scene2Wrap`, `#scene3Wrap`) wajib selesai keluar (`autoAlpha: 0`) minimal `0.25s` sebelum `SEG[i]` segmen berikutnya dimulai agar tidak terjadi dua objek adegan bertumpuk di layar.
- Seluruh gerak mikro (baling-baling kincir, jarum kompas, roda gigi, ombak, perahu, dan partikel) dihitung sebagai fungsi murni `t = tl.time()` di dalam `live(t)` (nol `repeat: -1`, `Math.random()`, `Date.now()`, `performance.now()`).
- `#layerSky` dan lapis latar memakai overscan penuh (tanpa garis/bilah vertikal gelap di sumbu tengah `CX`) agar kamera `#world` bebas meluncur tanpa menyingkap tepi kosong.

---

## 3. Kontrak Arsitektur, Safe Zone 9:16 & `window.OPENER`

1. **Rasio & Safe Zone 9:16:**
   - Default `ASPECT = '9:16'` (`1080x1920`, `CX = 540`, `CY = 960`), mendukung `16:9` (`1920x1080`) serta `?ratio=9:16` / `?ratio=16:9`.
   - Area `.safe` pada `9:16`: `inset: 190px 72px 260px` menjaga seluruh *Word-Synced Caption* berada di `y >= 190`, `y + height <= 1660`, dan margin sisi `>= 72px`.
2. **Kontrak Global `window.OPENER`:**
   - Wajib mengekspos `{ W, H, DURATION, tl, ready, seek, seekFrame, clipsReady, play, setStyle, STYLES }`.
   - `window.OPENER.setStyle(code)` memanggil `applyTheme(code)`, menyinkronkan `#stage[data-style]`, `#dStyle`, dan langsung memperbarui frame saat ini lewat `live(tl.time())`.
3. **Standalone (`file://`) & Panel `?debug=1`:**
   - Satu berkas HTML mandiri tanpa bundler, kontrol `#dbg` berada di luar `#stage`, semua tombol & dropdown `#dStyle` wajib memiliki `min-height: 48px`.

---

## 4. Tipografi *Word-Synced Caption* & Kontras WCAG AA (`>= 4.5:1`)

Fungsi `say()` memecah kalimat ke elemen `.w` terboboti panjang karakter dan menyorot `.is-active` & `.is-spoken` secara deterministik terhadap `[SEG[i], SEG[i+1]]`. Variabel `--cap-spoken` dipakai pada `.is-spoken` agar tema kartu terang (`PD6`) maupun gelap (`PD1`-`PD5`, `PD7`-`PD8`) selalu lolos WCAG AA:

| Preset | Latar Kartu | Teks Dasar (`>= 4.5:1`) | Kata Kunci (`.kw`) | Pill Aktif (Latar / Teks) |
|---|---|---|---|---|
| `PD1` Paper Diorama | `#18202B` | `#E6ECF5` (13.81:1) | `#F5C249` (9.92:1) | `#F5C249` / `#14181F` (10.76:1) |
| `PD2` Ink-Painted | `#241726` | `#FAF5EC` (15.78:1) | `#FFD180` (11.98:1) | `#FFD180` / `#1C111E` (12.79:1) |
| `PD3` PBR / Soft Clay | `#1F2622` | `#F5F2EB` (13.83:1) | `#E6D870` (10.61:1) | `#E6D870` / `#171D19` (11.76:1) |
| `PD4` Minecraft Voxel | `#1B1D24` | `#F7F9FC` (15.96:1) | `#9FE259` (10.82:1) | `#9FE259` / `#12170F` (11.68:1) |
| `PD5` Midnight Nocturne | `#0D142E` | `#EBF1FF` (16.05:1) | `#FFC56B` (11.63:1) | `#FFC56B` / `#0D142E` (11.63:1) |
| `PD6` Botanical Pastel | `#FAF6EE` | `#1E3127` (12.78:1) | `#8E3724` (7.16:1) | `#244032` / `#FAF6EE` (10.51:1) |
| `PD7` Noir Cutout | `#0E1015` | `#F4F1E8` (16.85:1) | `#FF7878` (7.44:1) | `#F4F1E8` / `#0E1015` (16.85:1) |
| `PD8` Retro Storybook | `#2A1D3D` | `#FFF5E4` (14.49:1) | `#FFCC70` (10.53:1) | `#FFCC70` / `#241636` (11.36:1) |

---

## 5. Checklist Audit Sebelum Penyerahan

- [ ] Seluruh 8 preset (`PD1`-`PD8`) dapat diakses lewat `?style=PD1..PD8`, `#dStyle` (`min-height: 48px`), `applyTheme()`, dan `window.OPENER.setStyle()`.
- [ ] `PD2` menampilkan outline tinta dunia `#0B0A0C`, `PD3` nol outline dunia dengan bayangan AO lembut, dan `PD4` mengaktifkan grup `[data-mode="voxel"]` bertepi tajam `crispEdges`.
- [ ] Minimal 4 lapis kedalaman SVG (`#layerSky`..`#layerFg`), 4 `feDropShadow` bertingkat, `feTurbulence`, serta gerak paralaks linear `#world` memakai Gentle Camera Glide (`<= 60px` X/Y, skala `1.00`-`1.06`, `sine.inOut`/`power1.inOut` `0.9s`-`1.2s`).
- [ ] Zero Filter Shimmer & Clean Scene Handover: nol osilasi `Math.sin` pada grup/elemen berfilter `filter="url(#...)"` (`will-change: transform`), bebas artefak bilah vertikal gelap, dan objek segmen sebelumnya selesai `autoAlpha: 0` minimal `0.25s` sebelum `SEG[i]`.
- [ ] Seluruh *Word-Synced Caption* lolos WCAG AA (`>= 4.5:1`) dan terkunci di safe zone `9:16` (`y >= 190`, `y + height <= 1660`, sisi `>= 72px`).
- [ ] `window.OPENER` lengkap, kompatibel `file://`, dan nol karakter em dash (`\u2014`).
