# Audit perf du SURVIVANT au téléphone : ce qui coûte à chaque image (13/12/2026)

Audit **en lecture seule** sur la branche `optimisation-ultime` (main v1739 intégrée). Aucun fichier du jeu n'a été modifié et rien n'a été mesuré : ni Chrome ni l'iPhone.
Les gains sont **estimés** à partir de la lecture du code et des mesures déjà notées (`passation/MULTI-OPTI-MOBILE.md`, `OPTI-DESSIN-MULTI.md`, `MULTI-TEL-FLUIDE.md`) :
- iPhone en multi : 70 à 160 appels de dessin par image ;
- une caisse rivale soudée : ~11 à 13 appels de près, ~9 à 11 au-delà de 72 m (règle LOD actuelle, qui garde les lueurs) ;
- l'ombre des 7 autres : 13 à 22 appels.

Sur iPhone (WebKit, ANGLE → Metal), c'est le **nombre d'appels** qui coûte au processeur. Les rivales en font environ la moitié.

Ce qui est déjà fait et ne revient pas ici :
- caisses soudées par matière, flammes instanciées, ombres en mandataires MOBA ;
- LOD des « miettes » au-delà de 72 m, éliminé sorti de la scène ;
- `MULTI.image` au rythme de `loop`, mètres des étiquettes 5×/s, HUD léger (`html.muLeger`) ;
- `calerHud` et `calerCarte` 1×/s, styles écrits seulement s'ils changent.

Vérifié et **non retenu** (sans coût notable) :
- les sons des rivales : `vers()` n'écrit un AudioParam que si l'écart dépasse 2 % (`multi-sons.js:177`), et 2 voix au plus sur ALLEGE ;
- le réseau : un seul message `etats` par tour du serveur pour toute la salle ;
- `E.hud` : 4×/s, `innerHTML` seulement si la clé change ;
- les chocs (`C.contacts`) : un `frameAt` et 7 produits scalaires ;
- les bulles d'émotes (retirées) ;
- `#muVign` : passé à l'opacité sous `muLeger` ;
- `#mpfBord` : il anime l'opacité (`pwrPuls`), une animation composée.

---

## Les pistes, de la plus rentable à la moins rentable

### 1. Un vrai LOD lointain : la caisse entière en UN maillage au-delà de ~100 m
- **Où** : `code/multi/multi-depart.js:231-252` (`LOD`, `lodPrepare`, `lodImage`), modèle bâti dans `D.vraie` (`:202`, après `D.souder`).
- **Ce qui coûte** :
  - au loin, une rivale garde 9 à 11 appels : les soudures par matière (une par famille `lp`), les vitres et feux transparents, les plaques et ses lueurs ;
  - sur une route droite, 3 à 5 rivales sont souvent devant, loin, et dans le champ ;
  - chacune fait alors 25 à 40 px de long, et ses matières distinctes changent l'état du GPU entre chaque appel.
- **Correction** : voir « Faisabilité du LOD » plus bas. En bref :
  - **un seul maillage** par modèle, à couleurs de sommet cuites ;
  - **une seule matière partagée** par toutes les rivales lointaines ;
  - bascule par `layers.mask`, le même mécanisme que le LOD actuel, avec un écart pour ne pas clignoter (entrée à 100 m, retour sous 88 m) ;
  - sous `ALLEGE` seulement. Interrupteur : `?sans=lodloin`.
