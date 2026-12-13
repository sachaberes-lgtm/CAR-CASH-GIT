# Que vaut c0025 dans une vraie situation de palier moteur 30 ? (28/11/2026)

> **Relu le 28/11/2026 par un relecteur adverse** (`relecture.md`, recompte dans `relecteur/`). Tous les chiffres de temps tenu, de morts et
> d'intervalles ont été refaits à partir des sorties brutes et tombent juste. Ont été corrigés ou nuancés ci-dessous (marqués « relecture ») :
> le témoin ne contrôle qu'un petit saut de palier (de 2-5 à 7), pas le grand saut vers 30 ; la caisse entre au palier 30 à 20-47 % de la
> vitesse pour laquelle la route est dessinée, donc « 5 fois plus dur » vaut pour CETTE entrée, pas pour un vrai palier 30 ; une phrase de
> comptage fausse (« 20 courses » du témoin) ; deux états oubliés de la liste fermée (élan accumulé et FLOW, réserve de nitro des passages en vol).

## En une minute

- **La question.** Sacha veut « des pilotes experts qui ne peuvent pas perdre du tout au palier moteur 30 ». Aucune course n'arrive au palier 30 :
  personne n'avait mesuré ce que vaut le pilote de référence, c0025, à ce palier.
- **L'épreuve.** La course part normalement. Au premier portail, l'instrument donne à la caisse le moteur du palier voulu ; le jeu bâtit alors la
  route suivante pour ce palier. On compte le temps tenu sur cette route et les suivantes, sans seconde chance.
- **Le témoin passe.** Le même instrument, au palier 7 (le niveau naturel de c0025), rend une vie moyenne de **72 s** (10 courses ; intervalle 39 à
  150 s). Au naturel, c0025 vit environ 65 s après avoir atteint le palier 7 (52 à 82 s). Les 10 courses du témoin arrivées au portail sont
  toutes valides (les 23 autres courses imposées aussi). *(relecture : c'était écrit « 20 courses ». Le témoin ne fait passer la caisse que du
  palier 2-5 au palier 7 : il contrôle le comptage, pas ce que fait un saut jusqu'au palier 30. Il ne voit qu'un écart de 3 ou 4, pas de 2.)*
- **Le résultat.** Au palier 30, c0025 tient **14,6 s en moyenne** (10 courses, 10 morts ; intervalle 8 à 30 s), **6,5 s en médiane**. 6 courses
  sur 10 finissent en moins de 8 s ; la plus longue dure 52 s ; aucune n'atteint une minute. Sur les mêmes graines, il tient moins longtemps qu'au
  palier 7 dans 9 cas sur 10. *(relecture : il entre dans la route du palier 30 à 80-207 m/s, alors que le jeu la dessine pour environ 440 m/s ;
  il meurt pendant qu'il accélère. C'est le palier 30 « pris en route », pas un palier 30 installé.)*
- **Ce que cela veut dire.** c0025 n'est pas un expert du palier 30, et de très loin : « ne pas perdre » pendant 15 minutes demande une vie moyenne
  de l'ordre de 5 heures ; il en est à 15 secondes.
- **Peu de courses, intervalles larges.** 40 courses en tout, 10 par bras au mieux. Les ordres de grandeur sont solides, les décimales non.

## 1. Ce que dit le code du jeu

Tout est lu dans `code/`, version `cashcar-v1627`. « Palier N » = `engTier` égal à N − 1 : l'indice commence à 0.

### 1.1 Le moteur et le palier

| fait | où |
|---|---|
| Les 30 moteurs : nom, seuil de pièces (`coins`), poussée (`push`, 1,00 à 4,20), réserve de nitro (`res`, 2,00 à 3,60) | `code/gameplay/pickups-fruits.js:557` |
| `engTier` et `coinsGot` (les pièces de la course) | `code/economie/achat-carte-moteur.js:231` |
| Le palier ne monte qu'ici : `addCoins` ajoute les pièces, cherche le palier, et s'il monte lance l'annonce et la scène du nouveau moteur | `code/economie/achat-carte-moteur.js:236` |
| Une partie neuve remet `engTier` et `coinsGot` à 0 | `code/gameplay/seconde-chance.js:474` |
| La seconde chance retire un palier | `code/gameplay/seconde-chance.js:188` |

### 1.2 Ce qui dépend du palier

