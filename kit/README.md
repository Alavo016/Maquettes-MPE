# Kit maquette MPE

Kit **technique** pour construire une maquette de site de prospect (restaurant, bar, salon…) et la livrer.
Il ne contient **aucun design** : ni couleurs, ni polices, ni mise en page, ni animation.
Chaque maquette part d'une page blanche et de son propre concept.

## Ce que le kit fournit

| Fichier | Rôle |
|---|---|
| `src/data/business.json` | Toutes les données de l'établissement (une seule source). Validées au build : une erreur bloque le build. |
| `src/lib/business.ts` | Schéma de validation + chargement (`business`, `business.phones`, `business.whatsapp`). |
| `src/lib/phone.ts` | Numéros béninois : ajoute `01` aux anciens numéros à 8 chiffres, formats d'affichage et `wa.me`. |
| `src/lib/whatsapp.ts` | `waLink()`, `telLink()`, `formatFcfa()`. |
| `src/scripts/order.ts` | Panier de commande WhatsApp, piloté par attributs `data-order-*` (voir l'en-tête du fichier). Aucun style. |
| `src/scripts/motion/boot.ts` | `startMotion(modules)` : GSAP + ScrollTrigger + Lenis, mouvement réduit, isolation des erreurs. Aucune animation fournie. |
| `src/layouts/Base.astro` | Métadonnées, `noindex` de démo, Open Graph, garde-fou : `[data-enter]` n'est masqué que si le motion démarre. |
| `src/pages/index.astro` | Page de test sans style. **À réécrire entièrement** pour chaque maquette. |
| `scripts/verify.mjs` | Contrôle dans Chromium : captures desktop/mobile/mouvement réduit, erreurs console, débordement, images cassées, liens WhatsApp, parcours de commande, poids mobile (< 1,5 Mo), CLS. |
| `scripts/record.mjs` | Vidéo MP4 780×1688 du défilement mobile, pour WhatsApp. |
| `vercel.json` | `noindex` au niveau HTTP, cache long sur `/assets/`. |
| `fixtures/demo-business.json` | Données fictives pour tester le kit. |

## Utilisation

```bash
npm install
npx playwright install chromium     # une fois (ou CHROME_PATH=/chemin/vers/chrome)
# 1. Remplacer src/data/business.json par le dossier du prospect
# 2. Écrire la page, les styles et les modules de motion du concept choisi
npm run build                       # vérifie les types et les données
npm run verify                      # contrôles + captures dans shots/
npm run record                      # vidéo dans video/<slug>-mobile.mp4 (ffmpeg requis)
```

Déploiement Vercel : `SITE_URL=https://<projet>.vercel.app` dans les variables d'environnement du projet.

## Écrire un module de motion

```ts
import { gsap } from 'gsap';
import type { MotionModule } from './boot';

export const hero: MotionModule = {
  name: 'hero',
  init: ({ desktop }) => {
    const tl = gsap.timeline();
    // … animations du concept
    return () => tl.kill();
  },
  initReduced: () => {
    // version calme : opacité seulement
  },
};
// Dans la page : startMotion([hero, …]);
```

## Règles

- Aucune donnée inventée : prix, horaires, avis (reformulés, prénom ou initiale) et photos viennent du dossier du prospect, avec leurs sources dans `business.json`.
- `demo.noindex` reste `true` tant que l'établissement n'a pas validé le site.
- Le pied de page affiche `demo.credit` (maquette non officielle, auteur, origine des photos).
- Rien de visuel n'est ajouté à ce kit : les choix de design appartiennent à chaque maquette.
