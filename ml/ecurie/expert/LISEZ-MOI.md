# La sélection de l'expert (30/11/2026)

Écrit pour quelqu'un qui ne lit pas le code. Branche `bots-ecurie`. Rien ne change dans le jeu.

## Le rythme de la sélection (12/12/2026) : ce qui a changé dans la boucle, et ce que ça vaut

**Ce qui a été mesuré avant de toucher à quoi que ce soit** (pépinière de la mine, 8 975 épreuves, 740 h de calcul) :

- seulement **37 %** du temps de calcul est du temps passé au palier 30 (le reste : charger le jeu, bâtir la route, rejoindre le portail) ;
- les sacres prennent **32 %** du calcul, dont la moitié à faire rejouer le champion, dont on connaît déjà le rythme par des centaines d'épreuves ;
- **41 %** du temps d'entraînement sert à rejouer des pilotes qui ont déjà 40 épreuves ou plus ; **24 %** seulement aux nouveau-nés ;
- le Xeon a 4 cœurs et 8 fils, la sélection en occupait 3 (`projection.js` ne consomme presque rien) ;
- la règle du sacre de `config.json` (16 graines, 3 regards, alpha 0,05) **sacre 8 % des prétendants qui ne valent pas mieux que le champion**
  (`puissance-sacre.js`, 20 000 duels tirés), et chaque sacre déclenche le long examen de l'usine contre le paquet.

**Ce qui a changé** (tout est une clé de `config.json`, aucune n'entre dans l'époque : aucune épreuve déjà jouée n'est perdue) :

| changement | clé | avant | maintenant |
|---|---|---|---|
| le sacre « au dossier » : le prétendant joue seul, il est comparé à tout ce que le champion a joué depuis son sacre (jamais choisi) | `sacre.dossier` | le champion rejoue chaque graine | `{"minutes": 200}` (en dessous, il rejoue encore) |
| plus de regards, seuil plus sévère | `sacre.regardsMax`, `sacre.alpha` | 3 ; 0,05 | 6 ; 0,015 |
| les vétérans (48 épreuves ou plus) ne jouent que 2 des 8 graines de la génération ; le champion joue toujours tout | `veterans` | tous jouent 8 graines | `{"epreuves": 48, "graines": 2}` |
| une population plus large, deux fois plus de naissances | `population`, `renvois` | 16 ; 4 | 20 ; 8 |
| 6 épreuves à la fois sur le Xeon (réglage du PC, `ml\usine.cmd expert --n 6`) | usine | 3 | 6 |

**Ce que ça vaut, mesuré :**

1. *6 à la fois* : 6 épreuves connues rejouées à côté de l'usine (donc 6 en parallèle) : même mort au même mètre que seules, chacune 1,5 fois
   plus lente → **+33 % d'épreuves par heure**.
2. *La règle du sacre, par tirage* (`node ml/ecurie/expert/puissance-sacre.js`, 20 000 duels par case) :

   | le prétendant… | avant : sacré | maintenant : sacré | épreuves par tentative (avant → maintenant) |
   |---|---|---|---|
   | meurt 10 % plus | 3,9 % | 0,7 % | 53 → 34 |
   | est égal au champion (fausse alerte) | **8,0 %** | **3,2 %** | 59 → 45 |
   | meurt 10 % moins | 16,7 % | 11,3 % | 65 → 57 |
   | meurt 20 % moins | 30,8 % | 33,0 % | 68 → 61 |
   | meurt 30 % moins | 53,5 % | 66,2 % | 66 → 53 |
   | meurt 50 % moins | 93,2 % | 98,9 % | 51 → 25 |

   Autrement dit : 2,5 fois moins de faux champions, les vrais progrès de 20 % et plus sont vus au moins aussi souvent, pour moins cher.
   Elle ne voit toujours pas un progrès de 10 % : aucune règle ne le peut à ce prix (il faut environ 700 morts).
3. *La boucle entière, à budget de calcul égal* (`node ml/ecurie/expert/banc-selection.js` : la vraie boucle de `expert.js` sur une épreuve
   simulée où le vrai rythme de chaque pilote est connu ; 10 jours de Xeon par course, 4 tirages par case) :

   | | monde « riche » (beaucoup de petits gains) : vrai rythme du champion après 10 jours, parti de 0,41 | monde « pauvre » (plus rien à prendre) | faux sacres (prétendant égal) | pilotes nés |
   |---|---|---|---|---|
   | la boucle d'avant | 0,371 (−9,5 %) | 0,411 | 18 sur 159 et 19 sur 223 | 294 |
   | **la boucle de maintenant** (« large ») | **0,332 (−19 %)** | 0,413 | 6 sur 230 et 6 sur 338 | 780 |

   Deux fois plus de progrès dans le monde où il y a à gagner, aucun recul dans celui où il n'y a rien, quatre fois moins de faux sacres.

**Ce qui a été essayé et n'est PAS allumé** : le sacre au dossier seul (0,367 : pas mieux qu'avant, seulement moins de faux sacres) ; les
vétérans sans élargir la population (0,393 : moins bien) ; une naissance « centre », la moyenne des 8 mieux notés (clé `centres`, variantes
`centre` et `centreSeul` du banc : 0,354 et 0,374, pas mieux que « large »). Le code du centre reste, éteint.

