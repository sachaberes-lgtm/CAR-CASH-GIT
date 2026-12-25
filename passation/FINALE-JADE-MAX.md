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

## Les chiffres
**Conditions** : ce PC, puce Intel HD P530, fenêtre 1536×730 à 125 % (image 1920×912), `poste=max`, Jade, piste graine 7, à 1 800 et 3 000 m du départ. L'ordinateur était chargé par d'autres bancs. Un point clignote quand sa clarté monte puis redescend (ou l'inverse) de plus de 10 niveaux sur 256 en trois images.

**La mesure d'avant se trompait de cible.** Elle regardait toujours le même pixel de l'écran : quand on avance, une arête fine qui passe devant ce pixel compte comme un clignotement. C'était les trois quarts du chiffre. La nouvelle mesure, « suivie », accompagne chaque point de la montagne d'une image à l'autre et ne garde que le vrai scintillement.

| Vrai scintillement (pour mille points de l'image) | 1 800 m avant → après | 3 000 m avant → après |
|---|---|---|
| Midi, 0,4 m par image | 1,55 → **0,50** | 1,87 à 2,11 → **0,46** |
| Coucher, 0,4 m par image | 1,21 → **0,53** | 1,79 → **0,50** |
| Nuit, 0,4 m par image | 1,09 → **0,67** | 1,58 → **0,46** |
| Orage, 0,4 m par image | 1,15 → **0,49** | 1,65 → **0,43** |

- Plus vite (1,1 m par image, midi) : 2,07 à 2,88 → **0,81** à 1 800 m. À 3 000 m, après : 0,95.
- L'ancienne mesure (pixel fixe, midi, 0,4 m) : 8,31 → **5,82** à 1 800 m, 13,19 → **10,45** à 3 000 m. Elle ne descendra pas à zéro : elle compte le mouvement.
- À midi, l'essentiel du gain vient de la forêt en trop : sans elle et avec l'ancien lissage, on est déjà à 0,88 et 0,63.
- L'image en mouvement est plus proche de l'image idéale : 1,76 % de points nettement faux avant, 0,96 % après (midi, 1 800 m, 1,1 m par image).
- **Ce que ça coûte en netteté** : le nouveau lissage adoucit le détail fin de 6 à 8 % à lui seul.

**Images par seconde : pas de perte, pas de gain net.** Images dessinées en alternance dans la même page, médiane de 28 : 177→173, 205→183, 186→196 ms au premier passage ; 136→134, 155→153, 100→99 ms au second. C'est dans le bruit. Ces temps sont hauts parce que la puce était partagée avec d'autres bancs : seul l'écart compte.

**Les autres cartes** (nouveau lissage seul, 1,1 m par image, 900 et 2 400 m) :
- Ville : 16,6 → 12,5 et 15,0 → 11,8. Ce qui reste est surtout tout près de la voiture (moins de 60 m), là où le changement n'agit presque pas.
- Nuages : 0,43 → 0,44 à 2 400 m, donc rien ne change.

## Ce qui a été contrôlé
- Vraie course sur Jade à midi, au maximum : 40 s, 2 400 m, aucune erreur du jeu ni de WebGL, pas de traînée derrière la voiture sur les vues prises.
- Même course avec le régime d'un PC modeste (`poste=2`) : 25 s, aucune erreur.
- Vues regardées à midi, au coucher, la nuit et sous l'orage : lianes, pins et cristaux sont à leur place.
- `assembler --verifier`, les gardes (allègement, charte, burn-out, démarrage), l'essai de l'app et `noms-orphelins` (aucun nom nouveau) : tout passe.
