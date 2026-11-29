# Un niveau de bot par palier moteur : l'instrument corrigé (28/11/2026)

## La question, dans les mots de Sacha

« je veux juste un niveau de bot par palier de moteur […] c'est a dire qu'ils ne meurt pas ou presque pas a un niveau de palier moteur donner ».
Et pour l'expert : « meme au palier 30 a vitesse max il doit etre tellement bon qu'il ne meurt pas ou tres rarement ».

Pour mesurer un niveau, on pose un pilote à un palier moteur N et on compte s'il y meurt, et à quel rythme. L'épreuve d'avant
(`../experts-palier-30/`) le faisait, avec deux défauts trouvés par son relecteur : la vitesse n'était pas posée (la caisse entrait lente dans
une route dessinée pour bien plus vite et mourait en accélérant), et son témoin ne contrôlait qu'un petit saut de palier. Ce dossier corrige
l'instrument, le contrôle par deux témoins, fait un essai court et prépare le lot complet sans le lancer. Pilote mesuré : c0025 (le témoin du
banc des gènes), seul.

## En une minute

- **L'horloge ne part qu'une fois le palier installé** : au sol, sur une route bâtie pour le palier N, à au moins 85 % de la vitesse de
  croisière que le jeu donne à ce palier. Ce qui meurt avant est compté à part (« mort pendant la montée »).
- **Le palier est tenu** : il ne monte plus tout seul pendant l'épreuve (l'ancienne laissait un palier 7 monter jusqu'à 14).
- **Ce que la correction change** : jusqu'au palier 10, rien de visible : la caisse est déjà assez rapide en entrant (montée de 0 s dans les
  19 épreuves). Au palier 13 : 0 à 1,5 s. Au palier 30 : la montée dure 1,4 à 7,5 s, et 1 épreuve sur 5 y meurt.
- **Les deux témoins passent selon la règle écrite avant**, mais le grand saut passe de justesse : au palier 10, le palier imposé vit
  **62,6 s**, le naturel **32,1 s** (rapport 1,95 ; intervalle 0,99 à 3,32). Le témoin ne sait pas voir un facteur 2, et c'est à peu près
  l'écart lu. *(relecture : l'intervalle 0,99 à 3,32 est un bootstrap sur 8 et 12 courses, trop étroit ; avec un modèle exponentiel
  il va de 0,81 à 5,1. Un test de permutation donne p ≈ 0,025 (un côté) pour « l'imposé vit plus longtemps que le naturel » : le témoin
  passe à la lettre de la règle, mais les données penchent pour une vie imposée **environ deux fois trop longue** au palier 10.)*
- **Essai court** (5 épreuves par palier) : vie moyenne après l'horloge 55 s au palier 5, 21 s au palier 13, 20 s au palier 30.
- **Sacha** meurt environ 0,1 à 0,4 fois par minute aux paliers 1 à 12, et 0,7 à 0,85 fois par minute aux paliers 13 à 20.
- **Le lot complet est prêt, non lancé** (192 courses : 12 paliers × 16 graines).
- **Mise à jour du 29/11 : les deux lots sont joués, lire le § 9.** En bref : le témoin haut passe aux quatre paliers ; c0025 ne meurt « presque
  pas » qu'aux paliers 1 et 3 ; le pilote « machine » tient le rythme de Sacha jusqu'au palier 16 et meurt 1,67 fois par minute au palier 30.

## 1. L'instrument corrigé, en mots simples

`epreuve.js` joue une course de c0025 sur une graine. Copié de l'ancien, avec deux changements.

1. La course part normalement ; rien n'est touché.
2. Une demi-seconde avant le premier portail, l'instrument donne à la caisse le moteur du palier N (crochet du jeu `dbgTremble`, comme avant).
   Le portail bâtit la route suivante pour ce palier.
3. **Nouveau : le palier est tenu.** Ensuite, à chaque image, les pièces de la course sont ramenées au seuil du palier N ; si le palier a
   quand même monté pendant l'image, il est reposé. Dans les 29 épreuves, il n'a jamais eu à être reposé : le palier relu
   après l'horloge vaut N, ni plus ni moins, dans chaque bras.
4. **Nouveau : l'horloge.** Elle part au premier instant où la caisse est au sol, au palier N, sur une route bâtie pour ce palier, à au moins
   85 % de `vPalier(N−1)`, la vitesse de croisière que le jeu donne au palier (`code/gameplay/camera.js:296`, lue dans le jeu : 98,9 m/s au
   palier 5, 110,8 au palier 7, 144,7 au palier 10, 186,3 au palier 13, 438,9 au palier 30 ; seuil 85 % : 373,1 m/s au palier 30).
   On compare la vitesse du moteur, sans le ×2 passager du pouvoir de vitesse.
