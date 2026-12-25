# NUAGES, VILLE, CRYPTO CITY, ESPACE, GROTTES : clignotement et finitions (24/12/2026, version ordinateur)

Branche `claude/cartes-peaufinees-e17a91`. Rien n'est poussé sur `main`, `sw.js` n'est pas touché.

**Comment c'est mesuré** : `outils/banc-clignote/qui.cjs decor`, graine 7, 1920 × 1080, poste au maximum. Un point « clignote » quand il monte puis redescend
(ou l'inverse) de plus de 10 niveaux sur trois images, la caméra avançant de 0,4 m par image. En ‰ de l'écran, décor seul (la route est comptée à part).
Les coûts (appels de dessin, triangles) sont relevés aux mêmes endroits. Les durées ne sont pas données : l'usine de bots occupe le processeur.

## Nuages
| | avant | après |
|---|---|---|
| Clignotement du décor, midi, 5 endroits | 1,09 ‰ | **0,05 ‰** |
| Flash noir d'une image (un nuage entier, jusqu'à 29 551 points) | 1,3 par seconde de jeu | **0 sur 574 images** |
| Sauts de finesse d'un nuage | 161 en 6,2 km | fondus |
| Appels de dessin, midi (s 300, 1200, 2400, 4000, 6000) | 144, 161, 147, 109, 60 | 107, 129, 122, 92, 55 |
| Triangles, midi | 855 k, 808 k, 687 k, 465 k, 253 k | 649 k, 647 k, 551 k, 343 k, 194 k |

- La plus grosse part de la baisse du clignotement et du coût vient du travail du Mac (coutures, brume), déjà fusionné : 0,17 ‰ avec lui seul ; le reste, de cette session et du lissage temporel.
- Nuit : 0,05 ‰ après (pas de mesure d'avant). Orage : 0,87 ‰, presque tout dans les traits de pluie ; les nuages eux-mêmes restent sous 0,26 ‰.
- **Le flash noir** (`?sans=nunoir`) : le sinus de la carte graphique descend un rien sous −1, `pow` d'un nombre négatif ne vaut rien, le nuage sort noir une image.
  `max(0., .5+.5*sin(x))` ne protège pas ; `.5001+.4999*sin(x)` oui. Détails et lignes à risque dans les autres fichiers : note partagée `POW-NEGATIF-TROUS-NOIRS.md`.
- **Les nuages lointains prennent la vraie couleur du ciel** derrière eux par tous les temps (`?sans=nuciel`) : plus de silhouettes bleues sur un ciel rose par orage.
- **Le changement de finesse se fait en fondu** (`?sans=nufondfin`).
- **Le halo rond** (`?sans=halorond`) : regardé midi, nuit, orage aux mêmes trois endroits.

## Espace
| Décor, 5 endroits | avant | après | route avant | route après |
|---|---|---|---|---|
| Terre | 0,05 ‰ | 0,05 ‰ | 2,54 | 1,77 |
| Mars | 0,05 ‰ | 0,05 ‰ | 1,88 | 1,93 |
| Saturne | 0,05 ‰ | 0,05 ‰ | 3,01 | 3,04 |

Le décor ne clignotait pas. Ce qui bouge encore (0,2 ‰ à s 3600) : de petits débris qui tournent.

## Grottes
0,04 à 0,05 ‰ dans les cinq ambiances (torches, cristaux, magma, noir complet, glace) : rien à corriger côté clignotement.
