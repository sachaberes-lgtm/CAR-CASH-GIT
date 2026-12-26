# Survivant dans l'app iPhone : rapport d'étape (26/12/2026)

Branche `bugs-ios-survivant`, partie de la v1828 (`fd14ca23a`). **La chasse n'est pas finie** : elle s'est arrêtée sur une limite d'utilisation, avant les passes finales. `index.html` et `sw.js` ne sont pas committés (à refaire à la réunion des branches).

## Bugs corrigés
| Gravité | Ce que voit le joueur | Cause | Commit |
|---|---|---|---|
| B | L'app tuée sur la grille, avant le GO, coûte une défaite au lancement suivant | la course était notée « en cours » dès son annonce (`multi-recompenses.js`) | `73c4473e4` |
| B | L'iPhone se verrouille pendant l'attente, la partie se joue sans lui | l'écran n'était tenu allumé qu'en course (`multi-ecrans.js`) | `9f52bc2be` |
| B | Dès la 2e partie, un vrai joueur peut être pris pour un robot | les numéros de joueurs repartent de zéro à chaque salle (`multi-coeur.js`) | `29b61422b` |
| C | Séries gardées après une course comptée au lancement | remise à zéro oubliée (`multi-recompenses.js`) | `379c1b4c5` |
| C | « recharge la page » dans une app | texte du site (`multi-ecrans.js`) | `adf67dfa7` |
| B, serveur | Deux joueurs partis pendant le décompte ont la même place | `serveur.cjs` | `1d1446662` |
| serveur | Lecture plus stricte des messages reçus | `serveur.cjs` | `64bc3e258` |

⚠ Les deux corrections du serveur ne servent qu'une fois le serveur de Render mis à jour : il faut l'accord de Sacha. Le jeu marche avec l'ancien comme avec le nouveau.

## Vérifié sans trouver de bug
- 83 scénarios sur 84 du grand banc (app derrière, réseau coupé ou muet, serveur endormi ou relancé) ; le dernier passe quand on le rejoue seul.
- Coupures de 7 et 60 s à sept étapes, app tuée à neuf moments, réponses illisibles du serveur, positions absurdes d'un autre joueur.
- Les gains : une course jugée une seule fois, argent et points justes.
- Le serveur : 3 h de parties simulées, 1 137 départs, mémoire stable, aucune erreur.

## Pas fait
Tous les écrans dans un vrai navigateur, une vraie partie au doigt, le long essai au hasard, les tests du serveur à rejouer après ses corrections, les deux passes finales. Impossible ici : un vrai iPhone, le vrai verrouillage, la vraie 4G.
