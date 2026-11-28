# Les parties enregistrées le 28/11/2026

Sacha a répondu le 28/11 qu'il n'y a pas d'autres joueurs que lui et Léo, et qu'ils enregistreraient 6 parties chacun, en deux séances de 3.
Ce dossier reçoit ces exports **en attendant** de les faire entrer dans l'étalon (`ml/bot/etalon/`).

## Pourquoi ils ne sont pas encore dans l'étalon

Tout fichier `.json` posé dans `ml/bot/etalon/` change l'empreinte de l'étalon, donc l'époque de la note (`ml/evolution/courses.js`, l.37-48).
Le 28/11 au soir, la vague 1 du banc des gènes tourne sur le Xeon : elle compare cette époque à son plan et s'arrêterait (code 4).
La sélection du Ryzen recalculerait aussi toutes ses notes à la mise à jour suivante. L'entrée dans l'étalon se fera donc en une fois,
quand les quatre fichiers seront là et la vague 1 finie, avec la table `JOUEURS` de `ml/bot/etalon.js` et celle de `ml/bot/etalon/LISEZ-MOI.md`.

## Ce qui est arrivé

| fichier | reçu | joueur | séance | parties |
|---|---|---|---|---|
| `cashcar-parties-2026-11-28-1715.json` | 28/11, collé dans la conversation | **Sacha, au clavier (à confirmer)** | 1 | 3 |

**Pourquoi « Sacha, à confirmer ».** Rien dans un export ne dit qui a joué. Deux indices, lus dans le fichier : l'écran est 844 × 486 en paysage,
comme dans les trois exports de Sacha des 23 et 24/11 (celui de Léo est en 393 × 654, portrait) ; et aucun échantillon n'est joué au doigt
(colonne `doigt` à 0 dans les 5 286 échantillons).

## Les trois parties (comptées par `partiesDe` et `mesures` de `ml/bot/mesures.js`)

| début (heure universelle) | durée | pièces | palier | pièces par minute | fin |
|---|---|---|---|---|---|
| 17:05:27 | 197 s | 1 649 | 16 | 507 | paroi, au canyon |
| 17:08:48 | 296 s | 2 389 | 20 | 488 | paroi, au canyon |
| 17:13:49 | 92 s | 327 | 6 | 217 | tour, en ville |

- Voiture LA HONTE, version du jeu `cd1b479` (une troisième version, après `60aa15e` et `ccdca9b`).
- Aucune seconde chance dans ces trois parties : un palier 20 sans reprise. Jusque-là, le plus haut palier de Sacha sans seconde chance était 15
  (`../LISEZ-MOI.md`, § 2.1).
- Le fichier a été relu tel que collé (740 221 octets, JSON valide, 3 parties) ; rien n'y a été retouché.
