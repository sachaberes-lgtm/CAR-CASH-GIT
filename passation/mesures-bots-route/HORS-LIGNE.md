# LES BOTS ET LA ROUTE COMMUNE — MESURES HORS LIGNE, AVANT / APRÈS (16/12/2026)

Sacha : « les bots s'envolent tous dans l'espace ». La correction « la même route pour tous » (branche `bots-survivant-envol`, commit `321e2ad34`, v1781 :
`MULTI.routeVierge` / `MULTI.routeRend` dans `code/multi/multi-coeur.js`, `RU.muet` dans `code/gameplay/route-uniques.js`) contre le jeu d'avant
(worktree `bots-survivant-avant`, commit `b5f305591`, v1780). Tout est mesuré **sans navigateur** : le vrai jeu sans écran dans node (`ml/reel/jeu-reel.js`).
Les séries en vrai Chrome sont faites par une autre session. Rien n'est committé, poussé ni publié ; aucun fichier du jeu n'est modifié.

## En bref

- **Après la correction, la route de la salle est retrouvée PARTOUT** : pour les 5 fichiers de courses et toutes les zones mesurées (0 à 4), « après × sale »
  donne exactement les mêmes chiffres, à l'octet près, qu'« après × propre » et qu'« avant × propre » (comparaison des JSON entiers : zones, classes, fichiers).
- **Avant la correction, un appareil qui a déjà joué** bâtit une autre route sur **toutes les zones d'espace, de grotte et de Jade** (13 zones sur 23 mesurées) :
  0 à 15,5 % des poses au sol sur la route, |hauteur| médiane 259 à 1 333 m — sauf Jade derrière la zone 1 de grotte des deux fichiers nuages palier 1 et 2 (60,1 % et 61,3 %, médiane 0 m : une autre Jade, assez proche au début). Les zones nuages, canyon et ville (non-Jade) étaient déjà bonnes.
- Repère retrouvé : `espace-530303.json` zone 0, avant × sale → `042c3b620beb` ≠ fichier, **15,5 %** ; après × sale → `8368ca8954ed` = fichier, **95 %**.
- Tests : tout ce qui touche la route commune ou le départ est vert, sauf deux rouges **déjà rouges sur le jeu d'avant**, avec les mêmes chiffres.
- Vérification de la mémoire du solo (`outils/multi/verif-route-vierge.cjs`) : **5/5 ✔**.

## 1. Les courses enregistrées contre la route bâtie

### Les commandes (16/12/2026, 14:36 → 14:52, une passe à la fois, `nice -n 10`)

Pour chaque fichier `F` parmi `espace-530303`, `nuages-510101`, `nuages-510101-p2`, `nuages-510101-p3`, `ville-520202` :

```bash
cd ~/cash-car/bots-survivant-avant && nice -n 10 node outils/multi/mesure-traces-route.cjs --memoire=propre --zones=4 --fichiers=F.json --json=…/avant-propre-F.json
cd ~/cash-car/bots-survivant-avant && nice -n 10 node outils/multi/mesure-traces-route.cjs --memoire=sale   --zones=4 --fichiers=F.json --json=…/avant-sale-F.json
cd ~/cash-car/bots-survivant-envol && nice -n 10 node outils/multi/mesure-traces-route.cjs --memoire=propre --zones=4 --fichiers=F.json --json=…/apres-propre-F.json
cd ~/cash-car/bots-survivant-envol && nice -n 10 node outils/multi/mesure-traces-route.cjs --memoire=sale   --zones=4 --fichiers=F.json --json=…/apres-sale-F.json
```

L'outil est le même dans les deux worktrees (`diff` vide). Les 20 passes ont fini avec le code 0, en 18 à 79 s chacune. Jeu d'avant : `cashcar-v1780` ; corrigé : `cashcar-v1781`.
Les sorties brutes (`.log` et `.json`) sont copiées dans le dossier de notes partagé de la session (`side-session-notes/…/mesures-hors-ligne/`).

La mémoire « sale » est la même dans les deux jeux : sac posé `cb14b185` → après la partie solo d'espace `ddddde0a` → après la grotte `c6a48bd1`
(mémoire au chargement : `4fba9465`), dans les 10 passes sales.

