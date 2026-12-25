# LE CANYON SANS DÉFAUT, version ordinateur, 25/12/2026

Branche `claude/canyon-sans-defaut-aed9c1`. Deux passes : la première est entière dans `finale-ordinateur` (v1812, `ca7a163b3`), la deuxième est posée par-dessus et reste à fusionner. Rien de poussé, `cashcar-v` inchangé.

# Deuxième passe (25/12, matin)

Photos dans `passation/photos-canyon/`.

## Ce qui change

| Quoi | Ce qu'on voit | Interrupteur | Photos |
|---|---|---|---|
| **PC lent : les parois du réglage MAX** | Un PC passé en ALLÉGÉ gardait l'ancien canyon : larges bandes bleues, murs en quadrillage, eau noire la nuit. Il reçoit les corrections de la première passe, sauf la roche des tunnels (`cyroche`), réservée au MAX | `?sans=cypc` | `pc-lent-avant`, `pc-lent-apres` |
| **La mine (graine 25)** | La poutre et les poteaux de l'entrée se battaient (hachures en dents de scie), et un rectangle plus clair se voyait au-dessus de la bouche | `?sans=cybouches` | `mine-portique-…`, `mine-facade-…` |
| **Moins de travail pour la carte graphique** | Rien : les morceaux du relief se dessinent du plus proche au plus lointain, la carte saute ce qui est caché | `?sans=cytri` | aucune |
| **La nuit aux bleus plus doux** (ALLUMÉE sur l'ordinateur depuis la v1815) | Les rubans bleu vif deviennent des veines mauve pâle. Choix de Sacha (« B »), 25/12 | `?sans=cynuitdouce` rend l'avant | `nuit-liseres-avant`, `nuit-liseres-apres` |

Pour comparer la nuit : `/jouer/?carte=canyon&meteo=nuit&pistegraine=8`, puis la même adresse avec `&sans=cynuitdouce` (l'avant).

Les deux photos du PC lent n'ont pas la même définition (843×474 puis 1231×692) : le jeu l'avait changée entre les deux prises.

## Mesuré

Tous les temps de ce compte rendu, dans les deux passes, sont ceux de la **puce Intel HD Graphics P530** de ce PC : sans réglage, les navigateurs de banc partent sur elle. La carte FirePro W4100 n'a pas été mesurée.

**`cytri`, temps de carte graphique au MAX** (graine 7, matin, 1920×1080, 9 tours alternés, médianes en ms par image) :

| s | 800 | 4600 | 9900 (tube) | 12600 | moyenne |
|---|---|---|---|---|---|
| avant | 32,6 | 29,9 | 29,1 | 41,1 | **33,2** |
| après | 31,7 | 29,1 | 29,2 | 31,4 | **30,3** |

Image identique au pixel près aux quatre endroits. En ALLÉGÉ, pas de gain mesurable (21,8 et 21,6 ms, mesures dispersées).

**`cypc` en ALLÉGÉ** : pas plus cher (22,8 ms avant, 21,8 après, même dispersion). C'est un gain d'image, pas de clignotement : à définition égale, en remettant à chaud l'ancien programme de la roche, la part de pixels qui clignotent ne bouge pas (‰, toute l'image) :

| | nuit g8 | matin g8 | soir g8 | matin g3 |
|---|---|---|---|---|
| avant | 1,65 | 1,82 | 1,73 | 1,32 |
| après | 1,59 | 1,91 | 1,79 | 1,24 |

**Ce qui cligne encore.** Roche seule : 0,8 à 1,3 ‰ au MAX (nuit, soir, midi), 0,5 à 1,1 ‰ en ALLÉGÉ. Sur les cartes du clignotement, à midi au MAX (4,8 ‰ pour toute l'image), les parois sont éteintes : restent le grain du bitume devant la voiture, les marques de la route qui défilent et la poussière. Le grain vient de `code/rendu/bitume-beton.js`, hors de mes fichiers.

## La revue de près

- **Regardé en photo**, matin, MAX, à l'approche, dessous et en sortie : la mine et la galerie (graine 25), l'arche (de loin seulement) et la galerie (32), les cheminées de fée (17), le pont et la galerie (24), et sur les quatre le tube et le tunnel d'arrivée. Défauts trouvés : les deux de la mine.
- **Faces confondues**, cherchées dans la géométrie de ces ouvrages (`outils/banc-routes/canyon-final/faces.cjs`, sans navigateur) : seule la mine en avait, 62 m² vus de la route. Il en reste six de 1,3 m², vues d'un point sur sept, invisibles en photo.
- **Objets qui apparaissent au bord de l'image** : 654 vues le long des pistes 9, 24, 25 et 32, avec puis sans le tri des objets hors champ. Aucune ne change (moins de 20 pixels d'écart).

## Essayé, pas gardé

- `cyeco`, ne lire que les textures utiles à la roche : image identique, mais aucun gain (33,2 et 33,1 ms au MAX, 21,8 des deux côtés en ALLÉGÉ). Retiré.
- Le plafond de la galerie de la graine 25 (s 9526) est tout bleu : le lit bleu tombe juste à sa hauteur. La variante essayée le rendait plus gris et plus sombre. Laissé tel quel.

## Vu, pas corrigé

En regardant vers l'arrière seulement : des corniches brunes étirées au-dessus d'une bouche (graine 25, s 12884) et des strates en escalier (graine 17, s 9324).

## Contrôles

| Contrôle | Résultat |
|---|---|
| `assembler.cjs --verifier`, `garde-allege.sh` | passent |
| Roche : programme du MAX comparé à la v1812 ; ALLÉGÉ avec `?sans=cypc` | identiques au caractère près |
| Téléphone et `?tel=1` : programme de la roche et réglages comparés à la v1812 | identiques |
| Fichier final chargé dans le vrai jeu, sans navigateur (`ml/reel/jeu-reel.js`), graine 25, la nuit : MAX, ALLÉGÉ, `?tel=1` | le canyon se bâtit, les bons réglages sont allumés |
| Programmes cassés dans le navigateur | aucun sur 137 au MAX, aucun sur 147 en ALLÉGÉ (compté juste avant le retrait de `cyeco`) |
| Route de la graine 25 comparée à la v1812, `verif-route-vierge.cjs` | identique au bit près ; 5/5 |

## Pas vérifié

- Un vrai PC lent : l'ALLÉGÉ est forcé par `?poste=2` sur cette machine. LÉGER et MINIMUM, qui reçoivent aussi `cypc`, n'ont pas été ouverts ; le programme de roche du MINIMUM a seulement été relu, ligne à ligne.
- Le MAX n'a pas été rouvert après le retrait de `cyeco` ; son programme de roche est celui de la v1812.
- Aucun téléphone ouvert dans cette passe. Il garde les anciennes bouches de la mine.
- Les adresses `?sans=cypc`, `?sans=cytri` et `?sans=cybouches` n'ont pas été ouvertes : `cypc` et `cytri` ont été comparés à chaud, la mine photographiée avant puis après la modification.
- Les gains de temps (`cytri` et `cyordre`) sur la FirePro W4100 ou une autre carte.
- Clignotement mesuré sur les graines 3 et 8 seulement.

# Première passe (rendue à 4 h 22)

Posée sur `finale-ordinateur` `232f9b562` (réunie avec la session du Mac, v1811), entièrement fusionnée.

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

Machine : puce Intel HD Graphics P530 (ce compte rendu disait FirePro W4100 : erreur corrigée le 25/12), 1920×1080, caméra du jeu, matin. « Avant » = le canyon du 24/12 au soir.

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
- **Nuit** (une version plus douce attend le choix de Sacha, voir la deuxième passe) : les liserés bleus des parois sont très vifs (graines 8 et 12). Leur couleur vient d'une demande de Sacha (« des éléments moins chauds ») : question de goût. Au téléphone, ces bandes restent larges, `cygris` ne vaut que pour l'ordinateur.
- Au-delà de 200 à 700 m, les parois au soleil sont assez unies.

## Pas vérifié

- Roche grise, appels de dessin et triangles n'ont pas été remesurés sur la version réunie (navigateur rendu à 4 h 18). Avant elle : +1 appel et +1 000 à 2 000 triangles presque partout, sauf graine 24, s 8900 : +3,1 % de triangles, au-dessus des 3 % demandés, pas expliqué.
- Interrupteurs `cyenvers`, `cyvautours`, `cyvouroche` et `cyeaunuit` : pas ouverts un par un dans un navigateur. `cyroche`, `cygris`, `cylisse`, `cycoulee` et `cynunoir` l'ont été avant la réunion, pas après.
- Vautours : pas de photo « après », seulement la mesure.
- Le vrai passage de portail vers le canyon.
- Le canyon n'a pas de midi au tirage : la passe a été faite le matin à la place.

## Pour la session principale

- Bancs du téléphone : sur un écran d'ordinateur, `?tel=1` range le jeu dans un cadre, et la page autour n'a aucun crochet `dbg…`. Imiter un écran tactile (moins de 600 px de haut) pour l'éviter.
- `labo.cjs` photographie le canyon bâti autour de la route du menu : attendre `__ccCharge()`, ou prendre `outils/banc-routes/canyon-final/oeil.cjs`.
