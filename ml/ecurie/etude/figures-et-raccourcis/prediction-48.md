# Mes paris pour les 48 graines (session principale, 30/11/2026, 4 h 03, avant de lancer la première course)

Les 48 graines : 6 000 000 + 37 × i, i = 0 à 47, courses naturelles, sans jeton, par `lancer.js`. Les pilotes `ennui` et `flow` sont jugés
**tels que l'agent les a écrits**, avec **sa** règle (`prediction.md`, 3 h 54) appliquée sans retouche par `juger.js`. Je n'ajoute aucun test.

Ce que j'ai relu avant de parier : la règle (`regle-ajout.txt`), le fabricant (aucune ligne du témoin retirée, même profil de main), le détail
de l'essai (`sorties/essai-detail.txt`). Une réserve sur `ennui` : sur la graine 6 000 000 il part pour un vol annoncé de 3,6 s au plus, vole
5 s et meurt jauge d'air vide. Je le fais juger quand même tel quel : c'est le pilote de la prédiction. Un pilote corrigé aurait sa propre
prédiction.

| moyenne par course, 48 graines | témoin (attendu par l'agent) | `ennui` : l'agent | `ennui` : moi | `flow` : l'agent | `flow` : moi |
|---|---|---|---|---|---|
| raccourcis par minute | 0,70 | 0,75 | 0,65 | 0,85 | 0,75 |
| figures payées par minute | 1,76 | 2,3 | 1,9 | 2,6 | 2,2 |
| palier moyen | 6,9 | 6,6 | 5,9 | 6,3 | 7,0 |
| morts en vol par minute | 0,90 | 1,0 | 1,2 | 1,1 | 0,95 |

- **`ennui`** : « rien de net » à 60 %, « coûte du palier » à 20 %, « passe » à 20 %. Raison : ses trois courses changées de l'essai sont plus
  courtes, et un vol voulu qui dure plus que prévu tue dans l'espace.
- **`flow`** : « passe » à 40 %, « rien de net » à 55 %, « coûte du palier » à 5 %. Raison : ses deux courses changées de l'essai montent de
  2 figures payées par minute, mais deux courses sur six ne se répètent pas telles quelles ; j'attends + 0,45 figure payée par minute, à la
  limite de ce que 48 graines distinguent.
- Part des courses identiques au témoin (au bit près) : la moitié pour `ennui`, 40 % pour `flow`.

**La suite, décidée avant** :
- un pilote qui « passe » : je le montre à Sacha en vidéo, à côté du témoin sur la même graine, et il passe à l'épreuve à palier imposé avant
  de servir de départ à quoi que ce soit ;
- « rien de net » pour `flow` avec des figures en hausse : je regarde ce qui limite la règle (elle ne joue qu'aux nuages et dans l'espace) et
  j'écris une seconde version avec sa prédiction, sans jeton ;
- `ennui` : dans tous les cas je cherche d'où vient le vol de 5 s avant d'en écrire une seconde version.
