# Les contre-coups de volant de Sacha : remède, symptôme ou réflexe ? (29-30/11/2026)

Écrit par un agent sans écran lancé par la session principale, à partir de 23 h 59 le 29/11 (heure lue à l'horloge du Xeon). Rien n'a changé
dans le jeu ; tout est dans ce dossier. Aucun commit. **Version finale de 00 h 18 : les trois questions sont faites ; le verdict de la règle attend les 48 graines.**

## L'épreuve à palier imposé : rien de net sur le niveau (30/11, 2 h 27, session principale)

256 épreuves jouées sur le Xeon de 1 h 09 à 2 h 26, sans jeton : le témoin et `copie-15`, paliers 5, 7, 9 et 11, 32 graines neuves chacun
(`epreuve/`). La règle était rangée dans git avant la première épreuve (`epreuve/prediction-epreuve.md`, commit `82cade3bc`) ; le juge
(`epreuve/juger-epreuve.js` → `epreuve/verdict-epreuve.json`) redonne 44 morts en 50,6 minutes sur les épreuves déjà connues de c0025.

| pilote | épreuves lancées | arrivées au palier, horloge lancée | morts | minutes roulées | morts par minute | en vie à 300 s |
|---|---|---|---|---|---|---|
| témoin | 128 | 84 | 81 | 112,8 | 0,72 | 3 |
| `copie-15` | 128 | 92 | 86 | 137,0 | 0,63 | 6 |

- **Verdict écrit d'avance : « rien de net ».** Rapport des rythmes 0,87, p = 0,21 (un côté). `copie-15` tient plus longtemps sur 37 épreuves,
  moins longtemps sur 31. Par palier : 0,36 contre 0,47 au palier 5 ; 0,69 contre 0,61 au palier 7 ; 0,70 contre 0,91 au palier 9 ; 1,07 contre
  1,38 au palier 11.
- **Ce que cela veut dire.** La règle réduit bien la glissade (48 graines, plus bas), mais moins glisser ne fait pas mourir nettement moins : au
  mieux 13 % de morts en moins, que cette épreuve ne peut pas distinguer du hasard (elle ne voit bien qu'un écart de 25 % ou plus). Le « palier
  8,4 contre 6,9 » des courses naturelles n'est donc pas confirmé comme un niveau de plus.
- **Mes paris** : rapport 0,85 parié, 0,87 mesuré ; « rien de net » à 55 % : tenu. Le rythme du témoin sur ces graines neuves : entre 0,75 et 1,0
  parié, 0,72 mesuré : perdu de peu (0,87 sur les 16 premières graines : le rythme change avec les graines, les deux pilotes se comparent donc
  toujours sur les mêmes).
- **Ce qu'on garde** : `copie-15` est un pilote qui glisse un tiers de moins, à main égale, et qui ne fait pas moins bien que le témoin. Il n'est
  pas un bot « d'un niveau de plus ».

## Le verdict sur 48 graines : la règle réduit le travers (30/11, 1 h 07, session principale)

84 courses jouées sur le Xeon de 0 h 21 à 1 h 02, sans jeton, aucune en échec (`journal-48.log`, `courses-48.jsonl`) ; le contrôle du lanceur :
le témoin rejoué sur la graine 6 000 000 rend les mêmes empreintes que dans l'essai du handicap. Règle de jugement : `prediction.md`, écrite par
l'agent avant toute course, appliquée sans retouche par `juger.js` (`sorties/verdict.txt`) ; les sorties de route : `analyser-48.js`
(`sorties/analyse-48.txt`). Différence contre le témoin graine par graine, intervalle à 99 %.

| mesure | témoin | `copie-15` | différence | `copie-30` | différence | verdict |
|---|---|---|---|---|---|---|
| temps au sol en travers, paliers 4 à 15 | 11,9 % | 7,5 % | − 4,4 [− 5,8 ; − 3,1] | 7,9 % | − 4,1 [− 6,1 ; − 2,3] | **la règle réduit le travers** (les deux) |
| coups contrés, au journal des touches | 24,9 % | 27,6 % | + 2,7 [+ 0,8 ; + 4,6] | 30,6 % | + 5,7 [+ 3,4 ; + 8,1] | a bougé (les deux) |
| palier moyen atteint | 6,90 | 8,40 | + 1,5 [− 0,3 ; + 3,4] | 6,63 | − 0,3 [− 1,9 ; + 1,5] | ne compte pas (les deux) |
| sorties par le bord par minute de sol | 9,4 | 8,5 | − 0,9 [− 2,4 ; + 0,6] | 9,1 | − 0,3 [− 2,5 ; + 2,0] | (sans verdict) |
| part des sorties mortelles | 9,7 % (43/445) | 9,1 % (47/515) | − 0,5 [− 3,6 ; + 2,6] | 9,8 % (39/400) | + 0,1 [− 4,2 ; + 5,5] | (sans verdict) |

- **C'est la première règle de ces deux études qui fait ce qu'elle vise** : le bot glisse un tiers de moins de côté (7,5 % contre 11,9 % ; Sacha :
  6,3 %), sans que sa main change (110 coups par minute de sol contre 116, mêmes durées, mêmes écarts).
- **Le niveau n'est pas prouvé.** `copie-15` monte en moyenne au palier 8,4 contre 6,9 : l'intervalle à 99 % contient zéro, le verdict écrit d'avance
  est « ne compte pas ». Un compte fait après coup, hors règle : il fait mieux que le témoin sur 32 graines et moins bien sur 13. C'est un signe à
  confirmer, pas un résultat. `copie-30` ne monte pas (6,6).
- **Moins glisser ne fait pas moins sortir de la route** (8,5 sorties par minute contre 9,4, rien de net) ni mieux survivre à une sortie (9,1 %
  contre 9,7 %). Ce qui sépare Sacha du bot sur ce point (4,5 % de sorties mortelles) reste inconnu.
- **Mes paris** (`prediction-48.md`) : « rien de net » parié à 70 % et 65 % pour le travers, 11,0 % et 11,5 % attendus : **perdus tous les deux**
  (7,5 % et 7,9 %). « A bougé » pour les coups contrés : tenu. « Ne compte pas » pour le palier : tenu, de peu pour `copie-15`. Les paris de
  l'agent : 10,8 % et 10,0 % de travers, « rien de net » à 60 % pour `copie-15` : perdu aussi ; la règle fait mieux que ce que nous attendions tous les deux.
- **La suite, décidée avant** (`prediction-48.md`) : `copie-15` passe à l'épreuve à palier imposé, sur des graines neuves, avec sa propre prédiction.

## Relu par la session principale (30/11, 0 h 21)

- **Les quatre scripts relancés redonnent les mêmes fichiers, à l'octet près** (`sorties/q1.txt`, `q1.json`, `fabriquer.txt`, `verdict.txt`, `verdict.json`, les deux pilotes, `sorties/coups.json`).
- **Trois chiffres recomptés par un autre code** (`controle.js` → `sorties/controle.txt`) : le témoin contre 25,0 % de ses coups au journal des touches (1384 sur 5542 ; l'agent : 24,9 %, 1366 sur 5489) ; lu sur le volant lissé 30,4 % (l'agent : 28,7 %) ; Sacha, lu, 57,3 % (1154 sur 2014 ; l'agent : 57,2 %). Les définitions ne sont pas mot pour mot les mêmes : l'écart attendu est d'un à deux points.
- **Une réserve.** La comparaison « coup contré contre coup seul » est une observation, pas une expérience : un coup est contré parce que la situation le demandait. Les 48 cases de situation voisine réduisent ce biais sans l'ôter. « Le contre-coup n'est pas un remède » veut dire : rien ne montre qu'il en soit un.
- Aucun processus laissé derrière l'agent. Coût : 3,65 $ sur 6 accordés par Sacha ; total 138,62 € sur 200.
- L'essai sur 6 graines est gardé à part : `sorties/verdict-6-graines.txt`. La suite, sans jeton : `jouer-48.js` joue les 84 courses manquantes ; mes paris : `prediction-48.md`.

## En une minute

- Un **coup** = un appui bref sur une flèche ; un **contre-coup** = le coup suivant, de l'autre côté, parti moins de 0,6 s après le relâché
  du premier. Être **en travers** = glisser de côté à plus de 0,35 fois sa vitesse.
- **Sacha contre 57 % de ses coups** (1086 sur 1897, [54 ; 60]), le témoin 29 % lus de la même façon (1238 sur 4321). Sacha passe 69 % de son
  temps au sol à zigzaguer ainsi, le témoin 42 %.
- **Le contre-coup n'est pas un remède, ni chez l'un ni chez l'autre.** À situation voisine, un coup de Sacha suivi d'un contre-coup ne glisse pas
  moins qu'un coup laissé seul (− 1,0 point de temps en travers dans la seconde, [− 2,6 ; + 1,2]) ; chez le témoin il glisse **plus**
  (+ 10,2 points au journal des touches, [+ 8,8 ; + 11,9]).
- **Chez le témoin, le contre-coup est une réaction** : il suit un coup qui glissait déjà avant de partir (+ 0,046 de glisse avant le coup,
  [+ 0,004 ; + 0,113]). **Chez Sacha, non** (− 0,006 [− 0,016 ; + 0,005]), et 37 % de ses contre-coups partent moins de 0,35 s après le départ
  du coup [34 ; 40], contre 11 % chez le témoin lu de la même façon [9 ; 13].
- **Le travers bas de Sacha ne vient pas de ses contre-coups** : il glisse moins dans chaque cas (en zigzag 4,2 % du temps contre 12,6 % ; sans
  aucun coup dans la seconde 12,7 % contre 19,3 %). Avec la façon dont Sacha répartit son temps mais les taux du témoin, on aurait 13,0 % de
  travers [11,9 ; 14,3] : son mélange n'y est pour rien.
- **Le bot** : sa main calcule le volant voulu sur un état du jeu vieux de 150 ms, où les coups de ces 150 ms ne sont pas encore ; son
  « compteur » de coups (la dette) évite seulement de rappuyer pour le même besoin. L'hypothèse de départ est donc vraie pour le bot.
- **La règle essayée**, « la copie de l'ordre » (le cerveau retire de sa ligne l'effet du volant qu'il tient déjà) : sur 6 graines elle roule, sa
  part de coups contrés monte (+ 7 et + 11 points), sa main reste humaine ; travers − 2,0 et − 0,9 point, rien de net. **Six graines ne prouvent
  rien** : le verdict attend les 48 graines (`juger.js`, `prediction.md`).

## Question 1 : qu'est-ce qu'un contre-coup de Sacha, et à quoi sert-il ?

Aux paliers 4 à 15, au sol. Commandes (depuis la racine du dépôt) : `node ml/ecurie/etude/contre-coups/extraire-coups.js` (environ 15 s,
écrit `sorties/coups.json`, 58 Mo, à ne pas committer) puis `node ml/ecurie/etude/contre-coups/analyser-coups.js` (environ 30 s, écrit
`sorties/q1.txt` et `sorties/q1.json` ; les lettres A à F ci-dessous sont les rubriques de ces fichiers). Intervalles à 95 % par 1000 tirages des
parties (16 pour Sacha, 48 par bot).

### La finesse de la lecture (rubrique B)

Sacha n'a pas de journal des touches : ses coups se lisent sur le volant lissé (coup = le volant lissé au-delà de 0,3 d'un côté). Sur le
témoin, comparée à ses vrais appuis :
- la lecture voit 4222 coups sur 5489 (77 %) ; elle manque surtout les appuis de moins de 0,10 s (1296 vus sur 1673 entre 0,05 et 0,10 s) ;
- elle voit **845 contre-coups sur 1366 (62 %)** et en **invente 393 sur 1238 lus (32 %)** ;
- quand elle voit la paire, elle date bien le délai **départ → départ** (erreur médiane + 0,01 s ; 8 cas sur 10 entre − 0,025 et + 0,057 s), mais
  elle **raccourcit le délai relâché → départ** de 0,05 s (le volant lissé reste au-dessus du seuil après le relâché) ;
- elle **atténue** l'écart entre coups contrés et coups seuls : + 4,6 points lus contre + 10,2 au journal (rubrique D_tous), et pour les
  sorties par le bord elle **inverse le signe** (− 10,8 lus contre + 6,8 au journal). Les chiffres de sorties de Sacha ne sont donc pas
  utilisables ; ceux du temps en travers le sont dans le sens, pas dans la taille ;
- la machine donne le même étalonnage (contre-coups vus 1786 sur 3240, inventés 702 sur 2488).

### La fréquence et le délai (rubrique A)

| pilote | coups contrés (lus) | au journal | relâché → départ, médiane (lu) | départ → départ, médiane (lu) | départ → départ sous 0,35 s (lu) |
|---|---|---|---|---|---|
| Sacha | 57,2 % (1086/1897) [54,3 ; 60,3] | (pas de journal) | 0,135 s | 0,417 s | 37,5 % [34,4 ; 40,4] |
| main lente | 29,5 % | 25,5 % | 0,225 s | 0,534 s | 10,5 % |
| témoin | 28,7 % (1238/4321) [27,4 ; 30,0] | 24,9 % (1366/5489) | 0,255 s (journal 0,267) | 0,564 s (journal 0,484) | 10,5 % [8,6 ; 12,5] (journal 18,1 %) |
| réaction 0 | 28,2 % | 25,6 % | 0,257 s | 0,561 s | 8,4 % |
| sans coups | 27,2 % | 25,8 % | 0,147 s | 0,315 s | 57,2 % |
| machine | 18,9 % | 18,2 % | 0,172 s | 0,304 s | 57,8 % |

- **Trop tôt pour une réaction ?** Ce que la lecture permet d'affirmer : Sacha relance de l'autre côté plus vite que le témoin (départ →
  départ 0,42 s contre 0,56 s lus de la même façon ; la lecture date ce délai à 0,03 s près) et bien plus souvent en moins de 0,35 s. Ce qu'elle
  ne permet **pas** d'affirmer : que ces contre-coups « ne sont pas des réactions ». Le témoin lui-même, qui ne prévoit rien, en donne 18 % en
  moins de 0,35 s au journal : un contre-coup rapide peut répondre à un état vu **avant** le premier coup. Le délai seul ne départage pas.
- **Ce que fait la caisse** (rubrique C ; coups initiaux = coups brefs sans autre coup dans les 0,6 s d'avant, la caisse restée au sol) : chez
  Sacha (199 coups contrés), glisse avant 0,094, plus forte glisse 0,25 vers 0,5 s, 0,14 dans les 0,3 s après le contre-coup ; le contre-coup
  part avant le plus fort de la glissade 3 fois sur 4 (75 %). Chez le témoin au journal (211 coups contrés) : 0,15 avant, 0,36 au plus fort,
  0,18 après ; avant le plus fort 73 % des fois. Les deux contre-coups tombent au même moment par rapport à la glissade ; c'est la glissade du
  témoin qui est plus forte, et elle l'était déjà avant le coup.

### La comparaison qui départage (rubriques D et D_tous)

Coups brefs restés au sol au moins 0,6 s après leur relâché (sinon un coup suivi d'un envol passerait pour « seul »), rangés en 48 cases
voisines (palier, écart à l'axe, vitesse, virage, glisse avant le coup) et selon ce qui les précède ; différence « contré − seul » pondérée
par le nombre de coups contrés de chaque case :

| pilote | coups contrés / seuls | temps en travers dans la seconde : contré / seul = différence [95 %] | plus grand écart à l'axe dans les 2 s |
|---|---|---|---|
| Sacha (lu) | 1015 / 254 | 2,5 % / 3,5 % = − 1,0 [− 2,6 ; + 1,2] | − 0,03 [− 0,08 ; + 0,02] |
| témoin (lu) | 1075 / 517 | 10,5 % / 5,8 % = + 4,6 [+ 2,6 ; + 6,4] | + 0,04 [+ 0,01 ; + 0,08] |
| témoin (journal) | 1245 / 558 | 13,4 % / 3,2 % = + 10,2 [+ 8,8 ; + 11,9] | + 0,11 [+ 0,10 ; + 0,14] |
| machine (journal) | 3153 / 1470 | 0,9 % / 0,2 % = + 0,7 [+ 0,4 ; + 0,9] | + 0,04 [+ 0,02 ; + 0,05] |

Sur les seuls coups initiaux (moins de cas), même conclusion : Sacha − 1,3 [− 8,6 ; + 5,3] (199 contre 24 : trop peu de coups seuls),
témoin au journal + 4,6 [+ 1,2 ; + 8,0]. **Un coup contré ne glisse pas moins qu'un coup seul, ni chez Sacha ni chez le témoin : le
contre-coup n'est pas un remède.** La sortie par le bord dans les 2 s n'est pas retenue (la lecture en inverse le signe sur le témoin).

### D'où vient le travers de chacun (rubriques E et F)

Chaque instant au sol est rangé selon le dernier coup parti dans la seconde d'avant : « tenu » (plus de 0,5 s), « contré » (l'une ou
l'autre place d'une paire coup / contre-coup), « même côté » (deux coups du même côté à moins de 0,6 s), « seul », ou « aucun coup ».

| cas | Sacha : part du sol / taux de travers / points de travers | témoin : part / taux / points | écart en points |
|---|---|---|---|
| aucun coup dans la seconde | 11,6 % / 12,7 % / 1,5 | 12,1 % / 19,3 % / 2,3 | 0,8 |
| coup seul | 4,2 % / 19,8 % / 0,8 | 5,1 % / 21,4 % / 1,1 | 0,3 |
| coup contré (zigzag) | 68,6 % / 4,2 % / 2,9 [2,1 ; 3,8] | 42,0 % / 12,6 % / 5,3 [4,7 ; 5,9] | **2,4** |
| deux coups du même côté | 13,0 % / 6,0 % / 0,8 | 33,1 % / 7,0 % / 2,3 | 1,5 |
| coup tenu | 2,7 % / 12,2 % / 0,3 | 7,7 % / 11,2 % / 0,9 | 0,6 |
| total | 6,3 % [5,4 ; 7,4] | 11,9 % [10,9 ; 13,0] | 5,6 |

- L'écart est **partout**, d'abord dans le zigzag : Sacha y passe plus de temps et y glisse trois fois moins.
- **L'échange des mélanges** (rubrique F) : la répartition de Sacha avec les taux du témoin donnerait 13,0 % [11,9 ; 14,3] ; celle du témoin
  avec les taux de Sacha 7,3 % [6,2 ; 8,6]. Ce n'est pas *combien* il contre qui fait son travers bas, c'est *combien chaque phase glisse*.

### Classement des trois lectures

| lecture | Sacha | témoin | ce qui le dit |
|---|---|---|---|
| **remède** (un coup contré glisse moins) | rien de visible (− 1,0 [− 2,6 ; + 1,2]) | **contredite** (+ 10,2 [+ 8,8 ; + 11,9]) | D_tous |
| **symptôme** (un zigzag qui ne réduit rien ; le travers bas vient d'ailleurs) | **dans le bon sens** : moins de travers dans chaque phase, mélange sans effet (13,0 %) | (sans objet) | E, F |
| **réaction ordinaire** (donnée après avoir vu la glissade) | **contredite, faiblement** : ses coups contrés ne glissaient pas plus avant (− 0,006 [− 0,016 ; + 0,005]) et partent plus vite ; mais le délai seul ne prouve rien | **établie** : glisse avant + 0,046 [+ 0,004 ; + 0,113], coup contré qui glisse plus | A, C, F |

« D'ailleurs » reste à trouver : ni la durée des coups (médiane lue 0,23 s contre 0,25 s) ni le moment du contre-coup (avant le plus fort de
la glissade 75 % contre 73 %) ne séparent nettement Sacha du témoin dans ces comptes.

## Question 2 : que fait le bot au même endroit, et pourquoi ?

Lecture du code (aucune ligne modifiée) :
- **Le cerveau** (`ml/ecurie/etude/echelle-de-bots/handicap-essai/pilotes/temoin.js`, ligne 284) envoie au sol, dix fois par seconde
  (`ml/bot/doigts.js` l. 14, `decision:6`), une **ligne** (l'écart à l'axe visé), calculée sur sa vue (`v.lat`, `v.cap`). Il ne garde aucune
  trace de ses ordres de volant passés (seule la ligne glisse vers sa cible, l. 266-267).
- **La main** recalcule à chaque image le volant voulu (`consigne()`, `doigts.js` l. 394-406) sur l'état perçu, **celui d'il y a 150 ms**
  (`percu()`, l. 383-389 ; `suivi:{actif:true,retard:150}`, l. 113) : `capVise = (ligne − lat)/(0,9 × vitesse)`, volant = `(lacetRoute +
  3 × (capVise − cap)) / lacetMax`. Les coups donnés pendant ces 150 ms n'ont pas encore changé `lat` ni `cap` dans cet état : **le volant
  voulu n'en tient pas compte.** L'hypothèse de départ est vraie pour le bot.
- **La dette** (`volantCoups()`, l. 407-436) : le volant voulu s'accumule ; quand il vaut une part du coup suivant, la main appuie et retire la
  durée **prévue** du coup (l. 436 : « la main ne sait pas qu'elle a trop tenu, c'est l'état lu qui corrige »). Elle « sait » donc qu'elle a
  appuyé, mais seulement pour ne pas rappuyer pour le même besoin, pas pour prévoir où ira la caisse.
- **Le contre-coup du bot** : jamais de coup à contresens (l. 426-428 : un coup ne part que du côté du volant voulu). Un coup en cours est
  **coupé** si le volant voulu s'inverse au-delà de 0,5 (`contre`, l. 412-413 ; valeur par défaut l. 83). Après un relâché, la flèche lâchée
  attend son repos (90 / 140 / 250 ms), la flèche d'en face seulement `inversion` (50 / 90 / 200 ms) (`repose()`, l. 440-443). Un contre-coup
  du bot ne part donc que quand l'état **vu** (vieux de 150 ms) demande l'autre côté : c'est une réaction, ce que confirme la question 1
  (ses coups contrés suivent une glisse plus forte).
- **Au journal du témoin** : du départ d'un coup au départ du contre-coup, médiane 0,48 s (8 fois sur 10 entre 0,30 et 0,70 s) ; du relâché au
  départ, médiane 0,27 s (rubrique A, `sorties/q1.json`, clés `temoin/jour`).

## Question 3 : une règle, la main restant la même

**Ce qui la désigne, et ses limites.** La question 1 ne montre pas que le contre-coup soit un remède ; elle montre que chez le témoin le
contre-coup arrive **après** la glissade, en réaction, et que ses zigzags glissent trois fois plus que ceux de Sacha ; la question 2, que la
main ignore ses propres coups des 150 dernières millisecondes. La règle vise ce seul défaut. Elle ne peut pas combler tout l'écart (la
question 1 le place dans toutes les phases). C'est une désignation faible : je l'écris comme telle.

**La règle, « la copie de l'ordre »** (`fabriquer.js` → `pilotes/copie-15.js`, `pilotes/copie-30.js`) : le cerveau voit le volant qu'il tient
(`vue.volant`, son propre geste) et garde celui de sa décision précédente ; il retire de la ligne envoyée le cap que ce volant donnera pendant
TAU secondes (0,15 s ou 0,30 s), qui n'est pas encore dans l'état lu par la main. Aucune donnée plus fraîche sur la route n'est utilisée.
**La main est la même** : `sorties/fabriquer.txt` (profil lu par `piloter.charger` identique à celui du témoin, texte du `PROFIL` identique,
une seule ligne du témoin remplacée par sept). Prédiction écrite avant toute course : `prediction.md` (00 h 11).

**L'essai de bon fonctionnement** (12 courses lancées à 00 h 11, finies avant 00 h 17 ; graines 6 000 000 + 37 × i, i = 0 à 5 ; trois à la
fois) : `node ml/ecurie/etude/delai-de-la-main/naturel/course.js --pilote ml/ecurie/etude/contre-coups/pilotes/<p>.js --nom <p> --graine <N>
--sortie ml/ecurie/etude/contre-coups/parties/<p>/<N>.json.gz`. Chiffres : `node ml/ecurie/etude/contre-coups/juger.js` (`sorties/verdict.txt`).
**Six graines ne prouvent rien** : ce qui suit dit seulement que les pilotes marchent.

| mesure (6 graines) | témoin | `copie-15` | `copie-30` |
|---|---|---|---|
| le pilote roule | | 12 courses sur 12 finies, 0 erreur du cerveau, 0 décision coupée, survie 34 à 246 s | |
| travers, paliers 4 à 15 | 9,7 % | 7,7 % (− 2,0 [− 4,0 ; + 1,3] à 99 %) | 8,9 % (− 0,9 [− 4,8 ; + 1,2]) |
| coups contrés au journal | 22,6 % | 29,8 % (+ 7,2 [+ 3,1 ; + 12,0]) : **a bougé** | 33,5 % (+ 10,9 [+ 6,5 ; + 14,3]) : **a bougé** |
| palier moyen | 6,2 | 7,5 (+ 1,3 [− 2,0 ; + 5,0]) | 6,3 (+ 0,2 [− 4,3 ; + 4,8]) |
| coups par minute de sol (journal) | 117 | 104 | 112 |
| durée médiane d'un coup (journal) | 0,13 s | 0,15 s | 0,15 s |
| écart médian relâché → départ (journal) | 0,18 s | 0,22 s | 0,22 s |
| lus sur le volant lissé : coups par minute / durée médiane / contrés | 89 / 0,25 s / 26,6 % | 88 / 0,24 s / 32,8 % | 89 / 0,26 s / 40,9 % |
| Sacha, même lecture | 94 / 0,23 s / 57,2 % | | |

- La règle agit (la part de coups contrés monte, vers Sacha sans l'atteindre) et la main reste dans les mêmes ordres de grandeur que celle du
  témoin et que la lecture de Sacha (coups par minute, durées, écarts). Le travers baisse un peu sur ces 6 graines, sans rien de net ; le témoin
  y glisse moins que sur ses 48 graines (9,7 % contre 11,9 %).
- Sur deux graines (6 000 111 et 6 000 185) le témoin meurt avant le palier 4 : elles ne pèsent que pour le pilote dans le travers, comme dans
  `../delai-de-la-main/naturel/analyser-naturel.js`.
- Le journal du jeu porte dix fois « hub : accueil TypeError » (le bavardage de la page, hors du cerveau : 0 erreur au bilan de chaque course).
- **Le verdict se fera sur les 48 graines**, par la session principale, sans jeton : lancer les 84 courses manquantes (les mêmes commandes, i = 6 à
  47, quatre à la fois au plus), puis `node ml/ecurie/etude/contre-coups/juger.js`, qui applique `prediction.md` sans retouche.

## Ce que cela ne dit pas

- 16 parties de Sacha ; ses coups ne se lisent que sur le volant lissé, qui manque 38 % des contre-coups et en invente 32 % (sur le témoin).
  Les comparaisons Sacha / témoin se font lecture contre lecture ; la taille d'un écart lu peut être moitié moindre que la vraie.
- Les parties de Sacha ont été jouées sur trois versions du jeu (empreintes 60aa15e, ccdca9b, cd1b479), celles du bot sur la version locale ;
  même voiture (LA HONTE).
- « Situation voisine » = 48 cases choisies pour cette étude ; d'autres découpages donneraient d'autres chiffres. Les coups « seuls » de Sacha
  sont peu nombreux (254, dont 24 coups initiaux).
- Le « travers » se lit sur la vitesse de côté de l'écart à l'axe, pas sur l'angle de la caisse.
