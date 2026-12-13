# Contrôle du soir de la session des bots — 30/11/2026

Demandé par Sacha : « lance une corection de ce qui a ete fait et regarde si ca corespond bien au plan: des bots realiste et humain pour tout
les niveau ». Fait par une autre session Claude (Fable) qui n'a pas suivi la conversation et a jugé sur pièces : les fichiers du dépôt, git,
les parties enregistrées. Commencé à 17 h 36, fini à 17 h 56 (heures lues à l'horloge du Xeon).

Ce que j'ai fait tourner : mes scripts de recomptage (hors du dépôt), `node ml/ecurie/echelle.js` (il a réécrit `echelle.json` et
`ECHELLE.md` à l'identique : `git status` ne montre aucun changement), `node ml/evolution/tests/note.test.js` (aucune course), et le juge
`juge-calibre.js` sur le champion du Ryzen (aucune course, sortie hors du dépôt). Aucune course jouée, aucun agent payé, aucun commit,
aucun processus arrêté. Seul ce fichier est écrit dans le dépôt.

Règle de lecture : **vérifié** = recompté ou relu par moi dans le fichier cité. **Rapporté** = je le répète sur la foi d'un autre fichier.

## Le verdict en cinq lignes

1. **Non, pas encore.** Les chiffres d'aujourd'hui sont justes (mon recomptage concorde partout), mais le travail ne livre ni « tous les
   niveaux », ni la preuve qu'un seul bot a l'air humain.
2. **Les niveaux affichés sont flatteurs.** L'échelle dit « niveau 10 à 30 ». Avec ta définition du 28/11 (« ne meurt pas ou presque pas »
   à un palier), les mêmes sept bots valent environ : aucun, 3, 5 ou 6, 6, 9, 9 et 16 à 20.
3. **Avec une main humaine, il existe des bots pour les niveaux 3 à 6. Rien de 7 à 30.** Rien non plus n'est livrable au jeu : ce sont
   des fichiers d'étude, pas des bots rangés par niveau.
