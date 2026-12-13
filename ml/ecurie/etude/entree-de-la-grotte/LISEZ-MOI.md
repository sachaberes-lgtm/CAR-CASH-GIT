# L'entrée de la grotte : pourquoi les pilotes meurent au même endroit au palier 30 (29/11/2026)

Étude sans changement du jeu. Les questions 1 et 2, les scripts, la prédiction et l'essai sont d'un agent sans écran (consigne :
`ml/ecurie/consignes-agents/entree-de-la-grotte.md`) ; il a touché son plafond de dépense pendant que l'essai tournait. La session principale a
jugé l'essai avec les outils de l'agent et écrit « En une minute », la question 3 et « Ce que cela ne dit pas ».

Mots du métier : **palier** = le niveau du moteur (1 à 30), il fixe la vitesse ; **croisière** = la vitesse normale du palier (439 m/s au
palier 30) ; **visite** = un passage sur une route, entre deux portails ; **s** = la distance parcourue depuis le début de la route ; **graine** =
le numéro qui fixe le tirage d'une course.

## En une minute

- **Le fait tient** : recompté par un script indépendant, 31 des 35 morts de la grotte au palier 30 tombent entre 1 500 et 2 300 m après le
  début de la route.
- **Pourquoi là** : chaque grotte commence, par construction du jeu, par 3,6 secondes de route presque droite puis par « la mine », une galerie
  étroite (16 m d'air entre le bord de la route et la roche) où la route fait trois virages en S. Au palier 30 la mine commence vers 1 600 m.
  Toutes les caisses regardées (17 sur 17) y quittent la route par le bord ; dans cette galerie, quitter la route veut presque toujours dire
  toucher la roche.
- **Un geste du pilote a été trouvé et corrigé, sans effet sur les morts** : le cerveau coupe le premier virage trop tôt (son « cap d'avance »
  l'envoie au bord intérieur avant que la route tourne). Quatre pilotes qui corrigent ce geste arrivent bien mieux placés, et meurent autant :
  2 à 5 épreuves sur 16 passent les trois premiers kilomètres, contre 4 sur 16 pour le pilote de départ.
- **Verdict, selon la règle écrite avant de jouer : « franchi quelquefois », jamais de façon répétée.** On ne sait pas si un meilleur pilote
  passerait la mine à chaque fois à cette vitesse.

## Question 1 : le fait tient-il ?

- Palier 30, six pilotes à main machine, 94 épreuves valides : grotte 38 visites, 3 traversées en vie, 35 morts ; la sortie (dernière lecture au
  sol avant la mort) médiane à 1 956 m (moitié entre 1 772 et 2 041 m) ; 32 sur 35 avant 3 000 m, **31 sur 35 entre 1 500 et 2 300 m**.
  (Le compte d'origine lisait la dernière lecture tout court : 1 988 m ; même groupement.)
- Canyon au palier 30 : 11 visites, 0 traversée, 11 morts ; médiane 2 686 m mais très étalée (1er quart 1 905, 3e quart 11 425) ; 3 sur 11 entre
  1 500 et 2 300 m : **le canyon n'a pas de point unique** comme la grotte.
- Palier 26 (pilote machine seul, 16 épreuves) : grotte 3 traversées sur 5, les 2 morts à 1 621 et 2 544 m. Palier 22 (six pilotes) : grotte 16
  traversées sur 48, 12 morts sur 31 entre 1 500 et 2 300 m. Palier 16 : 1 mort sur 6 avant 3 000 m. **Le groupement apparaît vers le palier 22
  et devient presque total au palier 30.**
- Morts naturelles du pilote machine (48 parties gardées), grotte : paliers 11-20, 0 sur 4 entre 1 500 et 2 300 m ; paliers 21-25, 0 sur 6 ;
  paliers 26-30, **5 sur 14**, toutes 3,8 à 4,9 s après l'entrée sur la route. Canyon paliers 26-30 : 2 sur 12. Les morts naturelles confirment
  donc le point de la grotte aux paliers 26-30, avec de petits nombres.

Commande : `node compte.js` (sortie `sorties/compte.txt`).

## Question 2 : pourquoi là ?

### Le tracé : oui, toutes les grottes ont le même passage au même endroit

- **Le code du jeu le dit** (`code/maps/grottes-1.js:449-450`, lu sans le changer) : chaque grotte commence par une « bande d'adaptation » de
  3,6 s de croisière (à 439 m/s : ~1 580 m), droite puis légèrement courbée (12°), puis **la mine** : une galerie étroite (l'air s'arrête à 44 m
  de l'axe pour une route de 28 m de demi-largeur, soit 16 m entre le bord de la route et la roche ; plafond à 33 m, `GRT_FORME.mine`, la seule
  salle que la « grotte vaste » n'élargit pas) où la route fait **trois virages en S** (a, −1,25 a, 0,7 a ; a = 32 à 42° ; rayon 253 à 278 m au
  palier 30). Les autres salles laissent 125 à 340 m d'air.
- **Le tracé enregistré le confirme** : sur les 9 grottes bâties aux paliers 26-30 des parties gardées, 9 sur 9 sont droites jusqu'à 1 500 m et
  ont leur premier virage franc (8° ou plus sur 100 m) à 1 600 m, suivi du virage inverse ; aux paliers 21-25 il est à 1 200-1 300 m (4 routes),
  aux paliers 11-20 à 600-1 000 m. La place du S suit la vitesse du palier, comme la bande de 3,6 s. Le canyon commence par une descente et une
  longue courbe douce, son premier virage franc tombe entre 1 100 et 1 500 m (7 routes aux paliers 26-30) : pas de passage unique aussi net.
- Aucun « accident » nommé (vrille, tonneau, gouffre) ne tombe sur les morts de la mine : 5 morts naturelles sur 5 entre 1 500 et 2 300 m sont
  hors de tout module nommé.

### La vitesse d'arrivée : ne départage pas

- Épreuves, palier 30 : les 3 traversées en vie arrivent sur la grotte **plus vite** que les 31 morts du S (médiane 547 m/s contre 374 m/s), et
  sans nitro avant 1 600 m (0 lecture sur 4 ; les morts : 10 sur 45).
- Parties naturelles (paliers 28-30) : à 1 500 m, les morts du S roulent à 1,13-1,26 × la croisière, les passages réussis à 1,22-1,26 ×.
- La vitesse compte d'un palier à l'autre (le groupement apparaît vers le palier 22), mais à palier égal elle ne sépare pas les morts des survivants.

### Le pilote : il coupe le virage trop tôt, et ce geste grandit avec la vitesse

8 épreuves rejouées avec une sonde (3 traversées en vie, 5 morts ; les 8 ont redonné exactement la même course : même empreinte que l'épreuve
d'origine, 8 sur 8), plus les 9 passages naturels aux paliers 28-30 :

- Ce que la sonde montre (rejeu `machine` 7000645, et de même dans les 7 autres) : de 300 à 50 m avant le premier virage, le cerveau demande un cap
  de 0,20 à 0,25 rad **vers l'intérieur** du virage, alors que la route est encore droite. C'est le « cap d'avance » du cerveau
  (`(lacet dans 0,4 s − lacet ici) × avanceCap`, borné à `capAvance` = 0,25 rad) : réglé en secondes, borné en angle. À 500 m/s, 0,25 rad
  donne ~125 m/s de vitesse latérale : en 0,3 s la caisse traverse toute la demi-largeur.
- Au début du premier virage, la caisse est du côté intérieur dans 16 passages sur 17 (médiane 16 m vers l'intérieur ; la demi-largeur est 28 m).
- **Les 17 passages décollent par le bord dans le S** (10 morts : 10 décollages sur 10 ; 7 survivants : 7 sur 7). Chez les morts, le premier
  décollage est du côté intérieur, avant ou dans les 150 premiers mètres du virage, 8 fois sur 10 ; chez les survivants 3 fois sur 7. Survivre,
  ici, c'est retomber sur la route après un vol dans une galerie où il n'y a que 16 m d'air de chaque côté.
- Ensuite, le contre-virage jette la caisse de l'autre côté : les écarts à l'axe aux sommets alternent de signe, à 20-27 m (bords) chez les morts
  comme chez les survivants (`arrivee.txt`). Une oscillation existe, mais elle suit la première erreur (la coupe trop tôt), elle ne la précède pas.

**Cause retenue** (les trois explications se cumulent) : un passage serré, toujours le même et toujours à la même distance du portail (le tracé),
où une sortie par le bord touche presque toujours la roche (la mine), et un geste du pilote (le cap d'avance) qui, à 480-530 m/s, l'envoie au
bord intérieur avant même le virage. La vitesse d'arrivée seule ne départage pas. Ce qui reste à prouver : que corriger le geste suffit
(question 3).

Commandes : `node profil.js` (tracés), `node arrivee.js` (vitesse, écarts à l'axe), `node cote.js` (côté du décollage ; lit `sorties/rejeux/`).
Rejeux : `node epreuve-grotte.js --graine G --palier 30 --pilote <texte> --sonde 1 --partie f.json.gz --sortie f.json` (sans `--carte`, c'est
l'épreuve d'origine ; empreinte comparée au champ `empreinte` de `courses.jsonl`).

## Question 3 : ce passage se franchit-il ? (écrit par la session principale, 29/11 à 6 h 50)

L'agent qui a mené les questions 1 et 2 a touché son plafond de dépense (10,56 $ pour 10) pendant que son essai tournait. L'essai a fini seul ;
la session principale l'a jugé avec `juger.js` et `cote.js`, écrits par l'agent **avant** les épreuves, sans les modifier, et a écrit cette
section, « En une minute » et « Ce que cela ne dit pas ». La règle et les paris sont dans `prediction.md` (5 h 34, avant la première épreuve des
quatre pilotes).

**Ce qui a été joué** : `epreuve-grotte.js` (la copie de l'épreuve à palier imposé, avec la grotte tenue toute la course), palier 30, 16 graines
par pilote, 80 épreuves en tout. Le repère redonne bien le fait : le pilote machine y meurt 12 fois sur 16 avant 3 000 m, entre 1 643 et 2 407 m.

| pilote | ce qui change | passe les 3 premiers km | p contre machine | visites de la grotte traversées en vie | écart vers l'intérieur avant le virage (médiane, morts du S) | premier décollage par l'intérieur (morts du S) |
|---|---|---|---|---|---|---|
| `machine` (repère) | rien | 4 sur 16 | | 1 sur 16 | 18,3 m | 11 sur 13 |
| `avance-nulle` | `avanceCap` 0,25 → 0 | 5 sur 16 | 0,50 | 1 sur 16 | − 3,9 m | 0 sur 13 |
| `cap-vitesse` | cap demandé borné par 50 m/s ÷ la vitesse | 3 sur 16 | 0,80 | 1 sur 16 | 4,2 m | 4 sur 15 |
| `avance-douce` | `capAvance` 0,25 → 0,08 | 2 sur 15 | 0,90 | 3 sur 17 | 10,4 m | 2 sur 13 |
| `cap-doux` | `capAvance` 0,08 et `capLigne` 0,15 | 2 sur 15 | 0,90 | 1 sur 15 | 5,6 m | 1 sur 13 |

**Lecture, avec les règles écrites d'avance** :
- **« Franchi quelquefois », jamais de façon répétée** : aucun pilote n'atteint 12 épreuves sur 16 ; le meilleur fait 5 sur 16, le repère 4.
- **La cause « cap d'avance » est réfutée** comme cause des morts : aucun des quatre pilotes ne passe 4 épreuves de plus que le repère.
- **Le geste, lui, est bien corrigé** : l'écart vers l'intérieur avant le virage tombe sous la moitié de celui du repère pour trois pilotes sur
  quatre (− 3,9 m, 4,2 m et 5,6 m contre 18,3 m ; `avance-douce` à 10,4 m, pas tout à fait), et le premier décollage ne se fait presque plus par
  l'intérieur (0 à 4 fois contre 11 sur 13). **Mais ils meurent autant** : les épreuves mortes dans le S ont décollé par le bord, d'un côté
  ou de l'autre (12 sur 13 pour le repère, toutes pour les quatre autres pilotes). Corriger ce geste change la façon de sortir, pas le fait de sortir.
- Les morts restent au même endroit (entre 1 633 et 2 455 m pour les quatre pilotes).
- Aucun pilote ne roule sous la vitesse du palier (1,05 à 1,11 fois, médiane).

**Les paris de l'agent** : le repère, tenu à peu près (4 sur 16 pour « 0 à 3 », non tenu à la lettre) ; `avance-nulle` tenu (5 pour « 4 à 10 ») ;
`avance-douce`, `cap-doux` et `cap-vitesse` non tenus (2, 2 et 3 pour « 6 à 12 », « 6 à 12 » et « 8 à 14 ») ; « au moins un pilote franchit de
façon répétée » (40 %) : non.

## Ce que cela ne dit pas

- **Si la mine se franchit à cette vitesse.** Le S fait 253 à 278 m de rayon au palier 30 et la voiture tient 172 à 198 m selon les formules du
  jeu : sur le papier il se tient. Mais ce sont trois virages qui s'enchaînent, avec 16 m d'air de chaque côté, et les caisses y arrivent à 1,1
  à 1,26 fois la vitesse du palier. Aucun pilote essayé ici ne le passe plus d'une fois sur trois. Rien ne prouve qu'un meilleur pilote le
  passerait à chaque fois, ni le contraire.
- **Ce que ferait un joueur.** Les parties enregistrées de Sacha ne vont presque pas au-delà du palier 20 (`../murs-des-maps-fermees/`).
- Les quatre pilotes ne changent que le cap demandé au sol. Ni la vitesse à l'entrée de la mine (lever la nitro avant le S, freiner), ni la
  conduite en vol dans la galerie, ni une ligne tenue au centre pendant tout le S n'ont été essayées.
- Le canyon n'a pas été joué (pas de point unique, question 1). La ville non plus.
- 16 épreuves par pilote : un pilote qui passerait une fois sur deux au lieu d'une fois sur quatre ne se verrait pas.

## Le canyon, repère seul (ajouté par la session principale, 29/11 à 6 h 50)

L'agent avait mis en file la même épreuve avec le canyon tenu, pour le seul pilote machine (16 épreuves, palier 30) ; elle a fini après son
arrêt. Jugée par `node juger.js --carte canyon` (`sorties/juge-canyon.txt`) : **aucune visite du canyon n'est traversée en vie (0 sur 16)**, 8
épreuves sur 16 passent les trois premiers kilomètres, les 16 meurent en 3,9 minutes roulées (4,1 morts par minute). Les morts d'avant 3 000 m
tombent à 883, 1 178, 1 201, 1 355, 1 425, 1 484, 2 415 et 2 462 m : plus étalées que dans la grotte, comme la question 1 le disait. Aucun
pilote modifié n'a été essayé sur le canyon ; rien n'y est conclu au-delà de ce repère.
