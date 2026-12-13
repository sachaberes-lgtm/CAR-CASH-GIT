# Vague 1 : la garde annoncée, lue à la main (28/11/2026)

Ce fichier n'est pas écrit par le banc. Les autres fichiers du dossier le sont (`resume.txt`, `resultat.json`, `regards.json`, `journal.md`)
et restent tels qu'il les a rendus.

## Pourquoi une lecture à la main

La question de la vague, commitée avant de jouer (`vague.json`, commit `15c7f1cb3`), portait une garde :
« un « net » de slalom ne vaudra candidat que si son palier moyen, lu sur toutes ses graines, ne perd pas plus de 0,75 palier sur le témoin ».
Le banc de cette vague ne sait pas encore lire une garde (elle arrive avec le critère de débit, branche `banc-debit`). Il écrit donc
« slalom : NET, candidat » dans `resume.txt` et dans `vagues/INDEX.md`. La règle annoncée se lit ici, sur les chiffres de `resultat.json`.

## La lecture

| bras | critère annoncé | verdict du banc | graines | écart sur le critère | palier (bras / témoin) | écart de palier |
|---|---|---|---|---|---|---|
| slalom | E, moins = mieux | net au 6e point | 144 | −0,129 ± 0,034 (z −3,80 ; seuil 3,05) | 5,85 / 6,66 | **−0,81 ± 0,36** |

- **La garde n'est pas tenue** : slalom perd 0,81 palier, la limite annoncée était 0,75. C'est de peu (l'incertitude vaut 0,36), mais la règle
  était écrite avant les courses : elle s'applique telle quelle.
- **Slalom n'est donc pas un candidat.** Pas de vague de confirmation pour lui.
- Sa note F (palier − 4 E) ne monte pas : −0,30 ± 0,41. Ce qu'il gagne en ressemblance (4 × 0,13 = 0,52), il le perd en palier.
- L'écart E lu à l'arrêt (−0,13) est gonflé par l'arrêt tôt, comme le dit le résumé ; au premier point il valait −0,04.

## Les quatre autres bras

Tous arrêtés tôt, « rien de net » sur F : bord (96 graines, +0,09 ± 0,32), bord-slalom (48, +0,28 ± 0,75), suit (72, +0,24 ± 0,49),
fuir-vite (48, +0,02 ± 0,29). Aucun ne fait vivre plus longtemps de façon lisible (survie 119 s contre 119 s pour bord, 111 contre 111 pour
fuir-vite ; mesures secondaires, non corrigées).

## Ce que l'on en fait

Aucun des cinq gestes du banc d'étude du 28/11 ne passe la vague sur graines neuves. La vague dit la même chose que l'étude des pièces
(`ml/ecurie/etude/echelle-de-bots/pieces/` : le slalom coûte environ 28 pièces par minute) et que l'étude « avant le bord » (trois règles
abandonnées avant d'être codées) : ce qui sépare c0025 des joueurs n'est pas un geste d'évitement, c'est le débit de pièces. La vague 2 mesure
donc des réglages de débit, sur un critère de pièces par minute, avec une garde que le banc lit lui-même.

Les greffes de la sélection (`ml/evolution/config.json`) gardent `bordOn`, `slalomOn` et `suitOn` : une greffe ne coûte qu'un enfant par
génération, et la sélection juge sur d'autres pilotes que le témoin. « Rien de net » sur c0025 ne dit pas « ne fait rien » ailleurs.
