# Observation des bots — Survivant (classes E à S)

16/12 et 23/12/2026. On a regardé. La conduite, les modèles et les récompenses n'ont pas changé.
Instrumentation seule : `window.dbgHautRoute()` — hauteur signée le long de la normale de la dalle la plus proche (`dalleProche`, la même que l'atterrissage). 0 m = sur le bitume.
Les hauteurs des classes D à S ne comptent que les images où la caisse est vue : hors de la piste bâtie, la dalle la plus proche n'est plus la sienne, et l'écart ne veut plus rien dire.

Classes du jeu : E, D, C, B, A, S. Une course filmée par classe. Aucune n'est pilotée en direct par un modèle de l'écurie : le serveur rejoue des traces. La classe S n'a aucune trace à elle (`expert-robot` est dans `classes-bots.json`, absent de `serveur-multi/bots/`) : `deClasse` prend alors la classe la plus proche, donc les traces **expert** de la classe A.

## Ils ne passent pas par la physique du joueur

Le serveur ne calcule aucune physique (`serveur-multi/serveur.cjs`, en-tête : « CE QU'IL NE FAIT PAS : la physique »). Chaque humain calcule sa caisse. Un bot n'est pas calculé : c'est une course enregistrée rejouée (`serveur-multi/bots.cjs`, `etat`), et le client pose le mesh à cette position.

| | Le joueur | Un bot |
|---|---|---|
| Au sol | Collé à la dalle. `carGroup.position` = point de la route + écart latéral + saut le long de la normale (`code/moteur/boucle-3-physique.js`, `mode==='drive'`, juste après `frameAt`) | Pas de collage. `A.maille.position.set(x, y, w)` avec x, y, z de la pose (`code/multi/multi-coeur.js`, `MULTI.montrer`) |
| En l'air | Gravité, inertie, manche, heurt des pics et des tours (`boucle-3-physique.js`, branche `fall` : `fallPos` puis `carGroup.position.copy(fallPos)`) | `e[10]` et la hauteur viennent de l'enregistrement (`MULTI.pose` met `e[10]` à 1 quand `mode==='fall'`). On redessine. Pas de gravité, pas de heurt |
| Choc | La caisse recule le long de la piste (`code/multi/multi-chocs.js`, `C.recule`) | La trace est lue plus lentement un instant (`bots.cjs`, `secoue`). À l'écran, un écart visuel (`C.coup`), pas un solide |
| Sous la dalle | Impossible en conduite | Un seul garde-fou, en descente seulement : si la prolongation passe sous la dalle, on remonte à la dernière pose (`MULTI.montrer`, `botsatterrit`). Rien ne ramène un bot qui est au-dessus |

Ils « vivent leur vie » parce que leur ligne est celle du pilote enregistré, prolongée en ligne droite entre deux poses (jusqu'à 0,45 s), pas la route recalculée pour le joueur à cette image.

## Course entière, classe E

Partie publique, carte **nuages**, graine **510101**, palier 1, 7 bots. OEIL abandonne à 10 s, la caméra suit les autres. Fin à **3:00**, dernier en vie TITAN 42 (couperet). Vidéo `classe-e-survivant.mp4` : le GO est à **0:58** du fichier, l'horloge de la course à l'écran part de 0:00. Une autre course, ville 520202, 1 min 24, donne les mêmes hauteurs (`classe-e-course-courte.mp4`).

Le joueur, tant qu'il conduisait, était à **0,00 m** de la dalle (3 relevés).

| Bot | Au sol (`air=0`) médiane | Plus haut mesuré | Lectures en l'air |
|---|---|---|---|
| MILAN345 | −0,02 m | +31 m (à 0:24, pose encore « au sol ») | 3 |
| JOUEUR | 0,00 m | +29 m à 0:28 (`air=1`) | 4 |
| MALOLB | +0,08 m | +34 m à 0:56 (`air=1`) ; +28 m à 0:24 sans drapeau d'air | 32 |
| YANIS92 | 0,00 m | +20 m à 0:50, pose « au sol » | 8 |
| DANI5 | −0,40 m | +5 m | 22 — sorti **air** à ~1:40, 5e |
| DIEGO11 | 0,00 m | **+47 m** à 0:28 (`air=1`) | 41 |
| TITAN 42 (gagnant) | 0,00 m | **+60 m** à 0:56 (`air=1`), et −54 m | 8 |

La médiane « au sol » est ~0 : la plupart du temps la pose enregistrée est sur le bitume, et on la voit à peu près dessus. Les vols sont des pointes, pas un vol permanent. Elles collent presque toutes au drapeau `air=1` de la pose reçue : le pilote enregistré était déjà en chute, on le redessine à cette hauteur, la gravité du joueur ne le ramène pas. Quelques pointes arrivent **sans** ce drapeau (MILAN +31 m, MALOLB +28 m, YANIS +20 m, DIEGO +38 m) : la place montrée n'est déjà plus sur la dalle actuelle, alors que la pose dit encore « conduite ». C'est la prolongation, ou une pose enregistrée dont le y ne tombe plus sur la dalle d'aujourd'hui.

## D'où vient le vol

Les 24 courses de classe E dans `serveur-multi/bots/` (`premiers-pas`, `debutant`, palier 1) :

- 0 arrêt de 2 s ou plus après les 7 premières secondes ;
- 91 passages en l'air d'au moins 2,5 s, ou avec plus de 12 m de gain ;
- fins : air 13, tour 5, roche 4, vide 2.

Le cerveau enregistré quitte déjà la route. Le serveur rejoue cette chute et cette mort. DANI5 est sorti « air » en course : c'est la cause écrite dans la trace, pas un heurt calculé comme `rochesHeurt` pour le joueur.

## Classe E — défauts

| Défaut | Combien | Horloge (course nuages) | Cause soupçonnée |
|---|---|---|---|
| Vol loin au-dessus de la route (10 à 60 m) | 6 bots sur 7 | 0:24 MILAN +31 m et MALOLB +28 m ; 0:28 DIEGO +47 m et JOUEUR +29 m ; 0:50 YANIS +20 m ; 0:56 TITAN +60 m et MALOLB +34 m. Vidéo vers 1:22, 1:26, 1:48, 1:54 | Cerveau : la pose est déjà en chute (`e[10]`). Intégration : `MULTI.montrer` la pose sans la branche `fall` du joueur |
| Décollage alors que la pose dit encore « au sol » | 4 bots | 0:24, 0:29, 0:50 | Intégration : prolongation en ligne droite, ou y enregistré qui ne tombe plus sur la dalle. `botsatterrit` ne ramène que ce qui passe **sous** la dalle |
| Passage sous la route (jusqu'à −54 m) | TITAN, MALOLB, MILAN, DIEGO | dans la même minute | La pose ou sa prolongation traverse la dalle. Le garde-fou ne couvre pas une pose déjà en dessous |
| Mort en l'air rejouée | DANI5, 5e | ~1:40, cause `air` | Fin de la trace (`bots.cjs`, `etat` rend la mort du fichier), pas la physique du joueur |
| Arrêt sans raison | pas mesuré sur cette course (le relevé est à ~1 s) | — | Les fichiers n'ont aucun arrêt ≥ 2 s hors départ. Les 3 s de portail sont ajoutés à la lecture (`tenirPortails`) : à revoir au ralenti |
| Lignes absurdes / téléportations | le banc en a compté trop : à 150 m/s, 1 s de course fait déjà 150 m. Ce n'est pas un saut | — | Vitesse du jeu, pas un bug de place |

## Les autres classes : même rejeu, pas un cerveau en direct

Dans les six classes, `serveur.cjs` appelle `BOTS.course` puis `pilote.etat` : une pose lue dans `serveur-multi/bots/*.json`, enregistrée autrefois par un pilote de `ml/paquet/`. Le fichier `source` le dit (`apprenti-…js`, `confirme-…js`, `tout-public-…js`, `expert-…js`). Rien, pendant la course, ne charge ce modèle ni ne lui demande un coup de volant.

Les traces, lues telles quelles (palier 1), n'ont **aucun** arrêt de 2 s après les 7 premières secondes, dans aucune classe. Les vols longs (au moins 2,5 s en l'air, ou plus de 12 m de gain) : D 179, C 158, B 131, A 52, E 91. La classe A enregistrée vole moins souvent. S n'a pas de fichier : ses bots sont ceux de A.

Sur chaque course ci-dessous, le joueur en conduite est à 0,00 m. Aucun arrêt de 2 s n'a été vu tant que la caisse était à l'écran (relevé d'environ une image par seconde).

### Classe D — ville, 3 min 19

Traces rejouées : `apprenti-6d76492d` et `amateur-cf8ab896`. Vidéo `classe-d-survivant.mp4`, GO à 1:03.

| Bot | Médiane vue | Plus haut vu | Sous −3 m |
|---|---|---|---|
| TTV_RYAN | 0,00 m | +1,3 m | 1 |
| ZEROJULIA | 0,00 m | **+16 m** à 0:48 (`air=1`) | 2 |
| MAXIME14 | 0,00 m | +6,5 m | 1 |
| DYLAN34 | 0,00 m | +2,7 m | 3 |
| QSDFGHJ | 0,00 m | +7,9 m | 1 |
| TATA | 0,00 m | **+47 m** à 0:19, pose encore « au sol » | 1 |
| LIAMMM | 0,00 m | +2,2 m | 1 |

Sorties : 0:59 LIAMMM, 1:33 QSDFGHJ, 2:09 MAXIME14, 2:45 TATA, 3:05 DYLAN34, au rythme du couperet (60 s puis 35 s). Arrêts vus : 0.

### Classe C — nuages, 4 min 20

Traces rejouées : `confirme-b023a492`. Vidéo `classe-c-survivant.mp4`, GO à 0:59.

| Bot | Médiane vue | Plus haut vu | Sous −3 m |
|---|---|---|---|
| MAXIMEEE | 0,00 m | +7,0 m | 2 |
| PAPOU | 0,00 m | **+26 m** à 0:49, pose « au sol » ; +11 m à 0:34 (`air=1`) | 9 |
| AMINE-92 | 0,00 m | +9,7 m à 0:26 | 2 |
| P4BLO.38 | 0,00 m | +5,3 m | 1 |
| GABIN-14 | 0,00 m | **+17 m** à 0:45 | 1 |
| BG | 0,00 m | **+16 m** à 0:45 | 2 |
| JOUEUR | 0,00 m | **+26 m** à 0:42 (`air=1`) | 1 |

Sorties : 0:59 PAPOU, 1:40 GABIN-14, 2:19 AMINE-92, 3:00 JOUEUR, 3:40 BG, au rythme du couperet (60 s puis 40 s). Arrêts vus : 0.

### Classe B — nuages, 5 min 15

Traces rejouées : `tout-public-81d95bc8ff16`. Vidéo `classe-b-survivant.mp4`, GO à 1:01. Dernier en vie : TRUC.

| Bot | Médiane vue | Plus haut vu | Sous −3 m |
|---|---|---|---|
| KENZO_XX | −0,14 m | +1,5 m ; en l'air jusqu'à **−39 m** | 10 |
| LIAM_93 | 0,00 m | +13 m à 0:46 | 2 |
| TRUC | 0,00 m | **+30 m** à 0:25, pose « au sol » | 2 |
| ERTYUIO | 0,00 m | +8,8 m | 2 |
| JOUEUR | 0,00 m | +8,4 m (`air=1`) | 1 |
| BG | 0,00 m | +15 m à 0:30 (`air=1`) | 3 |
| TONTON | 0,00 m | +13 m à 0:46 | 2 |

Sorties, toutes au couperet d'après le serveur : BG 1:29, TONTON 2:14, JOUEUR 2:59, ERTYUIO 3:44, KENZO_XX 4:29, LIAM_93 5:14. Arrêts vus : 0.

### Classe A — nuages, 5 min 25

Traces rejouées : `expert-892c70a351e4`. Vidéo `classe-a-survivant.mp4`, GO à 0:56. Dernier en vie : ILYES972.

| Bot | Médiane vue | Plus haut vu | Sous −3 m |
|---|---|---|---|
| JOUEUR 4 | 0,00 m | +0,4 m | 2 |
| DDDD | 0,00 m | +6,9 m ; en l'air −15 m | 1 |
| ILYES972 | 0,00 m | +14 m à 0:31 | 1 |
| NICO-42 | 0,00 m | +1,1 m | 2 |
| KYLIANN79 | −0,10 m | +13 m à 0:31 | 0 |
| XX_LEO_XX | 0,00 m | +12 m à 0:31 | 0 |
| LEARS3 | 0,00 m | +2,7 m | 0 |

Les pointes restent sous 15 m, plus basses qu'en E, D, C et B. Sorties, toutes au couperet : DDDD 1:30, XX_LEO_XX 2:16, NICO-42 3:03, JOUEUR 4 3:51, KYLIANN79 4:38, LEARS3 5:25. Arrêts vus : 0.

### Classe S — nuages, 5 min 49

Aucune trace `expert-robot`. Les 7 bots rejouent les traces **expert** de la classe A, pas un modèle en direct. Vidéo `classe-s-survivant.mp4`, GO à 0:58.

| Bot | Médiane vue | Plus haut vu | Sous −3 m |
|---|---|---|---|
| JADE09 | 0,00 m | +6,4 m | 1 |
| LUCA2K14 | 0,00 m | +0,8 m | 1 |
| LEO | 0,00 m | +6,7 m | 1 |
| JOUEUR | 0,00 m | +1,3 m | 1 |
| KIKI_06 | 0,00 m | +8,9 m à 0:27 | 1 |
| FANFAN_67 | 0,00 m | **+18 m** à 0:43, pose « au sol » | 0 |
| SSS | 0,00 m | +6,1 m ; en l'air −16 m | 2 |

Sorties : 1:39 SSS, 2:29 LEO, 3:19 FANFAN_67, 4:09 LUCA2K14, 4:58 JOUEUR, au rythme du couperet (100 s puis 50 s). Arrêts vus : 0.

## Ce qui revient dans chaque classe

| Classe | Trace ou cerveau en direct | Hauteur | Arrêts vus | Sorties |
|---|---|---|---|---|
| E | traces `premiers-pas`, `debutant` | pointes jusqu'à +60 m | non mesurés sur la course courte | couperet, et DANI5 sorti `air` |
| D | traces `apprenti`, `amateur` | TATA +47 m, ZEROJULIA +16 m | 0 | rythme du couperet |
| C | traces `confirme` | PAPOU et JOUEUR +26 m | 0 | rythme du couperet |
| B | traces `tout-public` | TRUC +30 m ; KENZO jusqu'à −39 m en l'air | 0 | couperet, confirmé par le serveur |
| A | traces `expert` | pointes sous +15 m | 0 | couperet, confirmé par le serveur |
| S | pas de trace S : rejeu des traces `expert` de A | FANFAN +18 m | 0 | rythme du couperet |

Le défaut commun : la médiane est sur la dalle, puis une pointe de plusieurs dizaines de mètres, souvent alors que la pose dit encore « conduite ». Ce n'est pas un pilote ML qui décide à cette image. C'est la pose enregistrée, ou sa prolongation, posée sans la boucle physique du joueur.
