# L'essai du handicap : les outils, prêts, rien de joué (28/11/2026)

Écrit pour quelqu'un qui ne lit pas le code. Branche `bots-ecurie`. **Aucune course n'a été jouée**, aucun test lancé : une vague du banc occupe le PC.
Rien n'est modifié hors de ce dossier. Rien n'est committé. La prédiction est dans `prediction.md` : **elle doit être committée avant la première course.**

## En une minute

1. **La question.** Sacha veut des bots de chaque niveau qui conduisent et meurent comme un joueur de ce niveau. Le pilote c0025 tourne vers le
   palier 7. Si on lui ralentit la main, si on lui ajoute des fautes, ou si on change un de ses choix, descend-il de niveau, dans l'ordre, sans cesser
   de ressembler à un joueur ?
2. **Six pilotes sont fabriqués** : le témoin (c0025 tel quel) et cinq variantes. Chacune ne change **qu'une** chose, et c'est prouvé sans course.
3. **Le juge est calibré sur Sacha contre lui-même.** Un bot est bon quand le juge ne le sépare pas mieux de Sacha qu'il ne sépare Sacha d'un autre
   jour de Sacha. C'est la leçon du test du tri : son seuil n'avait pas été calibré, et le test a été déclaré nul.
4. **Aujourd'hui ce calibrage ne tient qu'à un fil.** Sacha a 3 séances (5, 3 et 2 parties) : une seule façon de les couper en deux groupes de 5.
   Le juge sépare ces deux groupes de Sacha à **0,772** (T = 60 s). Sur 200 coupes au hasard des mêmes 10 parties, il va de 0,22 à 0,74 (5 % – 95 %).
5. **Le point de départ, c0025 contre Sacha** (40 courses du tri) : **0,86 à 0,88** à T = 60 s. Il dépasse un peu Sacha contre lui-même
   (Δ = +0,10) ; Léo contre Sacha dépasse beaucoup plus (0,98). Aucun verdict : il faut au moins 5 façons de couper (il y en aura 11 après les
   6 parties de Sacha prévues aujourd'hui).
6. **Ce qu'on ne saura pas** : si un bot bridé ressemble à un débutant (aucun débutant n'est enregistré) ; le haut de l'échelle ; ce que la version du
   jeu ou le simulateur font au juge.
7. **Pour lancer** (après la vague, après le commit de `prediction.md`) : `node ml/ecurie/etude/echelle-de-bots/handicap-essai/jouer.js`.
   Environ 3 h à 2 courses à la fois (estimation du concepteur, pas mesurée).

## 0. La relecture adverse (28/11 au soir) : ce qui change dans ce qui précède

Le point 4 et le § 4 ci-dessous ont été écrits avec **10 parties de Sacha**. Les 6 parties qu'il a jouées le 28/11 étaient déjà là
(`../parties-28-11`, rangées hors de `ml/bot/etalon` pendant la vague) mais `juge-calibre.js` ne lisait qu'un dossier. Corrigé : `--etalon` prend
plusieurs dossiers et lit les deux par défaut ; les deux séances sont dans `seances.json`. **Sacha a 16 parties en 5 séances, 11 partages.**

| | T = 60 s | T = 120 s | source |
|---|---|---|---|
| W, Sacha contre lui-même (11 partages) : min – médiane – max | 0,294 – 0,559 – 0,815 | 0,281 – 0,629 – 0,769 | `sortie-relecture-juge.txt` |
| max(W) quand on retire une partie (16 fois) | 0,69 à 0,85 | 0,74 à 0,79 | idem |
| c0025 (40 courses du tri), B1 : Δ ; AUC_v > AUC_w | +0,29 ; 22 sur 22 | +0,27 ; 22 sur 22 | idem |
| → la règle de `prediction.md` | **trahi** | **trahi** (même case) | idem |
| même chose par `juge-calibre.js` (60 tirages) : c0025 tri ; c0025 voltige4 ; Léo (témoin positif) | +0,283 ; +0,284 ; +0,418, tous trahis | +0,270 ; +0,238 ; +0,313, tous trahis | `sortie-juge-calibre.txt` |
| témoin nul (c0025 contre lui-même) : tri ; voltige4 | 0,496 ; 0,569 | 0,465 ; 0,501 | idem |
| faux bot qui est Sacha (7 lots) : « trahi » / « indiscernable » / « entre » | 0 / 2 / 5 | 0 / 2 / 5 | `sortie-relecture-pseudo.txt` |

