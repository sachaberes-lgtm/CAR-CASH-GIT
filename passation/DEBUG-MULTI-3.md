# Débogage du mode multi (SURVIVANT), 3e passe — 13/12/2026

Demande de Sacha : « lance une grosse session de debugging ultime pour le mode multi ; Vercel et mobile doivent avoir les changements ».
Branche : `debug-multi-3`, partie d'`origin/main` 95bb09ad5 (v1731), avec `main` 06f5638f2 (v1732) fusionné. Version du cache : **v1733**.
Worktree : `C:\code\CASH-CAR-debug-multi-3`.

## Méthode
1. Tout l'existant repassé sur main v1731 avant de toucher : les 10 tests à faux clients du serveur, 5 tests en vrai jeu sans écran,
   le banc téléphone (portrait et paysage), le banc deux joueurs avec coupure réseau de 7 s. Tout vert, sauf deux cas expliqués plus bas.
2. Cinq audits en lecture des fichiers `code/multi/` et du serveur. Chaque trouvaille a été vérifiée dans le code avant d'être corrigée.

## Corrigé (côté jeu, donc sur Vercel et dans l'app)
- **Course perdue par le réseau = victoire** (`multi-recompenses.js`). Quand le serveur se tait en pleine course, `MULTI.arreter()` vide `MULTI.autres`.
  Le jugement le plus externe (`PILOTE.jugerPerdue`) estimait ma place APRÈS : 1er sur 1, donc +30 pts × série et la prime de 50 000 €.
  La place est maintenant figée juste avant `arreter()` (`PILOTE._rangFige`).
- **La course en suspens survit au chargement** (`sauvegarde.js`, `san()`). `SAVE.d.piloteEnCours` était retiré à chaque chargement, donc l'appli
  tuée en 2e place était toujours jugée dernière. Il est gardé (borné), puis consommé une seule fois par `PILOTE.jugerAbsent` à la place qu'il porte.
  Le mot « Course quittée en cours : comptée Ne » s'affiche maintenant à l'ouverture de l'écran SURVIVANT (avant : écrit dans un champ caché puis effacé).
- **⏸ / Échap / P pendant la grille et les feux** (`MULTI.pauseRefusee`). Avant, la PAUSE du solo s'ouvrait et la caisse partait dessous au GO.
  Ces touches sont maintenant ignorées.
- **La reprise après une coupure** (`MULTI.rattraper`) :
  - les éliminations des AUTRES pendant la coupure sont rejouées (annonce, compte des vivants, sortie de la caisse) ;
  - si j'étais mort pendant la coupure et que le serveur ne l'a pas su, ma mort lui est redite ;
  - l'heure du prochain couperet est relue.
- **ANNULER la recherche** ferme aussi le lien (avant : la prise restait ouverte, compte comme en ligne).
- **RETOUR après une course** ramène à l'accueil, plus à l'écran de mort de la course.
- **Écrans** (`multi-ecrans.js`) :
  - les caisses des bots sur l'écran de fin sont celles de la course (avant : au hasard, car `arreter()` avait vidé les rivaux) ;
  - une touche relâchée sous un panneau (ABANDONNER ?) n'est plus coincée : avant, la caisse braquait seule après CONTINUER ;
  - garde de 350 ms au changement de panneau : le 2e toucher d'un double toucher ne tombe plus sur le panneau suivant ;
  - « PODIUM ! » n'est plus écrit pour le dernier (2e sur 2, 3e sur 3) ;
  - perdre le serveur en mode spectateur ne laisse plus l'écran de mort caché.
- **Podium** : la cérémonie annonce MA place (avant : 1 en dur, un 2e entendait la fanfare de victoire en plus de la sienne).
  La fanfare du 2e et du 3e attend le podium court, au lieu de sonner deux fois.
- **Chocs** (`multi-chocs.js`) :
  - plus de choc avec un bot encore sur sa case ou qui glisse vers sa trace. Avant, on le traversait et on butait sur une caisse invisible
    là où roule sa trace ;
  - plus de choc avec une caisse figée (aucun état depuis plus de 0,5 s) ;
  - un frottement de côté en décalé reste un coup d'épaule (avant : coup par l'arrière, donc frein) ;
  - les boules d'explosion sont rangées à l'arrêt, et ma caisse redevient visible si elle clignotait.
- **Départ** (`multi-depart.js`) :
  - au téléphone, le doigt tenu sur NITRO jusqu'au GO garde la nitro en course, comme Espace au clavier (avant : il fallait relâcher puis réappuyer) ;
  - l'appli qui passe en arrière-plan relâche la nitro. Avant, le doigt restait « tenu » et le 3e feu donnait un FAUX DÉPART ;
  - la fumée du lâcher d'un bot part de sa caisse dessinée, plus de sa trace (jusqu'à 30 m devant) ;
  - pas de son de présentation au milieu d'une course rattrapée.
- **Argent** (`seconde-chance.js`) : l'instantané d'une course multi tuée en arrière-plan est plafonné comme la vraie paie (`RUNX.plafond`).
- **Divers** : la musique reprend son tempo normal quand le serveur se perd. Le bouton des emotes passe au-dessus du panneau spectateur
  (`z-index:6`). Avant, on le voyait mais le toucher tombait sur le panneau.
- **Bancs** (`outils/multi/banc-tel-survivant.cjs`, `banc-deux-joueurs.cjs`) : Chrome et l'arrêt des processus marchent sous Windows.

## Vérifié, pas un bug
- `contrat` : « des rivaux reviennent » a échoué 1 fois sur 2. C'est un tirage (40 % pris dans 20 identités), vert au 2e passage.
- `clients-reels` : « mort annoncée en moins de 300 ms » a pris 2,7 s. Le jeu sans écran était gelé par le processeur à 97 % (l'évolution ML tournait).
- Paysage : le bouton JOUER de l'accueil « dépasse de l'écran » selon le banc. À l'image, il est bien visible.

## Pas fait : à décider par Sacha
- **Le serveur (Render, branche `serveur-public`) n'a pas changé.** Pistes notées, non appliquées :
  1. les bots en « déconnexion simulée » avancent encore leur distance (le couperet ne peut pas les prendre pendant ce temps) ;
  2. une salle privée vide n'est fermée qu'après `salleVideMs` ;
  3. la lecture de l'adresse IP derrière le proxy prend la 1re entrée de `X-Forwarded-For` (falsifiable). La dernière serait plus sûre,
     mais ce n'est pas sans risque : si Cloudflare est devant Render, tout le monde aurait la même adresse. À vérifier avant de changer ;
  4. `bienvenue` ne renvoie pas les traces des bots (`bots`) : après une reprise, un bot dont la trace n'était pas chargée reste invisible.
- **Mise à jour à chaud de l'app** (`node app-ios/publier-maj.js --envoyer`) : pas envoyée. Il faut le OUI de Sacha. Sinon, l'app aura ces corrections au prochain build envoyé à Apple.
- **Podium du 2e et du 3e** : il est gardé (pistes 60). Mais un commentaire de `multi-sons.js` dit « le podium ne se joue plus que quand je gagne ».
  À trancher.
