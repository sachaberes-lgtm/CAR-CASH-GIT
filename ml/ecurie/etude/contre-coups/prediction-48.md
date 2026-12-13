# Les paris de la session principale pour les 48 graines (30/11/2026, 0 h 21, heure lue à l'horloge du Xeon)

Écrit avant la première des 84 courses manquantes, après avoir lu le compte rendu de l'agent et son essai sur 6 graines. La règle de jugement
est celle de l'agent, sans retouche : `prediction.md`, appliquée par `juger.js`. Ce fichier n'y ajoute que mes paris et la suite décidée
d'avance.

## Ce que je sais en pariant

- Sur 6 graines : travers − 2,0 point (`copie-15`) et − 0,9 (`copie-30`), rien de net ; coups contrés au journal + 7 et + 11 points, « a bougé ».
- Sur ces 6 graines le témoin glisse 9,7 % du temps, contre 11,9 % sur ses 48 : elles ne sont pas représentatives.
- Hier, la règle « prévoit » montrait − 22 % de morts à l'épreuve et rien du tout sur 48 graines.

## Mes paris

| pilote | travers | coups contrés au journal | palier moyen | verdict parié |
|---|---|---|---|---|
| `copie-15` | 11,0 % (témoin 11,9 %) | 29 % (témoin 24,9 %) | 7,0 (témoin 6,9) | travers « rien de net » (70 %), « réduit » (20 %), « augmente » (10 %) ; contrés « a bougé » (85 %) ; palier « ne compte pas » (90 %) |
| `copie-30` | 11,5 % | 32 % | 6,8 | travers « rien de net » (65 %), « réduit » (15 %), « augmente » (20 %) ; contrés « a bougé » (90 %) ; palier « ne compte pas » (90 %) |

Part des sorties par le bord mortelles (sans verdict, lue par `../delai-de-la-main/naturel/analyser-naturel.js` adapté) : inchangée, autour
de 10 % (témoin 43 sur 445).

## La suite, décidée avant

- Travers « LA RÈGLE RÉDUIT LE TRAVERS » pour un pilote : il passe à l'épreuve à palier imposé sur des graines neuves, avec sa propre
  prédiction. Ce n'est pas encore un bot plus fort.
- Sinon : la règle est écartée, comme « prévoit ». Les coups contrés qui montent sans que le travers baisse confirmeraient ce que dit la
  question 1 de l'agent : le contre-coup n'est pas le remède.