### Comment lire les tableaux

Chaque case : `signature de la piste` · comparaison · % des poses au sol sur la route (|haut| ≤ 3 m et dans la largeur) · |hauteur| médiane des poses au sol.
Zone 0 : comparée à la signature écrite dans le fichier (`piste.sha`). Zones suivantes : le fichier n'en donne pas ; comparée à celle d'« après × propre »
(la route bâtie dans les conditions de l'enregistrement, qui est aussi celle d'« avant × propre »).

#### `espace-530303.json` — graine 530303, espace, palier 1, 40 courses, piste du fichier `8368ca8954ed`

| zone | carte | avant × propre | avant × sale | après × propre | après × sale |
|---|---|---|---|---|---|
| 0 | espace | `8368ca8954ed` = fichier · 95 % · 0 m | `042c3b620beb` ≠ fichier · 15,5 % · 259,2 m | `8368ca8954ed` = fichier · 95 % · 0 m | `8368ca8954ed` = fichier · 95 % · 0 m |
| 1 | nuages | `14eaf1b34c35` = propre · 90,4 % · 0 m | `14eaf1b34c35` = propre · 90,4 % · 0 m | `14eaf1b34c35` = propre · 90,4 % · 0 m | `14eaf1b34c35` = propre · 90,4 % · 0 m |
| 2 | espace | `22db13cb2565` = propre · 87,5 % · 0 m | `38025f93a0c9` ≠ propre · 0 % · 1333,2 m | `22db13cb2565` = propre · 87,5 % · 0 m | `22db13cb2565` = propre · 87,5 % · 0 m |
| 3 | ville | `fb40eae3c12e` = propre · 85 % · 0 m | `fb40eae3c12e` = propre · 85 % · 0 m | `fb40eae3c12e` = propre · 85 % · 0 m | `fb40eae3c12e` = propre · 85 % · 0 m |
| 4 | jade | `3442b65ab5d8` = propre · 73,9 % · 0 m | `9295cc92074d` ≠ propre · 0,2 % · 388,9 m | `3442b65ab5d8` = propre · 73,9 % · 0 m | `3442b65ab5d8` = propre · 73,9 % · 0 m |

*Par classe, avant × sale → après × sale (au sol : |hauteur| médiane, p95, % > 3 m, % > 10 m, % hors largeur ; vol : part des poses, hauteur max)*

| classe | poses | méd (m) | p95 (m) | > 3 m (%) | > 10 m (%) | hors largeur (%) | vol (% poses) | vol max (m) |
|---|---|---|---|---|---|---|---|---|
| E | 4829 → 5014 | 122,2 → **0** | 1335,2 → **0** | 64,4 → **2,7** | 63,4 → **0** | 59,8 → **0** | 26,7 → **26,6** | 162,8 → **162,8** |
| D | 18284 → 19685 | 222,7 → **0** | 1578,4 → **0,1** | 66,3 → **4,4** | 64,6 → **0** | 60,8 → **0** | 22,1 → **23,1** | 533,8 → **187,3** |
| C | 13475 → 14454 | 219,1 → **0** | 1809 → **5,2** | 73,3 → **18,2** | 62,4 → **0** | 59 → **0** | 24,3 → **25,1** | 470,6 → **470,6** |
| B | 15031 → 16046 | 264,8 → **0** | 1931,6 → **5,2** | 70,6 → **16,5** | 67,4 → **0** | 63,4 → **0** | 21,3 → **21,9** | 476,7 → **191,5** |
| A | 11439 → 11916 | 228,4 → **0** | 1866,8 → **0** | 65,2 → **0,1** | 64,5 → **0** | 61,5 → **0** | 7,4 → **7,4** | 472,5 → **720,7** |

*Lus dans le fichier seul (identiques dans les quatre cas) : arrêts et fins par classe*

