# Débogage et vérification complète du mode multi (SURVIVANT), 13/12/2026

Branche : `debug-multi`, partie de `mode-survivant` à v1717, avec `main` fusionné dedans deux fois.
**Poussé sur `main` le 13/12 (accord de Sacha, af9015c70, cache v1723), puis sur `serveur-public` pour Render.**
À la seconde fusion, il y a eu un conflit dans `code/multi/multi-depart.js` avec l'optimisation multi mobile (mandataires d'ombre, `multiGarde`) : les deux changements sont gardés.

⚠ Le banc sans écran `ml/reel` arrivé avec `main` (bots-ecurie) casse `regles` et `clients-reels`, qui s'arrêtent sans « libere » ni « depart ».
Avec l'ancien banc (`git checkout 931b62573 -- ml/reel`), les deux passent sur le même jeu.
`clients-reels` signale aussi « THREE.Texture: Unable to serialize Texture », sur `main` seul comme avec ces changements.

## Fusion du 13/12 après-midi (v1724, Sacha : « finis tout push tout »)
Branche `rangement-multi`, depuis `main` 597c27d1a. Une seule session pousse sur `main` à la fois.
- **`survivant-bots-depart` fusionné** : le tempérament des bots au départ. Le correctif `/%00` y était en double avec celui de `main` : celui de `main` est gardé.
- **`debug-multi-2` fusionné** (la 2e passe : reprise après coupure, points non esquivables, fuites, serveur durci). Elle avait corrigé en parallèle
  les mêmes choses que l'optimisation téléphone (b66dc35e1). Ce que `main` avait déjà mesuré est gardé :
  - `multiGarde` ;
  - `MULTI.image` appelé par `loop` ;
  - le cache `VRAIES` borné ;
  - les confettis, les étiquettes, le décor libéré et les sons.
  Le second cache de `debug-multi-2` (`VORDRE`, `libereVraie`) est retiré, puisqu'il faisait doublon. `texte()` vient de `debug-multi-2`.
  Dans `serveur.cjs`, les deux côtés sont gardés : `credit`, `distA` et `n:S.nCourse` d'un côté, `retard` et `bots:S.temps` du tempérament de l'autre.
- Vérifié sur la fusion :
  - l'assembleur et les trois gardes ;
  - les tests `publiques`, `charge`, `couperet`, `chocs`, `pouvoirs`, `durcir` et `reprise` (10/10, avec un vrai jeu sans écran) ;
  - une course d'essai à 8 dans le navigateur jusqu'à l'écran de fin, puis REJOUER, sans erreur du jeu.
  `lien-muet` s'arrête (« pas de depart »), comme les autres tests qui passent par le banc `ml/reel`.

## Ce qui a été vérifié
- `node code/assembler.cjs --verifier`, `garde-allege.sh`, `garde-charte.sh`, `garde-burnout.sh` : verts.
- Toute la batterie `serveur-multi/tests/` et `outils/multi/solo-identique.cjs --ref mode-survivant` (le solo reste identique au chiffre près).
- Dans le navigateur (serveur de la branche, son coupé) : essai à 8 en salle privée, REJOUER, quitter, partie classée publique
  (recherche → PARTIE TROUVÉE → course), écran de fin, puis une partie SOLO juste après : aucune erreur.
- Quatre relectures du code (serveur ; cœur, écrans et récompenses ; course ; podium, sons et CSS).

