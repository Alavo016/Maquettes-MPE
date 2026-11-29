// Vidéo de présentation : défilement mobile de la maquette (≈30 s), en MP4 H.264 lisible sur WhatsApp.
// Usage : npm run build && npm run record      (ffmpeg du système requis)
//
// Capture : captures d'écran DevTools en continu (résolution ×2 = 780×1688),
// horodatées puis assemblées par ffmpeg avec leur durée réelle. Aucune dépendance au ffmpeg de Playwright.
// Réglages : RECORD_SECONDS (durée du défilement, défaut 24), RECORD_PAUSE_MS (pause sur le haut, défaut 3000),
//            RECORD_END_MS (pause finale, défaut 2000).
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { writeFile } from 'node:fs/promises';
import { launchBrowser, startPreview } from './lib/server.mjs';

const business = JSON.parse(readFileSync('src/data/business.json', 'utf8'));
const SCROLL_MS = Number(process.env.RECORD_SECONDS || 24) * 1000;
const TOP_PAUSE_MS = Number(process.env.RECORD_PAUSE_MS || 3000);
const END_PAUSE_MS = Number(process.env.RECORD_END_MS || 2000);
const OUT_DIR = 'video';
const FRAMES_DIR = join(OUT_DIR, 'frames');
const out = join(OUT_DIR, `${business.slug}-mobile.mp4`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const now = () => performance.now() / 1000;

try {
  execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' });
} catch {
  console.error('ffmpeg introuvable : installer ffmpeg (https://ffmpeg.org) puis relancer.');
  process.exit(1);
}

rmSync(FRAMES_DIR, { recursive: true, force: true });
mkdirSync(FRAMES_DIR, { recursive: true });

const server = await startPreview();
const browser = await launchBrowser();
const frames = [];
let endT = 0;

try {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    locale: 'fr-FR',
  });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await page.goto(server.url, { waitUntil: 'networkidle' });

  let recording = true;
  let seq = 0;
  const pending = [];
  // Deux captures en vol pour recouvrir les allers-retours DevTools ; chaque image garde son horodatage.
  const worker = async () => {
    while (recording) {
      const t = now();
      const id = seq++;
      // Le découpage avec scale: 2 force la résolution ×2 (sinon Chrome renvoie l'image en pixels CSS).
      const { cssVisualViewport: vv } = await cdp.send('Page.getLayoutMetrics');
      const { data } = await cdp.send('Page.captureScreenshot', {
        format: 'jpeg',
        quality: 85,
        optimizeForSpeed: true,
        clip: { x: vv.pageX, y: vv.pageY, width: vv.clientWidth, height: vv.clientHeight, scale: 2 },
      });
      const file = join(FRAMES_DIR, `${String(id).padStart(6, '0')}.jpg`);
      pending.push(writeFile(file, Buffer.from(data, 'base64')));
      frames.push({ file, t });
    }
  };
  const capture = Promise.all([worker(), worker()]);

  await sleep(TOP_PAUSE_MS);

  // Défilement à vitesse constante dans le temps, à la molette (déclenche Lenis et ScrollTrigger).
  const distance = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const start = now();
  let done = 0;
  while (done < distance) {
    const target = Math.min(distance, (distance * (now() - start) * 1000) / SCROLL_MS);
    if (target > done) {
      await page.mouse.wheel(0, target - done);
      done = target;
    }
    await sleep(16);
  }
  await sleep(END_PAUSE_MS);
  recording = false;
  await capture;
  await Promise.all(pending);
  endT = now();
  await context.close();
} finally {
  await browser.close();
  await server.stop();
}

frames.sort((a, b) => a.t - b.t);
if (frames.length < 2) {
  console.error('Pas assez d’images capturées.');
  process.exit(1);
}

const lines = [];
for (let i = 0; i < frames.length; i++) {
  const next = frames[i + 1]?.t ?? endT;
  lines.push(`file '${resolve(frames[i].file)}'`, `duration ${Math.max(1 / 60, next - frames[i].t).toFixed(4)}`);
}
lines.push(`file '${resolve(frames.at(-1).file)}'`);
const list = join(FRAMES_DIR, 'list.txt');
writeFileSync(list, lines.join('\n'));

execFileSync('ffmpeg', [
  '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list,
  '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2,fps=30',
  '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p',
  '-movflags', '+faststart', '-an', `${out}.tmp.mp4`,
]);
renameSync(`${out}.tmp.mp4`, out);
rmSync(FRAMES_DIR, { recursive: true, force: true });
const fps = (frames.length / (endT - frames[0].t)).toFixed(1);
console.log(`✓ Vidéo : ${out} — ${frames.length} images (${fps} i/s capturées)`);
if (Number(fps) < 15) console.warn('⚠ Capture lente (< 15 i/s) : la vidéo peut sembler saccadée sur cette machine.');
