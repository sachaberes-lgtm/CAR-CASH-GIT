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
