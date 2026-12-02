# Paper Diorama: 8 Gaya Multi-Material (Kertas Karton vs Non-Kertas), Paralaks & Word-Synced Caption

Modul **Paper Diorama** (Starter ke-10: `assets/starter-paper-diorama.html`) menghadirkan panggung 3D berlapis dengan 8 preset gaya (`PD1`-`PD8`) yang memisahkan secara tegas **Gaya Kertas Karton (`PD1`, `PD5`-`PD8`)** dan **Gaya Non-Kertas (`PD2` Cat Air & Tinta Kuas, `PD3` Tanah Liat 3D / Soft Clay, `PD4` Balok Voxel)**, dilengkapi bayangan kedalaman terkalibrasi, kamera paralaks `#world` deterministik di `live(t)`, serta *Word-Synced Caption* WCAG AA di dalam safe zone vertikal `9:16`.

---

## 1. Katalog 8 Preset Gaya & Pemisahan Material (`PD1`-`PD8`)

Pemilihan gaya aktif dapat diatur melalui konstanta `STYLE_ID`, parameter URL `?style=PD1`..`PD8`, dropdown `#dStyle` (`min-height: 48px`) di panel `?debug=1`, fungsi internal `applyTheme(code)`, maupun `window.OPENER.setStyle(code)`. Setiap preset wajib mematuhi `materialMode` dan larangan materialnya masing-masing tanpa saling bercampur.

### A. Gaya Kertas Karton (`materialMode: 'paper'` - `PD1`, `PD5`, `PD6`, `PD7`, `PD8`)

Khusus preset grup kertas ini, wajib bangun potongan kertas karton minimal 4 lapis dengan tepi potongan kertas (`paperEdge`), serat kertas `feTurbulence`, dan bayangan jatuh `feDropShadow` bertingkat antar-lapisan pada grup statis bebas osilasi `Math.sin`.

| Kode | Nama Gaya | Karakter Material Kertas Karton | Filter & Tekstur Kertas |
|---|---|---|---|
| **`PD1`** | **Paper Diorama** | Tepi potongan kertas hangat (`paperEdge` krem `#FFF8EB`, `stroke-width: 3.5`), bukit zaitun hangat, kertas krem (`#FFF8EB -> #EAD8B8`), terakota (`#E06D4E`), cahaya sore hangat | `feDropShadow` 4 tingkat bertingkat + `feTurbulence` serat karton (`baseFrequency: 0.68`, `opacity: 0.11`) |
| **`PD5`** | **Midnight Nocturne** | Potongan kertas karton malam indigo gelap (`#070B1F -> #1B2650`), bulan biru pucat (`#F5F8FF`), tepi potongan kertas tipis terkena cahaya bulan, jendela & lentera amber hangat (`#FFB45A`) | `feDropShadow` indigo pekat (`#040714`, `opacity: 0.48-0.76`) + `feTurbulence` serat malam (`opacity: 0.08`) |
| **`PD6`** | **Botanical Pastel** | Potongan kertas linen bertekstur (`#FAF6EE -> #E8DFCE`), perbukitan sage & eucalyptus (`#8EAD95 -> #4A6D57`), aksen terakota debu (`#D47B63`), `paperEdge` linen cerah (`stroke-opacity: 0.65`) | `feDropShadow` sage lembut (`#26382E`, `opacity: 0.18-0.36`) + `feTurbulence` serat linen tinggi (`opacity: 0.12`) |
| **`PD7`** | **Noir Cutout** | Siluet teater potongan kertas hitam-arang (`#0B0D12`, `#1D2028`), bulan gading kontras (`#F4F1E8`), `paperEdge` perak tipis, satu aksen merah editorial (`#D93838`) | `feDropShadow` diagonal dramatis (`dx: 10..28`, `dy: 12..30`, `stdDeviation: 3..8`, `#050609`) + serat kertas halus |
| **`PD8`** | **Retro Storybook** | Potongan kertas cerita klasik senja ungu-persik (`#6A4F8C -> #E8967C -> #FFD08A`), bukit violet-plum (`#444380`), rumah okera hangat, `paperEdge` krem & air senja | `feDropShadow` plum hangat (`#241630`) + `feTurbulence` serat buku cerita vintage (`opacity: 0.14`) |

### B. Gaya Non-Kertas (`PD2`, `PD3`, `PD4`)

Pada `PD2`, `PD3`, dan `PD4`, **DILARANG** memaksakan potongan kertas karton, `paperEdge`, lipatan kertas, ataupun serat kertas `feTurbulence`. Bangun seluruh ilustrasi dan latar sesuai material masing-masing preset:

