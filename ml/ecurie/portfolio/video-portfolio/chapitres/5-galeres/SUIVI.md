# Chapitre 5 — Les galères : le suivi

Session `ch5`, branche `claude/video-ch5-galeres-03101b` (partie de `video-portfolio`). Labo : `$VIDEO_LABO/ch5/`. Commencé le 6/12/2026.

## Où on en est

| étape | état |
|---|---|
| chiffres vérifiés dans les données | **fait** (tableau ci-dessous ; deux points à trancher par Sacha) |
| découpage à l'image près | **refait « le jeu d'abord »** (consigne de Sacha, 6/12) : `DECOUPAGE.md` (fabriqué par `faire-decoupage.js` depuis `decoupage.js`), 17 plans, tous de vraies parties filmées, 3 300 images, grille 128 BPM, **phase provisoire 0** |
| surimpressions : titre, bandeaux GALÈRE N, textes, compteur de vitesse, touche FREIN, rangées 4/16 · 12/16, tampons BOT, hauteurs du fantôme, compteur de morts | **esquissées** dans `animatique/dessins.js` (image par image, sans état : le même code servira au montage), posées sur de vraies captures du jeu |
| animatique | **refaite le 6/12 sur de vraies captures du jeu** (chaque plan marqué « À TOURNER »), page privée « Galères animatique » republiée pour Sacha ; les captures (`animatique/img/`, hors git) viennent du labo ; en local : `sh faire-animatique.sh` → `$VIDEO_LABO/ch5/animatique/` (servir le dossier, ouvrir `index.html` ; `planche([images])` dans la console pour une mosaïque) |
| tournage, montage, essai de 10 s, chapitre, planche contact | attend `STUDIO-PRET`, `REGLAGES-PRETS`, `CHARTE-PRETE`, le casting (mine, crashs) |

## Les chiffres affichés et leurs sources

| à l'écran | vrai ? | source |
|---|---|---|
| 300 GÉNÉRATIONS | oui | `ml/train/results/runs/run-seed1000.json` et `run-seed1101.json` (`gens: 300`), commit `5799d5bb1` (20/10/2026) |
| FIGURES : 0 | oui | commit `5799d5bb1` : « cerveau champion rejoue sur 24 bots — aura totale 0 » |
| (en réserve) 92 % des fins de course : explosé en l'air | oui | `ml/train/results/runs/multi-2026-10-20T13-23-01-740Z.json`, `deaths` : airtime 32 594 sur 35 516 fins (idle 1 156, arrivée 1 256, vide 510) ; « airtime » = plus de 6 s en l'air (`AIR_MAX`, `ml/train/train.html`) |
| OCT. 2026 (petit, sur la meute) | oui | date du run de 300 générations |
| SANS FREIN 4/16 · AVEC FREIN 12/16 | oui | `node ml/ecurie/etude/frein-avant-la-mine/essai.js compter` (machine 4 sur 16, frein-60 12 sur 16) ; détail graine par graine dans `animatique/dessins.js` (`MINES`) |
| vitesse à l'entrée du S : ~536 m/s sans frein, ~400 avec | oui (ordre de grandeur) | `ml/ecurie/etude/frein-avant-la-mine/LISEZ-MOI.md` ; le compteur vivant lira la course filmée |
| PALIER 30 | oui | l'épreuve impose le palier 30 à l'entrée de la grotte (`sorties/grotte/*/*.json`, `palierImpose`) |
| LE JUGE RECONNAÎT TOUS LES BOTS | oui | `ml/ecurie/ECHELLE.md` § 3 : les 7 barreaux « trahi » à 120 s |
| ET AUSSI LÉO | oui | `ml/ecurie/ECHELLE.md` § 3 : Léo 0,98 / 0,95, « trahi / trahi » (le juge dit « pas Sacha », pas « pas humain ») |
| VOL MÉDIAN : 38 m · 5 m | oui | `node …/5-galeres/extraire-fantome.js` : Sacha 38 m sur 379 vols posés (19 parties de ses 5 fichiers), le bot témoin 5 m sur 492 ; mêmes valeurs dans `ECHELLE.md` (38 m, 5 m) |
| P14 : Sacha décolle vers 8,8 s, 221 m, 3,2 km en l'air, se pose à 13,25 s ; +2,3 KM | oui | `donnees/fantome.json` : Sacha, `ml/bot/etalon/cashcar-parties-2026-11-23-1950.json`, partie du 23/11 à 19:44:25 (nuages), vol posé à 13,25 s (221 m, 4,68 s) ; relevés en l'air (h > 5 m) de 8,77 à 13,23 s, s 403 → 3 641 m. Témoin : `…/handicap-essai/parties/temoin/6000740.json.gz`, mêmes secondes (t0 = 6,57) : saut de 54 m à 9 s, puis h = 0 de 1 800 à 4 200 m ; fin de fenêtre : Sacha à 3 906 m, le bot à 1 571 m → +2,3 km |
| 100 MORTS | à faire vrai | 100 crashs réels demandés au casting |

### À trancher par Sacha — tranchés la nuit du 6/12 (option la plus prudente, consigne de la session chef)

- 1 → « OCT. 2026 » ; 2 → « IL NE FREINAIT JAMAIS » (exact) ; 3 → fantôme transposé, dit à l'écran (« SA VRAIE COURSE, POSÉE SUR LA MÊME ROUTE »).
- Pas d'image figée ni de ralenti par images doublées (verdict ch2) : galère 1 en temps réel ; seul ralenti, celui du studio, interpolé (P8).
- Soumis à la session chef : `$VIDEO_LABO/validation/ch5-animatique-v1.md` (+ planche une image par seconde).


