# Chapitre 3 — Le défi : le découpage à l'image près

Chapitre 3 de la vidéo portfolio : **1:00 → 1:30, 1 800 images à 60 i/s** (images 0 à 1 799 de ce fichier ; image 0 = 1:00,00 du film).
Session `ch3`, 6/12/2026. **Version 3 : le jeu d'abord** (accordée par la session chef le 6/12, avec corrections : version 3b ci-dessous) (consigne de Sacha : « il faut qu'on montre le jeu, des visuels », « pas trop de
générations 3D »). Tout le chapitre est fait de **vraies parties filmées dans le vrai jeu** par le studio ; le seul graphisme fabriqué est
l'échelle, en **petite surimpression de 3 s** sur le jeu. La version 2 (l'échelle plein écran, la ville du code) est abandonnée.

## La grille : garage-lofi, 82 temps par minute

`garage-lofi` (`boucles-donnees.js` : `bpm 82`, 16 mesures, 46,83 s). Un temps = **43,90 images** ; **30 s = 41 temps tout juste**.
Le temps n°b tombe à l'image **T(b) = arrondi(b × 1800 / 41)** : mesures à 0, 176, 351, 527, 702, 878, 1054, 1229, 1405, 1580, 1756, 1800.
Hypothèse à confirmer par la carte des temps de `charte-son` : le premier temps fort de la boucle à l'image 0 (sinon `DECALAGE` dans
`partition.js`, et tout glisse d'autant).

## Les plans (tous du vrai jeu, sur la route 0 quand il y a plusieurs voitures : constat du casting)

