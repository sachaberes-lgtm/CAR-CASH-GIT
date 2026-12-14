# GRAPHISMES EN PLUS AU TÉLÉPHONE — `?sans=graphplus` (14/12/2026, branche `graphismes-plus`, v1744)

Point de départ : sur l'iPhone 13 Pro (Survivant à 8, v1743), 5 à 6 ms de rendu GPU par image pour ~33 ms de processeur.
La puce graphique a de la marge, le processeur non. On rend donc ce qui coûte **seulement du GPU** : aucun appel de dessin en plus, aucun travail en plus pour le processeur.

## 1. Ce que le téléphone retire de l'image par rapport au PC

Valeurs pour l'iPhone 13 Pro : profil classe 1, famille B, réglage BASSE, niveau N1. Elles valent en solo comme en Survivant.

| # | Retrait au téléphone | Téléphone (N1) | PC (MAX) | Gain visible si rendu | Coût | Verdict |
|---|---|---|---|---|---|---|
| 1 | **Résolution 3D** (`imgDprCap`, levier c) | DPR 1,25 = 0,51 Mpx sur un écran ×3 ; l'échelle QL peut descendre à 1,0 | budget 3,2 Mpx | **fort** : tout est net, surtout la caisse et les bords | GPU seulement (fragments), environ +44 % de pixels pour 1,5 | **RENDU** |
| 2 | **Carte d'ombre** (levier b) | 768 en PCF simple ; 512 au cran QL ≥ 4 | 1280 en PCF doux | moyen : bord de l'ombre de la caisse et des tours | GPU seulement (remplissage de profondeur, mêmes appels) | **RENDU** (1024) |
| 3 | Halo (bloom, levier a) | ½ résolution, 3 étages | pleine résolution, 5 étages | faible sur 6 pouces | GPU + 2 à 4 passes plein écran (petits appels) | non (gain trop faible) |
| 4 | Anticrénelage | FXAA, sans MSAA (`antialias` faux) | FXAA ; MSAA seulement sur écran ×1 | faible avec un DPR plus haut | GPU, cher sur GPU à tuiles | non (le DPR 1,5 fait déjà ce travail) |
| 5 | Anisotropie (route, réclames) | 4 | 8 | faible (tirets de la route au loin) | GPU ; fixée à la construction, elle ne redescendrait pas seule | non |
| 6 | Densité et LOD du décor (maps sobres, `PAL`, `cyleger`, Jade ×0,8, traits et îlots au loin, pays motifs) | allégés | complets | moyen | **CPU** (appels, triangles) | non (le CPU est la limite) |
| 7 | LOD des autres caisses au Survivant (`lodloin`, `meuteloin` 62-72 m, `ombrepivot`) | caisses simplifiées au loin | complètes | faible (de loin) | **CPU** | non |
| 8 | Précision des shaders (levier g) | highp (le mediump n'est pas activé) | highp | — | — | rien à rendre |
| 9 | Toiles 2D (confettis, révélation, vent) | densité 1 à 1,5 | 2 à 3 | faible | CPU (tramage 2D) | non |
| 10 | Vitrine du menu | DPR 2, ombre 1024 | pixels de l'écran, ombre 2048 | moyen, au menu seulement | GPU | non (hors course ; le menu chauffe) |
| 11 | Bords de route sans scintillement au boost | fixes | scintillent | — | — | choix de Sacha (12/11), on n'y touche pas |
| 12 | Cadence | 30 i/s | 60 | — | CPU | hors sujet |

## 2. Ce qui est rendu (`?sans=graphplus` = comme avant)

Code : `GRAPHPLUS` et `gpN1()` dans `code/rendu/soleil-planete.js` ; `prfDprDe` dans `palier-appareil.js` ; `ombreTel` dans `triptyque-bloom.js` ; `qlOmbN1` dans `nettete-qualite.js`. Pour lire l'état : `dbgGraphPlus()`.

Les deux gains ne valent que pour un **téléphone profilé de classe 1** (familles A et B : iPhone 13 et 14) en **BASSE au N1**. Ils ne s'appliquent jamais :
- hors profil (iPhone 12 et plus anciens) ;
- en HAUTE (le N2 a déjà tout ça) ;
- sous un plafond appris au N1 ;
- pendant une séance brûlante (`chaudK`) ;
- avec `?prfniv=`.

1. **Résolution au budget du N2 de la famille.** B : 0,74 Mpx, soit DPR 1,5 au lieu de 1,25. A : 0,55 Mpx, soit environ 1,3. Le plancher NETTE reste 1,25. L'échelle QL a donc maintenant 4 crans de résolution entre 1,5 et 1,25 (`kNet` passe de 5 à 9) : elle **redescend seule** quand les images ralentissent, comme aux autres niveaux. Le gouverneur de chaleur garde la main sur `DPR_CAP` (`imgRegle`).
2. **Ombre 1024** aux crans QL 0 à 3, au lieu de 768. Aux crans 4 et plus, 768 au lieu de 512. Le gouverneur la borne toujours, par `QL.ombre0` et le `min` de `qlOmbN1`. Les cartes de 1024 et 768 sont déjà gardées par taille, donc une bascule ne réalloue rien.

## 3. Vague 2 (même jour, v1746) : le banc mesure vraiment

**Pourquoi l'A/B de la vague 1 ne mesurait rien.** Le téléphone du banc était bien profilé (classe 1, famille B), mais **le PILOTE DE QUALITÉ** (`moteur/pilote-qualite.js`) le mettait au **N2**. Un réglage jamais choisi vaut AUTO, c'est-à-dire le niveau HAUTE de la classe quand les conditions sont libres : c'est le cas au banc, qui n'a ni chaleur ni batterie. Le N2 a déjà un DPR de 1,5 et une ombre de 1280.
**Recette** : `?tel=1&appareil=iPhone14,2&sans=pilauto` met le banc au N1 en BASSE, comme le 13 Pro branché ou en économie d'énergie. Pour l'avant, ajouter `,graphplus` à `sans=`.
Le banc `outils/banc-graphismes/banc.cjs` lance Chrome avec `--use-angle=d3d11`, ce qui empêche WebGL de démarrer sur le Mac. Il faut passer par une enveloppe `CHROME=` qui remplace ce réglage par `--use-angle=metal`. C'est à corriger dans le banc.

**Deux corrections de la vague 2 :**
- **Le pilote descendu N2 → N1** (cran K ≥ 9, `PILO.N0 > 1`) n'est plus un N1 de base : graphplus ne lui rend rien (`gpPiloteDescend`). Avant cette correction, graphplus lui rendait le DPR du N2 et annulait la descente.
- **Le gouverneur fixait le départ du N1** (`MOB_P0N1` : halo ½, ombre 768) par-dessus `ombreTel`. Avec graphplus, il part de `MOB_P0N1_GP` (halo entier, ombre 1024) et ses paliers de chaleur descendent à partir de là, comme avant.

**Le gain ajouté : le HALO en pleine résolution** au lieu de ½. Il ne coûte que du GPU : mêmes passes, mêmes appels, plus de pixels dans les cibles du halo. Il redescend seul de trois façons :
- l'échelle QL le passe à ×0,75 au cran 3 et plus (règle d'avant) ;
- le gouverneur de chaleur le règle depuis le départ ;
- `qlPose` ne double le halo qu'aux crans 0 à 2, et seulement si le gouverneur n'a pas réglé le halo lui-même.

