# Les paris de la session principale, avant les 192 courses (30/11/2026, 13 h 20, heure lue à l'horloge)

L'agent a écrit les siens à 13 h 06 (`prediction.md`), avec la règle de jugement et `juger.js`. Je ne change ni l'une ni l'autre. Voici les
miens, écrits après avoir relu ses comptes (`sorties/q1-appuis.txt`, `sorties/q3-marge.txt`) et avant de lancer la première course.

## Ce que je joue, sans jeton

48 graines neuves, i = 144 à 191 (de 6 005 328 à 6 007 067), quatre pilotes, 192 courses :

- `voltige-marge-20` et `voltige-marge-16` : `node ml/ecurie/etude/vols-annonces/lancer.js <nom> <graines…>`, dans `vols-annonces/parties/` ;
- `voltige-3` et `suivi-temoin` : `node ml/ecurie/etude/figures-et-raccourcis/lancer.js <nom> <graines…>`, dans `figures-et-raccourcis/parties/`,
  à la suite de leurs lots précédents (le juge les lit là aussi).

## Mes paris

| 48 graines, moyenne par course | témoin | `voltige-3` | `voltige-marge-20` | `voltige-marge-16` |
|---|---|---|---|---|
| figures payées par minute | 1,9 | 2,2 | 2,05 | 2,15 |
| palier moyen | 7,0 | 6,1 | 6,5 | 6,2 |
| sorties voulues mortes | | 7 % | 4 % | 6 % |

- Verdict A (contre `voltige-3`) de `voltige-marge-20` : « rien de net » à 70 %, « rend du palier » à 20 %, « coûte du palier » à 10 %.
  « Moins de morts montré » : 25 % (avec 60 vols de chaque côté, passer de 7 % à 4 % ne se voit pas ; il faudrait tomber à 0 ou 1 mort).
- Verdict A de `voltige-marge-16` : « rien de net » à 85 %.
- Verdict B (contre le témoin) des deux : « rien de net » à 55 %, « coûte du palier » à 35 %, « passe » à 10 %.

## Ce qui me fait douter de la règle

1. Ce matin, limiter une sortie voulue à une seule figure n'a rien changé aux morts (4 sur 61 contre 5 sur 62, `figures-et-raccourcis`, second
   tour). Or les comptes de l'agent disent que les morts viennent des vols à 3 appuis ou plus (14 morts sur 82, contre 4 sur 136 à 2 appuis).
   Les deux ne se contredisent pas forcément (un pilote à une figure appuie encore pour tenir le réacteur), mais cela veut dire que retirer des
   figures ne retire pas forcément les appuis qui tuent.
2. Le seuil de 2,0 s est lu sur 30 figures de 6 courses. Mon seuil de 3,3 s de ce matin, lu de la même façon, n'a pas tenu sur des graines neuves.
3. L'essai de l'agent (3 graines) montre une sortie voulue morte sans aucune figure.

Si la règle ne rend pas le palier, la piste qui reste est celle que l'agent désigne dans les yeux : le rayon qui annonce un vol est joué sans
figure (`ml/bot/yeux.js`, l. 874 et 878). Y toucher change les yeux : Sacha doit être prévenu avant, et le champion du Ryzen re-noté.
