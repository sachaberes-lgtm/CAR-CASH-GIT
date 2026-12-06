# Chapitre 6 — L'expert : le découpage à l'image près (version 2 : le jeu d'abord)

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
1 440 (3:44)**. Les coupes de la partie 2 sont posées sur `arrondi(1440 + k × 20,6897)`.

## Partie 1 — Deux mains, deux vraies courses (images 0 à 1 439, 3:20–3:44)

Deux courses dans la grotte au palier 30, la même graine, filmées par le studio, côte à côte. Au-dessus de chaque voiture, **ses touches en direct**
(les cinq touches du jeu, ← → ↑ ↓ ESPACE, allumées les images exactes où le bot les tient : le journal `touches` du rejeu) : cyan pour la main
humaine, or pour la main de robot. Animatique : graine 7000129 de l'étude, le même cerveau des deux côtés (main humaine : 12,1 s tenues ; main
de robot : 111,2 s ; en attendant la fin de cette course, l'animatique prend la main de robot de la graine 11300301, 49,7 s). La mort à
gauche tombe à l'image 1 086, calculée sur la vraie course (`animatique.js`, `F_MORT`). Au tournage : à gauche le meilleur pilote à main humaine, à droite l'expert `d1760aa670de` (voir « À décider »).

| images | durée | image | texte (surimpression) | son |
|---|---|---|---|---|
| 0–9 | 10 | **Transition depuis le chapitre 5** : sa dernière image se défait en gros pixels (8 → 64 px) qui laissent voir la grotte. | — | queue du chapitre 5 coupée net |
| 10–69 | 60 | La grotte au palier 30, poursuite basse sur la voiture de droite, assombrie de 40 % ; **le titre pixel** par-dessus. | `6 · L'EXPERT` | le son de titre de la charte |
| 70–129 | 60 | L'image s'ouvre en deux (12 images, accélération puis amorti) : à gauche la course à main humaine, à droite la main de robot, même cadrage. Les deux claviers apparaissent au-dessus des voitures. | `MAIN HUMAINE` · `MAIN DE ROBOT` (en haut de chaque moitié) | moteurs des deux voitures |
| 130–369 | 240 | **Ralenti × 0,25** : une seconde de course en quatre. Les touches de gauche changent au plus 10 fois par seconde de jeu, celles de droite 20 fois : on voit le clavier de droite crépiter deux fois plus. | sous chaque titre : `10 DÉCISIONS / s`, `20 DÉCISIONS / s` | un tic-tac par décision, à gauche et à droite |
| 370–489 | 120 | Rampe × 0,25 → × 1. | — | les tic-tac qui s'accélèrent |
| 490–1 085 | 596 | Temps réel. En bas de chaque moitié, le **chrono dans la grotte**. | `0:00.0` qui défile, de chaque côté | moteurs, nitro |
| 1 086 | — | **La main humaine meurt** (la vraie mort de la course, contre la roche) : sa moitié se fige deux images après le choc, vire au gris, son chrono passe au rouge et s'arrête. | `12,1 s` | le choc, puis le moteur de gauche coupé |
| 1 086–1 259 | 174 | La main de robot continue seule ; 45 images après la mort, sa moitié s'élargit jusqu'à tout l'écran (1 131–1 170). | — | un seul moteur |
| 1 260–1 409 | 150 | Plein écran sur la course à main de robot, qui tient. Les deux lignes s'écrivent en bas, légères, posées sur le jeu. | `EN MOYENNE AU PALIER 30 : 30 s → 2 min 24` puis `291 h DE CALCUL` | montée de tension |
| 1 410–1 439 | 30 | **Demi-seconde de silence** ; la caméra plonge vers l'avant (zoom de la poursuite). | — | silence |

