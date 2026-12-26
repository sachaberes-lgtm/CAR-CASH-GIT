# Les animations « machine learning » de la vidéo portfolio

Des clips sans voix ni son, 1920 × 1080 à 60 images par seconde, un par idée. Aucun navigateur, aucune carte graphique, rien de payant : tout est
calculé par Node (`outils/moteur-lumiere.js`), sur les vraies données du projet. Les films ne sont jamais dans git (dossier du labo, `anim-ml/films/`).

## Ce qui existe

| fichier | ce que c'est |
|---|---|
| `inventaire.html` | tous les graphiques, arbres, réseaux et films déjà faits, avec une image de chacun |
| `reseau-simple.js` | **la version à suivre** : le réseau qui s'allume, façon documentaire (point 2 du texte) |
| `selection.js`, `enfant.js` | 24 voitures, on garde les meilleures, leurs enfants, on recommence ; un enfant = une copie un peu changée (point 3) |
| `crash-frein.js` | la grotte sans frein, puis avec (défi 2) |
| `classes.js` | les 17 bots de E à S (résultat) |
| `arbre-genealogique.js` | l'arbre de l'évolution du Ryzen qui pousse, puis la lignée du champion |
| `bots-ensemble.js` | 26 bots sur la même route, qui coupent une boucle par les airs (point 1) |
| `adn.js`, `compteur.js` | les 129 réglages du champion qui changent de père en fils ; un point = une course, 135 379 courses |
| `graphiques.js` | les graphiques de l'inventaire, animés : 16 clips, un nom chacun (`CLIP=<nom>`) |
| `outils/film.js` | ce que tous ces clips partagent : couleurs, textes, route, voiture, calcul du film |
| `outils/evolution-24.js`, `outils/donnees-*.js`, `outils/scene-rejeu.js` | fabriquent les données des clips |
| `reseau-10s.js` | le premier essai, tout en néons ; refusé par Sacha le 25/12 (« ça clignote de partout »), gardé pour mémoire |
| `outils/octobre.js` | fait conduire le bot d'octobre dans le vrai jeu et garde ses calculs, sa route et sa voiture |
| `outils/modele-voiture.js` | le modèle 3D de la voiture du jeu, dans un fichier |
| `outils/moteur-lumiere.js`, `outils/vite.c` | le rendu : traits, halos, neurones, voiture (les étapes lourdes en C, compilées toutes seules ; sinon JavaScript) |

Tout voir d'un coup : `node outils/page-des-clips.js <dossier des films>`, puis ouvrir `clips.html`.

Refaire l'essai (depuis ce dossier, `D` = un dossier hors du dépôt) :

    node outils/octobre.js 901 --labo D --tmax 17 --regime max --carte nuages --meteo nuit --scene 8.5,16.5
    node outils/modele-voiture.js D/voiture.json
    node reseau-simple.js --donnees D --sortie D/reseau-simple.mp4 --coeurs 2

## Le style (Sacha, 25/12/2026 : « juste un truc cool et simple à comprendre », une vidéo documentaire)

