# Chapitre 6 — L'expert : le découpage à l'image près

Tenu par la session `ch6`. 50 s = **3 000 images à 60 i/s**, de 3:20 à 4:10 dans la vidéo (images globales 12 000 à 14 999).
Dans ce fichier, « image » = image du chapitre, de 0 à 2 999 (image globale = 12 000 + image).

## La grille des temps (PROVISOIRE)

hypervitesse : **174 BPM**, 16 mesures, 22,069 s (`VERSION PRINCIPALE/assets/audio/music/boucles/boucles-donnees.js`, entrée `hypervitesse`).
Un temps = 20,69 images, une mesure = 82,76 images. Hypothèse en attendant la carte des temps de `charte-son` : **le premier temps fort
d'hypervitesse tombe à l'image 1 440 (3:44)**. Les coupes de la partie 3 sont posées sur `arrondi(1440 + k × 20,6897)`. Quand la carte arrive,
on remplace la colonne « temps » et toutes les coupes suivent (elles sont écrites en temps, pas en images, dans `animatique/decoupage.js`).
Les parties 1, 2 et 4 n'ont pas de musique rythmée au script (tic-tac, montée de tension, note grave) : leurs coupes sont à la seconde.

## Partie 1 — Les deux mains (images 0 à 719, 3:20–3:32)

| images | durée | image | texte | son |
|---|---|---|---|---|
| 0–9 | 10 | **Transition depuis le chapitre 5** : la dernière image du chapitre 5 (le tampon « BOT » sur la course de Léo) se défait en gros pixels vers le noir (fondu par blocs 8 → 64 px, palette du jeu). | — | queue du tampon, coupée net |
| 10–69 | 60 | **Titre pixel du chapitre** (composant de la charte). | `6 · L'EXPERT` | le son de titre de la charte |
| 70–129 | 60 | L'écran se partage : deux panneaux glissent du centre vers les bords (accélération puis amorti, 12 images), un trait vertical de lumière les sépare. Dans chaque panneau, en fond, sa voiture dans la grotte (le film du studio, assombri à 35 %), au premier plan une main en pixel au-dessus des cinq touches du jeu (← → ↑ ↓ ESPACE). | `MAIN HUMAINE` (gauche, cyan) · `MAIN DE ROBOT` (droite, or) | souffle bas |
| 130–399 | 270 | **Ralenti × 1/10** (marqué `× 0,1` en petit sous chaque titre). Les deux courses avancent à un dixième de leur vitesse : la main humaine décide **une fois par seconde** à l'écran, la main de robot **deux fois**. À chaque décision le doigt pixel frappe, un repère s'allume au bord du panneau, les touches tenues restent allumées exactement les images où le bot les tient (journal des touches du rejeu). | sous chaque titre, le compteur de décisions qui monte | **deux tic-tac** : un par décision, à gauche 1 / s, à droite 2 / s (panoramiques gauche / droite) |
| 400–579 | 180 | **Rampe de vitesse** × 0,1 → × 1 (courbe en S, 3 s). Les tic-tac se resserrent jusqu'à devenir un grésillement ; la main humaine reste lisible, la main de robot devient un flou. | `× 0,1` → `× 1` qui défile | les tic-tac qui accélèrent |
| 580–719 | 140 | Temps réel. Les chiffres s'écrivent sous les titres. À 700, les deux mains s'immobilisent. | `10 / s` (gauche) · `20 / s` (droite) | tic-tac à 10 et 20 / s, coupés net à 700 |

Les deux panneaux montrent **le même cerveau** (le même texte de pilote), seule la main change : c'est exactement l'expérience de l'étude
(`ml/ecurie/etude/trajectoire-dans-le-s/`). Source des touches : le journal `touches` de chaque rejeu (`[image, touche, 1|0]`).

## Partie 2 — Les barres de vie (images 720 à 1 439, 3:32–3:44)

