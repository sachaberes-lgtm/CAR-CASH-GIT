# Prédiction de la question 3 (écrite à 03:54, heure lue à l'horloge, AVANT toute course d'essai)

## Les deux règles (une chacune, écrites dans une copie du texte du témoin par `fabriquer-regles.js`)

- **`ennui`** (l'idée (a) de Sacha) : sur une route sans difficulté (le témoin n'y regarde pas les sorties : pas de virage au sens de
  `raccVirage`, pas de tronçon offert en contrebas), le bot sort exprès, vole et revient se poser. Sortie retenue : un rayon des yeux qui se
  pose propre, droit, loin du bord, sans manquer d'air ni plonger, en 2,6 à 3,6 s de vol, **sans gain de piste exigé**. Seulement aux nuages
  et dans l'espace, jauge ≥ 0,5, hors frénésie, 3 s au moins après la dernière pose.
- **`flow`** (l'idée (b)) : la même sortie, mais déclenchée quand la barre de flow baisse au sol (niveau 0 à 2, nitro éteinte), virage ou non.

Pourquoi ces deux-là (questions 1 et 2) : rouvrir une map interdite est écarté (la grotte : 4 sorties voulues sur 4 contre la roche le 26/11,
le rayon des yeux y est faux) ; desserrer un filtre de raccourci rapporte peu dans les maps permises (le témoin y engage déjà 24 fois sur
16 minutes, à peu près chaque fois que tout passe) ; l'écart des figures vient pour 60 % de ce que le bot vole moins.

## Les paris (moyenne des 48 graines, par course ; le témoin entre crochets, mêmes 48 graines)

| | témoin | `ennui` | `flow` |
|---|---|---|---|
| raccourcis par minute | [0,70] | 0,75 | 0,85 |
| figures payées par minute | [1,76] | 2,3 | 2,6 |
| palier moyen | [6,9] | 6,6 | 6,3 |
| morts en vol par minute | [0,90] | 1,0 | 1,1 |
| part du temps barre de flow pleine | ne se mesure pas depuis une partie (le pilote à journal la donne : 0 % chez le témoin) | non jugée | non jugée |

Pari en clair : les deux règles font monter les figures payées, pas les raccourcis (leurs sorties ne gagnent presque pas de piste) ; elles
coûtent un peu de palier et quelques morts, sans que le palier baisse nettement.

## La règle de jugement (appliquée par `juger.js`, sans rien changer)

Par graine : la différence pilote − témoin (raccourcis/min, figures payées/min, palier, morts en vol/min). Intervalle à 99 % de la moyenne de
ces différences (loi de Student).
- **« passe »** si l'intervalle des raccourcis/min OU celui des figures payées/min est tout entier au-dessus de zéro, ET que celui du palier
  n'est pas tout entier au-dessous de zéro ;
- **« coûte du palier »** si l'intervalle du palier est tout entier au-dessous de zéro ;
- **« rien de net »** sinon.

L'essai de bon fonctionnement (graines i = 0 à 5, soit 6000000 + 37 × i) ne prouve rien : six graines. Le verdict se fait sur les 48 graines,
par la session principale : `node ml/ecurie/etude/figures-et-raccourcis/lancer.js <pilote> <graines…>` puis
`node ml/ecurie/etude/figures-et-raccourcis/juger.js`.
