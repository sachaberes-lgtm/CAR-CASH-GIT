# Les bots et les rivaux saccadent : constat et correctif (14/12/2026, branche `bots-saccades`, v1744)

Sacha : « les bots et les rivaux saccadent, c'est chiant ». Rien n'est sur main.

## Le banc
- `outils/multi/banc-bots-saccades.cjs` : Survivant à 8 (7 bots), Chrome du Mac sans fenêtre et muet, `?tel=1`, cadence forcée à 30 i/s (`dbgCadence(30)`),
  pilote auto, 600 images (20 s) relevées 14 s après le départ. Sous le verrou commun. Ports par défaut 9511 / 9711 (prendre libres : `--port=9517 --cdp=9733`).
- Le crochet `window.dbgBotsTrace(n)` (multi-coeur.js) relève à chaque image la place montrée de chaque rival et la caméra ; `dbgBotsTrace('e')` = l'écart
  entre l'ancienne trajectoire et la nouvelle à chaque pose reçue.
- `outils/multi/saccades-analyse.cjs` : le pas d'une image comparé à la moyenne des pas sur ±4 images. « irr » = |pas − moyenne| ; « arrêt » = un pas < 10 %
  de la moyenne (la caisse se fige une image) ; « saut » = irr > max(1 m, 1,5 × moyenne). Pas moyen ≈ 3,3 m par image (≈ 100 m/s).

## Mesures (une course par ligne, routes tirées au hasard : comparer des groupes, pas des lignes)
| course | interrupteurs | irr médiane | irr p95 | arrêts / 4137 pas | sauts / 1000 | écart à chaque pose : médiane / p95 |
|---|---|---|---|---|---|---|
| avant (main v1743) | — | 0,08 m | 1,79 m (39 %) | 27 / 3234 | 3,4 | — |
| avant | `sans=botslisses` | 0,16 m | 2,31 m (58 %) | 40 | 6,3 | 1,08 / 6,6 m |
| avant | `sans=botslisses` | 0,16 m | 2,95 m (73 %) | 72 | 11,8 | 1,42 / 8,5 m |
| avant | `sans=botslisses` | 0,15 m | 2,94 m (71 %) | 61 | 11,8 | 1,15 / 7,3 m |
| sans les 4 d'hier | `sans=presentsur,horspiste,allocmulti,filetraf` | 0,08 m | 0,66 m (19 %) | 4 / 3260 | 1,2 | — |
| sans presentsur | `sans=presentsur,botslisses` | 0,15 m | 1,09 m (27 %) | 6 | 2,9 | 1,04 / 5,2 m |
| **après** | — | 0,15 m | **0,91 m (26 %)** | 20 | 3,1 | **0,48 / 4,1 m** |
| **après** | — | 0,16 m | **1,03 m (32 %)** | 23 | 6,3 | **0,56 / 4,6 m** |

L'horloge n'y est pour rien AU BANC : l'heure commune avance comme l'heure de l'image à 0,6–1 ms près (le Mac est rapide). Sur l'iPhone, où le travail avant
MULTI.image varie bien plus, c'est probablement plus (non mesuré : l'iPhone était pris).

## Les causes
1. **La borne de prolongation en vol (`presentsur`, hier soir)**. `e[10]` vaut 1 dès que le jeu est en mode `fall`, donc AUSSI en vol, pas seulement dans la
   chute mortelle. La borne de 120 ms se comptait depuis l'HEURE de la pose, or une pose de bot arrive déjà vieille de 85 ms en médiane (p95 150 ms : le
   faux ping des bots, piste 14 du serveur). La caisse s'arrêtait donc net (pas de 0,00 m) puis bondissait de ~10 m, une image sur quatre. C'est la saccade
   la plus visible : 27 à 72 arrêts par course avec, 4 à 6 sans.
2. **Chaque pose neuve (15/s) tombait loin de la trajectoire prolongée** : 1,1 à 1,4 m en médiane, p95 6,6 à 8,5 m (virages, bosses, vol) ; cet écart fond
   en 60 ms, donc à 30 i/s 43 % dans la première image : un à-coup 15 fois par seconde. La vitesse prolongée était celle du MILIEU des deux dernières poses,
   en ligne droite.
3. (Mineure, non mesurable au banc) l'heure des rivaux était lue au moment où le code tourne, pas à l'heure de l'image.

## Le correctif (`?sans=botslisses` = tout comme avant ; tout dans `code/multi/multi-coeur.js`)
- La borne en vol court depuis l'ARRIVÉE de la pose, plus une période de pose (120 + 67 ms), toujours sous PROLONGE (300 ms).
- La trajectoire prolongée prend l'accélération des trois dernières poses (bornée à 150 m/s², appliquée 0,2 s au plus), et la vitesse au moment de la pose.
  `?sans=botsacc` retire ce seul morceau. Écart à chaque pose : divisé par 2 (médiane 1,1–1,4 → 0,5 m).
- L'heure des rivaux = l'heure rAF de l'image + un écart lissé vers l'heure commune (1 ms par image au plus ; > 250 ms : pris d'un coup).
- ESSAYÉ ET RETIRÉ : un fondu « doux » (smoothstep, place et vitesse continues, 100 ms) à la place de l'exponentielle de 60 ms : pire (irr médiane 0,35 m
  au lieu de 0,15).

## Ce qui reste
- (vague 2, voir plus bas) les arrêts restants venaient des gels simulés des bots : retirés.
- Test `serveur-multi/tests/clients-reels.cjs --clients 3` (seul) : 13/13 verts, M22 médiane 0,30 m, p95 2,62 m, max 20,5 m (hier, 23 h 29 : 0,36 / 0,93 / 1,79 m, fenêtre sans vol ; non comparable ligne à ligne).
- Non vérifié sur l’iPhone.

