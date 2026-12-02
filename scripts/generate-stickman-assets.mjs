#!/usr/bin/env node
// Local Termux/Node generator for Stickman Director backgrounds, sprites, and props via Gemini API.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const args = process.argv.slice(2);
const hasFlag = flag => args.includes(flag);
const getOpt = (flag, fallback = '') => {
  const idx = args.indexOf(flag);
  if (idx === -1 || idx + 1 >= args.length) return fallback;
  const val = args[idx + 1];
  return val.startsWith('--') ? fallback : val;
};

const STYLE_LOCKS = {
  SD1: 'Clean 2D editorial studio director illustration on warm cream parchment (#F6F1E6), articulated expressive character with navy jacket, white shirt, and red tie, clean charcoal vector contours, warm desk and presentation board depth layers, no text.',
  SD2: 'Atmospheric midnight noir detective illustration on deep indigo (#0D1322), moody streetlamp rim light, articulated trenchcoat silhouette, amber dossier prop highlight, deep blue volumetric mist layers, no text.',
  SD3: 'Warm educational whiteboard explainer illustration on crisp off-white board (#FFFFFF -> #EFF4FA), teal/coral accent chart accents, friendly articulated presenter with green tie and sleek tablet pointer, studio depth frame, no text.',
  SD4: 'Vibrant halftone comic-pop explainer scene on sunny cream-yellow (#FFF7DC), expressive hero in emerald hoodie and teal cap, bold black ink outlines with comic action pops, layered studio props, no text.',
  B1: 'Minimalist near-white paper (#FDFDFC) with subtle light-gray 64px square grid, fine irregular black ink contours, slender hand-drawn stickman proportions, restrained red/yellow/green marker accents.',
  B2: 'Warm cream paper (#F6EFE2), fine dark ink contours, muted terracotta/sage/dusty-blue/ochre colored props, friendly round-headed stickman with minimal dot eyes and simple mouth.',
  B3: 'Dark atmospheric background (#0F1218) with clean white/light-gray vector silhouettes, rounded stick joints, blank circular human head, optional subtle red/amber signal accents, restrained analog broadcast feel.',
  B4: 'Survival thriller dramatic night cel painting (#141E2B), slightly organic dark contours, white circular expressive head, thin black stick body, compact rounded white cartoon gloves, yellow/red hazard highlights.',
  B5: 'Warm paper (#F5EFE4) editorial cartoon explainer with bold dark ink (#1C1A18) and restrained crimson accents (#D1382E), expressive character pose and clear oversized visual metaphor props.',
  B6: 'Soft painted warm backdrop (#F2E5CE) with bold heavy organic brush outlines, expressive meme stick figure posture and facial reaction, warm ochre and crimson accents.',
  B7: 'Crisp retro pixel theater scene on deep slate (#141926), sharp pixel-aligned white thin-line stickman with dark drop shadow and small occupational accessory, teal (#71C4C0) and warm cream (#FFF0CC) accents.',
  B8: 'Rich 2D Greek mythology cel art, sunlit Aegean blue sky, marble temple stonework (#F2E6D0), dark brown contours (#2B1D14), expressive cartoon face with white eye glint and gold/terracotta drapery.',
  A1: 'Pure flat crisp white canvas (#FFFFFF) with clean uniform black line art, hollow circular head, monochrome stickman body, and up to three saturated accent colors for key props only.',
  A2: 'High-key pure white studio space with subtle light-gray perspective floor grid and glowing cyan glass UI accents; minimalist 2D stick figure wearing a smooth rounded red beanie and yellow t-shirt.',
  A3: 'Earthy prehistoric hand-drawn cave setting in warm ochre and brown tones, flickering torch light, crude black 2D ink outlines, white filled round head with expressive cartoon face and animal-hide tunic.',
  A4: 'Cozy full-color 2D cartoon story environment with gentle atmospheric daylight, minimalist white filled circular head, slim white tapered torso, dark stick limbs, and expressive simple face.',
  A5: 'Polished 2D cel-shaded historical cartoon world with painterly scenery, white round head with short connected white neck, expressive storybook face, period tunic, and thin black stick limbs.',
  A6: 'Amber noir night street scene with deep plum shadows (#160E1A) and glowing warm amber streetlamp illumination, matte-black round head with cream eye marks, and red-orange hood-down hoodie.',
  A7: 'Vintage 1930s rubber-hose cartoon aesthetic in muted sage-gray, pearl-gray, and pale ivory palette, white circular head with two curved hair tufts, pie-cut black eyes, and elastic curved ink limbs.',
  A8: 'Hand-painted Studio Ghibli inspired pastoral sky and lush green scenery with gouache texture, ivory circle head with two black dot eyes, thin ink stick body, and flowing crimson scarf.',
  A9: 'Isometric voxel sandbox block world with grassy green and earth cubes, small stick figure with solid white cube head, two black square tufts, flat square eyes, and square-section stick limbs.',
  C1: 'Crisp clean white whiteboard surface (#FFFFFF) with dry-erase marker black ink strokes, clean educational diagram layout, and bold red/blue/green dry-erase highlights.',
  C2: 'Deep matte chalkboard green slate (#1E382B) framed in warm wood, hand-drawn dusty white and pale yellow chalk line illustrations and stick figures.',
  C3: 'High-contrast kinetic action arena on clean light slate with dynamic ink speed lines, sharp bold stick fighter silhouettes, and vivid crimson/amber impact flash accents.',
  C4: 'Technical engineering blueprint background (#0E3460) with crisp fine cyan-white drafting grid, dimension ticks, and precision white-cyan vector stick figure schematics.'
};

