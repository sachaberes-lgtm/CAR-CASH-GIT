# Chapitre 1 — Accroche : le découpage à l'image près

0:00–0:25 de la vidéo, **1 500 images à 60 i/s** (images 0 à 1 499). Version 1, 6/12/2026, session `ch1`.
Ce fichier décrit le film à fabriquer ; l'animatique (`animatique/animatique.html`) le montre aux bonnes durées.

## 1. La grille : la boucle « hypervitesse »

- Boucle du jeu `VERSION PRINCIPALE/assets/audio/music/boucles/hypervitesse.m4a` : **174 BPM**, 16 mesures, 22,069 s
  (source : `boucles-donnees.js`, champs `bpm`, `mesures`, `dur` ; 22,06896 / 16 = 1,37931 s = 4 × 60/174, le fichier commence sur un premier temps).
- À 60 i/s : **un temps = 20,690 images, une mesure = 82,759 images**. Ce n'est pas un nombre entier : chaque coupe tombe sur l'image la plus
  proche du premier temps (erreur ≤ 0,5 image = 8 ms, inaudible).
- **La musique entre à l'image 120** (2,000 s, premier temps de la mesure 0). Les premiers temps qui servent :

| mesure | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| image | 120 | 203 | 286 | 368 | 451 | 534 | 617 | 699 | 782 | 865 | 948 | 1030 | 1113 | 1196 | 1279 | 1361 | 1444 |

- ⚠ Grille calculée ici, en attendant la carte des temps de `charte-son` : si elle trouve un décalage (amorce AAC, premier coup de caisse pas sur
  0), toutes les coupes glissent du même nombre d'images, rien d'autre ne change.
- Le chapitre est livré **sans musique** (sons du jeu seuls) ; la musique est posée par la session chef sur cette grille. Ce que la musique doit
  faire est écrit dans la colonne « son » pour elle.

## 2. Ce qui change par rapport au script (proposé à Sacha)

1. **Le speed ramp et le temps arrêté ne font qu'un, juste avant le logo.** Dans le script, la meute se croise en l'air (0:10–0:16) puis une
   autre voiture fait un ralenti (0:16–0:22) : deux trucages de temps à la suite, le second affaiblit le premier. Ici, l'action est continue :
   dix bots de la meute décollent ensemble → le temps ralentit pendant qu'ils montent au-dessus de la mer de nuages, ailes ouvertes → **le temps
   se fige à l'instant où ils se croisent**, la caméra fait le tour complet de la scène figée → **tout repart d'un coup** → atterrissage → flash →
   logo. Le plus gros trucage de la vidéo est placé là où l'attention est la plus haute (fin de l'accroche, avant le titre), et il est annoncé
   par une demi-mesure de silence. Le chapitre 7 reprend l'idée en écho.
2. **La musique revient sur « tout repart »** (image 1196) et pas sur l'atterrissage : c'est le vrai drop. L'atterrissage tombe sur le premier
   temps suivant (1279) et le logo sur celui d'après (1361). Variante du script (retour sur l'atterrissage) : la musique reste coupée une mesure
   de plus, c'est un réglage du mixage, l'image ne change pas.
3. **Le trait rose est une vraie traînée** (si le studio sait le faire) : la première image est déjà en mouvement, et à la fin des 2 s le trait
   se révèle être la traînée de l'expert, raccord direct sur la poursuite. En secours : le trait dessiné par la charte, coupe franche.

## 3. Les plans

Les noms de caméra sont ceux du studio (`poursuite`, `drone`, `travelling`, `orbite`, `embarquee`). Distances en mètres du monde du jeu, angles
de champ verticaux. « Vitesse » = vitesse du temps de la course (1 = temps réel).

