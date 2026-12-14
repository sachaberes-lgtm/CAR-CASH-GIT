# CPU du Survivant à 8 (14/12/2026, session cpu-survivant, 40 min)

Banc : `outils/multi/banc-perf-multi.cjs --lent=4 --profil=1 --frise=26` (Chrome du Mac sans fenêtre et muet, 390×844, `?tel=1`, 7 bots, carte nuages,
CPU ralenti ×4 par `Emulation.setCPUThrottlingRate`). Le banc rend maintenant aussi le **temps TOTAL** des fonctions (`profil_total`), le **GC** (`gc_ms_s`)
et `dbgCpuSurv()`. Les 26 s mesurées sont la grille (avant GO) puis le début de course (après GO). Mesures dans `outils/multi/mesures/cpusurv-*.json` (non suivi).

## Le profil (avant, ×4)
- Script ≈ 760-880 ms/s pour 30-55 images/s : **≈ 18 ms de script par image à ×4**. GC : 2 à 3,4 ms/s (négligeable).
- **≈ 65 % du script est le dessin three.js côté CPU** (`renderer.render` 490-525 ms/s au total) : 200 appels de dessin, 553 k triangles,
  dont 66 appels pour les nuages de la map (36 `coton` instanciés + 30 `nuages v8`). Uniformes (`Cr.upload` 76 ms/s), `renderBufferDirect`, programmes.
- Temps PROPRE, les 10 plus chers : renderBufferDirect 51 · At (three) 43 · loop 36 · It 24 · update 22 · render 21 · updateMatrixWorld (three) 21 ·
  bindVertexArray 19 · M 15 · multiplyMatrices 15 ms/s. Côté jeu : nxfDessine (flamme du bouton nitro) 14, scene.updateMatrixWorld 13, MULTI.D.etiquettes 10, MULTI.D.image 7.
