# Chapitre 7 — Rester humain et fin : le découpage à l'image près

Session `ch7`, 6/12/2026. Fichier du chapitre : **3 000 images à 60 i/s** (4:10–5:00 de la vidéo). Image 0 du chapitre = 4:10,000.
Les numéros d'image sont ceux du chapitre (0 à 2 999). Une plage `a–b` veut dire « de l'image a comprise à l'image b exclue ».

**La consigne de Sacha (6/12)** : « On leur vend de l'art et de la beauté. On veut juste leur couper le souffle. » Ce chapitre est la dernière
impression : la montée finale et le logo prennent donc plus de place que dans le script (6 s de montée, 6 s de logo), et le texte reste court.

## La grille du temps

La musique est posée par la session chef ; ce découpage lui propose où elle tombe, et toutes les coupes en découlent.

| boucle | tempo (source : `boucles-donnees.js`, champ `bpm`) | un temps | une mesure | posée sur le chapitre |
|---|---|---|---|---|
| APESANTEUR | 96 | 37,5 images | **150 images pile** (2,5 s) | premier temps fort à l'image **300**, jusqu'à 1 650 : 9 mesures |
| NÉON DRIVE | 118 | 30,508 images | 122,03 images | premier temps fort à l'image **1 650**, jusqu'à l'accord final à 2 626 |

Temps de NÉON DRIVE arrondis à l'image (temps k = 1 650 + k × 3600/118) :
`0:1650 1:1681 2:1711 3:1742 4:1772 5:1803 6:1833 7:1864 8:1894 9:1925 10:1955 11:1986 12:2016 13:2047 14:2077 15:2108 16:2138`
`20:2260 24:2382 28:2504 32:2626 36:2748 40:2870 44:2992` (temps forts des mesures en gras dans le texte : 1 650, 1 772, 1 894, 2 016,
2 138, 2 260, 2 382, 2 504, 2 626, 2 748, 2 870).

⚠ Grille provisoire, tirée du tempo déclaré des boucles. Quand `charte-son` livre la carte des temps mesurée, elle la remplace ; les plans se
décalent avec elle (le découpage est écrit en temps de musique, pas en secondes).

## Les cinq mouvements

| | images | durée | musique (proposée) | ce qui se passe |
|---|---|---|---|---|
| A | 0–750 | 12,5 s | suspendue (la note grave de la fin du ch. 6 qui tient), **un seul accord à 300** = APESANTEUR mesure 1 | la meute du jeu ; l'échelle en petite fenêtre, la petite main de robot (1,5 s)… NON. ; puis un bot à main humaine de près : RESTER HUMAIN. |
| B | 750–1 650 | 15 s = 6 mesures | APESANTEUR mesures 4 à 9, qui remonte | la meute de 16 en travelling latéral, le ralenti du rattrapage |
| C | 1 650–2 016 | 6,1 s = 12 temps | NÉON DRIVE à plein | le final en rafale : un plan par temps (≈ 0,51 s), deux en demi-temps |
| D | 2 016–2 260 | 4,1 s = 2 mesures | **coupée** : le temps arrêté est le silence avant le dernier impact | la meute figée en plein vol, la caméra tourne autour |
| E | 2 260–3 000 | 12,3 s | NÉON DRIVE revient sur l'atterrissage (2 260), s'arrête à 2 626 sur un **accord final** qui sonne jusqu'au bout | le dernier atterrissage, la montée finale, la pose longue, le logo |