- **Gain estimé** : ~8 appels par rivale lointaine en vue, soit **25 à 40 appels par image** (15 à 25 % de l'image multi). C'est le plus gros levier restant.
- **Risque** :
  - moyen : teinte au loin, saut à la bascule ;
  - mémoire : +1 géométrie par modèle (≤ 12 modèles gardés), environ 0,3 à 0,6 Mo chacune ;
  - le programme à précompiler.
- **Grosse tâche (Fable)**.

### 2. Très loin (au-delà de ~220 m) : plus rien au GPU, le point de couleur suffit
- **Où** : `code/multi/multi-depart.js:246` (`lodImage`) ; le point DOM est posé dans `D.etiquettes` (`:858-866`).
- **Ce qui coûte** : une rivale à 220 m ou plus fait moins de 10 px. Elle garde pourtant ses lueurs additives (lueur au sol, halos, flammes) et, aujourd'hui, ses 9 à 11 appels. Le point de couleur DOM (`.mdPt`, `mdLoin` au-delà de 300 m) la montre déjà.
- **Correction** : un 3e cran dans `lodImage` (entrée à 220 m, retour sous 200 m). Il met à 0 le `layers.mask` de toutes ses pièces, lueurs comprises (ou du maillage LOD de la piste 1). Les flammes instanciées sautent cette rivale (voir piste 6). Interrupteur : `?sans=lodbrume`.
- **Gain estimé** : 2 à 11 appels par rivale très lointaine. C'est fréquent en Survivant, où le peloton s'étire.
- **Risque** : faible. La nuit, une lueur lointaine disparaît, mais le point DOM reste (demande de Sacha du 12/12 : « des petits points… même de ceux à grande distance »).
- **Petite tâche (Opus)**. Elle peut se faire avant la piste 1, indépendamment.

### 3. Les ombres des rivales au loin
- **Où** : les mandataires `MOBA_copie` (`code/multi/multi-depart.js:218-220`, `voitures/moba-ombre.js`) ; la bascule irait dans `lodImage`.
- **Ce qui coûte** :
  - 13 à 22 appels d'ombre pour 7 rivales ;
  - au-delà de ~60 m, l'ombre d'une caisse fait quelques pixels de la carte d'ombre, et la passe d'ombre en paie les appels si la rivale est dans le cadre de la lumière.
- **Correction** :
  - **mesurer d'abord** avec `dbgDessinAutres()`, la colonne « ombre », en course avec des rivales à 60-150 m ; si le cadre de l'ombre les coupe déjà, rien à faire ;
  - sinon, dans `lodImage`, au-delà de 60 m (retour sous 50 m) : `layers.mask=0` sur les mandataires d'ombre (`userData.mobaOmbre`) seulement.
  - Interrupteur : `?sans=ombreloin`.
- **Gain estimé** : 0 à 15 appels par image, selon le cadre de l'ombre.
- **Risque** : faible. Il faut vérifier que `layers` coupe bien la passe d'ombre en r128 (le masque de la caméra d'ombre).
- **Petite tâche (Opus)**.

