# Freiner avant la mine : le pari est gagné (30/11/2026, 23 h 40)

Écrit pour quelqu'un qui ne lit pas le code. Le pari (`prediction.md`) a été commité avant la première course (`815fad6dc`, 22 h 54).
Aucun jeton : 32 épreuves sur le Xeon, deux à la fois, de 22 h 55 à 23 h 38. Rien ne change dans le jeu.

## En une minute

1. **Le bot a les mêmes touches qu'un joueur, mais son cerveau ne demandait jamais le frein** (`ml/evolution/modele.js` l. 47 : « ni saut, ni figure,
   ni raccourci cherché, ni drift, ni frein »). Aucune mutation de la sélection ne pouvait donc le trouver.
2. **Une règle de cinq lignes** ajoutée au pilote d'élite : sur les maps à décor, quand un virage serré est à moins de 2 secondes devant et que la
   voiture dépasse 0,6 fois la vitesse sûre de ce virage, lever la nitro et tenir la flèche du bas (volant presque droit, hors drift).
3. **Résultat** à l'épreuve « palier 30, grotte tenue », 16 graines : la première mine est passée **12 fois sur 16, contre 4 sur 16** pour le pilote
   d'élite (test exact : p = 0,006). La règle du pari disait « passe » à 10 ou plus.
4. Sur les 8 graines **qui n'ont pas servi à choisir** la variante : **5 sur 8 contre 1 sur 8** (p = 0,06). Sur les 8 du tri : 7 contre 3.
5. Dans la grotte au palier 30, il vit **18,6 s au lieu de 6,9 s** (3,2 morts par minute au lieu de 8,7). C'est 2,7 fois mieux, et **loin d'être
   fini** : il meurt encore 6 fois sur 16 dans une mine (celle d'une route suivante le plus souvent), et 10 fois plus loin dans la grotte.
6. **La règle est donnée à la sélection de l'expert**, et ses trois nombres deviennent des réglages que la sélection fait muter (`../../expert/`).

## Les chiffres

| pilote | ce qui change | 1res mines passées, i = 0 à 7 (le tri) | i = 8 à 15 (graines neuves) | les 16 | vie moyenne au palier |
|---|---|---|---|---|---|
| pilote d'élite (`machine`) | rien | 3 sur 8 | 1 sur 8 | **4 sur 16** | 6,5 s |
| `leve` | nitro levée au-dessus de 0,8 × la vitesse sûre, pas de frein | 3 sur 8 | pas joué | | 5,0 s |
| `frein-80` | nitro levée et frein au-dessus de 0,8 × | 4 sur 8 | pas joué | | 4,8 s |
| `frein-60` | nitro levée et frein au-dessus de 0,6 ×, 2 s devant | 7 sur 8 | 5 sur 8 | **12 sur 16** | 17,5 s |

« Première mine passée » : mort au-delà de 3 000 m, ou sur une route suivante, ou pas de mort (`essai.js compter`).
Le repère du pilote d'élite vient de l'étude `entree-de-la-grotte` (mêmes graines, même épreuve, jouées le 29/11).

- **La vitesse** : avec `frein-60` la voiture arrive dans le S vers 400 m/s (0,9 fois la croisière du palier, 438,9 m/s) au lieu de 536. Vitesse
  médiane à la mort : 419 m/s contre 515.
- **Lever seulement la nitro ne change rien** (3 sur 8, comme le pilote d'élite) : ce n'était pas la nitro, c'était de ne pas freiner.
- **Où il meurt encore** : 16 morts sur 16 épreuves (l'épreuve dure jusqu'à la mort), dont 6 dans une mine (entre 1 500 et 2 500 m d'une route de
  grotte) contre 14 pour le pilote d'élite ; les 10 autres entre 2 700 et 9 900 m, contre la roche (une dans l'eau).

## Ce que ça ne dit pas

- **16 graines, une seule map tenue.** La règle agit sur toutes les maps à décor : son effet en ville, sur jade et au canyon n'est **pas mesuré**
  ici. C'est le coffre de la sélection de l'expert qui le dira (32 graines, toutes maps, le pilote d'avant contre les pilotes à frein).
- **Les trois nombres (2 s ; 0,6 ; 0,6) sont le meilleur de trois essais**, pas un optimum. 0,8 ne faisait rien, 0,6 fait beaucoup : le bon réglage
  est peut-être plus bas encore, et sans doute différent d'une map à l'autre. La sélection les fait maintenant muter.
- **Il ralentit.** Une trajectoire parfaite passerait le S sans freiner jusqu'à 710 m/s environ (calcul de l'étude `murs-des-maps-fermees`). Le
  cerveau ne sait pas la tracer : il ne voit que le prochain virage. C'est le morceau suivant, pas une retouche.
- **Les deux autres gestes que le cerveau ne demande jamais** : le drift et le saut depuis la route. Pas essayés.

## Refaire

```
node ml/ecurie/etude/frein-avant-la-mine/essai.js fabriquer     # réécrit pilotes/ à l'identique, ne joue rien
node ml/ecurie/etude/frein-avant-la-mine/essai.js compter       # le tableau, sans jouer
node ml/ecurie/etude/frein-avant-la-mine/essai.js jouer --variantes frein-60 --de 0 --n 16   # ne rejoue pas ce qui est déjà dans sorties/
```

| fichier | rôle |
|---|---|
| `prediction.md` | le pari, écrit avant |
| `essai.js` | fabrique les trois pilotes (le pilote d'élite + une règle), les joue à l'épreuve de `../entree-de-la-grotte/epreuve-grotte.js`, compte |
| `pilotes/` | les trois textes |
| `sorties/grotte/<variante>/<graine>.json` | une sortie d'épreuve par course (la mort, la vitesse, le journal toutes les 2 s) |