function buildDefaultPrompt({ kind, style, topic, ratio, cue }) {
  const lock = STYLE_LOCKS[style] || STYLE_LOCKS.SD1;
  const ratioNote = ratio === '16:9' ? '16:9 widescreen horizontal framing' : '9:16 vertical portrait framing';
  const commonBan = 'STRICTLY NO text, NO letters, NO numbers, NO watermarks, NO speech bubbles, NO UI chrome inside the image.';
  if (kind === 'bg') {
    return [
      `Create a clean textured stage background illustration for the topic "${topic}".`,
      `Visual style: ${lock}`,
      `Composition: ${ratioNote}, clear uncluttered lower-middle ground plane for character placement, atmospheric depth layers, soft focus distance.`,
      commonBan
    ].join(' ');
  }
  if (kind === 'prop') {
    return [
      `Create one isolated foreground story prop object related to "${topic}"${cue ? ` (${cue})` : ''}.`,
      `Visual style: ${lock}`,
      `Framing: centered single object isolated on a solid plain uniform background for clean sprite compositing, crisp readable silhouette.`,
      commonBan
    ].join(' ');
  }
  return [
    `Create one isolated full-body character pose sprite illustrating "${topic}"${cue ? ` performing: ${cue}` : ''}.`,
    `Visual style: ${lock}`,
    `Framing: centered single character, full body visible head to feet with generous margin on a plain uniform solid background for easy cutout/overlay, clear expressive pose.`,
    commonBan
  ].join(' ');
}

function parseExtFromMime(mime) {
  if (/png/i.test(mime)) return '.png';
  if (/webp/i.test(mime)) return '.webp';
  return '.jpg';
}

function updateManifestJson(manifestPath, kind, dataUrl) {
  let obj = { bg: '', sprites: [], props: [] };
  if (fs.existsSync(manifestPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      if (parsed && typeof parsed === 'object') {
        obj.bg = typeof parsed.bg === 'string' ? parsed.bg : '';
        obj.sprites = Array.isArray(parsed.sprites) ? parsed.sprites : [];
        obj.props = Array.isArray(parsed.props) ? parsed.props : [];
      }
    } catch (_) {}
  }
  if (kind === 'bg') obj.bg = dataUrl;
  else if (kind === 'prop') obj.props.push(dataUrl);
  else obj.sprites.push(dataUrl);
  fs.mkdirSync(path.dirname(manifestPath), { recursive: true });
  fs.writeFileSync(manifestPath, JSON.stringify(obj, null, 2));
}

