# Les programmes WebGL du jeu au téléphone (lot 3, 14/12/2026)

Relevé au banc (`node outils/banc-demarrage/lancement-froid.cjs --iphone 1 --reel 1 --menu 75`, v1762, vrai écran titre, map tirée : nuages, menu laissé au repos 75 s) par le guichet de la puce (`dbgGuichet('liste')`).
174 programmes mis en file, 164 vivants à la fin dans le contexte du jeu. Un programme = 350 ms de puce sur l'iPhone chaud de l'audit.

## Les trois paquets

| Paquet | Programmes | Quand la puce les reçoit | Ce que le joueur attend |
|---|---|---|---|
| **Menu** | **36** | sous le serpent ; prêts à 19,2 s | le film, puis la boule |
| **Course** | 76 | dès que le menu est ouvert, même si on touche l'écran ; prêts à 64,9 s | le JOUER (le voile tient 20 s au plus) |
| **Reste** | 30 | au menu, au repos (écran pas touché depuis 1,5 s, pas en course) | rien : il arrive pendant qu'on regarde le menu |
| À la demande | 32 | après le paquet « course », quand un écran en a besoin (les photos du garage, un objet qui paraît) | l'objet paraît quand son programme est prêt |

Avant (v1759) : 91 à 151 programmes liés avant la boule, tous en vol en même temps.

Par matière — menu : 19 ShaderMaterial, 7 MeshBasicMaterial, 7 MeshPhongMaterial, 2 SpriteMaterial, 1 MeshDepthMaterial. Course : 32 ShaderMaterial, 25 MeshBasicMaterial, 8 MeshPhongMaterial, 7 MeshLambertMaterial, 3 PointsMaterial, 1 SpriteMaterial. Reste : 19 ShaderMaterial, 8 MeshPhongMaterial, 2 MeshLambertMaterial, 1 MeshBasicMaterial. À la demande : 20 MeshPhongMaterial, 7 ShaderMaterial, 4 MeshBasicMaterial, 1 SpriteMaterial.

**Ce que le paquet « menu » contient** : les 12 passes de l'image (halo, ACES, flous), la caisse (11), le ciel, la matière de profondeur des ombres, et ce que l'écran titre dessine vraiment (nuages, pièces, traits). Il ne contient plus le caché de la scène ni le hors-champ : `renderer.compile` les prenait tous (101 programmes pour le menu seul).
**Ce que le paquet « course » contient** : ce que d'autres morceaux compilent sous le serpent (84 programmes mis en file au rang 1 : `nuageChauffe` compile à elle seule toute la scène, une cinquantaine ; puis la ville, les fruits, le burn-out), l'atelier, puis les étapes de chauffe marquées « c » dans `CHAUFFE_PAQ` (interface/vignette-moteur.js) et celles de la map tirée pour la première course.
**Le reste** : les autres maps (canyon, dunes, crypto, ville vitrée, grotte, banquise, jade, orbite), la boutique, les photos du ciel, les 31 paliers de moteur, la scène entière redessinée une fois, le second contexte (moteur vif).

## Paquet « menu » (36)

