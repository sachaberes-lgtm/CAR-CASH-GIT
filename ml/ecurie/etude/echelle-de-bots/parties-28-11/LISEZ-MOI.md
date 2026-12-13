# Les parties enregistrées le 28/11/2026

Sacha a répondu le 28/11 qu'il n'y a pas d'autres joueurs que lui et Léo, et qu'ils enregistreraient 6 parties chacun, en deux séances de 3.
Ce dossier reçoit ces exports **en attendant** de les faire entrer dans l'étalon (`ml/bot/etalon/`).

**Mise à jour du 29/11/2026, 0 h 15 : les deux fichiers de Sacha sont entrés dans l'étalon** (`ml/bot/etalon/`, table `JOUEURS` de `ml/bot/etalon.js`),
entre la vague 2 du banc (finie le 28/11 à 23 h 54) et la suivante. L'étalon compte 20 parties (16 de Sacha, 4 de Léo) : palier médian 13 au lieu
de 11,5, survie médiane 164 s au lieu de 155 s. L'époque de la note passe de `639a09244a3b` à `3ecf92598cff` ; l'époque des courses ne change pas
(`ad6cc000299a`) : aucune course n'est à rejouer, seules les notes se recalculent. Les fichiers restent aussi ici, octet pour octet (les études du
28/11 les lisent ici). La suite de cette fiche est gardée telle qu'elle a été écrite le 28/11.

## Pourquoi ils ne sont pas encore dans l'étalon (écrit le 28/11)

Tout fichier `.json` posé dans `ml/bot/etalon/` change l'empreinte de l'étalon, donc l'époque de la note (`ml/evolution/courses.js`, l.37-48).
Le 28/11 au soir, la vague 1 du banc des gènes tourne sur le Xeon : elle compare cette époque à son plan et s'arrêterait (code 4).
La sélection du Ryzen recalculerait aussi toutes ses notes à la mise à jour suivante. L'entrée dans l'étalon se fait donc **entre deux vagues**,
jamais pendant, avec la table `JOUEURS` de `ml/bot/etalon.js` et celle de `ml/bot/etalon/LISEZ-MOI.md`.

## Ce qui est arrivé

| fichier | reçu | joueur | séance | parties | octets |
|---|---|---|---|---|---|
| `cashcar-parties-2026-11-28-1715.json` | 28/11, collé dans la conversation | **Sacha, au clavier** | 1 | 3 | 740 223 |
| `cashcar-parties-2026-11-28-1731.json` | 28/11, collé dans la conversation | **Sacha, au clavier** | 2 | 3 | 640 364 |

**Qui a joué.** Rien dans un export ne dit qui a joué. Sacha l'a écrit le 28/11, après le deuxième collage :
« c'est moi qui ai fait les 6 partie celle de leo arrivent plus tard ». Les fichiers le disaient déjà à leur façon : l'écran est 844 × 486 en paysage,
comme dans les trois exports de Sacha des 23 et 24/11 (celui de Léo est en 393 × 654, portrait), et aucun échantillon n'est joué au doigt
(colonne `doigt` à 0 dans les 10 305 échantillons des six parties).

Les deux fichiers ont été relus tels que collés (JSON valide, 3 parties chacun) ; rien n'y a été retouché. Le premier fait 740 223 octets
(740 221 caractères : la première version de cette fiche donnait le nombre de caractères).

**Il manque** les deux séances de Léo (6 parties, au doigt, sur téléphone).

## Les six parties (comptées par `partiesDe` et `mesures` de `ml/bot/mesures.js`)

| séance | début (heure universelle) | durée | pièces | palier | pièces par minute | fin |
|---|---|---|---|---|---|---|
| 1 | 17:05:27 | 197 s | 1 649 | 16 | 507 | paroi, au canyon |
| 1 | 17:08:48 | 296 s | 2 389 | 20 | 488 | paroi, au canyon |
| 1 | 17:13:49 | 92 s | 327 | 6 | 217 | tour, en ville |
| 2 | 17:21:56 | 192 s | 1 553 | 15 | 492 | roche, à la grotte |
| 2 | 17:25:10 | 115 s | 467 | 7 | 247 | chute dans le vide, en orbite |
| 2 | 17:27:11 | 256 s | 1 622 | 16 | 383 | tour, en ville |

- Voiture LA HONTE, version du jeu `cd1b479` (une troisième version, après `60aa15e` et `ccdca9b`).
- Aucune seconde chance dans ces six parties. Le palier 20 est le plus haut que Sacha ait atteint sans reprise ; avant ces fichiers, c'était 15
  (`../LISEZ-MOI.md`, § 2.1).
- Sur les six parties : 8 007 pièces en 1 136 s mesurées, soit 423 pièces par minute. Les 14 parties de l'étalon donnaient 437 (`../pieces/`).
- Six fins, six morts sur une map à décor ou dans le vide : deux parois, deux tours, une roche, une chute. Aucune sur les nuages.

## Les parties courtes ramassent-elles moins ? Non, à temps égal

Les deux parties courtes (92 s et 115 s) rendent 217 et 247 pièces par minute, contre 383 à 507 pour les quatre longues. Lu tel quel, cela
contredirait l'étude (« une partie faible est seulement une partie qui meurt tôt », `../LISEZ-MOI.md`). Compté à temps égal, cela la confirme :

| début | fin de partie | pièces à 30 s | à 60 s | à 90 s | à 110 s |
|---|---|---|---|---|---|
| 17:05:27 | 197 s | 78 | 221 | 441 | 557 |
| 17:08:48 | 296 s | 68 | 142 | 258 | 353 |
| 17:13:49 | **92 s** | 139 | 191 | 327 | (morte) |
| 17:21:56 | 192 s | 185 | 273 | 396 | 557 |
| 17:25:10 | **115 s** | 101 | 222 | 379 | 467 |
| 17:27:11 | 256 s | 144 | 225 | 406 | 477 |

À 90 secondes, les deux parties courtes ont 327 et 379 pièces ; les quatre longues en ont de 258 à 441 (375 en moyenne). La partie qui finira au
palier 20 est même la plus lente des six à 90 secondes. Les parties courtes ne sont donc pas jouées moins bien : elles s'arrêtent avant que le
débit monte. Toute partie commence lentement (45 km/h au départ, le moteur grandit avec les pièces), et le débit par minute d'une partie entière
grandit avec sa durée. **Conséquence pour l'échelle de bots** : un débit se compare à durée égale ou à palier égal, jamais entre une partie courte
et une partie longue ; et un bot de bas niveau n'a pas à ramasser moins bien, il lui suffit de mourir plus tôt (six parties, un seul joueur).
