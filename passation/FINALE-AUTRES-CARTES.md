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
- **La brume d'orage** (`?sans=nuair`) : le ciel peint donnait à chaque temps la brume de son horizon, sauf à l'orage, oublié ; la route au loin sortait en ruban bleu vif. Elle se fond maintenant dans le ciel.
- **Le halo rond** (`?sans=halorond`), gardé : regardé midi, nuit et orage aux mêmes trois endroits, rien de cassé. Autour d'une bille claire posée dans la nuit, il pèse 2 à 4 niveaux sur 255, autant en diagonale que sur les axes.

## Espace
| Décor, 5 endroits | avant | après | route avant | route après |
|---|---|---|---|---|
| Terre | 0,05 ‰ | 0,05 ‰ | 2,54 | 1,77 |
| Mars | 0,05 ‰ | 0,05 ‰ | 1,88 | 1,93 |
| Saturne | 0,05 ‰ | 0,05 ‰ | 3,01 | 3,04 |

Le décor ne clignotait pas ; ce qui bouge encore (0,2 ‰ à s 3600), ce sont de petits débris qui tournent. Deux choses étaient laides :
- **Les côtes de la Terre en marches d'escalier** (`?sans=espcote`) : la toile fait 1024 × 512 et le globe plus de 1 200 pixels. Le globe relit la même peinture en courbe, avec un bord d'un pixel. La Terre peinte ne change pas (demande de Sacha du 13/11).
- **La route noire à l'ombre** (`?sans=espombre`) : dos au soleil, 80 à 99 % de ses pixels étaient noir pur. Elle reste sombre, bleu-violet, mais sa surface se lit. Valable aussi au téléphone (une valeur, aucun coût).

## Grottes
0,04 à 0,05 ‰ dans les cinq ambiances (torches, cristaux, magma, noir complet, glace) : rien ne clignotait. Ce qui était laid :
- **Des parois en grands triangles lisses** (`?sans=grograin`, ordinateur seulement) : une tuile de roche taillée, une lecture par pixel, éteinte avant 190 m.
- **Les filons d'or coupés au couteau** (`?sans=grofilons`) et **la roche mouillée en grands carrés pâles** (`?sans=gromouille`) : leurs zones étaient des cubes tirés au hasard ; elles ont maintenant des bords fondus.
- **Une marche de ton en travers des facettes** (`?sans=grostrate`) : elle tombe maintenant dans le joint sombre entre deux couches.
- Après : 0,03 ‰ (torches), 0,04 ‰ (glace). Appels 74, 47, 77, 106, 139 (avant 73, 46, 76, 111, 138) ; triangles à 0,3 % près.