**Lu en continu, à chaque image** (changer `engTier` change donc tout cela à l'instant) :

| quoi | où |
|---|---|
| Vitesse de pointe du moteur et accélération (`maxSp`, `acc9`) | `code/moteur/boucle-1.js:182` |
| Surmultipliée : + 3,5 % par palier au-dessus du 9e, plafonnée à + 50 % | `code/gameplay/camera.js:317` |
| Poussée de la nitro, au sol et en vol | `code/moteur/boucle-2-conduite.js:45`, `code/moteur/boucle-3-physique.js:322` |
| Taille de la réserve de nitro | `code/moteur/boucle-1.js:199`, `code/gameplay/frole-contrats.js:178` |
| Valeur des pièces en argent | `code/economie/eco-vague3.js:38` |
| Capacités : billets (palier 13), aimant à pièces (16), comète (28) | `code/gameplay/pickups-fruits.js:592`, `code/gameplay/ramassage.js:102` |

**Lu une seule fois, quand une route est bâtie** :

| quoi | où |
|---|---|
| L'échelle des virages `lvPiste()` : 1 à 4,4, calculée pour le palier + 2 | `code/gameplay/camera.js:321` |
| La vitesse et le rayon de conception (`vPalier`, `rayonPalier`), lus par les générateurs de chaque map | `code/gameplay/camera.js:296` |
| La durée visée de la route : 45 s au palier 1, 20 s au palier 26 et après ; d'où sa longueur | `code/gameplay/route-sans-haut.js:165` |
| L'écart entre les motifs de pièces (plus long quand le moteur pousse plus) | `code/gameplay/pouvoirs-grisants.js:443` |
| Des règles propres à une map (canyon, ville : pas de vrille au palier 10 et plus, Jade, glacier) | `code/maps/canyon-v3.js:33`, `code/maps/ville-entree.js:509`, `code/maps/jade-alleluia.js:90` |

**Ce qui grandit avec autre chose que le palier** : le nombre de portails franchis (`runStats.zones`, + 1 à chaque portail,
`code/gameplay/portail-passage.js:92`). Il règle la densité des pièces (`rich`, de 0,88 à 3,4, au plafond au 5e portail,
`code/gameplay/pouvoirs-grisants.js:489`) et la nuit à partir du 3e portail (`code/rendu/traces-pneus.js:119`). La largeur de la route ne change plus (56 m).

**Non lu** : la taille des obstacles de chaque map (pics, roches, tours, parois) et si elle suit le palier. La frénésie : aucune lecture de
`engTier` trouvée dans ses fichiers.

### 1.3 Quand une route est-elle bâtie ?

Au portail. `portailPasse` compte le portail, puis `newTrack` choisit la map et bâtit la piste avec le `engTier` de cet instant
(`code/gameplay/portail-passage.js:71`, `code/rendu/traces-pneus.js:96` à `112`). Le jeu note lui-même le palier de construction dans
`DUREE_NOTE[zone].eng` (`code/gameplay/route-sans-haut.js:169`).

Dans le simulateur, la route d'avance est coupée (`?prebati=0`). Dans le vrai jeu, elle est bâtie d'avance mais refusée si le palier a changé
entre-temps (`code/moteur/piste-prebati.js:409`).

**Donc : si on impose le palier 30 à l'instant t, la route en cours reste celle d'un petit palier ; la première « route de palier 30 » est celle
d'après le portail suivant.**

### 1.4 `TEST_PAL` et `dbgTremble`

| | `TEST_PAL` (le code « test ») | `window.dbgTremble({tier})` |
|---|---|---|
| où | `code/economie/aura-banque-contrats.js:85` à `89`, appelé par `code/moteur/boucle-6-hud.js:335` | `code/moteur/banc-tremble.js:14` |
| ce qu'il pose | les pièces manquantes par `addCoins`, dès que la caisse roule : le palier monte par le chemin normal (annonce, scène, record) | `engTier` et `coinsGot`, directement, sans annonce |
| l'indice | `ENGINE_TIERS[TEST_PAL.n]` : `n:15` donne le **palier 16** ; le palier 30 s'écrit `n:29` | `tier:29` = palier 30 (vérifié : le jeu relit `engTier` 29 et 4 385 pièces) |
| ce qu'il ne pose pas | la route (celle du départ, bâtie au palier 1), le nombre de portails, la vitesse (la caisse accélère) | la même chose |

### 1.5 La liste fermée : « être dans la situation d'un vrai palier 30 »

| n° | état | ce qu'on lit dans le jeu | dans l'épreuve |
|---|---|---|---|
| 1 | le moteur est celui du palier 30 | `engTier` = 29 | imposé, relu toutes les 2 s |
| 2 | les pièces de la course valent au moins le seuil | `coinsGot` ≥ 4 385 | imposé, relu |
| 3 | la route en cours a été bâtie pour ce palier | `DUREE_NOTE[zone].eng` = 29 | bâtie par le jeu, relu à chaque route |
| 4 | ses virages sont à l'échelle du palier | la courbure mesurée sur la piste | mesurée à chaque route |
| 5 | sa longueur vise 20 s | `DUREE_NOTE[zone].d` = 20 | lu |
| 6 | la vitesse de pointe est celle du moteur | `maxSp` (159,6 m/s) ; la vitesse de la caisse | lu toutes les 2 s |
| 7 | la réserve de nitro est celle du moteur | 3,6 | lu |
| 8 | la caisse roule déjà à la vitesse du palier | la vitesse à l'entrée | **non : elle roule à 96 à 165 m/s quand le palier est posé, puis accélère** |
| 9 | les pièces sont à leur densité de fin de partie | `runStats.zones` ≥ 5 | **non dans le bras principal (zone 1) ; oui dans le bras « zone 5 », 3 courses** |
| 10 | *(relecture)* l'élan accumulé (`momT`, `momF`) et le niveau de FLOW (`FLOW.lv`, qui relève le plafond et l'accélération) | `code/moteur/boucle-2-conduite.js:37` à `42` | **non : ceux de la course à l'instant du portail (FLOW 0 à 2 lu)** |
| 11 | *(relecture)* la réserve de nitro pleine au plein du moteur (le portail la remplit à `nitroCap()`) | `code/gameplay/portail-passage.js:94` | **oui si l'imposition précède le portail ; non dans les 4 courses « tardives » sur 10 (portail passé en vol avant l'imposition : plein à l'ancien moteur, ≈ 2,1)** |