| classe | courses | durée médiane (s) | arrêts (durée totale) | vols ≥ 2,5 s | fins |
|---|---|---|---|---|---|
| E | 8 | 47,4 | 0 (0 s) | 13 | air 8 |
| D | 11 | 196,0 | 0 (0 s) | 75 | air 6, vide 1, tour 3, paroi 1 |
| C | 7 | 216,8 | 0 (0 s) | 63 | air 1, tour 4, vide 2 |
| B | 7 | 218,1 | 0 (0 s) | 55 | tour 5, paroi 1, air 1 |
| A | 7 | 159,0 | 0 (0 s) | 17 | tour 4, vide 2, air 1 |

#### `nuages-510101.json` — graine 510101, nuages, palier 1, 49 courses, piste du fichier `5d9fc9e44d55`

| zone | carte | avant × propre | avant × sale | après × propre | après × sale |
|---|---|---|---|---|---|
| 0 | nuages | `5d9fc9e44d55` = fichier · 97 % · 0 m | `5d9fc9e44d55` = fichier · 97 % · 0 m | `5d9fc9e44d55` = fichier · 97 % · 0 m | `5d9fc9e44d55` = fichier · 97 % · 0 m |
| 1 | grotte | `f68f7fa509ee` = propre · 97,3 % · 0 m | `2d95dfa5bca0` ≠ propre · 1,9 % · 399 m | `f68f7fa509ee` = propre · 97,3 % · 0 m | `f68f7fa509ee` = propre · 97,3 % · 0 m |
| 2 | jade | `856bc973ae4f` = propre · 92,2 % · 0 m | `fffb64dafc90` ≠ propre · 60,1 % · 0 m | `856bc973ae4f` = propre · 92,2 % · 0 m | `856bc973ae4f` = propre · 92,2 % · 0 m |
| 3 | canyon | `2f472fd9f4d3` = propre · 99,7 % · 0 m | `2f472fd9f4d3` = propre · 99,7 % · 0 m | `2f472fd9f4d3` = propre · 99,7 % · 0 m | `2f472fd9f4d3` = propre · 99,7 % · 0 m |
| 4 | grotte | `e637ae8c0634` = propre · 83,4 % · 0 m | `84cc1f4f1c0e` ≠ propre · 3,7 % · 358,7 m | `e637ae8c0634` = propre · 83,4 % · 0 m | `e637ae8c0634` = propre · 83,4 % · 0 m |

*Par classe, avant × sale → après × sale (au sol : |hauteur| médiane, p95, % > 3 m, % > 10 m, % hors largeur ; vol : part des poses, hauteur max)*

| classe | poses | méd (m) | p95 (m) | > 3 m (%) | > 10 m (%) | hors largeur (%) | vol (% poses) | vol max (m) |
|---|---|---|---|---|---|---|---|---|
| E | 7556 → 7556 | 0 → **0** | 527,6 → **5,2** | 35,1 → **7,2** | 29,2 → **0** | 29,2 → **0** | 28,7 → **28,7** | 162,6 → **162,6** |
| D | 13001 → 13001 | 0 → **0** | 736,6 → **0** | 46,4 → **3,3** | 43,3 → **0** | 43 → **0** | 18,5 → **18,5** | 125,3 → **150,9** |
| C | 13257 → 13257 | 4,4 → **0** | 749,5 → **5,2** | 50,3 → **7** | 44,8 → **0** | 43,2 → **0** | 16,1 → **16,1** | 93,1 → **93,1** |
| B | 13129 → 13129 | 14,5 → **0** | 754,2 → **5,2** | 54,5 → **9,8** | 50,4 → **0** | 49,3 → **0** | 10,5 → **10,5** | 83,6 → **83,6** |
| A | 17966 → 19148 | 0 → **0** | 657,3 → **0** | 38,2 → **0,6** | 37,1 → **0** | 36,1 → **0** | 2,2 → **3,4** | 97,9 → **97,9** |
| S | 28906 → 30578 | 0 → **0** | 731,2 → **0** | 36,5 → **2,1** | 35,9 → **0** | 34,9 → **0** | 1,2 → **2,7** | 61,1 → **166,7** |

*Lus dans le fichier seul (identiques dans les quatre cas) : arrêts et fins par classe*

