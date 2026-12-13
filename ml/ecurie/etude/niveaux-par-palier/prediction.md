# La prédiction, écrite avant les courses des témoins (28/11/2026)

Écrite après 2 courses de mise au point (palier 30, graines 7000000 et 7000043 : la première meurt avant le premier portail, la seconde tient
12,1 s après l'horloge, montée de 7,3 s) et avant toute course de témoin. Non commitée (la consigne l'interdit) : sa preuve d'antériorité est
l'heure du fichier et l'ordre de `sorties/courses-lancees.log`. Ces 2 courses sont aussi les 2 premières de l'essai court (palier 30) : elles y
restent, l'instrument n'a pas changé depuis (seule une phrase de raison a été ajoutée pour les courses mortes avant le portail).

## L'instrument (plus rien n'y change après ce fichier)

- Imposition du palier N une demi-seconde avant le premier portail (crochet du jeu `dbgTremble`), comme l'ancienne épreuve.
- **Palier tenu** : ensuite, à chaque image, les pièces sont ramenées au seuil du palier N ; s'il a monté, il est reposé.
- **Horloge** : premier instant, après l'entrée dans la route bâtie pour N, où la caisse est au sol, au palier N, et roule à au moins 85 % de
  `vPalier(N-1)`. Avant : la montée (une mort y est comptée à part). Après : le temps tenu, 300 s au plus. Seconde chance refusée.

## Témoin 1 : le grand saut (palier 10)

**Le naturel** : 12 graines du banc, choisies sans regarder leur fin : les courses du témoin c0025 du banc (`courses-2026-48.jsonl`, id
« temoin », tmax 900) qui finissent au palier 10 ou plus, rangées par graine, une sur trois à partir de la première, les 12 premières :
4000074, 4000629, 4001332, 4001998, 4002331, 4003219, 4003367, 4003996, 4004366, 4037000, 4037370, 4037851.
(Un choix « sans seconde chance prise au banc » aurait retiré les courses qui vivent longtemps après le palier 10 : il aurait biaisé le naturel
vers le bas.) Seconde chance refusée : une course qui meurt avant le palier 10 sort du témoin (cela ne dépend que de ce qui se passe avant).
On lit la vie après la première image au palier 10, 300 s au plus. Le naturel continue de monter de palier ; on dira de combien.

**L'imposé** : palier 10, graines neuves 7000000 + 43 × i, i = 0 à 11. Les graines mortes avant le premier portail sortent du témoin.
Saut au portail : du palier 2-5 au palier 10 (5 à 8 paliers).

**Règle, écrite avant** : le témoin **passe** si (vie moyenne imposée) ÷ (vie moyenne naturelle) est entre **0,4 et 2,5**, avec au moins 6 courses
dans chaque bras. Moins de 6 dans un bras : **non concluant**. Hors de la plage : **ne passe pas**, et on ne conclut rien de l'essai court.
Une vie moyenne = temps total tenu ÷ nombre de morts.

**Ce qu'il sait voir** (`puissance.js`, `sorties/puissance.txt` ; 8 à 11 courses par bras, vies exponentielles) : si l'instrument est juste
(rapport vrai 1) il passe 93 à 96 % des fois ; si l'instrument raccourcit ou allonge la vie d'un facteur 2, il passe encore 2 fois sur 3 :
**il ne voit pas un facteur 2** ; d'un facteur 3, il passe 1 fois sur 3 ; d'un facteur 4, 1 fois sur 6. C'est un détecteur d'erreur grossière
(facteur 3 ou plus), pas une mesure fine. L'intervalle à 95 % du rapport lu va typiquement de 0,4 à 2,5 autour d'un rapport vrai de 1.

**Mon penchant** : le palier tenu à 10 empêche de monter à 11-13 comme le naturel : un peu plus facile. La route bâtie au palier 10 est un peu
plus large et plus longue que celle, plus ancienne, sur laquelle le naturel atteint le palier 10 : un peu plus dur. Je penche pour un rapport
entre 0,6 et 1,5, vie naturelle après le palier 10 de 30 à 80 s.

## Témoin 2 : le petit saut (palier 7)

Palier 7 imposé et tenu, graines i = 1 à 8. Référence naturelle : celle de l'ancienne étude, vie après le palier 7 d'environ 65 s (52 à 82 s,
banc). Règle inchangée : passe si la vie moyenne imposée est entre 26 et 162 s (65 s ÷ ou × 2,5), au moins 6 courses.

## Essai court

Paliers 5, 13, 30 ; graines i = 0 à 3. Je penche pour : palier 5, vie de 60 à 200 s et presque aucune mort pendant la montée ; palier 13,
20 à 60 s ; palier 30, 5 à 25 s après l'horloge, et 1 à 2 courses sur 4 mortes pendant la montée.

## Budget

45 courses au plus. Prévu : 2 (déjà faites) + 8 essai + 11 imposé 10 + 12 naturel + 8 palier 7 = 41 ; les courses mortes avant le portail sont
déduites dans les autres bras sans être rejouées (même course jusqu'à l'imposition).
