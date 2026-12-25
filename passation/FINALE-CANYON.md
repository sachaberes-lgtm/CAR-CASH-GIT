# LE CANYON SANS DÉFAUT, version ordinateur, 25/12/2026

Branche `claude/canyon-sans-defaut-aed9c1`, posée sur `finale-ordinateur` `232f9b562` (réunie avec la session du Mac, v1811). Déjà fusionné dans `finale-ordinateur` : tout, sauf la rivière de nuit (`707e00f7a`) et ce complément. Rien de poussé, `cashcar-v` inchangé.
Photos dans `passation/photos/finale-canyon/` : `parois-et-tunnel-avant-apres`, `murs-orange-avant-apres`, `mur-porte-g9-avant` et `-apres`, `riviere-nuit-avant-apres`, `bouches-g3`, `bouches-g9`, `oiseaux-g3-avant`.

## Les cinq défauts de Sacha

| Défaut | Ce que c'était | Ce qui le corrige maintenant | Interrupteur |
|---|---|---|---|
| La texture du tunnel n'est pas celle des parois | Le tube, le tunnel d'arrivée et sa façade avaient une couleur unie par facette | Ils portent la matière des parois. Tube : la forme et la matière du Mac. Tunnel d'arrivée et façade, à l'ordinateur : les nôtres | `cyvouroche`, `cyroche` |
| idem, plafonds tachés de vert | Les faces du plafond regardaient vers le haut : la roche y posait le maquis d'un sol | Faces remises à l'endroit (version du Mac) | `cyenvers` |
| Les parois grisonnent | Un lit gris-bleu de 15 à 26 m d'épaisseur, une ardoise qui suivait la hauteur de la caméra, une brume dès le premier mètre | Le lit devient un liseré de 7 m, l'ardoise reste à l'ombre, la brume vient avec la distance | `cygris` |
| Des oiseaux entrent dans les parois | Le vol des vautours ne lisait jamais la roche | Version du Mac (la nôtre, qui faisait la même chose, est retirée) | `cyvautours` |
| Le tunnel est transparent par endroits | Reproduit par la session du Mac, pas par moi (graines 1, 3, 6) : la bouche s'arrêtait à 70 m de l'axe, les parois commencent à 72 m, et l'on voyait le fond de la gorge entre les deux | Le front de roche du Mac | `cyvouroche` |
| La route traverse le tunnel | Reproduit par la session du Mac, pas par moi : la dalle, épaissie le 15/10, perçait le bas du tube, sans rien entre la route et le mur | La banquette de roche du Mac | `cyvouroche` |

## Ajouté par-dessus la réunion

- **Toute paroi raide est de la roche** (`?sans=cyraide`). Des murs entiers sortaient en aplat orange : le relief les disait « terre ». Ils retrouvent cannelures, facettes et ombre froide ; la forme ne bouge pas.
- **La roche se dessine après la route et le tube** (`?sans=cyordre`). Elle était calculée, puis recouverte.
- **La rivière, la nuit** (`?sans=cyeaunuit`, nouveau). Au fond de la gorge elle sortait en noir pur, comme un trou dans le sol (graines 5, 8, 12). Elle prend le bleu du ciel. Deux couleurs changées, aucun calcul en plus.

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
| Bouches, joint falaise / tunnel, arrivée, en photo : graines 1, 3, 6, 9 le matin ; 8, 7, 1 le soir, la nuit et sous l'orage | la falaise se prolonge dans la bouche |
| Trous, raccords, horizon : 116 photos, graines 2, 5, 8, 11, 12, matin, soir, nuit et orage | aucun trou, aucun joint ouvert, horizon fermé |
| Vautours, version réunie, 120 cercles de vol par graine, graines 3 et 8 | aucun dans la roche ; au plus près, 38 m et 10,6 m |
| Téléphone imité (écran tactile 844×390, `?tel=1`), graine 8, la nuit | la course part ; 108 programmes, aucun cassé ; les corrections de l'ordinateur sont éteintes |
| Interrupteurs dans le navigateur, version réunie : `cyordre`, `cyraide` | 184 et 139 programmes, aucun cassé |
| Vraie course de 24 s, graine 8 | un seul programme compilé en route ; deux blocages, 143 et 195 ms, cause non cherchée (processeur occupé par les autres programmes) |

## Pas reproduit par moi

- **Tunnel transparent** : ciel remplacé par du magenta, 15 graines, aucun trou. Je cherchais à l'intérieur des ouvrages ; le vide était à côté de la bouche. Après la réunion, bouches regardées une à une sur quatre graines : plus de vide.
- **La route traverse le tunnel** : 24 graines, la dalle ne perçait ni mur ni plafond ; je n'avais relevé que des recouvrements sous la route. Après la réunion : 0 m² de roche au-dessus du bitume sur quatre graines.

## Reste laid, non corrigé

- **Orage** : les coulées de l'averse sortent en traits bleu néon sur la roche, et la pluie tombe aussi dans les tunnels. L'orage n'est pas au tirage (`p:0`), il ne se joue que par l'adresse.
- **Nuit** : les liserés bleus des parois sont très vifs (graines 8 et 12). Leur couleur vient d'une demande de Sacha (« des éléments moins chauds ») : question de goût. Au téléphone, ces bandes restent larges, `cygris` ne vaut que pour l'ordinateur.
- Au-delà de 200 à 700 m, les parois au soleil sont assez unies.

## Pas vérifié

- Clignotement, roche grise, appels de dessin et triangles n'ont pas été remesurés sur la version réunie (navigateur rendu à 4 h 18). Avant elle : +1 appel et +1 000 à 2 000 triangles presque partout, sauf graine 24, s 8900 : +3,1 % de triangles, au-dessus des 3 % demandés, pas expliqué.
- Interrupteurs `cyenvers`, `cyvautours`, `cyvouroche` et `cyeaunuit` : pas ouverts un par un dans un navigateur. `cyroche`, `cygris`, `cylisse`, `cycoulee` et `cynunoir` l'ont été avant la réunion, pas après.
- Vautours : pas de photo « après », seulement la mesure.
- Le vrai passage de portail vers le canyon.
- Le canyon n'a pas de midi au tirage : la passe a été faite le matin à la place.

## Pour la session principale

- Bancs du téléphone : sur un écran d'ordinateur, `?tel=1` range le jeu dans un cadre, et la page autour n'a aucun crochet `dbg…`. Imiter un écran tactile (moins de 600 px de haut) pour l'éviter.
- `labo.cjs` photographie le canyon bâti autour de la route du menu : attendre `__ccCharge()`, ou prendre `outils/banc-routes/canyon-final/oeil.cjs`.
