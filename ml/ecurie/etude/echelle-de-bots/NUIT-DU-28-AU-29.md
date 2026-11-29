# La nuit du 28 au 29/11/2026 : ce qui est établi, ce qui est tombé, ce qui reste à décider

Écrit par la session principale le 29/11 vers 7 h, pour Sacha à son retour et pour le jury. Chaque chiffre renvoie au compte rendu de son étude,
où se trouve la commande qui le redonne. Rien n'a changé dans le jeu.

**Le but, dans les mots de Sacha (28/11)** : « un niveau de bot par palier de moteur […] c'est a dire qu'ils ne meurt pas ou presque pas a un
niveau de palier moteur donner » ; et, à part, un expert qui, « meme au palier 30 a vitesse max », « ne meurt pas ou tres rarement », qui « peut
avoir l'air robot » alors que « les autre doivent avoir l'air humain ».

## En une minute

1. **On sait maintenant mesurer un niveau.** « Morts par minute au palier N, le palier étant tenu » : l'épreuve est contrôlée par un pilote qui
   monte tout seul au palier 30 ; elle rend le même rythme que ses courses naturelles (1,67 contre 1,66 au palier 30).
2. **Le champion à main humaine (c0025) est un bot de niveau 3.** Il meurt 0,35 et 0,18 fois par minute aux paliers 1 et 3, puis 0,7 à 1,1 aux
   paliers 5 à 11. Sacha : 0,1 à 0,4 jusqu'au palier 12. La phrase du 28/11 au soir (« comme Sacha jusqu'au palier 9 ») était fausse.
3. **Ce n'est pas le cerveau qui plafonne, c'est ce qu'il fait d'une main lente.** Avec une main sans délai, le même cerveau monte au palier 22
   et tient le rythme de Sacha jusqu'au palier 16.
4. **Aucun réglage de la main ne donne un bot réaliste plus fort.** Les deux qui gagnent des paliers sans se voir sont des mains plus rapides
   qu'un humain (écartées par Sacha) ; celui qui garde la réaction humaine perd l'air humain. Vers le bas, la main lente fait une vraie molette
   (− 2 paliers, et le juge ne la voit pas).
5. **L'expert n'existe pas, et on sait où il bute.** Au palier 30 il vit 36 secondes en moyenne. Il passe presque toujours l'espace et les
   nuages, et presque jamais la grotte (3 traversées sur 38) ni le canyon (0 sur 11). Dans la grotte il meurt au même endroit : « la mine », une
   galerie étroite en S que le jeu place 3,6 secondes après l'entrée de chaque grotte.
6. **Neuf réglages ou règles essayés sur l'expert, aucun ne suffit.** Cinq réglages généraux : rien de net. Quatre corrections du geste d'entrée
   dans la mine : le geste est corrigé, les morts restent. On ne sait pas si la mine se franchit à chaque fois à cette vitesse.
7. **Le juge reconnaît encore tous les bots**, le champion compris. Aucun « niveau réaliste » ne peut donc être validé aujourd'hui, quel que soit
   son palier.

8. **Ajouté à 8 h 10, deux mesures de plus.** Le champion que la sélection du Ryzen a sacré avant sa coupure est d'un niveau plus haut que
   c0025 : 0,54 mort par minute contre 0,87 aux paliers 5 à 11, niveau 5 au lieu de 3 (p = 0,02 pour un seuil de 0,01 : le bon sens, pas encore
   net). Et les trois réglages prudents de l'expert, mis ensemble, divisent par deux son rythme au palier 30 (0,81 contre 1,67 ; « candidat ») :
   ce pilote ne meurt presque plus que dans la grotte et le canyon. **Ajouté à 08:36 : sa confirmation sur 32 graines neuves dit « non
   confirmé »** (1,24 contre 1,68, rapport 0,74, p = 0,14) : le premier essai était flatté ; au mieux un quart de morts en moins, non établi.

## 1. Les instruments, et ce qui les contrôle

| instrument | ce qu'il mesure | son contrôle | où |
|---|---|---|---|
| l'épreuve à palier imposé | les morts par minute à un palier tenu | le pilote machine aux paliers 16, 22, 26, 30 : rapport épreuve / naturel de 0,72 à 1,00 (règle : 0,4 à 2,5) | `../niveaux-par-palier/` § 9 |
| le rythme des morts au naturel | les morts par minute par tranche de paliers, dans des courses déjà jouées | le même compte que pour les parties de Sacha | `main-decomposee/vie-par-palier.js` |
| les morts par map, les traversées | où et quand une course finit | les comptes de morts sont exacts, les minutes par map approximatives | `main-decomposee/morts-par-map.js`, `../niveaux-par-palier/expert-une-molette/traversees.js` |
| le juge calibré | si un pilote se distingue de Sacha, ou du champion | Sacha contre lui-même, Léo contre Sacha, un lot contre lui-même | `handicap-essai/analyse/RAPPORT.md` |