- Temps TOTAL (hors chaîne de rendu) : scene.updateMatrixWorld 43-62 · MULTI.D.image 40 · prebTick (pré-bâti de la piste d'en face) 40 ·
  chaîne des scene.onBeforeRender 38 (dont cielDeuxTemps 23) · nx3Tick 24 · pisteRoute 21 ms/s.
- Conclusion : le JS propre au Survivant est petit ; le poids est le NOMBRE d'objets dessinés et de matières (à voir avec `graphismes-plus` : moins
  d'appels de dessin, surtout les nuages). Le pré-bâti est du travail budgété qui doit se faire (le portail) : pas touché.

## Le changement (`?sans=cpusurv` = avant)
`code/rendu/scene-ciel.js` : LES REPÈRES QUI N'ONT PAS BOUGÉ. En course à plusieurs (MULTI.on), `Object3D.updateMatrixWorld` ne recompose ni ne remultiplie
la matrice d'un objet dont position, rotation, échelle, matrice locale, matrice monde et matrice monde du parent sont exactement celles de son dernier
calcul (58 nombres comparés, résultat au bit près). Écritures à la main, parent bougé, `force` : recalcul comme avant ; enfants à matrixAutoUpdate faux toujours forcés.
Hors multi : le code de three d'avant, inchangé.

## Avant / après (même banc, ×4, l'un après l'autre)
| | i/s | script ms/s | script ms/image | scene.updateMatrixWorld (total) | three updateMatrixWorld (total) | multiplyMatrices |
|---|---|---|---|---|---|---|
| avant (`sans=cpusurv`) | 42,1 | 757 | 18,0 | 62,5 ms/s | 57,6 | 17,7 |
| après | 43,9 | 772 | 17,6 | 56,1 ms/s | 21,8 | 11,8 |
- `dbgCpuSurv()` : 126 636 repères sautés pour 163 832 calculés (44 % sautés). Gain réel ≈ 6 ms/s à ×4 (≈ 0,15 ms par image) : **dans le bruit** du Mac partagé.
- 0 erreur de page dans les deux. Gardes : `garde-demarrage` OK, `garde-allege` OK.

## Pistes non faites (plus de gain)
- Moins d'appels de dessin des nuages en multi (66/200) et des matières distinctes : c'est là que sont les 65 %.
- 56 % des repères bougent encore à chaque image (caisses, roues, nuages qui défilent ?) : lister lesquels avec un compteur par nom.
- MULTI.D.image / D.etiquettes (départ) : 40 ms/s au total à ×4, surtout DOM et projections.

## Vague 2 — les appels de dessin des nuages (14/12, 40 min) : AUCUN changement du jeu, voici pourquoi
Demande : réduire les 66 appels des nuages (36 `coton` instanciés + 30 `nuages v8`) sans changer l'image, sous `?sans=nuagesmoins`, en solo et en Survivant.
Lecture du code (`maps/nuages-vitrail.js`, `cotonInit`, `cotonTick`, `updateClouds`) :
- **Le coton est déjà instancié et déjà trié au champ.** Un appel = un couple (gabarit × finesse) qui a au moins un nuage visible : 25 gabarits × 4 finesses,
  chacun avec SA géométrie (ébauche puis surface de l'ouvrier). `cotonTick` coupe déjà au cône de vue (sphère au rayon vrai + boîte serrée), à la brume (orage, Jade),
  trie du plus loin au plus près et rend invisible un lot vide. Les fusionner demanderait une seule géométrie pour plusieurs gabarits : en WebGL 1 / three r128
  (pas de multi-draw), une instance dessine toute la géométrie → ×25 sommets par nuage, ou une finesse unique → image changée. Rien d'exact à gagner.
- **Les nuages v8 (bancs de route, coussins, tours) : un maillage par nuage, géométrie sculptée unique**, déjà coupée au cône par three (sphère exacte).
  Chacun vit seul à chaque image : dérive x/z (`updateClouds`), matière qui change quand la caméra entre dedans (`CLOUD_MAT_IN8`), échelle quand il est défoncé,
  géométrie remplacée par l'ouvrier puis par son LOD (`nuLodDemande`), peau et vitrail en enfants, test « dedans » sur son groupe.
  Les souder en un lot = une géométrie commune + un indice de nuage par sommet + un tableau d'uniformes (décalage de dérive, échelle, « dedans ») injecté
  dans le programme `nuage8Solo`, la position locale gardée en attribut (le bruit de la ouate la lit à l'échelle du nuage), et refaire le lot à chaque
  arrivée de l'ouvrier / bascule de LOD. Plus la perte du tri au cône par nuage (tout le lot dessiné). **C'est un chantier de plusieurs heures** avec un vrai
  risque sur l'image (et le « dedans »), pas une passe de 40 min.
- « Trier » : three trie déjà les opaques par programme puis matière ; le coton partage UNE matière, les uniformes ne repartent qu'au changement de matière.
- « Hors champ » : déjà fait des deux côtés (voir plus haut).
Ce qui resterait de plus sûr pour la suite : (1) le lot v8 décrit ci-dessus, en commençant par les bancs de route LOINTAINS seulement (pas de « dedans » possible,
pas de LOD qui bouge) ; (2) mesurer d'abord combien des 30 v8 sont lointains (`dbgAppels` + un compte par distance) pour savoir si ça vaut le chantier.
Pas de montée de `sw.js` : aucun octet du jeu n'a changé dans cette vague.

## Vague 3 — le lot des nuages v8 lointains (14/12, 60 min) : MESURÉ, rien livré dans le jeu
Banc : `banc-perf-multi.cjs --lent=4 --frise=26 --appels=18` (Survivant, 7 bots, `?tel=1`, carte nuages), avec deux options neuves du banc :
`--sonde=f.js` (un script évalué à l'image des appels, rendu dans `res.sonde`) et `--chaque=f.js` (évalué chaque seconde). Le banc efface maintenant son
profil Chrome en sortant. Sondes : `dbgScene()` → chaque maillage `nuages v8` (champ, distance / rayon, LOD `u.lod`, échelle du groupe, matière, enfants).
**1. Le compte (image 18, après GO).** 18 nuages v8 dans la scène, **15 dans le champ, chacun avec sa PEAU** (enfant `nuSkinGeo`, renderOrder 1) :
les 30 appels = 15 corps + 15 peaux. **14 des 15 sont lointains et stables** (plus de 3 rayons de la caméra, échelle 1, matière solo, surface finie,
LOD léger à plus de 2× de son seuil de bascule) : 11 bancs de route, 3 coussins/tours. 1 seul est en LOD fin, de près.
**2. Le gain MAXIMAL (sans les souder : ces 14 nuages CACHÉS par le banc, `--chaque`).** Appels « nuages v8 » 30 → 2 (−28, triangles −60 k).
Script par image (×4) : avant GO 13,3 → 15,0 ms ; après GO 25,9 → 24,0 ms. **Écart dans le bruit du Mac partagé, dans les deux sens** :
supprimer complètement ces 28 appels ne se mesure pas. Ordre de grandeur attendu : ≈ 0,05 ms par appel à ×4 → ≈ 1,4 ms/image à ×4 (≈ 0,35 ms sans ralenti).
**3. Pourquoi l'image ne peut pas être la même avec un lot.** `nuage8Solo` est **transparente** (`transparent:true`, bords à alpha < 1 : la frange
`pow(fr,6)·0,45`, la vapeur qui s'effiloche, `uFondu`) et, contrairement au coton (`NUAGE8_INST` + trame : opaque en pratique), elle MÉLANGE.
three trie donc chaque nuage du plus loin au plus près, intercalé avec les lots de coton et les autres transparents. Un lot = un seul rang dans ce tri :
partout où la frange d'un nuage lointain recouvre un autre nuage (v8 ou coton), l'ordre de mélange change → pixels différents. S'y ajoutent le shader
(position locale du bouillonnement, taille de cellule de vapeur `length(modelMatrix[0])`, dérive x/z de chaque groupe à chaque image → attributs et
tableau d'uniformes à injecter) et la perte du tri au cône (les nuages hors champ seraient dessinés).
**Décision : rien dans le jeu** (pas de `?sans=nuagesmoins`, pas de v1751). Ni exact, ni mesurable même au gain maximal. Si un jour le CPU de l'iPhone
l'exige : commencer par la PEAU (15 appels, renderOrder 1) qui suit le même nuage, et mesurer sur le vrai téléphone, pas sur le Mac.

## Vague 4 — les feux transparents des rivales soudés (14/12, 45 min) : LIVRÉ, v1755, `?sans=vitressoudees` = avant
**Le recensement (départ, 7 rivales, sonde sur chaque pivot) a corrigé la piste 7 de l'audit** : il ne reste AUCUNE paire de pièces transparentes de même
matière dans une rivale (buildCar les a déjà soudées par matière, `fusGroupe`). Par caisse il reste : les deux verres des feux (MeshBasic ADDITIFS,
sans écriture de profondeur, renderOrder 4, couleurs a2b1bf et 990612, opacité 1, même repère dans la carrosserie), la lueur au sol (une carte,
renderOrder 2) et deux plaques (Phong 101014 + Basic e4e4ea : matières différentes, laissées). Pas de vitres teintées à part.
**Le changement** (`code/multi/multi-depart.js`, `vitresSouder`, appelé en fin de `D.souder`, une fois par modèle) : les additives d'une même pièce-mère,
au même repère, de matières qui ne diffèrent QUE par la couleur, deviennent UN maillage. La couleur de chaque matière passe dans ses couleurs de sommet
(produit arrondi en float32, celui du GPU), la matière soudée est blanche. Exact par construction : l'addition ne dépend pas de l'ordre, et la pièce
soudée a la position des deux d'avant (même rang dans le tri des transparents). Le LOD garde les lueurs à toute distance : **−1 appel par rivale sous 200 m**.
**Diff de pixels au même instant** (`dbgVitresEgal()`, `?dev=1` : la même image rendue avec la soudure puis avec les pièces d'avant ; fond, nuages et
décor cachés pour que rien d'autre ne bouge entre les deux) : vue du jeu 0 px ; gros plans à 6-7 m de la rivale la plus proche : de côté 0 px, de devant 0 px,
de derrière 1 px sur 329 160 (0,0003 %, écart 1/255) alors que la même image rendue deux fois sans rien changer diffère déjà de 2 px (bruit du rendu).
Captures : `passation/captures-vitres/{derriere,cote,devant}.jpg`.
**Appels au départ, peloton groupé, même instant** : vue du jeu 21 → 20, de côté sur la grille (5 rivales) 99 → 94, de derrière 28 → 27, de devant 17 → 16.
Gardes : `garde-allege` OK, `garde-demarrage` OK. Pas de mesure du script par image (−1 à −7 appels : sous le bruit du Mac, voir la vague 3).
**⚠ Correction des bancs.** Ce worktree n'a pas `serveur-multi/node_modules` (le module `ws`) : son serveur de salles ne démarre pas. En vague 3, le banc
sur `--port=8917` a parlé au serveur d'une AUTRE session (`opti-meute-solo`, même port) et donc mesuré SON jeu : les chiffres des nuages v8 de la vague 3
viennent de ce code-là (la conclusion sur la transparence, tirée du code de ce worktree, ne change pas). Corrigé : le banc refuse un port déjà pris ;
ici, lancer avec `NODE_PATH=/Users/sachaberes/cash-car/multi-mobile/serveur-multi/node_modules`. Les mesures de la vague 4 sont bien celles de ce worktree.