Écart au script (4:22 meute, 4:40 rafale, 4:52 logo) : meute 4:22,5–4:37,5, rafale + temps arrêté + atterrissage 4:37,5–4:47,7, logo à 4:53,8
(6,2 s à l'écran). La meute perd 3 s au profit de la montée finale.

## A — La meute, l'échelle en petite fenêtre, la main (0–750)

**Consignes de Sacha (6/12)** : le JEU d'abord, de vraies parties filmées ; les illustrations tombent à quelques secondes, en surimpression
légère sur le jeu, jamais à sa place. La main de robot dorée devient donc **petite et courte (1,5 s)**, posée sur la petite fenêtre de
l'échelle ; tout le reste du mouvement est la meute du jeu, en un seul travelling latéral qui continue sans coupe jusqu'au mouvement B.

| plan | images | image | texte | son du jeu (dans le fichier) |
|---|---|---|---|---|
| A0 raccord | 0–8 | l'image de la fin du ch. 6 : l'échelle plein écran (sans les textes du ch. 6) | — | — |
| A1 JEU + repli | 8–52 | l'échelle se replie en petite fenêtre (32 % de la largeur, en haut à droite, filet violet) et découvre **la meute, de nuit, en travelling latéral** (route 0) | — | moteurs de la meute |
| A1 titre | 26–86 | le titre posé sur le premier plan, à gauche (1 s) | `07 · LE CHOIX` | — |
| A2 JEU | 86–210 | la meute roule ; la petite fenêtre de l'échelle avec son trou | — | — |
| A3 la main | 210–300 | une petite main de robot dorée descend sur la fenêtre (1,3 s), une lueur d'or monte dans les marches éteintes 7 à 30 (elles ne s'allument pas : aucun bot ne les tient) et effleure la meute ; 286–300 : le servo tremble d'un pixel, **silence** | — | silence à partir de 270 |
| A4 NON | 300–336 | **l'accord**. La lueur s'éteint net ; la main remonte, la fenêtre se replie et disparaît (0,6 s) ; `NON.` claque à gauche, dans le ciel | `NON.` | — |
| A5 JEU | 336–450 | la meute, plein écran, plus rien par-dessus que `NON.` | `NON.` | moteurs |
| A6 JEU | 450–690 | la caméra se rapproche d'**un bot de la meute** (au tiers droit) : à main humaine, il corrige sa trajectoire d'un petit coup de volant (casting : un bot à palier humain qui rattrape un écart, route 0) | `NON.` / `RESTER HUMAIN.` (450) | moteur proche |
| A7 JEU | 690–750 | les textes sortent (690–705) ; la caméra recule dans la meute | — | — |

Surimpression fabriquée dans ce mouvement : la fenêtre de l'échelle 8–336 (5,5 s, 10 % de l'écran) dont la main 210–336 (2,1 s, retrait
compris). Plein écran fabriqué : l'image de raccord 0–8 seulement.

## B — La meute à main humaine (750–1 650)

