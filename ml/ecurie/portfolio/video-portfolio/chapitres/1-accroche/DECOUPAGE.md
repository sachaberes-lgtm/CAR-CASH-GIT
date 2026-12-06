# Chapitre 1 — Accroche : le découpage à l'image près

0:00–0:25 de la vidéo, **1 500 images à 60 i/s** (images 0 à 1 499). **Version 3**, 6/12/2026, session `ch1`.
L'animatique (`animatique/animatique.html`) montre ce découpage aux bonnes durées ; c'est une maquette pour caler le rythme, pas une image
de la vidéo.

**Version 2 (consigne de Sacha, 6/12 : « il faut qu'on montre le jeu, des visuels », « pas trop de générations 3D »)** : le chapitre est fait
de vraies parties filmées dans le vrai jeu par le studio, sauf le logo. Le trait d'ouverture est lui-même du jeu (la traînée de l'expert), le
dessin 2D n'est qu'un secours.

**Version 3 (verdict de la session chef, 6/12, `validation/ch1-decoupage-animatique-v1-VERDICT.md`)** :
- **le logo tient 124 images (2,07 s), dont 1,8 s fixe** (condition 1 : au moins 2 s, dont 1,6 s fixe). Le chef demandait de prendre le temps
  sur M2b ; ici il est pris sur le **trait d'ouverture** (93 → 52 images) : couper M2b d'une demi-mesure aurait mis toutes les coupes d'après
  (le silence, le temps figé, le retour de la musique, le logo) sur le 3e temps au lieu du premier. Raccourcir le trait déplace seulement
  l'entrée de la musique ; M2b, l'expert et le temps figé gardent leurs durées. Trait + logo : 52 + 124 = 176 images = 2,93 s, comme en v2 ;
- **M3 → L est recalé sur le vrai vol de la meute** (rejeux en régime max du studio, m1–m8, graine 6000740) : le « décollage » est un
  **plongeon** par-dessus le bord de la route vers une boucle plus basse de la même route ; le temps se fige à **9,40 s de course**, au moment
  où sept voitures piquent ensemble vers la route d'en bas et se croisent de côté ; « tout repart » déclenche six atterrissages en 9 images.

## 1. La grille : la boucle « hypervitesse »

- Boucle du jeu `VERSION PRINCIPALE/assets/audio/music/boucles/hypervitesse.m4a` : **174 BPM**, 16 mesures, 22,069 s
  (source : `boucles-donnees.js`, champs `bpm`, `mesures`, `dur` ; 22,06896 / 16 = 1,37931 s = 4 × 60/174, le fichier commence sur un premier temps).
- À 60 i/s : **un temps = 20,690 images, une mesure = 82,759 images**. Chaque coupe tombe sur l'image la plus proche du premier temps
  (erreur ≤ 0,5 image = 8 ms).
- Le logo dure 124 images et finit le chapitre ; la musique entre 16 mesures avant lui : **premier temps de la mesure 0 à l'image 51,86**
  (0,864 s). Les premiers temps qui servent :

| mesure | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| image | 52 | 135 | 217 | 300 | 383 | 466 | 548 | 631 | 714 | 797 | 879 | 962 | 1045 | 1128 | 1210 | 1293 | 1376 |

- ⚠ Grille calculée ici, en attendant la carte des temps de `charte-son` : si elle trouve un décalage (amorce AAC, premier coup de caisse
  pas sur 0), toutes les coupes glissent du même nombre d'images.
- Le chapitre est livré **sans musique** (sons du jeu seuls) ; la musique est posée par la session chef sur cette grille. Ce que la musique
  doit faire est écrit dans la colonne « son ».

## 2. Ce qui change par rapport au script (accordé par la session chef, 6/12)