- **La règle rend un verdict** dès 16 parties : c0025 est trahi, aux deux T. Elle ne sonne jamais « trahi » contre Sacha lui-même (0 sur 14 cas).
- **« Indiscernable » est presque hors de portée**, même pour Sacha (4 cas sur 14). Ce qu'une molette doit obtenir en (b) est donc **« pas trahi »**
  (écrit dans `prediction.md`).
- **Refait par un autre chemin** : `relecture-juge.js` prend le juge dans `ml/bot/discerner.js` lui-même, coupe les parties à T s lui-même et
  retrouve les séances sans `seances.json`. Sur les 10 parties d'avant, il redonne exactement W = 0,772 et 0,681, le juge entier 0,908 et 0,909,
  Léo 0,971 et 0,929 (`sortie-relecture-juge-14.txt`) : la recopie du juge et sa troncature sont justes.
- **Moment de la mort** : Sacha 4 sur 16 avant 66 s [10 – 49 %] (aucune des 6 nouvelles). **Dernier vol** : moins de 2 s sur décor 9 sur 16,
  5 s et plus 3 sur 16 (`sortie-dernier-vol.txt`, qui lit aussi les parties du 28/11).
- **machine contre témoin** se juge maintenant aux tailles des partages (le 48 contre 48 passait la porte trop facilement).
- Les chiffres du § 4 restent vrais **pour 10 parties** ; ceux de `sortie-juge-calibre.txt` sont refaits à 16 (avec 60 tirages au lieu de 200).

## 1. Les variantes, en mots simples

| nom | en mots simples | la valeur exacte |
|---|---|---|
| `temoin` | c0025 tel quel | génome `19e3767cc346`, texte `6d76492dc893` |
| `main-lente` | il réagit 100 à 150 ms plus tard | réaction au volant 180-300-480 ms au lieu de 120-200-320 (et les trois autres canaux, autant) |
| `fautes` | un coup de volant sur cinq dure 1,5 à 2,5 fois trop | `erreur.sur` 0 → 0,2 |
| `nitro-decor` | il garde la nitro plus volontiers sur les maps à décor | gène `nitroDecor` 1 → 1,5 |
| `insiste` | en vol, il s'entête plus longtemps dans une manœuvre qui tourne mal | gène `tenirFacon` 0,35 → 1,2 s |
| `machine` | la main d'avant, sans aucun délai humain | `modele:'machine'` |

`machine` n'est pas un niveau : c'est la borne (« et si la main ne freinait pas ? ») et le témoin positif du juge (il doit se voir).

## 2. Comment on jugera (le détail est dans `prediction.md`)

- **(a) L'ordre** : une variante « descend » si, sur les mêmes 48 graines que le témoin, elle perd au moins 1,5 palier en moyenne ou 35 s de survie,
  avec un intervalle à 99 % qui ne contient pas zéro. Ordre exigé : machine ≥ témoin > fautes.
- **(b) La ressemblance** : le juge (16 mesures de conduite, fenêtres de 10 s, sur les 60 premières secondes de chaque partie) doit d'abord passer ses
  témoins. Léo contre Sacha et machine contre témoin doivent dépasser ce que donne Sacha contre lui-même ; le témoin contre lui-même doit rester bas.
  Sinon la ressemblance n'est **pas jugée**.
