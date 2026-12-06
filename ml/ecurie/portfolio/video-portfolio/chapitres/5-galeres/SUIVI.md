# Chapitre 5 — Les galères : le suivi

Session `ch5`, branche `claude/video-ch5-galeres-03101b` (partie de `video-portfolio`). Labo : `$VIDEO_LABO/ch5/`. Commencé le 6/12/2026.

## Où on en est

| étape | état |
|---|---|
| chiffres vérifiés dans les données | **fait** (tableau ci-dessous ; deux points à trancher par Sacha) |
| découpage à l'image près | **fait** : `DECOUPAGE.md` (fabriqué par `faire-decoupage.js` depuis `decoupage.js`), 20 plans, 3 300 images, grille 128 BPM, **phase provisoire 0** |
| graphismes : cartons, titre, clavier, compteurs, juge et loupe, fantôme, grille des cent morts | **esquisse animée** dans `animatique/dessins.js` (image par image, sans état : le même code servira au rendu) |
| animatique | **faite, montrée à Sacha le 6/12** (page privée « Galères animatique ») ; en local : `sh faire-animatique.sh` → `$VIDEO_LABO/ch5/animatique/` (servir le dossier, ouvrir `index.html` ; `planche([images])` dans la console pour une mosaïque) |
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
| le vol de Sacha à 75 m, 3 figures / le vol du bot à 5 m | oui | `donnees/fantome.json` : Sacha, `cashcar-parties-2026-11-23-2020.json` partie 1, vol posé à 18,52 s ; témoin, graine 6000259, vol posé à 182,65 s |
| 100 MORTS | à faire vrai | 100 crashs réels demandés au casting |

### À trancher par Sacha

1. **« Les voitures de septembre » : ce sont celles d'octobre.** En septembre, les runs vont jusqu'à 50 générations (`run-seed*.json`, `multi-2026-09-*`). Le run de 300 générations
   et son « 0 figure » datent du **20 octobre** (`5799d5bb1`), toujours dans la copie du jeu (`ml/train/train.html`). Le texte « 300 GÉNÉRATIONS · FIGURES : 0 » est juste ;
   je mets « OCT. 2026 » en petit sur la meute (ou rien, si Sacha préfère).
2. **« LE FREIN N'EXISTAIT PAS »** : la touche existait (le bot a les touches d'un joueur) ; c'est son **cerveau** qui ne demandait jamais le frein (`ml/evolution/modele.js` l. 47 :
   « ni saut, ni figure, ni raccourci cherché, ni drift, ni frein »). Le clavier pixel le montre bien (touche présente, grise). Je garde le texte du script ; une variante plus exacte : « IL NE FREINAIT JAMAIS ».
3. **Le fantôme de Sacha ne peut pas être un rejeu.** Les parties des joueurs (`ml/bot/etalon/`, format `cashcar-jeurec-1`) sont des **relevés à 10 par seconde** (position par
   rapport à la route, hauteur, vitesse, pouce), **sans graine ni touches** (`code/moteur/enregistreur-jeu.js`) : le jeu ne peut pas les rejouer. Et une graine ne partage que sa
   première route entre deux voitures (constat du casting). Ce que je fais : le fantôme en **traînées de lumière, vue de côté, avec les vraies hauteurs** de Sacha et du bot. Pour un
   fantôme 3D sur la même route, il faudrait que le jeu enregistre la graine et chaque touche d'une partie de joueur (un changement dans `code/`, donc sa décision), puis qu'il rejoue
   quelques parties. Nouvelles parties avec l'enregistreur actuel : même limite. Même chose pour la vignette de Léo (P16).

## Ce qui a changé par rapport au script

- **Les cent morts** (idée forte du script, sans place dans le tableau) ferment le chapitre : 10 s, de 3:10 à 3:20. Une fin qui monte, et qui prépare le chapitre 6 (l'expert qui ne meurt presque plus).
- **Le fantôme de Sacha** est dans la galère 3, juste après « ET AUSSI LÉO » : il dit pourquoi le juge les reconnaît.
- Les trois galères sont donc plus courtes que dans le script (13,1 s, 15 s et 15,9 s au lieu de 18, 20 et 17 s).
- Décision de Sacha du 6/12 (« de l'art et de la beauté ») : les crashs seront filmés comme au cinéma (ralenti d'un temps avant l'impact, silence), les schémas restent pixel et soignés.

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

`$VIDEO_LABO/demandes/ch5-pour-casting.md` (la mine : graines i = 0, 1, 3, 7, 10, 13, 14, 15 où sans frein meurt et avec frein passe, i = 15 préférée ; cent crashs ; vignettes
du juge), `ch5-pour-studio.md` (la mine en épreuve à palier imposé, cent petits films, train.html), `ch5-pour-charte-son.md` (carte des temps, cartons, sons).

## Journal

| quand | quoi |
|---|---|
| 6/12 | Chiffres vérifiés, découpage, données du fantôme, demandes, animatique. |
