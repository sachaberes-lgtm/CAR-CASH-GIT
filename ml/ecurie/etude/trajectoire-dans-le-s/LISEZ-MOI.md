# Améliorer le pilote lui-même : trois paris, un seul gagné — la main de robot (1/12/2026)

Écrit pour quelqu'un qui ne lit pas le code. Sacha, 1/12 : « trouve plutot un moyen d'ameloire le pilote lui meme ». Trois paris, chacun écrit et
commité avant sa première course (`prediction.md` `32e3e787e`, `prediction-2.md` `09fc74e9f`, `prediction-3.md` `49ecc2252`). Aucun jeton : 132
épreuves sur le Xeon, trois à la fois, de 11 h 30 à 13 h 30. Rien ne change dans le jeu ni dans `ml/bot`.

## En une minute

1. **Ce qui bridait l'expert, c'étaient ses mains.** Tous les bots, l'expert compris, gardaient les limites d'une main humaine (`ml/bot/doigts.js`,
   `HUMAIN`) : une décision toutes les 6 images (10 par seconde) et une touche tenue ou relâchée 4 images au moins. La « main de machine » n'avait
   pas de temps de réaction, mais elle avait ces deux limites. À 440 m/s une décision couvre 44 m.
2. **Le même pilote, sans toucher à son cerveau, avec une main de robot**, sur 16 grottes au palier 30 :

| main | une décision toutes les | morts par minute | vie moyenne | 1res mines passées | vitesse (pondérée par le temps) |
|---|---|---|---|---|---|
| actuelle | 6 images (0,1 s) | 2,13 | 28 s | 10 sur 16 | 437 m/s |
| `robot-3` | 3 images (0,05 s) | 0,86 | 69 s | 15 sur 15 | 463 m/s |
| `robot-1` | 1 image (0,017 s) | 0,65 | 92 s | 15 sur 16 | 466 m/s |

   Test exact : p = 0,0010 (`robot-1`) et 0,0029 (`robot-3`) ; la règle du pari demandait p ≤ 0,025 et 30 % de morts en moins. Refait par un
   relecteur sans rien supposer (permutation : p = 0,0008 et 0,010 ; test des signes : 13 sur 16 et 12 sur 15). Confirmé contre les 210 épreuves
   du même champion dans la pépinière à main humaine (1,99 mort par minute) : rapport 0,33, p = 5 × 10⁻⁷.
3. **Il ne survit pas en roulant lentement** : il roule 6 % plus vite. Et il enchaîne jusqu'à huit grottes de suite (241 s et 260 s de vie).
4. **Les deux autres paris sont perdus.** Braquer d'après la route devant : rien de net. Ne plus viser l'orbe de vitesse et plafonner la vitesse :
   rien de net sur 16 grottes.
5. **1 contre 3 images n'est pas tranché** (0,70 contre 0,86 sur les 15 graines communes, p = 0,35). La sélection prend **3 images** : presque aussi
   bon, un tiers de calcul en moins, et le pilote y est moins déréglé (voir « Ce que ça ne dit pas »).
6. **C'est une décision de Sacha**, parce que ça change ce qu'est l'expert : 20 décisions par seconde (ou 60) et des touches de 33 ms (ou 17).
   Il avait dit le 28/11 que l'expert « peut avoir l'air robot ». Les bots à main humaine ne sont pas touchés.

## Les trois paris

**1. Braquer d'après la route qui vient** (`prediction.md`). La trace du champion (`traces/`, `lire-trace.js`) montrait qu'il vise le virage suivant
alors qu'il est encore dans le premier. J'ai cru que son « avance de cap » était la cause. **Faux** : la couper rend le pilote cinq fois pire
(`sans-avance` : 9,19 morts par minute contre 1,70, p = 0,0014). Le volant calculé sur la route 0,12 ou 0,20 s devant la remplace sans faire mieux :
`anticipe-20` 1,80 contre 2,13 sur 16 grottes (rapport 0,85, p = 0,38). **Rien de net.**

