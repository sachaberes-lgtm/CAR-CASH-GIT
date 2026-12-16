# Les bots du Survivant sur la route — journal

Branche `bots-survivant-envol` (worktree `~/cash-car/bots-survivant-envol`), partie d'`origin/main` v1780.
**Rien n'est fusionné dans main, rien n'est poussé, rien n'est publié, rien n'est supprimé.**
Demande de Sacha (16/12/2026) : « les bots se sont tous envolés dans l'espace, ils ne mouraient même pas », puis le cadre :
mesure chiffrée par classe avant tout changement, chiffres avant et après, pas de nouveau système de bots.

## 1. La réponse à la question « c'est la faute des bots ou de l'intégration ? »

**C'est l'intégration.** Les bots sont des courses enregistrées dans le vrai jeu ; le serveur les rejoue point par point.
Une course enregistrée ne vaut que sur la route où elle a été enregistrée. Or le jeu ne bâtissait pas toujours cette route-là.

La route d'une salle devait être « la graine de la salle + le palier ». En réalité elle dépendait aussi de la **mémoire des routes
de l'appareil** (`code/moteur/route-memoire.js`) :

- le sac des ROUTES UNIQUES de l'espace et de Jade (`RU`, gardé d'une partie à l'autre dans `localStorage.cashcarRU`) ;
- la pioche de l'orbite (`ORB_PIOCHE`, `OU`, `OU_FORMES`) et les grottes déjà vues (`GRT_LIB_MEM`, `GRT_VUS`), gardées le temps de la séance ;
- une reprise du tirage de l'espace bornée par l'horloge (50 ms) : un appareil lent et un rapide pouvaient ne pas faire le même nombre d'essais.

