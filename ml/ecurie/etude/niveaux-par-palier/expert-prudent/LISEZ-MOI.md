# L'expert « prudent », trois réglages ensemble : le résultat (29/11/2026, 08:06, heure lue à l'horloge)

Écrit par la session principale. Aucun jeton. La règle et les paris étaient rangés dans git avant la première épreuve (`prediction.md`, commit
`f5cbdcb3c`, 6 h 54).

> **08:36 : la confirmation sur 32 graines neuves dit « NON CONFIRMÉ »** (règle écrite avant, `prediction-confirmation.md`, un seul test). Le pilote
> machine y meurt 1,68 fois par minute (29 morts en 17,3 minutes : le même rythme que sur les 16 premières graines, 1,67), le pilote `prudent`
> **1,24** (32 morts en 25,9 minutes) : rapport 0,74, p = 0,14 pour un seuil de 0,05 ; il tient plus longtemps sur 14 graines sur 29 seulement.
> Le premier essai (rapport 0,48) était donc flatté par ses 16 graines. **Ce qui suit se lit avec cette réserve : `prudent` va peut-être dans le
> bon sens (un quart de morts en moins), ce n'est pas établi, et il ne divise pas le rythme par deux.** Mon pari : le rapport entre 0,5 et 0,8,
> tenu ; « confirmé à deux chances sur trois », perdu. Trois épreuves du pilote machine sur 32 n'ont pas eu d'horloge (mortes avant le premier
> portail), aucune pour `prudent`. Commande : `node ml/ecurie/etude/niveaux-par-palier/expert-prudent/confirmer.js` (`confirmation.json`).

## En une minute

- **Le pilote** : le pilote machine (le cerveau de c0025, la main sans délai) avec les trois réglages qui allaient dans le bon sens un par un :
  la nitro gardée seulement volant droit sur les maps à décor, aucun raccourci voulu, la ligne visée à 10 m du milieu au plus sur ces maps.
- **Palier 30** : **0,81 mort par minute, contre 1,67** pour le pilote machine (16 morts en 19,9 minutes contre 16 en 9,6 ; il tient plus
  longtemps sur 14 graines sur 16). Selon la règle écrite d'avance : **« candidat »** (la moitié du rythme du repère), pas « net » (p = 0,03 pour
  un seuil de 0,01).
- **Palier 22** : **0,38 mort par minute, contre 0,71** (p = 0,07 : rien de net à lui seul, le sens est confirmé). C'est le premier pilote
  mesuré qui reste sous le repère de 0,4 à ce palier ; 3 épreuves sur 16 sont encore en vie après 300 s.
- **Où il meurt encore au palier 30** : presque seulement dans la grotte et le canyon. La grotte : 10 passages, 10 morts, dont 7 dans les trois
  premiers kilomètres (la mine). Le canyon : 4 passages, 4 morts, loin dans la route (médiane à 19 km). **Sur les quatre autres maps : 28
  traversées en vie sur 30** (la ville 8 sur 8, l'espace 7 sur 7, les nuages 6 sur 6, jade 7 sur 9).
- **Le prix** : il roule avec la nitro 13 % du temps (59 % pour le pilote machine), à 1,09 fois la vitesse du palier (médiane). Ce n'est pas
  encore l'expert « pour le spectacle », et à 0,81 mort par minute ce n'est pas l'expert tout court.
- **Ce que cela veut dire** : la ville n'est plus un obstacle pour ce pilote. Il reste deux problèmes, bien séparés : la mine de la grotte et le
  canyon.

## Le tableau (`comparer.js`, `comparaison.json`)

| palier | pilote machine | `prudent` | rapport | p | verdict |
|---|---|---|---|---|---|
| 30 | 1,67 (0,95-2,71) | 0,81 (0,46-1,31) | 0,48 | 0,03 | candidat |
| 22 | 0,71 (0,40-1,18) | 0,38 (0,20-0,65) | 0,53 | 0,07 | rien de net (confirme le sens) |

Morts par minute après l'horloge, intervalle à 95 %. 16 épreuves avec horloge sur 16 aux deux paliers, aucune morte pendant la montée en vitesse.

## Les traversées de `prudent` (`traversees.js`)

| map | palier 30 : passages, traversés en vie, morts | palier 22 |
|---|---|---|
| grotte | 10, 0, 10 (7 avant 3 000 m) | 11, 2, 8 (1 coupé par la fin des 300 s) |
| canyon | 4, 0, 4 | 7, 4, 2 (1 coupé) |
| jade | 9, 7, 2 | 8, 8, 0 |
| ville | 8, 8, 0 | 12, 11, 1 |
| espace | 7, 7, 0 | 10, 8, 2 |
| nuages | 6, 6, 0 | 8, 7, 0 (1 coupé) |

Pour comparer : les six pilotes de `../expert-une-molette/` ensemble traversaient la ville 22 fois sur 51 au palier 30.

## Mes paris

- « 0,7 à 1,2 mort par minute au palier 30 » : 0,81, tenu. « Candidat ou rien de net » : candidat, tenu.
- « La grotte reste presque infranchissable (moins d'une traversée sur quatre) » : 0 sur 10, tenu.
- « La nitro moins de 20 % du temps » : 13 %, tenu.

## Ce que cela ne dit pas

- Lequel des trois réglages fait le travail (un par un, aucun n'était net).
- Si ce pilote est le bon point de départ pour l'expert : il roule presque sans nitro.
- 16 épreuves par palier : « candidat » n'est pas « prouvé ». Une confirmation demanderait une trentaine d'épreuves de plus sur des graines
  neuves, avec la même règle.

## Les commandes

- `node ml/ecurie/etude/niveaux-par-palier/expert-prudent/fabriquer.js` : le pilote et la preuve de ce qu'il change.
- `node ml/ecurie/etude/niveaux-par-palier/jouer.js --lot --lot-paliers 30 --pilote …/expert-prudent/pilotes/prudent.js --dossier expert-prudent/prudent`
  (puis 22), et `analyser.js --dossier expert-prudent/prudent`.
- `node ml/ecurie/etude/niveaux-par-palier/expert-prudent/comparer.js` et `traversees.js`.