**2. Ne plus aller chercher la vitesse** (`prediction-2.md`). Au-delà de la mine, le dernier point au sol avant la mort est à 570 à 1 100 m/s pour
une croisière de 439 ; le pilote vise exprès l'orbe de vitesse (`aRamasser`). `sans-orbe` : 1,71 contre 1,70. `plafond-13`, `discipline-13` : 2,70 et
2,67, plutôt pires. `discipline-11` (les deux, plafond à 1,1) : 1,81 contre 2,58 sur 15 grottes, rapport 0,70, p = 0,21. **Rien de net** : la moitié
du tri était flattée (1,12 contre 2,34), l'autre va dans l'autre sens (3,87 contre 2,83).

**3. La main de robot** (`prediction-3.md`). Le tableau ci-dessus. **Passe.**

## Ce que ça ne dit pas (relevé par deux relectures adverses, sans course)

- **« Les mêmes 16 grottes » est inexact.** Ce sont les mêmes graines, mais la main change la course avant le portail, donc le tirage du jeu : la
  première grotte n'est la même pour aucune graine. Ce sont deux échantillons indépendants de 16 grottes ; le verdict tient par les tests
  non appariés.
- **À une décision par image, le pilote n'est plus tout à fait le même.** Il compte certaines choses en « vues » et non en secondes : sa ligne
  glisse six fois plus vite, « deux vues de suite » avant un raccourci valent 17 ms au lieu de 0,1 s. Le 0,65 est mesuré **avec** ces dérèglements ;
  c'est une des raisons de prendre 3 images.
- **L'orbe de vitesse est devenu la première cause de mort de la main de robot** : le multiplicateur de vitesse est actif dans 9 morts sur 16
  (`robot-1`) et 7 sur 16 (`robot-3`). La règle d'évitement essayée au second pari n'évitait pas l'orbe (le jeu l'attire à 11 m de côté et le prend à
  4,3 m) ; elle est réécrite dans la sélection, sans avoir encore été jouée.
- **Le coût** : une épreuve dure 2,2 fois plus longtemps (134 s de mur pour le champion, 206 pour `robot-3`, 295 pour `robot-1`), parce que le
  pilote vit plus longtemps et que chaque image au palier 30 coûte six fois plus qu'avant le portail. La sélection apprend donc moins vite.
- **16 grottes ne voient qu'un très gros effet.** Les règles des deux premiers paris ne sont pas jugées mauvaises : elles ne sont pas jugées.
  Elles sont dans la pépinière, éteintes au départ, qui les jugera sur des milliers d'épreuves.
- **Seule la grotte est mesurée.** L'effet de la main de robot en ville, sur jade et au canyon n'est pas mesuré.

## Ce qui en sort dans la sélection de l'expert (`../../expert/`)

- `"main": {"decision": 3, "appui": 2}` dans `config.json` et `config-mine.json` : la main de robot, posée dans le processus de chaque épreuve
  (`--robot`), sans toucher à `ml/bot`. Retirer cette ligne revient aux limites humaines.
- Trois réglages de plus, éteints au départ : `volantAvance` (actif à partir de 0,1 s), `vitMax` (le plafond de vitesse, en parts de la croisière
  réelle du palier), `orbeFuite` (s'écarter de l'orbe de vitesse).
- Le pilote de départ joue lui aussi avec la main de robot : le « progrès » du résumé ne contient donc pas le gain de la main. Repères à main
  humaine sur le coffre de la pépinière : 5,08 morts par minute (pilote de départ), 3,2 (le champion « extérieur tenu »).

## Refaire

```
node ml/ecurie/etude/trajectoire-dans-le-s/essai.js compter                       # tous les tableaux, sans jouer
node ml/ecurie/etude/trajectoire-dans-le-s/lire-trace.js traces/champion-11300301.json --de 1350 --a 2200
node ml/ecurie/etude/trajectoire-dans-le-s/essai.js jouer --variantes robot-3 --de 0 --n 16   # ne rejoue pas ce qui est dans sorties/
```

| fichier | rôle |
|---|---|
| `prediction.md`, `prediction-2.md`, `prediction-3.md` | les trois paris, écrits avant |
| `essai.js` | fabrique les variantes, les joue trois à la fois, compte (test exact) |
| `epreuve-trace.js` | l'épreuve « palier 30, map tenue » avec `--trace` (une ligne par décision et par image) et `--robot D,A` |
| `lire-trace.js`, `traces/` | les quatre courses tracées du champion |
| `pilotes/` | les textes joués (ceux d'aujourd'hui seraient fabriqués avec les règles corrigées après relecture) |
| `sorties/<variante>/<graine>.json` | une sortie complète par épreuve |
