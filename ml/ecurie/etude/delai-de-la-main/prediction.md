# La prédiction, écrite avant la première épreuve (29/11/2026, 20:37, heure lue à l'horloge du Xeon)

## Ce qui sera joué

Deux pilotes, chacun = le témoin c0025 (même texte, même main « clavier », profil identique : `sorties/fabriquer.txt`) + une seule règle du
cerveau, « viser depuis la place où sera la caisse » : la ligne envoyée à la main est décalée du glissement de côté prévu pendant TAU secondes
(`fabriquer.js`). `prevoit-20` : TAU = 0,2 s ; `prevoit-40` : TAU = 0,4 s.

L'épreuve à palier imposé, sans changement : `node ml/ecurie/etude/niveaux-par-palier/jouer.js --pilote ml/ecurie/etude/delai-de-la-main/pilotes/<p>.js
--dossier ../delai-de-la-main/essai/<p>-<a|b> --paliers <5,7|9,11> --de 0 --n 16 --etiquette <p>` : paliers 5, 7, 9, 11, graines 7 000 000 + 43 × i
(i = 0 à 15), les mêmes que le repère. 2 pilotes × 4 paliers × 16 graines = 128 épreuves, quatre à la fois (quatre dossiers).

## La règle (celle de `../niveaux-par-palier/champion-ryzen/prediction.md`)

- **Une seule mesure principale** : les morts et le temps roulé après l'horloge, paliers 5, 7, 9 et 11 mis ensemble, contre le repère c0025 qui
  n'est pas rejoué (44 morts en 50,6 minutes, 0,87 par minute, `../niveaux-par-palier/resultats.json`). Test exact à un côté (si les deux
  pilotes mouraient au même rythme, chaque mort tomberait chez le pilote essayé avec la probabilité q = son temps / les deux temps).
- **« net »** si p < 0,01 ; **« candidat »** si p < 0,05 et un rythme plus bas d'au moins 20 % (à confirmer sur des graines neuves par la
  session principale) ; sinon **« rien de net »**. Le même test dans l'autre sens dit si le pilote meurt nettement **plus**.
- Deux pilotes sont jugés contre le même repère : la chance qu'un des deux passe « candidat » par hasard est d'environ 10 %, pas 5 %.
- Avec 16 graines par palier (environ 50 minutes et 44 morts pour le repère), seul un rythme divisé par deux environ se voit.
- Le verdict est rendu par `juger.js` (relançable : `node ml/ecurie/etude/delai-de-la-main/juger.js`), qui lance aussi `analyser.js` sur
  les quatre dossiers.

## Mes paris

- `prevoit-20` : rythme 0,70 par minute (− 20 %), p ≈ 0,15 : **« rien de net »** (60 % de chances), « candidat » 25 %, « net » 10 %, pire 5 %.
- `prevoit-40` : la correction est forte (elle multiplie par 1,4 environ le poids du cap dans la loi de la main ; 1,2 pour TAU = 0,2 s) : rythme 0,75, avec un risque réel
  d'empirer par excès de correction : **« rien de net »** 60 %, « candidat » 20 %, « net » 5 %, nettement pire 15 %.
- Pourquoi si prudent : l'essai B des murs (`../murs-des-maps-fermees/`) a déjà montré qu'une consigne de ligne plus douce ne change pas le
  temps en travers ; et la question 1 dit que l'avantage de Sacha est surtout de survivre aux sorties dans les maps fermées, ce que cette règle
  ne vise qu'indirectement.
