# Passation — les bots tiennent 3 s au portail, comme les joueurs (13/12/2026 au soir)

Branche : `bots-portail-3s`, partie de `multi-jouabilite` b5ec4e500 (v1733). Worktree : `~/cash-car/bots-portail-3s`.
**Rien n'est poussé, rien n'est fusionné sur `main`, rien n'est publié sur `serveur-public` (Render).** Le jeu web ne change pas (aucun fichier de `code/`,
pas de nouveau `cashcar-vNNN`) : seul le serveur change.

Demande (suite du portail à trois feux, Sacha : « comme ça, il n'y a pas de jaloux, il n'y a pas un mec qui a plus de chargement qu'un autre ») : le jeu tient
chaque joueur 3 s pile à chaque portail (`MULTI.PF.DUREE`, `code/multi/multi-portail.js`). Les bots, eux, rejouent des courses enregistrées.

## La mesure
Dans les 5 fichiers de `serveur-multi/bots/` (141 courses, **330 passages de portail**) : après le changement de zone, la caisse reste figée **0,0 s** — partout,
sans exception. L'enregistreur compte le temps du jeu, pas celui du chargement. Un bot gagnait donc **3 s pleines sur un humain à chaque portail** (jusqu'à
7 portails dans une course : 21 s).
Au passage : une fois sur deux (158 / 330) le relevé du changement est « périmé » — la zone a déjà tourné, les coordonnées sont encore celles de l'ancienne
piste ; l'arrivée est le relevé suivant.