1. **Le speed ramp et le temps arrêté ne font qu'un, juste avant le logo.** Dans le script, la meute se croise en l'air (0:10–0:16) puis une
   autre voiture fait un ralenti (0:16–0:22) : deux trucages de temps à la suite, le second affaiblit le premier. Ici l'action est continue :
   les bots de la meute plongent ensemble par-dessus le bord de la route → le temps ralentit pendant qu'ils piquent vers la route d'en bas →
   **le temps se fige à l'instant où ils se croisent**, la caméra fait le tour complet de la scène figée → **tout repart d'un coup**, six
   atterrissages en rafale → flash → logo. Le plus gros trucage est placé là où l'attention est la plus haute, annoncé par un court silence.
2. **La musique revient sur « tout repart »** (image 1210) et pas plus tard : c'est le vrai drop, et il tombe avec les atterrissages.
3. **Durées** : trait 0,87 s au lieu de 2 s, logo 2,07 s au lieu de 3 s ; un plan de jeu de plus (M2b).

## 3. Les plans

Tous les plans sauf LOGO sont **le vrai jeu, filmé par le studio** à partir de vraies courses rejouées. Les noms de caméra sont ceux du
studio (`poursuite`, `drone`, `travelling`, `orbite`, `fixe`). Distances en mètres du monde du jeu, champs verticaux. « Vitesse » = vitesse du
temps de la course (1 = temps réel). « Course » = le temps de la course montré (s).

