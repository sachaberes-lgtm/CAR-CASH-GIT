# Survivant dans l'app iPhone : rapport (26/12/2026)

Branche `bugs-ios-survivant`, partie de la v1828 (`fd14ca23a`). **Arrêté à la demande de Sacha avant les deux passes finales** : les 90 % de certitude visés ne sont donc pas atteints. `index.html` et `sw.js` ne sont pas committés (à refaire à la réunion des branches).

## Bugs corrigés
| Gravité | Ce que voit le joueur | Cause | Commit |
|---|---|---|---|
| B | L'app tuée sur la grille, avant le GO, coûte une défaite au lancement suivant | la course était notée « en cours » dès son annonce (`multi-recompenses.js`) | `73c4473e4` |
| B | L'iPhone se verrouille pendant l'attente, la partie se joue sans lui | l'écran n'était tenu allumé qu'en course (`multi-ecrans.js`) | `9f52bc2be` |
| B | Dès la 2e partie, un vrai joueur peut être pris pour un robot | les numéros de joueurs repartent de zéro à chaque salle (`multi-coeur.js`) | `29b61422b` |
| C | Séries gardées après une course comptée au lancement | remise à zéro oubliée (`multi-recompenses.js`) | `379c1b4c5` |
| C | « recharge la page » dans une app | texte du site (`multi-ecrans.js`) | `adf67dfa7` |
| B | Après ANNULER avec une 4G perdue, « CONNEXION PERDUE » s'ouvre tout seul 25 s plus tard | une recherche annulée était traitée comme une place perdue (`multi-coeur.js`) | `a83da1654` |
| B | Deux nitros de survie et deux « TU ES DERNIER ! » pour une seule explosion | son numéro ne suivait pas quand elle était repoussée (`multi-ecrans.js`) | `68a6b9780` |
| C | « REVANCHE ! » sur des inconnus nommés JOUEUR | le pseudo par défaut comptait comme un rival (`multi-ecrans.js`) | `510e0f5ed` |
| B, serveur | Deux joueurs partis pendant le décompte ont la même place | `serveur.cjs` | `1d1446662` |
| serveur | Lecture plus stricte des messages reçus | `serveur.cjs` | `64bc3e258` |

⚠ Les deux corrections du serveur ne servent qu'une fois le serveur de Render mis à jour : il faut l'accord de Sacha. Le jeu marche avec l'ancien comme avec le nouveau.

## Vérifié sans trouver de bug
- 83 scénarios sur 84 du grand banc (app derrière, réseau coupé ou muet, serveur endormi ou relancé) ; le dernier passe quand on le rejoue seul.
- Coupures de 1, 7 et 60 s à toutes les étapes, app tuée à neuf moments, réponses illisibles du serveur, positions absurdes d'un autre joueur, quitter pendant une coupure.
- Tous les écrans en français et en anglais, sur quatre tailles d'iPhone, regardés en photo dans un vrai navigateur.
- De vraies parties au doigt dans le navigateur : départ, rivaux, élimination, classement, REJOUER, deuxième course.
- Quatre joueurs du même nom, huit vrais joueurs sans robot, quatre parties enchaînées en touchant deux fois REJOUER.
- Joueur imprévisible : quatre tirages au hasard de 100 gestes sans erreur (deux avec l'ancien serveur). Un cinquième signale une salle restée ouverte sur le serveur d'essai : pas encore expliqué.
- Les gains : une course jugée une seule fois, argent et points justes.
- Le serveur : 3 h de parties simulées, 1 137 départs, mémoire stable. Rejoués avec les corrections : relais, couperet, chocs, matchmaking, portail des robots, pouvoirs, parties entières (léger), salles publiques, reprise, règles de course (9/9), lien muet (5/5), tous bons.

## Soupçons (lus dans le code, pas provoqués)
- Podium : la fanfare peut partir sous l'écran noir si la scène met plus de 2,5 s à se bâtir (`multi-sons.js:456`).
- Podium : gagner avec la nitro allumée peut laisser une flamme figée derrière la voiture (`multi-podium.js:100`).
- Podium : une voiture-boîte pour un joueur parti à l'instant même de la fin (`multi-podium.js:453`).
- La musique qui accélère à 4 puis 2 survivants ne s'entend pas (`multi-sons.js:484`).
- Un robot éjecté loin devant peut tomber du mauvais côté dans un virage (`multi-chocs.js:279`).
- « Chargé » perdu dans une coupure muette : la grille attend son plafond de 15 s (mesuré : 14,6 s). Le redire à la reprise ne change rien (essayé, retiré) : le jeu voit la coupure trop tard.

## Pas fait
- Dans le vrai navigateur, le solo lancé au doigt juste après un Survivant : l'essai s'est arrêté sur l'écran de récompense « Ligue E atteinte » (normal). Sans écran, cet enchaînement passe.
- La vraie coquille iOS dans le simulateur : prête, jamais lancée (le simulateur était pris).
- Quinze parties à la suite dans la même page, côté mémoire du jeu.
- Quatre longs tests du serveur à rejouer après ses corrections : clients-reels (coupé avant la fin), chocs-reels, pouvoirs-reels, parties entières avec de vrais jeux.
- Les deux passes finales.
- Impossible ici : un vrai iPhone, le vrai verrouillage, la vraie 4G, le vrai serveur.
