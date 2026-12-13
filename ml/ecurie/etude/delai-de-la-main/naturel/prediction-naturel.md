# Les deux pilotes de l'agent en courses naturelles : la règle fait-elle ce qu'elle vise ? (prédiction écrite avant la première course)

Écrit par la session principale le 29/11/2026 à 21 h 35 (heure lue à l'horloge du Xeon), après le compte rendu de l'agent
(`../LISEZ-MOI.md`) et avant toute course naturelle de ses pilotes. Aucun jeton : seulement du temps de calcul du Xeon.

## Pourquoi

L'agent a trouvé que Sacha roule deux fois moins « en travers » que le témoin, et a écrit une règle pour cela (`prevoit-20`, `prevoit-40` :
le cerveau vise depuis la place où sera la caisse 0,2 s ou 0,4 s plus tard). Son épreuve à palier imposé ne tranche pas (0,68 mort par minute
contre 0,87, p = 0,15) et ne peut pas dire si la règle a vraiment réduit le travers : son journal n'a qu'un point toutes les 1,4 s.

Une course naturelle garde la partie entière (un échantillon toutes les 0,11 s). Elle permet de répondre à la question qui manque :
**la règle réduit-elle le travers ?** Si oui et que le bot ne monte pas plus haut, le travers n'est pas ce qui le plafonne. Si non, la règle
ne fait pas ce qu'elle vise, et la piste « moins de travers » reste entière.

## Ce qui sera joué

`prevoit-20` et `prevoit-40` × les 48 graines de l'essai du handicap (6 000 000 + 37 × i, i = 0 à 47) = 96 courses de 900 s au plus, régime
allégé, quatre à la fois (`jouer.js`). Le témoin n'est pas rejoué : ses 48 parties sont celles de l'essai du handicap. Contrôle avant la
première course : le témoin rejoué sur la graine 6 000 000 doit rendre les mêmes empreintes que dans l'essai du handicap.

## Les mesures et la règle (`analyser-naturel.js`, écrit avant la fin des courses)

Toutes les différences sont prises contre le témoin, graine par graine ; l'intervalle est à 99 %, par 2 000 tirages des graines avec remise
(les deux pilotes d'une même graine sont tirés ensemble).

1. **Le contrôle de la manœuvre : le temps au sol en travers, paliers 4 à 15** (la vitesse de côté dépasse 0,35 fois la vitesse de la caisse ;
   le compte de `../controle.js` : témoin 11,9 %, Sacha 6,3 %). « **La règle réduit le travers** » si l'intervalle de la différence est tout
   entier sous zéro ; « rien de net » sinon ; « elle l'augmente » s'il est tout entier au-dessus.
2. **Le niveau : le palier atteint**, moyenne sur les 48 graines (témoin : 6,9). « **Compte** » si l'intervalle de la différence est tout
   entier d'un côté de zéro. Avec 48 graines, seul un écart d'environ 2 paliers se voit (la main décomposée : + 2,8 lu « compte », + 0,6 non).
3. Sans verdict, pour décrire : les sorties par le bord par minute de sol et la part des sorties mortelles (paliers 4 à 15), la part des
   maps fermées dans ces morts.

Deux pilotes sont jugés : un verdict isolé sur le palier se lit avec cette réserve. Si un pilote « compte » sur le palier, il passera le juge
(s'éloigne-t-il de la façon de jouer de Sacha ?) avant d'être annoncé comme un progrès.

## Mes paris

- Travers : `prevoit-20` 10,5 % (témoin 11,9 %), « rien de net » ; `prevoit-40` 9 %, « la règle réduit le travers » de justesse. Je ne crois
  pas qu'elle descende vers les 6 % de Sacha : l'essai B de l'autopsie a montré que c'est la main (les coups de volant) qui fait balancer la
  caisse, pas la ligne visée, et cette règle ne change que la ligne visée.
- Palier : + 0,6 pour `prevoit-20`, + 0,2 pour `prevoit-40` ; aucun ne « compte ».
- Part des sorties mortelles : inchangée, autour de 10 % pour les deux (la règle ne vise pas ce que Sacha fait après une sortie).
