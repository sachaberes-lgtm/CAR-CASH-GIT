# Zone « course » : rapport (26/12/2026, 16 h 35)
Copie `~/cash-car/bugs-ios/course`, branche `bugs-ios-course`, partie de la v1828 (`fd14ca23a`). Chasse écourtée à la demande de Sacha : les cinq conditions d'arrêt ne sont PAS toutes remplies.

## Bugs corrigés et committés (8)
| Gravité | Ce que voit le joueur | Cause | Preuve |
|---|---|---|---|
| B fort | 1re partie du jour, REJOUER, pub plein écran : l'écran de série reste devant et la course roule cachée | `chanceAttend()` ignorait la pub de REJOUER (`gameplay/seconde-chance.js`) | même essai : écran devant avant, rien devant après |
| B | Canyon : on vole à travers la falaise du tunnel d'arrivée | choc arrêté à ~58 m de haut (`maps/canyon-relief.js`) | points traversés : 239 sur 254 avant, 0 après ; un vrai saut traversait, il percute |
| B | Canyon : dans le tube et la salle du portail, la caisse explose contre une roche à 15 m ou plus | `murCote` tuait au bord de la route (`maps/murs-parois.js`, `canyon-voute.js`) | tube : 8 chocs sur 8 mortels avant, 0 après ; salle : 6 sur 6 avant, 0 après |
| B | Jade : une cascade reste suspendue quand son île s'effondre | l'île n'était pas protégée (`maps/jade-3.js`, `jade-alleluia.js`, `jade-avatar.js`) | 10 routes : 2 touchées avant, 0 après |
| B | Nitro vide sans réserve : faux 2e étage bleu | `moteur/boucle-1.js:223` | 4 sur 8 avant (60 et 30 i/s), 0 après |
| B | Quitter juste après le départ : nuages à moitié transparents à l'accueil | `gameplay/zones-caisses.js` | fondu 0,713 avant, 1 après |
| C | Son muet au retour d'une vraie pub | état « interrupted » ignoré (`seconde-chance.js`) | faux contexte audio, version corrigée seulement |
| C | Canyon : façade de la mine traversable | test jamais vrai (`maps/canyon-mine.js`) | calcul avant et après |

Commits :
- b6fb1c42d Canyon : plus d'explosion contre une paroi qui est à plus de 12 m
- d99512b99 Rapport d'étape de la zone course
- 8c610d149 Canyon : la façade de la mine est dure à côté de sa bouche
- 293229134 Son : la reprise après une vraie pub réveille aussi le son « interrupted » de l'iPhone
- 70befdc98 Jade : les îles qui portent une cascade ou une rivière ne s'effondrent plus
- 7b9b060e0 REJOUER après une pub : l'écran de série ne reste plus devant la course
- 3e6255e64 Nitro : plus de faux 2e étage bleu quand la jauge se vide sans réserve
- cf9d0b517 Canyon : la falaise percée par le tunnel d'arrivée est dure sur toute sa hauteur
- 28b92234c Nuages : l'accueil ne garde plus des nuages à moitié transparents quand on quitte juste après le départ

## Essais passés
- Avant les corrections : 24 couples map/météo (graine 1), 36 passages map vers map, 51 interruptions (pause, app cachée, recommencer, quitter, mourir), 48 photos, route par le calcul (5 graines, 90 routes de ville, 40 de canyon).
- Sur le code corrigé (sauf le choc du tube, committé juste après) : 16 couples (graine 3) puis 6 (graine 4 : trois Canyon, deux grottes, un Jade), aucun blocage ; 0 erreur sur les 6 derniers (le premier essai a été coupé avant son bilan). Vingt parties de suite : 0 erreur, mémoire et écouteurs qui se stabilisent. Argent et aura : 9 cas (mort, seconde chance, veille, app tuée, quitter), 0 écart. Atterrissages, nuages, 144 lâchers : 0 écart à 120 i/s, 1 à 30, 2 à 20 (cas au ras du bord). RECOMMENCER au pire moment, nuages : bon.
- Toute la zone a été lue.

## Pas fait
- Atterrissages, états au pire moment et RECOMMENCER sur les cinq autres maps ; à-coups de 200 à 1000 ms ; long essai au hasard ; 2e série de photos ; portails rejoués sur le code corrigé.
- Mémoire de la puce graphique sur vingt parties (défaut du banc, réparé, pas relancé).
- Les deux passes complètes de suite sans nouveau bug. Rien n'a tourné sur un vrai iPhone.

## Soupçons
- Avec une vraie réserve bleue, le 2e étage s'annonce 5 à 7 fois pour 4 pannes (même ordre avant la correction).
- Jade, route couchée : une pierre flottante basse pourrait couper le bord de la route (calcul seulement ; piste : hauteur 50 à 62 m dans l'app au lieu de 36 à 62, `jade-avatar.js`).
- Marge des parois du Canyon aux paliers 0 à 2 ; contacts route/roche de la grotte (3 sur 486) ; station et motel de la route 66 sans collision (C).
- Levés : ramassage à grande vitesse (défaut du banc : à leur vraie place, 14 pièces sur 14 sont prises à 900 km/h) ; pause refusée pendant l'explosion (voulu).
