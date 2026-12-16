# Observation des bots — Survivant (classe E)

16/12/2026. On a regardé. La conduite, les modèles et les récompenses n'ont pas changé.
Instrumentation seule : `window.dbgHautRoute()` — hauteur signée le long de la normale de la dalle la plus proche (`dalleProche`, la même que l'atterrissage). 0 m = sur le bitume.

Classes du jeu : E, D, C, B, A, S. Ici, seulement **E**. Le chemin de code ci-dessous est le même pour les autres classes.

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

D, C, B, A et S ne sont pas encore filmées. Même code : une trace, pas la boucle physique.