- **(c) La mort** : la part de parties mortes avant 66 s (Sacha : 4 sur 10) et le dernier vol avant la mort.
- **(d) On abandonne** si ni la main lente ni les fautes ne font descendre, si tout ce qui descend se voit et s'éloigne de Sacha, ou si Sacha veut des
  fantômes (le tri suffit alors).

## 3. Ce qui a été vérifié sans course

### 3.1 Le témoin est bien le pilote du banc

`fabriquer.js` → `sortie-fabriquer.txt` : le texte fabriqué pour le témoin est **identique octet pour octet** à
`ml/evolution/banc/etat/pilotes/6d76492dc893.js`, le pilote du témoin de la vague 1 (69 291 caractères), génome `19e3767cc346`.

### 3.2 Chaque variante ne change que sa molette

Trois comparaisons au témoin, faites par `fabriquer.js` (le script échoue si une variante change autre chose) :
- **les gènes** (129) : `nitro-decor` change `nitroDecor` seul, `insiste` change `tenirFacon` seul, les autres n'en changent aucun ;
- **la main**, telle que le jeu la lira : le texte est chargé dans le bac comme au départ d'une course (`piloter.charger`, sans jeu), et on compare les
  31 réglages de main qu'il emporte. `main-lente` en change 4 (les quatre réactions), `fautes` 1 (`erreur.sur`), `machine` 17 (toute la main
  humaine), les deux variantes de gène 0 ;
- **le texte** : 4 ou 5 lignes changent, toutes dans le bloc du génome (son nom et la ligne des réglages) ou dans le bloc de la main.

Ce que la main lira, en images de 1/60 s (volant, p10 · p50 · p90) : témoin 7 · 12 · 19 ; `main-lente` 11 · 18 · 29.

### 3.3 Le lanceur, à blanc

`jouer.js --verifier` liste 288 courses (48 par variante), graines 6000000 à 6001739, vérifie que les six textes de `pilotes/` sont ceux de
`variantes.json` et que `fabriquer.js` les refait à l'identique, trouve dans le banc les deux lignes du contrôle, et dit que `prediction.md` n'est pas
encore committée. Rien n'est joué.

### 3.4 La table des séances

`juge-calibre.js --seances` : les 14 parties tombent chacune dans une séance, du bon joueur, avec la main que l'enregistreur a vue (clavier ou doigt).

## 4. Le juge calibré, sur ce qui existe déjà (aucune course)

Source : `juge-calibre.js` → `sortie-juge-calibre.txt`, `sorties/juge-calibre.json`. Lots de bot : les 40 courses du tri
(`../tri/parties-banc`, c0025 mort aux paliers 4 à 8 : un lot **choisi**) et les 20 courses de `note-voltige4` (c0025 ordinaire, un autre texte du
même pilote).

### 4.1 Sacha contre lui-même

| | T = 60 s | T = 120 s |
|---|---|---|
| parties de Sacha avec au moins une fenêtre | 10 (45 fenêtres) | 10 (73 fenêtres) |
| W : séance du 23/11 soir n° 1 (5 parties) contre les deux autres (5) | **0,772** | **0,681** |
| 200 coupes au hasard (5 contre 5, séances mêlées) : moyenne ; 5 % – 95 % ; max | 0,464 ; 0,22 – 0,74 ; 0,84 | 0,453 ; 0,29 – 0,63 ; 0,71 |

**Ce que cela vaut.**
- **Une seule valeur.** Avec 3 séances de 5, 3 et 2 parties, il n'y a qu'une façon de couper en deux groupes d'au moins 5 parties.
- **Elle est haute.** La coupe par séance dépasse 95 % des coupes au hasard : le juge voit vraiment une différence entre ces séances.
  Mais les deux groupes diffèrent par le jour **et** par la version du jeu (la séance du 24/11 est sur `ccdca9b`, les deux autres sur `60aa15e`).
  On ne sait pas lequel des deux il voit.