| n° | Matière (three) | Clé | Qui s'en sert (2 objets au plus, état relevé à la fin) | D'où il vient | Prêt à (s) |
|---|---|---|---|---|---|
| 1 | ShaderMaterial | `c9tx34` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | ce que le menu dessine (né au rang 0) | 5,1 |
| 2 | ShaderMaterial | `1rvf0sk` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | ce que le menu dessine (né au rang 0) | 5,1 |
| 3 | ShaderMaterial | `18fw2iw` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | ce que le menu dessine (né au rang 0) | 5,9 |
| 4 | ShaderMaterial | `1nxal4q` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | ce que le menu dessine (né au rang 0) | 5,9 |
| 5 | ShaderMaterial | `1cz3yhd` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | ce que le menu dessine (né au rang 0) | 6,8 |
| 6 | ShaderMaterial | `coeypp` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | ce que le menu dessine (né au rang 0) | 6,9 |
| 7 | ShaderMaterial | `lwidz2` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | ce que le menu dessine (né au rang 0) | 7,8 |
| 8 | ShaderMaterial | `2gzfpe` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | ce que le menu dessine (né au rang 0) | 7,8 |
| 9 | ShaderMaterial | `1i2kjeu` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | ce que le menu dessine (né au rang 0) | 8,6 |
| 10 | ShaderMaterial | `yn1l56` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | ce que le menu dessine (né au rang 0) | 8,7 |
| 11 | ShaderMaterial | `14y31bw` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | ce que le menu dessine (né au rang 0) | 9,4 |
| 12 | ShaderMaterial | `kuj58h` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | ce que le menu dessine (né au rang 0) | 9,4 |
| 13 | MeshBasicMaterial | `zovxb7` | caché · Mesh < Scene · MeshBasicMaterial transparent texture ; caché · Mesh < Group < Scene · MeshBasicMaterial transparent texture | ce que le menu dessine (né au rang 0) | 10,2 |
| 14 | MeshPhongMaterial | `7rsilq` | à l'écran · Mesh < carrosserie < Group · MeshPhongMaterial brouillard ; caché · Mesh < Group < carrosserie · MeshPhongMaterial brouillard | ce que le menu dessine (né au rang 0) | 10,2 |
| 15 | MeshPhongMaterial | `1tv2vjq` | à l'écran · Mesh < carrosserie < Group · MeshPhongMaterial brouillard couleurs de sommets | ce que le menu dessine (né au rang 0) | 15 |
| 16 | MeshPhongMaterial | `1hcq6gc` | à l'écran · Mesh < carrosserie < Group · MeshPhongMaterial brouillard couleurs de sommets ; à l'écran · Mesh < Group < Group · MeshPhongMaterial brouillard couleurs de sommets | ce que le menu dessine (né au rang 0) | 14,3 |
| 17 | MeshBasicMaterial | `1xhvuyr` | caché · Mesh < Scene · MeshBasicMaterial transparent brouillard ; caché · Mesh < Mesh < Scene · MeshBasicMaterial transparent brouillard | ce que le menu dessine (né au rang 0) | 12,6 |
| 18 | MeshBasicMaterial | `1kl6qzc` | hors champ · LineSegments < Scene · LineBasicMaterial transparent brouillard couleurs de sommets ; caché · Mesh < Scene · MeshBasicMaterial transparent brouillard couleurs de sommets | ce que le menu dessine (né au rang 0) | 11,7 |
| 19 | SpriteMaterial | `1u08zpe` | caché · Sprite < Group < Scene · SpriteMaterial transparent brouillard texture ; hors champ · Sprite < Group < Scene · SpriteMaterial transparent brouillard texture | ce que le menu dessine (né au rang 0) | 12,6 |
| 20 | MeshPhongMaterial | `1m0c9or` | caché · Mesh < Group < Scene · MeshPhongMaterial brouillard ; caché · Mesh < Group < Group · MeshPhongMaterial brouillard | ce que le menu dessine (né au rang 0) | 15,9 |
| 21 | MeshBasicMaterial | `1t2tmvh` | caché · Mesh < Scene · MeshBasicMaterial brouillard texture ; à l'écran · Mesh < carrosserie < Group · MeshBasicMaterial brouillard texture | ce que le menu dessine (né au rang 0) | 17,5 |
| 22 | MeshPhongMaterial | `1ki6p2b` | à l'écran · Mesh < carrosserie < Group · MeshPhongMaterial brouillard couleurs de sommets | ce que le menu dessine (né au rang 0) | 15,1 |
| 23 | MeshPhongMaterial | `cud979` | à l'écran · Mesh < carrosserie < Group · MeshPhongMaterial brouillard | ce que le menu dessine (né au rang 0) | 15,9 |
| 38 | MeshBasicMaterial | `qobxtv` | caché · Mesh < Scene · MeshBasicMaterial transparent ; caché · étincelles en pixels < Scene · MeshBasicMaterial transparent | compilé d'avance, puis demandé par une image | 19,1 |
| 41 | MeshPhongMaterial | `1blndsk` | à l'écran · pièces 1 € < Scene · MeshPhongMaterial brouillard texture ; à l'écran · pièces 2 € < Scene · MeshPhongMaterial brouillard texture | compilé d'avance, puis demandé par une image | 16,7 |
| 42 | ShaderMaterial | `1w7fuhj` | caché · étoiles des pièces < Scene · ShaderMaterial transparent | compilé d'avance, puis demandé par une image | 18,3 |
| 46 | SpriteMaterial | `13kz5nc` | caché · Sprite < Scene · SpriteMaterial transparent texture ; caché · Sprite < Group < Scene · SpriteMaterial transparent texture | compilé d'avance, puis demandé par une image | 19,1 |
| 49 | MeshBasicMaterial | `9xkf7m` | à l'écran · Mesh < Scene · MeshBasicMaterial brouillard texture ; caché · Mesh < Scene · MeshBasicMaterial brouillard texture | compilé d'avance, puis demandé par une image | 16,7 |
| 65 | ShaderMaterial | `1rourfe` | hors champ · nuages v8 < Group < Scene · ShaderMaterial transparent brouillard couleurs de sommets ; à l'écran · Mesh < Scene · ShaderMaterial transparent brouillard couleurs de sommets | compilé d'avance, puis demandé par une image | 13,5 |
| 67 | ShaderMaterial | `tusqqj` | à l'écran · Mesh < Group < Scene · ShaderMaterial transparent | compilé d'avance, puis demandé par une image | 11 |
| 73 | ShaderMaterial | `3ihm0y` | à l'écran · nuages cubes cassés < Scene · ShaderMaterial brouillard ; caché · Mesh < Scene · ShaderMaterial brouillard | compilé d'avance, puis demandé par une image | 14,2 |
| 74 | ShaderMaterial | `170ns3o` | caché · Mesh < coton < Scene · ShaderMaterial transparent brouillard ; hors champ · Mesh < nuages v8 < Group · ShaderMaterial transparent brouillard | compilé d'avance, puis demandé par une image | 11,8 |
| 75 | MeshBasicMaterial | `o88awe` | à l'écran · Mesh < Scene · MeshBasicMaterial transparent couleurs de sommets ; caché · Mesh < Scene · MeshBasicMaterial transparent couleurs de sommets | compilé d'avance, puis demandé par une image | 11 |
| 84 | ShaderMaterial | `1s2evtw` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | ce que le menu dessine (né au rang 0) | 18,3 |
| 85 | MeshDepthMaterial | `fv07c7` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | ce que le menu dessine (né au rang 0) | 17,5 |
| 86 | ShaderMaterial | `1jt0f3n` | à l'écran · Mesh < Scene · ShaderMaterial | ce que le menu dessine (né au rang 0) | 13,5 |

