# La mise à jour n° 2 du Ryzen, essayée à blanc sur son vrai état (30/11/2026, 13 h 05 – 13 h 20, le Xeon)

## En une minute

L'assistant de Sacha sur le Ryzen demande (30/11, vers 13 h) : faut-il fusionner `origin/bots-ecurie` maintenant, et cela garde-t-il le champion
`f2eca54e` et la population ? **Oui aux deux**, vérifié ici sans toucher au Ryzen :

- la fusion passe **sans conflit** ;
- les **26 pilotes vivants gardent leur nom** quand le code d'aujourd'hui les relit (v:3 devient v:4) ;
- le champion **conduit exactement pareil** avant et après (2 courses sur 2, mêmes empreintes) ;
- les tests du génome, de la migration et de la note passent sur le code d'aujourd'hui.

Ce que la mise à jour coûte : **une nouvelle époque**. Les notes repartent de zéro, les courses se rejouent, le champion repasse devant le témoin
pour garder son titre. La migration est **à sens unique** : il faut copier `etat\` et `champions\` hors du dépôt avant de fusionner.

## Ce qui a été vérifié, et comment le refaire

L'état du Ryzen lu : `origin/evolution-ryzen` à `2ebd25e58` (génération 75 envoyée, 76 en cours, époque `3c3d44e8bd9b`, 26 vivants, champion
`f2eca54ee99c`). Le code fusionné : `origin/bots-ecurie` à `6e47179f3`. Le Ryzen tourne avec la fusion `98db666ae` du 28/11 (base commune `5e7f311aa`).

| contrôle | résultat | commande (racine du dépôt) |
|---|---|---|
| la fusion, sans rien écrire | aucun conflit | `git merge-tree --write-tree origin/evolution-ryzen origin/bots-ecurie` |
| les 26 vivants relus par le code d'aujourd'hui | 26 sur 26 acceptés, migrés de v:3 à v:4, nom gardé ; le témoin relu est bien `19e3767cc346` | `git show origin/evolution-ryzen:ml/evolution/etat/population.json > pop.json` puis `node ml/ecurie/etude/mise-a-jour-2-ryzen/verifier-migration.js pop.json` |
| le champion, texte d'avant contre texte d'après | graine 6001295 : palier 10, 178,9 s, « paroi », empreintes `6d226a1788b1` / `ee5d51799fa7` des deux côtés ; graine 6000037 : palier 5, 119,6 s, « roche », `9c7c2c0384c4` / `db47ea5bf6bd` des deux côtés | `ecrire-champion-v4.js pop.json champion-v4.js`, le texte d'avant par `git show origin/evolution-ryzen:ml/evolution/champions/g0023-b3e50c47.js`, puis `ml/ecurie/etude/delai-de-la-main/naturel/course.js --pilote … --graine …` |
| les gènes v4 du champion après migration | tous éteints (`sortieOn` 0, `rienOn` 0, `loiFidele` 0, `secoursOn` 0), `chancePalierMin` 12 | la même sortie de `verifier-migration.js` |
| les tests | `genome` 14/14, `genes-v4` 19/19, `portage` 11/11, `greffes` 71/71, `node-epoque` 14/14, `note` 16/16, `genes-muets` 6/6 | `node ml/evolution/tests/<nom>.test.js` |
| ce que la fusion change dans le code de la sélection | `modele.js`, `enfant.js`, `genome.js`, `courses.js`, `note.js`, `config.json` (dix greffes de plus), `ml/bot/etalon.js` et deux exports de parties ; **rien dans `ml/bot/yeux.js`, rien dans le jeu** | `git diff --stat 5e7f311aa origin/bots-ecurie -- ml/evolution ml/bot code` |

La seule différence entre les deux textes du champion en course : le texte neuf **compte** ses gestes (`declenchements`, par exemple
`dessousNitro` 9 fois sur la graine 6000037). Il compte, il ne conduit pas autrement.

## Ce que la mise à jour fait au champion et à la population (lu dans `ml/evolution/evoluer.js`)

- **La population reste** : les 26 vivants, leurs noms, leurs parents. Ils sont réécrits en v:4 dans `population.json`.
- **Une nouvelle époque de courses** (`modele.js` et `enfant.js` ont changé) : les notes d'avant ne servent plus, chaque vivant est rejoué.
  Le contrôle d'identité du témoin est refait (trois courses, « IDENTIQUE »), le coffre est rejoué.
- **Le champion garde son titre s'il le défend** : `revalider` passe à vrai, il repasse une validation contre le témoin. Il ne perd son titre que
  s'il est mesuré **en dessous** du témoin de plus d'une erreur-type (`revalidationPerte`). Il a aujourd'hui + 0,9 de note sur le témoin (4,5 contre
  3,6, sur 700 courses chacun) et + 1,48 palier au coffre : le perdre serait une surprise. S'il le perdait, il resterait vivant dans la population.
- **L'étalon passe de 14 à 20 parties** (les 6 parties de Sacha du 28/11) : l'écart E de chaque pilote change un peu.
- **Dix greffes de plus** entrent dans le cycle, dont `figMax` 3 (une figure de plus par vol) et les raccourcis rouverts dans jade et la grotte.

## Ce que cela ne dit pas

- Rien de ce code n'a encore tourné **sur le Ryzen**. Le contrôle d'identité au lancement (« IDENTIQUE » trois fois) est le vrai test.
- Deux graines ne prouvent pas que le champion conduit pareil partout ; c'est ce que les tests `genes-muets` vérifient d'une autre façon.
- Combien d'heures prendra le rejeu : la première génération rejoue 26 pilotes sur 12 graines (312 courses, environ 40 minutes au débit
  d'aujourd'hui), plus le coffre et la revalidation. Je compte une à deux heures avant le retour au rythme normal, sans l'avoir mesuré.
- **La note du Ryzen ne récompense toujours ni les figures ni les raccourcis** (palier moins 4 fois l'écart à la foule). Cette mise à jour ne le
  change pas. Changer la note seule ouvre une « époque de notes », qui ne rejoue aucune course : cela peut se faire après, sans rien perdre.
