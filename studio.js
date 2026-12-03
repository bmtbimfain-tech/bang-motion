/* Shared studio runtime, multi-key vault with 429 failover, token ledger, and cross-page storage */
(function (global) {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  const STARTERS = [
    {
      id: 'opener',
      num: '01',
      name: 'Opener 3D',
      file: 'assets/starter-opener.html',
      engine: 'WebGL + DOM',
      refs: 'references/opener-konsep.md, references/techniques.md, references/anti-ppt.md',
      desc: 'Promo produk, bumper logo, dan 8 pintu teks.',
      supportsDemo: true
    },
    {
      id: 'kontinu',
      num: '02',
      name: 'Explainer Kontinu',
      file: 'assets/starter-explainer.html',
      engine: 'SVG Aliran',
      refs: 'references/explainer.md, references/techniques.md, references/anti-ppt.md',
      desc: 'Subjek melaju di latar parallax dan rute peta.',
      supportsDemo: false
    },
    {
      id: 'kartun',
      num: '03',
      name: 'Kolase Kartun',
      file: 'assets/starter-explainer-kartun.html',
      engine: 'Kolase Kertas',
      refs: 'references/explainer.md, references/techniques.md, references/anti-ppt.md',
      desc: 'Cutout ilustrasi di kertas krem dan sorotan warna.',
      supportsDemo: false
    },
    {
      id: 'jurnalisme',
      num: '04',
      name: 'Kolase Jurnalisme',
      file: 'assets/starter-explainer-jurnalisme.html',
      engine: 'Kolase Gelap',
      refs: 'references/explainer.md, references/techniques.md, references/anti-ppt.md',
      desc: 'Foto dokumenter gelap, kredit sumber, dan sorotan.',
      supportsDemo: false
    },
    {
      id: 'katalog',
      num: '05',
      name: 'Kolase Katalog',
      file: 'assets/starter-explainer-katalog.html',
      engine: 'Kolase Putih',
      refs: 'references/explainer.md, references/techniques.md, references/anti-ppt.md',
      desc: 'Cutout foto putih dengan dokumen dan cap bukti.',
      supportsDemo: false
    },
    {
      id: 'sketsa',
      num: '06',
      name: 'Kolase Sketsa',
      file: 'assets/starter-explainer-sketsa.html',
      engine: 'Kolase Sepia',
      refs: 'references/explainer.md, references/techniques.md, references/anti-ppt.md',
      desc: 'Ilustrasi ukiran sepia untuk narasi sejarah.',
      supportsDemo: false
    },
    {
      id: 'panggung',
      num: '07',
      name: 'Kartun Panggung',
      file: 'assets/starter-explainer-panggung.html',
      engine: 'SVG Sendi',
      refs: 'references/kartun-panggung.md, references/explainer.md, references/anti-ppt.md',
      desc: 'Karakter bersendi per panggung tanpa caption.',
      supportsDemo: false
    },
    {
      id: 'canvas',
      num: '08',
      name: 'Canvas Shorts',
      file: 'assets/starter-canvas-shorts.html',
      engine: 'Canvas 2D + SFX',
      refs: 'SKILL.md (Paket C), references/techniques.md, references/anti-ppt.md',
      desc: 'Multi-scene Canvas 2D (ctx, s), SFX synth, dan caption.',
      supportsDemo: false
    },
    {
      id: 'stickman',
      num: '09',
      name: 'Stickman Director',
      file: 'assets/starter-stickman.html',
      engine: 'Rig Artikulasi SD1-SD4',
      refs: 'references/stickman-director.md, references/kartun-panggung.md, references/anti-ppt.md',
      desc: 'Rig karakter berartikulasi penuh (SD1-SD4 + legacy B1-C4), 8 pose anticipation, 5 shot framing sinematik & 4 gaya caption, default 9:16.',
      supportsDemo: false
    },
    {
      id: 'paper-diorama',
      num: '10',
      name: 'Paper Diorama',
      file: 'assets/starter-paper-diorama.html',
      engine: 'SVG 3D Multi-Material',
      refs: 'references/paper-diorama.md, references/techniques.md, references/anti-ppt.md',
      desc: 'Panggung 4+ lapis paralaks #world multi-material (Kertas Karton PD1/PD5-PD8, Cat Air PD2, Tanah Liat 3D PD3, Voxel PD4) & Word-Synced Caption, default 9:16.',
      supportsDemo: false
    },
    {
      id: 'captions-gs',
      num: '11',
      name: 'Green-Screen Captions',
      file: 'assets/starter-captions-greenscreen.html',
      engine: 'Chroma #00FF00',
      refs: 'references/architecture.md, references/anti-ppt.md',
      desc: 'Takarir kinetik Word-Synced di latar chroma-key #00FF00 (?bg=dark/transparent), default 9:16.',
      supportsDemo: false
    },
    {
      id: 'cartoon-story',
      num: '12',
      name: 'Cartoon & 3D Character Story',
      file: 'assets/starter-cartoon-story.html',
      engine: 'SVG 2.5D/3D Rig',
      refs: 'references/cartoon-story.md, references/techniques.md, references/anti-ppt.md',
      desc: 'Cerita karakter 2.5D/3D (CS1-CS4) 100% non-kertas dengan rotasi shot framing, lip-sync, dan lingkungan 4 lapis, default 9:16.',
      supportsDemo: false
    },
    {
      id: 'animated-shorts',
      num: '13',
      name: 'Animated Shorts',
      file: 'assets/starter-animated-shorts.html',
      engine: 'Canvas 2.5D + Procedural SFX',
      refs: 'SKILL.md, references/techniques.md, references/anti-ppt.md',
      desc: 'Cerita pendek pacing cepat (AS1-AS3): karakter bean-head 2D di panggung 2.5D berlapis, kamera smootherstep + flash pasca-hook, tipografi kinetik, & SFX Web Audio, default 9:16.',
      supportsDemo: false
    }
  ];

  const VOICES = [
    { id: 'Kore', gender: 'female', label: 'Kore (Wanita, Tegas & Jernih)' },
    { id: 'Aoede', gender: 'female', label: 'Aoede (Wanita, Santai & Mengalir)' },
    { id: 'Zephyr', gender: 'female', label: 'Zephyr (Wanita, Cerah & Ringan)' },
    { id: 'Leda', gender: 'female', label: 'Leda (Wanita, Muda & Segar)' },
    { id: 'Achernar', gender: 'female', label: 'Achernar (Wanita, Lembut)' },
    { id: 'Callirrhoe', gender: 'female', label: 'Callirrhoe (Wanita, Santai & Luwes)' },
    { id: 'Autonoe', gender: 'female', label: 'Autonoe (Wanita, Cerah & Jelas)' },
    { id: 'Despina', gender: 'female', label: 'Despina (Wanita, Halus & Rapi)' },
    { id: 'Erinome', gender: 'female', label: 'Erinome (Wanita, Jernih & Artikulasi Jelas)' },
    { id: 'Laomedeia', gender: 'female', label: 'Laomedeia (Wanita, Ceria & Enerjik)' },
    { id: 'Pulcherrima', gender: 'female', label: 'Pulcherrima (Wanita, Langsung & Ekspresif)' },
    { id: 'Vindemiatrix', gender: 'female', label: 'Vindemiatrix (Wanita, Lembut & Tenang)' },
    { id: 'Gacrux', gender: 'female', label: 'Gacrux (Wanita, Dewasa & Berwibawa)' },
    { id: 'Sulafat', gender: 'female', label: 'Sulafat (Wanita, Hangat & Empatik)' },
    { id: 'Puck', gender: 'male', label: 'Puck (Pria, Lincah & Ceria)' },
    { id: 'Charon', gender: 'male', label: 'Charon (Pria, Informatif & Berat)' },
    { id: 'Fenrir', gender: 'male', label: 'Fenrir (Pria, Bersemangat & Dalam)' },
    { id: 'Orus', gender: 'male', label: 'Orus (Pria, Tegas & Mantap)' },
    { id: 'Achird', gender: 'male', label: 'Achird (Pria, Ramah & Akrab)' },
    { id: 'Algenib', gender: 'male', label: 'Algenib (Pria, Serak & Berkarakter)' },
    { id: 'Algieba', gender: 'male', label: 'Algieba (Pria, Halus & Tenang)' },
    { id: 'Alnilam', gender: 'male', label: 'Alnilam (Pria, Tegas & Stabil)' },
    { id: 'Enceladus', gender: 'male', label: 'Enceladus (Pria, Berbisik & Hangat)' },
    { id: 'Iapetus', gender: 'male', label: 'Iapetus (Pria, Jernih & Netral)' },
    { id: 'Rasalgethi', gender: 'male', label: 'Rasalgethi (Pria, Informatif & Terstruktur)' },
    { id: 'Sadachbia', gender: 'male', label: 'Sadachbia (Pria, Hidup & Antusias)' },
    { id: 'Sadaltager', gender: 'male', label: 'Sadaltager (Pria, Berwawasan & Naratif)' },
    { id: 'Schedar', gender: 'male', label: 'Schedar (Pria, Seimbang & Rata)' },
    { id: 'Umbriel', gender: 'male', label: 'Umbriel (Pria, Santai & Ringan)' },
    { id: 'Zubenelgenubi', gender: 'male', label: 'Zubenelgenubi (Pria, Kasual & Obrolan)' }
  ];

  const STYLE_DIRECTIONS = [
    {
      id: 'auto',
      label: 'Otomatis (Turunkan dari Topik/Brand)',
      shortLabel: 'Otomatis',
      hint: 'Arah visual diturunkan langsung dari karakter topik dan palet brand agar tidak mengulang kulit proyek sebelumnya.',
      recipe: 'Turunkan arah gaya visual langsung dari karakter topik/produk dan palet brand pada Style Brief (pilih satu arah dari tabel Arah Gaya di SKILL.md yang paling relevan, minimal 2 lapis permukaan latar, bukan abu-abu atau nebula default starter).'
    },
    {
      id: 'grainy-gradient',
      label: 'Grainy Gradient (Gradien Bercahaya + Butiran)',
      shortLabel: 'Grainy Gradient',
      hint: 'Dasar gelap atau warna dalam dengan bentuk gradien 2-3 warna bercahaya dari dalam serta butiran halus di seluruh frame.',
      recipe: 'Grainy Gradient: dasar gelap atau warna dalam, bentuk bergradien jenuh 2-3 warna yang bercahaya dari dalam, butiran halus merata di seluruh frame (bebas banding saat encode MP4), tipografi grotesk bersih atau display tebal minimal, gerak lapisan bentuk membuka/berputar pelan, kamera menembus lubang bentuk, dan bola cahaya pemandu.'
    },
    {
      id: 'poster-color-block',
      label: 'Poster Color-Block (Blok Warna Solid + Teks Raksasa)',
      shortLabel: 'Poster Color-Block',
      hint: 'Bidang warna solid berani berganti tiap adegan lewat wipe blok, dipadu huruf display ekstra tebal yang menabrak tepi frame.',
      recipe: 'Poster Color-Block: bidang warna solid besar berganti tiap adegan lewat pemicu wipe blok dengan lapis aksen geometris (tanpa gradasi kabur), tipografi display sangat tebal dengan huruf raksasa terpotong tepi frame, gerak khas wipe blok tajam dan teks menabrak tepi.'
    },
    {
      id: 'flat-pop-photo',
      label: 'Flat Pop Berfoto (Potongan Foto + Stiker Brand)',
      shortLabel: 'Flat Pop Berfoto',
      hint: 'Latar netral terang bergantian dengan medan warna solid brand, potongan foto subjek pop dari bawah, dan stiker geometri brand meletup elastis.',
      recipe: 'Flat Pop Berfoto: latar netral terang bergantian dengan medan warna solid brand, tipografi sans geometris membulat tebal dan kata raksasa terpotong tepi, gerak khas potongan foto subjek pop dari bawah, stiker bentuk turunan geometri brand meletup elastis, dan medan warna snap di ketukan.'
    },
    {
      id: 'cinematic-dark',
      label: 'Sinematik Gelap (Gradasi Gelap + Cahaya Lensa)',
      shortLabel: 'Sinematik Gelap',
      hint: 'Gradasi nyaris hitam berlapis kedalaman partikel dan cahaya di depan lensa, bloom terbatas pada objek utama sementara judul tetap tajam.',
      recipe: 'Sinematik Gelap: latar gradasi nyaris hitam berlapis partikel atau kedalaman dengan bloom terbatas pada objek (judul teks tetap putih tajam tanpa glow kabur), tipografi grotesk tebal bersih, gerak khas push-through kamera dan sapuan cahaya di depan lensa.'
    },
    {
      id: 'editorial-light',
      label: 'Editorial Terang (Krem/Putih Bersih + Garis Tipis)',
      shortLabel: 'Editorial Terang',
      hint: 'Ruang terang krem atau putih hangat yang lapang dengan garis pembagi tipis, serif display berkarakter, dan gerak kamera tenang.',
      recipe: 'Editorial Terang: latar krem atau putih hangat berlapis bayangan lembut dan ruang kosong terstruktur dengan garis tipis, tipografi serif display berkarakter dipadu grotesk kecil, gerak khas geser halus presisi, garis menggambar diri, dan kamera tenang.'
    },
    {
      id: 'paper-print',
      label: 'Kertas & Cetak (Tekstur Kertas + Kolase Stempel)',
      shortLabel: 'Kertas & Cetak',
      hint: 'Permukaan kertas berserat hangat dengan potongan kolase, selotip, dan cap stempel yang mendarat dengan sudut miring.',
      recipe: 'Kertas & Cetak: latar tekstur kertas berlapis potongan kolase, stempel, dan selotip, tipografi kombinasi serif cetak dan aksen tulisan tangan, gerak khas benda kertas terbang lalu mendarat miring secara taktil.'
    },
    {
      id: 'retro-analog',
      label: 'Retro / Analog (Warna Pudar + Grain VHS 70-90an)',
      shortLabel: 'Retro / Analog',
      hint: 'Palet hangat pudar era 70-90an dengan grain hidup, garis scan tipis, zoom bertingkat kasar, dan freeze sesaat di ketukan.',
      recipe: 'Retro / Analog: warna pudar hangat dengan grain hidup, garis scan halus, dan bingkai optik 70-90an, tipografi geometris era analog, gerak khas glitch terkendali di batas transisi, zoom kasar terukur, dan freeze singkat.'
    },
    {
      id: 'brutalist-mono',
      label: 'Brutalis Mono (Hitam-Putih + Grid Keras)',
      shortLabel: 'Brutalis Mono',
      hint: 'Kontras hitam-putih tegas dengan kotak bergaris keras, kombinasi kondensasi dan monospace teknis, serta cut mekanis.',
      recipe: 'Brutalis Mono: hitam-putih kontras tinggi (maksimal 1 warna aksen tajam) dengan grid keras dan kotak bergaris tegas, tipografi monospace teknis dipadu kondensasi, gerak khas cut keras, blok bergeser presisi, dan penanda kursor berkedip.'
    },
    {
      id: 'pastel-playful',
      label: 'Pastel Ceria (Bentuk Bulat + Gerak Elastis)',
      shortLabel: 'Pastel Ceria',
      hint: 'Tumpukan bidang pastel dengan kantong teks berkontras aman, bentuk bulat besar, dan gerak pantul elastis yang mekar.',
      recipe: 'Pastel Ceria: pastel berlapis dengan kontras kantong teks >= 4.5:1 dan bentuk bulat besar, tipografi rounded sans tebal, gerak khas pantul elastis terukur dan bentuk mekar mengikuti irama.'
    },
    {
      id: 'luxury-dark',
      label: 'Mewah Gelap (Hitam Emas + Kilau Lambat)',
      shortLabel: 'Mewah Gelap',
      hint: 'Hitam pekat berbayangan lembut dengan aksen emas atau perunggu, serif tinggi berspasi lebar, dan sapuan sinar lambat.',
      recipe: 'Mewah Gelap: latar hitam pekat berlapis bayangan lembut dengan aksen emas atau perunggu, tipografi serif tinggi berspasi lebar, gerak khas kamera lambat berwibawa, sinar menyapu tepi objek, dan kedalaman ruang.'
    }
  ];

  const SCENE_CONCEPTS = [
    {
      id: 'auto',
      label: 'Otomatis (Pilih Kerangka Terbaik)',
      shortLabel: 'Otomatis',
      prefersOpener: false,
      hint: 'Kerangka adegan dipilih otomatis menyesuaikan topik, durasi, dan mesin starter.',
      recipe: 'Pilih kerangka adegan non-template yang lahir dari karakter topik/produk (hindari pola klise hook -> 3 kartu fitur -> logo -> CTA; pastikan setiap adegan membawa aksi visual nyata).'
    },
    {
      id: 'saas-product-tour',
      label: 'Tur Produk & Klaim (SaaS / Demo UI Hidup)',
      shortLabel: 'Tur Produk & Klaim',
      prefersOpener: true,
      hint: 'Selang-seling klaim tajam satu kalimat dengan babak komponen UI produk yang hidup dan dioperasikan langsung.',
      recipe: 'Tur Produk & Klaim (SaaS / Demo UI Hidup): selang-seling klaim singkat berketukan tegas dengan panggung UI produk hidup yang dirakit dan diklik diikuti kamera (dekat -> klik/aksi -> mundur melihat hasil), bukan tangkapan layar diam yang di-zoom.'
    },
    {
      id: 'claim-how-result',
      label: 'Klaim -> Cara -> Hasil (UI Dirakit & Dipakai)',
      shortLabel: 'Klaim -> Cara -> Hasil',
      prefersOpener: true,
      hint: 'Tiga babak fokus: buka dengan klaim konkret, rakit dan jalankan UI produk di layar, lalu tutup dengan bukti hasil.',
      recipe: 'Klaim -> Cara -> Hasil (UI Dirakit & Dipakai): buka langsung dengan klaim konkret, masuk ke babak komponen UI produk dirakit lalu dioperasikan memakai font UI produk asli, dan tutup pada hasil nyata beserta penutup brand.'
    },
    {
      id: 'flat-vector-promo',
      label: 'Ilustrasi Vektor Flat (Fintech / App Konsumen)',
      shortLabel: 'Ilustrasi Vektor Flat',
      prefersOpener: true,
      hint: 'Objek vektor flat bergeometri bersih khas aplikasi konsumen atau fintech yang dirakit dan berubah wujud mulus antar adegan.',
      recipe: 'Ilustrasi Vektor Flat (Fintech / App Konsumen): gunakan objek vektor flat bergeometri tegas turunan brand (kartu, grafik hidup, koin, lencana aksi) yang dirakit bertahap dan bertransformasi antar babak lewat sapuan bidang warna.'
    },
    {
      id: 'portal-push-through',
      label: 'Menembus Bentuk Bergradien (Push-Through)',
      shortLabel: 'Menembus Bentuk Bergradien',
      prefersOpener: true,
      hint: 'Kamera bergerak maju menembus cincin, portal bentuk, atau bidang bergradien untuk membuka ruang adegan berikutnya.',
      recipe: 'Menembus Bentuk Bergradien (Push-Through): rangkai transisi utama dengan gerak kamera maju (sumbu Z/scale) menembus lubang bentuk, cincin, atau portal bergradien bercahaya sehingga adegan berikutnya terbuka dari dalam objek.'
    },
    {
      id: 'object-relay',
      label: 'Estafet Benda & Transformasi Objek',
      shortLabel: 'Estafet Benda',
      prefersOpener: true,
      hint: 'Satu benda utama menyerahkan momentum gerak atau bermetamorfosis langsung menjadi objek inti di adegan selanjutnya.',
      recipe: 'Estafet Benda & Transformasi Objek: jaga kesinambungan gerak dengan satu objek utama yang bertransformasi bentuk atau mengoper momentum arah gerak (match-cut) ke objek adegan berikutnya tanpa jeda fade kosong.'
    },
    {
      id: 'brand-system',
      label: 'Pamer Sistem Brand (Grid & Gerak Tanda Tangan)',
      shortLabel: 'Pamer Sistem Brand',
      prefersOpener: true,
      hint: 'Memamerkan anatomi sistem identitas visual: konstruksi logo, palet warna, spesimen tipografi, dan grid hidup.',
      recipe: 'Pamer Sistem Brand (Grid & Gerak Tanda Tangan): tampilkan sistem identitas brand secara hidup mulai dari garis konstruksi geometri logo, ritme palet warna, tipografi karakter, hingga penerapan komponen dengan satu gerak tanda tangan konsisten.'
    },
    {
      id: 'continuous-action',
      label: 'Aksi Kontinu (Satu Subjek Melaju Lintas Dunia)',
      shortLabel: 'Aksi Kontinu',
      prefersOpener: false,
      recommendedStarter: '02 Explainer Kontinu (assets/starter-explainer.html)',
      hint: 'Satu subjek hadir terus melaju melintasi latar mengalir, instrumen data, dan peta rute dari awal sampai akhir.',
      recipe: 'Aksi Kontinu (Satu Subjek Melaju Lintas Dunia): pertahankan satu subjek utama melaju kontinu dari awal sampai akhir di atas dunia parallax yang mengalir, diselingi pergantian sudut pandang ke instrumen ukur/peta dan angka data di dalam ruang dunia.'
    },
    {
      id: 'visual-journalism',
      label: 'Jurnalisme Visual (Foto Dokumenter + Highlighter)',
      shortLabel: 'Jurnalisme Visual',
      prefersOpener: false,
      recommendedStarter: '04 Kolase Jurnalisme (assets/starter-explainer-jurnalisme.html)',
      hint: 'Kolase investigasi dokumenter dengan bukti visual, tag sumber, anotasi garis putus, dan sorotan stabilo.',
      recipe: 'Jurnalisme Visual (Foto Dokumenter + Highlighter): kamera menyusuri dunia kolase bukti visual, potongan dokumen, kredit sumber, garis penghubung putus-putus, dan sorotan highlighter kontras tinggi pada fakta kunci (3-5 elemen bertahap per adegan).'
    },
    {
      id: 'white-catalog',
      label: 'Katalog Putih (Bedah Objek + Cap Bukti)',
      shortLabel: 'Katalog Putih',
      prefersOpener: false,
      recommendedStarter: '05 Kolase Katalog (assets/starter-explainer-katalog.html)',
      hint: 'Meja bedah katalog putih bersih bergrid samar dengan potongan objek, dokumen spesifikasi, dan cap bukti.',
      recipe: 'Katalog Putih (Bedah Objek + Cap Bukti): kamera menyusuri meja katalog putih bergrid tipis untuk membedah cutout objek, kartu spesifikasi, panah anotasi ukuran, dan cap bukti yang mendarat tegas.'
    },
    {
      id: 'cartoon-stage',
      label: 'Kartun Panggung (Karakter Bersendi Tanpa Caption)',
      shortLabel: 'Kartun Panggung',
      prefersOpener: false,
      recommendedStarter: '07 Kartun Panggung (assets/starter-explainer-panggung.html)',
      hint: 'Satu panggung penuh per adegan dengan karakter vektor bersendi, kamera zoom >= 1.08, dan nol teks caption.',
      recipe: 'Kartun Panggung (Karakter Bersendi Tanpa Caption): satu panggung utuh seukuran frame per adegan (zoom kamera 1.08-1.95 hanya di dalam panggung, antar panggung cut atau geser 96px), karakter bersendi dengan transform manual dan minimal 10 benda hidup beraksi tanpa caption.'
    },
    {
      id: 'stickman',
      label: 'Stickman Director (SD1-SD4 Rig Artikulasi Penuh)',
      shortLabel: 'Stickman Director',
      prefersOpener: false,
      recommendedStarter: '09 Stickman Director (assets/starter-stickman.html)',
      hint: 'Rig karakter berartikulasi penuh (SD1-SD4 + legacy B1-C4), 8 pose dengan anticipation/follow-through, rig wajah multi-lapis, 5 rotasi shot framing anti-monoton, & 4 gaya caption.',
      recipe: 'Stickman Director (references/stickman-director.md): kunci gaya SD1-SD4 (atau legacy B1-C4), pakai rig berartikulasi penuh (kepala, leher, torso squash-stretch, lengan/tangan gestur jari, kaki/sepatu, #groundShadow, aksesori secondary motion), rig wajah multi-lapis (alis independen, pupil melirik properti aktif, kedip 2.8-3.6 dtk, mulut 4 bentuk sinkron kata), 8 pose kontras ber-Anticipation 0.12-0.18s & Follow-Through, rotasi 5 shot framing sinematik anti-monoton (rule-of-thirds-left, rule-of-thirds-right, dramatic-closeup, two-character-scene, wide-action-stage), 4 mode STYLE_CAP + CJK/RTL, serta Gentle Camera Glide, Zero Filter Shimmer, dan Clean Scene Handover.'
    },
    {
      id: 'paper-diorama',
      label: 'Paper Diorama (Panggung 3D Berlapis Multi-Material & Paralaks)',
      shortLabel: 'Paper Diorama',
      prefersOpener: false,
      recommendedStarter: '10 Paper Diorama (assets/starter-paper-diorama.html)',
      hint: 'Panggung 4+ lapis paralaks #world sesuai material preset aktif (Kertas Karton PD1/PD5-PD8, Cat Air PD2, Tanah Liat 3D PD3, atau Balok Voxel PD4) + Word-Synced Caption.',
      recipe: 'Paper Diorama Multi-Material (references/paper-diorama.md): bangun minimal 4 lapis kedalaman panggung (#layerSky, #layerFarHills, #layerMidArch, #layerHero, #layerFg) dan patuhi 100% aturan material (renderRules) milik preset STYLE_ID aktif (kertas karton hanya untuk PD1/PD5-PD8; PD2 wajib cat air & tinta kuas non-kertas; PD3 wajib tanah liat 3D non-kertas tanpa outline; PD4 wajib balok voxel tajam crispEdges non-kertas); terapkan Zero Filter Shimmer pada grup berfilter statis (will-change: transform, bebas osilasi Math.sin), gerakkan kamera paralaks linear #world deterministik di live(t) memakai Gentle Camera Glide (sine.inOut 0.9s-1.2s, maks 60px X/Y, skala 1.00-1.06), Clean Scene Handover (autoAlpha: 0 >= 0.25s sebelum SEG[i]), serta tampilkan Word-Synced Caption tebal WCAG AA di zona aman 9:16.'
    },
    {
      id: 'captions-gs',
      label: 'Green-Screen Captions (Takarir Kinetik Chroma #00FF00)',
      shortLabel: 'Green-Screen Captions',
      prefersOpener: false,
      recommendedStarter: '11 Green-Screen Captions (assets/starter-captions-greenscreen.html)',
      hint: 'Takarir kinetik Word-Synced di latar hijau murni #00FF00 (?bg=dark / ?bg=transparent) dengan outline tegas anti-green-spill, terkunci di safe zone 9:16.',
      recipe: 'Green-Screen Captions: render takarir kinetik Word-Synced sinkron SEG dan PARA di live(t) dengan outline solid tegas bebas green-spill di atas latar chroma-key murni #00FF00 (dukung ?bg=dark dan ?bg=transparent), terkunci di zona aman 9:16 (atas >= 190px, bawah >= 260px, sisi >= 72px).'
    },
    {
      id: 'cartoon-story',
      label: 'Cartoon & 3D Character Story (CS1-CS4 Non-Kertas)',
      shortLabel: 'Cartoon & 3D Story',
      prefersOpener: false,
      recommendedStarter: '12 Cartoon & 3D Character Story (assets/starter-cartoon-story.html)',
      hint: 'Cerita karakter 2.5D/3D (CS1-CS4) 100% bebas kertas/diorama dengan rotasi shot framing, napas + kedip + lip-sync aktif di live(t), lingkungan 4 lapis DoF statis, & 4 mode STYLE_CAP.',
      recipe: 'Cartoon & 3D Character Story (references/cartoon-story.md): kunci preset CS1-CS4 (100% BEBAS elemen kertas/diorama, paperEdge, dan feTurbulence), bangun lingkungan ruangan 4 lapis (#envBg, #envMid, #envStage, #envFg) dengan DoF statis bebas filter shimmer, putar rotasi 4 shot framing (medium-shot, dramatic-closeup, over-the-shoulder-two-shot, reaction-cut), gerakkan napas + kedip + pupil + lip-sync 4 bentuk di live(t), Gentle Camera Glide, Clean Scene Handover, dan 4 mode STYLE_CAP + CJK/RTL.'
    },
    {
      id: 'animated-shorts',
      label: 'Animated Shorts (2.5D Bean Cast + Pacing Cepat 9:16)',
      shortLabel: 'Animated Shorts',
      prefersOpener: false,
      recommendedStarter: '13 Animated Shorts (assets/starter-animated-shorts.html)',
      hint: 'Pola cerita pendek pacing cepat (AS1-AS3): hook fakta paradoks 0-4s + flash transition, karakter bean-head 2D di dunia 2.5D berlapis, kamera smootherstep + push-in kontinu, impact flip-shake, dan SFX prosedural Web Audio.',
      recipe: 'Animated Shorts (assets/starter-animated-shorts.html, pola claude-animated-shorts): hook paradoks langsung di frame 1-4 disusul 4-frame white flash (FLASH_AT), eskalasi cepat tanpa hold statis >= 4 frame (push-in kontinu + glide smootherstep + dutch tilt +-3..4.5 deg + impact flip-shake 7 frame), karakter bean-head 2D ber-ink outline plum & shadedFill di panggung 2.5D 5-lapis, reaksi visual 0-3 frame sebelum kata kunci, SFX Web Audio prosedural (whoosh, flash, stomp, snap, creak, pop, ding), serta takarir kinetik Word-Synced STYLE_CAP di safe zone 9:16.'
    }
  ];

  const SCRIPT_FORMULAS = [
    {
      id: 'natural-edukasi',
      label: 'Natural Edukasi (Default)',
      shortLabel: 'Natural Edukasi',
      guide: 'Alur obrolan edukasi alami: buka dengan masalah dekat pendengar, jelaskan fakta atau cara kerja secara runtut dengan contoh konkret, beri rehook di tengah, lalu tutup dengan satu langkah nyata.'
    },
    {
      id: 'shorts-curiosity',
      label: 'Shorts Curiosity Hook (55-70 dtk: Hook Penasaran - Eskalasi - Twist)',
      shortLabel: 'Shorts Curiosity Hook',
      guide: 'Struktur Shorts 55-70 detik (sekitar 135-170 kata): (1) Hook Penasaran 0-5 detik yang mematahkan asumsi umum dalam satu kalimat tajam; (2) Eskalasi fakta bertahap tiap 5-7 detik dengan taruhan yang makin tinggi; (3) Twist atau fakta pembalik di sepertiga akhir; (4) Penutup singkat yang mengunci ingatan.'
    },
    {
      id: 'bagaimana-ditemukan',
      label: 'Bagaimana X Ditemukan (Asal-Usul & Evolusi Penemuan)',
      shortLabel: 'Bagaimana X Ditemukan',
      guide: 'Struktur asal-usul dan evolusi penemuan: (1) Hook kejutan soal hal yang sering dianggap biasa; (2) Masalah awal atau kejadian tak terduga sebelum penemuan lahir; (3) Titik balik percobaan pertama; (4) Evolusi hingga wujud modern yang dipakai hari ini.'
    },
    {
      id: 'apa-yang-terjadi-jika',
      label: 'Apa yang Terjadi Jika... (Eksperimen Hipotesis & Dampak Berantai)',
      shortLabel: 'Apa yang Terjadi Jika...',
      guide: 'Struktur eksperimen hipotesis: (1) Pertanyaan skenario ekstrem langsung di detik awal; (2) Dampak instan di momen pertama; (3) Efek domino lanjutan ke skala lebih luas; (4) Pelajaran nyata di balik batas logika atau fenomena tersebut.'
    },
    {
      id: 'evolution-ladder',
      label: 'Evolution Ladder (Dari Nol Sampai Ekstrem)',
      shortLabel: 'Evolution Ladder',
      guide: 'Struktur tangga evolusi bertingkat: susun 4 sampai 5 anak tangga yang bergerak dari level paling dasar atau nol, naik ke tahap menengah, lalu ke level ekstrem dengan perbandingan skala yang makin mencolok di tiap tingkat.'
    },
    {
      id: 'cerita-dunia',
      label: 'Cerita Dunia (Di Dunia Ini... - Konflik & Resolusi)',
      shortLabel: 'Cerita Dunia',
      guide: 'Struktur narasi mikro berbasis dunia cerita: (1) Buka dengan premis "Di dunia ini..." yang langsung menetapkan aturan main; (2) Munculkan satu konflik atau tokoh yang menabrak aturan tersebut; (3) Eskalasi konsekuensi yang memuncak; (4) Resolusi cerdas yang menyisakan kesan kuat.'
    }
  ];

  const STORY_MODES = [
    { id: 'single', label: 'Video Tunggal (Mandiri)' },
    { id: 'episodic', label: 'Cerita Ber-Episode (Bersambung)' },
    { id: 'longform', label: 'Video Panjang YouTube / Multi-Babak (16:9)' }
  ];

  const EPISODE_STATUSES = [
    {
      id: 'opening',
      label: 'Pembuka Seri',
      guide: 'Perkenalkan premis dunia, tokoh utama, dan konflik inti seri secara kuat tanpa menyelesaikannya di akhir episode.'
    },
    {
      id: 'middle',
      label: 'Lanjutan Tengah',
      guide: 'Langsung sambung konsekuensi dari episode sebelumnya dengan pengingat alami singkat, lalu naikkan taruhan konflik ke babak baru.'
    },
    {
      id: 'cliffhanger',
      label: 'Cliffhanger Bersambung',
      guide: 'Dorong ketegangan ke titik genting lalu potong cerita tepat di puncak kejutan agar penonton menantikan kelanjutan berikutnya.'
    },
    {
      id: 'finale',
      label: 'Episode Final / Tamat',
      guide: 'Tuntaskan seluruh misteri dan konflik utama seri secara memuaskan, serta ikat kembali benang merah dari episode pembuka.'
    }
  ];

  const ENGAGEMENT_TRIGGERS = [
    {
      id: 'auto',
      label: 'Otomatis (Sesuai Pola Naskah)',
      shortLabel: 'Otomatis',
      guide: 'Tutup naskah secara alami mengikuti alur puncak cerita agar menyisakan kesan kuat dan mendorong interaksi penonton tanpa kalimat ajakan klise.',
      visualCue: 'Kunci komposisi hero di safe zone 9:16 (.safe) dengan teks kontras WCAG AA >= 4.5:1 di grup tanpa filter (Zero Filter Shimmer) memakai Gentle Camera Glide.',
      propCue: 'Sorotan detail penentu utama berkontras WCAG AA >= 4.5:1 di safe zone 9:16 (.safe)'
    },
    {
      id: 'comment-debate',
      label: 'Debat Kubu A vs B (Paksa Pilih Satu di Komentar)',
      shortLabel: 'Debat Kubu A vs B',
      guide: 'Tutup dengan dilema dua kubu kontras (kubu A vs kubu B) dari inti konflik cerita yang memaksa penonton memilih satu sisi dan menulis alasannya di komentar.',
      visualCue: 'Tampilkan kartu perbandingan kontras A vs B di safe zone 9:16 (.safe) dengan teks WCAG AA >= 4.5:1, masuk stagger 60ms di grup tanpa filter (Zero Filter Shimmer) dan Gentle Camera Glide.',
      propCue: 'Kartu perbandingan kontras A vs B berkontras WCAG AA >= 4.5:1 di safe zone 9:16 (.safe)'
    },
    {
      id: 'relatable-tag',
      label: 'Relatable & Tag Teman (Skenario Sehari-hari / Mengaku)',
      shortLabel: 'Relatable & Tag Teman',
      guide: 'Tutup dengan skenario kebiasaan sehari-hari spesifik yang menyentil pengalaman pribadi penonton sehingga memancing mereka mengaku atau menandai teman di komentar.',
      visualCue: 'Tampilkan sorotan adegan kebiasaan ikonik + satu baris pemicu pengakuan berkontras WCAG AA >= 4.5:1 di safe zone 9:16 (.safe), grup tanpa filter (Zero Filter Shimmer) dengan Gentle Camera Glide.',
      propCue: 'Ikon skenario kebiasaan sehari-hari + baris pengakuan WCAG AA di safe zone 9:16 (.safe)'
    },
    {
      id: 'correction-gap',
      label: 'Tebak / Uji Insting Penonton (Teka-Teki / Detail Tersembunyi)',
      shortLabel: 'Tebak / Uji Insting',
      guide: 'Berikan teka-teki singkat atau tunjuk satu detail tersembunyi dari cerita untuk menguji ketelitian insting penonton sehingga mereka menebak dan memutar ulang video.',
      visualCue: 'Sorot lingkaran fokus pada detail tersembunyi + kartu tebak singkat berkontras WCAG AA >= 4.5:1 di safe zone 9:16 (.safe), grup tanpa filter (Zero Filter Shimmer) dengan Gentle Camera Glide.',
      propCue: 'Lingkaran fokus detail tersembunyi + kartu tebak singkat WCAG AA di safe zone 9:16 (.safe)'
    },
    {
      id: 'save-share',
      label: 'Save & Share Utility (Rangkuman Fakta / Langkah Bernilai Tinggi)',
      shortLabel: 'Save & Share Utility',
      guide: 'Tutup dengan rangkuman langkah praktis atau fakta penting bernilai tinggi yang memberi alasan kuat bagi penonton untuk menyimpannya atau membagikan ke orang terdekat.',
      visualCue: 'Tampilkan kartu ringkasan poin inti padat (maks 3 baris, kontras WCAG AA >= 4.5:1) di safe zone 9:16 (.safe), grup tanpa filter (Zero Filter Shimmer) dengan Gentle Camera Glide.',
      propCue: 'Kartu ringkasan poin inti padat (maks 3 baris) WCAG AA di safe zone 9:16 (.safe)'
    },
    {
      id: 'cliffhanger',
      label: 'Cliffhanger Bersambung (Potong di Puncak Ketegangan)',
      shortLabel: 'Cliffhanger Bersambung',
      guide: 'Potong narasi tepat di puncak ketegangan atau ancaman baru yang belum selesai agar penonton penasaran menantikan part berikutnya.',
      visualCue: 'Tahan puncak ketegangan + teks menggantung berkontras WCAG AA >= 4.5:1 di safe zone 9:16 (.safe) tanpa resolusi final, grup tanpa filter (Zero Filter Shimmer) dengan Gentle Camera Glide.',
      propCue: 'Teks menggantung & panah sambungan part berikutnya WCAG AA di safe zone 9:16 (.safe)'
    },
    {
      id: 'seamless-loop',
      label: 'Seamless Loop (Klausa Akhir Menyambung ke Kata Pertama)',
      shortLabel: 'Seamless Loop',
      guide: 'Rancang klausa terakhir agar secara tata bahasa dan ritme napas menyambung mulus kembali ke kata pertama kalimat pembuka saat video berulang tanpa jeda mati.',
      visualCue: 'Kembalikan posisi kamera #world (Gentle Camera Glide) dan elemen utama secara mulus ke komposisi bingkai 0.00s di safe zone 9:16 (.safe) dengan kontras WCAG AA >= 4.5:1 dan Zero Filter Shimmer.',
      propCue: 'Elemen pembuka kembali sejajar menuju bingkai 0.00s untuk repeat-watch di safe zone 9:16 (.safe)'
    },
    {
      id: 'open-question',
      label: 'Pertanyaan Misteri Terbuka (Fakta Ganjil Pemicu Spekulasi)',
      shortLabel: 'Pertanyaan Misteri Terbuka',
      guide: 'Tinggalkan satu fakta ganjil atau pertanyaan misteri terbuka di akhir cerita yang memancing penonton berdebat dan menuliskan spekulasi mereka.',
      visualCue: 'Tampilkan satu detail fakta ganjil + pertanyaan singkat berkontras WCAG AA >= 4.5:1 di safe zone 9:16 (.safe), grup tanpa filter (Zero Filter Shimmer) dengan Gentle Camera Glide.',
      propCue: 'Detail fakta ganjil + teks pertanyaan terbuka WCAG AA di safe zone 9:16 (.safe)'
    }
  ];

  const VOICE_DELIVERY_STYLES = [
    {
      id: 'auto',
      label: 'Otomatis (Selaras Pola Naskah & Trigger)',
      shortLabel: 'Otomatis',
      cue: 'Sesuaikan intonasi, tempo napas, dan dinamika emosi secara alami mengikuti isi cerita dari pembuka hingga penutup.'
    },
    {
      id: 'storyteller-dramatic',
      label: 'Pencerita Dramatis & Penuh Ketegangan (Intonasi naik-turun, jeda mikro sebelum twist)',
      shortLabel: 'Pencerita Dramatis',
      cue: 'Bawakan seperti pencerita penuh ketegangan dengan intonasi naik-turun hidup, pelankan suara saat membangun misteri, dan beri jeda mikro sebelum fakta pembalik.'
    },
    {
      id: 'energetic-hook',
      label: 'Antusias, Cepat & Menggugah Rasa Penasaran (Cocok untuk fakta unik & hook tajam)',
      shortLabel: 'Antusias & Cepat',
      cue: 'Bawakan dengan energi antusias, tempo lincah tapi tetap jelas, dan tekan kata kunci pembuka agar langsung memancing rasa penasaran.'
    },
    {
      id: 'warm-educator',
      label: 'Edukator Hangat & Mengalir Natural (Ramah seperti bercerita ke teman)',
      shortLabel: 'Edukator Hangat',
      cue: 'Bawakan dengan suara hangat, santai, dan mengalir natural seperti sedang menjelaskan hal menarik langsung ke teman dekat.'
    },
    {
      id: 'debate-punchy',
      label: 'Tegas, Tajam & Provokatif (Penekanan kuat pada perbandingan dan pertanyaan penutup)',
      shortLabel: 'Tegas & Provokatif',
      cue: 'Bawakan dengan artikulasi tegas, ritme tajam, serta penekanan kuat pada setiap perbandingan dan kalimat penutup.'
    },
    {
      id: 'documentary-deep',
      label: 'Dokumenter Sinematik & Berwibawa (Tempo mantap dengan artikulasi dalam)',
      shortLabel: 'Dokumenter Sinematik',
      cue: 'Bawakan dengan tempo mantap berwibawa, artikulasi dalam dan tenang, serta jeda napas terukur ala narator dokumenter sinematik.'
    }
  ];

  const OUTPUT_LANGUAGES = [
    {
      code: 'auto',
      label: 'Otomatis (Sesuai Bahasa Input - Default)',
      shortLabel: 'Otomatis',
      nativeName: 'Otomatis',
      countryContext: 'Menyesuaikan otomatis bahasa, konteks budaya, dan ritme penutur asli dari input pengguna',
      unit: 'kata',
      ratePerSec: 2.85,
      rtl: false,
      noSpaces: false,
      htmlLang: 'id',
      voiceCue: 'Sesuaikan aksen, ritme napas, dan intonasi obrolan penutur asli secara autentik mengikuti bahasa naskah.',
      sampleText: voiceId => `Halo, ini contoh suara ${voiceId} untuk narasi video Bang Motion kamu. Enak didengar, kan?`
    },
    {
      code: 'id-ID',
      label: 'Bahasa Indonesia (Natural & Komunikatif)',
      shortLabel: 'Indonesia (ID)',
      nativeName: 'Bahasa Indonesia',
      countryContext: 'Indonesia (gaya obrolan kreator Indonesia sehari-hari yang dekat, mengalir, dan komunikatif)',
      unit: 'kata',
      ratePerSec: 2.85,
      rtl: false,
      noSpaces: false,
      htmlLang: 'id',
      voiceCue: 'Pelafalan penutur asli Indonesia (id-ID) yang natural, luwes, dan komunikatif dengan ritme napas obrolan sehari-hari serta penekanan kata kunci yang hidup.',
      sampleText: voiceId => `Halo, ini contoh suara ${voiceId} untuk narasi video Bang Motion kamu. Enak didengar, kan?`
    },
    {
      code: 'en-US',
      label: 'Inggris - Amerika (American English Native)',
      shortLabel: 'English (US)',
      nativeName: 'American English',
      countryContext: 'United States (authentic American creator storytelling, crisp contractions, punchy conversational idioms)',
      unit: 'kata',
      ratePerSec: 2.70,
      rtl: false,
      noSpaces: false,
      htmlLang: 'en-US',
      voiceCue: 'Speak with a natural General American English native accent (en-US), authentic US conversational cadence, crisp contractions, natural breathing pauses, and engaging local inflection.',
      sampleText: voiceId => `Hey, this is ${voiceId} testing a natural American voiceover flow for your next story. Sounds clear and engaging, right?`
    },
    {
      code: 'en-GB',
      label: 'Inggris - Britania (British English Native)',
      shortLabel: 'English (UK)',
      nativeName: 'British English',
      countryContext: 'United Kingdom (authentic British creator narration, crisp articulation, natural UK phrasing and understated wit)',
      unit: 'kata',
      ratePerSec: 2.70,
      rtl: false,
      noSpaces: false,
      htmlLang: 'en-GB',
      voiceCue: 'Speak with a natural modern British English native accent (en-GB), authentic UK cadence, crisp consonants, natural breathing pauses, and engaging British conversational inflection.',
      sampleText: voiceId => `Hello there, this is ${voiceId} sharing a crisp British voiceover preview for your story. Clean and natural, wouldn't you say?`
    },
    {
      code: 'ja-JP',
      label: 'Jepang (Nihongo - Natural Storytelling)',
      shortLabel: 'Jepang (JA)',
      nativeName: '日本語',
      countryContext: 'Japan (authentic Japanese YouTube/Shorts storytelling, natural spoken particles, lively pitch accent, and smooth narrative rhythm)',
      unit: 'karakter',
      ratePerSec: 5.8,
      rtl: false,
      noSpaces: true,
      htmlLang: 'ja',
      voiceCue: 'Speak in natural native Japanese (ja-JP) with authentic Tokyo pitch accent, smooth spoken storytelling cadence, natural ma micro-pauses before key reveals, and local conversational inflection.',
      sampleText: voiceId => `こんにちは、${voiceId}の日本語ナレーションサンプルです。自然なテンポで聴きやすいですよね。`
    },
    {
      code: 'ko-KR',
      label: 'Korea (Hangul - Natural Conversational)',
      shortLabel: 'Korea (KO)',
      nativeName: '한국어',
      countryContext: 'South Korea (authentic Korean creator storytelling in natural spoken haeyoche style, lively hook rhythm, and relatable everyday expressions)',
      unit: 'kata',
      ratePerSec: 2.55,
      rtl: false,
      noSpaces: false,
      htmlLang: 'ko',
      voiceCue: 'Speak in natural native Korean (ko-KR) with authentic Seoul intonation, expressive conversational endings, natural breathing pauses, and engaging Korean creator cadence.',
      sampleText: voiceId => `안녕하세요, 지금 들으시는 목소리는 ${voiceId} 한국어 내레이션 샘플입니다. 자연스럽고 듣기 좋죠?`
    },
    {
      code: 'tr-TR',
      label: 'Turki (Turkce - Expressive Native Narration)',
      shortLabel: 'Turki (TR)',
      nativeName: 'Türkçe',
      countryContext: 'Turkey (authentic Turkish creator narration with expressive emphasis, natural spoken idioms, and crisp agglutinative phrasing)',
      unit: 'kata',
      ratePerSec: 2.50,
      rtl: false,
      noSpaces: false,
      htmlLang: 'tr',
      voiceCue: 'Speak in natural native Turkish (tr-TR) with authentic Istanbul pronunciation, expressive storytelling emphasis, natural breathing pauses, and lively local conversational inflection.',
      sampleText: voiceId => `Merhaba, bu ${voiceId} sesiyle hazırlanan doğal Türkçe seslendirme örneği. Akıcı ve net geliyor, değil mi?`
    },
    {
      code: 'ar-SA',
      label: 'Arab (Natural Engaging Narration, RTL)',
      shortLabel: 'Arab (AR)',
      nativeName: 'العربية',
      countryContext: 'Arab World / Saudi Arabia (natural modern engaging Arabic narration with eloquent flow, warm storytelling cadence, and authentic local inflection)',
      unit: 'kata',
      ratePerSec: 2.55,
      rtl: true,
      noSpaces: false,
      htmlLang: 'ar',
      voiceCue: 'Speak in natural native Arabic (ar-SA) with authentic clear articulation, warm engaging storytelling cadence, natural breathing pauses, and expressive local conversational inflection.',
      sampleText: voiceId => `مرحباً، هذه عينة صوتية باللغة العربية بصوت ${voiceId} بأسلوب سرد طبيعي وواضح.`
    },
    {
      code: 'es-ES',
      label: 'Spanyol (Espanol - Energetic Native)',
      shortLabel: 'Spanyol (ES)',
      nativeName: 'Español',
      countryContext: 'Spain / Spanish-speaking creators (energetic native Spanish narration, vivid conversational expressions, and punchy storytelling cadence)',
      unit: 'kata',
      ratePerSec: 2.90,
      rtl: false,
      noSpaces: false,
      htmlLang: 'es',
      voiceCue: 'Speak in natural native Spanish (es-ES) with authentic accent, energetic conversational rhythm, natural breathing pauses, and expressive storytelling inflection.',
      sampleText: voiceId => `Hola, esta es una prueba de voz en español natural con ${voiceId} para tu próximo video. Suena cercano y dinámico, ¿verdad?`
    },
    {
      code: 'de-DE',
      label: 'Jerman (Deutsch - Clear & Engaging)',
      shortLabel: 'Jerman (DE)',
      nativeName: 'Deutsch',
      countryContext: 'Germany (clear, crisp, and engaging German creator storytelling with natural spoken phrasing and structured punchy pacing)',
      unit: 'kata',
      ratePerSec: 2.45,
      rtl: false,
      noSpaces: false,
      htmlLang: 'de',
      voiceCue: 'Speak in natural native German (de-DE) with authentic standard pronunciation, clear engaging storytelling cadence, natural breathing pauses, and warm conversational inflection.',
      sampleText: voiceId => `Hallo, das ist eine natürliche deutsche Stimmprobe mit ${voiceId} für dein nächstes Video. Klar und angenehm, oder?`
    },
    {
      code: 'fr-FR',
      label: 'Prancis (Francais - Expressive Native)',
      shortLabel: 'Prancis (FR)',
      nativeName: 'Français',
      countryContext: 'France (expressive native French creator narration with fluid liaison, natural spoken rhythm, and vivid storytelling phrasing)',
      unit: 'kata',
      ratePerSec: 2.75,
      rtl: false,
      noSpaces: false,
      htmlLang: 'fr',
      voiceCue: 'Speak in natural native French (fr-FR) with authentic pronunciation and fluid liaison, expressive storytelling cadence, natural breathing pauses, and lively conversational inflection.',
      sampleText: voiceId => `Bonjour, voici un aperçu naturel de narration en français avec la voix ${voiceId}. Fluide et expressif, n'est-ce pas ?`
    },
    {
      code: 'zh-CN',
      label: 'Mandarin (Putonghua - Natural Storytelling)',
      shortLabel: 'Mandarin (ZH)',
      nativeName: '中文（普通话）',
      countryContext: 'China (natural Mandarin Putonghua creator storytelling, authentic colloquial expressions, crisp four-tone delivery, and vivid pacing)',
      unit: 'karakter',
      ratePerSec: 4.5,
      rtl: false,
      noSpaces: true,
      htmlLang: 'zh-CN',
      voiceCue: 'Speak in natural native Mandarin Chinese (zh-CN Putonghua) with authentic tones, smooth storytelling cadence, natural breathing pauses, and expressive local conversational inflection.',
      sampleText: voiceId => `你好，这是使用${voiceId}声音录制的自然普通话旁白示例，节奏清晰又好听，对吧？`
    },
    {
      code: 'hi-IN',
      label: 'Hindi (Natural Conversational)',
      shortLabel: 'Hindi (HI)',
      nativeName: 'हिन्दी',
      countryContext: 'India (authentic conversational Hindi creator storytelling in natural Devanagari with relatable everyday cadence and lively hooks)',
      unit: 'kata',
      ratePerSec: 2.65,
      rtl: false,
      noSpaces: false,
      htmlLang: 'hi',
      voiceCue: 'Speak in natural native Hindi (hi-IN) with authentic Indian pronunciation, warm conversational storytelling cadence, natural breathing pauses, and expressive local inflection.',
      sampleText: voiceId => `नमस्ते, यह ${voiceId} आवाज़ में आपकी अगली कहानी के लिए स्वाभाविक हिंदी वॉइसओवर का नमूना है। सुनने में बढ़िया है ना?`
    }
  ];

  const STICKMAN_STYLES = [
    {
      id: 'SD1',
      group: 'Stickman Director Pro (SD1-SD4)',
      name: 'Classic Studio Director',
      label: 'SD1 Classic Studio Director (Default)',
      visualSpec: 'Studio editorial hangat (#F6F2EA), setelan jas navy #243044, dasi merah #C83228 berayun, rig wajah multi-lapis, takarir kontras tinggi WCAG AA',
      renderRules: 'Gunakan rig karakter berartikulasi penuh SD1 dengan jas navy, kemeja putih, dasi merah berayun (secondary motion), latar studio hangat 4 lapis, dan 5 rotasi shot framing.',
      promptLock: 'articulated 2D vector studio director character wearing navy blazer, crisp white shirt, and swaying red tie on warm editorial #F6F2EA studio backdrop, rich facial expressions, no text'
    },
    {
      id: 'SD2',
      group: 'Stickman Director Pro (SD1-SD4)',
      name: 'Midnight Noir Detective',
      label: 'SD2 Midnight Noir Detective',
      visualSpec: 'Kantor malam indigo gelap (#0E1422), trench coat #2B364B, topi fedora berayun berlis emas #F4B23E, kontras noir dramatis',
      renderRules: 'Gunakan rig karakter berartikulasi penuh SD2 bergaya detektif noir malam dengan trench coat dan topi fedora berayun sebagai secondary motion di panggung gelap indigo.',
      promptLock: 'articulated midnight noir detective character in charcoal trench coat and swaying amber-banded fedora hat on deep indigo #0E1422 atmospheric stage, rim lighting, no text'
    },
    {
      id: 'SD3',
      group: 'Stickman Director Pro (SD1-SD4)',
      name: 'Warm Whiteboard Explainer',
      label: 'SD3 Warm Whiteboard Explainer',
      visualSpec: 'Studio papan tulis krem cerah (#FCFBF7), rompi biru #1E3A8A, syal merah #C82828 berayun, garis bersih mudah dibaca',
      renderRules: 'Gunakan rig karakter berartikulasi penuh SD3 bergaya explainer hangat dengan rompi biru, syal merah berayun, serta latar papan tulis 4 lapis bersih.',
      promptLock: 'clean warm ivory #FCFBF7 whiteboard explainer studio character wearing cobalt knit vest and swaying crimson scarf, crisp studio contours, expressive hands, no text'
    },
    {
      id: 'SD4',
      group: 'Stickman Director Pro (SD1-SD4)',
      name: 'Vibrant Comic Pop',
      label: 'SD4 Vibrant Comic Pop',
      visualSpec: 'Panggung komik krem (#FFF5DC) bertekstur halftone statis, jaket biru #2563EB, topi comic pop merah-kuning berayun, energi ekspresif tinggi',
      renderRules: 'Gunakan rig karakter berartikulasi penuh SD4 bergaya pop komik dengan jaket biru cerah, topi comic berayun, dan pola halftone statis di latar.',
      promptLock: 'vibrant comic pop articulated character wearing royal blue jacket and swaying red-gold baseball cap on warm #FFF5DC halftone comic backdrop, energetic poses, no text'
    },
    { id: 'B1', group: 'Code Engine Legacy (B1-B8)', name: 'Minimal Line Art', label: 'B1 Minimal Line Art', promptLock: 'crisp black ink stickman on light #F8FAFC cream-paper studio, thin hand-drawn vector strokes, 2D flat editorial minimalism, clean silhouette, no text' },
    { id: 'B2', group: 'Code Engine Legacy (B1-B8)', name: 'Colorful Hand-Drawn', label: 'B2 Colorful Hand-Drawn', promptLock: 'pastel paper craft stickman illustration, warm rounded brush lines, coral orange and sky teal accents on soft #FFFDF7 off-white background, no text' },
    { id: 'B3', group: 'Code Engine Legacy (B1-B8)', name: 'Retro TV', label: 'B3 Retro TV', promptLock: '1970s retro television broadcast animation, slate charcoal stage #0F172A, vintage halftone glow, muted cyan and cream highlights, no text' },
    { id: 'B4', group: 'Code Engine Legacy (B1-B8)', name: 'Survival Thriller', label: 'B4 Survival Thriller', promptLock: 'high-tension survival thriller stickman scene, deep charcoal #18181B fog backdrop, crimson warning rim light #DC2626, dramatic spotlight contrast, no text' },
    { id: 'B5', group: 'Code Engine Legacy (B1-B8)', name: 'Avatar Explainer', label: 'B5 Avatar Explainer', promptLock: 'clean indigo vector explainer avatar character on #1E1B4B deep violet studio stage, crisp rim glow, flat shaded vector polish, no text' },
    { id: 'B6', group: 'Code Engine Legacy (B1-B8)', name: 'Dynamic Meme', label: 'B6 Dynamic Meme', promptLock: 'expressive comic meme stickman art, stark #FFFFFF backdrop, bold ink outlines, energetic punchy pose, vibrant yellow comic burst accent, no text' },
    { id: 'B7', group: 'Code Engine Legacy (B1-B8)', name: 'Pixel Theater', label: 'B7 Pixel Theater', promptLock: '16-bit retro pixel art theater sprite and stage, crisp blocky pixels on deep navy #0B1020 backdrop, neon mint highlights, zero blur, no text' },
    { id: 'B8', group: 'Code Engine Legacy (B1-B8)', name: 'Greek Mythology', label: 'B8 Greek Mythology', promptLock: 'classical Greek amphora pottery illustration, marble parchment #F4EFE6 and terracotta sienna #B45309 palette, laurel geometric border motif, no text' },
    { id: 'A1', group: 'Mode A Legacy (A1-A9)', name: 'Classic Black & White', label: 'A1 Classic Black & White', promptLock: 'classic ink-on-paper black stickman with expressive round eyes on crisp warm ivory #F6F5F0 backdrop, storybook linework, no text' },
    { id: 'A2', group: 'Mode A Legacy (A1-A9)', name: 'Modern Pop (Red Beanie)', label: 'A2 Modern Pop', promptLock: 'modern pop 2D vector stickman wearing a bright crimson red knit beanie and golden yellow t-shirt on clean #F8FAFC studio backdrop, crisp outlines, no text' },
    { id: 'A3', group: 'Mode A Legacy (A1-A9)', name: 'Prehistoric Cave', label: 'A3 Prehistoric Cave', promptLock: 'prehistoric dark-comedy cave painting aesthetic, rocky cave arch frame and flickering warm torch glow over sandstone #3A2518 wall, ochre ink strokes, no text' },
    { id: 'A4', group: 'Mode A Legacy (A1-A9)', name: 'Cozy Storytelling', label: 'A4 Cozy Storytelling', promptLock: 'warm golden-hour cozy storybook stickman with tapered white torso in #231915 sepia dusk cafe lighting, soft paper texture, no text' },
    { id: 'A5', group: 'Mode A Legacy (A1-A9)', name: 'Historical Cartoon', label: 'A5 Historical Cartoon', promptLock: 'historical educational cartoon character with short white neck, period tunic, and black mittens on warm archival parchment #EFE7D3 backdrop, no text' },
    { id: 'A6', group: 'Mode A Legacy (A1-A9)', name: 'Amber Noir', label: 'A6 Amber Noir', promptLock: 'moody amber noir comic thriller scene, matte-black head stickman wearing a vibrant orange hoodie under an amber streetlamp cone in #0C0E14 night rain, no text' },
    { id: 'A7', group: 'Mode A Legacy (A1-A9)', name: 'Rubber Hose 1930s', label: 'A7 Rubber Hose 1930s', promptLock: '1930s vintage rubber-hose cartoon character with bent noodle limbs, pie-cut eyes, and two curved head tufts on aged sepia #F5EEDB backdrop, no text' },
    { id: 'A8', group: 'Mode A Legacy (A1-A9)', name: 'Studio Ghibli', label: 'A8 Studio Ghibli', promptLock: 'hand-painted Studio Ghibli gouache countryside scenery with expressive stickman wearing a flowing crimson red scarf, painterly brushwork, soft sky clouds, no text' },
    { id: 'A9', group: 'Mode A Legacy (A1-A9)', name: 'Voxel Sandbox', label: 'A9 Voxel Sandbox', promptLock: 'isometric 3D voxel block sandbox world, blocky cube-headed stickman with square voxel limbs, emerald grass and cobalt #162238 twilight blocks, no text' },
    { id: 'C1', group: 'Gaya Ekstra Legacy (C1-C4)', name: 'Whiteboard Marker', label: 'C1 Whiteboard Marker', promptLock: 'clean dry-erase whiteboard explainer drawing, glossy marker strokes in cobalt blue and red on crisp #FAFBFD whiteboard surface, minimal shadows, no text' },
    { id: 'C2', group: 'Gaya Ekstra Legacy (C1-C4)', name: 'Chalkboard', label: 'C2 Chalkboard', promptLock: 'hand-drawn school chalkboard illustration on dusty dark slate #1D2D24 green board with crisp white and warm yellow chalk strokes, no text' },
    { id: 'C3', group: 'Gaya Ekstra Legacy (C1-C4)', name: 'Kinetic Stick Fight', label: 'C3 Kinetic Stick Fight', promptLock: 'high-velocity kinetic stickman action silhouette with dynamic motion smear trails and crisp starburst impact arcs on #0B0D12 dark arena backdrop, no text' },
    { id: 'C4', group: 'Gaya Ekstra Legacy (C1-C4)', name: 'Technical Blueprint', label: 'C4 Technical Blueprint', promptLock: 'engineering cyanotype CAD blueprint schematic on deep cobalt #0B2545 background, crisp white technical grid lines, wireframe stickman rig, no text' }
  ];

  function getStickmanStyle(id) {
    const clean = String(id || '').trim().toUpperCase();
    return STICKMAN_STYLES.find(s => s.id === clean) || STICKMAN_STYLES[0];
  }

  const CARTOON_STORY_STYLES = [
    {
      id: 'CS1',
      group: 'Gaya Non-Kertas Cartoon & 3D (CS1-CS4)',
      name: 'Stylized 2.5D Cartoon',
      label: 'CS1 Stylized 2.5D Cartoon',
      materialMode: 'cartoon-25d',
      visualSpec: 'Karakter kartun 2.5D ber-cel shading rapi, highlight specular, outline berwarna #1E293B (4.5px), lingkungan studio biru hangat 4 lapis ber-DoF statis',
      renderRules: '100% BEBAS KERTAS & DIORAMA: Dilarang keras memakai paperEdge, lipatan karton, atau feTurbulence. Bangun karakter dan ruangan 2.5D cel-shaded bersih dengan outline #1E293B, pernapasan + kedip + lip-sync 4 bentuk di live(t), dan rotasi 4 shot framing.',
      promptLock: 'stylized 2.5D cartoon character story scene, crisp colored cel-shading outlines (#1E293B), rim highlights, 4-layer indoor room with static depth of field, STRICTLY NO paper cutouts, NO cardboard, NO feTurbulence paper grain, no text'
    },
    {
      id: 'CS2',
      group: 'Gaya Non-Kertas Cartoon & 3D (CS1-CS4)',
      name: 'Blocky 3D Avatar',
      label: 'CS2 Blocky 3D Avatar',
      materialMode: 'blocky-3d',
      visualSpec: 'Avatar & lingkungan 3D balok kubus rektilinear bersudut tajam (shape-rendering="crispEdges"), pencahayaan 3 sisi atas-kiri-kanan, bebas kurva kertas',
      renderRules: '100% BEBAS KERTAS & DIORAMA: Wajib bangun seluruh avatar dan lingkungan 4 lapis dari balok kubus rektilinear bersudut tajam (shape-rendering="crispEdges", grup [data-shape="blocky"]), bebas elemen kertas atau kurva organik.',
      promptLock: 'rectilinear blocky 3D voxel avatar world built strictly from sharp-edged cubes (shape-rendering crispEdges), stepped 3-plane lighting, 4-layer cubic room, STRICTLY NO paper layers, NO cardboard, no text'
    },
    {
      id: 'CS3',
      group: 'Gaya Non-Kertas Cartoon & 3D (CS1-CS4)',
      name: 'Soft Clay 3D',
      label: 'CS3 Soft Clay 3D',
      materialMode: 'soft-clay-3d',
      visualSpec: 'Miniatur karakter & ruangan tanah liat 3D membulat lembut, gradasi studio radial (#clayLightG), NOL garis outline tinta hitam, bayangan AO lebar statis',
      renderRules: '100% BEBAS KERTAS & DIORAMA, NOL OUTLINE HITAM: Dilarang keras menggambar paperEdge, serat kertas feTurbulence, atau stroke outline tinta hitam (stroke: none). Gunakan bentuk membulat tanah liat 3D dengan highlight studio dan bayangan AO statis.',
      promptLock: 'tactile 3D soft-clay miniature character and room sculpture, smooth rounded shapes, soft studio radial specular gradients, wide ambient occlusion shadows, STRICTLY NO black ink outlines, NO paper cutouts, NO paper grain, no text'
    },
    {
      id: 'CS4',
      group: 'Gaya Non-Kertas Cartoon & 3D (CS1-CS4)',
      name: 'Ink-Painted Anime',
      label: 'CS4 Ink-Painted Anime',
      materialMode: 'ink-anime',
      visualSpec: 'Karakter & latar anime lukis cat air berlapis (langit senja #2C4B8E -> #FAD2A6), garis tinta kuas stroke-linecap="round" (#1E1629), mata anime ekspresif',
      renderRules: '100% BEBAS KERTAS & DIORAMA: Dilarang keras memakai paperEdge atau serat kertas feTurbulence. Gunakan gradasi cat air multi-stop, garis tinta kuas round-cap (#1E1629), latar lingkungan 4 lapis DoF statis, dan animasi wajah anime ekspresif.',
      promptLock: 'hand-painted anime character story with layered twilight watercolor washes (#2C4B8E to #FAD2A6), expressive round-capped brush ink linework (#1E1629), glossy anime eyes, 4-layer room DoF, STRICTLY NO paper cutouts, NO cardboard, NO feTurbulence, no text'
    }
  ];

  function getCartoonStoryStyle(id) {
    const clean = String(id || '').trim().toUpperCase();
    return CARTOON_STORY_STYLES.find(s => s.id === clean) || CARTOON_STORY_STYLES[0];
  }

  const ANIMATED_SHORTS_STYLES = [
    {
      id: 'AS1',
      group: 'Gaya Animated Shorts 2.5D (AS1-AS3)',
      name: 'Daylight Town',
      label: 'AS1 Daylight Town (Cerah Ber-Ink)',
      visualSpec: 'Langit biru jenuh (#3E7FD2 -> #B8D0EC), kabut horizon lembut, kota 2.5D ber-ink #0B0A0C + karakter bean-head outline plum #241726',
      promptLock: 'vibrant daylight 2.5D painted town with saturated blue sky (#3E7FD2 to #B8D0EC), dark ink world outlines (#0B0A0C), and flat bean-head 2D characters with plum ink (#241726), no text'
    },
    {
      id: 'AS2',
      group: 'Gaya Animated Shorts 2.5D (AS1-AS3)',
      name: 'Golden Hour',
      label: 'AS2 Golden Hour (Senja Dramatis)',
      visualSpec: 'Langit senja ungu-persik (#6A4F8C -> #FFD08A), bayangan biru-ungu (#444380), cahaya hangat keemasan & siluet dramatis',
      promptLock: 'golden hour 2.5D painted town with peach horizon (#FFD08A), violet-blue cool shadows (#444380), warm backlit sun disc, and plum-inked bean-head characters, no text'
    },
    {
      id: 'AS3',
      group: 'Gaya Animated Shorts 2.5D (AS1-AS3)',
      name: 'Midnight Spotlight',
      label: 'AS3 Midnight Spotlight (Malam Kontras)',
      visualSpec: 'Langit malam biru dalam (#0F1830 -> #334E7D), jendela menyala kuning emas #FFD05B, sorotan kontras tinggi & efek kilau tajam',
      promptLock: 'high-contrast midnight 2.5D painted town (#0F1830 to #334E7D), glowing warm windows (#FFD05B), crisp dark ink outlines, and spotlighted bean-head characters, no text'
    }
  ];

  function getAnimatedShortsStyle(id) {
    const clean = String(id || '').trim().toUpperCase();
    return ANIMATED_SHORTS_STYLES.find(s => s.id === clean) || ANIMATED_SHORTS_STYLES[0];
  }

  const PAPER_DIORAMA_STYLES = [
    {
      id: 'PD1',
      group: 'Gaya Kertas Karton (PD1, PD5-PD8)',
      name: 'Paper Diorama',
      label: 'PD1 Paper Diorama (Kertas Karton)',
      materialMode: 'paper',
      visualSpec: 'Potongan kertas karton 3D hangat (paperEdge krem #FFF8EB), bayangan feDropShadow bertingkat, serat karton feTurbulence (0.68), pencahayaan sore hangat',
      renderRules: 'MATERIAL KERTAS KARTON (paper): Wajib bangun potongan kertas karton 4+ lapis (#layerSky, #layerFarHills, #layerMidArch, #layerHero, #layerFg) dengan tepi potongan kertas (paperEdge krem #FFF8EB), serat karton feTurbulence (baseFrequency 0.68), dan bayangan jatuh feDropShadow bertingkat antar-lapisan pada grup statis bebas osilasi Math.sin.',
      promptLock: 'warm 3D paper cutout diorama stage with 4+ layered cardstock silhouettes, warm #FFF8EB paperEdge cut rims, tiered feDropShadow, subtle feTurbulence cardstock grain, warm amber afternoon key light, no text'
    },
    {
      id: 'PD2',
      group: 'Gaya Non-Kertas (PD2 Cat Air, PD3 Tanah Liat 3D, PD4 Balok Voxel)',
      name: 'Ink-Painted',
      label: 'PD2 Ink-Painted (Cat Air & Tinta Kuas)',
      materialMode: 'ink-painted',
      visualSpec: 'Lukisan cat air (watercolor wash gradasi lembut berlapis) dengan garis tinta kuas ekspresif (stroke-linecap="round", tinta dunia #0B0A0C 3-4px, aksen plum #241726), langit biru #3E7FD2 -> #B8D0EC, sungai cyan-biru, tanpa tepi potongan kertas',
      renderRules: 'MATERIAL NON-KERTAS LUKISAN CAT AIR & TINTA KUAS (ink-painted): DILARANG KERAS menggambar tepi potongan kertas (paperEdge), lipatan karton, tepi guntingan putih, atau serat kertas feTurbulence. Wajib gunakan gaya lukisan cat air (watercolor wash dengan gradasi lembut berlapis multi-stop) dan garis tinta kuas ekspresif (stroke-linecap="round", stroke-linejoin="round", tinta #0B0A0C & #241726) ala ilustrasi lukis tangan / latar anime pada 4+ lapisan kedalaman paralaks.',
      promptLock: 'hand-painted anime background and watercolor storybook illustration, layered soft watercolor wash gradients, expressive brush ink outlines with stroke-linecap round (#0B0A0C world ink and #241726 plum accents), vibrant azure sky #3E7FD2 to #B8D0EC, turquoise river, STRICTLY NO paper cutout edges, NO cardboard folds, NO paper grain feTurbulence texture, no text'
    },
    {
      id: 'PD3',
      group: 'Gaya Non-Kertas (PD2 Cat Air, PD3 Tanah Liat 3D, PD4 Balok Voxel)',
      name: 'PBR / Soft Clay',
      label: 'PD3 PBR / Soft Clay (Tanah Liat 3D)',
      materialMode: 'soft-clay',
      visualSpec: 'Miniatur tanah liat / plastisin 3D (PBR / Soft Clay) tanpa garis outline tinta hitam, bentuk membulat lembut, gradasi pencahayaan studio + specular highlight halus, warna krem-abu hangat (#D7CFC0) & rumput hijau (#57A020 -> #22400C), bayangan ambient occlusion lebar lembut (stdDeviation 12-30)',
      renderRules: 'MATERIAL NON-KERTAS TANAH LIAT / PLASTISIN 3D (soft-clay): DILARANG KERAS menggambar tepi potongan kertas (paperEdge), serat kertas feTurbulence, maupun garis outline tinta hitam (stroke: none pada seluruh siluet panggung). Wajib gunakan gaya miniatur tanah liat / plastisin 3D (PBR / Soft Clay) dengan bentuk membulat lembut, gradasi pencahayaan studio (specular highlight halus), dan bayangan ambient occlusion lebar lembut (feDropShadow stdDeviation 12-30) pada 4+ lapisan kedalaman paralaks.',
      promptLock: 'tactile 3D miniature PBR soft-clay and plasticine sculpture world, smooth rounded volumes, studio lighting gradients with subtle specular highlights, warm cream-grey #D7CFC0 clay and lush greens #57A020, wide soft ambient occlusion shadows (stdDeviation 12-30), STRICTLY NO black ink outlines, NO paper cutout edges, NO cardboard or paper grain texture, no text'
    },
    {
      id: 'PD4',
      group: 'Gaya Non-Kertas (PD2 Cat Air, PD3 Tanah Liat 3D, PD4 Balok Voxel)',
      name: 'Minecraft Voxel',
      label: 'PD4 Minecraft Voxel (Balok Voxel)',
      materialMode: 'voxel',
      visualSpec: 'Susunan balok kubus / kotak isometrik bertingkat bersudut tajam (shape-rendering="crispEdges", grup [data-mode="voxel"]), palet plains (#91BD59 rumput, #77AB2F daun, #3F76E4 air, kayu oak & obor), bayangan piksel keras, tanpa kurva organik atau lapisan kertas',
      renderRules: 'MATERIAL NON-KERTAS BALOK VOXEL (voxel): DILARANG KERAS menggambar bentuk organik melengkung atau lapisan kertas/karton. Wajib menyusun seluruh lanskap, awan, pohon, bangunan, dan properti dari susunan balok kubus / kotak isometrik bertingkat dengan sudut tajam (shape-rendering="crispEdges", grup [data-mode="voxel"]) dan bayangan blok piksel keras (stdDeviation 0-1, noise kertas dimatikan) pada 4+ lapisan kedalaman paralaks.',
      promptLock: 'rectilinear isometric voxel block world built strictly from stacked sharp-edged cubes and blocks (shape-rendering crispEdges), plains green #91BD59 grass cubes, #77AB2F foliage blocks, #3F76E4 voxel water, oak planks and torches, hard stepped pixel shadows, STRICTLY NO curved organic shapes, NO paper layers or paper grain, no text'
    },
    {
      id: 'PD5',
      group: 'Gaya Kertas Karton (PD1, PD5-PD8)',
      name: 'Midnight Nocturne',
      label: 'PD5 Midnight Nocturne (Kertas Karton Malam)',
      materialMode: 'paper',
      visualSpec: 'Potongan kertas karton malam indigo gelap (#070B1F -> #1B2650), cahaya bulan biru pucat (#F5F8FF), jendela & lentera amber hangat (#FFB45A), tepi potongan kertas (paperEdge) tipis, serat kertas, kontras malam dramatis',
      renderRules: 'MATERIAL KERTAS KARTON (paper): Wajib bangun potongan kertas karton 4+ lapis (#layerSky..#layerFg) bernuansa malam indigo gelap (#070B1F -> #1B2650) dengan tepi potongan kertas (paperEdge) tipis terkena cahaya bulan (#F5F8FF), serat karton feTurbulence, jendela/lentera amber hangat (#FFB45A), dan bayangan jatuh feDropShadow indigo bertingkat pada grup statis bebas osilasi Math.sin.',
      promptLock: 'moonlit midnight indigo 3D paper cutout diorama (#070B1F to #1B2650), 4+ layered cardstock silhouettes with pale silver #F5F8FF paperEdge rim, glowing warm amber windows and lantern practicals (#FFB45A), tiered deep indigo feDropShadow, subtle feTurbulence paper grain, no text'
    },
    {
      id: 'PD6',
      group: 'Gaya Kertas Karton (PD1, PD5-PD8)',
      name: 'Botanical Pastel',
      label: 'PD6 Botanical Pastel (Kertas Linen Pastel)',
      materialMode: 'paper',
      visualSpec: 'Potongan kertas linen krem terang (#FAF6EE), perbukitan hijau sage & eucalyptus (#8EAD95 -> #4A6D57), terakota lembut (#D47B63), tepi potongan kertas (paperEdge) linen cerah, bayangan tipis lembut dan serat kertas tinggi',
      renderRules: 'MATERIAL KERTAS KARTON (paper): Wajib bangun potongan kertas karton linen 4+ lapis (#layerSky..#layerFg) dengan tepi potongan kertas linen terang (paperEdge #FAF6EE), serat karton feTurbulence tinggi (opacity 0.12), palet sage & terakota lembut, serta bayangan jatuh feDropShadow sage tipis bertingkat pada grup statis bebas osilasi Math.sin.',
      promptLock: 'soft botanical pastel 3D paper craft diorama on warm linen cardstock (#FAF6EE), 4+ layered sage and eucalyptus cardstock hills with paperEdge borders, dusty terracotta accents, gentle tiered feDropShadow, rich feTurbulence linen grain, no text'
    },
    {
      id: 'PD7',
      group: 'Gaya Kertas Karton (PD1, PD5-PD8)',
      name: 'Noir Cutout',
      label: 'PD7 Noir Cutout (Potongan Kertas Noir)',
      materialMode: 'paper',
      visualSpec: 'Siluet teater potongan kertas arang gelap (#0B0D12, #1D2028), bulan gading (#F4F1E8), tepi potongan kertas (paperEdge) perak tipis, aksen merah tunggal (#D93838), serat kertas & bayangan diagonal keras',
      renderRules: 'MATERIAL KERTAS KARTON (paper): Wajib bangun teater siluet potongan kertas karton 4+ lapis (#layerSky..#layerFg) bernuansa arang gelap (#0B0D12, #1D2028) dengan tepi potongan kertas (paperEdge) perak tipis, bulan gading (#F4F1E8), aksen merah tunggal (#D93838), serat karton feTurbulence, dan bayangan jatuh feDropShadow diagonal keras bertingkat pada grup statis bebas osilasi Math.sin.',
      promptLock: 'monochrome 3D paper shadow-puppet noir cutout diorama in stark charcoal cardstock silhouettes (#0B0D12), bright ivory moon, crisp silver paperEdge rim highlights, single crimson editorial accent (#D93838), hard diagonal tiered feDropShadow, subtle feTurbulence paper grain, no text'
    },
    {
      id: 'PD8',
      group: 'Gaya Kertas Karton (PD1, PD5-PD8)',
      name: 'Retro Storybook',
      label: 'PD8 Retro Storybook (Kertas Cerita Klasik)',
      materialMode: 'paper',
      visualSpec: 'Potongan kertas cerita klasik senja ungu-persik (#6A4F8C -> #E8967C -> #FFD08A), bukit plum (#444380), rumah okera-terakota hangat, tepi potongan kertas (paperEdge) krem, dan serat kertas vintage',
      renderRules: 'MATERIAL KERTAS KARTON (paper): Wajib bangun potongan kertas karton cerita klasik 4+ lapis (#layerSky..#layerFg) bernuansa senja ungu-persik (#6A4F8C -> #FFD08A) dengan tepi potongan kertas (paperEdge) krem hangat, serat karton vintage feTurbulence (opacity 0.14), dan bayangan jatuh feDropShadow plum hangat bertingkat pada grup statis bebas osilasi Math.sin.',
      promptLock: 'vintage golden-hour storybook 3D paper cutout diorama (#6A4F8C violet sky fading into #FFD08A peach horizon), 4+ layered cardstock hills with warm paperEdge rims, ochre cottages, tiered warm plum feDropShadow, archival feTurbulence paper grain, no text'
    }
  ];

  const PAPER_DIORAMA_MODE_META = {
    paper: {
      badge: 'Kertas Karton',
      stageDesc: 'panggung potongan kertas karton 4+ lapis (#layerSky, #layerFarHills, #layerMidArch, #layerHero, #layerFg)',
      beatLayerCue: '5 lapis potongan kertas karton #layerSky..#layerFg bertepi paperEdge & bayangan feDropShadow statis (Zero Filter Shimmer) + elemen gerak di grup tanpa filter',
      propPrefix: 'Potongan karton'
    },
    'ink-painted': {
      badge: 'Non-Kertas: Cat Air & Tinta Kuas',
      stageDesc: 'panggung lukisan cat air & tinta kuas 4+ lapis (#layerSky, #layerFarHills, #layerMidArch, #layerHero, #layerFg) non-kertas',
      beatLayerCue: '5 lapis lukisan cat air (watercolor wash) & garis tinta kuas stroke-linecap="round" #layerSky..#layerFg bebas tepi/serat kertas (Zero Filter Shimmer) + elemen gerak di grup tanpa filter',
      propPrefix: 'Ilustrasi cat air & tinta kuas'
    },
    'soft-clay': {
      badge: 'Non-Kertas: Tanah Liat 3D',
      stageDesc: 'panggung miniatur tanah liat / plastisin 3D 4+ lapis (#layerSky, #layerFarHills, #layerMidArch, #layerHero, #layerFg) non-kertas',
      beatLayerCue: '5 lapis miniatur tanah liat / plastisin 3D membulat #layerSky..#layerFg berbayangan AO lebar & highlight studio tanpa outline tinta/kertas (Zero Filter Shimmer) + elemen gerak di grup tanpa filter',
      propPrefix: 'Miniatur tanah liat 3D membulat'
    },
    voxel: {
      badge: 'Non-Kertas: Balok Voxel',
      stageDesc: 'panggung balok kubus voxel 4+ lapis (#layerSky, #layerFarHills, #layerMidArch, #layerHero, #layerFg) bersudut tajam crispEdges non-kertas',
      beatLayerCue: '5 lapis susunan balok kubus / kotak isometrik crispEdges [data-mode="voxel"] #layerSky..#layerFg tanpa kurva organik/kertas (Zero Filter Shimmer) + elemen gerak di grup tanpa filter',
      propPrefix: 'Model balok kubus voxel crispEdges'
    }
  };

  function getPaperDioramaStyle(id) {
    const clean = String(id || '').trim().toUpperCase();
    return PAPER_DIORAMA_STYLES.find(s => s.id === clean)
      || PAPER_DIORAMA_STYLES.find(s => s.id === 'PD1')
      || PAPER_DIORAMA_STYLES[0];
  }

  function getPaperDioramaModeMeta(styleOrId) {
    const pd = typeof styleOrId === 'object' && styleOrId ? styleOrId : getPaperDioramaStyle(styleOrId);
    return PAPER_DIORAMA_MODE_META[pd.materialMode] || PAPER_DIORAMA_MODE_META.paper;
  }

  function getPaperDioramaStageDesc(styleOrId) {
    return getPaperDioramaModeMeta(styleOrId).stageDesc;
  }

  function getPaperDioramaConceptRecipe(styleOrId) {
    const pd = typeof styleOrId === 'object' && styleOrId ? styleOrId : getPaperDioramaStyle(styleOrId);
    return `Panggung 3D Berlapis 4+ Kedalaman (references/paper-diorama.md, preset ${pd.id} ${pd.name} | materialMode: ${pd.materialMode}): ${pd.renderRules} Terapkan Zero Filter Shimmer pada grup berfilter statis (will-change: transform, bebas osilasi Math.sin), gerakkan kamera paralaks linear #world deterministik di live(t) memakai Gentle Camera Glide (sine.inOut 0.9s-1.2s, maks 60px X/Y, skala 1.00-1.06), Clean Scene Handover (autoAlpha: 0 >= 0.25s sebelum SEG[i]), serta tampilkan Word-Synced Caption tebal WCAG AA (>= 4.5:1) di zona aman 9:16.`;
  }

  const CAPTIONS_GS_STYLES = [
    {
      id: 'GC1',
      name: 'Pop Highlight Box',
      label: 'GC1 Pop Highlight Box',
      visualSpec: 'Huruf kapital tebal tegas, outline hitam solid, bayangan keras kanan-bawah anti-green-spill, pill aktif kuning #FFD21F (kata kunci merah #B91C1C), pop 5-frame di zona aman 71.5%',
      promptLock: 'uppercase heavy sans captions centered at 71.5% height on pure #00FF00 chroma green, solid black outline with hard drop shadow, yellow #FFD21F active highlight pill, crisp unblurred edges'
    },
    {
      id: 'GC2',
      name: 'Karaoke Color Fill',
      label: 'GC2 Karaoke Color Fill',
      visualSpec: 'Huruf kapital tebal tanpa kotak latar, kata belum diucap abu terang #E2E8F0, kata aktif menyala kuning emas #FFD21F (kata kunci #FF9E66), outline & bayangan hitam keras',
      promptLock: 'clean boxless uppercase karaoke captions on pure #00FF00 green screen, thick black stroke outline and hard shadow, active word glowing #FFD21F yellow fill over #FFFFFF spoken text'
    },
    {
      id: 'GC3',
      name: 'Neon Glow Subtitle',
      label: 'GC3 Neon Glow Subtitle',
      visualSpec: 'Wadah gelap solid #0A0D14 berbingkai cyan solid #22D3EE (bebas fringe di tepi chroma hijau), kata aktif cyan neon terang #5CEEFF (kata kunci #FFD21F)',
      promptLock: 'opaque dark container (#0A0D14) with crisp #22D3EE cyan border on pure #00FF00 chroma green to prevent spill, bright cyan active word glow inside dark box, high contrast WCAG AA'
    },
    {
      id: 'GC4',
      name: 'Clean Editorial Pill',
      label: 'GC4 Clean Editorial Pill',
      visualSpec: 'Case natural modern di atas pill gelap solid #141821 berpinggir putih #F4F6FA, kata kunci #F5C249, kata aktif disorot pill kuning #F5C249 berteks gelap #14181F',
      promptLock: 'modern editorial mixed-case pill subtitle (#141821 opaque card with #F4F6FA border) on pure #00FF00 green screen, active word highlighted in solid #F5C249 amber pill with dark ink'
    }
  ];

  function getCaptionsGsStyle(id) {
    const clean = String(id || '').trim().toUpperCase();
    return CAPTIONS_GS_STYLES.find(s => s.id === clean) || CAPTIONS_GS_STYLES[0];
  }

  const CAPTION_DISPLAY_STYLES = [
    {
      id: 'compact-pop',
      name: 'Pop 2-3 Kata Tanpa Kotak Besar',
      label: 'Pop 2-3 Kata Tanpa Kotak Besar (Default)',
      shortLabel: 'Compact Pop',
      visualSpec: 'Teks tebal putih ber-outline gelap tegas (#0B0E14) + sorot kata aktif, tampil ringkas 2-3 kata per layar tanpa blok kotak lebar',
      renderRules: 'GAYA CAPTION compact-pop: Tampilkan maksimal 2-3 kata per chunk layar secara bergantian mengikuti kata aktif (tanpa kotak kartu lebar). Gunakan teks putih tebal kontras tinggi ber-outline gelap solid (#0B0E14) serta sorot kata aktif dengan pill kontras WCAG AA (>= 4.5:1) di zona aman 9:16.',
      promptLock: 'compact 2-3 word pop captions without wide box, bold white text with solid #0B0E14 outline, high-contrast active word highlight pill, deterministic sync in 9:16 safe zone'
    },
    {
      id: 'floating-pill',
      name: 'Kapsul Ringkas Sesuai Lebar Teks',
      label: 'Kapsul Ringkas Sesuai Lebar Teks',
      shortLabel: 'Floating Pill',
      visualSpec: 'Kapsul latar membulat (border-radius 28px, width: fit-content) pas membungkus frasa aktif 3-4 kata, tidak selebar layar',
      renderRules: 'GAYA CAPTION floating-pill: Bungkus hanya frasa aktif ringkas (3-4 kata per chunk) di dalam kapsul membulat pas seukuran teks (width: fit-content, max-width: min(76%, 720px), border-radius: 28px), bukan kotak kartu penuh selebar layar. Jaga kontras WCAG AA (>= 4.5:1).',
      promptLock: 'compact floating rounded pill caption snugly wrapping active 3-4 word phrase (fit-content, not full-width), themed WCAG AA contrast, smooth active highlight'
    },
    {
      id: 'karaoke-clean',
      name: 'Karaoke Teks Bersih Tanpa Kotak',
      label: 'Karaoke Teks Bersih Tanpa Kotak',
      shortLabel: 'Karaoke Clean',
      visualSpec: 'Teks terang ber-outline gelap bersih tanpa kotak latar, kata aktif berubah warna aksen cerah (--cap-clean-act >= 7.4:1) dan membesar halus',
      renderRules: 'GAYA CAPTION karaoke-clean: Hilangkan kotak latar belakang sepenuhnya (background: transparent, border: none). Tampilkan teks putih tebal ber-outline gelap pekat (#0B0E14), dan ubah kata aktif ke warna aksen cerah kontras tinggi (>= 4.5:1 terhadap #0B0E14) sambil membesar halus (scale 1.12) secara deterministik di live(t).',
      promptLock: 'boxless clean karaoke subtitles with bold white text and dark #0B0E14 outline, active word shifts to vivid high-contrast accent color and scales smoothly up without background box'
    },
    {
      id: 'diorama-card',
      name: 'Kartu Diorama Lebar Bawaan',
      label: 'Kartu Diorama Lebar Bawaan',
      shortLabel: 'Diorama Card',
      visualSpec: 'Kotak kartu diorama penuh berbingkai solid (background var(--cap-bg), border 3px var(--cap-border)) dengan sorot pill kata aktif',
      renderRules: 'GAYA CAPTION diorama-card: Tampilkan kotak kartu diorama penuh berbingkai solid (background: var(--cap-bg), border: 3px solid var(--cap-border), max-width: min(92%, 880px)) beserta sorot pill kata aktif berkontras WCAG AA (>= 4.5:1).',
      promptLock: 'classic full-width bordered diorama caption card with solid themed background, crisp border, and active word highlight pill'
    }
  ];

  function getCaptionDisplayStyle(id) {
    const clean = String(id || '').trim().toLowerCase();
    return CAPTION_DISPLAY_STYLES.find(s => s.id === clean) || CAPTION_DISPLAY_STYLES[0];
  }

  const DEFAULT_MODELS = {
    script: 'gemini-2.5-flash',
    tts: 'gemini-2.5-flash-preview-tts',
    code: 'manual',
    image: 'gemini-2.5-flash-image'
  };

  const DEFAULT_MODEL_LISTS = {
    script: [
      { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash (Cepat & Hemat Kuota)' },
      { id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro' }
    ],
    tts: [
      { id: 'gemini-2.5-flash-preview-tts', label: 'Gemini 2.5 Flash Preview TTS (Native Audio)' },
      { id: 'gemini-2.5-pro-preview-tts', label: 'Gemini 2.5 Pro Preview TTS (Native Audio)' }
    ],
    code: [
      { id: 'manual', label: 'Pakai Antigravity Manual (Salin Prompt)' },
      { id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro (Kode Animasi Kompleks)' },
      { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash (Cepat)' }
    ],
    image: [
      { id: 'gemini-2.5-flash-image', label: 'Gemini 2.5 Flash Image (Sprite & Latar AI)' },
      { id: 'imagen-3.0-generate-002', label: 'Imagen 3.0 (High Detail Sprite & Latar)' },
      { id: 'vector-fallback', label: 'Fallback Vektor SVG (Offline / Hemat Kuota)' }
    ]
  };

  const KEYS = {
    theme: 'bm_studio_theme',
    legacyApiKey: 'bm_gemini_api_key',
    keyVault: 'bm_gemini_keys',
    modelPrefs: 'bm_gemini_prefs',
    tokenLedger: 'bm_token_ledger',
    projectState: 'bm_project_state',
    payloadPrefix: 'bm_payload_',
    githubToken: 'bm_github_token',
    githubRepo: 'bm_github_repo',
    githubFps: 'bm_github_fps',
    cloudTracker: 'bm_cloud_render_session',
    stylePresets: 'bm_style_presets_v1'
  };

  const DEFAULT_GITHUB_REPO = 'bmtbimfain-tech/bang-motion';
  const DEFAULT_GITHUB_FPS = '60';
  const GITHUB_API_BASE = 'https://api.github.com';
  const CLOUD_RENDER_BRANCH = 'render-tmp';
  const CLOUD_RELEASE_TAG = 'renders';
  const CLOUD_WATCH_INTERVAL_MS = 12000;

  const PAGE_TO_FILE = {
    studio: 'index.html',
    vo: 'vo.html',
    brief: 'brief.html',
    sandbox: 'sandbox.html'
  };
  const FILE_TO_PAGE = {
    '': 'studio',
    'index.html': 'studio',
    'vo.html': 'vo',
    'brief.html': 'brief',
    'sandbox.html': 'sandbox'
  };

  function isHttpProtocol() {
    const p = global.location && global.location.protocol;
    return p === 'http:' || p === 'https:';
  }

  const HOUR_MS = 3600 * 1000;
  const WEEK_MS = 7 * 24 * 3600 * 1000;

  const DEFAULT_PROJECT = {
    starterId: 'kartun',
    ratio: '16:9',
    debug: false,
    demo: false,
    topic: '',
    dur: 30,
    mood: '',
    styleDir: 'auto',
    concept: 'auto',
    scriptFormula: 'natural-edukasi',
    storyMode: 'single',
    seriesTitle: '',
    episodeNumber: 1,
    episodeTotal: 3,
    episodeStatus: 'opening',
    seriesMemory: '',
    totalMinutes: 12,
    longformChapters: [],
    activeChapterIndex: 0,
    engagementTrigger: 'auto',
    beatSheet: '',
    stickmanStyle: 'SD1',
    paperDioramaStyle: 'PD1',
    captionsGsStyle: 'GC1',
    cartoonStoryStyle: 'CS1',
    animatedShortsStyle: 'AS1',
    captionStyle: 'compact-pop',
    stickmanAssetsMeta: null,
    points: '',
    audioMode: 'use-vo',
    execMode: 'build-now',
    outputLang: 'auto',
    scriptText: '',
    lastTtsScriptHash: '',
    lastTtsOutputLang: '',
    voiceName: 'Kore',
    voiceStyle: 'auto',
    voiceCue: '',
    voTh: -30,
    voMin: 0.45,
    voPar: 0.80,
    voMeta: null,
    sandboxName: ''
  };

  const ICON_SUN = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
  const ICON_MOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  const ICON_GEAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>';
  const ICON_CLOSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';

  const memoryFallback = new Map();

  function safeStorageGet(storeName, key) {
    try {
      const store = storeName === 'local' ? global.localStorage : global.sessionStorage;
      return store ? store.getItem(key) : null;
    } catch (_) {
      return null;
    }
  }

  function safeStorageSet(storeName, key, val) {
    try {
      const store = storeName === 'local' ? global.localStorage : global.sessionStorage;
      if (!store) return false;
      store.setItem(key, val);
      return true;
    } catch (_) {
      return false;
    }
  }

  function safeStorageRemove(storeName, key) {
    try {
      const store = storeName === 'local' ? global.localStorage : global.sessionStorage;
      if (store) store.removeItem(key);
    } catch (_) {}
  }

  function emitSettingsChanged(detail = {}) {
    try {
      if (typeof CustomEvent === 'function' && document && document.dispatchEvent) {
        document.dispatchEvent(new CustomEvent('bm:settings-changed', { detail }));
      }
    } catch (_) {}
  }

  function getStarter(idOrIdx) {
    if (typeof idOrIdx === 'number') return STARTERS[idOrIdx] || STARTERS[2];
    return STARTERS.find(s => s.id === idOrIdx) || STARTERS[2];
  }

  function getVoice(id) {
    return VOICES.find(v => v.id === id) || VOICES[0];
  }

  function populateVoiceSelect(selectEl, selectedId) {
    if (!selectEl) return;
    selectEl.textContent = '';
    const targetId = getVoice(selectedId).id;
    const groups = [
      { label: 'Suara Wanita (14)', items: VOICES.filter(v => v.gender === 'female') },
      { label: 'Suara Pria (16)', items: VOICES.filter(v => v.gender === 'male') }
    ];
    groups.forEach(group => {
      const og = document.createElement('optgroup');
      og.label = group.label;
      group.items.forEach(v => {
        const opt = document.createElement('option');
        opt.value = v.id;
        opt.textContent = v.label;
        if (v.id === targetId) opt.selected = true;
        og.appendChild(opt);
      });
      selectEl.appendChild(og);
    });
    selectEl.value = targetId;
  }

  function getOutputLanguage(code) {
    const raw = String(code || '').trim();
    if (!raw || raw.toLowerCase() === 'auto') return OUTPUT_LANGUAGES[0];
    const norm = raw.toLowerCase();
    const exact = OUTPUT_LANGUAGES.find(item => item.code.toLowerCase() === norm);
    if (exact) return exact;
    const prefix = norm.split(/[-_]/)[0];
    if (prefix === 'en') return OUTPUT_LANGUAGES.find(item => item.code === 'en-US') || OUTPUT_LANGUAGES[0];
    return OUTPUT_LANGUAGES.find(item => item.code.toLowerCase().split('-')[0] === prefix) || OUTPUT_LANGUAGES[0];
  }

  function detectLanguageFromText(text) {
    const src = String(text || '').trim();
    if (!src) return 'id-ID';
    if (/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(src)) return 'ar-SA';
    if (/[\u3040-\u30FF\u31F0-\u31FF]/.test(src)) return 'ja-JP';
    if (/[\uAC00-\uD7AF\u1100-\u11FF\u3130-\u318F]/.test(src)) return 'ko-KR';
    if (/[\u4E00-\u9FFF]/.test(src)) return 'zh-CN';
    if (/[\u0900-\u097F]/.test(src)) return 'hi-IN';
    if (/[ğüşöçıİĞÜŞÖÇ]/.test(src)) return 'tr-TR';
    const low = ` ${src.toLowerCase()} `;
    const countMatches = re => (low.match(re) || []).length;
    const idHits = countMatches(/\b(yang|dan|atau|untuk|dengan|dalam|tidak|bukan|kamu|kita|ini|itu|adalah|kalau|karena|bisa|jadi|udah|gak|aja|padahal|kenapa|bagaimana)\b/g);
    const enHits = countMatches(/\b(the|and|you|your|with|this|that|why|how|what|when|here|don't|it's|you're|actually|because|would|could)\b/g);
    const esHits = countMatches(/[ñ¿¡áéíóúü]/g) + countMatches(/\b(el|la|los|las|que|para|con|por|como|pero|esta|este|porque)\b/g);
    const deHits = countMatches(/[ßäöü]/g) + countMatches(/\b(der|die|das|und|ist|nicht|mit|für|wie|warum|auch|ein|eine)\b/g);
    const frHits = countMatches(/[àâçéèêëîïôùûüÿœæ]/g) + countMatches(/\b(le|la|les|des|est|pour|avec|dans|mais|pas|une|cette|pourquoi)\b/g);
    const ranked = [
      ['id-ID', idHits],
      ['en-US', enHits],
      ['es-ES', esHits],
      ['de-DE', deHits],
      ['fr-FR', frHits]
    ].sort((a, b) => b[1] - a[1]);
    if (ranked[0][1] > 0 && ranked[0][1] > idHits) return ranked[0][0];
    return 'id-ID';
  }

  function resolveOutputLanguage(code, sampleText = '') {
    const selected = getOutputLanguage(code);
    if (selected.code !== 'auto') {
      return { ...selected, isAuto: false, selectedCode: selected.code };
    }
    const detectedCode = String(sampleText || '').trim() ? detectLanguageFromText(sampleText) : 'id-ID';
    const resolved = getOutputLanguage(detectedCode);
    const concrete = resolved.code === 'auto' ? (OUTPUT_LANGUAGES[1] || selected) : resolved;
    return { ...concrete, isAuto: true, selectedCode: 'auto' };
  }

  function isRtlTextOrLang(code, text = '') {
    return Boolean(getOutputLanguage(code).rtl || /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(String(text || '')));
  }

  function isNoSpaceCjkTextOrLang(code, text = '') {
    if (getOutputLanguage(code).noSpaces) return true;
    const src = String(text || '').trim();
    return /[\u3040-\u30FF\u4E00-\u9FFF]/.test(src) && !/\s+/.test(src.replace(/[。！？、，\n]/g, ''));
  }

  function computeSpeechLengthBudget(durSec, langObj) {
    const dur = Math.max(5, Math.min(600, Number(durSec) || 30));
    const unit = langObj && langObj.unit === 'karakter' ? 'karakter' : 'kata';
    const rate = Number(langObj && langObj.ratePerSec) || 2.85;
    if (unit === 'karakter') {
      const target = Math.max(30, Math.round(dur * rate));
      const min = Math.max(24, Math.round(dur * rate * 0.93));
      const max = Math.max(min + 12, Math.round(dur * rate * 1.08));
      const hardFloor = Math.max(20, min - 12);
      return { unit, ratePerSec: rate, target, min, max, hardFloor };
    }
    if (langObj && langObj.code === 'id-ID') {
      const target = Math.max(14, Math.round(dur * 2.85));
      const min = Math.max(12, Math.round(dur * 2.75));
      const max = Math.max(min + 6, Math.round(dur * 3.05));
      const hardFloor = Math.max(10, min - 5);
      return { unit, ratePerSec: 2.85, target, min, max, hardFloor };
    }
    const target = Math.max(14, Math.round(dur * rate));
    const min = Math.max(12, Math.round(dur * rate * 0.96));
    const max = Math.max(min + 6, Math.round(dur * rate * 1.07));
    const hardFloor = Math.max(10, min - 5);
    return { unit, ratePerSec: rate, target, min, max, hardFloor };
  }

  function populateOutputLanguageSelect(selectEl, selectedCode) {
    if (!selectEl) return;
    selectEl.textContent = '';
    const targetCode = getOutputLanguage(selectedCode).code;
    OUTPUT_LANGUAGES.forEach(item => {
      const opt = document.createElement('option');
      opt.value = item.code;
      opt.textContent = item.label;
      if (item.code === targetCode) opt.selected = true;
      selectEl.appendChild(opt);
    });
    selectEl.value = targetCode;
  }

  function splitSentencesMultilingual(text) {
    const clean = s => String(s || '').replace(/\u2014/g, ', ').replace(/[*_`#]/g, '').replace(/\s+/g, ' ').trim();
    const raw = String(text || '').trim();
    if (!raw) return [];
    let chunks = raw.split(/\n+/).map(clean).filter(Boolean);
    if (chunks.length <= 1) {
      chunks = raw.split(/(?<=[.!?。！？؟])\s*/u).map(clean).filter(Boolean);
    }
    return chunks;
  }

  function extractKeywordsMultilingual(line, stopWords, langObj) {
    const cleanLine = String(line || '').trim();
    if (!cleanLine) return [];
    if (langObj && langObj.noSpaces) {
      const segs = cleanLine.split(/[\s、。！？，．：；「」『』（）()\[\],.!?]+/).filter(Boolean);
      const out = [];
      for (const s of segs) {
        const chars = Array.from(s);
        if (chars.length >= 2) out.push(chars.slice(0, 6).join(''));
        if (out.length >= 2) break;
      }
      if (!out.length && cleanLine) {
        const chars = Array.from(cleanLine.replace(/[\s、。！？，．]/g, ''));
        if (chars.length) out.push(chars.slice(0, 4).join(''));
      }
      return out.slice(0, 2);
    }
    const tokens = cleanLine.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
    const minLen = (langObj && (langObj.code === 'ko-KR' || langObj.code === 'ar-SA' || langObj.code === 'hi-IN')) ? 2 : 4;
    return tokens.filter(w => w.length >= minLen && (!stopWords || !stopWords.has(w))).slice(0, 2);
  }

  function extractScreenWordsMultilingual(line, langObj) {
    const cleanLine = String(line || '').trim();
    if (!cleanLine) return '';
    if (langObj && langObj.noSpaces) {
      const chars = Array.from(cleanLine.replace(/\s+/g, ''));
      return chars.slice(0, 18).join('');
    }
    return cleanLine.split(/\s+/).filter(Boolean).slice(0, 7).join(' ');
  }

  function getStyleDir(id) {
    return STYLE_DIRECTIONS.find(item => item.id === id) || STYLE_DIRECTIONS[0];
  }

  function getSceneConcept(id) {
    return SCENE_CONCEPTS.find(item => item.id === id) || SCENE_CONCEPTS[0];
  }

  function getScriptFormula(id) {
    return SCRIPT_FORMULAS.find(item => item.id === id) || SCRIPT_FORMULAS[0];
  }

  function getStoryMode(id) {
    return STORY_MODES.find(item => item.id === id) || STORY_MODES[0];
  }

  function getEpisodeStatus(id) {
    return EPISODE_STATUSES.find(item => item.id === id) || EPISODE_STATUSES[0];
  }

  function getEngagementTrigger(id) {
    return ENGAGEMENT_TRIGGERS.find(item => item.id === id) || ENGAGEMENT_TRIGGERS[0];
  }

  function getSeriesContext(spec = {}) {
    const storyModeObj = getStoryMode(spec.storyMode);
    const isEpisodic = storyModeObj.id === 'episodic';
    const isLongform = storyModeObj.id === 'longform';
    const isMultiPart = isEpisodic || isLongform;
    const unitLabel = isLongform ? 'Babak' : 'Episode';
    const shortUnit = isLongform ? 'Babak' : 'Ep';
    const rawTotalMin = parseInt(spec.totalMinutes, 10);
    const totalMinutes = Math.max(3, Math.min(60, Number.isFinite(rawTotalMin) ? rawTotalMin : 12));
    const seriesTitle = String(spec.seriesTitle || '').replace(/\u2014/g, ', ').trim();
    const rawEpNum = parseInt(spec.episodeNumber, 10);
    const episodeNumber = Math.max(1, Math.min(999, Number.isFinite(rawEpNum) ? rawEpNum : 1));
    const rawEpTotal = parseInt(spec.episodeTotal, 10);
    const episodeTotal = Math.max(0, Math.min(999, Number.isFinite(rawEpTotal) ? rawEpTotal : 3));
    const episodeStatusObj = getEpisodeStatus(spec.episodeStatus);
    const seriesMemory = String(spec.seriesMemory || '').replace(/\u2014/g, ', ').trim();
    const triggerObj = getEngagementTrigger(spec.engagementTrigger);
    const episodeLabel = episodeTotal > 0
      ? `${unitLabel} ${episodeNumber}/${episodeTotal}`
      : `${unitLabel} ${episodeNumber} (Bersambung Terbuka)`;
    const badgeLabel = episodeTotal > 0
      ? `${shortUnit} ${episodeNumber}/${episodeTotal}`
      : `${shortUnit} ${episodeNumber} (Terbuka)`;
    const isFinale = episodeStatusObj.id === 'finale';
    const mustCliffhanger = isMultiPart && !isFinale;

    let effectiveTriggerLabel = triggerObj.label;
    let closingGuide = triggerObj.guide;
    if (mustCliffhanger) {
      if (isLongform) {
        if (triggerObj.id === 'auto' || triggerObj.id === 'cliffhanger') {
          effectiveTriggerLabel = 'Jembatan Mini-Cliffhanger Antar-Babak (16:9)';
          closingGuide = `Karena semua babak akan digabung menjadi satu video YouTube 16:9 utuh, WAJIB tutup babak ini dengan kalimat jembatan (mini-cliffhanger) yang langsung menyambung ketegangan menuju Babak ${episodeNumber + 1}, tanpa salam perpisahan dan tanpa menyebut "part berikutnya" atau "episode berikutnya".`;
        } else {
          effectiveTriggerLabel = `${triggerObj.shortLabel} + Jembatan Antar-Babak`;
          closingGuide = `${triggerObj.guide} Sekaligus tutup dengan kalimat jembatan (mini-cliffhanger) alami menuju Babak ${episodeNumber + 1} tanpa salam perpisahan agar penyambungan MP4 16:9 terasa mulus.`;
        }
      } else if (triggerObj.id === 'auto' || triggerObj.id === 'cliffhanger') {
        effectiveTriggerLabel = 'Cliffhanger Bersambung (Wajib Non-Final)';
        closingGuide = 'Karena episode ini masih bersambung dan belum tamat, WAJIB tutup naskah tepat di puncak kejutan atau konflik yang menggantung tanpa menyelesaikan masalah utama, agar penonton menantikan kelanjutan episode berikutnya.';
      } else {
        effectiveTriggerLabel = `${triggerObj.shortLabel} + Cliffhanger Non-Final`;
        closingGuide = `${triggerObj.guide} Sekaligus wajib menahan penyelesaian konflik utama seri agar cerita tetap menggantung untuk disambung di episode berikutnya.`;
      }
    }

    let visualTriggerCue = triggerObj.visualCue;
    if (mustCliffhanger) {
      if (isLongform) {
        if (triggerObj.id === 'auto' || triggerObj.id === 'cliffhanger') {
          visualTriggerCue = `Kunci komposisi 16:9 berkontras WCAG AA >= 4.5:1 di grup tanpa filter (Zero Filter Shimmer) memakai Gentle Camera Glide dengan momentum visual terbuka yang menyambung mulus ke Babak ${episodeNumber + 1}.`;
        } else {
          visualTriggerCue = `${triggerObj.visualCue} Sesuaikan pada komposisi 16:9 dan sisakan momentum visual terbuka yang menyambung mulus ke Babak ${episodeNumber + 1}.`;
        }
      } else if (triggerObj.id === 'auto' || triggerObj.id === 'cliffhanger') {
        visualTriggerCue = `Tahan puncak ketegangan + teks menggantung berkontras WCAG AA >= 4.5:1 di safe zone 9:16 (.safe) tanpa resolusi final, sisakan isyarat lanjut ke Episode ${episodeNumber + 1}, grup tanpa filter (Zero Filter Shimmer) dengan Gentle Camera Glide.`;
      } else {
        visualTriggerCue = `${triggerObj.visualCue} Tetap tahan benang konflik menggantung tanpa resolusi final menuju Episode ${episodeNumber + 1}.`;
      }
    }

    return {
      storyModeObj,
      isEpisodic,
      isLongform,
      isMultiPart,
      unitLabel,
      shortUnit,
      totalMinutes,
      seriesTitle,
      episodeNumber,
      episodeTotal,
      episodeStatusObj,
      seriesMemory,
      triggerObj,
      episodeLabel,
      badgeLabel,
      isFinale,
      mustCliffhanger,
      effectiveTriggerLabel,
      closingGuide,
      visualTriggerCue
    };
  }

  function summarizeEpisodeForMemory(scriptText, spec = {}) {
    const clean = s => String(s || '').replace(/\u2014/g, ', ').replace(/[*_`#]/g, '').replace(/\s+/g, ' ').trim();
    const clipText = (s, maxLen) => {
      if (s.length <= maxLen) return s;
      return s.slice(0, Math.max(20, maxLen - 3)).replace(/\s+\S*$/, '').trim() + '...';
    };
    const raw = String(scriptText || '').trim();
    if (raw) {
      const parts = raw
        .split(/\n+|(?<=[.!?])\s+/)
        .map(clean)
        .filter(Boolean);
      if (parts.length === 1) return clipText(parts[0], 220);
      if (parts.length >= 2) {
        const first = clipText(parts[0], 112);
        const last = clipText(parts[parts.length - 1], 112);
        return `${first} -> ${last}`;
      }
    }
    const fallback = clean(spec.points) || clean(spec.topic) || 'Ringkasan episode belum diisi';
    return clipText(fallback, 220);
  }

  function prepareNextEpisode(spec = {}, scriptText = '') {
    const curMode = getStoryMode(spec.storyMode).id;
    const targetMode = curMode === 'longform' ? 'longform' : 'episodic';
    const unitPrefix = targetMode === 'longform' ? 'Babak' : 'Ep';
    const rawEp = parseInt(spec.episodeNumber, 10);
    const curEp = Math.max(1, Math.min(999, Number.isFinite(rawEp) ? rawEp : 1));
    const rawTotal = parseInt(spec.episodeTotal, 10);
    const curTotal = Math.max(0, Math.min(999, Number.isFinite(rawTotal) ? rawTotal : 3));
    const nextEp = Math.min(999, curEp + 1);
    const nextTotal = (curTotal > 0 && nextEp > curTotal) ? nextEp : curTotal;
    const extendedTotal = nextTotal > curTotal;

    let nextStatus = 'middle';
    if (nextTotal > 0 && nextEp >= nextTotal) {
      nextStatus = 'finale';
    } else if (nextTotal > 0 && nextEp === nextTotal - 1 && nextTotal >= 3) {
      nextStatus = 'cliffhanger';
    }

    const summary = summarizeEpisodeForMemory(scriptText, spec);
    const summaryLine = `${unitPrefix} ${curEp}: ${summary}`;
    const prevMem = String(spec.seriesMemory || '').replace(/\u2014/g, ', ').trim();
    const nextMemory = prevMem ? `${prevMem}\n${summaryLine}` : summaryLine;
    const seriesTitle = String(spec.seriesTitle || spec.topic || '').replace(/\u2014/g, ', ').trim();

    return {
      storyMode: targetMode,
      seriesTitle,
      episodeNumber: nextEp,
      episodeTotal: nextTotal,
      episodeStatus: nextStatus,
      seriesMemory: nextMemory,
      scriptText: '',
      beatSheet: '',
      voMeta: null,
      lastTtsScriptHash: '',
      lastTtsOutputLang: '',
      prevEpisode: curEp,
      summaryLine,
      extendedTotal,
      activeChapterIndex: targetMode === 'longform' ? nextEp : 0
    };
  }

  function computeChapterPlanMetrics(totalMinutes = 12) {
    const rawMin = Number(totalMinutes);
    const mins = Math.max(3, Math.min(60, Math.round(Number.isFinite(rawMin) && rawMin > 0 ? rawMin : 12)));
    const totalSec = mins * 60;
    const chapterCount = Math.max(2, Math.round(totalSec / 165));
    const avgSec = Math.max(150, Math.min(180, Math.round(totalSec / chapterCount)));
    return {
      totalMinutes: mins,
      totalSec,
      chapterCount,
      avgSec,
      minSec: 150,
      maxSec: 180
    };
  }

  function buildChapterOutlinePrompt(spec = {}) {
    const clean = s => String(s || '').replace(/\u2014/g, ', ').trim();
    const topic = clean(spec.topic);
    if (!topic) {
      throw new Error('Isi kolom Topik / Nama Produk terlebih dahulu sebelum menyusun kerangka babak.');
    }
    const metrics = computeChapterPlanMetrics(spec.totalMinutes);
    const formula = getScriptFormula(spec.scriptFormula);
    const langSel = getOutputLanguage(spec.outputLang);
    const langObj = resolveOutputLanguage(spec.outputLang, [topic, spec.points].join(' '));
    const seriesTitle = clean(spec.seriesTitle);
    const mood = clean(spec.mood);
    const points = clean(spec.points);
    const langInstr = langSel.code !== 'auto'
      ? `berbahasa ${langObj.nativeName} (${langObj.code} - ${langObj.label}) dengan gaya alami penutur asli ${langObj.countryContext}`
      : `berbahasa alami sesuai bahasa input pengguna`;

    return [
      `Susun kerangka multi-babak untuk video panjang YouTube rasio 16:9 (1920x1080) ${langInstr}.`,
      `Tujuan pemecahan babak: setiap babak berdurasi aman 150 sampai 180 detik (2.5-3 menit) agar render cloud MP4 stabil, lalu digabung utuh menjadi ~${metrics.totalMinutes} menit.`,
      ``,
      `Detail Proyek:`,
      `- Topik Utama: ${topic}`,
      langSel.code !== 'auto' ? `- Bahasa Output Wajib: ${langObj.nativeName} (${langObj.code})` : '',
      seriesTitle ? `- Judul Video / Seri: ${seriesTitle}` : '',
      `- Target Total Durasi: ${metrics.totalMinutes} menit (${metrics.totalSec} detik)`,
      `- Jumlah Babak Wajib: TEPAT ${metrics.chapterCount} babak (masing-masing ${metrics.minSec}-${metrics.maxSec} detik, rata-rata ~${metrics.avgSec} detik)`,
      `- Pola Struktur Naskah: ${formula.label}`,
      mood ? `- Mood / Warna: ${mood}` : '',
      points ? `- Catatan Awal: ${points}` : '',
      ``,
      `Aturan Alur & Kontinuitas:`,
      `1. Babak 1 adalah pembuka memikat yang langsung memicu rasa penasaran besar dan memperkenalkan premis utama.`,
      `2. Babak 1 sampai Babak ${metrics.chapterCount - 1} wajib diakhiri kalimat jembatan (mini-cliffhanger) di field "bridge" agar menyambung mulus ke babak berikutnya tanpa kata "part berikutnya", "episode berikutnya", atau salam penutup.`,
      `3. Babak ${metrics.chapterCount} (babak penutup) wajib menuntaskan seluruh benang cerita dengan klimaks kuat.`,
      `4. Jaga konsistensi karakter, latar dunia, dan alur antarbabak.`,
      `5. DILARANG memakai karakter tanda pisah panjang (em dash) di dalam field JSON mana pun.`,
      ``,
      `Kembalikan HANYA array JSON valid dengan TEPAT ${metrics.chapterCount} objek tanpa teks lain di luar JSON:`,
      `[`,
      `  {`,
      `    "index": 1,`,
      `    "title": "Judul singkat babak",`,
      `    "durSec": ${metrics.avgSec},`,
      `    "points": "3 sampai 4 poin konkret pembahasan pada babak ini",`,
      `    "bridge": "Kalimat jembatan mini-cliffhanger ke babak berikutnya (atau kesimpulan klimaks pada babak terakhir)",`,
      `    "summary": "Ringkasan padat 1-2 kalimat isi babak untuk kontinuitas babak selanjutnya"`,
      `  }`,
      `]`
    ].filter(Boolean).join('\n');
  }

  function parseChapterOutlineJson(rawText, spec = {}) {
    const sanitize = s => String(s || '').replace(/\u2014/g, ', ').replace(/\s+/g, ' ').trim();
    let text = String(rawText || '').trim();
    if (!text) {
      throw new Error('Model tidak mengembalikan kerangka babak.');
    }
    const fenceMatches = [...text.matchAll(/```(?:json)?\s*([\s\S]*?)```/gi)].map(m => m[1].trim()).filter(Boolean);
    if (fenceMatches.length) {
      text = fenceMatches.find(b => /^\s*[\[{]/.test(b)) || fenceMatches[0];
    }

    const tryParseRelaxedJson = str => {
      try {
        return JSON.parse(str);
      } catch (firstErr) {
        const cleaned = String(str || '').replace(/,\s*([}\]])/g, '$1');
        if (cleaned !== str) {
          return JSON.parse(cleaned);
        }
        throw firstErr;
      }
    };

    let parsed = null;
    try {
      parsed = tryParseRelaxedJson(text);
    } catch (_) {
      const arrStart = text.indexOf('[');
      const arrEnd = text.lastIndexOf(']');
      const objStart = text.indexOf('{');
      const objEnd = text.lastIndexOf('}');
      let slice = '';
      if (arrStart !== -1 && arrEnd > arrStart) {
        slice = text.slice(arrStart, arrEnd + 1);
      } else if (objStart !== -1 && objEnd > objStart) {
        slice = text.slice(objStart, objEnd + 1);
      }
      if (!slice) {
        throw new Error('Keluaran model tidak berbentuk JSON kerangka babak yang valid.');
      }
      try {
        parsed = tryParseRelaxedJson(slice);
      } catch (err2) {
        throw new Error(`JSON kerangka babak gagal dibaca: ${err2.message}`);
      }
    }

    const list = Array.isArray(parsed)
      ? parsed
      : (parsed && (
        Array.isArray(parsed.chapters) ? parsed.chapters
          : (Array.isArray(parsed.babak) ? parsed.babak
            : (Array.isArray(parsed.outline) ? parsed.outline
              : (Array.isArray(parsed.items) ? parsed.items
                : (Array.isArray(parsed.sections) ? parsed.sections : null))))
      ));
    if (!Array.isArray(list) || list.length === 0) {
      throw new Error('Daftar babak pada JSON hasil model kosong.');
    }

    const metrics = computeChapterPlanMetrics(spec.totalMinutes);
    const total = list.length;
    return list.map((item, i) => {
      const obj = item && typeof item === 'object' ? item : {};
      const idx = i + 1;
      const rawDur = Number(obj.durSec !== undefined ? obj.durSec : (obj.duration !== undefined ? obj.duration : metrics.avgSec));
      const durSec = Math.max(150, Math.min(180, Number.isFinite(rawDur) ? Math.round(rawDur) : 165));
      const rawPoints = Array.isArray(obj.points)
        ? obj.points.map(sanitize).filter(Boolean).map(p => `- ${p}`).join('\n')
        : sanitize(obj.points || obj.poin || obj.outline || '');
      const title = sanitize(obj.title || obj.judul) || `Babak ${idx}`;
      const bridge = sanitize(obj.bridge || obj.jembatan || obj.cliffhanger) || (
        idx < total
          ? `Lanjutkan ketegangan pembahasan langsung menuju Babak ${idx + 1}.`
          : 'Tuntaskan seluruh alur utama dengan klimaks dan simpulan yang memuaskan.'
      );
      const summary = sanitize(obj.summary || obj.ringkasan) || `${title}: ${sanitize(rawPoints) || sanitize(spec.topic) || 'kelanjutan cerita'}`;
      return {
        index: idx,
        title,
        durSec,
        points: rawPoints || title,
        bridge,
        summary
      };
    });
  }

  async function generateLongformChapters({ apiKey, model, spec = {} }) {
    const prefs = getModelPrefs();
    const targetModel = model || prefs.script || DEFAULT_MODELS.script;
    const prompt = buildChapterOutlinePrompt(spec);
    const metrics = computeChapterPlanMetrics(spec.totalMinutes);
    const json = await geminiFetch(`/models/${encodeURIComponent(targetModel)}:generateContent`, {
      method: 'POST',
      apiKey,
      stage: 'chapters',
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.65,
          maxOutputTokens: 8192,
          responseMimeType: 'application/json'
        }
      })
    });
    const raw = extractTextCandidate(json);
    if (!raw) {
      throw new Error(`Model tidak mengembalikan kerangka babak${getGeminiEmptyReason(json)}.`);
    }
    const chapters = parseChapterOutlineJson(raw, spec);
    return { chapters, metrics };
  }

  function buildChapterLoadPatch(chapters = [], chapterIndex = 1, spec = {}) {
    const list = Array.isArray(chapters) ? chapters : [];
    if (!list.length) {
      throw new Error('Kerangka babak masih kosong. Susun kerangka babak terlebih dahulu.');
    }
    const total = list.length;
    const num = Math.max(1, Math.min(total, parseInt(chapterIndex, 10) || 1));
    const ch = list.find(item => Number(item.index) === num) || list[num - 1];
    const idx = num;

    let episodeStatus = 'middle';
    if (idx === 1) episodeStatus = 'opening';
    else if (idx === total) episodeStatus = 'finale';
    else if (idx === total - 1 && total >= 3) episodeStatus = 'cliffhanger';

    const bridgeLabel = idx < total ? `Jembatan ke Babak ${idx + 1}` : 'Klimaks & Penutup';
    const points = [
      `Babak ${idx}/${total}: ${ch.title}`,
      ch.points,
      `${bridgeLabel}: ${ch.bridge}`
    ].filter(Boolean).join('\n');

    const prevRaw = String(spec.seriesMemory || '').replace(/\u2014/g, ', ').trim();
    const baseNotes = prevRaw
      .split(/\n+/)
      .map(line => line.trim())
      .filter(line => line && !/^Babak\s+\d+\b/i.test(line) && !/^Ringkasan babak sebelumnya:/i.test(line));
    const prevSummaries = list
      .slice(0, idx - 1)
      .map(prev => `Babak ${prev.index} (${prev.title}): ${prev.summary || prev.title}`);
    const memParts = [...baseNotes];
    if (prevSummaries.length) {
      memParts.push(`Ringkasan babak sebelumnya:\n${prevSummaries.join('\n')}`);
    }
    const seriesMemory = memParts.join('\n\n');

    return {
      storyMode: 'longform',
      ratio: '16:9',
      seriesTitle: String(spec.seriesTitle || spec.topic || '').replace(/\u2014/g, ', ').trim(),
      episodeNumber: idx,
      episodeTotal: total,
      episodeStatus,
      dur: 165,
      points,
      seriesMemory,
      activeChapterIndex: idx,
      chapterTitle: ch.title
    };
  }

  function buildPinnedCommentSuggestion(input = {}) {
    const spec = input && input.spec && typeof input.spec === 'object' ? input.spec : (input || {});
    const clean = s => String(s || '').replace(/\u2014/g, ', ').replace(/[*_`#]/g, '').replace(/\s+/g, ' ').trim();
    const clipText = (s, maxLen) => {
      if (s.length <= maxLen) return s;
      return s.slice(0, Math.max(20, maxLen - 3)).replace(/\s+\S*$/, '').trim() + '...';
    };

    const rawScript = input && input.scriptText !== undefined ? input.scriptText : (spec.scriptText || '');
    const cleanScript = String(rawScript || '').trim();
    const topic = clean(spec.topic);
    const ctx = getSeriesContext(spec);
    if (!topic && !ctx.seriesTitle && !cleanScript) return '';

    const langObj = resolveOutputLanguage(spec.outputLang, cleanScript || topic);
    const subj = clipText(clean(ctx.isMultiPart ? (ctx.seriesTitle || topic) : (topic || ctx.seriesTitle)) || 'this story', 72);
    const firstSentence = cleanScript
      ? clipText(clean(splitSentencesMultilingual(cleanScript)[0] || ''), 125)
      : '';

    const triggerKey = (ctx.mustCliffhanger && ctx.triggerObj.id === 'auto') ? 'cliffhanger' : ctx.triggerObj.id;
    const nextEpNum = ctx.episodeNumber + 1;

    const localizedMap = {
      'id-ID': {
        nextEp: `${ctx.unitLabel} ${nextEpNum}`,
        epDone: `${ctx.episodeLabel} resmi tamat.`,
        debate: `Tim A atau Tim B untuk kasus ${subj}? Tulis pilihan paling logis versi kamu dan alasannya di bawah.`,
        relatable: `Ngaku, siapa yang paling sering ngalamin kejadian di ${subj} ini? Tandai teman kamu yang paling pas sama cerita ini.`,
        correction: `Ada satu detail tersembunyi di bagian akhir ${subj} yang sering luput dari perhatian. Kamu sadar di detik ke berapa?`,
        saveShare: `Simpan dulu catatan inti soal ${subj} ini supaya gak lupa, lalu kirim ke orang terdekat yang paling butuh.`,
        cliffLong: `Menurutmu kejutan apa yang paling menentukan di ${subj} setelah momen ini? Tulis prediksi terbaikmu sebelum menonton sampai habis.`,
        cliffEp: `Kira-kira apa yang terjadi tepat setelah momen terakhir ${subj} ini? Tulis tebakanmu sebelum ${ctx.unitLabel} ${nextEpNum} tayang.`,
        loop: `Coba perhatikan kalimat terakhirnya, langsung nyambung ke kata pertama. Baru sadar di putaran ke berapa?`,
        question: `Kenapa fakta ganjil di bagian akhir ${subj} itu bisa terjadi? Tulis teori paling masuk akal versi kamu.`,
        finale: `${ctx.episodeLabel} resmi tamat. Bagian mana dari ${subj} yang paling di luar dugaan kamu?`,
        fallback: `Bagian mana dari ${subj} ini yang baru pertama kali kamu sadari? Tulis sudut pandangmu di bawah.`,
        leadFallback: `Fakta menarik di balik ${subj}.`,
        nicheTag: ctx.isLongform ? '#videopanjang' : (ctx.isEpisodic ? '#ceritabersambung' : '#faktamenarik'),
        formatTag: spec.ratio === '9:16' ? '#shorts' : '#motiongraphic'
      },
      'en-US': {
        debate: `Team A or Team B on ${subj}? Drop your pick and the reason behind it below.`,
        relatable: `Be honest, how many times has this happened with ${subj}? Tag the friend who needs to see this.`,
        correction: `Did you catch the hidden detail near the end of ${subj}? Drop the exact second you spotted it.`,
        saveShare: `Save this breakdown of ${subj} for later and send it to someone who would actually use it.`,
        cliffLong: `What twist do you think hits next in ${subj}? Leave your prediction before finishing the video.`,
        cliffEp: `What happens right after that final moment in ${subj}? Drop your theory before Part ${nextEpNum}.`,
        loop: `Listen to the very last phrase, it connects right back to the first word. Which loop did you catch it on?`,
        question: `Why do you think that strange detail at the end of ${subj} happened? Share your best theory below.`,
        finale: `That wraps the series on ${subj}. Which moment caught you completely off guard?`,
        fallback: `Which part of ${subj} surprised you the most? Share your take in the comments.`,
        leadFallback: `The real story behind ${subj}.`,
        nicheTag: ctx.isLongform ? '#deepdive' : (ctx.isEpisodic ? '#storytime' : '#didyouknow'),
        formatTag: spec.ratio === '9:16' ? '#shorts' : '#explainer'
      },
      'en-GB': {
        debate: `Side A or Side B on ${subj}? Leave your verdict and reasoning down below.`,
        relatable: `Own up, who else has run straight into this with ${subj}? Tag a mate who fits this perfectly.`,
        correction: `There is a subtle clue tucked into the closing seconds of ${subj}. At which second did you clock it?`,
        saveShare: `Bookmark these takeaways on ${subj} so you don't lose them, and pass them along to someone who needs this.`,
        cliffLong: `What turn do you reckon changes everything in ${subj} from here? Share your guess before the end.`,
        cliffEp: `What happens straight after that closing moment of ${subj}? Leave your prediction before Part ${nextEpNum}.`,
        loop: `Notice how the final line feeds straight back into the opening word. How many watches did it take to spot?`,
        question: `How does that odd twist at the end of ${subj} actually add up? Write your best theory below.`,
        finale: `That concludes the series on ${subj}. Which turn did you least expect?`,
        fallback: `Which detail about ${subj} surprised you the most? Let's hear your perspective below.`,
        leadFallback: `What really happens behind ${subj}.`,
        nicheTag: ctx.isLongform ? '#videodocumentary' : (ctx.isEpisodic ? '#storyseries' : '#facts'),
        formatTag: spec.ratio === '9:16' ? '#shorts' : '#explainer'
      },
      'ja-JP': {
        debate: `${subj}についてA派とB派、あなたはどっちを選びますか？理由もコメントで教えてください。`,
        relatable: `正直、この話に心当たりがある人はいますか？思わず送りたくなる友達をメンションしてみてください。`,
        correction: `実は終盤にひとつだけ違和感のあるヒントが隠れています。何秒目で気づきましたか？`,
        saveShare: `あとで見返せるように保存して、この話が役立ちそうな人にもシェアしてみてください。`,
        cliffLong: `このあと展開がどう動くと思いますか？結末を見る前に予想を書いてみてください。`,
        cliffEp: `最後のシーンの直後、何が起きたと思いますか？第${nextEpNum}話の前に予想をコメントへ。`,
        loop: `最後の一言が最初の言葉にそのままつながっています。何周目で気づきましたか？`,
        question: `なぜ最後にこんな不思議な現象が起きたのでしょうか？あなたの考察をぜひ聞かせてください。`,
        finale: `シリーズ完結です。一番予想外だった場面はどこでしたか？`,
        fallback: `今回の話で一番意外だったポイントはどこですか？コメントで教えてください。`,
        leadFallback: `${subj}の知られざる裏話。`,
        nicheTag: ctx.isLongform ? '#解説' : (ctx.isEpisodic ? '#続きが気になる' : '#豆知識'),
        formatTag: spec.ratio === '9:16' ? '#ショート' : '#解説動画'
      },
      'ko-KR': {
        debate: `${subj}, 여러분은 A쪽인가요 B쪽인가요? 선택한 이유까지 댓글로 남겨주세요.`,
        relatable: `솔직히 이 상황 겪어본 사람 있나요? 바로 떠오르는 친구가 있다면 태그해 보세요.`,
        correction: `영상 끝부분에 숨겨진 디테일이 하나 있는데, 몇 초에 눈치채셨나요?`,
        saveShare: `나중에 다시 꺼내 볼 수 있게 저장해 두고, 꼭 필요한 지인에게도 공유해 보세요.`,
        cliffLong: `이 장면 다음에는 어떤 반전이 기다리고 있을까요? 끝까지 보기 전에 예상을 적어보세요.`,
        cliffEp: `마지막 순간 직후에 무슨 일이 벌어질까요? ${nextEpNum}화 올라오기 전에 추측을 남겨주세요.`,
        loop: `마지막 문장이 첫 단어와 자연스럽게 이어지도록 만들었어요. 몇 번째 반복에서 눈치채셨나요?`,
        question: `왜 끝부분에 이런 기묘한 일이 벌어졌을까요? 여러분의 해석을 댓글로 들려주세요.`,
        finale: `시리즈가 완결되었습니다. 가장 의외였던 장면은 어디였나요?`,
        fallback: `오늘 이야기에서 가장 놀라웠던 부분은 무엇인가요? 댓글로 의견을 남겨주세요.`,
        leadFallback: `${subj} 뒤에 숨겨진 진짜 이야기.`,
        nicheTag: ctx.isLongform ? '#심층해설' : (ctx.isEpisodic ? '#스토리시리즈' : '#지식'),
        formatTag: spec.ratio === '9:16' ? '#쇼츠' : '#모션그래픽'
      },
      'tr-TR': {
        debate: `${subj} konusunda sence A tarafı mı haklı B tarafı mı? Seçimini ve nedenini aşağıya yaz.`,
        relatable: `Dürüst olalım, bunu en çok yaşayan kim? Aklına ilk gelen arkadaşını etiketle.`,
        correction: `Son saniyelerde gözden kaçan küçük bir ayrıntı var. Kaçıncı saniyede fark ettin?`,
        saveShare: `Unutmamak için şimdi kaydet ve bunu bilmesi gereken bir yakınınla paylaş.`,
        cliffLong: `Sence bu andan sonra hikayedeki en büyük kırılma ne olacak? Bitirmeden tahminini yaz.`,
        cliffEp: `Son sahneden hemen sonra sence ne yaşandı? ${nextEpNum}. bölüm gelmeden tahminini bırak.`,
        loop: `Son cümle doğrudan ilk kelimeye bağlanıyor. Kaçıncı tekrarda fark ettin?`,
        question: `Sence bu garip detayın arkasındaki gerçek sebep ne? En mantıklı teorini yoruma yaz.`,
        finale: `Seri burada tamamlandı. Seni en çok şaşırtan kısım hangisiydi?`,
        fallback: `Bu hikayede ilk kez duyduğun veya seni en çok şaşırtan detay hangisiydi? Yorumda buluşalım.`,
        leadFallback: `${subj} hakkındaki şaşırtıcı detay.`,
        nicheTag: ctx.isLongform ? '#detaylıanlatım' : (ctx.isEpisodic ? '#devamıgelecek' : '#ilginçbilgiler'),
        formatTag: spec.ratio === '9:16' ? '#shorts' : '#animasyon'
      },
      'ar-SA': {
        debate: `هل تميل للرأي الأول أم الثاني في ${subj}؟ اكتب اختيارك وسببه في التعليقات.`,
        relatable: `بصراحة، كم مرة مررت بهذا الموقف؟ اذكر صديقك الذي يطابقه هذا المشهد تماماً.`,
        correction: `هناك تفصيل دقيق مخفي في الثواني الأخيرة، في أي ثانية لاحظته؟`,
        saveShare: `احفظ هذه الخلاصة حتى لا تضيع منك، وشاركها مع من يحتاج إليها الآن.`,
        cliffLong: `ما المفاجأة التي تتوقع حدوثها بعد هذه اللحظة؟ اكتب توقعك قبل نهاية المقطع.`,
        cliffEp: `ماذا تتوقع أن يحدث مباشرة بعد اللحظة الأخيرة؟ شاركنا توقعك قبل الحلقة ${nextEpNum}.`,
        loop: `لاحظ أن الجملة الأخيرة تتصل مباشرة بأول كلمة في البداية، من أي دورة انتبهت لها؟`,
        question: `لماذا حدث هذا التفصيل الغريب في النهاية برأيك؟ اكتب أقرب تفسير منطقي تراه.`,
        finale: `انتهت السلسلة هنا، ما أكثر جزء فاجأك في ${subj}؟`,
        fallback: `ما أكثر تفصيل لفت انتباهك في ${subj}؟ شاركنا رأيك في التعليقات.`,
        leadFallback: `القصة الحقيقية وراء ${subj}.`,
        nicheTag: ctx.isLongform ? '#قصة_كاملة' : (ctx.isEpisodic ? '#سلسلة_قصص' : '#معلومات'),
        formatTag: spec.ratio === '9:16' ? '#شورتس' : '#موشن_جرافيك'
      },
      'es-ES': {
        debate: `¿Equipo A o Equipo B en este caso? Deja tu postura y el porqué aquí abajo.`,
        relatable: `Seamos sinceros, ¿a quién le pasa esto todo el tiempo? Etiqueta a esa persona.`,
        correction: `Hay un detalle escondido casi al final del video. ¿En qué segundo lo viste?`,
        saveShare: `Guarda este resumen para no olvidarlo y envíaselo a alguien que lo necesite hoy.`,
        cliffLong: `¿Qué giro crees que cambia todo después de este punto? Escribe tu teoría antes de terminar.`,
        cliffEp: `¿Qué pasa justo después de esa última escena? Deja tu apuesta antes de la Parte ${nextEpNum}.`,
        loop: `Fíjate cómo la última frase conecta directo con la primera palabra. ¿En qué vuelta lo notaste?`,
        question: `¿Por qué crees que ocurrió ese dato tan extraño al final? Deja tu mejor teoría abajo.`,
        finale: `Con esto cerramos la serie. ¿Qué parte te sorprendió más de todo?`,
        fallback: `¿Qué parte de esta historia te sorprendió más? Cuéntanos tu punto de vista abajo.`,
        leadFallback: `Lo que no sabías sobre ${subj}.`,
        nicheTag: ctx.isLongform ? '#historia' : (ctx.isEpisodic ? '#serie' : '#curiosidades'),
        formatTag: spec.ratio === '9:16' ? '#shorts' : '#explicacion'
      },
      'de-DE': {
        debate: `Team A oder Team B bei diesem Fall? Schreib deine Entscheidung und deinen Grund unten rein.`,
        relatable: `Mal ehrlich, wem passiert das ständig? Markiere die Person, die sofort dazu passt.`,
        correction: `Am Ende versteckt sich ein kleines Detail. Bei welcher Sekunde hast du es bemerkt?`,
        saveShare: `Speichere dir diese Zusammenfassung kurz ab und schick sie jemandem, dem sie hilft.`,
        cliffLong: `Welche Wendung erwartet uns gleich nach diesem Moment? Schreib deine Vermutung vor dem Ende.`,
        cliffEp: `Was passiert direkt nach dieser letzten Sekunde? Schreib deinen Tipp vor Teil ${nextEpNum}.`,
        loop: `Achte auf den letzten Satz, er geht nahtlos ins erste Wort über. Nach wie vielen Durchläufen gemerkt?`,
        question: `Warum passiert genau dieser seltsame Effekt am Schluss? Schreib deine beste Theorie unten rein.`,
        finale: `Damit endet die Reihe. Welcher Moment hat dich am meisten überrascht?`,
        fallback: `Welcher Punkt hat dich an dieser Geschichte am meisten überrascht? Schreib es in die Kommentare.`,
        leadFallback: `Was wirklich hinter ${subj} steckt.`,
        nicheTag: ctx.isLongform ? '#hintergrund' : (ctx.isEpisodic ? '#fortsetzung' : '#fakten'),
        formatTag: spec.ratio === '9:16' ? '#shorts' : '#erklaervideo'
      },
      'fr-FR': {
        debate: `Camp A ou Camp B sur ce sujet ? Dis-nous ton choix et pourquoi juste en dessous.`,
        relatable: `Soyons honnêtes, à qui cela arrive tout le temps ? Identifie la personne concernée.`,
        correction: `Un détail caché se glisse dans les dernières secondes. À quelle seconde l'as-tu repéré ?`,
        saveShare: `Enregistre ce récap pour ne rien oublier et envoie-le à quelqu'un qui en a besoin.`,
        cliffLong: `Quel rebondissement va tout changer après ce moment ? Donne ton pronostic avant la fin.`,
        cliffEp: `Que se passe-t-il juste après cette dernière image ? Laisse ta théorie avant la Partie ${nextEpNum}.`,
        loop: `Écoute bien la dernière phrase, elle enchaîne pile sur le premier mot. Tu l'as repéré à quel tour ?`,
        question: `Comment expliques-tu ce détail étrange à la fin ? Partage ta théorie la plus logique.`,
        finale: `C'est la fin de cette série. Quel passage t'a le plus pris par surprise ?`,
        fallback: `Quel détail de cette histoire t'a le plus étonné ? Donne ton avis en commentaire.`,
        leadFallback: `La vraie histoire derrière ${subj}.`,
        nicheTag: ctx.isLongform ? '#analyse' : (ctx.isEpisodic ? '#suite' : '#lecondujour'),
        formatTag: spec.ratio === '9:16' ? '#shorts' : '#animation'
      },
      'zh-CN': {
        debate: `关于${subj}，你站A方还是B方？在评论区写下你的选择和理由。`,
        relatable: `老实说，谁最常遇到这种情况？把第一个想到的朋友艾特出来吧。`,
        correction: `视频最后其实藏了一个容易被忽略的细节，你在第几秒发现了？`,
        saveShare: `先把这份要点收藏起来，顺手发给最需要看到的朋友。`,
        cliffLong: `你觉得接下来会出现什么关键转折？看完前先把预测留在评论区。`,
        cliffEp: `最后一秒之后究竟发生了什么？赶在第${nextEpNum}集前写下你的猜测。`,
        loop: `留意最后一句话，它刚好无缝接回开头的第一个字，你第几遍才听出来？`,
        question: `为什么结尾会出现这个反常的现象？写下你认为最合理的解释。`,
        finale: `全系列完结，哪一个瞬间最让你意想不到？`,
        fallback: `这段内容里哪个细节最让你意外？欢迎在评论区聊聊你的看法。`,
        leadFallback: `${subj}背后的真实细节。`,
        nicheTag: ctx.isLongform ? '#深度解析' : (ctx.isEpisodic ? '#未完待续' : '#冷知识'),
        formatTag: spec.ratio === '9:16' ? '#短视频' : '#动画科普'
      },
      'hi-IN': {
        debate: `${subj} के इस मामले में आप टीम A के साथ हैं या टीम B के? वजह के साथ कमेंट में लिखें।`,
        relatable: `सच बताना, किसके साथ यह बार-बार होता है? अपने उस दोस्त को टैग करो।`,
        correction: `आखिरी सेकंड में एक छुपा हुआ सुराग है, आपने किस सेकंड पर पकड़ा?`,
        saveShare: `इसे अभी सेव कर लें ताकि भूलें नहीं, और किसी ज़रूरतमंद दोस्त को भेज दें।`,
        cliffLong: `इस मोड़ के बाद आगे क्या बड़ा बदलाव आने वाला है? पूरा देखने से पहले अपना अंदाज़ा लिखें।`,
        cliffEp: `आखिरी पल के ठीक बाद क्या हुआ होगा? भाग ${nextEpNum} से पहले अपनी थ्योरी बताएं।`,
        loop: `ध्यान से सुनो, आखिरी वाक्य सीधे पहले शब्द से जुड़ता है। आपने किस राउंड में पकड़ा?`,
        question: `आखिर में यह अजीब बात क्यों हुई? अपनी सबसे सटीक थ्योरी नीचे लिखें।`,
        finale: `यह सीरीज़ यहीं पूरी होती है। कौन-सा मोड़ आपको सबसे ज़्यादा चौंका गया?`,
        fallback: `इस कहानी का कौन-सा हिस्सा आपको सबसे नया लगा? अपनी राय कमेंट में लिखें।`,
        leadFallback: `${subj} के पीछे की असली बात।`,
        nicheTag: ctx.isLongform ? '#गहराईसे' : (ctx.isEpisodic ? '#आगेदेखें' : '#रोचकतथ्य'),
        formatTag: spec.ratio === '9:16' ? '#shorts' : '#explainer'
      }
    };

    const t = localizedMap[langObj.code] || localizedMap['en-US'];
    const pinnedByTrigger = {
      'comment-debate': t.debate,
      'relatable-tag': t.relatable,
      'correction-gap': t.correction,
      'save-share': t.saveShare,
      'cliffhanger': ctx.isLongform ? t.cliffLong : t.cliffEp,
      'seamless-loop': t.loop,
      'open-question': t.question
    };
    const pinnedComment = pinnedByTrigger[triggerKey] || (ctx.isFinale ? t.finale : t.fallback);

    const epPrefix = ctx.isMultiPart ? `${ctx.seriesTitle || subj} (${ctx.episodeLabel}): ` : '';
    const captionLead = firstSentence || t.leadFallback;
    const stopTag = new Set(['yang', 'dan', 'atau', 'dari', 'pada', 'untuk', 'dengan', 'dalam', 'akan', 'bisa', 'jadi', 'karena', 'kalau', 'saat', 'ini', 'itu', 'kenapa', 'bagaimana', 'apa', 'jika', 'episode', 'babak', 'seri', 'the', 'and', 'for', 'with', 'this', 'that', 'from', 'into', 'about', 'what', 'when', 'where', 'which']);
    const topicWords = extractKeywordsMultilingual(subj, stopTag, langObj)
      .map(w => `#${w}`);
    const tags = [...new Set([
      ...topicWords,
      t.nicheTag,
      t.formatTag
    ])];

    return [
      `Pinned Comment: ${pinnedComment}`,
      `Caption Upload: ${epPrefix}${captionLead} ${tags.join(' ')}`
    ].join('\n');
  }

  function getVoiceDeliveryStyle(id) {
    return VOICE_DELIVERY_STYLES.find(item => item.id === id) || VOICE_DELIVERY_STYLES[0];
  }

  function resolveEffectiveVoiceStyle(options = {}) {
    const selected = getVoiceDeliveryStyle(options.voiceStyle);
    const formula = getScriptFormula(options.scriptFormula);
    let baseStyle = selected;
    if (selected.id === 'auto') {
      const autoMap = {
        'shorts-curiosity': 'energetic-hook',
        'evolution-ladder': 'energetic-hook',
        'cerita-dunia': 'storyteller-dramatic',
        'apa-yang-terjadi-jika': 'storyteller-dramatic',
        'bagaimana-ditemukan': 'documentary-deep',
        'natural-edukasi': 'warm-educator'
      };
      baseStyle = getVoiceDeliveryStyle(autoMap[formula.id] || 'warm-educator');
    }
    return { selected, baseStyle, formula };
  }

  function buildDefaultVoiceCue(options = {}) {
    const clean = s => String(s || '').replace(/\u2014/g, ', ').replace(/#[0-9a-f]{3,8}\b/gi, '').replace(/\s+/g, ' ').trim();
    const { baseStyle } = resolveEffectiveVoiceStyle(options);
    const ctx = getSeriesContext(options);
    const langSel = getOutputLanguage(options.outputLang);

    const triggerKey = (ctx.mustCliffhanger && ctx.triggerObj.id === 'auto') ? 'cliffhanger' : ctx.triggerObj.id;
    const triggerNuanceMap = {
      'cliffhanger': 'Tahan nada suara sedikit naik dan gantungkan intonasi tepat di kalimat terakhir tanpa kesan selesai.',
      'comment-debate': 'Tekankan dua pilihan kontras dengan ritme tegas di bagian akhir agar terdengar menantang.',
      'relatable-tag': 'Sisipkan senyum suara ringan yang akrab dan sedikit menggoda saat masuk skenario penutup.',
      'correction-gap': 'Beri jeda tipis penuh rasa ingin tahu sebelum melafalkan detail kunci di bagian akhir.',
      'save-share': 'Turunkan sedikit kecepatan bicara saat merangkum intisari penting agar terdengar jelas dan meyakinkan.',
      'seamless-loop': 'Jaga kalimat terakhir mengalir datar tanpa turun nada penuh agar menyambung mulus kembali ke kalimat pembuka.',
      'open-question': 'Akhiri kalimat penutup dengan intonasi bertanya yang menggantung dan memancing rasa penasaran.'
    };
    const triggerNuance = triggerNuanceMap[triggerKey] || '';
    const moodClean = clean(options.mood);
    const moodNuance = /[a-z0-9]{3}/i.test(moodClean) ? `Nuansa suara selaras suasana: ${moodClean}.` : '';

    return [langSel.voiceCue, baseStyle.cue, triggerNuance, moodNuance].filter(Boolean).join(' ');
  }

  function buildVoiceDeliveryPrompt(scriptText, options = {}) {
    const cleanScript = String(scriptText || '').replace(/\u2014/g, ', ').trim();
    if (!cleanScript) return '';
    const { selected, baseStyle } = resolveEffectiveVoiceStyle(options);
    const ctx = getSeriesContext(options);
    const langSel = getOutputLanguage(options.outputLang);
    const langObj = resolveOutputLanguage(options.outputLang, cleanScript);
    const styleIdentity = selected.id === 'auto'
      ? `${baseStyle.label} (otomatis selaras pola naskah)`
      : baseStyle.label;
    const customCue = String(options.voiceCue || '').replace(/\u2014/g, ', ').replace(/\s+/g, ' ').trim();
    const actingCue = customCue || buildDefaultVoiceCue(options);
    const nativeLangLine = langSel.code !== 'auto'
      ? `- Bahasa & Pelafalan Penutur Asli: ${langObj.nativeName} (${langObj.code} - ${langObj.countryContext}). Wajib gunakan native accent, authentic cadence, natural breathing pauses, dan local conversational inflection layaknya penutur asli negara tujuan.`
      : `- Bahasa & Pelafalan Penutur Asli: Sesuai bahasa naskah (${langObj.nativeName}, ${langObj.code}). Gunakan native accent, authentic cadence, natural breathing pauses, dan local conversational inflection secara alami layaknya penutur asli.`;

    return [
      `Instruksi pengarah vokal profesional (HANYA sebagai arahan akting, DILARANG KERAS dibacakan ke dalam audio):`,
      nativeLangLine,
      `- Gaya pengucapan aktif: ${styleIdentity}`,
      `- Arahan akting & intonasi: ${actingCue}`,
      `- Penyutradaraan vokal 4 babak: (1) Hook pembuka bertenaga dan tajam pada kalimat pertama; (2) Eskalasi rasa penasaran secara bertahap di tengah cerita; (3) Jeda mikro dramatis (0.25-0.40 detik) tepat sebelum fakta pembalik/twist; (4) Intonasi penutup presisi selaras pemicu interaksi (${ctx.effectiveTriggerLabel}).`,
      `- Dinamika napas: beri jeda singkat di koma, jeda napas jelas (>= 0.8 detik) di setiap baris kosong antar paragraf, dan ubah tekanan suara mengikuti emosi kalimat tanpa terdengar seperti mesin atau terjemahan.`,
      `- Aturan mutlak: HANYA ucapkan teks di bawah label "NASKAH:" kata demi kata persis dalam bahasa naskah tersebut tanpa menerjemahkan, tanpa menambah, tanpa mengurangi, dan DILARANG KERAS membacakan satu kata pun dari instruksi pengarah vokal di atas ke dalam audio.`,
      ``,
      `NASKAH:`,
      cleanScript
    ].join('\n');
  }

  function setStatus(el, msg, kind = '') {
    if (!el) return;
    el.textContent = msg;
    if (kind) el.dataset.state = kind;
    else el.removeAttribute('data-state');
  }

  function fmtNum(n) {
    return (Number(n) || 0).toLocaleString('id-ID');
  }

  async function copyText(text, statusEl, okLabel) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        throw new Error('Clipboard fallback');
      }
      setStatus(statusEl, okLabel, 'ok');
    } catch (_) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        setStatus(statusEl, okLabel, 'ok');
      } catch (_err) {
        setStatus(statusEl, 'Gagal menyalin otomatis. Silakan blok teks secara manual.', 'err');
      }
      ta.remove();
    }
  }

  /* Multi-API Key Vault + single migration from legacy bm_gemini_api_key */
  function makeKeyId() {
    const r = Math.floor((Date.now() % 100000)).toString(36);
    return `k_${Date.now().toString(36)}_${r}`;
  }

  function normalizeStore(parsed) {
    const store = {
      autoFailover: parsed && parsed.autoFailover !== undefined ? Boolean(parsed.autoFailover) : true,
      keys: Array.isArray(parsed && parsed.keys) ? parsed.keys.filter(k => k && k.key).map((k, idx) => ({
        id: String(k.id || `k_${idx}`),
        label: String(k.label || `Key ${idx + 1}`).trim() || `Key ${idx + 1}`,
        key: String(k.key).trim(),
        active: Boolean(k.active),
        rateLimitedUntil: Number(k.rateLimitedUntil) || 0,
        lastError: String(k.lastError || ''),
        addedAt: Number(k.addedAt) || Date.now()
      })) : []
    };
    if (store.keys.length && !store.keys.some(k => k.active)) {
      store.keys[0].active = true;
    }
    return store;
  }

  function getKeyStore() {
    const raw = safeStorageGet('local', KEYS.keyVault);
    let parsed = null;
    if (raw) {
      try { parsed = JSON.parse(raw); } catch (_) {}
    }
    const store = normalizeStore(parsed);

    const legacy = (safeStorageGet('local', KEYS.legacyApiKey) || '').trim();
    if (legacy && !store.keys.length) {
      store.keys.push({
        id: 'k_migrated',
        label: 'Key Utama',
        key: legacy,
        active: true,
        rateLimitedUntil: 0,
        lastError: '',
        addedAt: Date.now()
      });
      safeStorageSet('local', KEYS.keyVault, JSON.stringify(store));
      safeStorageRemove('local', KEYS.legacyApiKey);
    } else if (legacy && store.keys.length) {
      safeStorageRemove('local', KEYS.legacyApiKey);
    }
    return store;
  }

  function saveKeyStore(store) {
    const normalized = normalizeStore(store);
    safeStorageSet('local', KEYS.keyVault, JSON.stringify(normalized));
    emitSettingsChanged({ kind: 'keys' });
    return normalized;
  }

  function getActiveKeyEntry(storeArg) {
    const store = storeArg || getKeyStore();
    return store.keys.find(k => k.active) || store.keys[0] || null;
  }

  function hasUsableKey() {
    return getKeyStore().keys.length > 0;
  }

  function getApiKey() {
    const active = getActiveKeyEntry();
    return active ? active.key : '';
  }

  function addApiKey(label, rawKey) {
    const cleanKey = String(rawKey || '').trim();
    if (!cleanKey) throw new Error('Masukkan nilai Gemini API Key terlebih dahulu.');
    const store = getKeyStore();
    const cleanLabel = String(label || '').trim() || `Key ${store.keys.length + 1}`;
    const existing = store.keys.find(k => k.key === cleanKey);
    if (existing) {
      existing.label = cleanLabel;
      existing.rateLimitedUntil = 0;
      existing.lastError = '';
      store.keys.forEach(k => { k.active = k.id === existing.id; });
      return saveKeyStore(store);
    }
    store.keys.forEach(k => { k.active = false; });
    store.keys.push({
      id: makeKeyId(),
      label: cleanLabel,
      key: cleanKey,
      active: true,
      rateLimitedUntil: 0,
      lastError: '',
      addedAt: Date.now()
    });
    return saveKeyStore(store);
  }

  function setApiKey(rawKey, label = 'Key Utama') {
    const cleanKey = String(rawKey || '').trim();
    if (!cleanKey) {
      clearApiKey();
      return false;
    }
    addApiKey(label, cleanKey);
    return true;
  }

  function setActiveKey(id) {
    const store = getKeyStore();
    const target = store.keys.find(k => k.id === id);
    if (!target) return store;
    store.keys.forEach(k => {
      k.active = k.id === id;
      if (k.id === id) {
        k.rateLimitedUntil = 0;
        k.lastError = '';
      }
    });
    return saveKeyStore(store);
  }

  function removeApiKey(id) {
    const store = getKeyStore();
    store.keys = store.keys.filter(k => k.id !== id);
    if (store.keys.length && !store.keys.some(k => k.active)) {
      store.keys[0].active = true;
    }
    return saveKeyStore(store);
  }

  function clearApiKey() {
    safeStorageRemove('local', KEYS.legacyApiKey);
    saveKeyStore({ autoFailover: getKeyStore().autoFailover, keys: [] });
  }

  function setAutoFailover(enabled) {
    const store = getKeyStore();
    store.autoFailover = Boolean(enabled);
    return saveKeyStore(store);
  }

  function maskApiKey(rawKey) {
    const s = String(rawKey || '').trim();
    if (s.length <= 4) return '****';
    return '********' + s.slice(-4);
  }

  function getModelPrefs() {
    const fallback = {
      script: DEFAULT_MODELS.script,
      tts: DEFAULT_MODELS.tts,
      code: DEFAULT_MODELS.code,
      image: DEFAULT_MODELS.image,
      models: [],
      imageModels: []
    };
    const raw = safeStorageGet('local', KEYS.modelPrefs);
    if (!raw) return fallback;
    try {
      const parsed = JSON.parse(raw);
      return {
        ...fallback,
        ...parsed,
        models: Array.isArray(parsed.models) ? parsed.models : [],
        imageModels: Array.isArray(parsed.imageModels) ? parsed.imageModels : []
      };
    } catch (_) {
      return fallback;
    }
  }

  function saveModelPrefs(patch) {
    const next = { ...getModelPrefs(), ...patch };
    safeStorageSet('local', KEYS.modelPrefs, JSON.stringify(next));
    emitSettingsChanged({ kind: 'models' });
    return next;
  }

  /* Token ledger tracking real usageMetadata per 1 hour & rolling 7 days */
  function getTokenLedger(now = Date.now()) {
    const cutoff = now - WEEK_MS;
    const raw = safeStorageGet('local', KEYS.tokenLedger);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      const list = Array.isArray(parsed.entries) ? parsed.entries : (Array.isArray(parsed) ? parsed : []);
      const pruned = list.filter(e => e && Number(e.ts) >= cutoff);
      if (pruned.length !== list.length) {
        safeStorageSet('local', KEYS.tokenLedger, JSON.stringify({ entries: pruned }));
      }
      return pruned;
    } catch (_) {
      return [];
    }
  }

  function recordTokenUsage({ keyId = 'direct', keyLabel = 'Key Aktif', model = '', stage = 'gen', usageMetadata, ts }) {
    if (!usageMetadata || typeof usageMetadata !== 'object') return null;
    const now = Number(ts) || Date.now();
    const promptTokens = Math.max(0, Number(usageMetadata.promptTokenCount) || 0);
    const candTokens = Math.max(0, Number(usageMetadata.candidatesTokenCount) || 0);
    const thoughtTokens = Math.max(0, Number(usageMetadata.thoughtsTokenCount) || 0);
    const rawTotal = Math.max(0, Number(usageMetadata.totalTokenCount) || 0);
    const outputTokens = candTokens + thoughtTokens > 0
      ? candTokens + thoughtTokens
      : Math.max(0, rawTotal - promptTokens);
    const totalTokens = rawTotal || (promptTokens + outputTokens);

    const entry = {
      ts: now,
      keyId: String(keyId || 'direct'),
      keyLabel: String(keyLabel || 'Key Aktif'),
      model: String(model || ''),
      stage: String(stage || 'gen'),
      promptTokens,
      outputTokens,
      totalTokens
    };

    const entries = getTokenLedger(now);
    entries.push(entry);
    safeStorageSet('local', KEYS.tokenLedger, JSON.stringify({ entries }));
    emitSettingsChanged({ kind: 'tokens' });
    return entry;
  }

  function getTokenStats(now = Date.now()) {
    const entries = getTokenLedger(now);
    const hourCutoff = now - HOUR_MS;
    const hour = { requests: 0, promptTokens: 0, outputTokens: 0, totalTokens: 0 };
    const week = { requests: 0, promptTokens: 0, outputTokens: 0, totalTokens: 0 };
    const byKeyMap = new Map();

    for (const e of entries) {
      const p = Math.max(0, Number(e.promptTokens) || 0);
      const o = Math.max(0, Number(e.outputTokens) || 0);
      const t = Math.max(0, Number(e.totalTokens) || (p + o));

      week.requests += 1;
      week.promptTokens += p;
      week.outputTokens += o;
      week.totalTokens += t;

      if (Number(e.ts) >= hourCutoff) {
        hour.requests += 1;
        hour.promptTokens += p;
        hour.outputTokens += o;
        hour.totalTokens += t;
      }

      const kGroupId = e.keyId || e.keyLabel || 'unknown';
      const cur = byKeyMap.get(kGroupId) || {
        keyId: kGroupId,
        keyLabel: e.keyLabel || 'Key',
        requests: 0,
        promptTokens: 0,
        outputTokens: 0,
        totalTokens: 0
      };
      cur.requests += 1;
      cur.promptTokens += p;
      cur.outputTokens += o;
      cur.totalTokens += t;
      byKeyMap.set(kGroupId, cur);
    }

    const byKey = [...byKeyMap.values()].sort((a, b) => b.totalTokens - a.totalTokens);
    return { hour, week, byKey };
  }

  function resetTokenLedger() {
    safeStorageRemove('local', KEYS.tokenLedger);
    emitSettingsChanged({ kind: 'tokens' });
  }

  /* Cross-page lightweight state (sessionStorage + localStorage fallback for file://) */
  function getProjectState() {
    const raw = safeStorageGet('session', KEYS.projectState) || safeStorageGet('local', KEYS.projectState);
    if (!raw) return { ...DEFAULT_PROJECT };
    try {
      const merged = { ...DEFAULT_PROJECT, ...JSON.parse(raw) };
      merged.voiceName = getVoice(merged.voiceName).id;
      return merged;
    } catch (_) {
      return { ...DEFAULT_PROJECT };
    }
  }

  function saveProjectState(patch) {
    const next = { ...getProjectState(), ...patch };
    next.voiceName = getVoice(next.voiceName).id;
    const serialized = JSON.stringify(next);
    safeStorageSet('session', KEYS.projectState, serialized);
    safeStorageSet('local', KEYS.projectState, serialized);
    return next;
  }

  /* GitHub Cloud Render configuration (localStorage only) and active tracker session */
  function normalizeGithubRepo(raw) {
    let s = String(raw || '').trim();
    if (!s) return DEFAULT_GITHUB_REPO;
    s = s
      .replace(/^https?:\/\/(?:www\.)?github\.com\//i, '')
      .replace(/^git@github\.com:/i, '')
      .replace(/^\/+|\/+$/g, '');
    const parts = s.split('/').filter(Boolean);
    if (parts.length < 2) {
      throw new Error('Format repositori tidak valid. Gunakan format owner/repo, contoh: bmtbimfain-tech/bang-motion.');
    }
    const owner = parts[0].trim();
    const repo = parts[1].replace(/\.git$/i, '').trim();
    const validSeg = /^[A-Za-z0-9_.-]+$/;
    if (!validSeg.test(owner) || !validSeg.test(repo) || owner === '.' || owner === '..' || repo === '.' || repo === '..') {
      throw new Error('Nama owner atau repositori GitHub mengandung karakter tidak valid.');
    }
    return `${owner}/${repo}`;
  }

  function getGithubConfig() {
    const token = (safeStorageGet('local', KEYS.githubToken) || '').trim();
    const rawRepo = (safeStorageGet('local', KEYS.githubRepo) || '').trim();
    let repo = DEFAULT_GITHUB_REPO;
    if (rawRepo) {
      try { repo = normalizeGithubRepo(rawRepo); } catch (_) { repo = DEFAULT_GITHUB_REPO; }
    }
    const rawFps = (safeStorageGet('local', KEYS.githubFps) || '').trim();
    const fps = rawFps === '30' ? '30' : DEFAULT_GITHUB_FPS;
    return { token, repo, fps, hasToken: Boolean(token) };
  }

  function saveGithubConfig({ token, repo, fps } = {}) {
    const cur = getGithubConfig();
    const cleanRepo = repo !== undefined ? normalizeGithubRepo(repo) : cur.repo;
    const nextFps = fps !== undefined ? (String(fps) === '30' ? '30' : '60') : cur.fps;
    if (token !== undefined) {
      const cleanToken = String(token).trim();
      if (cleanToken) safeStorageSet('local', KEYS.githubToken, cleanToken);
      else safeStorageRemove('local', KEYS.githubToken);
    }
    safeStorageSet('local', KEYS.githubRepo, cleanRepo);
    safeStorageSet('local', KEYS.githubFps, nextFps);
    emitSettingsChanged({ kind: 'github' });
    return getGithubConfig();
  }

  function clearGithubToken() {
    safeStorageRemove('local', KEYS.githubToken);
    emitSettingsChanged({ kind: 'github' });
    return getGithubConfig();
  }

  function getCloudRenderSession() {
    const raw = safeStorageGet('session', KEYS.cloudTracker);
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  function saveCloudRenderSession(session) {
    if (!session || typeof session !== 'object') {
      safeStorageRemove('session', KEYS.cloudTracker);
      return null;
    }
    safeStorageSet('session', KEYS.cloudTracker, JSON.stringify(session));
    return session;
  }

  function clearCloudRenderSession() {
    safeStorageRemove('session', KEYS.cloudTracker);
  }

  /* IndexedDB storage for large payloads (WAV Data URLs & generated HTML) */
  function openDb() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      try {
        const req = indexedDB.open('bm_studio_db', 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains('payloads')) {
            db.createObjectStore('payloads', { keyPath: 'id' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error || new Error('IndexedDB open error'));
      } catch (err) {
        reject(err);
      }
    });
  }

  async function putPayload(id, data) {
    const record = { id, ...data, updatedAt: Date.now() };
    memoryFallback.set(id, record);
    try {
      const db = await openDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction('payloads', 'readwrite');
        tx.objectStore('payloads').put(record);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error || new Error('IndexedDB write error'));
      });
      db.close();
      return true;
    } catch (_) {
      const serialized = JSON.stringify(record);
      return safeStorageSet('session', KEYS.payloadPrefix + id, serialized) ||
        safeStorageSet('local', KEYS.payloadPrefix + id, serialized);
    }
  }

  async function getPayload(id) {
    try {
      const db = await openDb();
      const res = await new Promise((resolve, reject) => {
        const tx = db.transaction('payloads', 'readonly');
        const req = tx.objectStore('payloads').get(id);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error || new Error('IndexedDB read error'));
      });
      db.close();
      if (res) return res;
    } catch (_) {}
    const raw = safeStorageGet('session', KEYS.payloadPrefix + id) || safeStorageGet('local', KEYS.payloadPrefix + id);
    if (raw) {
      try { return JSON.parse(raw); } catch (_) {}
    }
    return memoryFallback.get(id) || null;
  }

  async function deletePayload(id) {
    memoryFallback.delete(id);
    safeStorageRemove('session', KEYS.payloadPrefix + id);
    safeStorageRemove('local', KEYS.payloadPrefix + id);
    try {
      const db = await openDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction('payloads', 'readwrite');
        tx.objectStore('payloads').delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      db.close();
    } catch (_) {}
  }

  function emitStudioEvent(name, detail = {}) {
    try {
      if (typeof CustomEvent === 'function' && document && document.dispatchEvent) {
        document.dispatchEvent(new CustomEvent(name, { detail }));
      }
    } catch (_) {}
  }

  function clearStorageByPrefix(storeName, prefix) {
    try {
      const store = storeName === 'local' ? global.localStorage : global.sessionStorage;
      if (!store || typeof store.length !== 'number') return;
      const toRemove = [];
      for (let i = 0; i < store.length; i++) {
        const key = store.key(i);
        if (key && key.startsWith(prefix)) toRemove.push(key);
      }
      toRemove.forEach(key => store.removeItem(key));
    } catch (_) {}
  }

  async function clearIndexedDbPayloads() {
    try {
      const db = await openDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction('payloads', 'readwrite');
        tx.objectStore('payloads').clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error || new Error('IndexedDB clear error'));
      });
      db.close();
      return true;
    } catch (_) {
      await Promise.all([
        deletePayload('vo_audio'),
        deletePayload('vo_wav'),
        deletePayload('sandbox_html'),
        deletePayload('stickman_assets')
      ]);
      return false;
    }
  }

  // Clear active project state while preserving API keys, GitHub credentials, model prefs, theme, and style presets.
  async function resetActiveWorkspace() {
    memoryFallback.clear();
    safeStorageRemove('session', KEYS.projectState);
    safeStorageRemove('local', KEYS.projectState);
    clearCloudRenderSession();
    ['vo_audio', 'vo_wav', 'sandbox_html', 'stickman_assets'].forEach(id => {
      safeStorageRemove('session', KEYS.payloadPrefix + id);
      safeStorageRemove('local', KEYS.payloadPrefix + id);
    });
    clearStorageByPrefix('session', KEYS.payloadPrefix);
    clearStorageByPrefix('local', KEYS.payloadPrefix);
    await clearIndexedDbPayloads();
    const freshState = getProjectState();
    emitStudioEvent('bm:workspace-reset', { state: freshState });
    return freshState;
  }

  function normalizeStylePreset(raw, idx = 0) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const starter = getStarter(src.starterId);
    const ratio = src.ratio === '9:16'
      ? '9:16'
      : (src.ratio === '16:9' ? '16:9' : (['canvas', 'stickman', 'paper-diorama', 'captions-gs', 'cartoon-story', 'animated-shorts'].includes(starter.id) ? '9:16' : '16:9'));
    const moodRaw = src.moodColor !== undefined ? src.moodColor : (src.mood || '');
    return {
      id: String(src.id || `sp_${idx + 1}`),
      name: String(src.name || '').trim().replace(/\u2014/g, '-'),
      starterId: starter.id,
      ratio,
      moodColor: String(moodRaw || '').trim().replace(/\u2014/g, '-'),
      styleDir: getStyleDir(src.styleDir).id,
      concept: getSceneConcept(src.concept).id,
      stickmanStyle: getStickmanStyle(src.stickmanStyle).id,
      paperDioramaStyle: getPaperDioramaStyle(src.paperDioramaStyle).id,
      captionsGsStyle: getCaptionsGsStyle(src.captionsGsStyle).id,
      cartoonStoryStyle: getCartoonStoryStyle(src.cartoonStoryStyle).id,
      animatedShortsStyle: getAnimatedShortsStyle(src.animatedShortsStyle).id,
      captionStyle: getCaptionDisplayStyle(src.captionStyle).id,
      voiceName: src.voiceName ? getVoice(src.voiceName).id : ''
    };
  }

  function getStylePresets() {
    const raw = safeStorageGet('local', KEYS.stylePresets);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .map((item, idx) => normalizeStylePreset(item, idx))
        .filter(item => Boolean(item.name));
    } catch (_) {
      return [];
    }
  }

  function saveStylePresetsList(list) {
    safeStorageSet('local', KEYS.stylePresets, JSON.stringify(list));
  }

  function saveStylePreset(name, config = {}) {
    const cleanName = String(name || '').trim().replace(/\u2014/g, '-');
    if (!cleanName) {
      throw new Error('Masukkan nama preset terlebih dahulu, mis. Edukasi Pagi.');
    }
    const curState = getProjectState();
    const list = getStylePresets();
    const mergedCfg = {
      starterId: config.starterId || curState.starterId,
      ratio: config.ratio || curState.ratio,
      moodColor: config.moodColor !== undefined ? config.moodColor : (config.mood !== undefined ? config.mood : curState.mood),
      styleDir: config.styleDir || curState.styleDir,
      concept: config.concept || curState.concept,
      stickmanStyle: config.stickmanStyle || curState.stickmanStyle,
      paperDioramaStyle: config.paperDioramaStyle || curState.paperDioramaStyle,
      captionsGsStyle: config.captionsGsStyle || curState.captionsGsStyle,
      cartoonStoryStyle: config.cartoonStoryStyle || curState.cartoonStoryStyle,
      animatedShortsStyle: config.animatedShortsStyle || curState.animatedShortsStyle,
      captionStyle: config.captionStyle || curState.captionStyle,
      voiceName: getVoice(config.voiceName || curState.voiceName).id
    };
    const existingIdx = list.findIndex(item => item.name.toLowerCase() === cleanName.toLowerCase());
    const id = existingIdx !== -1
      ? list[existingIdx].id
      : `sp_${Date.now().toString(36)}_${list.length + 1}`;
    const saved = normalizeStylePreset({ id, name: cleanName, ...mergedCfg }, list.length);
    if (existingIdx !== -1) list.splice(existingIdx, 1);
    list.unshift(saved);
    saveStylePresetsList(list);
    emitStudioEvent('bm:presets-changed', { presets: list, saved });
    return saved;
  }

  function applyStylePreset(id) {
    const preset = getStylePresets().find(item => item.id === id) || null;
    if (!preset) return null;
    const statePatch = {
      starterId: preset.starterId,
      ratio: preset.ratio,
      mood: preset.moodColor,
      styleDir: preset.styleDir,
      concept: preset.concept,
      stickmanStyle: preset.stickmanStyle,
      paperDioramaStyle: preset.paperDioramaStyle,
      captionsGsStyle: preset.captionsGsStyle,
      cartoonStoryStyle: preset.cartoonStoryStyle,
      animatedShortsStyle: preset.animatedShortsStyle || 'AS1',
      captionStyle: preset.captionStyle
    };
    if (preset.voiceName) statePatch.voiceName = getVoice(preset.voiceName).id;
    saveProjectState(statePatch);

    const bfStyle = $('#bfStyle');
    const bfRatio = $('#bfRatio');
    const bfMood = $('#bfMood');
    const bfStyleDir = $('#bfStyleDir');
    const bfConcept = $('#bfConcept');
    const bfStickmanStyle = $('#bfStickmanStyle');
    const bfPaperDioramaStyle = $('#bfPaperDioramaStyle');
    const bfCaptionsGsStyle = $('#bfCaptionsGsStyle');
    const bfCartoonStoryStyle = $('#bfCartoonStoryStyle');
    const bfAnimatedShortsStyle = $('#bfAnimatedShortsStyle');
    const bfCaptionStyle = $('#bfCaptionStyle');
    const bfVoice = $('#bfVoice');
    const voVoice = $('#voVoice');
    if (bfStyle) bfStyle.value = preset.starterId;
    if (bfRatio) bfRatio.value = preset.ratio;
    if (bfMood) bfMood.value = preset.moodColor;
    if (bfStyleDir) bfStyleDir.value = preset.styleDir;
    if (bfConcept) bfConcept.value = preset.concept;
    if (bfStickmanStyle && preset.stickmanStyle) bfStickmanStyle.value = preset.stickmanStyle;
    if (bfPaperDioramaStyle && preset.paperDioramaStyle) bfPaperDioramaStyle.value = preset.paperDioramaStyle;
    if (bfCaptionsGsStyle && preset.captionsGsStyle) bfCaptionsGsStyle.value = preset.captionsGsStyle;
    if (bfCartoonStoryStyle && preset.cartoonStoryStyle) bfCartoonStoryStyle.value = preset.cartoonStoryStyle;
    if (bfAnimatedShortsStyle && preset.animatedShortsStyle) bfAnimatedShortsStyle.value = preset.animatedShortsStyle;
    if (bfCaptionStyle && preset.captionStyle) bfCaptionStyle.value = preset.captionStyle;
    if (preset.voiceName) {
      const resolvedVoice = getVoice(preset.voiceName).id;
      if (bfVoice) bfVoice.value = resolvedVoice;
      if (voVoice) voVoice.value = resolvedVoice;
    }

    const starter = getStarter(preset.starterId);
    const styleDir = getStyleDir(preset.styleDir);
    const statusTarget = $('#studioDashStatus') || $('#bfPresetStatus') || $('#pipelineStatus') || $('#studioNotice');
    if (statusTarget) {
      statusTarget.hidden = false;
      setStatus(
        statusTarget,
        `Preset gaya "${preset.name}" berhasil diterapkan (${starter.num} ${starter.name}, ${styleDir.shortLabel}, ${preset.ratio}).`,
        'ok'
      );
    }
    emitStudioEvent('bm:preset-applied', { preset });
    return preset;
  }

  function deleteStylePreset(id) {
    const next = getStylePresets().filter(item => item.id !== id);
    saveStylePresetsList(next);
    emitStudioEvent('bm:presets-changed', { presets: next, deletedId: id });
    return next;
  }

  /* 44-byte RIFF/WAVE PCM-16 converter + pure DataView decoder fallback */
  function base64ToBytes(b64) {
    const clean = String(b64 || '').replace(/\s+/g, '');
    const bin = atob(clean);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  function bytesToBase64(bytes) {
    const chunk = 8192;
    let out = '';
    for (let i = 0; i < bytes.length; i += chunk) {
      out += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(out);
  }

  function writeAscii(view, offset, str) {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  }

  function buildWavBuffer(pcmBytes, sampleRate, channels = 1) {
    const bitsPerSample = 16;
    const dataLen = pcmBytes.byteLength;
    const byteRate = sampleRate * channels * (bitsPerSample / 8);
    const blockAlign = channels * (bitsPerSample / 8);

    const wavBuffer = new ArrayBuffer(44 + dataLen);
    const view = new DataView(wavBuffer);
    writeAscii(view, 0, 'RIFF');
    view.setUint32(4, 36 + dataLen, true);
    writeAscii(view, 8, 'WAVE');
    writeAscii(view, 12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, channels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, byteRate, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, bitsPerSample, true);
    writeAscii(view, 36, 'data');
    view.setUint32(40, dataLen, true);
    new Uint8Array(wavBuffer, 44).set(pcmBytes);
    return wavBuffer;
  }

  function pcmBase64ToWav(base64Data, mimeType = 'audio/L16;codec=pcm;rate=24000') {
    const pcmBytes = base64ToBytes(base64Data);
    const hasRiffHeader = pcmBytes.length >= 44 &&
      pcmBytes[0] === 0x52 && pcmBytes[1] === 0x49 && pcmBytes[2] === 0x46 && pcmBytes[3] === 0x46;

    if (hasRiffHeader || /audio\/wav/i.test(mimeType)) {
      const dv = new DataView(pcmBytes.buffer, pcmBytes.byteOffset, pcmBytes.byteLength);
      const sr = pcmBytes.length >= 28 ? dv.getUint32(24, true) : 24000;
      return {
        buffer: pcmBytes.buffer.slice(pcmBytes.byteOffset, pcmBytes.byteOffset + pcmBytes.byteLength),
        blob: new Blob([pcmBytes], { type: 'audio/wav' }),
        sampleRate: sr || 24000
      };
    }

    const rateMatch = String(mimeType).match(/rate=(\d+)/i);
    const chMatch = String(mimeType).match(/channels?=(\d+)/i);
    const sampleRate = rateMatch ? Math.max(8000, Number(rateMatch[1])) : 24000;
    const channels = chMatch ? Math.max(1, Number(chMatch[1])) : 1;
    const wavBuffer = buildWavBuffer(pcmBytes, sampleRate, channels);

    return {
      buffer: wavBuffer,
      blob: new Blob([wavBuffer], { type: 'audio/wav' }),
      sampleRate
    };
  }

  function blobToDataUrl(blob) {
    if (typeof FileReader === 'function') {
      return new Promise((resolve, reject) => {
        const fr = new FileReader();
        fr.onload = () => resolve(String(fr.result || ''));
        fr.onerror = () => reject(fr.error || new Error('FileReader failed'));
        fr.readAsDataURL(blob);
      });
    }
    return blob.arrayBuffer().then(buf => {
      const mime = blob.type || 'audio/wav';
      return `data:${mime};base64,${bytesToBase64(new Uint8Array(buf))}`;
    });
  }

  function dataUrlToArrayBuffer(dataUrl) {
    const comma = String(dataUrl || '').indexOf(',');
    if (comma === -1) throw new Error('Format Data URL audio tidak valid');
    const bytes = base64ToBytes(dataUrl.slice(comma + 1));
    return bytes.buffer;
  }

  function dataUrlToBlob(dataUrl, fallbackMime = 'audio/wav') {
    const str = String(dataUrl || '');
    const m = str.match(/^data:([^;,]+);base64,/i);
    const mime = m ? m[1] : fallbackMime;
    return new Blob([dataUrlToArrayBuffer(str)], { type: mime });
  }

  function decodeWavBuffer(arrayBuffer) {
    const dv = new DataView(arrayBuffer);
    if (arrayBuffer.byteLength < 44) throw new Error('WAV header terpotong');
    const tag = (off) => String.fromCharCode(dv.getUint8(off), dv.getUint8(off + 1), dv.getUint8(off + 2), dv.getUint8(off + 3));
    if (tag(0) !== 'RIFF' || tag(8) !== 'WAVE') throw new Error('Bukan berkas RIFF/WAVE');

    let channels = 1;
    let sampleRate = 24000;
    let bitsPerSample = 16;
    let audioFormat = 1;
    let dataOffset = -1;
    let dataSize = 0;

    let pos = 12;
    while (pos + 8 <= arrayBuffer.byteLength) {
      const id = tag(pos);
      const size = dv.getUint32(pos + 4, true);
      if (id === 'fmt ') {
        audioFormat = dv.getUint16(pos + 8, true);
        channels = dv.getUint16(pos + 10, true);
        sampleRate = dv.getUint32(pos + 12, true);
        bitsPerSample = dv.getUint16(pos + 22, true);
      } else if (id === 'data') {
        dataOffset = pos + 8;
        dataSize = Math.min(size, arrayBuffer.byteLength - dataOffset);
        break;
      }
      pos += 8 + size + (size % 2);
    }

    if (dataOffset === -1 || dataSize <= 0) throw new Error('Chunk data WAV tidak ditemukan');
    const bytesPerFrame = Math.max(1, channels * (bitsPerSample / 8));
    const frameCount = Math.floor(dataSize / bytesPerFrame);
    const channelArrays = Array.from({ length: channels }, () => new Float32Array(frameCount));

    let ptr = dataOffset;
    for (let i = 0; i < frameCount; i++) {
      for (let c = 0; c < channels; c++) {
        let sample = 0;
        if (audioFormat === 3 && bitsPerSample === 32) {
          sample = dv.getFloat32(ptr, true);
        } else if (bitsPerSample === 16) {
          sample = dv.getInt16(ptr, true) / 32768;
        } else if (bitsPerSample === 8) {
          sample = (dv.getUint8(ptr) - 128) / 128;
        }
        channelArrays[c][i] = sample;
        ptr += bitsPerSample / 8;
      }
    }

    return {
      sampleRate,
      numberOfChannels: channels,
      length: frameCount,
      duration: frameCount / sampleRate,
      getChannelData(c) { return channelArrays[c] || channelArrays[0]; }
    };
  }

  async function decodeAudioArrayBuffer(arrayBuffer) {
    try {
      const dv = new DataView(arrayBuffer);
      if (arrayBuffer.byteLength >= 44 && dv.getUint32(0, false) === 0x52494646) {
        return decodeWavBuffer(arrayBuffer);
      }
    } catch (_) {}

    const AudioCtx = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtx) throw new Error('Web Audio API tidak tersedia untuk format ini');
    const ac = new AudioCtx();
    try {
      return await ac.decodeAudioData(arrayBuffer.slice(0));
    } finally {
      if (ac.close) ac.close().catch(() => {});
    }
  }

  function computeTtsScriptHash(scriptText, outputLang = 'auto') {
    const langCode = getOutputLanguage(outputLang).code;
    const normText = String(scriptText || '').replace(/\s+/g, ' ').trim();
    if (!normText) return '';
    const input = `${langCode}\u0000${normText}`;
    let h1 = 0x811c9dc5;
    let h2 = 0x9e3779b1;
    for (let i = 0; i < input.length; i++) {
      const code = input.charCodeAt(i);
      h1 ^= code;
      h1 = Math.imul(h1, 0x01000193);
      h2 ^= (code + i) & 0xffff;
      h2 = Math.imul(h2, 0x85ebca6b);
    }
    const hex1 = (h1 >>> 0).toString(16).padStart(8, '0');
    const hex2 = (h2 >>> 0).toString(16).padStart(8, '0');
    return `v1:${langCode}:${normText.length}:${hex1}${hex2}`;
  }

  function checkTtsScriptMismatch(projectState = null, opts = {}) {
    const proj = projectState && typeof projectState === 'object' ? projectState : getProjectState();
    if (proj.audioMode === 'none' || proj.audioMode === 'no-vo') {
      return { mismatch: false, reason: '', currentHash: '', recordedHash: '', message: '' };
    }
    const recordedHash = String(proj.lastTtsScriptHash || '').trim();
    const hasAudio = Boolean(opts.hasAudio || (proj.voMeta && Number(proj.voMeta.dur) > 0));
    if (!recordedHash || !hasAudio) {
      return { mismatch: false, reason: '', currentHash: '', recordedHash, message: '' };
    }
    const currentHash = computeTtsScriptHash(proj.scriptText, proj.outputLang);
    if (currentHash === recordedHash) {
      return { mismatch: false, reason: '', currentHash, recordedHash, message: '' };
    }
    const curLangCode = getOutputLanguage(proj.outputLang).code;
    const langChanged = Boolean(proj.lastTtsOutputLang && curLangCode !== proj.lastTtsOutputLang);
    const reason = !currentHash ? 'script-cleared' : (langChanged ? 'lang-changed' : 'script-changed');
    const message = langChanged
      ? 'Bahasa output atau teks naskah sudah berubah dari rekaman audio .wav terakhir. Klik "Generate Audio TTS" ulang agar suara dan caption tetap 100% sama.'
      : 'Teks naskah VO sudah diubah setelah rekaman audio .wav terakhir dibuat. Klik "Generate Audio TTS" ulang agar suara dan caption tetap 100% sama.';
    return { mismatch: true, reason, langChanged, currentHash, recordedHash, message };
  }

  function countScriptSentences(scriptText) {
    const raw = String(scriptText || '').trim();
    if (!raw) return 0;
    const lines = raw.split(/\n+/).map(s => s.trim()).filter(Boolean);
    const sentences = [];
    for (const line of lines) {
      const protectedDots = line.replace(/(\d)\.(\d)/g, '$1__DOT__$2');
      const parts = protectedDots.split(/(?<=[.!?。！？؟])\s*|(?<=[。！？؟])/).map(s => s.replace(/__DOT__/g, '.').trim()).filter(Boolean);
      for (const p of parts) {
        if (/[\p{L}\p{N}]/u.test(p)) sentences.push(p);
      }
    }
    return sentences.length;
  }

  function computeWordTimingBounds(words = []) {
    const items = Array.isArray(words) ? words : [];
    const weights = items.map(item => {
      const raw = String(typeof item === 'string' ? item : (item && item.textContent) || '').trim();
      if (!raw) return 1;
      const core = raw.replace(/[.,!?;:()\[\]"'«»“”‘’、。！？，．：；،؟…-]+/g, '');
      const chars = Array.from(core || raw);
      const isCjk = /[\u3040-\u30FF\u31F0-\u31FF\u4E00-\u9FFF]/.test(core || raw);
      const effLen = Math.max(1, chars.length) * (isCjk ? 1.45 : 1);
      const baseWeight = 1.0 + Math.pow(effLen, 0.88) * 0.65;
      let pauseWeight = 0;
      if (/(\.\.\.|…)["'”’」』)\]]*$/.test(raw)) pauseWeight = 3.2;
      else if (/[.!?。！？؟]["'”’」』)\]]*$/.test(raw)) pauseWeight = 3.0;
      else if (/[,;:、，；：،]["'”’」』)\]]*$/.test(raw)) pauseWeight = 1.8;
      return Number((baseWeight + pauseWeight).toFixed(4));
    });
    const totalWeight = weights.reduce((sum, w) => sum + w, 0) || 1;
    let acc = 0;
    const bounds = weights.map(w => {
      const b0 = acc / totalWeight;
      acc += w;
      return [b0, acc / totalWeight];
    });
    if (bounds.length) bounds[bounds.length - 1][1] = 1;
    return { weights, bounds, totalWeight };
  }

  function analyzeAudioBuffer(audioBuffer, opts = {}) {
    const th = Number.isFinite(Number(opts.th)) ? Number(opts.th) : -30;
    const minSil = Math.max(0.05, Number(opts.minSil) || 0.45);
    const par = Math.max(minSil, Number(opts.par) || 0.80);

    const sr = audioBuffer.sampleRate;
    const n = audioBuffer.length;
    const chCount = audioBuffer.numberOfChannels;
    const win = Math.max(1, Math.round(sr * 0.01));
    const data = new Float32Array(n);
    for (let c = 0; c < chCount; c++) {
      const chData = audioBuffer.getChannelData(c);
      for (let i = 0; i < n; i++) data[i] += chData[i] / chCount;
    }

    const frames = Math.floor(n / win);
    const rms = new Float32Array(frames);
    let peak = 1e-9;
    for (let f = 0; f < frames; f++) {
      let sum = 0;
      const end = (f + 1) * win;
      for (let i = f * win; i < end; i++) sum += data[i] * data[i];
      rms[f] = Math.sqrt(sum / win);
      if (rms[f] > peak) peak = rms[f];
    }

    const dur = n / sr;
    const sortedRms = Float32Array.from(rms).sort();
    const pct = q => (frames ? sortedRms[Math.min(frames - 1, Math.max(0, Math.floor((frames - 1) * q)))] : 0);
    const p10 = pct(0.10);
    const p20 = pct(0.20);
    const p50 = pct(0.50);
    const p75 = pct(0.75);
    const p90 = pct(0.90);

    const extractSilAndSeg = (limVal, minSilVal) => {
      const silList = [];
      let start = null;
      for (let f = 0; f <= frames; f++) {
        const quiet = f < frames && rms[f] < limVal;
        if (quiet && start === null) start = f;
        if ((!quiet || f === frames) && start !== null) {
          const a = (start * win) / sr;
          const b = (f * win) / sr;
          if (b - a >= minSilVal) silList.push([a, b]);
          start = null;
        }
      }
      const segList = [];
      let cur = 0;
      for (const [a, b] of silList) {
        if (a - cur > 0.15) segList.push([cur, a, b - a]);
        cur = b;
      }
      if (dur - cur > 0.15) segList.push([cur, dur, 0]);
      return { silList, segList };
    };

    const manualLim = peak * Math.pow(10, th / 20);
    const expectedSegments = Math.max(0, Number(opts.expectedSegments) || countScriptSentences(opts.scriptText || ''));
    let usedLim = manualLim;
    let usedMinSil = minSil;
    let adaptiveUsed = false;
    let { silList: sil, segList: seg } = extractSilAndSeg(usedLim, usedMinSil);

    if (opts.adaptive !== false && frames >= 10 && peak > 1e-6) {
      const speechRef = Math.max(p90, p75, peak * 0.25, 1e-6);
      const noiseFloor = p10;
      const baseAdaptiveLim = Math.min(
        Math.max(noiseFloor * 2.2, noiseFloor + (speechRef - noiseFloor) * 0.14, speechRef * Math.pow(10, th / 20)),
        Math.max(p75 * 0.55, manualLim)
      );
      usedLim = baseAdaptiveLim;
      adaptiveUsed = true;
      ({ silList: sil, segList: seg } = extractSilAndSeg(usedLim, usedMinSil));

      const targetCount = expectedSegments >= 2
        ? expectedSegments
        : (dur >= 4.0 ? Math.max(2, Math.round(dur / 3.8)) : 1);
      const needSplitBoost = expectedSegments >= 2
        ? seg.length < expectedSegments
        : (targetCount >= 2 && seg.length < Math.max(2, Math.ceil(targetCount * 0.65)));

      if (needSplitBoost) {
        const limFracs = [0.14, 0.18, 0.23, 0.28];
        const minSilCands = [usedMinSil, 0.38, 0.34, 0.26, 0.20, 0.15, 0.12].filter(v => v <= usedMinSil + 1e-6);
        let bestScore = Infinity;
        let bestPick = null;
        for (const frac of limFracs) {
          const limCand = Math.min(
            Math.max(noiseFloor * 1.8, noiseFloor + (speechRef - noiseFloor) * frac, manualLim),
            Math.max(p75 * 0.60, manualLim)
          );
          for (const silCand of minSilCands) {
            const res = extractSilAndSeg(limCand, silCand);
            const cnt = res.segList.length;
            if (cnt === 0) continue;
            const underPenalty = cnt < 2 ? 100 : (expectedSegments >= 2 && cnt < expectedSegments ? 12 : 0);
            const overPenalty = expectedSegments >= 2 && cnt > expectedSegments * 1.5 ? 2 : 0;
            const score = underPenalty + Math.abs(cnt - targetCount) * 4 + overPenalty + (usedMinSil - silCand) * 0.2 + frac * 0.1;
            if (score < bestScore) {
              bestScore = score;
              bestPick = { limCand, silCand, res };
            }
          }
        }
        if (bestPick && (bestPick.res.segList.length > seg.length || Math.abs(bestPick.res.segList.length - targetCount) < Math.abs(seg.length - targetCount))) {
          usedLim = bestPick.limCand;
          usedMinSil = bestPick.silCand;
          sil = bestPick.res.silList;
          seg = bestPick.res.segList;
        }
      }

      if (expectedSegments >= 2 && seg.length > expectedSegments) {
        const merged = seg.map(item => [...item]);
        while (merged.length > expectedSegments) {
          let minGapIdx = 0;
          let minGap = Infinity;
          for (let i = 0; i < merged.length - 1; i++) {
            const gap = merged[i][2];
            if (gap < minGap) {
              minGap = gap;
              minGapIdx = i;
            }
          }
          merged[minGapIdx] = [merged[minGapIdx][0], merged[minGapIdx + 1][1], merged[minGapIdx + 1][2]];
          merged.splice(minGapIdx + 1, 1);
        }
        seg = merged;
        const rebuiltSil = [];
        if (seg.length && seg[0][0] >= usedMinSil) rebuiltSil.push([0, seg[0][0]]);
        for (let i = 0; i < seg.length - 1; i++) {
          rebuiltSil.push([seg[i][1], seg[i + 1][0]]);
        }
        if (seg.length && dur - seg[seg.length - 1][1] >= usedMinSil) {
          rebuiltSil.push([seg[seg.length - 1][1], dur]);
        }
        sil = rebuiltSil;
      }
    }

    const effectiveThDb = peak > 1e-9 ? Number((20 * Math.log10(Math.max(usedLim, 1e-9) / peak)).toFixed(1)) : th;

    const paras = [];
    let ps = seg.length ? seg[0][0] : 0;
    for (let i = 0; i < seg.length; i++) {
      const gapAfter = seg[i][2];
      if (gapAfter >= par || i === seg.length - 1) {
        paras.push([ps, seg[i][1]]);
        ps = i + 1 < seg.length ? seg[i + 1][0] : dur;
      }
    }

    const f2 = x => x.toFixed(2);
    const snippet =
      `const SEG=[${seg.map(s => f2(s[0])).join(',')}];   // mulai tiap potongan ucapan\n` +
      `const PARA=[${paras.map(s => f2(s[0])).join(',')}];  // mulai tiap paragraf/adegan\n` +
      `const DUR=${f2(dur)};`;

    let detail = `Durasi: ${f2(dur)} dtk · Puncak RMS: ${peak.toFixed(4)} · Ambang: ${adaptiveUsed ? `adaptif ${effectiveThDb} dB (input ${th} dB, minSil ${f2(usedMinSil)} dtk)` : `${th} dB`}\n\n`;
    detail += `JEDA (${sil.length}):\n` + (sil.map(([a, b]) => `  ${f2(a)} -> ${f2(b)} (${f2(b - a)} dtk)`).join('\n') || '  (tidak ada)') + '\n\n';
    detail += `POTONGAN UCAPAN (${seg.length}):\n` + (seg.map(([a, b], i) => `  ${i + 1}. ${f2(a)} -> ${f2(b)}`).join('\n') || '  (tidak ada)') + '\n\n';
    detail += `PARAGRAF (>= ${f2(par)} dtk) (${paras.length}):\n` + (paras.map(([a, b], i) => `  ${i + 1}. ${f2(a)} -> ${f2(b)}`).join('\n') || '  (tidak ada)');

    const maxBins = 480;
    const step = Math.max(1, Math.ceil(frames / maxBins));
    const bars = [];
    for (let i = 0; i < frames; i += step) {
      let mx = 0;
      for (let k = i; k < Math.min(frames, i + step); k++) {
        if (rms[k] > mx) mx = rms[k];
      }
      bars.push(Number((mx / peak).toFixed(3)));
    }

    return {
      dur,
      seg,
      paras,
      sil,
      bars,
      frames: bars.length,
      peak,
      snippet,
      detail,
      th,
      minSil,
      par,
      effectiveThDb,
      effectiveMinSil: usedMinSil,
      adaptiveUsed,
      expectedSegments,
      rmsPercentiles: { p10, p20, p50, p75, p90 }
    };
  }

  function drawWaveform(canvas, meta) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const cw = canvas.width;
    const ch = canvas.height;
    const css = getComputedStyle(document.documentElement);
    const bg = css.getPropertyValue('--surface').trim() || '#FFFFFF';
    const barCol = css.getPropertyValue('--wave-bar').trim() || '#2A4B7C';
    const silCol = css.getPropertyValue('--wave-sil').trim() || 'rgba(196,50,30,.22)';
    const parCol = css.getPropertyValue('--wave-par').trim() || '#9E2414';

    ctx.clearRect(0, 0, cw, ch);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, cw, ch);
    if (!meta || !meta.dur) return;

    const { bars = [], sil = [], paras = [], dur } = meta;
    ctx.fillStyle = silCol;
    for (const [a, b] of sil) {
      ctx.fillRect((a / dur) * cw, 0, Math.max(2, ((b - a) / dur) * cw), ch);
    }

    ctx.fillStyle = barCol;
    const len = bars.length || 1;
    const stepW = Math.max(1.5, cw / len);
    for (let f = 0; f < bars.length; f++) {
      const h = Math.min(1, bars[f]) * (ch - 22);
      ctx.fillRect((f / len) * cw, ch - 8 - h, stepW, h);
    }

    ctx.fillStyle = parCol;
    for (const [a] of paras) {
      const x = (a / dur) * cw;
      ctx.fillRect(x, 12, 3, ch - 12);
      ctx.beginPath();
      ctx.moveTo(x + 1.5, 2);
      ctx.lineTo(x + 7.5, 8);
      ctx.lineTo(x + 1.5, 14);
      ctx.lineTo(x - 4.5, 8);
      ctx.closePath();
      ctx.fill();
    }
  }

  /* Gemini REST client with automatic 429 key failover and real usageMetadata logging */
  const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta';

  function parseRateLimitMs(res, errMsg) {
    const hdr = res && res.headers && typeof res.headers.get === 'function' ? res.headers.get('retry-after') : '';
    const hdrSec = Number(hdr);
    if (Number.isFinite(hdrSec) && hdrSec > 0) return Math.max(10000, hdrSec * 1000);
    if (/per.?day|daily|rpd/i.test(String(errMsg || ''))) return HOUR_MS;
    return 60 * 1000;
  }

  async function geminiFetch(path, arg2 = {}, arg3 = {}) {
    let explicitKey = '';
    let opts = arg2 || {};
    if (typeof arg2 === 'string') {
      explicitKey = arg2.trim();
      opts = arg3 || {};
    } else if (opts && opts.apiKey) {
      explicitKey = String(opts.apiKey).trim();
    }

    const store = getKeyStore();
    const now = Date.now();
    let candidates = [];

    if (explicitKey) {
      const matched = store.keys.find(k => k.key === explicitKey);
      if (matched) {
        if (store.autoFailover) {
          const rest = store.keys.filter(k => k.id !== matched.id);
          candidates = [
            matched,
            ...rest.filter(k => k.rateLimitedUntil <= now),
            ...rest.filter(k => k.rateLimitedUntil > now)
          ];
        } else {
          candidates = [matched];
        }
      } else {
        candidates = [{ id: 'direct', label: 'Direct Key', key: explicitKey, active: true, rateLimitedUntil: 0, external: true }];
      }
    } else {
      const active = getActiveKeyEntry(store);
      if (active) {
        if (store.autoFailover) {
          const others = store.keys.filter(k => k.id !== active.id);
          const ready = [active, ...others].filter(k => k.rateLimitedUntil <= now);
          const cooled = [active, ...others].filter(k => k.rateLimitedUntil > now);
          candidates = ready.concat(cooled);
        } else {
          candidates = [active];
        }
      }
    }

    if (!candidates.length) {
      throw new Error('Belum ada Gemini API Key tersimpan. Buka Pengaturan Studio (ikon gerigi) untuk menambahkan key.');
    }

    const { apiKey: _dropKey, stage = 'gen', ...fetchOpts } = opts;
    const sep = path.includes('?') ? '&' : '?';
    let lastError = null;
    let storeDirty = false;

    for (let i = 0; i < candidates.length; i++) {
      const cand = candidates[i];
      const url = `${GEMINI_BASE}${path}${sep}key=${encodeURIComponent(cand.key)}`;
      let res;
      try {
        res = await fetch(url, {
          ...fetchOpts,
          headers: {
            'Content-Type': 'application/json',
            ...(fetchOpts.headers || {})
          }
        });
      } catch (netErr) {
        throw new Error('Gagal menghubungi server Gemini API. Periksa koneksi internet perangkat lalu coba lagi.' + (netErr && netErr.message ? ` (${netErr.message})` : ''));
      }

      const text = await res.text();
      let json = {};
      try { json = JSON.parse(text); } catch (_) {}

      if (res.ok) {
        if (!cand.external) {
          const entry = store.keys.find(k => k.id === cand.id);
          if (entry && (entry.rateLimitedUntil > 0 || entry.lastError || !entry.active)) {
            entry.rateLimitedUntil = 0;
            entry.lastError = '';
            store.keys.forEach(k => { k.active = k.id === entry.id; });
            storeDirty = true;
          }
        }
        if (storeDirty) saveKeyStore(store);

        const modelMatch = path.match(/^\/models\/([^:?/]+):generateContent/i);
        if (json && json.usageMetadata && modelMatch) {
          recordTokenUsage({
            keyId: cand.id,
            keyLabel: cand.label,
            model: decodeURIComponent(modelMatch[1]),
            stage,
            usageMetadata: json.usageMetadata
          });
        }
        return json;
      }

      const errMsg = (json.error && json.error.message) || text || `HTTP ${res.status}`;
      const isRateLimit = res.status === 429 || /RESOURCE_EXHAUSTED|rate.?limit|too many requests|quota exceeded/i.test(errMsg);
      lastError = new Error(errMsg);

      if (isRateLimit && !cand.external) {
        const entry = store.keys.find(k => k.id === cand.id);
        if (entry) {
          entry.rateLimitedUntil = Date.now() + parseRateLimitMs(res, errMsg);
          entry.lastError = errMsg.slice(0, 120);
          storeDirty = true;
        }
        if (store.autoFailover && i + 1 < candidates.length) {
          const nextCand = candidates[i + 1];
          store.keys.forEach(k => { k.active = k.id === nextCand.id; });
          saveKeyStore(store);
          storeDirty = false;
          continue;
        }
      }

      if (storeDirty) saveKeyStore(store);
      throw lastError;
    }

    if (storeDirty) saveKeyStore(store);
    throw lastError || new Error('Permintaan Gemini API gagal.');
  }

  async function fetchGeminiModels(apiKey) {
    const json = await geminiFetch('/models?pageSize=100', { method: 'GET', apiKey: apiKey || '' });
    const raw = Array.isArray(json.models) ? json.models : [];
    const usable = raw
      .filter(m => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
      .map(m => {
        const id = String(m.name || '').replace(/^models\//, '');
        return { id, label: m.displayName ? `${m.displayName} (${id})` : id };
      })
      .filter(m => m.id && !/embedding|aqa|imagen|veo/i.test(m.id));

    const discoveredImageModels = raw
      .map(m => {
        const id = String(m.name || '').replace(/^models\//, '');
        const methods = Array.isArray(m.supportedGenerationMethods) ? m.supportedGenerationMethods : [];
        return {
          id,
          label: m.displayName ? `${m.displayName} (${id})` : id,
          methods
        };
      })
      .filter(m => m.id && (
        (/imagen/i.test(m.id) && (m.methods.includes('predict') || m.methods.includes('generateImages') || !m.methods.length)) ||
        (/image/i.test(m.id) && m.methods.includes('generateContent'))
      ))
      .map(({ id, label }) => ({ id, label }));

    const imageModels = [];
    [...discoveredImageModels, ...DEFAULT_MODEL_LISTS.image].forEach(item => {
      if (item && item.id && !imageModels.some(x => x.id === item.id)) imageModels.push(item);
    });

    const scriptModels = usable.filter(m => !/tts|native-audio/i.test(m.id));
    const ttsCandidates = usable.filter(m => /tts|native-audio|audio/i.test(m.id) || /tts|audio/i.test(m.label));
    const ttsModels = ttsCandidates.length ? ttsCandidates : [
      { id: DEFAULT_MODELS.tts, label: `Gemini 2.5 Flash TTS (${DEFAULT_MODELS.tts})` },
      ...usable
    ];
    const codeModels = [
      { id: 'manual', label: 'Pakai Antigravity Manual (Salin Prompt)' },
      ...scriptModels.slice().sort((a, b) => (/pro/i.test(a.id) ? 0 : 1) - (/pro/i.test(b.id) ? 0 : 1))
    ];

    const pickFlash = (list, fallback) => {
      const preferred = list.find(m => /gemini-2\.5-flash$/i.test(m.id)) ||
        list.find(m => /flash/i.test(m.id)) || list[0];
      return preferred ? preferred.id : fallback;
    };
    const pickTts = (list) => {
      const preferred = list.find(m => /gemini-2\.5-flash.*tts/i.test(m.id)) ||
        list.find(m => /tts/i.test(m.id)) || list[0];
      return preferred ? preferred.id : DEFAULT_MODELS.tts;
    };
    const pickImage = (list) => {
      const preferred = list.find(m => /gemini-2\.5-flash-image/i.test(m.id)) ||
        list.find(m => /imagen-3\.0/i.test(m.id)) ||
        list.find(m => itemIsApiImage(m.id)) ||
        list[0];
      return preferred ? preferred.id : DEFAULT_MODELS.image;
    };
    function itemIsApiImage(id) {
      return id && id !== 'vector-fallback';
    }

    return {
      rawCount: usable.length + discoveredImageModels.length,
      scriptModels: scriptModels.length ? scriptModels : usable,
      ttsModels,
      codeModels,
      imageModels,
      defaults: {
        script: pickFlash(scriptModels.length ? scriptModels : usable, DEFAULT_MODELS.script),
        tts: pickTts(ttsModels),
        code: 'manual',
        image: pickImage(imageModels)
      }
    };
  }

  function extractTextCandidate(json) {
    const parts = json && json.candidates && json.candidates[0] &&
      json.candidates[0].content && json.candidates[0].content.parts;
    if (!Array.isArray(parts)) return '';
    const normalParts = parts.filter(p => p && !p.thought && typeof p.text === 'string');
    const chosen = normalParts.length ? normalParts : parts.filter(p => p && typeof p.text === 'string');
    return chosen.map(p => p.text).join('\n').trim();
  }

  function getGeminiEmptyReason(json) {
    const block = json && json.promptFeedback && json.promptFeedback.blockReason;
    const finish = json && json.candidates && json.candidates[0] && json.candidates[0].finishReason;
    const reason = block || (finish && finish !== 'STOP' ? finish : '');
    return reason ? ` [${reason}]` : '';
  }

  // Strictly exclude visual starter/style/rig metadata from script prompts so VO stays pure narrative.
  function buildScriptPrompt(spec = {}) {
    const topic = String(spec.topic || '').trim();
    if (!topic) {
      throw new Error('Isi kolom Topik / Nama Produk terlebih dahulu sebelum membuat naskah VO.');
    }
    const formula = getScriptFormula(spec.scriptFormula);
    const ctx = getSeriesContext(spec);
    const dur = Math.max(5, Math.min(600, Number(spec.dur) || 30));
    const langSel = getOutputLanguage(spec.outputLang);
    const langObj = resolveOutputLanguage(spec.outputLang, [topic, spec.points, spec.seriesTitle].join(' '));
    const budget = computeSpeechLengthBudget(dur, langObj);
    const minScenes = Math.max(3, Math.min(48, Math.floor(dur / 6.5)));
    const maxScenes = Math.max(minScenes + 1, Math.min(54, Math.ceil(dur / 5.5)));
    const hookSec = Math.max(2, Math.min(3, Math.round(dur * 0.1)));
    const longDurRule = dur >= 60
      ? `- WAJIB DURASI PENUH (${dur} detik): perkaya detail cerita, contoh konkret, dan perbandingan nyata di setiap paragraf agar panjang naskah benar-benar mencapai ${budget.min} - ${budget.max} ${budget.unit} (dilarang keras kurang dari ${budget.hardFloor} ${budget.unit}). DILARANG meringkas, memadatkan, atau berhenti lebih cepat agar audio TTS tidak selesai di bawah target ${dur} detik.`
      : `- Perkaya detail cerita dan contoh konkret agar kepadatan naskah tetap di rentang ${budget.min} - ${budget.max} ${budget.unit} (dilarang keras kurang dari ${budget.hardFloor} ${budget.unit}) dalam ${minScenes} - ${maxScenes} paragraf agar pas dengan target ${dur} detik.`;

    const openingLanguageDirective = langSel.code === 'auto'
      ? `Tulis naskah Voice Over (VO) yang natural mengikuti bahasa input pengguna (terdeteksi ${langObj.nativeName} / ${langObj.code}) dengan gaya bahasa lisan kreator sehari-hari yang mengalir satu napas antar-paragraf dan siap dibacakan oleh sistem Text-to-Speech.`
      : `Tulis naskah Voice Over (VO) 100% dalam bahasa ${langObj.nativeName} (${langObj.code} - ${langObj.label}) dengan gaya lisan, idiom, dan ritme kalimat yang alami layaknya kreator penutur asli dari konteks budaya ${langObj.countryContext}. Topik atau poin masukan dapat ditulis dalam bahasa Indonesia atau bahasa apa pun, tetapi seluruh naskah akhir WAJIB ditulis murni dalam ${langObj.nativeName} (bukan terjemahan kaku kata per kata) dan siap dibacakan oleh sistem Text-to-Speech.`;

    const languageSpecificNotes = [
      langSel.code === 'auto'
        ? `- Bahasa Output: Otomatis mengikuti bahasa input pengguna (estimasi ${langObj.nativeName} / ${langObj.code}).`
        : `- Bahasa Output Wajib: 100% ${langObj.nativeName} (${langObj.code} - ${langObj.label}), nol campuran kata Indonesia/bahasa lain kecuali nama merek.`,
      `- Konteks Penutur Asli: ${langObj.countryContext}.`,
      langObj.rtl
        ? `- Dukungan Aksara RTL (${langObj.code}): tulis dalam aksara Arab yang alami, engaging, berharakat seperlunya pada kata ambigu agar TTS melafalkannya tepat (arah teks RTL).`
        : '',
      langObj.noSpaces
        ? `- Kalibrasi Aksara CJK (${langObj.code}): ukur panjang memakai total ${budget.unit} lisan yang diucapkan (target ${budget.target} ${budget.unit} pada tempo ${budget.ratePerSec} ${budget.unit}/detik) dan gunakan tanda baca alami (${langObj.code === 'ja-JP' ? '、 dan 。' : '， dan 。'}) untuk mengatur jeda napas.`
        : ''
    ].filter(Boolean);

    const styleLanguageRules = langObj.code === 'id-ID'
      ? [
        `- Tulis seolah kamu sedang mengobrol langsung ke teman. Boleh memakai kata santai yang wajar seperti "kamu", "gak", "udah", "aja", "padahal", "makanya", dan "jadi".`,
        `- DILARANG keras memakai kata baku kaku atau serapan akademis berikut: "adalah", "merupakan", "oleh karena itu", "esensi", "eksistensi", "paradigma", "transformasi", "signifikan", "fundamental", "versi terbaik".`
      ]
      : [
        `- Tulis 100% dalam ${langObj.nativeName} seolah kreator penutur asli sedang bercerita langsung ke pendengar negaranya, memakai kontraksi, partikel lisan, dan idiom sehari-hari yang autentik (${langObj.countryContext}).`,
        `- DILARANG menerjemahkan secara kaku dari struktur kalimat Indonesia atau memakai frasa formal seperti buku teks atau iklan korporat.`
      ];

    const seriesBlock = ctx.isMultiPart
      ? [
        `- Mode Format Cerita: ${ctx.storyModeObj.label}`,
        `- ${ctx.isLongform ? 'Judul Video Panjang' : 'Nama Seri'}: ${ctx.seriesTitle || topic}`,
        `- Posisi & Status ${ctx.unitLabel}: ${ctx.episodeLabel} (${ctx.episodeStatusObj.label})`,
        `  Arahan ${ctx.unitLabel}: ${ctx.episodeStatusObj.guide}`,
        `- Kunci Konsistensi Karakter, Latar & Memori ${ctx.isLongform ? 'Antar-Babak' : 'Seri'}: ${ctx.seriesMemory || `Belum ada catatan ${ctx.unitLabel.toLowerCase()} sebelumnya; tetapkan nama tokoh dan latar secara konsisten sejak bagian ini.`}`,
        ctx.isLongform
          ? (ctx.episodeNumber > 1
            ? `- Sambungan Babak Video Panjang 16:9: langsung lanjutkan alur dari jembatan babak sebelumnya tanpa salam pembuka dan tanpa mengulang pengantar dari awal.`
            : `- Awal Video Panjang 16:9: bangun daya tarik kuat dan perkenalkan benang merah keseluruhan video secara meyakinkan.`)
          : (ctx.episodeNumber > 1
            ? `- Sambungan Kontinuitas: langsung masuk ke aksi atau akibat dari episode sebelumnya dengan satu klausa pengingat alami singkat tanpa pengantar kaku.`
            : `- Awal Seri: kenalkan tokoh dan aturan dunia lewat kejadian konkret yang memancing rasa penasaran berkelanjutan.`)
      ]
      : [
        `- Mode Format Cerita: ${ctx.storyModeObj.label}`
      ];

    const loopExtraRule = ctx.triggerObj.id === 'seamless-loop'
      ? `  Rancang kalimat terakhir berbentuk klausa sambung yang secara tata bahasa mengalir mulus menuju kata pertama kalimat pembuka saat diputar ulang.`
      : '';

    return [
      openingLanguageDirective,
      ``,
      `Detail topik cerita:`,
      `- Topik / Produk: ${topic}`,
      ...languageSpecificNotes,
      ...seriesBlock,
      `- Pola Struktur Naskah: ${formula.label}`,
      `  Panduan Alur Narasi: ${formula.guide}`,
      `- Pemicu Interaksi Penutup: ${ctx.effectiveTriggerLabel}`,
      `  Arahan Penutup: ${ctx.closingGuide}`,
      `- Target Durasi & Kalibrasi Panjang Naskah: ${dur} detik wajib berisi ${budget.min} - ${budget.max} ${budget.unit} (target ideal ${budget.target} ${budget.unit} dengan tempo bicara penutur asli ${langObj.code} sebesar ${budget.ratePerSec} ${budget.unit}/detik, dilarang keras kurang dari ${budget.hardFloor} ${budget.unit}), dibagi menjadi ${minScenes} - ${maxScenes} kalimat/paragraf dengan jeda napas jelas.`,
      `- Mood / Nada: ${spec.mood || 'Santai, dekat, jelas, dan komunikatif seperti mengobrol langsung'}`,
      `- Poin Utama: ${spec.points || 'Langsung buka dengan masalah nyata, tunjukkan bukti atau cara kerjanya, lalu tutup dengan pemicu interaksi yang kuat.'}`,
      ``,
      `Struktur 5 ketukan retensi mikro (WAJIB DIPATUHI):`,
      `1) Pembuka 0-${hookSec} detik & rasa penasaran menggantung: kalimat pertama WAJIB langsung memukul rasa penasaran, kontradiksi tajam, atau situasi genting dalam bahasa target. DILARANG keras memakai pembuka basa-basi (misalnya "Halo", "Hai semuanya", "Hey guys", "In this video", "Welcome back", atau pengantar lambat).`,
      `2) Eskalasi bertingkat: setiap kalimat berikutnya wajib menaikkan taruhan, misteri, konsekuensi, atau tingkat kerumitan secara progresif.`,
      `3) Pemancing tengah naskah: sisipkan titik balik informasi baru tepat di pertengahan naskah (sekitar 45%-55% durasi) untuk menahan penonton agar tidak menggeser layar.`,
      `4) Pembalikan ekspektasi & puncak jawaban: hadirkan kenyataan tak terduga atau jawaban paling memuaskan menjelang akhir.`,
      `5) Penutup pemicu interaksi: ${ctx.closingGuide}${loopExtraRule ? '\n' + loopExtraRule : ''}`,
      `   DILARANG keras memakai penutup klise (seperti "Jangan lupa like, komen, dan subscribe", "Don't forget to like and subscribe", "What do you think?", atau terjemahannya di bahasa mana pun). Kalimat penutup WAJIB menyatu alami dengan isi cerita dan langsung memicu aksi sesuai pilihan pemicu interaksi dalam ${langObj.nativeName}.`,
      ``,
      `Aturan pemisahan topik & larangan kebocoran teknis (WAJIB DIPATUHI):`,
      `- Tulis murni narasi cerita atau edukasi sesuai topik yang diberikan user. Dilarang keras menyebut istilah atau label teknis seperti "Hook", "Open Loop", "Eskalasi", "Re-Hook", "Mid-Video Re-Hook", "Twist", "Plot Twist", "Klimaks", "Cliffhanger", "Seamless Loop", "Engagement Trigger", "Comment Debate", "Debat Kubu", "Relatable", "Tag Teman", "Correction Gap", "Save & Share Utility", "Open-Question", "Pinned Comment", "Beat Sheet", sutradara tongkat, rig sendi, preset pose, kode gaya visual (SD1-SD4, CS1-CS4, B1-C4, PD1-PD8, GC1-GC4), nama starter/template, nama pola naskah, atau elemen antarmuka tertulis di dalam teks narasi VO yang diucapkan.`,
      ``,
      `Aturan gaya bahasa & durasi (WAJIB DIPATUHI):`,
      ...styleLanguageRules,
      longDurRule,
      `- Hindari slogan klise atau kalimat motivasi kosong di bagian akhir.`,
      ``,
      `Aturan format keluaran (WAJIB DIPATUHI):`,
      `- Tulis HANYA kalimat narasi yang akan diucapkan oleh pengisi suara dalam ${langObj.nativeName}.`,
      `- Pisahkan setiap kalimat/paragraf pergantian adegan dengan satu baris kosong agar sistem TTS memberi jeda napas jelas (>= 0.8 detik) yang mudah dideteksi SEG/PARA.`,
      `- DILARANG menyertakan label adegan, penomoran, tanda kurung panggung, bullet, markdown (**/#), angka waktu, teks catatan terjemahan, atau karakter em dash.`,
      `- Gunakan kalimat pendek dan tanda baca alami bahasa target untuk mengatur intonasi dan ritme napas.`
    ].join('\n');
  }

  function buildTranslateScriptPrompt(sourceScript, targetLangCode, options = {}) {
    const cleanSource = String(sourceScript || '').replace(/\u2014/g, ', ').trim();
    if (!cleanSource) {
      throw new Error('Naskah VO masih kosong. Tulis atau buat naskah terlebih dahulu sebelum mengadaptasi bahasa.');
    }
    const targetLang = getOutputLanguage(targetLangCode);
    if (!targetLang || targetLang.code === 'auto') {
      throw new Error('Pilih bahasa tujuan spesifik selain Otomatis pada dropdown Bahasa Naskah & Suara VO.');
    }

    const opts = options && typeof options === 'object' ? options : {};
    const dur = Math.max(5, Math.min(600, Number(opts.dur) || 30));
    const budget = computeSpeechLengthBudget(dur, targetLang);
    const sourceParagraphs = Math.max(1, cleanSource.split(/\n\s*\n+/).filter(Boolean).length);
    const ctx = getSeriesContext(opts);
    const formula = getScriptFormula(opts.scriptFormula);
    const moodNote = String(opts.mood || '').replace(/\u2014/g, ', ').trim();
    const topicNote = String(opts.topic || '').replace(/\u2014/g, ', ').trim();

    return [
      `Lakukan lokalisasi dan adaptasi kreatif (transcreation) atas naskah Voice Over berikut menjadi 100% bahasa ${targetLang.nativeName} (${targetLang.code} - ${targetLang.label}) agar terdengar seperti ditulis langsung oleh kreator penutur asli.`,
      ``,
      `Target Bahasa & Budaya:`,
      `- Bahasa & Negara Tujuan: ${targetLang.nativeName} (${targetLang.code}) - ${targetLang.countryContext}.`,
      topicNote ? `- Konteks Topik: ${topicNote}` : '',
      `- Struktur Retensi & Pola Naskah: ${formula.label}`,
      `- Pemicu Interaksi Penutup: ${ctx.effectiveTriggerLabel}`,
      `- Target Durasi & Tempo Penutur Asli: ~${dur} detik (${budget.min} - ${budget.max} ${budget.unit}, target ideal ${budget.target} ${budget.unit} pada kecepatan ${targetLang.ratePerSec} ${budget.unit}/detik, dilarang kurang dari ${budget.hardFloor} ${budget.unit}).`,
      moodNote ? `- Nada / Mood: ${moodNote}` : '',
      targetLang.rtl ? `- Arah Aksara RTL (${targetLang.code}): tulis dalam aksara Arab yang alami dan mudah dilafalkan TTS.` : '',
      targetLang.noSpaces ? `- Aksara CJK (${targetLang.code}): gunakan tanda baca alami (${targetLang.code === 'ja-JP' ? '、 dan 。' : '， dan 。'}) dan pertahankan panjang sekitar ${budget.target} ${budget.unit}.` : '',
      ``,
      `Aturan Wajib Lokalisasi:`,
      `1. Tulis 100% dalam ${targetLang.nativeName} memakai idiom, kontraksi, partikel lisan, dan ritme kalimat penutur asli negara tujuan. DILARANG menerjemahkan kaku kata per kata.`,
      `2. Pertahankan alur cerita, ketukan retensi (pembuka tajam -> eskalasi -> pemancing tengah -> puncak -> penutup interaksi), serta jumlah dan jeda paragraf (sumber memiliki ${sourceParagraphs} paragraf; pisahkan tiap paragraf/adegan dengan TEPAT satu baris kosong untuk jeda napas TTS >= 0.8 detik).`,
      `3. Jaga target durasi lisan (~${dur} detik) agar sesuai tempo bicara ${targetLang.ratePerSec} ${budget.unit}/detik.`,
      `4. Zero Technical Leak: dilarang menyebut istilah produksi seperti Hook, Open Loop, Twist, Cliffhanger, Beat Sheet, Trigger, atau nama bahasa/label.`,
      `5. Keluarkan HANYA naskah VO hasil lokalisasi siap baca TTS tanpa pengantar, tanpa catatan terjemahan, tanpa bullet/markdown (**/#), dan tanpa karakter em dash.`,
      ``,
      `NASKAH SUMBER:`,
      cleanSource
    ].filter(Boolean).join('\n');
  }

  async function translateScriptToTargetLang(arg1, arg2, arg3) {
    let apiKey = '';
    let model = '';
    let sourceScript = '';
    let targetLangCode = '';
    let options = {};

    if (arg1 && typeof arg1 === 'object' && !Array.isArray(arg1)) {
      apiKey = arg1.apiKey || '';
      model = arg1.model || '';
      sourceScript = arg1.sourceScript !== undefined ? arg1.sourceScript : (arg1.scriptText || '');
      targetLangCode = arg1.targetLangCode || arg1.outputLang || (arg1.spec && arg1.spec.outputLang) || '';
      options = {
        ...(arg1.spec && typeof arg1.spec === 'object' ? arg1.spec : {}),
        ...(arg1.options && typeof arg1.options === 'object' ? arg1.options : {})
      };
    } else {
      sourceScript = arg1 || '';
      targetLangCode = arg2 || '';
      options = arg3 && typeof arg3 === 'object' ? arg3 : {};
      apiKey = options.apiKey || '';
      model = options.model || '';
    }

    const prefs = getModelPrefs();
    const targetModel = model || prefs.script || DEFAULT_MODELS.script;
    const prompt = buildTranslateScriptPrompt(sourceScript, targetLangCode, options);

    const json = await geminiFetch(`/models/${encodeURIComponent(targetModel)}:generateContent`, {
      method: 'POST',
      apiKey,
      stage: 'translate',
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.65,
          maxOutputTokens: 8192
        }
      })
    });
    const out = extractTextCandidate(json).replace(/\u2014/g, ', ').trim();
    if (!out) throw new Error(`Model tidak mengembalikan naskah hasil lokalisasi${getGeminiEmptyReason(json)}.`);
    return out;
  }

  async function generateScript({ apiKey, model, spec }) {
    const prefs = getModelPrefs();
    const targetModel = model || prefs.script || DEFAULT_MODELS.script;
    const prompt = buildScriptPrompt(spec);

    const json = await geminiFetch(`/models/${encodeURIComponent(targetModel)}:generateContent`, {
      method: 'POST',
      apiKey,
      stage: 'script',
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 8192
        }
      })
    });
    const out = extractTextCandidate(json).replace(/\u2014/g, ', ');
    if (!out) throw new Error(`Model tidak mengembalikan teks naskah${getGeminiEmptyReason(json)}.`);
    return out;
  }

  async function generateTtsWav({
    apiKey,
    model,
    scriptText,
    voiceName,
    voiceStyle,
    voiceCue,
    outputLang,
    scriptFormula,
    engagementTrigger,
    mood,
    topic,
    storyMode,
    episodeStatus,
    rawPrompt = false
  }) {
    const prefs = getModelPrefs();
    const targetModel = model || prefs.tts || DEFAULT_MODELS.tts;
    const cleanText = String(scriptText || '').trim();
    if (!cleanText) throw new Error('Naskah VO masih kosong.');
    const deliveryPrompt = rawPrompt
      ? cleanText
      : buildVoiceDeliveryPrompt(cleanText, {
        voiceStyle,
        voiceCue,
        outputLang,
        scriptFormula,
        engagementTrigger,
        mood,
        topic,
        storyMode,
        episodeStatus
      });

    const json = await geminiFetch(`/models/${encodeURIComponent(targetModel)}:generateContent`, {
      method: 'POST',
      apiKey,
      stage: 'tts',
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: deliveryPrompt }] }],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voiceName || 'Kore' }
            }
          }
        }
      })
    });

    const parts = json && json.candidates && json.candidates[0] &&
      json.candidates[0].content && json.candidates[0].content.parts;
    const audioPart = Array.isArray(parts) ? parts.find(p => p.inlineData && p.inlineData.data) : null;
    if (!audioPart) {
      const reason = json && json.candidates && json.candidates[0] && json.candidates[0].finishReason;
      throw new Error(`Model (${targetModel}) tidak mengembalikan data audio TTS${reason ? ' [' + reason + ']' : ''}. Pastikan memilih model berkapabilitas TTS seperti gemini-2.5-flash-preview-tts.`);
    }

    const mimeType = audioPart.inlineData.mimeType || 'audio/L16;codec=pcm;rate=24000';
    const wav = pcmBase64ToWav(audioPart.inlineData.data, mimeType);
    const dataUrl = await blobToDataUrl(wav.blob);
    return {
      buffer: wav.buffer,
      blob: wav.blob,
      dataUrl,
      sampleRate: wav.sampleRate,
      mimeType: 'audio/wav',
      deliveryPrompt
    };
  }

  const voiceSampleCache = new Map();
  let voiceSampleAudio = null;

  function stopVoiceSample() {
    if (!voiceSampleAudio) return;
    try {
      voiceSampleAudio.pause();
      voiceSampleAudio.currentTime = 0;
    } catch (_) {}
  }

  async function previewVoiceSample(voiceName, onStatus, options = {}) {
    const notify = (msg, kind = '') => {
      if (typeof onStatus === 'function') {
        try { onStatus(msg, kind); } catch (_) {}
      }
    };
    const opts = options && typeof options === 'object' ? options : {};
    const voice = getVoice(voiceName);
    const styleObj = getVoiceDeliveryStyle(opts.voiceStyle);
    const langSel = getOutputLanguage(opts.outputLang);
    const langObj = resolveOutputLanguage(opts.outputLang, opts.scriptText || '');
    const customCue = String(opts.voiceCue || '').trim();
    const isDefaultCue = !customCue || customCue === buildDefaultVoiceCue({ ...opts, voiceStyle: styleObj.id, outputLang: langSel.code });
    const prefs = getModelPrefs();
    const targetModel = prefs.tts || DEFAULT_MODELS.tts;
    const cacheKey = `${targetModel}::${voice.id}::${styleObj.id}::${langObj.code}::${customCue}`;
    const idbKey = `voice_sample_${voice.id.toLowerCase()}_${styleObj.id}_${langObj.code.toLowerCase()}`;

    let entry = voiceSampleCache.get(cacheKey) || null;
    let cached = Boolean(entry);

    if (!entry && isDefaultCue) {
      const stored = await getPayload(idbKey);
      if (stored && stored.dataUrl && (!stored.model || stored.model === targetModel)) {
        const blob = dataUrlToBlob(stored.dataUrl, stored.mimeType || 'audio/wav');
        const objectUrl = (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function')
          ? URL.createObjectURL(blob)
          : stored.dataUrl;
        entry = {
          voiceName: voice.id,
          voiceStyle: styleObj.id,
          outputLang: langObj.code,
          model: targetModel,
          dataUrl: stored.dataUrl,
          objectUrl,
          sampleRate: stored.sampleRate || 24000
        };
        voiceSampleCache.set(cacheKey, entry);
        cached = true;
      }
    }

    if (!entry) {
      if (!hasUsableKey()) {
        const msg = 'Belum ada Gemini API Key tersimpan. Tambahkan key pada Pengaturan Studio.';
        notify(msg, 'err');
        throw new Error(msg);
      }
      notify(`Membuat contoh suara ${voice.id} (${styleObj.shortLabel}, ${langObj.shortLabel})...`, 'busy');
      const sampleText = typeof langObj.sampleText === 'function'
        ? langObj.sampleText(voice.id)
        : `Halo, ini contoh suara ${voice.id} untuk narasi video Bang Motion kamu. Enak didengar, kan?`;
      const tts = await generateTtsWav({
        model: targetModel,
        voiceName: voice.id,
        voiceStyle: styleObj.id,
        voiceCue: customCue,
        outputLang: langSel.code === 'auto' ? langObj.code : langSel.code,
        scriptFormula: opts.scriptFormula,
        engagementTrigger: opts.engagementTrigger,
        mood: opts.mood,
        storyMode: opts.storyMode,
        episodeStatus: opts.episodeStatus,
        scriptText: sampleText
      });
      const objectUrl = (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function')
        ? URL.createObjectURL(tts.blob)
        : tts.dataUrl;
      entry = {
        voiceName: voice.id,
        voiceStyle: styleObj.id,
        outputLang: langObj.code,
        model: targetModel,
        dataUrl: tts.dataUrl,
        objectUrl,
        sampleRate: tts.sampleRate
      };
      voiceSampleCache.set(cacheKey, entry);
      if (isDefaultCue) {
        putPayload(idbKey, {
          voiceName: voice.id,
          voiceStyle: styleObj.id,
          outputLang: langObj.code,
          model: targetModel,
          dataUrl: tts.dataUrl,
          sampleRate: tts.sampleRate,
          mimeType: 'audio/wav'
        }).catch(() => {});
      }
    }

    stopVoiceSample();
    if (typeof global.Audio === 'function') {
      try {
        voiceSampleAudio = new global.Audio(entry.objectUrl || entry.dataUrl);
        if (typeof voiceSampleAudio.play === 'function') {
          await voiceSampleAudio.play();
        }
      } catch (_) {}
    }

    notify(
      cached
        ? `Memutar sampel suara ${voice.id} (${langObj.shortLabel}, dari cache hemat kuota).`
        : `Memutar contoh suara ${voice.id} (${langObj.shortLabel}).`,
      'ok'
    );
    return { ...entry, cached };
  }

  function buildBeatSheet({ spec = {}, scriptText = '', voMeta = null, starter = null } = {}) {
    const clean = s => String(s || '').replace(/\u2014/g, ', ').replace(/[*_`#]/g, '').replace(/\s+/g, ' ').trim();
    const topic = clean(spec.topic);
    const ctx = getSeriesContext(spec);
    const rawScript = String(scriptText || spec.scriptText || '').trim();
    const rawPoints = String(spec.points || '').trim();
    if (!topic && !rawScript && !rawPoints) {
      throw new Error('Isi Topik, Poin Utama, atau Naskah VO terlebih dahulu sebelum menyusun Beat Sheet.');
    }
    const langSel = getOutputLanguage(spec.outputLang);
    const langObj = resolveOutputLanguage(spec.outputLang, rawScript || rawPoints || topic);

    let chunks = [];
    if (rawScript) {
      chunks = splitSentencesMultilingual(rawScript);
    } else if (rawPoints) {
      chunks = rawPoints.split(/\n+|;\s*/).map(clean).filter(Boolean);
      if (chunks.length <= 1) {
        chunks = rawPoints.split(/(?<=[.!?。！？؟])\s+|,\s+/u).map(clean).filter(Boolean);
      }
    } else {
      const f = getScriptFormula(spec.scriptFormula);
      const subj = ctx.isMultiPart && ctx.seriesTitle ? `${ctx.seriesTitle} (${topic || ctx.episodeLabel})` : topic;
      if (f.id === 'shorts-curiosity') {
        chunks = [
          `Fakta mengejutkan soal ${subj}`,
          `Alasan utama di balik ${subj}`,
          `Dampak tak terduga saat ${subj} diuji`,
          ctx.mustCliffhanger ? `Jembatan ketegangan menuju ${ctx.unitLabel.toLowerCase()} lanjut ${subj}` : `Twist penutup penting tentang ${subj}`
        ];
      } else if (f.id === 'bagaimana-ditemukan') {
        chunks = [
          `Kondisi sebelum ${subj} ditemukan`,
          `Masalah dan percobaan awal ${subj}`,
          `Momen titik balik penemuan ${subj}`,
          ctx.mustCliffhanger ? `Misteri lanjutan di balik ${subj}` : `Wujud modern ${subj} hari ini`
        ];
      } else if (f.id === 'apa-yang-terjadi-jika') {
        chunks = [
          `Skenario ekstrem: jika ${subj} terjadi`,
          `Dampak instan pada detik pertama`,
          `Reaksi berantai ke skala lebih besar`,
          ctx.mustCliffhanger ? `Ancaman susulan belum selesai dari ${subj}` : `Kesimpulan nyata dari eksperimen ${subj}`
        ];
      } else if (f.id === 'evolution-ladder') {
        chunks = [
          `Level dasar dari ${subj}`,
          `Peningkatan tahap menengah ${subj}`,
          `Lompatan ekstrem di puncak ${subj}`,
          ctx.mustCliffhanger ? `Tingkat rahasia berikutnya dari ${subj}` : `Ringkasan perbandingan skala ${subj}`
        ];
      } else if (f.id === 'cerita-dunia') {
        chunks = [
          `Di dunia ini, aturan ${subj} berlaku`,
          `Konflik muncul saat aturan dilanggar`,
          `Eskalasi akibat berantai di dunia cerita`,
          ctx.mustCliffhanger ? `Kejutan menggantung sebelum konflik tamat` : `Resolusi akhir yang mengunci makna`
        ];
      } else {
        chunks = [
          `Masalah nyata seputar ${subj}`,
          `Cara kerja inti ${subj}`,
          `Bukti konkret perubahan ${subj}`,
          ctx.mustCliffhanger ? `Jembatan pertanyaan menuju ${ctx.unitLabel.toLowerCase()} berikutnya` : `Langkah praktis berikutnya`
        ];
      }
    }

    const segs = voMeta && Array.isArray(voMeta.seg) ? voMeta.seg : [];
    const totalDur = voMeta && Number(voMeta.dur) > 0
      ? Number(voMeta.dur)
      : Math.max(5, Math.min(600, Number(spec.dur) || 30));
    const beatCount = segs.length ? Math.max(segs.length, chunks.length) : chunks.length;
    const starterObj = starter || getStarter(spec.starterId);
    const conceptId = getSceneConcept(spec.concept).id;
    const isStickman = starterObj.id === 'stickman' || conceptId === 'stickman';
    const isDiorama = starterObj.id === 'paper-diorama' || conceptId === 'paper-diorama';
    const isCartoonStory = starterObj.id === 'cartoon-story' || conceptId === 'cartoon-story';
    const isAnimatedShorts = starterObj.id === 'animated-shorts' || conceptId === 'animated-shorts';
    const isCaptionsGs = starterObj.id === 'captions-gs' || conceptId === 'captions-gs';
    const stStyle = getStickmanStyle(spec.stickmanStyle);
    const pdStyle = getPaperDioramaStyle(spec.paperDioramaStyle);
    const pdModeMeta = getPaperDioramaModeMeta(pdStyle);
    const csStyle = getCartoonStoryStyle(spec.cartoonStoryStyle);
    const asStyle = getAnimatedShortsStyle(spec.animatedShortsStyle);

    const stopWords = new Set(['yang', 'dan', 'atau', 'dari', 'pada', 'untuk', 'dengan', 'dalam', 'akan', 'bisa', 'jadi', 'karena', 'kalau', 'saat', 'ini', 'itu', 'kamu', 'kita', 'mereka', 'tidak', 'bukan', 'tapi', 'padahal', 'ada', 'lagi', 'aja', 'udah', 'lebih', 'paling', 'sangat', 'hanya', 'the', 'and', 'for', 'with', 'this', 'that', 'from', 'into', 'they', 'have', 'your', 'just']);
    const pickStickmanPose = (text, idx, total) => {
      const low = text.toLowerCase();
      if (/\b(kaget|ternyata|tiba|kejut|aneh|twist|wah|shock|surprise|sudden|bahaya|panik)\b|[驚まさか危]|충격|şaşır|صدمة|مفاجأة/.test(low)) return 'shocked-lean-back';
      if (/\b(kenapa|mengapa|pikir|bingung|tanya|misteri|coba|why|think|wonder|mystery)\b|[なぜ考]|왜|neden|لماذا/.test(low)) return 'thinking-chin';
      if (/\b(gagal|salah|malu|repot|tepok|keliru|rugi|fail|mistake|wrong)\b|[失敗]|실패|hata|فشل/.test(low)) return 'facepalm-slump';
      if (/\b(berhasil|menang|hebat|sukses|selamat|juara|lega|melampaui|success|win|great|finally)\b|[成功勝]|성공|başar|نجاح/.test(low)) return 'excited-leap';
      if (/\b(rahasia|bisik|diam|sembunyi|secret|whisper|quiet|clue)\b|[秘密]|비밀|gizli|سر/.test(low)) return 'secret-whisper';
      if (/\b(jalan|pindah|lanjut|pergi|menuju|melangkah|walk|move|next|step)\b|[歩進]|걷|yürü|امش/.test(low)) return 'walk-stride';
      if (/\b(lihat|tunjuk|bukti|fakta|angka|data|grafik|look|proof|fact|data|chart)\b|[見数字]|보|bak|انظر/.test(low)) return 'confident-point';
      if (idx === 0) return 'presenting-board';
      if (idx === total - 1) return ctx.mustCliffhanger ? 'shocked-lean-back' : 'excited-leap';
      const poseCycle = ['presenting-board', 'confident-point', 'secret-whisper', 'thinking-chin', 'shocked-lean-back', 'facepalm-slump', 'walk-stride', 'excited-leap'];
      return poseCycle[idx % poseCycle.length];
    };

    const pickShotFraming = (idx, total, prevFraming) => {
      let pool = [
        'rule-of-thirds-left (karakter di 30% kiri, papan/properti di 70% kanan)',
        'dramatic-closeup (pembesaran dekat wajah/bahu untuk hook atau twist emosi)',
        'two-character-scene (dua karakter berhadapan saling sahut di sepertiga berlawanan)',
        'rule-of-thirds-right (karakter di 70% kanan, grafik/properti di 30% kiri)',
        'wide-action-stage (panggung perspektif penuh, kolom latar & bingkai depan)'
      ];
      if (isCartoonStory) {
        pool = [
          'medium-shot (pinggang ke atas di sepertiga kiri menghadap properti aktif)',
          'dramatic-closeup (sorot dekat ekspresi wajah, kedipan & lip-sync)',
          'over-the-shoulder-two-shot (bahu lawan bicara di tepi kiri membingkai subjek utama)',
          'reaction-cut (komposisi aksi asimetris dengan gestur puncak)'
        ];
      } else if (!isStickman) {
        pool = [
          'establishing-third-left (subjek utama di 30% kiri + Gentle Glide #world <= 48px)',
          'detail-closeup (push-in halus 1.05x ke properti & tipografi kunci)',
          'split-counter-right (subjek bergeser ke 70% kanan untuk pembanding kontras)',
          'wide-pullback (pull-back 1.01x memperlihatkan kedalaman ruang lengkap)'
        ];
      }
      if (idx === total - 1 && pool.length >= 4) {
        const lastPick = isStickman ? pool[4] : pool[3];
        if (lastPick !== prevFraming) return lastPick;
      }
      let cand = pool[idx % pool.length];
      if (cand === prevFraming) cand = pool[(idx + 1) % pool.length];
      return cand;
    };

    const lines = [];
    if (langSel.code !== 'auto' || langObj.rtl || langObj.noSpaces) {
      lines.push(
        `[Bahasa Output: ${langObj.label} (${langObj.code})${langObj.rtl ? ' | Arah Teks: RTL (dir="rtl")' : ''}${langObj.noSpaces ? ' | Pemisah Karakter CJK Tanpa Spasi' : ''}]`
      );
    }
    if (isStickman) {
      lines.push(`[Gaya Stickman Director: ${stStyle.id} ${stStyle.name} | Rig Berartikulasi Penuh + Rotasi 5 Shot Framing Anti-Monoton]`);
    }
    if (isCartoonStory) {
      lines.push(`[Gaya Cartoon & 3D Story: ${csStyle.id} ${csStyle.name} | 100% Anti-Paper + Lingkungan 4 Lapis DoF Statis]`);
    }
    if (isAnimatedShorts) {
      lines.push(`[Gaya Animated Shorts 2.5D: ${asStyle.id} ${asStyle.name} | Bean-Head 2D + Glider Smootherstep + Flash Pasca-Hook + Procedural SFX]`);
    }
    if (isDiorama) {
      lines.push(`[Material Diorama Aktif: ${pdStyle.id} ${pdStyle.name} | materialMode: ${pdStyle.materialMode}]`);
      lines.push(`[Aturan Material: ${pdStyle.renderRules}]`);
    }
    if (ctx.isMultiPart) {
      const memShort = ctx.seriesMemory ? clean(ctx.seriesMemory).slice(0, 180) : '';
      lines.push(
        `[Kontinuitas ${ctx.unitLabel}: ${ctx.seriesTitle || topic || 'Seri Cerita'} | ${ctx.episodeLabel} (${ctx.episodeStatusObj.label}) | Trigger: ${ctx.effectiveTriggerLabel}${memShort ? ' | Kunci: ' + memShort : ''}]`
      );
    } else if (ctx.triggerObj.id !== 'auto') {
      lines.push(`[Pemicu Penutup: ${ctx.effectiveTriggerLabel}]`);
    }

    let prevFraming = '';
    for (let i = 0; i < beatCount; i++) {
      const t0 = segs[i] ? Number(segs[i][0]) : (totalDur * i) / beatCount;
      const t1 = segs[i] ? Number(segs[i][1]) : (totalDur * (i + 1)) / beatCount;
      const rawLine = chunks[i % chunks.length] || topic;
      const zoneNum = i + 1;
      const framingLabel = pickShotFraming(i, beatCount, prevFraming);
      prevFraming = framingLabel;

      const camGlide = i === 0
        ? `Gentle Glide #world Zona 1 (sine.inOut 1.1s, skala 1.00->1.04, geser <= 40px)`
        : `Gentle Glide #world Zona ${zoneNum} (sine.inOut 1.05s, skala 1.01->1.06, geser <= 50px, handover autoAlpha:0 >= 0.25s sebelum SEG)`;
      const shotFramingField = `${framingLabel} | ${camGlide}`;

      const dirTag = langObj.rtl ? ', dir="rtl"' : '';
      const cjkTag = langObj.noSpaces ? ', pemecah karakter CJK' : '';
      let actingField;
      if (isStickman) {
        const pose = pickStickmanPose(rawLine, i, beatCount);
        actingField = `Pose '${pose}' (Anticipation 0.15s + Follow-Through kepala & aksesori berayun), alis ekspresif, pupil melirik ke properti aktif, kedip 2.8-3.6s, mulut 4 bentuk sinkron kata${dirTag}${cjkTag}`;
      } else if (isCartoonStory) {
        actingField = `Rig 2.5D/3D '${csStyle.id}' (bebas kertas), pernapasan torso squash-stretch + kedip alami + pupil melirik + lip-sync 4 bentuk aktif di live(t)${dirTag}${cjkTag}`;
      } else if (isAnimatedShorts) {
        actingField = i === 0
          ? `Hook paradoks cepat + flash putih 4-frame di akhir segmen, karakter bean-head '${asStyle.id}' reaksi 0-3 frame sebelum kata kunci + kedip 4-frame + push-in kontinu${dirTag}${cjkTag}`
          : `Karakter bean-head '${asStyle.id}' berpose ekspresif + lip-sync 4 bentuk + dutch tilt/impact flip-shake pada klimaks + SFX prosedural sinkron di live(t)${dirTag}${cjkTag}`;
      } else if (isDiorama) {
        actingField = i === 0
          ? `Masuk subjek halus + ${pdModeMeta.beatLayerCue}${dirTag}${cjkTag}`
          : `Handover objek lama autoAlpha:0 >= 0.25s sebelum SEG, paralaks linear #world (${pdStyle.materialMode}) + gerak di grup tanpa filter${dirTag}`;
      } else if (isCaptionsGs) {
        actingField = `Takarir Word-Synced pop 5-frame${cjkTag}${dirTag} + sorot kata aktif (#FFD21F) bebas green-spill`;
      } else {
        actingField = `Masuk subjek berstagger 60ms, aksen mikro lokal + gerak periodik murni di live(t)${dirTag}${cjkTag}`;
      }
      if (i === 0 && ctx.isMultiPart) {
        actingField += ` + kunci konsistensi karakter & palet ${ctx.unitLabel.toLowerCase()}`;
      }
      if (i === beatCount - 1) {
        actingField += ` + Isyarat 3 Detik Terakhir (${ctx.effectiveTriggerLabel}): ${ctx.visualTriggerCue}`;
      }

      const keywords = extractKeywordsMultilingual(rawLine, stopWords, langObj);
      let envPropField;
      if (isCaptionsGs) {
        envPropField = `Latar chroma #00FF00 murni tanpa spill (${keywords.join(', ') || topic || 'teks'}${dirTag})`;
      } else if (isCartoonStory) {
        envPropField = `Lingkungan ruangan 4 lapis (#envBg DoF statis, #envMid, #envStage, #envFg) + properti interaktif ${keywords.join(' & ') || topic || 'cerita'} (${csStyle.materialMode}, bebas kertas)`;
      } else if (isAnimatedShorts) {
        envPropField = `Panggung 2.5D 5-lapis Canvas (langit, awan, bukit+kabut, kota ber-ink #0B0A0C, dek+siluet depan) + efek komik ${keywords.join(' & ') || topic || 'aksi'} (${asStyle.id})`;
      } else if (isDiorama) {
        envPropField = `${pdModeMeta.stageDesc} + ${pdModeMeta.propPrefix} ${keywords.join(' & ') || topic || 'cerita'} (${pdStyle.materialMode}, Zero Filter Shimmer)`;
      } else {
        envPropField = `Latar studio 4 lapis (#layerFar..#layerFg, Zero Filter Shimmer) + properti interaktif ${keywords.join(' & ') || topic || 'cerita'} + #groundShadow dinamis`;
      }
      if (i === beatCount - 1 && !isCaptionsGs) {
        envPropField += ` + ${ctx.triggerObj.propCue}`;
      }

      const verbatimLine = rawScript
        ? rawLine
        : extractScreenWordsMultilingual(rawLine, langObj);
      const numLabel = String(i + 1).padStart(2, '0');
      lines.push(
        `Beat ${numLabel} (${t0.toFixed(2)}s - ${t1.toFixed(2)}s): [Shot Framing & Posisi Karakter: ${shotFramingField}] + [Akting Tubuh, Ekspresi Wajah & Secondary Motion: ${actingField}] + [Latar Lingkungan 4 Lapis & Properti Interaktif: ${envPropField}] + [Takarir Verbatim: "${verbatimLine}"]`
      );
    }
    return lines.join('\n');
  }

  function getStarterPromptGuide(starter, stickmanStyle = 'SD1', paperDioramaStyle = 'PD1', captionsGsStyle = 'GC1', captionStyle = 'compact-pop', cartoonStoryStyle = 'CS1', animatedShortsStyle = 'AS1') {
    const id = starter && starter.id ? starter.id : 'kartun';
    if (id === 'opener') {
      return [
        `- Mesin 01 Opener 3D (opener-konsep.md): tonjolkan kilau 3D terukur, angka/grafik hidup, serta transisi yang dibawa benda atau whip kamera; hindari kerangka klise hook -> 3 kartu -> CTA serta ganti placeholder abu-abu/nebula.`
      ];
    }
    if (id === 'kontinu') {
      return [
        `- Mesin 02 Explainer Kontinu (explainer.md): pertahankan satu subjek utama melaju di dunia parallax yang mengalir, garis/diagram menggambar diri, angka menyatu di ruang dunia, dan sudut pandang berganti.`
      ];
    }
    if (id === 'panggung') {
      return [
        `- Mesin 07 Kartun Panggung (kartun-panggung.md): rig sendi ekspresif wajib lewat proxy J() tanpa menyentuh sendi langsung via GSAP, minimal 10 elemen panggung hidup lewat live(t), zoom 1.08 sampai 1.95, nol caption overlay (teks hanya diegetik di panggung).`
      ];
    }
    if (id === 'canvas') {
      return [
        `- Mesin 08 Canvas Shorts Paket C: susun adegan di array SCENES [{ id, dur, draw(ctx, s) }] cocok dengan DUR/PARA, gradasi pencahayaan berlapis, bayangan lembut, transisi mulus +-0.35 dtk, Web Audio s.sfx() sinkron gerakan, s.caption() di safe zone, serta ekspor kanvas langsung.`
      ];
    }
    if (id === 'stickman') {
      const st = getStickmanStyle(stickmanStyle);
      const cap = getCaptionDisplayStyle(captionStyle);
      return [
        `- Mesin 09 Stickman Director (references/stickman-director.md, assets/starter-stickman.html): kunci gaya ${st.id} (${st.label}), hapus total stickman lidi kaku dan komposisi diam di CX; gunakan rig karakter berartikulasi penuh (kepala, leher, torso squash-stretch, lengan/tangan gestur jari, kaki/sepatu, #groundShadow dinamis, aksesori berayun secondary motion) lewat proxy J(), rig wajah multi-lapis (alis independen, pupil melirik properti aktif, kedip 2.8-3.6s, mulut 4 bentuk sinkron kata), 8 pose POSE_LIBRARY ber-Anticipation 0.12-0.18s & Follow-Through, rotasi 5 Shot Framing anti-monoton (rule-of-thirds-left, rule-of-thirds-right, dramatic-closeup, two-character-scene, wide-action-stage), 4 mode STYLE_CAP (${cap.id}) + pembobotan kata & tanda baca verbatim + CJK/RTL, Gentle Camera Glide, Zero Filter Shimmer, Clean Scene Handover, serta Hybrid AI Sprite window.STAGE_ASSETS & SFX CC0 deterministik di live(t).`
      ];
    }
    if (id === 'paper-diorama') {
      const pd = getPaperDioramaStyle(paperDioramaStyle);
      const cap = getCaptionDisplayStyle(captionStyle);
      const stageDesc = getPaperDioramaStageDesc(pd);
      return [
        `- Mesin 10 Paper Diorama Multi-Material (references/paper-diorama.md, assets/starter-paper-diorama.html): kunci gaya terpilih ${pd.id} (${pd.label} | materialMode: ${pd.materialMode}), bangun minimal 4 lapis kedalaman ${stageDesc}, patuhi penuh aturan material utama (${pd.renderRules}), tampilan ${pd.visualSpec}, serta pertahankan dukungan applyTheme() + window.OPENER.setStyle(), terapkan Zero Filter Shimmer (elemen/grup berfilter SVG wajib statis atau hanya ikut bergeser linear bersama #world dengan will-change: transform tanpa osilasi Math.sin, sementara elemen bergerak ditaruh di grup saudara tanpa filter; pastikan nol artefak bilah vertikal gelap di tengah panggung), gerakkan kamera paralaks linear #world deterministik di live(t) dengan Gentle Camera Glide (sine.inOut/power1.inOut 0.9s-1.2s, maks 60px X/Y, skala 1.00-1.06 tanpa tepi kosong), selesaikan keluar objek segmen sebelumnya (autoAlpha: 0) minimal 0.25s sebelum SEG[i] (Clean Scene Handover), kunci bentuk caption STYLE_CAP = '${cap.id}' (${cap.label}: ${cap.renderRules}), serta jalankan Word-Synced Caption VERBATIM berbobot panjang karakter + jeda tanda baca WCAG AA (>= 4.5:1) di dalam safe zone 9:16 (atas >= 190px, bawah >= 260px, sisi >= 72px).`
      ];
    }
    if (id === 'captions-gs') {
      const gs = getCaptionsGsStyle(captionsGsStyle);
      return [
        `- Mesin 11 Green-Screen Captions (assets/starter-captions-greenscreen.html): kunci gaya takarir terpilih ${gs.id} (${gs.label}: ${gs.visualSpec}), render takarir kinetik Word-Synced 2-3 kata aman dari glue word + pop 5-frame sinkron SEG dan PARA di live(t), latar hijau chroma-key murni #00FF00 (dukung ?bg=dark dan ?bg=transparent serta setBg), outline solid tegas bebas green-spill, terkunci di safe zone 9:16 (atas >= 190px, bawah >= 260px, sisi >= 72px).`
      ];
    }
    if (id === 'cartoon-story') {
      const cs = getCartoonStoryStyle(cartoonStoryStyle);
      const cap = getCaptionDisplayStyle(captionStyle);
      return [
        `- Mesin 12 Cartoon & 3D Character Story (references/cartoon-story.md, assets/starter-cartoon-story.html): kunci gaya terpilih ${cs.id} (${cs.label} | materialMode: ${cs.materialMode}), 100% BEBAS elemen kertas/diorama (${cs.renderRules}), bangun lingkungan ruangan 4 lapis (#envBg, #envMid, #envStage, #envFg) dengan depth-of-field statis bebas filter shimmer, rotasi 4 shot framing anti-monoton (medium-shot, dramatic-closeup, over-the-shoulder-two-shot, reaction-cut), gerakkan napas + kedip + pupil + lip-sync 4 bentuk aktif di live(t), Gentle Camera Glide, Clean Scene Handover, dan kunci STYLE_CAP = '${cap.id}' + CJK/RTL WCAG AA (>= 4.5:1) di safe zone 9:16.`
      ];
    }
    if (id === 'animated-shorts') {
      const as = getAnimatedShortsStyle(animatedShortsStyle);
      const cap = getCaptionDisplayStyle(captionStyle);
      return [
        `- Mesin 13 Animated Shorts (assets/starter-animated-shorts.html, pola claude-animated-shorts): kunci gaya terpilih ${as.id} (${as.label}: ${as.visualSpec}), bangun dunia 2.5D 5-lapis di Canvas (langit bergradien, awan deterministik, bukit berkabut, bangunan kota ber-ink #0B0A0C, dek panggung & siluet foreground), gambar karakter 2D bean-head ber-ink outline plum (#241726) + shadedFill + kedip 4-frame + lip-sync 4 bentuk lewat Pen & drawBeanChar(), pakai kamera smootherstep glide + push-in kontinu (nol dead frame >= 4f) + 4-frame white flash (FLASH_AT) pasca-hook + impact flip-shake 7 frame + efek 2D (fxBurst, fxStars, fxCreak, fxPuff), picu SFX Web Audio prosedural deterministik (whoosh, flash, stomp, snap, creak, pop, ding) bisu saat ?clean=1, sinkron ketat SEG[] & DUR lewat live(t), serta kunci STYLE_CAP = '${cap.id}' + CJK/RTL WCAG AA (>= 4.5:1) di safe zone 9:16.`
      ];
    }
    return [
      `- Mesin Kolase (${starter.num} ${starter.name}, explainer.md): pakai stiker siluet SVG berlapis bertepi kertas (#F3EEDD), selotip bergerigi (.tape), stempel dampak + bump(), kamera close-up -> meluncur -> zoom out paralel dengan say(), tanpa kotak kartu kaku (.cut.card) dan tanpa URL gambar eksternal.`
    ];
  }

  function buildShortsPacingRules(ratio = '9:16', isAnimatedShorts = false) {
    if (ratio !== '9:16' && !isAnimatedShorts) return [];
    return [
      `- Pedoman Pacing & Koreografi Shorts Vertikal (adaptasi claude-animated-shorts):`,
      `  * Hook 0-4 Detik Tanpa Basa-Basi: buka langsung dengan fakta paradoks atau klaim mengejutkan (10-16 kata) sejak frame 1-4 tanpa intro/logo/salam, lalu tutup beat hook dengan 4-frame white flash transition (FLASH_AT) menuju setting cerita.`,
      `  * Ritme Eskalasi & Formula 6-Ketukan: tempo padat (~3.5-4.1 kata/dtk tanpa jeda mati >0.25s), naikkan taruhan visual tiap 4-7 detik (Hook -> Setting konkret -> Eskalasi 3+ ketukan -> Snap/Misteri -> Analogi sehari-hari -> Callback twist tepat di kata terakhir tanpa CTA klise).`,
      `  * Kamera Anti-Diam & Reaksi Mendahului Kata: dilarang menahan frame diam >= 4 frame — pertahankan creeping push-in halus (0.15-0.35%/frame, naik ~0.6%/frame pada kata kunci), gunakan transisi smootherstep glide, dutch tilt +-3..4.5 deg pada drama, impact flip-shake 7 frame saat benturan/snap, dan pastikan reaksi visual/ekspresi mendarat 0-3 frame (0.05-0.10s) sebelum kata pemicunya.`,
      `  * Komposisi Vertikal 9:16: tempatkan fokus wajah/mata subjek di sepertiga atas-tengah agar bebas dari UI bawah, dan kunci takarir kinetik 1-3 kata di zona aman (.safe: atas >= 190px, bawah >= 260px, sisi >= 72px).`
    ];
  }

  function buildPrompt({ spec, starter, scriptText, voMeta, stickmanAssets }) {
    const ratio = spec.ratio === '9:16' ? '9:16' : '16:9';
    const dim = ratio === '9:16' ? '1080x1920 (portrait)' : '1920x1080 (landscape)';
    const dur = voMeta && voMeta.dur ? voMeta.dur.toFixed(2) : Math.max(3, Math.min(600, Number(spec.dur) || 30));
    const mood = (spec.mood || '').trim() || 'Turunkan langsung dari karakter produk/topik di Style Brief';
    const points = (spec.points || '').trim() || 'Susun 3 sampai 5 adegan visual yang kuat dari topik di atas.';
    const beatSheet = String(spec.beatSheet || '').trim();
    const ctx = getSeriesContext(spec);
    const styleDir = getStyleDir(spec.styleDir);
    const concept = getSceneConcept(spec.concept);
    const stStyle = getStickmanStyle(spec.stickmanStyle);
    const pdStyle = getPaperDioramaStyle(spec.paperDioramaStyle);
    const gsStyle = getCaptionsGsStyle(spec.captionsGsStyle);
    const csStyle = getCartoonStoryStyle(spec.cartoonStoryStyle);
    const asStyle = getAnimatedShortsStyle(spec.animatedShortsStyle);
    const capStyle = getCaptionDisplayStyle(spec.captionStyle);
    const hasScript = String(scriptText || '').trim();
    const langSel = getOutputLanguage(spec.outputLang);
    const langObj = resolveOutputLanguage(spec.outputLang, hasScript || spec.points || spec.topic);
    const isStickman = starter.id === 'stickman' || concept.id === 'stickman';
    const isPaperDiorama = starter.id === 'paper-diorama' || concept.id === 'paper-diorama';
    const isCaptionsGs = starter.id === 'captions-gs' || concept.id === 'captions-gs';
    const isCartoonStory = starter.id === 'cartoon-story' || concept.id === 'cartoon-story';
    const isAnimatedShorts = starter.id === 'animated-shorts' || concept.id === 'animated-shorts';
    const refParts = String(starter.refs || '').split(',').map(s => s.trim()).filter(Boolean);
    if (isStickman && !refParts.includes('references/stickman-director.md')) refParts.unshift('references/stickman-director.md');
    if (isPaperDiorama && !refParts.includes('references/paper-diorama.md')) refParts.unshift('references/paper-diorama.md');
    if (isCartoonStory && !refParts.includes('references/cartoon-story.md')) refParts.unshift('references/cartoon-story.md');
    if (!refParts.includes('references/architecture.md')) refParts.push('references/architecture.md');
    const refList = refParts.join(', ');

    const starterGuides = [...getStarterPromptGuide(starter, stStyle.id, pdStyle.id, gsStyle.id, capStyle.id, csStyle.id, asStyle.id)];
    if (isStickman && starter.id !== 'stickman') starterGuides.push(...getStarterPromptGuide(getStarter('stickman'), stStyle.id, pdStyle.id, gsStyle.id, capStyle.id, csStyle.id, asStyle.id));
    if (isPaperDiorama && starter.id !== 'paper-diorama') starterGuides.push(...getStarterPromptGuide(getStarter('paper-diorama'), stStyle.id, pdStyle.id, gsStyle.id, capStyle.id, csStyle.id, asStyle.id));
    if (isCaptionsGs && starter.id !== 'captions-gs') starterGuides.push(...getStarterPromptGuide(getStarter('captions-gs'), stStyle.id, pdStyle.id, gsStyle.id, capStyle.id, csStyle.id, asStyle.id));
    if (isCartoonStory && starter.id !== 'cartoon-story') starterGuides.push(...getStarterPromptGuide(getStarter('cartoon-story'), stStyle.id, pdStyle.id, gsStyle.id, capStyle.id, csStyle.id, asStyle.id));
    if (isAnimatedShorts && starter.id !== 'animated-shorts') starterGuides.push(...getStarterPromptGuide(getStarter('animated-shorts'), stStyle.id, pdStyle.id, gsStyle.id, capStyle.id, csStyle.id, asStyle.id));

    const extraStarterLines = [];
    if (isStickman && starter.id !== 'stickman') extraStarterLines.push('- Starter Referensi Stickman: assets/starter-stickman.html');
    if (isPaperDiorama && starter.id !== 'paper-diorama') extraStarterLines.push('- Starter Referensi Paper Diorama: assets/starter-paper-diorama.html');
    if (isCaptionsGs && starter.id !== 'captions-gs') extraStarterLines.push('- Starter Referensi Green-Screen Captions: assets/starter-captions-greenscreen.html');
    if (isCartoonStory && starter.id !== 'cartoon-story') extraStarterLines.push('- Starter Referensi Cartoon & 3D Story: assets/starter-cartoon-story.html');
    if (isAnimatedShorts && starter.id !== 'animated-shorts') extraStarterLines.push('- Starter Referensi Animated Shorts: assets/starter-animated-shorts.html');

    const safeTopicCmd = String(spec.topic || 'topik video').replace(/["`$\r\n]/g, ' ').trim() || 'topik video';
    const hasAiAssets = Boolean(stickmanAssets && (stickmanAssets.bg || (Array.isArray(stickmanAssets.sprites) && stickmanAssets.sprites.length)));
    const stickmanExtraLines = [
      ...(isStickman ? [
        `- Gaya Stickman Director Terkunci (STYLE_ID): ${stStyle.id} (${stStyle.label})`,
        `- Style-Lock Prompt Gaya ${stStyle.id}: ${stStyle.promptLock}`,
        hasAiAssets
          ? `- Mode Hybrid AI Asset Aktif: window.STAGE_ASSETS berisi ${stickmanAssets.bg ? '1 latar panggung AI' : 'latar vektor'} dan ${(stickmanAssets.sprites || []).length} sprite karakter AI sudah disuntikkan otomatis ke HTML starter/akhir.`
          : `- Alur Aset Lokal Antigravity/Termux (jika pakai Gemini Image API): jalankan node scripts/generate-stickman-assets.mjs --kind bg --style ${stStyle.id} --topic "${safeTopicCmd}" --ratio ${ratio} --output scratch/bg.png dan node scripts/generate-stickman-assets.mjs --kind sprite --style ${stStyle.id} --topic "${safeTopicCmd}" --ratio ${ratio} --output scratch/sprite.png sebelum menyuntikkan window.STAGE_ASSETS ke index.html final (atau gunakan mode fallback rig vektor berartikulasi penuh).`
      ] : []),
      ...(isPaperDiorama ? [
        `- Gaya Paper Diorama Terkunci (STYLE_ID): ${pdStyle.id} (${pdStyle.label})`,
        `- Mode Material Aktif (materialMode): ${pdStyle.materialMode}`,
        `- Aturan Material Wajib (renderRules ${pdStyle.id}): ${pdStyle.renderRules}`,
        `- Spesifikasi Tampilan ${pdStyle.id}: ${pdStyle.visualSpec}`,
        `- Style-Lock Visual ${pdStyle.id}: ${pdStyle.promptLock}`
      ] : []),
      ...(isCartoonStory ? [
        `- Gaya Cartoon & 3D Story Terkunci (STYLE_ID): ${csStyle.id} (${csStyle.label})`,
        `- Mode Material Aktif (materialMode): ${csStyle.materialMode}`,
        `- Aturan Material Wajib Anti-Paper (renderRules ${csStyle.id}): ${csStyle.renderRules}`,
        `- Spesifikasi Tampilan ${csStyle.id}: ${csStyle.visualSpec}`,
        `- Style-Lock Visual ${csStyle.id}: ${csStyle.promptLock}`
      ] : []),
      ...(isAnimatedShorts ? [
        `- Gaya Animated Shorts 2.5D Terkunci (STYLE_ID): ${asStyle.id} (${asStyle.label})`,
        `- Spesifikasi Tampilan ${asStyle.id}: ${asStyle.visualSpec}`,
        `- Style-Lock Visual ${asStyle.id}: ${asStyle.promptLock}`
      ] : []),
      ...(isCaptionsGs ? [
        `- Gaya Takarir Green-Screen Terkunci (STYLE_ID): ${gsStyle.id} (${gsStyle.label})`,
        `- Spesifikasi Tipografi ${gsStyle.id}: ${gsStyle.visualSpec}`,
        `- Style-Lock Takarir ${gsStyle.id}: ${gsStyle.promptLock}`
      ] : []),
      ...(!isCaptionsGs && starter.id !== 'panggung' ? [
        `- Gaya Bentuk & Animasi Caption Terkunci (STYLE_CAP): ${capStyle.id} (${capStyle.label})`,
        `- Aturan Tampilan Caption (${capStyle.id}): ${capStyle.renderRules}`,
        `- Dukungan ?capStyle=${capStyle.id} & window.OPENER.setCapStyle()`
      ] : [])
    ];

    const langExtraLines = [
      `- Bahasa Output & Takarir: ${langSel.code === 'auto' ? `Otomatis (${langObj.nativeName} / ${langObj.code})` : `${langObj.label} (${langObj.code})`}. Setel <html lang="${langObj.htmlLang}"${langObj.rtl ? ' dir="rtl"' : ''}> dan pastikan font fallback mendukung aksara ${langObj.nativeName}.`,
      langObj.noSpaces
        ? `- Pemisah Kata Takarir CJK (${langObj.code}): teks tidak memakai spasi; gunakan Intl.Segmenter atau pemecah chunk 2-4 karakter deterministik di fungsi pemecah kata takarir (dilarang hanya mengandalkan split(/\\s+/)).`
        : '',
      langObj.rtl
        ? `- Dukungan RTL (${langObj.code}): wajib setel dir="rtl", direction: rtl, unicode-bidi: isolate, dan letter-spacing: 0 pada kontainer takarir (.cap-line, .cap-kinetic) serta <html lang="ar" dir="rtl">.`
        : ''
    ].filter(Boolean);

    let audioInstr = 'Tanpa suara/VO (visual murni).';
    if (voMeta && voMeta.snippet && hasScript) {
      audioInstr = `Gunakan <audio id="vo"> dengan naskah VERBATIM 100% dan timing berikut (WAJIB memotong Naskah VO kata demi kata ke dalam say(i, ...) sesuai urutan segmen SEG; DILARANG KERAS meringkas, memparafrase, menerjemahkan ulang, atau mengganti satu kata pun dari scriptText):\n\nNaskah VO:\n${hasScript}\n\nTiming Deteksi Jeda:\n${voMeta.snippet}`;
    } else if (voMeta && voMeta.snippet) {
      audioInstr = `Sinkronkan adegan ke timing audio VO berikut (<audio id="vo">):\n${voMeta.snippet}`;
    } else if (hasScript) {
      audioInstr = `Gunakan naskah VO berikut (<audio id="vo">) secara VERBATIM 100% (WAJIB memecah Naskah VO kata demi kata ke dalam say(i, ...) tanpa meringkas atau mengubah satu kata pun):\n${hasScript}`;
    } else if (spec.audioMode === 'new-vo') {
      const targetLangText = langSel.code !== 'auto'
        ? `${langObj.nativeName} (${langObj.code})`
        : 'bahasa yang selaras dengan input pengguna';
      audioInstr = `Sertakan naskah VO lengkap berbahasa ${targetLangText} layaknya penutur asli sesuai durasi di pesan penyerahan agar bisa direkam dan disinkronkan.`;
    } else if (spec.audioMode === 'use-vo') {
      audioInstr = 'Siapkan <audio id="vo" src="" preload="auto"> beserta konstanta SEG, PARA, dan DUR.';
    }

    const portraitNotes = ratio === '9:16'
      ? `- Kontras & Safe Zone 9:16: latar tunduk pada keterbacaan teks; setel ASPECT = '9:16' (1080x1920), reflow vertikal, bungkus teks judul max-width 920px, dan jaga elemen penting di dalam safe zone (.safe: atas >= 190px, bawah >= 260px, sisi >= 72px) sambil menjaga latar full-bleed.`
      : `- Kontras & Rasio 16:9: latar tunduk pada keterbacaan teks (luminance kantong teks <= 25% atau >= 80%); setel ASPECT = '16:9' (1920x1080) dan dukung ?ratio=9:16.`;

    const shortsPacingLines = buildShortsPacingRules(ratio, isAnimatedShorts);

    const conceptRecipe = concept.id === 'paper-diorama'
      ? getPaperDioramaConceptRecipe(pdStyle)
      : (concept.id === 'cartoon-story'
        ? `Cartoon & 3D Character Story (references/cartoon-story.md, preset ${csStyle.id} ${csStyle.name}): ${csStyle.renderRules}`
        : concept.recipe);

    const workflowStep = spec.execMode === 'brief-first'
      ? 'Ikuti alur SKILL.md: tampilkan Style Brief + rundown penyutradaraan per segmen SEG terlebih dahulu untuk saya setujui sebelum menulis kode.'
      : 'Susun Style Brief ringkas di awal pesan, lalu langsung bangun output sebagai satu berkas index.html mandiri.';

    return [
      `Bertindaklah sebagai Sutradara & Animator Profesional menggunakan skill bang-motion (SKILL.md) dan patuhi AGENTS.md untuk membuat motion graphic web.`,
      ``,
      `=== BAGIAN A: KONTRAK INTI & STANDAR PENYUTRADARAAN PROFESIONAL ===`,
      `- Wajib Per Segmen SEG (Sutradara & Animator Profesional): setiap segmen SEG[i] WAJIB merinci keempat unsur berikut secara nyata di adegan:`,
      `  1. [Shot Framing & Posisi Karakter]: wajib berganti dari segmen sebelumnya (anti-monoton terkunci diam di tengah layar); gunakan rotasi rule-of-thirds-left/right, dramatic-closeup, two-character-scene / over-the-shoulder, dan wide-action-stage.`,
      `  2. [Akting Tubuh, Ekspresi Wajah & Secondary Motion]: gunakan rig berartikulasi penuh (kepala, leher, torso squash-stretch, lengan/tangan gestur jari, kaki/sepatu, #groundShadow dinamis, aksesori berayun secondary motion) dengan Anticipation (0.12-0.18s) & Follow-Through, alis independen, pupil melirik properti aktif, kedip 2.8-3.6s, dan mulut 4 bentuk sinkron kata.`,
      `  3. [Latar Lingkungan 4 Lapis & Properti Interaktif]: bangun kedalaman 4 lapis hidup + properti interaktif kontekstual di panggung (atau 100% bebas kertas/diorama untuk gaya non-kertas).`,
      `  4. [Takarir Verbatim]: bila scriptText tersedia, potong naskah 100% VERBATIM kata demi kata ke dalam say(i, ...) sesuai urutan SEG tanpa meringkas atau mengganti satu kata pun.`,
      `- Pembobotan Waktu Kata & Tanda Baca (live(t)): hitung durasi sorot tiap kata di say()/live(t) berdasarkan panjang karakter efektif ditambah bobot jeda mikro tanda baca (koma/titik koma +1.8, titik/tanda tanya/seru +3.0, elipsis +3.2), bukan pembagian waktu rata linear; munculkan teks di SEG[i] + 0.12 dan keluarkan ~0.30 dtk sebelum SEG[i+1].`,
      `- Kontras WCAG AA (>= 4.5:1) & Fisika Keyframe (live(t)): seluruh teks & takarir wajib memenuhi kontras WCAG AA >= 4.5:1; pakai power3.out / expo.out (back.out hanya aksen mikro lokal) + stagger 50-90ms; hitung gerak mikro berulang langsung dari t = tl.time() pada onUpdate (nol repeat: -1, Math.random(), Date.now(), atau performance.now()).`,
      `- Gentle Camera Glide (Wajib Semua Starter 01-12): perpindahan kamera #world antar-segmen SEG[i] dibatasi maksimal 60px pada sumbu X/Y dan perubahan skala maksimal 0.06 (1.00 ke 1.06) dengan kurva easing halus sine.inOut atau power1.inOut berdurasi 0.9s hingga 1.2s (dilarang lonjakan kamera instan atau easing back.out/elastic pada #world dan lapisan latar).`,
      `- Zero Filter Shimmer (Wajib Semua Starter 01-12): dilarang keras menerapkan osilasi Math.sin atau gerak berulang pada grup/elemen SVG yang memiliki atribut filter="url(#...)" (feDropShadow, feGaussianBlur, feTurbulence). Elemen berfilter harus statis atau hanya ikut bergeser linear bersama kamera #world dengan will-change: transform.`,
      `- Clean Scene Handover (Wajib Semua Starter 01-12): sebelum properti, karakter, atau ilustrasi adegan baru masuk pada SEG[i], objek adegan sebelumnya wajib sudah selesai keluar (autoAlpha: 0) minimal 0.25s sebelum SEG[i] dimulai agar tidak terjadi dua objek adegan bertumpuk di layar.`,
      portraitNotes,
      ...shortsPacingLines,
      `- Anti-Kartu Kaku, Anti-Boilerplate & Anti-Label Klise: bangun visual konkret dari narasi dan GANTI TOTAL seluruh teks/properti bawaan starter; DILARANG KERAS menyisakan placeholder starter ("GANTI", "PLAT NAMA", "LOREM IPSUM"), elemen DOM/SVG yatim tak terpakai, kotak kartu generik (.cut.card), atau label nomor arsip klise (BUKTI 01, POIN 1, BAGIAN 1, STEP 1) kecuali konsep visual-journalism atau white-catalog dipilih eksplisit.`,
      `- Kontrak Durasi Panjang (> 60 Detik) & Koreografi Penuh SEG[0]..SEG[N]: timeline (tl) dan koreografi visual WAJIB diisi penuh untuk SETIAP segmen dari SEG[0] hingga SEG[N] sampai akhir DUR (${dur} detik; DILARANG berhenti setelah SEG[1], berhenti di 45 detik, atau membiarkan segmen akhir kosong); gunakan fungsi builder SVG/Canvas modular agar kode tetap ringkas meski memuat 10-16+ segmen SEG, dan pastikan baris penutup </html> selalu ditulis tuntas tanpa terpotong.`,
      `- Pertahankan kontrak window.OPENER ({ W, H, DURATION, tl, ready, seek, seekFrame, clipsReady, play }), kompatibilitas file:// satu berkas HTML mandiri, dan tombol/input/select sentuh >= 48px + Export Video tahan memori >60s (WebCodecs + mp4-muxer@5.1.3 dengan try/finally vf.close() & encodeQueueSize <= 4, fallback MediaRecorder start(1000)) pada mode ?debug=1.`,
      ``,
      `=== BAGIAN B: PANDUAN SPESIFIK MESIN STARTER (${starter.num} ${starter.name}) ===`,
      ...starterGuides,
      ``,
      `=== BAGIAN C: SPESIFIKASI PROYEK, ARAH GAYA, KONSEP & TIMING ===`,
      `- Topik / Produk: ${spec.topic}`,
      `- Format Cerita: ${ctx.storyModeObj.label}`,
      ...(ctx.isMultiPart ? [
        `- ${ctx.isLongform ? 'Judul Video Panjang' : 'Nama Seri'}: ${ctx.seriesTitle || spec.topic}`,
        `- Posisi ${ctx.unitLabel}: ${ctx.episodeLabel} (${ctx.episodeStatusObj.label})`,
        `- Kunci Konsistensi Karakter, Latar #world & Memori ${ctx.isLongform ? 'Antar-Babak' : 'Seri'}: ${ctx.seriesMemory || `Belum ada catatan ${ctx.unitLabel.toLowerCase()} sebelumnya; kunci desain karakter, palet warna, dan struktur panggung #world sejak bagian pembuka ini.`}`,
        `- Arahan Kontinuitas Visual ${ctx.unitLabel}: pertahankan proporsi karakter, palet warna, gaya garis, dan elemen latar #world agar seragam dari ${ctx.unitLabel} 1 hingga bagian Final.`
      ] : []),
      `- Pemicu Interaksi Penutup (Trigger): ${ctx.effectiveTriggerLabel}`,
      `  Isyarat Visual 3 Detik Terakhir (SEG Penutup): ${ctx.visualTriggerCue}`,
      `- Starter Wajib: ${starter.file} (${starter.name})`,
      ...extraStarterLines,
      ...stickmanExtraLines,
      ...langExtraLines,
      `- Referensi Wajib Dibaca: ${refList}`,
      `- Rasio & Resolusi: ${ratio} (${dim})`,
      `- Target Durasi (DUR): ${dur} detik`,
      `- Mood / Warna Brand: ${mood}`,
      `- Arah Gaya Visual: ${styleDir.label}`,
      `  Resep Arah Gaya: ${styleDir.recipe}`,
      `- Konsep & Kerangka Adegan: ${concept.label}`,
      `  Resep Kerangka Adegan: ${conceptRecipe}`,
      `- Suara / VO: ${audioInstr}`,
      `- Poin Utama / Alur Cerita:`,
      points,
      ...(beatSheet ? [`- Rencana Beat Sheet per Segmen (WAJIB diikuti):`, beatSheet] : []),
      ``,
      `Langkah Kerja: ${workflowStep}`
    ].join('\n');
  }

  function extractHtmlCode(rawText) {
    let text = String(rawText || '').trim();
    const fences = [...text.matchAll(/```(?:html)?\s*([\s\S]*?)```/gi)].map(m => m[1].trim()).filter(Boolean);
    if (fences.length) {
      text = fences.find(b => /<!doctype\s+html|<html\b|<body\b|<canvas\b/i.test(b)) || fences[0];
    }
    const docStart = text.search(/<!doctype\s+html|<html\b/i);
    if (docStart > 0) text = text.slice(docStart).trim();
    const closeMatch = [...text.matchAll(/<\/html\s*>/gi)];
    if (closeMatch.length) {
      const lastClose = closeMatch[closeMatch.length - 1];
      text = text.slice(0, lastClose.index + lastClose[0].length).trim();
    }
    if (!/<html\b|<body\b|<canvas\b/i.test(text)) {
      throw new Error('Keluaran model tidak berbentuk dokumen HTML lengkap.');
    }
    return text;
  }

  function stripCodeCommentsForAudit(src) {
    return String(src || '')
      .replace(/<!--[\s\S]*?-->/g, ' ')
      .replace(/\/\*[\s\S]*?\*\//g, ' ')
      .replace(/(^|[^:\\])\/\/[^\n]*/g, '$1');
  }

  function inspectGeneratedHtmlQuality(html, options = {}) {
    const raw = String(html || '');
    const opts = options && typeof options === 'object' ? options : {};
    const expectedDur = Number(opts.expectedDur) || 0;
    const codeNoComments = stripCodeCommentsForAudit(raw);

    const placeholders = [];
    const checkPlaceholder = (label, re) => {
      if (re.test(codeNoComments)) placeholders.push(label);
    };
    checkPlaceholder('GANTI', /(?:['"`]\s*GANTI\s*['"`]|>\s*GANTI\s*<)/);
    checkPlaceholder('PLAT NAMA', /(?:['"`]\s*PLAT\s+NAMA\s*['"`]|>\s*PLAT\s+NAMA\s*<|\bPLAT\s+NAMA\b)/i);
    checkPlaceholder('LOREM IPSUM', /\bLOREM\s+IPSUM\b/i);

    let segList = [];
    const segMatch = codeNoComments.match(/\b(?:const|let|var)\s+SEG\s*=\s*\[([^\]]+)\]/);
    if (segMatch) {
      segList = segMatch[1]
        .split(',')
        .map(s => Number(s.trim()))
        .filter(n => Number.isFinite(n));
    }

    let durVal = 0;
    const durMatch = codeNoComments.match(/\b(?:const|let|var)\s+(?:DUR|DURATION)\s*=\s*([0-9]+(?:\.[0-9]+)?)/);
    if (durMatch) durVal = Number(durMatch[1]) || 0;

    // Strip helper functions say(...) / detectSegIndex(...) before checking scene coverage of SEG[]
    const codeWithoutSegDecl = segMatch ? codeNoComments.replace(segMatch[0], '') : codeNoComments;
    const explicitSegIndices = new Set();
    for (const m of codeWithoutSegDecl.matchAll(/\bSEG\s*\[\s*(\d+)\s*\]/g)) {
      explicitSegIndices.add(Number(m[1]));
    }

    // Check if there is a dynamic scene loop iterating SEG or SCENES outside caption helper
    const hasModularSceneLoop =
      /\bSEG\s*\.\s*(?:forEach|map)\s*\(/.test(codeWithoutSegDecl) ||
      /\b(?:SCENES|ACTS|CHAPTERS)\s*\.\s*(?:forEach|map)\s*\(/.test(codeWithoutSegDecl) ||
      /for\s*\([^)]*SEG\.length[^)]*\)\s*\{[^}]*(?:\btl\.|\bcam\s*\(|\bact\s*\(|\bbuildScene\b|\bscene)/s.test(codeWithoutSegDecl);

    const unAnimatedSegs = [];
    if (segList.length >= 3 && !hasModularSceneLoop) {
      for (let i = 0; i < segList.length; i++) {
        if (!explicitSegIndices.has(i)) unAnimatedSegs.push(i);
      }
    }

    let durMismatch = '';
    if (segList.length >= 2 && durVal > 0) {
      const lastSeg = segList[segList.length - 1];
      if (lastSeg > durVal + 1.5) {
        durMismatch = `DUR (${durVal}s) lebih kecil dari segmen akhir SEG[${segList.length - 1}] (${lastSeg}s)`;
      }
    }
    let durTooShort = '';
    if (expectedDur > 60 && durVal > 0 && durVal < expectedDur * 0.7) {
      durTooShort = `DUR (${durVal}s) terpotong jauh di bawah target ${expectedDur}s`;
    }

    const nonDeterministic = /\b(?:Date\.now|Math\.random|performance\.now)\s*\(/.test(codeNoComments);
    const hasOpener = /\bwindow\.OPENER\s*=|\bOPENER\s*=/.test(codeNoComments);

    const issues = [];
    if (placeholders.length) {
      issues.push(`Masih mengandung teks placeholder starter: ${placeholders.join(', ')}`);
    }
    if (unAnimatedSegs.length) {
      const list = unAnimatedSegs.map(i => `SEG[${i}]`).join(', ');
      issues.push(`Segmen berikut belum memiliki koreografi animasi (berhenti sebelum selesai): ${list}`);
    }
    if (durMismatch) issues.push(durMismatch);
    if (durTooShort) issues.push(durTooShort);

    return {
      ok: issues.length === 0,
      placeholders,
      segCount: segList.length,
      unAnimatedSegs,
      durVal,
      durMismatch,
      durTooShort,
      nonDeterministic,
      hasOpener,
      issues
    };
  }

  // Scan <audio> tags with indexOf to avoid regex backtracking on multi-MB WAV data URLs.
  function findVoAudioTag(html) {
    const src = String(html || '');
    const openRe = /<audio\b/gi;
    let m;
    while ((m = openRe.exec(src)) !== null) {
      const start = m.index;
      const end = src.indexOf('>', start);
      if (end === -1) break;
      const tag = src.slice(start, end + 1);
      if (/\bid\s*=\s*["']vo["']/i.test(tag)) {
        const attrMatch = /\bsrc\s*=\s*(["'])/i.exec(tag);
        let attrStart = -1;
        let attrEnd = -1;
        let srcVal = '';
        if (attrMatch) {
          const quote = attrMatch[1];
          const valStart = attrMatch.index + attrMatch[0].length;
          const valEnd = tag.indexOf(quote, valStart);
          if (valEnd !== -1) {
            attrStart = attrMatch.index;
            attrEnd = valEnd + 1;
            srcVal = tag.slice(valStart, valEnd);
          }
        }
        return { start, end: end + 1, tag, attrStart, attrEnd, srcVal };
      }
      openRe.lastIndex = end + 1;
    }
    return null;
  }

  function replaceVoTagSrc(html, hit, nextSrc) {
    const cleanSrc = String(nextSrc || '').trim();
    let nextTag;
    if (hit.attrStart !== -1) {
      nextTag = hit.tag.slice(0, hit.attrStart) + `src="${cleanSrc}"` + hit.tag.slice(hit.attrEnd);
    } else {
      nextTag = hit.tag.replace(/>$/, ` src="${cleanSrc}">`);
    }
    return html.slice(0, hit.start) + nextTag + html.slice(hit.end);
  }

  function injectVoDataUrl(html, wavDataUrl) {
    const cleanUrl = String(wavDataUrl || '').trim();
    if (!cleanUrl) return html;
    const hit = findVoAudioTag(html);
    if (hit) return replaceVoTagSrc(html, hit, cleanUrl);
    const audioTag = `<audio id="vo" src="${cleanUrl}" preload="auto"></audio>\n`;
    if (/<body[^>]*>/i.test(html)) {
      return html.replace(/<body[^>]*>/i, match => `${match}\n${audioTag}`);
    }
    return audioTag + html;
  }

  async function loadLocalTextFile(relPath, maxLen = 120000) {
    try {
      const res = await fetch(relPath, { cache: 'no-store' });
      if (!res.ok) return '';
      const txt = await res.text();
      return txt.length > maxLen ? txt.slice(0, maxLen) : txt;
    } catch (_) {
      return '';
    }
  }

  async function loadStarterTemplate(starter) {
    return loadLocalTextFile(starter.file, 120000);
  }

  function extractImageCandidate(json) {
    const preds = json && json.predictions;
    if (Array.isArray(preds) && preds[0] && preds[0].bytesBase64Encoded) {
      const mime = preds[0].mimeType || 'image/png';
      return { mimeType: mime, base64: preds[0].bytesBase64Encoded };
    }
    const candidates = json && json.candidates;
    if (Array.isArray(candidates)) {
      for (const c of candidates) {
        const parts = c && c.content && c.content.parts;
        if (!Array.isArray(parts)) continue;
        for (const p of parts) {
          const inline = p.inlineData || p.inline_data;
          if (inline && inline.data) {
            return { mimeType: inline.mimeType || inline.mime_type || 'image/png', base64: inline.data };
          }
        }
      }
    }
    return null;
  }

  async function compressImageDataUrl(dataUrl, { maxDim = 960, quality = 0.84 } = {}) {
    const src = String(dataUrl || '');
    if (!src.startsWith('data:image/') || typeof document === 'undefined' || typeof Image === 'undefined') {
      return src;
    }
    try {
      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Image load failed'));
        el.src = src;
      });
      const w0 = img.naturalWidth || img.width || maxDim;
      const h0 = img.naturalHeight || img.height || maxDim;
      const scale = Math.min(1, maxDim / Math.max(1, Math.max(w0, h0)));
      const w = Math.max(1, Math.round(w0 * scale));
      const h = Math.max(1, Math.round(h0 * scale));
      const cv = document.createElement('canvas');
      cv.width = w;
      cv.height = h;
      const ctx = cv.getContext('2d');
      if (!ctx) return src;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      let out = '';
      try {
        out = cv.toDataURL('image/webp', quality);
      } catch (_) {}
      if (!out || !out.startsWith('data:image/webp')) {
        out = cv.toDataURL('image/png');
      }
      return out && out.length < src.length ? out : src;
    } catch (_) {
      return src;
    }
  }

  async function callGeminiImageApi({ apiKey, model, prompt, ratio }) {
    const cleanModel = String(model || DEFAULT_MODELS.image).trim();
    const isImagen = /^imagen-/i.test(cleanModel);
    const aspect = ratio === '9:16' ? '9:16' : '16:9';
    const path = isImagen
      ? `/models/${encodeURIComponent(cleanModel)}:predict`
      : `/models/${encodeURIComponent(cleanModel)}:generateContent`;
    const body = isImagen
      ? { instances: [{ prompt }], parameters: { sampleCount: 1, aspectRatio: aspect } }
      : { contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { responseModalities: ['TEXT', 'IMAGE'] } };

    const json = await geminiFetch(path, {
      method: 'POST',
      apiKey,
      stage: 'image',
      body: JSON.stringify(body)
    });
    const extracted = extractImageCandidate(json);
    if (!extracted || !extracted.base64) {
      throw new Error(`Model gambar ${cleanModel} tidak mengembalikan payload gambar.`);
    }
    return `data:${extracted.mimeType};base64,${extracted.base64}`;
  }

  async function generateStickmanAssets({ apiKey, model, spec = {}, onProgress }) {
    const topic = String(spec.topic || '').trim();
    if (!topic) {
      throw new Error('Isi kolom Topik / Nama Produk terlebih dahulu sebelum membuat aset visual Stickman.');
    }
    const prefs = getModelPrefs();
    const targetModel = model || prefs.image || DEFAULT_MODELS.image;
    const style = getStickmanStyle(spec.stickmanStyle);
    const ratio = spec.ratio === '9:16' ? '9:16' : '16:9';

    if (targetModel === 'vector-fallback') {
      const fallbackPayload = {
        mode: 'vector-fallback',
        model: 'vector-fallback',
        styleId: style.id,
        styleLabel: style.label,
        topic,
        updatedAt: Date.now(),
        bg: '',
        sprites: [],
        props: [],
        summary: `Mode Vektor SVG (${style.id} ${style.name}) aktif tanpa aset gambar API.`
      };
      await putPayload('stickman_assets', fallbackPayload);
      saveProjectState({
        stickmanStyle: style.id,
        stickmanAssetsMeta: {
          mode: fallbackPayload.mode,
          model: 'vector-fallback',
          styleId: style.id,
          count: 0,
          updatedAt: fallbackPayload.updatedAt
        }
      });
      return fallbackPayload;
    }

    const moodHint = String(spec.mood || '').trim() || 'Clean theatrical contrast and balanced lighting';
    const sceneCue = String(spec.points || spec.scriptText || topic).replace(/\s+/g, ' ').trim().slice(0, 220);

    if (typeof onProgress === 'function') {
      onProgress(`Membuat latar panggung bertekstur gaya ${style.id} via ${targetModel}...`);
    }
    const bgPrompt = [
      `Create a textured 2D animation stage background for topic: "${topic}".`,
      `Mood and lighting: ${moodHint}.`,
      `Visual style lock (${style.id} ${style.name}): ${style.promptLock}.`,
      `Composition: ${ratio === '9:16' ? 'vertical 9:16 stage with calm uncluttered lower-middle pocket for character visibility and subtitle safety' : 'horizontal 16:9 stage with clean central horizon'}.`,
      `STRICT RULES: NO text, NO letters, NO numbers, NO watermarks, NO speech bubbles, NO UI chrome, and NO characters.`
    ].join(' ');
    const rawBg = await callGeminiImageApi({ apiKey, model: targetModel, prompt: bgPrompt, ratio });
    const bg = await compressImageDataUrl(rawBg, { maxDim: 960, quality: 0.84 });

    if (typeof onProgress === 'function') {
      onProgress(`Membuat sprite karakter & properti gaya ${style.id} via ${targetModel}...`);
    }
    const spritePrompt = [
      `Create one expressive hero stickman character holding a contextual prop matching topic: "${topic}".`,
      `Action / scene context: "${sceneCue}".`,
      `Visual style lock (${style.id} ${style.name}): ${style.promptLock}.`,
      `Framing: full-body centered silhouette with expressive eyes and dynamic gesture isolated cleanly on a uniform studio backdrop so it overlays cleanly on stage.`,
      `STRICT RULES: NO text, NO letters, NO speech bubbles, NO grid panels, NO watermarks.`
    ].join(' ');
    const rawSprite = await callGeminiImageApi({ apiKey, model: targetModel, prompt: spritePrompt, ratio: '1:1' });
    const sprite = await compressImageDataUrl(rawSprite, { maxDim: 720, quality: 0.86 });

    const payload = {
      mode: 'hybrid-ai',
      model: targetModel,
      styleId: style.id,
      styleLabel: style.label,
      topic,
      updatedAt: Date.now(),
      bg,
      sprites: sprite ? [sprite] : [],
      props: [],
      summary: `Aset Hybrid AI (${style.id} ${style.name}): 1 latar + ${sprite ? 1 : 0} sprite karakter siap dipakai.`
    };
    await putPayload('stickman_assets', payload);
    saveProjectState({
      stickmanStyle: style.id,
      stickmanAssetsMeta: {
        mode: payload.mode,
        model: targetModel,
        styleId: style.id,
        count: (bg ? 1 : 0) + payload.sprites.length,
        updatedAt: payload.updatedAt
      }
    });
    return payload;
  }

  function patchStyleIdInHtml(html, styleId, resolver) {
    const resolved = typeof resolver === 'function' ? resolver(styleId).id : String(styleId || '').trim().toUpperCase();
    return String(html || '').replace(/(\b(?:const|let|var)\s+STYLE_ID\s*=\s*['"])[^'"]*(['"])/, `$1${resolved}$2`);
  }

  function patchStickmanStyleInHtml(html, styleId) {
    return patchStyleIdInHtml(html, styleId, getStickmanStyle);
  }

  function patchPaperDioramaStyleInHtml(html, styleId) {
    return patchStyleIdInHtml(html, styleId, getPaperDioramaStyle);
  }

  function patchCaptionsGsStyleInHtml(html, styleId) {
    return patchStyleIdInHtml(html, styleId, getCaptionsGsStyle);
  }

  function patchCartoonStoryStyleInHtml(html, styleId) {
    return patchStyleIdInHtml(html, styleId, getCartoonStoryStyle);
  }

  function patchAnimatedShortsStyleInHtml(html, styleId) {
    return patchStyleIdInHtml(html, styleId, getAnimatedShortsStyle);
  }

  function patchCaptionStyleInHtml(html, capStyleId) {
    const resolved = getCaptionDisplayStyle(capStyleId).id;
    return String(html || '').replace(/(\b(?:const|let|var)\s+STYLE_CAP\s*=\s*['"])[^'"]*(['"])/, `$1${resolved}$2`);
  }

  function patchLangAttributesInHtml(html, langObj) {
    if (!langObj || !langObj.htmlLang) return html;
    return String(html || '').replace(/<html\b([^>]*)>/i, (full, attrs = '') => {
      let next = String(attrs || '');
      if (/\blang\s*=/i.test(next)) {
        next = next.replace(/\blang\s*=\s*(['"])[^'"]*\1/i, `lang="${langObj.htmlLang}"`);
      } else {
        next += ` lang="${langObj.htmlLang}"`;
      }
      if (langObj.rtl) {
        if (/\bdir\s*=/i.test(next)) {
          next = next.replace(/\bdir\s*=\s*(['"])[^'"]*\1/i, 'dir="rtl"');
        } else {
          next += ' dir="rtl"';
        }
      }
      return `<html${next}>`;
    });
  }

  function injectStageAssets(html, assetsPayload) {
    let out = String(html || '');
    out = out.replace(/<script\s+id=["']bm-stage-assets["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
    if (!assetsPayload || typeof assetsPayload !== 'object') return out;
    const hasBg = Boolean(assetsPayload.bg);
    const sprites = Array.isArray(assetsPayload.sprites) ? assetsPayload.sprites.filter(Boolean) : [];
    const props = Array.isArray(assetsPayload.props) ? assetsPayload.props.filter(Boolean) : [];
    if (!hasBg && !sprites.length && !props.length) return out;
    const safeObj = {
      mode: assetsPayload.mode || 'hybrid-ai',
      styleId: assetsPayload.styleId ? getStickmanStyle(assetsPayload.styleId).id : 'SD1',
      bg: assetsPayload.bg || '',
      sprites,
      props
    };
    const jsonStr = JSON.stringify(safeObj).replace(/<\/script>/gi, '<\\/script>');
    const assetTag = `<script id="bm-stage-assets">window.STAGE_ASSETS = ${jsonStr};</script>\n`;
    if (/<body[^>]*>/i.test(out)) {
      return out.replace(/<body[^>]*>/i, match => `${match}\n${assetTag}`);
    }
    return assetTag + out;
  }

  async function generateVideoHtml({ apiKey, model, spec, starter, scriptText, voMeta, wavDataUrl, stickmanAssets }) {
    const targetModel = model || getModelPrefs().code || 'manual';
    if (!targetModel || targetModel === 'manual') {
      throw new Error('Pilih model Gemini pada pengaturan Model Kode Animasi untuk generate otomatis.');
    }
    const ratio = spec.ratio === '9:16' ? '9:16' : '16:9';
    const dim = ratio === '9:16' ? '1080x1920' : '1920x1080';
    const dur = voMeta && voMeta.dur ? voMeta.dur.toFixed(2) : Math.max(5, Math.min(600, Number(spec.dur) || 30));
    const ctx = getSeriesContext(spec);
    const styleDir = getStyleDir(spec.styleDir);
    const concept = getSceneConcept(spec.concept);
    const stStyle = getStickmanStyle(spec.stickmanStyle);
    const pdStyle = getPaperDioramaStyle(spec.paperDioramaStyle);
    const gsStyle = getCaptionsGsStyle(spec.captionsGsStyle);
    const csStyle = getCartoonStoryStyle(spec.cartoonStoryStyle);
    const asStyle = getAnimatedShortsStyle(spec.animatedShortsStyle);
    const capStyle = getCaptionDisplayStyle(spec.captionStyle);
    const isStickman = starter.id === 'stickman' || concept.id === 'stickman';
    const isPaperDiorama = starter.id === 'paper-diorama' || concept.id === 'paper-diorama';
    const isCaptionsGs = starter.id === 'captions-gs' || concept.id === 'captions-gs';
    const isCartoonStory = starter.id === 'cartoon-story' || concept.id === 'cartoon-story';
    const isAnimatedShorts = starter.id === 'animated-shorts' || concept.id === 'animated-shorts';
    const langSel = getOutputLanguage(spec.outputLang);
    const langObj = resolveOutputLanguage(spec.outputLang, scriptText || spec.points || spec.topic);
    const beatSheet = String(spec.beatSheet || '').trim();
    const savedAssets = stickmanAssets !== undefined ? stickmanAssets : (isStickman ? await getPayload('stickman_assets') : null);
    const hasAiAssets = Boolean(savedAssets && (savedAssets.bg || (Array.isArray(savedAssets.sprites) && savedAssets.sprites.length)));
    const templateCode = await loadStarterTemplate(starter);
    const stickmanRefDoc = isStickman ? await loadLocalTextFile('references/stickman-director.md', 80000) : '';
    const paperDioramaRefDoc = isPaperDiorama ? await loadLocalTextFile('references/paper-diorama.md', 60000) : '';
    const cartoonStoryRefDoc = isCartoonStory ? await loadLocalTextFile('references/cartoon-story.md', 60000) : '';
    const stickmanStarterDoc = (isStickman && starter.id !== 'stickman')
      ? await loadLocalTextFile('assets/starter-stickman.html', 120000)
      : '';
    const cartoonStoryStarterDoc = (isCartoonStory && starter.id !== 'cartoon-story')
      ? await loadLocalTextFile('assets/starter-cartoon-story.html', 120000)
      : '';
    const animatedShortsStarterDoc = (isAnimatedShorts && starter.id !== 'animated-shorts')
      ? await loadLocalTextFile('assets/starter-animated-shorts.html', 120000)
      : '';

    const canvasRules = starter.id === 'canvas'
      ? [
        `Aturan Khusus Starter Canvas 2D (Paket C):`,
        `- Gunakan <canvas id="cv"> dengan ukuran W x H dan array SCENES = [{ id, dur, draw(ctx, s) }].`,
        `- Pastikan total durasi seluruh scene di SCENES persis sama dengan DUR (${dur} detik), cocok dengan array PARA jika ada.`,
        `- Suntikkan objek s berisi s.t, s.dur, s.p, s.gt, s.w, s.h, s.cx, s.cy, s.portrait, s.rand(seed), s.sfx(type, at, vol, pitch), dan s.caption(words).`,
        `- Pakai Export Video langsung dari kanvas (<canvas id="cv">) lewat WebCodecs (VideoEncoder + mp4-muxer@5.1.3) dengan fallback MediaRecorder tanpa modern-screenshot.`
      ].join('\n')
      : (isStickman
        ? [
          `Aturan Khusus Stickman Director (SD1-SD4 + Legacy B1-C4 & Hybrid AI Sprite, references/stickman-director.md):`,
          `- Kunci const STYLE_ID = '${stStyle.id}'; (${stStyle.label}), hapus total gaya stickman lidi kaku dan komposisi terkunci di CX.`,
          `- Gunakan rig karakter berartikulasi penuh (kepala, leher, torso squash-stretch, lengan/tangan gestur jari, kaki/sepatu, #groundShadow dinamis, aksesori berayun secondary motion) lewat proxy manual J() tanpa transformOrigin/rotation GSAP.`,
          `- Terapkan rig wajah multi-lapis (alis independen, pupil melirik properti aktif, kedipan alami 2.8-3.6 dtk, mulut 4 bentuk sinkron kata), 8 pose POSE_LIBRARY ber-Anticipation 0.12-0.18s & Follow-Through, dan rotasi 5 Shot Framing anti-monoton.`,
          `- Kunci const STYLE_CAP = '${capStyle.id}'; (${capStyle.label}: ${capStyle.renderRules}) + pembobotan kata & jeda tanda baca + CJK/RTL + kontras WCAG AA (>= 4.5:1) di safe zone 9:16.`,
          `- Dukung window.STAGE_ASSETS = { bg, sprites, props } untuk Hybrid AI Sprite, Gentle Camera Glide, Zero Filter Shimmer, Clean Scene Handover, SFX CC0, serta panel #dbg (>= 48px).`,
          hasAiAssets ? `- Aset AI Stickman (${stStyle.id}) sudah disiapkan di proyek dan akan disuntikkan otomatis ke window.STAGE_ASSETS pada HTML hasil.` : ''
        ].filter(Boolean).join('\n')
        : (isPaperDiorama
          ? [
            `Aturan Khusus Starter 10 Paper Diorama Multi-Material (8 Gaya PD1-PD8, references/paper-diorama.md):`,
            `- Kunci const STYLE_ID = '${pdStyle.id}'; (${pdStyle.label} | materialMode: ${pdStyle.materialMode}).`,
            `- ATURAN MATERIAL UTAMA ${pdStyle.id} (WAJIB DIPATUHI): ${pdStyle.renderRules}`,
            `- Spesifikasi Tampilan ${pdStyle.id}: ${pdStyle.visualSpec}`,
            `- Style-Lock ${pdStyle.id}: ${pdStyle.promptLock}`,
            `- Bangun minimal 4 lapis kedalaman ${getPaperDioramaStageDesc(pdStyle)} sesuai materialMode '${pdStyle.materialMode}' (JANGAN menggambar elemen kertas/karton jika materialMode bukan 'paper') serta pertahankan dukungan applyTheme() + window.OPENER.setStyle().`,
            `- Kunci const STYLE_CAP = '${capStyle.id}'; (${capStyle.label}: ${capStyle.renderRules}) beserta dukungan ?capStyle=${capStyle.id} dan window.OPENER.setCapStyle().`,
            `- Terapkan Zero Filter Shimmer (grup berfilter SVG wajib statis atau hanya ikut bergeser linear bersama #world memakai will-change: transform tanpa osilasi Math.sin; taruh gerak lokal di grup saudara tanpa filter dan pastikan nol artefak bilah vertikal gelap di tengah panggung), gerakkan kamera paralaks linear #world deterministik di live(t) dengan Gentle Camera Glide (sine.inOut/power1.inOut 0.9s-1.2s, maks 60px X/Y, skala 1.00-1.06), Clean Scene Handover (autoAlpha: 0 minimal 0.25s sebelum SEG[i]), dan tampilkan Word-Synced Caption VERBATIM berbobot panjang karakter + jeda tanda baca WCAG AA (>= 4.5:1) di zona aman 9:16 (.safe: atas >= 190px, bawah >= 260px, sisi >= 72px).`
          ].join('\n')
          : (isCartoonStory
            ? [
              `Aturan Khusus Starter 12 Cartoon & 3D Character Story (CS1-CS4 Non-Kertas, references/cartoon-story.md):`,
              `- Kunci const STYLE_ID = '${csStyle.id}'; (${csStyle.label} | materialMode: ${csStyle.materialMode}).`,
              `- ATURAN ANTI-PAPER MUTLAK ${csStyle.id}: ${csStyle.renderRules}`,
              `- Spesifikasi Tampilan ${csStyle.id}: ${csStyle.visualSpec}`,
              `- Bangun lingkungan ruangan 4 lapis (#envBg, #envMid, #envStage, #envFg) dengan depth-of-field statis bebas filter shimmer, rotasi 4 shot framing anti-monoton (medium-shot, dramatic-closeup, over-the-shoulder-two-shot, reaction-cut), napas + kedip + pupil + lip-sync 4 bentuk aktif di live(t).`,
              `- Kunci const STYLE_CAP = '${capStyle.id}'; (${capStyle.label}: ${capStyle.renderRules}), Gentle Camera Glide, Clean Scene Handover, dan WCAG AA >= 4.5:1 di safe zone 9:16.`
            ].join('\n')
            : (isAnimatedShorts
              ? [
                `Aturan Khusus Starter 13 Animated Shorts (AS1-AS3, Adaptasi claude-animated-shorts):`,
                `- Kunci const STYLE_ID = '${asStyle.id}'; (${asStyle.label}: ${asStyle.visualSpec}).`,
                `- Style-Lock ${asStyle.id}: ${asStyle.promptLock}`,
                `- Gambar dunia 2.5D 5-lapis di Canvas (<canvas id="cv">) memakai Pen, drawWorldLayers(), dan karakter 2D bean-head drawBeanChar() ber-ink outline plum (#241726) + kedip 4-frame + lip-sync 4 bentuk + efek 2D (fxBurst, fxStars, fxCreak, fxPuff).`,
                `- Terapkan kamera smootherstep glide() + creeping push-in kontinu (nol hold diam >= 4f) + 4-frame white flash (FLASH_AT) pasca-hook + 7-frame impact flip-shake + dutch tilt +-3..4.5 deg + SFX Web Audio prosedural deterministik (whoosh, flash, stomp, snap, creak, pop, ding) bisu saat ?clean=1.`,
                `- Sinkron ketat SEG[], PARA[], DUR (${dur} detik) di live(t), kunci const STYLE_CAP = '${capStyle.id}'; + CJK/RTL WCAG AA (>= 4.5:1) di safe zone 9:16, serta ekspor VideoEncoder + MediaRecorder start(1000).`
              ].join('\n')
              : (isCaptionsGs
              ? [
                `Aturan Khusus Green-Screen Captions (4 Gaya GC1-GC4, Chroma #00FF00):`,
                `- Kunci const STYLE_ID = '${gsStyle.id}'; (${gsStyle.label}: ${gsStyle.visualSpec}).`,
                `- Style-Lock ${gsStyle.id}: ${gsStyle.promptLock}`,
                `- Render takarir kinetik Word-Synced 2-3 kata bebas glue word + pop 5-frame sinkron deterministik dengan SEG dan PARA di live(t), mendukung ?style=GC1..GC4, window.OPENER.setStyle(), serta #dStyle (min-height: 48px).`,
                `- Gunakan latar chroma-key murni #00FF00 (dukung ?bg=dark dan ?bg=transparent serta setBg), outline solid tegas bebas green-spill, terkunci di safe zone 9:16 (atas >= 190px, bawah >= 260px, sisi >= 72px).`
              ].join('\n')
              : `Pertahankan gaya visual dan struktur panggung dari starter ${starter.name} (${starter.file}), dengan panel #dbg di luar #stage.`)))));

    const conceptRecipe = concept.id === 'paper-diorama'
      ? getPaperDioramaConceptRecipe(pdStyle)
      : (concept.id === 'cartoon-story'
        ? `Cartoon & 3D Character Story (references/cartoon-story.md, preset ${csStyle.id} ${csStyle.name}): ${csStyle.renderRules}`
        : concept.recipe);

    const prompt = [
      `Bertindaklah sebagai Sutradara & Animator Profesional untuk membuat SATU berkas HTML5 mandiri (index.html lengkap, siap dibuka langsung lewat file://) video motion graphics sinematik.`,
      ``,
      `Spesifikasi Produksi:`,
      `- Topik / Produk: ${spec.topic}`,
      `- Format Cerita: ${ctx.storyModeObj.label}`,
      ctx.isMultiPart ? `- ${ctx.isLongform ? 'Judul Video Panjang' : 'Nama Seri'}: ${ctx.seriesTitle || spec.topic}` : '',
      ctx.isMultiPart ? `- Posisi ${ctx.unitLabel}: ${ctx.episodeLabel} (${ctx.episodeStatusObj.label})` : '',
      ctx.isMultiPart ? `- Kunci Konsistensi Karakter, Latar #world & Memori ${ctx.isLongform ? 'Antar-Babak' : 'Seri'}: ${ctx.seriesMemory || `Tetapkan desain karakter, palet warna, dan latar #world secara konsisten dari ${ctx.unitLabel} 1 hingga Final.`}` : '',
      `- Pemicu Interaksi Penutup (Trigger): ${ctx.effectiveTriggerLabel}`,
      `- Isyarat Visual 3 Detik Terakhir (SEG Penutup): ${ctx.visualTriggerCue}`,
      `- Starter Rujukan: ${starter.file} (${starter.name})`,
      isStickman ? `- Gaya Stickman Director Terkunci (STYLE_ID): ${stStyle.id} (${stStyle.label})` : '',
      isPaperDiorama ? `- Gaya Paper Diorama Terkunci (STYLE_ID): ${pdStyle.id} (${pdStyle.label})` : '',
      isPaperDiorama ? `- Mode Material Aktif (materialMode): ${pdStyle.materialMode}` : '',
      isPaperDiorama ? `- Aturan Material Wajib (renderRules ${pdStyle.id}): ${pdStyle.renderRules}` : '',
      isCartoonStory ? `- Gaya Cartoon & 3D Story Terkunci (STYLE_ID): ${csStyle.id} (${csStyle.label})` : '',
      isCartoonStory ? `- Aturan Material Anti-Paper (renderRules ${csStyle.id}): ${csStyle.renderRules}` : '',
      isAnimatedShorts ? `- Gaya Animated Shorts 2.5D Terkunci (STYLE_ID): ${asStyle.id} (${asStyle.label})` : '',
      isAnimatedShorts ? `- Spesifikasi Tampilan ${asStyle.id}: ${asStyle.visualSpec}` : '',
      isCaptionsGs ? `- Gaya Takarir Green-Screen Terkunci (STYLE_ID): ${gsStyle.id} (${gsStyle.label})` : '',
      !isCaptionsGs && starter.id !== 'panggung' ? `- Gaya Bentuk Caption Terkunci (STYLE_CAP): ${capStyle.id} (${capStyle.label} | ${capStyle.renderRules})` : '',
      `- Bahasa Output & Takarir: ${langSel.code === 'auto' ? `Otomatis (${langObj.nativeName} / ${langObj.code})` : `${langObj.label} (${langObj.code})`}`,
      `- Atribut Dokumen & Aksara: setel <html lang="${langObj.htmlLang}"${langObj.rtl ? ' dir="rtl"' : ''}> dan pastikan font fallback mendukung ${langObj.nativeName}.`,
      langObj.noSpaces ? `- Pemisah Kata Takarir CJK (${langObj.code}): wajib gunakan Intl.Segmenter atau pemecah chunk 2-4 karakter deterministik (jangan hanya split(/\\s+/)).` : '',
      langObj.rtl ? `- Dukungan Arab RTL (${langObj.code}): wajib setel dir="rtl", direction: rtl, unicode-bidi: isolate, dan letter-spacing: 0 pada kontainer takarir.` : '',
      `- Rasio & Resolusi Wajib: const ASPECT = '${ratio}'; (${dim} px, dukung juga ?ratio=16:9 dan ?ratio=9:16)`,
      `- Total Durasi (DUR): ${dur} detik`,
      `- Mood & Warna: ${spec.mood || 'Harmonis sesuai topik, kontras tinggi WCAG AA'}`,
      `- Arah Gaya Visual Wajib: ${styleDir.label}`,
      `  Resep Arah Gaya: ${styleDir.recipe}`,
      `- Konsep & Kerangka Adegan Wajib: ${concept.label}`,
      `  Resep Kerangka Adegan: ${conceptRecipe}`,
      `- Poin Utama / Cerita: ${spec.points || 'Susun adegan yang hidup, beralur logis, dan tidak berbentuk slide statis.'}`,
      beatSheet ? `- Rencana Beat Sheet per Segmen:\n${beatSheet}` : '',
      scriptText ? `- Naskah VO (WAJIB 100% VERBATIM kata demi kata pada caption say(i, ...) sesuai urutan SEG; DILARANG meringkas, menerjemahkan ulang, atau mengubah satu kata pun):\n${scriptText}` : '- Mode tanpa narasi teks VO.',
      voMeta && voMeta.snippet ? `- Konstanta Timing Audio VO (WAJIB dipakai agar visual mengikuti jeda napas):\n${voMeta.snippet}` : '',
      ``,
      `Persyaratan Arsitektur & Standar Penyutradaraan Profesional (WAJIB):`,
      `1. Wajib Per Segmen SEG: setiap SEG[i] wajib menerapkan [Shot Framing & Posisi Karakter] yang berganti dari segmen sebelumnya (anti-monoton tengah), [Akting Tubuh, Ekspresi Wajah & Secondary Motion] ber-Anticipation 0.12-0.18s + Follow-Through, [Latar Lingkungan 4 Lapis & Properti Interaktif], serta [Takarir Verbatim] 100% kata demi kata pada say(i, ...) dengan bobot karakter + tanda baca (,;:+1.8, .!?+3.0, ...+3.2).`,
      `2. Kontras WCAG AA (>= 4.5:1) & Video Bukan Slide: dilarang membuat <section> statis atau fade antar-kartu; hadirkan gerak kamera aktif dan minimal 4 lapis kedalaman dengan kontras teks >= 4.5:1.`,
      `3. Fisika keyframe & zero dead frame (live(t)): pakai power3.out / expo.out (back.out hanya untuk aksen mikro elemen lokal, dilarang di #world/latar) + stagger 50-90ms; hitung gerak mikro berulang langsung dari t = tl.time() pada onUpdate (DILARANG repeat: -1, Math.random(), Date.now(), atau performance.now()).`,
      `4. Anti-kartu kaku, anti-boilerplate & anti-label klise: GANTI TOTAL seluruh isi panggung dan teks bawaan starter (DILARANG menyisakan placeholder "GANTI", "PLAT NAMA", "LOREM IPSUM", atau elemen yatim tak terpakai); hindari kotak kartu generik (.cut.card) dan label arsip (BUKTI 01, POIN 1, BAGIAN 1, STEP 1) kecuali konsep visual-journalism atau white-catalog dipilih eksplisit; pada 9:16 jaga elemen penting di dalam .safe (atas >= 190px, bawah >= 260px, sisi >= 72px).`,
      `5. Ekspos window.OPENER lengkap: { W, H, DURATION, tl, ready, seek(t), seekFrame(t), clipsReady(), play }, sertakan <audio id="vo" src="" preload="auto"></audio>, serta panel ?debug=1 (#dbg di luar #stage, tombol/input/select >= 48px + Export Video tahan memori >60s: activeEncoder try/finally vf.close(), fallback MediaRecorder start(1000)).`,
      `6. Kontrak Durasi Panjang (> 60 Detik) & Koreografi Penuh SEG[0]..SEG[N]: timeline dan animasi WAJIB mengisi penuh SETIAP segmen dari SEG[0] hingga SEG[N] sampai akhir DUR (${dur} detik; DILARANG berhenti setelah SEG[1] atau berhenti di 45 detik), gunakan fungsi builder SVG/Canvas modular agar kode tetap ringkas meski ada 10-16+ segmen SEG, dan pastikan baris penutup </html> ditulis tuntas.`,
      `7. Gentle Camera Glide (Wajib Semua Starter 01-12): perpindahan kamera #world antar-segmen SEG[i] dibatasi maksimal 60px pada sumbu X/Y dan perubahan skala maksimal 0.06 (1.00 ke 1.06) memakai easing halus sine.inOut atau power1.inOut berdurasi 0.9s hingga 1.2s (dilarang lonjakan kamera instan atau easing back.out/elastic pada #world dan lapisan latar).`,
      `8. Zero Filter Shimmer (Wajib Semua Starter 01-12): dilarang keras menerapkan osilasi Math.sin atau gerak berulang pada grup/elemen SVG yang memiliki atribut filter="url(#...)" (feDropShadow, feGaussianBlur, feTurbulence). Elemen berfilter harus statis atau hanya ikut bergeser linear bersama kamera #world dengan will-change: transform.`,
      `9. Clean Scene Handover (Wajib Semua Starter 01-12): sebelum properti, karakter, atau ilustrasi adegan baru masuk pada SEG[i], objek adegan sebelumnya wajib sudah selesai keluar (autoAlpha: 0) minimal 0.25s sebelum SEG[i] dimulai agar tidak terjadi dua objek adegan bertumpuk di layar.`,
      ...buildShortsPacingRules(ratio, isAnimatedShorts),
      canvasRules,
      stickmanRefDoc ? `\nReferensi Wajib Stickman Director (references/stickman-director.md):\n${stickmanRefDoc}` : '',
      paperDioramaRefDoc ? `\nReferensi Wajib Paper Diorama (references/paper-diorama.md):\n${paperDioramaRefDoc}` : '',
      cartoonStoryRefDoc ? `\nReferensi Wajib Cartoon & 3D Story (references/cartoon-story.md):\n${cartoonStoryRefDoc}` : '',
      templateCode ? `\nReferensi Template Starter (${starter.file}):\n${templateCode}` : '',
      stickmanStarterDoc ? `\nReferensi Template Stickman Director (assets/starter-stickman.html):\n${stickmanStarterDoc}` : '',
      cartoonStoryStarterDoc ? `\nReferensi Template Cartoon & 3D Story (assets/starter-cartoon-story.html):\n${cartoonStoryStarterDoc}` : '',
      animatedShortsStarterDoc ? `\nReferensi Template Animated Shorts (assets/starter-animated-shorts.html):\n${animatedShortsStarterDoc}` : '',
      ``,
      `Keluarannya WAJIB HANYA berupa kode HTML utuh mulai dari <!doctype html> sampai </html> tanpa teks pengantar atau penutup di luar kode.`
    ].filter(Boolean).join('\n');

    const json = await geminiFetch(`/models/${encodeURIComponent(targetModel)}:generateContent`, {
      method: 'POST',
      apiKey,
      stage: 'video',
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.35,
          maxOutputTokens: Number(dur) > 60 ? 32768 : 16384
        }
      })
    });

    const raw = extractTextCandidate(json);
    const finishReason = json && json.candidates && json.candidates[0] && json.candidates[0].finishReason;
    if (!raw) {
      throw new Error(`Model tidak mengembalikan kode HTML video${getGeminiEmptyReason(json)}.`);
    }
    let cleanHtml = extractHtmlCode(raw);
    if (finishReason === 'MAX_TOKENS' && !/<\/html>\s*$/i.test(cleanHtml)) {
      throw new Error('Keluaran HTML model terpotong sebelum </html> (batas token tercapai). Gunakan fungsi builder SVG/Canvas modular atau bangun lewat Salin Antigravity / Salin AI Luar.');
    }
    const quality = inspectGeneratedHtmlQuality(cleanHtml, { expectedDur: Number(dur) });
    if (!quality.ok) {
      throw new Error(`Validasi kualitas HTML gagal: ${quality.issues.join(' | ')}. Ulangi generate atau bangun lewat Salin Antigravity / Salin AI Luar.`);
    }
    if (isStickman) {
      cleanHtml = patchStickmanStyleInHtml(cleanHtml, stStyle.id);
      if (hasAiAssets) {
        cleanHtml = injectStageAssets(cleanHtml, savedAssets);
      }
    } else if (starter.id === 'cartoon-story' || (isCartoonStory && !isPaperDiorama && !isCaptionsGs)) {
      cleanHtml = patchCartoonStoryStyleInHtml(cleanHtml, csStyle.id);
    } else if (starter.id === 'animated-shorts' || (isAnimatedShorts && !isPaperDiorama && !isCaptionsGs && !isCartoonStory)) {
      cleanHtml = patchAnimatedShortsStyleInHtml(cleanHtml, asStyle.id);
    } else if (starter.id === 'paper-diorama' || (isPaperDiorama && !isCaptionsGs)) {
      cleanHtml = patchPaperDioramaStyleInHtml(cleanHtml, pdStyle.id);
    } else if (starter.id === 'captions-gs' || isCaptionsGs) {
      cleanHtml = patchCaptionsGsStyleInHtml(cleanHtml, gsStyle.id);
    }
    cleanHtml = patchCaptionStyleInHtml(cleanHtml, capStyle.id);
    cleanHtml = patchLangAttributesInHtml(cleanHtml, langObj);
    return injectVoDataUrl(cleanHtml, wavDataUrl);
  }

  /* GitHub Cloud Render: VO asset extraction, UTF-8 encoding, and Actions API client */
  function utf8ToBase64(str) {
    const text = String(str || '');
    if (typeof TextEncoder === 'function') {
      return bytesToBase64(new TextEncoder().encode(text));
    }
    return btoa(unescape(encodeURIComponent(text)));
  }

  function buildRenderSlug(rawName, nowDate = new Date()) {
    const proj = getProjectState();
    const raw = String(rawName || '').trim() || String(proj.topic || '').trim() || 'video';
    const noExt = raw.replace(/\.html?$/i, '');
    const base = noExt
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .replace(/-\d{8}-\d{6}$/, '')
      .slice(0, 36)
      .replace(/-+$/g, '') || 'video';

    const pad2 = n => String(n).padStart(2, '0');
    const d = nowDate && typeof nowDate.getFullYear === 'function' && !Number.isNaN(nowDate.getTime()) ? nowDate : new Date();
    const stamp =
      String(d.getFullYear()) +
      pad2(d.getMonth() + 1) +
      pad2(d.getDate()) + '-' +
      pad2(d.getHours()) +
      pad2(d.getMinutes()) +
      pad2(d.getSeconds());
    return `${base}-${stamp}`;
  }

  function resolveAudioExt(mimeType = '', fileName = '') {
    const nameMatch = String(fileName || '').trim().match(/\.(mp3|m4a|wav)$/i);
    if (nameMatch) return nameMatch[1].toLowerCase();
    const mime = String(mimeType || '').toLowerCase();
    if (/mpeg|mp3/.test(mime)) return 'mp3';
    if (/mp4|m4a|x-m4a|aac/.test(mime)) return 'm4a';
    if (/wav|wave|x-wav|pcm|l16/.test(mime)) return 'wav';
    return '';
  }

  function parseEmbeddedVoFromHtml(html) {
    const hit = findVoAudioTag(html);
    if (!hit || !hit.srcVal) return null;
    const m = hit.srcVal.match(/^data:(audio\/[^;,]+)(?:;[^,]*)?;base64,([\s\S]+)$/i);
    if (!m) return null;
    return {
      hit,
      mimeType: m[1].trim(),
      base64: m[2].replace(/\s+/g, '')
    };
  }

  function audioBufferToWavBase64(audioBuffer) {
    const channels = Math.max(1, audioBuffer.numberOfChannels || 1);
    const sampleRate = Math.max(8000, Math.round(audioBuffer.sampleRate || 24000));
    const len = audioBuffer.length;
    const pcmBytes = new Uint8Array(len * channels * 2);
    const pcmView = new DataView(pcmBytes.buffer);
    const chData = Array.from({ length: channels }, (_, c) => audioBuffer.getChannelData(c));
    let offset = 0;
    for (let i = 0; i < len; i++) {
      for (let c = 0; c < channels; c++) {
        const sample = Math.max(-1, Math.min(1, chData[c][i] || 0));
        pcmView.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true);
        offset += 2;
      }
    }
    return bytesToBase64(new Uint8Array(buildWavBuffer(pcmBytes, sampleRate, channels)));
  }

  async function inspectSandboxVoSource(html) {
    const embedded = parseEmbeddedVoFromHtml(html);
    if (embedded) {
      const ext = resolveAudioExt(embedded.mimeType) || 'wav';
      return {
        hasAudio: true,
        source: 'embedded',
        ext,
        fileName: '',
        label: `Audio VO tertanam di kode HTML (akan diunggah sebagai .${ext})`
      };
    }
    const proj = getProjectState();
    if (proj.audioMode === 'no-vo' || proj.audioMode === 'none') {
      return {
        hasAudio: false,
        source: 'muted',
        ext: '',
        fileName: '',
        label: 'Mode visual murni aktif di Brief AI (tanpa audio VO)'
      };
    }
    const payload = (await getPayload('vo_wav')) || (await getPayload('vo_audio'));
    if (payload && payload.dataUrl && /^data:audio\//i.test(payload.dataUrl)) {
      const ext = resolveAudioExt(payload.mimeType, payload.fileName) || 'wav';
      const nameInfo = payload.fileName || `tersimpan .${ext}`;
      return {
        hasAudio: true,
        source: 'idb',
        ext,
        fileName: payload.fileName || '',
        label: `Audio VO Studio siap disertakan (${nameInfo})`
      };
    }
    return {
      hasAudio: false,
      source: 'none',
      ext: '',
      fileName: '',
      label: 'Tanpa audio VO (render video visual murni)'
    };
  }

  async function extractSandboxVoAsset(html, slug, opts = {}) {
    let outHtml = String(html || '');
    if (opts.ratio === '16:9' || opts.ratio === '9:16') {
      outHtml = outHtml.replace(
        /\b((?:const|let|var)\s+ASPECT\s*=\s*)(['"])(?:16:9|9:16)\2/,
        `$1$2${opts.ratio}$2`
      );
    }

    async function normalizeAudioBinary(base64Raw, mimeType, fileName) {
      const cleanBase64 = String(base64Raw || '').replace(/\s+/g, '');
      const knownExt = resolveAudioExt(mimeType, fileName);
      if (knownExt) {
        return { base64: cleanBase64, ext: knownExt, mimeType: mimeType || `audio/${knownExt}` };
      }
      // Transcode non-WAV/MP3/M4A browser recordings (e.g. OGG) so render-video.yml can merge them.
      try {
        const bytes = base64ToBytes(cleanBase64);
        const buf = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
        const decoded = await decodeAudioArrayBuffer(buf);
        return { base64: audioBufferToWavBase64(decoded), ext: 'wav', mimeType: 'audio/wav' };
      } catch (_) {
        return { base64: cleanBase64, ext: 'wav', mimeType: mimeType || 'audio/wav' };
      }
    }

    const embedded = parseEmbeddedVoFromHtml(outHtml);
    if (embedded) {
      const audio = await normalizeAudioBinary(embedded.base64, embedded.mimeType, '');
      const relSrc = `./${slug}.${audio.ext}`;
      outHtml = replaceVoTagSrc(outHtml, embedded.hit, relSrc);
      return {
        html: outHtml,
        audio: { ...audio, source: 'embedded', fileName: `${slug}.${audio.ext}` }
      };
    }

    const proj = getProjectState();
    if (proj.audioMode !== 'no-vo' && proj.audioMode !== 'none') {
      const payload = (await getPayload('vo_wav')) || (await getPayload('vo_audio'));
      if (payload && payload.dataUrl) {
        const m = String(payload.dataUrl).match(/^data:([^;,]+)(?:;[^,]*)?;base64,([\s\S]+)$/i);
        if (m) {
          const audio = await normalizeAudioBinary(m[2], payload.mimeType || m[1], payload.fileName || '');
          const relSrc = `./${slug}.${audio.ext}`;
          outHtml = injectVoDataUrl(outHtml, relSrc);
          return {
            html: outHtml,
            audio: { ...audio, source: 'idb', fileName: payload.fileName || `${slug}.${audio.ext}` }
          };
        }
      }
    }

    return { html: outHtml, audio: null };
  }

  async function githubApiFetch(path, { token, repo, method = 'GET', body } = {}) {
    const cleanToken = String(token || '').trim();
    if (!cleanToken) {
      throw new Error('Token GitHub belum tersedia. Simpan Personal Access Token di Pengaturan Studio bagian D.');
    }

    let res;
    try {
      res = await fetch(`${GITHUB_API_BASE}${path}`, {
        method,
        cache: 'no-store',
        headers: {
          Authorization: `Bearer ${cleanToken}`,
          Accept: 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28',
          ...(body ? { 'Content-Type': 'application/json' } : {})
        },
        body: body ? JSON.stringify(body) : undefined
      });
    } catch (_) {
      const netErr = new Error('Gagal terhubung ke api.github.com. Periksa koneksi internet perangkat lalu coba lagi.');
      netErr.isNetwork = true;
      throw netErr;
    }

    const rawText = await res.text();
    let json = null;
    try { json = rawText ? JSON.parse(rawText) : {}; } catch (_) {}
    if (res.ok) return json || {};

    const apiMsg = json && json.message ? String(json.message) : '';
    const repoLabel = repo || DEFAULT_GITHUB_REPO;
    let userMsg;
    if (res.status === 401) {
      userMsg = 'Token GitHub tidak valid atau kedaluwarsa (HTTP 401). Perbarui Personal Access Token di Pengaturan Studio.';
    } else if (res.status === 403) {
      const rem = res.headers && typeof res.headers.get === 'function' ? res.headers.get('x-ratelimit-remaining') : '';
      if (rem === '0' || /rate limit/i.test(apiMsg)) {
        userMsg = 'Batas kuota API GitHub tercapai sementara (HTTP 403). Tunggu beberapa menit lalu coba lagi.';
      } else {
        userMsg = `Akses ditolak GitHub (HTTP 403). Pastikan token punya izin Contents (Read and write) dan Actions (Read-only) pada ${repoLabel}.`;
      }
    } else if (res.status === 404) {
      userMsg = `Repositori atau workflow tidak ditemukan (HTTP 404). Pastikan repo "${repoLabel}" benar dan .github/workflows/render-video.yml ada di branch utama.`;
    } else if (res.status === 422) {
      userMsg = `GitHub menolak muatan berkas (HTTP 422${apiMsg ? ': ' + apiMsg : ''}). Periksa ukuran berkas atau format path.`;
    } else {
      userMsg = `Permintaan GitHub API gagal (HTTP ${res.status}${apiMsg ? ': ' + apiMsg : ''}).`;
    }

    const err = new Error(userMsg);
    err.status = res.status;
    err.apiMessage = apiMsg;
    throw err;
  }

  async function ensureCloudRenderBranch({ owner, repoName, repoFull, token }) {
    const encOwner = encodeURIComponent(owner);
    const encRepo = encodeURIComponent(repoName);
    const mainRef = await githubApiFetch(`/repos/${encOwner}/${encRepo}/git/ref/heads/main`, {
      token,
      repo: repoFull,
      method: 'GET'
    });
    const mainObj = Array.isArray(mainRef) ? mainRef.find(r => r && r.ref === 'refs/heads/main') : mainRef;
    const mainSha = mainObj && mainObj.object && mainObj.object.sha ? String(mainObj.object.sha) : '';
    if (!mainSha) {
      throw new Error(`Gagal membaca SHA terbaru cabang main pada ${repoFull}.`);
    }

    try {
      await githubApiFetch(`/repos/${encOwner}/${encRepo}/git/ref/heads/${CLOUD_RENDER_BRANCH}`, {
        token,
        repo: repoFull,
        method: 'GET'
      });
      await githubApiFetch(`/repos/${encOwner}/${encRepo}/git/refs/heads/${CLOUD_RENDER_BRANCH}`, {
        token,
        repo: repoFull,
        method: 'PATCH',
        body: { sha: mainSha, force: true }
      });
    } catch (refErr) {
      if (refErr && refErr.status === 404) {
        try {
          await githubApiFetch(`/repos/${encOwner}/${encRepo}/git/refs`, {
            token,
            repo: repoFull,
            method: 'POST',
            body: { ref: `refs/heads/${CLOUD_RENDER_BRANCH}`, sha: mainSha }
          });
        } catch (createErr) {
          if (createErr && createErr.status === 422) {
            await githubApiFetch(`/repos/${encOwner}/${encRepo}/git/refs/heads/${CLOUD_RENDER_BRANCH}`, {
              token,
              repo: repoFull,
              method: 'PATCH',
              body: { sha: mainSha, force: true }
            });
          } else {
            throw createErr;
          }
        }
      } else {
        throw refErr;
      }
    }
    return mainSha;
  }

  async function putGithubContent({ owner, repoName, repoFull, token, filePath, contentBase64, message, branch = CLOUD_RENDER_BRANCH }) {
    const encodedPath = filePath.split('/').map(encodeURIComponent).join('/');
    const apiPath = `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repoName)}/contents/${encodedPath}`;
    try {
      return await githubApiFetch(apiPath, {
        token,
        repo: repoFull,
        method: 'PUT',
        body: { message, content: contentBase64, branch }
      });
    } catch (err) {
      if (err && err.status === 422) {
        let existing = null;
        try {
          existing = await githubApiFetch(`${apiPath}?ref=${encodeURIComponent(branch)}`, { token, repo: repoFull, method: 'GET' });
        } catch (_) {}
        if (existing && existing.sha) {
          return githubApiFetch(apiPath, {
            token,
            repo: repoFull,
            method: 'PUT',
            body: { message, content: contentBase64, sha: existing.sha, branch }
          });
        }
      }
      throw err;
    }
  }

  async function uploadCloudRender({ html, rawName, ratio, fps, onProgress } = {}) {
    const cleanHtml = String(html || '');
    if (!cleanHtml.trim()) {
      throw new Error('Kode HTML Sandbox masih kosong. Tempel atau muat HTML terlebih dahulu.');
    }
    const cfg = getGithubConfig();
    if (!cfg.token) {
      throw new Error('Token GitHub belum diatur. Buka Pengaturan Studio bagian D untuk menyimpan Personal Access Token.');
    }

    const repoFull = normalizeGithubRepo(cfg.repo);
    const [owner, repoName] = repoFull.split('/');
    const targetFps = String(fps || cfg.fps) === '30' ? '30' : '60';
    const targetRatio = ratio === '9:16' ? '9:16' : '16:9';
    const slug = buildRenderSlug(rawName);
    const prepared = await extractSandboxVoAsset(cleanHtml, slug, { ratio: targetRatio });

    if (typeof onProgress === 'function') {
      onProgress({
        phase: 'uploading',
        step: 'branch',
        branch: CLOUD_RENDER_BRANCH,
        slug,
        repo: repoFull,
        fps: targetFps,
        ratio: targetRatio
      });
    }
    await ensureCloudRenderBranch({ owner, repoName, repoFull, token: cfg.token });

    // Upload audio first without [render] so render-video.yml skips this commit and avoids double runs.
    if (prepared.audio) {
      if (typeof onProgress === 'function') {
        onProgress({
          phase: 'uploading',
          step: 'audio',
          branch: CLOUD_RENDER_BRANCH,
          slug,
          audioExt: prepared.audio.ext,
          repo: repoFull,
          fps: targetFps,
          ratio: targetRatio
        });
      }
      await putGithubContent({
        owner,
        repoName,
        repoFull,
        token: cfg.token,
        filePath: `renders/${slug}.${prepared.audio.ext}`,
        contentBase64: prepared.audio.base64,
        message: `Upload VO ${slug}.${prepared.audio.ext}`,
        branch: CLOUD_RENDER_BRANCH
      });
    }

    if (typeof onProgress === 'function') {
      onProgress({
        phase: 'uploading',
        step: 'html',
        branch: CLOUD_RENDER_BRANCH,
        slug,
        hasAudio: Boolean(prepared.audio),
        audioExt: prepared.audio ? prepared.audio.ext : '',
        repo: repoFull,
        fps: targetFps,
        ratio: targetRatio
      });
    }

    const htmlRes = await putGithubContent({
      owner,
      repoName,
      repoFull,
      token: cfg.token,
      filePath: `renders/${slug}.html`,
      contentBase64: utf8ToBase64(prepared.html),
      message: `Cloud render ${slug} [render] [${targetFps}fps]`,
      branch: CLOUD_RENDER_BRANCH
    });

    const renderCommitSha = (htmlRes && htmlRes.commit && htmlRes.commit.sha) || '';
    return {
      slug,
      branch: CLOUD_RENDER_BRANCH,
      repo: repoFull,
      fps: targetFps,
      ratio: targetRatio,
      hasAudio: Boolean(prepared.audio),
      audioExt: prepared.audio ? prepared.audio.ext : '',
      audioSource: prepared.audio ? prepared.audio.source : 'none',
      commitSha: renderCommitSha,
      renderCommitSha,
      filePath: `renders/${slug}.html`,
      actionsUrl: `https://github.com/${repoFull}/actions/workflows/render-video.yml`,
      startedAt: Date.now()
    };
  }

  function isSkippedWorkflowRun(run) {
    return String((run && run.conclusion) || '').trim().toLowerCase() === 'skipped';
  }

  function isRenderWorkflowFile(run) {
    if (!run || !run.path) return true;
    return /render-video\.ya?ml$/i.test(String(run.path));
  }

  function hasRenderCommitMarker(run) {
    const msg = String((run && run.head_commit && run.head_commit.message) || '').toLowerCase();
    const title = String((run && run.display_title) || '').toLowerCase();
    return msg.includes('[render]') || title.includes('[render]');
  }

  async function fetchLatestWorkflowRun({ repo, token, headSha, commitSha, renderCommitSha, branch = CLOUD_RENDER_BRANCH } = {}) {
    const cfg = getGithubConfig();
    const repoFull = normalizeGithubRepo(repo || cfg.repo);
    const authToken = String(token || cfg.token).trim();
    const [owner, repoName] = repoFull.split('/');
    const targetSha = String(renderCommitSha || commitSha || headSha || '').trim();
    const path = `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repoName)}/actions/workflows/render-video.yml/runs?branch=${encodeURIComponent(branch)}&per_page=10`;
    const json = await githubApiFetch(path, { token: authToken, repo: repoFull, method: 'GET' });
    const runs = Array.isArray(json && json.workflow_runs) ? json.workflow_runs : [];
    const validRuns = runs.filter(r => r && !isSkippedWorkflowRun(r) && isRenderWorkflowFile(r));
    const matched = targetSha
      ? (validRuns.find(r => r.head_sha === targetSha) || null)
      : (validRuns.find(r => hasRenderCommitMarker(r) || r.event === 'workflow_dispatch') || null);
    return { matched, latest: validRuns[0] || runs[0] || null, runs };
  }

  let activeCloudWatcher = null;

  function resolveGithubTarget(owner, repo, token) {
    const cfg = getGithubConfig();
    const rawOwner = String(owner || '').trim();
    const rawRepo = String(repo || '').trim();
    let combined = cfg.repo;
    if (rawOwner && rawRepo) {
      combined = rawRepo.includes('/') ? rawRepo : `${rawOwner}/${rawRepo}`;
    } else if (rawRepo) {
      combined = rawRepo;
    } else if (rawOwner && rawOwner.includes('/')) {
      combined = rawOwner;
    }
    const repoFull = normalizeGithubRepo(combined);
    const [resolvedOwner, resolvedRepo] = repoFull.split('/');
    const authToken = String(token !== undefined ? token : cfg.token).trim();
    return {
      owner: resolvedOwner,
      repoName: resolvedRepo,
      repoFull,
      token: authToken
    };
  }

  function sanitizeMp4FileName(rawName) {
    const base = String(rawName || '').trim().replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-+|-+$/g, '') || 'video-render';
    return /\.mp4$/i.test(base) ? base : `${base}.mp4`;
  }

  function triggerBlobDownload(blob, fileName) {
    const safeName = sanitizeMp4FileName(fileName);
    const mp4Blob = (blob && blob.type && blob.type !== 'application/octet-stream')
      ? blob
      : new Blob([blob], { type: 'video/mp4' });
    const blobUrl = URL.createObjectURL(mp4Blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = safeName;
    a.rel = 'noopener';
    if (a.style) a.style.display = 'none';
    if (document.body && typeof document.body.appendChild === 'function') {
      document.body.appendChild(a);
    }
    a.click();
    if (typeof a.remove === 'function') a.remove();
    // Keep object URL alive briefly so Android Chrome Download Manager completes the handoff.
    setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
    return safeName;
  }

  async function fetchCloudReleaseAssets({ owner, repo, token, limit = 5 } = {}) {
    const target = resolveGithubTarget(owner, repo, token);
    const apiPath = `/repos/${encodeURIComponent(target.owner)}/${encodeURIComponent(target.repoName)}/releases/tags/${encodeURIComponent(CLOUD_RELEASE_TAG)}`;
    let release;
    try {
      release = await githubApiFetch(apiPath, { token: target.token, repo: target.repoFull, method: 'GET' });
    } catch (err) {
      if (err && err.status === 404) {
        return { exists: false, release: null, assets: [] };
      }
      throw err;
    }

    const rawAssets = Array.isArray(release && release.assets) ? release.assets : [];
    const sorted = rawAssets
      .filter(a => a && /\.mp4$/i.test(String(a.name || '')))
      .sort((a, b) => {
        const ta = Date.parse(a.updated_at || a.created_at || 0) || 0;
        const tb = Date.parse(b.updated_at || b.created_at || 0) || 0;
        if (tb !== ta) return tb - ta;
        return (Number(b.id) || 0) - (Number(a.id) || 0);
      })
      .map(a => ({
        id: a.id,
        name: String(a.name || 'video.mp4'),
        size: Number(a.size) || 0,
        updatedAt: a.updated_at || a.created_at || '',
        createdAt: a.created_at || '',
        url: a.url || '',
        browserDownloadUrl: a.browser_download_url || '',
        downloadCount: Number(a.download_count) || 0
      }));

    const maxItems = Number(limit);
    const assets = maxItems > 0 ? sorted.slice(0, maxItems) : sorted;
    return { exists: true, release, assets };
  }

  async function downloadCloudReleaseAsset({ owner, repo, token, assetId, assetUrl, fileName, browserDownloadUrl } = {}) {
    const target = resolveGithubTarget(owner, repo, token);
    if (!target.token) {
      throw new Error('Token GitHub belum tersedia. Simpan Personal Access Token di Pengaturan Studio bagian D.');
    }

    let targetUrl = String(assetUrl || '').trim();
    if (!targetUrl && assetId) {
      targetUrl = `${GITHUB_API_BASE}/repos/${encodeURIComponent(target.owner)}/${encodeURIComponent(target.repoName)}/releases/assets/${encodeURIComponent(assetId)}`;
    }
    if (!targetUrl) {
      throw new Error('Alamat aset MP4 tidak tersedia untuk diunduh.');
    }

    const safeName = sanitizeMp4FileName(fileName || 'video-render.mp4');
    let res;
    try {
      // Omit non-safelisted headers (like X-GitHub-Api-Version) so 302 redirects to GitHub's CDN pass CORS cleanly.
      res = await fetch(targetUrl, {
        method: 'GET',
        cache: 'no-store',
        headers: {
          Authorization: `Bearer ${target.token}`,
          Accept: 'application/octet-stream'
        }
      });
    } catch (_) {
      if (browserDownloadUrl) {
        const link = document.createElement('a');
        link.href = browserDownloadUrl;
        link.download = safeName;
        link.target = '_blank';
        link.rel = 'noopener';
        if (document.body && typeof document.body.appendChild === 'function') {
          document.body.appendChild(link);
        }
        link.click();
        if (typeof link.remove === 'function') link.remove();
        return { fileName: safeName, size: 0, method: 'fallback' };
      }
      const netErr = new Error('Gagal mengunduh berkas MP4 dari GitHub Release. Periksa koneksi internet perangkat lalu coba lagi.');
      netErr.isNetwork = true;
      throw netErr;
    }

    if (!res.ok) {
      let msg;
      if (res.status === 401) {
        msg = 'Token GitHub tidak valid atau kedaluwarsa saat mengunduh MP4 (HTTP 401).';
      } else if (res.status === 403) {
        msg = `Akses unduhan aset Release ditolak (HTTP 403). Pastikan token punya izin membaca rilis pada ${target.repoFull}.`;
      } else if (res.status === 404) {
        msg = 'Berkas MP4 tidak ditemukan di GitHub Release (HTTP 404). Mungkin sudah dihapus.';
      } else {
        msg = `Gagal mengunduh berkas MP4 dari GitHub (HTTP ${res.status}).`;
      }
      const err = new Error(msg);
      err.status = res.status;
      throw err;
    }

    const blob = await res.blob();
    const downloadedName = triggerBlobDownload(blob, safeName);
    return {
      fileName: downloadedName,
      size: Number(blob && blob.size) || 0,
      method: 'blob'
    };
  }

  async function deleteCloudReleaseAsset({ owner, repo, token, assetId } = {}) {
    const target = resolveGithubTarget(owner, repo, token);
    if (!assetId) {
      throw new Error('ID aset MP4 tidak valid.');
    }
    const apiPath = `/repos/${encodeURIComponent(target.owner)}/${encodeURIComponent(target.repoName)}/releases/assets/${encodeURIComponent(assetId)}`;
    await githubApiFetch(apiPath, {
      token: target.token,
      repo: target.repoFull,
      method: 'DELETE'
    });
    emitStudioEvent('bm:cloud-renders-changed', { action: 'delete', assetId, repo: target.repoFull });
    return { deleted: true, assetId };
  }

  function findMatchingReleaseAsset(assets, expectedSlug, watchStartedAt) {
    if (!Array.isArray(assets) || !assets.length) return null;
    const cleanSlug = String(expectedSlug || '').trim().toLowerCase().replace(/\.mp4$/i, '');
    if (cleanSlug) {
      const exact = assets.find(a => a && String(a.name || '').toLowerCase() === `${cleanSlug}.mp4`);
      if (exact) return exact;
      const partial = assets.find(a => a && String(a.name || '').toLowerCase().includes(cleanSlug));
      if (partial) return partial;
    }
    const recent = assets.find(a => {
      if (!a) return false;
      const ts = Date.parse(a.updatedAt || a.createdAt || 0) || 0;
      return ts >= (Number(watchStartedAt) || 0) - 60000;
    });
    return recent || assets[0] || null;
  }

  function matchesExpectedRun(run, { commitSha, renderCommitSha, expectedSlug, watchStartedAt }) {
    if (!run || typeof run !== 'object') return false;
    if (isSkippedWorkflowRun(run) || !isRenderWorkflowFile(run)) return false;

    const targetSha = String(renderCommitSha || commitSha || '').trim();
    if (targetSha) {
      return run.head_sha === targetSha;
    }

    if (!hasRenderCommitMarker(run) && run.event !== 'workflow_dispatch') {
      return false;
    }

    const cleanSlug = String(expectedSlug || '').trim().toLowerCase().replace(/\.mp4$/i, '');
    const commitMsg = String((run.head_commit && run.head_commit.message) || '').toLowerCase();
    const title = String(run.display_title || run.name || '').toLowerCase();
    if (cleanSlug && (commitMsg.includes(cleanSlug) || title.includes(cleanSlug))) {
      return true;
    }

    const createdMs = Date.parse(run.created_at || run.updated_at || 0) || 0;
    if (createdMs && createdMs >= (Number(watchStartedAt) || 0) - 15000) {
      return true;
    }
    return run.status === 'queued' || run.status === 'in_progress' || run.status === 'waiting' || run.status === 'pending' || run.status === 'requested';
  }

  function applyWatcherDomFallback(state) {
    const tracker = $('#sbCloudTracker');
    const phaseLabel = $('#sbCloudPhaseLabel');
    const msgEl = $('#sbCloudMsg');
    const detailEl = $('#sbCloudDetail');
    const sbStatusEl = $('#sbStatus');
    if (tracker && state.phase) tracker.dataset.phase = state.phase;
    if (phaseLabel && state.stageLabel) phaseLabel.textContent = state.stageLabel;
    if (msgEl && state.message) msgEl.textContent = state.message;
    if (detailEl && state.run && state.run.run_number) {
      detailEl.hidden = false;
      detailEl.textContent = `Run #${state.run.run_number}`;
    }
    if (sbStatusEl && state.message) {
      const kind = state.phase === 'completed' ? 'ok' : (state.phase === 'error' ? 'err' : 'busy');
      setStatus(sbStatusEl, state.message, kind);
    }
  }

  function stopCloudRenderWatcher() {
    if (activeCloudWatcher && typeof activeCloudWatcher.stop === 'function') {
      activeCloudWatcher.stop();
    }
    activeCloudWatcher = null;
  }

  function startCloudRenderWatcher(owner, repo, token, expectedSlug, options = {}) {
    stopCloudRenderWatcher();

    const target = resolveGithubTarget(owner, repo, token);
    const watchStartedAt = Number(options.startedAt) || Date.now();
    const intervalMs = Math.max(1000, Number(options.intervalMs) || CLOUD_WATCH_INTERVAL_MS);
    const maxWaitMs = Math.max(60000, Number(options.maxWaitMs) || 30 * 60 * 1000);
    const releaseRetryDelayMs = options.releaseRetryDelayMs !== undefined ? Math.max(0, Number(options.releaseRetryDelayMs) || 0) : 3000;
    const renderCommitSha = String(options.renderCommitSha || options.commitSha || '').trim();
    const cleanSlug = String(expectedSlug || '').trim().replace(/\.mp4$/i, '');

    let stopped = false;
    let inTick = false;
    let timerId = null;
    let errorCount = 0;
    let currentState = {
      phase: 'queued',
      stageLabel: 'Menunggu runner',
      message: 'Berkas terkirim ke cabang render-tmp. Menunggu runner GitHub Actions memulai proses render...',
      run: null,
      asset: null,
      downloadResult: null,
      errorMsg: ''
    };

    function clearTimer() {
      if (timerId) {
        clearTimeout(timerId);
        timerId = null;
      }
    }

    function emitUpdate(patch) {
      currentState = { ...currentState, ...patch };
      if (typeof options.onUpdate === 'function') {
        options.onUpdate({ ...currentState });
      } else {
        applyWatcherDomFallback(currentState);
      }
    }

    function finishError(message, extra = {}) {
      stopped = true;
      clearTimer();
      if (activeCloudWatcher === controller) activeCloudWatcher = null;
      const finalState = {
        ...currentState,
        phase: 'error',
        stageLabel: extra.stageLabel || 'Gagal / Terhenti',
        message,
        errorMsg: message,
        ...extra
      };
      currentState = finalState;
      if (typeof options.onUpdate === 'function') {
        options.onUpdate({ ...finalState });
      } else {
        applyWatcherDomFallback(finalState);
      }
      if (typeof options.onError === 'function') {
        options.onError(new Error(message), { ...finalState });
      }
    }

    function scheduleNext(delayMs = intervalMs) {
      if (stopped) return;
      clearTimer();
      timerId = setTimeout(pollOnce, delayMs);
    }

    async function resolveAndDownloadRelease(run) {
      emitUpdate({
        phase: 'in_progress',
        stageLabel: 'Mengunduh MP4',
        message: 'Render selesai. Mengambil berkas MP4 langsung dari GitHub Release renders...',
        run
      });

      let releaseRes = await fetchCloudReleaseAssets({
        owner: target.owner,
        repo: target.repoName,
        token: target.token,
        limit: 20
      });
      if (stopped) return;

      let asset = findMatchingReleaseAsset(releaseRes.assets, cleanSlug, watchStartedAt);
      if (!asset && releaseRetryDelayMs > 0) {
        await new Promise(resolve => setTimeout(resolve, releaseRetryDelayMs));
        if (stopped) return;
        releaseRes = await fetchCloudReleaseAssets({
          owner: target.owner,
          repo: target.repoName,
          token: target.token,
          limit: 20
        });
        if (stopped) return;
        asset = findMatchingReleaseAsset(releaseRes.assets, cleanSlug, watchStartedAt);
      }

      if (!asset) {
        finishError('Render selesai di GitHub Actions, tetapi berkas MP4 belum ditemukan di tag release renders.', {
          stageLabel: 'Berkas Tidak Ditemukan',
          run
        });
        return;
      }

      const downloadResult = await downloadCloudReleaseAsset({
        owner: target.owner,
        repo: target.repoName,
        token: target.token,
        assetId: asset.id,
        assetUrl: asset.url,
        fileName: asset.name,
        browserDownloadUrl: asset.browserDownloadUrl
      });
      if (stopped) return;

      stopped = true;
      clearTimer();
      if (activeCloudWatcher === controller) activeCloudWatcher = null;

      const okMsg = downloadResult.method === 'fallback'
        ? `Render selesai. Membuka unduhan langsung ${downloadResult.fileName}.`
        : `Render selesai. Berkas ${downloadResult.fileName} otomatis diunduh ke folder Download perangkat.`;

      const completedState = {
        ...currentState,
        phase: 'completed',
        stageLabel: 'Selesai',
        message: okMsg,
        run,
        asset,
        downloadResult,
        errorMsg: ''
      };
      currentState = completedState;
      emitStudioEvent('bm:cloud-renders-changed', { action: 'completed', asset, run, repo: target.repoFull });

      if (typeof options.onUpdate === 'function') {
        options.onUpdate({ ...completedState });
      } else {
        applyWatcherDomFallback(completedState);
      }
      if (typeof options.onComplete === 'function') {
        options.onComplete({ ...completedState });
      }
    }

    async function pollOnce() {
      if (stopped || inTick) return;
      if (Date.now() - watchStartedAt > maxWaitMs) {
        finishError('Batas waktu pantau 30 menit tercapai. Periksa hasil run di GitHub Actions atau daftar Hasil Render Cloud.');
        return;
      }

      inTick = true;
      try {
        const apiPath = `/repos/${encodeURIComponent(target.owner)}/${encodeURIComponent(target.repoName)}/actions/runs?branch=${encodeURIComponent(CLOUD_RENDER_BRANCH)}&per_page=10`;
        const json = await githubApiFetch(apiPath, {
          token: target.token,
          repo: target.repoFull,
          method: 'GET'
        });
        if (stopped) return;

        errorCount = 0;
        const runs = Array.isArray(json && json.workflow_runs) ? json.workflow_runs : [];
        const candidateRuns = runs.filter(r => r && !isSkippedWorkflowRun(r) && isRenderWorkflowFile(r));
        const matched = candidateRuns.find(r => matchesExpectedRun(r, { commitSha: renderCommitSha, renderCommitSha, expectedSlug: cleanSlug, watchStartedAt })) || null;

        if (!matched) {
          emitUpdate({
            phase: 'queued',
            stageLabel: 'Menunggu runner',
            message: 'Menunggu runner GitHub Actions mendaftarkan antrean [render] di cabang render-tmp...'
          });
          scheduleNext(intervalMs);
          return;
        }

        if (matched.status === 'completed') {
          if (matched.conclusion === 'success') {
            await resolveAndDownloadRelease(matched);
            return;
          }
          if (isSkippedWorkflowRun(matched)) {
            emitUpdate({
              phase: 'queued',
              stageLabel: 'Menunggu runner',
              message: 'Mengabaikan commit non-[render] yang dilewati. Menunggu runner render HTML...'
            });
            scheduleNext(intervalMs);
            return;
          }
          const errText = matched.conclusion === 'cancelled'
            ? 'Render dibatalkan di GitHub Actions.'
            : (matched.conclusion === 'timed_out'
              ? 'Render melebihi batas waktu di GitHub Actions.'
              : `Workflow GitHub Actions selesai dengan status: ${matched.conclusion || 'gagal'}.`);
          finishError(errText, { run: matched });
          return;
        }

        if (matched.status === 'in_progress') {
          emitUpdate({
            phase: 'in_progress',
            stageLabel: 'Sedang merender',
            message: `Server GitHub Actions sedang merender frame dan mengemas MP4 (Run #${matched.run_number || '-'})...`,
            run: matched
          });
        } else {
          emitUpdate({
            phase: 'queued',
            stageLabel: 'Menunggu runner',
            message: matched.run_number
              ? `Run #${matched.run_number} berada di antrean GitHub Actions, menunggu runner tersedia...`
              : 'Menunggu runner GitHub Actions siap menjalankan render...',
            run: matched
          });
        }
        scheduleNext(intervalMs);
      } catch (err) {
        if (stopped) return;
        if (err && (err.status === 401 || err.status === 403 || err.status === 404)) {
          finishError(err.message || 'Gagal memantau GitHub Actions.');
          return;
        }
        errorCount += 1;
        if (errorCount >= 5) {
          finishError(`Pemantauan berhenti setelah 5 kali gangguan koneksi: ${(err && err.message) || 'Koneksi terputus'}`);
          return;
        }
        emitUpdate({
          errorNote: `Gangguan koneksi (${errorCount}/5), mencoba ulang dalam 12 detik...`
        });
        scheduleNext(intervalMs);
      } finally {
        inTick = false;
      }
    }

    const controller = {
      stop() {
        stopped = true;
        clearTimer();
        if (activeCloudWatcher === controller) activeCloudWatcher = null;
      },
      checkNow() {
        if (stopped || inTick) return;
        clearTimer();
        pollOnce();
      },
      getState() {
        return { ...currentState, stopped };
      }
    };

    activeCloudWatcher = controller;
    emitUpdate(currentState);
    const initialDelay = options.initialDelayMs !== undefined ? Math.max(0, Number(options.initialDelayMs) || 0) : 3000;
    scheduleNext(initialDelay);
    return controller;
  }

  /* Global injected Settings Dialog (bottom-sheet on mobile, centered modal on desktop) */
  let modalEl = null;
  let lastTriggerEl = null;
  let modalBusy = false;

  function populateSelectOptions(sel, list, chosenVal) {
    if (!sel) return;
    const sig = list.map(item => item.id).join('|');
    if (sel.dataset.sig !== sig) {
      sel.dataset.sig = sig;
      sel.textContent = '';
      list.forEach(item => {
        const opt = document.createElement('option');
        opt.value = item.id;
        opt.textContent = item.label || item.id;
        sel.appendChild(opt);
      });
    }
    if (chosenVal && list.some(o => o.id === chosenVal)) {
      sel.value = chosenVal;
    } else if (list.length) {
      sel.value = list[0].id;
    }
  }

  function renderSettingsModalContent() {
    if (!modalEl) return;
    const store = getKeyStore();
    const prefs = getModelPrefs();
    const now = Date.now();

    const failoverChk = $('#bmFailoverChk', modalEl);
    if (failoverChk) failoverChk.checked = store.autoFailover;

    const keyListEl = $('#bmKeyList', modalEl);
    if (keyListEl) {
      keyListEl.textContent = '';
      if (!store.keys.length) {
        const emptyLi = document.createElement('li');
        emptyLi.className = 'key-item';
        emptyLi.innerHTML = '<span class="key-mask">Belum ada API Key tersimpan. Tambahkan key dari Google AI Studio di atas.</span>';
        keyListEl.appendChild(emptyLi);
      } else {
        store.keys.forEach(k => {
          const li = document.createElement('li');
          li.className = 'key-item';
          if (k.active) li.dataset.active = '1';

          const info = document.createElement('div');
          info.className = 'key-info';
          const head = document.createElement('div');
          head.className = 'key-head';
          const lbl = document.createElement('span');
          lbl.className = 'key-label';
          lbl.textContent = k.label;
          head.appendChild(lbl);

          const isLimited = k.rateLimitedUntil > now;
          const badge = document.createElement('span');
          badge.className = 'key-badge';
          if (isLimited) {
            const remSec = Math.max(1, Math.ceil((k.rateLimitedUntil - now) / 1000));
            badge.dataset.state = 'limit';
            badge.textContent = remSec > 90 ? `Limit 429 (${Math.ceil(remSec / 60)}m)` : `Limit 429 (${remSec}d)`;
          } else if (k.active) {
            badge.dataset.state = 'active';
            badge.textContent = 'Aktif';
          } else {
            badge.textContent = 'Cadangan';
          }
          head.appendChild(badge);
          info.appendChild(head);

          const mask = document.createElement('span');
          mask.className = 'key-mask';
          mask.textContent = maskApiKey(k.key);
          info.appendChild(mask);

          const actions = document.createElement('div');
          actions.className = 'key-actions';

          const useBtn = document.createElement('button');
          useBtn.type = 'button';
          useBtn.className = 'btn';
          useBtn.textContent = 'Gunakan';
          useBtn.disabled = k.active;
          if (k.active) useBtn.title = 'Sedang aktif dipakai';
          useBtn.onclick = () => {
            setActiveKey(k.id);
            setStatus($('#bmVaultStatus', modalEl), `Key "${k.label}" diaktifkan.`, 'ok');
            $('#bmVaultStatus', modalEl).hidden = false;
          };

          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.className = 'btn';
          delBtn.textContent = 'Hapus';
          delBtn.onclick = () => {
            removeApiKey(k.id);
            setStatus($('#bmVaultStatus', modalEl), `Key "${k.label}" dihapus dari perangkat.`);
            $('#bmVaultStatus', modalEl).hidden = false;
          };

          actions.appendChild(useBtn);
          actions.appendChild(delBtn);
          li.appendChild(info);
          li.appendChild(actions);
          keyListEl.appendChild(li);
        });
      }
    }

    const cached = prefs.models || [];
    if (cached.length) {
      const scriptModels = cached.filter(m => !/tts|native-audio/i.test(m.id));
      const ttsCandidates = cached.filter(m => /tts|native-audio|audio/i.test(m.id) || /tts|audio/i.test(m.label || ''));
      const codeModels = [
        { id: 'manual', label: 'Pakai Antigravity Manual (Salin Prompt)' },
        ...(scriptModels.length ? scriptModels : cached)
      ];
      const imgList = (prefs.imageModels && prefs.imageModels.length) ? prefs.imageModels : DEFAULT_MODEL_LISTS.image;
      populateSelectOptions($('#bmModelScript', modalEl), scriptModels.length ? scriptModels : DEFAULT_MODEL_LISTS.script, prefs.script);
      populateSelectOptions($('#bmModelTts', modalEl), ttsCandidates.length ? ttsCandidates : DEFAULT_MODEL_LISTS.tts, prefs.tts);
      populateSelectOptions($('#bmModelCode', modalEl), codeModels, prefs.code);
      populateSelectOptions($('#bmModelImage', modalEl), imgList, prefs.image);
    } else {
      const imgList = (prefs.imageModels && prefs.imageModels.length) ? prefs.imageModels : DEFAULT_MODEL_LISTS.image;
      populateSelectOptions($('#bmModelScript', modalEl), DEFAULT_MODEL_LISTS.script, prefs.script);
      populateSelectOptions($('#bmModelTts', modalEl), DEFAULT_MODEL_LISTS.tts, prefs.tts);
      populateSelectOptions($('#bmModelCode', modalEl), DEFAULT_MODEL_LISTS.code, prefs.code);
      populateSelectOptions($('#bmModelImage', modalEl), imgList, prefs.image);
    }

    /* Real token monitor from usageMetadata */
    const stats = getTokenStats(now);
    const hourTotEl = $('#bmTokHourTotal', modalEl);
    const hourSubEl = $('#bmTokHourSub', modalEl);
    const weekTotEl = $('#bmTokWeekTotal', modalEl);
    const weekSubEl = $('#bmTokWeekSub', modalEl);
    const byKeyEl = $('#bmTokByKey', modalEl);

    if (hourTotEl) hourTotEl.textContent = `${fmtNum(stats.hour.totalTokens)} token`;
    if (hourSubEl) hourSubEl.textContent = `${stats.hour.requests} req · Input ${fmtNum(stats.hour.promptTokens)} / Output ${fmtNum(stats.hour.outputTokens)}`;
    if (weekTotEl) weekTotEl.textContent = `${fmtNum(stats.week.totalTokens)} token`;
    if (weekSubEl) weekSubEl.textContent = `${stats.week.requests} req · Input ${fmtNum(stats.week.promptTokens)} / Output ${fmtNum(stats.week.outputTokens)}`;

    if (byKeyEl) {
      byKeyEl.textContent = '';
      if (!stats.byKey.length) {
        const li = document.createElement('li');
        li.className = 'token-key-row';
        li.textContent = 'Belum ada catatan token real dalam 7 hari terakhir.';
        byKeyEl.appendChild(li);
      } else {
        stats.byKey.forEach(item => {
          const li = document.createElement('li');
          li.className = 'token-key-row';
          const lblEl = document.createElement('strong');
          lblEl.textContent = item.keyLabel;
          const valEl = document.createElement('span');
          valEl.textContent = `${item.requests} req · In ${fmtNum(item.promptTokens)} · Out ${fmtNum(item.outputTokens)} · ${fmtNum(item.totalTokens)} tok`;
          li.appendChild(lblEl);
          li.appendChild(valEl);
          byKeyEl.appendChild(li);
        });
      }
    }
    const resetStatsBtn = $('#bmResetStatsBtn', modalEl);
    if (resetStatsBtn) resetStatsBtn.disabled = stats.week.requests === 0;

    const gh = getGithubConfig();
    const ghTokenIn = $('#bmGhTokenInput', modalEl);
    const ghRepoIn = $('#bmGhRepoInput', modalEl);
    const ghFpsSel = $('#bmGhFpsSelect', modalEl);
    const clearGhBtn = $('#bmClearGhTokenBtn', modalEl);
    const ghStatusEl = $('#bmGhStatus', modalEl);
    if (ghTokenIn && document.activeElement !== ghTokenIn) ghTokenIn.value = gh.token;
    if (ghRepoIn && document.activeElement !== ghRepoIn) ghRepoIn.value = gh.repo;
    if (ghFpsSel && document.activeElement !== ghFpsSel) ghFpsSel.value = gh.fps;
    if (clearGhBtn) clearGhBtn.disabled = !gh.hasToken;
    if (ghStatusEl && !ghStatusEl.dataset.userMsg) {
      if (gh.hasToken) {
        setStatus(ghStatusEl, `Token GitHub tersimpan (${maskApiKey(gh.token)}) untuk ${gh.repo} (${gh.fps} FPS).`, 'ok');
      } else {
        setStatus(ghStatusEl, 'Belum ada Token GitHub tersimpan. Simpan Personal Access Token untuk mengaktifkan Cloud Render.');
      }
    }
  }

  function ensureSettingsModal() {
    if (modalEl) return modalEl;
    modalEl = document.createElement('dialog');
    modalEl.id = 'bmSettingsDialog';
    modalEl.className = 'settings-modal';
    modalEl.setAttribute('aria-labelledby', 'bmSettingsTitle');
    modalEl.innerHTML = [
      '<div class="modal-shell">',
      '  <div class="modal-head">',
      '    <h2 id="bmSettingsTitle">Pengaturan Studio, Gemini &amp; GitHub</h2>',
      `    <button id="bmCloseModalBtn" class="btn icon-btn" type="button" aria-label="Tutup pengaturan" title="Tutup">${ICON_CLOSE}</button>`,
      '  </div>',
      '  <div class="modal-body">',
      '    <section class="modal-section" aria-labelledby="bmSecKeys">',
      '      <h3 id="bmSecKeys">A. Manajemen Multi-API Key &amp; Auto-Failover 429</h3>',
      '      <div class="field-grid">',
      '        <div class="field-grid cols-2">',
      '          <div class="field">',
      '            <label for="bmKeyLabelInput">Label Kunci</label>',
      '            <input id="bmKeyLabelInput" type="text" placeholder="Contoh: Key Utama atau Key Cadangan">',
      '          </div>',
      '          <div class="field">',
      '            <label for="bmKeyValInput">Gemini API Key (lokal browser)</label>',
      '            <input id="bmKeyValInput" type="password" autocomplete="off" spellcheck="false" placeholder="Tempel API Key dari Google AI Studio">',
      '          </div>',
      '        </div>',
      '        <div class="input-row-actions">',
      '          <button id="bmToggleKeyVisBtn" class="btn" type="button" aria-pressed="false">Tampilkan</button>',
      '          <button id="bmAddKeyBtn" class="btn btn-primary" type="button">Tambah &amp; Aktifkan Key</button>',
      '        </div>',
      '        <label class="check-row" for="bmFailoverChk">',
      '          <input id="bmFailoverChk" type="checkbox">',
      '          <span>Pindah Otomatis ke Key Berikutnya saat Limit 429</span>',
      '        </label>',
      '      </div>',
      '      <ul id="bmKeyList" class="key-list"></ul>',
      '      <p id="bmVaultStatus" class="status-banner" role="status" aria-live="polite" hidden></p>',
      '    </section>',
      '    <section class="modal-section" aria-labelledby="bmSecModels">',
      '      <h3 id="bmSecModels">B. Pilihan Model Default &amp; Muat Model</h3>',
      '      <div class="controls-bar" style="margin-top:0">',
      '        <button id="bmLoadModelsBtn" class="btn btn-primary" type="button">Muat Daftar Model</button>',
      '      </div>',
      '      <div class="field-grid" style="margin-top:12px">',
      '        <div class="field"><label for="bmModelScript">1. Model Naskah (Langkah A)</label><select id="bmModelScript"></select></div>',
      '        <div class="field"><label for="bmModelTts">2. Model Audio TTS (Langkah B)</label><select id="bmModelTts"></select></div>',
      '        <div class="field"><label for="bmModelCode">3. Model Kode Animasi (Langkah C)</label><select id="bmModelCode"></select></div>',
      '        <div class="field"><label for="bmModelImage">4. Model Gambar Stickman (Sprite &amp; Latar)</label><select id="bmModelImage"></select></div>',
      '      </div>',
      '      <p id="bmModelStatus" class="status-banner" role="status" aria-live="polite">Pilih model default yang disimpan ke localStorage perangkat.</p>',
      '    </section>',
      '    <section class="modal-section" aria-labelledby="bmSecTokens">',
      '      <h3 id="bmSecTokens">C. Monitor Pemakaian Token Real (7 Hari)</h3>',
      '      <div class="token-grid">',
      '        <div class="token-card">',
      '          <div class="token-card-title">Pemakaian 1 Jam Terakhir</div>',
      '          <div id="bmTokHourTotal" class="token-card-val">0 token</div>',
      '          <div id="bmTokHourSub" class="token-card-sub">0 req · Input 0 / Output 0</div>',
      '        </div>',
      '        <div class="token-card">',
      '          <div class="token-card-title">Pemakaian 7 Hari (Mingguan)</div>',
      '          <div id="bmTokWeekTotal" class="token-card-val">0 token</div>',
      '          <div id="bmTokWeekSub" class="token-card-sub">0 req · Input 0 / Output 0</div>',
      '        </div>',
      '      </div>',
      '      <ul id="bmTokByKey" class="token-key-list"></ul>',
      '      <div class="controls-grid" style="margin-top:12px">',
      '        <button id="bmResetStatsBtn" class="btn" type="button">Reset Statistik</button>',
      '        <a class="btn" href="https://aistudio.google.com/usage" target="_blank" rel="noopener">Cek Kuota AI Studio</a>',
      '      </div>',
      '    </section>',
      '    <section id="bmSecGithubSection" class="modal-section" aria-labelledby="bmSecGithub">',
      '      <h3 id="bmSecGithub">D. Integrasi Cloud Render (GitHub)</h3>',
      '      <div class="field-grid">',
      '        <div class="field">',
      '          <label for="bmGhTokenInput">GitHub Personal Access Token (lokal perangkat)</label>',
      '          <div class="input-row">',
      '            <input id="bmGhTokenInput" type="password" autocomplete="off" spellcheck="false" placeholder="ghp_... atau github_pat_...">',
      '            <button id="bmToggleGhVisBtn" class="btn btn-compact" type="button" aria-pressed="false">Tampilkan</button>',
      '          </div>',
      '          <p class="helper-note">Disimpan eksklusif di localStorage perangkat Anda. Token membutuhkan izin Contents (Read and write) dan Actions (Read-only).</p>',
      '        </div>',
      '        <div class="field-grid cols-2">',
      '          <div class="field">',
      '            <label for="bmGhRepoInput">Repositori Target (owner/repo)</label>',
      '            <input id="bmGhRepoInput" type="text" spellcheck="false" value="bmtbimfain-tech/bang-motion" placeholder="bmtbimfain-tech/bang-motion">',
      '          </div>',
      '          <div class="field">',
      '            <label for="bmGhFpsSelect">FPS Default Cloud Render</label>',
      '            <select id="bmGhFpsSelect">',
      '              <option value="60">60 FPS (Halus, Default)</option>',
      '              <option value="30">30 FPS (Render Lebih Cepat)</option>',
      '            </select>',
      '          </div>',
      '        </div>',
      '        <div class="controls-grid" style="margin-top:0">',
      '          <button id="bmSaveGhBtn" class="btn btn-primary" type="button">Simpan Konfigurasi GitHub</button>',
      '          <button id="bmClearGhTokenBtn" class="btn" type="button">Hapus Token</button>',
      '        </div>',
      '      </div>',
      '      <p id="bmGhStatus" class="status-banner" role="status" aria-live="polite">Belum ada Token GitHub tersimpan.</p>',
      '    </section>',
      '  </div>',
      '</div>'
    ].join('\n');

    document.body.appendChild(modalEl);

    const closeBtn = $('#bmCloseModalBtn', modalEl);
    const keyLabelIn = $('#bmKeyLabelInput', modalEl);
    const keyValIn = $('#bmKeyValInput', modalEl);
    const toggleVisBtn = $('#bmToggleKeyVisBtn', modalEl);
    const addKeyBtn = $('#bmAddKeyBtn', modalEl);
    const failoverChk = $('#bmFailoverChk', modalEl);
    const vaultStatus = $('#bmVaultStatus', modalEl);
    const loadModelsBtn = $('#bmLoadModelsBtn', modalEl);
    const modelScriptSel = $('#bmModelScript', modalEl);
    const modelTtsSel = $('#bmModelTts', modalEl);
    const modelCodeSel = $('#bmModelCode', modalEl);
    const modelImageSel = $('#bmModelImage', modalEl);
    const modelStatus = $('#bmModelStatus', modalEl);
    const resetStatsBtn = $('#bmResetStatsBtn', modalEl);

    closeBtn.onclick = () => closeSettingsModal();
    modalEl.addEventListener('click', e => {
      if (e.target === modalEl) closeSettingsModal();
    });
    modalEl.addEventListener('cancel', e => {
      e.preventDefault();
      closeSettingsModal();
    });

    toggleVisBtn.onclick = () => {
      const show = keyValIn.type === 'password';
      keyValIn.type = show ? 'text' : 'password';
      toggleVisBtn.setAttribute('aria-pressed', String(show));
      toggleVisBtn.textContent = show ? 'Sembunyikan' : 'Tampilkan';
    };

    addKeyBtn.onclick = () => {
      try {
        addApiKey(keyLabelIn.value, keyValIn.value);
        keyLabelIn.value = '';
        keyValIn.value = '';
        vaultStatus.hidden = false;
        setStatus(vaultStatus, 'API Key baru ditambahkan dan diaktifkan.', 'ok');
      } catch (err) {
        vaultStatus.hidden = false;
        setStatus(vaultStatus, err.message, 'err');
        keyValIn.focus();
      }
    };

    failoverChk.addEventListener('change', () => {
      setAutoFailover(failoverChk.checked);
      vaultStatus.hidden = false;
      setStatus(
        vaultStatus,
        failoverChk.checked
          ? 'Auto-failover 429 aktif: pindah otomatis ke key cadangan saat kena limit.'
          : 'Auto-failover 429 dimatikan.',
        'ok'
      );
    });

    loadModelsBtn.onclick = async () => {
      if (modalBusy) return;
      if (!hasUsableKey()) {
        setStatus(modelStatus, 'Tambahkan minimal 1 Gemini API Key di Bagian A terlebih dahulu.', 'err');
        keyValIn.focus();
        return;
      }
      modalBusy = true;
      loadModelsBtn.disabled = true;
      setStatus(modelStatus, 'Memuat daftar model aktif dari akun Google Gemini...', 'busy');
      try {
        const catalog = await fetchGeminiModels();
        saveModelPrefs({
          models: catalog.scriptModels.concat(catalog.ttsModels.filter(t => !catalog.scriptModels.some(s => s.id === t.id))),
          imageModels: catalog.imageModels,
          script: catalog.defaults.script,
          tts: catalog.defaults.tts,
          image: catalog.defaults.image
        });
        setStatus(modelStatus, `Berhasil memuat ${catalog.rawCount} model Gemini. Default Naskah, TTS, dan Gambar diperbarui.`, 'ok');
      } catch (err) {
        setStatus(modelStatus, `Gagal memuat model: ${err.message}`, 'err');
      } finally {
        modalBusy = false;
        loadModelsBtn.disabled = false;
      }
    };

    [modelScriptSel, modelTtsSel, modelCodeSel, modelImageSel].forEach(sel => {
      if (!sel) return;
      sel.addEventListener('change', () => {
        saveModelPrefs({
          script: modelScriptSel.value,
          tts: modelTtsSel.value,
          code: modelCodeSel.value,
          image: modelImageSel ? modelImageSel.value : DEFAULT_MODELS.image
        });
        setStatus(modelStatus, 'Pilihan model default disimpan.', 'ok');
      });
    });

    resetStatsBtn.onclick = () => {
      resetTokenLedger();
    };

    const ghTokenIn = $('#bmGhTokenInput', modalEl);
    const toggleGhVisBtn = $('#bmToggleGhVisBtn', modalEl);
    const ghRepoIn = $('#bmGhRepoInput', modalEl);
    const ghFpsSel = $('#bmGhFpsSelect', modalEl);
    const saveGhBtn = $('#bmSaveGhBtn', modalEl);
    const clearGhTokenBtn = $('#bmClearGhTokenBtn', modalEl);
    const ghStatus = $('#bmGhStatus', modalEl);

    toggleGhVisBtn.onclick = () => {
      const show = ghTokenIn.type === 'password';
      ghTokenIn.type = show ? 'text' : 'password';
      toggleGhVisBtn.setAttribute('aria-pressed', String(show));
      toggleGhVisBtn.textContent = show ? 'Sembunyikan' : 'Tampilkan';
    };

    saveGhBtn.onclick = () => {
      try {
        const saved = saveGithubConfig({
          token: ghTokenIn.value,
          repo: ghRepoIn.value,
          fps: ghFpsSel.value
        });
        ghRepoIn.value = saved.repo;
        ghFpsSel.value = saved.fps;
        ghStatus.dataset.userMsg = '1';
        if (saved.hasToken) {
          setStatus(ghStatus, `Konfigurasi GitHub disimpan (${saved.repo}, ${saved.fps} FPS, token ${maskApiKey(saved.token)}).`, 'ok');
        } else {
          setStatus(ghStatus, `Target ${saved.repo} (${saved.fps} FPS) disimpan. Token GitHub belum diisi.`, 'err');
        }
      } catch (err) {
        ghStatus.dataset.userMsg = '1';
        setStatus(ghStatus, err.message, 'err');
        ghRepoIn.focus();
      }
    };

    clearGhTokenBtn.onclick = () => {
      const after = clearGithubToken();
      ghTokenIn.value = '';
      ghTokenIn.type = 'password';
      toggleGhVisBtn.setAttribute('aria-pressed', 'false');
      toggleGhVisBtn.textContent = 'Tampilkan';
      ghStatus.dataset.userMsg = '1';
      setStatus(ghStatus, `Token GitHub dihapus dari perangkat (${after.repo} tetap tersimpan).`);
    };

    document.addEventListener('bm:settings-changed', () => {
      renderSettingsModalContent();
    });

    renderSettingsModalContent();
    return modalEl;
  }

  function openSettingsModal(triggerEl, focusSection = '') {
    const dlg = ensureSettingsModal();
    lastTriggerEl = triggerEl || document.activeElement;
    const ghStatus = $('#bmGhStatus', dlg);
    if (ghStatus) delete ghStatus.dataset.userMsg;
    renderSettingsModalContent();
    if (typeof dlg.showModal === 'function') {
      if (!dlg.open) dlg.showModal();
    } else {
      dlg.setAttribute('open', '');
      dlg.open = true;
    }
    document.body.classList.add('modal-open');
    if (focusSection === 'github') {
      const sec = $('#bmSecGithubSection', dlg);
      const tokenIn = $('#bmGhTokenInput', dlg);
      if (sec && typeof sec.scrollIntoView === 'function') sec.scrollIntoView({ block: 'start' });
      if (tokenIn && typeof tokenIn.focus === 'function') tokenIn.focus();
      return;
    }
    const closeBtn = $('#bmCloseModalBtn', dlg);
    if (closeBtn && typeof closeBtn.focus === 'function') closeBtn.focus();
  }

  function closeSettingsModal() {
    if (!modalEl) return;
    if (typeof modalEl.close === 'function' && modalEl.open) {
      modalEl.close();
    } else {
      modalEl.removeAttribute('open');
      modalEl.open = false;
    }
    document.body.classList.remove('modal-open');
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
    lastTriggerEl = null;
  }

  /* Navigation, 2-icon header bar, and settings status indicator */
  function syncSettingsHeaderButton() {
    const settingsBtn = $('#settingsBtn');
    if (!settingsBtn) return;
    if (!settingsBtn.querySelector('svg')) {
      settingsBtn.insertAdjacentHTML('afterbegin', ICON_GEAR);
    }
    const dot = $('#keyDot', settingsBtn);
    const store = getKeyStore();
    const active = getActiveKeyEntry(store);
    const now = Date.now();

    if (!active) {
      if (dot) {
        dot.hidden = true;
        dot.removeAttribute('data-status');
      }
      settingsBtn.title = 'Pengaturan Studio (Belum ada API Key)';
      settingsBtn.setAttribute('aria-label', 'Buka pengaturan studio, belum ada API Key tersimpan');
      return;
    }

    const activeLimited = active.rateLimitedUntil > now;
    const allLimited = store.keys.every(k => k.rateLimitedUntil > now);
    if (activeLimited || allLimited) {
      if (dot) {
        dot.hidden = false;
        dot.dataset.status = 'warn';
      }
      settingsBtn.title = `Pengaturan Studio (Limit 429 pada ${active.label})`;
      settingsBtn.setAttribute('aria-label', `Buka pengaturan studio, kunci aktif ${active.label} terkena limit 429`);
    } else {
      if (dot) {
        dot.hidden = false;
        dot.dataset.status = 'ok';
      }
      settingsBtn.title = `Pengaturan Studio (Key aktif: ${active.label})`;
      settingsBtn.setAttribute('aria-label', `Buka pengaturan studio, kunci aktif ${active.label}`);
    }
  }

  let shellInitialized = false;
  let routerInitialized = false;
  const themeListeners = [];
  const pageRegistry = new Map();
  const parsedPageCache = new Map();
  let activePageName = '';
  let activePageCleanup = null;
  let routerSwapping = false;
  let navSeq = 0;

  function applyTheme(theme) {
    const next = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    const metaTheme = $('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', next === 'dark' ? '#101216' : '#F3F1EB');
    const themeBtn = $('#themeBtn');
    if (themeBtn) {
      const isDark = next === 'dark';
      themeBtn.setAttribute('aria-pressed', String(isDark));
      themeBtn.setAttribute('aria-label', isDark ? 'Tema gelap aktif, ketuk untuk mode terang' : 'Tema terang aktif, ketuk untuk mode gelap');
      themeBtn.title = isDark ? 'Tema Gelap (ketuk untuk Terang)' : 'Tema Terang (ketuk untuk Gelap)';
      themeBtn.innerHTML = isDark ? ICON_MOON : ICON_SUN;
    }
    safeStorageSet('local', KEYS.theme, next);
    themeListeners.slice().forEach(fn => {
      try { fn(next); } catch (_) {}
    });
  }

  const shellApi = {
    onThemeChange(fn) {
      if (typeof fn !== 'function') return () => {};
      themeListeners.push(fn);
      return () => {
        const idx = themeListeners.indexOf(fn);
        if (idx !== -1) themeListeners.splice(idx, 1);
      };
    }
  };

  function registerServiceWorkerIfHttp() {
    if (!isHttpProtocol()) return;
    if (global.navigator && 'serviceWorker' in global.navigator && typeof global.navigator.serviceWorker.register === 'function') {
      global.navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
    }
  }

  function parsePageDocument(htmlText) {
    const doc = new DOMParser().parseFromString(String(htmlText || ''), 'text/html');
    const titleEl = doc.querySelector('title');
    const mainEl = doc.querySelector('main#main') || doc.querySelector('main');
    const scriptEl = doc.querySelector('script[data-bm-page]');
    return {
      title: titleEl ? titleEl.textContent : document.title,
      mainHtml: mainEl ? mainEl.innerHTML : '',
      pageScript: scriptEl ? scriptEl.textContent : ''
    };
  }

  async function fetchAndCachePage(file) {
    const existing = parsedPageCache.get(file);
    const pageName = FILE_TO_PAGE[file];
    if (existing && (existing.pageScript || pageRegistry.has(pageName))) {
      return existing;
    }
    const res = await fetch(`./${file}`, { credentials: 'same-origin' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const parsed = parsePageDocument(await res.text());
    parsedPageCache.set(file, parsed);
    return parsed;
  }

  function prefetchPagesOnIdle() {
    if (!isHttpProtocol() || typeof global.fetch !== 'function' || typeof DOMParser !== 'function') return;
    const files = Object.values(PAGE_TO_FILE);
    const run = () => {
      files.forEach(file => {
        const pageName = FILE_TO_PAGE[file];
        const cached = parsedPageCache.get(file);
        if (!cached || (!cached.pageScript && !pageRegistry.has(pageName))) {
          fetchAndCachePage(file).catch(() => {});
        }
      });
    };
    if (typeof global.requestIdleCallback === 'function') {
      global.requestIdleCallback(run, { timeout: 1500 });
    } else {
      setTimeout(run, 250);
    }
  }

  function destroyStageFrame(frameEl) {
    if (!frameEl) return;
    setFrameActive(frameEl, false, false);
    try {
      frameEl.src = 'about:blank';
      frameEl.removeAttribute('src');
    } catch (_) {}
  }

  function teardownActivePage() {
    stopVoiceSample();
    if (typeof activePageCleanup === 'function') {
      try { activePageCleanup(); } catch (_) {}
    }
    activePageCleanup = null;
    const mainEl = $('#main');
    if (!mainEl) return;
    $$('iframe', mainEl).forEach(destroyStageFrame);
    $$('audio,video', mainEl).forEach(media => {
      try {
        media.pause();
        media.removeAttribute('src');
        if (typeof media.load === 'function') media.load();
      } catch (_) {}
    });
  }

  function mountRegisteredPage(pageName) {
    const file = PAGE_TO_FILE[pageName];
    const mainEl = $('#main');
    if (file && mainEl && !parsedPageCache.has(file)) {
      parsedPageCache.set(file, {
        title: document.title,
        mainHtml: mainEl.innerHTML,
        pageScript: ''
      });
    }
    const shell = initShell(pageName);
    activePageName = pageName;
    const initFn = pageRegistry.get(pageName);
    if (typeof initFn === 'function') {
      const cleanup = initFn(shell);
      activePageCleanup = typeof cleanup === 'function' ? cleanup : null;
    }
  }

  function registerPage(pageName, initFn) {
    pageRegistry.set(pageName, initFn);
    if (!routerSwapping && !activePageName) {
      mountRegisteredPage(pageName);
      if (isHttpProtocol() && global.history && typeof global.history.replaceState === 'function') {
        try {
          const curUrl = (global.location.pathname || '') + (global.location.search || '') + (global.location.hash || '');
          global.history.replaceState({ bmPage: pageName }, '', curUrl);
        } catch (_) {}
      }
    }
  }

  async function navigate(href, opts = {}) {
    const push = opts.push !== false;
    if (!isHttpProtocol() || typeof DOMParser !== 'function' || typeof global.fetch !== 'function') {
      global.location.href = href;
      return false;
    }

    let url;
    try {
      url = new URL(href, global.location.href);
    } catch (_) {
      global.location.href = href;
      return false;
    }
    if (url.origin !== global.location.origin) {
      global.location.href = href;
      return false;
    }

    const file = (url.pathname.split('/').pop() || 'index.html').trim();
    if (!Object.prototype.hasOwnProperty.call(FILE_TO_PAGE, file)) {
      global.location.href = href;
      return false;
    }

    const targetPage = FILE_TO_PAGE[file];
    if (push && targetPage === activePageName && url.search === (global.location.search || '')) {
      if (typeof global.scrollTo === 'function') global.scrollTo(0, 0);
      return true;
    }

    const seq = ++navSeq;
    try {
      const entry = await fetchAndCachePage(file);
      if (seq !== navSeq) return true;
      const mainEl = $('#main');
      if (!mainEl || !entry.mainHtml) throw new Error('Main element missing');

      teardownActivePage();
      if (push && global.history && typeof global.history.pushState === 'function') {
        global.history.pushState({ bmPage: targetPage }, '', url.pathname + url.search + url.hash);
      }

      document.title = entry.title;
      mainEl.innerHTML = entry.mainHtml;
      initShell(targetPage);
      if (typeof global.scrollTo === 'function') global.scrollTo(0, 0);

      if (!pageRegistry.has(targetPage) && entry.pageScript) {
        routerSwapping = true;
        try {
          const scriptNode = document.createElement('script');
          scriptNode.textContent = entry.pageScript;
          document.body.appendChild(scriptNode);
          scriptNode.remove();
        } finally {
          routerSwapping = false;
        }
      }

      mountRegisteredPage(targetPage);
      return true;
    } catch (_) {
      global.location.href = href;
      return false;
    }
  }

  function setupInstantRouter() {
    if (routerInitialized || !isHttpProtocol()) return;
    routerInitialized = true;

    document.addEventListener('click', e => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target && typeof e.target.closest === 'function' ? e.target.closest('a[href]') : null;
      if (!link || link.target === '_blank' || link.hasAttribute('download')) return;

      const rawHref = link.getAttribute('href');
      if (!rawHref || rawHref.startsWith('#')) return;

      let url;
      try {
        url = new URL(rawHref, global.location.href);
      } catch (_) {
        return;
      }
      if (url.origin !== global.location.origin) return;

      const curDir = (global.location.pathname || '/').replace(/[^/]*$/, '');
      const targetDir = url.pathname.replace(/[^/]*$/, '');
      const file = url.pathname.split('/').pop() || 'index.html';
      if (targetDir === curDir && Object.prototype.hasOwnProperty.call(FILE_TO_PAGE, file)) {
        e.preventDefault();
        navigate(url.pathname + url.search + url.hash, { push: true });
      }
    });

    global.addEventListener('popstate', () => {
      if (!isHttpProtocol()) return;
      const cur = (global.location.pathname || '') + (global.location.search || '') + (global.location.hash || '');
      navigate(cur, { push: false });
    });
  }

  function initShell(activePage) {
    if (!shellInitialized) {
      shellInitialized = true;
      const themeBtn = $('#themeBtn');
      const settingsBtn = $('#settingsBtn');

      /* Run legacy single-key migration immediately on boot */
      getKeyStore();

      let savedTheme = safeStorageGet('local', KEYS.theme) || '';
      if (!savedTheme && global.matchMedia && global.matchMedia('(prefers-color-scheme: dark)').matches) {
        savedTheme = 'dark';
      }
      applyTheme(savedTheme || 'light');

      if (themeBtn) {
        themeBtn.onclick = () => applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
      }
      if (settingsBtn) {
        settingsBtn.onclick = () => openSettingsModal(settingsBtn);
      }

      syncSettingsHeaderButton();
      document.addEventListener('bm:settings-changed', syncSettingsHeaderButton);
      registerServiceWorkerIfHttp();
      setupInstantRouter();
      prefetchPagesOnIdle();
    }

    $$('.nav-link').forEach(a => {
      if (a.dataset.page === activePage) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });

    return shellApi;
  }

  function setFrameActive(frameEl, shouldRun, allowResume = true) {
    if (!frameEl) return;
    try {
      const win = frameEl.contentWindow;
      if (!win) return;
      const op = win.OPENER;
      const tk = win.gsap && win.gsap.ticker;
      const media = win.document ? [...win.document.querySelectorAll('video,audio')] : [];
      if (!shouldRun) {
        if (op && op.tl && !op.tl.paused()) {
          op.tl.pause();
          frameEl.dataset.autoPaused = '1';
        }
        if (tk && tk.sleep) tk.sleep();
        for (const m of media) {
          if (!m.paused) {
            m.pause();
            m.dataset.autoPaused = '1';
          }
        }
      } else if (allowResume) {
        if (tk && tk.wake) tk.wake();
        if (frameEl.dataset.autoPaused === '1') {
          delete frameEl.dataset.autoPaused;
          if (op && op.tl && op.tl.paused()) op.tl.play();
        }
        for (const m of media) {
          if (m.dataset.autoPaused === '1') {
            delete m.dataset.autoPaused;
            m.play().catch(() => {});
          }
        }
      }
    } catch (_) {}
  }

  function setupStageObserver(frameEl, monitorEl, canRunFn) {
    let inView = true;
    let obs = null;
    const gate = () => {
      const allow = !document.hidden && inView && canRunFn();
      setFrameActive(frameEl, allow, allow);
    };
    document.addEventListener('visibilitychange', gate);
    if (typeof IntersectionObserver === 'function' && monitorEl) {
      obs = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.target === monitorEl) inView = entry.isIntersecting;
        }
        gate();
      }, { threshold: 0.15 });
      obs.observe(monitorEl);
    }
    return {
      updateGate: gate,
      destroy() {
        document.removeEventListener('visibilitychange', gate);
        if (obs) {
          obs.disconnect();
          obs = null;
        }
        destroyStageFrame(frameEl);
      }
    };
  }

  global.BM = {
    $,
    $$,
    STARTERS,
    VOICES,
    STYLE_DIRECTIONS,
    SCENE_CONCEPTS,
    SCRIPT_FORMULAS,
    STORY_MODES,
    EPISODE_STATUSES,
    ENGAGEMENT_TRIGGERS,
    VOICE_DELIVERY_STYLES,
    OUTPUT_LANGUAGES,
    STICKMAN_STYLES,
    CARTOON_STORY_STYLES,
    ANIMATED_SHORTS_STYLES,
    PAPER_DIORAMA_STYLES,
    CAPTIONS_GS_STYLES,
    CAPTION_DISPLAY_STYLES,
    DEFAULT_MODELS,
    getStarter,
    getVoice,
    populateVoiceSelect,
    getOutputLanguage,
    detectLanguageFromText,
    resolveOutputLanguage,
    isRtlTextOrLang,
    isNoSpaceCjkTextOrLang,
    computeSpeechLengthBudget,
    populateOutputLanguageSelect,
    getStyleDir,
    getSceneConcept,
    getScriptFormula,
    getStoryMode,
    getEpisodeStatus,
    getEngagementTrigger,
    getSeriesContext,
    prepareNextEpisode,
    computeChapterPlanMetrics,
    buildChapterOutlinePrompt,
    parseChapterOutlineJson,
    generateLongformChapters,
    buildChapterLoadPatch,
    buildPinnedCommentSuggestion,
    getVoiceDeliveryStyle,
    buildDefaultVoiceCue,
    buildVoiceDeliveryPrompt,
    getStickmanStyle,
    getCartoonStoryStyle,
    getAnimatedShortsStyle,
    getPaperDioramaStyle,
    getPaperDioramaModeMeta,
    getPaperDioramaStageDesc,
    getPaperDioramaConceptRecipe,
    getCaptionsGsStyle,
    getCaptionDisplayStyle,
    setStatus,
    copyText,
    initShell,
    registerPage,
    navigate,
    destroyStageFrame,
    openSettingsModal,
    closeSettingsModal,
    setFrameActive,
    setupStageObserver,
    getKeyStore,
    saveKeyStore,
    getActiveKeyEntry,
    hasUsableKey,
    addApiKey,
    setActiveKey,
    removeApiKey,
    setAutoFailover,
    maskApiKey,
    getApiKey,
    setApiKey,
    clearApiKey,
    getModelPrefs,
    saveModelPrefs,
    getTokenLedger,
    recordTokenUsage,
    getTokenStats,
    resetTokenLedger,
    getProjectState,
    saveProjectState,
    resetActiveWorkspace,
    getStylePresets,
    saveStylePreset,
    applyStylePreset,
    deleteStylePreset,
    putPayload,
    getPayload,
    deletePayload,
    pcmBase64ToWav,
    blobToDataUrl,
    dataUrlToArrayBuffer,
    dataUrlToBlob,
    decodeWavBuffer,
    decodeAudioArrayBuffer,
    computeTtsScriptHash,
    checkTtsScriptMismatch,
    countScriptSentences,
    computeWordTimingBounds,
    analyzeAudioBuffer,
    drawWaveform,
    fetchGeminiModels,
    extractTextCandidate,
    getGeminiEmptyReason,
    buildScriptPrompt,
    buildTranslateScriptPrompt,
    translateScriptToTargetLang,
    buildBeatSheet,
    generateScript,
    generateTtsWav,
    previewVoiceSample,
    stopVoiceSample,
    buildPrompt,
    buildShortsPacingRules,
    extractHtmlCode,
    inspectGeneratedHtmlQuality,
    injectVoDataUrl,
    patchStickmanStyleInHtml,
    patchCartoonStoryStyleInHtml,
    patchAnimatedShortsStyleInHtml,
    patchPaperDioramaStyleInHtml,
    patchCaptionsGsStyleInHtml,
    patchCaptionStyleInHtml,
    patchLangAttributesInHtml,
    injectStageAssets,
    generateStickmanAssets,
    generateVideoHtml,
    normalizeGithubRepo,
    getGithubConfig,
    saveGithubConfig,
    clearGithubToken,
    getCloudRenderSession,
    saveCloudRenderSession,
    clearCloudRenderSession,
    utf8ToBase64,
    buildRenderSlug,
    inspectSandboxVoSource,
    extractSandboxVoAsset,
    uploadCloudRender,
    fetchLatestWorkflowRun,
    fetchCloudReleaseAssets,
    downloadCloudReleaseAsset,
    deleteCloudReleaseAsset,
    startCloudRenderWatcher,
    stopCloudRenderWatcher
  };

  global.resetActiveWorkspace = resetActiveWorkspace;
  global.getStylePresets = getStylePresets;
  global.saveStylePreset = saveStylePreset;
  global.applyStylePreset = applyStylePreset;
  global.deleteStylePreset = deleteStylePreset;
  global.previewVoiceSample = previewVoiceSample;
  global.startCloudRenderWatcher = startCloudRenderWatcher;
})(window);
