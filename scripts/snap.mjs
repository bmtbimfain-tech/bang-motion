/* =========================================================
   VERIFIKASI VISUAL: potret beberapa detik kunci, bukan render penuh.

   AI tidak bisa menonton video, ia hanya bisa MELIHAT frame. Skrip ini
   membekukan timeline di detik yang diminta (OPENER.seek), menunggu browser
   selesai menggambar, lalu memotret. 6-20 frame sudah cukup untuk menilai
   satu explainer; JANGAN merender semua frame hanya untuk mengecek
   (60 dtk x 60 fps = 3.600 gambar, itu kerja export-frames.mjs, dan hanya
   bila user minta MP4).

   Prasyarat (opsional, tanpa Node, verifikasi manual lewat ?debug=1):
     npm i puppeteer            (sekali, di folder mana pun; jalankan dari sana)

   Pakai (dari folder proyek, tanpa server; berkas dibuka lewat file://):
     node <path>/snap.mjs shots 1 3.5 8 12 20
     URL="file:///C:/proyek/index.html?clean=1" node <path>/snap.mjs shots 1 3.5 8
   Hasil: shots/t1_00.png, shots/t3_50.png, ... plus ringkasan Numeric Safe-Zone
   Gate 9:16 (y >= 190 dan y + height <= 1660) tanpa memutus proses 16:9.

   Halaman harus mengekspos window.OPENER = { W, H, ready, seek(t) } dan
   elemen caption aktif (.say / .cap-line / .cap-kinetic). ?clean=1 menahan autoplay.
   ========================================================= */
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdir } from 'node:fs/promises';

export function evaluateSafeZoneBoxes(boxes, W, H) {
  const list = Array.isArray(boxes) ? boxes : [];
  const width = Number(W) || 1920;
  const height = Number(H) || 1080;
  const isPortrait = height > width;
  if (!isPortrait) {
    return {
      mode: '16:9',
      status: 'PASS',
      checked: list.length,
      bounds: null,
      violations: []
    };
  }

  const minY = 190;
  const maxBottom = height - 260;
  const minX = 72;
  const maxRight = width - 72;
  const violations = [];

  for (const box of list) {
    if (!box) continue;
    const x = Number(box.x) || 0;
    const y = Number(box.y) || 0;
    const bw = Number(box.width) || 0;
    const bh = Number(box.height) || 0;
    const right = x + bw;
    const bottom = y + bh;
    const reasons = [];
    if (y < minY) reasons.push(`y=${y.toFixed(1)} < ${minY}`);
    if (bottom > maxBottom) reasons.push(`bottom=${bottom.toFixed(1)} > ${maxBottom}`);
    if (x < minX) reasons.push(`x=${x.toFixed(1)} < ${minX}`);
    if (right > maxRight) reasons.push(`right=${right.toFixed(1)} > ${maxRight}`);
    if (reasons.length) {
      violations.push({
        selector: box.selector || '.say',
        text: String(box.text || '').slice(0, 60),
        x, y, width: bw, height: bh, right, bottom,
        reasons
      });
    }
  }

  return {
    mode: '9:16',
    status: violations.length ? 'WARN' : 'PASS',
    checked: list.length,
    bounds: { minY, maxBottom, minX, maxRight },
    violations
  };
}

async function runSnapCli() {
  const [outDir, ...times] = process.argv.slice(2);
  if (!outDir || !times.length) {
    console.log('pakai: node snap.mjs <folder-output> <detik> [<detik> ...]');
    process.exit(1);
  }
  const { default: puppeteer } = await import('puppeteer');
  const URL = process.env.URL || pathToFileURL(process.cwd()).href + '/index.html?clean=1';
  await mkdir(outDir, { recursive: true });
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--enable-gpu', '--use-gl=angle', '--enable-webgl', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required']
  });
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(URL, { waitUntil: 'networkidle0' });
  await page.waitForFunction('window.OPENER && window.OPENER.ready && (!window.OPENER.clipsReady || window.OPENER.clipsReady())', { timeout: 60000 });
  const { W, H } = await page.evaluate(() => ({ W: window.OPENER.W || 1920, H: window.OPENER.H || 1080 }));
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });

  let totalChecked = 0;
  const allViolations = [];

  for (const ts of times) {
    const t = Number(ts);
    await page.evaluate(async (time) => {
      if (window.OPENER.seekFrame) { await window.OPENER.seekFrame(time); window.OPENER.seek(time); }
      else {
        window.OPENER.seek(time);
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        window.OPENER.seek(time);
      }
    }, t);

    const activeBoxes = await page.evaluate((stageW, stageH) => {
      const stageEl = document.getElementById('stage');
      const stageRect = stageEl ? stageEl.getBoundingClientRect() : { left: 0, top: 0, width: stageW, height: stageH };
      const scaleX = stageRect.width > 0 ? stageW / stageRect.width : 1;
      const scaleY = stageRect.height > 0 ? stageH / stageRect.height : 1;
      const nodes = [...document.querySelectorAll('.say, .cap-line, .cap-kinetic, [data-caption], #captionLayer > *')];
      const seen = new Set();
      const boxes = [];
      for (const el of nodes) {
        if (seen.has(el)) continue;
        seen.add(el);
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity || '1') <= 0.05) continue;
        const txt = (el.textContent || '').replace(/\s+/g, ' ').trim();
        if (!txt) continue;
        const rect = el.getBoundingClientRect();
        if (rect.width <= 1 || rect.height <= 1) continue;
        boxes.push({
          selector: el.id ? `#${el.id}` : (el.className ? `.${String(el.className).trim().split(/\s+/).join('.')}` : el.tagName.toLowerCase()),
          text: txt,
          x: (rect.left - stageRect.left) * scaleX,
          y: (rect.top - stageRect.top) * scaleY,
          width: rect.width * scaleX,
          height: rect.height * scaleY
        });
      }
      return boxes;
    }, W, H);

    const gate = evaluateSafeZoneBoxes(activeBoxes, W, H);
    totalChecked += gate.checked;
    for (const v of gate.violations) {
      allViolations.push({ t, ...v });
    }

    await page.screenshot({ path: `${outDir}/t${t.toFixed(2).replace('.', '_')}.png`, clip: { x: 0, y: 0, width: W, height: H } });
    process.stdout.write(`${t} `);
  }

  await browser.close();
  console.log('\nselesai');

  if (H > W) {
    if (!allViolations.length) {
      console.log(`SAFE-ZONE GATE (9:16, ${W}x${H}, y >= 190 & y+h <= ${H - 260}): PASS (${totalChecked} elemen teks aktif diperiksa)`);
    } else {
      console.log(`SAFE-ZONE GATE (9:16, ${W}x${H}, y >= 190 & y+h <= ${H - 260}): WARN (${allViolations.length} pelanggaran dari ${totalChecked} elemen teks aktif)`);
      for (const v of allViolations) {
        console.log(`  WARN t=${v.t}s ${v.selector}: ${v.reasons.join(', ')} [${v.text}]`);
      }
    }
  } else {
    console.log(`SAFE-ZONE GATE (16:9, ${W}x${H}): PASS (mode landscape, cek vertikal 9:16 dilewati tanpa memutus proses; ${totalChecked} elemen teks aktif terdeteksi)`);
  }
}

const isCli = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isCli) {
  runSnapCli();
}
