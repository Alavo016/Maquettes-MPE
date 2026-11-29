# Brief — Attièkè Dèkoungbé

**Concept retenu par Alex (2026-11-29) : A, « Le plateau ».** Détail complet dans `concepts.md` (section A) ; données dans `dossier/data.json`, preuves et manques dans `dossier/notes.md`.

## Idée forte
La page est un plateau vu du dessus : chaque zone (attiéké, braisé, alloco, chou-oignons, piment rouge, sauce verte, mayonnaise) s'éclaire à son tour, puis le visiteur compose son propre plateau.

## Hero
`dossier/photos/instagram/plat-plateau-vue-dessus-composition.jpg` (1440 × 1913, tilapia braisé, vue du dessus). Plein écran en portrait sur mobile, recadré en bande sur desktop. Titre sur la zone de bois libre, bouton « Composer mon plateau ».

## Motion
- **Signature — « le plateau se compose »** : sur la section qui suit le hero, une zone de la photo passe en pleine lumière (masque `clip-path` dessiné sur la zone) pendant que le reste descend à 40 % ; un trait SVG relie la zone à son nom. Desktop : section épinglée, progression liée au scroll (≈ 1,5 écran). Mobile : pas d'épinglage, chaque zone s'allume quand son libellé entre à l'écran. 350 ms par zone, `cubic-bezier(0.23,1,0.32,1)` ; trait 250 ms.
- Mouvement réduit : photo entière, 7 libellés posés, immobile.
- Autres moments (2 au plus) : fondu enchaîné de 300 ms entre les plateaux poisson / poulet / lapin dans le composeur ; press `scale: 0.97` (120 ms) sur le bouton d'ajout.

## Palette « Macaron » (révisée par Alex le 2026-11-29)
La première palette (fond attiéké, rouge piment, bambou) a été jugée trop générique. Nouvelle palette tirée du logo et du plateau :

| Rôle | Nom | Hex | Contraste |
|---|---|---|---|
| Fond dominant (hero, plateau, barre de navigation) | Orange macaron | `#E25B03` | encre dessus 5,37:1 |
| Texte, boutons, sections sombres | Encre du logo | `#0B0B0B` | — |
| Fond calme (composeur, venir), texte sur encre | Attiéké | `#F2DFB4` | sur encre 15:1 |
| Section avis, cases cochées | Sauce verte | `#2F5A17` | attiéké dessus 6,16:1 |
| Petites touches sur attiéké | Piment | `#B3260B` | 5:1 |

Le plateau est détouré et flotte sur l'orange ; le voile du moment signature ne couvre que le plateau. Le macaron (vectorisé, `dossier/logo/`) est posé comme un autocollant sur le plateau du hero, dans la barre de navigation et le pied de page. Le titre du hero reprend la devise « 100 % chaud-chaud », inclinée comme le lettrage du macaron.

## Typographies (Fontsource)
- **Bowlby One** : titres.
- **Instrument Sans** : texte, carte, prix (chiffres tabulaires).

## Structure
1. Hero : le plateau vu du dessus.
2. Le plateau se compose : les 7 zones nommées (moment signature).
3. Compose ton plateau : le composeur.
4. Les plateaux du moment : formules sourcées (2 000, 2 500, 3 000, 6 000, 8 000 F) avec leur date.
5. Ce qu'en disent les clients : avis reformulés de `data.json`.
6. Sur place, à emporter, en livraison : horaires, itinéraire, appel, WhatsApp.
7. Pied de page : crédit de démonstration (`demo.credit`), réseaux.

## Fonction utile — composeur de plateau
Protéine (poisson, poulet, lapin, ailerons, brochette), accompagnements et piments (rouge, vert, mayonnaise, « sans piment »), nombre de plateaux, mode (sur place, à emporter, livraison avec quartier et repère) → message WhatsApp au 01 46 46 46 90. Prix affiché seulement pour les formules sourcées, sinon « prix confirmé par WhatsApp ». Un seul plateau configuré à la fois (pas de panier multi-articles : signature déjà utilisée).

## Ton
Gourmand et direct, tutoiement. Exemples : « Ton plateau, zone par zone » ; « L'attiéké d'abord, le reste se pose autour » ; « Piment rouge, sauce verte ou les deux ? ».

## Interdits
Registre `docs/signatures-utilisees.md` (éléments qui tombent ou coulent, Bagel Fat One, vert anis + brun perle, panier multi-articles) et défauts §8 du skill `motion-landing` (eyebrows en capitales, 01/02/03, cartes icône + titre + texte, crème + serif + terracotta, flèches dans les boutons, texte en dégradé).

## Points à confirmer avant diffusion
- Prix des ailerons, brochettes seules, tilapia, alloco, boissons.
- Horaires (Google 24h/24 contre Instagram 12h–2h sauf mardi : la maquette affiche 12h–2h sauf mardi).
- Zone et délai de livraison.
- Logo : vectorisé depuis l'affiche Instagram « Cotonou Barbecue » (`dossier/logo/logo-macaron-vectorise.svg`) ; à remplacer par le fichier officiel s'il existe.

## Contraintes techniques
Mobile d'abord, < 1,2 Mo au premier chargement (3 photos de plateau en AVIF ≈ 200 Ko chacune, masques en SVG, pas de WebGL). `noindex` conservé.
