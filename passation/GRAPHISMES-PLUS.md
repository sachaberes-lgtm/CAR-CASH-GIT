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

## 3. Mesure au banc Chrome (`outils/banc-graphismes/banc.cjs --tel=1`, nuages·midi, graine 7)

Le banc de la maison est écrit pour Windows : il lance Chrome avec `--use-angle=d3d11`. Sur le Mac, WebGL ne démarre pas avec ce réglage (« Error creating WebGL context »).
Pour le contourner, j'ai lancé Chrome par une enveloppe qui remplace ce réglage par `--use-angle=metal`. L'enveloppe est hors du dépôt, mais le réglage est à corriger dans le banc.

| `appareil=iPhone14,2` | appels | triangles | image figée (GPU, médiane) | images en course (médiane / moy / p99) | toile | ombre |
|---|---|---|---|---|---|---|
| `&sans=graphplus` (avant) | 71 | 258 k | 7,5 ms (vue 2 : 8,8) | 33,4 / 38,7 / 39,2 ms | 585×1266 (DPR 1,5) | 1280 |
| graphplus (après) | 71 | 258 k | 7,9 ms (vue 2 : 8,4) | 33,3 / 38,4 / 36,3 ms | 585×1266 (DPR 1,5) | 1280 |

**⚠ Ce A/B ne prouve rien sur le changement.** Dans les deux passes, Chrome sans fenêtre est resté hors du régime N1 du téléphone : DPR 1,5 et ombre 1280, soit les valeurs « avant levier ». Le code de GRAPHPLUS ne s'est donc pas armé, et les deux passes dessinent la même image.

Le banc confirme seulement deux choses : le changement ne casse rien (aucune erreur, mêmes appels) ; et dans le cas où l'iPhone sera après le changement (DPR 1,5), on reste à 71 appels avec environ 8 ms de GPU figé sur le Mac.

Captures (vue du joueur et caisse) : `passation/captures-graphplus/{avant,apres}/`.

Je n'ai pas eu le temps (40 min) de trouver pourquoi `PAL.imgOn` / `PRF` ne s'arment pas sous ce banc. Pistes : `PAL.n` (palier) en Chrome sans fenêtre, ou `TEL_NATIF`.

## 4. À vérifier sur l'iPhone 13 Pro (A/B : `?sans=graphplus`)

1. `dbgGraphPlus()` doit donner `n1:true`, `dprCap:1.5`, `kNet:9`, `ombre0:1024`. Avec `?sans=graphplus` : `dprCap:1.25`, `kNet:5`, `ombre0:768`.
2. Survivant à 8 : relever le rendu GPU par image (5-6 ms avant) et les i/s. Attendu : +30 à +45 % de GPU, soit environ 8 ms, avec un processeur inchangé (~33 ms). Les appels de dessin ne doivent pas bouger.
3. Course longue au chaud. L'échelle QL doit redescendre seule de 1,5 à 1,25 (crans 6 à 9) si les images ralentissent. À serious, le gouverneur doit encore baisser `DPR_CAP` et l'ombre. Vérifier que le téléphone ne chauffe pas plus vite qu'avant : même temps avant serious.
4. À l'œil : la netteté de la caisse et des bords de route, et le bord de l'ombre. Sacha tranche avec les captures du téléphone.
5. Si le GPU monte trop, il y a un repli simple : ne garder que l'ombre (retirer la branche DPR de `prfDprDe`) ou viser 1,4.
