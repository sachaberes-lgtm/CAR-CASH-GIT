# Chapitre 6 — L'expert : le découpage à l'image près (version 2b : le jeu d'abord)

Tenu par la session `ch6`. 50 s = **3 000 images à 60 i/s**, de 3:20 à 4:10 dans la vidéo (images globales 12 000 à 14 999).
Dans ce fichier, « image » = image du chapitre, de 0 à 2 999 (image globale = 12 000 + image). Le même découpage en code :
`animatique/decoupage.js` (l'animatique et, plus tard, le montage le lisent).

**Version 2 (6/12), consigne de Sacha : « il faut qu'on montre le jeu, des visuels », « pas trop de générations 3D ».** Tout le chapitre est
du vrai jeu filmé par le studio. Les mains dessinées et les barres de vie de la version 1 sont retirées : les deux mains se voient par leurs
**touches en direct posées au-dessus de deux vraies voitures**, et la différence de survie par **deux vraies courses dans la grotte au palier 30**,
chrono à l'écran. Ce qui reste d'illustration : le titre (1 s), et l'échelle posée en surimpression légère sur le jeu (5 s), plus les textes et
les compteurs.

## La grille des temps (PROVISOIRE)

hypervitesse : **174 BPM**, 16 mesures, 22,069 s (`VERSION PRINCIPALE/assets/audio/music/boucles/boucles-donnees.js`, entrée `hypervitesse`).
Un temps = 20,69 images. Hypothèse en attendant la carte des temps de `charte-son` : **le premier temps fort d'hypervitesse tombe à l'image
860 (3:34,33, image globale 12 860)**. Les coupes de la partie 2 sont posées sur `arrondi(860 + k × 20,6897)`.

**Version 2b (6/12, nuit)** : la partie 1 passe de 24 s à 14,3 s et l'expert filmé de 18 s à 27,7 s (la planche v2 montrait trop d'écran
partagé et pas assez de course) ; un plan « le portail » et trois plans seuls (figure haute, raccourci long, course en accéléré) sont ajoutés.

