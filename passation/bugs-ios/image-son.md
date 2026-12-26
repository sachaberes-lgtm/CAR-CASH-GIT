# Chasse aux bugs iOS : l'image et le son (26/12/2026)

Zone : le rendu, les voitures, les effets, la musique, les bruitages. Code de départ : v1828. Branche : `bugs-ios-image-son`.
Tout ce qui change l'image ne vaut que dans l'app (`EN_APP`) : la version ordinateur garde la sienne.

## Les bugs corrigés

| Gravité | Ce que voyait le joueur | Cause | Preuve |
|---|---|---|---|
| B | Au-dessus de 720 km/h, le feu de la nitro perdait son vent, ses étincelles restaient sur place | `nitro-feu.js` : un seuil fixe de 200 m/s prenait la vitesse pour un téléport | 281 images sur 1052 sans élan → 0 sur 417 |
| C | En lâchant la nitro bleue ou violette, tout le feu virait à l'orange d'un coup | `nitro-feu.js` : la couleur suivait le bouton et non le feu qui finit de brûler | part de bleu 0,59 → 0,31 en une image ; après, 0,57 → 0,57 puis fondu |
| B | Pendant une vidéo de pub, le son du jeu se rallumait dessous | `graphe-audio.js`, `musique.js` : le veilleur du son ne savait pas qu'une pub était devant | essai de la zone coque : échec → réussite |
| B | Pub touchée, App Store, retour : la course repartait sous la pub encore affichée | `traces-pneus.js` : le minuteur de secours comptait aussi le temps passé ailleurs | essai de la zone coque : 5 échecs sur 10 → 10 réussites sur 10 |
| B | Sous LAGON INTERDIT, NUIT DE GOTHAM ou LAMPADAIRE, la plaque arrière se posait ailleurs, jusqu'à 1 m | `plaque.js` : la tôle passait pour une vitre | dans le jeu, sur les trois peintures : 21 voitures décalées de plus de 3 cm → 1 (LE CHARGEUR 69, 8 cm) |
| B | LA VETTE : deux carrés noirs sur le capot | `echappements.js` : le noir passait devant les couvercles de phares | photos dans le jeu, avant et après, en rouge et en blanc : le carré noir a disparu ; il reste un fin pointillé sombre autour du couvercle (C) |
| B | LE LOUP : portes plus sombres que la caisse ; aussi les couvercles de LA VETTE et de KELLY CHERRY | `finition.js`, `travail-caisse.js` : la hauteur était lue autour de la charnière | KELLY CHERRY en blanc, photos avant et après : le couvercle gris a disparu. Portes du LOUP : avant 0,46 contre 0,67 hors navigateur, **pas encore vues après** |
| C | Rien de visible : un peu de mémoire perdue à chaque réveil de l'ouvrier des reflets | `finition.js` | lu dans le code |

## État : chasse NON terminée (arrêt à 15 h 30, limite d'utilisation atteinte)
Les cinq conditions d'arrêt ne sont pas remplies : ni long essai au hasard, ni les deux passes finales. `index.html` n'est pas committé, comme convenu.

**Vérifié sans rien trouver** : 22 couples map et météo (0 pixel cassé, 0 erreur de la puce) ; 49 voitures en course, jour et nuit, sur planches (les carrés noirs de LA VETTE m'avaient d'abord échappé) ; 20 parties sans fuite de son ; réglages de son à zéro ; 408 sons décodés ; code du son et du rendu lu en entier.

**À trancher** : phares de LA DOLORÈS (1 mm d'écart avec le noir, `shapes-1.js:535`) ; feux arrière bas du LOUP en partie avalés par la tôle (`countach.js:276`) ; jonc de calandre du CHARGEUR 69 (`gamme-2.js:397`) ; phares de KELLY CHERRY fermés qui éclairent quand même la route.

**Jamais essayé** : portes du LOUP après correction ; garage et boutique (peintures, ailes, traînées) ; clignotements ; restes à l'écran après un effet ; niveaux de qualité ; puce froide ; contexte 3D perdu ; pixels cassés pendant les morts ; appels et arrière-plan ; pause au milieu des sons ; la vraie app au simulateur (plus de Safari, demande de Sacha) ; vrai iPhone.

**Dessins pas relus en entier** : LE TAXI JAUNE, le corbillard, les voitures 92 à 97, et des morceaux de quatre fichiers de voitures retirées.
