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

**Résultat (13/12, session opti-menu-lent) : VOULU, rien changé.** Un seul limiteur : `hcRepos` (`moteur/cadence.js:472`) rend `reposLongMs` = 66,7 ms (15 i/s) au menu quand aucun geste depuis 60 s (un banc qui ne touche jamais l'écran y est d'office) ou, au garage/boutique, téléphone SERIOUS (th ≥ 2, `mchVoulu`) après 10 s sans geste (LE MENU AU CHAUD, 18/11). L'écran chaud ne livre que ~30 images/s irrégulières : avec la tolérance `CAD.tol` = 16,7 ms, une image sur deux passe → 60–70 ms (simulé : 59 ms à 36 Hz, 66,7 à 30 Hz). Deux limiteurs cumulés donneraient ~100 ms. `cadSauteH` ne joue pas (CAD.on faux au menu, sinon `hcSaute` se coupe) ; le plafond `fpsSaute` est coupé quand `HC.on`. Le premier toucher rend 60 puis 30 i/s ; l'écran-titre reste à 30 à SERIOUS (`ACC_SOUPLE`). Pour mesurer le menu « vu par un joueur », le banc doit toucher l'écran (ou `?repos=0`).

## 5. (si un ordi est libre) `opti-banc-multi` — le banc iPhone du Survivant
`app-ios/natif/natif.js`, mode `chaleur=multi` : avec une sauvegarde neuve (`__ccBancChaleur`), l'essai `&essai=1&bots=7` ne part pas (course d'apprentissage puis écran de fin). Marquer l'auto-école faite (`SAVE.d.tuto`, `permis`) avant l'essai. Outil : `sh app-ios/outils/app-banc.sh`. Pas d'iPhone sans l'accord de Sacha.

## Rassemblement
Quand une tâche est finie, sa branche est fusionnée dans `optimisation-ultime` (par la session principale, index.html réassemblé après fusion). Puis : sw.js +1, gardes, tests multi, `npm run sync`, build Release prêt (sans archive), passation.

## 6. `opti-gels` — d'où viennent les gels de 100 à 200 ms (FABLE conseillé)
AUDIT-PERF-SOLO piste 1. Boîte noire de la vraie app : trous jusqu'à 197 ms hors boucle, « 155 s de gels » sur une course multi. Ajouter à la boîte noire (`cashcarErr`, `?perfrec=2`) ce qui s'est passé juste avant chaque gel (liaison de shaders après pré-bâti, travailleur de la grotte, premier envoi de textures, ramasse-miettes), le mesurer au banc Chrome format iPhone (`?tel=1`), puis corriger la première cause trouvée avec un `?sans=`.

## 7. `opti-demarrage-froid` — premier lancement après installation (FABLE conseillé)
Mesuré sur l'iPhone ce soir : juste après l'installation, « prêt en 30,1 s : lier 11 351 ms » (plafond de 30 s atteint), 144 programmes à 142 ms chacun, puis un gel de 4,2 s (getProgramParameter 929 ms). Au 2e lancement : prêt en 7,4 s. Fichiers : `code/interface/vignette-moteur.js` (`lierDemarrage`, `FROID`, `froidVraie`), `code/moteur/intro-161.js`. But : que le tout premier lancement (celui des nouveaux joueurs) ne fige pas. Mesurer au banc Chrome avec cache vidé ; ne pas toucher l'iPhone sans l'accord de Sacha.

## 8. `opti-outils-banc` — petits outils (Opus, rapide)
`outils/banc-perf/lire-banc.sh` et `lire-vol.sh` prennent le premier dossier localStorage de l'app, qui est maintenant celui d'AdMob : choisir celui qui contient `cashcarErr`, et accepter aussi l'app de mesure `com.sachaberes.carcash.banc`. Puis la tâche 5 (banc iPhone du Survivant) si personne ne l'a prise.

## FILE DU MAC (gérée par la session principale, 22 h 30)
Les tâches 6 et 7 sont pour le Ryzen (banc Chrome possible). La tâche 8 (et la 5) demande un Mac (xcrun, Xcode) : prise par le Mac.
À LA TOUTE FIN de chaque tâche du Mac (après le commit et la poussée de sa branche) : `touch ~/cash-car/.fini-sessions/<nom-de-la-branche>`.

