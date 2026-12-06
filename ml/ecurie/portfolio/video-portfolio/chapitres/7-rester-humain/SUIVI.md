# Chapitre 7 — Rester humain et fin (4:10–5:00) : le suivi

Session `ch7`, branche `claude/video-ch7-rester-humain-2a16d3` (partie de `video-portfolio`, fusionnée jusqu'à 08ae8f799 ; l'échelle de `ch3`
fusionnée). Labo : `$VIDEO_LABO/ch7/`. À lire avec `DECOUPAGE.md` (chaque plan à l'image près).

## Où on en est (6/12/2026)

| quoi | état |
|---|---|
| Découpage à l'image près, 3 000 images, calé sur APESANTEUR (96) puis NÉON DRIVE (118) | **fait** (`DECOUPAGE.md`) ; grille provisoire, tirée des tempos déclarés |
| Main de robot dorée (pixel art procédural) | **faite** (`graphismes/main-robot.js`) |
| Logo final CASH CAR en pixel or, allumable bloc par bloc, signature | **fait, provisoire** (`graphismes/logo-final.js`) ; à recaler sur le logo de la charte |
| L'échelle de `ch3` en petite fenêtre sur la meute, la main de robot réduite à 1,5 s (consignes de Sacha : le jeu d'abord) | **faites** dans l'animatique |
| Le compte « le jeu d'abord » | jeu plein écran 97,7 % ; surimpressions 5,5 s (échelle + main) et 7,2 s (logo) ; voir `DECOUPAGE.md` |
| Animatique des 3 000 images | page faite ; planche v2 rendue ; **soumise** à la session chef (`$VIDEO_LABO/validation/ch7-decoupage-animatique-v1.md`) ; film en cours (attend le verrou de tournage) |
| Demandes aux autres sessions | **posées** : `$VIDEO_LABO/demandes/ch7-pour-{casting,studio,ch1,ch2,ch3,ch6,charte-son}.md` |
| Plans du jeu (meute, rafale, temps arrêté, montée, pose longue) | **attend** `studio` (`STUDIO-PRET`) et `casting` (route 0) |
| Charte, réglages, carte des temps, sons | **attend** `charte-son` (`CHARTE-PRETE`, `REGLAGES-PRETS`) |
| Essai de 10 s, chapitre complet sans musique, planche contact, accord (cette nuit : la session chef juge à la place de Sacha) | à faire |

## Ce qui est fabriqué et comment

- **Main de robot** : `CH7.mainRobot.dessiner(ctx,{x,y,case,ouverture,ferme,lueur,terni,avantBras,led,angle})`. Formes en distances signées
  (capsules, ronds, boîte arrondie), éclairage quantifié en palette or, coutures, contour, diodes cyan. Dessin par plages en `fillRect`,
  halo par flou en boîte fait à la main.
- **Logo** : `CH7.logo.dessiner(ctx,{cx,cy,bloc,t,texte,signature,tSignature,opacite,apparition(i,j),tFin})`. Masque de Press Start 2P à
  8 px, blocs en relief, reflet qui balaie. `apparition` = l'image où chaque bloc s'allume (le logo fait de la lumière des traînées).
- **Animatique** (`animatique/index.html`) : le chapitre entier en canvas 2D, en fonction de l'image (déterministe). La meute, la rafale,
  le temps arrêté, la montée et la pose longue y sont un **petit monde de remplacement** (route, trous, 16 voitures-boîtes, 900 traînées),
  à remplacer par les plans du studio. Commandes : lecture, image par image (flèches, Maj = 1 s), annotations, musique proposée (case
  décochée par défaut, jamais cochée dans un banc). `window.rendreImage(n,o)` pour les bancs.
