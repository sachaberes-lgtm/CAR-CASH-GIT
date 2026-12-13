# La vidéo « le champion et ses neurones » (28/11/2026)

Sacha a demandé une vidéo à télécharger où l'on voit le bot conduire, avec son réseau de neurones animé à côté. Ce dossier garde les trois outils
qui l'ont fabriquée. La vidéo elle-même (25 Mo) n'est pas dans le dépôt : elle est dans le dossier Vidéos du Xeon.

| fichier | ce qu'il fait |
|---|---|
| `course-neurones.js` | rejoue UNE course d'un pilote en gardant, à chaque décision, les entrées, les 6 neurones et les sorties de ses deux réseaux. Le texte du pilote est une copie instrumentée ; rien n'est écrit dans le dépôt, et la course rend le même résultat que l'originale. |
| `scene.html` | dessine la scène (1280 × 720) : la course vue du dessus à gauche, les deux réseaux à droite, puis encode la vidéo en H.264 dans le navigateur et l'envoie au serveur local. |
| `serveur.js` | un serveur local (127.0.0.1) qui sert la scène et reçoit le fichier MP4. |

## Refaire la vidéo

    node ml/ecurie/portfolio/outils/video-neurones/course-neurones.js --graine 6000037 --sortie <dossier>/course.json
    (ajouter au fichier la liste « seuils » de ml/bot/mesures.js, SEUILS)
    node <dossier>/serveur.js          puis ouvrir http://127.0.0.1:8766/scene.html?encoder=1 dans un navigateur

`scene.html?t=95` dessine une seule image, pour vérifier. `--id <génome>` joue un pilote de la population du Ryzen (fichier `pop-ryzen.json` à côté).

## Ce que la vidéo montre, et ce qu'elle ne montre pas

- La course du champion c0025 sur la graine 6000037 : palier 10, 775 pièces, 192,6 s, tombé dans le vide. La même que celle de l'essai du handicap.
- Les valeurs des réseaux sont les vraies, lues dans le pilote à chacune de ses 1 927 décisions.
- Les liaisons de sortie du champion valent zéro : ses neurones calculent, mais ne changent pas sa conduite. La vidéo le dit à l'écran.
- La vue est un schéma vu du dessus, pas l'image du jeu : le simulateur n'a pas d'écran.

## La version 3D (28/11/2026, le soir)

Sacha, après la première vidéo : « mais non je veux un rendu 3D de la voiture en train de rouler pas ta vue gps la ». La vue du dessus n'était pas
ce qu'il demandait. La seconde vidéo montre **l'image du vrai jeu** :

1. la course est gardée comme rejeu dans un labo à part (`ml/ecurie/agents/tmp-voltige/faire-rejeu.js`, pilote `handicap-essai/pilotes/temoin.js`,
   graine 6000037 : palier 10, 192,6 s, 11 562 images) ;
2. la salle de projection (`ml/labo/projection.js`, `&film=1`) la rejoue dans le vrai jeu et la filme image par image (1280 × 720, 60 images/s, sans son) ;
3. `faire-compose.js` fabrique `compose.html` à partir de `scene.html` : le film du jeu à gauche, le panneau des réseaux à droite, encodé en H.264
   (1760 × 720 à 30 images/s, et une copie légère en 1320 × 540 pour l'envoi).

Le contrôle de la salle de projection : la course filmée suit la course sans écran au mètre près (écart maximal 0 m sur 1 928 décisions) ; seul le
compteur d'argent diffère (12 407 sans écran, 6 204 à l'image), ce qui ne change ni la route ni la conduite.

## Plusieurs bots (30/11/2026)

Sacha : « on s'en fou si les bot jouent pas exactement comme moi tant qu'il font des figure dans les air et prennent des racourcis montre moi la
video de plusieurs bot pour que je vois ce qu'il savent faire ». Trois vidéos de la même forme (le vrai jeu à gauche, les réseaux à droite), avec
deux compteurs de plus sous l'image : FIGURES (les figures payées) et RACCOURCIS (60 m gagnés au moins, la règle de `ml/bot/mesures.js`).

