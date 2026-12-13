# Débogage et optimisation du mode multi (SURVIVANT), 2e passe — 13/12/2026

Branche : `debug-multi-2`, partie de `debug-multi` (la 1re passe du même jour, voir `passation/DEBUG-MULTI.md`), avec `mode-survivant` fusionné (v1721).
Worktree : `C:\code\CASH-CAR-debug-multi-2`. Version du cache : **v1723**.
Rien n'est poussé, rien n'est fusionné dans `mode-survivant`, `main` ni `serveur-public`.

Cette passe reprend la liste « Ce qui reste » de la 1re.

## Corrigé

### Côté jeu
- **La reprise après une coupure** (`MULTI.rattraper`, `code/multi/multi-coeur.js`). Avant, le jeu ne relisait rien au retour. Il rattrape maintenant l'état que le serveur renvoie dans `bienvenue` :
  - **course finie pendant la coupure** : la `fin` est rejouée, avec l'écran de fin et le retour au solo (avant : `MULTI.on` restait vrai) ;
  - **éliminé pendant la coupure** : mon `elimine` est rejoué, la partie se solde (avant : on conduisait une voiture morte) ;
  - **coupé pile au lancement** : le `depart` est rejoué et la piste se bâtit (avant : jamais) ;
  - **heure du départ donnée pendant la coupure** : les écrans reçoivent le `feu` ;
  - les autres éliminés pendant la coupure sont relus dans la salle.
- **Les points de pilote ne s'esquivent plus** (`multi-recompenses.js`, « LA PLACE PERDUE COMPTE »). Une course **publique** partie et pas encore jugée est jugée comme une élimination quand :
  - le serveur est perdu en pleine course ;
  - on quitte sans être mort ;
  - l'appli a été fermée en pleine course : la course est jugée au chargement suivant, avec un mot à l'écran.

  Le rang retenu est celui que le serveur donnerait, le dernier des vivants, gardé dans `SAVE.d.piloteEnCours`. Une salle privée et le départ (chargement, décompte) ne comptent pas.
  **Choix à valider par Sacha** : c'est la règle des jeux en ligne (quitter = perdre), mais un téléphone qui perd le réseau 12 s en pleine course perd ses points.

### Optimisation et mémoire (audit des fichiers `code/multi/`)
- **Le multi tournait 2 à 4 fois par image affichée** sur un téléphone calé à 30 i/s : `MULTI._rAF` battait à chaque image d'écran, même quand la boucle du jeu sautait l'image (`cadSaute`). Il attend maintenant une vraie image du jeu : il compare la variable `last` de la boucle (`code/missions/atelier.js`), qui ne bouge qu'aux images calculées. Filet : au plus 70 ms sans image. (`CAD.der` ne convenait pas : il reste figé sur PC, où la cadence mobile est coupée.)
- **Confettis du départ** : 760 matrices (320 au téléphone) recalculées et renvoyées à la carte graphique à chaque image pendant ~25 s après le GO. Ils sont maintenant figés une fois posés.
- **Fuite du décor de départ** : ~75 Ko de tampons d'instances par course (`InstancedMesh.dispose()` manquait dans `D.nettoyer`).
- **Voitures des rivaux** :
  - `viderAutres` libérait les géométries et matières PARTAGÉES avec le cache `VRAIES` : tout repartait vers la carte graphique à chaque départ, et une matière en tableau levait une exception qui coupait le ménage. Il ne retire plus que la copie ;
  - le cache `VRAIES` est borné à 12 voitures (les plus anciennes, hors course en cours, sont libérées) ;
  - les rivaux perdaient leurs effets de peinture (motif, livrée, vernis, liseré) : `clone()` ne recopie pas `onBeforeCompile` en r128. C'est le même correctif qu'au podium. **Pas encore vu à l'écran.**
- **Sons** : le bruit partagé est débranché des filtres des voix rendues, qui restaient orphelins jusqu'à la fin de la course (`multi-sons.js`).
- **Écritures inutiles dans la page** :
  - étiquettes des rivaux (`transform`, `opacity`) et styles du HUD réécrits seulement quand ils changent ;
  - `--muY` / `--muX` ne restylent plus tout `#multi` 4 fois par seconde ;
  - `texte()` ne réécrit pas un texte identique (seulement si le nœud n'a qu'un texte : un nœud qui porte des enfants est toujours réécrit).