## Paquet « course » (76)

| n° | Matière (three) | Clé | Qui s'en sert (2 objets au plus, état relevé à la fin) | D'où il vient | Prêt à (s) |
|---|---|---|---|---|---|
| 0 | ShaderMaterial | `lq5e4n` | caché · nuEmbLumiere < coton < Scene · ShaderMaterial transparent ; caché · nuEmbOiseaux < coton < Scene · ShaderMaterial transparent | compilé d'avance sous le serpent (rang 1) | 33,3 |
| 24 | ShaderMaterial | `1mula3c` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | compilé d'avance sous le serpent (rang 1) | 33,3 |
| 25 | MeshBasicMaterial | `1ua70e0` | caché · Mesh < Group < Scene · MeshBasicMaterial texture | compilé d'avance sous le serpent (rang 1) | 37,3 |
| 26 | MeshBasicMaterial | `2ynjyj` | caché · Mesh < Group < Scene · MeshBasicMaterial transparent | compilé d'avance sous le serpent (rang 1) | 37,3 |
| 27 | ShaderMaterial | `d9g36q` | caché · Mesh < Group < Scene · ShaderMaterial transparent | compilé d'avance sous le serpent (rang 1) | 38,1 |
| 28 | MeshBasicMaterial | `gvl1eg` | caché · Mesh < Scene · MeshBasicMaterial transparent texture | compilé d'avance sous le serpent (rang 1) | 38,2 |
| 29 | ShaderMaterial | `jrmwq2` | caché · Points < Scene · ShaderMaterial transparent | compilé d'avance sous le serpent (rang 1) | 38,9 |
| 30 | ShaderMaterial | `1twfyvr` | caché · LineSegments < Scene · ShaderMaterial transparent | compilé d'avance sous le serpent (rang 1) | 39 |
| 31 | ShaderMaterial | `1hajmu` | caché · orbite satellites < Scene · ShaderMaterial | compilé d'avance sous le serpent (rang 1) | 39,7 |
| 32 | ShaderMaterial | `1yjrra2` | caché · orbite satellites < Scene · ShaderMaterial | compilé d'avance sous le serpent (rang 1) | 39,7 |
| 33 | ShaderMaterial | `5ym1h6` | caché · Mesh < Scene · ShaderMaterial transparent | compilé d'avance sous le serpent (rang 1) | 40,5 |
| 34 | ShaderMaterial | `a2u4px` | caché · orbite roches < Scene · ShaderMaterial | compilé d'avance sous le serpent (rang 1) | 40,6 |
| 35 | ShaderMaterial | `1ncc4sj` | caché · Mesh < carrosserie < Group · ShaderMaterial transparent | compilé d'avance sous le serpent (rang 1) | 41,3 |
| 36 | MeshBasicMaterial | `1w7l4oo` | caché · Mesh < Scene · MeshBasicMaterial transparent couleurs de sommets texture ; caché · Mesh < Mesh < Scene · MeshBasicMaterial transparent couleurs de sommets texture | compilé d'avance sous le serpent (rang 1) | 41,3 |
| 37 | MeshBasicMaterial | `7angyg` | caché · Mesh < Scene · MeshBasicMaterial couleurs de sommets ; caché · Mesh < Group < Scene · MeshBasicMaterial couleurs de sommets | compilé d'avance sous le serpent (rang 1) | 42,1 |
| 39 | ShaderMaterial | `1gijwdk` | caché · Mesh < Scene · ShaderMaterial transparent | compilé d'avance sous le serpent (rang 1) | 42,1 |
| 40 | ShaderMaterial | `167hizv` | caché · orbite géants : le voile < Scene · ShaderMaterial transparent | compilé d'avance sous le serpent (rang 1) | 42,9 |
| 43 | PointsMaterial | `1b9ust` | caché · Points < Scene · PointsMaterial transparent brouillard texture alphaTest ; hors champ · Points < Scene · PointsMaterial transparent brouillard texture alphaTest | compilé d'avance sous le serpent (rang 1) | 42,9 |
| 44 | PointsMaterial | `17c18gi` | hors champ · Points < Scene · PointsMaterial transparent brouillard texture alphaTest ; caché · Points < Scene · PointsMaterial transparent brouillard texture alphaTest | compilé d'avance sous le serpent (rang 1) | 43,7 |
| 45 | ShaderMaterial | `1cumh33` | caché · Mesh < Scene · ShaderMaterial transparent ; hors champ · Mesh < Scene · ShaderMaterial transparent | compilé d'avance sous le serpent (rang 1) | 43,7 |
| 47 | ShaderMaterial | `1li5ph2` | caché · Mesh < Scene · ShaderMaterial transparent | compilé d'avance sous le serpent (rang 1) | 44,5 |
| 48 | MeshPhongMaterial | `2xab8g` | caché · Mesh < Scene · MeshPhongMaterial brouillard ; hors champ · Mesh < Scene · MeshPhongMaterial brouillard | compilé d'avance sous le serpent (rang 1) | 44,5 |
| 50 | MeshPhongMaterial | `en22y1` | caché · Mesh < Group < Scene · MeshPhongMaterial brouillard couleurs de sommets ; hors champ · nuages boules < Group < Scene · MeshPhongMaterial transparent brouillard couleurs de sommets | compilé d'avance sous le serpent (rang 1) | 45,3 |
| 51 | MeshPhongMaterial | `m61ujv` | caché · Mesh < Group < Scene · MeshPhongMaterial texture ; caché · Mesh < Group < Group · MeshPhongMaterial texture | compilé d'avance sous le serpent (rang 1) | 45,3 |
| 52 | MeshLambertMaterial | `jyc2kh` | caché · Mesh < Group < Scene · MeshLambertMaterial texture | compilé d'avance sous le serpent (rang 1) | 46 |
| 53 | MeshLambertMaterial | `1l2746v` | caché · Mesh < Group < Scene · MeshLambertMaterial ; caché · Mesh < Group < Group · MeshLambertMaterial | compilé d'avance sous le serpent (rang 1) | 46,1 |
| 54 | MeshLambertMaterial | `9hez3t` | caché · Mesh < Group < Scene · MeshLambertMaterial texture alphaTest | compilé d'avance sous le serpent (rang 1) | 46,9 |
| 55 | MeshBasicMaterial | `h7iy55` | caché · Mesh < Group < Scene · MeshBasicMaterial ; caché · Mesh < Group < Group · MeshBasicMaterial | compilé d'avance sous le serpent (rang 1) | 46,9 |
| 56 | MeshPhongMaterial | `22y45o` | caché · Mesh < Group < Scene · MeshPhongMaterial brouillard couleurs de sommets ; hors champ · Mesh < Group < Scene · MeshPhongMaterial brouillard couleurs de sommets | compilé d'avance sous le serpent (rang 1) | 47,7 |
| 57 | PointsMaterial | `mikyz8` | caché · Points < Group < Scene · PointsMaterial transparent | compilé d'avance sous le serpent (rang 1) | 47,7 |
| 58 | MeshPhongMaterial | `1p5ybtm` | hors champ · piste bitume < Scene · MeshPhongMaterial brouillard couleurs de sommets texture ; caché · piste bitume maigre < Scene · MeshPhongMaterial brouillard couleurs de sommets texture | compilé d'avance sous le serpent (rang 1) | 48,4 |
| 59 | MeshLambertMaterial | `jj9bhy` | hors champ · piste flancs < Scene · MeshLambertMaterial brouillard | compilé d'avance sous le serpent (rang 1) | 48,5 |
| 60 | MeshBasicMaterial | `hzoev4` | hors champ · piste rails néon < Scene · MeshBasicMaterial brouillard ; caché · piste rails néon moyen < Scene · MeshBasicMaterial brouillard | compilé d'avance sous le serpent (rang 1) | 49,2 |
| 61 | MeshBasicMaterial | `n5uhgq` | hors champ · piste nappe néon < Scene · MeshBasicMaterial transparent couleurs de sommets ; caché · piste nappe néon moyen < Scene · MeshBasicMaterial transparent couleurs de sommets | compilé d'avance sous le serpent (rang 1) | 49,3 |
| 62 | MeshBasicMaterial | `1nuxsds` | hors champ · piste ligne centrale < Scene · MeshBasicMaterial transparent brouillard texture ; caché · piste ligne centrale < Scene · MeshBasicMaterial transparent brouillard texture | compilé d'avance sous le serpent (rang 1) | 50 |
| 63 | MeshBasicMaterial | `1uu7f6k` | hors champ · pays traits < Scene · MeshBasicMaterial transparent brouillard ; caché · pays traits moyen < Scene · MeshBasicMaterial transparent brouillard | compilé d'avance sous le serpent (rang 1) | 50 |
| 64 | ShaderMaterial | `1rcpp1w` | caché · Mesh < coton < Scene · ShaderMaterial transparent brouillard couleurs de sommets | compilé d'avance sous le serpent (rang 1) | 50,8 |
| 66 | ShaderMaterial | `v3fhzb` | hors champ · Mesh < Group < Scene · ShaderMaterial transparent | compilé d'avance sous le serpent (rang 1) | 50,8 |
| 68 | ShaderMaterial | `1bfjfsb` | hors champ · Mesh < Group < Group · ShaderMaterial transparent | compilé d'avance sous le serpent (rang 1) | 51,6 |
| 69 | ShaderMaterial | `18w5y2o` | hors champ · Points < Group < Group · ShaderMaterial transparent | compilé d'avance sous le serpent (rang 1) | 51,6 |
| 70 | ShaderMaterial | `d1je2m` | hors champ · Mesh < Group < Mesh · ShaderMaterial transparent | compilé d'avance sous le serpent (rang 1) | 52,4 |
| 71 | MeshPhongMaterial | `whdpe1` | hors champ · Mesh < Group < Scene · MeshPhongMaterial transparent brouillard | compilé d'avance sous le serpent (rang 1) | 52,4 |
| 72 | SpriteMaterial | `jj18kp` | hors champ · Sprite < Group < Scene · SpriteMaterial transparent brouillard texture | compilé d'avance sous le serpent (rang 1) | 53,1 |
| 76 | ShaderMaterial | `y79bfy` | caché · Mesh < Scene · ShaderMaterial | compilé d'avance sous le serpent (rang 1) | 53,2 |
| 77 | ShaderMaterial | `rqt4oc` | caché · Mesh < Scene · ShaderMaterial ; caché · Mesh < Group < Scene · ShaderMaterial | compilé d'avance sous le serpent (rang 1) | 53,9 |
| 78 | ShaderMaterial | `trkva9` | caché · Mesh < Group < Scene · ShaderMaterial ; caché · Mesh < Scene · ShaderMaterial | compilé d'avance sous le serpent (rang 1) | 54 |
| 79 | ShaderMaterial | `1pnipsr` | caché · Mesh < Scene · ShaderMaterial | compilé d'avance sous le serpent (rang 1) | 54,7 |
| 80 | ShaderMaterial | `c34ifi` | caché · Mesh < Scene · ShaderMaterial transparent | compilé d'avance sous le serpent (rang 1) | 54,8 |
| 81 | ShaderMaterial | `3hbo5w` | caché · Mesh < Scene · ShaderMaterial transparent | compilé d'avance sous le serpent (rang 1) | 55,5 |
| 82 | MeshPhongMaterial | `1werxv4` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | compilé d'avance sous le serpent (rang 1) | 55,5 |
| 83 | MeshPhongMaterial | `18thrfn` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | compilé d'avance sous le serpent (rang 1) | 56,3 |
| 87 | ShaderMaterial | `wb74z2` | caché · Mesh < coton < Scene · ShaderMaterial transparent brouillard ; hors champ · Mesh < nuages v8 < Group · ShaderMaterial transparent brouillard | compilé d'avance sous le serpent (rang 1) | 56,4 |
| 88 | ShaderMaterial | `aj8q8j` | caché · Mesh < Group < Scene · ShaderMaterial transparent | compilé d'avance sous le serpent (rang 1) | 57,1 |
| 89 | ShaderMaterial | `e5bi82` | caché · Mesh < Scene · ShaderMaterial transparent | compilé d'avance sous le serpent (rang 1) | 57,2 |
| 90 | ShaderMaterial | `1d5tmbx` | caché · Mesh < Scene · ShaderMaterial transparent | compilé d'avance sous le serpent (rang 1) | 57,5 |
| 91 | MeshLambertMaterial | `2m2xfq` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | ce que le menu dessine (né au rang 0) | 36,6 |
| 92 | MeshBasicMaterial | `1lc2s1y` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | ce que le menu dessine (né au rang 0) | 35,8 |
| 93 | MeshLambertMaterial | `1851unz` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | ce que le menu dessine (né au rang 0) | 35 |
| 94 | MeshBasicMaterial | `1hnz25c` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | ce que le menu dessine (né au rang 0) | 34,9 |
| 95 | MeshBasicMaterial | `dv72vs` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | ce que le menu dessine (né au rang 0) | 36,5 |
| 96 | MeshBasicMaterial | `t1hqu6` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | ce que le menu dessine (né au rang 0) | 35,8 |
| 97 | MeshBasicMaterial | `1f4m3bg` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | ce que le menu dessine (né au rang 0) | 34,1 |
| 98 | ShaderMaterial | `f86wk3` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | ce que le menu dessine (né au rang 0) | 34 |
| 99 | MeshBasicMaterial | `1c6648c` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | compilé d'avance sous le serpent (rang 1) | 58,6 |
| 100 | MeshBasicMaterial | `17qryua` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | compilé d'avance sous le serpent (rang 1) | 58,6 |
| 101 | MeshBasicMaterial | `19470a1` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | compilé d'avance sous le serpent (rang 1) | 59,4 |
| 102 | MeshBasicMaterial | `1yoa8fh` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | compilé d'avance sous le serpent (rang 1) | 59,5 |
| 103 | MeshBasicMaterial | `ab15xp` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | compilé d'avance sous le serpent (rang 1) | 60,2 |
| 104 | MeshBasicMaterial | `1yxdrp5` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | compilé d'avance sous le serpent (rang 1) | 60,2 |
| 105 | MeshBasicMaterial | `g2m7ml` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | compilé d'avance sous le serpent (rang 1) | 60,6 |
| 106 | ShaderMaterial | `e8w5pc` | caché · Mesh < Scene · ShaderMaterial transparent | compilé d'avance sous le serpent (rang 1) | 61,3 |
| 107 | MeshBasicMaterial | `twou19` | hors champ · Mesh < Scene · MeshBasicMaterial transparent brouillard | compilé d'avance sous le serpent (rang 1) | 62,5 |
| 108 | MeshLambertMaterial | `whd5sb` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | compilé d'avance sous le serpent (rang 1) | 62,5 |
| 109 | MeshBasicMaterial | `l3ibmr` | à l'écran · Mesh < carrosserie < Group · MeshBasicMaterial brouillard texture | compilé d'avance sous le serpent (rang 1) | 64,1 |
| 110 | MeshBasicMaterial | `14c477r` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | compilé d'avance sous le serpent (rang 1) | 64,2 |
| 111 | ShaderMaterial | `tylkp` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | compilé d'avance sous le serpent (rang 1) | 64,8 |

