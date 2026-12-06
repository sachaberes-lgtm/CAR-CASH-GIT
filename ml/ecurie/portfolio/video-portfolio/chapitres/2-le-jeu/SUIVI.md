# Chapitre 2 — Le jeu : le suivi

Session `ch2`. Branche locale `claude/video-ch2-le-jeu-809400` (partie de `video-portfolio`, jamais poussée). Labo : `$VIDEO_LABO/ch2/`.
0:25–1:00 de la vidéo, 35 s = 2 100 images à 60 i/s.

## Où on en est (6/12)

| étape | état |
|---|---|
| découpage (`DECOUPAGE.md`) | version 3 : **accordé par la chef** (verdict `validation/ch2-decoupage-animatique-v1-VERDICT.md`, 7 conditions tenues dans le texte) ; A1 sans plongée et C2 en travelling (redites avec le ch1) |
| animatique | faite : `animatique/animatique.html` (source) ; servie avec ses vignettes et la boucle depuis `$VIDEO_LABO/ch2/animatique/` ; publiée pour Sacha (page privée « Animatique chapitre 2 ») |
| demandes aux autres | envoyées : `$VIDEO_LABO/demandes/ch2-pour-casting.md`, `ch2-pour-studio.md`, `ch2-pour-charte-son.md` |
| courses | ch2 joue ses courses à une voiture : `outils/course.js` (régime max) et `outils/lire.js` ; six courses du pilote d'élite à main de robot en cours (sections A et C) ; section B : le secours de l'expert fait par ch1 |
| attend | `CASTING-expert-secours-PRET`, `STUDIO-PRET`, `REGLAGES-PRETS`, `CHARTE-PRETE`, la carte des temps de neon-drive, les fenêtres du casting |
| tournage, essai de 10 s, chapitre, planche contact | pas commencé |

## Les décisions prises ici (à confirmer par Sacha à l'animatique)

- **Le jeu pur** (consigne de Sacha relayée le 6/12) : tout le chapitre est filmé dans le vrai jeu ; rien d'ajouté au montage que le texte
  (titre, noms de map, PALIER, FIGURES · RACCOURCIS). Découpage passé en version 2 ; l'animatique a perdu ses dessins (lignes de vitesse,
  pluie, voiture dessinée, schéma du raccourci, flash, étincelles) et a été republiée.

- **Le titre se pose dans un nuage** : le chapitre 1 finit sur un flash blanc, le chapitre 2 commence dans un nuage blanc rosé de la MER DE NUAGES ;
  la transition, le titre et la première map sont un seul plan. Titre en rose néon (le blanc ne se lit pas sur le nuage).
- **Sections sur les mesures** : 16,3 s / 8,1 s / 10,6 s au lieu de 15 / 10 / 10 dans le script.
- **Le palier** : un montage de 13 extraits réels (2 temps, puis 1, puis ½), chaque +1 sur une vraie pièce de seuil, plutôt qu'un seul plan en
  accéléré (écarté : à 200× la route clignote et le flou coûte des centaines de sous-images).
- **L'atterrissage tombe sur la reprise de la boucle** (image 1 953).
- Toutes les scènes du chapitre sont à une seule voiture : la contrainte du casting (seule la route 0 est commune sur une graine) ne s'applique pas.

## Les sources des chiffres et des noms

| quoi | source |
|---|---|
| noms des maps | `code/maps/niveaux.js` l. 73, 75, 76, 92, 95, 98 (`SF_CARTES[…].nm`) et `routes[].nm` de chaque trajectoire : MER DE NUAGES, CRYPTO CITY, PICS DE JADE, LES PROFONDEURS, CANYON DES GÉANTS, EN ORBITE |
| tempo de neon-drive | `VERSION PRINCIPALE/assets/audio/music/boucles/boucles-donnees.js` : 118 BPM, 32,542 s ; phase mesurée (afconvert, flux d'énergie) : 0,00–0,01 s |
| palette provisoire | CSS du jeu (`code/css/`) : or `#ffd75e`, violet `#b07bff`, cyan `#5ee6ff`, rose `#ff3ec8` |
| paliers à l'écran | **pas encore** : viendront de la course du casting (instants de passage des seuils de `ml/bot/mesures.js`) ; ceux de l'animatique sont des repères |
| vignettes de l'animatique | captures d'archive du jeu (octobre 2026), hors du dépôt ; ce ne sont pas des plans du film |

## Réglages utilisés

Aucun encore (en attente de `REGLAGES-PRETS`). Jeu de tournage : cashcar-v1627, sha e7e1eed4718f (`$VIDEO_LABO/casting/CONSTATS.md`).