Fond sombre uni, gris violet pour ce qui attend, UNE seule couleur de lumière (l'or) pour ce qui agit. Une étape après l'autre, des mouvements lents,
rien qui clignote, pas de décor. La voiture garde ses vraies couleurs. Les prochains clips suivent la même règle.

## Les autres clips : vrai et simplifié

Chaque fichier le dit en tête. En résumé :

| clip | données | simplifié |
|---|---|---|
| sélection | la recette d'octobre (`ml/reel`), rejouée le 25/12 dans le vrai jeu avec 24 cerveaux au hasard : vraies distances, vrais parents | 12 générations, de 153 m à 604 m en moyenne ; courses de 15 s (40 s en octobre) ; à partir de la 3e génération, les voitures sont rangées et la suite est lissée, car la route change à chaque génération |
| enfant | un parent de la génération 1 et son enfant : 62 liaisons changées sur 304 | ni le signe des liaisons, ni les 20 réglages propres aux neurones |
| crash | deux courses de l'étude du 30/11, même grotte, refaites à l'image près | vu de haut, 2,6 fois plus lent, voiture 9 fois plus grande |
| classes | le niveau moyen de chaque bot sur 32 courses (`ml/paquet/echelle/classes.json`) | une route droite, la même voiture et la même vitesse pour tous |
| arbre | 2 534 pilotes, 419 générations, lignée de 64 | un seul parent tracé quand il y en a deux ; gauche ou droite ne veut rien dire |
| adn | la lignée du champion (64 pilotes, `outils/donnees-lignee.js`) : 84 réglages sur 129 sont différents à l'arrivée | les 312 forces de ses deux petits réseaux ne sont pas montrées |
| compteur | 135 379 courses, 419 générations, 17,6 jours de calcul sur un PC ; un point par course, aucun de trop | jouées dans le simulateur rapide du projet, pas dans le navigateur ; le rythme est celui du recul de la caméra |
| bots ensemble | 26 vraies courses sur la même route | courues séparément puis superposées ; voiture 5 fois plus grande |

## Les graphiques animés (`graphiques.js`)

`CLIP=<nom> node graphiques.js --donnees D --sortie D/<nom>.mp4 --coeurs 2`, dans l'ordre de l'inventaire : progres-de-zero, champion-contre-depart,
premiere-mort, expert-contre-215, cinq-champions, niveaux-atteints, une-course-ne-suffit-pas, ressembler-ou-gagner, frise-du-projet, argent,
course-vue-de-dessus, radar, la-main, justesse-du-radar, premier-simulateur, arbre-des-cerveaux. Les chiffres : `outils/donnees-graphiques.js`.

Trois images de l'inventaire n'étaient plus à jour ; les clips suivent les données les plus récentes :

- **l'argent** : 36,92 € au 25 novembre ; le journal complet, arrêté au 10 décembre, dit **154,00 €** (estimation de l'outil, 1 € compté pour 1 $) ;
- **les niveaux atteints** : 14 parties de joueurs, médiane 11,5 ; il y en a maintenant 20, médiane 13 ;
- **l'arbre des cerveaux** : 108 versions annoncées, 112 dans le journal.

« Figures réussies : 0 » (progres-de-zero) : c'est le meilleur cerveau des 300 générations, rejoué sur 24 voitures, pas un compte de toutes les courses.

## Le réseau montré : celui d'octobre, parce qu'il conduit vraiment

`ml/reel/results/champion-reel-g1.json` (20/10/2026, génération 43) : 15 entrées, 16 neurones, 4 touches, 324 réglages. Il tient seul le volant.

Le contrôle : la même course (graine 901, nuages de nuit), avec et sans ses 64 liaisons de sortie.

| | distance | fin |
|---|---|---|
| réseau entier | 1 506 m en 17 s | roule encore |
| liaisons de sortie coupées | 63 m | tombe dans le vide, 10,3 s |

## La version simple : ce qui est vrai, ce qui est simplifié

- vrai : la route, la trajectoire, la voiture ; l'épaisseur d'une liaison ; la lumière, qui ne passe que là où le réseau pousse vraiment vers cette
  décision (11,3 s) ; les trois touches enfoncées ;
- simplifié : 8 neurones sur 16 (ceux qui pèsent le plus dans cette décision) ; les 15 entrées réunies en 3, avec VIDE = la distance au bord seule ;
  le frein n'est pas dessiné ; la course est au ralenti (1/9, puis 1/5 de la vitesse réelle) et la lumière met du temps à traverser.

## Le premier essai : ce qui est vrai dans l'image

- la route, la trajectoire de la voiture, son modèle 3D, l'instant où chaque touche est enfoncée ;
- l'épaisseur d'une liaison : sa force réelle ; l'éclat d'un neurone : son activation réelle, à cet instant ;
- la lumière qui passe : ce que chaque valeur pousse vraiment vers la décision du neurone d'arrivée ;
- les deux barres bleues sur la route : 120 m et 300 m devant, les deux distances que le réseau regarde ;
- le ralenti : une seule décision, celle de 11,3 s, où il tourne, accélère et met la nitro ensemble.

## Le premier essai : ce qui est simplifié