| images | durée | image | texte | son |
|---|---|---|---|---|
| 720–779 | 60 | Les panneaux se referment vers le centre et s'effacent ; la grotte au palier 30 occupe tout l'écran (plan drone lent du studio, dans la grotte, assombri, léger flou). Le texte s'écrit lettre à lettre (2 images par lettre). | `DANS LA GROTTE AU PALIER 30` | montée de tension (nappe) |
| 780–1139 | 360 | **Deux barres de vie** l'une sous l'autre, graduées en minutes (pleine longueur = 2 min 30). Le temps de jeu défile × 24 (1 s à l'écran = 24 s de grotte). La barre **MAIN HUMAINE** monte et **s'arrête à 30 s** (image 855) : elle passe au rouge, un éclat, `30 s` reste écrit. La barre **MAIN DE ROBOT** continue jusqu'à **2 min 24** (image 1 140). Les chiffres au bout des barres sont des chronos vivants. | `MAIN HUMAINE · LE MEILLEUR` → `30 s` ; `MAIN DE ROBOT · L'EXPERT` → `2 min 24` | un « clac » sec à 855, la nappe continue |
| 1140–1259 | 120 | Sous les barres, la ligne s'écrit. | `291 h DE CALCUL` | — |
| 1260–1419 | 160 | Tenue. La barre de l'expert pulse doucement ; le fond avance lentement dans la grotte. | — | montée |
| 1420–1439 | 20 | Tout le graphisme est aspiré vers le point de fuite de la grotte (zoom × 1,6, flou radial) : on plonge dans le plan suivant. | — | **demi-seconde de silence** avant l'entrée d'hypervitesse (1 410–1 439) |

## Partie 3 — L'expert (images 1 440 à 2 519, 3:44–4:02)

Course : l'expert `d1760aa670de` à main de robot, graine 6000481, et 4 à 6 bots à main humaine sur la même graine (scène « l'expert contre la
meute » de `casting`). Au-dessus de chaque voiture, **ses touches en direct** (petit clavier de 5 touches qui suit la voiture à l'écran) :
or pour l'expert, cyan pour les mains humaines. En bas à gauche, trois compteurs vivants : chrono de course, FIGURES, RACCOURCIS (valeurs du rejeu
à l'instant montré : ils sautent en avant entre deux plans pris à des moments différents de la course).

| temps (k) | images | durée | plan | caméra |
|---|---|---|---|---|
| 0–4 | 1440–1522 | 83 | L'expert lancé, les compteurs apparaissent (la ligne des compteurs glisse de la gauche). | poursuite basse, au ras de la route |
| 4–8 | 1523–1605 | 83 | **Dépassement 1** : il passe un bot à main humaine. Les deux claviers sont à l'écran en même temps : le cyan clignote lentement, l'or crépite. | travelling latéral, à hauteur des voitures |
| 8–10 | 1606–1646 | 41 | Une figure en vol → `FIGURES +1`. | orbite autour de la voiture |
| 10–12 | 1647–1687 | 41 | Un raccourci → `RACCOURCIS +1`. | drone qui plonge |
| 12–16 | 1688–1770 | 83 | **Dépassement 2**. | caméra fixe au bord de la route, les voitures défilent |
| 16–20 | 1771–1853 | 83 | **Dépassements 3 et 4** en vol : il passe sous eux. | contre-plongée |
| 20–21 | 1854–1873 | 20 | Rafale : figure. | embarquée |
| 21–22 | 1874–1894 | 21 | Rafale : raccourci. | drone |
| 22–23 | 1895–1915 | 21 | Rafale : nitro. | poursuite basse |
| 23–24 | 1916–1936 | 21 | Rafale : figure. | orbite |
| 24–28 | 1937–2018 | 82 | **Dernier dépassement** : la caméra le laisse filer devant toute la meute. | embarquée, puis la caméra décroche en arrière |
| 28–36 | 2019–2184 | 166 | Seul devant, **vitesse maximale** (palier 30). Le chrono défile vite (montage en accéléré de la fin de course, fondus de 4 images au rythme d'un temps), maps qui changent. La vitesse ne s'écrit que si le rejeu la donne. | poursuite haute, très large |
| 36–38 | 2185–2225 | 41 | La tour apparaît devant. | drone, plongée |
| 38–40 | 2226–2267 | 42 | **Demi-seconde de silence** (2 238–2 267) : l'image se fige presque (× 0,25). | poursuite basse |
| 40–52 | 2268–2515 | 248 | **Le crash contre la tour, au ralenti** × 0,1 puis gel ; la caméra tourne de 90° autour du point d'impact pendant le gel. Le chrono s'arrête : `11 min 40`. Les compteurs se figent : `33 FIGURES · 18 RACCOURCIS`. | orbite autour du choc |
| — | 2516–2519 | 4 | Blanc (fondu au blanc de 4 images). | — |

Son de la partie 3 : hypervitesse à plein dès 1 440 (posée par la session chef), moteur et nitro de l'expert, souffle des dépassements ; le
choc à 2 268, puis **silence** jusqu'à 2 519.

## Partie 4 — L'échelle (images 2 520 à 2 999, 4:02–4:10)

| images | durée | image | texte | son |
|---|---|---|---|---|
| 2520–2579 | 60 | Du blanc vers l'échelle du chapitre 3 (composant de `ch3`), tous barreaux éteints. | — | **une note grave** à 2 520 |
| 2580–2699 | 120 | Les barreaux 1 à 6 s'allument un par un, de bas en haut (20 images chacun), leur petite voiture aussi. | `MAIN HUMAINE : NIVEAUX 1 À 6` (à 2 620) | — |
| 2700–2759 | 60 | L'expert s'allume tout en haut, en or. | — | — |
| 2760–2879 | 120 | Un balayage de lumière remonte du barreau 7 au barreau 29 et ne trouve rien : le milieu reste éteint. | `ENTRE LES DEUX : RIEN` (à 2 800) | — |
| 2880–2999 | 120 | Tenue. **La dernière image est la première du chapitre 7** (« l'échelle avec son trou ») : `ch7` repart de cet état exact. | — | la note qui s'éteint |

## Ce qui doit être vrai avant de tourner (à vérifier dans les rejeux)

1. Le chrono de fin : 699,6 s de course mais **42 601 images de film (710,0 s)** pour le film du 5/12. Les 10,4 s d'écart sont-elles une
   seconde chance (le film continue, la course s'arrête) ? Si oui, « morte sur une tour » est la seconde mort, et il y a une première mort à
   montrer ou à éviter au montage. Se lit dans le rejeu.
2. **Les bots à main humaine sur la même route : seulement sur la route 0** (constat du casting, `$VIDEO_LABO/casting/CONSTATS.md` : route 0
   identique dans 288 paires sur 288, route 1 dans 0 sur 208 ; 60 à 130 s de course selon la map). Les plans 1 440 à 2 018 (lancé, les cinq
   dépassements, la rafale) se tournent donc sur la route 0, entre ≈ 60 et 110 s de la course de l'expert, à des paliers bas ; le reste
   (2 019 à 2 515 : seul devant, la tour, le crash) se filme voiture seule. Le chrono affiché suit ces temps-là. Jeu des tournages :
   cashcar-v1627 (sha e7e1eed4718f).
3. Les bots à main humaine meurent entre ≈ 100 et 240 s (`video-neurones/LISEZ-MOI.md`) : tous les dépassements sont dans les premières minutes.
4. La vitesse maximale affichée ne s'écrit que si le rejeu la donne.
