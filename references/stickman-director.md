# Stickman Director: Rig Artikulasi Penuh (SD1-SD4 & B1-C4), 8 Pose & Rotasi Shot Sinematik

Modul **Stickman Director** (`assets/starter-stickman.html`, Starter #09) menggabungkan standar penyutradaraan **Stickman Video Director** dan **Bang Motion Studio v24**. Seluruh 25 gaya (`SD1`-`SD4` utama plus `B1`-`B8`, `A1`-`A9`, `C1`-`C4` legacy) berjalan di atas rig karakter berartikulasi penuh (bukan stickman lidi kaku yang terkunci diam di tengah `CX`), dilengkapi rig wajah multi-lapis, pustaka 8 pose kontras dengan prinsip *Anticipation* dan *Follow-Through*, rotasi 5 shot framing sinematik di dalam lingkungan 4 lapis kaya visual (anti-latar kosong polos), serta 4 mode takarir `STYLE_CAP` berkontras WCAG AA.

---

## 1. Kontrak Arsitektur, Kanvas & `window.OPENER`

1. **Rasio & Safe Zone 9:16 / 16:9:**
   - Default `ASPECT = '9:16'` (`1080x1920`, `CX = 540`, `CY = 960`), mendukung `16:9` (`1920x1080`) serta parameter `?ratio=9:16` / `?ratio=16:9`.
   - Zona aman `.safe`: `inset: 190px 72px 260px` pada `9:16` dan `inset: 64px 120px 72px` pada `16:9`.
2. **Kontrak Global `window.OPENER`:**
   - Mengekspos `{ W, H, DURATION, tl, ready, seek, seekFrame, clipsReady, play, setStyle, STYLES, setCapStyle, CAP_STYLES, POSE_LIBRARY, SHOT_FRAMINGS, ACTING_PRESETS, act, setAssets }`.
   - `window.OPENER.ready = true` aktif sesudah `document.fonts.ready` dan preload `window.STAGE_ASSETS`.
3. **Standalone `file://` & Panel `?debug=1`:**
   - Satu berkas HTML mandiri tanpa bundler; panel `#dbg` di luar `#stage` menyediakan `#dPlay`, `#dReset`, `#dStyle` (25 gaya `SD1`-`SD4` + `B1`-`C4`), `#dCapStyle`, `#dScrub`, dan `#dExport` dengan `min-height: 48px`.

---

## 2. Katalog Preset Gaya (`SD1`-`SD4` Utama + `B1`-`C4` Unified) & WCAG AA

Starter mengunci 4 preset utama (`SD1`-`SD4`, default `SD1`) serta 21 tema `B1`-`B8`, `A1`-`A9`, `C1`-`C4` yang seluruhnya memakai rig artikulasi penuh dan lingkungan 4 lapis:

| Kode | Nama Gaya | Atmosfer & Lapisan Panggung | Karakter & Aksesori Secondary Motion | Takarir & Kontras WCAG AA (`>= 4.5:1`) |
|---|---|---|---|---|
| **`SD1`** | **Classic Studio Director** | Studio editorial hangat (`#FBF9F4` -> `#EAE3D5`), jendela, kolom arsitektur | Setelan navy `#243044`, **dasi merah `#C83228`** berayun | Teks `#F4F6FA` / `#FFFFFF` di kartu `#181C24` (`15.77:1`), sorot `#FFD15C` (`12.30:1`) |
| **`SD2`** | **Midnight Noir Detective** | Kantor malam indigo gelap (`#0C1220` -> `#1B263B`), lantai amber `#F4B23E` | Jas gelap `#2B364B`, **topi fedora** berpita emas berayun | Teks `#EEF3FA` / `#FFFFFF` di kartu `#0D1320` (`16.65:1`), sorot `#FFC857` (`11.98:1`) |
| **`SD3`** | **Warm Whiteboard Explainer** | Studio papan tulis putih (`#FFFFFF` -> `#F3F0E6`), grid biru tipis | Rompi biru `#1E3A8A`, **syal merah `#C82828`** berayun | Teks `#161B26` di kartu `#FFFDF8` (`16.95:1`), sorot `#FFFFFF` di `#1D4ED8` (`6.70:1`) |
| **`SD4`** | **Vibrant Comic Pop** | Panggung komik krem hangat (`#FFF9E8` -> `#F7E3B5`) + pola halftone | Jaket biru `#2563EB`, **topi comic pop** berayun | Teks `#FFF9EC` / `#FFFFFF` di kartu `#14131A` (`17.59:1`), sorot `#FFDE3B` (`13.85:1`) |
| **`B1`-`C4`** | **21 Tema Legacy Unified** | Palet asli masing-masing (`B1`-`B8`, `A1`-`A9`, `C1`-`C4`) di lingkungan 4 lapis penuh | Memakai rig berartikulasi penuh, wajah multi-lapis & aksesori berayun | Seluruh pasangan warna memakai 4 profil WCAG AA teruji (`>= 6.47:1`) |

Mode Hybrid AI Sprite tetap berjalan melalui `window.STAGE_ASSETS = { bg, sprites, props }` dan `scripts/generate-stickman-assets.mjs`.

---

## 3. Anatomi Rig Berartikulasi Penuh & Wajah Multi-Lapis

1. **Proporsi Tubuh Lengkap (`createDirectorCharacter` via proxy `J()`):**
   - Kepala ekspresif + jambul rambut, leher nyata, torso lentur (jaket, kerah, kemeja) dengan *squash & stretch*, bahu-lengan atas-lengan bawah-tangan dengan gestur jari (`point`, `open`, `fist`), pinggul-paha-betis-sepatu bersol, bayangan kontak lantai dinamis (`#groundShadow`), serta aksesori identitas (`tie`, `fedora`, `scarf`, `cap`) yang berayun sebagai secondary motion.
2. **Rig Wajah Multi-Lapis di `live(t)`:**
   - Alis independen (`neutral`, `angry`, `surprised`, `skeptical`, `sad`, `happy`, `whisper`).
   - Pupil dengan sorot mata yang melirik ke arah properti atau lawan bicara aktif.
   - Kelopak mata berkedip deterministik tiap `2.8-3.6` detik di `live(t)`.
   - Mulut 4 bentuk artikulasi (`closed`, `smile`, `open-mid`, `open-wide`) sinkron dengan aktivitas kata segmen aktif.

---

## 4. Pustaka 8 Pose Kontras & Rotasi 5 Shot Framing (Anti-Empty-Void)

1. **8 Pose Kontras (`POSE_LIBRARY` + `ACTING_PRESETS`):**
   `confident-point`, `thinking-chin`, `shocked-lean-back`, `facepalm-slump`, `excited-leap`, `secret-whisper`, `presenting-board`, dan `walk-stride`. Setiap masuk pose didahului **Anticipation (`0.12s-0.18s`)** dan diakhiri **Follow-Through** lembut pada kepala serta aksesori.
2. **Rotasi 5 Shot Framing Sinematik (dilarang 2 segmen berturut-turut sama):**
   - `rule-of-thirds-left` (karakter di `30%` lebar berinteraksi dengan papan/grafik di `70%`).
   - `dramatic-closeup` (pembesaran ekspresi wajah/bahu untuk hook atau twist).
   - `two-character-scene` (karakter utama berdebat saling sahut dengan karakter kedua).
   - `rule-of-thirds-right` (karakter di `70%` lebar berinteraksi dengan monitor/properti di `30%`).
   - `wide-action-stage` (panggung perspektif penuh, arsitektur latar, properti tengah, bingkai latar depan).
3. **Lingkungan 4 Lapis Anti-Empty-Void:**
   Dilarang keras membuat latar kosong polos pada segmen mana pun. Seluruh shot wajib mengisi `#layerFar` (langit/dinding + jendela + cakrawala), `#layerMid` (lantai perspektif + kolom + properti latar), `#layerAction` (aktor + properti interaktif), dan `#layerFg` (bingkai depan).

---

## 5. Caption (`STYLE_CAP`), 3 Hukum Gerak Mulus & Checklist Audit

- **4 Mode Caption `STYLE_CAP`:** `compact-pop`, `floating-pill`, `karaoke-clean`, `diorama-card`, mendukung CJK (`Intl.Segmenter`/2-4 aksara), RTL (`dir="rtl"`), serta bobot panjang karakter + jeda tanda baca verbatim (`,;:` `+1.8`, `.!?` `+3.0`, `...` `+3.2`).
- **3 Hukum Gerak Mulus:** Gentle Camera Glide pada `#world` (`sine.inOut`/`power1.inOut`, `0.9s-1.2s`, geser maks `60px`, skala `1.00-1.06`), Zero Filter Shimmer (elemen ber-filter statis bebas osilasi `Math.sin`), dan Clean Scene Handover (`autoAlpha: 0` minimal `0.25s` sebelum `SEG[i]`).
- **Checklist Audit:**
  - [ ] Tidak ada stickman lidi kaku atau karakter diam di `CX` pada seluruh 25 gaya (`SD1`-`SD4`, `B1`-`C4`).
  - [ ] Lingkungan 4 lapis penuh tanpa latar kosong polos di setiap segmen.
  - [ ] Dua segmen berturut-turut tidak memakai `SHOT_FRAMINGS` yang sama.
  - [ ] Pose `POSE_LIBRARY` memakai `Anticipation` (`0.12s-0.18s`) + `Follow-Through`, pupil melirik properti, kedip `2.8-3.6` dtk, mulut 4 bentuk sinkron kata.
  - [ ] Naskah VO 100% verbatim pada `say()`, semua tema lolos WCAG AA `>= 4.5:1`, panel `?debug=1` memiliki `min-height: 48px`, `window.OPENER` lengkap, nol `repeat: -1`/`Math.random()`/`Date.now()`, dan nol karakter em dash (`\u2014`).
