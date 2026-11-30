# Figures et raccourcis : où en sont les bots face aux joueurs

(30/11/2026, 3 h 37, session principale. Mesure faite sans jeton, sur des courses déjà jouées : rien n'a été rejoué.)

## En une minute

Sacha, le 30/11 : « on s'en fou si les bot jouent pas exactement comme moi tant qu'il font des figure dans les air et prennent des racourcis ».
J'ai donc compté ce que font les bots sur ces deux points, contre les joueurs. **Les bots prennent quatre fois moins de raccourcis que les
joueurs et font deux fois moins de figures payées.** Ils volent moins souvent, et bien moins haut.

| par minute de jeu | joueurs au clavier | témoin (c0025) | `copie-15` | main machine | `sans-coups` |
|---|---|---|---|---|---|
| raccourcis | 3,1 | 0,8 | 0,8 | 0,9 | 0,7 |
| figures payées | 5,0 | 2,4 | 2,4 | 2,1 | 1,6 |
| figures lancées | 3,4 | 0,7 | 0,8 | 0,4 | 0,7 |
| vols | 7,5 | 5,2 | 4,8 | 4,4 | 3,3 |
| part du temps en l'air | 29 % | 20 % | 19 % | 12 % | 14 % |
| hauteur médiane d'un vol posé | 41 m | 8 m | 12 m | 8 m | 15 m |

Un raccourci : une pose qui gagne 60 m de piste ou plus (le jeu l'annonce à ce seuil). Les joueurs : 14 parties de plus de 60 s, 48 minutes.
Chaque bot : 48 courses naturelles sur les mêmes graines, 93 à 224 minutes.

## Ce que cela dit

- **L'écart ne vient pas de la main.** La main machine (aucun délai) monte bien plus haut en palier et ne coupe pas plus (0,9 contre 0,8).
  C'est le cerveau qui choisit de ne pas sortir.
- **Ce cerveau a été écrit prudent**, le 26/11 : ses réglages de raccourci (`ml/ecurie/pilote-voltige.js`, lignes 55 à 71) exigent un virage,
  80 m de gain, une pose loin du bord, et lui interdisent toute sortie voulue dans la grotte, le canyon et jade.
- **La note de la sélection du Ryzen** (palier − 4 × écart aux joueurs, `ml/evolution/note.js`) tire dans le bon sens, mais faiblement : les
  raccourcis et les figures n'y sont que deux mesures sur quinze, avec une zone morte d'un écart-type des joueurs.

## Ce que cela ne dit pas

- Pourquoi : la carte interdite, un filtre trop sévère, des sorties que les yeux ne voient pas, ou des raccourcis tentés et ratés. C'est
  l'objet de l'étude de l'agent, plus bas (lancée à 3 h 39 après le oui de Sacha, 3,63 $).
- Ce que coûterait plus d'audace en morts. Les joueurs meurent aussi de leurs raccourcis ; ce compte n'est pas fait.
- 14 parties seulement : les taux des joueurs sont un ordre de grandeur. Les joueurs roulent aussi plus haut en palier que le témoin ;
  la main machine, qui roule aussi vite qu'eux, écarte cette explication pour les raccourcis.
- Les « figures lancées » se comptent sur les vols reconstruits (`ml/bot/voltige.js`), les « figures payées » sur les événements du jeu : les
  deux lignes ne se comparent pas entre elles.

## La commande

    node ml/ecurie/etude/figures-et-raccourcis/face-aux-joueurs.js > ml/ecurie/etude/figures-et-raccourcis/sorties/face-aux-joueurs.txt

---

# Le verdict sur 48 graines : rien de net pour « ennui » et « flow » (30/11/2026, 4 h 27, session principale)

96 courses (84 jouées sur le Xeon de 4 h 03 à 4 h 26 ; les 12 de l'essai de l'agent, mêmes pilotes, étaient déjà là), sans jeton, aucune en échec (`sorties/lancer-ennui.txt`, `sorties/lancer-flow.txt`). La règle
de jugement est celle de l'agent (`prediction.md`, 3 h 54), appliquée sans retouche par `juger.js` (`sorties/juger.txt` ; le verdict de l'essai
sur 6 graines est gardé dans `sorties/juger-6-graines.txt`). Mes paris étaient rangés avant la première course (`prediction-48.md`, 4 h 03).
Moyennes par course ; différence contre le témoin graine par graine, intervalle à 99 %.

| mesure | témoin | `ennui` | différence | `flow` | différence |
|---|---|---|---|---|---|
| raccourcis par minute | 0,70 | 0,74 | + 0,05 [− 0,09 ; + 0,19] | 0,73 | + 0,04 [− 0,09 ; + 0,17] |
| figures payées par minute | 1,76 | 1,84 | + 0,08 [− 0,28 ; + 0,44] | 1,90 | + 0,14 [− 0,08 ; + 0,36] |
| palier moyen | 6,90 | 6,44 | − 0,46 [− 1,34 ; + 0,42] | 6,94 | + 0,04 [− 0,44 ; + 0,53] |
| morts en vol par minute | 0,90 | 1,09 | + 0,19 [− 0,14 ; + 0,52] | 0,88 | − 0,02 [− 0,05 ; + 0,02] |
| verdict écrit d'avance | | **rien de net** | | **rien de net** | |

- **Les deux règles jouent peu.** 27 courses sur 48 sont identiques à celles du témoin pour `ennui`, 35 sur 48 pour `flow` (mêmes empreintes du
  jeu et des touches). Parmi celles qui changent : `ennui`, 9 plus longues et 12 plus courtes ; `flow`, 9 plus longues et 4 plus courtes.
- **Toutes courses réunies** (`node ml/ecurie/etude/figures-et-raccourcis/controle.js ennui flow`, `sorties/controle.txt`) : 2,48 et 2,54 figures
  payées par minute contre 2,30 pour le témoin (les joueurs : 4,9). Dans l'espace, `ennui` fait 151 vols contre 116 pour le témoin, `flow` 120.
- **Mes paris** : les deux verdicts « rien de net » (pariés à 60 % et 55 %) : tenus. Figures payées d'`ennui` : 1,9 parié, 1,84. Palier de
  `flow` : 7,0 parié, 6,94. Perdus : le palier d'`ennui` (5,9 parié, 6,44 : je le voyais plus coûteux), les figures payées de `flow` (2,2 parié,
  1,90), et la part des courses de `flow` identiques au témoin (40 % parié, 73 %). Les paris de l'agent sur les figures payées (2,3 et 2,6)
  étaient trop hauts ; son palier d'`ennui` (6,6) était juste.
