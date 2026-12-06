# Chapitre 2 — Le jeu : le suivi

Session `ch2`. Branche locale `claude/video-ch2-le-jeu-809400` (partie de `video-portfolio`, jamais poussée). Labo : `$VIDEO_LABO/ch2/`.
0:25–1:00 de la vidéo, 35 s = 2 100 images à 60 i/s.

## Où on en est (6/12)

| étape | état |
|---|---|
| découpage (`DECOUPAGE.md`) | version 3 : **accordé par la chef** (verdict `validation/ch2-decoupage-animatique-v1-VERDICT.md`, 7 conditions tenues dans le texte) ; A1 sans plongée et C2 en travelling (redites avec le ch1) |
| animatique | faite : `animatique/animatique.html` (source) ; servie avec ses vignettes et la boucle depuis `$VIDEO_LABO/ch2/animatique/` ; publiée pour Sacha (page privée « Animatique chapitre 2 ») |
| demandes aux autres | envoyées : `$VIDEO_LABO/demandes/ch2-pour-casting.md`, `ch2-pour-studio.md`, `ch2-pour-charte-son.md` |
| courses | ch2 joue ses courses à une voiture : `outils/course.js` (régime max) et `outils/lire.js`. Pilote d'élite (`ml/ecurie/etude/echelle-de-bots/handicap-essai/pilotes/machine.js`) à main de robot 3,2, régime max. Retenues : **graine 6001184** (palier 30 à 361,8 s, 12 maps, 24 figures payées, 8 raccourcis, seconde chance seulement à 418 s, fin dans le vide à 527,1 s) et **graine 6001221** (palier 25, 5 maps). Les autres graines prévues (6001295, 6000777, 6000259) n'ont pas été jouées : la 6001184 suffit, et la machine était saturée |
| plans du studio | `choix.json` (quelle course, quel instant, pourquoi) → `outils/plans.js` → `plans/*.json` (A1–A6, B01–B13, C), déposés dans `$VIDEO_LABO/demandes/ch2-plans-pour-studio/`. Contrôles : la course vit tout le plan, aucune seconde chance dans un plan |
| attend | `CHARTE-PRETE` (le texte), la carte des temps de neon-drive ; section B : l'expert (génome du champion à main de robot, `donnees-xeon/`) rejoué en max dès `CASTING-expert-max-PRET` (décision de la chef, 6/12 4 h 25) ; le pilote d'élite 6001184 reste le secours prêt. Recette : copier son rejeu et sa trajectoire dans `$VIDEO_LABO/ch2/labo/`, `lire.js --json lecture-<rejeu>.json`, vérifier aucune seconde chance avant le palier 30, mettre `choix.B.rejeu`, relancer `plans.js` ; comparer à l'expert 6001184 en allégé (palier 30 à 462 s). `STUDIO-PRET` et `REGLAGES-PRETS` fusionnés (3faafb556, 58eb578e0) |
| tournage | essai A1→A3 v1 **refusé par le contrôle du studio** (4 h 21–4 h 29) : les courses à main de robot ne se rejouent pas exactes (voir décisions). Courses refaites à main humaine (mêmes graines), puis plans et essai refaits |
| chapitre, planche contact | pas commencé |

## Les décisions prises ici (à confirmer par Sacha à l'animatique)

