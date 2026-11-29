# Règles du dépôt Maquettes MPE

## Objectif
Chaque maquette doit être aussi forte qu'un site sur mesure : une idée unique tirée du lieu, de vraies données, une vraie fonction utile. Jamais un template.

## Anti-ancrage (obligatoire)
- Pour créer une maquette, ne pas ouvrir le code ni les captures des autres dossiers de `maquettes/`. Partir de `kit/` (neutre) et du concept validé par Alex.
- Lire `docs/signatures-utilisees.md` avant de proposer un concept : ne réutiliser aucune signature listée.
- Une conversation par maquette.

## Déroulé d'une maquette
1. Dossier : données sourcées (`dossier/data.json`), photos originales HD, notes. Rien d'inventé ; une info manquante est marquée « à compléter ».
2. Concepts : 3 directions réellement différentes (idée forte, palette tirée des visuels du lieu, typographies, moment de motion signature, fonction utile). Alex en choisit une → `brief.md`.
3. Site : copier `kit/` dans `maquettes/<slug>/site/`, remplir `src/data/business.json`, écrire page, styles et modules de motion avec le skill `motion-landing`.
4. Contrôle : `npm run build && npm run verify` (tout doit passer), relire chaque capture, puis `npm run record`.
5. Livraison : déploiement Vercel (`SITE_URL` renseignée, `noindex` conservé), ajout d'une ligne dans `docs/signatures-utilisees.md`, mise à jour du statut dans la base de prospects.

## Outils
- `outils/collecte/telecharger-images.js` : à injecter dans Chrome, télécharge une liste d'images en une archive ZIP (avec l'index des URL d'origine).
- `outils/collecte/preparer-photos.py` : ré-encode les archives en photos ≤ 2560 px sans EXIF, avec `photos.json` et `palette.json`.
- `outils/agents/` : prompts versionnés de l'agent collecteur (1) et du directeur artistique (2).

## Kit
- Ne rien ajouter de visuel à `kit/` (ni couleur, ni police, ni mise en page, ni animation).
- Corriger un bug du kit dans `kit/` puis le reporter, si besoin, dans les maquettes concernées.