Un doute reste sur l'épreuve à bas palier : elle donne à c0025 un rythme 1,6 à 2,5 fois plus haut que ses courses naturelles aux paliers 5 à 9
(explication possible, non vérifiée : au naturel, seules les courses qui ont survécu arrivent à ces paliers). Lire ses chiffres à un facteur 2.

## 2. Les bots « réalistes »

- **Le niveau de c0025** (`../niveaux-par-palier/LISEZ-MOI.md` § 9) : 0,35 mort par minute au palier 1, 0,18 au 3, 0,85 au 5, 0,73 au 7, 1,12 au
  9, 0,96 au 10, 1,67 au 13, 2,14 au 16 (11 épreuves par palier). Avec le repère « 0,4 au plus », il ne passe qu'aux paliers 1 et 3.
- **L'essai du handicap** (`handicap-essai/analyse/RAPPORT.md`, 288 courses, juge à 200 tirages) : aucune molette ne passe, parce que les six
  pilotes sont reconnus par le juge face à Sacha, le champion compris. La main lente descend de 2 paliers (intervalle à 99 % : − 3,6 à − 0,5)
  sans que le juge la distingue du champion. Les fautes de volant ne descendent pas nettement et se voient.
- **La main décomposée** (`main-decomposee/LISEZ-MOI.md`, 288 courses) : la réaction à zéro rend 3,3 paliers, les coups de volant brefs retirés
  3,9 ; la seule réaction humaine ajoutée à la main machine lui en retire 13,4. Deux freins, dont chacun suffit à plafonner le pilote vers le
  palier 10. La réaction est une molette de niveau (10,2 > 9,7 > 6,9 > 4,9 paliers à 0, 100, 200 et 300 ms).
- **Le juge sur ces pilotes** : sans coups brefs, le pilote se voit et s'éloigne de Sacha ; réaction raccourcie, il ne se voit presque pas.
- **L'autopsie** (`../murs-des-maps-fermees/LISEZ-MOI.md`) : c0025 meurt surtout d'embardées (la caisse arrive au bord en travers) et de sorties
  de sous la route. Sacha sort par le bord aussi souvent et en meurt bien moins (grotte, sorties larges : 1 sur 45 contre 15 sur 77).
- **Sur le Ryzen**, avant sa coupure (dernier envoi le 28/11 à 20 h, génération 23) : la sélection a sacré un champion qui fait 1,5 palier de
  plus que c0025 sur 40 courses jamais utilisées pour choisir (son « coffre »). C'est le sens voulu, à petits pas ; ce champion n'a passé
  aucune des mesures de cette nuit.
- **Ce champion du Ryzen, refabriqué ici et mesuré à palier tenu** (`../niveaux-par-palier/champion-ryzen/LISEZ-MOI.md`, 96 épreuves, ajouté à
  8 h 10) : 0,54 mort par minute contre 0,87 pour c0025 sur les paliers 5, 7, 9 et 11 ensemble (p = 0,021, « va dans le bon sens, sans être
  net ») ; 0,31 au palier 5. Niveau 5 au repère de 0,4, contre 3. La phrase précédente est donc dépassée : il a maintenant passé cette mesure.

**Ce que j'en conclus, et qui n'est pas mesuré** : Sacha tient les paliers 15 à 20 avec une vraie main ; il compense donc son propre délai. Le
bot, lui, décide sur ce qu'il voit et sa main agit 0,2 seconde plus tard. La voie pour des niveaux réalistes plus hauts est dans le cerveau
(viser là où la caisse sera quand le geste arrivera) ou dans une main humaine mieux copiée (un joueur relâche la touche avant d'arriver au cap
voulu), pas dans une main plus rapide.

## 3. L'expert

- **Le pilote machine** (`../niveaux-par-palier/machine/`) : 0,30 mort par minute au palier 16, 0,71 au 22, 0,80 au 26, 1,67 au 30.
- **Cinq réglages généraux, un à la fois** (`../niveaux-par-palier/expert-une-molette/LISEZ-MOI.md`, 160 épreuves) : de 1,14 à 1,91 au palier 30 ;
  « rien de net » pour les cinq selon la règle écrite d'avance. Le meilleur roule presque sans nitro.
- **Où il meurt au palier 30** (six pilotes, 94 morts) : grotte 35 (3 traversées en vie sur 38), ville 29 (22 sur 51), jade 14 (22 sur 36), canyon
  11 (0 sur 11), espace 3 (30 sur 33), nuages 2 (18 sur 20).
- **La mine** (`../entree-de-la-grotte/LISEZ-MOI.md`) : 31 des 35 morts de la grotte tombent entre 1 500 et 2 300 m. Chaque grotte commence par
  3,6 s presque droites puis par une galerie étroite (16 m d'air de chaque côté) où la route fait trois virages en S. Les 17 passages regardés
  y quittent la route par le bord. Quatre pilotes qui corrigent le geste d'entrée arrivent mieux placés et meurent autant (2 à 5 passages sur
  16, contre 4 sur 16).

