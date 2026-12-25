# Les animations « machine learning » de la vidéo portfolio

Des clips sans voix ni son, 1920 × 1080 à 60 images par seconde, un par idée. Aucun navigateur, aucune carte graphique, rien de payant : tout est
calculé par Node (`outils/moteur-lumiere.js`), sur les vraies données du projet. Les films ne sont jamais dans git (dossier du labo, `anim-ml/films/`).

## Ce qui existe

| fichier | ce que c'est |
|---|---|
| `inventaire.html` | tous les graphiques, arbres, réseaux et films déjà faits, avec une image de chacun |
| `reseau-10s.js` | l'essai de 10 secondes : le réseau qui s'allume (point 2 du texte) |
| `outils/octobre.js` | fait conduire le bot d'octobre dans le vrai jeu et garde ses calculs, sa route et sa voiture |
| `outils/modele-voiture.js` | le modèle 3D de la voiture du jeu, dans un fichier |
| `outils/moteur-lumiere.js`, `outils/vite.c` | le rendu : traits, halos, neurones, voiture (les étapes lourdes en C, compilées toutes seules ; sinon JavaScript) |

Refaire l'essai (depuis ce dossier, `D` = un dossier hors du dépôt) :

    node outils/octobre.js 901 --labo D --tmax 17 --regime max --carte nuages --meteo nuit --scene 8.5,16.5
    node outils/modele-voiture.js D/voiture.json
    node reseau-10s.js --donnees D --sortie D/essai.mp4 --coeurs 2

## Le réseau montré : celui d'octobre, parce qu'il conduit vraiment

`ml/reel/results/champion-reel-g1.json` (20/10/2026, génération 43) : 15 entrées, 16 neurones, 4 touches, 324 réglages. Il tient seul le volant.

Le contrôle : la même course (graine 901, nuages de nuit), avec et sans ses 64 liaisons de sortie.

| | distance | fin |
|---|---|---|
| réseau entier | 1 506 m en 17 s | roule encore |
| liaisons de sortie coupées | 63 m | tombe dans le vide, 10,3 s |

## Ce qui est vrai dans l'image

- la route, la trajectoire de la voiture, son modèle 3D, l'instant où chaque touche est enfoncée ;
- l'épaisseur d'une liaison : sa force réelle ; l'éclat d'un neurone : son activation réelle, à cet instant ;
- la lumière qui passe : ce que chaque valeur pousse vraiment vers la décision du neurone d'arrivée ;
- les deux barres bleues sur la route : 120 m et 300 m devant, les deux distances que le réseau regarde ;
- le ralenti : une seule décision, celle de 11,3 s, où il tourne, accélère et met la nitro ensemble.

## Ce qui est simplifié

- la lumière met du temps à traverser ; en vrai, le calcul est instantané (10 décisions par seconde) ;
- dans le ralenti, les entrées s'allument groupe par groupe ; en vrai, elles arrivent ensemble ;
- la 4e touche du réseau, le frein, n'est pas dessinée (elle ne sert pas dans ce passage) ;
- les liaisons qui poussent dans l'autre sens restent éteintes, et le signe des forces n'est pas montré ;
- les 15 entrées sont rangées en 3 mots : ROUTE (deux virages, angle de la voiture), VITESSE (vitesse, réserve de nitro), VIDE (distance au bord, et
  neuf capteurs qui ne servent qu'en vol, éteints ici) ;
- le décor est un dessin au trait lumineux de la vraie route, pas l'image du jeu.

## À savoir pour la voix

- **NEAT n'a jamais été utilisé** : la forme du réseau est fixe, seules les forces évoluent. Le bon mot : « évolution » ou « neuroévolution ».
- « Le cerveau d'un bot est un petit réseau de neurones » est vrai des bots de septembre et d'octobre. Les 17 bots finaux sont un pilote écrit à la main
  (129 réglages) aidé de deux petits réseaux ; six d'entre eux ont ces réseaux branchés à zéro.
- Les 300 générations sans figure : le 20 octobre, sur une copie du jeu de juillet.
- Le frein : une règle écrite à la main, pas trouvée par l'évolution. À l'épreuve de la grotte (16 départs), la
  première mine est passée 4 fois sans frein, 12 fois avec ; il finit quand même par mourir plus loin. Parmi les 17 bots classés, un seul (« avance »,
  classe A) freine au sol.
- Sur les 17 bots, dix partagent le même cerveau avec une main plus ou moins rapide : les classes E à S mesurent surtout la vitesse de la main.
