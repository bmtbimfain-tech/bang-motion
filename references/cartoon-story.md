# Cartoon & 3D Character Story: Arsitektur Rig 2.5D/3D (CS1-CS4) & Aturan Anti-Paper

Modul **Cartoon & 3D Character Story** (`assets/starter-cartoon-story.html`, Starter #12) merangkum gaya penyutradaraan cerita berkarakter 2.5D, blocky 3D, soft clay 3D, dan anime lukis cat air tanpa menyentuh material kertas.

---

## 1. Aturan Keras Anti-Paper / Anti-Diorama (Wajib 100%)

1. **DILARANG KERAS** memasukkan elemen kertas atau diorama karton ke dalam starter ini maupun video turunannya:
   - Tidak boleh ada `paperEdge` / tepi potongan kertas krem atau putih.
   - Tidak boleh ada `paperGrain`, lipatan karton, selotip `.tape`, ataupun filter `feTurbulence` bertekstur serat kertas.
   - Tidak boleh ada bingkai panggung kotak kertas atau istilah potongan karton pada properti adegan.
2. Seluruh permukaan wajib mengikuti sifat fisik material gaya terpilih (`CS1`-`CS4`), baik ber-cel shading 2.5D, balok kubus 3D `crispEdges`, tanah liat membulat tanpa outline tinta hitam, maupun sapuan cat air dan tinta kuas.

---

## 2. Katalog 4 Preset Gaya (`CS1`-`CS4`) & Kontras WCAG AA

Starter mengunci preset melalui `STYLE_ID`, `?style=CS1..CS4`, `window.OPENER.setStyle()`, dan pemilih `#dStyle`:

| Kode | Nama Gaya | Material, Pencahayaan & Outline | Takarir & Kontras WCAG AA (`>= 4.5:1`) |
|---|---|---|---|
| **`CS1`** | **Stylized 2.5D Cartoon** | Cel shading berlapis, highlight specular halus, outline berwarna slate `#1E293B` (`4.5px`), lingkungan studio hangat | Teks `#F2F6FC` di `#162033` (`15.03:1`), sorot `#FFD05B` (`11.83:1`) |
| **`CS2`** | **Blocky 3D Avatar** | Seluruh avatar, bangunan, dan properti dibangun dari balok kubus rektilinear bersudut tajam (`shape-rendering="crispEdges"`, `stroke: #1E293B`) | Teks `#F4F7FC` di `#171C26` (`15.89:1`), sorot `#8BE85C` (`11.88:1`) |
| **`CS3`** | **Soft Clay 3D** | Miniatur tanah liat/plastisin membulat lembut, gradasi pencahayaan studio (`clayLightG`), **nol outline tinta hitam (`stroke: none`)**, bayangan AO lebar | Teks `#F7F4EC` di `#212824` (`13.71:1`), sorot `#F4D567` (`11.75:1`) |
| **`CS4`** | **Ink-Painted Anime** | Sapuan cat air berlapis multi-stop (langit senja `#2C4B8E` -> `#FAD2A6`), garis tinta kuas ekspresif `stroke-linecap="round"` (`#1E1629`) | Teks `#FAF5EE` di `#1E1629` (`16.11:1`), sorot `#FFD17A` (`12.73:1`) |

---

## 3. Arsitektur Rig 2.5D/3D Hidup di `live(t)`

1. **Hierarki Sendi Manual `J()`:** `root` -> `hip` -> `Lleg` / `Rleg` -> `torso` -> `Larm` / `Rarm`, `acc` (syal/aksesori), dan `head`.
2. **Gerak Mikro Deterministik di `live(t)`:**
   - **Pernapasan Berkelanjutan:** `torso.sx` dan `torso.sy` berosilasi halus murni dari `tl.time()` untuk memberi volume hidup pada karakter.
   - **Kedipan Mata Alami:** kelopak mata menutup deterministik setiap `2.9-3.5` detik.
   - **Pupil Melirik:** koordinat `(curLookX, curLookY)` mengarahkan pupil dan kilau mata ke properti atau lawan bicara aktif.
   - **Lip-Sync 4 Bentuk Aktif:** `closed`, `smile`, `open-mid`, dan `open-wide` sinkron langsung terhadap pulsa kata aktif pada `WORD_CAPTIONS`.
   - **Bayangan Kontak Dinamis:** elips bayangan di bawah kaki menyusut secara proporsional saat karakter melompat.

---

## 4. Lingkungan 4 Lapis (DoF Statis) & Rotasi Shot Framing

1. **4 Lapis Kedalaman Lingkungan (`#envBg`, `#envMid`, `#envStage`, `#envFg`):**
   - `#envBg` (depth `0.22`): langit bergradien dan arsitektur jauh memakai filter `#dofFarBlur` (`stdDeviation="2.2"`) yang **100% statis**.
   - `#envMid` (depth `0.50`): ruangan, meja kerja, dan bidang lantai memakai `#stageAoShadow` statis.
   - `#envStage` (depth `1.00`): kelompok shot aktif `#csShot0`..`#csShot3` beserta karakter dan properti interaktif.
   - `#envFg` (depth `1.30`): bingkai latar depan dengan `#dofFgBlur` (`stdDeviation="1.4"`) statis.
   - **Hukum Zero Filter Shimmer:** seluruh grup berfilter SVG tidak pernah dikenai osilasi `Math.sin`; elemen animasi aktif berada di grup terpisah tanpa filter.

2. **Rotasi 4 Shot Framing Sinematik (Anti-Monoton):**
   - **`medium-shot` (`#csShot0`):** framing pinggang ke atas di sepertiga kiri layar menghadap properti interaktif di kanan.
   - **`dramatic-closeup` (`#csShot1`):** close-up kepala-bahu menonjolkan kedipan mata, ekspresi alis, dan lip-sync tajam.
   - **`over-the-shoulder-two-shot` (`#csShot2`):** bahu karakter lawan bicara di kiri membingkai karakter utama yang merespons di kanan.
   - **`reaction-cut` (`#csShot3`):** potongan reaksi penuh energi dengan lompatan, partikel cahaya non-filter, dan gestur penutup.
   - Dilarang keras dua segmen berturut-turut memakai framing yang sama. Transisi memakai **Gentle Camera Glide** (`sine.inOut`, geser maks `60px`, skala `1.00-1.06`) dan **Clean Scene Handover** (`autoAlpha: 0` minimal `0.25s` sebelum `SEG[i]`).

---

## 5. Takarir `STYLE_CAP`, CJK/RTL & Checklist Audit

- Mendukung penuh 4 gaya takarir: `compact-pop`, `floating-pill`, `karaoke-clean`, dan `diorama-card`, lengkap dengan bobot panjang karakter + jeda tanda baca verbatim, pemecah kata CJK (`Intl.Segmenter`), dan arah Arab RTL (`dir="rtl"`).
- Ekspos kontrak lengkap `window.OPENER = { W, H, DURATION, tl, ready, seek, seekFrame, clipsReady, play, setStyle, STYLES, setCapStyle, CAP_STYLES, SHOT_FRAMINGS }`.
- **Checklist Audit:**
  - [ ] Nol elemen kertas/diorama (`paperEdge`, `paperGrain`, `feTurbulence`, karton) di HTML, CSS, dan SVG.
  - [ ] Gaya aktif (`CS1`-`CS4`) tampil konsisten pada karakter dan lingkungan 4 lapis.
  - [ ] Shot framing berganti di setiap segmen dan selesai `autoAlpha: 0` >= `0.25s` sebelum `SEG[i+1]`.
  - [ ] Pernapasan, kedip alami, lirikan pupil, dan lip-sync 4 bentuk berjalan deterministik di `live(t)`.
  - [ ] Panel `?debug=1` memiliki `min-height: 48px`, kontras caption WCAG AA `>= 4.5:1`, nol `repeat: -1`/`Math.random()`/`Date.now()`, dan nol em dash (`\u2014`).
