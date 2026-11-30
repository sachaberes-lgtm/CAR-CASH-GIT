# Contrôle surprise de la session des bots — 30/11/2026

Demandé par Sacha le 30/11 vers 13 h 15. Fait par une autre session Claude (Fable), qui n'a pas vu la conversation de la session principale
et a jugé sur pièces : les fichiers du dépôt, l'historique git, le journal des dépenses, l'état envoyé par le Ryzen, et la conversation
relue par recherche. Contrôle commencé à 13 h 18, rapport écrit à 14 h 08 (heures lues à l'horloge du Xeon). Rien d'autre que ce fichier
n'a été écrit dans le dépôt. Aucun agent payé lancé, aucun processus d'une autre session arrêté, le Ryzen pas touché. Quatre courses
jouées sans jeton (sur 12 permises), pour mesurer la frénésie.

Règle de lecture : un « oui » n'est écrit que s'il est prouvé par une mesure relue ou refaite ici. Sinon : « non », « pas encore » ou « pas mesuré ».

## En une minute

1. **Verdict : le travail est propre et honnête, mais il ne livre pas de bots.** Sept jours après le plan, il n'existe ni échelle de niveaux,
   ni expert, ni bot dans le jeu ; le pilote officiel (`ml/ecurie/pilote-voltige.js`) n'a pas changé depuis le 27/11 à 0 h 58.
2. **L'argent est bien tenu, mais il a peu rapporté.** 147,21 sur 200 dépensés sur la clé, chaque agent a eu son oui ; l'abonnement est à 55 %
   de la semaine. Mais depuis le premier pilote du 25/11, aucun des pilotes écrits par un agent payé n'a été gardé.
3. **Le Ryzen tourne presque pour rien depuis 41 heures** : un seul champion sacré (génération 23), 17 256 courses depuis sans nouveau sacre,
   et sa note récompense encore la ressemblance à ta conduite, que tu as abandonnée le 30/11.
4. **Débutant au palier 5 : pas mesurable aujourd'hui. Joueur de niveau 26 à 30 : il verrait tout de suite. Expert : il vit 36 secondes au palier 30.**
5. **Les gestes** : les bots font autant de bumps que toi, mais 3,6 fois moins de figures en l'air, 4 fois moins de raccourcis, volent à 5 m
   de haut au lieu de 38 m, et les bots à main humaine ne sont jamais en frénésie (le pilote d'élite : 30 s en 13 minutes de course).

## Les sept questions

| # | La question | Réponse courte | La preuve | Ce qui manque |
|---|---|---|---|---|
| 1a | La clé d'API est-elle bien gérée ? | **Oui** pour les comptes et les accords. **Non** pour ce que ça a rapporté. | Total refait sur les 127 lignes de `ml/labo/journal/depenses.jsonl` : **147,21**, reste 52,79. Les sept « oui » de Sacha sont retrouvés dans la conversation, chacun avant le lancement (tableau plus bas). L'enveloppe de 40 $ de la nuit du 28 au 29 : 34,03 dépensés. | Un pilote gardé grâce à un agent payé depuis le 25/11 : il n'y en a aucun (127 dépensés depuis). |
| 1b | L'abonnement est-il bien géré ? | **Oui** depuis le 28/11 au soir. | Lecture de l'outil d'usage à 13 h 20 : 55 % de la semaine, remise à zéro dans 2 j 22 h (le rythme régulier serait 58 %). Depuis ta consigne du 28/11 (vers 18 h 55), plus aucune équipe d'agents sur l'abonnement : 27 lancées avant, 0 après (comptées dans la conversation ; la 27e a été arrêtée à ta remarque). | La passation fait 68 000 caractères dont les trois quarts sont marqués « périmé » : chaque session qui reprend paie pour les relire. |
| 1c | L'environnement de travail est-il propre ? | **Oui**, avec des petits défauts. | Rien de changé dans `code/` ni `VERSION PRINCIPALE/` par rapport à `main` (`git diff origin/main...HEAD` vide sur ces dossiers). Aucune clé dans le dépôt, ni dans les conversations (recherche du motif d'une vraie clé : 0 fichier). Tout est poussé. | Voir « Ce qui ne va pas », point 7. |
| 2 | Les deux PC travaillent-ils bien ensemble ? | **Non.** | Ryzen : `origin/evolution-ryzen`, `validations.jsonl` : 13 tentatives de sacre, **1 réussie** (génération 23, le 28/11 à 19 h 42). Depuis : 52 générations, 17 256 courses, 41 heures, 9 tentatives ratées. Sa note (`ml/evolution/note.js`) = palier − 4 × écart à ta façon de conduire. | Une note qui récompense ce que tu demandes aujourd'hui (figures, raccourcis, survie) ; un pont entre les études du Xeon et la sélection du Ryzen. |
| 3 | Les bots avancent-ils correctement ? | **Non** pour les bots. **Oui** pour ce qu'on sait d'eux. | Étapes D, E, F du plan (`ml/ecurie/ETAPES.md`) : `profils/`, `echelle.json`, `paquet/` n'existent pas. Figures en l'air et raccourcis du bot officiel : 0,6 et 0,7 par minute le 26/11, 0,8 et 0,8 aujourd'hui (toi : 2,9 et 3,4). | Un bot meilleur que celui du 27/11 sur ce que tu demandes. |
| 4 | Un débutant (palier 5) avec des bots de niveau 3 à 8 verrait-il la différence ? | **Pas mesuré**, et **pas encore** possible. | Aucun bot n'est dans le jeu. Aucune partie de débutant n'est enregistrée (toi, le 28/11 : « non y'a que moi »). Aucun bot n'est réglé palier par palier. Par accident, les bots actuels finissent bien dans cette zone : selon le bot, 50 à 77 % de leurs courses finissent entre les paliers 3 et 8 (recompté ici). | Des bots réglés un par palier, 6 parties d'un vrai débutant, et un moyen de jouer contre eux. |
| 5 | Même question pour un joueur de niveau 26 à 30 | **Non** : il verrait tout de suite. | Dans les lots relus ici (48 à 114 courses chacun), aucun bot à main humaine ne dépasse le palier 18 ; le record écrit dans la passation est 21 (le 26/11). Le seul qui atteint 26 à 30 a une main sans délai (ce que tu as écarté pour les niveaux) et ne joue pas comme toi : 13 % du temps en l'air (toi 31 %), 0,5 figure en l'air par minute (toi 2,9). | Un bot à main humaine qui tient au-dessus du palier 20 : il n'y a pas de piste ouverte. |
| 6 | Auront-ils l'air aussi confiants que toi ? | Bumps : **oui**. Ville, figures : **non**. Frénésie : **non** pour les bots, **pas mesuré** pour toi. | Mesuré ici sur 20 parties de joueurs et plus de 400 courses de bots déjà jouées (tableau plus bas). | L'enregistreur du jeu ne note pas la frénésie : on ne sait pas combien de temps tu y passes. |
| 7 | Le mode expert sera-t-il bluffant ? | **Pas encore**, et **non** par la voie suivie jusqu'ici. | `ml/ecurie/etude/niveaux-par-palier/machine/tableau.txt` : 1,67 mort par minute au palier 30, soit 36 s de vie (16 épreuves). Sur 48 courses libres : 17 arrivent au palier 30, aucune ne tient les 15 minutes, la meilleure tient 465 s (recompté ici). Neuf essais de réglage : aucun retenu. | Savoir si la grotte et le canyon se passent à cette vitesse, puis une recherche faite pour le palier 30. Rien n'a été tenté sur l'expert depuis le 29/11 à 8 h 36. |

### 1a. La clé d'API, agent par agent

Le journal note des dollars dans une colonne appelée « euros » (`ml/ecurie/agent-api.js` : « 1 € compte pour 1 $ »). Le plafond de 200 € est
donc compté en dollars ; la vraie dépense en euros est un peu plus basse.

| Date | Agent | Coût | Le oui de Sacha | Ce qu'on sait grâce à lui | Ce qui a été perdu |
|---|---|---|---|---|---|
| 25/11 | `pilote` (Fable) | 11,63 | Ordre général du 25/11 à 13 h 27 : « reprend le travaille de fable avec les credit api » | Le premier pilote, `pilote.js` : palier médian 11, record 20. C'est encore le meilleur chiffre de palier d'un bot à main humaine. | Rien |
| 25/11 | `finitions-b` | 8,71 | Le même ordre | Les yeux et la main du bot finis et contrôlés | Rien |
| 25/11 | `compte-rendu`, `choix-modele`, calibrage de la boucle | 5,68 | Le même ordre | Quel modèle écrit le mieux des variantes | 1,91 pour une réponse coupée, perdue |
| 25/11 | `portfolio`, `images` | 10,90 | Le même ordre | Des pages pour le portfolio | Aucun effet sur les bots |
| 27/11 | La boucle payante, sur le Ryzen | 21,61 | Lancée par toi (« je lance la boucle sur le ryzen ») | Qu'un sacre jugé sur des courses déjà vues couronne la chance | **Tout pour les bots** : ses cinq champions ne font pas mieux que le pilote de départ (+ 0,03 palier sur 40 courses neuves) |
| 28/11 | `experts-palier-30` (Fable) et sa relecture | 23,28 | « oui lance », 18 h 58 | Une première épreuve « tenir au palier 30 » | L'épreuve était faussée (la voiture entrait à 20 à 47 % de la vitesse) : refaite par l'agent suivant |
| 28/11 | `niveaux-par-palier` et sa relecture | 12,00 | « Oui lance », 20 h 34 | **L'outil qui mesure un niveau** : morts par minute à un palier tenu, et ton propre rythme | Rien : c'est l'agent le plus utile |
| 28/11 | `handicap-depouillement` | 6,34 | « Oui, 40 $ », 20 h 44 (enveloppe de la nuit) | Une main lente fait descendre de 2 paliers | Les autres handicaps ne marchent pas |
| 29/11 | `murs-des-maps-fermees` (deux fois) | 14,06 | L'enveloppe | Comment le bot meurt contre le décor (97 morts regardées) | Ses deux remèdes ont raté |
| 29/11 | `entree-de-la-grotte` | 10,56 | L'enveloppe | Où l'expert meurt dans la grotte (« la mine ») | Ses quatre corrections : les morts restent |
| 29/11 | `traces-nuit-28-29` | 3,07 | L'enveloppe | Le journal de la nuit | Aucun effet sur les bots |
| 29/11 | `delai-de-la-main` | 7,13 | « Oui, lance », 20 h 23 | Tu sors de la route autant que le bot mais tu en meurs deux fois moins | Sa règle : écartée |
| 29/11 | `contre-coups` | 3,65 | « Oui, lance », 23 h 57 | Une règle qui fait moins glisser le bot | Pas un niveau de plus (p = 0,21) |
| 30/11 | `figures-et-raccourcis` | 3,63 | « oui ca manque de bot… », 3 h 38, en réponse à « oui, ou pas maintenant ? » (un oui moins net que les autres : tu venais d'interrompre) | Deux tiers de l'écart des raccourcis sont dans trois maps où le bot a l'interdiction de couper | Ses deux pilotes : rien de net |
| 30/11 | `vols-annonces` | 4,96 | « Oui, lance », 12 h 43 | Un vol voulu dure plus que prévu à cause de la figure | Sa règle est en train d'être jugée (192 courses lancées à 13 h 20) |
| | **Total** | **147,21** | | | |

En résumé : environ 20 ont construit le premier pilote, 22 ont payé une boucle qui n'a rien donné, 14 ont payé des textes de portfolio,
6 ont réglé cette boucle, et **86 en trois jours (du 28 au 30/11) ont payé des études** qui ont donné un outil de mesure et une carte des
morts, mais pas un seul pilote gardé.

### 6. Les quatre gestes, mesurés ici

Mesure refaite pour ce contrôle, sans rejouer de course : les 20 parties de l'étalon (`ml/bot/etalon/`) et les courses déjà jouées des études
(`ml/ecurie/etude/*/parties/`), comptées par le même programme avec les fonctions du dépôt (`ml/bot/mesures.js`, `ml/bot/voltige.js`).
« Figure en l'air » = l'événement `fig` de l'enregistreur (une figure lancée en vol). « Bump » = l'événement `bump` (rebond sur la tranche
de la route). « Raccourci » = un vol posé qui gagne 60 m de piste ou plus, comme dans le jeu.

| Par minute de jeu | Sacha, clavier (16 parties, 49 min) | Léo, téléphone (4 parties, 11 min) | Bot actuel c0025 (48 courses) | Bot « qui s'ennuie » voltige-3 (106 courses) | Pilote d'élite, main de machine (48 courses) |
|---|---|---|---|---|---|
| Figures lancées en l'air | **2,94** | 0,47 | 0,81 | 1,54 | 0,46 |
| Bumps | **1,59** | 2,71 | 1,70 | 1,45 | 1,54 |
| Raccourcis, toutes maps | **3,40** | 0,93 | 0,77 | 0,74 | 0,97 |
| Raccourcis en ville | **4,2** | 0,6 | 1,5 | 1,6 | 2,9 |
| Morts par minute de ville | 0,69 (5,8 min de ville) | 0 (1,6 min) | 0,99 | 0,89 | 0,70 |
| Part du temps en l'air | **31 %** | 17 % | 20 % | 22 % | 13 % |
| Hauteur d'un vol (médiane) | **38 m** | 7 m | 5 m | 11 m | 5 m |
| Palier atteint (médiane, du plus bas au plus haut) | 12 (1 à 28) | 11 (1 à 21) | 6 (2 à 17) | 6 (1 à 14) | 25 (2 à 30) |
| Temps passé en frénésie | pas enregistré | pas enregistré | 0 s sur 24 min | 0 s sur 7 min | 30 s sur 13 min (2 courses) |
| Premier coup de volant au départ | 3,8 s | 4,2 s | 4,0 s | 4,1 s | 3,4 s |
| Parties finies en moins de 70 s | 25 % | 25 % | 27 % | 28 % | 6 % |

Ce que ce tableau dit, geste par geste :

- **Passer entre les immeubles en ville : non.** En ville, les bots quittent la route aussi souvent que toi (8,6 vols par minute contre 9,4)
  mais ils coupent 2,7 fois moins (1,5 raccourci par minute contre 4,2) et y meurent un peu plus. Limite : tes chiffres de ville reposent
  sur 5,8 minutes de jeu seulement.
- **Les figures : non.** 0,8 figure en l'air par minute contre 2,9. Le bot « qui s'ennuie » du 30/11 en fait deux fois plus que le bot actuel
  (1,54), la moitié de toi, et il y perd un palier (− 1,08 ± 0,28 sur 105 graines communes, recompté ici ; la session principale écrit − 0,99).
- **Les bumps : oui.** 1,4 à 1,9 par minute selon le bot, 1,6 pour toi. C'est le seul des quatre gestes où les bots sont à ta hauteur.
  Personne ne l'avait mesuré : la session principale compte les « figures payées », qui mélangent les bumps et les figures en l'air, et
  ce mélange cache que les figures en l'air sont 3,6 fois plus rares chez le bot.
- **Deux minutes en frénésie : non pour les bots, pas mesuré pour toi.** Le bot actuel n'y est jamais : 7 courses, 24 minutes, barre pleine
  0 fois, niveau III 10 % du temps (compteurs `F:…` de `figures-et-raccourcis/parties/journal/`, recomptés ici). Le bot « qui s'ennuie » non
  plus : 2 courses rejouées pour ce contrôle avec un carnet de la barre (graines 6002775, celle de sa vidéo, et 6002183 ; 412 s en tout),
  0 seconde de frénésie, et dans la course de la vidéo la barre ne dépasse pas le niveau II. Le pilote d'élite (main de machine) y entre :
  23 s sur une course de 311 s (graine 6000629) et 7 s sur les 465 s de la course de sa vidéo (graine 6000481), soit 30 s en 13 minutes. Aucun bot n'approche deux minutes.
  Les courses rejouées sont identiques aux originales (même palier, même durée, même mort), le carnet ne change pas la conduite.
  De ton côté, l'enregistreur du jeu ne note ni la barre de flow ni la frénésie : rien ne dit combien de temps tu y passes. L'enquête du 26/11
  avait demandé de l'ajouter avant que tu rejoues ; tes six parties du 28/11 ont été enregistrées sans.
- **Une surprise : les bots ressemblent plus à Léo qu'à toi.** Léo, au doigt sur téléphone, fait 0,5 figure en l'air et 0,9 raccourci par
  minute et vole à 7 m : presque les chiffres du bot. Quatre parties ne prouvent rien, mais cela dit que le style « timide » des bots peut
  passer pour celui d'un joueur ordinaire, pas pour le tien.

## Ce qui ne va pas

Du plus grave au moins grave. Chaque point a sa preuve.

1. **Sept jours de travail, aucun bot livré.** Le plan (`ml/ecurie/PLAN.md` § 3, `ETAPES.md`) prévoit un pilote d'élite, puis 30 profils,
   puis le juge, puis le paquet du matchmaking. Seule la première étape a commencé. Les dossiers `ml/ecurie/profils/`, `ml/ecurie/paquet/`
   et le fichier `echelle.json` n'existent pas. Le pilote officiel n'a pas bougé depuis le 27/11 à 0 h 58 (`git log -1 -- ml/ecurie/pilote-voltige.js`).
   Sur ce que tu demandes depuis le 26/11 (figures, raccourcis), le bot officiel est au même point : 0,7 raccourci et 0,6 figure par minute le
   26/11 (`PASSATION.md`, état du 26/11), 0,8 et 0,8 aujourd'hui. En palier, les bots à main humaine d'aujourd'hui (médiane 6 à 8) sont
   **en dessous** du premier pilote du 25/11 (médiane 11, record 20) : le palier a été échangé contre une conduite plus proche de la tienne,
   que tu as dit le 30/11 ne plus vouloir.

2. **Le travail s'est éparpillé en études.** 17 dossiers d'étude, 61 fichiers de pilote d'essai, 1 621 courses gardées, et dans leurs comptes rendus
   35 fois « rien de net », 17 fois « écarté », 8 fois « abandonné », contre 6 « retenu ». Chaque étude est bien faite (le pari est écrit avant de
   jouer, les graines sont neuves, les paris perdus sont avoués) : c'est un vrai point fort. Mais les essais sont trop petits pour voir autre
   chose qu'un très gros effet (11 à 16 épreuves par palier, 48 graines), donc « rien de net » est le résultat attendu d'avance, et chaque
   « rien de net » ouvre une nouvelle étude au lieu de finir un bot. Il faut être juste : le cap a changé quatre fois en sept jours, dont trois
   fois par toi (le 26/11 le réalisme, le 27/11 la sélection naturelle, le 28/11 l'échelle et les experts, le 30/11 les figures).

3. **Le Ryzen ne sert presque plus.** Un seul sacre en 76 générations. Depuis, toutes les cinq générations, un « meneur » paraît meilleur
   de 1 à 2 points sur ses courses d'entraînement et ne confirme pas sur des courses neuves (de − 0,34 à + 0,95) : il sacrait la chance, et
   ses garde-fous le lui refusent, ce qui est sain mais ne produit rien. Les anciens de sa population montent à peine en palier (8,2 à 8,5
   contre 7,9 pour le champion) ; ce qu'ils gagnent surtout, c'est la ressemblance à ta conduite (0,66 contre 0,84), c'est-à-dire ce que tu
   as abandonné le 30/11 à 0 h 25. Et il part toujours du palier 1 avec une main humaine : il ne verra jamais le palier 30.
   Les 61 variantes essayées sur le Xeon ne vont jamais sur le Ryzen, et les études du Xeon continuent de partir de l'ancien pilote (c0025),
   pas du champion du Ryzen, pourtant mesuré meilleur ici le 29/11 (0,54 mort par minute contre 0,87).

4. **La mise à jour n° 2 du Ryzen traîne depuis le 28/11 à 15 h, pour trois raisons.** Le 28/11 à 20 h 44, c'est la session principale qui
   t'a conseillé de ne pas la faire avant ton absence, en promettant « une seule mise à jour qui apporte tout », nouvelle note comprise.
   Cette nouvelle note n'a jamais été écrite. Le 29/11 à 8 h 40, la mise à jour t'a été redemandée, mais comme quatrième point d'un long
   message ; tu n'as répondu qu'au troisième. Aujourd'hui à 13 h 22, la session principale a répondu « oui, fusionne » à ton assistant du
   Ryzen, après un essai à blanc sérieux (`ml/ecurie/etude/mise-a-jour-2-ryzen/`), **mais avec la même note**. Elle te l'écrit elle-même
   (« sa note ne récompense toujours ni les figures ni les raccourcis ; la changer plus tard ne fera rejouer aucune course ») : si la changer
   ne coûte aucune course, rien n'explique qu'elle ne soit pas changée depuis ton recadrage du 30/11 à 0 h 25, et aucune date n'est donnée.

5. **L'expert est laissé de côté.** C'est l'un de tes deux buts du 28/11. Dernier essai : le 29/11 à 8 h 36 (« non confirmé »). Depuis,
   29 heures de travail sont parties ailleurs (le délai de la main, les contre-coups, les figures). La décision qui le bloque (« la mine se
   passe-t-elle au palier 30 ? ») attend dans un fichier (`NUIT-DU-28-AU-29.md` § 5) alors que la première moitié de la question (chercher
   une trajectoire qui passe, sans toucher au jeu) n'a pas besoin de toi.

6. **127 dépensés depuis le premier pilote, aucun autre pilote gardé.** Voir le tableau 1a. Le cas le plus cher : 23,28 pour une épreuve faussée, refaite le soir même
   pour 12,00. Depuis le 28/11, chaque agent a bien eu son oui et son plafond, et aucun n'a dépassé.

7. **Des petits défauts d'environnement**, sans gravité :
   - à 13 h 20, 12 courses lancées en même temps sur un PC de 8 cœurs, alors que la passation écrit « une seule mesure lourde à la fois »
     et que des tests avaient déjà échoué à cause de la charge (`ml/bot/etalon/LISEZ-MOI.md`) ;
   - un programme oublié tourne depuis le 25/11 à 18 h 23 (`node projection.js`, la salle de projection), et une ancienne session Claude
     du 25/11 est encore ouverte ;
   - trois copies de travail du dépôt qui ne servent plus (`CASH-CAR-evolution-essai`, `CASH-CAR-bots-banc`, `CASH-CAR-genes-v4`) ;
   - 4,1 Go de fichiers temporaires, et 1,1 Go de vidéos (15 fichiers) dans le dossier Vidéos du Xeon, hors du dépôt et sans copie ailleurs ;
   - le nom de l'école visée est toujours dans deux fichiers du dépôt public, question posée le 28/11 au matin, sans réponse ;
   - un fichier de résultats traîne non rangé depuis le 28/11 (`ml/bot/results/note-essai-main-allege-t120-parties.json`) ;
   - l'étude de l'agent « vols-annonces » a été commitée et poussée 9 minutes après son retour, après une relecture de ses propres sorties
     et non un recomptage, alors que la passation annonçait « contrôler ses comptes ».

8. **Deux mots à lire avec prudence.** « Figures payées » compte aussi les bumps (voir § 6). Et « le pilote d'élite » de la vidéo
   d'aujourd'hui est sa plus longue course sur 48 : elle meurt une première fois vers 3 min 55 et repart avec la seconde chance. La session
   principale te l'a écrit en t'envoyant la vidéo, c'est à son crédit ; retiens seulement que la course ordinaire de ce pilote finit au
   palier 25 au bout de 311 s (médianes des 48 courses, recomptées ici).

## Ce que je ferais à la place

Cinq corrections, classées par ce qu'elles te rapportent.

1. **Un seul tableau de bord, le tien, pour les deux PC.** Quatre chiffres : figures en l'air par minute, raccourcis par minute, secondes
   en frénésie, morts par minute au palier visé. Changer la note du Ryzen tout de suite, avec la mise à jour n° 2, pour qu'elle récompense
   le palier, les figures et les raccourcis, et plus la ressemblance à ta conduite (d'après la session principale, cela ne fait rejouer
   aucune course). Il faut ton oui en une phrase.
2. **Livrer une première échelle cette semaine avec ce qui existe**, au lieu d'une étude de plus. Quatre barreaux sont déjà là : la main
   lente (palier médian 5), le bot actuel (6), le champion du Ryzen (environ 8), et le réglage du temps de réaction (4,9 / 6,9 / 9,7 /
   10,2 paliers à 300, 200, 100 et 0 ms, `NUIT-DU-28-AU-29.md` § 2). Les mesurer sur les mêmes 96 graines, écrire `echelle.json`, et te
   faire une vidéo par barreau. Et te dire franchement qu'entre le palier 11 et le palier 25 il n'y a aucun bot.
3. **Mettre le Ryzen sur l'expert.** Une sélection à part, main de machine, départ directement au palier 30, notée sur les secondes de vie,
   d'abord dans la grotte et le canyon. Avant cela, un essai d'une heure sans jeton : chercher par force brute si une trajectoire passe
   « la mine » à cette vitesse. Si aucune ne passe, c'est une décision de jeu, et elle est à toi.
4. **Enregistrer ce qui manque avant ta prochaine séance de jeu** : la barre de flow et la frénésie (et les sept autres lignes demandées
   par l'enquête du 26/11). C'est un changement dans `code/`, donc ton accord. Sans cela, « tenir deux minutes en frénésie » ne pourra
   jamais être comparé à toi. Six parties d'un vrai débutant répondraient à ta question 4 ; sans elles, elle restera sans preuve.
5. **Arrêter de payer des études.** Garder les 52,79 restants pour un agent qui écrit un pilote jugé sur 96 graines neuves au moins.
   Moins de questions, des essais deux fois plus gros. Ramener la passation à une page, et te poser les décisions en attente une par une,
   en une phrase, dans la conversation.

## Ce que je n'ai pas pu vérifier

- **Le juge** (« il reconnaît tous les bots », « il sépare Sacha de Léo à 0,93 ») : relu dans les comptes rendus, pas refait.
- **Ton rythme de morts par palier** (0,1 à 0,4 par minute jusqu'au palier 12) : relu, pas refait.
- **Ce qui tourne vraiment sur le Ryzen** : je n'ai lu que ce qu'il envoie sur GitHub (dernier envoi à 13 h 00).
- **Les « oui » du 25/11** : ils viennent d'un ordre général de ta part, pas d'un accord agent par agent ; je n'ai pas relu toute cette
  journée, qui est dans une autre conversation.
- **Le gaspillage de l'abonnement en chiffres** : l'outil donne un pourcentage, pas un détail par tâche. Ce que j'ai compté : 3 243 tours
  de la session principale en cinq jours, chacun relisant en moyenne 240 000 à 410 000 jetons de conversation selon le jour, et 14 résumés
  forcés de la conversation.
- **Les 192 courses lancées à 13 h 20** par la session principale : elles tournaient encore pendant ce contrôle.
- **Les vidéos** : je n'en ai regardé aucune ; « bluffant à voir » est un jugement d'œil que seul toi peux donner.
- **Ta frénésie et ta barre de flow** : pas enregistrées, donc pas mesurables.

## Comment refaire ces mesures

- Le total des dépenses : additionner le champ `euros` des lignes de `ml/labo/journal/depenses.jsonl`.
- Le Ryzen : `git fetch origin evolution-ryzen`, puis lire `ml/evolution/etat/validations.jsonl` (une ligne par tentative de sacre, champ
  `sacre`) et `generations.jsonl` (champ `courses.jouees`) avec `git show origin/evolution-ryzen:<fichier>`.
- Les gestes : pour chaque lot de parties, compter les événements `fig`, `bump`, `decol` de l'enregistreur, les raccourcis par `volsDe` de
  `ml/bot/voltige.js` (vol posé, `gain` ≥ 60 m), les minutes par map avec les événements `route`. Lots lus : `ml/bot/etalon/`,
  `echelle-de-bots/handicap-essai/parties/{temoin,main-lente,machine}`, `contre-coups/parties/copie-15`, `figures-et-raccourcis/parties/voltige-3`.
- La barre de flow du bot actuel : les compteurs `F:…` du champ `declenchements` des 7 courses de `figures-et-raccourcis/parties/journal/`.
- La frénésie des deux autres pilotes : 4 courses jouées sans jeton pour ce contrôle (2 à la fois), avec le texte du pilote inchangé plus
  une ligne en tête de `decide` qui compte, à chaque décision (tous les 0,1 s), le niveau de la barre lu dans `vue.flowNiveau`
  (4 = frénésie, `code/gameplay/frenesie.js` ligne 105). Lancées par `ml/ecurie/etude/delai-de-la-main/naturel/course.js`, sorties gardées hors du dépôt.
- Les scripts de ce contrôle sont gardés hors du dépôt, dans le dossier de notes des sessions (`controle-surprise/`).