### Serveur (`serveur-multi/serveur.cjs`)
- **`bienvenue` d'une reprise** : redonne la dernière `fin` de la salle (`fin.n` = numéro de course) ; `salle.joueurs[].cause` dit la cause d'une élimination ; `depart.n` et `course.n` numérotent les courses.
- **Distance annoncée bornée** :
  - un crédit qui se remplit à 6 km/s, plafonné à 30 km ;
  - mesuré sur les 7 h de courses enregistrées : 1,5 km/s au pire sur 10 s, raccourcis d'1 km en 0,1 s, qui passent tous ;
  - 1e9 m ne fait plus gagner ;
  - compteur `distBornees` dans `/sante`.
- **Limite par adresse** :
  - 16 prises ouvertes au plus par adresse derrière l'hébergeur (variable `RENDER` de Render, sinon `PROXY=1`), la vraie adresse étant lue dans `X-Forwarded-For` ;
  - aucune limite sur ce PC et dans les tests ;
  - compteur `ipRefusees` dans `/sante`.
- **Le coupé garde sa place en fin de course** : avant, un joueur coupé était effacé de la salle en phase `fin` après 3 s, et sa reprise recevait `jeton_refuse` : il ne voyait jamais la fin. Il reste maintenant jusqu'à la course suivante.
- **`render.yaml`** : `ORIGINES` y est écrite. Elle contient la page Vercel, l'app iOS, et **l'app Android** (`https://localhost`, l'origine par défaut de Capacitor Android). Sans elle, l'app Android aurait été refusée.

## Tests
- Nouveau `serveur-multi/tests/durcir.cjs` (sans jeu) : distance bornée, limite par adresse, fin et cause redonnées à la reprise.
- Nouveau `serveur-multi/tests/reprise.cjs` (vrais jeux sans écran, relais qui coupe). Trois scénarios :
  - A, éliminé pendant la coupure ;
  - B, fin pendant la coupure ;
  - C, départ manqué.

  `--sans` rejoue le jeu d'avant (sans `MULTI.rattraper`), qui doit rater.
- `client-reel.cjs` : option `minuteries` (les minuteries du jeu partent aussi hors course, à l'heure réelle). Sans elle, la veille du lien et la reconnexion ne tournent jamais avant le départ dans un jeu sans écran.

### Résultats (13/12, PC chargé par d'autres sessions, ~95 % de processeur)
| Test | Résultat |
|---|---|
| `assembler.cjs --verifier`, garde-allege, garde-charte, garde-burnout | OK |
| durcir | 10/10 |
| reprise A (éliminé pendant la coupure) | 5/5 — témoin `--sans` 4/5, il rate bien |
| reprise B (fin pendant la coupure) | 2/2 — témoin 1/2, il rate bien |
| reprise C (départ manqué) | 3/3 — témoin 1/3, il rate bien |
| publiques | 27/27 |
| couperet | 7/7 |
| chocs | 21/21 |
| pouvoirs | 29/29 |
| charge | 11/11 |
| qr | pas lancé (décodeur jsqr absent) |
| regles | **rate** : « pas de libere en 150000 ms ». Il rate pareil avec le jeu d'avant cette passe (`766c1f602`) : ce n'est pas une régression. Piste : minuterie virtuelle du jeu sans écran, ou PC chargé. |

**Dans le navigateur** (serveur de cette branche sur le port 8797, son coupé) : course d'essai SURVIVANT à 8 (`?essai=1&bots=7`), du départ à l'écran « COURSE TERMINÉE ». Classement en direct qui bouge, aucune erreur dans la console (à part `sw.js`, que le serveur multi ne sert pas exprès).

## Ce qui reste
- **Bots qui glissent vers leur case au départ** : pendant ~9 s, ce qu'on voit n'est pas ce qui touche ; les cases extérieures sautent. Pas touché.
- Les tests qui ratent aussi sans aucun changement (`bots-traces` p95, `clients-reels --latence 70` M22, `pouvoirs-reels` grenade) : pas repris.
- **Pour que le serveur corrigé serve vraiment** :
  - il faut pousser sur `serveur-public`, ce qui redémarre Render et coupe les courses en cours. **Accord de Sacha nécessaire** ;
  - le jeu reste compatible avec l'ancien serveur : sans `fin`, `n` ni `cause`, la reprise rattrape le départ, le feu et la mort, mais pas la fin manquée.
- Mesurer sur un vrai téléphone le gain de la cadence du multi (`dbgCadence`, profil).