## 9. `opti-multi-loin` — pistes multi 2, 3 et 5 (multi-depart.js est libre maintenant)
AUDIT-PERF-MULTI : piste 2 (au-delà de ~220 m, la rivale ne va plus au GPU, le point de couleur DOM la montre déjà ; `?sans=lodbrume`), piste 3 (ombres des rivales coupées au loin, mesurer d'abord avec `dbgDessinAutres()` ; `?sans=ombreloin`), piste 5 (étiquettes et points de couleur : opacité arrondie au dixième, points à 15 i/s au loin, `multi-depart.js:852/863`, `multi.css:177` ; `?sans=etiqlegere`). Le LOD lointain de Fable est déjà là (`?sans=lodloin`) : ne pas le casser. Banc : `node outils/multi/banc-perf-multi.cjs --appels=18` avec `NODE_PATH=/Users/sachaberes/cash-car/multi-mobile/serveur-multi/node_modules` et des ports à soi, sous le verrou.

**Résultat (13/12, session opti-multi-loin, branche `opti-multi-loin`) : FAIT, tout sous ALLEGE.** `multi-depart.js` : une seule règle pose les calques d'une caisse (`lodPoser`, appelée aux bascules seulement ; au bit près l'ancien résultat si brume et ombre coupées).
- Piste 2 `?sans=lodbrume` : au-delà de 220 m (retour < 200), plus rien de la rivale au GPU (pièces, maillage du lointain, lueurs, ailes, mandataires d'ombre) ; ses flammes instanciées la sautent (`multi-trainees.js`). Le point DOM reste.
- Piste 3 `?sans=ombreloin` : soleil rasant (~6°), la fenêtre d'ombre porte jusqu'à ~180 m dans l'axe du soleil, donc pas déjà coupée : au-delà de 60 m (retour < 50), les mandataires MOBA sortent de la passe d'ombre.
- Piste 5 `?sans=etiqlegere` : opacité des étiquettes au dixième, point bougé seulement à partir de 2 px et 15 fois/s au plus au-delà de 140 m ; `will-change` du point sous `html.muLeger` seulement (le PC le perd).
- MESURÉ sur la MÊME image (`dbgLodAutres('ab')`, banc `?tel=1` à 8, toutes les 5 s) : de 16 à 36 appels de caisses en moins dès que des rivales passent 220 m (35 → 0 à t = 45 s) ; ombres 18 → 13 et 12 → 8 quand le peloton est groupé, 0 de gain ensuite (rivales hors de la fenêtre). Piste 5 non mesurée (temps de style, trop bruité sur le Mac).
- Vu en passant : à t = 65 s, une seule rivale à 54 m coûtait 18 appels d'ombre (ses mandataires morts ? `dbgMobaOmbre().multi`), à regarder.

## 10. `opti-verif-lod` — voir le LOD lointain à l'œil (banc Chrome, captures)
Au banc Chrome format iPhone (`?tel=1`, Survivant à 8 : `?dev=1&lecon=non&plaque=0&essai=1&palier=1&carte=nuages&bots=7&tel=1`, serveur local comme en 9), faire des captures d'une rivale qui passe la barre des 100 m (avec et sans `?sans=lodloin`), vérifier la teinte (la peinture doit être la même, pas blanche, pas trop sombre ; réglage `?lodteinte=`) et que le saut ne se voit pas. Corriger seulement si c'est clairement faux. Mettre les captures dans `passation/captures-lod/` et 5 lignes de constat dans `passation/OPTIMISATION-ULTIME.md`.

## 11. `opti-grotte` — les tranches du pré-bâti de la grotte (30–66 ms)
`passation/MULTI-TEL-FLUIDE.md` : le pré-bâti de la carte suivante (PREB.mu) a fait tomber les portails de 4,9–7,8 s à quelques dizaines de ms au banc, mais les étapes du pré-bâti de la GROTTE durent encore 30–66 ms (une image ratée à chaque fois ; la boîte noire de la vraie app note aussi « grotte worker 2210 ms »). Fichiers : `code/moteur/piste-prebati.js` (PREB, PVE, tranches), le travailleur de la grotte (`grep -rn "grotte" code/maps code/moteur | grep -i "worker\|tranche"`). But : aucune tranche au-dessus de ~12 ms sur téléphone (`ALLEGE`), en coupant les étapes longues en plus petites ; `?sans=grottefine`. Mesurer avant/après au banc Chrome `?tel=1` (carte grotte en solo, puis Survivant), sous le verrou, sans son. Ne pas toucher `code/multi/`.

## POUR LE RYZEN (à faire dans tous les cas, 22 h 40)
### 12. `verif-globale-avant` — tous les tests sur la branche réunie
Sur `origin/optimisation-ultime` (lecture + tests, aucune optimisation) : lancer TOUS les tests du multi (`serveur-multi/tests/*`, `outils/multi/banc-tel-survivant.cjs`, `outils/multi/banc-deux-joueurs.cjs`) et un banc solo Chrome format iPhone (`?tel=1`) sur 3 cartes, sans son. Comparer avec `origin/main` (même machine, mêmes réglages) : erreurs JS, i/s, appels de dessin, trous > 50 ms. Écrire le constat dans `passation/VERIF-GLOBALE.md` sur la branche `verif-globale-avant` et la pousser. Ne rien corriger : seulement lister ce qui casse, avec fichier:ligne si trouvé.
### 13. `test-chocs-reels` — le test `chocs-reels` intermittent
`passation/VERIF-MULTI-MOBILE.md` : `serveur-multi/tests` `chocs-reels` échoue 1 fois sur 9 depuis `multi-jouabilite` (« chacun sur sa ligne, écartés de plus de 2,9 m : aucun choc » raté ; cause probable : le gel de 3 s au portail, `code/multi/multi-portail.js`, PVE.ph 4, pendant l'écartement). Trouver si c'est le test ou un vrai faux choc au portail ; corriger le bon côté ; 9/9 à 3 reprises. Branche `test-chocs-reels`.
### 14. `bots-photos-habit` — les photos des bots en peinture d'usine
`passation/VERIF-MULTI-MOBILE.md` : sur les photos de la recherche de partie et du classement final, les bots sont en peinture d'usine (`carPhoto`), alors qu'en course ils portent leur habit (`bots-realistes`). Faire passer l'habit du bot à la photo. Vérifier par captures au banc Chrome. Branche `bots-photos-habit`. Ne pas toucher `code/multi/multi-depart.js` (une session du Mac y travaille).

## 15. `opti-memoire-multi` — mémoire du Survivant (Mac)
Mesuré sur l'iPhone : ~860 géométries en Survivant contre ~560 en solo ; boîte noire de la vraie app : 1359 → 1477 géométries en multi. Chaque bot a-t-il ses propres copies de géométries / matières / textures pour un même modèle de voiture (`code/multi/multi-depart.js` `D.vraie`, `D.souder`, `MOBA_modele`, LOD lointain de Fable) ? Partager ce qui peut l'être entre bots du même modèle (même image), libérer (`dispose`) ce qui reste après une partie (vérifier qu'après 3 parties Survivant de suite le compte de géométries/textures revient au même : `renderer.info.memory`). `?sans=partagebots`. Mesurer au banc Chrome `?tel=1` (7 bots) sous le verrou, avec `NODE_PATH=/Users/sachaberes/cash-car/multi-mobile/serveur-multi/node_modules`.

## 16. `tests-multi-rouges` — tests du multi déjà rouges (Mac)
Session opti-petites-multi : `serveur-multi/tests` `bots-traces` et `pouvoirs-reels` échouent AUSSI sur la base (avant ses changements) ; `clients-reels` rate parfois « mort annoncée en moins de 300 ms » (jusqu'à 4,3 s quand la machine est chargée). Pour chacun : test périmé (le jeu a changé volontairement : bots 3 s au portail, portail à trois feux…) ou vrai bug ? Corriger le bon côté. Ne pas toucher `code/multi/multi-depart.js` (un agent y travaille). Lancer les tests avec `NODE_PATH=/Users/sachaberes/cash-car/multi-mobile/serveur-multi/node_modules`.
**Résultat (13/12, session opti-memoire-multi, branche `opti-memoire-multi`) : FAIT et MESURÉ.** `multi-depart.js`, section « LES CAISSES DES BOTS PARTAGÉES, PUIS RENDUES APRÈS LA PARTIE ».
- Cause : chaque modèle gardé (`VRAIES`, une voiture + un habit) clonait ses géométries pièce par pièce (les 4 roues = 4 copies ; deux bots dans la même voiture, peinture différente = deux jeux) ; et le cache gardait jusqu'à 12 modèles (+ ceux de la salle) même après la partie. Pas de copie par bot (les copies `T.clone(true)` partagent déjà) ; textures : pas de fuite (139–144 du début à la fin).
- `?sans=partagebots` : en fin de `D.vraie`, chaque géométrie est comparée (empreinte FNV/murmur, puis octet par octet) à celles des modèles gardés ; identique → le même objet (même image au bit près), avec un compte par géométrie (un modèle qui part ne libère que ce que plus personne ne porte). Coût : ~6 ms par modèle sur le Mac, pendant le chargement.
- `?sans=videbots` (ALLEGE seulement ; le PC garde son cache de 12) : au chargement, les modèles hors de la salle partent ; tous partent à `MULTI.quitter`.
- MESURÉ (banc `outils/multi/banc-memoire-multi.cjs`, `?tel=1`, 7 bots NEUFS à chaque partie, 3 parties de suite puis MENU) : géométries en course AVANT 919 / 1131 / 1199, menu après 1147 (14 modèles gardés) ; APRÈS 859 / 843 / 878, menu après 703 (0 modèle). Géométries des modèles par partie : 184 → 96–123. En fin de partie, hors modèles : 684 → 750 → 751 (stable dès la 2e ; le +66 de la 1re existe aussi avant).
- Reste : au menu après le multi, ~+170–200 géométries de plus qu'au menu frais (pas des bots : piste/décor de la partie ? à regarder). Crochets : `dbgMemoireMulti()`, `dbgEssaiEncore()` (essai : bots neufs et relance ; `'menu'`).

## POUR LE RYZEN — dernière minute (23 h 05)
### 17. `verif-toutes-cartes` — chaque carte et chaque écran, sans erreur
Sur `origin/optimisation-ultime` (v1740), banc Chrome format iPhone (`?tel=1`), sans son : lancer une course de 60 s sur CHAQUE carte (et chaque météo si rapide), plus garage, boutique, missions, écran de fin, une partie Survivant à 8 (serveur local). Relever toute erreur JS (`cashcarErr`, console), image noire ou figée, i/s anormaux. Ne rien corriger : écrire la liste dans `passation/VERIF-CARTES.md` sur la branche `verif-toutes-cartes` et la pousser.
### 18. `verif-interrupteurs` — chaque `?sans=` de ce soir revient bien à l'avant
Liste : `lodloin, lodbrume, ombreloin, etiqlegere, horspiste, flammesvues, allocmulti, guettefruits, murelente, filetraf, partagebots, videbots, hcclent, ecolelente, hudglisse` (+ ceux des branches `opti-grotte` et `opti-restes-multi` si fusionnées). Pour chacun : la page charge, une course (solo ou Survivant selon le cas) tourne 30 s sans erreur JS avec l'interrupteur. Constat dans `passation/VERIF-INTERRUPTEURS.md` sur la branche `verif-interrupteurs`, poussée. Ne rien corriger.
**Fait (13/12 soir, branche `tests-multi-rouges`, seuls des tests ont changé, aucun code du jeu) :**
- `bots-traces` « pas de fin en 15 s » : test PÉRIMÉ. `mourir` (`client-reel.cjs`) appelait `explode('test')`, que la seconde chance du multi ignorait (ou sa reprise `CHANCE.inv` 1,2 s, ou un témoin en chute) : le témoin roulait encore. Corrigé : `MULTI._chanceMu=true;CHANCE.inv=0` avant. Les poses montrées après la mort du témoin (spectateur) ne comptent plus dans l'écart.
- `pouvoirs-reels` GRENADE : test PÉRIMÉ. En 700 ms B n'atteint pas toujours sa ligne à +1,5 m, il reste à gauche de A, et le jeu le pousse donc à gauche (comme prévu, `multi-pouvoirs.js` `P.subir`). Le test ne mesurait que vers la droite ; il mesure maintenant du côté de la poussée reçue. 12/12.
- `clients-reels` « mort annoncée < 300 ms » : TEST trop strict sur une machine chargée. Le serveur diffuse l'annonce dans la même tâche que la mort ; les secondes de retard viennent du gel du processus client qui la reçoit. Le client note `gel`, et le contrôle déduit ce gel (le délai brut reste affiché). 13/13.
- RESTE OUVERT : `bots-traces` « caisse affichée ↔ trace : p95 sous 1,5 m » échoue encore 3 fois sur 3 (p95 1,8 à 3,2 m, pointes de 15 à 27 m AVANT la mort du témoin). Vrai écart de l'affichage des bots ou seuil périmé : non tranché (piste : l'heure des portails, `bots.cjs` `palierA`).