| Kode | `materialMode` | Aturan Material Wajib | Larangan Tegas (DILARANG) & Konfigurasi Render |
|---|---|---|---|
| **`PD2`** | **`ink-painted`** | **Lukisan Cat Air & Tinta Kuas Ekspresif** ala ilustrasi lukis tangan / latar anime: gradasi sapuan cat air lembut berlapis (*watercolor wash* multi-stop), langit biru (`#3E7FD2 -> #B8D0EC`), sungai cyan-biru (`#22A7B6 -> #0E4A80`), dan garis tinta kuas ekspresif (`stroke-linecap="round"`, `stroke-linejoin="round"`, tinta dunia `#0B0A0C` 3-4px, tinta subjek plum `#241726`) | **DILARANG** menggambar tepi potongan kertas (`paperEdge`), lipatan karton, tepi guntingan putih, atau serat kertas `feTurbulence`. Gunakan `feDropShadow` plum tipis (`#241726`, blur sempit 3-9) serta sapuan kuas directional |
| **`PD3`** | **`soft-clay`** | **Miniatur Tanah Liat / Plastisin 3D (`PBR / Soft Clay`)**: seluruh bukit, bangunan, pohon, dan properti berbentuk membulat lembut 3D dengan gradasi pencahayaan studio (*specular highlight* halus), warna tanah liat krem-abu hangat (`#D7CFC0 -> #B4AA9A`), dan rumput hijau hidup (`#57A020 -> #22400C`) | **DILARANG** menggambar tepi potongan kertas (`paperEdge`), serat kertas `feTurbulence`, maupun garis outline tinta hitam (`stroke: none` pada seluruh siluet). Gunakan bayangan *ambient occlusion* lebar lembut (`feDropShadow` `stdDeviation: 12-30`, `opacity: 0.22-0.42`) |
| **`PD4`** | **`voxel`** | **Susunan Balok Kubus / Kotak Isometrik Voxel**: seluruh lanskap, awan, pohon, bangunan, dan properti disusun dari tumpukan balok persegi bersudut tajam (`shape-rendering="crispEdges"`, grup `[data-mode="voxel"]`), palet plains (`#91BD59` rumput, `#77AB2F` dedaunan, `#3F76E4` air), kayu oak, dan obor | **DILARANG** menggambar bentuk organik melengkung maupun lapisan potongan kertas/karton. Gunakan bayangan piksel keras (`dx: 4..10`, `dy: 4..10`, `stdDeviation: 0..1`) dan matikan overlay noise kertas (`opacity: 0`) |

---

## 2. Arsitektur Panggung 5 Lapis Kedalaman (Multi-Material)

Setiap adegan pada Starter 10 memiliki 5 grup kedalaman di dalam `<svg id="scene">` yang di-parallax linear dari `CAM` & `data-depth`, dengan material bentuk mengikuti `STYLE_ID` aktif (`paper`, `ink-painted`, `soft-clay`, atau `voxel`):

| Lapisan | ID Grup | Faktor Paralaks | Elemen & Adaptasi Material (`materialMode`) | Filter Bayangan Statis |
|---|---|---|---|---|
| **Lapis 1 (Terjauh)** | `#layerSky` | `0.18` | Gradien langit, matahari/bulan & langit malam; kubik pada `PD4` (`voxel`), *watercolor wash* pada `PD2` (`ink-painted`), gradasi lembut 3D pada `PD3` (`soft-clay`), karton pada `PD1`/`PD5`-`PD8` (`paper`) | `#shadowFar` (grup berfilter statis) |
| **Lapis 2 (Jauh)** | `#layerFarHills` | `0.38` | Bukit/pegunungan berlapis: potongan `paperEdge` (`paper`), sapuan cat air ber-outline kuas `round` (`ink-painted`), gundukan clay membulat tanpa outline (`soft-clay`), atau undakan balok kubik (`voxel`) | `#shadowFar` (grup berfilter statis) |
| **Lapis 3 (Tengah)** | `#layerMidArch` | `0.62` | Bangunan, jembatan, kincir, dan vegetasi mengikuti material preset aktif di `#shadowMid`; bilah kincir/elemen gerak diletakkan di grup saudara tanpa filter | `#shadowMid` (statis) + grup gerak tanpa filter |
| **Lapis 4 (Subjek Utama)** | `#layerHero` | `1.00` | `#scene1Wrap`, `#scene2Wrap`, `#scene3Wrap` (atau segmen narasi), dan partikel deterministik sesuai `materialMode`; elemen statis terpisah dari grup gerak tanpa filter | `#shadowHero` (statis) + grup gerak tanpa filter |
| **Lapis 5 (Latar Depan)** | `#layerFg` | `1.38` | Bingkai latar depan & siluet sudut sesuai `materialMode` aktif (`paper` bertepi karton, `ink-painted` bingkai kuas, `soft-clay` volume membulat tanpa outline, `voxel` bingkai blok `crispEdges`) | `#shadowFg` (grup berfilter statis) |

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
- [ ] Pemisahan material preset dipatuhi penuh: `PD1`/`PD5`-`PD8` (`paper`) menampilkan 4+ lapis potongan kertas `paperEdge` + serat `feTurbulence` + `feDropShadow`; `PD2` (`ink-painted`) memakai lukisan cat air *watercolor wash* + garis tinta kuas `stroke-linecap="round"` tanpa `paperEdge`/serat kertas; `PD3` (`soft-clay`) memakai miniatur tanah liat 3D membulat + highlight studio + bayangan AO lebar tanpa outline tinta maupun kertas; `PD4` (`voxel`) membangun balok kubus `[data-mode="voxel"]` `crispEdges` tanpa bentuk melengkung organik maupun kertas.
- [ ] Minimal 4 lapis kedalaman SVG (`#layerSky`..`#layerFg`) dengan bayangan & pencahayaan sesuai `materialMode`, serta gerak paralaks linear `#world` memakai Gentle Camera Glide (`<= 60px` X/Y, skala `1.00`-`1.06`, `sine.inOut`/`power1.inOut` `0.9s`-`1.2s`).
- [ ] Zero Filter Shimmer & Clean Scene Handover: nol osilasi `Math.sin` pada grup/elemen berfilter `filter="url(#...)"` (`will-change: transform`), bebas artefak bilah vertikal gelap, dan objek segmen sebelumnya selesai `autoAlpha: 0` minimal `0.25s` sebelum `SEG[i]`.
- [ ] Seluruh *Word-Synced Caption* lolos WCAG AA (`>= 4.5:1`) dan terkunci di safe zone `9:16` (`y >= 190`, `y + height <= 1660`, sisi `>= 72px`).
- [ ] `window.OPENER` lengkap, kompatibel `file://`, dan nol karakter em dash (`\u2014`).
