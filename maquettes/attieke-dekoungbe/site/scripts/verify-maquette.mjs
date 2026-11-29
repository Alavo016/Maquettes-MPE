// Contrôles propres à cette maquette (en plus de scripts/verify.mjs du kit) :
//  - le composeur de plateau écrit un message WhatsApp juste (prix publiés seulement) ;
//  - le moment signature allume bien les zones, sur bureau (épinglé) et sur mobile ;
//  - captures des états de la signature dans shots/signature-*.png.
// Usage : npm run build && node scripts/verify-maquette.mjs
import { mkdirSync } from 'node:fs';
import { launchBrowser, startPreview } from './lib/server.mjs';

const failures = [];
const check = (ok, msg) => {
  if (!ok) failures.push(msg);
  console.log(`${ok ? '✓' : '✗'} ${msg}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const message = async (page) => {
  const href = (await page.locator('[data-compose-send]').getAttribute('href')) ?? '';
  return decodeURIComponent(href.split('?text=')[1] ?? '').replace(/[\u202f\u00a0]/g, ' ');
};

mkdirSync('shots', { recursive: true });
const server = await startPreview();
const browser = await launchBrowser();

try {
  // ---------- Composeur (mobile) ----------
  {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, locale: 'fr-FR' });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(server.url, { waitUntil: 'networkidle' });
    await page.locator('#composer').scrollIntoViewIfNeeded();

    let text = await message(page);
    check(text.includes('1 plateau attiéké + poisson braisé'), 'message par défaut : 1 plateau poisson braisé');
    check(text.includes('Merci de me confirmer le prix.') && !/\d F/.test(text), 'aucun prix inventé pour une formule sans prix publié');
    check(/^https:\/\/wa\.me\/2290146464690\?text=/.test((await page.locator('[data-compose-send]').getAttribute('href')) ?? ''), 'lien WhatsApp vers le 01 46 46 46 90');

    await page.locator('input[name="protein"][value="poulet"]').check();
    await page.locator('[data-step="1"]').click();
    await page.locator('[data-step="1"]').click();
    text = await message(page);
    check(text.includes('3 plateaux attiéké + poulet braisé, plat complet'), 'quantité et protéine dans le message');
    check(text.includes('3 × 6 000 F = 18 000 F'), 'prix publié du poulet (6 000 F) multiplié');
    check(((await page.locator('[data-compose-price]').textContent()) ?? '').replace(/[\u202f\u00a0]/g, ' ').includes('18 000 F'), 'prix affiché dans le récapitulatif');

    await page.locator('input[name="no-chili"]').check();
    const hot = await page.locator('input[name="sauce"][data-hot]:checked').count();
    check(hot === 0, '« Sans piment » retire piment rouge et sauce verte');
    text = await message(page);
    check(text.includes('Piments et sauces : Mayonnaise (sans piment)'), 'message sans piment');

    await page.locator('input[name="mode"][value="livraison"]').check();
    check(await page.locator('[data-delivery]').isVisible(), 'champs de livraison affichés');
    await page.locator('[data-compose-send]').click();
    check(await page.locator('[data-compose-error]').isVisible(), 'livraison sans quartier : envoi bloqué avec message');
    await page.locator('#quartier').fill('Godomey');
    await page.locator('#repere').fill('en face de la pharmacie');
    text = await message(page);
    check(text.includes('Mode : livraison — quartier : Godomey, repère : en face de la pharmacie'), 'quartier et repère dans le message');

    await page.locator('input[name="protein"][value="lapin"]').check();
    await page.waitForFunction(() => document.querySelector('[data-plate="lapin"]')?.classList.contains('is-current'), null, { timeout: 4000 }).catch(() => {});
    check(await page.locator('[data-plate="lapin"].is-current').count() === 1, 'fondu vers la vraie photo du plateau lapin');
    check((await page.locator('[data-plate].is-current').count()) === 1, 'une seule photo affichée à la fois');
    check(errors.length === 0, `aucune erreur JS (${errors.join(' | ')})`);
    await page.locator('#composer').screenshot({ path: 'shots/composeur-mobile.png' });
    await context.close();
  }

  // ---------- Signature : bureau (épinglée) ----------
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
    const page = await context.newPage();
    await page.goto(server.url, { waitUntil: 'networkidle' });
    await sleep(1200);
    const start = await page.evaluate(() => document.querySelector('[data-plateau-stage]').getBoundingClientRect().top + scrollY);
    const states = [];
    for (const [i, f] of [0.02, 0.25, 0.6, 1.0, 1.65].entries()) {
      await page.evaluate((y) => window.scrollTo(0, y), Math.round(start + f * 900));
      await sleep(900);
      const st = await page.evaluate(() => {
        const t = document.querySelector('[data-tray]');
        return { state: t.dataset.state, dim: t.dataset.dim, top: Math.round(t.getBoundingClientRect().top) };
      });
      states.push(st);
      await page.screenshot({ path: `shots/signature-desktop-${i}.png` });
    }
    console.log('  états bureau :', states.map((s) => `${s.state}/${s.dim}`).join(' → '));
    check(states[0].state === 'attieke' && states[0].dim === 'on', 'bureau : l’attiéké s’allume en premier, le reste est voilé');
    check(new Set(states.slice(0, 4).map((s) => s.state)).size >= 3, 'bureau : la zone change avec le scroll');
    check(states[4].state === 'all' && states[4].dim === 'off', 'bureau : fin de séquence, plateau entier et 7 libellés');
    check(Math.abs(states[1].top - states[2].top) < 4, 'bureau : la section est épinglée pendant la séquence');
    await context.close();
  }

  // ---------- Signature : mobile (sans épinglage) ----------
  {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, locale: 'fr-FR' });
    const page = await context.newPage();
    await page.goto(server.url, { waitUntil: 'networkidle' });
    await sleep(1200);
    const seen = [];
    const zones = await page.locator('.zone[data-zone]').count();
    for (let i = 0; i < zones; i++) {
      const z = page.locator('.zone[data-zone]').nth(i);
      await z.evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + scrollY - innerHeight * 0.7));
      await sleep(700);
      seen.push(await page.evaluate(() => document.querySelector('[data-tray]').dataset.state));
      if (i === 0 || i === 3) await page.screenshot({ path: `shots/signature-mobile-${i}.png` });
    }
    console.log('  états mobile :', seen.join(' → '));
    const ids = await page.locator('.zone[data-zone]').evaluateAll((els) => els.map((e) => e.dataset.zone));
    check(JSON.stringify(seen) === JSON.stringify(ids), 'mobile : chaque zone s’allume quand son libellé entre à l’écran');
    await context.close();
  }

  // ---------- Mouvement réduit ----------
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce', locale: 'fr-FR' });
    const page = await context.newPage();
    await page.goto(server.url, { waitUntil: 'networkidle' });
    const r = await page.evaluate(() => {
      const t = document.querySelector('[data-tray]');
      return {
        live: t.classList.contains('is-live'),
        dim: Number(getComputedStyle(t.querySelector('.tray__dim')).opacity),
        labels: [...t.querySelectorAll('.zone')].filter((z) => Number(getComputedStyle(z).opacity) === 1).length,
      };
    });
    check(!r.live && r.dim === 0 && r.labels === 7, 'mouvement réduit : photo entière, 7 libellés posés, rien ne bouge');
    await context.close();
  }
} finally {
  await browser.close();
  await server.stop();
}

if (failures.length) {
  console.error(`${failures.length} contrôle(s) de la maquette en échec.`);
  process.exit(1);
}
console.log('✓ Contrôles de la maquette : tout passe.');
