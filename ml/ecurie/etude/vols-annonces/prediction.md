# Prédiction de la question 3 : la marge d'air avant la figure (30/11/2026, 13 h 06, heure lue à l'horloge, avant toute course d'essai)

## La règle

Une seule, en deux doses (`fabriquer-marge.js`) : dans une **sortie voulue de la règle « voltige »** (note V|E) — et là seulement, pas dans
les raccourcis, qui tiennent leur durée — le pilote ne lance une figure que si l'air restant dépasse la durée restante du retour prévu de
**2,0 s** (`voltige-marge-20`) ou **1,6 s** (`voltige-marge-16`), au lieu de 0,8 s. Base : `voltige-3-trace` (`voltige-3` plus des notes,
même course sur 6 graines sur 6). La main, les yeux, le jeu : inchangés.

Pourquoi elle : la question 1 montre que la seconde perdue vient de la figure (ses deux appuis font monter la caisse ; la pose prévue recule ;
une fois sur trois le retour manque d'air et le pilote tient le réacteur). `q3-marge.js` (30 premières figures, 6 courses : trop peu pour
conclure) : marge sous 2 s, bascule au réacteur 8 sur 17 et dépassement médian 1,2 à 1,5 s ; marge de 2 s ou plus, 3 sur 13 et 0,32 s.
La dose 2,0 s est lue sur ces 30 figures : seul un essai sur des graines neuves dit si elle tient.

## Ce que la session principale joue (sans jeton)

48 graines neuves, i = 144 à 191 (graine = 6 000 000 + 37 i, de 6 005 328 à 6 007 067), quatre pilotes : `voltige-marge-20`, `voltige-marge-16`,
`voltige-3` (de `figures-et-raccourcis/pilotes/`) et le témoin suivi `suivi-temoin`, rangés dans `ml/ecurie/etude/vols-annonces/parties/<nom>/`
(par exemple avec `node ml/ecurie/etude/vols-annonces/lancer.js <nom> <graines…>`, après avoir copié `voltige-3.js` et `suivi-temoin.js` dans
`pilotes/` ; ou dans `figures-et-raccourcis/parties/<nom>/`, que le juge lit aussi). Puis : `node ml/ecurie/etude/vols-annonces/juger.js`.

## La règle de jugement (`juger.js`, écrit avant les courses)

- **A, contre `voltige-3`** (ce que la règle doit réparer) : différence de palier graine par graine, intervalle à 99 % (Student). « Rend du
  palier » s'il est tout entier au-dessus de zéro ; « coûte du palier » s'il est tout entier au-dessous ; « rien de net » sinon. En plus, les
  sorties voulues mortes, poolées : test exact de Fisher à un côté, « moins de morts montré » si p < 0,05.
- **B, contre le témoin** : la règle de l'étude précédente, inchangée (« passe », « coûte du palier », « rien de net »).
- Chaque pilote est jugé seul. Pas d'autre test.

## Mes paris

| 48 graines, moyenne par course | témoin | `voltige-3` | `voltige-marge-20` | `voltige-marge-16` |
|---|---|---|---|---|
| figures payées par minute | 1,9 | 2,2 | 2,0 | 2,15 |
| palier moyen | 7,0 | 6,0 | 6,4 | 6,1 |
| sorties voulues mortes | | 7 % | 3 % | 6 % |

- Verdict A de `voltige-marge-20` : « rien de net » à 70 %, « rend du palier » à 25 %, « coûte du palier » à 5 %. Morts : « moins de morts
  montré » à 45 %.
- Verdict A de `voltige-marge-16` : « rien de net » à 85 % (la dose 1,6 s ne change que 6 figures sur 30 dans l'échantillon).
- Verdict B des deux : « rien de net » à 60 %, « coûte du palier » à 30 %, « passe » à 10 %.
- Le prix probable : moins de figures dans les sorties voulues (environ une sur deux supprimée à 2,0 s), donc une part de ce que Sacha voulait
  voir. Si `voltige-marge-20` rend du palier en perdant ses figures, ce n'est pas une victoire pour l'idée de Sacha : je l'écrirai ainsi.

## L'essai de bon fonctionnement

3 graines par pilote (déjà jouées par `voltige-3` et le témoin : 6002442, 6002775, 6003256), pour vérifier que le pilote court, que la
règle agit, et que le juge lit tout. **Trois graines ne prouvent rien.**
