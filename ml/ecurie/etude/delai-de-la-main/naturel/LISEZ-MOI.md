# Les deux pilotes « prévoit » en courses naturelles : la règle ne réduit pas le travers (29/11/2026, 22 h)

Écrit par la session principale. Aucun jeton : 96 courses sur le Xeon, de 21 h 31 à 22 h 00. La règle et les paris étaient rangés dans git
avant la première course (`prediction-naturel.md`, commit `e10ef44bf`), l'outil de jugement avant d'en lire une (`analyser-naturel.js`,
commit `674c19349`).

## En une minute

- **La question.** L'agent a écrit une règle pour que le bot glisse moins de côté (« en travers »), comme Sacha : le cerveau vise depuis la
  place où sera la caisse 0,2 s (`prevoit-20`) ou 0,4 s (`prevoit-40`) plus tard. Son épreuve ne pouvait pas dire si la règle réduit vraiment
  le travers. Des courses naturelles, qui gardent la partie entière, le peuvent.
- **La réponse : non.** Aux paliers 4 à 15, `prevoit-20` roule en travers 11,9 % du temps au sol, comme le témoin (11,9 %). `prevoit-40`
  fait pire : 14,2 %.
- **Le niveau ne bouge pas** : palier moyen 6,7 pour les deux, contre 6,9 pour le témoin. Chaque pilote fait mieux que le témoin sur une
  graine sur deux, moins bien sur l'autre.
- **Ce que cela veut dire.** Le « 22 % de morts en moins » de l'épreuve (p = 0,15) était du hasard. La règle ne fait pas ce qu'elle vise :
  elle ne dit donc rien sur la piste « moins de travers », qui reste entière. Viser plus fort contre le cap de la caisse, avec une main qui
  réagit en retard et par coups brefs, fait plutôt balancer la caisse davantage.

## Le tableau (`analyser-naturel.js` → `analyse.txt`, `analyse.json`)

48 graines, les mêmes que l'essai du handicap ; le témoin n'est pas rejoué. Différence contre le témoin, graine par graine ; entre crochets
l'intervalle à 99 % (2 000 tirages des graines).

| mesure | témoin | `prevoit-20` | différence | `prevoit-40` | différence | verdict |
|---|---|---|---|---|---|---|
| palier atteint (moyenne) | 6,90 | 6,69 | − 0,21 [− 1,73 ; 1,42] | 6,65 | − 0,25 [− 1,98 ; 1,42] | ne compte pas |
| temps au sol en travers, paliers 4 à 15 | 11,9 % | 11,9 % | − 0,05 [− 1,85 ; 2,13] | 14,2 % | + 2,31 [− 0,09 ; 4,46] | rien de net |
| sorties par le bord par minute de sol | 9,4 | 9,1 | − 0,3 [− 2,4 ; 1,9] | 9,7 | + 0,3 [− 2,4 ; 3,5] | (sans verdict) |
| part des sorties mortelles | 9,7 % (43/445) | 10,7 % (44/412) | + 1,0 [− 2,0 ; 4,5] | 8,8 % (40/455) | − 0,9 [− 5,6 ; 4,7] | (sans verdict) |
| sorties mortelles dans les maps fermées | 32/200 | 33/204 | | 29/159 | | |

Aucune course en échec (96 sur 96). Le contrôle du lanceur : le témoin rejoué sur la graine 6 000 000 a rendu les mêmes empreintes que dans
l'essai du handicap (`journal.log`).

## Mes paris

- Travers de `prevoit-20` : 10,5 % parié, 11,9 % mesuré ; le verdict « rien de net » est tenu.
- Travers de `prevoit-40` : 9 % et « la règle réduit le travers » pariés ; mesuré 14,2 %, dans l'autre sens. **Perdu.**
- Palier : + 0,6 et + 0,2 pariés, − 0,2 et − 0,3 mesurés ; « aucun ne compte » est tenu.
- Part des sorties mortelles « inchangée, autour de 10 % » : tenu (10,7 % et 8,8 %).

## Une erreur d'heure

`prediction-naturel.md` se dit écrit « à 21 h 35 » ; il a été rangé dans git à 21 h 31 (l'heure du commit fait foi). Le fichier n'est pas
retouché.

## Ce que cela ne dit pas, et la piste qui en sort

- Cela ne dit pas que le travers ne compte pas : la règle ne l'a pas réduit, la question reste donc entière.
- **Une piste, non mesurée** : le travers vient des coups de volant brefs (le pilote sans coups brefs n'en a que 2,3 %). Sacha tapote aussi,
  et n'en a que 6,3 % ; ses coups repartent de l'autre côté une fois sur deux (49 % contre 29 % pour le bot). Il semble arrêter lui-même la
  glissade que son coup de volant vient de lancer, sans attendre de la voir. Le bot, lui, corrige d'après un état du jeu vieux de 0,15 s, sans
  tenir compte des coups qu'il a déjà envoyés. Ce serait là la vraie « compensation du délai » : prévoir l'effet de ses propres gestes.
  Rien ici ne le mesure.

## Les commandes (depuis la racine du dépôt)

- `node ml/ecurie/etude/delai-de-la-main/naturel/jouer.js --n 4` : les 96 courses (une course déjà écrite n'est pas rejouée).
- `node ml/ecurie/etude/delai-de-la-main/naturel/analyser-naturel.js` : le tableau.
