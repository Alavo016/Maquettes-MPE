# Attièkè Dèkoungbé — trois concepts

Dossier : `dossier/` (données sourcées, 30 photos, notes). Registre lu : `docs/signatures-utilisees.md` (une entrée : Super Thé — perles de tapioca, Bagel Fat One, vert anis + brun perle, panier de commande WhatsApp).

Trois axes : **A** le produit (le plateau), **B** le lieu (la braise et l'étage), **C** la communauté (le duel poisson / poulet des réseaux).

---

## A. « Le plateau » — produit

1. **Idée forte** : la page est un plateau vu du dessus ; chaque zone (attiéké, braisé, alloco, chou, piments, mayonnaise) s'éclaire à son tour, puis le visiteur compose le sien.
2. **Pourquoi ce lieu**
   - Les 102 publications Instagram montrent le même plateau, composé de la même manière (bambou, monticule d'attiéké avec son petit drapeau jaune, alloco, chou-oignons, piment rouge, sauce verte, mayonnaise). C'est leur signature, plus que le lieu.
   - Les avis positifs parlent d'abord de l'assiette : « plats bien présentés, copieux, attiéké frais, grillades bien réussies » (N., 5★).
   - Leurs légendes posent déjà la question : « le choix est entre tes mains », « quel est ton accompagnement préféré avec l'attièkè ? ».
3. **Hero** : `dossier/photos/instagram/plat-plateau-vue-dessus-composition.jpg` (1440 × 1913, vue du dessus, tilapia braisé), plein écran en portrait sur mobile, recadré en bande sur desktop. Titre posé sur la zone vide du bois, bouton « Composer mon plateau ».
4. **Moment de motion signature — « le plateau se compose »**
   - Ce qui bouge : sur la photo du hero, une zone à la fois passe en pleine lumière (masque `clip-path` dessiné sur la forme de la zone) pendant que le reste descend à 40 % ; un trait SVG relie la zone à son nom (« attiéké », « tilapia braisé », « alloco », « chou-oignons », « piment rouge », « sauce verte », « mayonnaise »).
   - Déclencheur : le défilement, sur la section qui suit le hero (environ 1,5 écran). Desktop : section épinglée, progression liée au scroll. Mobile : pas d'épinglage, chaque zone s'allume quand son libellé entre dans l'écran.
   - Durée : chaque passage de zone 350 ms, `cubic-bezier(0.23,1,0.32,1)` ; trait en 250 ms.
   - Mouvement réduit : la photo entière, les 7 libellés posés d'office, rien ne bouge.
   - Autres moments : (1) dans le composeur, changer de protéine fait un fondu enchaîné de 300 ms entre les vrais plateaux poisson, poulet et lapin ; (2) l'ajout au récapitulatif « tasse » le bouton (`scale: 0.97`, 120 ms).
5. **Palette** (relevée sur les photos de plateaux)
   | Rôle | Nom | Hex | Contraste |
   |---|---|---|---|
   | Fond | Attiéké | `#EFDAAF` | — |
   | Texte | Braise éteinte | `#1B0A0A` | 14,0:1 sur Attiéké |
   | Accent, boutons | Piment rouge | `#A53214` | 5,0:1 sur Attiéké ; blanc sur Piment 6,85:1 |
   | Liens, états | Sauce verte | `#3E5328` | 6,19:1 sur Attiéké |
   | Surfaces, cartes | Bambou | `#D4A664` | texte Braise éteinte 8,62:1 |
   | Grands titres seulement | Laque du poulet | `#C25E24` | 3,11:1 : réservé aux titres ≥ 24 px et aux filets |
6. **Typographies** : **Bowlby One** (titres : capitales grasses et rondes, proches du lettrage du macaron « ATTIÈKÈ DÈKOUNGBÈ ») ; **Instrument Sans** (texte, carte, prix en chiffres tabulaires ; lisible à 15 px sur mobile).
7. **Structure**
   1. Hero : le plateau vu du dessus, titre et bouton.
   2. Le plateau se compose : les 7 zones nommées (moment signature).
   3. Compose ton plateau : le composeur (fonction utile).
   4. Les plateaux du moment : formules sourcées avec prix et date (2 000, 2 500, 3 000, 6 000, 8 000 F).
   5. Ce qu'en disent les clients : 4 avis reformulés, prénom réduit à l'initiale.
   6. Sur place, à emporter, en livraison : horaires 12h–2h sauf mardi, itinéraire, appel, WhatsApp.
   7. Pied de page : crédit de démonstration, réseaux.
8. **Fonction utile — composeur de plateau** : choisir la protéine (poisson, poulet, lapin, ailerons, brochette), les accompagnements et les piments (rouge, vert, mayonnaise, « sans piment »), le nombre de plateaux et le mode (sur place, à emporter, livraison avec quartier et repère) ; le site écrit un message WhatsApp clair pour le 01 46 46 46 90. Le prix s'affiche seulement pour les formules sourcées ; sinon « prix confirmé par WhatsApp ». Un seul plateau configuré à la fois, pas de panier multi-articles.
9. **Ton éditorial** : gourmand et direct, tutoiement comme sur leurs réseaux, vocabulaire du plateau.
   - « Ton plateau, zone par zone »
   - « L'attiéké d'abord, le reste se pose autour »
   - « Piment rouge, sauce verte ou les deux ? »
10. **Ce qu'il ne reprend pas**
    - Registre : pas d'éléments qui tombent ou coulent (perles Super Thé), pas de Bagel Fat One, pas de vert anis ni de brun perle, pas de panier de commande WhatsApp multi-articles (ici un configurateur d'un seul plateau).
    - Défauts §8 : pas d'eyebrow en capitales, zones nommées et non numérotées 01/02/03, pas de cartes icône + titre + texte, pas de crème + serif + terracotta (fond jaune attiéké, aucune serif, rouge piment), pas de flèche ajoutée aux boutons, pas de dégradé de texte.
11. **Risques**
    - Tout repose sur une photo vue du dessus (`plat-plateau-vue-dessus-composition.jpg`) : il faut dessiner les 7 masques à la main ; une 2e prise de vue du dessus (poulet) serait un plus.
    - Prix manquants pour les ailerons, brochettes seules, tilapia, alloco, boissons : le composeur affiche « prix confirmé par WhatsApp » tant qu'ils ne sont pas fournis.
    - Poids mobile : 3 photos de plateau en AVIF (~200 Ko chacune) + masques SVG ; aucun WebGL. Objectif < 1,2 Mo.

---

## B. « Chaud-chaud » — lieu

1. **Idée forte** : on arrive de nuit dans la rue de Dèkoungbé, devant la rangée de fourneaux : les braises s'allument quand le restaurant est ouvert, puis on monte à l'étage.
2. **Pourquoi ce lieu**
   - Sa devise est « 100 % chaud-chaud » : sur l'enseigne 3D, les verres, les sacs kraft.
   - Les photos de la fiche Google montrent ce qu'aucun concurrent n'a : une rangée de fourneaux à charbon qui fument devant l'immeuble blanc et dans la cour, la nuit.
   - Ouvert jusqu'à 2h ; « terrasse » revient dans les mots-clés des avis, Google signale un toit-terrasse, et l'étage (lattes de bois, murs rose-orangé) est vu sur plusieurs photos.
3. **Hero** : `dossier/photos/google-maps/lieu-facade-nuit-fourneaux-fumee.jpg` (1536 × 2048, façade de nuit, fourneaux allumés, fumée), assombrie ; titre « 100 % chaud-chaud » et, juste dessous, l'état réel : « Ouvert jusqu'à 2h » ou « Fermé le mardi, on rallume mercredi à midi ».
4. **Moment de motion signature — « les braises s'allument »**
   - Ce qui bouge : la photo de nuit part de 25 % de luminosité ; des halos orange posés sur chaque fourneau de la photo s'allument de gauche à droite (stagger non uniforme 90–150 ms), puis deux couches de fumée floue dérivent lentement vers le haut.
   - Déclencheur : le chargement de la page. Le geste a un sens : les braises ne s'allument que si le restaurant est ouvert à l'heure de Cotonou ; fermé, elles restent rougeoyantes et le texte dit quand il rouvre.
   - Durée : 1,6 s pour l'allumage ; la fumée boucle (linéaire, 12 s) et se met en pause hors écran.
   - Mouvement réduit : photo à pleine luminosité, halos fixes (ou éteints si fermé), pas de fumée.
   - Autres moments : (1) « monter à l'étage » : la photo de la cour aux fourneaux laisse place, par un volet vertical lié au scroll (1 écran), à la terrasse de l'étage ; (2) l'horaire du jour se met en surbrillance dans le tableau des horaires.
5. **Palette** (relevée sur les photos de nuit, l'enseigne et l'étage)
   | Rôle | Nom | Hex | Contraste |
   |---|---|---|---|
   | Fond | Nuit de Dèkoungbé | `#0C101A` | — |
   | Texte | Façade blanche | `#ECE9E4` | 15,7:1 sur Nuit |
   | Accent, boutons | Braise | `#E6650B` | 5,64:1 sur Nuit ; texte Nuit sur Braise 5,64:1 |
   | Texte secondaire | Fumée | `#9B958F` | 6,42:1 sur Nuit |
   | Section étage | Lattes de bois | `#C38846` | 6,27:1 sur Nuit |
6. **Typographies** : **Big Shoulders Display** (titres : capitales condensées d'enseigne, qui tiennent sur une ligne en mobile) ; **Public Sans** (texte, horaires, infos pratiques).
7. **Structure**
   1. Hero : la rue de nuit, la devise, l'état d'ouverture en direct.
   2. La braise : fourneaux, poisson sur la grille, brochettes (le geste).
   3. Monter à l'étage : la terrasse, l'écran pour les matchs, réserver une table.
   4. Ce qui sort des fourneaux : la carte sourcée avec prix.
   5. Venir à Dèkoungbé : itinéraire, Plus Code, repère « immeuble blanc aux fourneaux », horaires de la semaine.
   6. Avis reformulés.
   7. Pied de page.
8. **Fonction utile — « Ouvert maintenant ? » et venir** : état d'ouverture calculé à l'heure du Bénin (12h–2h, fermé le mardi, exceptions modifiables dans `business.json`, comme « ouvert ce mardi »), itinéraire Google Maps, appel en un geste, bouton « Réserver une table à l'étage » qui prépare un message WhatsApp (jour, heure, nombre de personnes).
9. **Ton éditorial** : nocturne et chaleureux, phrases courtes, présent de l'indicatif.
   - « 100 % chaud-chaud »
   - « La braise tient jusqu'à 2h »
   - « On grille en bas, on s'installe en haut »
10. **Ce qu'il ne reprend pas**
    - Registre : pas de chute ou d'écoulement d'éléments, pas de Bagel Fat One, palette nuit + braise sans vert ni brun perle, pas de panier WhatsApp (la fonction est l'état d'ouverture et la réservation).
    - Défauts §8 : pas de « quasi-noir + un accent acide » (bleu nuit tiré de la photo, orange braise, plus le bois et la fumée), pas de parallaxe sur le texte (seule la fumée bouge), pas de glassmorphism, pas de chaînes « A · B · C » dans les horaires.
11. **Risques**
    - Les photos du lieu viennent de clients (fiche Google, 1536 px max, bruit de nuit) : crédit à adapter et, idéalement, une vraie séance photo de nuit. Des silhouettes au loin sur certaines photos sont à flouter.
    - Horaires contradictoires (Google « 24h/24 », Instagram « 12h–2h sauf mardi ») : à faire confirmer avant d'afficher un état d'ouverture en direct.
    - Toit-terrasse non vu en photo ; canal de réservation à confirmer.
    - Fumée : 2 PNG floutées (~60 Ko) ; tout le reste en CSS. Objectif < 1,3 Mo.

---

## C. « Team poisson ou team poulet ? » — communauté

1. **Idée forte** : le site pose la question que la page pose à ses abonnés ; on choisit son camp dès l'ouverture, et toute la page se range derrière ce choix.
2. **Pourquoi ce lieu**
   - « Team poisson ou team poulet ? » est une de leurs légendes ; poisson braisé et poulet entier aplati sont leurs deux plateaux phares sur Instagram.
   - TikTok : 208,2 K abonnés, 1,5 M j'aime, des vidéos à 3,6 M, 2,6 M et 1,2 M vues, sur un ton d'humour (« Attieke Chine vs Attieke Dèkoungbé », « POV : quand la serveuse c'est ta pote »).
   - Des rendez-vous qui fidélisent : « Qui dit lundi dit promotion » (plat de poisson 3 000 → 2 000 F, août–septembre 2026).
3. **Hero** : écran partagé en deux, `dossier/photos/instagram/plat-plateau-rouge-poisson.jpg` (en haut sur mobile, à gauche sur desktop) et `dossier/photos/instagram/plat-plateau-poulet-cuisse.jpg` ; deux gros boutons « Team poisson » et « Team poulet », un lien plus discret « team lapin ».
4. **Moment de motion signature — « le camp prend la page »**
   - Ce qui bouge : au choix, la ligne de partage glisse vers le camp perdant, le plateau choisi occupe tout l'écran et l'autre sort ; le titre devient celui du camp (« Team poisson : attièkè, poisson et brochette à 2 500 F »), et la suite de la page se réordonne (plateaux, prix, vidéos du camp en premier).
   - Déclencheur : le tap sur un camp ; le choix est gardé pour la visite suivante (stockage local, modifiable à tout moment).
   - Durée : 550 ms, `cubic-bezier(0.77,0,0.175,1)` pour le glissement, 200 ms pour le titre.
   - Mouvement réduit : fondu enchaîné de 200 ms, sans glissement.
   - Autres moments : (1) quand une offre est en cours, le prix habituel se raye d'un trait de 300 ms et le prix promo apparaît (rien si aucune offre renseignée) ; (2) le rail « les plus vues » défile au doigt, sans défilement automatique.
5. **Palette** (tirée des affiches de la marque et du macaron)
   | Rôle | Nom | Hex | Contraste |
   |---|---|---|---|
   | Fond principal | Charbon | `#0A0A0A` | — |
   | Fond des blocs camp, boutons | Orange macaron | `#E6650B` | texte Charbon 5,87:1 |
   | Texte courant | Attiéké | `#EFDAAF` | 14,4:1 sur Charbon |
   | Titres sur Charbon | Blanc | `#FFFFFF` | 19,8:1 ; sur Orange 3,37:1 → titres ≥ 24 px seulement |
   | Prix barrés, détails | Piment | `#B4310F` | 4,52:1 sur Attiéké (petites touches, jamais sur Charbon) |
6. **Typographies** : **Lilita One** (titres : ronde et épaisse, l'énergie des légendes TikTok et des affiches promo) ; **Figtree** (texte, prix, créneaux).
7. **Structure**
   1. Hero : le duel poisson / poulet.
   2. Ton camp : les plateaux et prix du camp choisi, puis ceux de l'autre.
   3. Le rendez-vous de la semaine : l'offre en cours si elle est confirmée (sinon la section disparaît).
   4. Les plus vues : rail de couvertures TikTok avec leurs vraies vues, lien vers chaque vidéo.
   5. Précommande à ton heure (fonction utile).
   6. Avis reformulés.
   7. Venir, horaires, pied de page.
8. **Fonction utile — précommande à heure de retrait** : le client choisit sa formule, le nombre et un créneau de 30 min (de 12h à 1h30) pour un retrait sur place, ou la livraison avec quartier et repère ; le site prépare un message WhatsApp horodaté. C'est la réponse au reproche n° 1 des avis (attentes de 2 à 5 h, appels sans réponse) : la commande arrive écrite, avec l'heure voulue.
9. **Ton éditorial** : blagueur et complice, tutoiement, clins d'œil à leurs vidéos.
   - « Team poisson ou team poulet ? »
   - « Le lundi, le poisson passe à 2 000 F » (si l'offre est reconduite)
   - « Dis-nous l'heure, ton plateau t'attend »
10. **Ce qu'il ne reprend pas**
    - Registre : pas de chute d'éléments, pas de Bagel Fat One, pas de vert anis ni de brun perle, pas de panier multi-articles (une formule, un créneau).
    - Défauts §8 : pas de gros chiffres + petits labels pour les vues (les vues sont sur les couvertures, en légende), pas d'avis ou de votes inventés (aucun compteur « 62 % team poisson »), pas de quasi-noir + accent acide (l'orange est celui du logo, avec le jaune attiéké), pas de flèches ajoutées aux boutons.
11. **Risques**
    - Intégrer les lecteurs TikTok est lourd : couvertures statiques + liens. Les couvertures montrent souvent une personne (le personnage en blanc) : accord du restaurant nécessaire.
    - La vente flash n'est plus publiée depuis octobre 2026 : la section dépend d'une confirmation.
    - Les créneaux engagent la cuisine : à valider avec le gérant avant de les afficher.
    - Poids : 2 photos hero + 8 couvertures (~40 Ko chacune). Objectif < 1,4 Mo.

---

## Recommandation

**A, « Le plateau ».** C'est le seul concept qui s'appuie sur leurs meilleures images (plateaux pro publiés par eux-mêmes) et sur ce que les clients louent : l'assiette.
Le composeur donne une vraie raison d'ouvrir le site plutôt que WhatsApp : une commande écrite et claire, ce qui manque aujourd'hui.
B demanderait une séance photo de nuit ; C dépend de vidéos avec des personnes et d'une promo à reconfirmer.
