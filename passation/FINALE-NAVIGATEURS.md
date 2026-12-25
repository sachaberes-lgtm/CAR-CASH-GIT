# LES AUTRES NAVIGATEURS ET LES SITUATIONS RARES, SUR ORDINATEUR — 25/12/2026

Branche `claude/navigateurs-c92b9f`, partie de `ca7a163b3`. Rien n'est poussé, `sw.js` n'a pas bougé.
Le téléphone et l'app iPhone ne doivent pas changer : chaque correction ne joue que sur l'ordinateur (`html.pcClavier`), ou seulement quand la carte graphique refuse WebGL2.

**Firefox et Safari n'ont PAS été essayés** : ils ne sont pas installés sur ce PC. Leur partie est une lecture du code.

## Ce qui cassait, et la correction

La panne (colonne « avant ») a été vue dans Chrome, sauf pour les lignes marquées « lu ». **Les corrections sont écrites et assemblées, mais PAS ENCORE vérifiées dans un navigateur.**

| situation | avant | correction |
|---|---|---|
| Le navigateur refuse la 3D (accélération matérielle coupée) | entre 20 et 28 s sans un mot, puis « CASH CAR a calé, clique sur RELANCER », ce qui ne répare rien | une seule relance au lieu de trois, puis « Ton navigateur n'affiche pas la 3D » et quoi faire |
| Le navigateur refuse d'enregistrer (stockage plein) | rien n'est écrit et le joueur n'en sait rien : il perd tout en fermant la page | un message, une fois, au menu |
| La carte graphique refuse WebGL2 (pilote ancien ou bloqué) | ciel NOIR et bords roses de la route absents | les deux programmes compilent aussi en WebGL1 |
| Un fichier du jeu n'arrive jamais (réseau coupé) — lu | « CASH CAR a calé », sans parler de la connexion | « Le jeu n'est pas arrivé en entier. Vérifie ta connexion » |
| Deux onglets ouverts — lu | le message d'environ 97 caractères reste 1,9 s | il reste le temps d'être lu (70 ms par caractère) |

Fichiers : `code/page/debut-corps.html`, `code/sauvegarde.js`, `code/interface/icones-fenetre.js`, `code/rendu/palier-appareil.js`, `code/rendu/bitume-beton.js`.

## Essayé pour de vrai

Version d'avant (`ca7a163b3`), sans fenêtre visible, sans son, 1536×864, sur un PC partagé avec d'autres bancs : les images par seconde ne jugent pas la vitesse du jeu.

**Edge 159** : le parcours complet passe, sans erreur en console ni écran d'erreur. Film, menu, réglages, garage, changement de voiture, boutique, puis quatre courses : nuages, canyon, Jade, ville.

**Chrome 159**

| situation | résultat |
|---|---|
| Fenêtre changée en pleine course : 640×360, 200×120, 500×900, 2560×600 | la course continue, l'image se recadre bien |
| Zoom du navigateur en course : 50, 110, 200, 300 %, puis retour | pareil |
| Fenêtre réduite environ 45 s en pleine course | le jeu se met en pause, puis la course reprend avec Échap |
| Contexte 3D perdu en course, rendu 1 s après | la page se relance seule ; jouable 13 s après la perte, nouvelle course normale |
| WebGL2 absent | jouable, avec les défauts du tableau du haut |
| Aucune 3D | écran d'erreur, voir le tableau du haut |
| Stockage plein | la partie se joue, mais rien n'est enregistré |

## Seulement relu (Firefox, Safari, vieux navigateurs)

Aucun défaut propre à Firefox ou à Safari trouvé en lisant.

- **Fonctions absentes** : `requestIdleCallback`, `deviceMemory`, mesure des tâches longues, `OffscreenCanvas`, verrou d'écran, vibration et extensions WebGL sont toutes vérifiées avant l'appel. Le flou des toiles 2D a un remplaçant pour Safari.
- **CSS** : chaque propriété `-webkit-` relevée a son équivalent standard, et aucune règle n'est imbriquée. Le zoom du cadre passe en mise à l'échelle si le navigateur ne le connaît pas.
- **Navigation privée** (Firefox, Safari, Brave brouillent un peu les images relues) : les seuils du jeu le supportent.
- **Sons, images, polices** : formats lus par tous (m4a, webp, jpg, png, woff2).
- **Manette** : le jeu ne lit aucune manette ; en brancher une ne devrait rien faire.

## Ce qui reste

- **À essayer** : les cinq corrections ; stockage entièrement bloqué ; sauvegarde abîmée ; contexte perdu jamais rendu, perdu au menu ou au garage, perdu quatre fois ; deux onglets ; réseau coupé ; manette ; imitations de Firefox et de Safari ; limites de la carte graphique carte par carte.
- **Vrais Firefox et Safari** : une course dans chacun, sur une machine qui les a.
- **Vieux navigateurs** : `color-mix` (environ 360 usages) n'existe pas avant Chrome 111, Firefox 113 et Safari 16.2 (Windows 7 et 8 s'arrêtent à Chrome 109). Des fonds, des ombres et 14 couleurs de texte y manqueraient. Pas corrigé, pas regardé à l'écran.

## Rejouer

`node outils/banc-navigateurs/essais.cjs --ensemble=2 --essais=sans3d,gl1,plein,onglets,abimee,reseau:three`
Options : `--nav=edge`, `--cookies=0` (tout le stockage bloqué), `--base=<commit>` (mesurer une version d'avant). Images et relevés dans `%TEMP%\cc-banc-navigateurs\`. La liste des essais est dans `outils/banc-navigateurs/liste.cjs`.