| classe | courses | durée médiane (s) | arrêts (durée totale) | vols ≥ 2,5 s | fins |
|---|---|---|---|---|---|
| E | 8 | 86,8 | 0 (0 s) | 30 | air 4, roche 4 |
| D | 11 | 125,7 | 0 (0 s) | 33 | roche 4, vide 3, pic 1, paroi 1, air 1, lave 1 |
| C | 7 | 218,0 | 0 (0 s) | 32 | paroi 4, air 1, roche 2 |
| B | 7 | 222,1 | 0 (0 s) | 23 | paroi 4, roche 2, pic 1 |
| A | 7 | 309,5 | 0 (0 s) | 7 | paroi 7 |
| S | 9 | 343,5 | 0 (0 s) | 10 | roche 7, paroi 2 |

#### `nuages-510101-p2.json` — graine 510101, nuages, palier 2, 8 courses, piste du fichier `dc50afa464db`

| zone | carte | avant × propre | avant × sale | après × propre | après × sale |
|---|---|---|---|---|---|
| 0 | nuages | `dc50afa464db` = fichier · 97,9 % · 0 m | `dc50afa464db` = fichier · 97,9 % · 0 m | `dc50afa464db` = fichier · 97,9 % · 0 m | `dc50afa464db` = fichier · 97,9 % · 0 m |
| 1 | grotte | `f32c583babce` = propre · 91,7 % · 0 m | `ca8af3ae439e` ≠ propre · 1 % · 378,9 m | `f32c583babce` = propre · 91,7 % · 0 m | `f32c583babce` = propre · 91,7 % · 0 m |
| 2 | jade | `3254108680dd` = propre · 91,6 % · 0 m | `529d7ff48884` ≠ propre · 61,3 % · 0 m | `3254108680dd` = propre · 91,6 % · 0 m | `3254108680dd` = propre · 91,6 % · 0 m |
| 3 | canyon | `7071bd06e116` = propre · 100 % · 0 m | `7071bd06e116` = propre · 100 % · 0 m | `7071bd06e116` = propre · 100 % · 0 m | `7071bd06e116` = propre · 100 % · 0 m |

*Par classe, avant × sale → après × sale (au sol : |hauteur| médiane, p95, % > 3 m, % > 10 m, % hors largeur ; vol : part des poses, hauteur max)*

| classe | poses | méd (m) | p95 (m) | > 3 m (%) | > 10 m (%) | hors largeur (%) | vol (% poses) | vol max (m) |
|---|---|---|---|---|---|---|---|---|
| B | 5084 → 5084 | 0 → **0** | 686,9 → **5,2** | 44,8 → **14,5** | 38,4 → **0** | 39,6 → **0** | 9,8 → **9,8** | 97,5 → **97,5** |
| A | 8887 → 8887 | 0 → **0** | 847,3 → **0** | 42 → **0,2** | 41,3 → **0** | 40,3 → **0** | 5,2 → **5,2** | 75,5 → **75,5** |

*Lus dans le fichier seul (identiques dans les quatre cas) : arrêts et fins par classe*

| classe | courses | durée médiane (s) | arrêts (durée totale) | vols ≥ 2,5 s | fins |
|---|---|---|---|---|---|
| B | 4 | 163,2 | 0 (0 s) | 8 | pic 2, roche 2 |
| A | 4 | 240,1 | 0 (0 s) | 6 | paroi 2, abandon 2 |

#### `nuages-510101-p3.json` — graine 510101, nuages, palier 3, 8 courses, piste du fichier `d1eddfe76be5`

| zone | carte | avant × propre | avant × sale | après × propre | après × sale |
|---|---|---|---|---|---|
| 0 | nuages | `d1eddfe76be5` = fichier · 96,1 % · 0 m | `d1eddfe76be5` = fichier · 96,1 % · 0 m | `d1eddfe76be5` = fichier · 96,1 % · 0 m | `d1eddfe76be5` = fichier · 96,1 % · 0 m |
| 1 | grotte | `e996f5440044` = propre · 96,3 % · 0 m | `c18221a794f4` ≠ propre · 0,8 % · 386,9 m | `e996f5440044` = propre · 96,3 % · 0 m | `e996f5440044` = propre · 96,3 % · 0 m |
| 2 | jade | `1e09f156316b` = propre · 78,6 % · 0 m | `f3ec5ac548c4` ≠ propre · 1,5 % · 683,3 m | `1e09f156316b` = propre · 78,6 % · 0 m | `1e09f156316b` = propre · 78,6 % · 0 m |
| 3 | canyon | `b19af3329260` = propre · 100 % · 0 m | `b19af3329260` = propre · 100 % · 0 m | `b19af3329260` = propre · 100 % · 0 m | `b19af3329260` = propre · 100 % · 0 m |

