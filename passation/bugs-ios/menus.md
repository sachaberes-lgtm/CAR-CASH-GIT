# Bugs iOS, zone MENUS (26/12/2026)

Branche `bugs-ios-menus`, partie de la v1828 (`fd14ca23a`). `index.html` et `sw.js` ne sont pas committés : à refaire à la réunion des branches.
Arrêt demandé par Sacha avant la fin (« dépêche-toi de finir ce que tu fais »). **La chasse n'est pas complète** : voir « Pas essayé ».

## Corrigé (18 bugs, 16 commits), le même essai échoue avant et passe après
| Gravité | Ce que voyait le joueur | Commit | Preuve |
|---|---|---|---|
| B | Le crissement du burn-out continuait au menu | `e331c801a` | son figé, puis à 0 |
| B | Des éclats de pixels partaient du coin haut gauche | `0fe3dc8f2` | départ en 0,0, puis aucun |
| B | La carte PERMIS OBTENU restait sur l'écran de fin | `4b82f0a2e` | affichée, puis cachée |
| B | Au ciel, la caisse touchée à deux doigts restait penchée | `ce67a46ae` | 36,8° neuf secondes après, puis 0° |
| C | Au garage, elle tournait toute seule après un pincement | `ce67a46ae` | -18,7°, puis la seule rotation du plateau |
| B | Inventaire : l'onglet PEINTURES montrait encore les caisses | `c850906b9` | onglet touché 60 ms après une caisse |
| B | Série du jour : CONTINUER et la vitrine coupés, petits écrans | `6fdc92762` | bas du bouton à 332-339 sur 320, puis 288-300 |
| B | Voiture gagnée, couché : titre et bouton hors de l'écran | `f623e4a69` | titre à -32 et bouton à 339 sur 320, puis 19 et 288 |
| B | Écran de mort couché : la courbe d'aura sortait de sa carte | `0ea466880` | 277 pour une carte finie à 221, puis 231 pour 235 |
| C | Même écran : texte du ×2 au ras du bord, MISSIONS sous 0 / 50 | `0ea466880` | 0 px de marge, puis 7 px au moins |
| B | DUEL FINAL invisible avec « Réduire les animations » | `d530b490f` | opacité 0, puis 1 |
| C | Auto-école couchée : les étapes couvraient la NITRO | `9a813abf5` | 474 pour une jauge finie à 499, puis 553 |
| C | Trois caisses gagnées d'un coup, une seule fête | `a879fd659` | 1 fête vue, puis 3 |
| C | « IL MANQUE € 0 » | `0eb5d0887` | 0, puis 1 |
| C | Boutique : pincer l'écran lançait le burn-out | `c7d97301b` | allumé, puis éteint |
| C | « 4000 S » sans espace dans deux missions | `4748025f1` | relu en français et en anglais |
| C | HOME du garage étroit à 320 de large | `7f79873f4` | 38 px, puis 42 |
| C | La caisse tapée au menu ne crachait que des billets | `d4eb44aed` | 62 formes jamais prêtes, puis 28 |

## Vérifié sans rien trouver
- Tout le code de la zone, lu en entier ; aucun bouton sans effet trouvé dans le code.
- 271 textes par langue (missions, voitures, objets, coffres, séries, sommes) : tous traduits, aucun `undefined`.
- Vraie app au simulateur (iPhone 17 Pro, debout, français) : accueil, réglages, achat, garage, inventaire, missions, 24 relevés, aucune erreur du jeu. Pas la boutique : l'essai a manqué son bouton.
- Prix d'Apple arrivés en retard : tous les écrans se mettent à jour.

## Soupçons, jamais provoqués
- Boutique : le défilé automatique ne serait pas annulé quand on choisit un article. Correction prête, non committée.
- Couché : boutons un peu petits (`#mvQ`, onglets de l'inventaire). RESTAURER MES ACHATS : petit et pâle.
- Voiture gagnée à 693x320 : la pastille de ligue couvre l'avant de la caisse.
- `mprTardes` (zone chargement) : avertissement sur les monuments du canyon, sans effet vu.

## Pas essayé, faute de temps
- Achats et gains touchés deux fois, solde juste ou insuffisant, coffres.
- Minuit, fuseaux, horloge changée ; changement de langue en direct.
- Premier lancement complet et reprise après une app fermée.
- Chaque bouton avec chaque geste ; essai au hasard.
- Toutes les tailles d'iPhone : seulement 390x844 en balayage, plus les petits écrans touchés par les corrections. Presque rien en anglais ni couché dans l'app.
- Les deux passes complètes sans trouvaille.

Les essais sont écrits et prêts. Certitude qu'il ne reste pas de bug visible dans cette zone : environ 55 %, une estimation, loin des 90 % demandés.
