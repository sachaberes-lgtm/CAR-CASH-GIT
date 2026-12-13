# Les pilotes « voltige » : la règle, mes paris, le jugement (session principale, 30/11/2026, 5 h 06, avant la première course)

## Pourquoi une seconde version

`ennui` et `flow` (l'agent) donnent « rien de net » sur 48 graines : leurs règles jouent peu. Le suivi des vols voulus (`suivi-analyse.js`,
`sorties/suivi.txt`, 144 courses, toutes identiques à leur original) dit trois choses qui n'étaient pas connues :

- **Un vol que le bot décide est sûr hors de la ville.** Raccourcis engagés par le témoin : 49 volés, 5 morts, dont 4 contre une tour en ville ;
  aux nuages et dans l'espace : 1 mort sur 30. Ses vols **subis**, eux, tuent 30 fois sur 373 (8 %).
- **Une sortie voulue « pour les figures » rapporte** : 1,3 figure par vol posé (42 vols posés), contre 0,2 pour un raccourci.
- **Elle dure plus qu'annoncé** : 0,5 s de plus en médiane, 1 s de plus pour 4 vols sur 10. Les 3 morts (sur 45 vols) sont des jauges d'air
  vides à 5,0 s, toutes sur des vols annoncés à 3,38 s ou plus ; 0 mort sur 29 vols annoncés à moins de 3,3 s.

## La règle (une seule, deux doses ; `fabriquer-voltige.js`)

La règle de l'agent, avec trois changements : (1) plus de condition de route calme ni de flow : dès que les yeux offrent une sortie propre, aux
nuages et dans l'espace ; (2) vol annoncé de 2,6 à **3,3 s** au plus ; (3) repos après une pose : **3 s** (`voltige-3`) ou **8 s** (`voltige-8`).
La main est celle du témoin (même profil). Le seuil de 3,3 s a été choisi en regardant les 48 premières graines : **le jugement se fait donc
sur 48 graines neuves**, i = 48 à 95 (6 000 000 + 37 × i), où le témoin est rejoué lui aussi (`suivi-temoin`, même course que le témoin).

## La règle de jugement

Celle de l'agent, inchangée (`juger-neuves.js` = `juger.js` avec le dossier du témoin et les graines neuves) : différence pilote − témoin graine
par graine, intervalle à 99 % ; « passe » si les raccourcis ou les figures payées par minute montent nettement sans que le palier baisse
nettement ; « coûte du palier » si le palier baisse nettement ; « rien de net » sinon. Un seul jugement par pilote.

## Mes paris (moyenne par course, 48 graines neuves)

| | témoin | `voltige-3` | `voltige-8` |
|---|---|---|---|
| figures payées par minute | 1,8 | 2,6 (+ 0,8) | 2,2 (+ 0,4) |
| raccourcis par minute | 0,7 | 0,75 | 0,72 |
| palier moyen | 6,9 | 6,2 (− 0,7) | 6,6 (− 0,3) |
| morts en vol par minute | 0,9 | 1,05 | 0,95 |
| sorties voulues de la règle, par minute de course | 0 | 1,2 | 0,6 |
| part de ces vols qui finissent par une mort | | 5 % | 5 % |
| courses identiques au témoin | | 10 sur 48 | 14 sur 48 |

- `voltige-3` : « passe » à 50 %, « rien de net » à 30 %, « coûte du palier » à 20 %. Je crains le palier : un bot en l'air ramasse moins de
  pièces et chaque vol de plus est un risque de plus.
- `voltige-8` : « passe » à 30 %, « rien de net » à 60 %, « coûte du palier » à 10 %.

## La suite, décidée avant

- Un pilote qui « passe » : vidéo pour Sacha (le même parcours que le témoin, côte à côte dans le journal), puis l'épreuve à palier imposé.
- « Coûte du palier » : la dose est trop forte ; `voltige-8` dit si une dose plus faible tient.
- « Rien de net » pour les deux : l'idée, telle que les yeux du bot la permettent dans deux maps, ne suffit pas ; la suite serait d'ouvrir les
  vols voulus à d'autres maps (la ville tue : 4 morts sur 19 raccourcis), ce qui demande d'abord de comprendre les tours.