Un appareil qui avait déjà bâti UNE piste d'espace (une partie solo, ou seulement la piste du menu) tirait donc, pour la même graine
de salle, **une autre route** que celle du serveur. Les bots suivaient leur route enregistrée, qui n'était pas celle affichée : on les
voyait partir tout droit dans le vide dès le feu vert, sans mourir (dans leur course enregistrée, ils roulaient sur leur route).
Les enregistrements, eux, partent toujours d'une mémoire neuve : c'est pour ça que les tests du serveur étaient verts
(`serveur-multi/tests/bots-traces.cjs` : 17/17 sur l'espace, sur main) alors que le jeu réel était faux.

Deux humains dans la même salle n'avaient pas non plus forcément la même route sur l'espace, Jade ou la grotte.

Ce que ça n'explique pas (et qui est bien du côté des bots) : voir le § 6.

## 2. La mesure posée avant de toucher au jeu

- `window.dbgBotsRoute()` (dans `code/multi/multi-coeur.js`) : pour chaque rival, la hauteur signée au-dessus de la dalle de route la
  plus proche (le long de sa normale), l'écart de côté, la distance à la route, ce que dit la pose (« conduite » ou « en vol »), la cause de sortie.
- `outils/multi/mesure-bots-route.cjs` : **dans un vrai Chrome**, une course par classe (7 bots de la classe), relevé 4 fois par seconde
  pendant 75 s. Par classe : hauteur au sol (médiane, p95, part à plus de 3 m et de 10 m), part hors de la largeur de route, part de vol,
  arrêts (moins de 2 m/s pendant 2 s ou plus, après 7 s), sorties et leurs causes. `--racine` choisit le jeu mesuré (avant ou après),
  `--sale=1` pose la mémoire d'un appareil qui a déjà joué (`outils/multi/sac-appareil.json`, relevée dans un vrai Chrome).
- `outils/multi/mesure-traces-route.cjs` : **hors ligne**, toutes les poses de toutes les courses enregistrées contre la route que le jeu
  bâtit, zone après zone, mémoire propre ou sale.
- Le jeu d'avant est figé dans le worktree `~/cash-car/bots-survivant-avant` (commit `b5f305591` : main v1780 + la sonde seulement).

## 3. La correction (commit `321e2ad34`, v1781)

- `MULTI.routeVierge()` (appelée par `MULTI.poserRoute`) : au départ de chaque course à plusieurs, la mémoire des routes repart de celle
  d'un jeu neuf — exactement l'état dans lequel les courses ont été enregistrées. Elle s'accumule ensuite zone après zone, comme à l'enregistrement.
- `MULTI.routeRend()` (appelée par `MULTI.arreter`) : la mémoire du solo revient telle qu'elle était. Le sac d'une course à plusieurs
  n'est jamais écrit dans `cashcarRU` (`RU.muet`) : le solo garde sa variété.
- En multi, l'horloge ne borne plus les reprises du tirage de l'espace (`code/maps/ville-entree.js`) ; le compte maximum reste.
- `?sans=routevierge` : comme avant.
- Vérifié : la mémoire « vierge » est la même quel que soit le menu affiché au chargement (nuages, espace, grotte, Jade : signature `4fba9465`).

Le serveur n'a pas changé (ni `serveur-multi/`, ni les fichiers de courses) : rien à redéployer côté Render.

## 4. Les chiffres

### 4.1 Hors ligne — `espace-530303.json`, 40 courses, zones 0 à 3, appareil qui a déjà joué (mémoire sale)

| Zone | Avant : poses au sol sur la route | Après |
|---|---|---|
| 0 espace | **15,5 %** (piste ≠ celle du fichier, hauteur médiane 259 m) | **95 %** (piste = celle du fichier, 0 m) |
| 1 nuages | 90,4 % | 90,4 % |
| 2 espace | **0 %** (hauteur médiane 1 333 m) | **87,5 %** (0 m) |
| 3 ville | 85 % | 85 % |

Par classe, poses « au sol » des quatre zones :

| Classe | Avant : médiane / p95 / à plus de 10 m / hors largeur | Après : médiane / p95 / à plus de 10 m / hors largeur |
|---|---|---|
| E | 122 m / 1 335 m / 63,4 % / 59,8 % | 0 m / 0 m / 0 % / 0 % |
| D | 223 m / 1 579 m / 64,6 % / 60,7 % | 0 m / 0,1 m / 0 % / 0 % |
| C | 209 m / 1 822 m / 61,7 % / 58,2 % | 0 m / 5,2 m / 0 % / 0 % |
| B | 258 m / 1 926 m / 66,2 % / 62 % | 0 m / 5,2 m / 0 % / 0 % |
| A | 216 m / 1 833 m / 63 % / 59,8 % | 0 m / 0 m / 0 % / 0 % |

(Après correction, avec une mémoire sale, on retrouve au chiffre près la mesure faite sur un jeu neuf.)

### 4.2 Vrai Chrome, format téléphone, espace, jeu d'avant (75 s, 7 bots par classe)

| Classe | Au sol : médiane | p95 | à plus de 10 m | hors largeur | vol | arrêts | sorties |
|---|---|---|---|---|---|---|---|
| E | 389,3 m | 1 692,8 m | 93,5 % | 91 % | 16,2 % | 0 | 1 (couperet) |
| D | 672,7 m | 1 218,7 m | 90,5 % | 88,3 % | 22,3 % | 0 | 1 (couperet) |
| C | 0,1 m | 5,6 m | 0 % | 1 % | 11,4 % | 0 | 1 (couperet) |
| B | 195,9 m | 1 280,4 m | 83,8 % | 80,4 % | 13,9 % | 0 | 0 |
| A | 184,6 m | 534,2 m | 85,1 % | 85,8 % | 0 % | 0 | 0 |

La classe C est tombée ce coup-là sur la bonne route : la faute n'était même pas constante d'une course à l'autre sur le même appareil.

### 4.3 Les séries complètes avant/après

Confiées à deux sessions Opus (demande de Sacha : « lance des sessions Opus pour les trucs que Fable n'a pas besoin de faire ») :

- vrai Chrome, par classe E à S, espace / nuages / ville, avant et après, appareil neuf et appareil qui a déjà joué :
  `passation/mesures-bots-route/CHROME.md` ;
- hors ligne, les 5 fichiers de courses, les quatre cas (avant/après × propre/sale), les tests du serveur, et la vérification que la
  mémoire du solo ressort intacte (`outils/multi/verif-route-vierge.cjs`) : `passation/mesures-bots-route/HORS-LIGNE.md`.

**Hors ligne (fini) :**
- Après la correction, la route de la salle est retrouvée **partout** : 5 fichiers de courses, 23 zones. Avec la mémoire d'un appareil
  qui a déjà joué, le jeu corrigé donne exactement les mêmes chiffres, à l'octet près, qu'un jeu neuf.
- Avant la correction, sur un appareil qui a déjà joué, **13 zones sur 23** (toutes celles d'espace, de grotte et de Jade) bâtissaient
  une autre route : 0 à 15,5 % des poses au sol sur la route, hauteur médiane 259 à 1 333 m. Deux zones de Jade faisaient exception,
  à 60 et 61 % (une Jade différente, mais proche au début). Les zones nuages, canyon et ville étaient déjà justes.
- Par classe, après correction, dans tous les fichiers : médiane 0 m, p95 de 0 à 5,2 m, **0 % à plus de 10 m, 0 % hors largeur**.
- Arrêts de 2 s ou plus : **aucun**, dans aucune classe, dans aucun fichier.
- Tests du serveur sur le jeu corrigé : `bots-traces` espace, nuages, ville 17/17 chacun ; `clients-reels` 13/13 ; `regles` 9/9 ;
  `reprise` 10/10 ; `portail-bots` 14/14 ; `relais` 4/4 ; `matchmaking` 21/21 ; `contrat` 22/22 ; assembleur et `garde-allege.sh` verts.
  Deux rouges, **déjà rouges sur le jeu d'avant avec les mêmes chiffres** : `bots-traces --vivants` 15/16 (écart entre la voiture
  affichée et la course, p95 15 m) et `depart-nitro` 5/11. Ils ne viennent pas de la route ; je ne les ai pas traités.
- La mémoire du solo ressort intacte (`outils/multi/verif-route-vierge.cjs`) : **5/5**. La mémoire est identique avant et après la
  course, `cashcarRU` n'est écrit aucune fois pendant la course (deux fois avec l'ancien comportement), la zone 0 est la piste du
  fichier, le solo suivant continue de remplir son sac, et `?sans=routevierge` retombe bien sur la mauvaise piste.
- Ce que le hors ligne ne couvre pas : la reprise du tirage de l'espace sans borne d'horloge et l'annulation d'un pré-bâti
  (le jeu sans écran n'a ni `MULTI.on` ni pré-bâti). C'est le vrai Chrome qui les exerce.

**Vrai Chrome :** espace et nuages faits avant et après correction ; ville et appareil « qui a déjà joué » en cours.
Après correction, espace et nuages : hauteur médiane au sol 0 m dans toutes les classes, aucune pointe « au sol » à plus de +10 m
(nuages : pose reçue à 0,1–0,3 m de la route au p99).

### 4.4 Les pointes au-dessus de la route (outil `outils/multi/pointes-bots-route.cjs`)

L'observation de la PR #7 voyait des bots jusqu'à +60 m, dont certains alors que l'enregistrement disait « au sol ». J'ai séparé,
dans les relevés en vrai Chrome, la voiture **affichée** (prolongée « au présent ») de la **pose reçue** du serveur, et les relevés
« au sol » des relevés « en vol » (`mode==='fall'` du pilote enregistré : saut, sortie de route, vol).

Pointes à plus de +10 m quand la pose dit « au sol » (75 s, 7 bots par classe) :

| | E | D | C | B | A | S |
|---|---|---|---|---|---|---|
| Nuages, jeu d'avant (route déjà commune) | 0 | 0 | 0 | 0 | 0 | 1 (+10,6 m) |
| Espace, jeu corrigé | 0 | 0 | 0 | 0 | 0 | 0 |
| Hauteur affichée au sol, p99 (espace corrigé) | 3,8 m | 3,8 m | 3,3 m | 3,9 m | 5,1 m | 5,2 m |
| Pose reçue au sol, p99 (espace corrigé) | 0,2 m | 0,2 m | 0,2 m | 0,2 m | 0,3 m | 0,3 m |

Une fois la route commune, **je ne retrouve pas** les pointes « au sol » de +20 à +31 m de l'observation : la plus haute est +10,6 m
(une seule, classe S, nuages). Ce qu'il reste au sol, c'est le lissage de l'affichage : la pose reçue est à 0,2 m de la route au p99,
la voiture affichée à 3 à 5 m (la trajectoire prolongée entre deux poses coupe les bosses et les virages).
Les grandes hauteurs sont **toutes en vol** (§ 6).

## 5. Mes choix (tous réversibles)

- **Mémoire neuve au départ de la course, puis accumulée de zone en zone** (et non remise à neuf à chaque zone) : c'est ce que fait
  l'enregistreur, donc ce que valent les courses enregistrées.
- **La mémoire du solo est mise de côté et rendue**, plutôt qu'effacée : jouer au Survivant ne change rien aux routes du solo.
- **Un interrupteur** `?sans=routevierge` pour comparer.
- **Les bancs en format téléphone** (`--tel=1`) : au format ordinateur mon banc ne démarre pas le multi. Le chemin ordinateur n'est donc
  pas mesuré ; le code de la correction est le même pour les deux.
- **La branche d'observation `observation-bots` (PR #7) n'est pas fusionnée ici** : ma sonde `dbgBotsRoute` couvre ce que mesure `dbgHautRoute`.
- **Aucun changement** dans `modele.js`, `yeux.js`, `doigts.js`, le système de récompense, le serveur, les fichiers de courses.
- **L'app iOS** : `app-ios/www` n'a pas été régénéré.

## 6. Ce qui reste, et qui est du côté des bots

Lu dans les fichiers de courses (sans le jeu), par classe d'enregistrement :

| Fichier | Classe | Courses | Durée médiane | Part de vol médiane | Fins |
|---|---|---|---|---|---|
| espace | E | 4 | 15 s | 41,5 % | air 4 |
| espace | D | 8 | 191 s | 24,6 % | air 7, vide 1 |
| espace | C | 14 | 211 s | 22,2 % | tour 7, air 4, vide 2, paroi 1 |
| espace | B | 7 | 218 s | 20,6 % | tour 5, paroi 1, air 1 |
| espace | A | 7 | 159 s | 6,3 % | tour 4, vide 2, air 1 |
| nuages | E | 4 | 75 s | 28,3 % | roche 3, air 1 |
| nuages | D | 8 | 129 s | 23,9 % | air 3, roche 2, vide 2, pic 1 |
| nuages | C | 14 | 154 s | 14,9 % | paroi 5, roche 5, air 2, lave 1, vide 1 |
| nuages | B | 7 | 222 s | 8,6 % | paroi 4, roche 2, pic 1 |
| nuages | A | 7 | 309 s | 4 % | paroi 7 |
| nuages | S | 9 | 343 s | 3,2 % | roche 7, paroi 2 |
| ville | E | 4 | 21 s | 6,1 % | tour 4 |
| ville | D | 8 | 134 s | 29,1 % | air 4, vide 2, tour 2 |
| ville | C | 14 | 192 s | 17,2 % | roche 7, air 3, vide 2, pic 2 |
| ville | B | 7 | 214 s | 14,1 % | roche 5, air 2 |
| ville | A | 3 | 300 s | 11,3 % | abandon 2, vide 1 |

- Les bots volent parce que le pilote enregistré volait (c'est la vraie physique du jeu, rejouée) : un quart du temps pour les classes
  E à C sur l'espace, 3 à 6 % pour A et S. Une fois la route commune rétablie, ces vols partent de la route et y reviennent.
- Les petites classes meurent « en l'air » : sur l'espace, les 4 courses E durent 15 s et finissent toutes en vol. Ce n'est plus un défaut
  d'intégration, c'est la conduite du pilote enregistré.
- Arrêts de 2 s ou plus dans les courses enregistrées : 0 dans toutes les classes.

En vrai Chrome, espace, jeu corrigé (75 s) — les vols des bots, comparés au joueur (pilote automatique du banc) :

| Classe | Part du temps en vol | Durée médiane d'un vol | À plus de +30 m | Sous le niveau de la route | Écart de côté médian |
|---|---|---|---|---|---|
| E | 16,8 % | 2,5 s | 13,5 % | 46,5 % | 38 m |
| D | 14,5 % | 1,8 s | 7,5 % | 46,9 % | 41 m |
| C | 9,6 % | 2,3 s | 22,4 % | 25 % | 32 m |
| B | 13,8 % | 3 s | 27,8 % | 19,1 % | 30 m |
| A | 0 % | — | — | — | — |
| S | 0 % | — | — | — | — |
| le joueur | 0 % | — | — | — | — |

Pendant un vol, le bot est le plus souvent **à côté** de la route (30 à 40 m de côté) et une fois sur deux **plus bas** qu'elle :
ce sont des sorties de route rattrapées, pas des envolées vers le ciel. C'est la physique du jeu, mais conduite par des pilotes
enregistrés qui sortent bien plus souvent qu'un joueur. Pour que ça « fasse humain », il faut agir sur **quelles courses on rejoue**,
pas sur l'affichage (aucun garde-fou qui recolle une voiture en vol à la route : ce serait mentir sur sa vraie course).

## 7. Compatibilité avec le travail des autres sessions

- **`maj-bots-serveur`** (mise à jour des bots par le serveur, sans l'App Store) : son paquet ne remplace que le **choix de la voiture
  et de l'habit** d'un bot (`voitureDeClasse`, `habitBot`) ; ma correction ne touche que la **route** (`poserRoute`, `arreter`, sac des
  routes uniques, reprise du tirage de l'espace). Pas un fichier en commun hors `sw.js`. Fusion d'essai à blanc (`git merge-tree`) :
  un seul conflit, la ligne de version de `VERSION PRINCIPALE/sw.js` (les deux branches partent de v1780) ; `index.html` se fusionne seul.
  La correction ne passe pas par le paquet et n'en a pas besoin : c'est du code du jeu, il arrivera dans l'app par la mise à jour en direct
  du jeu entier ou par une version de l'app. Rien à changer côté serveur ou paquet.
- **`observation-bots`** (PR #7) : fusion d'essai, même et seul conflit de `sw.js`. Pas fusionnée ici.
- **`bots-logiques`** (`C:\Users\sacha\code\CASH-CAR-bots-logiques`) : la branche n'est pas sur GitHub et le dossier est sur le PC,
  pas sur ce Mac : **je n'ai pas pu lire son journal**. Ma branche ne touche ni le serveur, ni les fichiers de courses, ni `ml/` :
  elle ne devrait rien casser de son travail, mais je ne l'ai pas vérifié.
- **Xeon et Ryzen** : rien lancé, rien arrêté là-bas. `modele.js`, `yeux.js`, `doigts.js`, le système de récompense : pas touchés.

## 8. Questions pour Sacha

1. **Fusionner dans main et publier (v1781) ?** Je ne le fais pas sans ton accord. Il n'y a que le jeu à publier, pas le serveur.
2. **Les sorties de route des petites classes** (§ 6 : 10 à 17 % du temps en vol pour E à B, contre 0 % pour le joueur ; les classes E et D meurent surtout « en l'air ») (E et D surtout) : je n'y ai pas touché. Trois voies possibles, sans nouveau
   système de bots : (a) laisser ; (b) un réglage du serveur qui écarte du tirage les courses qui volent trop (rien n'est supprimé,
   les fichiers restent) ; (c) réenregistrer les classes E et D avec des pilotes qui tiennent la route. Laquelle veux-tu ?
3. **Le format ordinateur** n'est pas mesuré par mon banc. Veux-tu que je le répare pour mesurer aussi sur l'ordi ?
4. **`bots-logiques`** : peux-tu pousser sa branche (ou me dire où lire son journal) pour que je vérifie qu'on ne se marche pas dessus ?