*Par classe, avant × sale → après × sale (au sol : |hauteur| médiane, p95, % > 3 m, % > 10 m, % hors largeur ; vol : part des poses, hauteur max)*

| classe | poses | méd (m) | p95 (m) | > 3 m (%) | > 10 m (%) | hors largeur (%) | vol (% poses) | vol max (m) |
|---|---|---|---|---|---|---|---|---|
| B | 6634 → 6642 | 231,8 → **0** | 1004,3 → **5,2** | 60,7 → **16,2** | 58,7 → **0** | 59,7 → **0** | 18,1 → **18** | 153,7 → **197,7** |
| A | 9542 → 9572 | 38,8 → **0** | 1833,9 → **0** | 53,7 → **1** | 51,8 → **0** | 52,3 → **0** | 3,7 → **3,7** | 98,9 → **98,9** |

*Lus dans le fichier seul (identiques dans les quatre cas) : arrêts et fins par classe*

| classe | courses | durée médiane (s) | arrêts (durée totale) | vols ≥ 2,5 s | fins |
|---|---|---|---|---|---|
| B | 4 | 202,2 | 0 (0 s) | 16 | paroi 2, roche 1, air 1 |
| A | 4 | 240,1 | 0 (0 s) | 8 | abandon 4 |

#### `ville-520202.json` — graine 520202, ville, palier 1, 36 courses, piste du fichier `1c1512b359dd`

| zone | carte | avant × propre | avant × sale | après × propre | après × sale |
|---|---|---|---|---|---|
| 0 | ville | `1c1512b359dd` = fichier · 99,9 % · 0 m | `1c1512b359dd` = fichier · 99,9 % · 0 m | `1c1512b359dd` = fichier · 99,9 % · 0 m | `1c1512b359dd` = fichier · 99,9 % · 0 m |
| 1 | jade | `289915abdaa8` = propre · 83,8 % · 0 m | `c4a5aa815069` ≠ propre · 1,6 % · 744,8 m | `289915abdaa8` = propre · 83,8 % · 0 m | `289915abdaa8` = propre · 83,8 % · 0 m |
| 2 | nuages | `f4c357398ca2` = propre · 88,4 % · 0 m | `f4c357398ca2` = propre · 88,4 % · 0 m | `f4c357398ca2` = propre · 88,4 % · 0 m | `f4c357398ca2` = propre · 88,4 % · 0 m |
| 3 | grotte | `88740e25d829` = propre · 83,5 % · 0 m | `f11274e9f4d8` ≠ propre · 2,2 % · 301,9 m | `88740e25d829` = propre · 83,5 % · 0 m | `88740e25d829` = propre · 83,5 % · 0 m |
| 4 | espace | `68fa98e48f70` = propre · 100 % · 0 m | `a5f60aaecca8` ≠ propre · 0 % · 345,8 m | `68fa98e48f70` = propre · 100 % · 0 m | `68fa98e48f70` = propre · 100 % · 0 m |

*Par classe, avant × sale → après × sale (au sol : |hauteur| médiane, p95, % > 3 m, % > 10 m, % hors largeur ; vol : part des poses, hauteur max)*