- **Ce que cela veut dire.** Telles qu'elles sont écrites, ces deux règles ne donnent pas le bot que Sacha décrit : elles ne jouent que dans deux
  maps, sous beaucoup de conditions, et n'ajoutent presque pas de figures. Elles ne coûtent pas de palier non plus. Avant d'en écrire d'autres,
  il manque une mesure : ce qui arrive aux vols que le bot décide (la suite, ci-dessous, quand elle sera faite).

---

# Le suivi des vols voulus : ce que le bot annonce et ce qui arrive (30/11/2026, 5 h 08, session principale)

L'agent écrit plus bas : « on ne sait pas relier un engagement du bot au vol qui suit ». C'est fait ici. `fabriquer-suivi.js` ajoute au
pilote trois notes, sans changer aucun de ses ordres : l'instant où le cerveau s'engage, ce qu'il annonce (durée du vol, gain de piste), et sa
première décision en vol. `suivi-analyse.js` retrouve ensuite le vol dans la partie. 144 courses rejouées sans jeton de 4 h 26 à 5 h 03 (le
témoin, `ennui`, `flow`, 48 graines chacun) : **les 144 sont identiques à leur original** (mêmes empreintes du jeu et des touches).
Commande : `node ml/ecurie/etude/figures-et-raccourcis/suivi-analyse.js` (`sorties/suivi.txt`).

## D'où viennent les morts en vol du témoin (546 vols, 54 morts, 48 courses)

| le vol | vols | morts | part |
|---|---|---|---|
| subi (aucun engagement avant) | 373 | 30 | 8 % (6–11) |
| voulu pour revenir de sous la route | 86 | 14 | 16 % (10–25) |
| raccourci engagé | 49 | 5 | 10 % (4–22) |
| fini avant la première décision en vol | 38 | 5 | 13 % (6–27) |