| fichier | ce qu'il fait |
|---|---|
| `course-pilote.js` | `course-neurones.js`, pour un pilote donné par son FICHIER (`--pilote`, et `--genome` pour les poids à dessiner). La sortie porte en plus les seuils des paliers, les figures payées et les raccourcis datés, et `imgT` : le temps des images à chaque décision. |
| `faire-compose2.js` | `faire-compose.js`, pour plusieurs bots : le titre, la course et le film se donnent dans l'adresse (`?titre=&course=&film=&nom=&nomLeger=&debitLeger=`) ; écrit `compose2.html` dans le dossier donné. |

Les trois courses, choisies pour leurs figures et leurs raccourcis parmi les courses déjà jouées (le choix n'est pas un tirage : ce sont de
bonnes courses de chaque bot, pas des courses moyennes) :

| vidéo | pilote | graine | la course |
|---|---|---|---|
| `bot-champion-c0025` | le témoin (champion c0025, main aux délais d'un humain) | 6000259 | palier 10, 238,7 s, 14 figures payées, 4 raccourcis, jade > grotte > ville > espace, mort « air » |
| `bot-main-sans-delai` | le même cerveau, main machine (aucun délai) | 6001295 | palier 24, 226,4 s, 5 figures payées, 7 raccourcis, nuages > ville > grotte > jade > canyon ; une mort à 200,8 s (paroi), la seconde chance, puis une mort à 226,4 s |
| `bot-champion-ryzen` | le champion du Ryzen (génome f2eca54ee99c) | 6001295 | palier 10, 178,9 s, 7 figures payées, 4 raccourcis, nuages > ville > espace > canyon, mort « paroi » |
| `bot-qui-s-ennuie` (30/11, 6 h 34) | `voltige-3` : le témoin plus la règle « sortir exprès pour faire des figures » (`ml/ecurie/etude/figures-et-raccourcis/`) | 6002775 | palier 10, 213,4 s, 17 figures payées, 1 raccourci, espace > jade > grotte, mort « roche » ; six sorties voulues dans l'espace, vers 6 s, 15 s, 26 s, 37 s, 48 s et 91 s ; course choisie par `choisir-video.js` pour montrer le geste |
| `bot-pilote-elite` (30/11, 13 h 19, en deux parties : `-leger-1` de 0 à 4 min, `-leger-2` la suite) | le pilote d'élite : le cerveau du témoin avec la main de machine (`handicap-essai/pilotes/machine.js`) | 6000481 | palier 30, 465,2 s, 33 figures payées, 7 raccourcis, douze maps ; première mort à 266,6 s (grotte, palier 20), seconde chance, palier 30 à 320,7 s, puis 144,5 s à la vitesse maximale, mort « roche » à l'entrée de la grotte ; sa plus longue course sur 48 (palier moyen 22,3) : choisie, pas moyenne. Une course de près de 8 minutes ne tient pas dans un envoi : `?coupeLeger=240` écrit la copie légère en deux fichiers coupés sur une image clé |
| `bot-barreau-main-lente` (30/11, 14 h 49) | le barreau « main lente » de l'échelle (`handicap-essai/pilotes/main-lente.js`) | 6000518 | palier 5, 104,8 s, jade > espace, mort « air » ; une course au palier médian du barreau, pas sa meilleure |
| `bot-barreau-fleche-tenue` (30/11, 14 h 49) | le barreau « flèche tenue » (`main-decomposee/pilotes/sans-coups.js`) | 6000518 | palier 9, 151,9 s, jade > espace > nuages, mort « air » ; la même graine que « main lente », pour comparer deux mains sur la même route |
| `bot-expert-main-de-robot` (5/12, 18 h 26, en deux parties : `-leger-1` de 0 à 5 min 50, `-leger-2` la suite) | l'expert : le champion `d1760aa670de` de la pépinière de la mine, avec la main de robot (une décision toutes les 3 images, touches de 2 images) | 6000481 | palier 30, 699,6 s, 22 routes, 33 figures payées, 18 raccourcis, mort « tour » ; la meilleure de trois courses jouées (6001184 : palier 30, 462,1 s ; 6001221 : palier 25, 277,7 s) |

Sur leurs 48 courses naturelles, le témoin fait 2,3 figures payées et 0,74 raccourci par minute ; la main machine 2,1 et 0,96.

**Un piège trouvé en route.** Pendant l'écran de la seconde chance, le jeu ne demande aucune décision et l'horloge de l'enregistrement s'arrête,
mais le film continue (11,6 s pour la main machine). Les compteurs et le palier se lisent donc au temps de l'enregistrement (le temps des
images moins les pauses déjà passées, `tempsDe` dans `faire-compose2.js`), le panneau des neurones au temps des images. Sans cela, les compteurs
auraient pris 11,6 s d'avance sur l'image après la seconde chance.