| plan | images | durée | image | caméra | voitures | texte | son (jeu) / musique (chef) |
|---|---|---|---|---|---|---|---|
| **P01 · le trait** | 0–119 | 120 (2,00 s) | Noir profond. Dès l'image 0, un point rose néon (`--neoM` #ff3ec8) part du bord gauche et traverse en accélérant ; il laisse un trait qui s'épaissit et brille (bloom), une ondulation au passage ; à 96–119 le trait s'embrase et emplit le cadre de lumière rose → coupe sur le premier temps. | secours : 2D (charte) ; mieux : studio, caméra fixe à 0,3 m de la route dans le noir, la traînée de l'expert passe au ras de l'objectif, exposition baissée de 3 crans pour que tout soit noir sauf la traînée | l'expert (traînée seule) | — | souffle grave qui monte (crescendo 0→100 % de 0 à 119), silence net à 118–119 / musique : aucune |
| **E1 · poursuite basse** | 120–202 | 83 | La voiture à pleine vitesse, palier 30, nitro allumée, la route qui file sous l'objectif. | `poursuite` : 0,5 m du sol, 5 m derrière, 0,8 m de côté, champ 38° ; tremblement léger lié à la vitesse | l'expert | PALIER 30 entre à 132 (fondu 8 im.), coin bas droit, discret, reste jusqu'à 616 | moteur à fond, nitro / **hypervitesse entre franche à 120** |
| **E2 · face à face** | 203–285 | 83 | La voiture fonce vers l'objectif et le dépasse au ras (elle passe au-dessus du bas du cadre à ~270). | caméra devant la voiture qui recule moins vite qu'elle : départ 25 m devant, 0,4 m du sol, champ 32° → la voiture grossit, passe | l'expert | PALIER 30 | passage du moteur (Doppler) à ~270 |
| **E3 · rasant** | 286–367 | 82 | Virage serré à pleine vitesse (de préférence la grotte : parois de cristal qui défilent), l'expert freine au plancher puis réaccélère. | `travelling` latéral, 1 m du sol, 9 m de côté, la caméra garde 85 % de la vitesse : la voiture traverse le cadre de gauche à droite | l'expert | PALIER 30 | frein, pneus, moteur qui remonte |
| **E4 · le raccourci** | 368–450 | 83 | La voiture quitte la route exprès, s'envole, les ailes s'ouvrent ; en contrebas, l'autre morceau de route. | `poursuite` qui monte avec elle : 3 m derrière, 1,5 m au-dessus, champ 50° | l'expert | PALIER 30 | décollage, vent / la caisse claire du 1er temps à 368 |
| **E5 · orbite dans la vrille** | 451–533 | 83 | La vrille en plein vol ; la route d'arrivée tourne autour de la voiture. | `orbite` : rayon 7 m, 180° en 83 images (ease-in-out), centrée sur la voiture, champ 45° | l'expert | PALIER 30 | whoosh de la figure, vent |
| **E6 · atterrissage parfait** | 534–616 | 83 | Pose sur la route d'arrivée sur un temps (cible : 2e temps, ~555), étincelles, la voiture repart et sort du cadre. | caméra basse fixe au bord de la route, 0,3 m du sol, champ 40°, puis panoramique qui suit | l'expert | PALIER 30 sort à 600–616 | impact d'atterrissage, pièce de la figure payée |
| **M1 · le drone plonge** | 617–781 | 165 (2 mesures) | Vue du ciel : 16 traînées de couleur sur la même route. La caméra plonge et bascule jusqu'à finir au ras de la meute. | `drone` : départ 140 m au-dessus, regard vertical, descente en courbe (ease-in) jusqu'à 4 m derrière la meute, regard à l'horizontale | la meute tout public (16) | — | moteurs de la meute qui montent / impact au 1er temps 699 |
| **M2 · dans la meute** | 782–864 | 83 | Au milieu des 16 : deux dépassements, un de chaque côté de l'objectif. | `poursuite` au ras (0,6 m), calée sur la vitesse moyenne de la meute, champ 55° | la meute | — | deux passages Doppler / impact à 782 |
| **M3 · ils décollent ensemble** | 865–947 | 83 | Dix bots quittent la route au même moment (graine 6000740, à 6,4 s de course) et montent au-dessus de la mer de nuages de nuit ; leurs trajectoires vont se croiser. | grue : caméra latérale qui monte avec eux, 15 m de côté | 10 bots de la meute (les autres restent sur la route) | — | décollage ×2, vent / impact à 865, **la musique s'arrête net à 940** (demi-mesure de silence avant le trucage) |
| **T1 · le temps ralentit** | 948–1029 | 82 | Les deux voitures (et d'autres) montent, ailes ouvertes, traînées qui s'étirent ; la vitesse du temps tombe. | continuité de M3 ; la caméra ralentit avec le temps et se place pour l'orbite | ≥ 2 bots | — | sons du jeu ralentis (grave, étirés) / silence |
| **T2 · le temps arrêté** | 1030–1195 | 166 (2 mesures) | Temps figé à l'instant du croisement : voitures, traînées, étincelles de nitro, nuages suspendus. La caméra fait **un tour complet** autour de la scène figée. | `orbite` 360° autour du point de croisement, rayon 14 m, de 2 m sous les voitures à 4 m au-dessus, vitesse constante (le tour commence et finit sur le même axe que T1) | ≥ 2 bots figés | — | une note tenue, souffle / silence |
| **T3 · tout repart** | 1196–1278 | 83 | D'un coup, tout repart, plus vite que le temps réel : les voitures se séparent, la caméra est arrachée et suit l'une d'elles qui plonge vers la route. | la caméra quitte l'orbite par un fouet (whip pan 6 images) puis `poursuite` qui plonge | ≥ 2 bots | — | nitro, vent / **la musique revient pleine à 1196** |
| **L · atterrissage** | 1279–1360 | 82 | La voiture se pose sur le premier temps (1279), étincelles, fonce vers l'objectif et passe au-dessus de la caméra à ~1355. | caméra au ras du sol devant le point de chute, champ 35° | 1 bot (celui qu'on a suivi) | — | impact d'atterrissage à 1279, passage |
| **LOGO · flash, CASH CAR** | 1361–1499 | 139 (2,32 s) | Flash blanc (pic à 1363, retombe à 1376) ; le logo CASH CAR en pixel or extrudé frappe (échelle 1,18 → 1 en 9 images, léger rebond), lumière qui balaie les lettres (1395–1435), braises d'or qui retombent. Le logo reste à l'écran jusqu'à la dernière image (la transition est dans le chapitre 2). | 3D : logo extrudé, caméra qui avance très lentement (dolly 2 %) | — | CASH CAR | impact / **drop et impact sur 1361** |

