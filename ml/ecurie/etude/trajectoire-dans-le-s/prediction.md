# Le pari : braquer d'après la route qui vient, pas d'après celle qui est sous les roues (1/12/2026, 11 h 30)

Écrit et commité **avant** la première course de l'essai. Aucun jeton. Sacha, 1/12 : « trouve plutot un moyen d'ameloire le pilote lui meme ».

## Ce que la trace montre (4 courses tracées du champion de la pépinière, `traces/`, `lire-trace.js`)

Le champion de la pépinière (frein 0,6, ligne tenue à l'extérieur) arrive dans la mine vers 400 m/s. Course 11300301, décision par décision :

- **150 m avant le premier virage** (route encore droite), il tourne déjà le nez de 0,2 à 0,3 radian vers l'intérieur : il passe de 18 m à gauche à
  17 m à droite avant même que la route ne tourne.
- **Dans le premier virage** (la route tourne à 1,5 à 1,8 radian par seconde, il peut en faire 2,5), il vise 98 m du côté **opposé** : aucune
  touche de volant tenue. Il traverse toute la route vers l'extérieur et décolle au bord (écart 28,5 m) à 1 895 m.
- Il se repose, et refait la même chose dans le second virage, de l'autre côté : il sort à 2 089 m, écart 29,5 m, et touche la roche.

La cause est dans le pilote (`ml/evolution/modele.js`, le cap visé) : `capVoulu = … + (virage de la route devant − virage ici) × avanceCap`. Cette
« avance de cap » vise le virage **suivant**. Dans un S, le suivant est de sens contraire : elle retire donc au volant ce que le virage en cours
demande. Et les équations du jeu (`code/moteur/boucle-1.js` l. 247, `boucle-2-conduite.js` l. 87-94, lues, non modifiées) donnent trois retards qui
s'ajoutent entre la décision et le virage : 0 à 0,1 s (une décision toutes les 6 images), 0,05 s (le volant du jeu suit la touche), 0,1 s (la
voiture prend son lacet), soit 80 à 100 m à 400 m/s, pour des droites de 61 à 136 m entre deux virages contraires.

## Ce qui est essayé

Une seule règle de plus, dans la retouche « approche d'un virage serré », avec un réglage : `volantAvance` (en secondes ; 0 = éteint, rien ne change).
Quand il n'est pas nul, sur les maps à décor et près d'un virage serré, le pilote ne donne plus une « ligne » à la main mais un **volant** :

    volant = ( courbure de la route à (vitesse × volantAvance) mètres devant × vitesse × 0,93
               + 3 × (cap vers la cible − cap) ) ÷ lacet maximal

C'est la loi de la main (`ml/bot/doigts.js`, `traduire`), avec la route **devant** à la place de la route sous les roues, et **sans** l'avance de
cap. La courbure devant vient de `v.route` (l'angle de la route à 30, 60, 100… 550 m), que le pilote n'utilisait pas pour braquer ; 0,93 est le
rapport mesuré sur les traces entre cette courbure et le lacet de la route.

| variante | ce qui change par rapport au champion |
|---|---|
| `champion` | rien (frein 0,6 ; ligne −8 / −8 ; `volantAvance` 0) |
| `sans-avance` | les deux gènes de l'avance de cap à zéro (`avanceCap`, `capAvance`), rien d'autre : sépare « retirer la mauvaise avance » de « regarder devant » |
| `anticipe-12` | `volantAvance` 0,12 s |
| `anticipe-20` | `volantAvance` 0,20 s |

## La mesure

L'épreuve « palier 30, grotte tenue » sur les 16 graines de l'étude `entree-de-la-grotte` (7 000 000 + 43 × i, i = 0 à 15), trois à la fois, la
pépinière arrêtée pendant l'essai. Par variante : **les morts par minute dans la grotte** (le temps au palier depuis l'entrée, 300 s au plus par
épreuve), le nombre de premières mines passées, la vitesse moyenne au sol.

- **Tri** sur i = 0 à 7 (32 épreuves). La meilleure des trois variantes (le moins de morts par minute) continue sur i = 8 à 15, avec le champion.
- **Verdict** sur les 16 graines, par le test exact de la sélection (`pMoins` de `expert.js` : les morts de la variante, sachant le total, suivent
  une loi binomiale) : **« passe »** si p ≤ 0,05 **et** au moins 30 % de morts par minute en moins ; **« nuit »** si elle fait pire avec p ≤ 0,05
  dans l'autre sens ; **« rien de net »** sinon. Les deux moitiés sont données à part : celle du tri est flattée (meilleure de trois).
- La première mine seule ne peut pas trancher : le champion la passe déjà 4 fois sur 5.

## Ce que j'attends

`anticipe-12` ou `anticipe-20` : la caisse reste sur la route dans le S, et vit au moins deux fois plus longtemps dans la grotte. `sans-avance`
fait mieux que le champion mais moins bien que les deux autres. Ce qui me contredirait : la courbure tirée de `v.route` est trop grossière
(morceaux de 30 à 80 m) et le volant oscille ; ou la loi sans avance de cap sort ailleurs que dans la mine (elle agit sur toute la grotte).

## La suite

- « passe » : la règle va à la pépinière et à la sélection de l'expert (un réglage de plus, `volantAvance`, que la sélection fait muter) ; nouvelle
  époque, populations gardées.
- sinon : le compte rendu dit où la voiture sort, avec une trace.
