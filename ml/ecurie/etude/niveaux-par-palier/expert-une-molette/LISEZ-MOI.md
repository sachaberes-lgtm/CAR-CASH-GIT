# L'expert, une molette à la fois : le résultat (29/11/2026, vers 5 h 10)

Écrit par la session principale. Aucun jeton. La règle et les paris étaient rangés dans git avant la première épreuve (`prediction.md`, commit
`4a099c986`).

## En une minute

- **Aucun des cinq réglages n'est « net ».** Le pilote « machine » (le cerveau du champion c0025, la main sans délai) meurt 1,67 fois par
  minute au palier 30. Les cinq pilotes qui ne changent qu'un réglage font entre 1,14 et 1,91. Le meilleur, `nitro-decor-0` (la nitro gardée
  seulement volant droit sur les maps à décor), fait 1,14 au palier 30 et 0,44 au palier 22 (0,71 pour le pilote machine) : le bon sens aux deux
  paliers, mais loin du seuil fixé d'avance (p = 0,19 et 0,14 pour un seuil de 0,01).
- **Aucun de ces réglages ne donne donc l'expert**, ni n'en approche : le meilleur vit encore 52 secondes en moyenne au palier 30.
- **Ce que l'essai a montré en plus, sans l'avoir cherché** : au palier 30, les morts se concentrent sur trois maps et, dans la grotte, **au même
  endroit**. Sur 38 passages dans la grotte (les six pilotes ensemble), 3 la traversent en vie et 35 y meurent, dont **31 dans les trois premiers
  kilomètres** d'une route de 14,5 km (médiane : 1 988 m après le début, la moitié entre 1 792 et 2 103 m, soit 2 à 4 secondes après l'entrée).
  Le canyon : 0 traversée en vie sur 11. À l'inverse l'espace (30 traversées sur 33) et les nuages (18 sur 20) se passent presque toujours.
- **La suite n'est donc pas un réglage général mais un endroit précis** : ce qui se passe dans les premiers kilomètres de la grotte et du
  canyon à cette vitesse.

## 1. Ce qui a été joué

160 épreuves à palier imposé (`../epreuve.js`, sans changement) : cinq pilotes × paliers 30 et 22 × 16 graines, les mêmes graines que le pilote
machine, qui sert de repère sans être rejoué. Deux pilotes perdent une graine sur seize (la caisse meurt avant le premier portail, où le palier
est imposé) : `nitro-decor-05` et `nitro-decor-0`, 15 épreuves. Aucune épreuve n'est morte pendant la montée en vitesse.

## 2. Le tableau (`comparer.js`, `comparaison.json`)

Morts par minute après l'horloge, entre parenthèses l'intervalle à 95 %. « p » = la probabilité de voir un compte de morts aussi bas si le pilote
mourait au même rythme que le pilote machine (test exact, un côté ; « net » sous 0,01).

| pilote | palier 30 | rapport | p | palier 22 | rapport | p | verdict | part du temps avec la nitro (palier 30) |
|---|---|---|---|---|---|---|---|---|
| machine (repère) | 1,67 (0,95-2,71) | | | 0,71 (0,40-1,18) | | | | 0,59 |
| `nitro-decor-0` | 1,14 (0,64-1,89) | 0,69 | 0,19 | 0,44 (0,24-0,75) | 0,62 | 0,14 | rien de net | 0,15 |
| `sans-racc` | 1,25 (0,71-2,03) | 0,75 | 0,26 | 0,64 (0,36-1,06) | 0,90 | 0,46 | rien de net | 0,57 |
| `nitro-decor-05` | 1,42 (0,79-2,34) | 0,85 | 0,39 | 0,67 (0,37-1,10) | 0,94 | 0,50 | rien de net | 0,51 |
| `bande-10` | 1,47 (0,84-2,39) | 0,88 | 0,43 | 0,64 (0,36-1,04) | 0,89 | 0,45 | rien de net | 0,56 |
| `suit` | 1,91 (1,09-3,11) | 1,15 | 0,71 | 0,90 (0,51-1,46) | 1,26 | 0,80 | rien de net | 0,55 |

« Rien de net » ne veut pas dire « ne fait rien » : avec 16 épreuves, seul un rythme divisé par deux environ se voit. `nitro-decor-0` tient plus
longtemps que le pilote machine sur 9 graines sur 15 au palier 30 et 12 sur 15 au palier 22 ; c'est aussi celui qui roule presque sans nitro
(15 % du temps contre 59 %) : pour un expert « pour le spectacle », ce serait un prix à payer.