5. Avant l'horloge, c'est la **montée**. Une mort là est notée « montée » (ou « transition » si elle arrive entre l'imposition et la route
   neuve), avec son délai. Après l'horloge, on compte le **temps tenu**, 300 s au plus, et la cause de la mort.
6. Seconde chance refusée. Toutes les 2 s, l'instrument lit et écrit au journal : palier, pièces, vitesse, vitesse de croisière du palier,
   élan, nitro, carte, palier de construction de la route ; à chaque route neuve, le rayon des virages ; à la mort, les 3 dernières secondes.

**Pourquoi 85 % de `vPalier`, et pas 85 % de « `vPalier` × élan ».** Le jeu dessine la longueur de ses routes pour `vPalier × élan`, l'élan
allant de 1,8 au palier 1 à 1 au palier 26 (`code/gameplay/route-sans-haut.js:100`). Mais sur les courses naturelles relues par l'ancien relecteur, c0025 roule au
sol à 0,9 à 1,5 × `vPalier` (médianes par palier et par course, paliers 1 à 11) : 85 % de `vPalier × élan` aurait été hors de sa portée naturelle aux
petits paliers (151 m/s au palier 7, où il roule à 130-150), et l'horloge ne serait jamais partie. Aux paliers 26 à 30 les deux définitions
sont la même (élan 1). Le seuil retenu est atteint par c0025 naturel à tous les paliers où on l'a vu rouler.

**Poser la vitesse elle-même** (écrire la vitesse de la caisse) : non retenu. Le code le permettrait (une variable), mais l'élan accumulé et
le FLOW, qui règlent la vitesse de croisière, resteraient ceux de l'entrée : la caisse ralentirait aussitôt. Attendre que le jeu y mène la
caisse n'écrit rien de plus dans le jeu.

**Monter par marches** (+3 paliers à chaque portail) : non retenu. Au premier portail c0025 est au palier 4 à 6 (20 épreuves lues : 4 ×10,
5 ×9, 6 ×1 ; *relecture : ce sont 8 graines distinctes, rejouées à chaque palier : palier 4 pour 4 graines, 5 pour 3, 6 pour 1*). Pour arriver au palier 30 par marches, il doit traverser 8 routes entières de paliers intermédiaires, environ 230 s de route
d'après les durées du code (`marches.js`, `sorties/marches.txt`). Avec une vie moyenne de 78 s (la meilleure mesurée ici) il n'en sort
vivant qu'une fois sur 19 ; avec 32 s (le naturel au palier 10), une fois sur 1 300. Pour le palier 16 : 1 sur 4 à 1 sur 29. Le lot
coûterait 4 à 1 300 fois plus de courses, et les courses arrivées au bout seraient les plus chanceuses (un tri). En face, le saut unique ne
perd que la montée : 0 s jusqu'au palier 10, 1,4 à 7,5 s au palier 30, 1 mort sur 5 épreuves au palier 30.

