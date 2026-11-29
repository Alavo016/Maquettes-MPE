// Vérification d'une maquette dans un vrai navigateur.
// Usage : npm run build && npm run verify
// Produit shots/*.png et report.json ; code de sortie 1 si un contrôle bloquant échoue.
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { launchBrowser, startPreview } from './lib/server.mjs';

const WEIGHT_BUDGET = Number(process.env.WEIGHT_BUDGET_BYTES || 1.5 * 1024 * 1024);
const CLS_BUDGET = 0.1;
const SCROLL_STOPS = [0, 0.2, 0.4, 0.6, 0.8, 1];
const IGNORED_CONSOLE = [/swiftshader/i, /GPU stall/i, /WebGL/i, /GL Driver/i];

const VIEWPORTS = [
  { name: 'desktop', viewport: { width: 1440, height: 900 } },
  { name: 'mobile', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
];

const report = { url: '', startedAt: new Date().toISOString(), runs: [], failures: [], warnings: [] };
const fail = (msg) => report.failures.push(msg);
const warn = (msg) => report.warnings.push(msg);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

rmSync('shots', { recursive: true, force: true });
mkdirSync('shots', { recursive: true });

const server = await startPreview();
report.url = server.url;
const browser = await launchBrowser();

try {
  for (const vp of VIEWPORTS) {
    for (const reducedMotion of ['no-preference', 'reduce']) {
      const tag = `${vp.name}${reducedMotion === 'reduce' ? '-reduit' : ''}`;
      const context = await browser.newContext({ ...vp, reducedMotion, locale: 'fr-FR' });
      const page = await context.newPage();
      const errors = [];
      page.on('console', (m) => {
        if (m.type() === 'error' && !IGNORED_CONSOLE.some((r) => r.test(m.text()))) errors.push(m.text());
      });
      page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
      page.on('requestfailed', (r) => errors.push(`requête échouée: ${r.url()} (${r.failure()?.errorText})`));

      await page.addInitScript(() => {
        window.__cls = 0;
        new PerformanceObserver((list) => {
          for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cls += e.value;
        }).observe({ type: 'layout-shift', buffered: true });
      });

      await page.goto(server.url, { waitUntil: 'networkidle' });
      await sleep(2500);

      const height = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      for (const [i, stop] of SCROLL_STOPS.entries()) {
        await page.evaluate((y) => window.scrollTo(0, y), Math.round(height * stop));
        await sleep(900);
        await page.screenshot({ path: `shots/${tag}-${String(i).padStart(2, '0')}.png` });
      }

      const metrics = await page.evaluate(() => {
        const nav = performance.getEntriesByType('navigation')[0];
        const res = performance.getEntriesByType('resource');
        const bytes = (nav?.transferSize || nav?.encodedBodySize || 0) +
          res.reduce((s, r) => s + (r.transferSize || r.encodedBodySize || 0), 0);
        const stuck = [...document.querySelectorAll('[data-enter]')]
          .filter((el) => Number(getComputedStyle(el).opacity) < 0.05)
          .map((el) => el.outerHTML.slice(0, 80));
        const brokenImages = [...document.images]
          .filter((img) => img.complete && img.naturalWidth === 0)
          .map((img) => img.currentSrc || img.src);
        const badWa = [...document.querySelectorAll('a[href*="wa.me"]')]
          .map((a) => a.href)
          .filter((h) => !/^https:\/\/wa\.me\/22901\d{8}(\?text=.*)?$/.test(h));
        const missingAlt = [...document.images].filter((img) => !img.hasAttribute('alt')).length;
        return {
          overflowX: document.documentElement.scrollWidth > innerWidth + 1,
          bytes,
          cls: Number(window.__cls.toFixed(3)),
          stuck,
          brokenImages,
          badWa,
          missingAlt,
          h1: document.querySelectorAll('h1').length,
          robots: document.querySelector('meta[name="robots"]')?.getAttribute('content') ?? null,
        };
      });

      // Parcours de commande : ajouter un article doit produire un message WhatsApp correct.
      let order = null;
      if (reducedMotion === 'no-preference' && (await page.locator('[data-order-add]').count()) > 0) {
        const add = page.locator('[data-order-add]').first();
        const name = await add.getAttribute('data-name');
        await add.scrollIntoViewIfNeeded();
        await add.click();
        await add.click();
        const href = (await page.locator('[data-order-send]').first().getAttribute('href')) ?? '';
        const text = decodeURIComponent(href.split('?text=')[1] ?? '');
        order = { item: name, message: text };
        if (!text.includes(`2 × ${name}`) || !/Total : [\d\s  ]+ F/.test(text)) {
          fail(`${tag} : le message de commande WhatsApp est incorrect → « ${text} »`);
        }
        await page.locator('[data-order-clear]').first().click();
      }

      report.runs.push({ tag, errors, order, ...metrics });
      if (errors.length) fail(`${tag} : erreurs console/réseau → ${errors.join(' | ')}`);
      if (metrics.overflowX) fail(`${tag} : débordement horizontal`);
      if (metrics.stuck.length) fail(`${tag} : éléments [data-enter] restés invisibles → ${metrics.stuck.join(', ')}`);
      if (metrics.brokenImages.length) fail(`${tag} : images cassées → ${metrics.brokenImages.join(', ')}`);
      if (metrics.badWa.length) fail(`${tag} : liens WhatsApp mal formés → ${metrics.badWa.join(', ')}`);
      if (metrics.missingAlt) fail(`${tag} : ${metrics.missingAlt} image(s) sans attribut alt`);
      if (metrics.h1 !== 1) warn(`${tag} : ${metrics.h1} titre(s) h1 (1 attendu)`);
      if (metrics.cls > CLS_BUDGET) warn(`${tag} : CLS ${metrics.cls} > ${CLS_BUDGET}`);
      if (vp.name === 'mobile' && reducedMotion === 'no-preference' && metrics.bytes > WEIGHT_BUDGET) {
        fail(`mobile : poids du premier chargement ${(metrics.bytes / 1024).toFixed(0)} Ko > budget ${(WEIGHT_BUDGET / 1024).toFixed(0)} Ko`);
      }
      await context.close();
    }
  }
} finally {
  await browser.close();
  await server.stop();
}

writeFileSync('report.json', JSON.stringify(report, null, 2));
for (const w of report.warnings) console.warn(`⚠ ${w}`);
for (const f of report.failures) console.error(`✗ ${f}`);
const mobile = report.runs.find((r) => r.tag === 'mobile');
console.log(`Captures : shots/ — poids mobile : ${mobile ? (mobile.bytes / 1024).toFixed(0) : '?'} Ko — rapport : report.json`);
if (report.failures.length) {
  console.error(`${report.failures.length} contrôle(s) bloquant(s) en échec.`);
  process.exit(1);
}
console.log('✓ Tous les contrôles bloquants passent.');