| plan | images | durée | image | caméra | voitures | texte | son (jeu) / musique (chef) |
|---|---|---|---|---|---|---|---|
| **P01 · le trait** | 0–51 | 52 (0,87 s) | **La toute première image du film est une image du jeu** (règle d'ouverture, chef 6/12 : ni noir ni aplat). Dès l'image 0, la route de l'expert dans le vrai jeu, au ras de l'objectif ; sa traînée rose la traverse en accélérant, s'épaissit et brille, s'embrase de 42 à 51 et emplit le cadre → coupe sur le premier temps. | **jeu** : caméra fixe à 0,3 m de la route (`plans/ch1-p01.json`). Le décor reste visible ; au montage il peut être assombri (`niveaux` du plan, accordé par la chef) mais jamais jusqu'au noir : l'image 0 doit se lire comme le jeu. Avant/après soumis à la chef. | l'expert (route et traînée) | — | souffle grave qui monte, silence net aux 2 dernières images / musique : aucune |
| **E1 · poursuite basse** | 52–134 | 83 | La voiture à pleine vitesse, palier 30, nitro allumée, la route qui file sous l'objectif. | `poursuite` : 0,5 m du sol, 5 m derrière, 0,8 m de côté, champ 38° | l'expert | PALIER 30 entre à 64 (fondu 8 im.), coin bas droit, discret, reste jusqu'à 547 | moteur à fond, nitro / **hypervitesse entre franche à 52** |
| **E2 · face à face** | 135–216 | 82 | La voiture fonce vers l'objectif et le dépasse au ras. | caméra devant la voiture, qui recule moins vite qu'elle : départ 25 m devant, 0,4 m du sol, champ 32° | l'expert | PALIER 30 | passage du moteur (Doppler) |
| **E3 · rasant** | 217–299 | 83 | Virage serré à pleine vitesse (de préférence la grotte : parois de cristal qui défilent), l'expert freine au plancher puis réaccélère. | `travelling` latéral, 1 m du sol, 9 m de côté | l'expert | PALIER 30 | frein, pneus, moteur qui remonte |
| **E4 · le raccourci** | 300–382 | 83 | La voiture quitte la route exprès, s'envole, les ailes s'ouvrent ; en contrebas, l'autre morceau de route. | `poursuite` qui monte avec elle : 8 m derrière, 3 à 6 m au-dessus, champ 50° | l'expert | PALIER 30 | décollage, vent |
| **E5 · orbite dans la vrille** | 383–465 | 83 | La vrille en plein vol ; la route d'arrivée tourne autour de la voiture. | `orbite` : rayon 7 m, 180° en 83 images, champ 45° | l'expert | PALIER 30 | whoosh de la figure, vent |
| **E6 · atterrissage parfait** | 466–547 | 82 | Pose sur la route d'arrivée sur le 2e temps (~487), étincelles, la voiture repart et sort du cadre. | `fixe` bas au bord de la route, 0,3 m du sol, champ 40° | l'expert | PALIER 30 sort de 532 à 547 | impact d'atterrissage, pièce de la figure payée |
| **M1 · le drone plonge** | 548–650 | 103 (5 temps ; verdict film v2 : la fin 140–205 coupée) | Vue du ciel : les traînées de couleur s'ouvrent en éventail depuis un seul point (course 2,4 → 5,17 s, temps réel). La caméra plonge et bascule jusqu'à finir au ras des voitures. | `drone` : départ ~115 m au-dessus, regard vertical, descente en courbe jusqu'à 4 m derrière la meute | la meute (graine 6000740) | — | moteurs de la meute qui montent / impact au 1er temps 631 |
| **M2 · dans la meute** | 651–796 | 146 (7 temps ; commence plus tôt, verdict M1) | Au milieu de la meute, après le raccourci (seul endroit où les vitesses diffèrent) : deux vrais dépassements, un de chaque côté de l'objectif. | `poursuite` au ras (0,6 m), champ 55° | la meute | — | deux passages Doppler / impact à 714 |
| **M2b · la meute défile** | 797–878 | 82 | De profil, au ras de la route : la meute défile, traînées de toutes les couleurs, la mer de nuages derrière. | `travelling` latéral, 17 m de côté, 1,1 m du sol | la meute | — | passages / impact à 797 |
| **M3 · le plongeon** | 879–961 | 83 | Course 5,60 → 6,98 s, temps réel. La meute fonce vers le bord de la route et plonge ensemble dans le vide (6,40–6,52 s : images 927–934), à moins d'un mètre les unes des autres ; la route d'en bas apparaît sous les nuages. | `fixe` au bord, sous le niveau de la route, pris à l'instant du saut : les voitures passent au-dessus et devant l'objectif | m1–m8 | — | décollages, vent / impact à 879, **la musique s'arrête net à 954** |
| **T1 · le temps ralentit** | 962–1044 | 83 | Coupe en avant dans la course : 8,60 → 9,40 s. Elles piquent vers la route d'en bas, ailes ouvertes, traînées qui s'étirent ; la vitesse du temps tombe de 1 à 0. | `drone` au-dessus et derrière la meute, qui ralentit avec le temps | m1–m8 | — | sons du jeu ralentis (grave, étirés) / silence |
| **T2 · le temps arrêté** | 1045–1209 | 165 (2 mesures) | Temps figé à **9,40 s** : sept voitures (toutes sauf m4) dans une boule de 12 m de rayon, 12 à 31 m au-dessus de la route d'en bas, nez vers elle ; m5 file vers la gauche, m1 et m8 vers la droite : elles se croisent. Traînées, jets, nuages suspendus. La caméra fait **un tour complet**. | `orbite` 360° autour de m6 (au centre du groupe), rayon 20 m, de 2 m sous le centre à 4 m au-dessus, vitesse constante | sept, figées | — | une note tenue, souffle / silence |
| **T3 · tout repart** | 1210–1292 | 83 | D'un coup, tout repart plus vite que le temps réel (course 9,40 → ~11,17 s) : **six atterrissages en rafale** de 1219 à 1227 (m8, m7, m2, m6, m3, m1 : 9,50–9,72 s), gerbes d'étincelles, la meute repart sur la route d'en bas. | `poursuite` sur m6, 10 m derrière, 4 m au-dessus | m1–m8 | — | six impacts, nitro / **la musique revient pleine à 1210** |
| **L · le dernier se pose** | 1293–1375 | 83 | Temps réel, course ~11,17 → 12,55 s. Caméra basse sur la route d'en bas, la meute passe au-dessus ; m5, qui a plané plus loin que les autres, remonte de sous la route et se pose devant l'objectif à 12,23 s (~image 1356, 4e temps), 20 images avant le flash. | `fixe` au ras de la route devant le point de pose de m5, champ 36° | la meute, m5 | — | passages, impact à ~1356 |
| **LOGO · flash, CASH CAR** | 1376–1499 | 124 (2,07 s) | Flash blanc (montée de 1373 à 1376, pic jusqu'à 1378, retombe à 1391) ; le logo CASH CAR pixel or extrudé frappe (échelle 1,18 → 0,985 → 1 en 16 images), puis reste **fixe de 1392 à 1499 (1,8 s)** ; lumière qui balaie les lettres (1398–1434), braises d'or. La transition est dans le chapitre 2. | logo de la charte, poussée très lente | — | CASH CAR | **drop et impact sur 1376** |

Total : 52 + 6 × ~83 + 166 + 3 × ~83 + 83 + 165 + 83 + 83 + 124 = **1 500 images** (contrôlé dans l'animatique : `dbgCh1.PLANS`).
Jeu : 1 376 images sur 1 500 si le trait est la vraie traînée (91,7 %), 1 324 sinon (88,3 %).

### La vitesse du temps dans M3–L (le « speed ramp »)

| images | vitesse du temps de la course | course montrée |
|---|---|---|
| 879–961 | 1,0 | 5,60 → 6,98 s |
| coupe à 962 | — | saut en avant 6,98 → 8,60 s (plans tournés à part) |
| 962–1044 | 1,0 → 0 : tenue puis freinage doux (vitesse moyenne 0,58) ; jamais < 0,1 plus de quelques images (nuages) | 8,60 → 9,40 s |
| 1045–1209 | 0 : figé, vrai rendu de la scène à 9,40 s sous chaque angle (aucune image doublée) | 9,40 s |
| 1210–1219 | 0 → 1,6 en 10 images, départ franc (`net`) | 9,40 → 9,53 |
| 1220–1249 | 1,6 | → 10,33 |
| 1250–1274 | 1,6 → 1,0 | → 10,87 |
| 1275–1375 | 1,0 | → 12,55 |

Le flou de mouvement suit la vitesse du temps (pas de flou des voitures quand c'est figé, sauf celui de la caméra qui tourne).
Secours accepté par le chef si le figé ne marche pas : ×0,05.

### Le calage sur la course de la meute (graine 6000740) — lu dans les vraies trajectoires

Lu le 6/12 dans les rejeux en **régime max** du studio (`$VIDEO_LABO/studio/labo/trajectoires/m1…m8-g6000740.json.gz`, jeu cashcar-v1627,
huit bots à main humaine ; positions du monde `x, y, z`, `y` vers le haut) :

- **Départ** : toutes les voitures partent du même point et restent superposées jusqu'à ~3 s ; elles ne s'écartent que de côté ensuite.
  Avant le saut il n'y a donc pas de dépassement : une meute au départ est un éventail qui s'ouvre (M1).
- **Le saut est un plongeon** : sept bots quittent le bord de la route entre 6,40 et 6,52 s (m4 à 7,82 s), à moins d'un mètre les uns des
  autres jusqu'à ~7,4 s (trop serrés pour un figé : les caisses se chevauchent). Ils tombent sous le niveau de la route (jusqu'à −60 m) et
  se reposent **sur une boucle plus basse de la même route 0** (s ≈ 1 460–1 480 m au lieu de ~600) : m8 9,50 s, m7 9,58, m2 9,60, m6 9,62,
  m3 9,70, m1 9,72. m5 plane plus loin et se pose à 12,23 s (s 1 685).
- **L'instant du figé, 9,40 s** : sept voitures (toutes sauf m4, restée à ~90 m) tiennent dans une boule de 12 m de rayon, 12 à 31 m au-dessus
  de la route d'en bas, piquant à ~60° (92 m/s vers le bas, ~50 m/s en avant) ; écart minimal 7,5 m (m1/m3) : aucune ne se chevauche ; de côté,
  m5 va vers la gauche (−17 m/s) et m1, m8 vers la droite (+42 m/s) : elles se croisent. Les autres candidats étaient moins bons : 6,6–6,9 s
  (six voitures à moins d'un mètre : un amas), 7,7–8,1 s (cinq voitures, 3 m d'écart, mais juste sous le tablier de la route : l'orbite le
  traverserait).
- **Après la pose**, les vitesses diffèrent (146 à 433 km/h à 9,8 s) : les vrais dépassements sont là, sur la route 0 (~10 à ~60 s ; M2).

| plan | moment de la course | pourquoi |
|---|---|---|
| M1 · le drone plonge | 2,4 → 5,17 s | l'éventail qui s'ouvre depuis un seul point, vu du ciel |
| M2 · dans la meute | un moment entre ~10 et ~60 s, choisi par `casting` | deux vrais dépassements, un de chaque côté |
| M2b · la meute défile | un moment de la route 0 où la meute est la plus étalée | profil, toutes les couleurs |
| M3 | 5,60 → 6,98 s | le plongeon groupé |
| T1 → L | 8,60 → 12,55 s, en continu | la chute, le figé à 9,40 s, la rafale d'atterrissages, la dernière pose |

Si le casting livre la meute complète en régime max, elle remplace m1–m8 aux mêmes instants, après le même contrôle (pas de chevauchement au figé).

## 4. Le texte à l'écran

| texte | images | place | source |
|---|---|---|---|
| PALIER 30 | 64–547 | coin bas droit, sur la grille de la charte, taille « petite » | le palier de la course filmée à ces images (lu dans le rejeu, ≥ 30 à chaque image montrée) |
| CASH CAR | 1376–1499 | centre | le logo du jeu (CASH en or, CAR en dégradé or → rose : `code/css/socle-2-menu.css`, `.lg.gold` / `.lg.grad`) |

## 5. Les contraintes connues

- **Seule la route 0 est commune à toutes les voitures d'une graine** (constat de `casting`, 6/12) : M1 à L se tournent sur la première route ;
  ici c'est 2,4 à ~12,6 s de course (M2, M2b plus loin sur la même route). E1–E6 (une voiture seule) peuvent aller plus loin dans la course.
- Version du jeu pour les tournages : `cashcar-v1627` (sha `e7e1eed4718f`), régime max.
- Meute : graine 6000740, map nuages, de nuit. L'animatique est peinte de nuit en conséquence.
- Aucun plan réel dans la vidéo (Sacha, 6/12) ; illustrations fabriquées réduites au minimum : ici, seul le logo.
- Le temps de la course ne recule jamais dans un film du studio : M1, M2/M2b, M3 et T1→L sont quatre films, mis bout à bout au montage.

## 6. Les dépendances

| quoi | de qui | statut |
|---|---|---|
| la carte des temps d'hypervitesse | `charte-son` | demandée (`demandes/ch1-pour-charte-son.md`) |
| la grille du texte, la police, l'étalonnage, PALIER en coin, le logo | `charte-son` | demandés |
| les sons du jeu : moteur à fond, nitro, décollage, vent, whoosh de figure, atterrissage, Doppler | `charte-son` | demandés |
| la course de l'expert : 6 moments au palier 30 (pleine vitesse, virage, raccourci avec vrille et atterrissage parfait) | `casting` | demandée ; ⚠ le génome de l'expert est sur le Xeon, Sacha l'apporte |
| la meute (graine 6000740) : dépassements, plongeon groupé, figé, poses | `casting` (meute complète) ; en attendant, m1–m8 du studio | instants lus ici (§ 3) |
| caméras, vitesse du temps variable, temps figé (même image de course sous 165 angles), traînée seule dans le noir pour P01 | `studio` | demandés |

**Secours si le génome de l'expert ne vient pas du Xeon** : E1–E6 sont tournés avec le **pilote de départ de la pépinière à main de robot**
(même main : une décision toutes les 3 images, touches de 2 images ; `ml/ecurie/expert/config-mine.json`, réglages de départ), jusqu'au palier 30 atteint de lui-même dans la course (un palier imposé à la main ne se rejoue pas à l'identique). **Ce secours est fait par ch1 pour
tout le monde** (ch2, ch6 : verdict du chef, point 3). Ce n'est pas le champion : le texte reste « PALIER 30 », vrai pour ce pilote, et rien à l'écran ne dit « l'expert ». Si même ce pilote ne
donne pas une vrille et un atterrissage propres, E1–E6 passent à un bot de la meute en poursuite seul, et c'est dit à Sacha.