**Les limites, dites** : le banc d'essai compare des boucles dans un monde simulé ; il ne dit pas combien de petits gains restent dans le vrai
jeu. D'une course à l'autre l'écart est grand (0,296 à 0,37 pour « large ») : 4 tirages disent le sens, pas le chiffre exact. Et le banc montre
aussi le vrai frein : quand chaque gain vaut 3 à 5 %, la meilleure boucle ne prend que 19 % en dix jours. Pour aller plus vite que ça, il faut
des gains plus gros : une règle de plus dans le cerveau, là où l'expert meurt (ville et grotte d'abord).

## En une minute

1. **Le but, dans les mots de Sacha** : l'expert, « meme au palier 30 a vitesse max il doit etre tellement bon qu'il ne meurt pas ou tres
   rarement » ; il « peut avoir l'air robot ». Et le 30/11 : « un bete de truc qu'on peut laisser pousser sur le ryzen pendant longtemps ».
2. **Où on part** : le pilote d'élite d'aujourd'hui (le cerveau du bot officiel, une main de machine sans délai) vit **36 secondes** en moyenne
   au palier 30 (1,67 mort par minute). Il meurt surtout à l'entrée de la grotte (« la mine »), au canyon et en ville.
3. **Ce que fait ce dossier** : une population de 16 pilotes à main de machine évolue toute seule. Chacun est noté sur une seule chose : **combien
   de fois par minute il meurt au palier 30**. Les moins bons sont renvoyés, les meilleurs ont des enfants (leurs réglages, un peu changés).
4. **On ne peut pas se mentir** : un pilote ne devient champion que s'il bat le champion sur des courses que personne n'a vues. Et le pilote de
   départ comme chaque champion jouent les mêmes 32 courses mises de côté (« le coffre ») : c'est la courbe du progrès.
5. **Ça tourne sans personne** : aucun jeton, aucune clé, aucun abonnement, seulement le processeur du PC. Un arrêt, une erreur ou une coupure de
   courant ne perdent que les épreuves en cours ; il se relance seul après une erreur, et après un redémarrage du PC si la tâche planifiée est
   installée (§ 1), sinon d'un double-clic.
6. **Depuis le 30/11 à 23 h 40, l'expert sait freiner.** Le cerveau des bots ne demandait jamais le frein ; aucune mutation ne pouvait le trouver.
   Une règle de cinq lignes (lever la nitro et freiner avant un virage trop serré) fait passer la première mine de la grotte 12 fois sur 16 au lieu
   de 4 (`../etude/frein-avant-la-mine/LISEZ-MOI.md`). Tous les pilotes de la sélection la portent, sauf le pilote de départ, gardé tel qu'il
   était pour mesurer le progrès ; ses trois nombres (à quelle distance, au-dessus de quelle vitesse) sont réglés par la sélection elle-même.
   **Et depuis le 1/12 à 13 h 57, l'expert a une main de robot** : une décision toutes les 3 images (20 par seconde) et des touches de 2 images,
   au lieu des limites d'une main humaine (6 et 4) que tous les bots gardaient. Le même pilote, sans rien changer à son cerveau, meurt **trois
   fois moins** dans la grotte au palier 30 (0,86 mort par minute contre 2,13 ; p = 0,003) et roule 6 % plus vite
   (`../etude/trajectoire-dans-le-s/LISEZ-MOI.md`). C'est la ligne `"main"` de `config.json` et de `config-mine.json` ; la retirer revient à la
   main d'avant. **C'est à Sacha de dire s'il la garde** : il avait dit que l'expert « peut avoir l'air robot ». Les bots à main humaine ne sont
   pas touchés (aucun fichier de `ml/bot` ni de `ml/evolution` n'est modifié).
7. **Ce que ça ne promet pas** : que le palier 30 soit tenable. Même avec le frein, l'expert meurt encore dans la grotte (18,6 s de vie au lieu
   de 6,9 s). Si le résumé montre toujours la même map après plusieurs jours, il faudra une règle de plus dans le cerveau (une vraie trajectoire
   dans les S, § 6) ou une décision sur le jeu.

