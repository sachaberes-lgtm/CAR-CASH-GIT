# La main décomposée : le dépouillement

Les 48 graines sont complètes : les règles de `prediction.md` s'appliquent.

Écrit par `analyser.js` (aucun chiffre tapé à la main), le 2026-11-29 à 03:17 UTC. Courses jouées : temoin 48, machine 48, main-lente 48, reaction-0 48, reaction-50 48, sans-suivi 48, sans-coups 48, nitro-tenue 48, machine-reaction 48.

## 1. Les pilotes, sur les mêmes graines

| pilote | palier moyen | palier médian | survie médiane | courses au palier 30 |
|---|---|---|---|---|
| `machine` | 22,31 | 25 | 310,9 s | 17 sur 48 |
| `reaction-0` | 10,17 | 10 | 169,6 s | 0 sur 48 |
| `reaction-50` | 9,69 | 9 | 150,1 s | 0 sur 48 |
| `temoin` | 6,9 | 6 | 100,4 s | 0 sur 48 |
| `main-lente` | 4,9 | 5 | 83,3 s | 0 sur 48 |
| `sans-suivi` | 7,46 | 7 | 132,1 s | 0 sur 48 |
| `sans-coups` | 10,79 | 9 | 145,6 s | 0 sur 48 |
| `nitro-tenue` | 6,52 | 6,5 | 110,7 s | 0 sur 48 |
| `machine-reaction` | 8,88 | 7 | 113,8 s | 0 sur 48 |

Repère : machine − témoin = **+ 15,42 paliers** [11,81 ; 18,75] sur ces graines.

## 2. Un seul réglage changé à la fois

« Différence » = le pilote moins son pilote de comparaison, mêmes graines ; entre crochets l'intervalle à 99 % (2000 tirages des graines). « Compte » = l'intervalle ne contient pas zéro et la différence vaut au moins 1,5 palier.

| pilote | comparé à | différence de palier | différence de survie médiane | compte ? | mon pari | pari tenu ? | courses identiques |
|---|---|---|---|---|---|---|---|
| `reaction-0` | temoin | + 3,27 [1,35 ; 5,33] | + 69,2 s [16 ; 121,1] | **oui** | + 3 à + 8 | oui | 0 sur 48 |
| `reaction-50` | temoin | + 2,79 [0,56 ; 4,9] | + 49,7 s [−17,9 ; 108,6] | **oui** | + 1 à + 4 | oui | 0 sur 48 |
| `sans-suivi` | temoin | + 0,56 [−1,52 ; 2,58] | + 31,7 s [−24,8 ; 85,6] | non | − 1 à + 2 | oui | 0 sur 48 |
| `sans-coups` | temoin | + 3,9 [1,46 ; 6,21] | + 45,2 s [−5,9 ; 99,7] | **oui** | 0 à + 3 | **non** | 0 sur 48 |
| `nitro-tenue` | temoin | − 0,38 [−1,81 ; 1,1] | + 10,3 s [−35,5 ; 48,5] | non | − 1 à + 1 | oui | 0 sur 48 |
| `machine-reaction` | machine | − 13,44 [−16,94 ; −9,71] | − 197,1 s [−241,1 ; −140,4] | **oui** | − 14 à − 8 | oui | 0 sur 48 |

## 3. La réaction

- (i) `reaction-0` − témoin = + 3,27 ; la moitié de machine − témoin = 7,71 : pas atteinte.
- (ii) machine − `machine-reaction` = + 13,44 : atteinte.
- **Lecture** : « la réaction compte, sans tout expliquer » ; le réglage seul dont la différence est la plus grande : `sans-coups` (+ 3,9).
- La somme des cinq effets isolés (contre le témoin) : + 10,14 paliers, pour + 15,42 avec la main machine entière (l'addition n'était pas exigée).

## 4. L'ordre des doses de réaction

| dose | `reaction-0` | `reaction-50` | `temoin` | `main-lente` |
|---|---|---|---|---|
| réaction au volant | 0 ms | 100 ms | 200 ms | 300 ms |
| palier moyen | 10,17 | 9,69 | 6,9 | 4,9 |

- Le palier moyen descend à chaque dose : oui.
- Test de tendance de Page, par permutation dans chaque graine (20000 tirages) : L = 1300,5 (attendu sans effet : 1200), p = 0,00005 ; seuil 1 % : passé.
- **Lecture** (les deux sont exigés) : l'ordre est tenu, la réaction se comporte comme une molette de niveau **sur ce cerveau**.

## 5. Ce que ce rapport ne dit pas

- Aucun de ces pilotes n'est candidat pour les bots qui doivent avoir l'air humain quand sa main est plus rapide qu'un joueur (règle de Sacha du 25/11) : `reaction-0` et `reaction-50` sont des sondes.
- Le juge n'a pas été lancé : rien sur la ressemblance.
- Un seul cerveau (c0025), réglé avec la main clavier : un autre cerveau pourrait répondre autrement.