## Le reste (30)

| n° | Matière (three) | Clé | Qui s'en sert (2 objets au plus, état relevé à la fin) | D'où il vient | Prêt à (s) |
|---|---|---|---|---|---|
| 118 | ShaderMaterial | `alou2g` | caché · canyon < Scene · ShaderMaterial brouillard | chauffe du reste (rang 2) | 69,9 |
| 119 | ShaderMaterial | `qzxmcc` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | chauffe du reste (rang 2) | 69,9 |
| 120 | ShaderMaterial | `15o1pak` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | chauffe du reste (rang 2) | 70,8 |
| 121 | ShaderMaterial | `6emgkx` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | chauffe du reste (rang 2) | 70,8 |
| 122 | ShaderMaterial | `1qiwonw` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | chauffe du reste (rang 2) | 71,6 |
| 123 | ShaderMaterial | `po2xo1` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | chauffe du reste (rang 2) | 71,6 |
| 124 | ShaderMaterial | `17ebt0g` | caché · canyon poussière < Scene · ShaderMaterial transparent | chauffe du reste (rang 2) | 72 |
| 125 | ShaderMaterial | `6abv17` | caché · grotte poussière < Scene · ShaderMaterial transparent | chauffe du reste (rang 2) | 73,4 |
| 126 | ShaderMaterial | `1pesx9r` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | chauffe du reste (rang 2) | 73,5 |
| 127 | ShaderMaterial | `1kn9ydg` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | chauffe du reste (rang 2) | 74,9 |
| 128 | ShaderMaterial | `1q0oudg` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | chauffe du reste (rang 2) | 74,9 |
| 129 | ShaderMaterial | `odf9a2` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | chauffe du reste (rang 2) | 75,7 |
| 130 | ShaderMaterial | `qo8tjb` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | chauffe du reste (rang 2) | 75,7 |
| 131 | ShaderMaterial | `16xvfb0` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | chauffe du reste (rang 2) | 76,1 |
| 132 | ShaderMaterial | `12fp5qd` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | chauffe du reste (rang 2) | 76,7 |
| 133 | ShaderMaterial | `1o5bu0i` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | chauffe du reste (rang 2) | 77,6 |
| 134 | ShaderMaterial | `uo8exx` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | chauffe du reste (rang 2) | 77,6 |
| 135 | ShaderMaterial | `1l57f98` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | chauffe du reste (rang 2) | 78,4 |
| 136 | ShaderMaterial | `104tvqq` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | chauffe du reste (rang 2) | 78,5 |
| 137 | MeshLambertMaterial | `1ud0a2o` | caché · Mesh < Scene · MeshLambertMaterial brouillard couleurs de sommets | chauffe du reste (rang 2) | 79,4 |
| 138 | MeshLambertMaterial | `mnihna` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | chauffe du reste (rang 2) | 79,4 |
| 139 | MeshPhongMaterial | `dcmhbq` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | chauffe du reste (rang 2) | 80,5 |
| 140 | MeshPhongMaterial | `1aypp7m` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | chauffe du reste (rang 2) | 80,5 |
| 141 | MeshPhongMaterial | `y09iff` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | chauffe du reste (rang 2) | 81,5 |
| 142 | MeshPhongMaterial | `ryvapj` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | chauffe du reste (rang 2) | 81,5 |
| 143 | MeshPhongMaterial | `1fbg1me` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | chauffe du reste (rang 2) | 82,2 |
| 144 | MeshBasicMaterial | `2m5cgp` | caché · Mesh < Group < Group · MeshBasicMaterial brouillard ; caché · moba ombre < Group < Group · MeshBasicMaterial brouillard | chauffe du reste (rang 2) | 82,3 |
| 145 | MeshPhongMaterial | `1ng5azc` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | chauffe du reste (rang 2) | 82,9 |
| 146 | MeshPhongMaterial | `qsll9p` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | chauffe du reste (rang 2) | 84,8 |
| 147 | MeshPhongMaterial | `r5xkiq` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | chauffe du reste (rang 2) | 87,6 |

