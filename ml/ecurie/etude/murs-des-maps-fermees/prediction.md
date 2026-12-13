# Prédiction de l'essai « murs », écrite le 29/11/2026 à 00 h 49, AVANT la première course

Aucune course de cet essai n'a été jouée quand ce texte est écrit. Seules les sondes (rejeux à l'identique de courses déjà jouées) ont tourné.

## Ce qui est joué

Pilote : `temoin` (c0025 avec la main « clavier », réaction humaine). Famille visée : les bots **réalistes** (la main ne change pas).
Une carte tenue toute la course (le crochet du jeu `dbgBancCarte`), `tmax` 240 s, régime allégé, une course à la fois.
Graines 7000000 + 37 i, i = 0 à 11 ; les deux bras d'un même test jouent les mêmes graines (comparaison par paires).

- **Test A, la ville** : `temoin` contre `ville0` (un seul gène change : `raccCartes.ville = 0`, le pilote ne prend plus aucun raccourci
  volontaire par le bord en ville). 12 + 12 courses.
- **Test B, la grotte** : `temoin` contre `cap15` (un seul gène change : `capLigne` 0,30 → 0,15, le cap demandé pour rejoindre la ligne est
  borné deux fois plus bas : la caisse change de ligne plus doucement). 12 + 12 courses.

## Ce que je prédis (chiffres)

Repères mesurés dans l'essai du handicap (temoin, paliers 1 à 9) : ville 0,78 mort « tour » par minute (8 en 10,3 min), 7 sorties par le bord par
minute ; grotte 0,47 mort « roche » par minute (10 en 21,2 min), 3,7 sorties par le bord par minute, caisse en travers (|cap| > 0,35 rad) 8,7 % du
temps au sol.

**Test A.** Les sondes disent que 5 des 6 morts « tour » regardées suivaient une sortie VOULUE (raccourci engagé).
1. Morts « tour » par minute de ville : `ville0` ≤ 40 % de `temoin` (baisse d'au moins 60 %).
2. Sorties par le bord par minute : baisse d'au moins 30 %.
3. Pièces par minute : pas plus de 10 % en dessous de `temoin`.
Réfutée si les morts « tour » par minute de `ville0` restent au-dessus de 70 % de celles de `temoin`.

**Test B.** Les sondes disent que la seconde avant une sortie, la caisse est en travers (|cap| > 0,3) dans la moitié des décisions, contre 11 %
ailleurs.
1. Part du temps au sol à |cap| > 0,35 rad : `cap15` ≤ 5 % (contre environ 8,7 %).
2. Sorties par le bord par minute : baisse d'au moins 30 %.
3. Morts « roche » par minute : baisse d'au moins 30 %.
4. Pièces par minute : pas plus de 15 % en dessous.
Réfutée si la part en travers ne baisse pas d'au moins 25 % : ce ne serait pas la consigne du cerveau qui fait balancer la caisse, mais la main.

## Ce que l'essai ne peut pas dire

12 vies par bras au plus (une course finit à la première mort sous le palier 12) : un écart de morts par minute ne sera « net » que s'il est
grand (intervalle de Poisson à 95 % donné à côté). Les sorties par le bord et le temps en travers, bien plus fréquents, sont les mesures
qui ont de la puissance ; les morts ne font que confirmer ou non le sens.
