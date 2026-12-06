# Chapitre 5 — Les galères : le découpage à l'image près

Fabriqué par `node ml/ecurie/portfolio/video-portfolio/chapitres/5-galeres/faire-decoupage.js` depuis `decoupage.js` (ne pas éditer à la main).

- Durée : **3300 images** à 60 i/s = 55 s (2:25 → 3:20 dans la vidéo).
- Grille : **128 BPM** (la boucle `niv-altitude`, 4 mesures en 7,5 s) ; un temps = 28,125 images, une mesure = 112,5 images ; 117,333 temps dans le chapitre.
- Phase : le premier temps tombe à l'image **0** du chapitre. **Provisoire** : à recaler sur la carte des temps de `charte-son` (une seule valeur à changer dans `decoupage.js`).
- Colonnes « images » : [début, fin) en images du chapitre ; « vidéo » : le temps dans la vidéo complète (m:ss.image).

| plan | partie | temps | images | durée | vidéo | ce qu'on voit | texte à l'écran (temps) | son | fabriqué par |
|---|---|---|---|---|---|---|---|---|---|
| P0 | ouverture | 0 → 2 | 0 → 56 | 56 img (0,933 s) | 2:25.00 | Transition depuis le chapitre 4 (sa dernière image se défait en gros pixels vers le noir), puis le titre pixel du chapitre. | « 05 · LES GALÈRES » (0,5, img 14) | souffle court qui retombe | graphisme |
| P1 | galère 1 | 2 → 4 | 56 → 113 | 57 img (0,95 s) | 2:25.56 | Carton pixel GALÈRE 1. | « GALÈRE 1 » (2, img 56) | son d'échec 8 bits (charte-son) | carton |
| P2 | galère 1 | 4 → 10 | 113 → 281 | 168 img (2,8 s) | 2:26.53 | La meute des 24 voitures du run de 300 générations (champion de 5799d5bb1, dans train.html, la copie du jeu de l'époque) : ça roule bien, caméra de poursuite basse. | « OCT. 2026 » (4,5, img 127) | moteurs | film-train |
| P3 | galère 1 | 10 → 12 | 281 → 338 | 57 img (0,95 s) | 2:29.41 | Une voiture quitte la route par le bord : elle décolle. | — | whoosh | film-train |
| P4 | galère 1 | 12 → 14 | 338 → 394 | 56 img (0,933 s) | 2:30.38 | La jauge d'air (6 s) se vide, la voiture ne revient pas : elle explose en l'air. Silence d'un temps avant l'impact (13 → 14). | — | silence, puis explosion | film-train |
| P5 | galère 1 | 14 → 16 | 394 → 450 | 56 img (0,933 s) | 2:31.34 | Deuxième voiture, autre angle : explose en l'air. | — | explosion | film-train |
| P6 | galère 1 | 16 → 18 | 450 → 506 | 56 img (0,933 s) | 2:32.30 | Troisième, de face : explose en l'air. | — | explosion | film-train |
| P7 | galère 1 | 18 → 30 | 506 → 844 | 338 img (5,633 s) | 2:33.26 | Drone haut au-dessus de la meute : les voitures sortent et éclatent l'une après l'autre. Les deux lignes tombent sur les temps. | « 300 GÉNÉRATIONS » (18, img 506)<br>« FIGURES : 0 » (22, img 619) | explosions lointaines, bip d'échec sur le 0 | film-train |
| P8 | galère 2 | 30 → 32 | 844 → 900 | 56 img (0,933 s) | 2:39.04 | Carton pixel GALÈRE 2. | « GALÈRE 2 » (30, img 844) | son d'échec 8 bits | carton |
| P9 | galère 2 | 32 → 38 | 900 → 1069 | 169 img (2,817 s) | 2:40.00 | Le pilote d'élite sans frein entre dans la grotte au palier 30 (épreuve à palier imposé, graine 7 000 000 + 43 i) : caméra de poursuite, compteur de vitesse vivant (vers 536 m/s à l'entrée du S). | « PALIER 30 » (32,5, img 914) | moteur à fond | film-studio |
| P10 | galère 2 | 38 → 42 | 1069 → 1181 | 112 img (1,867 s) | 2:42.49 | Ralenti au bord de la mine, silence d'un temps (38 → 39), puis il s'écrase contre la roche à pleine vitesse. | « LE FREIN N'EXISTAIT PAS » (40, img 1125) | silence, crash | film-studio |
| P11 | galère 2 | 42 → 48 | 1181 → 1350 | 169 img (2,817 s) | 2:44.41 | Le clavier pixel : ← → et NITRO s'allument au rythme des vraies touches du bot (les 3 s avant la mine, lues dans son rejeu) ; la touche FREIN (↓) reste grise, en pointillé. Sur le temps 46, elle s'allume. | — | tic de touche, puis « ding » au temps 46 | graphisme |
| P12 | galère 2 | 48 → 54 | 1350 → 1519 | 169 img (2,817 s) | 2:47.30 | Même graine, avec la règle du frein : la touche ↓ allumée en coin, la vitesse tombe vers 400 m/s avant le S, il passe la mine et file. | — | freinage, moteur qui repart | film-studio |
| P13 | galère 2 | 54 → 62 | 1519 → 1744 | 225 img (3,75 s) | 2:50.19 | Deux compteurs côte à côte : 16 petites mines chacun, cochées une par une sur les temps (passée en or, ratée en rouge). | « SANS FREIN » (54, img 1519)<br>« AVEC FREIN » (54, img 1519)<br>« 4/16  ·  12/16 » (60, img 1688) | une note par case, « ding » final | graphisme |
| P14 | galère 3 | 62 → 64 | 1744 → 1800 | 56 img (0,933 s) | 2:54.04 | Carton pixel GALÈRE 3. | « GALÈRE 3 » (62, img 1744) | son d'échec 8 bits | carton |
| P15 | galère 3 | 64 → 76 | 1800 → 2138 | 338 img (5,633 s) | 2:55.00 | Le juge pixel et sa loupe. Les sept bots de l'échelle passent devant lui sur un tapis (chacun une vignette de sa vraie course) ; il tamponne BOT sur chacun, de plus en plus vite (temps 66, 68, 70, 71, 72, 73, 74). | « LE JUGE RECONNAÎT TOUS LES BOTS » (64, img 1800) | un tampon par bot | graphisme+films |
| P16 | galère 3 | 76 → 82 | 2138 → 2306 | 168 img (2,8 s) | 3:00.38 | Une vignette marquée LÉO · VRAI JOUEUR arrive. Le juge se penche, loupe collée. Silence (79 → 80). Tampon BOT au temps 80. | « ET AUSSI LÉO » (80, img 2250) | silence, tampon, son comique | graphisme+films |
| P17 | galère 3 | 82 → 96 | 2306 → 2700 | 394 img (6,567 s) | 3:03.26 | Le fantôme de Sacha : vue de côté, la route en ligne néon ; Sacha (fantôme rose) décolle à 75 m avec trois figures, le bot témoin (cyan) reste collé à la route (5 m). Hauteurs réelles, 10 relevés par seconde, en temps réel (donnees/fantome.json). | « SACHA » (84, img 2363)<br>« BOT » (84, img 2363)<br>« VOL MÉDIAN : 38 m  ·  5 m » (90, img 2531) | whoosh du vol, figures | graphisme (données vraies) |
| P18 | cent morts | 96 → 114,5 | 2700 → 3220 | 520 img (8,667 s) | 3:10.00 | La grille de crashs : 1 par temps (4), puis 2, 4, 8, et 16 par temps ; la caméra recule de 1 case à 2×2, 4×4 puis 10×10. Cent vrais crashs filmés, un compteur de morts qui suit. | « MORTS : 0 → 100 » (96, img 2700) | un crash par case, de plus en plus serrés | grille de films |
| P19 | cent morts | 114,5 → 117,333 | 3220 → 3300 | 80 img (1,333 s) | 3:18.40 | La grille pleine se fige, le compteur tamponne 100. Dernière image du chapitre (le chapitre 6 fait sa transition depuis elle). | « 100 » (114,5, img 3220) | tampon, silence | graphisme |

## La grille des cent morts

Une case par crash filmé. Rythme : 1 case par temps pendant 4 temps, puis 2, 4, 8 par temps (4 temps chacun), puis 16 par temps pendant 2,5 temps. La grille visible grandit : 1 case, 2 × 2, 4 × 4, puis 10 × 10.

| cases | arrivent du temps | au temps | images | grille visible |
|---|---|---|---|---|
| 1 à 1 | 96 | 96 | 2700 → 2700 | 1 × 1 |
| 2 à 4 | 97 | 99 | 2728 → 2784 | 2 × 2 |
| 5 à 12 | 100 | 103,5 | 2813 → 2911 | 4 × 4 |
| 13 à 16 | 104 | 104,75 | 2925 → 2946 | 4 × 4 |
| 17 à 28 | 105 | 107,75 | 2953 → 3030 | 10 × 10 |
| 29 à 60 | 108 | 111,875 | 3038 → 3146 | 10 × 10 |
| 61 à 100 | 112 | 114,438 | 3150 → 3219 | 10 × 10 |

## Contrôles

- Plans bout à bout, sans trou : **oui** ; dernière image : 3300 (attendu 3300).