## Vague 2 (14/12, v1747) : les arrêts restants = les gels simulés des bots, retirés
Sacha (relayé par la session « Optimisation ultime ») : « Non, enlève-les ».
- `serveur-multi/serveur.cjs` : le gel de 0,18 à 0,45 s (0,2 % des envois de chaque bot, « LE FAUX LAG », piste 14) ne part plus. `GELS_BOTS=1` (ou
  `REGLAGES.gelsBots=true`) = comme avant. Le faux ping (pose datée ~ping/2 plus tôt) et les envois perdus (2 %) restent. Aucun test ni l'anti-triche ne
  lisent ces gels (`contrat.cjs` ne lit que le ping annoncé, inchangé).
- Le relevé dit maintenant, pour chaque rival à chaque image, l'âge de sa trajectoire, sa borne, sa vitesse coupée ou non (`dbgBotsTrace('x')`). Classement
  des arrêts d'une course AVEC les gels (`GELS_BOTS=1`) : 25 arrêts = 17 trous de 330 à 625 ms sans pose (le gel lui-même), 5 sur la borne de vol (juste
  après un gel), 3 vitesses nulles. Ni pose en double, ni tampon vide, ni pas d'horloge.

| course | arrêts / 4137 pas | irr p95 | sauts / 1000 |
|---|---|---|---|
| avec gels (`GELS_BOTS=1`) | 25 | 1,03 m (30 %) | 5,1 |
| sans gels | 1 | 0,81 m (22 %) | 2,4 |
| sans gels | 0 | 0,86 m (24 %) | 3,9 |

Aucun changement du client n'est nécessaire. Tests (seuls) : `bots-traces` 17/17 et `--vivants` 16/16, `clients-reels --clients 3` 13/13 (M22 médiane
0,28 m, p95 1,23 m, max 6,1 m), `contrat` 22/22. Non vérifié sur l'iPhone. ⚠ Le serveur publié (Render) ne change qu'une fois cette branche livrée.

## Vague 3 (14/12, v1753) : l'orientation et la hauteur ; les rivaux passaient sous la route à l'atterrissage
- Le relevé donne aussi l'orientation montrée (`dbgBotsTrace('x')`, x[8..11]) ; `outils/multi/saccades-rotation.cjs` mesure l'angle tourné et le pas en
  hauteur d'une image à l'autre, AU SOL / EN VOL / À LA REPRISE (5 images de part et d'autre d'un passage vol → sol).
- Cause trouvée : un rival en piqué (jusqu'à −120 m/s) était prolongé 8 à 13 m SOUS la dalle avant que la pose d'atterrissage arrive (~85 ms de retard) ;
  puis la 1re pose posée gardait la vitesse du piqué, calculée à cheval sur l'atterrissage. L'écart dépassait SAUT (6 m) : place ET orientation
  recalées d'un coup (+8 m, 20 à 36°).
- Correctif `?sans=botsatterrit` (multi-coeur.js, dans MULTI.montrer) : une trajectoire qui descend ne passe plus sous la dalle la plus proche
  (`dalleProche`, celle de l'atterrissage du joueur) si sa dernière pose était dessus ; l'accélération ne se calcule plus à cheval sur un décollage ou un
  atterrissage. ⚠ Dans MULTI.montrer, `B` est le tampon local : il cache les binormales globales (l'écart de côté se tire de `T` et `Nn`).
- ESSAYÉ ET RETIRÉ : prolonger la rotation 150 ms depuis l'arrivée de la pose au lieu de son heure (`botsrot`) : pas de gain net (rotation en vol p95 10,8 et
  11° avec, 6,6 à 9,3° sans).
- `passation/NOTE-VOL-CHUTE.md` (`e[10]=2` pour la chute perdue) : PAS fait. La borne de vol compte déjà depuis l'arrivée (vague 1) et ne fige plus rien
  (0 à 1 arrêt par course) ; les bots enregistrés n'enverraient de toute façon que 1.

| course | reprise : hauteur p95 / à-coups | reprise : rotation p95 | vol : rotation p95 | sol : rotation p95 | sauts de place / 1000 |
|---|---|---|---|---|---|
| avant (v1750) | 6,45 m / 18 | 31,1° | 9,3° | 1,6° | 3,4 |
| `sans=botsatterrit` | 5,34 m / 38 | 24,0° | 7,2° | 1,8° | 6,3 |
| après | 2,12 m / 11 | 22,8° | 7,3° | 1,6° | 0,5 |
| après | 1,77 m / 3 | 23,0° | 9,1° | 1,7° | 0,7 |

Reste : en vol, la rotation suit les figures avec ~7 à 9° d'écart au p95 (la cible saute à chaque pose quand une figure commence ou s'arrête) ;
pas de correctif sûr trouvé dans le temps.
Tests (seuls) : `bots-traces` 17/17 ; `clients-reels --clients 3` 13/13 (M22 médiane 0,24 m, p95 1,41 m) ; `bots-traces --vivants` 15/16, le contrôle
« p95 sous 3 m » RATE AUSSI avec tout coupé (`--query '&sans=botslisses,botsatterrit'` : p95 7,0 m) : contrôle fragile d'une route à l'autre, pas ce changement.
Médianes `--vivants` : 0,32–0,57 m après, 0,64–0,70 sans botsatterrit, 0,75 tout coupé. Nouvelle option du test : `--query '&sans=x'`.