**Une graine morte avant le premier portail** est morte dans tous les bras : avant l'imposition, rien n'est écrit dans le jeu et la course
est la même. `jouer.js` en déduit la ligne sans rejouer (11 lignes déduites ici). Preuve de déterminisme : les 12 courses naturelles rejouées
ont exactement les empreintes du banc des gènes (12 sur 12). *(relecture : faux tel quel. 7 sur 12 ont les mêmes empreintes ; les 5 autres
ont pris une seconde chance au banc, refusée ici, et divergent après leur première mort, qui a la même cause 5 fois sur 5. Les mêmes
graines imposées à des paliers différents ont aussi le même palier et la même heure à l'imposition, et la course de mise au point
7000043 au palier 30, rejouée par le relecteur avec l'instrument final, redonne exactement la même course.)*

## 2. Les deux témoins (règles et puissance écrites avant, `prediction.md`)

### 2.1 Le grand saut : palier 10

- **Naturel** : 12 graines du banc, choisies sans regarder leur fin (les courses du témoin qui finissent au palier 10 ou plus, une sur trois
  dans l'ordre des graines). Seconde chance refusée. Toutes les 12 atteignent le palier 10, à 141 à 209 s de course, sur la 3e ou 4e route
  (bâtie au palier 7 à 9). Ensuite elles montent de 0 à 3 paliers avant de mourir.
- **Imposé** : palier 10, graines neuves 7000000 + 43 × i, i = 0 à 11. 4 meurent avant le premier portail ; 8 épreuves. Saut : du
  palier 4-6 au palier 10.

| | palier 10 imposé et tenu | palier 10 naturel |
|---|---|---|
| courses comptées | 8 | 12 |
| morts pendant la montée | 0 sur 8 (montée de 0 s dans les 8) | — |
| vie moyenne après l'horloge | **62,6 s** (31,8 à 145) | **32,1 s** (18,4 à 62,1) |
| médiane | 51,5 s | 23,6 s |
| morts par minute | 0,96 (0,41 à 1,89) | 1,87 (0,97 à 3,27) |
| temps (s) | 12,4 ; 100,9 ; 54,5 ; 42,0 ; 48,5 ; 10,9 ; 108,0 ; 123,8 | 27,0 ; 17,0 ; 20,1 ; 42,5 ; 73,5 ; 19,8 ; 34,3 ; 18,7 ; 4,2 ; 18,7 ; 63,9 ; 45,1 |

**Rapport 1,95** (bootstrap 0,99 à 3,32). La règle écrite avant (entre 0,4 et 2,5, au moins 6 courses par bras) : **le témoin passe**.
Ce que ce verdict vaut : `puissance.js` montre que le témoin passe 2 fois sur 3 quand l'instrument se trompe d'un facteur 2. Le rapport lu est
de cet ordre. Le témoin exclut une erreur d'un facteur 3,3 ou plus (vers le haut) et ne voit rien de plus fin. *(relecture : trop fort. Le
bootstrap sur si peu de courses est trop étroit ; avec des vies exponentielles l'intervalle exact du rapport va de 0,81 à 5,1. Rien n'exclut
un facteur 3 à 5. Test de permutation des 20 vies : p ≈ 0,025 (un côté) ; Mann-Whitney U = 66 sur 96.)* L'imposé vit plus longtemps
que le naturel : l'instrument pourrait **surestimer la vie d'un facteur jusqu'à 3** au palier 10. Ce qui sépare les deux bras, sans que
l'on sache lequel compte : le naturel est à la 3e ou 4e route (plus de pièces, nuit à partir du 3e portail), sur une route bâtie pour un
palier plus bas, et il continue de monter ; l'imposé est sur la 2e route, bâtie au palier 10, tenu à 10.

Mon penchant écrit avant (rapport entre 0,6 et 1,5) était faux.

### 2.2 Le petit saut : palier 7

Palier 7 imposé et tenu, graines i = 1 à 8 : 2 mortes avant le portail, 6 épreuves, 0 mort pendant la montée (montée de 0 s dans les 6).
Vie moyenne **78,2 s** (35,9 à 213,1), médiane 101,7 s ; temps 105,2 ; 98,3 ; 2,5 ; 13,2 ; 110,9 ; 139,2 s. Référence naturelle (ancienne
étude, banc) : environ 65 s (52 à 82). Règle (26 à 162 s, au moins 6 courses) : **le témoin passe**. L'ancienne épreuve, sans palier tenu ni
horloge, donnait 72,0 s au même palier.

## 3. L'essai court

Paliers 5, 13, 30 ; graines i = 0 à 7 (*relecture : la graine i = 6 est bien là, déduite : morte avant le portail au palier 10*) (les deux premières courses du palier 30 étaient la mise au point, l'instrument n'a pas
changé depuis). 24 lignes : 9 mortes avant le portail (3 graines × 3 paliers), 15 épreuves.

| palier | épreuves | mortes en montée | montée (s) | vie moyenne après l'horloge | morts par minute | temps (s) | causes |
|---|---|---|---|---|---|---|---|
| 5 | 5 | 0 | 0 partout | **54,9 s** (23,5 à 169) | 1,09 (0,35 à 2,55) | 50,2 ; 23,5 ; 11,1 ; 89,7 ; 100,1 | vide 2, pic, eau, tour |
| 13 | 5 | 0 | 0 ; 0 ; 0 ; 1,5 ; 1,0 | **21,2 s** (9,1 à 65,3) | 2,83 (0,92 à 6,6) | 23,7 ; 25,3 ; 11,8 ; 12,5 ; 32,8 | tour 2, air 2, pic |
| 30 | 5 | **1** (air, à 7,7 s) | 7,3 ; 1,4 ; 7,5 ; 2,1 | **19,9 s** (7,8 à 72,9), 4 courses | 3,02 (0,82 à 7,7) | 12,1 ; 30,2 ; 9,5 ; 27,8 | air 2, tour, pic |

Au palier 30, la caisse entre dans la route à 134 à 216 m/s et franchit le seuil de 373 m/s à 374 à 523 m/s. Ensuite elle ne tient pas cette
vitesse : au sol, la médiane lue après l'horloge est 0,63 à 0,69 × `vPalier` (278 à 304 m/s), contre 0,96 à 1,35 au palier 10.
*(relecture : trop mince pour une conclusion. Après l'horloge, au palier 30, la caisse est en vol dans 43 à 96 % des relevés ; les médianes
au sol reposent sur 1, 4, 13 et 2 relevés et valent 0,69 ; 0,63 ; 0,62 ; 1,16 (la 4e course, 7000301, sort de la plage annoncée).)*
Comptée depuis l'entrée dans la route, la vie au palier 30 vaut 21,1 s en moyenne (5 courses) ; l'ancienne épreuve donnait 14,6 s (10 courses).
Avec 4 ou 5 courses par palier, les intervalles vont du simple au triple ou plus : seuls les ordres de grandeur comptent.

## 4. La référence humaine : à quel rythme Sacha meurt-il à chaque palier ?

`humain.js` (aucune course jouée) lit les 16 parties de Sacha : 10 des 23 et 24/11 (`ml/bot/etalon/`, ses 3 fichiers) et 6 du 28/11
(`../echelle-de-bots/parties-28-11/`). Comptées par `partiesJoueurs` de `ml/bot/mesures.js` (3 doublons écartés, 2 secondes chances recollées,
1 morceau de moins de 10 s écarté). Le palier à chaque instant vient des événements `piece` et de `palierDe` ; après une seconde chance, le
jeu retire un palier et les pièces repartent du seuil (le recalcul retombe sur les pièces finales de chaque partie, 16 sur 16 ; *relecture : pour les 2 parties avec seconde chance c'était vrai
par construction, humain.js déduisant le départ des pièces finales ; recompté autrement par le relecteur (départ = seuil du palier à la mort
moins 1, comme le code du jeu) : 16 sur 16 aussi, et le tableau ci-dessous est retrouvé au chiffre près*). **Une mort
rattrapée par une seconde chance compte comme une mort** (2 sur 18).

| paliers | minutes jouées | morts | parties qui y passent | morts par minute (95 %) | vie moyenne |
|---|---|---|---|---|---|
| 1-3 | 11,5 | 1 | 16 | 0,09 (0 à 0,48) | 690 s |
| 4-6 | 10,8 | 4 | 15 | 0,37 (0,10 à 0,95) | 162 s |
| 7-9 | 8,0 | 2 | 11 | 0,25 (0,03 à 0,91) | 239 s |
| 10-12 | 5,4 | 1 | 9 | 0,19 (0 à 1,03) | 324 s |
| 13-15 | 5,4 | 4 | 8 | 0,75 (0,20 à 1,91) | 80 s |
| 16-20 | 3,5 | 3 | 5 | 0,85 (0,17 à 2,47) | 71 s |
| 21-30 | 4,5 | 3 | 2 | 0,67 (0,14 à 1,97) | 89 s |

49 minutes de jeu, 18 morts. Deux parties seulement montent au-delà du palier 20 (jusqu'au 28 et au 22).
En regard (faits, pas de conclusion) : c0025 meurt 1,09 fois par minute au palier 5, 0,77 au palier 7, 0,96 au palier 10, 2,83 au 13,
3,02 au 30.

## 5. Ce qui reste à mesurer : le lot (prêt, non lancé)

Depuis la racine du dépôt :

    node ml/ecurie/etude/niveaux-par-palier/jouer.js --lot

Paliers 1, 3, 5, 7, 9, 11, 13, 16, 19, 22, 26, 30 ; graines 7000000 + 43 × i, i = 0 à 15 ; une course à la fois, graine par graine (un lot
coupé reste équilibré entre paliers). Une course déjà dans `courses.jsonl` n'est pas rejouée (*relecture : 32 lignes déjà faites, aux paliers 5, 7, 13
et 30, comptent ; 37 lignes seront déduites des 4 graines connues mortes avant le portail ; 123 courses à jouer au plus*) ; une graine morte avant le portail est déduite. Puis `node ml/ecurie/etude/niveaux-par-palier/analyser.js` (marche sur un
lot incomplet) écrit `resultats.json` et `tableau.txt`.

**Durée estimée** : au plus 123 courses à jouer (192 moins les 24 faites et les déductions des graines déjà connues mortes avant le portail). Mesuré ici : 26 à 177 s de calcul par course (0,4 à 1 s de calcul par seconde de jeu,
avec les autres travaux du Xeon en même temps). Aux paliers 1 et 3 des courses de 300 s tenues sont possibles (non mesuré). Estimation :
**3 à 5 heures**. Environ un tiers des graines meurent avant le premier portail (9 sur 24 ici) : attendre une dizaine d'épreuves par palier.

## 6. Ce que cela ne dit pas

- **Pas un instrument juste à mieux qu'un facteur 3.** Le témoin du grand saut lit un rapport 1,95 et ne sait pas voir un facteur 2. Que le
  palier imposé surestime la vie au palier 10 : possible, non tranché.
  *(relecture : « mieux qu'un facteur 3 » est encore trop optimiste : l'intervalle exact du rapport va jusqu'à 5. Et « possible » est trop
  faible : c'est le résultat le plus probable des 20 courses, avec un écart des deux bras peu compatible avec le hasard seul, p ≈ 0,025.)*
- **Pas un palier « installé » au sens de la croisière.** L'horloge part au premier passage à 85 % de `vPalier` ; au palier 30 c0025 retombe
  ensuite à 63-69 % de `vPalier` au sol. Ce que vaudrait un pilote qui tient cette vitesse : non mesuré.
- **Pas de témoin au-delà du palier 10.** Aucun naturel ne monte au palier 13 ou 30 assez souvent pour en faire un.
- **Pas une partie réelle de fin de jeu** : imposé au premier portail, densité de pièces et nuit d'une 2e route, élan et FLOW de l'entrée.
- **Pas d'autre pilote que c0025**, ni un vrai navigateur (simulateur sans écran, régime allégé, route d'avance coupée).
- **Pas une mesure fine** : 5 épreuves par palier dans l'essai, 8 et 12 dans le témoin.
- **La référence humaine** : un seul joueur, au clavier, 49 minutes ; les tranches hautes reposent sur 2 à 5 parties ; Sacha y est arrivé
  par lui-même (palier qui monte, pas tenu), et la mort finale de chaque partie tombe forcément à son palier le plus haut.
- **Le lot** : non lancé ; aucun chiffre des paliers 1, 3, 9, 11, 16, 19, 22, 26.
- *(relecture)* **Les paliers 1 et 3 du lot sont une DESCENTE** (la caisse est au palier 4 à 6 au portail) : aucune épreuve de l'auteur ne
  l'essayait. Le relecteur a joué 3 courses (`relecteur/`) : le palier tient (relu 1 et 3), l'horloge part à l'entrée, la caisse y entre à
  1,5 à 1,7 × `vPalier` ; le seuil de 85 % n'a pas de borne haute, donc « installé » n'y est pas contrôlé. Une des deux courses au palier 1
  quitte la route 0,5 s après l'entrée et meurt en vol 11,8 s plus tard ; l'autre roule ensuite à 0,9 à 1,7 × `vPalier`, comme au naturel.
  Effet de la descente ou hasard de la graine : non tranché sur 2 courses.

## 7. Les fichiers

| fichier | ce que c'est |
|---|---|
| `epreuve.js` | l'instrument corrigé : une course, une ligne JSON avec son journal |
| `jouer.js` | le lanceur : `--lot`, `--paliers … --de … --n …`, `--naturel 10 --graines …` ; reprise, déduction, une course à la fois |
| `analyser.js` | les tableaux ; écrit `resultats.json` et `tableau.txt` |
| `courses.jsonl` | une ligne résumée par course (56 lignes : 45 jouées, 11 déduites) |
| `prediction.md` | la prédiction et les règles des témoins, écrites avant les courses des témoins |
| `puissance.js`, `sorties/puissance.txt` | ce que le témoin du grand saut sait voir |
| `marches.js`, `sorties/marches.txt` | ce que coûterait la montée par marches |
| `humain.js`, `sorties/humain.json` | la référence humaine |
| `sorties/` | une sortie complète par course, `courses-lancees.log` (le compte du budget), `chaine.log` |

## 8. Chaque affirmation chiffrée, une par ligne

1. 45 courses lancées en tout, une à la fois (compte : `sorties/courses-lancees.log`), 4 192 s de calcul ; 11 lignes déduites sans course.
2. `vPalier` lu dans le jeu : 98,9 m/s (palier 5), 110,8 (7), 144,7 (10), 186,3 (13), 438,9 (30) ; seuil de l'horloge au palier 30 : 373,1 m/s.
3. L'élan du jeu va de 1,8 (palier 1) à 1 (palier 26 et plus) ; c0025 naturel roule au sol à 0,9 à 1,5 × `vPalier` (médianes par palier et par course, 5 courses naturelles de l'ancienne étude).
4. Palier relu après l'horloge : égal à N dans tous les bras imposés ; palier reposé 0 fois ; pièces ramenées au seuil de 7 à 652 fois par course.
5. Route d'entrée bâtie au palier imposé : 100 % des épreuves (5, 7, 10, 13, 30).
6. Palier au premier portail avant imposition : 4 (10 fois), 5 (9 fois), 6 (1 fois). *(relecture : 8 graines distinctes : 4 pour 4, 5 pour 3, 6 pour 1)*
7. Montée : 0 s dans les 19 épreuves aux paliers 5, 7 et 10 ; 0 à 1,45 s au palier 13 ; 1,35 ; 2,1 ; 7,25 ; 7,49 s au palier 30 ; 1 mort en montée sur 5 épreuves au palier 30 (air, 7,7 s après l'entrée).
8. Naturel palier 10 : 12 sur 12 atteignent le palier 10, à 141 à 209 s ; empreintes identiques au banc 12 sur 12 (*relecture : 7 sur 12 ; les 5 autres divergent après une seconde chance prise au banc et refusée ici, même première cause de mort 5 sur 5*) ; paliers gagnés ensuite 0 à 3.
9. Naturel palier 10 : vie moyenne 32,1 s (18,4 à 62,1), médiane 23,6 s, 1,87 morts par minute (0,97 à 3,27).
10. Imposé palier 10 : 12 graines, 4 mortes avant le portail, 8 épreuves, vie moyenne 62,6 s (31,8 à 145), médiane 51,5 s, 0,96 morts par minute (0,41 à 1,89).
11. Rapport imposé / naturel au palier 10 : 1,95 ; bootstrap 0,99 à 3,32 ; règle 0,4 à 2,5 : passe. *(relecture : intervalle exact, vies exponentielles, 0,81 à 5,1 ; permutation p ≈ 0,025 un côté)*
12. Puissance : le témoin passe 93 à 96 % des fois si l'instrument est juste, environ 65 % pour un facteur 2, environ 35 % pour un facteur 3, environ 16 % pour un facteur 4.
13. Imposé palier 7 : 8 graines, 2 mortes avant le portail, 6 épreuves, vie moyenne 78,2 s (35,9 à 213,1), médiane 101,7 s ; règle 26 à 162 s : passe.
14. Palier 5 : 5 épreuves, vie moyenne 54,9 s (23,5 à 169,1), 1,09 morts par minute (0,35 à 2,55).
15. Palier 13 : 5 épreuves, vie moyenne 21,2 s (9,1 à 65,3), 2,83 morts par minute (0,92 à 6,6).
16. Palier 30 : 5 épreuves, 1 morte en montée, 4 tenues, vie moyenne 19,9 s (7,8 à 72,9), 3,02 morts par minute (0,82 à 7,73) ; vie comptée depuis l'entrée : 21,1 s.
17. Palier 30 : vitesse au sol à l'entrée 134 à 216 m/s ; à l'horloge 374 à 523 m/s ; médiane au sol ensuite 0,63 à 0,69 × `vPalier` (*relecture : 0,62 à 1,16, sur 1 à 13 relevés au sol par course ; la caisse est surtout en vol*). Palier 10 : 0,96 à 1,35.
18. Courses mortes avant le premier portail : 9 lignes sur 24 dans l'essai (3 graines sur 8), 4 sur 12 au palier 10.
19. Marches de +3 vers le palier 30 : 8 routes intermédiaires, 230 s ; survie 5,2 % (vie 78 s) ou 0,08 % (vie 32 s). Vers le palier 16 : 25 % ou 3,4 %.
20. Sacha : 16 parties, 49,05 minutes, 18 morts dont 2 rattrapées par une seconde chance.
21. Sacha, morts par minute : 0,09 (1-3), 0,37 (4-6), 0,25 (7-9), 0,19 (10-12), 0,75 (13-15), 0,85 (16-20), 0,67 (21-30) ; parties par tranche 16, 15, 11, 9, 8, 5, 2.
22. Coût : 0,4 à 1 s de calcul par seconde de jeu ; 26 à 177 s par course ; lot estimé à 3 à 5 heures.

## 9. Note de la session principale (29/11/2026, 2 h) : les deux lots sont joués

Écrit par la session principale, après la fin des lots lancés le 28/11 à 22 h 45. Aucun jeton. Les sections 1 à 8 restent telles que l'auteur
et le relecteur les ont laissées.

### 9.1 Ce qui a été joué

- **c0025** (le champion, main « clavier ») : 12 paliers × 16 graines, plus le palier 10 de l'auteur (12 graines). Sur 16 graines, 5 ne donnent
  pas d'épreuve (la caisse meurt avant le premier portail, là où le palier est imposé) : **11 épreuves par palier**. `tableau.txt`.
- **Le pilote « machine »** (le même cerveau, la main sans délai) aux paliers 16, 22, 26 et 30 : 64 épreuves, toutes valides. La règle et les
  paris étaient écrits avant (`prediction-machine.md`). `machine/tableau.txt`, `temoin-haut.js`.
- À côté : le rythme des morts des deux pilotes dans leurs **courses naturelles** (48 courses chacun, essai du handicap,
  `../echelle-de-bots/main-decomposee/vie-par-palier.js`) et celui de **Sacha** (16 parties, § 4).

### 9.2 Le tableau (`niveaux.js`) : morts par minute, entre parenthèses l'intervalle à 95 %

| palier | c0025 à l'épreuve | c0025 au naturel | machine à l'épreuve | machine au naturel | Sacha |
|---|---|---|---|---|---|
| 1 | 0,35 (0,16-0,67) | 0,27 (0,12-0,51) | | 0,09 (0,02-0,27) | 0,09 (0-0,48) |
| 3 | 0,18 (0,07-0,37) | 0,27 | | 0,09 | 0,09 |
| 5 | 0,85 (0,42-1,51) | 0,50 (0,30-0,79) | | 0,03 (0-0,15) | 0,37 (0,10-0,95) |
| 7 | 0,73 (0,37-1,31) | 0,45 (0,19-0,89) | | 0,07 (0,01-0,25) | 0,25 (0,03-0,91) |
| 9 | 1,12 (0,56-2,01) | 0,45 | | 0,07 | 0,25 |
| 10 | 0,96 (0,41-1,89) | 1,05 (0,50-1,93) | | 0,24 (0,09-0,51) | 0,19 (0-1,03) |
| 11 | 0,86 (0,43-1,54) | 1,05 | | 0,24 | 0,19 |
| 13 | 1,67 (0,83-2,99) | 4,8 (1,92-9,9) | | 0,32 (0,14-0,63) | 0,75 (0,20-1,91) |
| 16 | 2,14 (1,07-3,84) | 3,45 (0,39-12,5) | **0,30** (0,16-0,52) | 0,35 (0,17-0,64) | 0,85 (0,17-2,47) |
| 19 | 4,22 (1,93-8) | 3,45 | | 0,35 | 0,85 |
| 22 | 5,26 (2,11-10,8) | (n'y arrive pas) | **0,71** (0,40-1,18) | 0,98 (0,62-1,48) | 0,67 (0,14-1,97) |
| 26 | 2,56 (1,03-5,28) | | **0,80** (0,46-1,30) | 1,00 (0,50-1,79) | 0,67 |
| 30 | 2,39 (1,15-4,39) | | **1,67** (0,95-2,71) | 1,66 (1,04-2,52) | 0,67 |

« Au naturel » se lit par tranche de paliers (1-3, 4-6, 7-9, 10-12, 13-15, 16-20, 21-25, 26-29, 30) ; Sacha par 1-3, 4-6, 7-9, 10-12, 13-15,
16-20 et 21-30. c0025 au naturel n'a que 1,5 minute aux paliers 13-15 et 0,6 minute aux paliers 16-20.

### 9.3 Ce qu'on peut dire

1. **Le témoin haut passe aux quatre paliers.** Rapport épreuve / naturel du pilote machine : 0,87 au palier 16, 0,72 au 22, 0,80 au 26, 1,00 au
   30 ; la règle demandait entre 0,4 et 2,5 avec au moins 6 épreuves (il y en a 16). L'épreuve à palier imposé mesure donc bien le rythme des
   morts à un palier haut, pour ce pilote. Aucune de ses 64 épreuves n'est morte pendant la montée en vitesse.
2. **c0025 ne meurt « presque pas » qu'aux paliers 1 et 3.** Avec le repère « 0,4 mort par minute au plus » (le haut de ce que fait Sacha aux
   paliers 1 à 12 ; **repère choisi après avoir vu les chiffres, à fixer par Sacha**), c0025 passe au palier 3 (0,18), de justesse au palier 1
   (0,35, la borne haute dépasse), et ne passe plus à partir du palier 5 : 0,7 à 1,1 mort par minute aux paliers 5 à 11, soit deux à quatre fois
   le rythme de Sacha ; 1,7 à 2,1 aux paliers 13 et 16 ; 4 à 5 aux paliers 19 et 22. **Par cette lecture, c0025 est un bot de niveau 3.**
   *Ceci corrige ce que la session principale avait écrit le 28/11 au soir sur un compte provisoire (« aussi rarement que Sacha jusqu'au
   palier 9 ») : le compte final au naturel donne déjà 0,50 et 0,45 aux paliers 4 à 9, et l'épreuve 0,73 à 1,12.*
3. **Le pilote machine tient le rythme de Sacha jusqu'au palier 16** (0,30 à l'épreuve ; 0,24 à 0,35 au naturel aux paliers 10 à 20), plus au
   palier 22 (0,71), et **ce n'est pas l'expert** : au palier 30 il meurt 1,67 fois par minute (36 s de vie moyenne, 16 morts en 9,6 minutes).
   Sacha demande « ne meurt pas ou très rarement ».