Courses : la **meute tout public** de `casting` (16 bots à main humaine, niveaux différents de l'échelle, même graine). Caméra du studio :
**travelling latéral** à hauteur de route, à la vitesse de la meute (la meute glisse lentement dans le cadre).

| plan | images | image | texte | son |
|---|---|---|---|---|
| B1 | 750–900 | le même travelling latéral, sans coupe depuis A, large sur les 16 | — | moteurs de la meute |
| B2 | 900–1 050 | **ils hésitent** : deux voitures qui louvoient avant une bosse, une qui freine | `LES BOTS GARDENT UNE MAIN HUMAINE` (900–1 185) | — |
| B3 | 1 050–1 200 | **un saut raté** : une voiture décolle trop tard et tombe sous la route | (suite) | chute |
| B4 | 1 200–1 350 | **doublé** : une voiture se fait passer par deux autres, en l'air | `LA MAIN DE ROBOT : L'EXPERT SEUL` (1 200–1 335) | — |
| B5 ralenti | 1 350–1 590 | **lent ralenti sur un bot qui se rattrape** (bord de route, réception de travers, sauvée). Vitesse : 1,0 à 1 350 → 0,2 à 1 400 → 0,2 jusqu'à 1 550 → 1,0 à 1 590 | — | son étiré, puis moteur qui repart |
| B6 | 1 590–1 620 | il revient dans la meute, la caméra recule | — | — |
| B7 silence | 1 620–1 650 | **demi-seconde de silence** : la meute allume la nitro | — | silence |

Le rattrapage est choisi par `casting` dans la meute (une vraie course, pas une mise en scène) ; le ralenti se fait par la carte image → temps de
course du studio.

## C — Le final en rafale (1 650–2 016)

Un plan par temps, chacun sous un angle différent, raccordés sur le mouvement (le sens de la voiture d'un plan continue dans le suivant).
Courses : le **jeu map par map** de `casting`, et les rejeux de `ch2` refilmés sous d'autres angles (demande à `ch2`).

| plan | images | image |
|---|---|---|
| R1 | 1 650–1 681 | **nitro** : gros plan arrière, la flamme qui s'allume sur le temps fort |
| R2 | 1 681–1 711 | **vrille** : de côté, caméra qui glisse le long d'une voiture qui vrille en l'air (pas d'orbite : l'orbite dans la vrille est au ch. 1) |
| R3 | 1 711–1 742 | **nuage** : la voiture crève un nuage, caméra en poursuite |
| R4 | 1 742–1 772 | **néons** : la ville sous la pluie, reflets sur la route, travelling au ras |
| R5 | 1 772–1 803 | **planète** : l'espace, la planète sous la route, plan large |
| R6 | 1 803–1 833 | Pics de Jade, la caméra descend derrière la voiture entre deux pics (pas de plongée de drone : elle est au ch. 1) |
| R7 | 1 833–1 864 | grotte, caméra embarquée |
| R8 | 1 864–1 894 | canyon, poursuite basse, raccourci |
| R9 | 1 894–1 925 | ailes ouvertes au-dessus de la mer, plongée |
| R10 | 1 925–1 955 | deux voitures de la meute qui se croisent en l'air |
| R11a | 1 955–1 970 | demi-temps : nitro, plan serré |
| R11b | 1 970–1 986 | demi-temps : pièces ramassées, plan serré |
| R12 | 1 986–2 016 | **la meute décolle ensemble** (même course que B), travelling latéral |

## D — Le temps arrêté (2 016–2 260)

Le seul de la fin (le ch. 1 a le sien). Il sert le final : c'est le silence avant le dernier impact, et il ramène dans la meute d'où part la montée.

| plan | images | image | son |
|---|---|---|---|
| D1 | 2 016 | **le temps se fige** au sommet du saut de groupe de R12 : plusieurs voitures se croisent en l'air, traînées, étincelles de nitro, nuages suspendus | la musique se coupe net ; un souffle grave tient |
| D2 | 2 016–2 230 | la caméra tourne de 200° autour de la scène figée (douce au départ et à l'arrivée), un peu au-dessus | — |
| D3 | 2 230–2 260 | **demi-seconde de silence** ; le temps repart en rampe (0 → 1) | silence |

## E — Le dernier atterrissage, la montée finale, le logo (2 260–3 000)

| plan | images | image | texte | son |
|---|---|---|---|---|
| E1 atterrissage | 2 260 | **la meute retombe sur la route sur le temps fort** (l'impact du jeu, la caméra encaisse ; pas d'éclair ajouté) | — | impact, NÉON DRIVE revient |
| E2 la montée | 2 280–2 626 | la caméra quitte la meute et monte (≈ 300 m, assez bas pour que le faisceau des traînées ait de la largeur), douce puis de plus en plus vite, en s'inclinant vers le bas ; la meute devient 16 points ; la route se révèle tout entière, couverte des traînées de **milliers de courses** (la pose longue, qui s'allume de 2 380 à 2 560) | — | moteurs qui s'éloignent |
| E3 la lumière monte | 2 540–2 626 | **proposé** : des traînées, la lumière se détache et monte vers le haut du cadre, où elle se rassemble en blocs | — | une montée |
| E4 le logo | 2 626 | le logo CASH CAR en pixel or est fait de cette lumière : le dernier bloc se pose sur le temps fort, éclair, puis un reflet le balaie | `CASH CAR` | **accord final** |
| E5 la signature | 2 748 | en dessous : `CASH CAR · [NOM DU COLLECTIF]` (mesure suivante) | `CASH CAR · [NOM DU COLLECTIF]` | le moteur s'éloigne |
| E6 tenue | 2 748–2 940 | le logo tient ; la caméra monte encore à peine ; les traînées continuent de couler sous lui | — | — |
| E7 noir | 2 940–3 000 | fondu au noir ; le logo s'éteint en dernier (2 966–2 994), les dernières images sont noires | — | la queue de l'accord |

La dernière image de la vidéo (2 999) est noire.

## Le jeu d'abord : le compte

Consigne de Sacha (6/12) : la vidéo est faite de vraies parties filmées dans le vrai jeu ; ce qui est fabriqué à part tombe à quelques
secondes, en surimpression légère, jamais à la place du jeu.

| ce qui est à l'écran | images | part du chapitre |
|---|---|---|
| **le jeu plein écran** (meute, rattrapage, rafale, temps arrêté, atterrissage, montée, pose longue) | 8–2 940 | **97,7 %** |
| fabriqué plein écran : l'échelle du raccord avec le ch. 6 | 0–8 | 0,3 % (0,13 s) |
| fabriqué en surimpression : la petite fenêtre de l'échelle (≈ 10 % de l'écran), dont la main de robot 210–336 | 8–336 | 5,5 s sur le jeu |
| fabriqué en surimpression : le logo fait de la lumière des traînées, la signature | 2 560–2 994 | 7,2 s sur le jeu |
| noir de fin | 2 940–3 000 | 1 s |

Dans l'animatique, « le jeu » est encore un petit monde de remplacement (boîtes colorées, une route) : chaque plan nomme la course et la caméra
qui le remplaceront (colonne « source » des annotations), tournées par le studio dans le vrai jeu, en régime max.

## Les choix de la nuit (Sacha dort : l'option la plus prudente, notée)

0. Redites avec le ch. 1 (verdict de la session chef) : pas de drone qui plonge ni d'orbite dans une vrille ici ; le temps arrêté du ch. 7 tourne de 200° (le ch. 1 fait un tour complet), sur un autre saut de groupe.

1. Signature sous le logo : **comme le script**, `CASH CAR · [NOM DU COLLECTIF]` ; le retrait de « CASH CAR » redondant reste proposé.
2. Dernière image : **noire** (2 999 l'est pour de bon ; le logo s'éteint de 2 966 à 2 994).
3. Le logo fait de la lumière des traînées : accordé par la session chef (6/12).
4. Titre : `07 · LE CHOIX`, posé sur le premier plan (règle commune).
5. Aucun éclair blanc de transition (à l'accord de 300 et à l'atterrissage de 2 260) : le jeu et la musique marquent seuls ces temps.

## Ce qui est à moi, ce qui vient des autres

| élément | qui | état |
|---|---|---|
| titre pixel du chapitre | `charte-son` (composant titre) | en attendant : l'animatique le dessine avec la police du jeu |
| la meute de fond du mouvement A | `casting` + `studio` | même travelling que B, en continu |
| l'échelle avec son trou | `ch3` (`ECHELLE-PRETE`, fusionnée) | montée dans l'animatique, en fenêtre |
| main de robot dorée (surimpression de 1,5 s) | **ch7** (`graphismes/main-robot.js`) | faite ; proposée à `ch6` pour que ses mains soient de la même famille |
| logo final + signature | **ch7** (`graphismes/logo-final.js`), d'après le logo de la charte quand il arrive | fait (provisoire) |
| textes NON. / RESTER HUMAIN. / meute | `charte-son` (animations de texte) | en attendant : l'animatique |
| meute tout public, rattrapage, saut raté, décollage groupé | `casting` | demande posée (`$VIDEO_LABO/demandes/ch7-pour-*.md`) |
| plans map par map de la rafale | `casting` + `ch2` | demande posée (`$VIDEO_LABO/demandes/ch7-pour-*.md`) |
| travelling latéral, orbite figée, ralenti, montée finale, pose longue | `studio` | demande posée (`$VIDEO_LABO/demandes/ch7-pour-*.md`) |

## Les contraintes du tournage

- **La route 0 seulement** (constat du casting, 6/12) : c'est la seule route commune à toutes les courses. La meute (A, B), la montée et les
  traînées (E) se tournent sur la route 0, entre 60 et 110 s de course. Jeu cashcar-v1627.
- Le décollage groupé de la graine 6000740 (10 voitures à 6,4 s) sert déjà au ch. 1 : ce chapitre en prend un autre, et son temps arrêté
  tourne de 200° (pas 360°) pour ne pas refaire le ch. 1.
- Aucun chiffre à l'écran pour l'instant ; s'il en vient un, sa source est notée dans `SUIVI.md`.

## Questions ouvertes pour Sacha

1. La signature sous le logo : le script dit `CASH CAR · [NOM DU COLLECTIF]` alors que le logo dit déjà CASH CAR. Proposition : sous le logo,
   seulement le nom du collectif. En attendant : comme le script.
2. La dernière image : noir (proposé) ou le logo qui tient jusqu'au bout.
3. Le logo fait de la lumière des traînées (E3–E4) : proposé à la place de « le logo apparaît au-dessus ».
4. Le titre du chapitre : `07 · LE CHOIX` proposé, pour ne pas dire « RESTER HUMAIN » deux fois en 7 s (le script : « Rester humain et fin »).
