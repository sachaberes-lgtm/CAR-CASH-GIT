# Studio — suivi

Session `studio`, branche `claude/video-studio-fadcd6` (partie de `video-portfolio`). Le mode d'emploi : `LISEZ-MOI.md`.

## Les fichiers

| fichier | rôle |
|---|---|
| `tourner.js` | le chef de plateau : courses sans écran, disque, verrous, serveur, navigateur, journal |
| `serveur.js` | sert le vrai jeu (comme la salle de projection), les rejeux, la course sans écran ; contrôle ; ffmpeg ; annexes |
| `studio.html` | passe 1 (contrôle et poses) et passe 2 (fantômes, caméra, rendu 4K, accumulation, étalonnage, planche, sons) |
| `cameras.js` | les caméras, la courbe de temps, le lissage (calcul pur, testable dans Node) |
| `navigateur.js` | Chrome sans fenêtre, profil neuf, port libre, fermé par son profil |
| `faire-rejeu.js` | fabrique un rejeu (régime max par défaut) |
| `plans/` | `essai-meute-10s.json` (l'essai), `sonde.json` |

## Réglages utilisés

- Jeu : cashcar-v1627 (empreinte e7e1eed4718f), le jeu de la branche, régime max, `&poste=3&pcpx=…&pcmin=1&fps=0`, `dbgQual(0)`, pas de tremblement.
- Rendu 3840 × 2160 (vérifié par la sonde : canevas et tampon 3840 × 2160, pixelRatio 1), 5 sous-images, obturateur 180°, réduction en lumière
  linéaire (filtre en tente), étalonnage du plan, grain de tramage.
- Encodage (en attendant `REGLAGES-PRETS` de charte-son) : ffmpeg libx264 High, preset slow, CRF 14, GOP 60, yuv420p, BT.709 plage limitée,
  60 i/s CFR, faststart. Le serveur lit `reglages/reglages.json` (champ `video`) dès qu'il est fusionné.

## Journal

| quand | quoi |
|---|---|
| 6/12, 2 h 30 | Lecture du SUIVI, du script, des outils de la mosaïque et des neurones ; relevé du code du jeu (route par zone, caisse `carGroup` à 64 pièces, rendu unique `composer.render`, objets collés à la caméra). |
| 6/12 | Premières pièces : serveur, navigateur, caméras, rejeux d'essai (graine 6000518). |
| 6/12 | **Faute du studio** : un `cat *.log > tout.log` dans le dossier lu par le motif a écrit 9,6 Go et rempli le disque (la session chef l'a effacé). Règle : jamais une sortie dans le dossier qu'un motif lit ; les journaux du studio vont dans `$VIDEO_LABO/studio/journaux/`. |
| 6/12 | ffmpeg installé (session chef) : l'encodage passe par ffmpeg ; Sacha : aucun plan réel, la beauté d'abord. |
| 6/12 | Sonde : le jeu dessine bien en 3840 × 2160 dans le navigateur sans fenêtre. Meute d'essai : 8 bots à main humaine, graine 6000740 (repérée par le casting), régime max. |

## Ce qui reste

- L'essai de 10 s (meute de 8, graine 6000740) : tourner, regarder, corriger, montrer à Sacha.
- La pose longue (centaines de traînées vues du ciel) : à faire, à partir des trajectoires sans écran (pas besoin du navigateur pour chaque course).
- Les touches en direct au-dessus de la voiture (ch6) : le studio peut sortir, par image, les touches de chaque voiture (elles sont dans le rejeu).
- Garder les poses de la passe 1 entre deux tournages du même plan (aujourd'hui elle est refaite à chaque fois).
- Les demandes de ch5 (`$VIDEO_LABO/demandes/ch5-pour-studio.md`) : la mine au palier imposé, les cent crashs.
