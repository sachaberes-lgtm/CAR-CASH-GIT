# Chapitre 2 — Le jeu : le découpage

0:25–1:00 de la vidéo, **35 s = 2 100 images à 60 i/s** (image 0 à 2 099 de ce fichier). Version 2, 6/12/2026, session `ch2`.

**Le jeu pur** (consigne de Sacha, 6/12 : « il faut qu'on montre le jeu, des visuels », « pas trop de générations 3D ») : chaque image de ce
chapitre est une **vraie partie filmée dans le vrai jeu** par le studio (course rejouée, caméra de cinéma, ralenti). Rien n'est dessiné ni
ajouté par-dessus, sauf le texte : le titre du chapitre, les noms de map, le compteur PALIER et FIGURES · RACCOURCIS. Les nuages, la pluie,
les étincelles, l'ombre, le flou de vitesse sont ceux du jeu ; pas de flash, de voile, de lignes de vitesse ni de schéma ajoutés au montage.
Jeu des tournages : cashcar-v1627 (constat du casting).

## 1. La grille de temps

La musique du chapitre est **« neon-drive »** (`assets/audio/music/boucles/neon-drive.m4a`, `boucles-donnees.js` : 118 BPM, 32,542 s =
16 mesures de 4 temps). Un temps = 30,508 images, une mesure = 122,03 images. Le temps `b` tombe à l'image `round(b × 3600 / 118)`.

- **Phase mesurée** (`afconvert` puis flux d'énergie, 6/12) : les temps de la boucle tombent à 0,00–0,01 s près sur la grille qui part de 0.
  La boucle est un groove plein et régulier (même énergie sur les 16 mesures, quatre temps de force égale).
- **Hypothèse à confirmer par `charte-son`** (carte des temps) et par le chef d'assemblage : la boucle démarre à l'image 0 de ce chapitre,
  et le temps 0 est un premier temps de mesure. Si la carte des temps dit autre chose, toutes les coupes ci-dessous glissent du même décalage.
- La boucle recommence au temps 64 = **image 1 953** : c'est là que tombe l'atterrissage (le gros impact du chapitre).

| section | temps | images | durée |
|---|---|---|---|
| A. Titre + six maps | 0 → 32 | 0 → 975 | 16,27 s (8 mesures) |
| B. Le palier 1 → 30 | 32 → 48 | 976 → 1 463 | 8,13 s (4 mesures) |
| C. Figure et raccourci | 48 → 68,8 | 1 464 → 2 099 | 10,60 s (5 mesures + 25 images de queue) |

Le script disait 15 s / 10 s / 10 s ; les sections sont posées sur les mesures, d'où 16,3 / 8,1 / 10,6. La durée totale ne bouge pas.

## 2. La grille du texte (provisoire, en attendant `CHARTE-PRETE`)

Image 1920 × 1080. Marge de sécurité 96 px de chaque côté. Police Press Start 2P (`assets/fonts/pressstart2p.woff2`), tailles multiples de 8.
Palette provisoire, relevée dans le CSS du jeu : rose néon `#ff3ec8`, violet `#b07bff`, cyan `#5ee6ff`, or `#ffd75e`, encre `#0a0616`.

| texte | place | taille | couleur |
|---|---|---|---|
| titre de chapitre « 2 · LE JEU » | centré | 64 px | blanc, liseré rose |
| nom de map | en bas à gauche : x = 96, ligne de base y = 984 | 32 px | blanc, petit trait de couleur de la map au-dessus |
| compteur PALIER | en bas à gauche, même ancrage que les noms de map | « PALIER » 24 px + nombre 96 px | blanc → or à 30 |
| FIGURES · RACCOURCIS | en bas à gauche, même ancrage | 40 px | rose · cyan |

Tous les textes de bas d'écran partagent **le même point d'ancrage** (x 96, y 984) : l'œil ne saute pas d'un coin à l'autre.

## 3. Les plans

Caméras (noms du script) : **poursuite** basse derrière la voiture, **drone**, **travelling** latéral, **ras** (au ras de la route), **orbite**,
**grue** (monte). « Raccord » = ce qui doit être pareil des deux côtés de la coupe. Sons : seulement ceux du jeu (moteur, nitro, pièces, pluie,
vent, impact), enregistrés par `charte-son`.

### A. Titre et six maps (images 0 → 975)

Une idée qui remplace le carton de titre seul : **le chapitre 1 finit sur un flash blanc ; le chapitre 2 commence dans un nuage blanc**, un
vrai nuage de la MER DE NUAGES, la caméra du studio posée dedans. Le titre pixel s'y pose pendant 1 s, puis la caméra en sort par le bas et
découvre la voiture. Le raccord de couleur avec le flash est gratuit, et le titre, la transition et la première map tiennent dans un seul plan
filmé. (Si le studio ne peut pas placer la caméra dans un nuage : le plan part du ciel juste au-dessus des nuages, lumineux, et plonge à travers
la couche ; le titre reste posé sur ces premières images.)

| plan | images | temps | map (vrai nom) · météo | caméra | raccord de sortie | texte | sons |
|---|---|---|---|---|---|---|---|
| A1 | 0 → 213 | 0 → 7 | **MER DE NUAGES** · soir (`nuagesSoir`, rose et or) | **drone** qui descend dans un nuage (blanc rosé plein cadre), en sort à l'image ≈ 50 et plonge sur la voiture, puis se cale en poursuite haute | caméra qui descend encore, voiture au centre bas, de dos | 0 → 60 : **2 · LE JEU** (entrée 8 images, sortie 8) ; 100 → 159 : **MER DE NUAGES** | souffle du nuage, moteur qui arrive |
| A2 | 214 → 365 | 7 → 12 | **CRYPTO CITY** · orage de nuit (`villeOrage`, violet) | **poursuite** qui finit sa descente jusqu'au ras du bitume mouillé ; reflets des néons, pluie | la caméra se met à glisser vers la droite | 226 → 285 : **CRYPTO CITY** | pluie, moteur, un éclair s'il y en a un dans la fenêtre |
| A3 | 366 → 518 | 12 → 17 | **PICS DE JADE** · soir | **travelling** latéral : la voiture de profil, de gauche à droite, les pics et la brume derrière ; même vitesse de glisse qu'à la fin de A2 | la voiture plonge dans l'ombre (une galerie, une arche, ou l'ombre d'un pic qui balaie le cadre) | 378 → 437 : **PICS DE JADE** | moteur, vent |
| A4 | 519 → 670 | 17 → 22 | **LES PROFONDEURS** · cristaux (`grt-midi-mine` ; les cristaux roses, violets, azur, or) | **ras** de la route, de face : on sort du noir, la voiture fonce sur la caméra et la frôle ; la caméra pivote pour la suivre (filé) | filé vers la droite, flou de mouvement | 531 → 590 : **LES PROFONDEURS** | passage du moteur (effet de souffle), écho |
| A5 | 671 → 823 | 22 → 27 | **CANYON DES GÉANTS** · soir | le filé finit sur la voiture de dos dans la gorge, puis **grue** qui monte et découvre les falaises et les monuments | la caméra monte toujours | 683 → 742 : **CANYON DES GÉANTS** | moteur, écho de la gorge |
| A6 | 824 → 975 | 27 → 32 | **EN ORBITE** (`espaceMatin`, la seule météo) | la montée continue : caméra haute qui regarde vers le bas, **la planète sous la route**, la voiture traverse le cadre ; lente **orbite** | la caméra redescend vers la voiture (départ de la section B) | 836 → 895 : **EN ORBITE** | moteur, silence de l'espace |

Le nom d'une map entre 12 images après la coupe et dure 60 images (1 s, entrée et sortie comprises), sauf A1 où il attend que le titre parte.
Une coupe sur cinq temps : chaque plan dure **2,54 s** (A1 : 3,56 s, il porte le titre).

### B. Le palier qui grimpe (images 976 → 1 463)

Un montage qui accélère : **13 extraits d'une seule course, du palier 1 au palier 30**. Dans chaque extrait, la voiture ramasse **la pièce qui
lui fait passer un palier**, et ce passage tombe sur le temps (ou le demi-temps). Le compteur montre le vrai palier de l'image ; il saute d'une
valeur à l'autre aux coupes (le temps saute aussi) et prend +1 sur la pièce, avec un éclat. Les plans raccourcissent : 2 temps, puis 1, puis ½.

| extrait | images | palier montré | le +1 tombe à l'image |
|---|---|---|---|
| B1 | 976 → 1 036 | 1 → 2 | 1 007 (temps 33) |
| B2 | 1 037 → 1 097 | 4 → 5 | 1 068 (35) |
| B3 | 1 098 → 1 158 | 8 → 9 | 1 129 (37) |
| B4 | 1 159 → 1 219 | 12 → 13 | 1 190 (39) |
| B5 | 1 220 → 1 250 | 15 → 16 | 1 236 (40 ½) |
| B6 | 1 251 → 1 280 | 18 → 19 | 1 266 (41 ½) |
| B7 | 1 281 → 1 311 | 21 → 22 | 1 297 (42 ½) |
| B8 | 1 312 → 1 341 | 23 → 24 | 1 327 (43 ½) |
| B9 | 1 342 → 1 372 | 25 → 26 | 1 358 (44 ½) |
| B10 | 1 373 → 1 402 | 26 → 27 | 1 388 (45 ½) |
| B11 | 1 403 → 1 418 | 27 → 28 | 1 411 (46 ¼) |
| B12 | 1 419 → 1 433 | 28 → 29 | 1 426 (46 ¾) |
| B13 | 1 434 → 1 463 | 29 → **30** | 1 449 (47 ½) ; le 30 passe à l'or et pulse jusqu'à 1 463 |

- **Caméra** : poursuite basse, toujours la même place de la voiture dans le cadre (le raccord, c'est la voiture qui ne bouge pas pendant que le
  monde change). Le **champ de vision s'ouvre** avec le palier : 55° au palier 1 → 85° au palier 30, la caméra se rapproche et descend un peu
  (à régler à l'essai de 10 s). La route défile vraiment plus vite : chaque extrait est en temps réel, à la vitesse de son palier.
- **Les extraits traversent les maps de la course** dans leur ordre : un second tour des maps, de plus en plus rapide.
- **Données** : la course (graine, pilote) et, pour chaque palier, l'instant exact où la pièce du seuil est prise (seuils de `ml/bot/mesures.js`,
  `SEUILS`, ou le sommet des pièces dans la sortie de `course-pilote.js`). Le palier affiché = le palier de cet instant ; jamais de valeur
  interpolée. Après une seconde chance, le compteur du jeu suit les pièces du moment (elles baissent) : choisir une course **sans seconde chance
  avant le palier 30**, ou afficher le sommet des pièces (comme `ml/ecurie/echelle.js`) et le noter dans le suivi.
- **Sons** : la pièce de chaque passage de palier (« ding » de seuil du jeu, s'il existe, sinon la pièce), le moteur de chaque extrait (sa
  hauteur monte d'elle-même avec la vitesse), nitro.
- **Texte** : `PALIER` 24 px au-dessus du nombre 96 px, en bas à gauche (ancrage commun). Entrée 976 → 984. Le nombre à deux chiffres
  (`01`… `30`) pour qu'il ne change pas de largeur. Sortie 1 464 → 1 494 (glisse vers le bas).

Idée écartée pour l'instant, à proposer si le montage ne suffit pas : **un seul plan continu en accéléré** (1× → environ 200×) du palier 1 au
palier 30, compteur qui roule tout seul. Plus spectaculaire, mais à 200× une image du film couvre 3,7 s de course : le flou de mouvement
demanderait des centaines de sous-images par image, et la route clignote dans les virages.

### C. La figure et le raccourci (images 1 464 → 2 099)

Un seul saut d'une vraie course, filmé sous quatre angles qui se suivent dans le temps de la course, avec un ralenti au sommet. Tout se règle par
**la loi des temps** (image du film → instant de la course), continue et croissante sur toute la section.

| plan | images | temps | caméra | ce qu'on voit | texte | sons |
|---|---|---|---|---|---|---|
| C1 | 1 464 → 1 585 | 48 → 52 | **poursuite** très basse, champ de vision large (palier 30) | pleine vitesse, nitro, le bord de route arrive ; la voiture décolle à l'image ≈ 1 556 (temps 51) | 1 464 → 1 494 : le compteur 30 sort | moteur au maximum, nitro |
| C2 | 1 586 → 1 830 | 52 → 60 | **orbite** autour de la voiture en l'air | **les ailes s'ouvrent sur la coupe** (1 586), puis la vrille : ralenti 1× → 0,3× → 1× (le sommet à ≈ 1 700) ; nuages ou planète qui tournent derrière | 1 617 : **FIGURES** (rose) | souffle, vent |
| C3 | 1 831 → 1 952 | 60 → 64 | **drone** haut et large | on comprend le raccourci : la route d'où elle vient, la boucle qu'elle saute, l'autre morceau de route qui monte vers elle | 1 861 : **· RACCOURCIS** (cyan) s'ajoute | 1 922 → 1 952 : le demi-temps de silence avant l'impact (pour la musique, coupée par le chef) ; seul le vent |
| C4 | 1 953 → 2 099 | 64 → 68,8 | **ras** de la route, de côté | **l'atterrissage tombe sur 1 953** : le choc et les étincelles du jeu, la caméra du studio tremble 6 images ; la voiture repart et s'éloigne | 2 014 → 2 044 : le texte sort | impact, crissement, moteur qui s'éloigne |

- Les 25 dernières images (2 075 → 2 099) sont un plan propre et calme : c'est sur elles que le chapitre 3 fera sa transition.
- **Le ralenti** : le temps de vol réel d'un saut est de l'ordre de 2 à 4 s ; ici il en dure 6,6 (1 556 → 1 953), donc ralenti au milieu du vol.
  Il faut que le studio sache rendre un instant **entre deux images du jeu** (poses interpolées), sinon un ralenti doublerait des images (interdit).
- **Données** : la figure payée par le jeu (son nom, si on l'affiche un jour) et le raccourci (60 m gagnés au moins, règle de `ml/bot/mesures.js`),
  lus dans la sortie de `course-pilote.js` (`figures`, `raccourcis` datés).

## 4. Ce qu'il faut aux autres

- `casting` : pour chaque map de la section A, une fenêtre de 3 à 4 s (graine, pilote, instant) avec la météo demandée ; pour la section B, une
  course qui atteint le palier 30 et les instants de passage de chaque palier ; pour la section C, un saut avec figure payée et raccourci, au
  palier le plus haut possible, dans une map qui brille (nuages au soir, orbite). Demande : `$VIDEO_LABO/demandes/ch2-pour-casting.md`.
- `studio` : caméras drone, poursuite, travelling, ras, orbite, grue, filé ; champ de vision animé ; loi des temps non linéaire (ralenti) avec
  poses interpolées ; caméra qui part dans un nuage ; tremblement. Demande : `ch2-pour-studio.md`.
- `charte-son` : la carte des temps de neon-drive (confirmer la phase), le titre de chapitre, le style des noms de map et du compteur, les sons
  du jeu listés plus haut. Demande : `ch2-pour-charte-son.md`.

## 5. Les points ouverts

- La météo d'une map peut-elle être choisie dans un rejeu exact (`?carte=`, `?meteo=` du jeu) ou faut-il trouver une course où la map tombe
  naturellement avec ce temps-là ? (question à `casting`/`studio`)
- Le nom affiché du jeu pour la ville est **CRYPTO CITY** (jour et nuit, nom donné par Léo le 3/11). La « ville sous la pluie » du script est sa
  nuit d'orage, la seule nuit de la ville depuis le 25/10.
- Le glacier et les dunes sont hors du tirage du jeu : ils ne sont pas dans ce chapitre.