- **Elle est fragile.** Une coupe de 5 contre 5 a, au hasard, un écart de 0,22 à 0,74 : la seule valeur de W peut bouger de ±0,2 avec d'autres parties.
- **Le juge est biaisé vers le bas sur les petits groupes** (moyenne au hasard 0,46, pas 0,50) : c'est le « une partie de côté », déjà vu au tri.

### 4.2 c0025 contre Sacha (B1), et les témoins

| | T = 60 s | T = 120 s |
|---|---|---|
| max(W) | 0,772 | 0,681 |
| c0025, 40 courses du tri : AUC_v (les deux sens) ; Δ | 0,880 et 0,863 ; **+0,10** | 0,888 et 0,818 ; **+0,17** |
| c0025, 20 courses de note-voltige4 : AUC_v ; Δ | 0,850 et 0,825 ; +0,07 | 0,858 et 0,781 ; +0,14 |
| c0025 du tri, toutes contre les 10 parties de Sacha (le juge entier) | 0,908 | 0,909 |
| **témoin positif** : Léo (4 parties, toutes prises) contre Sacha | 0,975 et 0,997 | 0,926 et 0,914 |
| **témoin nul** : c0025 du tri contre lui-même (20 contre 20) | 0,496 | 0,465 |
| témoin nul : note-voltige4 contre lui-même (10 contre 10) | 0,569 | 0,501 |

Les intervalles des tirages (5 % – 95 %, sur 200 tirages des courses du bot) sont dans `sortie-juge-calibre.txt` ; pour le tri à T = 60 s :
0,78 – 0,94 et 0,77 – 0,95.

**Lecture.**
- **Aucun verdict.** Il faut au moins 5 façons de couper Sacha ; il y en a 1.
- c0025 se sépare de Sacha **un peu mieux** que Sacha de lui-même (Δ +0,07 à +0,17), et **beaucoup moins bien** que Léo (0,91 à 1,00).
  Selon les règles écrites, ce serait « entre les deux » : ni indiscernable, ni trahi.
- **Le témoin nul tient** (0,47 à 0,57). **Le témoin positif Léo passe** (il dépasse max(W)). **Le témoin machine n'existe pas encore** :
  la porte de l'instrument reste fermée tant qu'il n'est pas joué.
- **Léo n'a aucun seuil.** Une seule séance aujourd'hui. Et même après ses 6 parties (4, 3 et 3), **aucune coupe ne donne deux groupes de 5** :
  le plan du concepteur en comptait une (il faudrait des groupes de 4).

### 4.3 Le moment de la mort (c)

| | parties mortes avant 66 s | intervalle à 95 % (Wilson) |
|---|---|---|
| Sacha | 4 sur 10 | 17 – 69 % |
| Léo | 1 sur 4 | 5 – 70 % |
| c0025, 40 courses du tri (lot choisi) | 5 sur 40 | 6 – 26 % |
| c0025, note-voltige4 | 2 sur 20 | 3 – 30 % |

### 4.4 Le critère relatif (B2), essayé sur deux lots du même pilote

Le tri (40) contre note-voltige4 (20) : AUC 0,468 à T = 60 s, 0,529 à T = 120 s, sous le nul (95e centile 0,589 et 0,563) : **ne se voit pas**,
comme au tri (0,513). Mais la distance à Sacha, elle, dit « s'éloigne » à T = 120 s (écart +0,13, intervalle [+0,01 ; +0,25]), et rien à T = 60 s.
**Une fausse alerte possible de la distance** : ces deux lots ne sont pas appariés, et le lot du tri est choisi (morts aux paliers 4 à 8). Dans l'essai,
les lots seront appariés (mêmes graines) ; on ne sait pas si cela suffit.

## 5. Ce qui n'a pas pu être vérifié sans course

- que `course.js` joue une course de bout en bout (c'est la recopie de `../tri/course-tri.js`, qui a joué 40 courses ; il n'a jamais tourné) ;
- que le contrôle redonne les empreintes du banc (il faut jouer les 2 courses) ;
- que chaque molette **agit** : une variante peut rendre les mêmes courses que le témoin (« trop rare ») ;
- la durée réelle (3 h est une estimation) ;
- l'effet de la version et du simulateur sur le juge ; ce que vaut W avec 16 parties de Sacha.

