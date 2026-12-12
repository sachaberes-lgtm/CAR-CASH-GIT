# Les photos « multijoueur » : plusieurs bots qui font la course sur la mer de nuages

Fait le 6/12/2026, à la demande de Sacha : « une série de screens tous plus cools les uns que les autres pour qu'on puisse voir
plusieurs bots en train de rouler dans la map nuage », puis « travailler la compo des screens pour qu'on comprenne : ah, ça c'est le
mode multijoueur, ils font la course ».

## Ce que les photos montrent, et ce qu'elles ne montrent pas

- **Le jeu n'a pas de course à plusieurs voitures.** Les photos sont une **mise en scène** de vraies courses, comme le ferait un
  multijoueur à « fantômes » : huit bots ont couru **seuls**, chacun sa course, sur la **même graine** (6100001) et la **même map
  imposée** (la mer de nuages, météo aprem). Avec la même graine et la même map, la route est la même au mètre près (vérifié :
  0,00 m d'écart entre les huit, `comparer-routes.js`).
- Une photo : la course d'un des bots est projetée dans le vrai jeu et arrêtée à la seconde voulue. Les sept autres sont posés à la
  position **qu'ils avaient à cette même seconde** (leur trajectoire du simulateur, une mesure toutes les 0,1 s, interpolée). La
  voiture du bot projeté est à moins de 1 m de sa trajectoire du simulateur sur toutes les photos (contrôlé à chaque photo).
- **Inventé pour la mise en scène :** les caisses (prises au garage du jeu), les pseudos, le panneau « EN LIGNE · 8 JOUEURS » et
  les étiquettes. Le classement, lui, est vrai : l'ordre sur la route à cette seconde, et l'écart au premier en temps (le temps
  qu'a mis le premier pour aller de là où est ce bot jusqu'à là où il est).
- Les copies de caisses sont immobiles : pas de roues qui tournent ni de figure ; leur orientation suit leur direction de marche.
  Elles gardent l'état de la voiture projetée au moment de la copie (les ailes sorties en vol, par exemple).
- Les courses des bots sont ordinaires (120 s au plus, main humaine, sauf l'expert du palier 30 à main de robot 3,2) ; les photos
  sont prises dans les 15 premières secondes, quand les huit sont encore groupés.

## La chaîne (depuis la racine du dépôt)

| étape | commande | ce qu'elle fait |
|---|---|---|
| 1 | `node ml/ecurie/portfolio/outils/photos-multijoueur/jouer-nuages.js <pilote.js> 6100001 --labo <labo> --id <nom> --meteo aprem --tmax 120 [--robot 3,2]` | une course d'un pilote sur la map imposée (`--carte nuages` par défaut), gardée comme rejeu + trajectoire |
| 2 | `node …/comparer-routes.js <labo> 6100001` | les courses roulent-elles sur la même route ? jusqu'à quelle seconde ? |
| 3 | `LABO_DIR=<labo> node ml/labo/projection.js --port 3175` | la salle de projection sur ce labo (à laisser tourner) |
| 4 | `node …/photographier.js …/plan-nuages.json <labo> <dossier des photos> [--seulement nom1,nom2] [--echelle 2]` | les photos (PNG 2560 × 1440), et `bilan.json` |

`plan-nuages.json` : les bots (pseudo, caisse, pilote) et les photos (le bot projeté, la seconde, les angles). Le bot projeté est
de préférence le **dernier** du groupe : la caméra du jeu le suit, les autres sont devant lui. `mise-en-scene.js` est le code
évalué dans le jeu (copies de caisses, caméras, habillage). Angles : `jeu` (la caméra du jeu), `drone`, `cote`, `face`, `basse`,
`haut`, réglables par photo (`cadre`).

Le labo est hors du dépôt ; rien ne s'écrit dans `ml/labo`. Le jeu ne change pas.

## Choisir les moments

Les bonnes photos sont celles où les voitures sont **proches sans se toucher**. À 5 s les huit sont à moins de 3 m les unes des
autres : elles s'interpénètrent à l'image (écarté). Le grand saut à 7,8 s (huit voitures, six en vol, au moins 8,5 m entre deux)
et la sortie du raccourci vers 10,4 s sont les meilleurs moments de cette graine.

## La série du 6/12/2026

Dix photos, de la plus calme à la plus spectaculaire, chez Sacha hors du dépôt (dossier des images du jeu,
`multijoueur-nuages`, en JPG et en PNG avec `bilan.json`) : la réception (11,6 s), la poursuite (13,4 s), le raccourci en vol
(10,4 s), le grand saut (7,8 s) sous quatre angles.