(entre parenthèses : l'intervalle où le vrai taux a 95 chances sur 100 de se trouver.)

## Les raccourcis que le témoin décide, map par map

| | engagés | abandonnés avant le décollage | volés | morts | posés | vrais raccourcis (60 m ou plus) |
|---|---|---|---|---|---|---|
| nuages | 30 | 6 | 24 | 1 (jauge d'air vide) | 23 | 16 |
| espace | 11 | 5 | 6 | 0 | 6 | 0 |
| ville | 36 | 14 | 19 (3 vols non retrouvés) | 4 (une tour) | 15 | 11 |
| en tout | 77 | 25 | 49 | 5 | 44 | 27 |

- **Un vol que le bot décide est sûr hors de la ville** : 1 mort sur 30 aux nuages et dans l'espace (3 %, 1–17). En ville, 4 sur 19 (21 %,
  9–43), toutes contre une tour, en moins d'une seconde et demie de vol.
- **Le « 0,41 mort par raccourci réussi » de l'agent mélangeait les vols voulus et les vols subis** (il le dit lui-même). Relié vol par vol : 5
  morts pour 27 vrais raccourcis (0,19) ; hors de la ville, 1 mort pour 16 (0,06), le niveau des joueurs (0,05). Petits nombres : à prendre
  comme un ordre de grandeur.
- **Le bot tient ce qu'il annonce quand il coupe** : durée annoncée 2,43 s en médiane, durée vraie 2,38 s ; 6 vols sur 49 durent 1 s de plus.
  Le gain annoncé (639 m en médiane) est plus grand que le gain vrai des poses (351 m).
- **Un engagement sur trois est abandonné avant de décoller** (25 sur 77).

## Les sorties voulues « pour les figures » (règles `ennui` et `flow`)

| | engagées | abandonnées | volées | mortes | posées | figures par vol posé | durée annoncée → vraie |
|---|---|---|---|---|---|---|---|
| `ennui` | 41 | 10 | 31 | 3 (jauge d'air vide) | 28 | 1,32 | 3,15 s → 3,82 s |
| `flow` | 24 | 10 | 14 | 0 | 14 | 1,36 | 3,01 s → 3,56 s |

- **Ces vols rapportent** : 1,3 figure par vol posé, contre 0,2 pour un raccourci engagé.
- **Ils sont rares** : 0,43 et 0,23 par minute de course, presque tous dans l'espace (38 sur 41, 21 sur 24).
- **Ils durent plus qu'annoncé** : 18 vols sur 45 durent 1 s de plus. Les 3 morts sont des jauges d'air vides à 5,0 s, sur des vols annoncés à
  3,38 s, 3,45 s et 3,45 s ; aucun mort sur 29 vols annoncés à moins de 3,3 s.

## Ce que cela ne dit pas

- Pourquoi les vols subis et les retours de sous la route tuent (44 des 54 morts en vol) : rien n'est mesuré ici sur eux.
- Si le seuil de 3,3 s tient sur d'autres graines : il a été choisi en regardant celles-ci. Les pilotes « voltige » (`prediction-voltige.md`)
  sont donc jugés sur 48 graines neuves.
- Les joueurs n'ont pas de suivi : on ne sait pas lesquels de leurs vols sont voulus.

---

# Les pilotes « voltige » : un peu plus de figures, un palier de moins (30/11/2026, 6 h 23, session principale)

L'idée de Sacha en plus franc (`fabriquer-voltige.js`) : aux nuages et dans l'espace, dès que les yeux offrent une sortie propre, le bot sort
exprès, fait ses figures et revient se poser ; vol annoncé de 2,6 à 3,3 s ; repos de 3 s (`voltige-3`) ou de 8 s (`voltige-8`) après une pose.
La main est celle du témoin. Deux tours de 144 courses sans jeton, chacun sur 48 graines jamais jouées, le témoin rejoué sur les mêmes ; règle
de jugement de l'agent, inchangée ; paris rangés avant chaque tour (`prediction-voltige.md`, 5 h 06 ; `prediction-voltige-2.md`, 5 h 43).

| différence contre le témoin, intervalle à 99 % | figures payées par minute | palier moyen | verdict écrit d'avance |
|---|---|---|---|
| `voltige-3`, tour 1 (i = 48 à 95) | + 0,43 [− 0,02 ; + 0,88] | − 0,77 [− 1,88 ; + 0,33] | rien de net |
| `voltige-8`, tour 1 | + 0,34 [− 0,09 ; + 0,78] | − 0,54 [− 1,44 ; + 0,36] | rien de net |
| `voltige-3`, tour 2 (i = 96 à 143) | + 0,23 [− 0,08 ; + 0,53] | − 1,21 [− 2,27 ; − 0,15] | **coûte du palier** |
| `voltige-3-1fig`, tour 2 | + 0,38 [− 0,05 ; + 0,81] | − 1,08 [− 2,32 ; + 0,16] | rien de net |
| `voltige-3`, les 96 graines réunies (pour information, sans verdict) | + 0,33 [+ 0,07 ; + 0,59] | − 0,99 [− 1,73 ; − 0,25] | |

(`sorties/juger-neuves.txt`, `juger-neuves-2.txt`, `juger-neuves-96.txt`. Le témoin : 1,88 figure payée par minute et palier 7,05 sur ces 96 graines.)

- **Le bot fait bien ce que Sacha décrit, dans l'espace** : 1,3 sortie voulue par minute de course avec `voltige-3`, presque toutes dans
  l'espace (106 engagées sur 111 au tour 1), soit environ trois par minute d'espace ; 1,1 à 1,2 figure par vol posé.
- **Cela rapporte peu et coûte un palier.** Quatre mesures sur quatre vont dans le même sens : un tiers de figure payée de plus par minute
  (le témoin en fait 1,9, les joueurs 4,9), et un demi-palier à un palier de moins.
- **Le coût vient des jauges d'air vides.** 7 % de ces vols voulus finissent ainsi : 4 sur 68, 5 sur 49, 5 sur 62, 4 sur 61. Le vol dure 0,7 à
  0,8 s de plus qu'annoncé en médiane, 1 s de plus une fois sur trois ; la jauge se vide à 5,0 s.
- **Le seuil de 3,3 s n'a pas tenu** : choisi sur les 48 premières graines (0 mort sur 29 en dessous), il laisse 9 morts sur 117 sur des
  graines neuves. Un seuil lu après coup sur les mêmes courses ne vaut rien tant qu'il n'est pas rejoué ailleurs.
- **Une seule figure par sortie ne change rien** (`voltige-3-1fig`, `sorties/juger-1fig.txt`) : 4 morts sur 61 contre 5 sur 62 (p = 0,51, « pas
  montré »), même dépassement (0,84 s contre 0,79 s). Les vols à deux figures étaient plus longs parce qu'un vol qui s'allonge laisse le temps
  d'une seconde figure, pas l'inverse.
- **Mes paris.** Tour 1 : la dose de sorties (1,2 par minute pariée, 1,28), la perte de palier de `voltige-3` (− 0,7 parié, − 0,77), « rien de
  net » pour `voltige-8` : tenus ; « passe » pour `voltige-3` (50 %), + 0,8 figure payée (+ 0,43) : perdus. Tour 2 : « rien de net » pour
  `voltige-3-1fig` et « pas montré » pour la figure : tenus ; « rien de net » pour `voltige-3` (il coûte du palier), 3 % de morts avec une
  figure (7 %), un dépassement réduit à 0,45 s (0,84 s) : perdus.

**Ce que j'en conclus.** L'idée marche à l'œil (le bot sort exprès et fait ses figures) mais, telle que le bot vole aujourd'hui, elle le rend
moins fort. Ce qui manque n'est pas l'envie de sortir : c'est de revenir à l'heure. Le vol voulu qui revient sur la même route dure plus que
ce que les yeux annoncent, alors qu'un raccourci, lui, tient sa durée (2,43 s annoncées, 2,38 s vraies). La suite utile est de suivre ces vols
image par image pour voir où part la seconde perdue. Et les deux tiers de l'écart avec les joueurs restent dans la grotte, jade et le canyon,
où le bot n'a pas le droit de sortir.

---

# Pourquoi ils coupent moins : l'étude de l'agent (30/11/2026, commencée à 3 h 39)

(Agent sans écran, lancé par la session principale. Cette partie se complète au fil des comptes ; ce qui n'est pas encore écrit n'est pas encore mesuré.)

## En une minute

- **Où se fait l'écart des raccourcis** : pour deux tiers dans les trois maps où le cerveau n'a pas le droit de sortir (grotte, jade,
  canyon : 1,7 des 2,6 raccourcis par minute qui manquent) ; pour un tiers dans les maps permises, où le témoin coupe trois fois moins que les
  joueurs. Là, le filtre qui écarte le plus est le gain exigé (80 m), mais le témoin s'engage déjà presque chaque fois que tout passe.
- **Les figures** : 60 % du manque vient de ce que le bot vole moins, 40 % de ce qu'il en fait moins par vol.
- **L'audace coûte cher au bot** : par raccourci réussi, le témoin meurt 0,41 fois, les joueurs 0,05. Couper comme les joueurs, à son coût,
  lui ajouterait 0,8 mort par minute. Les joueurs choisissent mieux leur sortie (41 % de leurs tentatives coupent, 22 % chez le témoin).
- **Les sorties « pour le plaisir »** : les joueurs n'en font presque pas (7 vols sur 390). **La barre de flow** : le témoin ne la remplit
  jamais (0 % du temps pleine), elle fuit au sol et tombe à la pose.
- **Deux pilotes écrits** (`ennui`, `flow`) ; l'essai sur 6 graines montre qu'ils marchent, pas qu'ils sont meilleurs.

## Question 1 — où se fait l'écart

### Map par map (premier compte, aucune course rejouée)

Commande : `node ml/ecurie/etude/figures-et-raccourcis/q1-cartes.js` (texte complet : `sorties/q1-cartes.txt`).
Ici un raccourci est compté sur les vols reconstruits (`volsDe`) : les joueurs en font 3,4 par minute (164 en 48 min), un peu plus que les 3,1
du tableau du haut, qui vient d'un autre compteur (`mesures.js`). Les deux disent la même chose : quatre fois plus que le témoin.

| raccourcis par minute | nuages | ville | espace | grotte | jade | canyon |
|---|---|---|---|---|---|---|
| joueurs (48 min en tout) | 3,7 (26) | 4,3 (24) | 2,0 (22) | 5,1 (47) | 4,1 (36) | 1,5 (9) |
| témoin (99 min) | 2,0 (23) | 1,5 (20) | 0,3 (6) | 0,8 (18) | 0,3 (7) | 0,4 (2) |
| main machine (225 min) | 2,4 (74) | 2,9 (66) | 0,7 (28) | 0,2 (10) | 0,6 (32) | 0,3 (8) |

(entre parenthèses : le nombre de raccourcis.) Grotte, jade et canyon sont les trois maps où le cerveau n'a pas le droit de sortir exprès.

- **Les deux tiers de l'écart viennent des trois maps interdites.** Taux du bot remis au même mélange de maps que les joueurs : écart du témoin
  2,6 raccourcis par minute, dont 1,7 (63 %) dans grotte, jade et canyon et 1,0 (37 %) dans nuages, ville et espace. Main machine : 73 % / 27 %.
- **Dans les maps permises aussi, le témoin coupe trois fois moins** (1,05 contre 3,0 par minute) ; l'espace est le pire (0,3 contre 2,0).
- **Le bot meurt PLUS en vol que les joueurs tout en coupant moins** : 54 morts en vol en 99 min (0,55 par minute) contre 15 en 48 min (0,31).
  Une sortie par le bord intérieur d'un virage (le geste qui coupe ; on l'appelle « tentative » ci-dessous) tue le témoin 24 fois sur 239
  (10 %) et les joueurs 7 fois sur 195 (4 %) ; elle se termine en raccourci près d'une fois sur deux chez les joueurs (93 sur 195), une fois sur six chez le témoin (environ 42 sur 239).
- **Par palier** : les joueurs coupent sur 33 à 45 % de leurs vols à tous les paliers ; le témoin sur 17 % (paliers 1 à 8) puis 8 % (9 à 16).

### Les figures : le bot vole moins, et un peu moins par vol

Commande : `node ml/ecurie/etude/figures-et-raccourcis/q1-figures.js` (`sorties/q1-figures.txt`). On range les vols par durée et l'on
redonne au bot les vols des joueurs en gardant ses figures par vol.
- Témoin : 2,3 figures payées par minute contre 4,7. Avec les vols des joueurs, il en ferait 3,8 : **60 % de l'écart vient de ce qu'il vole
  moins** (surtout moins de vols de 1 à 3 s : 2,4 par minute contre 4,4), **40 % de ce qu'il en fait moins par vol** (vols de 2 à 3 s :
  0,57 figure payée par vol, 122 vols, contre 0,78 chez les joueurs, 120 vols).
