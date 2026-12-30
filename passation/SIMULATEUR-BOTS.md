# Journal du simulateur de bots

## 30/12/2026
- But : un simulateur a part du jeu, qui enchaine des courses au hasard et accepte de nouveaux bots en direct (dossier `bots/`).
- Ecrits : `coureur.js` (une course par programme), `simulateur.js` (chef + page sur http://127.0.0.1:8161), `page.html` (classement, progres, vue de la course), `vite.js` (accelerations), `outils/`.
- PAS ENCORE LANCES : `simulateur.js`, `coureur.js` et `page.html` n'ont jamais tourne.
- Accelerations gardees : bruit, reflet, peinture, roche, cubes. Meme course que le moteur d'origine sur 5 s, bot aguerri, graine 8300001 (cubes, reflet et peinture verifies sur jade ; bruit et roche sur grotte). Reste a verifier : les autres decors, des courses plus longues, toutes ensemble.
- Refusee : `vent` (elle changeait la course).
- Reste : brancher `vite.js` dans `coureur.js`, refaire `voitures.json` (outils/voitures.js), premier lancement, test du rechargement en direct, identite de chaque bot, rapport chiffre, mode d'emploi.
- Arret : disque du Mac sous la limite de 8 Go (entre 1,5 et 4,8 Go libres), charge de la machine vers 180.
- Tournage de KELLY CHERRY (nuit-chevronne-v83) arrete en route, a relancer.
- CORRECTION : les pilotes du studio (virtuose, redoutable, aguerri, expert) ne sont pas simplement « ecrits a la main » : leur code est commun, leurs reglages viennent de la selection naturelle (en-tete des fichiers, ml/paquet/LISEZ-MOI.md).
- A CORRIGER : `coureur.js` ne pose pas la « main robot » (decision 3, appui 2) que demande l'expert ; sans elle il meurt environ 3 fois plus (ml/paquet/LISEZ-MOI.md). Le studio (`courir.js`) sait deja le faire.
- Demande au Xeon : pour 3aa00e13db65 et d144c764663b, le pilote `.js` pret a charger et sa fiche `.json` (id, classe, main, date, origine, mesures). Le genome seul ne suffit pas.
- Drive : dossier « cash car » (dans « espace travail 1.61 »), 3,4 Go libres sur le compte ; rien d'envoye, connecteur coupe (claude.ai introuvable depuis le Mac).

## 30/12/2026, soir : premier lancement et premieres mesures
(Ce qui suit remplace « PAS ENCORE LANCES », « Reste » et « A CORRIGER » plus haut.)

### Ce qui marche
- Le simulateur, le coureur et la page tournent. Teste : bot remplace en direct (nouvelle version, elle rejoue les courses de l'ancienne), bot casse (refuse, avec la raison), bot retire, arret puis relance (les resultats et la main robot reviennent).
- Le meme bot sous deux noms donne exactement la meme course.
- Accelerations : meme course que le moteur d'origine sur 7 decors (25 s) et sur une course de 100 s. Jusqu'a 40 % de processeur en moins.
- Main robot de l'expert : posee (decision 3, appui 2).

### Mesure : 30 courses de 180 s, les 6 memes departs pour les 5 bots, 0 erreur
| bot | note | figures/min | vols/min | air % | raccourcis/min | pieces/min | boosts/min | boost allume % | km/h moyen |
|---|---|---|---|---|---|---|---|---|---|
| chevronne | 47,5 | 0,89 | 1,78 | 4,3 | 0,44 | 500 | 8,3 | 29 | 520 |
| expert | 43,7 | 0,50 | 1,51 | 4,8 | 0,90 | 425 | 18,2 | 75 | 576 |
| redoutable | 42,3 | 0,85 | 1,41 | 5,4 | 0,62 | 343 | 10,3 | 31 | 514 |
| virtuose | 40,7 | 0,67 | 1,18 | 3,8 | 0,56 | 360 | 8,8 | 30 | 510 |
| aguerri | 37,2 | 0,46 | 1,18 | 3,8 | 0,39 | 414 | 8,4 | 30 | 523 |
| vrai joueur (20 parties) | 100 | 4,90 | 7,81 | 28,5 | 2,94 | 432 | non mesure | non mesure | non mesure |

- Refaite une deuxieme fois : 30 courses sur 30 identiques. 17 minutes pour les 30, 3 a la fois, Mac calme.
- Boosts : comptes sur la trace (10 releves par seconde), une coupure de moins de 0,1 s ne se voit pas. Ils ne comptent pas dans la note.
- A retenir : les bots ramassent autant de pieces qu'un joueur, mais font 5 a 11 fois moins de figures et 4 a 7 fois moins de vols.
- Prudence : 6 departs seulement. L'ecart avec le joueur est net ; l'ordre des bots entre eux ne l'est pas. La graine et la voiture sont les memes, mais les decors suivants dependent des sorties que chaque bot prend.

### Filmer un bot depose (nuit du 30 au 31/12)
- `outils/studio-vertical/filmer.sh` prend le meme fichier et la meme fiche que le simulateur, avec la meme main robot.
- Essai complet : expert, KELLY CHERRY, graine 13200187. Course rejouee EXACT sans image (22 566 images), puis EXACT dans le navigateur (7 523 decisions). Film de 68 s, 1080 x 1920, 60 images par seconde, 38 min de tournage.
- Defaut du film : la camera entre dans le decor vers 43,8 s (un quart de seconde presque noir), pendant un decollage par le bord. La commande signale maintenant ce cas.

### Ce qui a rate, corrige depuis
- Bots refuses a tort quand la machine etait lente (arret apres 15 min au total) : maintenant 15 min sans nouvelles.
- Tous les bots s'appelaient « evolution » : le nom vient maintenant du fichier.
- Apres une relance, plus aucune course ne partait et l'expert perdait sa main robot.
- Acceleration `vent` : elle changeait la course, refusee.

### Pas verifie, pas fait
- Les vrais bots appris 3aa00e13db65 et d144c764663b : il faut leurs fichiers `.js` et `.json`, sur le Xeon (eteint). Donc pas encore de comparaison vrais bots contre pilotes.
- `filmer.sh` essaye avec un seul bot (l'expert), pas encore sur Windows.
- Jamais lance sous Windows (Ryzen).