**Verdict du chef sur la v2b (structure accordée), appliqué** : (1) plus aucun coup de blanc (le flash est réservé aux logos) : la mort
humaine est marquée par un cadre rouge, le choc contre la tour par une onde dorée, et le passage crash → échelle est une **coupe franche
après une demi-seconde de silence** (2 490–2 519) ; (2) le titre dépend du pilote filmé : **`6 · MAIN DE ROBOT`** tant que c'est le secours
de `ch1`, `6 · L'EXPERT` si le champion `d1760aa670de` arrive (`decoupage.js` : `pilote`, `nomTitre` ; `?pilote=champion` dans l'animatique) ;
(3) les chiffres de la partie 2 viennent **uniquement du rejeu filmé** (`decoupage.js` : `chiffres`) : tant qu'il n'est pas lu, l'animatique
montre des tirets, et le grand chiffre final ne s'affiche que s'il est vrai pour ce film ; (4) on voit le jeu sous l'échelle.

**Le vrai expert est arrivé (6/12, 4 h 25, session chef)** : pilote = le champion `d1760aa670de` (génome dans `donnees-xeon/`), titre
**`6 · L'EXPERT`**. Le film est en régime max : ses chiffres de fin sont ceux du rejeu en max du casting (`CASTING-expert-max-PRET`). Partie 1 :
les deux champions réels, main humaine `c1f50ef15e62` et main de robot `d1760aa670de`, en épreuve à palier imposé 30 dans la grotte (régime
allégé, celui de l'épreuve ; le studio la tourne avec `rejouer-ecritures.js`). Moyennes : 30,9 s contre 142,0 s (`donnees-xeon/RESUME.md`).

## Partie 1 — Deux mains, deux vraies courses (images 0 à 859, 3:20–3:34)

Deux courses dans la grotte au palier 30, la même graine, filmées par le studio, côte à côte. Au-dessus de chaque voiture, **ses touches en direct**
(les cinq touches du jeu, ← → ↑ ↓ ESPACE, allumées les images exactes où le bot les tient : le journal `touches` du rejeu) : cyan pour la main
humaine, or pour la main de robot. Animatique : graine 7000129 de l'étude, le même cerveau des deux côtés (main humaine : 12,1 s tenues ; main
de robot : 111,2 s, rejouée avec trace cette nuit, le même temps que l'étude). La course humaine
est prise en route pour que **sa vraie mort tombe à l'image 600** (`decoupage.js`, `mortVoulue` ; `animatique.js`, `F_MORT`). **Tranché au
tournage (6/12)** : deux pilotes différents, pas le même cerveau. À gauche le champion à main humaine `c1f50ef15e62` (génération 1, 0 gène muté,
pépinière de 5 générations, 29,9 h). À droite le champion à main de robot `d1760aa670de` (16 gènes mutés et d'autres réglages, 28 générations,
302 h). Le film ne montre donc **pas** « seule la main change ». Les moyennes le disent (verdict partie 1 v1, point 3) : le coffre d'abord
(18,7 S → 1 MIN 20), puis « UNE AUTRE MAIN + 302 H D'ÉVOLUTION ».

| images | durée | image | texte (surimpression) | son |
|---|---|---|---|---|
| 0–9 | 10 | **Transition depuis le chapitre 5** : sa dernière image se défait en gros pixels (8 → 64 px) qui laissent voir la grotte. | — | queue du chapitre 5 coupée net |
| 10–69 | 60 | La grotte au palier 30, poursuite basse sur la voiture de droite, assombrie de 40 % ; **le titre pixel** par-dessus (règle commune : le titre sur le premier plan). | `6 · MAIN DE ROBOT` (secours) ou `6 · L'EXPERT` (champion) | le son de titre de la charte |
| 70–129 | 60 | L'image s'ouvre en deux (accélération puis amorti) : à gauche la course à main humaine, à droite la main de robot, même cadrage. Les deux claviers apparaissent au-dessus des voitures. | `MAIN HUMAINE` · `MAIN DE ROBOT` (en haut de chaque moitié) | moteurs des deux voitures |
| 130–249 | 120 | **Ralenti × 0,25** : une demi-seconde de course en deux. Les touches de gauche changent au plus 10 fois par seconde de jeu, celles de droite 20 fois : on voit le clavier de droite crépiter deux fois plus. | sous chaque titre : `10 DÉCISIONS / s`, `20 DÉCISIONS / s` | un tic-tac par décision, à gauche et à droite |
| 250–309 | 60 | Rampe × 0,25 → × 1. | — | les tic-tac qui s'accélèrent |
| 310–599 | 290 | Temps réel. En bas de chaque moitié, le **chrono dans la grotte**. | `0:00.0` qui défile, de chaque côté | moteurs, nitro |
| 600 | — | **La main humaine meurt** (la vraie mort de la course, contre la roche) : un cadre rouge s'éteint autour de sa moitié (8 images, pas de blanc), elle se fige deux images après le choc, vire au gris (602–621), son chrono passe au rouge et s'arrête. | `12,1 s` | le choc, puis le moteur de gauche coupé |
| 600–689 | 90 | La main de robot continue seule ; 45 images après la mort, sa moitié s'élargit jusqu'à tout l'écran (645–684). | — | un seul moteur, une nappe qui monte |
| 690–829 | 140 | Plein écran sur la course à main de robot, qui tient. Les lignes s'écrivent en bas, légères, posées sur le jeu. | `EN MOYENNE, DANS LA GROTTE AU PALIER 30 :` · `30,9 s → 2 min 22` puis `302 h DE CALCUL` | montée de tension |
| 830–859 | 30 | **Demi-seconde de silence** ; la caméra plonge vers l'avant (zoom de la poursuite). | — | silence |

Le ralenti × 0,25 demande au studio des images intermédiaires (pas d'image répétée : règle du contrôle qualité). S'il ne sait pas : pas de
ralenti, la partie se joue en temps réel dès 130 et la course commence plus tôt (la mort reste à 600).

## Partie 2 — L'expert (images 860 à 2 519, 3:34–4:02)

Course : la course longue à main de robot (le secours de `ch1` cette nuit, `d1760aa670de` s'il arrive), et 4 à 6 bots à main humaine sur la
même graine (scène « l'expert contre la meute » de `casting`). **Seule la route 0 est commune à toutes les voitures** (constat du casting,
`$VIDEO_LABO/casting/CONSTATS.md`) : les plans 860 à 1 521 (lancé, cinq dépassements, rafale, portail) se tournent sur la route 0, à des paliers
bas ; le reste (1 522 à 2 515) se filme voiture seule, plus loin dans sa course. Au-dessus de la voiture, ses touches en direct. En bas à
gauche, trois compteurs vivants (chrono de course, FIGURES, RACCOURCIS : les valeurs du rejeu à l'instant montré).

| temps (k) | images | durée | plan | caméra |
|---|---|---|---|---|
| 0–4 | 860–942 | 83 | L'expert lancé, les compteurs apparaissent. | poursuite basse, au ras de la route |
| 4–8 | 943–1025 | 83 | **Dépassement 1** : les deux claviers à l'écran en même temps, le cyan lent, l'or qui crépite. | travelling latéral, à hauteur des voitures |
| 8–10 | 1026–1066 | 41 | Une figure en vol → `FIGURES +1`. | orbite autour de la voiture |
| 10–12 | 1067–1107 | 41 | Un raccourci → `RACCOURCIS +1`. | drone qui plonge |
| 12–16 | 1108–1190 | 83 | **Dépassement 2**. | caméra fixe au bord de la route |
| 16–20 | 1191–1273 | 83 | **Dépassements 3 et 4** en vol : il passe sous eux. | contre-plongée |
| 20–21 | 1274–1293 | 20 | Rafale : figure. | embarquée |
| 21–22 | 1294–1314 | 21 | Rafale : raccourci. | drone |
| 22–23 | 1315–1335 | 21 | Rafale : nitro. | poursuite basse |
| 23–24 | 1336–1356 | 21 | Rafale : figure. | orbite |
| 24–28 | 1357–1438 | 82 | **Dernier dépassement** : la caméra le laisse filer devant toute la meute. | embarquée, puis la caméra décroche |
| 28–32 | 1439–1521 | 83 | **Le portail** : il quitte la route 0, la meute reste derrière. | poursuite haute qui monte |
| 32–40 | 1522–1687 | 166 | Seul devant, **vitesse maximale** (si le rejeu la donne). | poursuite haute, très large |
| 40–44 | 1688–1769 | 82 | Figure haute. | orbite large |
| 44–48 | 1770–1852 | 83 | Raccourci long. | drone |
| 48–56 | 1853–2018 | 166 | **La course en accéléré** : maps qui changent, le chrono défile vite (fondus de 4 images au rythme d'un temps). | poursuites variées |
| 56–60 | 2019–2100 | 82 | Nitro. | poursuite basse |
| 60–64 | 2101–2183 | 83 | La tour apparaît devant. | drone, plongée |
| 64–66 | 2184–2225 | 42 | **Demi-seconde de silence** : × 0,25. | poursuite basse |
| 66–80 | 2226–2519 | 294 | **Le crash contre la tour** (choc à 2 248, une onde dorée part du choc, pas de flash), au ralenti × 0,25 puis × 0,1, puis **le temps arrêté** (2 308) : la caméra tourne de 90° autour du choc figé (débris, traînées, étincelles). Le chrono s'arrête. Le son s'est éteint : **demi-seconde de silence** (2 490–2 519) avant la coupe. | orbite autour du choc |

Textes de la fin du crash, posés sur le temps arrêté (2 328 puis 2 368) : **le chrono, les figures et les raccourcis de la course
filmée**, lus dans son rejeu. `11 min 40 · 33 FIGURES · 18 RACCOURCIS` (ce que montre l'animatique) seulement si c'est la course du champion
`d1760aa670de` (graine 6000481) ; cette nuit c'est le secours de `ch1` (le pilote de départ de la pépinière à main de robot) : ses propres
chiffres, et rien à l'écran ne l'appelle « l'expert » (on écrit MAIN DE ROBOT, PALIER 30).

## Partie 3 — L'échelle, sur le jeu (images 2 520 à 2 999, 4:02–4:10)

| images | durée | image | surimpression | son |
|---|---|---|---|---|
| 2520–2579 | 60 | **Coupe franche** sur un plan du jeu lent : drone qui s'élève au-dessus de la route 0 de la graine de la course filmée, la meute à main humaine (8 voitures) qui roule en bas, **assombrie de 30 % seulement : elle doit rester visible et belle sous l'échelle**. Si au tournage elle disparaît sous l'échelle, baisser l'opacité de l'échelle (pas la resserrer : `ch7` reprend l'image exacte). | — | **une note grave** |
| 2580–2879 | 300 | **L'échelle de `ch3` en surimpression légère** (sa partition, en diagonale sur tout l'écran : barreau 1 en bas à gauche, 30 en haut à droite ; 60 % d'opacité) : barreaux 1 à 6 qui s'allument un par un (20 images chacun), l'expert en or tout en haut (2 700), un balayage qui remonte de 7 à 29 sans rien allumer (2 760–2 879). | `MAIN HUMAINE : NIVEAUX 1 À 6` (2 620) · `ENTRE LES DEUX : RIEN` (2 800) | — |
| 2880–2999 | 120 | Tenue. **La dernière image est la première du chapitre 7** (« l'échelle avec son trou ») : `ch7` repart de cet état. | — | la note qui s'éteint |

## Ce qui doit être vrai avant de tourner

1. **Le studio sait-il rejouer une épreuve à palier imposé** (le palier 30 forcé à l'entrée de la grotte par `dbgTremble`, chaque image) ? Les
   bots à main humaine n'atteignent jamais le palier 30 d'eux-mêmes : sans cela, pas de main humaine dans la grotte au palier 30. Demandé au studio.
   **Repli accordé par le chef (verdict v2b, point 5)** : si le studio ne sait pas, la partie 1 passe sur la route 0 avec les mêmes deux mains et
   une vraie mort humaine ; `30,9 s → 2 min 22 · 302 h DE CALCUL` se pose alors sur un plan de la course à main de robot dans la grotte s'il existe,
   sinon en carton bref (2 s) sur la course filmée, avec sa source.
2. Le chrono de fin : 699,6 s de course mais 42 601 images de film (710,0 s) le 5/12. Les 10,4 s d'écart sont-elles une seconde chance ? Se lit
   dans le rejeu.
3. La vitesse maximale ne s'écrit que si le rejeu la donne.

## À décider (proposé, pas encore tranché)

- ~~**Partie 1, le côté droit**~~ : tranché au tournage (6/12) : `d1760aa670de` à droite, `c1f50ef15e62` à gauche, deux pilotes ; à l'écran,
  le coffre (18,7 s → 80,6 s) et la ligne « UNE AUTRE MAIN + 302 H D'ÉVOLUTION » (verdict du chef, partie 1 v1, point 3). Ancien texte : l'expert `d1760aa670de` (dès que son génome arrive), sur une graine de grotte où le meilleur pilote à main
  humaine meurt vers 10-15 s et où l'expert tient longtemps ; à défaut, le même cerveau des deux côtés (l'expérience de l'étude, « seule la main
  change »), comme dans l'animatique. La ligne `EN MOYENNE … 30,9 s → 2 min 22` reste vraie dans les deux cas : ce sont les moyennes du meilleur
  à main humaine et de l'expert (PASSATION.md § 2).

## Quel rejeu, quelle caméra (pour le studio)

| images | rejeu | voitures à l'écran | caméras du studio |
|---|---|---|---|
| 10–859 | deux épreuves à palier imposé 30, grotte tenue, même graine 7000129, **deux pilotes** : `c1f50ef15e62` à main humaine / `d1760aa670de` à main de robot (3,2) | une par moitié (rendues séparément, côte à côte au montage) | poursuite basse identique des deux côtés ; ralenti × 0,25 avec images intermédiaires ; plongée vers l'avant (830–859) |
| 860–1 521 | la course longue à main de robot du secours (`CASTING-expert-secours-PRET`) + 4 à 6 bots à main humaine du casting sur la même graine, **route 0** | l'expert de secours et la meute | poursuite basse, travelling latéral, orbite, drone qui plonge, caméra fixe au bord, contre-plongée, embarquée, poursuite haute qui monte (portail) |
| 1 522–2 515 | la même course à main de robot, seule (après la route 0, plusieurs maps), jusqu'à sa mort | une | poursuite haute, drone en plongée, poursuite basse × 0,25, ralenti × 0,1 puis **temps arrêté** avec orbite de 90° |
| 2 520–2 999 | la meute à main humaine, route 0, même graine | la meute | drone qui s'élève lentement ; l'échelle de `ch3` en surimpression (60 %) |

Part du jeu filmé : toutes les images sauf les 10 de la transition (la dernière image du chapitre 5) ; ce qui est dessiné par-dessus : le
titre (1 s), l'échelle (5 s, en surimpression), les touches en direct, les textes et les compteurs.
