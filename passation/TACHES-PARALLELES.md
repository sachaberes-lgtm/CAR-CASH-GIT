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

### RÉSULTAT de la tâche 6 (2026-12-13, branche `opti-gels`, sw.js NON monté)
- **Fait** : LE TÉMOIN DES GELS (`code/moteur/temoin-gels.js`, interrupteur `?sans=temoingels`). Chaque ligne « gel · n trous hors boucle » de la boîte noire (`cashcarErr`) finit maintenant par « · avant : … » = ce qui s'est passé dans les 300 ms avant le trou : liaison de shaders lancée/lue, retour du travailleur de grotte, pré-bâti pris/tranche, construction, programmes/textures/géométries neufs, toile retaillée, ramasse-miettes (appât FinalizationRegistry + chute du tas), décodage musique, cran du pilote, et avec `?perfrec=2` : appels GL lents, classes CSS posées, animations CSS nées (`c.GA`, `c.GH`, `c.GAC` dans la boîte de vol). Correction au passage : le pouls du mouchard lisait « fil libre » un trou où le fil était pris.
- **Banc** : `outils/banc-gels/gels.cjs` (Chrome CDP, `?tel=1`, CPU ×4, trace Chrome avec `--trace 1`), `lire.cjs`, `trace-lire.cjs`, mesures dans `outils/banc-gels/mesures/`.
- **La cause, mesurée (Chrome, PC saturé par l'évolution)** : TOUS les trous hors boucle recouvrent une tâche longue du PROCESSUS DE LA PUCE de Chrome, pas du fil de la page. Sur 101 s (nuages → grotte → jade) : 21 trous hors boucle = 4846 ms (pire 449). Tâches puce ≥ 60 ms : tampon de commandes WebGL ×7 = 1814 ms (pire 454, aux portails et au départ : 1ers dessins de la map neuve), tramage de la page (HUD) ×5 = 1222 ms (pire 381), `Present` ×5 = 840 ms (pire 236).
- **Innocentés** : le ramasse-miettes (4 gros passages = 118 ms en tout, pire 33 ms), le travailleur de grotte (son fil à lui ; ses retours ne précèdent aucun trou), la liaison de shaders après pré-bâti (1 seule liaison lancée sur toute la course).
- **Piège du banc trouvé** : avec un profil Chrome NEUF, 5 faux gels de 130 à 380 ms dans les 20 premières secondes, aux mêmes instants à chaque course (1er affichage d'un effet du HUD : billet, flow qui fuit, flash, palier) = cache de shaders de Chrome vide. Ils disparaissent TOUS au 2e lancement sur le même profil (hors boucle : 1782 ms → 3 trous / 638 ms sur 99 s). Le banc garde donc son profil. Préchauffer le HUD par des clones cachés n'y change rien (essayé : mêmes 5 trous).
- **Rien de corrigé dans le jeu** (consigne : « si rien ne se corrige proprement, le dire ») : ce qui reste à cache chaud est le portail (1 trou de 474 ms précédé de « pré-bâti pris, construction, envoi texImage2D lent, textures neuves ») et des `Present` isolés (jusqu'à 775 ms) qui ne se reproduisent pas d'une course à l'autre = le PC saturé. L'A/B avec/sans `?sans=temoingels` (3 trous / 638 ms contre 24 / 8692 ms, pire 1438) est du bruit de machine, pas un effet. `?pilote=fige` ne change pas les trous du HUD.
- **À faire ensuite** : (1) lire sur le VRAI iPhone les nouvelles lignes « · avant : … » de `cashcarErr` après une course multi — c'est elles qui diront si les 197 ms viennent du portail, du HUD ou d'ailleurs sur WebKit ; (2) piste la plus sérieuse : envoyer les textures de la map suivante pendant le pré-bâti (`renderer.initTexture`) au lieu du 1er dessin après le portail ; (3) `window.dbgPilote` du pilote est écrasé par `code/multi/multi-recompenses.js` (bug ancien, non touché) ; (4) `outils/banc-perf/analyse-vol.py` ne lit pas encore `c.GA`.

## 7. `opti-demarrage-froid` — premier lancement après installation (FABLE conseillé)
Mesuré sur l'iPhone ce soir : juste après l'installation, « prêt en 30,1 s : lier 11 351 ms » (plafond de 30 s atteint), 144 programmes à 142 ms chacun, puis un gel de 4,2 s (getProgramParameter 929 ms). Au 2e lancement : prêt en 7,4 s. Fichiers : `code/interface/vignette-moteur.js` (`lierDemarrage`, `FROID`, `froidVraie`), `code/moteur/intro-161.js`. But : que le tout premier lancement (celui des nouveaux joueurs) ne fige pas. Mesurer au banc Chrome avec cache vidé ; ne pas toucher l'iPhone sans l'accord de Sacha.

## 8. `opti-outils-banc` — petits outils (Opus, rapide)
`outils/banc-perf/lire-banc.sh` et `lire-vol.sh` prennent le premier dossier localStorage de l'app, qui est maintenant celui d'AdMob : choisir celui qui contient `cashcarErr`, et accepter aussi l'app de mesure `com.sachaberes.carcash.banc`. Puis la tâche 5 (banc iPhone du Survivant) si personne ne l'a prise.
