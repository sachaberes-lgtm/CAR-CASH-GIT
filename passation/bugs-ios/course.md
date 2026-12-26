# Zone « course » : rapport d'étape (26/12/2026, 14 h 55) — CHASSE PAS TERMINÉE
Arrêtée par la limite d'usage. Copie `~/cash-car/bugs-ios/course`, branche `bugs-ios-course`, partie de la v1828 (`fd14ca23a`).

## Bugs corrigés et committés
| Gravité | Ce que voit le joueur | Cause | Preuve |
|---|---|---|---|
| B fort | 1re partie du jour, REJOUER, pub plein écran : l'écran de série reste devant et la course roule cachée | `chanceAttend()` ignorait la pub de REJOUER (`gameplay/seconde-chance.js`) | même essai : écran devant avant, rien devant après |
| B | Canyon : on vole à travers la falaise du tunnel d'arrivée | choc arrêté à ~58 m de haut (`maps/canyon-relief.js`) | points traversés : 239 sur 254 avant, 0 après ; un vrai saut traversait, il percute |
| B | Jade : une cascade reste suspendue quand son île s'effondre | l'île n'était pas protégée (`maps/jade-3.js`, `jade-alleluia.js`, `jade-avatar.js`) | 10 routes : 2 touchées avant, 0 après |
| B | Nitro vide sans réserve : faux 2e étage bleu | `moteur/boucle-1.js:223` | 4 sur 8 avant (60 et 30 i/s), 0 après |
| B | Quitter juste après le départ : nuages à moitié transparents à l'accueil | `gameplay/zones-caisses.js` | fondu 0,713 avant, 1 après |
| C | Son muet au retour d'une vraie pub | état « interrupted » ignoré (`seconde-chance.js`) | faux contexte audio, version corrigée seulement |
| C | Canyon : façade de la mine traversable | test jamais vrai (`maps/canyon-mine.js`) | calcul avant et après |

Commits :
8c610d149 Canyon : la façade de la mine est dure à côté de sa bouche
293229134 Son : la reprise après une vraie pub réveille aussi le son « interrupted » de l'iPhone
70befdc98 Jade : les îles qui portent une cascade ou une rivière ne s'effondrent plus
7b9b060e0 REJOUER après une pub : l'écran de série ne reste plus devant la course
3e6255e64 Nitro : plus de faux 2e étage bleu quand la jauge se vide sans réserve
cf9d0b517 Canyon : la falaise percée par le tunnel d'arrivée est dure sur toute sa hauteur
28b92234c Nuages : l'accueil ne garde plus des nuages à moitié transparents quand on quitte juste après le départ

## Écrit dans la copie, PAS committé (pas de preuve)
- `maps/murs-parois.js` + `canyon-voute.js` (`cyMurLoin`) : plus d'explosion contre une paroi dessinée à plus de 10 m (tube et salle du portail). Banc prêt : `salle.cjs`.
- `maps/jade-avatar.js` : pierres flottantes relevées, dans l'app seulement (elles coupent le bord de la route couchée, d'après un calcul).

## Essais passés
24 couples map/météo (graine 1) et une partie de la graine 2 ; 36 passages map vers map ; 51 interruptions (pause, app cachée, recommencer, quitter, mourir) sans blocage ni erreur ; 48 photos regardées ; route par le calcul (5 graines, 90 routes de ville, 40 de canyon). Toute la zone a été lue.

## Pas fait
- Essais écrits mais jamais lancés : atterrissages à 20/30/60/120 i/s, ramassage, argent, vingt parties de suite, à-coups, hasard, états au pire moment, 2e série d'images.
- Après les corrections, pas de nouvelle passe : ni les 24 maps ni les portails n'ont été rejoués sur le code corrigé.
- Les deux passes complètes sans nouveau bug : zéro sur deux. Rien n'a tourné sur un vrai iPhone.

## Soupçons
- Avec une vraie réserve bleue, le 2e étage s'annonce 5 à 7 fois pour 4 pannes (même ordre avant la correction) : à regarder.
- Ramassage un peu plus étroit à grande vitesse (`ramassage.js:28`) ; marge des parois du Canyon aux paliers 0 à 2 ; contacts route/roche de la grotte (3 sur 486) ; station et motel de la route 66 sans collision (C).
