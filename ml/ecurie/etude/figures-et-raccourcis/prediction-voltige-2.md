# « Voltige », second tour : la répétition et l'essai à une figure (session principale, 30/11/2026, 5 h 43, avant la première course)

## Où on en est

Sur 48 graines neuves (i = 48 à 95), `voltige-3` et `voltige-8` donnent « rien de net » avec la règle écrite d'avance : figures payées par
minute + 0,43 [− 0,02 ; + 0,88] et + 0,34 [− 0,09 ; + 0,78] ; palier − 0,77 [− 1,88 ; + 0,33] et − 0,54 [− 1,44 ; + 0,36] (`sorties/juger-neuves.txt`).
Le seuil de 3,3 s n'a pas supprimé les jauges d'air vides : 9 morts sur 117 sorties voulues de la règle (4 sur 68 et 5 sur 49).

Le suivi donne une piste (162 sorties voulues de la règle volées, tous pilotes) : avec 2 figures le vol dure 1,44 s de plus qu'annoncé en
médiane et 9 vols sur 55 meurent ; avec 1 figure, 0,46 s et 3 morts sur 89 ; sans figure, 0,29 s et 0 mort sur 18. **C'est une observation** :
un vol qui s'allonge laisse aussi le temps d'une seconde figure. Seul un essai départage.

## Ce que je joue (48 graines jamais jouées, i = 96 à 143 ; le témoin y est rejoué par `suivi-temoin`)

1. **`voltige-3`, une seconde fois**, sans y toucher : son résultat se répète-t-il ?
2. **`voltige-3-1fig`** (`fabriquer-voltige-1fig.js`) : `voltige-3` avec un seul changement, une figure au plus dans une sortie voulue de la règle.

## Le jugement

- Chaque pilote est jugé seul sur ces 48 graines par la règle de l'agent, inchangée (`juger-neuves-2.js` : `juger.js` avec ces graines).
- **La question de l'essai à une figure a son propre test, un seul** : la part des sorties voulues de la règle qui finissent par une mort,
  `voltige-3-1fig` contre `voltige-3` sur ces mêmes 48 graines (test exact de Fisher, un côté). « La seconde figure tue » si p < 0,05 ; sinon
  « pas montré ».
- Les 96 graines réunies de `voltige-3` (48 + 48) seront données pour information, sans verdict : je les regarde après avoir vu le premier
  résultat.

## Mes paris

| moyenne par course, 48 graines | témoin | `voltige-3` (2e fois) | `voltige-3-1fig` |
|---|---|---|---|
| figures payées par minute | 1,8 | 2,2 (+ 0,4) | 2,1 (+ 0,3) |
| palier moyen | 6,8 | 6,2 (− 0,6) | 6,5 (− 0,3) |
| sorties voulues de la règle volées | | 65 | 65 |
| dont mortes | | 5 (8 %) | 2 (3 %) |
| dépassement médian de la durée annoncée | | + 0,7 s | + 0,45 s |

- `voltige-3` : « rien de net » à 55 %, « passe » à 35 %, « coûte du palier » à 10 %.
- `voltige-3-1fig` : « rien de net » à 65 %, « passe » à 25 %, « coûte du palier » à 10 %.
- « La seconde figure tue » (p < 0,05) : 25 %. Avec 65 vols de chaque côté et des taux de 8 % et 3 %, le test voit rarement un écart : je
  parie « pas montré », avec moins de morts du côté d'une figure.

## La suite, décidée avant

- Quel que soit le verdict : une vidéo pour Sacha du pilote qui fait le plus de sorties voulues sans mourir plus, sur une course où on les voit.
- Si la mort par jauge d'air reste à 8 % avec une figure : la cause est ailleurs (le retour vers la route), et c'est le vol lui-même qu'il
  faudra suivre image par image.