- **Capture** : `outils/capturer.cjs <page> <sortie> [--images a,b] [--planche N] [--film a-b] [--largeur] [--annotations 0|1] [--nom]`.
  Serveur statique local, Chrome de l'ordinateur sans fenêtre et muet, profil neuf jeté après, groupe de processus tué ; images JPEG
  envoyées directement à ffmpeg (aucune suite d'images sur le disque). Refuse une image dont la toile est transparente.
- **Rendu du film** : `VIDEO_LABO=… bash outils/rendre-animatique.sh [a-b]` refuse sous 8 Go libres, prend le verrou de tournage du labo
  puis le verrou commun des navigateurs, rafraîchit leur heure toutes les 5 min, les rend à la sortie.

## Les décisions prises seul (réversibles)

- **Éblouir plutôt qu'expliquer** (consigne de Sacha) : 6 s de montée, 6 s de logo, peu de texte ; la meute perd 3 s.
- **Un seul accord à 300** sur NON. ; le reste de A est suspendu.
- **L'échelle en fenêtre** sur la meute qui roule déjà : un seul travelling de 0 à 1 650, sans coupe.
- **La main ne fait pas mentir l'échelle** : les marches 7 à 30 ne s'allument jamais, elles reçoivent seulement une lueur d'or qui s'éteint
  sur NON. (aucun bot ne les tient).
- **Le logo fait de la lumière des traînées** et la dernière image noire : proposés, en question pour Sacha.
- **Titre `07 · LE CHOIX`** : posé sur le premier plan (règle commune).
- **La rafale en plans de course** (plus de cartes dessinées), **pas d'éclair blanc** de transition, **montée finale à ≈ 300 m** pour que le
  faisceau des traînées ait de la largeur.
- Nuit du 6/12 (Sacha dort) : signature comme le script, dernière image noire ; pas de plongée de drone ni d'orbite dans une vrille (ch. 1).

## Les chiffres et leurs sources

Aucun chiffre n'est affiché à l'écran dans ce chapitre pour l'instant. Ce que les images encodent :

| ce qu'on voit | la source |
|---|---|
| 1 à 6 allumés, 7 à 30 éteints, l'expert allumé | l'échelle de `ch3` (`ml/ecurie/ECHELLE.md` : à main humaine seuls 1 à 6 existent) |
| 16 bots dans la meute | la consigne du chapitre (script) ; le nombre réel sera celui des courses du casting |
| tempos 96 et 118 | `boucles-donnees.js`, champ `bpm` ; remplacés par la carte des temps mesurée de `charte-son` |

## Les pièges

- **`shadowBlur` en mode `lighter` dans Chrome sans fenêtre** : avec beaucoup de dessins dans la même image, la toile se casse pour de bon
  (transparente même après `reset()`, `isContextLost` faux). `ctx.filter = blur()` en `lighter` donne les mêmes images blanches. Remède :
  halos dessinés à la main (`lueurRect`, flou en boîte) ; `capturer.cjs` vérifie l'alpha de chaque image.
- Les traînées de la pose longue se dessinent **après** la route, sinon son remplissage les cache.

## Questions pour Sacha (en attente ; cette nuit, l'option prudente est prise, voir `DECOUPAGE.md`)

1. La signature sous le logo : seulement le nom du collectif (le logo dit déjà CASH CAR) ?
2. La dernière image : noire (proposé) ou le logo qui tient ?
3. Le logo fait de la lumière des traînées : d'accord ?
4. Le titre du chapitre : `07 · LE CHOIX` ?

## Le journal

| quand | quoi |
|---|---|
| 6/12 | Lecture du SUIVI commun et du script ; grille des tempos ; `DECOUPAGE.md` v1 ; main de robot, logo, animatique, outil de capture (commit df65b1312). |
| 6/12 | Consigne de Sacha (éblouir) : découpage v2, montée et logo allongés, logo fait de lumière. Piège `shadowBlur` trouvé par bissection, contourné. |
| 6/12 | Fusion de l'échelle de `ch3` ; consigne de Sacha (l'échelle en petite surimpression) : mouvement A refait en fenêtre sur la meute ; contraintes de la route 0 ; demandes posées aux sept sessions. |
| 6/12 nuit | Consigne « le jeu d'abord » : main réduite à 1,5 s sur une petite fenêtre, RESTER HUMAIN. sur un bot de près, rafale en plans de course, éclairs retirés, montée plus basse, dernière image noire ; planche v2 ; soumission à la session chef. |
