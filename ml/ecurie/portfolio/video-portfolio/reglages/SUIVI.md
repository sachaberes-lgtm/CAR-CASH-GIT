# Suivi de la session `charte-son` (réglages, charte, son)

Branche : `claude/video-charte-son-f87752` (partie de `video-portfolio`). Labo : `$VIDEO_LABO/charte-son/`. État court : `$VIDEO_LABO/etat/charte-son.md`.

## 1. Réglages — LIVRÉS le 6/12 (signal `REGLAGES-PRETS`)

- `reglages.json` : la seule source des chiffres (image, libx264, couleur, son, étalonnage, lueur, avcC de référence).
- `encodeur.js` (navigateur) + `serveur.cjs` (ffmpeg) : l'encodeur commun ; `lancer-page.cjs` : la page sans fenêtre, muette, sous verrou.
- `verifier.cjs`, `comparer.cjs`, `assembler.cjs` (avec `--preuve`), `essai/lire-avfoundation.swift`.
- `etalonnage.js` (+ `etalonnage.cube`, même courbe, sans la lueur), `mp4.js` (pour le secours WebCodecs et la lecture des structures).
- Preuve : `essai/preuve-assemblage-6-12.json` ; mode d'emploi et pièges : `LISEZ-MOI.md`.

Décisions prises seul (réversibles, notées pour Sacha) :
- libx264 `slow` CRF 14 plutôt que 16 ou 18 : environ 1,2 dB de mieux sur la pire image, pour un fichier 20 % plus gros. Le disque le permet (cinq
  minutes ≈ 1 Go).
- Pas d'intermédiaire ProRes : 220 Mb/s en 1080p60, soit 2 Go par chapitre de 80 s, au-delà du budget disque de 3 Go par session. Le CRF 14
  sert d'intermédiaire, et il est déjà au format final.
- Le son des chapitres en WAV flottant à côté du MP4, et une seule compression AAC à la fin : coller des AAC laisserait un trou d'amorce à chaque
  jointure.

## 2. Charte — LIVRÉE le 6/12 (signal `CHARTE-PRETE`, mode d'emploi `charte/LISEZ-MOI.md`, guide `demandes/charte-son-pour-tous-charte.md`)
- Police du jeu relevée en matrices 8 × 8 (`charte/police.js`), palette du jeu, grille (marges 96, ancrage bas gauche x 96 / ligne 984),
  courbes, douze composants purs (`charte/charte.js`), planche de démonstration sur les images les plus claires du jeu (`charte/planche.html`).
- v1 accordée sous conditions par la chef (validation/charte-v1-VERDICT.md), corrigée en v2 :
  - lisibilité sur le jeu (ombre portée dure + halo sombre) ; aucun texte sous 42 px ;
  - titre « 2 · LE JEU » sur une ligne, place fixe, lisible à l'image 6 ;
  - phrase entière en 0,5 s ; phrase-clé 56 px ; chrono sans roulement ;
  - carton sur le jeu assombri ; signature 42 px.
- Bug trouvé par ch1 et corrigé : le logo passait par le brun (une couleur `rgb(…)` re-mélangée était refusée par la toile).

## 3. Son — LIVRÉ (signaux `SON-PRET-partiel` puis `SON-PRET`, mode d'emploi `son/LISEZ-MOI.md`)
- Carte des temps de toutes les boucles : premier temps fort = premier échantillon musical ; amorce AAC 0,047891 s ; grilles à ±2 ms.
  Réponses aux sept chapitres dans `demandes/charte-son-pour-chN.md` et `charte-son-pour-tous-temps.md`.
- Sons du jeu extraits (397 prises, 240 sons) ; outil de mixage d'un chapitre (sons du studio posés seuls depuis `sons.json`) ;
  mixage final -14 LUFS préparé.
- Sons fabriqués à partir des sons du jeu (`son/fabriquer-sons.cjs`) : désintégration 8 bits, souffle grave qui monte, souffle tenu.
- Le son de conduite du jeu (`son/conduite.html`) : nitro, vent, roulement et bus du jeu, rendus hors ligne à l'image près depuis le
  `sons.json` du studio, en EXÉCUTANT le code du jeu (24 fonctions extraites de `code/` par leur nom) ; `mixer.cjs` le pose (`pistes`).
- Pas de moteur : le jeu publié n'en a plus depuis le 17/11 (décision de Sacha) ; la vidéo ne lui en invente pas.
- Silences avant impact (règle commune, verdict SON-PRET) : `"silences"` dans `mixer.cjs`, 0,5 s à −40 dB avant chaque choc, mesurés
  (`son/sonie.cjs`, BS.1770, vérifié contre ffmpeg) puis remesurés par `masteriser.cjs` après le gain.

## Journal

| quand | quoi |
|---|---|
| 6/12 matin | sonde des encodeurs du navigateur ; ffmpeg arrive (session chef) → libx264 ; disque plein (un journal du studio de 9,6 Go), signalé |
| 6/12 | mesure de qualité CRF 12-18 ; encodeur commun ; preuve d'assemblage OK (paquets à l'octet, images au bit, AVFoundation) ; `REGLAGES-PRETS` |
| 6/12, 3 h 40 | lecteur de plans image par image (exact) ; `REGLAGES-PRETS-v2` ; étalonnage commun proposé au studio (sans réponse) |
| 6/12, 4 h | carte des temps (détection étalonnée, grille vérifiée contre boucles.py) ; réponses aux chapitres |
| 6/12, 4 h 30 | sons du jeu extraits, mixage d'un chapitre, mixage final préparé ; `SON-PRET-partiel` ; la planche de la charte attend le verrou |
| 6/12, 5 h | sons fabriqués ; charte « le jeu d'abord » : lisibilité sur images claires, revue sévère à l'image |
| 6/12, 5 h 45 | verdict de la chef appliqué (charte v2) ; logo brun corrigé ; `CHARTE-PRETE` ; guide pour les chapitres |
| 6/12, 5 h 55 | contrôle de la chef : le but du compteur (« → 30 ») ; le zigzag signalé est l'éclair du jeu dans la photo, pas la charte |
| 6/12, 6 h | le son de conduite du jeu rendu à l'image près (nitro, vent, roulement) ; `SON-PRET` ; guide son pour les chapitres |
| 6/12, 5 h 15 | SON-PRET accordé ; la règle des silences avant impact faite dans le mixeur et contrôlée au master (essai : −56 LUFS dans la tranche) |
| 6/12, 7 h | étalonnage : taches noires (NaN > 1) corrigées (d801b9ed5) ; navigateur.cjs rend sa place par rendre-qui |
| 6/12, 7 h 40 | film de travail v1 (5:00, maquette + essais tournés, son sur la grille, −14 LUFS) soumis ; v2 à 9 h, v3 à 11 h |
