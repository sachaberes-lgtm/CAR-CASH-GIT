# Les morts en ville de l'expert au palier 30 : ce qui tue, la règle, les chiffres (12/12/2026)

Étude sans changement du jeu ni de la sélection. Le pilote étudié est l'expert du paquet, `892c70a351e4`
(`ml/paquet/pilotes/expert-892c70a351e4.js`, main de robot 3,2), au palier 30. Tout est dans ce dossier ; `ml/ecurie/expert/config.json`
n'est pas touché, aucun fichier de l'époque de la sélection non plus. Les commits sont sur la branche `regle-ville`.

Mots du métier : **palier** = le niveau du moteur (30 = le plus rapide) ; **croisière** = la vitesse normale du palier (439 m/s au palier 30) ;
**sortie par le bord** = la caisse quitte la route par le côté et part en vol ; **sortie voulue** = le pilote braque exprès vers le bord pour
couper par le vide (un **raccourci**) ; **sortie subie** = la caisse sort sans que le pilote l'ait décidé ; **pose** = elle retombe sur la route ;
**radar du sol** = ce que les yeux du bot calculent avant une sortie : pour le bord gauche et le bord droit, plusieurs **rayons**, un par façon
de piloter le vol (`rien`, `plane`, `versRoute`, `viser`, `viserPlane`), chacun avec son issue annoncée (pose, portail, choc contre une tour,
vide…) et le temps qu'il faut pour y arriver ; **ville tenue** = une épreuve où toutes les routes après le premier portail sont des villes ;
**graine** = le numéro qui fixe le tirage d'une course (deux pilotes joués sur les mêmes graines se comparent par paires) ;
**`pMoins`** = le test exact de `expert.js` : la chance d'observer un tel écart si la règle ne changeait rien (sacre à 0,015 ou moins).

## En une minute

- **Ce qui tue.** Au banc du paquet, l'expert meurt 28 fois sur 61 en ville. 14 de ces morts ont été rejouées avec trace (les 14 rejeux
  donnent la même mort au même instant que le banc). **13 sur 14 ont pour racine une sortie voulue** : le pilote braque à fond vers le bord
  pour couper par le vide. **La tour était déjà annoncée** par le radar du sol au moment où il s'engage : choc à 0,12–0,38 s du décollage
  pour 12 morts, 0,88 s pour la 13e. Il s'engage parce qu'un seul rayon promet une pose, alors que 43 rayons sur 61 du même côté disent
  « choc ». Dix meurent dans le vol même, 0,2 s après le décollage en médiane.
- **La règle** (deux retouches, chacune avec son réglage, dans `config-essai.json`) :
  1. `tourT` = 1,5 s : une sortie voulue n'est pas prise du côté où un rayon annonce un choc à moins de `tourT` secondes ;
  2. `portailRoute` = 1 : le portail visé en vol n'est pas pris quand seul le rayon « vers la route » le promet.
- **Les chiffres, ville tenue, 32 graines par bras, mêmes graines** : sans la règle **1,735 mort/min** (31 morts en 17,87 min) ; avec la
  première moitié seule **0,878** (30 morts en 34,15 min) ; `pMoins` = 0,006. La vie moyenne en ville passe de 35 s à 68 s.
- **Banc général toutes maps, 48 graines par bras** : EN PAUSE depuis le 12/12 à 16 h 45, sur ordre de Sacha (le PC sert aux bots de
  classe B et A). 18 courses écrites sur 96 : rien à en lire encore (voir § 3.2, avec la commande de reprise).
