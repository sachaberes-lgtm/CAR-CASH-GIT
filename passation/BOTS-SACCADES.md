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
- 20 à 23 arrêts par course après, contre 4 à 6 sans `presentsur` : la borne bite encore parfois (poses perdues à 2 %, gels de 0,2 à 0,45 s VOULUS par le
  serveur pour imiter un humain en 4G, piste 14). Retirer la borne en vol tout à fait (l'accélération suit déjà la gravité) gagnerait encore ; à mesurer.
- Les gels simulés des bots (`serveur.cjs`, « LE FAUX LAG ») font, par construction, une saccade visible : à Sacha de dire s'il les garde.
- Test `serveur-multi/tests/clients-reels.cjs --clients 3` (seul) : 13/13 verts, M22 médiane 0,30 m, p95 2,62 m, max 20,5 m (hier, 23 h 29 : 0,36 / 0,93 / 1,79 m, fenêtre sans vol ; non comparable ligne à ligne).
- Non vérifié sur l’iPhone.
