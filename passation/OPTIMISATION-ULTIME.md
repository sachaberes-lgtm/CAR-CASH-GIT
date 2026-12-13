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