**Mes paris** (morts par minute au palier 30) : tenus pour `bande-10`, `nitro-decor-05` et `nitro-decor-0` ; non tenus pour `suit` (1,91 pour
1,2 à 1,9) et `sans-racc` (1,25 pour 1,3 à 1,9 : il fait un peu mieux que prévu). Le pari d'ensemble est tenu : aucun pilote sous 0,4 mort par
minute au palier 30, et un « net » au plus (il n'y en a aucun).

## 3. Où ils meurent (`ou-ils-meurent.js`, `traversees.js`) : les six pilotes ensemble

Une « visite » = un passage sur une route, entre deux portails, après l'horloge.

**Palier 30** (96 épreuves lancées, 94 avec horloge, 94 morts) :

| map | visites | traversées en vie | mortes | minutes roulées | morts par minute | où tombe la mort (mètres depuis le début de la route) |
|---|---|---|---|---|---|---|
| grotte | 38 | 3 | 35 (35 « roche ») | 4,5 | 7,8 | médiane 1 988 ; la moitié entre 1 792 et 2 103 ; 31 sur 35 avant 3 000 m |
| ville | 51 | 22 | 29 (16 tours, 7 « air », 6 « vide ») | 11,7 | 2,5 | médiane 2 907 ; 16 sur 29 avant 3 000 m |
| canyon | 11 | 0 | 11 (11 parois) | 2,6 | 4,2 | médiane 2 732 ; 6 sur 11 avant 3 000 m |
| jade | 36 | 22 | 14 | 25,2 | 0,56 | étalée (médiane 4 922) |
| espace | 33 | 30 | 3 | 14,9 | 0,20 | |
| nuages | 20 | 18 | 2 | 6,4 | 0,31 | |

**Palier 22** (94 épreuves, 90 morts, 4 épreuves encore en vie à 300 s) : grotte 16 traversées en vie sur 48 (19 morts sur 31 avant 3 000 m,
médiane 1 774 m) ; ville 39 sur 66 ; canyon 4 sur 20 ; jade 34 sur 45 ; espace 39 sur 45 ; nuages 40 sur 42.

**Palier 16** (le seul pilote machine, 16 épreuves) : grotte 5 traversées en vie sur 11, ville 7 sur 13, canyon 4 sur 4 ; les morts n'y sont plus
groupées au début de la route.

Les minutes par map sont approximatives (le journal de l'épreuve lit toutes les 2 s) ; les comptes de visites et de morts sont exacts.

Dans les dernières lectures avant ces morts de la grotte, la caisse roule à 500 à 600 m/s (la vitesse du palier 30 est de 439 m/s) et passe d'un
bord à l'autre de la route en une à deux secondes avant de sortir. C'est une observation sur une vingtaine de morts regardées à l'œil, pas un
compte.

## 4. Ce qu'on peut dire, et ce qu'on ne peut pas

- **On peut dire** : sur ce cerveau, aucun des cinq réglages essayés seuls ne change nettement le rythme des morts au palier 30 ; la grotte et le
  canyon y sont presque infranchissables pour ces pilotes (3 traversées sur 49) ; les morts de la grotte tombent au même endroit de la route.
- **On ne peut pas dire** pourquoi : un virage ou un relief que toutes les grottes ont à cet endroit, la vitesse à l'arrivée du portail (bien
  au-dessus de la vitesse du palier), ou une oscillation du pilote à cette vitesse. Aucune mesure ici ne les départage.
- **On ne peut pas dire** si ce passage est franchissable à cette vitesse. Trois traversées en vie existent : ce n'est donc pas impossible à
  chaque fois ; rien ne dit que ce soit possible de façon répétée.
- Deux réglages ensemble n'ont pas été essayés.

## 5. Deux erreurs dans `prediction.md` (le fichier n'est pas retouché)

- Il est daté « 3 h 10 » ; il a été rangé dans git à 2 h 47 (l'heure du commit fait foi). `fabriquer.js` dit « 3 h » de la même façon.
- Il donne, pour le pilote machine au palier 22, « 15 morts en 22,5 minutes » : c'est 15 morts en **21,0** minutes (le rythme de 0,71 par minute
  est juste). La règle ne dépend pas de ce chiffre.

## 6. Les commandes

- `node ml/ecurie/etude/niveaux-par-palier/expert-une-molette/fabriquer.js` : les cinq pilotes et la preuve « une seule molette ».
- `node ml/ecurie/etude/niveaux-par-palier/analyser.js --dossier expert-une-molette/<pilote>` : le tableau d'un pilote.
- `node ml/ecurie/etude/niveaux-par-palier/expert-une-molette/comparer.js` : le tableau du § 2.
- `node ml/ecurie/etude/niveaux-par-palier/expert-une-molette/ou-ils-meurent.js` et `traversees.js` : le § 3.