### 4. Les rivales vivantes hors de ma piste restent dans la scène, et leurs matrices sont recalculées
- **Où** : `code/multi/multi-coeur.js:548-556` (`MULTI.montrer` : seul l'éliminé sort de la scène).
- **Ce qui coûte** :
  - `scene.updateMatrixWorld` (r128) parcourt chaque objet **même caché**, avec ~30 à 60 nœuds par caisse (pivot, soudures, plaques, ailes, mandataires, auras) ;
  - une rivale vivante sur une autre zone (`A.vu` faux, une piste devant ou derrière) reste dans `scene` toute la course ;
  - pour les rivales visibles, chaque pièce immobile recompose sa matrice locale à chaque image (`matrixAutoUpdate` vrai).
- **Correction** :
  - (a) une rivale vivante cachée depuis plus d'1,5 s sort de la scène, comme l'éliminé, et revient dès qu'elle est vue (même code, sans la condition `vivant===false`) ;
  - (b) dans `D.vraie`, les pièces immobiles du modèle (soudures, plaques, lueurs posées) passent à `matrixAutoUpdate=false`, avec leur matrice calculée une fois ;
  - ne pas toucher aux ailes, ailerons, au pivot ni aux flammes (`userData.aileMulti` / `aileronMulti` / `pivotMulti`).
  - Interrupteur : `?sans=horspiste`.
- **Gain estimé** : 100 à 300 nœuds de moins par image (~0,1 à 0,3 ms de processeur sur un iPhone chaud). Pas d'appel de dessin en moins.
- **Risque** :
  - faible pour (a) ;
  - moyen pour (b) : une pièce animée oubliée resterait figée. À vérifier avec `dbgEquipe`, ou visuellement en vol (ailes) et sur un tonneau (pivot).
- **Petite tâche (Opus)**.

### 5. Les étiquettes et les points de couleur : jusqu'à 14 écritures de style par image et 14 couches
- **Où** :
  - `code/multi/multi-depart.js:852`, l'étiquette : `transform` à chaque image, `opacity` en `toFixed(2)` entre 90 et 140 m ;
  - `:863`, le point : `transform` à chaque image ;
  - `code/css/multi.css:177` (`.mdPt{will-change:transform}`, même au PC) et `:396` (`.mdEtiq`, sous `muLeger`).
- **Ce qui coûte** :
  - chaque rivale en vue bouge à l'écran à chaque image, donc 1 à 2 styles écrits par rivale et par image ;
  - l'opacité au centième change à chaque image dès que la rivale avance ;
  - WebKit recalcule le style de l'élément et refait l'arbre des couches.
  - Avec 7 étiquettes et 7 points, cela fait 14 couches composées en permanence. Les points cachés (`display:none`) n'en coûtent pas, mais ceux en vue oui.
- **Correction (ALLEGE)** :
  - opacité arrondie au dixième ;
  - le point ne bouge que si l'écart dépasse 2 px, et à 15 i/s au plus au-delà de 140 m (il bouge à peine à l'écran) ;
  - `will-change` du point retiré au PC : `.mdPt` sous `html.muLeger` seulement, ou plus du tout.
  - Interrupteur : `?sans=etiqlegere`.
- **Gain estimé** : ~0,3 à 1 ms de processeur par image sur WebKit (restyle et couches). Petit mais constant, pendant toute la course.
- **Risque** : faible. Le point lointain bouge par sauts de 2 px, invisible à cette taille.
- **Petite tâche (Opus)**.

