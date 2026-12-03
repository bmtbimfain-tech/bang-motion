#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { spawn, spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';

const ROOT = process.cwd();
const args = new Set(process.argv.slice(2));
const mode = args.has('--lint') ? 'lint' : (args.has('--build') ? 'build' : 'full');

const TARGET_STARTERS = [
  'assets/starter-explainer-katalog.html',
  'assets/starter-explainer-jurnalisme.html',
  'assets/starter-explainer-kartun.html',
  'assets/starter-stickman.html',
  'assets/starter-canvas-shorts.html',
  'assets/starter-captions-greenscreen.html',
  'assets/starter-cartoon-story.html',
  'assets/starter-animated-shorts.html'
];

const ALL_STARTERS = fs.readdirSync(path.join(ROOT, 'assets'))
  .filter(f => f.startsWith('starter-') && f.endsWith('.html'))
  .sort()
  .map(f => `assets/${f}`);

const APP_PAGES = ['index.html', 'vo.html', 'brief.html', 'sandbox.html'];
const errors = [];
const passes = [];

function pass(msg) {
  passes.push(msg);
  console.log(`PASS: ${msg}`);
}

function fail(msg) {
  errors.push(msg);
  console.error(`FAIL: ${msg}`);
}

function stripComments(code) {
  return String(code || '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:\\])\/\/[^\n]*/g, '$1');
}

function checkSyntax() {
  for (const rel of [...APP_PAGES, ...ALL_STARTERS]) {
    const abs = path.join(ROOT, rel);
    const src = fs.readFileSync(abs, 'utf8');

    if (!/<\/html>\s*$/i.test(src)) {
      fail(`${rel}: missing closing </html>`);
    }

    const withoutScriptBlocks = src.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
    if (/<script\b|<\/script>/i.test(withoutScriptBlocks)) {
      fail(`${rel}: unclosed or stray <script> tag outside matched <script>...</script> blocks`);
    }

    const withoutStyleBlocks = src.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
    if (/<style\b|<\/style>/i.test(withoutStyleBlocks)) {
      fail(`${rel}: unclosed or stray <style> tag outside matched <style>...</style> blocks`);
    }

    const styleRe = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
    let sm;
    let sidx = 0;
    while ((sm = styleRe.exec(src)) !== null) {
      sidx++;
      const css = sm[1].replace(/\/\*[\s\S]*?\*\//g, '');
      let depth = 0;
      let bad = false;
      for (const ch of css) {
        if (ch === '{') depth++;
        else if (ch === '}') {
          depth--;
          if (depth < 0) {
            bad = true;
            break;
          }
        }
      }
      if (depth !== 0 || bad) {
        fail(`${rel}: unbalanced CSS braces in <style>#${sidx} (depth=${depth})`);
      }
    }

    const scriptRe = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
    let m;
    let idx = 0;
    while ((m = scriptRe.exec(src)) !== null) {
      const attrs = m[1] || '';
      const body = m[2] || '';
      if (/\bsrc\s*=/.test(attrs)) continue;
      if (/type\s*=\s*["'](?:importmap|application\/json)["']/i.test(attrs)) {
        try {
          JSON.parse(body);
        } catch (err) {
          fail(`${rel}: invalid JSON in ${attrs.trim()}: ${err.message}`);
        }
        continue;
      }
      idx++;
      if (/type\s*=\s*["']module["']/i.test(attrs)) {
        const res = spawnSync(process.execPath, ['--input-type=module', '--check'], {
          input: body,
          encoding: 'utf8'
        });
        if (res.status !== 0) {
          fail(`${rel}: module syntax error in <script>#${idx}: ${(res.stderr || '').trim()}`);
        }
      } else {
        try {
          new vm.Script(body, { filename: `${rel}#script${idx}` });
        } catch (err) {
          fail(`${rel}: JS syntax error in <script>#${idx}: ${err.message}`);
        }
      }
    }
  }

  const jsFiles = [
    'studio.js',
    'sw.js',
    ...fs.readdirSync(path.join(ROOT, 'scripts'))
      .filter(f => f.endsWith('.mjs') || f.endsWith('.js'))
      .sort()
      .map(f => `scripts/${f}`)
  ];
  for (const rel of jsFiles) {
    const res = spawnSync(process.execPath, ['--check', path.join(ROOT, rel)], { encoding: 'utf8' });
    if (res.status !== 0) {
      fail(`${rel}: JS check failed: ${(res.stderr || '').trim()}`);
    }
  }
  pass(`Syntax check across ${APP_PAGES.length} app pages, ${ALL_STARTERS.length} starters, and ${jsFiles.length} JS/MJS files`);
}

function checkStudioIntegrity() {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  for (const k of ['lint', 'validate', 'build', 'preview']) {
    if (!pkg.scripts || !pkg.scripts[k]) fail(`package.json missing script "${k}"`);
  }

  const gitignore = fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8');
  if (!/^\.env$/m.test(gitignore) || !/^\.env\.local$/m.test(gitignore)) {
    fail('.gitignore must ignore .env and .env.local');
  }
  const envEx = fs.readFileSync(path.join(ROOT, '.env.example'), 'utf8');
  if (!/GEMINI_API_KEY=/.test(envEx)) {
    fail('.env.example must document GEMINI_API_KEY');
  }

  // CSS variables check
  const cssSources = ['studio.css', ...APP_PAGES];
  const definedVars = new Set();
  for (const rel of cssSources) {
    const s = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    for (const m of s.matchAll(/(--[a-zA-Z0-9_-]+)\s*:/g)) definedVars.add(m[1]);
  }
  for (const rel of cssSources) {
    const s = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    for (const m of s.matchAll(/var\(\s*(--[a-zA-Z0-9_-]+)\s*(?:,[^)]+)?\)/g)) {
      const hasFallback = /,/.test(m[0]);
      if (!definedVars.has(m[1]) && !hasFallback) {
        fail(`${rel}: undefined CSS custom property ${m[1]} without fallback`);
      }
    }
  }

  // DOM ID check & em dash check in Studio UI HTML
  for (const rel of APP_PAGES) {
    const s = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    const htmlIds = new Set([...s.matchAll(/\bid=["']([^"']+)["']/g)].map(m => m[1]));
    const scriptStart = s.indexOf('<script data-bm-page');
    const scriptPart = scriptStart >= 0 ? s.slice(scriptStart) : '';
    const refs = new Set([
      ...[...scriptPart.matchAll(/\$\(["']#([a-zA-Z0-9_-]+)["']\)/g)].map(m => m[1]),
      ...[...scriptPart.matchAll(/getElementById\(["']([a-zA-Z0-9_-]+)["']\)/g)].map(m => m[1])
    ]);
    for (const id of refs) {
      if (!htmlIds.has(id) && !id.startsWith('bm')) {
        fail(`${rel}: missing DOM element id="${id}"`);
      }
    }
    if (s.includes('\u2014')) {
      fail(`${rel}: contains forbidden em dash (—)`);
    }
  }

  // Check studio.css responsive rules & modal scroll
  const studioCss = fs.readFileSync(path.join(ROOT, 'studio.css'), 'utf8');
  if (!/overflow-x:\s*clip/.test(studioCss)) {
    fail('studio.css must use overflow-x: clip on html/body');
  }
  if (!/\.modal-body\s*\{[^}]*flex:\s*1\s+1\s+auto[^}]*min-height:\s*0/s.test(studioCss)) {
    fail('studio.css .modal-body must include flex:1 1 auto and min-height:0 for mobile scrolling');
  }

  // Check sw.js APP_SHELL entries exist on disk
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const m = sw.match(/APP_SHELL\s*=\s*\[([\s\S]*?)\]/);
  if (!m) {
    fail('sw.js missing APP_SHELL');
  } else {
    const items = [...m[1].matchAll(/'([^']+)'/g)].map(x => x[1]);
    for (const item of items) {
      if (item === './') continue;
      const diskPath = path.join(ROOT, item.replace(/^\.\//, ''));
      if (!fs.existsSync(diskPath)) fail(`sw.js APP_SHELL references missing file ${item}`);
    }
  }

  pass('Studio integrity: package.json, .env.example, .gitignore, CSS vars, DOM IDs, mobile CSS, and sw.js');
}

function checkStartersContract() {
  for (const rel of TARGET_STARTERS) {
    const s = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    const codeOnly = stripComments(s);

    const required = [
      ['IS_CLEAN', /\bIS_CLEAN\b/],
      ['IS_DEBUG', /\bIS_DEBUG\b/],
      ['ratio 16:9', /16:9/],
      ['ratio 9:16', /9:16/],
      ['1080 / 1920', /1080[\s\S]*1920/],
      ['window.OPENER', /window\.OPENER\s*=/],
      ['seekFrame', /window\.OPENER\.seekFrame\s*=|seekFrame\s*\(/],
      ['live(t)', /function\s+live\s*\(/],
      ['<audio id="vo">', /<audio[^>]*id=["']vo["']/],
      ['VideoEncoder', /VideoEncoder/],
      ['MediaRecorder fallback', /if\s*\(\s*!blob\s*\)\s*\{[\s\S]*?MediaRecorder/],
      ['VideoFrame.close cleanup', /finally\s*\{\s*vf\.close\(\);?\s*\}/],
      ['Encoder cleanup', /activeEncoder\.state\s*!==\s*'closed'/],
      ['Stream cleanup', /activeStream\.getTracks\(\)/],
      ['#dbg button 48px', /#dbg\s+button[^{]*\{[^}]*min-height:\s*48px/]
    ];
    for (const [label, re] of required) {
      if (!re.test(s)) fail(`${rel}: missing contract check (${label})`);
    }
    if (/Date\.now\s*\(|Math\.random\s*\(/.test(codeOnly)) {
      fail(`${rel}: non-deterministic Date.now() or Math.random() outside comments`);
    }
  }

  for (const rel of ALL_STARTERS) {
    const s = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    const exportChecks = [
      ['VideoEncoder', /VideoEncoder/],
      ['MediaRecorder fallback', /if\s*\(\s*!blob\s*\)\s*\{[\s\S]*?MediaRecorder/],
      ['VideoFrame.close cleanup', /finally\s*\{\s*vf\.close\(\);?\s*\}/],
      ['Encoder cleanup', /activeEncoder\.state\s*!==\s*'closed'/],
      ['Stream cleanup', /activeStream\.getTracks\(\)/],
      ['MediaRecorder timeslice', /activeRec\.start\(1000\)/]
    ];
    for (const [label, re] of exportChecks) {
      if (!re.test(s)) fail(`${rel}: missing >60s export resilience check (${label})`);
    }
  }

  // Starter-specific checks
  const katalog = fs.readFileSync(path.join(ROOT, 'assets/starter-explainer-katalog.html'), 'utf8');
  for (const [label, re] of [
    ['#FFFFFF bg', /background:\s*#ffffff/i],
    ['.doc in DOM', /class="doc"/],
    ['.stamp in DOM', /class="stamp"/],
    ['.stampblk in DOM', /class="stampblk"/],
    ['.pnote in DOM', /class="pnote"/],
    ['.grid in DOM', /class="grid"/],
    ['multiply(#gridC)', /multiply\('#gridC'/],
    ['blurTween preserves CSS filter', /tl\.set\(targets,\{filter:''\},at\+dur\)/]
  ]) {
    if (!re.test(katalog)) fail(`starter-explainer-katalog.html: missing ${label}`);
  }
  if (/data:image\/svg\+xml,[^"']*#/.test(katalog)) {
    fail('starter-explainer-katalog.html: raw # in data:image/svg+xml URI (must use %23)');
  }

  const stickman = fs.readFileSync(path.join(ROOT, 'assets/starter-stickman.html'), 'utf8');
  const themeKeys = [...stickman.matchAll(/^\s+(SD\d|B\d|A\d|C\d):\s*makeTheme\(/gm)].map(m => m[1]);
  if (themeKeys.length !== 25) fail(`starter-stickman.html: expected 25 themes, found ${themeKeys.length}`);
  const poseBlock = stickman.slice(stickman.indexOf('const POSE_LIBRARY'), stickman.indexOf('const ACTING_PRESETS'));
  const poseKeys = [...poseBlock.matchAll(/^\s+'([a-z0-9-]+)':\s*\(/gm)].map(m => m[1]);
  if (poseKeys.length !== 8) fail(`starter-stickman.html: expected 8 poses, found ${poseKeys.length}`);
  if (!/__BM_ASSET_BASE__/.test(stickman)) fail('starter-stickman.html: missing __BM_ASSET_BASE__ in resolveSfxUrl');
  for (const sfxRel of ['paper.wav', 'pop.mp3', 'swish.wav', 'lever.wav', 'shutter.wav', 'boing.mp3']) {
    if (!fs.existsSync(path.join(ROOT, 'assets/sfx', sfxRel))) {
      fail(`starter-stickman.html: missing SFX file assets/sfx/${sfxRel}`);
    }
  }

  const canvasShorts = fs.readFileSync(path.join(ROOT, 'assets/starter-canvas-shorts.html'), 'utf8');
  for (const sfx of ['tick', 'pop', 'thud', 'paper', 'click', 'ding', 'swish']) {
    if (!new RegExp(`type\\s*===\\s*'${sfx}'`).test(canvasShorts)) {
      fail(`starter-canvas-shorts.html: missing Web Audio SFX "${sfx}"`);
    }
  }

  const captionsGs = fs.readFileSync(path.join(ROOT, 'assets/starter-captions-greenscreen.html'), 'utf8');
  for (const req of ['GC1', 'GC2', 'GC3', 'GC4', '#00FF00', 'transparent', 'GLUE_WORDS', 'isRtlText', 'isNoSpaceCjk']) {
    if (!captionsGs.includes(req)) fail(`starter-captions-greenscreen.html: missing ${req}`);
  }

  const cartoon = fs.readFileSync(path.join(ROOT, 'assets/starter-cartoon-story.html'), 'utf8');
  for (const req of ['CS1', 'CS2', 'CS3', 'CS4', 'envBg', 'envMid', 'envStage', 'envFg', 'medium-shot', 'dramatic-closeup', 'over-the-shoulder-two-shot', 'reaction-cut']) {
    if (!cartoon.includes(req)) fail(`starter-cartoon-story.html: missing ${req}`);
  }
  if (/paperEdge|<feTurbulence/.test(cartoon)) fail('starter-cartoon-story.html: paper artifact leak detected');

  const animShorts = fs.readFileSync(path.join(ROOT, 'assets/starter-animated-shorts.html'), 'utf8');
  for (const req of ['AS1', 'AS2', 'AS3', 'SEG', 'DUR', 'FLASH_AT', 'drawBeanChar', 'drawWorldLayers', 'drawFxBurst', 'activeRec.start(1000)']) {
    if (!animShorts.includes(req)) fail(`starter-animated-shorts.html: missing ${req}`);
  }
  for (const sfx of ['whoosh', 'flash', 'stomp', 'snap', 'creak', 'pop', 'ding']) {
    if (!new RegExp(`type\\s*===\\s*'${sfx}'`).test(animShorts)) {
      fail(`starter-animated-shorts.html: missing procedural Web Audio SFX "${sfx}"`);
    }
  }

  const jurnalisme = fs.readFileSync(path.join(ROOT, 'assets/starter-explainer-jurnalisme.html'), 'utf8');
  if (!/#0B0B0C/.test(jurnalisme) || !/IBM Plex Mono/.test(jurnalisme) || !/tl\.set\(targets,\{filter:''\},at\+dur\)/.test(jurnalisme)) {
    fail('starter-explainer-jurnalisme.html: missing expected visual/blur rules');
  }

  const kartun = fs.readFileSync(path.join(ROOT, 'assets/starter-explainer-kartun.html'), 'utf8');
  if (!/#F4E9D3/.test(kartun) || !/Bricolage Grotesque/.test(kartun) || !/tl\.set\(targets,\{filter:''\},at\+dur\)/.test(kartun)) {
    fail('starter-explainer-kartun.html: missing expected visual/blur rules');
  }

  pass(`8 starter templates validated for shared contract, features, and export resilience`);
}

function testStudioRuntime() {
  const code = fs.readFileSync(path.join(ROOT, 'studio.js'), 'utf8');
  const storage = {};
  const sandbox = {
    window: {},
    document: {
      documentElement: { dataset: {} },
      querySelector: () => null,
      querySelectorAll: () => [],
      addEventListener: () => {},
      dispatchEvent: () => {},
      createElement: () => ({ style: {}, setAttribute: () => {}, appendChild: () => {} })
    },
    localStorage: {
      getItem: k => (Object.prototype.hasOwnProperty.call(storage, k) ? storage[k] : null),
      setItem: (k, v) => { storage[k] = String(v); },
      removeItem: k => { delete storage[k]; },
      key: i => Object.keys(storage)[i] ?? null,
      get length() { return Object.keys(storage).length; }
    },
    sessionStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {}, length: 0 },
    location: { protocol: 'http:', origin: 'http://127.0.0.1:5178', pathname: '/index.html', search: '', hash: '', href: 'http://127.0.0.1:5178/index.html' },
    navigator: {},
    URL,
    URLSearchParams,
    CustomEvent: function (n, o) { return { type: n, detail: o && o.detail }; },
    console,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    Math,
    Date,
    JSON,
    Array,
    Object,
    String,
    Number,
    Boolean,
    RegExp,
    Error,
    Map,
    Set,
    Promise,
    Float32Array,
    Uint8Array,
    DataView,
    ArrayBuffer
  };
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  sandbox.globalThis = sandbox;
  vm.runInNewContext(code, sandbox, { filename: 'studio.js' });
  const BM = sandbox.BM;

  assert.equal(BM.STARTERS.length, 13, 'Expected 13 starters');

  // 1. Gemini 2.5 thought filtering
  const extracted = BM.extractTextCandidate({
    candidates: [{
      content: {
        parts: [
          { thought: true, text: 'INTERNAL_REASONING_SHOULD_BE_IGNORED' },
          { text: 'Kalimat VO bersih.' }
        ]
      }
    }]
  });
  assert.equal(extracted, 'Kalimat VO bersih.');
  assert.equal(BM.getGeminiEmptyReason({ promptFeedback: { blockReason: 'SAFETY' } }), ' [SAFETY]');

  // 2. Relaxed JSON parsing (trailing comma + alternate key + multiple fences)
  const parsedCh = BM.parseChapterOutlineJson(
    'Pengantar\n```text\ncatatan\n```\n```json\n{"outline":[{"title":"Babak Satu","durSec":160,"points":["A","B",],"bridge":"Lanjut",},]}\n```',
    { totalMinutes: 12 }
  );
  assert.equal(parsedCh.length, 1);
  assert.equal(parsedCh[0].title, 'Babak Satu');

  // 3. extractHtmlCode with trailing prose and multiple fences
  const htmlOut = BM.extractHtmlCode(
    '```css\nbody{}\n```\n```html\n<!doctype html><html><body><div>OK</div></body></html>\n```\nPenjelasan tambahan setelah kode.'
  );
  assert.equal(htmlOut, '<!doctype html><html><body><div>OK</div></body></html>');

  const unfencedHtml = BM.extractHtmlCode('Pengantar:\n<!doctype html><html><body>Hi</body></html>\nCatatan penutup.');
  assert.equal(unfencedHtml, '<!doctype html><html><body>Hi</body></html>');

  // 4. Patchers and injectors
  let stickHtml = fs.readFileSync(path.join(ROOT, 'assets/starter-stickman.html'), 'utf8');
  stickHtml = BM.patchStickmanStyleInHtml(stickHtml, 'SD3');
  stickHtml = BM.patchCaptionStyleInHtml(stickHtml, 'floating-pill');
  stickHtml = BM.injectStageAssets(stickHtml, { bg: 'data:image/png;base64,AAA', sprites: ['data:image/png;base64,BBB'], props: [] });
  stickHtml = BM.injectVoDataUrl(stickHtml, 'data:audio/wav;base64,CCC');
  assert.match(stickHtml, /const STYLE_ID = 'SD3'/);
  assert.match(stickHtml, /const STYLE_CAP = 'floating-pill'/);
  assert.match(stickHtml, /window\.STAGE_ASSETS =/);
  assert.match(stickHtml, /<audio id="vo" src="data:audio\/wav;base64,CCC"/);

  // 5. Generators & helpers
  const beat = BM.buildBeatSheet({
    spec: { topic: 'Sejarah Kopi', starterId: 'stickman', stickmanStyle: 'SD1', engagementTrigger: 'comment-debate', dur: 30 },
    scriptText: 'Pernah kepikiran asal kopi?\n\nIni ceritanya.'
  });
  assert.ok(beat.length > 100);
  const pin = BM.buildPinnedCommentSuggestion({
    spec: { topic: 'Sejarah Kopi', engagementTrigger: 'comment-debate' },
    scriptText: 'Kamu tim kopi hitam atau susu?'
  });
  assert.ok(pin.length > 20);
  const vp = BM.buildVoiceDeliveryPrompt('Satu.\n\nDua.', { voiceStyle: 'energetic-hook', outputLang: 'id-ID' });
  assert.ok(vp.includes('Satu.'));

  // 6. Voice grouping (female/male optgroups) & preset voice persistence
  const femaleVoices = BM.VOICES.filter(v => v.gender === 'female');
  const maleVoices = BM.VOICES.filter(v => v.gender === 'male');
  assert.equal(femaleVoices.length, 14, 'Expected 14 female voices');
  assert.equal(maleVoices.length, 16, 'Expected 16 male voices');
  const origCreateElement = sandbox.document.createElement;
  const makeMockNode = tag => ({ tag, children: [], value: '', label: '', textContent: '', selected: false, appendChild(ch) { this.children.push(ch); } });
  sandbox.document.createElement = makeMockNode;
  const mockSelect = makeMockNode('select');
  BM.populateVoiceSelect(mockSelect, 'Fenrir');
  sandbox.document.createElement = origCreateElement;
  assert.equal(mockSelect.children.length, 2, 'Expected 2 optgroups (Wanita/Pria)');
  assert.match(mockSelect.children[0].label, /Wanita/i);
  assert.match(mockSelect.children[1].label, /Pria/i);
  assert.equal(mockSelect.value, 'Fenrir');
  const savedPreset = BM.saveStylePreset('Gaya Pria', { starterId: 'stickman', voiceName: 'Fenrir' });
  assert.equal(savedPreset.voiceName, 'Fenrir');
  BM.applyStylePreset(savedPreset.id);
  assert.equal(BM.getProjectState().voiceName, 'Fenrir');

  // 7. HTML quality validation (starter placeholders & un-animated SEG[]) & >60s prompts
  const badBoilerplate = BM.inspectGeneratedHtmlQuality(
    '<!doctype html><html><body><script>const SEG=[0,4,8,12],DUR=15; TX(0,0,"GANTI"); TX(1,1,"PLAT NAMA"); tl.to(a,{x:1},SEG[0]); tl.to(b,{x:2},SEG[1]); window.OPENER={};</script></body></html>'
  );
  assert.equal(badBoilerplate.ok, false);
  assert.ok(badBoilerplate.placeholders.includes('GANTI'));
  assert.ok(badBoilerplate.placeholders.includes('PLAT NAMA'));
  assert.deepEqual([...badBoilerplate.unAnimatedSegs], [2, 3]);

  const cleanLongHtml = BM.inspectGeneratedHtmlQuality(
    '<!doctype html><html><body><!-- GANTI: komentar saja --><script>const SEG=[0,20,40,65],DUR=80; SEG.forEach((s,i)=>tl.to(a,{x:i},s)); window.OPENER={};</script></body></html>',
    { expectedDur: 80 }
  );
  assert.equal(cleanLongHtml.ok, true);
  assert.equal(cleanLongHtml.placeholders.length, 0);
  assert.equal(cleanLongHtml.unAnimatedSegs.length, 0);

  const longScriptPrompt = BM.buildScriptPrompt({ topic: 'Sejarah Internet', dur: 90 });
  assert.match(longScriptPrompt, /WAJIB DURASI PENUH \(90 detik\)/);
  const longBuildPrompt = BM.buildPrompt({
    spec: { topic: 'Sejarah Internet', dur: 90, ratio: '16:9' },
    starter: BM.getStarter('stickman')
  });
  assert.match(longBuildPrompt, /GANTI TOTAL/);
  assert.match(longBuildPrompt, /SEG\[0\]/);

  // 8. Animated Shorts starter quality audit, style patcher & Shorts pacing rules
  let animHtml = fs.readFileSync(path.join(ROOT, 'assets/starter-animated-shorts.html'), 'utf8');
  animHtml = BM.patchAnimatedShortsStyleInHtml(animHtml, 'AS2');
  assert.match(animHtml, /const STYLE_ID = 'AS2'/);
  const animQuality = BM.inspectGeneratedHtmlQuality(animHtml);
  assert.equal(animQuality.ok, true, `starter-animated-shorts.html failed quality audit: ${animQuality.issues.join('; ')}`);
  assert.equal(animQuality.nonDeterministic, false);
  assert.equal(animQuality.hasOpener, true);

  const shortsPrompt = BM.buildPrompt({
    spec: { topic: 'Jembatan Broughton', dur: 60, ratio: '9:16', animatedShortsStyle: 'AS2' },
    starter: BM.getStarter('animated-shorts')
  });
  assert.match(shortsPrompt, /Pacing & Koreografi Shorts Vertikal/);
  assert.match(shortsPrompt, /FLASH_AT/);
  assert.match(shortsPrompt, /AS2/);

  pass('studio.js runtime unit tests (Gemini thought filter, JSON/HTML parsers, injectors, voice groups, HTML quality audit, generators)');
}

async function testLiveHttp() {
  const PORT = 5189;
  const server = spawn('python3', ['scripts/serve.py', String(PORT)], {
    cwd: ROOT,
    stdio: ['ignore', 'pipe', 'pipe']
  });

  const waitForReady = async () => {
    const deadline = Date.now() + 8000;
    while (Date.now() < deadline) {
      if (server.exitCode !== null) {
        throw new Error(`serve.py exited early with code ${server.exitCode}`);
      }
      try {
        const res = await fetch(`http://127.0.0.1:${PORT}/index.html`);
        if (res.ok) return;
      } catch (_) {}
      await new Promise(r => setTimeout(r, 150));
    }
    throw new Error('Timed out waiting for scripts/serve.py');
  };

  try {
    await waitForReady();
    const corePaths = ['index.html', 'vo.html', 'brief.html', 'sandbox.html', 'studio.js', 'studio.css', 'sw.js', 'assets/sfx/pop.mp3', 'assets/sfx/swish.wav'];
    for (const p of corePaths) {
      const res = await fetch(`http://127.0.0.1:${PORT}/${p}`);
      assert.equal(res.status, 200, `GET /${p} failed with ${res.status}`);
      const body = await res.arrayBuffer();
      assert.ok(body.byteLength > 0, `GET /${p} returned empty body`);
    }

    const queries = ['', '?ratio=9:16', '?ratio=16:9', '?debug=1', '?clean=1', '?ratio=9:16&debug=1', '?ratio=16:9&clean=1', '?debug=1&clean=1'];
    let checked = 0;
    for (const rel of TARGET_STARTERS) {
      for (const qs of queries) {
        const res = await fetch(`http://127.0.0.1:${PORT}/${rel}${qs}`);
        assert.equal(res.status, 200, `GET /${rel}${qs} returned ${res.status}`);
        const html = await res.text();
        assert.ok(html.includes('window.OPENER') && html.includes('</html>'), `GET /${rel}${qs} malformed`);
        checked++;
      }
    }
    pass(`Live HTTP preview test via scripts/serve.py (${corePaths.length} core files + ${checked} starter URL combinations)`);
  } finally {
    server.kill('SIGTERM');
    await new Promise(r => setTimeout(r, 150));
    if (server.exitCode === null) server.kill('SIGKILL');
  }
}

async function main() {
  checkSyntax();
  checkStudioIntegrity();
  checkStartersContract();
  if (mode === 'build' || mode === 'full') {
    testStudioRuntime();
  }
  if (mode === 'full') {
    await testLiveHttp();
  }
  if (errors.length) {
    console.error(`\nVerification FAILED (${errors.length} errors, ${passes.length} passes).`);
    process.exit(1);
  }
  console.log(`\nVerification PASSED (${passes.length} checks, mode=${mode}).`);
}

main().catch(err => {
  console.error('FATAL:', err);
  process.exit(1);
});
