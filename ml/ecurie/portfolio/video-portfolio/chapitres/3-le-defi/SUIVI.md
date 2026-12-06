# Chapitre 3 — Le défi (1:00–1:30) : le suivi

Session `ch3`, branche `claude/video-ch3-le-defi-ecda3e` (partie de `video-portfolio`, fusionnée jusqu'à 73556a0f9). Labo : `$VIDEO_LABO/ch3/`.
À lire avec `DECOUPAGE.md` (chaque plan à l'image près) ; la partition qui le code : `partition.js`.

## Où on en est (6/12/2026)

**Version 3 : le jeu d'abord** (Sacha, relayé le 6/12 : « il faut qu'on montre le jeu, des visuels », « pas trop de générations 3D »). Les
7 plans sont de vraies parties filmées dans le jeu ; l'échelle n'est plus qu'une petite surimpression de 2,9 s ; la ville du code est abandonnée.

| quoi | état |
|---|---|
| Découpage à l'image près, calé sur garage-lofi (82 temps/min, 30 s = 41 temps) | **fait** (`DECOUPAGE.md` v3, `partition.js` v3) |
| L'échelle, composant commun ch3 / ch6 / ch7 | **livrée** (`echelle/`, signal `ECHELLE-PRETE`) ; ch6 et ch7 prévenus qu'elle ne sert plus qu'en surimpression |
| Animatique v2c (maquette close, ACCORDÉE) | **faite** : `$VIDEO_LABO/ch3/ch3-animatique-v2.mp4`, planche `ch3-animatique-v2-planche.png` ; soumise à la session chef (`validation/ch3-decoupage-animatique-v2.md`) |
| Plans A1–C3 tournés au studio | **A1+A2 tourné et ACCORDÉ** (v4) ; **en file au studio** (`demandes/ch3-plans-pour-studio/`, dans l'ordre du verdict v2c) : 1) `ch3-a1a2-essai` (fantômes m1–m8), 2) `ch3-c2c3` (4K), 3) `ch3-b1b2` (meute de niveaux 6001147 après 8,6 s, l'éventail de très haut : ch1 a le décollage) |
| L'expert (B2) | le vrai expert existe (`d1760aa670de`), rejoué en régime allégé seulement (`CASTING-expert-ALLEGE`, graines 6000481…) ; en attendant `CASTING-expert-max-PRET` : **version de secours** (suite du plan B1, la petite échelle allume le socle d'or ; aucune voiture dite « l'expert ») |
| Charte, réglages, carte des temps | **attend** `charte-son` (`CHARTE-PRETE`, `REGLAGES-PRETS`) |
| Essai de 10 s, chapitre complet, planche contact, accord de Sacha | à faire |

## Ce qui est fabriqué et comment

- **Partition** (`partition.js`) : `T(b)` = l'image du temps b ; plans (avec la vue de chaque plan et le ralenti de B1), fantômes, petite
  échelle, textes, raccord, notes. Un seul décalage (`DECALAGE`) à corriger d'après la carte des temps de `charte-son`.
- **Le fond de la maquette** : `outils/monter-maquette.js` colle les films de la salle de projection (`$VIDEO_LABO/ch3/projo/videos/`) d'après
  `animatique/montage-maquette.json` en un fond de 1 800 images exactement (`$VIDEO_LABO/ch3/fond-maquette.mp4`, ffmpeg).
- **Animatique** (`animatique/animatique.html`) : le fond, les textes, la petite échelle, et des notes de maquette en petit en haut à droite
  (le film utilisé, ce que le studio tournera). `?image=N`, `?planche=1`, `?encoder=1`, `?notes=0`.
- **Rendu sans écran** : sous le verrou commun, dans la même commande :
  `verrou-banc.sh prendre "ch3" ; VIDEO_LABO=<labo> node outils/rendre.js "animatique.html?encoder=1&nom=x.mp4" ; verrou-banc.sh rendre`.
- **Voir en direct** : `outils/serveur.js` (port 8793 ; sert aussi `/labo/fond-maquette.mp4`, avec les plages).
- Abandonnés mais gardés pour mémoire : `ville/` et `donnees/ville-du-code.json` (la ville du code, version 2).

## Les décisions prises seul (réversibles)

- **Toutes les coupes sur les temps** ; le titre (1 s) posé SUR le premier plan, pas devant.
- **Les niveaux par de vraies voitures** (B1) : la meute du casting, des bots de niveaux différents sur la même route, au décollage groupé ;
  **aucun chiffre de niveau collé sur les voitures** (seuls 1 à 6 existent, on ne numérote pas au hasard).
- **La petite échelle en contour** (le but : des places à remplir), 2,9 s dans le coin bas droit, puis elle se défait.
- **Le collectif** : remplacé par le jeu dans sa beauté (C1 : un vol de nuit en orbite ; C2 : les traînées de la meute vues d'en haut).
- **Raccord 100 % jeu** vers ch4 : la caméra monte, la route devient un trait rose horizontal, le décor s'éteint ; repli : fondu au noir.
- **Les capitales accentuées** : la police pixel n'en a pas (É s'y dessine en é) ; la page dessine E puis l'accent en deux pixels.

## Les chiffres et leurs sources

Aucun chiffre n'est affiché à l'écran dans ce chapitre.

| ce qu'on voit | la source |
|---|---|
| 30 marches en contour, petite échelle | le plan de Sacha (24/11, 28/11 : un niveau par palier, 1 à 30, plus l'expert ; `ml/ecurie/PASSATION.md` § 1). **Des places à remplir, pas 30 bots** : à main humaine seuls 1 à 6 existent (`ml/ecurie/ECHELLE.md`). |
| les voitures de B1 (maquette) | la meute du casting, graine 6000740, route 0 (`$VIDEO_LABO/casting/meute/`) : témoin, machine-reaction, main lente, rejouées exactement dans la salle de projection |

## Questions (cette nuit, la session chef juge à la place de Sacha)

1. Les niveaux montrés **par la meute au décollage** (sans chiffres sur les voitures) et la petite échelle en contour : soumis à la session chef.
2. B2 : le génome de l'expert n'arrivera pas cette nuit ; version de secours prise (la plus prudente).
3. Textes de C : je garde ceux du script ; plus courts possibles : « CODÉ PAR LE COLLECTIF · ASSISTÉ PAR L'IA » et « MACHINE LEARNING · CLAUDE FABLE ».

## Le journal

| quand | quoi |
|---|---|
| 6/12 | Lecture du SUIVI commun, du script, de la passation et de l'échelle ; grille de garage-lofi ; `DECOUPAGE.md` v1. |
| 6/12 | L'échelle (`echelle/echelle.js`), la partition, l'animatique ; décision de Sacha (pas de plans réels) : la ville du code remplace C ; animatique v1 encodée et vérifiée ; échelle livrée (`ECHELLE-PRETE`), avec la forme courte et le balayage demandés par `ch6`. |
| 6/12 | Consigne « le jeu d'abord » : `DECOUPAGE.md` v3 et `partition.js` v3 (tout en vraies parties) ; demandes à studio, casting, ch4, ch6, ch7, charte-son mises à jour ; animatique v2 montée sur les films de la salle de projection. |
| 6/12, 3 h 30 | ffprobe de l'animatique v2 : h264 1920 × 1080, 60/1, 1 800 images, 30,000 s ; contrôle image par image contre le fond (17 points, 40–46 dB). Trois films exacts (témoin, machine-reaction, main lente) ; fond de 1 800 images ; B2 en version de secours ; animatique v2 encodée, planche ; soumission à la session chef. |
| 6/12, 4 h | Verdict v2 : ACCORDÉ avec corrections. Studio et réglages fusionnés (claude/video-studio-fadcd6, claude/video-charte-son-f87752). Textes à 36 px en bas à gauche ; petite échelle sans cadre, posée en lumière ; plans studio écrits : `plans/ch3-c2c3.json` (C2 la meute d'en haut, C3 la montée) et `plans/ch3-a1a2-essai.json` (essai de 10 s, 7 fantômes de la meute du studio en attendant les 12 du casting en régime max) ; fin sans fondu (quart de tour au montage). |
| 6/12, 4 h 35 | Verdict v2b : ACCORDÉ, trois retouches faites : socle d'or collé à la marche 30 (option `vide:false` de l'échelle), crédits qui s'effacent d'un bloc en 12 images, plan C2+C3 du studio en sortie 4K (le quart de tour ×1,78 reste net ; roulis animé redemandé au studio). |
| 6/12, 5 h | Verdict v2c : ACCORDÉ, maquette close, place au tournage. Plan B1 écrit sur la meute de niveaux accordée (`plans/ch3-b1b2.json` : g6001147, 7 bots en max, drone large, ralenti ×0,35 au sommet du vol) ; ses rejeux copiés dans `studio/labo/` ; les trois plans en file au studio dans l'ordre du chef. B2 : version de secours tant que l'expert n'est pas rejoué en max. |
| 6/12, 5 h 15 | Plan B2 de l'expert écrit et gardé (`plans/ch3-b2-expert.json`, non déposé) : l'expert seul sur la route 0 de 6000481, ligne droite sous nitro (course 22,3 → 25,2 s, 430-500 km/h d'après la course en allégé), travelling au ras de la route qui se fait doubler. Déposé au studio dès `CASTING-expert-max-PRET`, après revérification des instants sur la trajectoire max. |
| 6/12, 5 h 40 | Correction de la chef : ch1 prend le décollage de 6001147 (6,8 → 8,6 s, M1). Demande au casting d'un autre saut de groupe ; B1 réécrit en repli : même meute après 8,6 s, éventail vu de très haut (180 → 380 m), sans champion-ryzen (1,9 m de flèche tenue à 9,5 s), remplacé dans la file du studio. |
| 6/12, 6 h 15 | Essai A1+A2 tourné (exact 8/8) mais refusé par moi-même : fantômes m1–m8 empilés à 0 m sur la voiture seule, taches noires (défaut d'étalonnage du studio, corrigé), 42 images noires (correction du studio à venir). Le casting : 6 fantômes écartés introuvables en max ; 3 vrais fantômes pendant 4 s (6000740, 14-18 s). Plan `plans/ch3-a1a2-v2.json` en tête de la file. Essai v1 soumis à la chef avec ces constats. |
| 6/12, 6 h 30 | La chef approuve A1+A2 v2 (3 vrais fantômes, 6000740 12,4 → 18 s, juste après le L de ch1 qui s'arrête à 12,40 : pas de chevauchement). Le texte « DES BOTS QU'ON NE DISTINGUE PAS D'UN JOUEUR » (images 395-593) tombe dans la fenêtre des fantômes (ils sont tous là de 263 à 613). |
| 6/12, 6 h 50 | A1+A2 v2 tourné : exact 4/4, aucune tache noire (au plus le toit noir de la caisse), image 0 réelle ; les trois fantômes se lisent (images 290-330). Montage `ch3/ch3-essai-a1a2-v2.mp4` ; soumis (`validation/ch3-essai-a1a2-v2.md`). Point faible : la caisse entre dans le cadre vers 1,5 s. |
| 6/12, 7 h 10 | Verdict A1+A2 v2 : plan ACCORDÉ ; texte 36 px refusé. La phrase clé passe à 56 px en haut à gauche sur deux lignes, avec le halo sombre de la charte (ombre 2 px, flou 12 px, 60 % de noir) sous tous les textes. Retournage v3 en priorité 1 : départ à 13,0 s de course (l'image 0 de la v2 était floue : tapis jaune, pièces géantes) ; `avance` gardé à +2 m (la caisse est dans le cadre dès l'image 0, avec de l'espace devant son nez). |
| 6/12, 7 h 20 | A1+A2 v3 tourné (exact 4/4, tapis jaune parti) mais la carrosserie de la caisse n'apparaît qu'à l'image 80 (v2 : 61) : ~30 images de jeu après le début du plan, défaut du studio (signalé). v4 : 45 images d'élan à vitesse réelle (course 12,2 → 12,95), coupées au montage, rampe nette au point de coupe. |
| 6/12, 7 h 45 | A1+A2 v4 tourné (exact 4/4) : carrosserie complète à la première image gardée. Film de travail `ch3/ch3-travail-v3.mp4` (1 800 images, 30,000 s) : A1+A2 du studio (images 45-658 de v4) + maquette v2c, sans notes ; remplace v2c dans le film de travail commun. v4 soumis (images 0, 20, 450). |
| 6/12, 9 h | charte-son a pris `ch3-travail-v3.mp4` dans le film de travail (v2, eeacd03c9). Pour le FICHIER FINAL du chapitre, `verifier.cjs` refuse l'encodeur de la page (échelle de temps 60, GOP 60, transfert iec61966-2-1, avcC différente, pas de WAV) : le final passera par l'encodeur commun (`reglages/encodeur.js`, ou `ffmpegSortie` de `reglages.json` + `setsar=0`, `-chroma_sample_location unspecified`) avec son WAV (images × 800 échantillons). |
| 6/12, 9 h 15 | **A1+A2 v4 ACCORDÉ pour le chapitre** (le titre reste à sa place fixe de la charte). Les plans C2+C3 et B1 en file reçoivent les mêmes 45 images d'élan (point net à 0,75 s), avant leur tournage. |
| 6/12, 10 h | Studio corrigé (0fac6e96b, `&lier=0`) : la v5 de A1+A2 est retirée (règle de la chef : reprises ciblées) ; **v4 reste le plan accordé** (45 images d'élan = 0,75 s de jeu, au-delà des 0,6 s du garde ; caisse complète à la coupe). C2+C3 et B1 se tournent avec le studio corrigé (contrôle `_plan.garde.ok`). |
| 6/12, 10 h 20 | C2+C3 v1 tourné (exact 8/8, garde ok) mais refusé par moi-même, refus confirmé par la chef : traversées m3/m6 et m1/m8, meute qui sort du cadre en fin de C2. **v2 : m3 et m8 masqués** (`visible: false`) : leurs caisses traversaient m6 et m1 à l'écran ; les 6 autres sont de vraies courses à 0 m, rien n'est déplacé, et aucun chiffre à l'écran ne compte la meute. Drone et montée sur la cible `barycentre` avec de l'avance dans le sens de marche, `utile` = images 45-439. |
| 6/12, 10 h 30 | `CASTING-expert-PRET` v3 (régime MAX, contrôle studio EXACT). B2 vérifié sur la trajectoire max : l'ancien moment (22,3 → 25,2 s) est dans les dépassements de ch6 (21 → 33 s) ; B2 passe à **54,0 → 56,92 s, route « EN ORBITE »**, au sol sous nitro, 585 → 650 km/h, ligne presque droite. Plan `plans/ch3-b2-expert.json` (45 images d'élan) déposé, à tourner sur le labo `casting/max` (la copie du studio est la course en allégé). |
| 6/12, 10 h 45 | C1 n'avait pas de plan studio : `plans/ch3-c1-vol.json`, le vol de l'expert en max au-dessus de Crypto City (bord à 40,43 s, plongée de 67 m, 2,8 s sans saut de position ; le changement de route de 43,23 s reste hors du plan), orbite lente au-dessus de lui, 45 images d'élan. En file au studio. |
| 6/12, 11 h | B1 v1 tourné (exact 6/6, garde ok, aucune traversée) mais refusé par moi-même : caisses de 6-50 px (médiane 15-23), on voit la route et pas les bots. **v2** (`plans/ch3-b1-v2.json`) : 6001147, course 19,4 → 23,4 s, les 4 bots à moins de 80 m (main lente, machine, génération 51 à moins de 40 m ; le témoin revient de son vol parmi eux à 22,2 s), drone barycentre à 45-55 m. **Flèche tenue et génération 215 masquées** (`visible: false`) : trop loin pour le cadre (145-500 m), vraies courses, rien de déplacé, aucun chiffre ne compte les bots. |
| 6/12, 11 h 15 | Verdict B1 v1 : refus confirmé ; v2 accordée dans son principe avec le témoin ≥ 120 px à son atterrissage (22,2 s), les autres ≥ 60 px. Mesure : à 22,2 s les 4 s'étalent sur 91 m (main lente +40, machine −35, meneur −51) : pas de cadre commun. **B1 v2b** : sujet le témoin, drone devant lui qui regarde en arrière, haut pendant son vol (70 m) puis à 22 m à l'atterrissage (≈ 135 px attendus), la machine et le meneur qui le rattrapent (≈ 63 / 51 px) ; fin à 23,2 s quand la machine le passe. Les images 280-440 de B1 v1 (les boucles de la route) sont gardées pour l'assemblage (respiration possible). |
| 6/12, 12 h 05 | Branches charte-son et studio fusionnées (charte, lecteur-plan). **Page du montage final** `montage/montage.html` + `montage/montage-ch3.json` : les 5 films du studio bout à bout (A1-A2 v4 45→658, B1 v2b 44→483, B2 45→219, C1 45→220, C2-C3 v2 45→439 = 1 800 images ; l'image 44 de A1-A2 v4 n'a pas encore la carrosserie, B1 donne une image de plus), charte (titre, phrase clé 56 px en haut, textes du bas 42 px), petite échelle en lumière sur le film, quart de tour de C3, encodeur commun. Un film pas encore tourné est pris dans le fond de la maquette (sans texte). Essai 0-800 : `verifier` ok, 6 i/s. |
