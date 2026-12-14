# Optimisation ultime — note du 13/12/2026 (arrêtée : budget de tokens dépassé)

Branche `optimisation-ultime` (depuis main v1736). Rien n'est fusionné, sw.js n'est pas monté.

## Ce qui existe
- `app-ios/outils/app-banc.sh` : fabrique et installe l'app de mesure **CC BANC** (`com.sachaberes.carcash.banc`), à côté de la vraie app. La vraie app et sa sauvegarde ne sont pas touchées.
- Lancement : `xcrun devicectl device process launch --device <id> --terminate-existing --console -e '{"CC_QS":"&chaleur=course&carte=nuages&chalbat=5"}' com.sachaberes.carcash.banc`. Les lignes `CCBANC` donnent ips, h (intervalles entre images), appels, K, th, bloc.
- `natif.js` : `chaleur=multi` (Survivant à 8, avec `&essai=1&bots=7`), `chalmort=N`, `chalbat=N`.
- `dbgBancPlus()` (aura-banque-contrats.js) : champ `bloc` = ce qui empêche l'image (C chargement, P portail, L liaison, D dense, I intro, p pause, h caché).

## Mesures iPhone 13 Pro (solo, nuages, téléphone chaud th=2)
- Solo : 30 i/s stables (cadence 30), 75 à 97 appels de dessin par image, pire trou 37 à 51 ms.
- **Problème à vérifier en premier** : 2 fois sur 2, vers 25 s de course, l'image se fige (ips=0) alors que la page tourne (rAF 60/s), sans pause ni erreur. La physique est figée aussi. Hypothèse : la construction du portail (`pveTick`, PVE.ph) ne finit jamais. Le témoin `bloc` est compilé et installé, mais pas encore mesuré : l'iPhone s'est verrouillé.
- Démarrage à froid juste après l'installation : prêt en 30 s, plus un gel de 4,2 s.

## Reste à faire
Mesurer `bloc` au moment du gel, mesurer le Survivant à 8, lancer les audits (un seul à la fois), puis optimiser, intégrer et préparer le build.

