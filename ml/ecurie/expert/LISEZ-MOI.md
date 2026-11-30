# La sélection de l'expert (30/11/2026)

Écrit pour quelqu'un qui ne lit pas le code. Branche `bots-ecurie`. Rien ne change dans le jeu.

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
| le frein | une retouche du texte de tous les pilotes (`config.json`, `retouches`) : sur les maps à décor, quand un virage serré est à moins de `freinT` secondes devant, la nitro est levée au-dessus de `freinKN` × sa vitesse sûre et le frein tenu au-dessus de `freinKF` × | le cerveau ne freinait jamais |
| les réglages d'expert | `freinT` (départ 2 s, de 0,5 à 4), `freinKN` et `freinKF` (départ 0,6, de 0,2 à 1,5) : propres à chaque pilote, ils mutent à chaque naissance (3 fois sur 10 chacun) et se croisent | le meilleur de trois essais n'est pas un optimum ; à 1,5 le frein ne sert presque plus, la sélection peut donc aussi l'éteindre |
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

## 7. Les fichiers

| fichier | rôle |
|---|---|
| `expert.js` | la sélection : `lancer`, `etat`, `verifier` (à blanc) |
| `epreuve.js` | une épreuve au palier imposé (copie figée ; elle entre dans l'époque) |
| `config.json` | tous les réglages |
| `lancer-expert.cmd`, `arreter-expert.cmd`, `envoyer-expert.cmd`, `installer-tache-expert.cmd` | les gestes de Sacha |
| `etat/` | l'état sur le PC de la sélection : `population.json`, `generations.jsonl`, `validations.jsonl`, `coffre.jsonl`, `resume.txt`, `champions/` (légers, envoyés) ; `courses.jsonl`, `pilotes/`, `sortie.log`, la copie `population.json.avant` (restent sur le PC) |
