# Le troisième pari : une main de robot pour l'expert (1/12/2026, 12 h 44)

Écrit et commité **avant** la première course de cet essai. Aucun jeton.

## Le second pari : rien de net

`prediction-2.md`. Sur les 15 grottes où les deux sont valides, `discipline-11` (ne plus viser l'orbe de vitesse, plafond à 1,1 fois la croisière)
fait 1,81 mort par minute contre 2,58 pour le champion : rapport 0,70, p = 0,21. La règle écrite demandait p ≤ 0,05 : **rien de net**. La moitié du
tri était flattée (1,12 contre 2,34) et l'autre moitié va dans l'autre sens (3,87 contre 2,83). `sans-orbe` seul : 1,71 contre 1,70. `plafond-13` et
`discipline-13` : 2,70 et 2,67 contre 1,70, plutôt pires. Trois essais de règles, aucun ne passe : 16 grottes ne voient qu'un très gros effet.

## L'idée

Tous les bots, l'expert compris, conduisent avec les limites d'une main humaine, tenues dans `ml/bot/doigts.js` (`HUMAIN`) : **une décision toutes
les 6 images** (10 par seconde) et **une touche tenue ou relâchée 4 images au moins** (67 ms). La « main de machine » de l'expert n'a pas de temps de
réaction, mais elle garde ces deux limites. À 440 m/s, une décision couvre 44 m ; à 1 000 m/s, 100 m. Les droites entre deux virages du S font 61 à
136 m.

Or Sacha a dit de l'expert, le 28/11 : il « peut avoir l'air robot », « le plus impressionnant possible ». Les limites humaines ne sont pas
demandées pour lui.

## Ce qui est essayé

Le texte du champion de la pépinière, **inchangé**, avec seulement une autre main, posée dans le processus de l'épreuve (`epreuve-trace.js --robot`),
sans toucher à aucun fichier de `ml/bot` :

| variante | une décision toutes les | une touche tenue ou relâchée au moins |
|---|---|---|
| `champion` | 6 images (0,1 s) | 4 images (67 ms) |
| `robot-3` | 3 images (0,05 s) | 2 images (33 ms) |
| `robot-1` | 1 image (0,017 s) | 1 image (17 ms) |

## La mesure

Les mêmes 16 grottes au palier 30, trois à la fois ; le champion y est joué (16 épreuves, 2,13 morts par minute, 28 s de vie, 427 m/s). Les deux
variantes jouent les 16 graines (pas de tri : elles ne sont que deux et la question est « est-ce que ça change l'ordre de grandeur »).
**« Passe »** pour une variante si p ≤ 0,025 (deux variantes, test exact) et au moins 30 % de morts par minute en moins ; « nuit » si pire avec
p ≤ 0,025 ; « rien de net » sinon.

## Ce que j'attends

`robot-1` : au moins deux fois moins de morts par minute. `robot-3` entre les deux. Ce qui me contredirait : le pilote a des réglages comptés en
décisions et non en secondes (il se dérègle quand il décide plus souvent) ; ou le dosage du volant de la main (une période de 12 images, quelle
que soit la cadence des décisions) reste le vrai frein.

## Ce que ça engage

Si ça passe, c'est une **décision de Sacha**, pas une retouche : l'expert aurait des réflexes de machine (60 décisions par seconde, des touches
d'une image). Ce serait une option de la sélection de l'expert seulement ; les bots à main humaine ne changent pas.