- **Trois réglages ensemble** (`../niveaux-par-palier/expert-prudent/LISEZ-MOI.md`, 32 épreuves) : 0,81 mort par minute au palier 30 (« candidat »,
  p = 0,03) et 0,38 au palier 22. Au palier 30 ce pilote traverse en vie la ville 8 fois sur 8, l'espace 7 sur 7, les nuages 6 sur 6, jade 7 sur
  9 ; il meurt 10 fois sur 10 dans la grotte et 4 fois sur 4 dans le canyon. Il roule avec la nitro 13 % du temps. **Non confirmé sur 32
  graines neuves** (1,24 mort par minute contre 1,68 pour le pilote machine, p = 0,14 pour un seuil de 0,05).

**Ce que j'en conclus** : l'expert ne viendra pas d'un réglage de plus. Il faut d'abord savoir si la mine, le canyon et la ville se franchissent
à la vitesse du palier 30, et comment. Sur le papier le S de la mine se tient (rayon 253 à 278 m, la voiture tient 172 à 198 m) ; en pratique
aucun pilote ne l'a passé plus d'une fois sur trois.

## 4. Mes paris perdus cette nuit (les prédictions étaient écrites avant)

- « La réaction fait l'essentiel » de l'écart entre les deux mains : faux selon ma règle (elle compte, sans tout expliquer).
- Des épreuves mortes pendant la montée en vitesse aux paliers 26 et 30 pour le pilote machine : aucune.
- Le pilote sans suivi « ne se verra pas » : il se voit et s'éloigne.
- Les coups de volant brefs retirés : 0 à + 3 paliers prédits, + 3,9.
- Et une phrase écrite trop vite sur un compte provisoire : « c0025 meurt aussi rarement que Sacha jusqu'au palier 9 ».

Les agents ont perdu les leurs aussi : couper les raccourcis en ville et viser la ligne plus doucement dans la grotte (autopsie), corriger le
cap d'avance à l'entrée de la mine (trois pilotes sur quatre sous leur fourchette).

## 5. Ce qui reste à décider (pour Sacha)

1. **La barre de « ne meurt presque pas ».** J'ai lu les tableaux avec 0,4 mort par minute (le haut de ce que fait Sacha aux paliers 1 à 12),
   choisi après avoir vu les chiffres. C'est à Sacha de la fixer ; pour l'expert aussi (« très rarement », c'est combien par minute ?).
2. **La mine au palier 30.** Deux voies : chercher si une trajectoire qui passe existe (une étude, sans toucher au jeu), ou regarder si le jeu
   veut vraiment une galerie de 16 m de marge à 439 m/s. La seconde est une décision de jeu : elle n'appartient qu'à Sacha.
3. **Les niveaux réalistes au-dessus de 3.** Étudier comment Sacha compense son délai (ses touches, image par image, contre celles de la main
   du bot), puis donner ce geste au cerveau ou à la main. Cela change le pilote de départ de la sélection : les courses du Ryzen seraient à
   rejouer.
4. **Le Ryzen.** Sa mise à jour n° 2 attend toujours (les gestes : `ml/evolution/notes/LIVRAISON-GENES-V4.md` § 4). Elle apporte le lot de gènes
   v4, qui fait rejouer quelques heures de courses, et depuis cette nuit l'étalon de 20 parties, qui fait recalculer les notes. La note de la
   sélection (palier − 4 × écart aux joueurs) n'a pas été changée cette nuit.

## 6. L'argent

Enveloppe de la nuit accordée par Sacha : 40 $. Dépensé : 30,96 $ en quatre agents sans écran (dépouillement du handicap 6,34 ; autopsie des murs
12,17 puis 1,89 ; entrée de la grotte 10,56). Au total 124,77 € sur les 200 € de crédit d'API. Les courses de la nuit (plus de 1 000) n'ont coûté aucun jeton.

## 7. Les dossiers de la nuit

| dossier | ce qu'il contient |
|---|---|
| `handicap-essai/` | l'essai du handicap : 288 courses, le juge, `analyse/RAPPORT.md` |
| `main-decomposee/` | la main décomposée : 288 courses, `LISEZ-MOI.md`, le juge, les outils « morts par palier » et « morts par map » |
| `../niveaux-par-palier/` | l'épreuve à palier imposé, ses deux lots (§ 9), `machine/`, `expert-une-molette/` |
| `../murs-des-maps-fermees/` | l'autopsie de 97 morts contre le décor et son essai |
| `../entree-de-la-grotte/` | la mine : le tracé, les sondes, l'essai « palier 30 et grotte tenue » |
| `../../../bot/etalon/` | l'étalon : 20 parties depuis cette nuit |
| `../../../evolution/banc/vagues/v002-debit/` | la vague 2 du banc des gènes (cinq réglages, aucun retenu) |