### 6. Les flammes instanciées et le ruban des traînées sont dessinés même sans rien à voir
- **Où** :
  - `code/multi/multi-trainees.js:47` et `:57-73` (`instPoser`, `frustumCulled=false`) ;
  - `:86` (ruban `frustumCulled=false`, jamais caché) ;
  - `:216` (tampon renvoyé à chaque image dès qu'une traînée vit).
- **Ce qui coûte** :
  - une flamme allumée d'une rivale **hors champ** (derrière la caméra, ou au-delà de 220 m) garde l'instance, donc l'appel et ~200 sommets par flamme ;
  - le ruban fait 1 appel additif à chaque image, même si toutes ses traînées sont vides (triangles dégénérés) ;
  - sur ALLEGE, il n'y a pas de cœur : 1 appel de flammes et 1 de ruban.
- **Correction** :
  - dans `instPoser`, sauter la rivale dont la sphère de ~4 m autour de `maille.position` est hors du frustum (`Frustum.intersectsSphere`, frustum fait une fois par image) ou au-delà du cran de la piste 2 ;
  - `ruban.visible=false` quand aucune place n'a de traînée vivante (`F.vide` partout).
  - Interrupteur : `?sans=flammesvues`.
- **Gain estimé** : 1 à 2 appels par image (0 quand rien n'est à voir) et le travail des sommets hors champ.
- **Risque** : faible. La flamme d'une caisse à cheval sur le bord de l'écran doit rester ; prendre une sphère généreuse.
- **Petite tâche (Opus)**.

### 7. Les vitres et feux transparents des rivales, jamais soudés
- **Où** : `code/multi/multi-depart.js:146-166` (`D.souder` écarte `transparent`, `depthWrite:false`, plaques et lueur au sol).
- **Ce qui coûte** :
  - 3 à 5 appels par rivale **de près** (en deçà de la piste 1) : vitres teintées, feux 303539/990612, plaques avant et arrière ;
  - à 7 rivales, cela fait 15 à 25 appels, pour des pièces qui partagent souvent la même matière dans une même caisse.
- **Correction** :
  - souder entre elles les pièces **transparentes de même matière d'une même caisse**. L'ordre entre caisses ne change pas : three trie par objet, la caisse reste un objet. Seul l'ordre interne entre deux vitres de la même caisse peut changer.
  - Souder les deux plaques d'une caisse en une, même matière et toile vierge.
  - Sous ALLEGE d'abord, comparer au pixel (sur le modèle de `dbgFlammesEgal`).
  - Interrupteur : `?sans=vitressoudees`.
- **Gain estimé** : 7 à 15 appels par image quand les rivales sont proches (grille, peloton, duel).
- **Risque** : moyen. Une vitre vue à travers une autre de la même caisse peut s'assombrir autrement. Cela demande un banc visuel avant/après.
- **Grosse tâche (Fable)**.

### 8. Les allocations dans les chemins par image et par état reçu
- **Où** :
  - `code/multi/multi-coeur.js:537`, `A.aff=[x,y,w]` : un tableau par rivale et par image ;
  - `:506-507`, l'objet `nv`, plus `qa` et `qb`, à chaque état neuf ;
  - `:416`, `x.slice(2)` par état ;
  - `:458`, `MULTI.pose()` : un tableau de 12 cases, puis `JSON.stringify`, 15×/s ;
  - `code/multi/multi-ecrans.js`, `E.hud` : la liste `l`, des objets `{id,d}`, `recents`, `cle` (4×/s).
- **Ce qui coûte** : au total ~250 à 400 petites allocations par seconde à 30 i/s. Rien de lourd, mais sur un iPhone chaud le GC de JSC finit par faire une pause visible.
- **Correction** :
  - `A.aff` réutilisé en place (3 cases). Ses lecteurs copient déjà : `A.aff.slice()` dans le boum et le focus du spectateur. `D.image` le relit dans la même image.
  - `nv` réutilisé par rivale : deux trajectoires, en alternance pour garder l'ancienne pour la continuité.
  - `qa` et `qb` passés en `Float32Array(4)` par trajectoire.
  - Interrupteur : `?sans=allocmulti`.
- **Gain estimé** : petit. Moins de pauses du GC, pas d'effet par image mesurable.
- **Risque** : faible à moyen. Un lecteur qui garderait `A.aff` d'une image à l'autre verrait sa valeur bouger ; les `grep` ne montrent que des copies et des lectures immédiates.
- **Petite tâche (Opus)**.

### 9. `P.guetteN` parcourt TOUS les fruits de nitro de la piste à chaque image
- **Où** : `code/multi/multi-pouvoirs.js:556-560`, appelé en tête de `P.image` (`:487`).
- **Ce qui coûte** : sans pouvoirs (le mode par défaut), à chaque image : un `for…in` sur `P.nitroF` (un dictionnaire, toute la piste), puis une boucle sur chaque liste. Cela fait des centaines d'itérations par image pour trouver, au plus, un fruit pris.
- **Correction** : marquer le groupe au moment de la prise, là où `p.taken` passe à vrai pour un fruit de nitro (ramassage du solo). `guetteN` ne lit alors qu'une petite file. À défaut : 1 image sur 4, avec un retard d'annonce de 130 ms au pire. Interrupteur : `?sans=guettefruits`.
- **Gain estimé** : ~0,05 à 0,2 ms par image selon la longueur de la piste. Petit, mais gratuit.
- **Risque** : faible. Une prise ratée ferait voir chez les autres un fruit déjà pris.
- **Petite tâche (Opus)**.

### 10. La MÛRE redessine sa toile 2D et écrit son opacité à chaque image
- **Où** : `code/multi/multi-pouvoirs.js:448-460` (`tacheDessin` : `clearRect`, 3 à 6 taches de 18 segments plus des coulures, `TC.style.opacity` en `toFixed(3)`).
- **Ce qui coûte** : pendant toute la durée de la mûre, un dessin 2D, puis le renvoi de la toile comme texture de couche plein écran, plus un restyle, à chaque image. C'est au moment où le joueur est déjà gêné.
- **Correction (ALLEGE)** : redessiner à 15 i/s (la coulure est lente) et arrondir l'opacité au dixième. Interrupteur : `?sans=murelente`.
- **Gain estimé** : ~0,5 à 1 ms par image, pendant l'effet seulement.
- **Risque** : faible. La coulure avance par pas de 66 ms, ce qui va bien avec la DA pixel.
- **Petite tâche (Opus)**.

### 11. Le filet `MULTI._rAF` réveille la page à chaque rafraîchissement (120 Hz sur l'iPhone 13 Pro)
- **Où** : `code/multi/multi-coeur.js:705-717`.
- **Ce qui coûte** :
  - un second rappel rAF, à côté de celui de `loop`, à chaque rafraîchissement : 120×/s en ProMotion, alors que la boucle est calée à 30 ;
  - il ne fait que lire `performance.now()` et revenir, mais c'est un réveil de plus par vsync pendant toute la course.
- **Correction** : un `setInterval(…,120)` pour le filet (il ne sert que quand `loop` ne passe plus : chargement, voile, portail), ou un appel depuis `loop` quand celle-ci saute l'image. Interrupteur : `?sans=filetraf`.
- **Gain estimé** : très petit (un rappel de moins par vsync).
- **Risque** : faible. Le filet devient un peu plus lent à prendre le relais (≤ 120 ms, comme sa règle actuelle).
- **Petite tâche (Opus)**.

### 12. (Réseau, plus tard) Ma propre pose renvoyée par le serveur
- **Où** : `code/multi/multi-coeur.js:412-417` (`case 'etats'` : ma ligne est sautée à la réception, mais elle a été transmise et analysée par `JSON.parse`).
- **Ce qui coûte** : environ 1/8 du message `etats` à chaque tour, à analyser pour rien (passation : protocole v2, −21 %).
- **Correction** : protocole v2 (ne pas renvoyer sa pose, heures relatives). Il faut **redéployer le serveur Render**, ce qui est à décider avec Sacha. Interrupteur côté client : rien à couper, le client sait déjà sauter la ligne.
- **Gain estimé** : petit côté téléphone (analyse et radio).
- **Risque** : faible côté jeu. C'est un envoi externe, donc **accord de Sacha**.
- **Petite tâche (Opus)**, une fois le déploiement accepté.

---

## Faisabilité du LOD lointain (piste 1), sous `ALLEGE` seulement, jamais `IS_MOBILE`

**Faisable, sans toucher aux autres modules**, en réutilisant ce qui existe.

1. **Bâti une fois par modèle**, dans `D.vraie` (`multi-depart.js:202`), après `D.souder(PV)` et **avant** `MOBA_modele(G)`, pour qu'aucun mandataire d'ombre ne soit cuit dessus :
   - parcourir `PV` et garder les maillages opaques visibles. Exclure :
     - ailes et ailerons (cachés au repos) ;
     - `mobaOmbre`, `sol`, l'additif et `jetGeo`.
   - Les transparents (vitres) entrent **opaques**, en teinte sombre.
   - Fusionner avec `fusGeo` (`voitures/caisse-pieces.js:46`, le même code que la soudure).
   - Ne garder que `position` et `normal`, puis ajouter un attribut `color` : la couleur de la matière de chaque pièce, `userData.couleur` (sa peinture) pour la carrosserie.
   - Les pièces de rayon < 0,3 m (les « miettes » de `lodPrepare`) peuvent être omises : moins de triangles.
2. **Une matière commune** : `MeshLambertMaterial({vertexColors:true})`, une seule pour tout le jeu.
   - Toutes les rivales lointaines partagent alors programme et état, sans changement de matière entre leurs appels.
   - Couleurs cuites à ×0,6 (mémoire « couleurs cuites et saturation » : la chaîne d'image re-sature).
   - `castShadow=false`, ce qui coupe aussi l'ombre au loin (piste 3).
3. **Où le poser** :
   - un enfant de `PV` (le pivot des chocs), pour qu'il suive le tonneau et le roulis, avec `userData.lodVrai=1` et `layers.mask=0` de près ;
   - `lodPrepare` l'exclut, et range dans une 2e liste toutes les autres pièces de `PV` **sauf** les lueurs additives (on peut les garder au 1er cran, et les couper au cran de la piste 2).
   - On ne touche **jamais `visible`**. Ailes, `instPoser` des flammes (qui remonte la chaîne des `visible` depuis `A.pivot`), étiquettes, émotes et auras le lisent ; la bascule par `layers` (même règle que le LOD actuel) les laisse intacts.
4. **Bascule** dans `lodImage` :
   - entrée au-delà de 100 m, retour sous 88 m ;
   - sur la distance à la caméra déjà calculée (`d2`) ;
   - aucune bascule pendant une chute ou un tonneau (`MULTI.C.chutes[id]`, `MULTI.P.tombes[id]`) ;
   - la caméra du spectateur (~6 m) reste toujours au détail.
5. **Précompilation** : le programme Lambert à couleurs de sommet doit être prêt sous l'écran de chargement (`D.prepare`, `renderer.compile`). ⚠ Avec `layers.mask=0`, `compile` risque de l'ignorer : le poser visible une image sous le voile, ou compiler un maillage témoin.
6. **Coûts et risques** :
   - mémoire : +1 géométrie par modèle (cache `VRAIES` ≤ 12), quelques centaines de Ko chacune ;
   - bâti : ~5 à 15 ms par modèle sur iPhone, sous le chargement ;
   - image : les motifs et livrées (`onBeforeCompile` des `lp`) et le vernis disparaissent au loin, alors que la caisse fait < 30 px ;
   - saut visible possible à la bascule. Sacha doit juger la teinte au loin sur l'iPhone (banc `outils/multi/banc-tel-fluide.cjs`, avec `?sans=lodloin` pour l'avant).
7. **Mesure attendue** : `dbgDessinAutres()` avant/après, sur le même tirage figé (passation OPTI-DESSIN-MULTI). Une rivale au loin devrait passer de ~9-11 appels à 1 (ou 2 à 4 avec ses lueurs).

---

## Résumé
1. Les rivales font environ la moitié des appels de dessin du Survivant. Le plus gros levier restant est un **vrai LOD lointain** (piste 1, Fable) : 25 à 40 appels de moins par image.
2. Les gains rapides (Opus) : **plus rien au GPU au-delà de ~220 m** (piste 2), **ombres coupées au loin** si la mesure le confirme (piste 3), **flammes et ruban à 0 appel** quand rien n'est à voir (piste 6).
3. Côté processeur : rivales cachées **hors de la scène** et pièces immobiles **sans matrice recalculée** (piste 4), puis **étiquettes et points moins réécrits** (piste 5).
4. Les petites pistes (8 à 11 : allocations, fruits de nitro, mûre, filet rAF) sont sûres et bon marché, mais leur gain est faible, sauf la mûre pendant l'effet.
5. Rien n'est mesuré ici. Chaque piste a son `?sans=` pour un avant/après au banc (`outils/multi/banc-tel-fluide.cjs`, `banc-perf-multi.cjs --appels`) puis sur l'iPhone.
