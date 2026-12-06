# Chapitre 3 — Le défi (1:00–1:30) : le suivi

Session `ch3`, branche `claude/video-ch3-le-defi-ecda3e` (partie de `video-portfolio`, fusionnée jusqu'à 08ae8f799). Labo : `$VIDEO_LABO/ch3/`.
À lire avec `DECOUPAGE.md` (chaque plan à l'image près) ; la partition qui le code : `partition.js`.

## Où on en est (6/12/2026)

| quoi | état |
|---|---|
| Découpage à l'image près, calé sur garage-lofi (82 temps/min, 30 s = 41 temps) | **fait** (`DECOUPAGE.md`, version 2) |
| L'échelle, composant commun ch3 / ch6 / ch7 | **livrée** (`echelle/`, signal `ECHELLE-PRETE`) |
| La ville du code (remplace les plans réels, décision de Sacha du 6/12) | **faite** (`ville/ville.js`, données `donnees/ville-du-code.json`) |
| Animatique 1 800 images | **faite** : `$VIDEO_LABO/ch3/ch3-animatique-v1.mp4` (H.264 1080p60, 1 800 images, 30,000 s, ffprobe) ; planche : `ch3-animatique-planche.png` |
| Plans A1–A2 tournés (voiture seule + 12 fantômes) | **attend** `studio` (`STUDIO-PRET`) et `casting` (les courses) ; demandes posées |
| Charte, réglages, carte des temps | **attend** `charte-son` (`CHARTE-PRETE`, `REGLAGES-PRETS`) |
| Essai de 10 s, chapitre complet, planche contact, accord de Sacha | à faire |

## Ce qui est fabriqué et comment

- **Partition** (`partition.js`) : `T(b)` = l'image du temps b ; plans, fantômes, échelle, textes, caméra de la ville, raccord, notes. Un seul
  décalage (`DECALAGE`) à corriger si la carte des temps de `charte-son` place le premier temps fort ailleurs qu'à l'image 0.
- **Animatique** (`animatique/animatique.html`) : le chapitre entier image par image. A1–A2 y sont des **schémas** (route, voiture pixel,
  fantômes qui s'assemblent aux bonnes images), à remplacer par les plans du studio. B et C sont déjà les vraies images du chapitre.
  `?image=N` une image ; `?planche=1` la planche (une image par seconde) ; `?encoder=1` le MP4.
- **Rendu sans écran** : sous le verrou commun, dans la même commande :
  `verrou-banc.sh prendre "ch3" ; VIDEO_LABO=<labo> node outils/rendre.js "animatique.html?encoder=1&nom=x.mp4" ; verrou-banc.sh rendre`
  (Chrome de l'ordinateur sans fenêtre et muet, profil neuf jeté après, groupe de processus tué ; 47 s pour 1 800 images).
- **Voir en direct** : `outils/serveur.js` (port 8793 ; entrée `ch3-animatique` du `.claude/launch.json` local, non commité).

## Les décisions prises seul (réversibles)

- **Toutes les coupes sur les temps** ; le titre (1 s) posé SUR le premier plan, pas devant.
- **Les 30 voitures du chapitre 3 en contour** (le but), l'expert plein (il existe). Au chapitre 6, 1 à 6 se remplissent.
- **1:20–1:30 = la ville du code** : une tour par fichier, façade = profil réel de ses lignes ; le jeu en néons, le machine learning en or.
- **Raccord 100 % jeu** : la ville s'éteint, l'avenue rose devient une ligne horizontale au milieu de l'écran (dernière image), qui ouvre ch4.
- **Les capitales accentuées** : la police pixel n'en a pas (É s'y dessine en é) ; la page dessine E puis l'accent en deux pixels.

## Les chiffres et leurs sources

Aucun chiffre n'est affiché à l'écran dans ce chapitre. Ce que les images encodent :

| ce qu'on voit | la source |
|---|---|
| 30 barreaux, l'expert à part | le plan de Sacha (24/11, 28/11 : un niveau par palier, 1 à 30, plus l'expert ; `ml/ecurie/PASSATION.md` § 1). **Ce sont des places à remplir, pas 30 bots** : à main humaine seuls 1 à 6 existent (`ml/ecurie/ECHELLE.md`). D'où les contours. |
| 350 tours néon (le jeu), 103 419 lignes | `code/ORDRE.txt`, compté par `outils/ville-du-code.js` (commit 08ae8f799) |
| 515 tours d'or (le machine learning), 94 819 lignes | `git ls-files ml/bot ml/evolution ml/ecurie`, fichiers .js et .cjs hors de ce dossier vidéo, même outil |
| le profil allumé de chaque façade | la longueur moyenne des lignes du fichier, par paquets (160 au plus) |

## Questions pour Sacha

1. Les 30 voitures en **contour** au chapitre 3 (le défi), pleines seulement là où un bot existe (chapitre 6) : d'accord ?
2. La **ville du code** à la place du collectif, et le raccord par la ligne rose : d'accord ? (L'autre choix : abandonner le raccord et couper sec.)
3. Textes de C : je garde ceux du script ; plus courts possibles : « CODÉ PAR LE COLLECTIF · ASSISTÉ PAR L'IA » et « MACHINE LEARNING · CLAUDE FABLE ».

## Le journal

| quand | quoi |
|---|---|
| 6/12 | Lecture du SUIVI commun, du script, de la passation et de l'échelle ; grille de garage-lofi ; `DECOUPAGE.md` v1. |
| 6/12 | L'échelle (`echelle/echelle.js`), la partition, l'animatique ; décision de Sacha (pas de plans réels) : la ville du code remplace C ; animatique v1 encodée et vérifiée ; échelle livrée (`ECHELLE-PRETE`), avec la forme courte et le balayage demandés par `ch6`. |