Total : 120 + 6 × ~83 + 165 + 83 + 83 + 82 + 166 + 83 + 82 + 139 = **1 500 images**.

### La vitesse du temps dans T1–T3 (le « speed ramp »)

| images | vitesse du temps de la course | ce que ça donne |
|---|---|---|
| 865–947 | 1,0 | temps réel |
| 948–1029 | 1,0 → 0,04, courbe `ease-out` (cubique) | ralenti qui s'écrase |
| 1022–1029 | 0,04 → 0 | arrêt sans à-coup |
| 1030–1195 | 0 | figé (166 images de caméra seule) |
| 1196–1205 | 0 → 1,6 en 10 images | départ brutal |
| 1206–1240 | 1,6 → 1,0 | retour au temps réel |
| 1241–1499 | 1,0 | temps réel |

Le temps de course consommé de 948 à 1240 vaut environ 1,6 s : la course à fournir par `casting` est donc courte. Calage sur la graine
6000740 (constat de `casting`, 6/12) : le décollage tombe à l'image 878 (4,39 s après le début de M1), donc **M1 commence à 2,0 s de course**
et le vol de 3 s finit vers 7,4 s de temps de maquette ; le figé se cale sur l'instant réel du croisement, que `casting` donnera. Le flou de mouvement suit la
vitesse du temps (pas de flou quand c'est figé, sauf celui de la caméra qui tourne).

## 4. Le texte à l'écran

| texte | images | place | source |
|---|---|---|---|
| PALIER 30 | 132–616 | coin bas droit, sur la grille de la charte, taille « petite » | le palier de la course de l'expert à ces images (lu dans le rejeu, `palier` ≥ 30 à chaque image montrée) |
| CASH CAR | 1361–1499 | centre | le logo du jeu (CASH en or, CAR en dégradé or → rose : `code/css/socle-2-menu.css`, `.lg.gold` / `.lg.grad`) |

## 5. Les contraintes connues

- **Seule la route 0 est commune à toutes les voitures d'une graine** (constat de `casting`, 6/12) : M1–L se tournent sur la première route
  (60 à 110 s de course) ; c'est le cas ici (2 à 9,5 s de course). E1–E6 (une voiture seule) peuvent aller plus loin dans la course.
- Version du jeu pour les tournages : `cashcar-v1627` (sha `e7e1eed4718f`).
- Meute : graine 6000740, map nuages, de nuit. L'animatique a été repeinte de nuit en conséquence.

## 6. Les dépendances

| quoi | de qui | statut |
|---|---|---|
| la carte des temps d'hypervitesse | `charte-son` | demandée (`demandes/ch1-pour-charte-son.md`) |
| la grille du texte, la police, l'étalonnage, PALIER en coin | `charte-son` | demandée |
| les sons du jeu : moteur à fond, nitro, décollage, vent, whoosh de figure, atterrissage, Doppler | `charte-son` | demandés |
| la course de l'expert : 6 moments au palier 30 (pleine vitesse, virage, raccourci avec vrille et atterrissage parfait) | `casting` | demandée ; ⚠ le génome de l'expert est sur le Xeon |
| la meute tout public (16 bots, même graine) : un dépassement, deux bots qui décollent ensemble et se croisent en l'air au-dessus de la mer de nuages, un atterrissage | `casting` | demandée |
| caméras `poursuite`, `drone`, `orbite`, `travelling`, la vitesse du temps variable et le temps figé (rendu d'une même image de course sous plusieurs angles), l'exposition baissée pour P01 | `studio` | demandés |

**Secours si le génome de l'expert ne vient pas du Xeon** : E1–E6 sont tournés avec le **pilote de départ de la pépinière à main de robot**
(même main : une décision toutes les 3 images, touches de 2 images ; il est dans le dépôt), à palier imposé 30. Ce n'est pas le champion : le texte
reste « PALIER 30 », vrai pour ce pilote, et rien à l'écran ne dit « l'expert ». Si même ce pilote ne donne pas une vrille et un atterrissage
propres, E1–E6 passent à la meute tout public (un bot rapide en poursuite seul), et c'est dit à Sacha.
