# LA SESSION FINALE DE L'ORDINATEUR — 25/12/2026, v1812 puis v1814

Demande de Sacha : le site magnifique, chaque ordinateur détecté tout seul, un chargement fluide, aucun lag, et les montagnes chinoises (Jade) qui ne clignotent plus.
**v1812 publiée le 25/12/2026 à 7 h 17**, avec l'accord de Sacha (branche `finale-ordinateur`, `ca7a163b3`).

(Numéro : la 1813 est prise par le Mac, qui a préparé la sienne sur `session-12h` à 8 h 58, avec d'autres changements ; celle-ci a donc sauté à 1814 après les contrôles, sans autre changement.)

**v1814 publiée le 25/12/2026 à 12 h 00**, avec l'accord de Sacha (« Oui, publie », `cec21cbc7`). Tout ce qui suit la concerne d'abord ; la v1812 est décrite plus bas.

## v1814 : ce qui s'ajoute à la version en ligne
| Sujet | Avant (1812) | En ligne (1814) |
|---|---|---|
| Jade au réglage maximum, clignotement à 1 800 m et 3 000 m, quatre heures du jour | 1,1 à 2 ‰ de l'image | **0,4 à 0,7 ‰** |
| Cause trouvée à Jade | deux forêts dessinées l'une sur l'autre (celle du Mac et celle de l'ordinateur) | une seule |
| Appui sur JOUER, pire image figée avant le nuage blanc | 349 ms (Intel), 198 ms (AMD) | **125 ms**, **80 ms** |
| Ville sous la pluie | reflets des néons coupés net | ils finissent en douceur |
| Mars | une grande tache lisse | relief, cratères, canyon (peinte au menu en 13 s environ ; une course lancée avant garde l'ancienne) |
| Saturne, bords des planètes, rochers de l'espace | lisses, à facettes, noirs | sillons, bords ronds, éclairés |
| Grottes | découpes noires au bout des tunnels | parties |
| Nuages au départ | une trame de points pendant 2,4 s | un fondu |
| Voitures | ombre qui grésille, feux de LA VETTE et du DRAGON D'OR mangés de noir, traînées floues | ombre stable, feux pleins, traînées nettes |
| Écrans | un filet noir au bord, titres et noms rognés en boutique, pas de flèches au clavier | corrigés ; flèches, Entrée et Échap dans les menus |
| Pannes | 3D refusée, sauvegarde refusée, fichier manquant : écran muet | un message clair |
| Adaptation au PC | 5 s d'images irrégulières quand c'est un peu trop lourd ; un onglet caché était puni | corrigé en 1,1 à 1,4 s ; l'absence n'est plus punie (simulé) |

### Contrôles de l'ensemble réuni
- Vitesse, mêmes cartes jouées sur les deux versions, réglage automatique, puce Intel P530 : égalité. Ville 20 et 24 ms par image, canyon 25 et 22, crypto 39 et 28, nuages 20 et 20 (valeur du milieu de trois courses chacun ; une course isolée, PC chargé, avait donné 30 et 45 ; au canyon, l'heure du jour tirée au sort n'était pas la même).
- Ombre, traînées et nouvel anti-clignotement ensemble, réglage maximum, ville : 36,9 ms sans, 36,8 ms avec (20 paires alternées).
- Les 49 voitures ont roulé une demi-seconde chacune, nitro comprise, sur les deux versions, sans panne.
- Téléphone, cinq cartes en course contre la v1812 : une seule ligne de calcul change dans les programmes communs (la lueur des feux, même formule écrite sans puissance). En ville, une première comparaison montrait 8 programmes de plus ; rejouée sous la pluie des deux côtés, il n'en reste aucun (l'orage tiré au sort n'était pas le même).
- Seize courses jouées sur l'ensemble réuni (huit cartes et heures en réglage automatique, huit au maximum) : aucune erreur de page ni de la carte graphique. Les huit dernières sur le code final.
- `vercel-build.sh` : code 0 sur `d28afe7e1` (la première fabrication avait échoué : un commentaire nommait « LA VETTE », que la fabrication de l'app compte ; corrigé).

### Première visite complète, le vrai site contre la fabrication 1814
Même banc, l'une après l'autre, 2560×1350, puce Intel. Le vrai site passe par Internet, la 1814 est servie par ce PC : les durées de chargement ne se comparent donc pas exactement.

| | En ligne (1812) | Nouvelle (1814) |
|---|---|---|
| Jeu prêt | 16,9 s | 16,7 s |
| Menu jouable (film compris) | 29,5 s | 28,4 s |
| De JOUER à la course | 2,4 s | 2,3 s |
| Pire blocage du départ, derrière le nuage blanc | 417 ms | 341 ms |
| Pire image du film | 93 ms | 69 ms |
| Course | 52 images/s | 48 images/s |
| Erreurs, fichiers manquants | 0 | 0 |

La course n'est pas la même des deux côtés (route tirée au sort) : 52 contre 48 n'est pas un écart mesuré ; les courses à route égale plus haut disent l'égalité.

### Ce qui n'est pas vérifié
- Un vrai joueur sur un vrai écran, le son, un vrai iPhone, un Mac, un écran 144 ou 240 Hz.
- Firefox et Safari : code relu et pannes imitées, jamais ouverts.
- Presque toutes les durées viennent de la puce Intel P530, pas de la FirePro.

### Ce qui reste
- Avant le film, pendant que la page charge, le jeu bloque encore le navigateur jusqu'à 2 s d'affilée (lecture du code puis construction du monde).
- Première ouverture de la boutique : le jeu se fige environ 1,5 s ; trois arrêts de 0,2 s dans le menu, 3 à 5 s après l'ouverture.
- Un arrêt isolé de 0,7 à 2,7 s vu au canyon sur la puce Intel, cause inconnue.
- Perte définitive de la 3D en pleine partie : environ 5 s d'écran blanc avant le message.
- Le Mac continue sur `session-12h` (56 commits après la v1812 à 9 h 10, et ça continue), PAS compris ici. Réunion essayée à blanc : quelques fichiers à reprendre à la main (`fruits-auras.js`, `nuages-v8.js`, `portails.js`, `atchoum-feu.js`), les mêmes protections contre les pixels noirs des deux côtés.

### Questions de goût pour Sacha
- **Tranché par Sacha (25/12) : B, adoucis** (v1815, ordinateur ; `?sans=cynuitdouce` = l'avant). Canyon la nuit : liserés vifs ou adoucis, photos dans `photos-canyon/nuit-liseres-*.jpg`.
- **Laissé à mon choix par Sacha : rien ne change.** PC à puce Intel : 30 images/s nettes et régulières (aujourd'hui), ou 43 à 50 moins régulières et plus floues.

# LA v1812 (EN LIGNE)
## Ce qui change pour un joueur sur ordinateur

| Sujet | Avant | Maintenant |
|---|---|---|
| Jade, clignotement, PC au réglage maximum | 22 à 38 ‰ de l'image | 1,9 ‰ |
| Jade, clignotement, PC modeste (mode allégé, le cas de ce PC), à 1 800 m et 3 000 m | 11,6 et 8,6 ‰ | **0,4 et 0,6 ‰** |
| Jade, à-coup quand une montagne se détaille | 262 ms figées | plus de blocage à ce moment |
| Jade, image | forêt et horizon mal définis | forêt refaite, brume et mer de nuages, orage et nuit lisibles |
| Menu jouable, première visite | 36,8 s | 28,5 s (dont 12 s de film et d'appui) |
| Images figées pendant le film | 61 | 14 |
| Vieux PC (FirePro W4100), 1re course sur Jade | 31 secondes injouables sur 31 | 1 sur 31 (carte graphique libre) ; quand d'autres programmes en prennent la moitié : 26 sur 26, puis 9 sur 26 |
| Le même sur un écran 4K, nuages | 16 images/s pendant 10 s | 49 dès le départ |
| PC rapide | le maximum | le maximum, identique au pixel près |
| Canyon, coût sur la puce Intel P530 | 44,9 ms par image | 31,1 ms, même image |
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

## Le clignotement sur un PC modeste (corrigé à 4 h 50)
L'anti-clignotement (lissage temporel) ne tournait qu'au réglage maximum : un PC modeste, comme celui-ci, voyait encore les monts clignoter (6,1 et 7,3 ‰ à 1 800 et 3 000 m). Il y tourne maintenant en course (`?sans=lisseleg` = avant).
Un bug le rendait inutile à ces tailles, et abîmait aussi l'image des PC rapides : dès que hauteur × densité n'est pas un nombre entier (Windows à 125 ou 150 %, échelle réduite), l'image d'avant était relue jusqu'à 0,9 ligne trop loin et toutes les lignes horizontales tremblaient. Corrigé (`?sans=lisseent` = avant) ; sur PC rapide (réglage maximum, fenêtre 1536×730 à 125 %), 11,1 → 9,5 ‰ aux mêmes endroits, avec le même pas de 40 cm : le reste vient de la végétation et du grain de la route tout près.
- Mesure : Jade midi, graine 7, `poste=2`, pas de 40 cm. Le site publié dessine 829×466 points, la nouvelle version 691×388.
- À 900 m le chiffre ne baisse pas (8 ‰) : il vient des objets posés juste devant la caméra, qui bougent vraiment.
- Coût en course, avec et sans en même temps : Jade 27 contre 26 ms par image, canyon 20 contre 19. Image un peu plus douce.
- Les tableaux de fluidité plus haut datent d'avant ce changement.
- Le téléphone n'est pas concerné : le lissage y reste éteint et le programme de sortie ne change pas.

## Pas vérifié
- À l'œil sur un vrai écran, et le son : tous les essais étaient muets et sans fenêtre.
- Un autre PC, un Mac, un écran 144 Hz, Firefox, Safari.
- Sans carte graphique, le jeu reste injouable (1,5 image/s simulée).
