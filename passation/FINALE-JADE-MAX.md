# Jade sur un PC au réglage maximum — 25/12/2026

Branche `claude/jade-max-57dea4`, partie de `finale-ordinateur` (v1812). Rien n'est poussé ni publié. `sw.js` n'a pas été touché.

## Ce qui n'allait pas
**Deux forêts étaient dessinées l'une sur l'autre, au réglage maximum seulement.** Le Mac et l'ordinateur avaient refait le feuillage le même jour. À la réunion des deux, la seconde passe du Mac est restée allumée et lisait la planche de l'ordinateur avec l'ancien découpage. Résultat : de gros paquets vert fluo et des cristaux à la place des lianes, posés par-dessus tout. Comme cette passe n'écrit pas sa profondeur, l'anti-clignotement la déplaçait comme si c'était du ciel : elle clignotait.
Un PC modeste ne dessinait pas cette passe. C'est pour cela qu'il ne clignotait presque plus, et le réglage maximum si.

## Ce qui a changé
| Changement | Fichier | Pour comparer |
|---|---|---|
| Une seule forêt au réglage maximum | `code/maps/jade-2.js` (`JADE_FEUIL`) | `?sans=jadeseule` |
| L'anti-clignotement fait la part de l'image d'avant plus grande, au-delà de 80 m, là où la géométrie prouve qu'on revoit le même point | `code/rendu/lissage-temporel.js` | `?sans=lissefoi` |
| Le haut des lianes est arrondi et feuillu, au lieu d'un rectangle coupé net quand elles pendent sur une paroi | `code/maps/jade-foret.js` | `?sans=jadetete` |

- Le deuxième changement agit sur toutes les cartes de l'ordinateur, PC modestes compris (en course).
- Le troisième agit sur tous les PC, modestes compris.
- Le téléphone ne change pas : il n'a ni ce lissage ni cette forêt, et garde son feuillage.
