# Le pari : lever la nitro et freiner avant un virage trop serré fait-il passer « la mine » ? (30/11/2026, 23 h)

Écrit et commité **avant** la première course. Aucun jeton : seulement le processeur du Xeon.

## Pourquoi

L'expert (cerveau du bot officiel, main de machine) vit 36 s au palier 30. La sélection lancée ce soir sur le Xeon le confirme sur 355 épreuves :
172 morts dans la grotte, dont 55 dans « la mine » en moins de dix secondes. La mine : 3,6 s de route droite, puis un S serré dans une galerie.
La voiture y arrive à 1,22 fois la vitesse de croisière du palier (médiane 536 m/s). Les quatre corrections déjà essayées ne changeaient que le cap ;
**aucune ne ralentit**. Le cerveau ne sait pas freiner (`ml/evolution/modele.js` l. 47 : « ni frein »), donc aucune mutation de la sélection ne
le trouvera. Or le jeu a un frein : la flèche du bas, au sol, volant presque droit (`code/moteur/boucle-2-conduite.js` l. 43, lu, non modifié).

## Ce qui est essayé

Le texte du pilote d'élite (`etude/echelle-de-bots/handicap-essai/pilotes/machine.js`), avec **une** règle de plus à la fin de la conduite au sol,
sur les maps à décor seulement : quand un virage serré est à moins de `T` secondes devant,

- au-dessus de `KN` × la vitesse sûre de ce virage (celle que la vue donne déjà, `v.virage.vSure`) : la nitro est levée ;
- au-dessus de `KF` × cette vitesse, volant presque droit (moins de 0,2) et hors drift : la flèche du bas est tenue (le frein).

| variante | T | KN | KF |
|---|---|---|---|
| `leve` | 1,5 s | 0,8 | pas de frein |
| `frein-80` | 1,5 s | 0,8 | 0,8 |
| `frein-60` | 2 s | 0,6 | 0,6 |

## La mesure

L'épreuve « palier 30, grotte tenue » de l'étude `entree-de-la-grotte` (`epreuve-grotte.js`, inchangée), sur ses 16 graines (7 000 000 + 43 × i,
i = 0 à 15), où le pilote d'élite est déjà joué : **4 épreuves sur 16 passent la première mine** (mort au-delà de 3 000 m, ou sur une route
suivante, ou pas de mort ; compté par `essai.js compter` avant toute course) : 3 sur 8 pour i = 0 à 7, 1 sur 8 pour i = 8 à 15.

- **Tri** : les trois variantes sur i = 0 à 7 (24 épreuves). La meilleure (le plus de mines passées ; à égalité, la plus longue vie) continue.
- **Verdict** de la meilleure sur les 16 graines : **« passe »** à 10 sur 16 ou plus (contre 4 sur 16 : p ≈ 0,04, test exact) ; **« nuit »** à 2 ou
  moins ; **« rien de net »** entre les deux. La meilleure de trois sur 8 graines est choisie sur ces graines-là : son chiffre sur i = 0 à 7 est
  flatté, celui sur i = 8 à 15 ne l'est pas ; les deux moitiés seront données à part.

## Ce que j'attends

`frein-80` ou `frein-60` passent la mine sur la moitié des graines au moins. `leve` seule ne suffit pas (le réglage « nitro seulement volant
droit » meurt déjà 10 fois sur 10 dans la grotte). Ce qui me contredirait : la voiture freine mais sort quand même par le bord dans le S
(alors c'est la ligne, pas la vitesse), ou le frein se change en drift.

## La suite selon le verdict

- « passe » : la règle va à toute la population de l'expert par `"retouches"` dans `ml/ecurie/expert/config.json` (nouvelle époque, population
  gardée), et ses trois nombres deviendront à terme des réglages que la sélection fait muter.
- sinon : le compte rendu dit où la voiture sort, et la règle n'est pas donnée à la sélection.