- **Les courses (condition 7 de la chef)** : graine 6001184 pour A1–A5, B et C ; graine 6001221 pour A6 (l'orbite au midi, pour ne pas montrer
  la même orbite du soir qu'en section C). Pilote d'élite à main de robot 3,2, régime max, jeu cashcar-v1627.
- **A1 sur la graine 6000481** (MER DE NUAGES au matin, double salto à 311,9 s, palier 30) : la 6001184 n'a de nuages au matin qu'après sa
  seconde chance (418 s), où la caisse rebâtie ne suit plus que sa pose d'ensemble (verdict des plans, chef).
- **Rejeux « DIFFÉRENTS » au contrôle sans écran (6/12, 4 h)** : `rejouer.js` donne 27 672 images au lieu de 27 669 pour la 6000481 (même argent,
  même fin) et DIFFÉRENTE aussi pour la 6001184. Mesuré : la position rejouée colle à la trajectoire enregistrée à moins de 3 m (bruit
  d'échantillonnage à 2 000 km/h) jusqu'à la seconde chance (369 s) ; après, l'horloge est décalée de 3 images. Tous les plans tombent avant
  la seconde chance de leur course.
- **Main humaine, pas main de robot (6/12, 4 h 45)** : le contrôle du studio refuse mes trois courses à main de robot (écart 0 m, mais
  l'argent diffère dès la première pièce : tirage « pièce de 2 » décalé, `hasardDecale` 3-4). Test croisé sur 6000481, 30 s, même pilote :
  main humaine EXACTE, main de robot DIFFÉRENTE (`rejouer.js`). Preuves : `$VIDEO_LABO/demandes/ch2-pour-studio-main-de-robot.md` (studio et
  chef prévenus). Les graines 6000481 et 6001184 sont rejouées à main humaine ; les choix et les plans suivront ces nouvelles courses.
- **Pas de traînée du studio** (`trainee.on: false`) : le jeu pur, une seule voiture, ses effets du jeu gardés (`effetsJeu`).
- **A1 en poursuite horizontale**, comme le découpage v3 (verdict des redites) : la relance de la chef parlait d'une « plongée de drone » ; j'ai
  gardé la poursuite, la plongée étant au ch1.

- **Le jeu pur** (consigne de Sacha relayée le 6/12) : tout le chapitre est filmé dans le vrai jeu ; rien d'ajouté au montage que le texte
  (titre, noms de map, PALIER, FIGURES · RACCOURCIS). Découpage passé en version 2 ; l'animatique a perdu ses dessins (lignes de vitesse,
  pluie, voiture dessinée, schéma du raccourci, flash, étincelles) et a été republiée.

- **Le titre se pose dans un nuage** : le chapitre 1 finit sur un flash blanc, le chapitre 2 commence dans un nuage blanc rosé de la MER DE NUAGES ;
  la transition, le titre et la première map sont un seul plan. Titre en rose néon (le blanc ne se lit pas sur le nuage).
- **Sections sur les mesures** : 16,3 s / 8,1 s / 10,6 s au lieu de 15 / 10 / 10 dans le script.
- **Le palier** : un montage de 13 extraits réels (2 temps, puis 1, puis ½), chaque +1 sur une vraie pièce de seuil, plutôt qu'un seul plan en
  accéléré (écarté : à 200× la route clignote et le flou coûte des centaines de sous-images).
- **L'atterrissage tombe sur la reprise de la boucle** (image 1 953).
- **Le cadre vérifié avant le tournage (6/12, 12 h 40, outils du studio de 10 h)** : caméra seule de A3–A6 et C, puis `precadre.cjs` (poses de
  la caisse, caméra du vrai `cameras.js`). À cette vitesse (7 à 14 m par image), une caméra fixe ne tient pas la caisse (A4 : un point de 4 à
  40 px ; C4 : 15 px à 250 m) et une poursuite à 7 m se fait dépasser au décollage. Corrigé : A3, A4 et le vol de C en `"haut": "caisse"` ou
  en travelling, A4 et C4 en travelling au ras de la route, C3 en travelling haut et large (le drone voyait la caisse de dessus), A5 visée à
  12 m, A6 plus près. Bilan : bord ≤ 2 images de suite, aucune croix, caisse ≥ 150 px (sauf 2 images de C). C commence à 239,28 s : la course
  change de map à 239,2 s (la voiture saute à l'origine du monde) et la caméra lissée traversait 2 km. Coupes de C au milieu de deux images.
- Toutes les scènes du chapitre sont à une seule voiture : la contrainte du casting (seule la route 0 est commune sur une graine) ne s'applique pas.

## Les sources des chiffres et des noms

| quoi | source |
|---|---|
| noms des maps | `code/maps/niveaux.js` l. 73, 75, 76, 92, 95, 98 (`SF_CARTES[…].nm`) et `routes[].nm` de chaque trajectoire : MER DE NUAGES, CRYPTO CITY, PICS DE JADE, LES PROFONDEURS, CANYON DES GÉANTS, EN ORBITE |
| tempo de neon-drive | `VERSION PRINCIPALE/assets/audio/music/boucles/boucles-donnees.js` : 118 BPM, 32,542 s ; phase mesurée (afconvert, flux d'énergie) : 0,00–0,01 s |
| palette provisoire | CSS du jeu (`code/css/`) : or `#ffd75e`, violet `#b07bff`, cyan `#5ee6ff`, rose `#ff3ec8` |
| paliers à l'écran | course du pilote d'élite en régime max, graine 6000481 (casting, contrôle EXACT du navigateur 15 665/15 665 décisions) : la pièce de seuil de chaque palier (`SEUILS` de `ml/bot/mesures.js`, somme des événements `piece` de la trajectoire), lue par `outils/lire.js` ; palier 30 à 239,6 s, seconde chance seulement à 459,4 s ; chaque extrait B pose le +1 sur l'heure de cette pièce, le compteur lit le palier de chaque image (`outils/montage.cjs`) |
| le saut de la section C | course main-g6000481 (main humaine, régime max), CRYPTO CITY matin : décollage 240,72 s, pose 246,72 s, double salto, 872 m de haut, raccourci de 3 254 m (règle `RACC` de `ml/bot/mesures.js`), palier 20. FIGURES et RACCOURCIS = les cumuls de cette course à chaque image (événements `figure_payee` ; vols « raccourci » à la pose) : 6 → 7 et 6 → 7 à la pose (image 1 953) |
| vignettes de l'animatique | captures d'archive du jeu (octobre 2026), hors du dépôt ; ce ne sont pas des plans du film |

## Réglages utilisés

Réglages communs fusionnés (`reglages/`, libx264 CRF 14). Essais : `outils/coller.cjs` (plans du studio réencodés une fois aux réglages). Chapitre : `outils/montage.cjs` (données image par image, partition des sons) puis `montage/montage.html` (LecteurPlan → charte → EncodeurCommun), lancée par `reglages/lancer-page.cjs`. Jeu de tournage : cashcar-v1627, sha e7e1eed4718f (`$VIDEO_LABO/casting/CONSTATS.md`).
