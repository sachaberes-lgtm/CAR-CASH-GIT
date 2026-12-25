# LA SESSION FINALE DE L'ORDINATEUR — 25/12/2026, v1812

Demande de Sacha : le site magnifique, chaque ordinateur détecté tout seul, un chargement fluide, aucun lag, et les montagnes chinoises (Jade) qui ne clignotent plus.
Tout est réuni sur la branche `finale-ordinateur`. **Rien n'est publié ni poussé** : la mise en ligne attend l'accord de Sacha.

## Ce qui change pour un joueur sur ordinateur

| Sujet | Avant | Maintenant |
|---|---|---|
| Jade, clignotement, PC au réglage maximum | 22 à 38 ‰ de l'image | 1,9 ‰ |
| Jade, clignotement, PC modeste (mode allégé, le cas de ce PC) | 8,7 ‰ | **6,1 à 6,7 ‰ seulement : ça clignote encore** |
| Jade, à-coup quand une montagne se détaille | 262 ms figées | plus de blocage à ce moment |
| Jade, image | forêt et horizon mal définis | forêt refaite, brume et mer de nuages, orage et nuit lisibles |
| Menu jouable, première visite | 36,8 s | 28,5 s (dont 12 s de film et d'appui) |
| Images figées pendant le film | 61 | 14 |
| Vieux PC (FirePro W4100), 1re course sur Jade | 31 secondes injouables sur 31 | 1 sur 31 (carte graphique libre) ; quand d'autres programmes en prennent la moitié : 26 sur 26, puis 9 sur 26 |
| Le même sur un écran 4K, nuages | 16 images/s pendant 10 s | 49 dès le départ |
| PC rapide | le maximum | le maximum, identique au pixel près |
| Canyon, coût pour la carte graphique | 44,9 ms par image | 31,1 ms, même image |
| Canyon, roche | parois grises, murs orange unis | roche partout ; part de roche grise de 11-34 % à 2-4 % |
| Nuages | un éclair noir 1,3 fois par seconde, clignotement 1,09 ‰ | aucun éclair noir sur 574 images, 0,05 ‰ |
| Coucher de soleil, orage | un bord vertical coloré ; des encoches à chaque coude des éclairs | disparus (`?sans=ciarc`, `?sans=eclcoude`) |

Conditions : ce PC (Xeon E3-1245 v5, FirePro W4100 et puce Intel P530), processeur pris à 70-100 % par d'autres programmes. Les chiffres viennent des rapports de chaque chantier :
`FINALE-DETECTION-PC.md`, `FINALE-CHARGEMENT.md`, `FINALE-CANYON.md`, `FINALE-AUTRES-CARTES.md`, `FINALE-ETAT.md`. Les limites y sont écrites aussi.

## Le site publié contre la nouvelle version, sur ce PC
Les deux jouent **en même temps**, même route, 12 s de course, réglage automatique, 1920×1080. Temps entre deux images, valeur du milieu (plus petit = plus fluide). Deux passages, le second dans l'ordre inverse et avec un troisième navigateur qui tournait à côté.

| Carte | Publié | Nouveau | Publié (2e) | Nouveau (2e) | Pire à-coup, publié → nouveau |
|---|---|---|---|---|---|
| Jade | 85 ms | **27 ms** | 189 ms | **57 ms** | 1 248 → 142 ms ; 840 → 207 ms |
| Canyon | 45 ms | **22 ms** | 106 ms | **53 ms** | 219 → 144 ms ; 333 → 233 ms |
| Nuages | 37 ms | **23 ms** | 96 ms | **73 ms** | 197 → 151 ms ; 395 → 415 ms |
| Ville, nuit | 40 ms | **22 ms** | 92 ms | **23 ms** | 180 → 196 ms ; 478 → 253 ms |

La nouvelle version **seule** (4 h 40, sans autre banc à côté) : ville de nuit 19 ms, grottes 17 ms, Jade 18 ms, canyon de nuit 18 ms, soit 53 à 58 images/s ; pire image 97 ms. Un blocage de 0,9 s vu une fois en ville de nuit (4 h 15) n'est revenu dans aucun des quatre passages suivants ; sa cause n'est pas connue.

Une partie du gain vient d'un choix : sur un PC modeste, le jeu dessine moins de points (60 % ici) pour rester fluide. L'image y est donc un peu moins fine que sur le site publié. RÉGLAGES › IMAGE › HAUTE rend tous les points.

**Première visite, copie exacte du site** (écran 3816×1883, puce Intel P530, fichiers servis par ce PC, donc sans le temps de téléchargement) : film à 16,1 s, menu à 27,8 s, course 2,4 s après JOUER, une seule image de plus de 40 ms pendant le film, 52 images/s en course, pire image 118 ms, aucune erreur.

## Le téléphone
- Comparé en course à la version du Mac (v1811) sur sept cartes, tous les programmes de la carte graphique réunis (151 et 154) : les écarts sont des protections contre les pixels noirs, des noms changés et du texte inactif. Aucun autre calcul d'image ne change.
- Une exception voulue, ajoutée après : les éclairs recousus à leurs coudes, sans coût pour la carte graphique.
- Un vrai iPhone n'a pas été mesuré : il faut le Mac avec Xcode.

## À savoir avant de publier
- La branche contient aussi **tout le travail de la session du Mac (v1791 à v1811)** : Survivant, partie, écrans, canyon, grottes, ville, app. Publier l'un publie l'autre.
- Sur un défaut réglé des deux côtés, l'ordinateur garde sa version et le téléphone celle réglée sur l'iPhone. Pour les grottes, les vautours et le tube du canyon, tout le monde prend celle du Mac.
- `app-ios/www` vient du Mac (v1811) et n'a pas été refait : à refaire là-bas avant le prochain envoi (`cd app-ios && npm run sync`).
- Un choix d'art à valider : les néons de la ville ne clignotent plus (`?sans=nucalme` rend l'ancien effet).

## Ce qui reste : Jade clignote encore sur un PC modeste
L'anti-clignotement (lissage temporel) ne tourne qu'au réglage maximum. Mesuré le 25/12 à 4 h 45 (Jade midi, graine 7, `poste=2`, 4 endroits, pas de 40 cm) : site publié 8,7 ‰ (829×466 points), nouvelle version 6,1 puis 6,7 ‰ (691×388 points). Les deux ne dessinent pas le même nombre de points : l'écart est à prendre avec prudence.
Essayé puis retiré : le même lissage en mode allégé. 7,9 ‰ avec, 6,7 ‰ sans, donc aucun gain à cette finesse. Pistes : rendre plus de points sur Jade en retirant autre chose, ou simplifier de loin les feuilles et les arêtes des monts.

## Pas vérifié
- À l'œil sur un vrai écran, et le son : tous les essais étaient muets et sans fenêtre.
- Un autre PC, un Mac, un écran 144 Hz, Firefox, Safari.
- Sans carte graphique, le jeu reste injouable (1,5 image/s simulée).