| plan | images | temps | ce qu'on voit (tourné au studio) | texte / surimpression | son du jeu |
|---|---|---|---|---|---|
| **A1** voiture seule | 0 – 350 | b0 – b8 (5,85 s) | Coupe franche sur le temps fort. **Une voiture seule** sur la route de nuit, poursuite latérale basse et lente, **temps ×0,6** (course 0,5 → 4,0 s : le passage groupé du casting). Les **fantômes 1 à 4** (vraies courses de bots à main humaine, même graine, translucides) apparaissent autour d'elle, un par temps : 176, 220, 263, 307. | Titre « 3 · LE DÉFI », images 0 – 59. | Son moteur de la voiture seule. |
| **A2** les fantômes | 351 – 614 | b8 – b14 (4,40 s) | **Drone qui s'élève** derrière elle : **fantômes 5 à 12**, un par croche (351 … 505). Temps ×0,5 (course 4,0 → 6,2 s) : **tout le monde reste au sol** (le décollage de 6,4 s est le moment du chapitre 1). | « DES BOTS QU'ON NE DISTINGUE / PAS D'UN JOUEUR », 395 → 593, **56 px en haut à gauche** (deux lignes, dans le ciel du drone). | Les moteurs, plus bas. |
| **B1** les niveaux | 615 – 1053 | b14 – b24 (7,32 s) | **La meute de bots de niveaux différents sur la même route** (main lente, témoin, champion de la sélection, flèche tenue…), au moment où **ils décollent ensemble et se croisent en l'air**. Travelling latéral à la hauteur des voitures en vol, du plus faible au meilleur, puis **ralenti** au sommet du vol (vitesse 0,35 de T(18) à T(21)) et reprise à pleine vitesse sur l'atterrissage à T(22). | « UN BOT PAR NIVEAU » à T(15), en bas à gauche. **Petite échelle en surimpression** (920 × 517 en bas à droite, **sans cadre**, posée en lumière : seules les marches néon se voient), de T(16) à T(20,5) : les 30 marches se posent en contour, une par triple-croche (713 → 872), « 1 » et « 30 » aux deux bouts, puis elle se défait. | Moteurs, souffle du vol ; ralenti : le son se creuse. |
| **B2** l'expert | 1054 – 1228 | b24 – b28 (2,92 s) | Silence d'une demi-mesure avant (T(23) → T(24), le son du jeu baisse). **Avec le génome de l'expert** : à T(24), l'expert à main de robot passe plein cadre à pleine vitesse (palier 30), caméra au ras de la route qui se fait doubler. **Version de secours** (cette nuit : le génome n'arrivera pas) : la meute repart après l'atterrissage, nitro et cubes de pièces, **et la petite échelle revient** (déjà en contour) : le socle d'or de l'expert s'y allume à T(24). Aucune voiture n'est présentée comme l'expert. | « + UN EXPERT » (or) s'ajoute à T(24). Petite échelle de 1043 à 1217. | Le passage, très fort ; ou l'impact de l'expert. |
| **C1** le jeu | 1229 – 1404 | b28 – b32 (2,93 s) | **Le jeu dans sa beauté** : une voiture qui décolle, ouvre ses ailes et vole de nuit au-dessus de la ville, orbite lente autour d'elle. | « JEU : CODÉ PAR LE COLLECTIF, ASSISTÉ PAR L'IA » à T(28,5). | Vent, moteur. |
| **C2** les bots | 1405 – 1579 | b32 – b36 (2,93 s) | **La meute vue d'en haut** (studio, `plans/ch3-c2c3.json`) : les 8 bots de niveaux différents groupés sur la route 0 juste après leur atterrissage (course 10,4 → 13,3 s : 7 à 8 voitures dans 60 m), drone à 34 → 44 m, leurs traînées néon. | « MACHINE LEARNING : AVEC CLAUDE FABLE » à T(32). | |
| **C3** le raccord | 1580 – 1799 | b36 – b41 (3,66 s) | La caméra du studio (`montee`) monte de 40 à 900 m à la verticale de la meute : la route devient **un trait rose et gris** ; de T(37,5) à T(40,5) l'image tourne d'un quart de tour (au montage) et le trait se couche **à l'horizontale au milieu de l'écran** (dernière image). **Pas de fondu au noir.** Raccord 100 % jeu vers le chapitre 4. | Les textes sortent à T(39). | La musique passe à `apesanteur`. |

Total : 351 + 264 + 439 + 175 + 176 + 175 + 220 = **1 800 images**.

## Les textes (verdict du 6/12)

Tous **en bas à gauche** (marge 96 px ; lignes de base à 948 et 1006 px), **36 px** en Press Start 2P en attendant le composant de la charte.
Les crédits sont sur deux lignes : « JEU : CODÉ PAR LE COLLECTIF, ASSISTÉ PAR L'IA » (T(28,5) → T(39) : 7,7 s) puis « MACHINE LEARNING : AVEC
CLAUDE FABLE » (T(32) → T(39) : 5,1 s).

## Ce que le studio et le casting doivent fournir (demandes posées)

- **A1-A2** (v2, 6/12 6 h 15) : **3 vrais fantômes**, pas 12 : sur aucune course en régime max, 6 bots ne restent entre 5 et 30 m d'une voiture
  sans se recouvrir (casting, `CASTING-ch3-FANTOMES-NON` : rester à moins de 30 m pendant 4 s, c'est moins de 22 km/h d'écart ; les cerveaux
  assez proches roulent à moins de 2 m). Graine 6000740, voiture seule g215-90c6218e, fantômes g215-3b2d7c51, -7c9d26e8, -fa755091 (5-24 m
  d'elle, 8,9 m au moins entre eux), course 12,4 → 18,0 s à ×0,55. Les fantômes apparaissent aux images 176, 220, 263. Plan `plans/ch3-a1a2-v2.json`.
- **B1** (6/12 11 h, v2) : le repli v1 (éventail vu de 180-380 m) est refusé, caisses de 15-23 px. **v2** : 6001147, course 19,4 → 23,4 s (×0,55), main lente, machine et génération 51 à moins de 40 m, le témoin qui revient se poser parmi eux à 22,2 s ; drone sur leur barycentre à 45-55 m ; flèche tenue et génération 215 masquées (trop loin). Plan `plans/ch3-b1-v2.json`.
  Historique : la meute de niveaux accordée (casting, graine 6001147, régime max). **ch1 prend son décollage** (course 6,8 → 8,6 s) : correction
  de la session chef (6/12, 5 h 35). Demande au casting d'un autre saut de groupe (`demandes/ch3-pour-casting-saut-b1.md`) ; d'ici là, **le repli
  accordé** : la même meute APRÈS 8,6 s, l'éventail (214 → 400 m mesurés) qui retombe et se pose de 9,4 à 11,4 s, vu de très haut (drone
  180 → 380 m), 6 voitures (sans champion-ryzen, comme ch1). Plan `plans/ch3-b1b2.json`, ralenti ×0,34 puis temps réel à T(22).
- **B2** (6/12 10 h 30) : **l'expert en régime max** (`CASTING-expert-PRET` v3), seul, sur sa route « EN ORBITE » de 6000481, course 54,0 → 56,92 s, au sol sous nitro à 585-650 km/h (hors des moments de ch1 et ch6) ; plan `plans/ch3-b2-expert.json`.
  Historique : **le vrai expert existe** (`d1760aa670de`, données de la pépinière dans `donnees-xeon/`, note `demandes/chef-pour-tous-expert.md`) ;
  dès que le casting le rejoue en régime max (`CASTING-expert-max-PRET`, graines 6000481, 6001184, 6001221), B2 devient son passage plein cadre
  sur sa route 0, et le socle d'or s'allume quand il passe. D'ici là, version de secours (la suite du plan B1).
- **C1** (6/12 10 h 45) : le vrai vol de l'expert en max au-dessus de Crypto City au soir (bord de la route 0 à 40,43 s, plongée de 67 m, course 40,35 → 43,15 s), orbite lente ; plan `plans/ch3-c1-vol.json`.
- **C1-C3** : un vol de nuit en orbite ; les traînées de la meute d'en haut ; une montée très haute où la route devient un trait.

## L'honnêteté

- « UN BOT PAR NIVEAU » est **le défi** (le plan de Sacha, 24/11), pas un résultat : à main humaine, seuls les niveaux 1 à 6 existent
  (`ml/ecurie/ECHELLE.md`). La petite échelle est donc en **contour** (des places à remplir) ; aucun chiffre de niveau n'est collé sur les
  voitures. Au chapitre 6, la même échelle n'allume que 1 à 6.
- « DES BOTS QU'ON NE DISTINGUE PAS D'UN JOUEUR » est le but (24/11), pas un résultat : le juge les reconnaît tous.

## La maquette (l'animatique v2)

En attendant le studio, l'animatique est montée avec **de vraies images du jeu** : trois courses de la meute du casting, graine 6000740, filmées
une par une dans la salle de projection, **toutes exactes** (écart 0 m, mêmes décisions que sans écran) : témoin (117 s), machine-reaction
(70 s), main lente (118 s). Le montage, plan par plan, est dans `animatique/montage-maquette.json` ; le fond se fabrique par
`outils/monter-maquette.js`. Ce n'est pas l'image finale (une voiture par film, la caméra du jeu, 1280 × 720) : c'est le rythme, les durées,
la place des textes et de la petite échelle. Une note en petit, en haut à droite, dit pour chaque plan ce que le studio tournera à la place.
