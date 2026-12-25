# LE CANYON SANS DÉFAUT, version ordinateur, 25/12/2026

Branche `claude/canyon-sans-defaut-aed9c1`, posée sur `finale-ordinateur` `cad575a6f` (réunie avec la session du Mac). Rien de poussé, `cashcar-v` inchangé.
Photos : `passation/photos/finale-canyon/`.

## Les cinq défauts de Sacha

| Défaut | Ce que c'était | Ce qui le corrige maintenant | Interrupteur |
|---|---|---|---|
| La texture du tunnel n'est pas celle des parois | Le tube, le tunnel d'arrivée et sa façade avaient une couleur unie par facette | Ils portent la matière des parois. Tube : la forme et la matière du Mac. Tunnel d'arrivée et façade, à l'ordinateur : les nôtres | `cyvouroche`, `cyroche` |
| idem, plafonds tachés de vert | Les faces du plafond regardaient vers le haut : la roche y posait le maquis d'un sol | Faces remises à l'endroit (version du Mac) | `cyenvers` |
| Les parois grisonnent | Un lit gris-bleu de 15 à 26 m d'épaisseur, une ardoise qui suivait la hauteur de la caméra, une brume dès le premier mètre | Le lit devient un liseré de 7 m, l'ardoise reste à l'ombre, la brume vient avec la distance | `cygris` |
| Des oiseaux entrent dans les parois | Le vol des vautours ne lisait jamais la roche | Version du Mac (la nôtre, qui faisait la même chose, est retirée) | `cyvautours` |
| Le tunnel est transparent par endroits | **Pas reproduit** | Rien n'a été corrigé à l'aveugle | |
| La route traverse le tunnel | **Pas reproduit** | Rien n'a été corrigé à l'aveugle | |

## Ajouté par-dessus la réunion

- **Toute paroi raide est de la roche** (`?sans=cyraide`). Des murs entiers sortaient en aplat orange : le relief les disait « terre ». Ils retrouvent cannelures, facettes et ombre froide ; la forme ne bouge pas.
- **La roche se dessine après la route et le tube** (`?sans=cyordre`). Elle était calculée, puis recouverte.

Venu de cette branche et déjà dans la réunion : cases de roche fondues, sans quadrillage (`cylisse`), coulées de l'averse verticales (`cycoulee`), puissances bornées (`cynunoir`).

## Mesuré

Machine : carte FirePro W4100, 1920×1080, caméra du jeu, matin. « Avant » = le canyon du 24/12 au soir.

**Temps de carte graphique, `cyordre` coupé puis remis** (graine 7, version réunie, 9 tours alternés, médianes en ms par image) :

| s | 800 | 2600 | 4600 | 9000 | 9900 (tube) | 10500 (tube) | 12600 | 14250 (arrivée) | moyenne |
|---|---|---|---|---|---|---|---|---|---|
| avant | 38,5 | 38,8 | 39,4 | 39,5 | 52,6 | 52,7 | 49,6 | 47,8 | **44,9** |
| après | 31,0 | 30,5 | 30,0 | 31,3 | 29,1 | 28,2 | 40,7 | 28,2 | **31,1** |

L'image ne change pas : identique sur 7 abscisses de 9, 1 et 30 pixels sur 2 millions aux deux autres.

**Clignotement de la roche** (pour mille de pixels qui montent puis redescendent sur trois images de suite, 6 abscisses par graine ; entre parenthèses, toute l'image). Mesuré sur `d38521652`, avant la réunion et sans le lissage temporel :

| graine | 3 | 7 | 8 | 9 |
|---|---|---|---|---|
| avant | 6,25 (12,0) | 3,64 (7,3) | 5,15 (10,5) | 3,38 (8,0) |
| après | **0,86** (8,9) | **0,85** (4,0) | **1,13** (8,3) | **0,55** (6,4) |

Ce qui reste vient surtout du grain du bitume (`code/rendu/bitume-beton.js`, hors de cette tâche).

**Roche grise** (part des pixels de roche presque sans couleur, 10 à 16 vues par graine, même version `d38521652`) : graine 4 : 30,4 → 2,2 % · 6 : 22,6 → 1,8 % · 7 : 11,5 → 2,4 % · 8 : 34,0 → 3,9 % · 12 : 26,5 → 3,2 %.

**Murs orange** (graine 9, 12 vues) : 18,4 % des parois raides étaient dites « terre », 87 % sous la porte (s 7120). Clignotement de la roche avant → après `cyraide`, avec le lissage : dix abscisses sur onze à ±0,6 ; s 4200 monte de 0,95 à 2,7 (un pli vu par la tranche).

## Contrôles

| Contrôle | Résultat |
|---|---|
| `assembler.cjs --verifier`, `garde-allege.sh` | passent |
| Téléphone : programme de la roche comparé à la réunion (`avant-identique.cjs cad575a6f cyraide`) | identique au caractère près |
| Route : graines 1 à 6 comparées à celles d'avant la nuit (`route-identique.cjs`) ; `verif-route-vierge.cjs` | identiques au bit près ; 5/5 |
| Roche au-dessus du bitume, version réunie, graines 1, 3, 6, 9 | 0 m² sur environ 341 000 m² par graine |
| Tube et tunnel d'arrivée fermés, ciel remplacé par du magenta, version réunie, graines 3, 6, 9 | fermés ; graine 3, arrivée (s 13816) : 3 vues vers l'arrière laissent voir 0,5 % de ciel, pas examinées |
| Bouches, joint falaise / tunnel, arrivée, en photo, graines 1, 3, 6, 9, le matin | la falaise se prolonge dans la bouche |

## Pas reproduit

- **Tunnel transparent** : 15 graines avant la réunion, 3 après, aucun trou. Ce qui pouvait passer pour un trou : la dalle vert sombre et unie au-dessus de l'arche d'arrivée, partie avec `cyroche`, et le vide de part et d'autre de la bouche, que le front de roche du Mac ferme.
- **La route traverse le tunnel** : 24 graines avant la réunion, 4 après. Il ne reste que de petits recouvrements sous la route, invisibles.

## Pas vérifié

- Le téléphone (`?tel=1`) et les interrupteurs un par un, dans un navigateur, sur la version réunie.
- Soir, nuit et orage n'ont pas été revus sur la version réunie. (Le canyon n'a pas de midi au tirage : matin, soir et nuit ; l'orage ne se joue que par l'adresse.)
- Clignotement, roche grise, appels de dessin et triangles n'ont pas été remesurés sur la version réunie. Avant elle : +1 appel et +1 000 à 2 000 triangles presque partout, sauf graine 24, s 8900 : +3,1 % de triangles, au-dessus des 3 % demandés, pas expliqué.
- Le vrai passage de portail vers le canyon.
- Reste visible : au-delà de 200 à 700 m, les parois au soleil sont assez unies.

## Pour la session principale

- `code/moteur/piste-prebati.js:288` n'échange pas `CY.gab` (la place des tubes, ponts et portes) entre la piste d'avance et la vivante. Effet non prouvé, fichier hors de cette tâche.
- `labo.cjs` photographie le canyon bâti autour de la route du menu : attendre `__ccCharge()`, ou prendre `outils/banc-routes/canyon-final/oeil.cjs`.