Le ralenti × 0,25 demande au studio des images intermédiaires (pas d'image répétée : règle du contrôle qualité). S'il ne sait pas : pas de
ralenti, la partie se joue en temps réel dès 130 et la course commence plus tôt (la mort reste vers 1 086).

## Partie 2 — L'expert (images 1 440 à 2 519, 3:44–4:02)

Course : l'expert `d1760aa670de` à main de robot, graine 6000481, et 4 à 6 bots à main humaine sur la même graine (scène « l'expert contre la
meute » de `casting`). **Seule la route 0 est commune à toutes les voitures** (constat du casting, `$VIDEO_LABO/casting/CONSTATS.md`) : les
plans 1 440 à 2 018 (lancé, cinq dépassements, rafale) se tournent sur la route 0, entre ≈ 60 et 110 s de sa course, à des paliers bas ; le
reste (2 019 à 2 515) se filme voiture seule. Au-dessus de chaque voiture, ses touches en direct. En bas à gauche, trois compteurs vivants (chrono
de course, FIGURES, RACCOURCIS : les valeurs du rejeu à l'instant montré).

| temps (k) | images | durée | plan | caméra |
|---|---|---|---|---|
| 0–4 | 1440–1522 | 83 | L'expert lancé, les compteurs apparaissent. | poursuite basse, au ras de la route |
| 4–8 | 1523–1605 | 83 | **Dépassement 1** : les deux claviers à l'écran en même temps, le cyan lent, l'or qui crépite. | travelling latéral, à hauteur des voitures |
| 8–10 | 1606–1646 | 41 | Une figure en vol → `FIGURES +1`. | orbite autour de la voiture |
| 10–12 | 1647–1687 | 41 | Un raccourci → `RACCOURCIS +1`. | drone qui plonge |
| 12–16 | 1688–1770 | 83 | **Dépassement 2**. | caméra fixe au bord de la route |
| 16–20 | 1771–1853 | 83 | **Dépassements 3 et 4** en vol : il passe sous eux. | contre-plongée |
| 20–21 | 1854–1873 | 20 | Rafale : figure. | embarquée |
| 21–22 | 1874–1894 | 21 | Rafale : raccourci. | drone |
| 22–23 | 1895–1915 | 21 | Rafale : nitro. | poursuite basse |
| 23–24 | 1916–1936 | 21 | Rafale : figure. | orbite |
| 24–28 | 1937–2018 | 82 | **Dernier dépassement** : la caméra le laisse filer devant toute la meute. | embarquée, puis la caméra décroche |
| 28–36 | 2019–2184 | 166 | Seul devant, **vitesse maximale** (palier 30). Le chrono défile vite (montage accéléré de la fin de course, fondus de 4 images au rythme d'un temps), maps qui changent. | poursuite haute, très large |
| 36–38 | 2185–2225 | 41 | La tour apparaît devant. | drone, plongée |
| 38–40 | 2226–2267 | 42 | **Demi-seconde de silence** (2 238–2 267) : × 0,25. | poursuite basse |
| 40–52 | 2268–2515 | 248 | **Le crash contre la tour, au ralenti** × 0,1 puis le temps arrêté : la caméra tourne de 90° autour du choc figé (débris, traînées, étincelles). Le chrono s'arrête. | orbite autour du choc |
| — | 2516–2519 | 4 | Blanc. | — |

Textes de la fin du crash, posés sur le temps arrêté (≈ 2 370 puis ≈ 2 410) : **le chrono, les figures et les raccourcis de la course
filmée**, lus dans son rejeu. `11 min 40 · 33 FIGURES · 18 RACCOURCIS` seulement si c'est la course du champion `d1760aa670de` (graine
6000481) ; cette nuit c'est le secours de `ch1` (le pilote de départ de la pépinière à main de robot) : ses propres chiffres, et rien à l'écran
ne l'appelle « l'expert » (on écrit MAIN DE ROBOT, PALIER 30).

## Partie 3 — L'échelle, sur le jeu (images 2 520 à 2 999, 4:02–4:10)

| images | durée | image | surimpression | son |
|---|---|---|---|---|
| 2520–2579 | 60 | Du blanc vers un plan du jeu lent : drone qui s'élève au-dessus de la route 0 de la graine 6000481, la meute à main humaine qui roule en bas, assombri de 50 %. | — | **une note grave** |
| 2580–2879 | 300 | **L'échelle de `ch3` en surimpression légère** (à droite, 60 % d'opacité) : barreaux 1 à 6 qui s'allument un par un (20 images chacun), l'expert en or tout en haut (2 700), un balayage qui remonte de 7 à 29 sans rien allumer (2 760–2 879). | `MAIN HUMAINE : NIVEAUX 1 À 6` (2 620) · `ENTRE LES DEUX : RIEN` (2 800) | — |
| 2880–2999 | 120 | Tenue. **La dernière image est la première du chapitre 7** (« l'échelle avec son trou ») : `ch7` repart de cet état. | — | la note qui s'éteint |

## Ce qui doit être vrai avant de tourner

1. **Le studio sait-il rejouer une épreuve à palier imposé** (le palier 30 forcé à l'entrée de la grotte par `dbgTremble`, chaque image) ? Les
   bots à main humaine n'atteignent jamais le palier 30 d'eux-mêmes : sans cela, pas de main humaine dans la grotte au palier 30. Demandé au studio.
2. Le chrono de fin : 699,6 s de course mais 42 601 images de film (710,0 s) le 5/12. Les 10,4 s d'écart sont-elles une seconde chance ? Se lit
   dans le rejeu.
3. La vitesse maximale ne s'écrit que si le rejeu la donne.

## À décider (proposé, pas encore tranché)

- **Partie 1, le côté droit** : l'expert `d1760aa670de` (dès que son génome arrive), sur une graine de grotte où le meilleur pilote à main
  humaine meurt vers 10-15 s et où l'expert tient longtemps ; à défaut, le même cerveau des deux côtés (l'expérience de l'étude, « seule la main
  change »), comme dans l'animatique. La ligne `EN MOYENNE … 30 s → 2 min 24` reste vraie dans les deux cas : ce sont les moyennes du meilleur
  à main humaine et de l'expert (PASSATION.md § 2).

## Quel rejeu, quelle caméra (pour le studio)

| images | rejeu | voitures à l'écran | caméras du studio |
|---|---|---|---|
| 10–1 439 | deux épreuves à palier imposé 30, grotte tenue, même graine, même cerveau : main humaine / main de robot (3,2) — graine 7000129 de l'étude ou celle que donne `ch1` (`demandes/ch6-pour-ch1.md`) | une par moitié (rendues séparément, côte à côte au montage) | poursuite basse identique des deux côtés ; ralenti × 0,25 avec images intermédiaires ; plongée vers l'avant (1 410–1 439) |
| 1 440–2 018 | la course longue à main de robot du secours (`CASTING-expert-secours-PRET`) + 4 à 6 bots à main humaine du casting sur la même graine, **route 0** | l'expert de secours et la meute | poursuite basse, travelling latéral, orbite, drone qui plonge, caméra fixe au bord, contre-plongée, embarquée |
| 2 019–2 515 | la même course à main de robot, seule (après la route 0), jusqu'à sa mort | une | poursuite haute, drone en plongée, poursuite basse × 0,25, ralenti × 0,1 puis **temps arrêté** avec orbite de 90° |
| 2 520–2 999 | la meute à main humaine, route 0, même graine | la meute | drone qui s'élève lentement ; l'échelle de `ch3` en surimpression (60 %) |

Part du jeu filmé : toutes les images sauf les 10 de la transition (la dernière image du chapitre 5) ; ce qui est dessiné par-dessus : le
titre (1 s), l'échelle (5 s, en surimpression), les touches en direct, les textes et les compteurs.