## Ce qui a été corrigé
**Serveur** (`serveur-multi/serveur.cjs`), chaque point prouvé par un script avant, puis vérifié après :
1. Une prise refusée (origine, serveur plein) qui envoyait ensuite une trame trop grosse faisait **tomber le processus**. C'est le cas sur Render, où `ORIGINES` est remplie.
2. `GET /%00` faisait tomber le processus ; les flux de fichiers n'avaient pas d'écouteur d'erreur.
3. `/routes` relisait les 19 Mo de traces à chaque visite, même chez Render. `/routes` et `/essai` n'existent plus quand le jeu n'est pas servi.
4. Une seule prise qui enchaînait creer/quitter remplissait les 200 salles en 5 s, et tout le monde recevait `serveur_plein`. Une salle privée sans humain, en attente ou finie, ferme maintenant tout de suite.
5. `classe:'constructor'` donnait une salle sans couperet ni limite de temps, donc une course sans fin.
6. Quitter pendant le chargement ou le décompte : l'autre roulait seul sans jamais recevoir `fin`.
7. Un montant tombait dans une salle normale, et un joueur normal dans une salle de bots faibles.
8. Une exception dans une salle fait tomber cette salle seulement, plus le processus ; même chose pour les requêtes HTTP.

**Jeu** (`code/`) :
- ANNULER qui croise le départ : la course se bâtissait derrière l'écran du Survivant. Échap pendant PARTIE TROUVÉE laissait `MULTI.on` vrai.
- La seconde chance du solo s'ouvrait si la `fin` arrivait pendant mon explosion. Un bon de la machine réanimait alors une partie fantôme (`seconde-chance.js`, garde `RUNX.multi`).
- ⏸ de l'ordinateur en course : vraie pause, donc inactif ou couperet. Il ouvre maintenant ABANDONNER ?, comme au téléphone (`desktop-banc.js`).
- Place perdue : la file de messages périmés est vidée et la prise est fermée.
- Podium :
  - les 2e et 3e montaient en caisse de secours ;
  - une peinture à motif montait blanche ;
  - la suite était appelée deux fois ;
  - une nouvelle course lancée pendant la cérémonie se faisait recouvrir par l'écran de fin.
- Rivaux :
  - ils portaient MA peinture, MES ailes et MON pseudo sur la plaque ;
  - la grille du chargement montrait une autre voiture que la course pour les bots à classe.

## Ce qui reste (pas corrigé, à décider)
- **Des tests qui ratent aussi SANS mes changements** (comparaison A/B alternée, copie figée de `mode-survivant` v1718 contre la branche) :
  - `bots-traces` : écart affiché des bots, p95 ≈ 2 m pour 1,5 m demandé (ratait déjà avant toute modification) ;
  - `clients-reels --latence 70` : le contrôle M22 ;
  - `pouvoirs-reels` : la GRENADE pousse B de 0 à 0,26 m au lieu de 1,5 à 5 m, sur les deux versions. Les pouvoirs sont éteints en production.
  `clients-reels`, `depart-nitro` et `chocs-reels` passent en entier quand le PC est calme. Sous charge (simulations d'évolution + navigateur), leurs mesures de temps ratent sur les deux versions.
- **Reprise après coupure** : le jeu ne relit pas l'état du serveur au retour.
  - Éliminé pendant la coupure : on conduit une voiture morte.
  - Course finie pendant la coupure : `MULTI.on` reste vrai.
  - Coupure pile au lancement : la piste ne se bâtit pas.
  Le serveur envoie déjà palier, chocs et pouvoirs dans `bienvenue.course` ; il reste le côté jeu.
- **Esquiver les points perdus** : fermer l'appli ou couper le réseau 12 s évite `PILOTE.juger`, et les pièces sont alors versées sans le plafond multi.
- **Bots qui glissent vers leur case au départ** : ce qu'on voit n'est plus ce qui touche (corps et chocs sur la vraie trace) pendant environ 9 s. Les bots des cases extérieures sautent au lieu de glisser (plafond de 30 m).
- **Petites fuites** : le décor de la ligne de départ (`InstancedMesh` jamais libérés, environ 75 Ko par course), le cache `VRAIES` jamais vidé, des filtres audio orphelins, le renderer du podium.
- **Serveur public** :
  - pas de limite par adresse (il faudrait lire `X-Forwarded-For` chez Render) ;
  - `etat` accepte une distance quelconque (déjà noté « à durcir ») ;
  - `ORIGINES` absente de `render.yaml`.
