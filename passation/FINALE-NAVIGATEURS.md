# LES AUTRES NAVIGATEURS ET LES SITUATIONS RARES, SUR ORDINATEUR — 25/12/2026

Branche `claude/navigateurs-c92b9f`, partie de `ca7a163b3`. Dernier changement du jeu : `4e7f3c33e`. Rien n'est poussé, `sw.js` n'a pas bougé.

**Firefox et Safari n'ont PAS été essayés** : ils ne sont pas installés sur ce PC. Leur code a été relu, et une partie de leurs différences a été imitée dans Chrome. Une imitation n'est pas un essai.

## Corrigé, et vérifié dans Chrome 159

| situation | avant | maintenant |
|---|---|---|
| Le navigateur refuse la 3D (accélération matérielle coupée) | plus de 20 s sans un mot, puis « CASH CAR a calé, clique sur RELANCER », ce qui ne répare rien | entre 6 et 10 s : « Ton navigateur n'affiche pas la 3D », et quoi faire |
| Le navigateur refuse d'enregistrer (stockage plein, ou cookies bloqués) | le joueur perd tout en fermant la page, sans le savoir | un message au menu, qui reste 7 s |
| La carte graphique refuse WebGL2 (pilote ancien ou bloqué) | ciel NOIR et bords roses de la route absents : 2 programmes refusés | ciel et bords revenus, aucun programme refusé |
| Un fichier du jeu n'arrive jamais (essayé avec `three.min.js`) | le même « a calé » (lu dans le code) | « Le jeu n'est pas arrivé en entier. Vérifie ta connexion » ; RELANCER repart et la course se joue |
| Deux onglets ouverts | l'avertissement restait 1,9 s (lu dans le code) | il reste 6,8 s |

Fichiers : `code/page/debut-corps.html`, `code/sauvegarde.js`, `code/interface/icones-fenetre.js`, `code/rendu/palier-appareil.js`, `code/rendu/bitume-beton.js`.

**Téléphone et app** : ces changements ne jouent que sur l'ordinateur (`html.pcClavier`), ou seulement quand WebGL2 manque. Revu avec `?tel=1` : l'écran d'erreur garde son texte et ses trois relances. Le reste du téléphone n'a pas été rejoué.

## Essayé pour de vrai

Navigateurs sans fenêtre visible, sans son, 1536×864, sur un PC partagé avec d'autres bancs : les images par seconde ne jugent pas la vitesse du jeu.

**Edge 159, version corrigée** : film, menu, réglages, garage, changement de voiture, boutique, puis quatre courses. Aucune erreur en console, aucun écran d'erreur. Images par seconde : nuages 52, canyon 47, Jade 30, ville 32. Les autres cartes n'ont pas été jouées dans Edge.

**Chrome 159**

| situation | version | résultat |
|---|---|---|
| Contexte 3D perdu en course, jamais rendu | corrigée | la page se relance seule ; jouable 10 s après la perte, nouvelle course normale |
| Contexte 3D perdu en course, rendu 1 s après | avant et corrigée | pareil. 13 s la première fois ; 34 s la seconde, mais le banc est resté bloqué sur une capture : ce chiffre n'est pas fiable |
| Fenêtre réduite 40 à 60 s en pleine course | avant et corrigée | le jeu se met en pause ; la course reprend avec Échap |
| Tout le stockage bloqué (vrai réglage de Chrome) | corrigée | le jeu arrive au menu et se joue, avec le message |
| Sauvegarde abîmée, 7 sortes | corrigée | le menu arrive à chaque fois, aucune erreur, puis une course normale |
| Fenêtre changée en course : 640×360, 200×120, 500×900, 2560×600 | avant | la course continue, l'image se recadre |
| Zoom du navigateur en course : 50, 110, 200, 300 %, puis retour | avant | pareil |

## Imité dans Chrome

`imite:firefox/scale` et `imite:safari` : Chrome privé d'une partie des fonctions que l'autre navigateur n'a pas, avec son nom, et l'horloge à 1 ms de Firefox. Menu, garage, boutique et une course sur les nuages : aucune erreur, images normales. Cela ne dit rien de leur vrai moteur graphique, de leur son ni de leur vitesse.

## Seulement relu (Firefox, Safari, vieux navigateurs)

Aucun défaut propre à Firefox ou à Safari trouvé en lisant.

- **Fonctions absentes** : `requestIdleCallback`, `deviceMemory`, mesure des tâches longues, `OffscreenCanvas`, verrou d'écran, vibration et extensions WebGL sont vérifiées avant l'appel. Le flou des toiles 2D a un remplaçant pour Safari.
- **CSS** : chaque propriété `-webkit-` relevée a son équivalent standard, et aucune règle n'est imbriquée. Le zoom du cadre passe en mise à l'échelle si le navigateur ne le connaît pas.
- **Navigation privée** (Firefox, Safari et Brave peuvent brouiller un peu les images relues) : les seuils du jeu supportent un léger brouillage.
- **Sons, images, polices** : formats lus par tous (m4a, webp, jpg, png, woff2).
- **Manette** : le jeu ne lit aucune manette ; en brancher une ne devrait rien faire.

## Ce qui reste

- **Vrais Firefox et Safari** : une course dans chacun, sur une machine qui les a. C'est le plus important.
- **Écran blanc de 5 s** quand la 3D est perdue et ne revient pas : l'image devient blanche, avec la petite icône triste de Chrome, puis la page se relance. Pas corrigé : trouvé trop tard pour être revérifié. Le délai est dans `code/rendu/palier-appareil.js` (`CTX_DOUX?700:5000`).
- **Stockage plein** : le message conseille d'autoriser les cookies, alors que le vrai remède est de faire de la place.
- **Vieux navigateurs** : `color-mix` (environ 270 déclarations sans remplaçant) n'existe pas avant Chrome 111, Firefox 113 et Safari 16.2 ; Windows 7 et 8 s'arrêtent à Chrome 109. Des fonds, des ombres et 14 couleurs de texte y manqueraient. Pas corrigé, pas regardé à l'écran.
- **Non essayé** : manette ; réseau coupé en entier ; contexte perdu au menu, au garage ou quatre fois de suite ; limites de la carte graphique ; WebGL1 ailleurs que sur les nuages ; longue partie de quinze courses (mémoire et images par seconde).

## Rejouer

`node outils/banc-navigateurs/essais.cjs --ensemble=2 --essais=sans3d,gl1,plein,onglets,abimee,reseau:three`
Options : `--nav=edge`, `--cookies=0` (tout le stockage bloqué), `--base=<commit>` (mesurer une version d'avant), `--arg=--use-adapter-luid=0,39541` (la carte FirePro). Images et relevés dans `%TEMP%\cc-banc-navigateurs\`. La liste des essais est dans `outils/banc-navigateurs/liste.cjs`.
