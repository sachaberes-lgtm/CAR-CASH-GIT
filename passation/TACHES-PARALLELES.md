# Tâches en parallèle — optimisation ultime (13/12/2026, 22 h 30)

Chaque tâche se fait dans sa PROPRE copie, sur sa PROPRE branche, partie de `optimisation-ultime` :
```
git fetch origin && git worktree add -b opti-<nom> ../opti-<nom> origin/optimisation-ultime
```
(Sur ce Mac, les quatre copies existent déjà : `~/cash-car/opti-bugs-survivant-solo`, `opti-petites-multi`, `opti-petites-solo`, `opti-menu-lent`.)

Règles pour toutes : lire `CLAUDE.md` ; `VERSION PRINCIPALE/index.html` est GÉNÉRÉ (`node code/assembler.cjs` puis `--verifier`), commiter `code/` + index.html ensemble ; un `?sans=xxx` par optimisation ; perte d'image gardée par `ALLEGE` (jamais `IS_MOBILE`), même image gardée par `TEL_NATIF` ; en-tête de section daté ; vérifier `node outils/garde-demarrage.cjs`, `sh garde-allege.sh`, `sh garde-charte.sh` ; ne PAS monter sw.js ; ne JAMAIS pousser sur main ; ne pas toucher `code/multi/multi-depart.js` (session Fable) ; pas d'agents secondaires ; banc Chrome lourd seulement sous `~/cash-car/verrou-banc.sh prendre "<nom>"` … `rendre-qui "<nom>"`, jamais de son. Pousser sa branche `opti-<nom>` à la fin, réponse en 5 lignes en français.

## 1. `opti-bugs-survivant-solo` — les 3 bugs Survivant → solo
Voir `passation/audits/AUDIT-REGRESSIONS-SOLO.md`. B1 : le ×2 du jour perdu après une course Survivant (`son/mute-cadeau.js:44` ; choix prudent : une course Survivant ne consomme pas le ×2 et ne marque pas le jour). B2 : le panneau `#muPerdu` bloque les doigts pendant que la course continue. B3 : la moyenne d'aura du solo faussée par les courses Survivant (`seconde-chance.js:584-586`).