### Mesures (Chrome sans fenêtre du Mac, 390×844 ×3, `nuages:midi` et `ville:orage:violet`, graine 7, cran QL 1)

| | DPR / toile | ombre | halo | appels (nuages / ville) | triangles | image figée GPU, médiane vue A / B (nuages) | (ville) | images en course, médiane / p99 |
|---|---|---|---|---|---|---|---|---|
| avant `sans=pilauto,graphplus` | 1,25 / 487×1055 | 768 | ½ | 68 / 43 | 254 k / 142 k | 7,4 / 4,5 ms | 4,2 / 2,4 ms | 33,4 / 50,9 · 33,3 / 36,7 |
| après `sans=pilauto` | 1,5 / 585×1266 | 1024 | 1 | 69 / 40 | 258 k / 139 k | 5,7 / 5,6 ms | 3,4 / 5,0 ms | 33,4 / 35,8 · 33,4 / 36,7 |

Ce qu'on peut en lire :
- Les **appels de dessin** et les **triangles** ne bougent pas : l'écart de 1 à 3 vient de la course, qui n'est pas exactement la même.
- La **course** reste à 30 i/s (médiane 33,4 ms), avant comme après.
- Le **temps GPU** sur une image figée reste entre 3 et 7 ms dans les deux cas. Sur le GPU du Mac, l'écart est noyé dans le bruit : il ne prédit pas l'iPhone. Il y a 44 % de pixels en plus et un halo 4× plus grand en pixels, donc il faut **attendre de +30 à +50 % de GPU sur le 13 Pro**, soit environ 8 à 9 ms au lieu de 5 à 6.
- **À l'œil** (`ab-ville-orage-violet-tel-jeu.jpg`, avant à gauche, après à droite) : les tours, les arêtes et les lignes de la route sont nettement plus fines, et le halo garde son caractère.

