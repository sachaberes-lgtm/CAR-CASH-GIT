# La main décomposée : ce que coûte chaque réglage de la main humaine (28 et 29/11/2026)

Écrit par la session principale le 29/11 vers 5 h 20 (heure lue à l'horloge du PC). Aucun jeton. Les règles et les paris étaient rangés dans git avant la première course
(`prediction.md`), et avant le passage du juge (`prediction-juge.md`).

## En une minute

- **La question.** Le champion c0025 plafonne vers le palier 7 avec sa main « clavier » (réaction humaine) et monte au palier 22 avec la main
  « machine » (aucun délai). La main machine change 17 réglages d'un coup : lequel coûte les paliers ?
- **La réponse.** Deux freins, dont chacun suffit à plafonner le pilote vers le palier 10 :
  - **le délai de réaction** : le retirer de la main clavier rend 3,3 paliers (10,2 au lieu de 6,9) ; l'ajouter seul à la main machine lui en
    retire 13,4 (8,9 au lieu de 22,3) ;
  - **les coups de volant brefs** (la main clavier tapote la flèche au lieu de la tenir) : les retirer rend 3,9 paliers (10,8).
  Le suivi de ligne retardé (+ 0,6) et la nitro hachée (− 0,4) ne changent rien de net.
- **La réaction est une molette de niveau** sur ce cerveau : 10,2 paliers à 0 ms, 9,7 à 100 ms, 6,9 à 200 ms (le témoin), 4,9 à 300 ms (la main
  lente de l'essai du handicap) ; l'ordre est tenu et le test prévu passe (p < 0,0001).
- **Le juge** (passage ajouté après coup, exploratoire) : le pilote sans coups de volant brefs gagne ses paliers **en s'éloignant de la façon de
  jouer de Sacha** ; celui sans suivi aussi. Une réaction plus courte ne se voit presque pas, mais c'est une main plus rapide qu'un humain, que
  la règle de Sacha écarte pour les bots « réalistes » (« pas de reflexes surhumains »).
- **Ce que cela veut dire pour les bots réalistes.** Aucun réglage de la main ne donne un niveau plus haut sans tricher sur la réaction ou
  perdre l'air humain. Sacha, avec une vraie main, tient pourtant les paliers 15 à 20. L'explication la plus simple, **non mesurée ici** : son
  cerveau compense le délai de sa main, en visant là où la caisse sera quand le geste arrivera. C'est la piste n° 2 de l'autopsie
  (`../../murs-des-maps-fermees/`), à laquelle cet essai arrive par un autre chemin.

## 1. Ce qui a été joué

Six pilotes, chacun ne changeant qu'un réglage de la main (`fabriquer.js`, preuve dans `sortie-fabriquer.txt`), × 48 graines = 288 courses,
sur les mêmes graines que l'essai du handicap (dont le témoin, la main machine et la main lente servent de repères sans être rejoués). Aucun
échec ; le contrôle (le témoin rejoué sur une graine) a rendu les mêmes empreintes que l'essai du handicap. Les 288 parties sont gardées
(`parties/`).

## 2. Les paliers (`analyser.js` → `analyse/RAPPORT.md`, écrit sans chiffre tapé à la main)

| pilote | ce qui change | palier moyen | différence (intervalle à 99 %) | compte ? |
|---|---|---|---|---|
| témoin | la main clavier | 6,9 | | |
| `reaction-0` | réaction à zéro | 10,2 | + 3,3 (1,4 à 5,3) | oui |
| `reaction-50` | réaction divisée par deux | 9,7 | + 2,8 (0,6 à 4,9) | oui |
| `sans-coups` | la flèche tenue au lieu des coups brefs | 10,8 | + 3,9 (1,5 à 6,2) | oui |
| `sans-suivi` | sans le suivi de ligne retardé | 7,5 | + 0,6 (− 1,5 à 2,6) | non |
| `nitro-tenue` | la nitro tenue au lieu d'être hachée | 6,5 | − 0,4 (− 1,8 à 1,1) | non |
| machine | la main sans délai | 22,3 | + 15,4 (11,8 à 18,8) | |
| `machine-reaction` | la main machine + la seule réaction du clavier | 8,9 | − 13,4 par rapport à machine (− 16,9 à − 9,7) | oui |

Lecture fixée d'avance : « la réaction compte, sans tout expliquer » (retirer la réaction rend moins de la moitié de l'écart entre les deux
mains ; l'ajouter seule à la main machine en retire plus de la moitié). Les cinq effets isolés font + 10,1 paliers en tout, pour + 15,4 avec la
main machine entière.

**Mes paris** : tenus pour `reaction-0`, `reaction-50`, `sans-suivi`, `nitro-tenue` et `machine-reaction` ; non tenu pour `sans-coups` (0 à + 3
prédit, + 3,9). Le pari d'ensemble (« la réaction fait l'essentiel ») est **faux** selon la règle écrite.

## 3. Le rythme des morts par tranche de paliers (`vie-par-palier.js`, courses naturelles, 48 courses par pilote)

| paliers | témoin | `reaction-50` | `reaction-0` | `sans-coups` | machine | Sacha |
|---|---|---|---|---|---|---|
| 1 à 3 | 0,27 | 0,16 | 0,13 | 0,09 | 0,09 | 0,09 |
| 4 à 6 | 0,50 | 0,29 | 0,16 | 0,10 | 0,03 | 0,37 |
| 7 à 9 | 0,45 | 0,34 | 0,39 | 0,66 | 0,07 | 0,25 |
| 10 à 12 | 1,05 | 0,61 | 1,00 | 0,87 | 0,24 | 0,19 |
| 13 à 15 | 4,8 | 1,16 | 0,97 | 1,06 | 0,32 | 0,75 |

Morts par minute. Ce compte « au naturel » flatte peut-être les paliers hauts (seules les courses qui ont survécu y arrivent : voir
`../../niveaux-par-palier/LISEZ-MOI.md` § 9.4) ; aucun de ces six pilotes n'a passé l'épreuve à palier imposé.

## 4. Le juge, après coup (`prediction-juge.md`, `analyse/juge/`)

Le juge de l'essai du handicap, sans changement, dans son mode « contre le témoin » : distingue-t-il le pilote du témoin, et si oui le pilote
s'éloigne-t-il de Sacha ? Deux durées : les 60 puis les 120 premières secondes de chaque partie.

| pilote | à 60 s | à 120 s | par rapport à Sacha | mon pari |
|---|---|---|---|---|
| `sans-coups` | se voit (0,90) | se voit (0,92) | **s'éloigne** (+ 0,38 puis + 0,47 ; intervalles au-dessus de zéro) | se voit et s'éloigne : tenu |
| `sans-suivi` | se voit (0,72) | se voit (0,72) | **s'éloigne** (+ 0,39 puis + 0,40) | ne se voit pas : faux |
| `nitro-tenue` | se voit (0,86) | se voit (0,85) | ni plus près ni plus loin | se voit et s'éloigne : à moitié |
| `reaction-50` | ne se voit pas (0,53 pour un seuil de 0,55) | se voit de peu (0,56 pour 0,55) | ni plus près ni plus loin | ne se voit pas : tenu à 60 s seulement |
| `reaction-0` | ne se voit pas (0,52 pour 0,56) | se voit (0,60 pour 0,55) | ni plus près ni plus loin | se voit, sens incertain : tenu à 120 s seulement |

Les chiffres entre parenthèses sont le score du juge (0,5 = il ne voit aucune différence, 1 = il sépare parfaitement) ; le seuil est ce qu'il
rend sur 200 mélanges au hasard. **Limite** : le témoin lui-même est reconnu par le juge face à Sacha (essai du handicap). Ce passage ne dit donc
jamais qu'un pilote a l'air humain, seulement s'il s'en éloigne encore.

## 5. Ce que cela ne dit pas

- Rien sur un autre cerveau que c0025 : la main et le cerveau ont été réglés ensemble.
- Rien sur la cause : pourquoi les coups brefs coûtent autant que la réaction n'a pas été regardé.
- Le passage du juge n'était pas prévu par `prediction.md` ; ses règles sont celles de l'essai du handicap, mais le choix de le lancer est venu
  après avoir vu les paliers.
- Sacha tient les paliers 15 à 20 avec une vraie main : l'anticipation est l'explication la plus simple, elle n'est pas mesurée ici.

## 6. Les commandes

- `node ml/ecurie/etude/echelle-de-bots/main-decomposee/fabriquer.js` : les six pilotes et la preuve « une seule molette ».
- `node …/main-decomposee/jouer.js` : les 288 courses (reprise : une course déjà écrite n'est pas rejouée).
- `node …/main-decomposee/analyser.js` : `analyse/RAPPORT.md` et `analyse/resultats.json`.
- `node …/main-decomposee/vie-par-palier.js --nom <pilote> --parties <dossier>` et `morts-par-map.js` : les morts par palier et par map.
- Le juge : `node ml/ecurie/etude/echelle-de-bots/handicap-essai/juge-calibre.js --bot <pilote>=…/main-decomposee/parties/<pilote>
  --bot temoin=…/handicap-essai/parties/temoin --contre <pilote>,temoin --tirages 1 --sortie …/main-decomposee/analyse/juge/b2-<pilote>.json`.