## 2. `opti-petites-multi` — petites pistes du multi
Voir `passation/audits/AUDIT-PERF-MULTI.md`, pistes 4 (`multi-coeur.js:548-556`, `?sans=horspiste`, + `matrixAutoUpdate=false`), 6 (`multi-trainees.js`, `?sans=flammesvues`), 8 (`?sans=allocmulti`, `?sans=guettefruits`, `?sans=murelente`, `?sans=filetraf`). Tests `serveur-multi/tests/*` (module `ws` manquant : `NODE_PATH` vers le `node_modules` d'un autre worktree).

## 3. `opti-petites-solo` — petites pistes du solo
Voir `passation/audits/AUDIT-PERF-SOLO.md`, pistes 3 (`nbReflet`, `daFile` : background-position → translateX), 5 (`hccTick` 1×/s), 7 (auto-école : `VP` au lieu d'`innerWidth`, mesure au changement), 8 (`CAM_HEROS`, allocations des billets). Ne pas toucher `code/multi/`.

## 4. `opti-menu-lent` — menu à 14 i/s sur iPhone chaud
Mesuré sur l'iPhone 13 Pro (th=2, K=5) : au menu, ~70 ms entre deux images, 50–60 appels ; en course 30 i/s. Chercher dans `code/moteur/boucle-1.js` (`hcSaute`, `cadSauteH`, `HC`, `PFR_ON`) et `pilote-qualite.js`. Si voulu, le dire et ne rien changer ; si deux limiteurs se cumulent, corriger avec `?sans=xxx` et vérifier au banc Chrome `?tel=1`.

## 5. (si un ordi est libre) `opti-banc-multi` — le banc iPhone du Survivant
`app-ios/natif/natif.js`, mode `chaleur=multi` : avec une sauvegarde neuve (`__ccBancChaleur`), l'essai `&essai=1&bots=7` ne part pas (course d'apprentissage puis écran de fin). Marquer l'auto-école faite (`SAVE.d.tuto`, `permis`) avant l'essai. Outil : `sh app-ios/outils/app-banc.sh`. Pas d'iPhone sans l'accord de Sacha.

## Rassemblement
Quand une tâche est finie, sa branche est fusionnée dans `optimisation-ultime` (par la session principale, index.html réassemblé après fusion). Puis : sw.js +1, gardes, tests multi, `npm run sync`, build Release prêt (sans archive), passation.

## 6. `opti-gels` — d'où viennent les gels de 100 à 200 ms (FABLE conseillé)
AUDIT-PERF-SOLO piste 1. Boîte noire de la vraie app : trous jusqu'à 197 ms hors boucle, « 155 s de gels » sur une course multi. Ajouter à la boîte noire (`cashcarErr`, `?perfrec=2`) ce qui s'est passé juste avant chaque gel (liaison de shaders après pré-bâti, travailleur de la grotte, premier envoi de textures, ramasse-miettes), le mesurer au banc Chrome format iPhone (`?tel=1`), puis corriger la première cause trouvée avec un `?sans=`.

## 7. `opti-demarrage-froid` — premier lancement après installation (FABLE conseillé)
Mesuré sur l'iPhone ce soir : juste après l'installation, « prêt en 30,1 s : lier 11 351 ms » (plafond de 30 s atteint), 144 programmes à 142 ms chacun, puis un gel de 4,2 s (getProgramParameter 929 ms). Au 2e lancement : prêt en 7,4 s. Fichiers : `code/interface/vignette-moteur.js` (`lierDemarrage`, `FROID`, `froidVraie`), `code/moteur/intro-161.js`. But : que le tout premier lancement (celui des nouveaux joueurs) ne fige pas. Mesurer au banc Chrome avec cache vidé ; ne pas toucher l'iPhone sans l'accord de Sacha.

### Fait (13/12/2026, session opti-demarrage-froid, branche `opti-demarrage-froid`)
- **Cause trouvée au banc** : la liaison ne bloque plus, mais les PREMIERS DESSINS de chaque programme (Metal fabrique alors son « pipeline », 10 à 50 ms chacun) tombent en paquets : 36 dans la 1re vraie image sous le film (gel 1,7 s), puis la scène entière d'un bloc au menu (0,9 s). Le banc ne le voyait pas : nouvelle option `--pipe <ms>` (le 1er dessin de chaque programme coûte <ms>), plus `--gl 1` (appels GL des images longues) et `--profil 1` (profil processeur des 3 pires trous) dans `outils/banc-demarrage/lancement-froid.cjs`.
- **Correction « LE FILM DESSINE LE RESTE »** (`code/interface/vignette-moteur.js`, appel dans `code/moteur/intro-161.js`, `code/rendu/ciel2.js`) : pendant le film, à froid seulement (`FROID.on`), le jeu dessine hors écran ce que la puce vient de lier, peu à la fois (passes, ciel, scène par lots, étapes rejouées), avec un budget qui suit le pas du film ; au menu, le reste au même budget. Interrupteur : **`?sans=filmdessine`**. Mesures : `dbgFroid().dessin`.
- **Mesuré** (`--froid 1 --cpu 4 --lien 142 --pipe 30`, `?carte=espace&meteo=matin&pistegraine=777`, 2 avec + 2 sans, alternés, PC chargé) :
  | | sans (avant) | avec |
  |---|---|---|
  | pire image du film | 1,85 / 1,89 s | 0,72 / 0,73 s |
  | pire image du menu | 0,90 / 0,88 s | 0,17 / 0,40 s |
  | tout fini (chauffe terminée) | 44,8 s | 40,3 / 40,7 s |
  | boule prête | 37,2 / 37,8 s | 40,3 / 40,7 s |
- **Prix** : la boule est prête ~3 s plus tard (`FD_TARD` = 4 s laissées aux lots avant les vraies images). À régler sur iPhone si gênant (baisser `FD_TARD`).
- **Cache chaud (2e lancement)** : la correction ne s'arme pas (`FROID.on` faux dans les 4 passages). `--cpu 4`, même carte, après un passage de chauffe : boule prête 35,6 / 28,3 s avec, 27,2 / 35,2 s sans ; pire image du menu 0,20 / 0,37 s avec, 0,18 / 0,37 s sans → pas plus lent (l'écart vient du PC chargé).
- **Pas prouvé** : rien sur iPhone (lignes brutes du 1er lancement restées sur le Mac, `~/cash-car/ios-ultime-mesures`) ; le banc SIMULE la liaison lente et le coût du 1er dessin. Le gel restant de 0,7 s est la 1re vraie image composée (profil : travail GPU + drawImage du film).
- Gardes : `garde-demarrage`, `garde-allege`, `garde-charte`, `assembler --verifier` OK. sw.js NON monté (au rassemblement).

## 8. `opti-outils-banc` — petits outils (Opus, rapide)
`outils/banc-perf/lire-banc.sh` et `lire-vol.sh` prennent le premier dossier localStorage de l'app, qui est maintenant celui d'AdMob : choisir celui qui contient `cashcarErr`, et accepter aussi l'app de mesure `com.sachaberes.carcash.banc`. Puis la tâche 5 (banc iPhone du Survivant) si personne ne l'a prise.