- Main machine : tout l'écart vient de ce qu'elle vole moins (à vols égaux elle ferait 4,6 figures payées par minute).

### Les sorties « pour le plaisir » (l'idée (a) de Sacha)

Définition : un vol parti d'une route calme (hors des sections spéciales de la map, moins de 10° de virage sur 400 m), qui ne gagne pas 60 m
de piste, et qui porte au moins une figure.
- **Les joueurs n'en font presque pas** : 7 vols sur 390 (2 %, 0,15 par minute), 2,5 s, 23 m de haut, aucune mort (0 sur 7). Leurs vols
  partent des virages : ils coupent. Sur route calme, ils sortent par le bord 21 fois en 48 minutes (0,44 par minute).
- Le témoin : 2 sur 546 ; la main machine 2 sur 1103 ; `copie-15` aucun. Le bot sort par le bord d'une route calme 0,22 fois par minute
  (22 fois, 1 mort).
- L'idée (a) n'est donc pas une copie des joueurs : c'est un moyen de faire voler le bot plus souvent, ce qui est la première cause de son
  manque de figures. Les yeux le permettent : sur route calme dans les maps permises, une sortie qui se pose propre en 2 s ou plus s'offre
  8,3 fois par minute (pilote à journal, ci-dessous).

### L'entonnoir du raccourci (pilote à journal, 7 courses rejouées)