- la lumière met du temps à traverser ; en vrai, le calcul est instantané (10 décisions par seconde) ;
- dans le ralenti, les entrées s'allument groupe par groupe ; en vrai, elles arrivent ensemble ;
- la 4e touche du réseau, le frein, n'est pas dessinée (elle ne sert pas dans ce passage) ;
- les liaisons qui poussent dans l'autre sens restent éteintes, et le signe des forces n'est pas montré ;
- les 15 entrées sont rangées en 3 mots : ROUTE (deux virages, angle de la voiture), VITESSE (vitesse, réserve de nitro), VIDE (distance au bord, et
  neuf capteurs qui ne servent qu'en vol, éteints ici) ;
- le décor est un dessin au trait lumineux de la vraie route, pas l'image du jeu.

## À savoir pour la voix

- **NEAT n'a jamais été utilisé** : la forme du réseau est fixe, seules les forces évoluent. Le bon mot : « évolution » ou « neuroévolution ».
- « Le cerveau d'un bot est un petit réseau de neurones » est vrai des bots de septembre et d'octobre. Les 17 bots finaux sont un pilote écrit à la main
  (129 réglages) aidé de deux petits réseaux ; six d'entre eux ont ces réseaux branchés à zéro.
- Les 300 générations sans figure : le 20 octobre, sur une copie du jeu de juillet.
- Le frein : une règle écrite à la main, pas trouvée par l'évolution. À l'épreuve de la grotte (16 départs), la
  première mine est passée 4 fois sans frein, 12 fois avec ; il finit quand même par mourir plus loin. Parmi les 17 bots classés, un seul (« avance »,
  classe A) freine au sol.
- Sur les 17 bots, dix partagent le même cerveau avec une main plus ou moins rapide : les classes E à S mesurent surtout la vitesse de la main.

## Le plan long de l'expert, en écran partagé (25/12/2026)

À gauche le vrai jeu, à droite ce qui décide et les touches, à vitesse réelle, tirés de la même course (graine 6000481, 645,5 s à 741 s ; essai : 646 à 656 s).
⚠ Ces temps se comptent en images (image / 60). La course contient une seconde chance : l'horloge du jeu (`trajectoires/…`, `ev`) a 8,87 s de retard après elle.
La première course choisie, 6000296, diverge dans le navigateur dès 89 s : écartée.

- **Ce n'est pas un réseau de neurones.** L'expert à main de robot (d1760aa670de) a deux petits réseaux dont tous les poids de sortie sont à zéro :
  ils calculent, rien ne sort. Il décide avec un programme écrit à la main et 129 réglages évolués. Le panneau montre (choix validé par Sacha) la
  vraie route, les trajectoires qu'il imagine en vol (claires si la note est bonne, rouges si elles finissent mal), celle qu'il choisit en or, les
  notes en barres, puis ses touches. Au sol : le chemin vers la ligne qu'il vise.
- `outils/decisions-expert.js` : rejoue la course sans écran avec son vrai pilote et garde ses décisions (20 par seconde). Il refuse d'écrire si une
  seule touche diffère du rejeu. `--reseaux coupes|hasard` : la contre-épreuve. Résultat jusqu'à 515 s de course : 5 606 touches identiques avec
  ses vrais réseaux, réseaux coupés, et réseaux au hasard. `--traces` : garde en plus les points de chaque trajectoire simulée et la piste
  (les yeux du bot sont instrumentés en mémoire ; les touches restent identiques).
- `expert-panneau.js` : le panneau de droite, et le bandeau palier / compteur du haut à gauche.
- `expert-ecran-partage/plan-essai.json` (10 s) et `plan-long.json` (95,5 s) : les plans du studio (`--labo` = casting/max-expert), en 960 × 1080.
- `expert-simulations.js` (25/12, le panneau actuel de l'expert) : ses mesures, ses manœuvres simulées une par rond, son ordre, ses touches, reliés comme un réseau, avec ses vrais calculs. `PANNEAU=expert-simulations.js` pour `assembler.sh`. `expert-panneau.js` reste la version de secours.
  Extraits : `plan-extrait.json` (721 à 736,9 s) et `plan-extrait-2.json` (644,2 à 661,2 s ; ajouter `TROU=16`, sinon l'écran fait un aller-retour de 0,75 s vers « CE QU'IL VISE »).
  Films longs : `plan-68s.json` (668,5 à 736,9 s) et `plan-expert-2.json` (423 à 453 s, relevés `--de 419 --a 457`). Au sol, le petit titre dit ce qu'il fait surtout pendant une demi-seconde ;
  les touches s'enfoncent au vrai rythme, mais leur lumière ne retombe pas entre deux coups rapprochés (moins de 0,3 s).
  Film du PC collé de plusieurs morceaux : `expert-ecran-partage/remettre-numeros.py <annexes>` avant l'assemblage (numéro d'image = heure de course x 60, contrôle à plat ; refuse s'il y a un trou).
- `expert-ecran-partage/assembler.sh` : contrôle le film, rend le panneau et les sons du jeu (sans musique), assemble.
- `expert-ecran-partage/garde.sh` : attend la fin des captures en cours sur le Mac, refuse de partir sous 2 000 Mio libres, s'arrête et nettoie sous 1 500.

## Le premier bot et son vrai réseau, en écran partagé (plan M2)

`reseau-panneau.js` : même principe, avec le champion d'octobre, que son réseau conduit seul (contrôle plus haut : sorties coupées, il tombe à 63 m).
Ses 15 entrées, ses 16 neurones, ses 304 liaisons jusqu'aux touches ; une liaison est en or quand elle pousse vraiment, à cet instant, vers ce qui
s'allume au bout. Course : graine 901, nuages de nuit, 34 s, exacte dans le navigateur (340 décisions sur 340). Plans : `plan-reseau-essai.json`
(7 à 17 s) et `plan-reseau-long.json` (7 à 27 s). Assemblage : le même `assembler.sh`, avec `PANNEAU=reseau-panneau.js PALIER=1 LABOR=<labo du rejeu>`
et `neurones/octobrenuages-g901.json` à la place des décisions.

## Filmer sur une autre machine

`expert-ecran-partage/paquet-pc/` : `fabriquer.js` réunit les plans, les courses et leur contrôle dans un dossier hors du dépôt ; `LISEZ-MOI.md` est
le mode d'emploi pour cette machine. `outils/octobre.js --cerveau gen011.json#5 --nom s11-v5` rejoue une voiture de la sélection en vrai rejeu.

Le même bot, liaisons coupées (`plan-reseau-coupe.json`, 1 à 10,2 s ; rejeu : `octobre.js 901 --coupe sorties --nom octobrenuages-coupe`) : ses neurones
réagissent encore, mais il ne reste que le réglage fixe de chaque touche. Il garde GAUCHE et ESPACE enfoncées, quitte la route à 1,9 s et tombe à 63 m.

## Poser les sons du jeu sur un film muet du studio

`outils/poser-sons.sh` : à partir du film et de ses annexes (sons.json, images.json, camera.json), pose la conduite, la nitro, le vent et les pièces,
sans musique et sans réencoder l'image (contrôlée octet pour octet). Il lui faut la course rejouée ici, pour l'instant des pièces :
`casting/jouer-lot.js` la joue sans écran (environ 25 s), et `outils/meme-course.js` refuse si ce n'est pas exactement la course filmée.

## Les sons d'un flot de voitures (film « les débuts », 26/12)

`outils/meler-voitures.cjs` : pour un film où plusieurs voitures roulent en même temps avec des départs décalés. Chaque voiture est rendue deux fois avec
`son/conduite.html` (`palier=1`), avec sa nitro puis sans, dans `voix/v<k>.wav` et `voix/r<k>.wav`, à partir d'un `sons.json` sans la voiture hôte
(`propre/`, muet avant le départ et après la fin). L'outil les mêle selon la distance et la place par rapport à la caméra, ajoute les sorties de route,
les atterrissages et les vraies pièces de la voiture suivie, puis éloigne la fin. Ensuite : `son/masteriser.cjs … --cible -15`.
Pas de moteur : le jeu publié n'en a plus. Les explosions hors de l'image restent muettes. Les réglages sont dans `R`, en tête du fichier.
