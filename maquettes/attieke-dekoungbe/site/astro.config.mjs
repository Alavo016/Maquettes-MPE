// @ts-check
import { defineConfig } from 'astro/config';

// SITE_URL : URL publique de la maquette (ex. https://nom-du-lieu.vercel.app).
// Sert aux balises canoniques et Open Graph. Laisser vide en local.
const site = process.env.SITE_URL || undefined;

export default defineConfig({
  site,
  output: 'static',
  // Pas de dossier commençant par « _ » : certains hébergeurs et les artifacts claude.ai les refusent.
  build: { assets: 'assets', inlineStylesheets: 'auto' },
  image: { responsiveStyles: false },
  devToolbar: { enabled: false },
});