Le pilote à journal (`fabriquer-journal.js` → `pilotes/journal.js`) est le texte du témoin plus un carnet : à chaque décision au sol (toutes
les 0,1 s), il note quels filtres une sortie proposée par les yeux franchit. Il demande les sorties à chaque vue mais les cache au cerveau
quand le témoin ne les aurait pas demandées. **Vérifié : sur les 7 graines rejouées (6000000, 148, 592, 666, 740, 888, 1517), les empreintes
du jeu et des touches sont celles des courses enregistrées du témoin : 7 courses sur 7 identiques.** (L'empreinte des vues diffère, puisque
les yeux en disent plus ; le profil de la main est le même objet.) Les graines ont été choisies parmi les courses du témoin qui passent le
plus de temps aux nuages, en ville et dans l'espace : 12,4 min au sol dans les maps permises, 6,2 dans les maps interdites.
Commande : `node ml/ecurie/etude/figures-et-raccourcis/q1-entonnoir.js` (`sorties/q1-entonnoir.txt`).

Dans les maps permises, par minute de route (un « épisode » = une suite de décisions où la chose reste vraie ; les rayons des yeux
clignotent, les épisodes sont donc des majorants) :
- le cerveau regarde les sorties 82 % du temps (la route tourne au sens de `raccVirage` 82 % du temps : ce filtre-là n'écarte presque rien) ;
- dans un virage, une pose propre est proposée 35 fois par minute ; **tous les filtres passent 2,2 fois par minute ; le témoin s'engage 1,9
  fois par minute** (24 engagements en 12,4 min) : quand tout passe, il y va ;
- **le filtre qui écarte le plus est `raccGain` (80 m de gain exigés)** : seul en cause 31 fois par minute. Loin derrière : `raccChute` 2,9,
  `raccBord` 1,6, `raccTmax` 1,5, `raccAxe` 1,1, `raccJumeau` 0,5. Les yeux ne disent pas combien de ces sorties écartées gagnaient entre 60
  et 80 m (le seuil du jeu) : la plupart sont des sauts courts qui ne seraient pas des raccourcis.
- Dans les maps interdites, des sorties qui passent TOUS les filtres s'offrent 7,6 fois par minute : seul `raccCartes` les écarte. Mais le
  26/11 la grotte a tué 4 sorties voulues sur 4 alors que le rayon annonçait une pose (`ml/ecurie/pilote-voltige.js`, note de `raccCartes`).

### La barre de flow (l'idée (b))

Ce qui la remplit et la vide, d'après le code du jeu (`code/gameplay/sensations-flow.js`, `frenesie.js`, `frole-contrats.js`, lus sans y
toucher) : chaque geste ajoute des points (une figure posée en vol, une pose « arrachée », un raccourci, un drift, un frôlé, la vitesse
tenue…), moins efficaces à mesure que la barre monte et que la vitesse baisse ; 2,75 s après le dernier geste de style ou de risque, elle fuit
(2,4 à 3,2 points par seconde) ; au-dessus de la moitié elle brûle en plus en permanence ; elle ne bouge pas en vol ni nitro allumée ; une pose
de travers (plus de 55°) la remet à zéro. Pleine (100), elle « s'arme » et la frénésie part à la prochaine figure posée.
**Elle ne se recalcule pas depuis une partie** : les pièces, frôlés, drifts et la vitesse de croisière y manquent. Le pilote à journal la lit.
- Témoin (7 courses) : **barre pleine 0 % du temps**, jamais en frénésie. Niveaux 0 / 1 / 2 / 3 : 18 / 25 / 48 / 9 % du temps (maps permises).
- Ce qui la lui fait perdre : la fuite au sol (elle baisse pendant 118 s sur 12,4 min au sol, dont 15 s nitro allumée), et la pose : 12 chutes
  de plus de 20 points d'un coup, toutes au moment où la caisse repose sur la route (une mort ne compte pas ici), 16 niveaux perdus à la pose contre 10 au sol.