1. **« Les voitures de septembre » : ce sont celles d'octobre.** En septembre, les runs vont jusqu'à 50 générations (`run-seed*.json`, `multi-2026-09-*`). Le run de 300 générations
   et son « 0 figure » datent du **20 octobre** (`5799d5bb1`), toujours dans la copie du jeu (`ml/train/train.html`). Le texte « 300 GÉNÉRATIONS · FIGURES : 0 » est juste ;
   je mets « OCT. 2026 » en petit sur la meute (ou rien, si Sacha préfère).
2. **« LE FREIN N'EXISTAIT PAS »** : la touche existait (le bot a les touches d'un joueur) ; c'est son **cerveau** qui ne demandait jamais le frein (`ml/evolution/modele.js` l. 47 :
   « ni saut, ni figure, ni raccourci cherché, ni drift, ni frein »). Le clavier pixel le montre bien (touche présente, grise). Je garde le texte du script ; une variante plus exacte : « IL NE FREINAIT JAMAIS ».
3. **Le fantôme de Sacha (et Léo) ne peut pas être un rejeu.** Les parties des joueurs (`ml/bot/etalon/`, format `cashcar-jeurec-1`) sont des
   **relevés à 10 par seconde** (abscisse, écart, hauteur, vitesse, pouce), **sans graine ni touches**, et d'autres versions du jeu (casting) :
   le jeu ne peut pas les rejouer. Choix retenu (voie (b) du casting) : un **fantôme TRANSPOSÉ** — sa vraie abscisse, son vrai écart et sa vraie
   hauteur posés sur la route 0 de la graine 6000740 (nuages, la même map que sa partie), à côté du bot témoin rejoué sur cette graine, aux mêmes
   secondes de course. C'est à dire à l'écran (proposé : « SA VRAIE COURSE, POSÉE SUR LA MÊME ROUTE », en petit). Le studio ne filme que des
   rejeux : la voiture fantôme est à fabriquer (demande posée au studio).

## Ce qui a changé par rapport au script

- **Le jeu d'abord** (Sacha, 6/12 : « il faut qu'on montre le jeu, des visuels », « pas trop de générations 3D ») : tous les plans sont de vraies parties
  filmées ; le clavier pixel devient une touche FREIN en coin qui s'allume, le juge devient un tampon BOT qui s'abat sur la course.
- **Les cent morts** (idée forte du script, sans place dans le tableau) ferment le chapitre : 10 s, de 3:10 à 3:20. Les 4 premiers crashs en plein écran,
  un par temps, puis la caméra recule sur 4 × 4 et 10 × 10. Une fin qui monte, et qui prépare le chapitre 6 (l'expert qui ne meurt presque plus).
- **Le fantôme de Sacha** est dans la galère 3, juste après « ET AUSSI LÉO » : il dit pourquoi le juge les reconnaît.
- **La mine** se tourne en course naturelle (voie recommandée par le studio) : le casting a trouvé `machine` qui meurt de lui-même au palier 30 dans
  le S d'une grotte (6000925 route 8, 6000037 route 9) et joue `frein-60` sur les mêmes graines ; à défaut, l'épreuve 7 000 645 avec ses `ecritures`.
- Décision de Sacha du 6/12 (« de l'art et de la beauté ») : les crashs seront filmés comme au cinéma (ralenti d'un temps avant l'impact, silence).

## La galère 1 se tourne hors du vrai jeu

Les bots de l'époque vivent dans `ml/train/train.html` (la copie du jeu de juillet, avec son mode entraînement : `?train=1`, 24 voitures). Vu le 6/12 dans le volet du navigateur :
la meute de 24 roule dans un ciel rose avec la planète, l'image tient. Le champion du run de 300 générations est `git show 5799d5bb1:ml/train/results/champion.json`
(le `results/champion.json` actuel est celui du 20/10 au soir, `7029ca1ed`, graine 1101, 150 générations). À faire : un petit tournage image par image de `train.html` (pas de
studio pour lui), exactitude contrôlée contre `ml/train/sim-train.js` / `check-course.js` sans écran.

## Réglages utilisés

En attendant `REGLAGES-PRETS` et `CHARTE-PRETE` : 1920 × 1080, 60 i/s ; police Press Start 2P du jeu (`VERSION PRINCIPALE/assets/fonts/pressstart2p.woff2` ; ses majuscules
accentuées sortent trop petites, les accents sont donc posés en pixels par `texte()`) ; palette provisoire rose #ff3ea5, violet #8a3bff, cyan #9fe8ff, or #ffd75e, rouge #ff2b2b,
fond #0a0818 ; marge du texte 96 px, positions sur une grille de 8 px.

## Demandes posées

`$VIDEO_LABO/demandes/ch5-pour-casting.md` (la mine ; cent crashs ; vignettes du juge ; la course de Léo et le témoin sur 6000740), `ch5-pour-studio.md` (la mine, cent petits films, train.html, les fantômes transposés), `ch5-pour-charte-son.md` (carte des temps, cartons, sons).

## Journal

| quand | quoi |
|---|---|
| 6/12 | Chiffres vérifiés, découpage, données du fantôme, demandes, animatique. |
| 6/12 nuit | Trois points tranchés prudemment, grille des cent morts au rythme des crashs (√n, écran plein), soumission v1 à la session chef. |
| 6/12 | « Le jeu d'abord » : découpage refait (17 plans), fantôme transposé sur 6000740 (alignement dans le temps, données vérifiées), animatique sur vraies captures, cent morts : 4 en plein écran puis 4 × 4 et 10 × 10 ; réponses du casting et du studio intégrées. |