- **Ce qui reste** : avec la première moitié de la règle, 17 morts sur 32 viennent du pouvoir de vitesse (sortie subie à 1,7 à 3 fois la
  croisière) et 9 du portail promis par le seul rayon « vers la route » (c'est ce que vise la seconde moitié).
- **Décision de Sacha** : passer la règle dans la sélection (`ml/ecurie/expert/config.json`) ouvre une nouvelle époque : toutes les épreuves
  déjà jouées seraient à rejouer. Rien n'est fait dans ce sens.

## 1. Ce qui tue

### 1.1 D'où viennent les morts

Banc du paquet (usine, 64 épreuves générales, graines 93 000 000 + 43 k) : 61 morts en 164,2 min au palier 30, soit 0,372 mort/min ;
**28 en ville** (tour 22, vide 3, air 3), 11 dans la grotte, 11 dans le canyon, 7 sur Jade.

En ville, « tour » ne se produit qu'en vol : la caisse quitte la route, vole et heurte une tour. Une mort en ville commence donc toujours
par une sortie par le bord.

### 1.2 Quatorze morts rejouées avec trace

`rejouer.js` joue le texte de `epreuve.js` tel quel et note, sans rien changer, chaque vue donnée au cerveau et chaque ordre rendu.
Contrôle : les 14 rejeux finissent à la même image, de la même cause, que le banc de l'usine.

`autopsie.js` remonte, pour chaque mort, à la **racine** : le premier vol de la chaîne qui finit par la mort (des vols séparés par moins
d'une seconde au sol comptent pour une seule chaîne : pose en travers, rebond, nouvelle sortie).

| | les 14 morts du banc |
|---|---|
| racine = sortie voulue | **13** (dont 1 depuis le dessous de la dalle) |
| racine = sortie subie | 1 (à 1 039 m/s, pouvoir de vitesse actif, 2,37 × la croisière) |
| mort dans le vol de la racine | 11 ; après une pose en travers et des rebonds : 3 |

Les 13 sorties voulues mortelles :

- **Vitesse au décollage** : 124,5 à 560,8 m/s, médiane 518,6 (0,96 à 1,5 × la croisière, médiane 1,19). Douze sont au palier 30, une au
  palier 2.
- **Position et cap à l'engagement** : 0,4 à 10,4 m de l'axe (médiane 3 m), caisse droite (cap 0,006 à 0,11 rad). Le pilote part donc du
  milieu de la route, en ligne, et traverse 20 m de chaussée pour sortir.
- **Virage** : 9 sorties visent l'intérieur du virage qui vient, 3 l'extérieur, 1 sans virage en vue. Au décollage : 18 à 27 m de l'axe,
  cap 0,32 à 1,17 rad (médiane 0,42).
- **L'obstacle était-il vu ?** Oui. À la vue où le pilote s'engage, le choc le plus proche annoncé du côté choisi est à 0,12 à 0,88 s du
  décollage (médiane 0,2 s) ; 43 rayons sur 61 annoncent un choc. Aucune des 13 n'a un côté « propre ».
- **Pourquoi s'engage-t-il quand même ?** La règle du raccourci prend un côté dès qu'**un** rayon promet une pose qui fait gagner assez de
  piste. Ce rayon est presque toujours `versRoute` (12 fois sur 13 ; gain 81 à 124 m, juste au-dessus du seuil de 80 m) ; une fois c'est
  un portail promis par `versRoute`.
- **Les temps** : de l'engagement au décollage 0,25 à 0,7 s (médiane 0,35) ; du décollage à la mort 0,08 à 18 s (médiane 0,23) ;
  de l'engagement à la mort, médiane 0,55 s. Quand la mort vient dans le vol même (10 cas), le vol dure 0,2 s en médiane : la tour est à une
  quarantaine de mètres du bord, et à 520 m/s la main n'a pas le temps de jouer la loi du rayon qui sauvait. En vol, le radar ne montre un
  rayon qui sauve que dans 16 vues sur 291.

Recensement (`recenser.js`) de tous les raccourcis engagés en ville dans les 9 traces qui les notent : 24 suivis d'un décollage, dont 9
racines d'une mort. Avec `tourT` = 0,5 s la règle en aurait refusé 13 (les 9 mortels compris) et gardé 11 (aucun mortel) ; avec 1,5 s,
refusé 19 et gardé 5 (aucun mortel).

### 1.3 Confirmation sur des graines neuves (ville tenue, 32 épreuves sans la règle)

Sur les 32 morts du bras « sans la règle » : **27 ont pour racine une sortie voulue**, 5 une sortie subie (toutes sous le pouvoir de
vitesse). Le choc le plus proche annoncé à l'engagement est à 0,12–1,8 s (médiane 0,35) pour 23 d'entre elles ; 4 n'avaient aucun choc
annoncé (voir § 4). 75 rayons sur 123 annonçaient un choc.

## 2. La règle

Deux retouches du texte du pilote, à la manière de `ml/ecurie/expert/config.json` (un texte cherché, présent une seule fois, et son
remplacement), chacune avec un réglage d'expert (`genesExpert`) qui l'éteint à 0. Elles sont dans **`config-essai.json`**, qui est
`config.json` tel quel plus ces deux retouches et ces deux réglages (`ecrire-config.js` l'écrit par programme).

1. **« pas de raccourci vers le décor »**, réglage `tourT` (0 à 3 s, départ 1,5, éteint à 0). Dans la règle du raccourci, un côté est écarté
   d'entrée, sur une map à décor, si un de ses rayons annonce un choc à moins de `tourT` secondes du décollage. Cela couvre le raccourci, le
   portail visé en vol et la sortie de sous la dalle. Un raccourci déjà engagé n'est pas touché.
2. **« pas de portail en vol sur la seule foi du rayon vers la route »**, réglage `portailRoute` (0 ou 1, départ 1, éteint à 0). Sur une map
   à décor, un portail promis par le rayon `versRoute` n'est pris que si un autre rayon du même côté le traverse aussi. Écrite après la
   mesure en ville tenue (§ 3.1) : sur 64 courses, ce portail-là a été visé 29 fois et a tué 13 fois ; promis par un autre rayon, 26 fois
   dont 3 morts.

En pratique la règle n'agit qu'en ville : les raccourcis sont déjà fermés par les gènes sur le canyon, la grotte et Jade (seule la sortie de
sous la dalle y passe par cette règle).

Les pilotes fabriqués (`fabriquer.js` refait ce que fait `texteDe` de `expert.js` ; avec `config.json` il redonne le pilote du paquet au bit
près) :

| fichier | réglages | empreinte |
|---|---|---|
| `ml/paquet/pilotes/expert-892c70a351e4.js` | sans la règle | `45348b88e3fa` |
| `pilotes/essai-tourT.js` | `tourT` 1,5 seul | `5815028d461c` |
| `pilotes/essai-regle.js` | `tourT` 1,5 et `portailRoute` 1 | `acafa1c2b586` |
| `pilotes/essai-regle-orbe9.js` | la règle entière et `orbeFuite` 9 (réglage qui existait déjà) | `fe6153bf6df0` |

`essai-tourT.js` a été fabriqué avant l'écriture de la seconde retouche ; la config d'aujourd'hui avec `portailRoute` = 0 donne le même
texte à une ligne près, dont le test ajouté est alors toujours faux.

## 3. Les mesures

Mêmes réglages que la sélection générale : palier 30, 600 s au plus, 520 s au palier, main de robot 3,2. Lecture d'une épreuve et test
`pMoins` : recopiés de `expert.js` (`lot.js`, `juger.js`). Deux épreuves à la fois au plus, en priorité basse. Chaque ligne porte un
« socle », l'empreinte de tout ce qui change une épreuve hors du pilote : il est le même pour toutes les épreuves d'une même comparaison.
Graines que personne d'autre ne joue : famille 7 000 000 + 43 × i, avec i à partir de 3 000 000 (banc général) et de 3 100 000 (ville tenue).

### 3.1 Ville tenue, 32 graines par bras (`epreuve-carte.js --carte ville`)

| bras | épreuves comptées | morts | minutes au palier 30 | morts/min [95 %] | vie moyenne | où il meurt |
|---|---|---|---|---|---|---|
| sans la règle | 31 | 31 | 17,87 | **1,735** [1,18 à 2,46] | 35 s | tour 16, vide 9, air 6 |
| `tourT` seul | 30 | 30 | 34,15 | **0,878** [0,59 à 1,25] | 68 s | air 11, vide 10, tour 9 |

- **`pMoins` = 0,006** (dans l'autre sens : 0,997) : gagné au seuil du sacre.
- Par graine (30 paires) : la règle tient plus longtemps sur 22, moins sur 6, pareil sur 2.
- Épreuves non comptées (mortes avant le premier portail, donc avant la ville) : 1 sans la règle, 2 avec.
- La vitesse au sol ne baisse pas : 464 m/s sans la règle, 483 avec.
- Raccourcis suivis d'un décollage : 100 en 17,3 min au sol sans la règle (27 racines d'une mort), 74 en 31,3 min avec (14 racines d'une
  mort). La règle n'interdit donc pas de couper : elle écarte les côtés où une tour est annoncée.

La ville tenue est plus dure que la ville du banc général (toutes les routes s'enchaînent en ville) : 1,7 mort/min n'est pas le rythme de
l'expert en course normale.

### 3.2 Banc général toutes maps, 48 graines par bras (`epreuve.js`)

EN PAUSE depuis le 12/12 à 16 h 45 (ordre de Sacha : « mets en pause le mode expert pour faire les bots B et A »). Bras « sans la
règle » et bras « règle entière » (`essai-regle.js`), graines 136 000 000 + 43 k.

Où le banc en est : **18 courses écrites sur 96** dans `mesures/general.jsonl` (sans la règle 10 sur 48, règle entière 8 sur 48 ; même
socle `eae5e2255bef` dans les deux bras ; 8 graines jouées dans les deux bras). Les deux courses en vol à l'arrêt (sans la règle
136000430, règle 136000344) ne sont pas écrites : elles seront rejouées. Sur ces courses-là : sans la règle 9 morts comptées en
37,52 min, règle entière 8 morts en 32,70 min. C'est trop peu pour lire quoi que ce soit : aucun jugement n'est rendu.

Reprendre (depuis la racine du dépôt, un lot par bras ; le lanceur ne rejoue pas une course dont la clé est déjà dans le fichier) :

    node ml/ecurie/etude/morts-en-ville/lot.js --taches ml/ecurie/etude/morts-en-ville/mesures/taches-general-avant.jsonl --sortie ml/ecurie/etude/morts-en-ville/mesures/general.jsonl --brut ml/ecurie/etude/morts-en-ville/brut --n 1
    node ml/ecurie/etude/morts-en-ville/lot.js --taches ml/ecurie/etude/morts-en-ville/mesures/taches-general-regle.jsonl --sortie ml/ecurie/etude/morts-en-ville/mesures/general.jsonl --brut ml/ecurie/etude/morts-en-ville/brut --n 1

Au rythme mesuré le 12/12 (PC chargé : 8 minutes de mur par course en moyenne), il reste 78 courses, soit 5 à 6 heures avec deux lots.
Puis juger : `node juger.js --fichier mesures/general.jsonl --avant avant --apres regle --json mesures/juge-general.json`.

### 3.3 La règle entière en ville tenue

PAS ENCORE JOUÉE (en pause avec le reste) : `mesures/taches-ville-regle.jsonl` (mêmes 32 graines), et un bras d'indication avec
`orbeFuite` = 9 (`mesures/taches-ville-regle-orbe9.jsonl`). Même lanceur, avec `--sortie …/mesures/ville.jsonl`. La seconde moitié de la
règle (`portailRoute`) n'a donc aucune mesure à ce jour.

## 4. Ce qui reste

Les 32 morts du bras `tourT` seul, autopsiées :

| racine | morts | détail |
|---|---|---|
| sortie subie sous le pouvoir de vitesse | **17** | décollage à 760–1 323 m/s (1,7 à 3 × la croisière, médiane 2,1), caisse presque droite (cap médian 0,17 rad) |
| sortie voulue vers un portail promis par le seul rayon `versRoute` | **9** | aucun choc annoncé à moins de 1,5 s ; le plus souvent la caisse vole 6 à 15 s sans atteindre le portail (causes « air » et « vide ») |
| sortie voulue vers une pose, sans portail | 4 | aucun choc annoncé à moins de 1,5 s |
| sortie voulue vers un portail promis par un autre rayon | 1 | |
| sortie subie sans pouvoir | 1 | à 418 m/s |

Sur les 14 sorties voulues, 3 avaient un choc annoncé entre 1,7 et 2,2 s, donc au-delà de `tourT`.

- **Le pouvoir de vitesse** est maintenant la première cause. Le pilote vise l'orbe exprès (il ramasse tout orbe à moins de 220 m). Le
  réglage `orbeFuite` (ne plus le viser sur les maps à décor, et s'en écarter) existe déjà dans `config.json` et la sélection peut l'allumer
  sans nouvelle époque ; il est à 0 chez ce champion. Un bras d'indication à 9 m est prévu (§ 3.3).
- **Le portail « vers la route »** : c'est la seconde moitié de la règle, à mesurer (§ 3.2 et 3.3).
- **Les poses promises sans choc annoncé** : 4 morts sur 38 engagements avec la règle. Rien de net à en tirer à ce stade.
- **Sans nouvelle époque**, le gène existant `raccCartes_ville` = 0 coupe tous les raccourcis en ville. Indice lu le 12/12 à 12 h 40 dans la
  sélection en marche : 4 morts en ville en 46,7 min pour les 4 pilotes qui l'ont à 0, contre 19 en 109,4 min pour les autres (p ≈ 0,14,
  pas tranché, et ces pilotes diffèrent par d'autres gènes).

## 5. Refaire les mesures

Depuis la racine du dépôt :

```
node ml/ecurie/etude/morts-en-ville/ecrire-config.js                      (réécrit config-essai.json depuis config.json)
node ml/ecurie/etude/morts-en-ville/fabriquer.js --config ml/ecurie/etude/morts-en-ville/config-essai.json --fiche ml/paquet/expert.json --sortie <pilote.js> [--x tourT=1.5] [--x portailRoute=0]
node ml/ecurie/etude/morts-en-ville/taches.js --bras <nom> --pilote <pilote.js> --depart 3100000 --n 32 --carte ville --trace --sortie <taches.jsonl>
node ml/ecurie/etude/morts-en-ville/lot.js --taches <taches.jsonl> --sortie <mesures.jsonl> --brut ml/ecurie/etude/morts-en-ville/brut --n 1
```

Depuis ce dossier :

```
node juger.js --fichier mesures/ville.jsonl --avant avant --apres apres   (morts/min, où il meurt, pMoins)
node autopsie.js --dossier avant-ville                                    (la racine de chaque mort, le résumé chiffré)
node recenser.js --dossier avant-ville                                    (tous les raccourcis engagés et leur issue)
```

`brut/` (la sortie entière de chaque épreuve) et `traces/` (ce que le cerveau a vu et ordonné) ne sont pas dans git : ils se refont en
rejouant. Les résultats lus par les outils sont dans `mesures/`.

## 6. Limites

- Un seul pilote (le champion du paquet) : un autre génome coupe peut-être autrement.
- `tourT` = 1,5 s est une valeur de départ lue sur le recensement, pas un réglage optimisé : c'est à la sélection de le régler.
- La ville tenue mesure la ville seule ; l'effet sur le rythme général dépend de la part de ville dans une course (§ 3.2).
- L'autopsie classe « voulue » une sortie quand le cerveau a donné un ordre de volant plein avec une suite ; les chaînes de rebonds sont
  rattachées à leur premier vol.