## 1. Pour Sacha : le lancer sur le Ryzen

Une seule fois, pour recevoir le dossier (les gestes habituels, avec ton assistant, la sélection des bots arrêtée) :

```
git fetch origin
git merge --no-edit origin/bots-ecurie
```

Puis, **à choisir** :

- **L'expert seul sur le Ryzen (ce que je conseille)** : laisser la sélection des bots arrêtée (`ml\evolution\arreter.cmd`) et lancer
  `ml\ecurie\expert\lancer-expert.cmd 10` (10 épreuves à la fois, le chiffre que le Ryzen tient). La sélection des bots ne perd rien : elle
  reprendra où elle en était quand tu relanceras `ml\evolution\lancer.cmd`.
- **Les deux à la fois** : relancer la sélection des bots, puis `ml\ecurie\expert\lancer-expert.cmd 5 --avec-la-selection`. Chacune avance alors
  à peu près deux fois moins vite.

Sans le mot `--avec-la-selection`, l'expert **refuse de partir** tant que la sélection des bots tourne : c'est voulu.

**Si tu l'avais déjà lancé avant le 1/12 à 0 h 05** (avant le frein) : `arreter-expert.cmd`, refaire les deux commandes `git` ci-dessus, renommer le
dossier `ml\ecurie\expert\etat` en `etat-avant-frein`, puis relancer. Il repart de zéro avec le frein ; quelques heures d'avant ne valent pas un
pilote de départ faussé.

| pour… | faire |
|---|---|
| lancer | `lancer-expert.cmd 10` dans une fenêtre de commande (un double-clic lance à 3 à la fois seulement) |
| suivre | ouvrir `ml\ecurie\expert\etat\resume.txt` (réécrit à chaque génération), ou taper `node ml\ecurie\expert\expert.js etat` |
| arrêter proprement | double-clic sur `arreter-expert.cmd` (il attend la fin des épreuves en cours : quelques minutes, parfois plus de 20 pour un très bon pilote) |
| qu'il reparte seul après un redémarrage du PC | une fois : `installer-tache-expert.cmd 10` (une tâche planifiée Windows à l'ouverture de ta session ; `installer-tache-expert.cmd retirer` pour l'enlever) |
| m'envoyer où il en est | double-clic sur `envoyer-expert.cmd` : il envoie l'état sur GitHub, sur la branche du Ryzen, jamais sur `main` |

- **La fenêtre n'affiche presque rien, exprès** : sous Windows, cliquer dans une fenêtre qui défile fige le programme. Tout est dans `etat\sortie.log`.
- **Après une erreur** il attend 5 minutes et repart, 20 fois au plus. **Si une fusion change le jeu ou un fichier du bot pendant qu'il tourne**, il
  s'arrête et repart tout de suite sur une nouvelle époque (les épreuves d'avant ne comptent plus, la population est gardée).
- **Après `arreter-expert.cmd`**, rien ne le relance tout seul : il faut `lancer-expert.cmd` à la main.

## 2. Lire le résumé

`etat\resume.txt` dit, dans l'ordre :

- **Le progrès, sur le coffre** : le pilote de départ et le champion du moment, sur les mêmes 32 courses. C'est **le** chiffre à regarder.
  « vie moyenne 36 s » environ au départ ; l'expert est réussi quand ce chiffre se compte en minutes. « il meurt x fois moins souvent » : le progrès.