## Question 2 — ce que coûte l'audace au bot

Commande : `node ml/ecurie/etude/figures-et-raccourcis/q2-audace.js` (`sorties/q2-audace.txt`). Maps permises seulement (nuages, ville,
espace) ; une « tentative » = une sortie par le bord intérieur d'un virage.

| maps permises | joueurs (24 min) | témoin (47 min) | main machine (91 min) |
|---|---|---|---|
| tentatives qui coupent | 40 sur 98 (41 %, IC 95 % 32–51) | 29 sur 134 (22 %, 16–29) | 107 sur 316 (34 %, 29–39) |
| tentatives qui tuent | 2 sur 98 (2 %, 1–7) | 12 sur 134 (9 %, 5–15) | 14 sur 316 (4 %, 3–7) |
| morts par raccourci réussi | 0,05 | 0,41 | 0,13 |
| morts en vol (toutes) dont jauge d'air vide | 6, dont 2 | 24, dont 9 | 34, dont 9 |

(IC 95 % : l'intervalle où le vrai taux a 95 chances sur 100 de se trouver, méthode de Wilson.)
- **Si le témoin coupait aussi souvent que les joueurs dans les maps permises** (+2,0 raccourcis par minute) **à son coût actuel, il
  mourrait 0,8 fois de plus par minute de map permise** : il y meurt déjà 0,5 fois par minute en vol. Copier la fréquence des joueurs sans
  leur réussite doublerait au moins ses morts en vol. Au coût des joueurs, ce serait +0,1 par minute.
- La main machine (aucun délai) meurt trois fois moins par raccourci que le témoin (0,13 contre 0,41) : une partie du coût vient de la main
  humaine du bot, pas du cerveau.
- **Choisir mieux ou se rattraper mieux ?** Les joueurs coupent sur 41 % de leurs tentatives contre 22 % : ils choisissent mieux leur sortie
  (les intervalles ne se touchent presque pas). Parmi les tentatives qui ne coupent pas, ils meurent 2 fois sur 58 (1–12 %), le témoin 12 fois
  sur 105 (7–19 %) : les intervalles se recouvrent, **14 parties ne permettent pas de dire qu'ils se rattrapent mieux**. Le témoin meurt
  souvent jauge d'air vide (9 de ses 24 morts en vol, contre 2 sur 6) : il s'engage dans des vols trop longs pour sa jauge ; ce point est un
  indice, pas une preuve (6 morts chez les joueurs).

## Question 3 — deux pilotes, une règle chacun

Choix (raisons détaillées dans `prediction.md`, écrit à 3 h 54 avant toute course) : rouvrir une map interdite est écarté (la grotte tue les
sorties voulues, le rayon des yeux y est faux) ; desserrer un filtre de raccourci rapporte peu (le témoin s'engage déjà presque chaque fois
que tout passe, et on ne sait pas combien des sorties écartées par `raccGain` seraient des raccourcis) ; le manque de figures vient d'abord
de ce que le bot vole moins. Les deux pilotes ajoutent donc des vols voulus, sans gain de piste exigé, de 2,6 à 3,6 s, aux nuages et dans
l'espace seulement :
- **`ennui`** (idée (a)) : sur une route où le témoin ne regarde pas les sorties (ni virage, ni tronçon offert) ;
- **`flow`** (idée (b)) : quand la barre de flow baisse au sol (niveau 0 à 2, nitro éteinte), virage ou non.

`fabriquer-regles.js` les écrit dans une copie du texte du témoin (bloc `regle-ajout.txt`) ; **le profil de la main lu par
`piloter.charger` est le même objet que celui du témoin (empreinte bb745b50cdb1 des deux côtés)**, aucune ligne du témoin n'est retirée
(`sorties/fabriquer-regles.txt`). Rien n'est touché dans la main ni dans `ml/bot/`.

### L'essai de bon fonctionnement (12 courses, graines i = 0 à 5) — six graines ne prouvent rien

Commandes : `node ml/ecurie/etude/figures-et-raccourcis/juger.js` (`sorties/juger.txt`) et `essai-detail.js` (`sorties/essai-detail.txt`).

| 6 graines, moyenne par course | témoin | `ennui` | `flow` |
|---|---|---|---|
| raccourcis par minute | 0,25 | 0,18 (diff. −0,06, IC 99 % −1,09 ; +0,96) | 0,37 (+0,13 ; −1,02 ; +1,28) |
| figures payées par minute | 1,15 | 1,06 (−0,09 ; −1,24 ; +1,05) | 1,84 (+0,69 ; −1,09 ; +2,46) |
| palier | 6,2 | 4,3 (−1,8 ; −5,5 ; +1,8) | 7,2 (+1,0 ; −1,8 ; +3,8) |
| morts en vol par minute | 1,23 | 1,89 (+0,66 ; −1,65 ; +2,98) | 1,20 (−0,03 ; −0,33 ; +0,27) |
| verdict de `juger.js` | | rien de net | rien de net |

- Les deux pilotes tournent sans erreur. Ce qui marche : **la règle agit** (3 courses sur 6 changent avec `ennui`, 2 sur 6 avec `flow` ;
  les autres sont au bit près celles du témoin : course trop courte ou conditions jamais réunies).
- `ennui` : ses 3 courses changées sont **plus courtes** que celles du témoin (14 s contre 83, 110 contre 193, 119 contre 206). Sur 6000000,
  dès le début dans l'espace, un vol de 5 s finit jauge d'air vide alors que la règle ne vise que des vols de 3,6 s au plus : à regarder
  avant de juger.
- `flow` : ses 2 courses changées sont **plus longues** (167 s contre 83, 247 contre 206), avec plus de figures payées (9 contre 2, 18
  contre 7) et un palier plus haut (9 contre 5, 12 contre 10).
- **Ce ne sont que 6 graines, dont 3 ou 4 identiques au témoin : aucune conclusion.** Le verdict se fera sur les 48 graines par la session
  principale, sans jeton : `node ml/ecurie/etude/figures-et-raccourcis/lancer.js flow <les 48 graines>` (de même pour `ennui`), puis
  `juger.js`, qui applique `prediction.md` tel quel.

## Ce que cela ne dit pas

- 14 parties de joueurs (48 minutes) : leurs taux par map reposent sur 9 à 47 raccourcis, leurs morts en vol sur 15 cas.
- Le journal des décisions couvre 7 courses choisies parmi les plus longues dans les maps permises : ce n'est pas un tirage au hasard.
  Ses « épisodes » comptent les clignotements des rayons des yeux : ce sont des majorants, pas des sorties distinctes.
- On ne sait pas relier un engagement du bot au vol qui suit dans une partie enregistrée : les « tentatives » (sorties par le bord
  intérieur d'un virage) mélangent sorties voulues et sorties subies, chez le bot comme chez les joueurs.
- La barre de flow des joueurs n'est pas connue (elle n'est pas dans leurs parties).
- L'essai de la question 3 ne juge rien : 6 graines.
- Courses jouées par cette étude : 19 en tout (7 du pilote à journal, 12 de l'essai), trois à la fois au plus ; aucune autre.
