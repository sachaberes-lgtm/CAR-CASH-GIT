# Optimisation du dessin des autres voitures en multi (SURVIVANT) — 13/12/2026

Demande (reprise d'une tâche en suspens, `passation/MULTI-OPTI-MOBILE.md`, « Pas fait ») : « les flammes et les caisses des autres voitures ».
Branche `opti-dessin-multi`, partie d'`origin/main` 5bce81f6d (v1724). Worktree `C:\code\CASH-CAR-opti-dessin-multi`. Cache **v1727** (fusionnée avec main 33b5214f9).
Rien n'est sur `main`.

## Ce qui change
1. **Les flammes des autres en deux appels** (`code/multi/multi-trainees.js`).
   - Avant : un maillage par flamme, avec une matière à chacun pour sa couleur. Cela faisait 2 pots × (enveloppe + cœur) × 7 voitures, jusqu'à 28 appels.
   - Maintenant, toutes les enveloppes sont un seul `InstancedMesh` et tous les cœurs un autre.
   - La couleur de la poussée (`uCol`) devient une couleur par instance (`instanceColor`). Le reste du calcul de flamme (JET_FS) est le même.
   - La normale est tournée par l'inverse-transposée exacte de la matrice de la flamme, donc le bord qui s'efface avec l'angle reste celui d'avant.
   - Les matrices sont posées dans le monde juste avant le dessin (`scene.onBeforeRender`, chaîné), après la mise à jour des repères. La flamme suit donc la caisse là où elle est dessinée.
   - Le programme se compile sur la grille, avec une instance d'échelle nulle aux deux premiers dessins.
   - En version allégée (`ALLEGE`), il n'y a pas de cœur, comme avant.
   - `?flammesinst=0` rend l'ancien chemin.
2. **Les caisses des autres soudées par matière** (`code/multi/multi-depart.js`, `D.souder`, appelé par `D.vraie`).
   - buildCar soude déjà MA caisse, groupe par groupe : la carrosserie, puis chaque essieu à part, parce que mes roues tournent.
   - Chez les autres, rien ne tourne. Sur le modèle de chaque voiture (une fois, avant les copies et avant les mandataires d'ombre), toutes les pièces immobiles de même matière et mêmes drapeaux deviennent un seul maillage, posé dans le repère du pivot des chocs.
   - Ce sont les mêmes fonctions que pour ma caisse (`fusSoudable`, `fusCle`, `fusMaillage`, voitures/caisse-pieces.js).
   - Le modèle garde maintenant une seule copie d'une matière partagée par plusieurs pièces. Avant, il y avait une copie par pièce, ce qui empêchait toute soudure.
   - Restent à part :
     - les ailes et ailerons (sortis en vol) ;
     - ce qui est caché à la construction, et tout ce qui est dessous ;
     - le transparent et l'additif (leur ordre de dessin compte) ;
     - les multi-matières, les plaques et la lueur au sol.
   - `?soudeautres=0` rend l'ancien chemin.
3. **Bancs** :
   - `dbgDessinAutres(n)` compte les appels d'une image (caisses des autres, leurs flammes, leur ombre, le reste, par voiture) et chronomètre n images de la scène. `dbgDessinAutres('detail')` donne la liste des appels des autres.
   - `dbgFlammesEgal()` dessine la même image deux fois : flammes en instances, puis en maillages d'avant. Il ne garde que les caisses des autres, leurs flammes et les lumières (les nuages s'animent à chaque rendu). Il compare les pixels.

## Mesures (PC, Radeon RX 6600, régime MAX, essai à 8 sur les nuages, `?essai=1&bots=7`)
Même scène des deux côtés :
- un serveur au tirage figé (mêmes bots, mêmes voitures, mêmes traces) ;
- mesure prise quand les 7 autres sont dans le champ, flammes forcées (`dbgTrainees({feu:1,nitro:1})`) ;
- même code, avant = `?soudeautres=0&flammesinst=0`.

| Appels de dessin par image | Avant | Après |
|---|---|---|
| Caisses des 7 autres | 131 | **90** (−31 %) |
| Leurs flammes | 20 | **2** |
| Leur ombre | 18 | **13** (mandataires refaits sur les pièces soudées) |
| Toute l'image (scène, sans post) | ~420-440 | **~355-376** (−15 %) |
| Triangles des caisses / des flammes | 38 764 / 3 840 | 38 764 / 3 840 (identiques) |

- Par caisse entière en vue : 16→11, 17→11, 22→18, 25→15, 19→13, 17→12, 15→10.
- **Le temps d'une image n'est pas mesurable ici.** La scène coûte 12 à 14 ms dans les deux cas, et le bruit va de 6 à 33 ms d'une prise à l'autre, car le PC est chargé par d'autres sessions. Le gain est en appels de dessin. C'est ce qui coûte sur iPhone (Safari, ANGLE → Metal) d'après les passes précédentes, mais il n'est pas mesuré sur un vrai téléphone.

**Refait après la fusion de main 33b5214f9** (mêmes 7 voitures) : avant 420-424 appels (caisses 131, flammes 20, ombres 18) → après 356-360 (90, 2, 13), triangles identiques ; flammes : 3 pixels sur 1 659 diffèrent d'un niveau.

## Aucune perte visible (vérifié)
- **Flammes :**
  - `dbgFlammesEgal()` sur 3 images : 1 764, 2 008 et 1 949 pixels de flamme, dont 1, 4 et 3 qui diffèrent, de 1 à 4 niveaux sur 255 (arrondi du calcul). La position monde de la première flamme est la même au dixième près.
  - Le premier appel juste après avoir forcé les flammes, sans image de jeu entre les deux, dessine 0 pixel d'instances. C'est une limite du banc, qui dessine sur l'écran hors de la boucle. En jeu, les flammes des autres se voient (capture en course, bleues à la nitro forcée).
- **Caisses :** même nombre de triangles. Les sommets sont posés en float32 par la matrice exacte, et les normales tournées par la matrice normale. Les miroirs ont leurs triangles retournés, comme pour ma caisse, que caisse-pieces.js soude ainsi depuis septembre (« aucune différence à l'image »). Rien n'est soudé qui bouge ou est caché.
- Gardes `garde-allege.sh`, `garde-charte.sh` et `garde-burnout.sh` : OK. `assembler.cjs --verifier` : OK.
- Le script du jeu se lit sans erreur.

## Le banc au tirage figé
Le serveur multi normal tire au hasard la graine, les bots (pseudo, classe, voiture) et l'ordre des traces. Pour comparer deux versions sur la même scène, un lanceur fige ce tirage. Il a été écrit pour cette session et n'est pas suivi dans le dépôt. Son principe :
- `Math.random` et `crypto.randomInt` remplacés par une suite fixe ;
- `IDENT.identite` reçoit un alea fixe par rang de bot ;
- `BOTS.plan` repart toujours de la même graine.

## Tests sans écran
- `tests/reprise.cjs --seul C` (vrai jeu sans écran, reprise après coupure) : 3/3 verts.
- `tests/chocs-reels.cjs` s'interrompt (« pas de libere en 180 s ») : **même panne sur origin/main 33b5214f9 seul**, et sur la branche avec `?soudeautres=0&flammesinst=0`. Elle ne vient donc pas de ce changement ; non diagnostiquée ici.

## Piège du navigateur de test
En quittant la page, le jeu réécrit sa sauvegarde en mémoire par-dessus `localStorage` : couper le son depuis la page du jeu puis recharger ne tient pas (le son revient à true). Couper `sfx/mus/vox` depuis une autre page du même site (ex. `/sw.js`), puis ouvrir le jeu.

## Ce qui reste
- Les dernières matières à part sont différentes pour de bon : chaque famille lp (laque, chrome, verre, métallisé…) a ses propres uniformes, et il n'y a qu'une soudure possible par matière. Aller plus loin demanderait d'unifier les matières lp, ce qui changerait le programme. Ce n'est pas fait.
- Ne sont soudées ni les pièces transparentes (vitres teintées, feux 303539/990612), ni les plaques, ni la lueur au sol : 3 à 5 appels par voiture.
- Les flammes instanciées sont dessinées même quand leurs voitures sont hors champ : 2 appels fixes et ~200 sommets par flamme, contre 0 avant quand toutes étaient hors champ.
- Mesurer sur un vrai iPhone (`outils/multi/banc-perf-multi.cjs --appels`).