4. **Mes paris** (`prediction-machine.md` § 5) : les rythmes tombent dans la fourchette aux paliers 16, 22 et 30 ; au palier 26 la valeur brute
   est 0,7999 pour une fourchette de 0,8 à 2 (non tenu, à la lettre). J'attendais 5 à 25 % puis 10 à 30 % d'épreuves mortes pendant la montée
   aux paliers 26 et 30 : il n'y en a eu aucune (0 sur 16) : faux. Le pari d'ensemble (les quatre témoins passent, pas encore l'expert) est tenu.

### 9.4 Ce qui reste incertain

- **À bas palier, l'épreuve donne à c0025 un rythme plus haut que le naturel** : 0,85 contre 0,50 au palier 5, 0,73 et 1,12 contre 0,45 aux
  paliers 7 et 9 (rapports 1,6 à 2,5 ; les intervalles se recouvrent). Aux paliers 10 et 11 les deux se rejoignent (0,96 et 0,86 contre 1,05).
  Une explication possible, **non vérifiée** : au naturel, seules les courses qui ont survécu arrivent aux paliers 7 à 9 (21 courses sur 48), et
  ce sont peut-être celles qui ont tiré les maps les plus faciles ; l'épreuve, elle, pose toutes les graines au palier voulu. Avec le pilote
  machine, qui arrive presque toujours, les deux mesures s'accordent. Tant que ce n'est pas tranché, lire un rythme de c0025 à un facteur 2 près.
- **Le doute du relecteur sur le palier 10** (« l'épreuve fait vivre environ deux fois trop longtemps », 62,6 s contre 32,1 s) : le bras
  « naturel-10 » laisse le palier monter après le 10, vers des paliers où c0025 meurt bien plus vite (1,67 au palier 13) ; l'épreuve le tient
  à 10. Comptés en morts par minute dans la tranche 10 à 12, les 48 courses naturelles donnent 1,05, et l'épreuve 0,96 au palier 10 et 0,86 au
  palier 11. L'écart du relecteur serait donc un effet de définition, pas un défaut de l'instrument. C'est cohérent avec les chiffres, pas prouvé
  (les intervalles vont de 0,4 à 1,9).
- **Paliers 1 et 3** : l'angle mort signalé par le relecteur demeure (la caisse arrive au portail à un palier plus haut, on la redescend, elle
  entre trop vite et rien ne le contrôle). Les deux lignes où c0025 passe sont justement celles-là : à relire avec ce défaut en tête.
- **11 épreuves par palier** pour c0025 : chaque rythme est connu à un facteur 2 environ. Aux paliers 19 à 30, 1 à 4 épreuves sur 11 meurent
  pendant la montée en vitesse (19 : 2 ; 22 : 4 ; 26 : 4 ; 30 : 1) et ne sont pas dans le rythme « après l'horloge ».
- Un seul cerveau a été mesuré, avec deux mains. Rien ici ne dit ce que vaudrait un autre pilote.

### 9.5 Ce que cela change pour la suite

- La mesure d'un niveau existe et elle est contrôlée en haut : « morts par minute au palier N, palier tenu ».
- Avec la main humaine, il n'y a aujourd'hui **aucun bot au-dessus du niveau 3** par cette lecture. Les niveaux 5 à 20 « réalistes » sont à construire.
- Où ces pilotes meurent (`../echelle-de-bots/main-decomposee/morts-par-map.js`) : au palier 30, 19 des 22 morts naturelles du pilote machine sont
  dans la grotte et le canyon. L'autopsie est dans `../murs-des-maps-fermees/`.

### 9.6 Les commandes

- `node ml/ecurie/etude/niveaux-par-palier/analyser.js` et `analyser.js --dossier machine` : les deux tableaux.
- `node ml/ecurie/etude/niveaux-par-palier/temoin-haut.js` : la règle du témoin haut et les paris.
- `node ml/ecurie/etude/niveaux-par-palier/niveaux.js` : le tableau du § 9.2 (`niveaux.json`).