## À la demande, après le paquet « course » (32)

| n° | Matière (three) | Clé | Qui s'en sert (2 objets au plus, état relevé à la fin) | D'où il vient | Prêt à (s) |
|---|---|---|---|---|---|
| 112 | ShaderMaterial | `pik81v` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | compilé d'avance sous le serpent (rang 1) | 65,7 |
| 113 | ShaderMaterial | `cwtzn4` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | compilé d'avance sous le serpent (rang 1) | 65,7 |
| 114 | ShaderMaterial | `4cy60l` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | compilé d'avance sous le serpent (rang 1) | 66,4 |
| 115 | ShaderMaterial | `jm2eac` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | compilé d'avance sous le serpent (rang 1) | 66,5 |
| 116 | ShaderMaterial | `wv5hex` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | compilé d'avance sous le serpent (rang 1) | 67,4 |
| 117 | ShaderMaterial | `mmf3l9` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | compilé d'avance sous le serpent (rang 1) | 67,5 |
| 148 | MeshPhongMaterial | `dcmhbq` | second contexte (moteur vif) | ce que le menu dessine (né au rang 0) | 92 |
| 149 | MeshPhongMaterial | `1aypp7m` | second contexte (moteur vif) | ce que le menu dessine (né au rang 0) | 92 |
| 150 | MeshPhongMaterial | `y09iff` | second contexte (moteur vif) | ce que le menu dessine (né au rang 0) | 92,8 |
| 151 | MeshPhongMaterial | `ryvapj` | second contexte (moteur vif) | ce que le menu dessine (né au rang 0) | 92,8 |
| 152 | MeshPhongMaterial | `1fbg1me` | second contexte (moteur vif) | ce que le menu dessine (né au rang 0) | 93,5 |
| 153 | MeshBasicMaterial | `2m5cgp` | second contexte (moteur vif) | ce que le menu dessine (né au rang 0) | 93,6 |
| 154 | MeshPhongMaterial | `1ng5azc` | second contexte (moteur vif) | ce que le menu dessine (né au rang 0) | 94,3 |
| 155 | MeshBasicMaterial | `17o3o8e` | caché · Mesh < Group < Scene · MeshBasicMaterial transparent texture | ce que le menu dessine (né au rang 0) | 94,3 |
| 156 | MeshPhongMaterial | `rzc03g` | à l'écran · Mesh < carrosserie < Group · MeshPhongMaterial brouillard ; caché · Mesh < Group < carrosserie · MeshPhongMaterial brouillard | ce que le menu dessine (né au rang 0) | 96 |
| 157 | MeshPhongMaterial | `1nrwvpg` | à l'écran · Mesh < carrosserie < Group · MeshPhongMaterial brouillard couleurs de sommets | ce que le menu dessine (né au rang 0) | 96,7 |
| 158 | MeshPhongMaterial | `3ic9h6` | à l'écran · Mesh < carrosserie < Group · MeshPhongMaterial brouillard couleurs de sommets ; à l'écran · Mesh < Group < Group · MeshPhongMaterial brouillard couleurs de sommets | ce que le menu dessine (né au rang 0) | 96,8 |
| 159 | MeshBasicMaterial | `9mup7y` | caché · Mesh < Group < carrosserie · MeshBasicMaterial transparent brouillard couleurs de sommets ; à l'écran · Mesh < carrosserie < Group · MeshBasicMaterial transparent brouillard couleurs de sommets | ce que le menu dessine (né au rang 0) | 97,5 |
| 160 | SpriteMaterial | `48qgp9` | caché · Sprite < carrosserie < Group · SpriteMaterial transparent brouillard texture ; à l'écran · Sprite < carrosserie < Group · SpriteMaterial transparent brouillard texture | ce que le menu dessine (né au rang 0) | 97,6 |
| 161 | MeshPhongMaterial | `1ev81sp` | à l'écran · Mesh < carrosserie < Group · MeshPhongMaterial brouillard | ce que le menu dessine (né au rang 0) | 98,3 |
| 162 | MeshPhongMaterial | `12b4g6p` | à l'écran · Mesh < carrosserie < Group · MeshPhongMaterial brouillard couleurs de sommets | ce que le menu dessine (né au rang 0) | 98,3 |
| 163 | MeshPhongMaterial | `il0bc3` | à l'écran · Mesh < carrosserie < Group · MeshPhongMaterial brouillard | ce que le menu dessine (né au rang 0) | 99,1 |
| 164 | MeshPhongMaterial | `qsll9p` | second contexte (moteur vif) | ce que le menu dessine (né au rang 0) | 95,9 |
| 165 | MeshPhongMaterial | `pu3qym` | à l'écran · Mesh < carrosserie < Group · MeshPhongMaterial brouillard ; caché · Mesh < Group < carrosserie · MeshPhongMaterial brouillard | ce que le menu dessine (né au rang 0) | 99,1 |
| 166 | MeshPhongMaterial | `18vaow6` | à l'écran · Mesh < carrosserie < Group · MeshPhongMaterial brouillard couleurs de sommets | ce que le menu dessine (né au rang 0) | 99,9 |
| 167 | MeshPhongMaterial | `1nmu4n0` | à l'écran · Mesh < carrosserie < Group · MeshPhongMaterial brouillard couleurs de sommets ; à l'écran · Mesh < Group < Group · MeshPhongMaterial brouillard couleurs de sommets | ce que le menu dessine (né au rang 0) | 99,9 |
| 168 | MeshPhongMaterial | `1pdtxnf` | à l'écran · Mesh < carrosserie < Group · MeshPhongMaterial brouillard | ce que le menu dessine (né au rang 0) | 100,7 |
| 169 | MeshPhongMaterial | `105w71v` | à l'écran · Mesh < carrosserie < Group · MeshPhongMaterial brouillard couleurs de sommets | ce que le menu dessine (né au rang 0) | 100,7 |
| 170 | MeshPhongMaterial | `t3m76t` | à l'écran · Mesh < carrosserie < Group · MeshPhongMaterial brouillard | ce que le menu dessine (né au rang 0) | 101,5 |
| 171 | MeshPhongMaterial | `r5xkiq` | second contexte (moteur vif) | ce que le menu dessine (né au rang 0) | 95,1 |
| 172 | ShaderMaterial | `qg9npg` | hors de la scène du jeu : passe de l'image, ciel, atelier, vignette du moteur, boutique | ce que le menu dessine (né au rang 0) | 101,5 |
| 173 | MeshBasicMaterial | `l3ibmr` | second contexte (moteur vif) | ce que le menu dessine (né au rang 0) | 95,1 |