- **Le champion** : toutes ses épreuves, et **où il meurt** (grotte, canyon, ville…). Si une seule map garde presque toutes les morts, c'est là
  qu'il bute.
- **Ses gènes changés** : les réglages qui le distinguent du pilote de départ.
- **Les meilleurs** : les huit premiers. La « note » est en morts par minute, **à difficulté égale** (voir § 3) : plus bas, c'est mieux.
- **Les sacres** et les dernières tentatives (« sacre » ou « rejete »).
- **Les épreuves** : combien sont en panne, combien ont été tuées par la garde de 90 minutes, combien ne comptent pas.

Durées mesurées sur le Xeon à 3 à la fois (30/11) : une épreuve prend 35 à 145 secondes tant que les pilotes meurent vite (creuser la grotte du
palier 30 coûte à elle seule une minute). Sur le Ryzen à 10 à la fois, une génération (128 épreuves) devrait prendre 20 à 40 minutes : c'est une
estimation, pas une mesure. Plus l'expert vit longtemps, plus une épreuve est longue (10 minutes de jeu au plus) : c'est bon signe.

## 3. Comment un pilote est noté

- **L'épreuve** (`epreuve.js`, la copie figée de celle de l'étude `niveaux-par-palier`) : la course part normalement ; une demi-seconde avant le
  premier portail, le palier 30 est posé et tenu jusqu'à la fin ; la seconde chance est refusée. La course dure 600 secondes de jeu au plus.
- **Ce qui compte** : les secondes passées au palier 30, depuis l'entrée sur la première route bâtie pour ce palier (520 secondes au plus après que
  la vitesse du palier est atteinte), et la mort, s'il y en a une. Une mort avant le premier portail compte aussi, sans temps : l'expert ne doit
  pas mourir en bas non plus.
- **Ce qui ne compte pas** : une épreuve que l'instrument refuse (palier pas tenu, sonde en erreur), une course en panne, et une épreuve finie
  en vie sans que la vitesse du palier ait jamais été atteinte (rouler lentement n'est pas tenir le palier).
- **La note** : les morts du pilote, divisées par les morts **attendues** sur les graines qu'il a jouées (le danger d'une graine = les morts par
  minute de tous les pilotes qui l'ont jouée). Une graine où tout le monde meurt en cinq secondes ne coûte donc rien à celui qui y meurt aussi,
  et un ancien qui a vécu des générations faciles ne passe pas devant un nouveau-né jugé sur une génération dure. Quatre morts « moyennes » sont
  ajoutées en haut et en bas : un pilote qui a peu joué reste près de la moyenne.
- Le résumé donne aussi le chiffre brut et celui « au sens strict de l'épreuve », comparable au 1,67 mesuré le 28/11.
- **Les graines** sont de la famille de l'épreuve (7 000 000 + 43 × i), en trois réserves qui ne se croisent pas : entraînement (i à partir
  de 1 000), validation (500 000), coffre (900 000 à 900 031). Les graines des études (i = 0 à 47) ne sont pas touchées.

## 4. Les règles de la sélection