## 6. Ce qui a été changé au plan du concepteur

1. L'AUC d'un partage ne dépend pas de son sens (vérifié : 0,772 dans les deux sens). B1 en dépend : on compte les partages orientés (22 pour 11).
2. Un minimum de 5 partages pour un verdict, et un seuil pour le témoin nul (≤ max(W) et ≤ 0,65) : le plan n'en donnait pas.
3. Léo après ses 6 parties : 0 partage à 5 parties par groupe, pas 1.
4. L'intervalle de Sacha au § (c) : [17–69 %] (Wilson), pas [12–74 %].
5. Le champ `machine` change 17 réglages de main sur 31, pas trois : c'est toute la main d'avant (gestes, drift, nitro comprises), comme le plan
   le dit en mots (« la main d'avant »).

## 7. Comment lancer

Depuis la racine du dépôt (jamais de chemin `/c/…` sous Git Bash) :

```
node ml/ecurie/etude/echelle-de-bots/handicap-essai/fabriquer.js          # refait pilotes/ et variantes.json (déjà fait)
node ml/ecurie/etude/echelle-de-bots/handicap-essai/jouer.js --verifier   # à blanc
git add ml/ecurie/etude/echelle-de-bots/handicap-essai/prediction.md && git commit   # AVANT la première course
node ml/ecurie/etude/echelle-de-bots/handicap-essai/jouer.js              # le contrôle, puis 288 courses, 2 à la fois (--n pour changer)
node ml/ecurie/etude/echelle-de-bots/handicap-essai/juge-calibre.js --bot temoin=ml/ecurie/etude/echelle-de-bots/handicap-essai/parties/temoin --bot machine=ml/ecurie/etude/echelle-de-bots/handicap-essai/parties/machine --bot fautes=ml/ecurie/etude/echelle-de-bots/handicap-essai/parties/fautes --contre fautes,temoin
```

Le lanceur reprend où il s'est arrêté (une course finie a son fichier dans `parties/`). Il écrit `journal.log` et `courses.jsonl`.
Le juge prend environ 10 minutes sur les lots d'aujourd'hui ; plus avec 48 courses par lot et 16 parties de Sacha (`--tirages` pour réduire).

**Quand les 4 nouveaux exports arrivent** : les inscrire dans `seances.json` (le mode d'emploi est en tête du fichier), puis
`juge-calibre.js --seances`. Attention : déposer un fichier dans `ml/bot/etalon/` change `ml/bot/` ; pendant une vague, le déposer ailleurs et donner
son dossier par `--etalon`.

## 8. Les fichiers

| fichier | rôle |
|---|---|
| `fabriquer.js` → `sortie-fabriquer.txt`, `pilotes/*.js`, `variantes.json` | les six pilotes, et la preuve qu'ils ne changent que leur molette |
| `course.js` | une course d'une variante, avec sa partie (recopie de `../tri/course-tri.js`) |
| `jouer.js` | le lanceur : contrôle, 288 courses, N à la fois, reprise, journal ; `--verifier` à blanc |
| `seances.json` | qui a joué quoi, et quand commence une séance |
| `juge-calibre.js` → `sortie-juge-calibre.txt`, `sorties/juge-calibre.json` | le juge calibré « un joueur contre lui-même » |
| `dernier-vol.js` → `sortie-dernier-vol.txt` | le vol où meurt chaque partie (du concepteur) |
| `prediction.md` | les critères, écrits avant |
| `relecture-juge.js` → `sortie-relecture-juge.txt` (16 parties), `-14.txt` (10 parties, `--sans-28-11`), `sortie-relecture-pseudo.txt` (`--pseudo`) | la relecture : le juge refait par un autre chemin, et le faux bot qui est Sacha |
| `.gitignore` | les `.tmp` (une course pas finie) |