| classe | poses | méd (m) | p95 (m) | > 3 m (%) | > 10 m (%) | hors largeur (%) | vol (% poses) | vol max (m) |
|---|---|---|---|---|---|---|---|---|
| E | 5393 → 5404 | 0 → **0** | 974,3 → **0** | 26 → **3,6** | 24,7 → **0** | 23,3 → **0** | 29,5 → **29,7** | 539,3 → **133,9** |
| D | 13003 → 13003 | 0 → **0** | 1412,8 → **0** | 36,6 → **2,5** | 35,9 → **0** | 32,7 → **0** | 19,2 → **19,2** | 549 → **202,4** |
| C | 14495 → 14495 | 0 → **0** | 1514,1 → **5,2** | 47,7 → **9,1** | 44,5 → **0** | 41,9 → **0** | 18,6 → **18,6** | 614,8 → **131,5** |
| B | 12340 → 12340 | 0 → **0** | 1507,4 → **5,2** | 44,5 → **20** | 40,5 → **0** | 38,3 → **0** | 15,7 → **15,7** | 536,3 → **112,6** |
| A | 6177 → 6630 | 97,6 → **0** | 1508 → **0** | 58,7 → **0** | 57,9 → **0** | 54,8 → **0** | 10,1 → **10** | 111,4 → **126,3** |

*Lus dans le fichier seul (identiques dans les quatre cas) : arrêts et fins par classe*

| classe | courses | durée médiane (s) | arrêts (durée totale) | vols ≥ 2,5 s | fins |
|---|---|---|---|---|---|
| E | 8 | 37,7 | 0 (0 s) | 27 | vide 2, air 1, tour 5 |
| D | 11 | 128,1 | 0 (0 s) | 35 | air 5, tour 1, roche 1, vide 2, pic 2 |
| C | 7 | 195,8 | 0 (0 s) | 42 | air 1, roche 6 |
| B | 7 | 213,6 | 0 (0 s) | 32 | air 2, roche 5 |
| A | 3 | 300,1 | 0 (0 s) | 17 | abandon 2, vide 1 |

### Ce qu'il faut retenir des tableaux

- Dans les **cinq** fichiers, la colonne « après × sale » est identique à « après × propre » et à « avant × propre » (signatures, %, médianes, et tout le bloc par classe).
- « Avant × sale » ne se trompe que sur les cartes à mémoire (espace, grotte, Jade) ; nuages, canyon et ville gardent leur route. Une zone de nuages ou de ville
  derrière une zone fausse reste juste : la mémoire ne touche que les générateurs de ces trois cartes.
- Par classe, avant × sale : |hauteur| médiane au sol jusqu'à 265 m, p95 de 527 à 1 932 m, 26 à 73 % des poses à plus de 3 m, 23 à 63 % hors largeur.
  Après × sale : médiane 0 m partout, p95 de 0 à 5,2 m, **0 % à plus de 10 m et 0 % hors largeur dans toutes les classes de tous les fichiers**.
- Ce qui reste après la correction (et qui est pareil avec une mémoire propre, donc dans les enregistrements eux-mêmes) : en classes C et B, 7 à 20 % des poses
  « au sol » sont entre 3 et 10 m (p95 5,2 m) ; la part des poses au sol sur la route descend de zone en zone (espace-530303 : 95 → 90 → 87,5 → 85 → 73,9 %).
- Les arrêts : **aucun**, dans aucune classe, dans aucun fichier (moins de 2 m/s pendant 2 s ou plus, après 7 s). Les fins sont lues dans les fichiers seuls :
  elles ne dépendent pas de la route bâtie.

## 2. Les tests

Sur le jeu corrigé (`~/cash-car/bots-survivant-envol`), avec `NODE_PATH=$HOME/cash-car/audit-apple/serveur-multi/node_modules`, une commande à la fois,
`nice -n 10`, de 14:53 à 15:03. Pour chaque rouge, le même test relancé dans `~/cash-car/bots-survivant-avant`.