| règle | valeur (`config.json`) | pourquoi |
|---|---|---|
| population | 16 pilotes | |
| génération 0 | le pilote d'élite d'avant (sans le frein : c'est le pilote de départ, celui du coffre), le même avec le frein, cinq réglages « prudents » déjà essayés à la main, les gènes du champion du Ryzen (avec la main de machine), puis des mutations | partir de tout ce qu'on sait déjà |
| le frein et la ligne | une retouche du texte de tous les pilotes (`config.json`, `retouches`) : sur les maps à décor (canyon, grotte, jade, ville), quand un virage serré est à moins de `freinT` secondes devant, la nitro est levée et le frein tenu au-dessus d'une part de sa vitesse sûre ; la ligne peut être décalée ; le virage d'après peut être regardé | le cerveau ne freinait jamais |
| la main | `"main": {"decision": 3, "appui": 2}` : une décision toutes les 3 images, des touches de 2 images au moins ; posée dans le processus de chaque épreuve (`--robot`), elle entre dans l'époque | l'expert « peut avoir l'air robot » ; trois fois moins de morts dans la grotte |
| les réglages d'expert | onze nombres propres à chaque pilote (tableau du § 6 bis), qui mutent à chaque naissance (2 fois sur 10 chacun) et se croisent. Au départ : le frein de l'essai (2 s ; 0,6 ; 0,6), le reste neutre | le meilleur de trois essais n'est pas un optimum ; à 1,5 le frein ne sert presque plus, la sélection peut donc aussi l'éteindre |
| graines par génération | 8, neuves, les mêmes pour tous | on compare les pilotes sur les mêmes courses |
| renvois | les 4 moins bons à chaque génération (jamais le champion) | |
| naissances | 1 « immigré » (le champion, 8 gènes changés fort), les autres par mutation (7 fois sur 10) ou croisement de deux bons | |
| ce qui mute | les gènes seuls jusqu'à la génération 30 ; la sortie des deux petits réseaux ensuite ; leur première couche à partir de 60 | l'espace de recherche grandit avec le temps |
| sacre | un par génération au plus : le meilleur (24 épreuves au moins, note inférieure de 3 % à celle du champion) contre le champion, 16 graines de validation par regard, 3 regards au plus ; titre si p ≤ 0,05 (test exact) et 5 % de morts en moins au moins ; abandon dès que p > 0,6 | ne pas couronner la chance |
| après un sacre raté | ses épreuves de validation entrent dans sa note ; il attend 3 générations avant de retenter | la chance se paie |
| coffre | 32 graines fixes, jouées par le pilote de départ et par chaque champion | la courbe du progrès |
| une épreuve en panne | rejouée une fois ; si elle rate encore, laissée de côté jusqu'au prochain lancement, qui la retente | |
| la garde | une épreuve de plus de 90 minutes est tuée | un processus pendu ne bloque pas tout |
| le disjoncteur | trop de pannes (20 de suite à 10 à la fois, ou un quart d'un lot) : arrêt sur erreur, aucun renvoi | ne jamais trier du bruit |

Le test du sacre est volontairement assez facile (5 %, trois regards) : un faux champion ne peut pas tromper le coffre, qui n'a jamais servi à choisir,
et ses propres épreuves de validation le font redescendre.

## 5. Ce qui a été vérifié avant de te le donner (30/11, sur le Xeon)

- **Une relecture adverse** par une autre session qui n'avait pas écrit le code : elle a rejoué la sélection sur une fausse épreuve (sans le jeu)
  avec des morts brutales au hasard et à chaque point d'écriture. Elle a trouvé **2 défauts bloquants et 10 sérieux**, tous corrigés avant le
  premier lancement : un journal tronqué par une coupure bloquait tout relancement ; des pannes en série faisaient défiler des générations à
  vide ; Ctrl+C écrivait les épreuves en cours comme des pannes ; un verrou laissé par un processus mort ; un fichier d'état sans copie de
  secours ; une époque changée en route non vue ; des épreuves « sans horloge » comptées comme des survies ; une garde trop courte…
  Elle a vérifié que la reprise redonne exactement la même histoire qu'une marche sans interruption, et le test du sacre au milliardième près.
- **Quatre vrais essais avec le jeu**, 3 épreuves à la fois, sur une petite population (4 pilotes, 2 graines par génération, un sacre réglé très
  lâche exprès pour passer par ce chemin) : 62 épreuves, 0 panne.
  1. une génération entière : coffre, épreuves, sacre en trois regards, nouveau champion, son coffre, naissance, résumé (14 minutes) ;
  2. relancé avec le programme corrigé : la nouvelle époque s'ouvre, la population est gardée, les deux coffres sont rejoués ;
  3. un arrêt demandé en route : il finit les 3 épreuves en cours et sort proprement ;
  4. la reprise : 1 épreuve à jouer sur 8, les 7 autres relues ; aucune épreuve en double dans le journal.
- **Après l'ajout du frein et des réglages d'expert** (30/11, 23 h 41 à 0 h 02) : deux générations réduites avec le vrai jeu, relancées entre les
  deux : 28 épreuves, 0 panne ; le pilote de départ garde bien son texte d'avant (même empreinte que le pilote d'élite de l'étude), les enfants
  naissent avec des réglages de frein mutés (par exemple 2,113 s / 0,69 / 0,467). Cet ajout-là n'a **pas** été relu par une autre session.
- **Une vraie marche sur le Xeon avant le frein** (19 h 32 à 23 h 40, 3 à la fois) : deux générations, 423 épreuves, aucune panne, arrêt
  propre par le fichier STOP. Le pilote d'élite y fait 2,04 morts par minute sur le coffre (29,5 s de vie, 32 épreuves).
- **Le lanceur Windows** `lancer-expert.cmd`, lancé tel quel : il passe ses arguments, sort avec le bon code.
- **Pas vérifié** : les durées sur le Ryzen à 10 à la fois ; une vraie coupure de courant ; la tâche planifiée (elle change un réglage de Windows :
  je ne l'ai pas installée sur le Xeon) ; `envoyer-expert.cmd` sur le vrai dépôt (la relecture l'a essayé dans un dépôt jetable).

## 6. Pour la session qui reprendra

- **Lire l'état du Ryzen** : `git fetch origin evolution-ryzen` puis `git show origin/evolution-ryzen:ml/ecurie/expert/etat/resume.txt`
  (après un `envoyer-expert.cmd` de Sacha). `generations.jsonl` porte une ligne par génération (garder la **dernière** ligne de chaque numéro :
  une mort au mauvais instant en écrit deux), `coffre.jsonl` une ligne par champion et par époque, `champions/` le texte et le génome de chacun.
- **Ajouter une règle au cerveau de tous les pilotes** (par exemple « lever la nitro avant le S de la mine ») sans toucher `ml/evolution` :
  `config.json`, `"retouches": [{"nom": "...", "cherche": "<un morceau du texte du pilote, présent une seule fois>", "remplace": "..."}]`.
  Une retouche qui ne prend pas arrête tout avec un message. Elle ouvre une nouvelle époque : la population est gardée, les épreuves sont rejouées.
- **Faire entrer un pilote à la main** : poser son génome (`{v, A, WV, WS}`) dans `etat\candidats\<nom>.json` ; il entre au lancement suivant.
- **Une nouvelle époque** s'ouvre quand change : le jeu (`VERSION PRINCIPALE/index.html`, `figures.js`), un des fichiers du bot que hache
  `ml/evolution/commun.js` (`yeux.js`, `doigts.js`, `piloter.js`, `ressemblance.js`, `mesures.js`, `voltige.js`, `ml/reel/jeu-reel.js`,
  `sim-env-reel.js`, `modele.js`, `enfant.js`), `genome.js`, `epreuve.js` d'ici, la version de Node, ou dans `config.json` : `palier`, `tmax`,
  `apres`, `retouches`. C'est vu au lancement, à chaque début de génération et avant chaque décision.
- **Ce programme ne touche à rien de `ml/evolution`** : il en requiert `genome.js`, `commun.js`, `graines.js`. Les deux sélections ont chacune
  leur dossier d'état et leur verrou. **Ne jamais commiter `ml/ecurie/expert/etat/` sur `bots-ecurie`** (seulement son `.gitignore`) : l'état du
  Ryzen vit sur sa branche à lui, un état commité ici ferait un conflit à sa prochaine fusion.
- **Ajouter un réglage d'expert** : `config.json`, `genesExpert` (`{cle, min, max, depart}`), et l'écrire `{{cle}}` dans le texte d'une retouche.
  Un pilote d'avant, qui n'a pas ce réglage, prend la valeur de départ.
- **Limite connue** : les 129 gènes règlent le cerveau qui existe. Ce cerveau ne demande jamais le drift ni le saut, ne conduit pas en vol dans
  une galerie et ne trace pas de trajectoire sur plusieurs virages (il ne voit que le prochain) ; aucune mutation ne le trouvera. Le résumé le
  montrera : les morts du champion restent dans la grotte ou au canyon. La suite logique : une trajectoire choisie sur les trois virages d'un S,
  pour freiner de moins en moins (sur le papier, le S de la mine se tient sans freiner jusqu'à 710 m/s environ).
- **À faire grossir un jour** : `courses.jsonl` n'est jamais purgé (environ 500 octets par épreuve, relu en entier au lancement : sans souci avant
  des mois) ; `pilotes/` garde 69 Ko par pilote né.

## 6 bis. La pépinière de la mine (1/12/2026)

Sacha, 1/12 vers 0 h 50 : « lance des simulation ou il essayent en boucle de passer le S en tantant differentes approche par eux meme ».

- **Ce que c'est** : la même sélection, avec une autre config (`config-mine.json`) : **toutes les routes après le premier portail sont des grottes**
  (`epreuve-carte.js`, la map tenue par le crochet du jeu), au palier 30. Chaque grotte commence par la mine : un pilote qui la passe retombe sur
  une autre. 16 pilotes, 6 graines par génération, un coffre de 16 graines, ses propres réserves de graines, des épreuves de 480 s de jeu au plus.
  Depuis le 1/12 à 13 h 57 elle joue avec la main de robot ; son pilote de départ aussi (le « progrès » du résumé ne contient donc pas le gain de
  la main : à main humaine ce coffre donnait 5,08 morts par minute au pilote de départ et 3,2 au champion « extérieur tenu »).
- **Ce que les pilotes peuvent essayer tout seuls** : onze réglages propres à chacun, qui mutent (2 fois sur 10 chacun) et se croisent. Un
  réglage « éteint » s'allume quatre fois moins souvent, et une mutation qui retombe près de sa valeur d'extinction l'éteint pour de bon.

| réglage | ce qu'il fait | départ |
|---|---|---|
| `freinT` | à combien de secondes du virage la règle s'éveille | 2 s |
| `freinKN`, `freinKF` | au-dessus de quelle part de la vitesse sûre du virage lever la nitro, puis freiner (1,5 = presque jamais) | 0,6 |
| `freinVol` | le frein n'est tenu que si le volant demandé reste sous cette valeur (au-delà, la flèche du bas ouvre un drift au lieu de freiner) | 1,01 : pas de garde |
| `apresK` | regarder aussi le virage **d'après** (l'autre sens du S) et freiner pour lui | 1,5 : éteint |
| `ligneAvant`, `ligneDans` | décaler la ligne avant le virage, puis dedans (positif = vers l'intérieur du virage) | 0 m |
| `ligneApres` | dans un virage suivi d'un virage inverse, se placer vers l'intérieur de celui d'après | 0 m |
| `volantAvance` | braquer d'après la route à (vitesse × ce temps) devant, à la place de la route sous les roues ; actif à partir de 0,1 s | 0 : éteint |
| `vitMax` | au-dessus de cette part de la croisière réelle du palier, lever la nitro ; 0,15 plus haut, freiner | 3 : éteint |
| `orbeFuite` | ne plus viser l'orbe de vitesse (× 2), et s'en écarter d'autant de mètres | 0 : éteint |

- **Les treize approches de départ** : le pilote d'avant sans rien ; trois freins (0,6 ; 0,5 ; 0,45 de plus loin) ; quatre lignes (extérieur puis
  intérieur, l'inverse, tout à l'extérieur, tout à l'intérieur) ; « voit le virage d'après » ; « intérieur du virage d'après » ; « frein sans
  flèche » ; le pilote prudent avec frein ; et **une ligne seule, sans frein**. Plus, depuis le 1/12 à 13 h 57 : « s'écarte de l'orbe de vitesse (9 m) », « orbe écarté et plafond de vitesse 1,2 », « volant anticipé 0,2 s »,
  et des mutants. Ces trois dernières règles n'ont rien donné de net sur 16 grottes (`../etude/trajectoire-dans-le-s/`) : c'est à la pépinière de
  les juger. L'orbe de vitesse est la première cause de mort de la main de robot (actif dans 7 à 9 morts sur 16).
- **Le sacre y est plus sévère** (12 graines par regard, p ≤ 0,02) : presque toutes les épreuves finissent par une mort en 5 à 60 s, un test
  facile couronnerait du bruit une fois sur dix.
- **Lancer** (Ryzen) : `lancer-mine.cmd 10` ; arrêter : `arreter-mine.cmd` ; état dans `etat-mine\` ; `envoyer-expert.cmd` l'envoie aussi.
  La pépinière et la sélection générale ne se voient pas : si les deux tournent sur le même PC, partager (par exemple 5 et 5).
- **Faire passer un gagnant à la sélection générale** : copier **le dernier** fichier de `etat-mine\champions\` (un seul, pas tout le dossier) dans
  `etat\candidats\`, puis arrêter et relancer la sélection générale. Les deux configs portent la même règle et les mêmes réglages.
- **Ce que ça ne mesure pas** : la vitesse. La note compte les morts par minute ; un pilote qui freine beaucoup « tient » en roulant lentement.
  Les réglages de frein ne descendent pas sous 0,45, et le résumé affiche la vitesse moyenne du champion et la part du temps passée sous le seuil
  du palier (85 % de sa croisière). Si l'expert doit rester « à vitesse max », c'est à Sacha de dire où est la barre.
- **Relu par deux sessions adverses** (1/12, 0 h 53 à 1 h 10, sans course) : un défaut bloquant dans la première écriture de la ligne (elle coupait
  l'anticipation du virage dès qu'un décalage n'était pas nul : 6 pilotes sur 12), et dix autres, corrigés ; la pépinière a été relancée à neuf.
  Leur constat qui reste : la règle a été vérifiée sur des vues fabriquées et une main simulée, **pas encore sur des courses** : c'est la
  pépinière elle-même qui dira si la ligne ou le virage d'après servent à quelque chose.

## Le flow et l'argent (13/12/2026)

La note reste les morts par minute. On lui retire au plus **0,04** :

`bonus = min(0,04 ; 0,025 × flow/4 + 0,025 × argent par minute / 20 000)`.

`flow` est le niveau moyen de la jauge (`FLOW.lv`, 4 = frénésie). Sans flow ni argent sur la course, le bonus vaut 0 et la note ne bouge pas. Le sacre, lui, regarde toujours les morts : un pilote qui meurt beaucoup plus n'est pas couronné parce qu'il a ramassé.

Mesuré sur l'épreuve simulée, 8 jours de Xeon, 2 graines (`banc-selection.js`, variantes `mort` et `trois`). Départ : 0,41 mort/min, flow 1, 5 000 d'argent/min.

| | morts/min (riche) | argent/min du champion | morts/min (pauvre) | argent/min |
|---|---|---|---|---|
| note de morts seule | 0,333 (0,296 et 0,370) | 3 040 | 0,416 | 3 306 |
| morts + flow + argent | 0,357 (0,349 et 0,365) | 4 993 | 0,410 | 4 957 |

Les figures et les raccourcis ne sont pas dans cette note. Sur le monde riche ils passent de 1,25 à 0,65 (morts seules) et de 1,25 à 0,97 (avec le bonus) : un effet de bord, pas un terme.

Quatre leviers de boucle (mémoire du sacre, souche, note hors validation, phase B dès la génération 8) ont été mesurés au même budget. Aucun ne fait mieux que la boucle actuelle. Ils restent dans le code, **éteints** (pas de clé dans `config.json`).

**Nouvelle époque : oui.** `epreuve.js` écrit maintenant l'argent, et `enfant.js` (fichiers du bot) le flow et l'argent du Ryzen. La population est gardée, les épreuves d'avant ne comptent plus. Au relancement : `ml\usine.cmd expert --nouvelle-epoque`. Ne pas arrêter `projection.js`.

## 7. Les fichiers

| fichier | rôle |
|---|---|
| `expert.js` | la sélection : `lancer`, `etat`, `verifier` (à blanc) |
| `epreuve.js` | une épreuve au palier imposé (copie figée ; elle entre dans l'époque) |
| `config.json` | tous les réglages de la sélection générale |
| `config-mine.json`, `epreuve-carte.js`, `lancer-mine.cmd`, `arreter-mine.cmd`, `etat-mine/` | la pépinière de la mine (§ 6 bis) |
| `lancer-expert.cmd`, `arreter-expert.cmd`, `envoyer-expert.cmd`, `installer-tache-expert.cmd` | les gestes de Sacha |
| `etat/` | l'état sur le PC de la sélection : `population.json`, `generations.jsonl`, `validations.jsonl`, `coffre.jsonl`, `resume.txt`, `champions/` (légers, envoyés) ; `courses.jsonl`, `pilotes/`, `sortie.log`, la copie `population.json.avant` (restent sur le PC) |
