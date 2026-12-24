# Session finale ordinateur — état au 24/12/2026, 23 h

Branche `finale-ordinateur` (dossier `CASH-CAR-finale-ordi`). RIEN n'est poussé ni publié ; `cashcar-vNNN` pas encore monté (main = v1790).
Elle contient aussi la branche `optimisation-ordi-vercel` faite sur le Mac (nuages sans fentes, halo rond) : ces deux-là changent AUSSI le téléphone.

## Fait (ordinateur seulement, le téléphone garde son image)
- Forêt de Jade refaite (`code/maps/jade-foret.js`, `?sans=jadeforet`, `?sans=jadelisiere`).
- L'air de Jade : brume couleur du ciel, mer de nuages jusqu'à l'horizon (`JADE_AIR`, `?sans=jadeair`) ; orage et nuit lisibles ; lueur de l'heure derrière les monts peints.
- Le grain de la roche lu dans une texture 3D (`JADE_GRAIN`, `?sans=jadegrain`) : 163 → 120-128 ms et 184 → 133-136 ms par image sur la puce Intel P530, même aspect.
- Lissage temporel sur toutes les cartes (`code/rendu/lissage-temporel.js`, `?sans=lisse`, `dbgLissage()`).
- Grain fin de la route de près (`BETON_FIN`, `?sans=betonfin`), étiré avec la vitesse (sinon il grésille : 16 ‰).
- Accueil : GARAGE, ACHAT, RÉGLAGES n'ont plus la première rangée de pixels rognée sur une petite fenêtre (téléphone compris).

## Mesuré
- Clignotement à Jade (graine 7, midi, 1920×1080, pas de 8 cm) : 6,26 ‰ sans lissage, 1,2 à 1,7 ‰ avec.
- Coût du lissage : dans le bruit de la mesure (116/124, 160/152, 159/157 ms, puis 91/89/86).
- Téléphone (`?tel=1`, Jade midi), contre `d1fef27c7` : 99 programmes de la carte graphique sur 99 identiques, à une ligne vide près ; mêmes nombres de formes et de textures.
- Changements de finesse des monts en avançant (pas de 10 cm, lissage coupé, 3 endroits de 12 m) : aucun saut de grande surface.

## Regardé
Jade midi, soir, matin, orage (graines 7 et 23) ; nuages, ville, orbite, grotte en vraie course (pas de traînée d'image) ; accueil, garage, achat, réglages, missions, choix du mode, pause, explosion, série de connexion dans la vraie page.
⚠ `labo.cjs` photographie un canyon bâti autour de la route du MENU : pour le canyon, `outils/banc-routes/canyon-final/oeil.cjs`.

## Reste
1. Réunir `claude/chargement-fluide-421402`, `claude/detection-ordinateur-73e02f`, `claude/canyon-sans-defaut-aed9c1`, `claude/cartes-peaufinees-e17a91` (index.html : recoller depuis `code/`).
2. Contrôle avant / après de toutes les cartes sur l'ensemble réuni, montée de version, puis l'accord de Sacha avant `main`.
Banc : `node outils/banc-clignote/labo.cjs` (mode d'emploi en tête ; `--chauffe 10` avec le lissage).
