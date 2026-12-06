# Chapitre 5 — Les galères : le découpage à l'image près

Fabriqué par `node ml/ecurie/portfolio/video-portfolio/chapitres/5-galeres/faire-decoupage.js` depuis `decoupage.js` (ne pas éditer à la main).

- Durée : **3300 images** à 60 i/s = 55 s (2:25 → 3:20 dans la vidéo).
- Grille : **128 BPM** (la boucle `niv-altitude`, 4 mesures en 7,5 s) ; un temps = 28,125 images, une mesure = 112,5 images ; 117,333 temps dans le chapitre.
- Phase : le premier temps tombe à l'image **0** du chapitre. **Provisoire** : à recaler sur la carte des temps de `charte-son` (une seule valeur à changer dans `decoupage.js`).
- **Le jeu d'abord** (Sacha, 6/12) : chaque plan est une vraie partie filmée ; le graphisme n'est qu'une surimpression légère (colonne « surimpression »).
- Colonnes « images » : [début, fin) en images du chapitre ; « vidéo » : le temps dans la vidéo complète (m:ss.image).

| plan | partie | temps | images | durée | vidéo | ce qu'on voit | surimpression | texte à l'écran (temps) | son | fabriqué par |
|---|---|---|---|---|---|---|---|---|---|---|
| P0 | ouverture | 0 → 2 | 0 → 56 | 56 img (0,933 s) | 2:25.00 | Depuis le chapitre 4, coupe franche sur la meute d'octobre : 24 voitures, toutes le MÊME cerveau (le champion du run de 300 générations, 5799d5bb1, gén. 290), lancées sur leur route (train.html de son commit, graine 44, manche au sol). Toute la galère 1 est UNE course en temps réel (course 25,9 → 40 s), coupée entre plusieurs caméras. | titre pixel du chapitre | « 05 · LES GALÈRES » (0,25, img 7) | moteurs | jeu (train.html, graine 44) |
| P1 | galère 1 | 2 → 10 | 56 → 281 | 225 img (3,75 s) | 2:25.56 | Poursuite basse dans la meute : ça roule bien, serré, vite. « GALÈRE 1 » s'imprime par-dessus sur les deux premiers temps. | bandeau GALÈRE 1 (2 temps), date | « GALÈRE 1 » (2, img 56)<br>« OCT. 2026 » (4,5, img 127) | son d'échec 8 bits, moteurs | jeu (train.html, graine 44) |
| P2 | galère 1 | 10 → 12 | 281 → 338 | 57 img (0,95 s) | 2:29.41 | Caméra posée au bord gauche de la route : la première voiture (n° 20, course 31,1 s) glisse hors du bord et tombe. | — | — | whoosh | jeu (train.html, graine 44) |
| P3 | galère 1 | 12 → 14 | 338 → 394 | 56 img (0,933 s) | 2:30.38 | Autre angle : les autres la suivent, une à une, au même endroit (même cerveau, même erreur). | — | — | whoosh × 3 | jeu (train.html, graine 44) |
| P4 | galère 1 | 14 → 18 | 394 → 506 | 112 img (1,867 s) | 2:31.34 | Poursuite d'une voiture qui tombe dans le vide sous la route ; sa jauge d'air (6 s, la règle de l'entraînement) se vide en surimpression. | jauge d'air (vraie valeur du rejeu) | — | vent, bip de la jauge | jeu (train.html, graine 44) |
| P5 | galère 1 | 18 → 30 | 506 → 844 | 338 img (5,633 s) | 2:33.26 | Caméra haute au-dessus du vide : la meute tombe ; à 6 s d'air, les voitures disparaissent l'une après l'autre (mort « airtime », course 37,1 → 38,3 s), chacune marquée d'une petite bouffée pixel. Ciel vide. | deux lignes de texte, bouffées pixel aux morts | « 300 GÉNÉRATIONS » (18, img 506)<br>« FIGURES : 0 » (27, img 759) | un « pop » par voiture, bip d'échec sur le 0 | jeu (train.html, graine 44) |
| P6 | galère 2 | 30 → 38 | 844 → 1069 | 225 img (3,75 s) | 2:39.04 | Le pilote d'élite SANS frein dans la grotte au palier 30, en course NATURELLE (casting : 6000925 route 8 ou 6000037 route 9, jeu v1627 ; à défaut l'épreuve 7 000 645) : poursuite basse, il prend de la vitesse vers la mine. « GALÈRE 2 » sur les deux premiers temps ; compteur de vitesse vivant. | bandeau GALÈRE 2, compteur de vitesse | « GALÈRE 2 » (30, img 844)<br>« PALIER 30 » (32,5, img 914) | son d'échec, moteur à fond | jeu (studio) |
| P7 | galère 2 | 38 → 42 | 1069 → 1181 | 112 img (1,867 s) | 2:42.49 | Ralenti du studio au bord de la mine (courbe « temps » ×0,25, voitures interpolées entre les images du jeu ; un temps de silence), puis la roche à pleine vitesse. | une ligne | « IL NE FREINAIT JAMAIS » (40, img 1125) | silence, crash | jeu (studio) |
| P8 | galère 2 | 42 → 46 | 1181 → 1294 | 113 img (1,883 s) | 2:44.41 | Retour arrière : la même approche, caméra de côté. En coin, la touche FREIN ↓ du bot, grise : il ne l'appuie jamais. | touche ↓ grise en coin | — | rembobinage court | jeu (studio) |
| P9 | galère 2 | 46 → 56 | 1294 → 1575 | 281 img (4,683 s) | 2:46.34 | Même graine, AVEC la règle du frein : sur le temps 46 la touche ↓ s'allume (vraies touches du rejeu), la vitesse tombe vers 400 m/s, il passe la mine et file dans la grotte. | touche ↓ allumée, compteur de vitesse | — | « ding », freinage, moteur qui repart | jeu (studio) |
| P10 | galère 2 | 56 → 62 | 1575 → 1744 | 169 img (2,817 s) | 2:51.15 | Il sort de la mine, caméra qui monte au-dessus de la grotte. En bas, les deux compteurs (16 mines chacun) se remplissent sur les temps. | deux rangées de 16 cases en bas | « SANS FREIN 4/16 » (56, img 1575)<br>« AVEC FREIN 12/16 » (58, img 1631) | une note par case | jeu (studio) |
| P11 | galère 3 | 62 → 70 | 1744 → 1969 | 225 img (3,75 s) | 2:54.04 | Sept vraies courses, une par barreau de l'échelle (casting), une coupe par temps : sur chacune un tampon BOT s'abat. « GALÈRE 3 » sur les deux premiers temps. | bandeau GALÈRE 3, tampon BOT (×7) | « GALÈRE 3 » (62, img 1744)<br>« LE JUGE RECONNAÎT TOUS LES BOTS » (64, img 1800) | son d'échec, un tampon par coupe | jeu (studio) |
| P12 | galère 3 | 70 → 78 | 1969 → 2194 | 225 img (3,75 s) | 2:57.49 | Léo, un vrai joueur : sa course du 24/11 (nuages), posée sur la route 0 de la graine 6000740, voiture fantôme ; il décolle (75 m). Silence (76 → 77), tampon BOT au temps 77. | étiquette LÉO, tampon BOT | « LÉO · VRAI JOUEUR » (71, img 1997)<br>« ET AUSSI LÉO » (77, img 2166) | silence, tampon, son comique | jeu (studio, fantôme) |
| P13 | galère 3 | 78 → 96 | 2194 → 2700 | 506 img (8,433 s) | 3:01.34 | Route 0 de 6000740, les deux voitures aux MÊMES secondes de course (départ commun), caméra de côté puis drone qui suit : le fantôme de Sacha (sa course du 23/11 à 19 h 44, nuages) décolle vers 8,8 s, monte à 221 m et coupe 3,2 km en 4,5 s (vol posé à 13,25 s) ; le bot témoin fait un saut de 54 m avec la meute (9 s), puis reste collé à la route (h = 0 pendant 21 s, de 1 800 à 4 200 m). Sacha se pose 2,3 km devant. Hauteurs vivantes au-dessus des deux voitures. | deux étiquettes de hauteur, une ligne | « SACHA  n M » (79, img 2222)<br>« BOT  n M » (79, img 2222)<br>« +2,3 KM » (90, img 2531)<br>« VOL MÉDIAN : 38 m · 5 m » (92, img 2588) | whoosh du vol | jeu (studio, fantôme) |
| P14 | cent morts | 96 → 114,5 | 2700 → 3220 | 520 img (8,667 s) | 3:10.00 | Cent vrais crashs filmés : 1 par temps (les 4 plus beaux en plein écran), puis 2, 4, 8 et 16 par temps ; puis, dès le temps 100, la caméra recule au rythme des crashs (côté visible = √ des cases posées : l'écran reste plein) jusqu'à 10 × 10. Le compteur de morts suit. | compteur de morts | « MORTS » (96, img 2700) | un crash par case, de plus en plus serrés | jeu (studio, grille) |
| P15 | cent morts | 114,5 → 117,333 | 3220 → 3300 | 80 img (1,333 s) | 3:18.40 | La grille pleine continue de vivre, le compteur tamponne 100. Dernière image du chapitre (le chapitre 6 fait sa transition depuis elle). | tampon 100 | « 100 » (114,5, img 3220) | tampon, silence | jeu (studio, grille) |

## La grille des cent morts

Une case par crash filmé. Rythme : 1 case par temps pendant 4 temps, puis 2, 4, 8 par temps (4 temps chacun), puis 16 par temps pendant 2,5 temps. Les 4 premiers crashs passent en plein écran (un chasse l'autre) ; puis la caméra recule au rythme des crashs (côté visible = √ des cases posées, l'écran reste plein) jusqu'à 10 × 10.

| cases | arrivent du temps | au temps | images | côté visible à la fin du lot |
|---|---|---|---|---|
| 1 à 4 | 96 | 99 | 2700 → 2784 | 1 × 1 |
| 5 à 12 | 100 | 103,5 | 2813 → 2911 | 3.5 × 3.5 |
| 13 à 16 | 104 | 104,75 | 2925 → 2946 | 4 × 4 |
| 17 à 28 | 105 | 107,75 | 2953 → 3030 | 5.3 × 5.3 |
| 29 à 60 | 108 | 111,875 | 3038 → 3146 | 7.7 × 7.7 |
| 61 à 100 | 112 | 114,438 | 3150 → 3219 | 10 × 10 |

## Contrôles

- Plans bout à bout, sans trou : **oui** ; dernière image : 3300 (attendu 3300).
