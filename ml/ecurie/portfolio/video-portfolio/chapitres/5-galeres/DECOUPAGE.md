# Chapitre 5 — Les galères : le découpage à l'image près

Fabriqué par `node ml/ecurie/portfolio/video-portfolio/chapitres/5-galeres/faire-decoupage.js` depuis `decoupage.js` (ne pas éditer à la main).

- Durée : **3300 images** à 60 i/s = 55 s (2:25 → 3:20 dans la vidéo).
- Grille : **128 BPM** (la boucle `niv-altitude`, 4 mesures en 7,5 s) ; un temps = 28,125 images, une mesure = 112,5 images ; 117,333 temps dans le chapitre.
- Phase : le premier temps tombe à l'image **0** du chapitre. **Provisoire** : à recaler sur la carte des temps de `charte-son` (une seule valeur à changer dans `decoupage.js`).
- **Le jeu d'abord** (Sacha, 6/12) : chaque plan est une vraie partie filmée ; le graphisme n'est qu'une surimpression légère (colonne « surimpression »).
- Colonnes « images » : [début, fin) en images du chapitre ; « vidéo » : le temps dans la vidéo complète (m:ss.image).

| plan | partie | temps | images | durée | vidéo | ce qu'on voit | surimpression | texte à l'écran (temps) | son | fabriqué par |
|---|---|---|---|---|---|---|---|---|---|---|
| P0 | ouverture | 0 → 2 | 0 → 56 | 56 img (0,933 s) | 2:25.00 | Depuis le chapitre 4, coupe franche sur la meute d'octobre : 24 voitures, toutes le MÊME cerveau (le champion du run de 300 générations, 5799d5bb1, gén. 290), sur leur route (train.html de son commit, graine 44, manche au sol). Toute la galère 1 est UNE course en temps réel (course 29,46 → 39,30 s), coupée entre plusieurs caméras. | titre pixel du chapitre | « 05 · LES GALÈRES » (0,25, img 7) | moteurs | jeu (train.html, graine 44) |
| P1 | galère 1 | 2 → 6 | 56 → 169 | 113 img (1,883 s) | 2:25.56 | Caméra posée au bord gauche de la route, la meute arrive : la première voiture (n° 20, course 31,10 s, temps 3,5) glisse hors du bord et tombe. « GALÈRE 1 » sur les deux premiers temps. | bandeau GALÈRE 1 (2 temps), date | « GALÈRE 1 » (2, img 56)<br>« OCT. 2026 » (4, img 113) | son d'échec 8 bits, whoosh | jeu (train.html, graine 44) |
| P2 | galère 1 | 6 → 8 | 169 → 225 | 56 img (0,933 s) | 2:27.49 | Autre angle : les autres la suivent, une à une, au même endroit (même cerveau, même erreur ; 10 voitures entre 31,1 et 32,3 s). | — | — | whoosh × 3 | jeu (train.html, graine 44) |
| P3 | galère 1 | 8 → 12 | 225 → 338 | 113 img (1,883 s) | 2:28.45 | Poursuite d'une voiture qui tombe dans le vide sous la route ; sa jauge d'air (6 s, la règle de l'entraînement, AIR_MAX) se vide en surimpression. | jauge d'air (vraie valeur du rejeu) | — | vent, bip de la jauge | jeu (train.html, graine 44) |
| P4 | galère 1 | 12 → 21 | 338 → 591 | 253 img (4,217 s) | 2:30.38 | Caméra haute au-dessus du vide : la meute tombe ; à 6 s d'air, les voitures disparaissent l'une après l'autre (mort « airtime », course 37,12 → 38,28 s, temps 16,3 → 18,8 ; le jeu d'entraînement les efface, sans explosion), chacune marquée d'une petite bouffée pixel. Ciel vide. | deux lignes de texte, bouffées pixel aux morts | « 300 GÉNÉRATIONS » (12, img 338)<br>« FIGURES : 0 » (19, img 534) | un « pop » par voiture, bip d'échec sur le 0 | jeu (train.html, graine 44) |
| P5 | galère 2 | 21 → 29 | 591 → 816 | 225 img (3,75 s) | 2:34.51 | machine, le pilote d'élite SANS frein, dans l'ÉPREUVE de la mine (épreuve 7 000 645, palier 30 imposé, régime allégé de l'épreuve : PLAN PRINCIPAL, décision de la session chef le 6/12 ; 7 000 172 abandonnée) : poursuite basse vers la mine ; il entre dans le S à 1857 km/h, décolle ; caméra fixe 15 m avant la roche, un peu de côté, la voiture arrive vers nous ; ralenti ×0,25 juste avant l'impact ; la roche sur le temps 29. | carton GALÈRE 2, mention ÉPREUVE · PALIER 30, compteur KM/H du jeu (éteint à la mort) | « GALÈRE 2 » (21, img 591)<br>« ÉPREUVE · PALIER 30 » (23,5, img 661) | conduite du jeu, 0,5 s de silence avant la roche | jeu (studio) |
| P6 | galère 2 | 29 → 31 | 816 → 872 | 56 img (0,933 s) | 2:38.36 | La vraie explosion du jeu contre la roche ; la caméra recule et monte. | une ligne | « IL NE FREINAIT JAMAIS » (29, img 816) | crash | jeu (studio) |
| P7 | galère 2 | 31 → 32 | 872 → 900 | 28 img (0,467 s) | 2:39.32 | Coupe : frein-60, le même cerveau plus la règle du frein, même épreuve, même graine, quelques secondes avant la mine. En coin, la touche FREIN ↓ grise. | touche ↓ grise | — | conduite du jeu | jeu (studio) |
| P8 | galère 2 | 32 → 47 | 900 → 1322 | 422 img (7,033 s) | 2:40.00 | Premier frein sur le temps 32 (vraies touches du rejeu : la touche ↓ s'allume à chaque coup) ; il entre dans le S à 1289 km/h (en regard : SANS FREIN, ICI : 1857), passe l'endroit de la mort (IL PASSE., temps ~39) et file dans la grotte. | touche ↓ allumée, compteur KM/H, comparaison SANS FREIN, ICI | « LE MÊME, AVEC UN FREIN » (33, img 928)<br>« IL PASSE. » (39, img 1097) | conduite du jeu, freinage | jeu (studio) |
| P9 | galère 2 | 47 → 53 | 1322 → 1491 | 169 img (2,817 s) | 2:47.02 | Il sort de la mine, caméra qui monte au-dessus de la grotte. En bas, les deux compteurs (16 mines chacun) se remplissent sur les temps. | deux rangées de 16 cases en bas | « SANS FREIN 4/16 » (47, img 1322)<br>« AVEC FREIN 12/16 » (49, img 1378) | une note par case | jeu (studio) |
| P10 | galère 3 | 53 → 61 | 1491 → 1716 | 225 img (3,75 s) | 2:49.51 | Sept vraies courses, une par barreau de l'échelle (casting), une coupe par temps : sur chacune un tampon BOT s'abat. « GALÈRE 3 » sur les deux premiers temps. | bandeau GALÈRE 3, tampon BOT (×7) | « GALÈRE 3 » (53, img 1491)<br>« LE JUGE RECONNAÎT TOUS LES BOTS » (55, img 1547) | son d'échec, un tampon par coupe | jeu (studio) |
| P11 | galère 3 | 61 → 69 | 1716 → 1941 | 225 img (3,75 s) | 2:53.36 | Léo, un vrai joueur : sa course du 24/11 (nuages), posée sur la route 0 de la graine 6000740, voiture fantôme ; il décolle (75 m). Silence (67 → 68), tampon BOT au temps 68. | étiquette LÉO, tampon BOT | « LÉO · VRAI JOUEUR » (62, img 1744)<br>« ET AUSSI LÉO » (68, img 1913) | silence, tampon, son comique | jeu (studio, fantôme) |
| P12 | galère 3 | 69 → 87 | 1941 → 2447 | 506 img (8,433 s) | 2:57.21 | Route 0 de 6000740, les deux voitures aux MÊMES secondes de course (départ commun), caméra de côté puis drone qui suit : le fantôme de Sacha (sa course du 23/11 à 19 h 44, nuages) décolle vers 8,8 s, monte à 221 m et coupe 3,2 km en 4,5 s (vol posé à 13,25 s) ; le bot témoin fait un saut de 54 m avec la meute (9 s), puis reste collé à la route (h = 0 pendant 21 s, de 1 800 à 4 200 m). Sacha se pose 2,3 km devant. Hauteurs vivantes au-dessus des deux voitures. | deux étiquettes de hauteur, une ligne | « SACHA  n M » (70, img 1969)<br>« BOT  n M » (70, img 1969)<br>« +2,3 KM » (81, img 2278)<br>« VOL MÉDIAN : 38 m · 5 m » (83, img 2334) | whoosh du vol | jeu (studio, fantôme) |
| P13 | cent morts | 87 → 110,75 | 2447 → 3115 | 668 img (11,133 s) | 3:05.47 | Cent vrais crashs filmés : 1 par temps (les 6 plus beaux en plein écran), puis 2, 4, 8 et 16 par temps ; puis, dès le temps 93, la caméra recule au rythme des crashs (côté visible = √ des cases posées : l'écran reste plein) jusqu'à 10 × 10. Le compteur de morts suit. | compteur de morts | « MORTS » (87, img 2447) | un crash par case, de plus en plus serrés | jeu (studio, grille) |
| P14 | cent morts | 110,75 → 117,333 | 3115 → 3300 | 185 img (3,083 s) | 3:16.55 | La grille pleine continue de vivre, le compteur tamponne 100. Dernière image du chapitre (le chapitre 6 fait sa transition depuis elle). | tampon 100 | « 100 » (110,75, img 3115) | tampon, silence | jeu (studio, grille) |

## La grille des cent morts

Une case par crash filmé. Rythme : 1 case par temps pendant 6 temps, puis 2 par temps (6 temps), 4 par temps (6 temps), 8 par temps (4 temps), puis 16 par temps. Les 6 premiers crashs passent en plein écran (un chasse l'autre) ; puis la caméra recule au rythme des crashs (côté visible = √ des cases posées, l'écran reste plein) jusqu'à 10 × 10.

| cases | arrivent du temps | au temps | images | côté visible à la fin du lot |
|---|---|---|---|---|
| 1 à 6 | 87 | 92 | 2447 → 2588 | 1 × 1 |
| 7 à 18 | 93 | 98,5 | 2616 → 2770 | 4,2 × 4,2 |
| 19 à 42 | 99 | 104,75 | 2784 → 2946 | 6,5 × 6,5 |
| 43 à 74 | 105 | 108,875 | 2953 → 3062 | 8,6 × 8,6 |
| 75 à 100 | 109 | 110,563 | 3066 → 3110 | 10 × 10 |

## Contrôles

- Plans bout à bout, sans trou : **oui** ; dernière image : 3300 (attendu 3300).
