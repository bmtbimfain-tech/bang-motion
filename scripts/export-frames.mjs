/* =========================================================
   Render opener jadi urutan PNG, frame demi frame.

   Bukan rekaman layar: skrip ini MENYETEL waktu timeline, menunggu
   browser selesai menggambar, baru menangkap. Jadi tidak ada frame
   yang drop walau satu frame butuh 300 ms untuk dirender.

   Prasyarat:
     npm i puppeteer
     python -m http.server 5178      (di folder proyek, jendela lain)

   Pakai:
     node tools/export-frames.mjs
     ffmpeg -framerate 60 -i frames/f%05d.png -c:v libx264 -pix_fmt yuv420p -crf 16 opener.mp4
   ========================================================= */

import puppeteer from 'puppeteer';
import { mkdir } from 'node:fs/promises';

const URL   = process.env.URL   || 'http://127.0.0.1:5178/index.html?clean=1';
const FPS   = Number(process.env.FPS   || 60);
const OUT   = process.env.OUT   || 'frames';
const SCALE = Number(process.env.SCALE || 1);   // 1 = 1920x1080, 0.5 = 960x540

await mkdir(OUT, { recursive: true });

const ciArgs = process.env.CI
  ? ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader']
  : [];

const browser = await puppeteer.launch({
  headless: 'new',
  protocolTimeout: 300000,
  args: ['--enable-gpu', '--use-gl=angle', '--enable-webgl', '--ignore-gpu-blocklist', ...ciArgs],
});
const page = await browser.newPage();
page.setDefaultTimeout(120000);
page.setDefaultNavigationTimeout(120000);
page.on('pageerror', (err) => console.error('[pageerror]', err.message));
await page.goto(URL, { waitUntil: 'networkidle0', timeout: 120000 });

try {
  // tunggu sampai modul selesai dimuat dan timeline terpasang
  await page.waitForFunction('window.OPENER && window.OPENER.ready && (!window.OPENER.clipsReady || window.OPENER.clipsReady())', { timeout: 120000 });
  await page.evaluate(() => document.fonts.ready);
  const { W, H } = await page.evaluate(() => ({ W: window.OPENER.W || 1920, H: window.OPENER.H || 1080 }));
  await page.setViewport({ width: W, height: H, deviceScaleFactor: SCALE });
  await page.evaluate(() => { window.OPENER.tl.pause(0); });

  const DURATION = await page.evaluate(() => Number(window.OPENER.DURATION) || (window.OPENER.tl ? window.OPENER.tl.duration() : 0));
  if (!Number.isFinite(DURATION) || DURATION <= 0) {
    throw new Error('window.OPENER.DURATION tidak valid.');
  }
  const total = Math.ceil(DURATION * FPS);
  console.log(`${total} frame @ ${FPS} fps (${DURATION}s, ${W}x${H}) -> ${OUT}/`);

  for(let i = 0; i < total; i++){
    const t = i / FPS;

    // setel waktu, lalu biarkan DUA rAF lewat: satu untuk GSAP menulis gaya,
    // satu lagi untuk loop render menggambar frame dengan nilai baru itu.
    await page.evaluate(async (time) => {
      if (window.OPENER.seekFrame) await window.OPENER.seekFrame(time);   // ada klip video: tunggu frame-nya siap
      else (window.OPENER.seek||window.OPENER.tl.time.bind(window.OPENER.tl))(time);
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    }, t);

    await page.screenshot({
      path: `${OUT}/f${String(i).padStart(5, '0')}.png`,
      clip: { x: 0, y: 0, width: W, height: H },
      optimizeForSpeed: true,
    });

    if(i % FPS === 0) process.stdout.write(`\r${i}/${total}  ${t.toFixed(1)}s`);
  }

  console.log(`\nselesai: ${total} frame di ${OUT}/`);
} finally {
  await browser.close();
}
