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
