# Le second pari : ne plus aller chercher la vitesse dans la grotte (1/12/2026, 12 h 15)

Écrit et commité **avant** la première course de cet essai. Aucun jeton.

## Le premier pari est perdu

`prediction.md` : braquer d'après la route devant. Sur 15 grottes (une graine refusée par l'instrument pour les deux), `anticipe-20` fait 1,96 mort
par minute contre 2,02 pour le champion (rapport 0,97, p = 0,54) : **rien de net**. `anticipe-12` : 2,01 contre 1,70 sur 8 graines. Et
`sans-avance` (l'avance de cap coupée) : 9,19 contre 1,70 (p = 0,0014 dans le mauvais sens) : **l'avance de cap est utile**, je m'étais trompé en
la désignant comme la cause. Le volant anticipé la remplace sans faire mieux.

## Ce que les morts montrent (les 32 sorties du tri, `sorties/`)

Au-delà de la mine, le dernier point au sol avant la mort est à **570 à 1 100 m/s**, pour une croisière du palier de 439 m/s :

- champion : 626, 734, 569, 647, 956, 577 m/s (et 396 et 351 pour ses deux morts dans la mine) ;
- le multiplicateur de vitesse du jeu vaut 1,7 à 2,0 dans les trois dernières secondes de 2 morts sur 8 du champion, 5 sur 8 de `anticipe-12`,
  4 sur 8 de `anticipe-20` : c'est **l'orbe de vitesse** (× 2 pendant quelques secondes) ;
- les autres morts rapides (1,3 à 1,5 fois la croisière, multiplicateur à 1) ont la nitro allumée 14 à 16 fois sur 18 dans les trois dernières secondes.

Et le pilote **va chercher l'orbe exprès** : `aRamasser` (`ml/evolution/modele.js`, « ce qu'on vise : … sinon un pouvoir ») vise tout orbe à moins de
220 m, sans regarder lequel. La règle du frein, elle, ne voit rien : la vitesse sûre d'un virage est multipliée par le même × 2, mais une décision
toutes les 0,1 s couvre alors 90 à 110 m.

## Ce qui est essayé

Deux règles, sur les maps à décor seulement, chacune avec un réglage que la sélection pourra faire muter :

- **`orbeFuite`** (mètres ; 0 = comme avant) : ne plus viser l'orbe de vitesse, et si la ligne passe à moins de `orbeFuite` mètres d'un orbe de
  vitesse proche, la décaler d'autant de l'autre côté ;
- **`vitMax`** (× la croisière du palier ; 9 = éteint) : au-dessus, lever la nitro ; 0,15 plus haut, freiner (volant droit, hors drift).
  La croisière est 2,75 × la vitesse de base du palier que la vue donne (`v.palier.vmax`), la formule de `vPalier` du jeu.

| variante | ce qui change par rapport au champion |
|---|---|
| `sans-orbe` | `orbeFuite` 7 m |
| `plafond-13` | `vitMax` 1,3 |
| `discipline-13` | `orbeFuite` 7 m et `vitMax` 1,3 |
| `discipline-11` | `orbeFuite` 7 m et `vitMax` 1,1 |

## La mesure

La même que le premier pari : les 16 grottes de l'étude au palier 30, trois à la fois ; le champion y est déjà joué (15 épreuves valides,
2,02 morts par minute, 30 s de vie, 426 m/s en moyenne). Tri des quatre variantes sur i = 0 à 7, la meilleure continue sur i = 8 à 15.
**« Passe »** si p ≤ 0,05 (test exact) et au moins 30 % de morts par minute en moins sur les 16 ; « nuit » si pire avec p ≤ 0,05 ; « rien de net »
sinon. Je donnerai aussi la vitesse moyenne au sol : un pilote qui gagne en roulant sous la croisière n'est pas un expert « à vitesse max ».

## Ce que j'attends

`discipline-13` : au moins moitié moins de morts par minute, sans descendre sous 400 m/s de moyenne. `sans-orbe` seul aide moins que le plafond.
Ce qui me contredirait : les morts rapides viennent d'un élan que ni la nitro ni l'orbe n'expliquent (la vitesse reste haute nitro levée), ou
l'orbe est ramassé quand même (son rayon de ramassage est plus large que 7 m).