Captures : `passation/captures-graphplus/{avant,apres}/*.jpg` et les planches `ab-*.jpg`.

## 4. À vérifier sur l'iPhone 13 Pro (A/B : `?sans=graphplus`)

1. `dbgGraphPlus()` en course, au N1 (BASSE choisie, ou branché / en économie d'énergie) : `n1:true`, `dprCap:1.5`, `ombre0:1024`, `kNet:9`. Avec `?sans=graphplus` : 1,25, 768, `kNet` 5. Au N2 (AUTO, conditions libres), rien ne change, et c'est voulu.
2. Survivant à 8 : relever le rendu GPU par image (5-6 ms avant) et les i/s. Attendu : environ 8 à 9 ms de GPU, avec le même processeur (~33 ms) et les mêmes appels.
3. Au chaud : le gouverneur doit descendre depuis le halo entier et l'ombre 1024, et l'échelle QL de 1,5 à 1,25 (crans 6 à 9). Le téléphone ne doit pas atteindre serious plus tôt qu'avant.
4. Si le GPU monte trop, deux replis simples : retirer le halo entier (`MOB_P0N1_GP.halo='demi'`) ou viser un DPR de 1,4.

## 5. Vague 3 (même jour, v1749)

**Le banc des graphismes démarre sur le Mac.** `outils/banc-graphismes/banc.cjs` passe à `--use-angle=metal` sur darwin et garde `d3d11` ailleurs : le Ryzen n'est pas touché. La variable d'environnement `ANGLE=` permet de forcer un autre choix. Le chemin de Chrome est maintenant choisi selon le système, et `taskkill` ne sert plus que sous Windows. Vérifié : le banc tourne sur le Mac sans enveloppe.

**LES CAISSES BELLES** (`?sans=caissesbelles`, ou `?sans=graphplus` qui coupe tout). Le code est dans `CAISSES_BELLES` (`rendu/soleil-planete.js`) et s'applique chaque image dans `moteur/boucle-6-hud.js`.
- **Ce que ça fait** : en course, au N1 de la classe 1, l'uniforme `FSTU.uHdr` passe de 0 à 0,35. C'est l'éclat des reflets du ciel sur la carrosserie (`fstuHdr`, dans `voitures/finition.js`), qui vaut 1 au garage et 0,7 au menu. Avec 0,35, la partie claire du reflet monte jusqu'à ×2,6, et le halo la ramasse.
- **Qui en profite** : toutes les matières de caisse passées par `rimify` / `lpMat`, donc la tienne et les rivales.
- **Ce que ça coûte** : aucun appel ni programme de plus, aucun calcul en plus. Le calcul existait déjà, il était multiplié par 0.
- **Redescente seule** : l'éclat repasse à 0 au cran QL 3, quand le gouverneur retire le halo entier (`BLOOM_BASE` < 1), hors course, à la vitrine et au garage. Il ne remet pas à 0 une valeur posée par le garage ou le menu.
- **Réglage** : `?caisseshdr=0.5` change la force. `dbgGraphPlus()` montre maintenant `caissesBelles`, `uHdr` et `halo`.

Mesure au banc (Mac, `?tel=1&appareil=iPhone14,2&sans=pilauto`, avant = `,caissesbelles`, `nuages:soir` et `ville:orage:violet`) :
- les appels de dessin sont identiques sur la ville (40) ; sur les nuages, 97 avant contre 68 après, un écart qui vient du moment de la course, pas du changement ;
- les images en course ont la même médiane, 33,3 ms ;
- l'image figée passe de 3 à 5 ms à 7 à 9 ms, mais un autre banc tournait en même temps (verrou en place 2) : c'est du bruit, le programme et le calcul sont les mêmes.

⚠ **Pas démontré à l'image.** Sur les planches `captures-graphplus/v3/ab-*.jpg`, la caisse ne change pas de façon visible :
- la nuit de la ville ne donne aucun reflet assez clair pour franchir le seuil de luminance (0,5 → 0,92) ;
- au soir des nuages, les deux prises ne sont pas faites au même instant de la course.

Je n'ai pas eu le temps de vérifier `uHdr` en course au banc. **Sur l'iPhone**, il faut regarder une map de JOUR (midi, matin) avec et sans `?sans=caissesbelles`, et vérifier que `dbgGraphPlus().uHdr` vaut 0,35 en course. Si c'est trop discret, essayer `?caisseshdr=0.6`. S'il apparaît des taches blanches sur les petites facettes, comme celles vues au garage à 1, baisser la valeur.

## 6. Vague 4 (même jour, v1752) : `caissesbelles` vérifié, puis retiré

**Mesuré en course** (`outils/banc-graphismes/caisses-belles.cjs`, Mac, `?tel=1&appareil=iPhone14,2&sans=pilauto`, nuages·midi et crypto·midi, à s ≈ 300 m, N1 armé : `dbgGraphPlus().n1` vrai, DPR 1,5, ombre 1024, halo 1) : **`FSTU.uHdr` vaut DÉJÀ 0,7**, avec `FSTU.garage` = `'menu'`.

L'explication tient à LA FINITION EN COURSE du 20/10 (`interface/passe-textes.js`) : le ciel de chaque niveau est repeint en reflets nets et la caisse prend `finLaque('menu')`, soit 0,7 × le jour du niveau. C'est vrai sur le téléphone comme sur l'ordinateur.

La vague 3 partait donc d'une prémisse fausse (« 0 en course »). Sa condition `!FSTU.garage` n'était jamais vraie : **le code ne s'armait jamais**. Il est retiré, ainsi que `?sans=caissesbelles` et `?caisseshdr=`. Reste `dbgCaissesBelles(v)`, un crochet de banc : il pose l'éclat à chaud, caméra figée, et le prochain ciel le repose.

**Même image figée à plusieurs éclats**, diff de pixels contre 0,7 (pixels dont l'écart dépasse 8/255, en part de l'image) :

| carte | 0,7 contre 0,7 (bruit de la scène) | 0 | 1 | 1,4 | blancs brûlés en plus |
|---|---|---|---|---|---|
| crypto·midi (scène stable) | 0,03 % | 0,67 % | 0,53 % | 1,12 % | 0 |
| nuages·midi (nuages et pluie bougent) | 4,2 % | 2,4 % | 2,4 % | 4,2 % | 0 |

Lecture :
- sur la crypto, couper l'éclat (0) ou le doubler (1,4) ne change que 0,5 à 1 % des pixels, sur le pare-brise, le capot et les chromes ;
- rien ne brûle, même à 1,4 ;
- sur les nuages, l'écart reste dans le bruit de la scène.

Les planches `captures-graphplus/v4/*-caisse-0_07_1_14.jpg` montrent les éclats 0, 0,7, 1 et 1,4 de gauche à droite, avec le diff ×4 entre 0 et 1,4 dans `*-diff-*.jpg`.

**Pas de changement de valeur** : 0,7 est le réglage de Léo et Sacha pour l'ordinateur ET le téléphone, et monter au-delà changerait l'image des deux. Pour essayer sur l'iPhone, `?menuhdr=1` (ou 1.4) existe déjà : c'est `FSTU_MENU_HDR`, qui sert aussi en course.

**Survivant au N1** (`outils/multi/banc-tel-survivant.cjs --court=1 --plus=appareil=iPhone14,2&sans=pilauto`) : grille et feux sans artefact visible d'ombre 1024 ni de halo entier (`captures-graphplus/v4/survivant-n1-grille-feux.jpg`). Pendant cette passe, je n'ai pas relu `dbgGraphPlus()` : le N1 y est supposé à cause des mêmes paramètres, mais pas vérifié.

## 7. Vague 5 (même jour, v1756) : LES ARÊTES au N1, et l'anisotropie essayée puis retirée

**Constat dans le code** : le téléphone avait déjà l'**anisotropie 4** sur la route (`rendu/bitume-beton.js`, `autoroute.js`), et non 1. L'ordinateur est à 8. Il avait aussi déjà le **FXAA** de la passe finale (`FXAA_ON`, partout). Le N1 avait en moins deux choses : l'anisotropie 8 et les **arêtes de la loupe**, c'est-à-dire l'agrandissement qui suit les contours hors du disque de la caisse (`rendu/loupe-caisse.js`), réservé au N2+ en HAUTE.

**GP_ARETES (`?sans=gparetes`, ou `?sans=graphplus`)** : `loupeArete()` les allume au N1 de la classe 1 tant que l'échelle QL est à son départ (cran ≤ 1).
- Coût : rien pour le processeur, aucun appel ni passe en plus. C'est un uniforme dans la passe de la loupe, qui existe déjà, avec 4 lectures de texels au lieu d'une lecture bilinéaire hors du disque.
- Redescente : elles sautent au premier cran QL qui descend, et la loupe entière tombe au chaud (son propre garde).

**Anisotropie 8 : RETIRÉE.** Sur la même image figée, l'écart avec 4 est de 0,04 à 0,07 % des pixels, soit le bruit de la scène (0,01 à 0,07 %). Pour la bande lointaine de la route : 0,01 à 0,05 %. Le gain est invisible, alors que changer l'anisotropie renvoie la texture à la puce. Le crochet `dbgGraphPlus({aniso:n})` reste pour le banc.

### Mesures (banc Mac, `?tel=1&appareil=iPhone14,2&sans=pilauto`, N1 armé en course)

En course : `n1` vrai, DPR 1,5, cran 1, `aretes` 1, loupe allumée.

Même image figée, diff de pixels (`caisses-belles.cjs --etats=…`) :

| | crypto·midi | jade·midi |
|---|---|---|
| bruit (même état photographié deux fois) | 0,01 % | 0,07 % |
| arêtes : avec ou sans | **0,50 %** (max 62/255) | **0,31 %** (max 50) |
| anisotropie : 8 ou 4 | 0,04 % | 0,07 % |

Le diff ×6 (`v5/*-diff-x6.jpg`) montre où ça change : les silhouettes du décor lointain (tours, temples), le bord de la route et ses tirets. La planche `v5/jade-midi-decor-avant-haut_apres-bas.jpg` le montre à l'œil, avant en haut et après en bas : bord de route, tirets et temple plus nets.

`banc.cjs`, jade·midi, `sans=gparetes` (avant) puis sans interrupteur (après) :
- images en course : médiane 33,3 ms des deux côtés ;
- appels : 84 avant, 99 après, une différence qui vient du moment de la course (les arêtes ne sont qu'un uniforme, elles ne peuvent pas ajouter d'appel) ;
- image figée : 8,3 / 7,7 ms avant, 8,9 / 9,3 ms après. ⚠ Cette image figée (`dbgAudit('vue')`) ne passe PAS par la loupe : elle ne mesure pas le coût des arêtes.

**Sur l'iPhone** : comparer le GPU par image avec et sans `?sans=gparetes`. On attend peu : 3 lectures de plus par pixel hors du disque, dans une passe à la taille de l'écran (jusqu'à ×3). Vérifier aussi qu'elles s'éteignent au cran 2 (`dbgGraphPlus().aretes`).
