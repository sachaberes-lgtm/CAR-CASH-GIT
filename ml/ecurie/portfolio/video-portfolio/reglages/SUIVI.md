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

## 2. Charte — en cours

## 3. Son — à faire

## Journal

| quand | quoi |
|---|---|
| 6/12 matin | sonde des encodeurs du navigateur ; ffmpeg arrive (session chef) → libx264 ; disque plein (un journal du studio de 9,6 Go), signalé |
| 6/12 | mesure de qualité CRF 12-18 ; encodeur commun ; preuve d'assemblage OK (paquets à l'octet, images au bit, AVFoundation) ; `REGLAGES-PRETS` |
