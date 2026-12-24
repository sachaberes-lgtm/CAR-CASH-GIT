# Session finale ordinateur — état au 24/12/2026, 20 h 25 (arrêt : limite d'utilisation atteinte)

Branche `finale-ordinateur` (dossier `CASH-CAR-finale-ordi`). RIEN n'est poussé ni publié ; `cashcar-vNNN` pas encore monté (main = v1790).

## Fait (ordinateur seulement, le téléphone garde son image)
- Forêt de Jade refaite (`code/maps/jade-foret.js`, `?sans=jadeforet`, `?sans=jadelisiere`).
- L'air de Jade : brume couleur du ciel, mer de nuages jusqu'à l'horizon (`JADE_AIR`, `?sans=jadeair`).
- Lissage temporel sur toutes les cartes (`code/rendu/lissage-temporel.js`, `?sans=lisse`, `dbgLissage()`). Clignotement mesuré sur Jade (graine 7, midi, 1920×1080, pas de 8 cm) : 6,26 ‰ sans, 1,68 ‰ avec.

## Pas vérifié
- Le COÛT en images par seconde de la forêt et du lissage (le PC de test est chargé par d'autres programmes : alterner avant / après).
- Le lissage ailleurs qu'à Jade ; boost, nitro, étincelles, portails, menu, garage ; les autres météos et graines de Jade ; `?tel=1` ; `garde-allege.sh` et `vercel-build.sh` sur l'ensemble.

## Reste
1. Le pilote de qualité doit couper le lissage d'abord quand la carte graphique manque (`LISSE.coupe=1`) : à brancher avec la branche `claude/detection-ordinateur-73e02f`.
2. Réunir `claude/chargement-fluide-421402`, `claude/detection-ordinateur-73e02f`, `claude/canyon-sans-defaut-aed9c1`, `claude/cartes-peaufinees-e17a91` (index.html : recoller depuis `code/`).
3. Grain de la route de près, écrans du jeu, contrôle avant / après de toutes les cartes, montée de version, puis l'accord de Sacha avant `main`.
Banc : `node outils/banc-clignote/labo.cjs` (mode d'emploi en tête ; `--chauffe 10` avec le lissage).
