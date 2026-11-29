// Démarre « astro preview » sur le build (dist/) et attend qu'il réponde.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { chromium } from 'playwright';

export const PORT = Number(process.env.PREVIEW_PORT || 4322);
export const BASE_URL = process.env.BASE_URL || `http://127.0.0.1:${PORT}/`;

export async function startPreview() {
  if (process.env.BASE_URL) return { url: BASE_URL, stop: async () => {} };
  if (!existsSync('dist/index.html')) {
    throw new Error('dist/ introuvable : lancer « npm run build » avant.');
  }
  const child = spawn('npx', ['astro', 'preview', '--host', '127.0.0.1', '--port', String(PORT)], {
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
  });
  let log = '';
  child.stdout.on('data', (d) => (log += d));
  child.stderr.on('data', (d) => (log += d));

  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(BASE_URL);
      if (res.ok) break;
    } catch {
      /* pas encore prêt */
    }
    if (child.exitCode !== null) throw new Error(`astro preview s'est arrêté :\n${log}`);
    await new Promise((r) => setTimeout(r, 300));
  }
  if (Date.now() >= deadline) {
    child.kill('SIGTERM');
    throw new Error(`astro preview ne répond pas sur ${BASE_URL} :\n${log}`);
  }
  return {
    url: BASE_URL,
    stop: async () => {
      child.kill('SIGTERM');
      await new Promise((r) => setTimeout(r, 200));
    },
  };
}

// CHROME_PATH : chemin d'un Chromium déjà installé (sinon « npx playwright install chromium »).
export function launchBrowser() {
  return chromium.launch({
    executablePath: process.env.CHROME_PATH || undefined,
    args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'],
  });
}