## Les jumeaux : ce qui pourrait encore fusionner

Relevé par `node outils/banc-demarrage/programmes.cjs --q "sans=guichet" --menu 20` (v1760 : 167 programmes liés, 157 vivants). Il range les programmes dont les sources se ressemblent :

| Famille | Groupes | Programmes | Ce que c'est |
|---|---|---|---|
| EXACT | 11 | 12 évitables | sources identiques au caractère, clés three différentes |
| INERTES | 12 | 13 évitables | seuls des `#define` sans effet diffèrent |
| DEFINES | 21 | 78 | même corps, des `#define` qui comptent diffèrent (brouillard, couleurs de sommets, instances, rayon du flou…) |
| SOURCE | 9 | 35 | mêmes `#define`, corps qui diffère de quelques lignes |

**Rien n'a été fusionné dans ce lot.** Pourquoi, cas par cas :
- **EXACT (12 évitables)** : 10 sont les programmes des moteurs compilés une seconde fois par le SECOND contexte WebGL (le moteur vif de l'écran de mort) : deux contextes ne partagent pas de programme. Ils ne coûtent plus rien avant la boule ni avant la course (rang 2, au repos). Les 2 autres : un sprite et un plan, 2 programmes.
- **INERTES (13 évitables)** : la retouche de three du 15/11 (`__ccProgDouble`) en retire déjà 10 au téléphone ; il reste des cas dans `maps/`.
- **DEFINES (78 programmes en 21 groupes)** : c'est là qu'est le gain possible, mais chaque fusion change une matière (mettre le brouillard partout, des couleurs de sommets blanches, un rayon de flou en uniforme) et demande sa preuve au pixel (`outils/banc-demarrage/progdouble.cjs`). Les plus gros groupes : 11 `MeshBasicMaterial` (brouillard, couleurs, instances, alphaMap), 8 `MeshBasicMaterial` (ombre, alpha prémultiplié), 7 flous du halo (`KERNEL_RADIUS` 3 à 9 : un seul programme à boucle variable coûterait plus cher par pixel), 6 du soleil de jade (`maps/`), 6 + 6 matières de moteur (`FLAT_SHADED`, `DOUBLE_SIDED`, `USE_SPECULARMAP`).
- Les paquets ont fait le travail demandé (≤ 50 avant la boule) sans toucher une seule matière : aucune image ne change. Les fusions restent le moyen de raccourcir le paquet « course » et le reste ; la liste complète des groupes est dans la sortie `--md` de programmes.cjs.