*(relecture)* Le chiffre qui manque au n° 8 : le jeu dessine la route du palier 30 pour une vitesse réelle de `vPalier × élan` = 438,9 × 1 ≈ **440 m/s**
(`code/gameplay/camera.js:296`, `code/gameplay/route-sans-haut.js:100`). La caisse y entre à 80 à 207 m/s (18 à 47 % de cette vitesse) ; au palier 7
imposé la route vise ≈ 178 m/s et la caisse entre à 80 à 139 m/s (45 à 78 %). Le décalage existe aux deux paliers, il est bien plus grand au palier 30.

## 2. Le simulateur

- **Une course depuis un script neuf** : la recette de `ml/evolution/enfant.js`, sans rien y écrire : `ouvrir({regime:'allege'})`, `charger` (le
  texte du pilote), `envelopper`, `optionsCourse({tmax})`, `course(J, C, graine, options)`, `resultatCompact` (`ml/bot/piloter.js:209`).
- **Exécuter du code dans le jeu** : `J.ev('…')` évalue un texte dans la fonction du jeu (`ml/reel/jeu-reel.js:158` ; l'étude disait `:145`).
  Pendant la course : l'option `image` de `course` appelle une fonction de l'hôte après chaque image (`ml/bot/piloter.js:281`).
- **Ce que la course rend** : palier, pièces, survie, cause de chaque mort, cartes vues, trois empreintes (course, vues, touches).
- **Refuser la seconde chance** : le profil de la main, une fois chargé, est un objet du processus ; `chance.prend = 0` le fait refuser
  (`ml/bot/doigts.js:494`). Le texte du pilote n'est pas touché.
- **Le coût** : 0,36 à 0,49 s de calcul par seconde de jeu avant l'imposition. Après, il monte : 0,7 s aux paliers 7 et 15, 2,0 s au palier 30,
  4,3 s au palier 22 (médianes sur des courses courtes). **Mesure bruitée** : une autre étude tournait sur le Xeon en même temps.
- **c0025, deux textes.** Le banc joue `ml/evolution/banc/etat/pilotes/6d76492dc893.js` (c0025 tel que la sélection l'écrit), pas
  `ml/ecurie/pilote-voltige.js`. Sur la graine 6000000 les deux donnent la même course (mêmes trois empreintes). L'épreuve joue le texte du banc.

## 3. L'instrument, en mots simples

`epreuve.js` joue une course de c0025 sur une graine.

1. La course part comme toutes les autres. Rien n'est touché.
2. Une demi-seconde avant le premier portail (ou à l'image qui suit le portail si la caisse le franchit en vol : 4 courses sur 10), l'instrument
   appelle le crochet du jeu `dbgTremble({tier:N-1})`. C'est sa **seule écriture**.
3. Le portail bâtit la route suivante. Le jeu la bâtit pour le palier N, puisque c'est le palier de la caisse à cet instant.
4. Le **temps tenu** va de l'entrée dans cette route à la mort (300 s au plus ; aucune course n'y est arrivée). La seconde chance est refusée.
5. Toutes les 2 s, l'instrument lit dans le jeu et écrit au journal : palier, pièces, vitesse, vitesse de pointe du moteur, nitro, zone, carte,
   palier de construction de la route. À chaque route neuve, il mesure sur la piste le rayon des virages. À la mort, il garde les 3 dernières secondes.

**Pourquoi au premier portail.** Avant l'imposition, la course est la même dans tous les bras : une graine donne la même arrivée au portail pour
les paliers 7, 15, 22 et 30. Et c'est sur la 2e route que c0025 atteint naturellement le palier 7.

**Ce que le palier imposé ne fige pas.** La caisse continue de ramasser des pièces : un palier 7 imposé monte ensuite tout seul (jusqu'à 14 dans
une course). Au palier 30 rien ne monte : c'est le dernier.

**Lire ne change rien** : sur la graine 6000000, la course avec la sonde et la course sans sonde ont les mêmes trois empreintes.

## 4. Le témoin

Écrit à l'avance dans `prediction.md` : le palier 7 imposé doit rendre une vie moyenne entre 26 et 162 s (la référence naturelle, 65 s, divisée
ou multipliée par 2,5), et les courses arrivées au portail doivent être valides, à une près.

**La référence naturelle** vient de 154 courses de c0025 dans le banc des gènes (`reference-banc-temoin.jsonl`). Le banc ne garde que la fin des
courses : la vie restante après le palier 7 est encadrée, pas mesurée (52 à 82 s selon l'estimation, `reference-naturelle.json`).

| | palier 7 imposé | palier 7 naturel (banc) |
|---|---|---|
| courses | 10 valides sur 10 arrivées au portail (13 lancées, 3 mortes avant) | 72 qui atteignent le palier 7, sur 154 |
| vie moyenne après le palier 7 | **72,0 s** (intervalle à 95 % : 39 à 150 s) | **environ 65 s** (52 à 82 s) |
| médiane | 59 s | 44 à 69 s selon l'estimation |
| paliers gagnés ensuite : 0 / 1 / 2 / 3 / 4 / 5 et plus | 3 / 0 / 2 / 1 / 2 / 2 | 18 / 10 / 14 / 8 / 8 / 14 |
| causes | roche 4, air 3, vide 2, paroi 1 | tour 33, roche 30, paroi 26, air 25, vide 23, pic 12… |

**Le témoin passe** : 72 s est dans la plage, rapport 1,11 à la référence, aucune course invalide.

**Ce que ce témoin vaut.** Il sait voir une erreur grossière : un instrument qui tuerait 4 fois plus vite n'aurait passé que 4 fois sur 100, un
instrument qui ferait vivre 4 fois plus longtemps 11 fois sur 100 (`puissance.js`). Il **ne sait pas voir** un écart de 2. Il ne prouve donc pas
que le palier 30 imposé est juste à 2 près ; il montre que l'instrument ne casse pas grossièrement la course **quand le saut de palier est petit**.

*(relecture)* **Ce que le témoin ne contrôle pas.** Au premier portail la caisse est naturellement au palier 2 à 5 (`engTier` 1 à 4 lu avant
l'imposition) : le témoin la fait monter de 2 à 5 paliers (moteur + 15 à 35 %). Le bras du palier 30 la fait monter de 25 à 28 paliers (moteur × 5,
route dessinée pour 440 m/s). Ce qu'un grand saut ajoute (la caisse lente sur une route très rapide, l'accélération brutale) n'est jamais passé
par le témoin.

*(relecture)* **Contre-épreuve sur les mêmes graines** (5 courses naturelles rejouées par le relecteur, sonde posée, seconde chance refusée,
graines 6000082 à 6000246). Sur les 3 qui atteignent le palier 7 d'elles-mêmes, la vie après le palier 7 vaut 125,2 ; 35,3 ; 108,8 s
(moyenne 89,8 s) ; le palier 7 imposé sur les mêmes graines : 145,6 ; 13,1 ; 97,3 s (moyenne 85,3 s). Cela va dans le sens du témoin. Mais à partir
du même portail, la course naturelle (route bâtie au palier 3 à 5) vit plus longtemps que le palier 7 imposé sur les 5 graines (99,9 s contre
53,6 s en moyenne ; dans la grotte de la graine 6000123 : 47,9 s contre 5,2 s). Même un petit saut de palier raccourcit déjà la vie.

## 5. Le résultat

### 5.1 La route est bien une route de palier 30

Lu dans le jeu, sur les 10 courses du palier 30 :

| | palier 7 imposé | palier 30 imposé |
|---|---|---|
| palier de construction de la route (`DUREE_NOTE.eng` + 1) | 7, dix fois sur dix | 30, dix fois sur dix |
| palier le plus bas relu pendant l'épreuve | 7 | 30 |
| durée visée par le jeu pour la route | 39 s | 20 s |
| longueur de la route (médiane) | 10 200 m | 13 400 m |
| rayon des virages serrés (9e décile de la courbure de côté, médiane) | 190 m | 524 m |
| vitesse de pointe du moteur lue | 36,0 m/s | 159,6 m/s |
| réserve de nitro lue | 2,19 | 3,6 |

Sur chaque graine la carte est la même dans les deux bras (10 sur 10). Le rayon des virages est 1,9 à 4,5 fois plus grand au palier 30, **2,5 fois
en médiane** (prédit : 2 à 4,5).

### 5.2 Le temps tenu

| bras | courses valides | morts | vie moyenne | intervalle à 95 % | médiane | la plus courte | la plus longue |
|---|---|---|---|---|---|---|---|
| palier 7 imposé (témoin) | 10 | 10 | 72,0 s | 39 à 150 s | 59,1 s | 5,2 s | 159,7 s |
| palier 15 imposé | 5 | 5 | 29,7 s | 13 à 91 s | 10,5 s | 5,2 s | 79,7 s |
| palier 22 imposé | 5 | 5 | 23,3 s | 10 à 72 s | 11,8 s | 4,9 s | 57,3 s |
| **palier 30 imposé** | **10** | **10** | **14,6 s** | **8 à 30 s** | **6,5 s** | **3,4 s** | **51,9 s** |
| palier 30, zone 5 imposée | 3 | 3 | 12,6 s | 4 à 61 s | 5,2 s | 3,8 s | 28,7 s |

La vie moyenne est le temps tenu total divisé par le nombre de morts. L'intervalle suppose un risque constant : c'est une approximation.

- **Graine par graine** (les 10 mêmes) : le palier 30 tient moins longtemps que le palier 7 dans **9 cas sur 10**. Le rapport des vies moyennes est
  de 4,9 (intervalle approximatif : 2 à 12 ; *relecture : bootstrap apparié sur les graines, 2,6 à 9,9*).
- *(relecture)* Intervalles bootstrap des vies moyennes (plus étroits que ceux de Poisson, et moins sûrs avec 10 courses) : palier 7 : 35 à 111 s ;
  palier 30 : 6 à 25 s. En morts par minute : 0,83 au palier 7 (0,40 à 1,53), 4,1 au palier 30 (1,96 à 7,53).
- **La pente**, sur les 5 mêmes graines : 53,6 s au palier 7, 29,7 s au palier 15, 23,3 s au palier 22, 9,5 s au palier 30. Cela baisse à chaque
  marche ; avec 5 courses par marche, seuls les deux bouts se distinguent sûrement.
- **Une course à part** : pendant la mise au point, avant la prédiction, un palier 15 imposé sur la graine 6000041 a tenu 74,1 s. Elle n'est pas
  dans le tableau.
- **La zone 5** (pièces à leur densité de fin de partie) : 3 courses, 12,6 s. Pas de différence visible avec la zone 1, et 3 courses ne peuvent pas
  en montrer une petite.

### 5.3 Comment il meurt

| cause | palier 7 imposé | palier 30 imposé |
|---|---|---|
| roche | 4 | 4 |
| air (trop longtemps en vol) | 3 | 4 |
| vide | 2 | 1 |
| paroi | 1 | 1 |

Les causes sont les mêmes ; c'est le délai qui change. Le journal des 3 dernières secondes (`morts.js`) montre le même enchaînement aux deux
paliers : la caisse sort par le bord de la route, vole, et ne revient pas. Dans 9 courses sur 10 au moins elle est en vol juste avant la mort, aux deux
paliers. Au palier 30, le journal (une lecture toutes les 2 s) la montre en vol dans les 6 premières secondes dans 9 courses sur 10.

**Il meurt pendant que la caisse accélère.** Elle roule à 96 à 165 m/s quand le palier est posé, entre dans la route à 80 à 207 m/s, puis monte en
quelques secondes (400 à 500 m/s au sol dans 4 courses). La vitesse au sol
médiane lue au palier 30 est de 263 m/s (144 au palier 7). Aucune course ne montre c0025 tenant une vitesse de croisière de palier 30 sur la route.
*(relecture : la route est dessinée pour ≈ 440 m/s au palier 30. En ne gardant que les lectures toutes les 2 s au sol, le relecteur trouve 271 m/s
et 147 m/s : même ordre, la différence vient de l'échantillon de lectures retenu.)*

Les trois grottes tuent en 4,5 à 5,5 s au palier 30 ; deux des trois tuaient déjà en 5 à 7 s au palier 7.

### 5.4 La prédiction, relue

| prédit | observé |
|---|---|
| vie moyenne entre 10 et 60 s, « je penche pour 25 s » | 14,6 s : dans la plage, plus court que mon penchant |
| au mieux une course sur dix en vie à 300 s | aucune |
| rayon des virages 2 à 4,5 fois plus grand | 2,5 fois |
| vitesse au sol de 400 à 800 m/s | **faux** : 263 m/s en médiane ; il meurt avant d'y arriver |
| plus de morts en vol qu'au palier 7 | **non confirmé** : 5 sur 10 (air, vide) aux deux paliers |

## 6. Ce que cela veut dire pour « des experts qui ne perdent pas au palier 30 »

- **c0025 n'est pas cet expert.** Une vie moyenne de 14,6 s, c'est 98 % de risque de mourir dans la minute (86 % avec la borne haute de 30 s).
  Le témoin au palier 7 : 57 %.
- **L'écart est de trois ordres de grandeur.** L'étude de l'échelle de bots demande 0,34 % de risque par minute pour tenir 15 minutes dans 95 % des
  courses : une vie moyenne d'environ 17 600 s (4,9 h). c0025 en est à 14,6 s : **1 200 fois trop court** (580 fois avec la borne haute).
- **Dans cette épreuve, le palier 30 est plus dur pour lui que le palier 7 imposé** : il tient environ 5 fois moins sur ces graines (bootstrap
  apparié : 2,6 à 9,9). *(relecture : c'était « plus dur que son niveau naturel, d'un facteur 5 ». Il entre lent sur une route dessinée pour
  440 m/s et meurt en accélérant : on ne sait pas quelle part du facteur 5 vient de cette entrée, ni si un palier 30 installé serait plus dur ou
  plus facile.)* La crainte de l'étude (§ 3.4 : ce qui ne grandit pas avec la vitesse devient ingérable) va dans le sens de la mesure, sans la
  prouver. L'épreuve ne dit pas laquelle de ses limites casse : les yeux, la main, ou la règle de conduite.
- *(relecture)* **Ce qui tient quoi qu'il en soit** : même si l'instrument se trompait d'un facteur 10, c0025 resterait plus de cent fois
  trop loin de « ne pas perdre ». Cette conclusion-là ne dépend pas des défauts de l'instrument.
- **Ce n'est pas « mort à tous les coups en 5 s »** : 2 courses sur 10 tiennent plus de 30 s. Il roule un peu au palier 30.
- **L'épreuve peut refuser un candidat, pas l'admettre.** Dix courses de 300 s sans mort ne prouveraient qu'un risque sous 6 % par minute environ,
  18 fois plus que les 0,34 % demandés.

## 7. Ce que cela ne dit pas

- **Pas ce que vaut c0025 lancé à pleine vitesse de palier 30.** La caisse entre lente et accélère ; un joueur arrivé au palier 30 par ses pièces
  roule déjà vite. Si c'est plus dur ou non : non mesuré.
- **Pas ce qui se passe au-delà des premières secondes ni sur les routes suivantes.** 9 courses sur 10 meurent sur la première route ; 1 voit
  une deuxième route.
- **Pas la densité de pièces de fin de partie**, sauf 3 courses.
- **Pas un vrai palier 30 atteint par le jeu.** L'argent, le flow, la musique, les records et la nuit sont ceux d'une partie de 50 à 80 s. Aucun
  de ces états ne m'a paru changer la conduite, mais je ne l'ai pas prouvé.
- **Pas un vrai navigateur ni un vrai joueur.** Tout est joué dans le simulateur sans écran, en régime allégé, route d'avance coupée.
- **Pas si le jeu permet zéro mort au palier 30.** Seul c0025 est mesuré. Qu'un autre pilote, ou un humain, y tienne : non mesuré.
- **Pas une mesure fine.** Le témoin ne voit pas un écart de 2 ; les intervalles vont du simple au triple ou plus ; la référence naturelle est
  encadrée (52 à 82 s), pas mesurée.
- **Pas les paliers intermédiaires avec sûreté** : 5 courses chacun.
- **Rien sur la taille des obstacles avec le palier** : non lue dans le code.
- **Le coût en calcul à haute vitesse** : mesuré sous charge, donc indicatif.

## 8. Le budget et les fichiers

40 courses lancées, une à la fois, 51 minutes de calcul en tout : 4 de mise au point, 13 au palier 7 (10 valides), 10 au palier 30, 3 au palier 30
en zone 5, 5 au palier 22, 5 au palier 15. Graines 6000000 + 41 × i, i = 0 à 14. Aucun commit ; rien n'est écrit hors de ce dossier.

| fichier | ce que c'est |
|---|---|
| `prediction.md` | la prédiction, écrite après les 4 courses de mise au point et avant les 36 autres (non commitée : la consigne l'interdit) |
| `epreuve.js` | l'instrument : une course, une ligne JSON avec son journal |
| `jouer.js` | le lanceur, une course à la fois ; `sorties/courses-lancees.log` est le compte du budget |
| `analyser.js` | les tableaux ; écrit `resultats.json` ; sa sortie est dans `sorties/analyse.txt` |
| `morts.js`, `voir.js` | la montée en vitesse et les 3 dernières secondes de chaque course ; une course en détail |
| `reference-naturelle.js`, `reference-naturelle.json`, `reference-banc-temoin.jsonl` | la référence naturelle du témoin et sa copie figée du banc |
| `puissance.js` | ce que le témoin sait voir |
| `sorties/` | une sortie par course (`epreuve-impose-<palier>-<graine>.json`), les 4 de mise au point, les journaux des lots |

Rejouer une course : `node ml/ecurie/etude/experts-palier-30/epreuve.js --graine 6000082 --palier 30` (depuis la racine du dépôt).

## 9. Chaque affirmation chiffrée, une par ligne (pour le relecteur)

1. Le palier N correspond à `engTier` = N − 1 ; le palier 30 est `engTier` 29, seuil 4 385 pièces.
2. `TEST_PAL.n` = 15 désigne `ENGINE_TIERS[15]`, soit le palier 16.
3. Poussée du palier 30 : 4,20 ; du palier 7 : 1,42. Surmultipliée : 1,5 au palier 30, 1 au palier 7.
4. Vitesse de pointe du moteur lue dans le jeu : 159,6 m/s au palier 30, 36,0 m/s au palier 7.
5. Réserve de nitro lue : 3,6 au palier 30.
6. Durée visée d'une route : 39 s bâtie au palier 7, 20 s bâtie au palier 30.
7. Densité des pièces `rich` = 0,88 + 0,52 × portails franchis, plafonnée à 3,4 (atteint au 5e portail).
8. Graine 6000000, c0025 naturel : palier 5, 277 pièces, 83,1 s, mort « air », empreinte `111f508c32c9`, identique pour les deux textes du pilote et avec la sonde.
9. Référence naturelle : 154 courses du témoin du banc, 72 atteignent 400 pièces, 14 prennent la seconde chance.
10. Vie restante naturelle après le palier 7 : 81,6 s (linéaire, toutes), 55,7 s (linéaire, sans seconde chance), 74,7 s (à 105 s, toutes), 51,7 s (à 105 s, sans seconde chance).
11. Palier 7 imposé : 13 courses lancées, 3 mortes avant le portail, 10 valides, 0 invalide.
12. Palier 7 imposé, temps tenus (s) : 145,58 ; 5,17 ; 13,13 ; 97,28 ; 6,98 ; 45,38 ; 72,85 ; 145,18 ; 159,73 ; 29,1.
13. Palier 7 imposé : vie moyenne 72,0 s, intervalle 39,2 à 150,2 s, médiane 59,1 s.
14. Plage du témoin écrite à l'avance : 26 à 162 s ; le témoin passe (rapport 1,11 à la référence de 65 s). *(relecture : vrai ; il ne contrôle qu'un saut du palier 2-5 au palier 7.)*
15. Puissance du témoin (10 courses) : passe à 99 % si le rapport vrai est 1 ; 4 % si 0,25 ; 11 % si 4 ; environ 72 % si 0,5 et 77 % si 2.
16. Palier 30 imposé : 10 courses, 10 valides, route bâtie au palier 30 dix fois sur dix.
17. Palier 30 imposé, temps tenus (s) : 18,5 ; 5,47 ; 10,91 ; 7,57 ; 5,27 ; 4,53 ; 51,91 ; 5,48 ; 33,42 ; 3,43.
18. Palier 30 imposé : vie moyenne 14,6 s, intervalle 8,0 à 30,5 s, médiane 6,5 s ; 6 courses sous 8 s ; aucune au-delà de 60 s.
19. Palier 30 plus court que palier 7 sur la même graine : 9 cas sur 10 ; rapport des vies moyennes 4,9.
20. Causes au palier 30 : air 4, roche 4, vide 1, paroi 1. Au palier 7 imposé : roche 4, air 3, vide 2, paroi 1.
21. Rayon des virages serrés (médiane) : 190,5 m au palier 7, 523,5 m au palier 30 ; rapport médian par graine 2,455 ; même carte 10 fois sur 10.
22. Longueur de route médiane : 10 200 m au palier 7, 13 400 m au palier 30.
23. Vitesse au sol médiane lue : 143,8 m/s au palier 7, 263,1 m/s au palier 30 ; vitesse quand le palier est posé : 96 à 165 m/s ; à l'entrée dans la route au palier 30 : 80 à 207 m/s.
24. Palier 15 imposé (5 courses) : 79,7 ; 5,2 ; 10,47 ; 47,57 ; 5,43 s ; vie moyenne 29,7 s (12,7 à 91,4).
25. Palier 22 imposé (5 courses) : 4,91 ; 5,48 ; 57,3 ; 36,85 ; 11,75 s ; vie moyenne 23,3 s (10,0 à 71,6).
26. Palier 30 en zone 5 (3 courses) : 3,8 ; 5,17 ; 28,7 s ; vie moyenne 12,6 s (4,3 à 60,9).
27. Sur les 5 mêmes graines : 53,6 s (palier 7), 29,7 s (15), 23,3 s (22), 9,5 s (30).
28. Mise au point, graine 6000041, palier 15 imposé : 74,06 s tenues, mort « roche ».
29. Imposition à l'image qui suit le portail (« tardif ») : 4 courses sur 10, les mêmes graines dans chaque bras.
30. Risque de mourir dans la minute : 98 % pour une vie moyenne de 14,6 s ; 86 % pour 30,5 s ; 57 % pour 72 s.
31. Cible de l'étude : 0,34 % par minute, soit une vie moyenne d'environ 17 600 s ; 17 600 ÷ 14,6 ≈ 1 200 ; 17 600 ÷ 30,5 ≈ 580.
32. Coût en calcul par seconde de jeu (médianes) : 0,36 à 0,49 s avant l'imposition ; après, 0,74 s (palier 7), 0,72 s (15), 4,25 s (22), 2,0 s (30).
33. 40 courses lancées ; 2 960 s de calcul pour les 37 courses imposées, environ 100 s pour les 3 premières de mise au point.
34. *(relecture)* La route du palier 30 est dessinée pour ≈ 440 m/s (`vPalier` 438,9 × élan 1) ; celle du palier 7 imposé pour ≈ 178 m/s.
35. *(relecture)* Rejeu de la graine 6000533 au palier 30 : mêmes trois empreintes, même journal, même temps tenu (33,42 s).
36. *(relecture)* Naturel, mêmes graines (5 courses, seconde chance refusée) : vie après le premier portail 176,6 ; 47,9 ; 101,1 ; 158,2 ; 15,9 s ; vie après le palier 7 (3 courses) 125,2 ; 35,3 ; 108,8 s.

## 10. Note de la session principale (28/11/2026, après la relecture)

- **Qui a fait quoi.** L'auteur (Fable) et le relecteur (Opus) sont deux agents sans écran payés sur la clé d'API, lancés par la session principale
  avec l'accord de Sacha (« oui lance ») : 20,03 $ et 3,25 $. L'auteur a été coupé par son plafond de 20 $ avant son rapport final ; son dossier
  était complet, et c'est le relecteur qui a rendu le rapport. Rien n'a été commité par eux.
- **Ce que la session principale retient.** Deux choses tiennent, même avec un instrument faux d'un facteur 10 : c0025 n'est pas un expert du
  palier 30 (15 s de vie contre des heures demandées), et sa vie raccourcit quand le palier imposé monte (72 s au palier 7, 30 s au 15, 15 s au 30).
  Une chose ne tient pas encore : la mesure « au palier 30 installé », puisque la caisse entre trop lente dans une route dessinée pour 440 m/s.
- **La suite que cela ouvre.** Sacha a précisé le même soir : « je veux juste un niveau de bot par palier de moteur […] c'est a dire qu'ils ne meurt
  pas ou presque pas a un niveau de palier moteur donner », et, pour l'expert, « meme au palier 30 a vitesse max il doit etre tellement bon qu'il ne
  meurt pas ou tres rarement » (`../echelle-de-bots/LISEZ-MOI.md` § 9.1). L'épreuve à palier imposé devient donc l'instrument de mesure d'un niveau,
  pas seulement celui de l'expert. Avant de s'en servir ainsi, il lui manque ce que le relecteur demande : ne compter le temps qu'une fois la caisse
  à la vitesse du palier, et un témoin qui fait un grand saut de palier.
- **Les graines.** Cette épreuve prend 6000000 + 41 × i ; l'essai du handicap, écrit le même jour, prend 6000000 + 37 × i. Deux graines sont communes
  (6000000 et 6001517). Sans conséquence : aucune des deux études ne choisit quoi que ce soit d'après ces courses, et une course rejouée rend le
  même résultat.