4. **« Main humaine ? » est une phrase tapée dans le code, pas une mesure.** Le juge du dépôt reconnaît tous les barreaux, le champion du
   Ryzen compris (je l'ai passé ce soir). Un joueur verrait tout de suite des vols de 3 à 12 m au lieu de 38 m, et 3 à 6 fois moins de figures.
5. **La nouvelle note du Ryzen va vers « des figures et des raccourcis »**, pas vers « tous les niveaux » ni vers « humain ». Et la suite
   proposée commence par fabriquer des bots plus faibles, alors que le trou est au-dessus du niveau 6.

---

## 1. Le but, dans tes mots

Tes phrases, relues dans les fichiers (**vérifié** : elles y sont ; je n'ai pas la conversation d'origine).

| Date | Ta phrase | Où | Dans la passation ? |
|---|---|---|---|
| 24/11 | « des bots qui peuvent faire des matchmaking du record de palier 1 au palier 30, et qu'on ne puisse pas faire la différence entre eux et des vrais joueurs. Les joueurs qui ne sont pas forts doivent avoir des bots de leur niveau, et les très bons joueurs aussi. » | `PLAN.md` l. 3-5 | **Non.** « Qu'on ne puisse pas faire la différence » et « les très bons joueurs aussi » n'y sont plus. |
| 25/11 | « pas de reflexes surhumains » | `ml/bot/doigts.js` l. 148 | Oui (l. 9) |
| 26/11 | « fait les bots les plus realisee possible » | `etude/echelle-de-bots/LISEZ-MOI.md` l. 36 | Non |
| 28/11 | « bah oui il doit mourir comme un joueur mais il faut aussi des pilote expert qui ne peuvent pas perdre du tout au palier moteur 30 il faut differnt niveau de bot qui permetent un match makin adapté au niveau de chaque joueur » | `ETAPES.md` l. 61-62 | **« mourir comme un joueur » : non.** |
| 28/11 | « on vera apres pour l'instant je veux juste different niveau de bot realiste. c'est des detaille ca, je veux juste un niveau de bot par palier de moteur on dire c'est a dire qu'ils ne meurt pas ou presque pas a un niveau de palier moteur donner et arpes on verra le matchmaking. » | `etude/echelle-de-bots/LISEZ-MOI.md` l. 515-517 | Citée en morceaux (l. 8), **puis contredite** quinze lignes plus bas (l. 23). Voir § 2. |
| 28/11 | « meme au palier 30 a vitesse max il doit etre tellement bon qu'il ne meurt pas ou tres rarement, vu que la vitesse est plaffoner ca devrait etre possible. » | même fichier, l. 512-513 | Résumée (« presque immortel », l. 10) |
| 28/11 | « Oui le expert peut avoir l'air robot mais c'est un cas a part c'est juste pour qu'il soit le plus impressionnant possible c'est pour le spectacle les autre doivent avoir l'air humain » | même fichier, l. 522-523 | Oui (l. 9-10) |
| 28/11 | « mais les bots se sera sur des serveur multijoueur de toute facon donc ca devra pas prendre de puissance de calcul, je prefere le bot en direct » | même fichier, l. 503-504 | Non. Aucun serveur n'existe, le coût d'un bot en direct n'est pas mesuré. |
| 30/11, 0 h 25 | « on s'en fou si les bot jouent pas exactement comme moi tant qu'il font des figure dans les air et prennent des racourcis » | `etude/figures-et-raccourcis/LISEZ-MOI.md` l. 7 | Oui (l. 11) |
| 30/11, 3 h 39 | « ca manque de bot qui aurait l'air de s'enuyer quand la route est normal et qui du coup se mettrai a sortir expres de la route pour faire des figure on pourrait aussi mettre comme objectif de garder remplie la barre de flow » | `passation-archives/PASSATION-du-24-au-30-11.md` l. 39-40 | Résumée (l. 12) |
| 30/11, 13 h 15 | tes questions (le débutant au palier 5 avec des bots de niveau 3 à 8, le joueur de 26 à 30, « aussi confiants », l'expert) | seulement reformulées : `portfolio/journal/2026-11-30_midi.md` l. 8-10 | Reformulées (l. 13-14). **Je n'ai pas trouvé tes mots exacts dans le dépôt.** |

**Trois déformations.**

- **« Pas exactement comme moi » est devenu « la ressemblance ne compte plus ».** Tu as lâché « comme moi ». Tu n'as pas lâché « avoir l'air
  humain » (28/11), ni « qu'on ne puisse pas faire la différence » (24/11). Depuis 16 h 59, plus rien dans la sélection ne mesure l'air
  humain (`ml/evolution/note.js` l. 198-200 : le garde-fou de la ressemblance est « tenu pour vrai »).
- **Le « niveau » a changé de sens sans que ce soit dit.** Voir § 2.
- **« Mourir comme un joueur » a disparu.** La passation ne compare ni les causes ni le moment de la mort. Je l'ai fait au § 3.

---

## 2. Tous les niveaux

### Deux définitions du « niveau », et l'échelle a pris la plus flatteuse

- **A. Le record** : le meilleur palier sur 20 parties. C'est le plan du 24/11 (`PLAN.md` l. 66). C'est ce que calcule `echelle.js` (l. 47-48).
- **B. « Ne meurt pas ou presque pas » à un palier donné.** C'est ta phrase du 28/11. La session l'avait lue ainsi elle-même : « un niveau
  se mesure par le rythme de morts a un palier impose, pas par le palier moyen d'arrivee » (commit `984b08b89`, 28/11 à 19 h 46). Elle a
  payé un outil pour ça (l'épreuve à palier imposé, 12,00 $ d'après le premier contrôle) et a conclu : « c0025 = niveau 3 » (`ETAPES.md` l. 17) et « avec la main
  humaine, il n'y a aujourd'hui aucun bot au-dessus du niveau 3 » (`etude/niveaux-par-palier/LISEZ-MOI.md` l. 303).

**C'est B qui correspond à ce que tu as demandé en dernier.** Ta question du 30/11 (« un débutant au palier 5 avec des bots de niveau 3 à 8 »)
parle aussi de paliers où l'on joue, pas de records. A n'est pas absurde : ta phrase du 24/11 dit « record de palier », et le 28/11 tu as
remis à plus tard le choix entre record et palier habituel. Mais les deux donnent des nombres très différents pour le même pilote (toi-même :
record 28, et tu « tiens » jusqu'au palier 12). Une échelle honnête montre les deux.

Aujourd'hui, `ECHELLE.md` (l. 4) est revenue à A en écrivant « la définition du plan », sans dire que B existe. Résultat : le même pilote
(le témoin, c0025) est « niveau 3 » dans `ETAPES.md` et « niveau 13 et 17 » dans `ECHELLE.md`. La passation cite ta phrase (l. 8) puis
écrit « Niveau = meilleur palier sur 20 parties » (l. 23). `ETAPES.md` n'a pas été touché depuis le 29/11 à 6 h 53 : sa ligne D dit encore « à faire ».

Le premier contrôle demandait de « te dire franchement qu'entre le palier 11 et le palier 25 il n'y a aucun bot »
(`controles/2026-11-30-controle-surprise.md` l. 179). L'échelle affiche à la place des niveaux 13, 16, 17, 19, 20 et 21.

### Ce que vaut chaque barreau selon l'une et l'autre (**vérifié**, recompté par moi)

Morts par minute pendant que la voiture est à ces paliers, dans les 48 courses de chaque barreau. Repère : 0,4 au plus (ton propre rythme
jusqu'au palier 12 ; **ce repère n'est pas fixé par toi**, il attend ta décision depuis le 29/11, `NUIT-DU-28-AU-29.md` l. 106-107).

| Barreau | Niveau affiché (A) | Parties qui atteignent ce niveau | Paliers 1-3 | 4-6 | 7-9 | 10-12 | 13-15 | 16-20 | 21-25 | 26-30 | **Niveau selon B** (dernière tranche à 0,4 ou moins) | Épreuve à palier imposé (rapporté) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| main lente | 10 et 11 | 2 sur 48, 1 sur 48 | **0,52** | 0,75 | 1,13 | 2,66 | | | | | **aucun** | jamais passée |
| témoin (c0025) | 13 et 17 | 6 sur 48, 1 sur 48 | 0,27 | 0,50 | 0,45 | 1,05 | 4,8 | 3,45 | | | **3** | 3 |
| champion du Ryzen | 17 et 16 | 1 sur 48, 2 sur 48 | 0,11 | 0,32 | 0,68 | 0,84 | 1,42 | 3,32 | | | **6** | 5 (0,31 au palier 5, 0,51 au 7) |
| flèche tenue | 19 et 20 | 4 sur 48, 3 sur 48 | 0,09 | 0,10 | 0,67 | 0,87 | 1,06 | 1,59 | 3,53 | | **6** | jamais passée |
| réaction ÷ 2 | 21 et 21 | 3 sur 48 | 0,16 | 0,29 | 0,34 | 0,61 | 1,16 | 1,28 | 5,65 | | **9** | jamais passée |
| aucune réaction | 23 et 18 | 1 sur 48, 3 sur 48 | 0,13 | 0,16 | 0,39 | 1,00 | 0,97 | 1,84 | 2,87 | | **9** | jamais passée |
| pilote d'élite (machine) | 30 et 30 | 17 sur 48 | 0,09 | 0,03 | 0,07 | 0,24 | 0,32 | 0,35 | 0,98 | 1,36 | **20** | 16 (0,30 au 16, 0,71 au 22, 1,67 au 30) |
| **toi** (16 parties) | record 28 | 1 sur 16 | 0,09 | 0,37 | 0,25 | 0,19 | 0,75 | 0,85 | 0,40 | 1,03 | 12 | |

Lecture : la « main lente », affichée niveau 10 et 11, atteint le palier 10 dans 2 parties sur 48. Elle meurt déjà 0,52 fois par minute aux
paliers 1 à 3 (18 morts en 34,6 minutes ; toi : 1 mort en 11,5 minutes). Elle meurt avant 30 secondes 11 fois sur 48.

Ces rythmes ne sont pas neufs : mes chiffres sont ceux que la session avait écrits le 29/11 (`main-decomposee/LISEZ-MOI.md` l. 54-60,
`niveaux-par-palier/LISEZ-MOI.md` l. 245-259). **Elle les avait, et ne les a pas mis dans l'échelle.**

Limites, à lire avec : chaque case est connue à un facteur 1,5 à 2 (quelques morts par case). Ta propre barre aussi : 4 morts en 10,8 minutes
aux paliers 4 à 6. Et ce compte « au naturel » flatte les paliers hauts : l'épreuve à palier imposé donne au témoin 0,85 au palier 5, pas 0,50.

### Le niveau A ne sépare même pas les barreaux entre eux (**vérifié**)

Le record sur 20 parties bouge de 4 ou 5 niveaux selon les 20 graines tirées.

- Le témoin a 192 courses déjà jouées (`etude/figures-et-raccourcis/parties/suivi-temoin`, les 48 premières identiques à celles de
  l'échelle). Par lots de 20 à la suite, son « niveau » vaut : **13, 17, 13, 15, 14, 17, 16, 18, 18.** Le champion du Ryzen est affiché « 17 et 16 » :
  l'échelle ne peut pas dire lequel des deux est le plus fort.
- La flèche tenue est affichée « 19 et 20 ». Son record sur les 48 courses est **22** : ses deux meilleures parties tombent dans les 8
  dernières graines, que `echelle.js` ne compte pas (l. 47-48 : seulement i = 0 à 19 et 20 à 39). Sur ses 48, elle passerait devant
  « réaction ÷ 2 » (21) : l'ordre des barreaux s'inverse.
- Sur 20 000 lots de 20 tirés au hasard parmi les 48 : main lente 8 à 11, témoin 13 à 17, champion 14 à 17, flèche tenue 18 à 22,
  réaction ÷ 2 17 à 21, aucune réaction 17 à 23 (9 tirages sur 10).

### Le tableau des trous, niveau par niveau

| Niveaux | Avec une main humaine, selon ta phrase du 28/11 (B) | Ce que l'échelle affiche (A) |
|---|---|---|
| 1 à 3 | témoin, champion du Ryzen, flèche tenue (0,09 à 0,27 mort par minute). La main lente meurt trop (0,52). | rien |
| 4 à 6 | champion du Ryzen (0,32). Flèche tenue (0,10), mais sa conduite s'éloigne de la tienne selon le juge (§ 3). | rien |
| 7 à 9 | **rien.** Seulement des mains plus rapides qu'un humain (0,34 et 0,39), que ta règle écarte. | rien |
| 10 à 12 | **rien** | main lente (10, 11) ; rien à 12 |
| 13 à 20 | **rien.** Seule la main de machine tient (0,32 et 0,35). | témoin (13, 17), champion (16, 17), flèche tenue (19, 20) ; rien à 14, 15, 18 |
| 21 à 29 | **rien, même avec la main de machine** (0,98 puis 1,36) | « 21 » avec une main trop rapide, « 23 » sans réaction ; rien de 24 à 29 |
| 30 | **rien** : l'expert y vit 36 secondes (22 morts en 13,2 minutes, recompté) | « 30 et 30 » : 17 courses sur 48 y arrivent |

**Livrable ?** Non, pour aucun niveau. Les dossiers du plan n'existent pas : `ml/ecurie/profils/`, `ml/ecurie/paquet/`,
`ml/labo/jalons/ecurie/` (**vérifié**). Les sept « barreaux » sont des pilotes d'essai rangés dans des dossiers d'étude, plus un tableau.
`ETAPES.md` (l. 947) promettait « le tableau des 30 niveaux » : il y a 7 lignes. C'est un vrai pas depuis ce matin (il n'y avait rien), mais
c'est un tableau de mesures, pas une écurie.

---

## 3. Réalistes et humains

### La colonne « main humaine ? » : une affirmation

Elle est tapée à la main dans `echelle.js` (l. 15-28, le champ `humain`). Elle dit seulement quels délais sont réglés dans la main du bot.
Elle ne dit pas si le bot **a l'air** humain. Le plan demandait autre chose : « Chaque niveau passe devant `discerner.js` » (`PLAN.md` l. 68-69).
Aucun barreau n'y est passé aujourd'hui.

### Ce que le juge a dit de chaque barreau

Le juge (`ml/bot/discerner.js`, calibré par `juge-calibre.js`) regarde 16 mesures de conduite par tranche de 10 s. 0,50 = il ne voit rien,
1 = il ne se trompe jamais. « Trahi » = il sépare le bot de toi nettement mieux qu'il ne te sépare de toi-même un autre jour.

| Barreau | Juge entier, bot contre toi (60 s / 120 s) | Verdict | Par rapport au témoin | Source |
|---|---|---|---|---|
| main lente | 0,90 / 0,92 | **trahi** | ne se distingue pas du témoin | `handicap-essai/analyse/juge/b2-main-lente.json` (relu) |
| témoin | 0,90 / 0,92 | **trahi** | | idem (relu) |
| champion du Ryzen | 0,90 / 0,92 | **trahi** (Δ + 0,28 aux deux durées, 22 partages sur 22) | se voit de peu (0,577 pour un seuil de 0,558 à 60 s ; 0,561 pour 0,542 à 120 s), ni plus près ni plus loin de toi | **jamais jugé avant ce soir.** Passé par moi de 17 h 39 à 17 h 56 (991 s de calcul), mêmes réglages ; le témoin y redonne ses chiffres d'avant au millième. Sortie gardée hors du dépôt. |
| flèche tenue | 0,88 / 0,89 | entre les deux à 60 s, **trahi** à 120 s | **se voit (0,90) et s'éloigne de toi** | `main-decomposee/analyse/juge/b2-sans-coups.json` (relu) |
| réaction ÷ 2 | 0,87 / 0,90 | **trahi** | ne se voit presque pas | `b2-reaction-50.json` (relu) |
| aucune réaction | 0,87 / 0,90 | entre les deux à 60 s, **trahi** à 120 s | se voit à 120 s | `b2-reaction-0.json` (relu) |
| pilote d'élite | 0,94 / 0,95 | **trahi** | se voit (0,99), s'éloigne | `b2-machine.json` (relu) |
| Léo (un vrai joueur) | 0,98 / 0,95 | **« trahi »** (Δ + 0,42) | | mêmes fichiers |

Trois choses à retenir.

- **Aucun barreau n'a de preuve qu'il a l'air humain.** La session l'avait écrit le 29/11 : « Le juge reconnaît encore tous les bots […]
  Aucun "niveau réaliste" ne peut donc être validé aujourd'hui » (`NUIT-DU-28-AU-29.md` l. 26-27). C'est toujours vrai ce soir.
- **Mais ce juge ne prouve pas non plus qu'ils ont l'air de robots.** Il trouve Léo, qui est humain, encore plus différent de toi que
  n'importe quel bot. Il sait dire « ce n'est pas Sacha ». Il ne sait pas dire « ce n'est pas un humain ». Avec 2 joueurs, il ne le saura jamais.
- Deux jours de sélection sur le Ryzen avec une note qui payait la ressemblance n'ont pas rendu le champion moins reconnaissable que le
  témoin (0,897 contre 0,900).

Ta seule phrase écrite sur l'allure des bots, après l'envoi de trois vidéos (30/11 vers 1 h 15), est celle de 3 h 39 : il « manque » un bot
qui a l'air de s'ennuyer et qui sort exprès. C'est le seul jugement d'œil du dépôt, et il dit non. Ta réaction aux deux vidéos de barreaux
de 14 h 50 n'est écrite nulle part.

### Face à toi et à Léo (**vérifié**, compté par moi sur les parties)

| | Toi (16 parties, 49 min) | Léo (4 parties, 11 min) | main lente | témoin | champion Ryzen | flèche tenue | réaction ÷ 2 | aucune réaction | élite |
|---|---|---|---|---|---|---|---|---|---|
| Figures en l'air par minute | **2,94** | 0,47 | 0,56 | 0,81 | 0,51 | 0,85 | 0,85 | 0,62 | 0,46 |
| Part de saltos dans ces figures | **70 %** | 1 sur 5 | 38 % | 44 % | 44 % | 32 % | 29 % | 31 % | 50 % |
| Vols avec au moins une figure | **21 %** | 6 % | 10 % | 10 % | 7 % | 17 % | 10 % | 8 % | 8 % |
| Raccourcis par minute | **3,40** | 0,84 | 0,61 | 0,75 | 0,75 | 0,82 | 0,90 | 0,85 | 0,96 |
| Bumps par minute | 1,59 | 2,71 | 1,37 | 1,70 | 1,58 | 0,88 | 2,06 | 2,33 | 1,54 |
| Vols par minute | **8,1** | 6,6 | 4,7 | 5,5 | 5,6 | 3,7 | 6,4 | 6,4 | 4,9 |
| Temps en l'air | **31 %** | 17 % | 23 % | 21 % | 20 % | 16 % | 20 % | 19 % | 13 % |
| Hauteur d'un vol posé (médiane) | **38 m** | 7 m | 11 m | 5 m | 4 m | 12 m | 3 m | 3 m | 5 m |
| Drift, part du temps au sol | 0,1 % | **15,7 %** | 0,2 % | 0,1 % | 0,1 % | 0,1 % | 0 % | 0 % | 0 % |
| Parties finies avant 66 s | 4 sur 16 | 1 sur 4 | 20 sur 48 | 13 sur 48 | 7 sur 48 | 4 sur 48 | 6 sur 48 | 5 sur 48 | 3 sur 48 |
| Parties finies avant 30 s | 1 sur 16 | 1 sur 4 | **11 sur 48** | 6 sur 48 | 3 sur 48 | 1 sur 48 | 3 sur 48 | 3 sur 48 | 3 sur 48 |
| Fins les plus fréquentes | paroi 4, pic 3, jauge d'air 3, tour 3, roche 2 | roche 2 | jauge d'air 13, tour 11 | roche 15, tour 11 | roche 18, paroi 12 | tour 12, jauge d'air 12 | roche 14, paroi 9 | roche 16, paroi 13 | paroi 13, tour 11 |
| Secondes chances prises | 2 sur 16 | 0 sur 4 | 0 sur 48 | 6 sur 48 | 9 sur 48 | 17 sur 48 | 14 sur 48 | 17 sur 48 | **38 sur 48** |
| Frénésie | pas enregistrée | pas enregistrée | pas enregistrée | | | | | | |

### Ce qu'un joueur verrait tout de suite

1. **Ils volent au ras de la route.** 3 à 12 m de haut, toi 38 m. C'est l'écart le plus gros, et il se voit sans rien compter.
2. **Presque pas de figures, et pas les tiennes.** 3 à 6 fois moins que toi. Tu fais surtout des saltos (70 %) ; les bots à main humaine
   surtout l'autre figure, le « tailwhip » (56 à 68 %).
3. **Ils ne coupent pas.** 4 fois moins de raccourcis, sur les sept barreaux, quelle que soit la main.
4. **Le plus faible meurt comme un bot cassé, pas comme un débutant connu.** Une partie sur quatre finie avant 30 secondes, et la jauge d'air
   vide en première cause (13 sur 48). Personne ne sait si un débutant meurt ainsi : aucune partie de débutant n'existe.
5. **Ils meurent surtout contre la roche** (15 à 18 fois sur 48 pour le témoin, le champion et les mains rapides ; toi 2 sur 16). Trop peu de
   tes parties pour l'affirmer, mais c'est à regarder : tu as demandé « mourir comme un joueur ».
6. **Aucun ne joue comme sur un téléphone.** Léo drifte 16 % du temps, les sept bots jamais. Le jeu se joue aussi au téléphone ; une main
   « doigt » existe dans `ml/bot/doigts.js` (l. 99, « provisoire »), aucun barreau ne l'utilise.
7. Les bots les plus forts reprennent presque toujours une seconde chance (élite : 38 fois sur 48 ; toi 2 sur 16). **Non expliqué**, je n'ai
   pas cherché la règle.

Les bumps, eux, sont au niveau des joueurs (sauf la flèche tenue, deux fois moins). Et sur tous ces chiffres, les bots ressemblent bien plus
à Léo qu'à toi, comme le premier contrôle l'avait vu.

---

## 4. Les chiffres

### Mon recomptage du tableau de `ECHELLE.md` : il concorde

Second chemin : un script à moi lit les 336 fichiers de parties des sept barreaux et compte les événements de l'enregistreur, sans passer
par `ml/bot/mesures.js`. Le palier est refait à partir des pièces ramassées une à une et des seuils relus dans le jeu
(`code/gameplay/pickups-fruits.js` l. 557-588). Les raccourcis sont refaits avec ma propre écriture de la règle du jeu.

| Ce que j'ai recompté | Résultat |
|---|---|
| Le palier de chacune des 336 courses | **concorde** : 0 écart avec le résultat de la course, 0 écart avec `echelle.json` |
| Le record par lot de 20 (i = 0 à 19, 20 à 39) | **concorde** pour les sept barreaux |
| Le nombre d'événements « figure en l'air » | **concorde** : 39, 80, 63, 112, 116, 90, 104, soit 0,56 / 0,81 / 0,51 / 0,85 / 0,85 / 0,62 / 0,46 par minute |
| Palier médian et quarts, raccourcis, bumps, vols, temps en l'air, causes de fin, survie médiane | **concorde** partout |
| Toi et Léo (16 et 4 parties) | **concorde** : 2,94 figures et 3,40 raccourcis par minute, record 28, médiane 12 |
| Les minutes de jeu de « aucune réaction » | **diffère d'un arrondi** : 144,3 chez moi, 144,4 dans `echelle.json` |

`node ml/ecurie/echelle.js` relancé à 17 h 42 : `echelle.json` et `ECHELLE.md` ressortent identiques. Les sept lots sont joués sur la même
version du jeu, le même régime et les mêmes 48 graines (**vérifié** dans chaque fichier).

Un seul écart entre les deux documents du jour, sans gravité : Léo a 0,84 raccourci par minute dans `ECHELLE.md` (et chez moi), 0,93 dans le
premier contrôle (l. 76).

### Les chiffres de `PASSATION.md` § 2

| Ce que dit la passation | Ce que je trouve |
|---|---|
| Le tableau de l'échelle (l. 25-34) | **concorde** avec `echelle.json` et avec mon recomptage |
| « rien sous le niveau 10 » (l. 36) | Vrai seulement avec la définition A. Avec ta phrase du 28/11, c'est l'inverse : ce qui existe est en bas (3 à 6), ce qui manque est au-dessus. |
| « rien d'humain au-dessus de 21 » (l. 36) | Trop gentil. Le barreau « 21 » a une main deux fois plus rapide qu'un joueur (la passation l'écrit « limite », l. 31). Le dernier barreau à délais humains est « 19 et 20 », et le juge dit qu'il s'éloigne de toi. |
| « trois à six fois moins de figures […] quatre fois moins de raccourcis » (l. 36-37) | **concorde** : 3,5 à 6,4 fois, et 3,5 à 5,6 fois |
| Le bot qui sort exprès : 1,66 figure contre 0,74, 0,85 palier de moins, 144 graines (l. 40) | **concorde**, recompté sur les 288 courses : 1,66 contre 0,74 (moyenne par course), − 0,85 palier (de − 1,52 à − 0,19) |
| L'expert : 36 s, 1,67 mort par minute, 17 courses sur 48 au palier 30, la meilleure 465 s (l. 44-45) | **concorde** : 17 sur 48, 465,2 s, et dans ses courses naturelles 22 morts en 13,2 minutes au palier 30 (1,66 par minute). Ces 22 morts : grotte 10, canyon 9, jade 2, espace 1, **aucune en ville**. |
| La note : palier + 1,5 × figures + 1,5 × raccourcis, plafonds, ressemblance à 0 (l. 47-48) | **concorde** avec `ml/evolution/config.json` (bloc `note`) et `note.js` |
| « Poussée le 30/11 à 16 h 59 » (l. 49) | **concorde** : le dépôt distant est au même commit que le local (`b0a989253`) |
| « les 26 fichiers de tests passent » (l. 49) | **Vérifié pour un seul** : `note.test.js`, 20 sur 20 à 17 h 43. Les autres jouent des courses : pas relancés. |
| Le Ryzen : mise à jour n° 2, 26 pilotes, champion gardé (+ 1,10 ± 1,07), ancienne note (l. 55-58) | **concorde** avec son envoi de 17 h 00 (`origin/evolution-ryzen`, `resume.txt`) : génération 79, toujours l'ancienne note |
| 147,21 dépensés, 52,79 restants (l. 87) | **concorde** : 127 lignes, total 147,21 |
| Le journal du 30/11 : « `_matin`, `_midi` » (l. 109) | Il manque `_apres-midi`, qui existe |

---

## 5. La note du Ryzen changée

**Ce qui est fait** (**vérifié**) : F = palier + 1,5 × figures en l'air par minute (plafond 3) + 1,5 × raccourcis par minute (plafond 3,5).
La ressemblance pèse 0. Un champion ne doit toujours pas perdre de palier. Tu as dit « Oui, change-la ». Elle n'est **pas encore sur le
Ryzen** : il attend ta fusion.

**Va-t-elle vers ton but ?** Vers « des figures et des raccourcis » : oui. Vers « réaliste et humain pour tous les niveaux » : non, pour trois raisons.

1. **Elle ne fabrique qu'un seul niveau.** Une sélection garde le meilleur selon une seule note : elle sort un champion, pas une échelle.
   La session l'avait écrit : « la sélection ne fabrique pas de niveaux » (`ETAPES.md` l. 79). Son champion vaut le niveau 5 ou 6. Elle part
   du palier 1 avec une main humaine : elle ne verra jamais les paliers 20 à 30, donc rien pour les très bons joueurs ni pour l'expert.
2. **Plus rien ne tient l'air humain.** L'écart aux joueurs est encore affiché, mais ne décide plus rien. Seuls les délais de la main
   restent. Un pilote qui lance une figure à chaque petit saut, toujours au même instant, serait mieux noté et aurait l'air d'un robot.
3. **Elle paie la figure lancée, pas la figure réussie.** La note compte l'événement « figure lancée en vol » (`ml/bot/ressemblance.js` l. 54),
   que le vol finisse posé ou mort. Et les raccourcis comptés incluent ceux que le jeu ne paie pas (les « filets », `ml/bot/mesures.js`
   l. 101-103). Un pilote peut donc gonfler sa note sans rien faire de beau.

**Les autres risques.**

- Au plafond, le spectacle vaut 9,75 points. Le palier du champion vaut 8,8. Le taux de 1,5 est un choix, pas une mesure (la livraison le dit).
- Le garde-fou du palier ne joue qu'au sacre. Qui reste dans la population se décide sur F seul (`LIVRAISON-NOTE-SPECTACLE.md` l. 5).
  La population peut glisser vers des pilotes à figures qui perdent un palier, que le sacre refusera ensuite : le Ryzen tournerait de
  nouveau sans sacre, comme pendant les 41 heures relevées ce matin.
- Les plafonds sont **ton** niveau. Un bot de niveau 3 poussé vers 3 figures par minute n'a rien d'un débutant (Léo : 0,5).
- Aucun essai de sélection n'a tourné avec cette note (la livraison le dit, l. 105). L'essai sur des pilotes connus est honnête : le bot qui
  sort exprès passe devant le témoin (9,82 contre 9,43) et n'est pas sacré.

Mon avis : la changer était juste, et c'était demandé. Mais c'est un réglage de plus sur une machine qui ne produit pas ce que tu demandes.

---

## 6. La suite proposée (`PASSATION.md` § 5)

| Ce que propose la passation, dans l'ordre | Mon avis |
|---|---|
| 1. Suivre le Ryzen deux jours | Passif. Et ce qu'il produit (un champion, un niveau) n'est pas le but. À faire en fond, pas en premier. |
| 2. Fabriquer des barreaux **sous** le niveau 10, avec des mains plus faibles | **Mauvais bout.** Ce trou n'existe qu'avec la définition A. Avec ta phrase, les bots d'aujourd'hui sont déjà les niveaux bas, et la main lente meurt déjà trop aux paliers 1 à 3. Le trou est de 7 à 30. |
| 3. Compter la frénésie des bots | Utile, pas cher. Mais sans ta frénésie à toi (pas enregistrée), rien à comparer. |
| 4. L'expert : une heure de recherche sans jeton sur « la mine » | Bon. Rien ne l'empêche de partir ce soir : le Xeon ne fait rien (passation l. 53). |
| 5. Les yeux (le rayon qui annonce un vol sans figure) | C'est la seule cause trouvée du manque de figures. Trop bas dans la liste. |
| 6. Plus d'étude payée | D'accord. |

**Ce qui manque dans cette liste.**

- **Toute preuve d'« humain ».** C'est la moitié de ta phrase. Rien n'est prévu : ni juge sur les barreaux, ni d'autres joueurs, ni un test à l'œil.
- **Les niveaux 7 à 20 avec une main humaine.** Aucune piste n'est ouverte. Le premier contrôle le disait déjà (l. 33).
- **Ta décision sur la barre** (« presque pas », c'est combien ?). Elle définit le mot « niveau ». Elle est rangée dans « les décisions plus
  anciennes » (l. 72), alors que tout le reste en dépend.

---

## 7. Les règles

| Règle | Résultat |
|---|---|
| Rien de changé dans `code/` ni `VERSION PRINCIPALE/` | **Tenu** (vérifié). Aucun des 180 commits de la branche n'y touche ; la différence avec le point de départ (`24f051fe0`) est vide sur ces deux dossiers. |
| Aucun détail privé dans les fichiers du jour | **Tenu** (vérifié). 1 496 fichiers ajoutés ou changés le 30/11, tous lus, parties comprises : aucune clé, aucune adresse de courrier, aucune adresse de machine, aucun nom de PC, aucun nom d'école. Seul reste le chemin du dossier d'utilisateur (ton prénom), 9 fois dans la passation archivée ; il était déjà dans `ETAPES.md` (l. 3). |
| Le nom de l'école dans deux anciens fichiers du dépôt public | **Toujours là**, dans des fichiers d'avant aujourd'hui. Question ouverte depuis le 28/11, encore citée par la passation (l. 73). |
| Les dépenses | **Concorde** (vérifié). `ml/labo/journal/depenses.jsonl` : 127 lignes, 147,21 au total, 52,79 restants. Dernière ligne : l'agent « vols annoncés », 4,96, le 30/11 à 13 h 11. Rien de payé depuis le premier contrôle. |
| Tout est rangé et poussé | **Tenu.** Un seul fichier non rangé, connu (`ml/bot/results/note-essai-main-allege-t120-parties.json`). Local et distant au même commit. |
| Un pari écrit avant de jouer | Pas de pari pour les 48 courses du champion du Ryzen (14 h 13 à 14 h 36). Sans gravité : c'était une mesure, pas un essai. |
| `ETAPES.md` à jour | **Non.** Pas touché depuis le 29/11 à 6 h 53. La passation y renvoie pour « l'étape D : l'échelle » (l. 108) ; on y lit « à faire » et « c0025 = niveau 3 ». |

---

## Ce que je ferais en premier

Cette semaine, sans dépenser un euro.

1. **Aujourd'hui, une phrase de toi.** « Un bot de niveau N, c'est un bot qui… » Ma proposition : *il meurt au plus 0,4 fois par minute au
   palier N* (ton propre rythme jusqu'au palier 12). Sans cette phrase, chaque session choisira la définition qui l'arrange.
2. **Demain, refaire `ECHELLE.md` honnête.** Deux colonnes de niveau côte à côte (le record, et « tient le palier »), les morts par minute
   par palier, et le verdict du juge à la place du « oui » tapé à la main. Tous ces chiffres existent déjà : je les ai recomptés en trois
   minutes. Passer à l'épreuve à palier imposé les quatre barreaux qui ne l'ont jamais passée (l'outil existe :
   `etude/niveaux-par-palier/jouer.js`). Corriger la ligne D de `ETAPES.md`. Écrire en tête : « des bots pour les niveaux 3 à 6, rien de 7 à 30 ».
3. **Cette semaine, la preuve d'« humain » par l'œil.** Dix courses filmées d'une minute, bots de l'échelle et vrais joueurs mélangés, sans
   étiquette. Toi, puis Léo ou un ami, dites « bot » ou « humain ». C'est le seul juge qui vaille avec deux joueurs enregistrés. (Je n'ai pas
   vérifié que l'outil vidéo sait rejouer une de tes parties ; sinon, des captures d'écran de tes parties suffisent.) En même temps : six
   parties de deux ou trois autres personnes, dont un vrai débutant. Sans elles, le juge automatique ne connaîtra jamais que toi.
4. **Mettre les deux PC sur le vrai trou : les niveaux 7 à 20 avec une main humaine.** Le Xeon ne fait rien ce soir. Première mesure, sans
   rien écrire de neuf : passer les plus vieux pilotes vivants du Ryzen à l'épreuve à palier imposé aux paliers 7, 9 et 11, pour savoir si la
   sélection a déjà mieux que son champion (0,51 au palier 7). Ensuite seulement, décider si le Ryzen doit sélectionner **par niveau** (une
   population qui part du palier 8, une du palier 12, notées sur les morts par minute à ce palier) au lieu d'un seul champion parti du palier 1.
   Je le dis franchement : personne ne sait aujourd'hui fabriquer un bot à main humaine qui tient au-dessus du palier 6.
5. **Ce soir aussi, en fond : l'heure de recherche sur « la mine » pour l'expert**, et ta fusion de cinq minutes sur le Ryzen pour la nouvelle
   note. Ni l'une ni l'autre ne demande de décision de plus.

## Ce que je n'ai pas pu vérifier

- **Tes mots exacts** : je ne les ai lus que cités dans les fichiers, pas dans la conversation. Tes questions du 30/11 à 13 h 15 n'y sont que reformulées.
- **Les 25 autres fichiers de tests de la sélection** : ils jouent de vraies courses, je n'en ai pas le droit ici.
- **Ce qui tourne vraiment sur le Ryzen** : je n'ai lu que son envoi de 17 h 00.
- **L'épreuve à palier imposé** (témoin = 3, champion = 5, élite = 16) : relue dans les comptes rendus, pas refaite.
- **Les vidéos** : aucune regardée. « A l'air humain » reste un jugement d'œil, le tien.
- **La frénésie** : enregistrée nulle part, ni pour toi ni pour les bots.
- **La règle de la seconde chance chez les bots** (0 à 38 prises sur 48 selon le barreau) : relevée, pas expliquée.
- **Le juge sur le champion du Ryzen** : passé une seule fois, avec un seul tirage par partage (comme les passages gardés dans le dépôt).
  Le rapport du handicap, lui, s'appuie sur 200 tirages : c'est plus sûr et bien plus long. À refaire ainsi avant de s'y fier.
- **Trois courses à la fois, un tournage à la fois** : rien ne permet de le contrôler après coup.

## Comment refaire ces mesures

- Le recomptage : lire chaque `<graine>.json.gz` des dossiers de la table `BARREAUX` de `echelle.js` ; additionner les événements `piece`
  (la seconde chance ramène les pièces au seuil du palier d'en dessous), prendre le sommet, le traduire en palier avec les seuils de
  `ENGINE_TIERS` ; compter les événements `fig`, `bump`, `mort` ; pour les morts par minute, compter le temps et les morts dans chaque tranche de paliers.
- Le record du témoin sur 9 lots : le champ `resultat.palier` des 192 courses de `etude/figures-et-raccourcis/parties/suivi-temoin`.
- Le juge sur le champion : `node ml/ecurie/etude/echelle-de-bots/handicap-essai/juge-calibre.js --bot champion-ryzen=ml/ecurie/echelle/parties/champion-ryzen
  --bot temoin=ml/ecurie/etude/echelle-de-bots/handicap-essai/parties/temoin --contre champion-ryzen,temoin --tirages 1 --sortie <un fichier hors du dépôt>`.
- Les détails privés : la liste `git log --since="2026-11-30 00:00" --name-only`, chaque fichier lu et cherché (clés, courrier, adresses, noms de PC, école).
- Mes scripts et leurs sorties sont hors du dépôt, dans le dossier temporaire de cette session (`controle/`) : ils disparaîtront avec lui.