## Mise à jour 22 h (Opus)
- Le « gel à 25 s » venait de l'app de mesure (l'intro démarrait sous la course) : corrigé dans `natif.js`. Solo sur iPhone : 30 i/s stables 80 s+, 70–160 appels.
- Main v1739 intégrée (survivant-finitions-tel, multi-jouabilite, podium : tout est dedans). Non pris : `cursor/bots-humains-2d87` (changement de jeu, à l'accord de Sacha).
- Survivant à 8 sur iPhone : seul le départ est mesuré (209 appels, 862 géométries contre ~560 en solo). Le banc `chaleur=multi` passe d'abord par la course d'apprentissage d'une partie neuve et reste bloqué sur l'écran de fin : à corriger (marquer l'auto-école faite avant l'essai).
- Menu sur iPhone chaud (th=2) : une image toutes les ~70 ms (≈14 i/s). À regarder.
- Trois audits : `passation/audits/AUDIT-PERF-MULTI.md`, `AUDIT-PERF-SOLO.md`, `AUDIT-REGRESSIONS-SOLO.md`.

## Consigne pour FABLE (grosses tâches seulement, budget ~6 %)
Travailler sur cette branche, un sujet à la fois, chaque changement avec son `?sans=xxx`, la perte d'image gardée par `ALLEGE` :
1. **Vrai LOD lointain des rivales** (AUDIT-PERF-MULTI piste 1, `multi-depart.js:231-252`, `?sans=lodloin`) : un seul maillage par modèle au-delà de ~100 m (bascule par `layers.mask`, écart 100/88 m, précompilation à vérifier). Gain estimé 25–40 appels par image en multi.
2. **Vitres et plaques des rivales soudées** (piste 7, `?sans=vitressoudees`) : 15–25 appels de près.
3. **Les six boucles CSS du HUD qui repeignent à chaque image** (AUDIT-PERF-SOLO piste 2) : animer l'opacité d'une couche peinte une fois, comme `qmHalo`/`muLeger`. Même image, garde `TEL_NATIF`.
S'il reste du budget : 4. **origine des gels 100–200 ms** (AUDIT-PERF-SOLO piste 1) : noter dans la boîte noire ce qui précède chaque gel.

## Pour Opus ensuite (petites tâches)
Bugs B1–B3 d'AUDIT-REGRESSIONS-SOLO ; pistes multi 2–6 et 8 ; pistes solo 3, 5, 7, 8 ; menu à 14 i/s ; banc `chaleur=multi` ; puis sw.js +1, gardes, tests multi, `npm run sync`, build Release prêt (sans archive), passation.

## Questions pour Sacha
- Le Survivant solo (`#survBtn`) est-il encore joué ? (piste solo 4)
- Une course Survivant doit-elle compter pour la série de connexion / le ×2 du jour ? (B1)
- Missions et voitures du multi visibles quand le serveur dort : on les cache ?

## Fait par Fable (13/12, nuit) — sw.js non monté, rien poussé, iPhone non touché
1. **LOD lointain des rivales : FAIT et mesuré au banc Chrome** (`multi-depart.js`, section « LES AUTRES, TRÈS LOIN, EN UN SEUL MAILLAGE », `?sans=lodloin`, sous `ALLEGE`).
   - Un maillage par modèle (`lodBatir`, après `D.souder` et `MOBA_modele`), une matière Lambert commune, bascule par `layers.mask` à 100 m / retour 88 m, rien pendant une chute ou un tonneau. Précompilé avec la grille (`renderer.compile` de three r128 parcourt aussi les `layers` à 0).
   - Mesure (`banc-perf-multi.cjs --appels=18`, `?tel=1`, 7 bots, aucune erreur) : une rivale au-delà de 100 m passe de **9 appels à 4** (1 maillage + 3 lueurs additives gardées). Avec 2 à 3 rivales au loin : 10 à 15 appels de moins par image. Les tirages changent d'un passage à l'autre : comparer `dessin.parAutre`, pas le total.
   - ⚠ La tôle (`lpMat`) porte sa peinture en couleurs de sommet, sa matière est blanche : la peinture est cuite dans le maillage (sinon la caisse sortait blanche). `dbgLodAutres()` donne `moy` (teinte moyenne du maillage) et `peinture`.
   - **Pas vérifié à l'œil** : aucune capture, aucun essai iPhone. À juger par Sacha (saut à 100 m, teinte ; `?lodteinte=0.8` assombrit ; Lambert à la place du Phong à reflets). Les 3 lueurs restantes par rivale = piste 2 de l'audit (cran brume à 220 m), pas faite.
2. **Vitres et plaques soudées : ABANDONNÉ, mesuré sans gain.** Codé, passé au banc, puis retiré (commit `d8b270898` puis son retrait). Chaque rivale n'a déjà qu'UN maillage de vitres (a2b1bf), UN de feux (990612) et UNE seule plaque (cadre Phong + face Basic) : aucune paire de même matière à souder, 0 lot sur 7 modèles. La piste 7 de l'audit est à rayer.
3. **Six boucles CSS du HUD : PAS CODÉ, la piste est presque vide.** Relevé en course (`document.getAnimations()`, ajouté au banc : champ `appels.anims`) : une seule animation CSS tourne, `hmEclairPret` sur `#nitroBar::before` (propriété `scale`).
   - `nxVerrePret` et `daSec` : leurs éléments (`#tNitro::before`, `.nxJauge`) sont en `display:none!important` (`css/ux-nitro-aura.css:109`) : elles ne tournent pas.
   - `hmPlein` : coupée sous `html.ecrLeger` ; `frBrule` du flow : coupée sous `html.han` (les deux classes sont posées au banc `?tel=1`).
   - `hmArme`, `fx3Bat`, `frBrule` (`#frenTraits`) : en `steps()`, donc deux repeints par cycle et non un par image, et seulement dans des états brefs (flow armé, niveau 4).
   - Reste à mesurer sur WebKit si l'on veut aller plus loin : `hmEclairPret` (barre pleine, donc souvent) repeint-elle ou est-elle composée ? Rien d'autre à gagner ici.
4. Gels 100–200 ms (piste solo 1) : pas commencé.

**Banc** : `serveur-multi` n'a pas son module `ws` dans ce worktree (« le multi ne part pas », page en erreur réseau). Lancer avec `NODE_PATH=/Users/sachaberes/cash-car/multi-mobile/serveur-multi/node_modules` et des ports à soi (`--port=8917 --cdp=9577`). Le banc rend maintenant aussi `appels.lod`, `appels.dessin`, `appels.detail`, `appels.anims`, et un diagnostic si la course ne part pas.

## LOD lointain vu à l'œil (13/12, session opti-verif-lod, tâche 10) — rien corrigé, sw.js non monté
1. Banc `outils/multi/banc-lod-captures.cjs` (`?tel=1`, 7 bots, nuages, sous le verrou) : pour chaque rivale entre 88 et 135 m, LA MÊME image rendue avec le détail (= `?sans=lodloin`) puis avec le maillage du lointain, détourée sur le fond ; gros plan à 12 m ; frise des vraies bascules (images -2..+2). Captures dans `passation/captures-lod/` (`lod-planche-*`, `lod-gros-*`, `lod-frise-*`, `lod-mesures.json`).
2. Teinte : la peinture est la bonne sur les 6 caisses vues (rouge 84 et 83, jaune 18, vert pâle 92, rose 1, noire) ; jamais blanche. Le lointain est un peu plus sombre et plus saturé (Lambert sans reflet) : luminance −2 à −17 % au gros plan, −5 en moyenne à 100 m où la caisse ne fait que 15 à 30 pixels du canevas.
3. Saut : invisible dans les 4 frises (bascule vers 103–106 m, écart de quelques pixels sur une caisse de ~30 px) ; l'écart moyen détail/lointain est de 10 à 18 niveaux sur les pixels de la caisse.
4. Pas clairement faux, donc pas de correction ; `?lodteinte=` laissé à 1 (le monter éclaircirait aussi les vitres et les pneus cuits). Si Sacha trouve le lointain un peu sombre sur l'iPhone, essayer `?lodteinte=1.1`.
5. Non vérifié : l'iPhone lui-même (WebKit) et la nuit ; le banc refait la planche avec `--plus=lodteinte=1.1` pour comparer.

## BILAN FINAL (13/12, 23 h 20) — branche `optimisation-ultime`, rien sur main
Réuni (chaque optimisation a son `?sans=`, les pertes d'image sont sous `ALLEGE`) :
- Multi : LOD lointain des rivales (`lodloin`, 9 → 4 appels par rivale au-delà de 100 m, teinte vérifiée en captures `passation/captures-lod/`), plus rien au GPU au-delà de 220 m (`lodbrume`), pas d'ombre au-delà de 60 m (`ombreloin`), un mandataire d'ombre par pivot (`ombrepivot`), étiquettes allégées (`etiqlegere`), rivales cachées hors scène (`horspiste`), flammes hors champ (`flammesvues`), allocations, fruits, mûre, filet (`allocmulti`, `guettefruits`, `murelente`, `filetraf`), géométries partagées entre bots et modèles libérés au téléphone (`partagebots`, `videbots` : 1147 → 703 géométries au menu après le multi).
- Solo : HUD relu 1×/s (`hcclent`), auto-école (`ecolelente`), reflet nitro en translateX (`hudglisse`), caméra/billets sans allocation, meute du Survivant solo soudée + ombre mandataire (`meuteleg`).
- Bugs Survivant → solo corrigés : ×2 du jour, panneau « connexion perdue », moyenne d'aura.
- Tests du multi remis au vert (tests périmés, pas le jeu) ; `bots-traces` jugé sur l'affichage fidèle.
- Outils : app de mesure iPhone `app-ios/outils/app-banc.sh` (CC BANC), vraie app `app-ios/outils/app-prete.sh` (sans Apple, sans archive), lecture boîte noire réparée (AdMob), bancs `banc-lod-captures`, `banc-memoire-multi`, `banc-restes-multi`.
- Constats sans changement : menu à 15 i/s au repos = voulu ; pas de fuite de géométries ; vitres déjà soudées ; boucles CSS du HUD déjà coupées.
NON vérifié sur l'iPhone : les optimisations de ce soir (seulement banc Chrome `?tel=1`). À faire : mesurer avec CC BANC (`chaleur=multi` réparé), puis `npm run sync`, build, archive (session suivante).
Ryzen : tâches 6, 7, 12, 13, 14, 17, 18 de `passation/TACHES-PARALLELES.md` (leurs branches sont à fusionner ici).

## Ajouts 23 h 20 – 23 h 40 (v1742)
- Réunis aussi : témoin des gels (`temoingels`), démarrage à froid (`filmdessine` : gel du film 1,85 → 0,72 s, du menu 0,9 → 0,17 s au banc), test chocs-reels (Ryzen) ; meute solo au loin (`meuteloin`) ; rivaux « au présent » sans saut (`presentsur`) ; constat des replis d'ombre (pièces vraiment cachées, rien évité).
- Banc Chrome Survivant à 8 (`?tel=1`), avec / sans toutes les optimisations : appels de dessin au départ 207 / 223 (le gain grandit quand le peloton s'étire), réveils rAF 610 / 3630, 0 erreur JS des deux côtés.
- Relecture d'ensemble (Opus) : solo, aucun bug grave (le film ne peut pas bloquer le jeu). Multi : UN bug grave trouvé et CORRIGÉ (`horspiste` vidait la grille de départ au bout de 1,5 s pendant le décompte ; correction `multi-coeur.js` : seulement après un 1er état reçu). Mineur non corrigé : `vignette-moteur.js:142-143`, petite scène `FD.sq` jamais libérée si la tâche est abandonnée.
- Toujours NON vérifié sur l'iPhone (le téléphone était verrouillé aux dernières tentatives). Première chose à faire à la reprise : `sh app-ios/outils/app-banc.sh --installer`, puis le Survivant à 8 avec `CC_QS="&chaleur=multi&essai=1&bots=7&carte=nuages&chalbat=5"`, avec et sans `&sans=…` (liste dans `passation/TACHES-PARALLELES.md`, tâche 18).

## Vérifications finales (23 h 36 – 23 h 50, v1743)
- Réunis : tout le Ryzen (verif-globale-avant, bots-photos-habit, verif-toutes-cartes, verif-interrupteurs, opti-demarrage-froid, test-chocs-reels), opti-grotte (`grottefine` : tranche du pré-bâti de la grotte plafonnée à 6 ms au téléphone ; au banc solo, pire tranche 13–24 ms → 8,6–13 ms), petite fuite `FD.sq` corrigée.
- Grille de départ (bug `horspiste` trouvé à la relecture, corrigé) : VERT au banc Chrome, 7/7 rivales pendant tout le décompte, 20 s de course, 0 erreur JS (`passation/VERIF-FINALE-GRILLE.md`).
- Tests multi sur la branche finale, chacun seul : pouvoirs 12/12, clients 13/13, bots-traces 17/17 (`passation/VERIF-FINALE-TESTS.md`). Lancés ensemble ils rougissent par saturation du Mac, pas par faute du jeu.
- Relectures : `presentsur`, `meuteloin`, `murelente`, `guettefruits` sans bug grave.
- RESTE : rien n'est mesuré sur le vrai iPhone depuis ce soir ; à faire avant de fusionner sur main (avec l'accord de Sacha).

## iPhone 13 Pro, 23 h 51 – 23 h 53 (v1743, app de test CC BANC, Survivant à 8, nuages, midi, chalbat=5)
| | rendu ms/image | appels | géométries | pire image | i/s |
|---|---|---|---|---|---|
| AVEC tout | 4,9 – 6,3 | 113 – 214 | ~685 | 56 – 132 ms | 20 stable |
| SANS (`&sans=` toute la liste) | 15,9 – 43,5 | 132 – 249 | ~760 | 83 – **572** ms | 11 – 35, irrégulier |
Rendu ~3× moins cher, plus de gros gel. MAIS les i/s AVEC sont plafonnés à 20 (cad=30) : pas expliqué (chaleur du tel juste après l'installation ? ordre des passes ? `chalbat=5`). À refaire en premier : B puis A, tel froid, sans `chalbat`.

## Branche `bots-saccades` (14/12, v1744) : `?sans=botslisses` (et `?sans=botsacc`)
Rivaux sans saccade : la borne de vol de `presentsur` comptée depuis l'arrivée de la pose, trajectoire prolongée avec l'accélération, heure de l'image. Irrégularité p95 1,8–2,9 m → 0,9–1,0 m au banc. Détails : `passation/BOTS-SACCADES.md`.

## Branche `bots-saccades` (14/12, v1757) : `?sans=ventleger`
Sur téléphone (`ALLEGE`), le vent est dessiné dans la passe WebGL (un appel après le composer) au lieu de la toile 2D plein écran. Captures identiques à l oeil, Commit ÷2 au banc ×4, script dans le bruit ; gain GPU à confirmer sur iPhone. Détails : `passation/VENT-LEGER.md`.
