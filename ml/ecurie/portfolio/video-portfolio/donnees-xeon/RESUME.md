# Les données de l'expert, gardées pour la vidéo portfolio

**Lu le 6/12/2026 à 2 h 44**, sur le Xeon, pendant que la pépinière à main de robot tournait (on n'a fait que lire des fichiers).
Rien du jeu n'a changé. Ce dossier ne contient que des copies : les dossiers d'état des pépinières restent hors du dépôt.

## Ce qu'il y a ici

| fichier | ce que c'est | d'où il vient |
|---|---|---|
| `champions/main-de-robot/g0008-d1760aa670de.json` | le champion de la pépinière à main de robot : génome complet (`genome` : `A`, `WV`, `WS`), réglages d'expert (`x`), main (`main` : 3 images par décision, touches de 2 images), carte (grotte) | `ml/ecurie/expert/etat-xeon-mine/champions/` |
| `champions/main-de-robot/g0008-d1760aa670de.js` | son pilote complet, prêt à jouer (empreinte SHA-1 `48bb4ac9…`, la même que `pilotes/48bb4ac92570.js` de l'état) | idem |
| `champions/main-humaine/g0001-c1f50ef15e62.json` et `.js` | le champion de la pépinière à main humaine (celui qui vit 30 s dans la grotte au palier 30), génome complet, pilote d'empreinte `ef4150d8…` | `ml/ecurie/expert/etat-xeon-mine-main-humaine/champions/` |
| `labo/rejeux/expert-g6000481.json` | **la course de la vidéo du 5/12** : le champion à main de robot, graine 6000481, palier 30, 699,6 s, 33 figures, 18 raccourcis, morte sur une tour ; toutes ses touches, image par image | fait par `faire-rejeu-robot.js --robot 3,2` |
| `labo/rejeux/expert-g6001184.json`, `expert-g6001221.json` | les deux autres courses jouées ce jour-là : palier 30 en 462,1 s (chute dans le vide) ; palier 25 en 277,7 s (tour) | idem |
| `labo/trajectoires/*.json.gz` | la trajectoire de chaque course (position, événements : pièces, figures, seconde chance, mort) | idem |
| `labo/cerveaux/expert-pilote.js` | le pilote que nomment les rejeux (le même fichier que le champion `.js`, même empreinte) | idem |
| `labo/tampon/projection-expert-g6000481.json` | le contrôle de la salle de projection : le film est la même course que sans écran (`exact: true`, écart maximal 0 m, 7 086 décisions des deux côtés) | `ml/labo/projection.js`, le 5/12 |

Les trois rejeux sont la **meilleure de trois courses** et ses deux voisines : ce ne sont pas des courses moyennes.

## Les chiffres

Sources : dans `ml/ecurie/expert/etat-xeon-mine/` (main de robot) et `etat-xeon-mine-main-humaine/` (main humaine), `resume.txt` (écrit
par `expert.js`), `courses.jsonl` (une ligne par épreuve) et `generations.jsonl`. **Recomptés par un second chemin** depuis
`courses.jsonl` : au moment où `resume.txt` a été écrit (6/12 à 0 h 37), le recompte redonne exactement ses chiffres (474 épreuves,
453 morts en 1 065,3 min, vie moyenne 141,1 s ; 3 792 épreuves, 295,8 h). Les chiffres ci-dessous sont ceux de 2 h 44.

L'épreuve (`ml/ecurie/expert/config-mine.json`) : la grotte, au palier 30, 480 s au plus. **Vie moyenne** = le temps passé au palier 30
(montée et tenue), divisé par le nombre de morts ; **morts par minute** = l'inverse. Les épreuves qui ne comptent pas (refusées par
l'instrument : mauvais palier ou mauvaise carte) sont retirées.

| | main humaine | main de robot |
|---|---|---|
| champion | `c1f50ef15e62`, sacré à la génération 1 | `d1760aa670de`, sacré à la génération 8 |
| toutes ses épreuves d'entraînement et de validation | 197 épreuves, 197 morts en 101,6 min | 478 épreuves, 457 morts en 1 081,3 min (21 finies en vie) |
| **vie moyenne dans la grotte au palier 30** | **30,9 s** | **142,0 s** |
| **morts par minute** | **1,94** | **0,42** (une mort toutes les 2 min 22 s) |
| sur le coffre seul (graines jamais utilisées pour choisir) | 13 épreuves : 3,2 morts/min, vie moyenne 18,7 s | 14 épreuves : 0,74 mort/min, vie moyenne 80,6 s |
| le pilote de départ de la pépinière, sur le coffre | 5,08 morts/min, vie moyenne 11,8 s (15 épreuves) | 1,67 mort/min, vie moyenne 36 s (15 épreuves) |

| la pépinière | main humaine | main de robot |
|---|---|---|
| époque | `2fc23bc0dc8e` | `2a8302c49c3a` |
| générations finies | 5 (numérotées 0 à 4) ; arrêtée | 28 (numérotées 0 à 27) ; la 28e tournait à la lecture |
| épreuves | 886 (61 qui ne comptent pas) | 3 852 (264 qui ne comptent pas) |
| heures de calcul (somme des temps de chaque épreuve) | 29,9 h | 302,0 h |
| dates | du 1/12 à 1 h 15 au 1/12 à 11 h 30 | du 1/12 à 13 h 58 au 6/12, en cours |
| pilotes en vie | 14 | 16 |

(Heures de Paris. Une vingtaine d'épreuves faites à main de robot avant une relecture, dans un autre dossier, ne sont pas comptées.)

## Ce que ces chiffres ne disent pas

- **L'écart n'est pas dû à la main seule.** Le champion à main de robot a aussi 16 gènes changés et des réglages d'expert différents
  (frein, ligne, virage d'après : `x` dans son fichier), et il a été mesuré dans une autre époque. Le gain de la seule main n'a pas été mesuré.
- Sur le coffre, chaque champion n'a que 13 ou 14 épreuves (12 graines en commun) : les fourchettes sont larges (0,41 à 1,25 mort/min pour
  la main de robot, 1,7 à 5,48 pour la main humaine, d'après `resume.txt`).
- Ce sont des épreuves **dans la grotte seulement**, pas des courses naturelles. « Presque jamais mourir au palier 30 » n'est pas atteint.
- La main de robot : 20 décisions par seconde, touches de 33 ms. Un joueur ne peut pas faire ça ; c'est permis à l'expert seul
  (décision de Sacha du 6/12 : les bots tout public restent à main humaine).

## Rejouer ces courses (depuis la racine du dépôt)

Les trois rejeux ont été **rejoués au simulateur le 6/12** à partir du pilote de ce dossier, avec la main de robot 3,2 : voir
« La vérification » plus bas.

Rejouer une course naturelle du champion, au simulateur, dans un labo à part :

```
node ml/ecurie/etude/trajectoire-dans-le-s/video/faire-rejeu-robot.js ml/ecurie/portfolio/video-portfolio/donnees-xeon/champions/main-de-robot/g0008-d1760aa670de.js 6000481 --labo <labo> --robot 3,2 --id expert --tmax 900
```

Sans `--robot`, c'est la main humaine (pour le champion `main-humaine/g0001-c1f50ef15e62.js`, par exemple).

La filmer : **copier d'abord `labo/` ailleurs** (la salle de projection écrit dans le labo qu'on lui donne), puis

```
LABO_DIR=<copie de labo> node ml/labo/projection.js --port 3171
```

et ouvrir `/projection?rejeu=expert-g6000481&film=1`. Le rejeu garde les touches : la main n'a pas à être refaite au tournage.
Une sauvegarde du jeu vierge dans le navigateur (profil neuf), sinon le film n'est plus la même course :
`ml/ecurie/portfolio/outils/video-mosaique/LISEZ-MOI.md`, piège 1. La vidéo du 5/12 elle-même :
`ml/ecurie/portfolio/outils/video-neurones/LISEZ-MOI.md`, « L'expert à main de robot ».

Le jeu des rejeux : `cashcar-v1627`, empreinte `e7e1eed4718f`, commit `7261cad99`, simulateur `relief-canyon`, régime allégé.

## La vérification

Le 6/12 entre 2 h 46 et 3 h 03, les trois courses ont été rejouées au simulateur, une à la fois, à partir de
`champions/main-de-robot/g0008-d1760aa670de.js` (la copie de ce dossier), avec `--robot 3,2 --tmax 900`, puis comparées aux rejeux gardés :

| graine | touches | empreinte | images | fin (temps, cause, argent, pièces, figures, raccourcis) | cartes | pilote |
|---|---|---|---|---|---|---|
| 6000481 | identiques | `8853457f8323` | 42 510 | 699,59 s, tour, 33 figures, 18 raccourcis : identique | identiques | identique |
| 6001184 | identiques | `52a654c81935` | 28 272 | 462,15 s, vide : identique | identiques | identique |
| 6001221 | identiques | `9ed82dc38e7f` | 17 130 | 277,68 s, tour : identique | identiques | identique |

Seule différence : le champ `jeu.commit` du rejeu, qui note le commit du dépôt au moment du jeu (`7261cad99` le 5/12, celui de la
branche le 6/12). La version du jeu (`cashcar-v1627`), son empreinte (`e7e1eed4718f`), le simulateur et le régime sont les mêmes.
