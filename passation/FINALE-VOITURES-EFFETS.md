# VOITURES, ROUTE ET EFFETS SUR ORDINATEUR — 25/12/2026

Branche `claude/voitures-effets-29cf15`, partie de `ca7a163b3`. Rien n'est poussé ni publié. `sw.js` n'est pas touché.

## Ce qui change pour le joueur

| Sujet | Avant | Maintenant | Pour comparer |
|---|---|---|---|
| Bord de l'ombre qui grésille | la grille de l'ombre glissait de 0,18 à 0,28 point à chaque image | elle ne glisse plus (0) | `?sans=ombrecale` |
| Feux arrière de LA VETTE et du DRAGON D'OR | rouges mangés de noir, qui changent à chaque image | rouges pleins et propres | `?sans=facesnettes` |
| Traînées des feux | cœur aux bords flous | bords nets, même largeur | `?sans=rubansordi` |
| Flammes peintes du MASTODONTE, élargisseurs de LA ROTATIVE | deux pièces posées dans le même plan | écartées de 2 à 4 mm | pas d'interrupteur |
| Lueur des feux d'ATCHOUM, faisceaux des feux | un calcul pouvait rendre un pixel noir | calcul protégé, même image | pas d'interrupteur |
| Nitro | toutes les cases de cubes envoyées à la carte graphique | seulement les cubes vivants, même image | `?sans=plage` |

- L'ombre calée vaut pour tous les ordinateurs, pas pour l'app du téléphone.
- Les feux nets concernent huit voitures : COMÈTE, LE DÉFIEUR, LA VETTE, LE TRÔNE CENTRAL, LE DRAGON D'OR, LE MASTODONTE, LA BÊTE, LA PISTARDE. La différence se voit sur LA VETTE et LE DRAGON D'OR ; les autres sont identiques à l'œil.
- Pièces qui se battent, comptées par calcul sur les 49 voitures : 6 336 cm² sur 17 voitures avant, 1 486 cm² sur 12 après.

## Ce qui est écrit mais ÉTEINT

| Quoi | Pourquoi | Pour l'essayer |
|---|---|---|
| Ombre plus fine (2048 points au lieu de 1280) | à peine plus nette à l'image, et son coût n'est pas tranché | `?ombrefine=1` |
| Masque du SHIBA décalé de 3 mm | pas vu de face | `?essai=shiba` |
| Protection contre le pixel noir, cubes du portail | pas vue en images | `?essai=portail` |
| Protection contre le pixel noir, auras | pas vue en images | `?essai=auras` |

Les essais se cumulent : `?essai=portail,auras,shiba`.

## Le coût mesuré

FirePro W4100, réglage MAX, images avant et après alternées dans la même course. Le PC était très chargé.

| Mesure | Avant | Après | Écart, paire par paire |
|---|---|---|---|
| Ombre 2048 seule | 20,5 ms | 21,0 ms | +0,4 ms |
| Traînées seules | 18,5 ms | 18,3 ms | -0,3 ms, dans le bruit |
| Tout ensemble, ombre 2048 comprise, 1er passage | 34,3 ms | 34,3 ms | +0,6 ms |
| Tout ensemble, ombre 2048 comprise, 2e passage | 50,7 ms | 58,6 ms | **+6,4 ms** |

Le dernier chiffre contredit les autres et je n'ai pas pu refaire la mesure : les places de navigateur étaient prises. C'est pour cela que l'ombre 2048 est éteinte. **Le réglage final, sans elle, n'a pas été mesuré d'un bloc.** Ce qui reste allumé n'ajoute ni passe de rendu, ni programme, ni appel de dessin.

## Ce qui a été regardé

- Au réglage MAX, de jour (nuages) : dix voitures au sol, en nitro et en vol, dont huit aussi à l'atterrissage. Sept autres vues au sol seulement.
- De nuit (ville sous l'orage) : LA VETTE, ATCHOUM, LE LOUP, LE DRAGON D'OR.
- Sur PC modeste (`?poste=2`) : LA VETTE et LA BÊTE.
- Aucune erreur WebGL sur 1 500 images de course (25 s de jeu), ni sur 12 voitures essayées à la suite en nitro et en vol (réglage PC modeste).
- Aucun pixel noir isolé sur 180 images (ATCHOUM, LA VETTE, LE LOUP).

## Deux corrections essayées puis retirées

- L'ombre tenue jusqu'au sol à l'atterrissage : inutile. La voiture se pose dès 3 m et l'ombre ne sautait pas (mesuré).
- Le décalage des pièces sur toutes les voitures : il perçait le bord du toit en pointillés noirs (LA VETTE, COMÈTE) et cachait des feux (LE SPECTRE, LE TRÔNE CENTRAL, LE CHARGEUR 69). D'où la courte liste.

## Ce qui n'est pas vérifié

- **La toute dernière version n'a pas tourné dans un navigateur.** Après la fermeture, j'ai seulement éteint des réglages (retour au calcul d'avant) et retiré LE CHARGEUR 69 de la liste. Elle se charge en entier hors navigateur, avec les 49 voitures.
- Le clignotement n'a pas de chiffre avant/après : la mesure variait trop avec le décor. Seul le glissement de l'ombre est chiffré.
- Le PC, surchargé, a fait baisser la résolution du jeu tout seul (jusqu'à 1228×691) pour une partie des images, dont celles de nuit.
- Le ramassage des pièces se voit sur les images, mais n'a pas été étudié à part. Les lignes de route au loin non plus.
- 32 voitures n'ont pas été vues à l'écran. Le garage n'a pas été regardé, ni les cartes autres que les nuages et la ville. Rien n'a été essayé sur un téléphone.

## Ce qui reste

- D'abord, après la fusion : une course de contrôle au réglage MAX (feux de LA VETTE, console sans erreur), puis le coût du réglage final contre `?sans=ombrecale,rubansordi,facesnettes,plage`.
- Pièces qui se battent encore : LE SHIBA (464 cm²), LE CHARGEUR 69 (367), SQUALE (158), LE SPECTRE (118), puis huit voitures sous 100 cm².
- La traînée en vol des téléphones, plus discrète, n'est pas reprise sur ordinateur : elle efface presque la traînée. À Sacha de dire s'il la veut (`dbgRubans({vol:1,volFin:1,volCaisse:1})`).

## Contrôles et outils

- `node code/assembler.cjs --verifier` et `garde-allege.sh` passent.
- Outils dans `outils/banc-voitures-effets/` : `banc.cjs` (le navigateur de test), `planche.js` (images comparées), `cout.js` (coût), `faces.js` (pièces qui se battent), `clignote.js` (clignotement, peu fiable en course), `sans-navigateur.cjs` (charge tout le jeu sans navigateur).