async function main() {
  if (hasFlag('--help') || hasFlag('-h')) {
    console.log([
      'Usage: GEMINI_API_KEY=... node scripts/generate-stickman-assets.mjs --allow-network --kind <bg|sprite|prop> --style <SD1..SD4|B1..C4> --topic "..." --output <file.png>',
      'Options: --ratio <9:16|16:9> --cue "..." --model <gemini-2.5-flash-image|imagen-3.0-generate-002> --reference <img.png> --emit-json <manifest.json> --force'
    ].join('\n'));
    return;
  }
  const kind = getOpt('--kind', 'sprite').toLowerCase();
  if (!['bg', 'sprite', 'prop'].includes(kind)) {
    throw new Error('Invalid --kind. Use bg, sprite, or prop.');
  }
  if (!hasFlag('--allow-network')) {
    throw new Error('Network disabled by default. Pass --allow-network after user authorization.');
  }
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    throw new Error('Set GEMINI_API_KEY in the environment before running this script.');
  }

  const style = (getOpt('--style', 'SD1') || 'SD1').toUpperCase();
  if (!STYLE_LOCKS[style]) {
    throw new Error(`Unknown --style "${style}". Supported: ${Object.keys(STYLE_LOCKS).join(', ')}`);
  }

  const model = getOpt('--model', 'gemini-2.5-flash-image');
  if (!/^[a-zA-Z0-9._-]+$/.test(model)) {
    throw new Error('Invalid --model identifier.');
  }

  const ratio = getOpt('--ratio', '9:16') === '16:9' ? '16:9' : '9:16';
  const topic = getOpt('--topic', 'Visual storytelling scene');
  const cue = getOpt('--cue', '');
  const promptFile = getOpt('--prompt-file', '');
  const promptText = promptFile
    ? fs.readFileSync(path.resolve(promptFile), 'utf8').trim()
    : buildDefaultPrompt({ kind, style, topic, ratio, cue });
  if (!promptText) {
    throw new Error('Prompt text is empty.');
  }

  const outArg = getOpt('--output', '');
  if (!outArg) {
    throw new Error('Required --output <file.png|jpg|webp>.');
  }
  const output = path.resolve(outArg);
  const receipt = `${output}.request.json`;
  const force = hasFlag('--force');
  if (!force && (fs.existsSync(output) || fs.existsSync(receipt))) {
    throw new Error('Output or receipt already exists. Pass --force to overwrite or choose another filename.');
  }

  const refPath = getOpt('--reference', '');
  const parts = [{ text: promptText }];
  if (refPath) {
    const absRef = path.resolve(refPath);
    if (!/\.(png|jpe?g|webp)$/i.test(absRef) || fs.statSync(absRef).size > 10 * 1024 * 1024) {
      throw new Error('Reference image must be PNG/JPEG/WEBP up to 10 MiB.');
    }
    const refMime = /\.png$/i.test(absRef) ? 'image/png' : (/\.webp$/i.test(absRef) ? 'image/webp' : 'image/jpeg');
    parts.push({ inlineData: { mimeType: refMime, data: fs.readFileSync(absRef).toString('base64') } });
  }

  fs.mkdirSync(path.dirname(output), { recursive: true });
  const record = {
    kind,
    style,
    model,
    ratio,
    requested_at: new Date().toISOString(),
    request_id: crypto.randomUUID(),
    status: 'submitted_or_unknown'
  };
  fs.writeFileSync(receipt, JSON.stringify(record, null, 2));

  try {
    const isImagen = /^imagen-/i.test(model);
    let url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    let payloadBody = {
      contents: [{ role: 'user', parts }],
      generationConfig: { responseModalities: ['TEXT', 'IMAGE'] }
    };

    if (isImagen) {
      url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:predict`;
      payloadBody = {
        instances: [{ prompt: promptText }],
        parameters: { sampleCount: 1, aspectRatio: ratio }
      };
    }

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify(payloadBody),
      signal: AbortSignal.timeout(180000)
    });
    if (!res.ok) {
      throw new Error(`Provider HTTP ${res.status}`);
    }
    const data = await res.json();

    let mimeType = 'image/png';
    let b64 = '';
    if (isImagen) {
      const pred = data.predictions && data.predictions[0];
      b64 = pred && pred.bytesBase64Encoded ? pred.bytesBase64Encoded : '';
      mimeType = (pred && pred.mimeType) || 'image/png';
    } else {
      const cParts = data.candidates?.[0]?.content?.parts || [];
      const imgPart = cParts.map(p => p.inlineData || p.inline_data).find(p => p && p.mimeType?.startsWith('image/'));
      if (imgPart) {
        b64 = imgPart.data || '';
        mimeType = imgPart.mimeType || 'image/png';
      }
    }

    if (!b64) {
      throw new Error('No image payload returned from provider.');
    }

    const bytes = Buffer.from(b64, 'base64');
    const actualOut = path.extname(output) ? output : `${output}${parseExtFromMime(mimeType)}`;
    fs.writeFileSync(actualOut, bytes);
    Object.assign(record, {
      status: 'complete',
      output: actualOut,
      mimeType,
      bytes: bytes.length,
      sha256: crypto.createHash('sha256').update(bytes).digest('hex')
    });

    const emitJson = getOpt('--emit-json', '');
    if (emitJson) {
      updateManifestJson(path.resolve(emitJson), kind, `data:${mimeType};base64,${b64}`);
    }
    console.log(JSON.stringify({ output: actualOut, receipt, mimeType, bytes: bytes.length }));
  } catch (err) {
    record.status = 'failed_or_unknown';
    record.error = err.message;
    throw err;
  } finally {
    fs.writeFileSync(receipt, JSON.stringify(record, null, 2));
  }
}

main().catch(err => {
  console.error(err.message);
  process.exitCode = 1;
});