## Ce qui a changé
- `serveur-multi/bots.cjs`, section « LES TROIS SECONDES DU PORTAIL » (`PORTAIL_MS = 3000`, `tenirPortails`, `palierA`, `avancer`). **À la lecture** des fichiers
  (ils ne sont pas modifiés) : à chaque changement de zone, la pose d'arrivée sur la nouvelle piste est tenue 3 000 ms et toute la suite de la course est
  repoussée de 3 000 ms (`b.t`, `b.duree`). `b.portails` garde les paliers.
  - Le relevé « périmé » est rendu à l'ancienne zone : le bot change de zone et de place au même instant.
  - Le palier commence à la bascule de pose (à mi-chemin des deux relevés, là où `poseDe` passe d'une piste à l'autre) : figé 3 000 ms à l'écran ET 3 000 ms
    de course perdus.
  - Le pilote à relais traverse un palier **à l'heure du mur** : sa cadence (×0,97 à 1,03) ou un choc (`secoue`) ne raccourcit ni n'allonge les 3 s.
  - `lisse()` refuse un fondu ou un relais à cheval sur un palier : un bot qui change de trace ne s'arrête pas deux fois.
  - Les doubles et les courses « coupées » se jugent toujours sur la durée du fichier (les 3 s s'ajoutent après).
- `serveur-multi/serveur.cjs` : **pas touché**.
- `serveur-multi/tests/portail-bots.cjs` (NOUVEAU, hors ligne, 5 s) : sur toutes les traces et tous les paliers, pilote strict et pilote à relais (cadences,
  chocs, changements de trace) : figé 3,0 s ± 0,1 s à chaque changement de zone ; suite de la course identique au fichier, 3 000 ms plus tard par portail ;
  aucun arrêt ailleurs ; fichiers intacts.

## Les tests
Lancés avant (sur b5ec4e500) puis après, dans `serveur-multi/` :

| test | avant | après |
|---|---|---|
| `portail-bots` (nouveau) | — | 14/14 : figé 3 000 ms (strict), 3 000 à 3 020 ms (relais, horloge du test de 20 ms) sur 1 771 portails |
| `durcir` | 10/10 | 10/10 |
| `publiques` | 27/27 | 27/27 |
| `couperet` | 7/7 | 7/7 |
| `chocs` | 21/21 | 21/21 |
| `pouvoirs` | 29/29 | 29/29 |
| `charge` | 11/11 | 11/11 (une fois 10/11 dans la série : « latence p95 sous 100 ms », Mac chargé par d'autres bancs ; relancé seul : 11/11) |
| `qr` | pas lancé (pas de `jsqr` dans ce worktree) | 23/23 |
| `regles`, `contrat`, `reprise`, `matchmaking`, `lien-muet` | verts | verts |
| `relais` | 4/4 | 4/4, **avec une ligne changée dans le test** (ci-dessous) |
| `bots-traces` | 11/11 mais « essai interrompu » (code 1) | pareil : la « vraie salle » n'obtient pas la « fin » en 15 s, avant comme après |

`tests/relais.cjs`, contrôle « jamais deux bots exactement au même endroit » : sans retouche il ratait (36 825 contacts contre 3 403 avant), parce que deux bots
arrivés à moins de 3 s l'un de l'autre attendent à la même entrée de piste — comme deux joueurs tenus sous le voile. Le test ne compte plus les bots en
attente au portail (`P.portail`, nouveau drapeau du pilote à relais) : 3 091 contacts. **C'est un choix, pas une preuve** : à voir à l'œil (point 1 plus bas).

Jusqu'où tiennent les bots (`relais.cjs`, « plus de trace pour un bot », 10 % / médiane), avant → après : E 132/250 → 135/256 s · D 199/330 → 206/339 ·
C 227/338 → 240/357 · B 228/347 → 235/361 · A 242/299 → 265/317 · S 400/415 → 416/430. Ils durent plus longtemps (les 3 s s'ajoutent) pour la même distance.

## Ce que ça change en course (à savoir)
- Les bots vont moins loin à heure égale : 3 s de moins par portail passé. C'est le but, mais **la table du couperet par classe** a été calée sur l'ancienne
  avance des bots (`tests/relais.cjs` dit jusqu'où ils tiennent) : voir les chiffres ci-dessus, avant / après.
- Pendant ses 3 s, le bot est posé à l'entrée de la nouvelle piste et sa pose annonce toujours la vitesse de son relevé d'arrivée (e[9] gardé, pas mis à 0 :
  si le jeu extrapole la position des autres avec cette vitesse, le bot peut trembler sur place — pas vérifié).
- Deux bots (ou un bot et un joueur) arrivés à moins de 3 s l'un de l'autre attendent presque au même endroit. Si le jeu compte un choc entre deux caisses
  superposées quand le voile se lève, ça existait déjà entre deux joueurs depuis v1733 ; maintenant ça peut arriver avec un bot aussi — pas vérifié.
- Un humain dont la machine met plus de 3 s à bâtir la piste attend toujours plus longtemps qu'un bot (limite connue du client, notée dans `multi-portail.js`).

## Reste à valider par Sacha
1. **Une vraie course contre des bots, à l'œil** : au portail, les bots doivent attendre avec moi et repartir en même temps ; regarder s'ils tremblent sur
   place, s'ils se superposent de façon gênante, si un choc part à la levée du voile (pas vérifié dans le vrai jeu : les tests sont hors ligne et en faux clients).
2. **Fusionner** `bots-portail-3s` dans la branche du multi (`multi-jouabilite`), puis `main` : pas fait. Attention, une autre session fusionnait dans
   `~/cash-car/multi-jouabilite` ce soir-là (elle touche `serveur.cjs`, pas `bots.cjs`).
3. **Publier le serveur** sur `serveur-public` (Render) : pas fait. Tant que ce n'est pas publié, les bots en ligne passent les portails sans attendre.
4. Si 3 s deviennent une autre durée côté jeu (`MULTI.PF.DUREE`), changer `PORTAIL_MS` dans `bots.cjs` : les deux nombres ne sont pas liés.

## Pièges rencontrés
- Ce worktree n'a pas de `node_modules` : les tests se lancent avec `NODE_PATH=~/cash-car/verif-multi-mobile/serveur-multi/node_modules` (il a `ws` et `jsqr`).
- `tests/bots-traces.cjs` finit « essai interrompu » (code 1) AVANT comme APRÈS ce changement : sa partie « vraie salle » n'obtient pas la « fin » en 15 s.