| commande | jeu corrigé | jeu d'avant | ce qu'il dit de la route commune / du départ |
|---|---|---|---|
| `node serveur-multi/tests/bots-traces.cjs --carte espace --bots 3 --vie 20` | **vert 17/17** | — | piste bâtie `8368ca8954ed` = celle de l'enregistrement |
| `node serveur-multi/tests/bots-traces.cjs --carte nuages --bots 3 --vie 20` | **vert 17/17** | — | `5d9fc9e44d55` = celle de l'enregistrement |
| `node serveur-multi/tests/bots-traces.cjs --carte ville --bots 3 --vie 20` | **vert 17/17** | — | `1c1512b359dd` = celle de l'enregistrement |
| `node serveur-multi/tests/bots-traces.cjs --carte espace --bots 3 --vie 20 --vivants` | **rouge 15/16** | **rouge 15/16** (mêmes chiffres) | piste = celle de l'enregistrement (vert) ; le rouge : « caisse affichée ↔ trace : p95 sous 3 m » — p95 15,19 m (avant : 15,25 m), médiane 1,31 m (avant : 1,28 m) |
| `node serveur-multi/tests/clients-reels.cjs` | **vert 13/13** | — | zone 0 : même piste chez les 4 (dont 1 en régime téléphone), `2bd825` ; zone 1 : même piste à 4 paliers moteur différents |
| `node serveur-multi/tests/regles.cjs` | **vert 9/9** | — | départ, couperet, ABANDONNER, tout rendu à la fin |
| `node serveur-multi/tests/reprise.cjs` | **vert 10/10** | — | dont la coupure pile au lancement (la piste se bâtit) |
| `node serveur-multi/tests/depart-nitro.cjs` | **rouge 5/11** | **rouge 5/11** (mêmes contrôles ratés) | faux départ, chauffe et élan de la nitro : 6 contrôles ratés, les mêmes des deux côtés (« départ « null » », « chauffe vue jusqu'à 0 ») |
| `node serveur-multi/tests/portail-bots.cjs` | **vert 14/14** | — | hors ligne ; fichiers de traces intacts |
| `node serveur-multi/tests/relais.cjs` | **vert 4/4** | — | hors ligne |
| `node serveur-multi/tests/matchmaking.cjs` | **vert 21/21** | — | deux humains au même instant = même course, même graine |
| `node serveur-multi/tests/contrat.cjs` | **vert 22/22** | — | contrat réseau |
| `node code/assembler.cjs --verifier` | **vert** | — | « index.html et les 387 morceaux sont d'accord (14747130 octets) » |
| `bash garde-allege.sh` | **vert** | — | « aucun allègement du rendu ne tient à IS_MOBILE » |

Non lancés : `charge`, `chocs`, `chocs-reels`, `couperet`, `durcir`, `lien-muet`, `moderation`, `pouvoirs`, `pouvoirs-reels`, `publiques` (ne touchent ni la route
ni le départ), `qr` (demande `npm install jsqr`), `tunnel` (demande une adresse publique).

⚠ Pendant les tests, la session Chrome faisait tourner en même temps `outils/multi/mesure-bots-route.cjs` (son serveur, pid 25111, lancé à 14:55, n'est pas
à moi et n'a pas été touché). Les deux rouges sont identiques avant et après : ils ne viennent pas de la correction.

## 3. La mémoire du solo ressort intacte : `outils/multi/verif-route-vierge.cjs`

```bash
cd ~/cash-car/bots-survivant-envol && nice -n 10 node outils/multi/verif-route-vierge.cjs
```

(12 s ; sort avec 0 si les cinq points sont ✔.) Le jeu sans écran n'a pas de localStorage (`sim-env-reel.js` : `getItem` rend `null`) : le test lui en pose
un vrai, en mémoire, rempli du sac de l'appareil (`outils/multi/sac-appareil.json`), et note qui l'écrit. Ce qu'il a vu, dans l'ordre :

- solo d'espace n°1 : 9001 points ; `RU.H.espace.n` = 2 ; `cashcarRU` écrit 2 fois ;
- AVANT la course à plusieurs : `rmSig` `ddddde0a` ; `cashcarRU` `3a55534f` (815 car.) ; `RU.muet` = false ;
- PENDANT la course (graine 530303, espace, palier 1 ; zones 0 → 1 nuages → 2 espace) : piste de la zone 0 `8368ca8954ed` ; `RU.muet` = true ;
  `RU.H.espace.n` (le sac de la course, parti vierge) 1 → 1 → 2 ; `cashcarRU` écrit **0** fois ;
- APRÈS `MULTI.arreter()` : `rmSig` `ddddde0a` (et encore `ddddde0a` 30 images plus tard) ; `cashcarRU` `3a55534f` ; `RU.H.espace.n` = 2 ; `RU.muet` = false ;
- solo d'espace n°2 : 9001 points ; `RU.H.espace.n` 2 → 3 ; dans `cashcarRU` 2 → 3 ;
- avec `?sans=routevierge` : piste de la zone 0 `042c3b620beb` ; `RU.muet` = false ; `cashcarRU` écrit **2 fois pendant la course** (le jeu d'avant écrivait le sac de la course par-dessus celui du solo).

| point | résultat | détail imprimé |
|---|---|---|
| (a) `rmSig()` identique avant la course et après `MULTI.arreter()` | ✔ | `ddddde0a` → `ddddde0a` (30 images plus tard : `ddddde0a`) |
| (b) `localStorage cashcarRU` identique avant et après (2 portails) | ✔ | `3a55534f` avant, pendant (zone 2) et après ; 0 écriture pendant la course |
| (c) pendant la course, piste de la zone 0 = celle du fichier | ✔ | `8368ca8954ed` = `8368ca8954ed` |
| (d) après la course, le solo d'espace bâtit sa route et son sac se remplit | ✔ | espace, 9001 points ; `RU.H.espace.n` 2 → 3 ; `cashcarRU` espace.n 2 → 3 |
| (e) avec `?sans=routevierge`, (c) devient faux | ✔ | `042c3b620beb` ≠ `8368ca8954ed` (la même piste fausse qu'« avant × sale » zone 0) |

**RÉSULTAT : 5/5.**

## 4. Ce qui m'a paru anormal, ou ce que ces mesures ne couvrent pas

1. **Aucune zone où « après × sale » diffère d'« après × propre »** : rien n'indique un trou dans la correction, sur ces 5 fichiers et 23 zones.
2. Les mesures hors ligne passent par `MULTI.horsLigne` (le chemin de l'enregistreur), **sans `MULTI.on`** : la 3e partie de la correction (dans
   `code/maps/ville-entree.js`, l'horloge ne borne plus les reprises du tirage de l'espace quand `MULTI.on`) n'y est pas exercée. Ici l'horloge est celle du
   jeu sans écran : la borne des 50 ms n'a de toute façon pas joué. C'est un point pour les séries en vrai Chrome (appareil lent).
3. Le jeu sans écran tourne avec `prebati=0` : l'annulation d'une piste pré-bâtie avant la photo (`prebAnnule` dans `MULTI.routeVierge`) n'est pas exercée,
   ni la piste du menu.
4. L'en-tête de `mesure-traces-route.cjs` dit « trois parties solo (espace, jade, grotte) » ; le code n'en joue que deux (espace, grotte) — Jade n'est « sale »
   que par le sac posé. Je n'ai pas modifié l'outil (pas bloquant).
5. Le chargement du jeu sans écran imprime à chaque fois les mêmes erreurs (`preambule: document.write is not a function`, `hub : accueil TypeError: undefined
   is not iterable` à `index.html:82444`), dans les deux jeux : bruit du simulateur, sans effet sur les mesures.
6. Dans les enregistrements eux-mêmes (pareil avec mémoire propre, avant comme après) : la part des poses au sol sur la route baisse de zone en zone (jusqu'à
   73,9 % à la zone 4 Jade d'espace-530303), et les classes C et B ont 7 à 20 % de poses « au sol » entre 3 et 10 m. Ça ne vient pas de la route commune.
7. Le nombre de poses mesurées change un peu entre « avant × sale » et « après × sale » (ex. espace D : 18 284 → 19 685) : sur une route fausse, des poses
   n'ont aucune dalle à portée (`dalleProche` < 0) et ne sont pas comptées. La « hauteur de vol maximale » change pour la même raison (elle est mesurée par
   rapport à la dalle la plus proche de la route bâtie).
8. Deux tests rouges, **déjà rouges sur le jeu d'avant avec les mêmes chiffres** : `bots-traces --vivants` (écart affiché ↔ trace, p95 15 m) et
   `depart-nitro` (5/11 : figure du double tap, faux départ, chauffe, élan). À voir à part : ce n'est pas la route.