**Un second piège (30/11).** Deux tournages lancés en même temps dans deux onglets se gênent : les deux pages partagent la sauvegarde du jeu, et la course
filmée s'écarte de la course sans écran dès 0,1 s (écart de 2 à 3 km). La salle de projection le dit elle-même (« différente … écart max »). Un film à la
fois ; on ne garde un film que si l'écart maximal est de 0 m.

**Ce que la vidéo ne montre pas juste** : après une seconde chance, le compteur PALIER du bandeau suit les pièces du moment (elles baissent), alors
que le palier d'une course se compte sur le sommet des pièces. Le film du jeu, lui, est exact.

## L'expert à main de robot (5/12/2026)

Sacha : « bon ca en est ou envoie moi video bot expert ». La main de robot n'est dans aucun fichier de `ml/bot` : elle se pose dans le processus.
Il a donc fallu deux petits fichiers, dans `ml/ecurie/etude/trajectoire-dans-le-s/video/` :

| fichier | ce qu'il fait |
|---|---|
| `faire-rejeu-robot.js` | joue une course naturelle d'un pilote avec la main de robot (`--robot 3,2`) et la garde comme rejeu dans un labo à part (`--labo <dossier>`, rien ne s'écrit dans `ml/labo`). Le rejeu garde les touches : la salle de projection les remet image par image, la main n'a pas à être refaite au tournage. |
| `main-de-robot.js` | un préchargement (`node -r`) qui pose la même main pour `course-pilote.js`, qui ne connaît pas `--robot`. |

Dans l'ordre (la pépinière du Xeon mise en pause pendant le tournage, puis relancée) :

```
node ml/ecurie/etude/trajectoire-dans-le-s/video/faire-rejeu-robot.js <pilote.js> 6000481 --labo <labo> --robot 3,2 --id expert --tmax 900
LABO_DIR=<labo> node ml/labo/projection.js --port 3171        # puis /projection?rejeu=expert-g6000481&film=1 dans le navigateur
node -r ./ml/ecurie/etude/trajectoire-dans-le-s/video/main-de-robot.js ml/ecurie/portfolio/outils/video-neurones/course-pilote.js --graine 6000481 --pilote <pilote.js> --genome <champion.json> --tmax 900 --sortie <dossier>/course-expert.json
node ml/ecurie/portfolio/outils/video-neurones/faire-compose2.js <dossier>   # puis compose2.html?encoder=1&coupeLeger=350&… servi par serveur.js
```

Le pilote est le texte du champion dans l'état de la pépinière (`pilotes/<sha>.js`), le génome son fichier de `champions/`. Trois graines ont été
jouées (6000481, 6001184, 6001221) et la plus longue est filmée : ce n'est pas une course moyenne. Contrôles : la salle de projection dit « la
même course que sans écran » (écart maximal 0 m sur 7 086 points de contrôle, 10 par seconde, 42 601 images) ; `course-pilote.js` avec le préchargement redonne le
palier 30, les 699,6 s, les 33 figures et les 18 raccourcis du rejeu (13 992 décisions : deux fois plus qu'à la main humaine, c'est la main de
robot). La course dure 11 min 40 : la copie légère est coupée en deux à 350 s (`coupeLeger=350`).
