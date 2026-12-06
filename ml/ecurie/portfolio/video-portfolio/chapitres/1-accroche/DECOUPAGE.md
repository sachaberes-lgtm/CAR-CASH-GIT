# Chapitre 1 — Accroche : le découpage à l'image près

0:00–0:25 de la vidéo, **1 500 images à 60 i/s** (images 0 à 1 499). Version 2, 6/12/2026, session `ch1`.
L'animatique (`animatique/animatique.html`) montre ce découpage aux bonnes durées ; c'est une maquette pour caler le rythme, pas une image
de la vidéo.

**Version 2 (consigne de Sacha, 6/12 : « il faut qu'on montre le jeu, des visuels », « pas trop de générations 3D »)** : le chapitre est fait
de vraies parties filmées dans le vrai jeu par le studio, sauf le logo. Le trait d'ouverture et le logo tiennent ensemble en **2,93 s**
(93 + 83 images, contre 4,3 s en version 1) ; la mesure gagnée va au jeu (un plan de plus sur la meute). Le trait d'ouverture est lui-même
du jeu (la traînée de l'expert), le dessin 2D n'est qu'un secours.

## 1. La grille : la boucle « hypervitesse »

- Boucle du jeu `VERSION PRINCIPALE/assets/audio/music/boucles/hypervitesse.m4a` : **174 BPM**, 16 mesures, 22,069 s
  (source : `boucles-donnees.js`, champs `bpm`, `mesures`, `dur` ; 22,06896 / 16 = 1,37931 s = 4 × 60/174, le fichier commence sur un premier temps).
- À 60 i/s : **un temps = 20,690 images, une mesure = 82,759 images**. Chaque coupe tombe sur l'image la plus proche du premier temps
  (erreur ≤ 0,5 image = 8 ms).
- Le logo dure une mesure et finit le chapitre ; la musique entre 16 mesures avant lui : **premier temps de la mesure 0 à l'image 92,86**
  (1,548 s). Les premiers temps qui servent :

| mesure | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| image | 93 | 176 | 258 | 341 | 424 | 507 | 589 | 672 | 755 | 838 | 920 | 1003 | 1086 | 1169 | 1251 | 1334 | 1417 |

- ⚠ Grille calculée ici, en attendant la carte des temps de `charte-son` : si elle trouve un décalage (amorce AAC, premier coup de caisse
  pas sur 0), toutes les coupes glissent du même nombre d'images.
- Le chapitre est livré **sans musique** (sons du jeu seuls) ; la musique est posée par la session chef sur cette grille. Ce que la musique
  doit faire est écrit dans la colonne « son ».

## 2. Ce qui change par rapport au script (proposé à Sacha)

1. **Le speed ramp et le temps arrêté ne font qu'un, juste avant le logo.** Dans le script, la meute se croise en l'air (0:10–0:16) puis une
   autre voiture fait un ralenti (0:16–0:22) : deux trucages de temps à la suite, le second affaiblit le premier. Ici l'action est continue :
   dix bots de la meute décollent ensemble → le temps ralentit pendant qu'ils montent au-dessus de la mer de nuages, ailes ouvertes → **le
   temps se fige à l'instant où ils se croisent**, la caméra fait le tour complet de la scène figée → **tout repart d'un coup** →
   atterrissage → flash → logo. Le plus gros trucage est placé là où l'attention est la plus haute, annoncé par un court silence.
2. **La musique revient sur « tout repart »** (image 1251) et pas sur l'atterrissage : c'est le vrai drop. Variante du script : la musique
   reste coupée une mesure de plus ; c'est un réglage du mixage, l'image ne change pas.
3. **Durées** : trait 1,55 s au lieu de 2 s, logo 1,38 s au lieu de 3 s (consigne du 6/12) ; un plan de jeu de plus (M2b).

## 3. Les plans

Tous les plans sauf LOGO sont **le vrai jeu, filmé par le studio** à partir de vraies courses rejouées. Les noms de caméra sont ceux du
studio (`poursuite`, `drone`, `travelling`, `orbite`). Distances en mètres du monde du jeu, champs verticaux. « Vitesse » = vitesse du
temps de la course (1 = temps réel).

| plan | images | durée | image | caméra | voitures | texte | son (jeu) / musique (chef) |
|---|---|---|---|---|---|---|---|
| **P01 · le trait** | 0–92 | 93 (1,55 s) | Noir profond. Dès l'image 0, la traînée rose de l'expert traverse le noir au ras de l'objectif, en accélérant ; elle s'épaissit et brille, s'embrase de 74 à 92 et emplit le cadre → coupe sur le premier temps. | **jeu** : caméra fixe à 0,3 m de la route, décor éteint ou exposition baissée pour que seule la traînée existe. Secours : le trait dessiné (animatique) | l'expert (traînée seule) | — | souffle grave qui monte, silence net aux 2 dernières images / musique : aucune |
| **E1 · poursuite basse** | 93–175 | 83 | La voiture à pleine vitesse, palier 30, nitro allumée, la route qui file sous l'objectif. | `poursuite` : 0,5 m du sol, 5 m derrière, 0,8 m de côté, champ 38° ; petite secousse liée à la vitesse | l'expert | PALIER 30 entre à 105 (fondu 8 im.), coin bas droit, discret, reste jusqu'à 588 | moteur à fond, nitro / **hypervitesse entre franche à 93** |
| **E2 · face à face** | 176–257 | 82 | La voiture fonce vers l'objectif et le dépasse au ras. | caméra devant la voiture, qui recule moins vite qu'elle : départ 25 m devant, 0,4 m du sol, champ 32° | l'expert | PALIER 30 | passage du moteur (Doppler) |
| **E3 · rasant** | 258–340 | 83 | Virage serré à pleine vitesse (de préférence la grotte : parois de cristal qui défilent), l'expert freine au plancher puis réaccélère. | `travelling` latéral, 1 m du sol, 9 m de côté, la caméra garde 85 % de la vitesse | l'expert | PALIER 30 | frein, pneus, moteur qui remonte |
| **E4 · le raccourci** | 341–423 | 83 | La voiture quitte la route exprès, s'envole, les ailes s'ouvrent ; en contrebas, l'autre morceau de route. | `poursuite` qui monte avec elle : 8 m derrière, 3 à 6 m au-dessus, champ 50° | l'expert | PALIER 30 | décollage, vent |
| **E5 · orbite dans la vrille** | 424–506 | 83 | La vrille en plein vol ; la route d'arrivée tourne autour de la voiture. | `orbite` : rayon 7 m, 180° en 83 images (ease-in-out), champ 45° | l'expert | PALIER 30 | whoosh de la figure, vent |
| **E6 · atterrissage parfait** | 507–588 | 82 | Pose sur la route d'arrivée sur le 2e temps (~528), étincelles, la voiture repart et sort du cadre. | caméra basse fixe au bord de la route, 0,3 m du sol, champ 40°, panoramique qui suit | l'expert | PALIER 30 sort de 573 à 588 | impact d'atterrissage, pièce de la figure payée |
| **M1 · le drone plonge** | 589–754 | 166 (2 mesures) | Vue du ciel : dix traînées de couleur qui s'ouvrent en éventail depuis un seul point (le départ, ~3 à 5,8 s de course). La caméra plonge et bascule jusqu'à finir au ras des voitures. | `drone` : départ ~115 m au-dessus, regard vertical, descente en courbe jusqu'à 4 m derrière la meute, regard à l'horizontale | la meute (graine 6000740) | — | moteurs de la meute qui montent / impact au 1er temps 672 |
| **M2 · dans la meute** | 755–837 | 83 | Au milieu de la meute, après le raccourci (seul endroit où les vitesses diffèrent) : deux vrais dépassements, un de chaque côté de l'objectif. | `poursuite` au ras (0,6 m), à la vitesse moyenne de la meute, champ 55° | la meute | — | deux passages Doppler / impact à 755 |
| **M2b · la meute défile** | 838–919 | 82 | De profil, au ras de la route : la meute défile, traînées de toutes les couleurs, la mer de nuages derrière. | `travelling` latéral, 17 m de côté, 1,1 m du sol, un peu plus lent que la meute | la meute | — | passages / impact à 838 |
| **M3 · ils décollent ensemble** | 920–1002 | 83 | Dix bots quittent la route au même moment et montent au-dessus de la mer de nuages de nuit ; leurs trajectoires vont se croiser. | grue : caméra latérale qui monte avec eux, 30 m de côté | les dix qui décollent (les autres restent sur la route) | — | décollages, vent / impact à 920, **la musique s'arrête net à 995** |
| **T1 · le temps ralentit** | 1003–1085 | 83 | Ils montent, ailes ouvertes, traînées qui s'étirent ; la vitesse du temps tombe. | continuité de M3 ; la caméra ralentit avec le temps et vient se placer pour l'orbite | les dix | — | sons du jeu ralentis (grave, étirés) / silence |
| **T2 · le temps arrêté** | 1086–1250 | 165 (2 mesures) | Temps figé à l'instant du croisement : voitures, traînées, étincelles de nitro, nuages suspendus. La caméra fait **un tour complet** autour de la scène figée. | `orbite` 360° autour du point de croisement, rayon 14 à 16 m, de 2 m sous les voitures à 4 m au-dessus, vitesse constante | les dix, figés | — | une note tenue, souffle / silence |
| **T3 · tout repart** | 1251–1333 | 83 | D'un coup, tout repart plus vite que le temps réel : les voitures se séparent, la caméra est arrachée et suit l'une d'elles qui plonge vers la route. | fouet (whip pan de 8 images) puis `poursuite` qui plonge | les dix | — | nitro, vent / **la musique revient pleine à 1251** |
| **L · atterrissage** | 1334–1416 | 83 | La voiture suivie se pose sur le premier temps (1334), étincelles, fonce vers l'objectif et passe au-dessus de la caméra. | caméra au ras du sol devant le point de chute, champ 36° | 1 bot | — | impact d'atterrissage à 1334, passage |
| **LOGO · flash, CASH CAR** | 1417–1499 | 83 (1,38 s) | Flash blanc (montée de 1414 à 1417, pic jusqu’à 1418, retombe à 1432) ; le logo CASH CAR pixel or extrudé frappe (échelle 1,18 → 0,985 → 1 en 16 images), lumière qui balaie les lettres (1439–1475), braises d'or. Il reste jusqu'à la dernière image (la transition est dans le chapitre 2). | logo de la charte, poussée très lente | — | CASH CAR | **drop et impact sur 1417** |

Total : 93 + 6 × ~83 + 166 + 3 × ~83 + 83 + 165 + 83 + 83 + 83 = **1 500 images** (contrôlé dans l'animatique : `dbgCh1.PLANS`).
Jeu : 1 417 images sur 1 500 si le trait est la vraie traînée (94,5 %), 1 324 sinon (88,3 %).

### La vitesse du temps dans T1–T3 (le « speed ramp »)

| images | vitesse du temps de la course | ce que ça donne |
|---|---|---|
| 920–1002 | 1,0 | temps réel |
| 1003–1077 | 1,0 → 0,04, courbe `ease-out` (cubique) | ralenti qui s'écrase |
| 1078–1085 | 0,04 → 0 | arrêt sans à-coup |
| 1086–1250 | 0 | figé (165 images de caméra seule) |
| 1251–1260 | 0 → 1,6 en 10 images | départ brutal |
| 1261–1295 | 1,6 → 1,0 | retour au temps réel |
| 1296–1499 | 1,0 | temps réel |

Le flou de mouvement suit la vitesse du temps (pas de flou des voitures quand c'est figé, sauf celui de la caméra qui tourne).

### Le calage sur la course de la meute (graine 6000740) — lu dans les vraies trajectoires

Lu le 6/12 dans les deux premières courses du casting sur 6000740 (`$VIDEO_LABO/casting/essai/trajectoires/temoin-g6000740.json.gz` et
`r215-26f6e3b2-g6000740.json.gz`, jeu cashcar-v1627) :

- **Toutes les voitures partent du même point, à 46 km/h, et restent superposées** (même distance parcourue au mètre près : 50,3 m à 1,68 s,
  139,5 m à 3,3 s) ; elles ne s'écartent que de côté (−4 à +14 m à 3,3–4,8 s) ; les vitesses ne divergent qu'après ~4,8 s.
  **Avant le décollage, il n'y a donc pas de dépassement** : une meute au départ est un éventail qui s'ouvre, pas un peloton.
- Décollage au bord de la route à 6,45 s et 7,03 s (`decol`, 364 et 352 km/h), vol de 3,13 à 3,15 s, raccourci de ~1 000 m (de 395–438 m à
  1 476–1 492 m), pose à 9,6 et 10,17 s **toujours sur la route 0** ; après la pose, les vitesses diffèrent beaucoup (204 contre 232 km/h,
  puis 300 à 500 km/h) : **les vrais dépassements sont après le raccourci**, sur le reste de la route 0 (~10 à ~60 s de course).

D'où le calage (le montage n'a pas besoin de suivre l'ordre de la course entre deux coupes) :

| plan | moment de la course | pourquoi |
|---|---|---|
| M1 · le drone plonge | ~3,0 → 5,8 s | l'éventail : dix traînées qui s'ouvrent depuis un seul point, vues du ciel ; pas avant 3 s (voitures superposées) |
| M2 · dans la meute | un moment entre ~10 et ~60 s, choisi par `casting` | deux vrais dépassements, un de chaque côté |
| M2b · la meute défile | un moment de la route 0 où la meute est la plus étalée | profil, toutes les couleurs |
| M3 → L | ~6,1 s → pose (~9,6 à 10,2 s), en continu | décollage groupé, montée, croisement figé, pose |

Le figé se cale sur l'instant réel du croisement, que `casting` donnera ; T1 et T3 glissent avec lui. Si moins de dix voitures restent
distinctes en vol (clones à moins de 2 m), le plan garde celles qui le sont.

## 4. Le texte à l'écran

| texte | images | place | source |
|---|---|---|---|
| PALIER 30 | 105–588 | coin bas droit, sur la grille de la charte, taille « petite » | le palier de la course filmée à ces images (lu dans le rejeu, ≥ 30 à chaque image montrée) |
| CASH CAR | 1417–1499 | centre | le logo du jeu (CASH en or, CAR en dégradé or → rose : `code/css/socle-2-menu.css`, `.lg.gold` / `.lg.grad`) |

## 5. Les contraintes connues

- **Seule la route 0 est commune à toutes les voitures d'une graine** (constat de `casting`, 6/12) : M1 à L se tournent sur la première route ;
  ici c'est 0,6 à ~10 s de course. E1–E6 (une voiture seule) peuvent aller plus loin dans la course.
- Version du jeu pour les tournages : `cashcar-v1627` (sha `e7e1eed4718f`).
- Meute : graine 6000740, map nuages, de nuit. L'animatique est peinte de nuit en conséquence.
- Aucun plan réel dans la vidéo (Sacha, 6/12) ; illustrations fabriquées réduites au minimum : ici, seul le logo.

## 6. Les dépendances

| quoi | de qui | statut |
|---|---|---|
| la carte des temps d'hypervitesse | `charte-son` | demandée (`demandes/ch1-pour-charte-son.md`) |
| la grille du texte, la police, l'étalonnage, PALIER en coin, le logo | `charte-son` | demandés |
| les sons du jeu : moteur à fond, nitro, décollage, vent, whoosh de figure, atterrissage, Doppler | `charte-son` | demandés |
| la course de l'expert : 6 moments au palier 30 (pleine vitesse, virage, raccourci avec vrille et atterrissage parfait) | `casting` | demandée ; ⚠ le génome de l'expert est sur le Xeon, Sacha l'apporte |
| la meute (graine 6000740) : dépassements, décollage groupé, instant du croisement, atterrissage propre | `casting` | demandée |
| caméras, vitesse du temps variable, temps figé (même image de course sous 165 angles), traînée seule dans le noir pour P01 | `studio` | demandés |

**Secours si le génome de l'expert ne vient pas du Xeon** : E1–E6 sont tournés avec le **pilote de départ de la pépinière à main de robot**
(même main : une décision toutes les 3 images, touches de 2 images ; `ml/ecurie/expert/config-mine.json`, réglages de départ), à palier imposé
30. Ce n'est pas le champion : le texte reste « PALIER 30 », vrai pour ce pilote, et rien à l'écran ne dit « l'expert ». Si même ce pilote ne
donne pas une vrille et un atterrissage propres, E1–E6 passent à un bot de la meute en poursuite seul, et c'est dit à Sacha.
