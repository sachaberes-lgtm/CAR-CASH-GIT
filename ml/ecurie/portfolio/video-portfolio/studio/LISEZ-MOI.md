# Le studio de tournage

Un outil à part (il ne touche ni `code/`, ni `VERSION PRINCIPALE/`, ni `ml/bot`, `ml/evolution`, `ml/labo`) qui filme **plusieurs courses de bots
réunies dans une seule scène 3D du vrai jeu**, avec une caméra de cinéma, image par image, en 4K ramenée en 1080p, avec flou de mouvement.

Fait le 6/12/2026 par la session `studio` de la vidéo portfolio. Le suivi du travail : `SUIVI.md` (à côté).

## En une commande

Depuis la racine du dépôt, la variable `VIDEO_LABO` pointant sur le labo commun :

    VIDEO_LABO=<labo commun> node ml/ecurie/portfolio/video-portfolio/studio/tourner.js <plan.json>

Le film et ses annexes arrivent dans `$VIDEO_LABO/studio/films/<nom du plan>/` (ou `--sortie <dossier>`, par exemple votre dossier du labo) :

| fichier | ce que c'est |
|---|---|
| `<nom>.mp4` | le film : 1920 × 1080, 60 i/s constantes, H.264 High, yuv420p, BT.709 plage limitée, sans son (`-refuse.mp4` s'il n'a pas passé le contrôle) ; `<nom>.mov` en ProRes 422 HQ si `sortie.codec` vaut `"prores"` |
| `planche.jpg` | la planche contact : une image par seconde, avec le temps du film, le temps de la course et le numéro du plan |
| `controle.json` | le contrôle d'exactitude de chaque voiture (voir plus bas) |
| `sons.json` | la piste des sons : l'état de chaque voiture à chaque image du film (mode, nitro, argent, km/h, distance à la caméra, visible, boom) |
| `images.json` | pour chaque image du film : le temps de la course montré, l'image du jeu, le plan de caméra, et **la position à l'écran de chaque voiture** (`ecran` : `[x, y]` du point 1,6 m au-dessus du toit, `[x, y]` du centre, visible 0/1, en pixels de l'image de sortie ; l'ordre est `voitures`) : pour poser étiquettes, touches, particules |
| `camera.json` | pour chaque image du film : la caméra (position, visée, haut, champ, roulis, en mètres du monde) et la pose de chaque voiture |
| `tourner.log`, `serveur.log` | les journaux |

Options :

| option | effet |
|---|---|
| `--essai 120` | les 120 premières images seulement, pour voir vite |
| `--sous-images 4` | remplace `sortie.sousImages` (le flou de mouvement ; 1 = aucun) |
| `--camera-seule` | la passe 1 et `camera.json`, sans rendu : relire un plan de caméra en quelques minutes, sans le verrou du tournage |
| `--controle-seul` | le contrôle, sans film |
| `--sonde` | une image du jeu et son état, pour chercher une panne |
| `--a-la-fois 3` | courses sans écran calculées en parallèle (3 au plus) |
| `--sortie <dossier>`, `--labo <labo des rejeux>` | où écrire, où lire les rejeux |
| `--navigateur <chemin>` | un Chrome / Edge / Chromium précis (sinon trouvé seul) |
| `--priorite 1\|2\|3` | rang dans la file du tournage (ou `"priorite"` dans le plan) : 1 essai à soumettre, 2 plan accordé (défaut), 3 brouillon ou pose longue |
| `--horodatage <ms>` | un plan sorti de la file puis remis y reprend son rang : l'heure (ms) de son premier ticket (le nombre à 13 chiffres du nom du ticket) |
| `--sans-verrou-tournage`, `--verrou-banc <script>` | pour une autre machine : pas de verrou commun, ou un autre script de place |

**Sur une autre machine (Windows, Ryzen ou Xeon)** : Node 18+, Chrome ou Edge (trouvé dans Program Files / LocalAppData), `ffmpeg` et `ffprobe`
dans le PATH. Le disque est lu par Node (8 Go libres au moins) ; `verrou-banc.sh` n'est pris que s'il existe. Même commande, même plan, même film.

## Ce qui se passe

1. **Les courses sans écran** (la référence) : chaque rejeu est rejoué par `ml/labo/rejouer.js --serie`, trois à la fois, hors des verrous.
   Plusieurs minutes par course la première fois, puis gardé (`<labo>/tampon/`).
2. **La file et les verrous** : 8 Go libres au moins (sinon rien n'est tourné) ; un ticket dans `$VIDEO_LABO/file-tournage/`
   (`<prio>-<horodatage>-<plan>-<pid>`, 6/12, consigne de la session chef) : seule la tête de file (priorité la plus forte, puis la plus
   ancienne) prend `$VIDEO_LABO/verrou-tournage` (un tournage à la fois) ; tickets et verrou d'un processus mort jetés. Puis une place de
   `verrou-banc.sh` (l'heure de la place est récrite toutes les 10 minutes). Tout est rendu à la fin, même après un échec.
3. **Passe 1, le contrôle et les poses** : un navigateur sans fenêtre, profil neuf, muet. Une chauffe (le jeu chargé une fois puis jeté :
   le piège du départ à froid), puis chaque voiture rejoue sa course **entière** dans le vrai jeu, sans dessin, avec le même code de mise en route
   que la salle de projection (recalage du hasard compris). À chaque décision son état part au contrôle ; à chaque image de la fenêtre du plan, la
   pose de sa caisse et de ses 64 pièces (roues, ailes, jets…) est relevée.
4. **Passe 2, le tournage** : le jeu de la voiture **hôte** est rejoué jusqu'au plan et fournit le monde (route, décor, ciel, lumière, ombres).
   Toutes les voitures (l'hôte comprise) y sont posées en **clones de la caisse du jeu**, aux poses relevées, interpolées entre deux images du jeu :
   elles se croisent comme des fantômes. Les effets attachés à la seule caisse de l'hôte (rubans de nitro, feu, traces, éclairs) sont masqués ;
   chaque voiture reçoit à la place les mêmes traînées lumineuses du studio. Chaque image du film = `sousImages` rendus du jeu en 3840 × 2160
   (ACES et bloom du jeu), mélangés en lumière linéaire (flou de mouvement, obturateur à 180° par défaut), ramenés en 1920 × 1080, étalonnés,
   envoyés à ffmpeg. Aucune image n'est écrite sur le disque.
5. **Le contrôle de l'hôte** : pendant le tournage, sa course doit rester décision par décision celle de la passe 1, et sa route la même.

## Le contrôle d'exactitude (écrit dans l'outil)

Une voiture n'est filmée que si sa course dans le navigateur est **la même que sans écran** : chaque décision identique (image, mode, s, lat,
vitesse, nitro, argent), **autant de décisions** des deux côtés, **aucune image coupée** (contexte WebGL perdu), aucun écart du hasard. L'écart en
mètres est donné aussi, mais « 0 m » seul ne suffit pas. Une voiture qui échoue deux fois arrête tout : aucun film. Le verdict de chacune est dans
`controle.json`.

## Écrire un plan

Un fichier JSON. Exemple complet : `plans/essai-meute-10s.json`.

```json
{
  "nom": "ch1-meute",
  "ips": 60,
  "duree": 6,
  "sortie": {"largeur": 1920, "hauteur": 1080, "rendu": [3840, 2160], "sousImages": 5, "obturateur": 0.5},
  "voitures": [
    {"rejeu": "m1-g6000740", "nom": "flèche tenue"},
    {"rejeu": "m2-g6000740", "teinte": {"couleur": "#22e6ff", "force": 0.35}},
    {"rejeu": "m3-g6000740", "teinte": {"mode": "fantome", "opacite": 0.35, "couleur": "#9d4dff"}},
    {"rejeu": "m4-g6000740", "teinte": {"mode": "desagrege", "debut": 3.5, "duree": 1.2}}
  ],
  "hote": "m1-g6000740",
  "temps":  [ {"a": 0, "course": 4.0}, {"a": 2, "course": 6.0}, {"a": 4, "course": 6.5}, {"a": 5, "gel": true}, {"a": 6, "course": 7.5} ],
  "plans":  [ {"de": 0, "a": 2, "camera": "poursuite", "cible": "groupe"},
              {"de": 2, "a": 6, "camera": "orbite", "cible": "m2-g6000740", "rayon": 14, "angle": [0, 360]} ],
  "trainee": {"duree": 0.4, "longueur": 12, "largeur": 0.09, "eclat": 1.3},
  "ombres": {"carte": 4096, "rayon": 80}
}
```

- **`voitures`** : les rejeux, par leur nom de fichier sans `.json`, dans `$VIDEO_LABO/studio/labo/rejeux/` (ou `--labo`). Un rejeu se fabrique
  avec `faire-rejeu.js` (ci-dessous) ou vient du casting (le copier dans le labo du studio).
  - `teinte.couleur` + `force` (0 à 1) : la couleur de génération, mêlée à la peinture. `trainee` : la couleur de la traînée (sinon la palette).
  - `teinte.mode: "fantome"` : translucide (`opacite`).
  - `teinte.mode: "desagrege"` : vire au gris à partir de `debut` (s du film) et s'efface en `duree` s (marche aussi pendant un gel).
  - `teinte.apparait` (s du film) et `fondu` (0,2 s) : la voiture est invisible avant, puis apparaît en fondu, traînée comprise.
  - `teinte.vers: {"couleur": "#…", "de": 2, "a": 3}` : la couleur glisse de `couleur` à celle-ci entre deux instants du film (la traînée garde la sienne).
  - `"visible": false` : la voiture ne se montre pas (elle peut servir de cible).
- **`hote`** : la course qui fournit le monde. Elle doit vivre pendant tout le plan.
- **`temps`** : le temps de la course (s) en fonction du temps du film (`a`, s). Entre deux points, une courbe douce qui ne recule jamais :
  - `course` qui avance d'autant que `a` = temps réel ; moins vite = ralenti ; plus vite = accéléré ;
  - `{"a": 5, "gel": true}` = le temps de la course est figé depuis le point d'avant (le temps arrêté : la caméra peut tourner autour) ;
  - `"net": true` sur un point = un speed ramp franc (pas d'adoucissement à ce point).
  - **image par image** : `"temps": {"table": [3.0, 3.0167, …]}` (le temps de course de chaque image du film) ou
    `"temps": {"depart": 3.0, "vitesses": [1, 1, 0.9, …, 0, 0, …]}` (la vitesse du temps à chaque image : 1 = réel, 0 = figé).
- **`plans`** : les plans de caméra, bout à bout (`de`, `a` en s du film). Coupe franche entre deux plans. Chaque plan est **lissé sans
  déphasage** (`lissage`, en images, 9 par défaut, jamais à travers une coupe). `cible` : un rejeu, ou `"groupe"` (le centre des voitures
  visibles : la médiane, puis une moyenne pondérée qui oublie une voiture partie à plus de `groupeRayon` = 35 m), ou `"tete"` (la voiture de
  tête : la plus avancée dans le sens de marche du groupe au MILIEU du plan, suivie tout le plan ; le journal la nomme).
  Ou `"barycentre"` (6/12) : la moyenne des positions de TOUTES les voitures (celles de `baryVoitures` du plan de caméra, sinon
  `plan.barycentre`, sinon toutes celles dont `visible` n'est pas `false`), sans tri ni seuil : aucun saut quand une voiture passe d'un bord
  à l'autre (une voiture morte reste à sa dernière pose). Puis lissée dans le temps par une gaussienne de `baryLissage` s (plan de caméra,
  sinon `plan.barycentreLissage`, 1 s par défaut).
- **Un réglage animé** : une valeur fixe (`12`) ; `[début, fin]` (glisse en douceur sur la durée du plan) ; `[k0, k1, …, kn]` (des clés également
  espacées, courbe de Catmull-Rom) ; ou `{"cles": [[0, 55], [0.3, 60], [1, 85]]}` (des clés à des instants choisis, 0 à 1 du plan). Vaut pour
  `fov`, `recul`, `hauteur`, `cote`, `vise`, `rayon`, `avance`, `roulis`.
- **Le repère de la route** : les décalages (derrière, au-dessus, à côté) se comptent dans le repère du mouvement de la cible (son avant en 3D, le
  haut perpendiculaire à cet avant) : sur une route en pente la caméra reste au-dessus de la route. `"plat": true` sur un plan = l'ancien repère
  (avant à l'horizontale, haut vertical). La `montee` garde la verticale du monde.
- **`"haut": "caisse"`** (6/12, chef et ch6 ; ou `"haut": "<rejeu>"`) sur un plan : la caméra prend le haut de la voiture, lissé sur
  `hautLissage` images (8 par défaut, gaussienne, jamais à travers une coupe), pour sa position ET pour l'image : une caisse qui se retourne en
  vol reste à l'endroit à l'écran, le monde bascule, et la route au-dessus devient un sol. Preuve : `films/haut-caisse-essai`.
- **`secousses`** (au niveau du plan entier) : `[{"a": 6.4, "duree": 0.1, "amplitude": 0.12, "roulis": 1.2}]` : un choc amorti, le même à chaque
  rendu (un atterrissage : ~6 images).

| `camera` | réglages (défaut) |
|---|---|
| `poursuite` | derrière, basse : `recul` (9), `hauteur` (2,2), `cote` (0), `vise` (6 m devant), `fov` (58) |
| `drone` | haut, qui plonge : `hauteur` ([60,25]), `recul` ([-30,10] : négatif = devant la voiture), `cote`, `vise` (15), `fov` (55) |
| `travelling` | au ras de la route, sur le côté, à la vitesse de la cible : `cote` (9), `hauteur` (0,7), `avance` ([-4,4]), `fov` (40) |
| `orbite` | autour de la cible : `rayon` (11), `hauteur` (2,5), `angle` ([a0,a1] en degrés, 0 = derrière) ou `tours`, `lineaire`, `fov` (50) |
| `embarquee` | posée sur la caisse : `decalage` ([x, haut, avant] = [0, 1,25, -0,3]), `fov` (70) ; pas lissée |
| `fixe` | un point fixe, pris par rapport à la cible à l'instant `pris` (0 à 1 du plan) : `decalage` ([côté, haut, avant] = [8, 1,2, 0]), `fov` (35) |
| `fouet` | un filé (whip pan) entre le plan d'avant et le plan d'après : la visée tourne de l'une à l'autre (6 images, par exemple `de: 4, a: 4.1`) |
| `montee` | de la poursuite jusqu'au ciel au-dessus du groupe : `hauteur` ([3, 900]), `recul` (10), `devant` (250 m visés au loin), `fov` ([55,65]) |

Tous ont aussi `roulis` (degrés, animable : `{"cles": [[0, 0], [0.55, 0], [1, 90]]}` couche l'image d'un quart de tour à la fin du plan).

- **`sortie.sousImages`** : sous-images par image (5 par défaut ; 1 = pas de flou de mouvement). `obturateur` : 0,5 = 180°. Les sous-images
  suivent la loi des temps : au ralenti les voitures sont presque nettes, au temps figé tout à fait nettes, et seule la caméra qui bouge fait un flou.
- **`sortie.codec`** : `"h264"` (défaut : **CRF 8**, preset et couleurs lus dans `reglages/reglages.json` s'il existe) ou `"prores"`
  (ProRes 422 HQ, 10 bits ; le navigateur ne le lit pas : pour les essais seulement).
- **`"avance": 7.62` sur une voiture** (6/12, ch6 : la course de fantômes du casting) : au temps T de l'hôte, cette voiture est à T + 7,62 s de
  SA course. Elle est relevée à ses propres images puis rangée à celles de l'hôte (poses, état, routes, fin ; la fraction d'image passe dans
  l'interpolation) : caméras, traversées, sons et `images.json` (champ `avance`) la lisent à sa place. L'hôte n'a pas d'avance (refus).
- **La main du rejeu** (6/12, trouvée par ch2) : une course à main de robot D,A (`--robot`) est rejouée en regardant le jeu toutes les D
  images, comme elle a été faite (`main-du-rejeu.js` : champ `main`, sinon « main de robot D,A » dans `pourquoi`), sans écran
  (`rejouer-main.js`, `rejouer-ecritures.js`) et dans le navigateur (`pas()`, une cadence par voiture).
- **`"sonde": {"images": [1, 1764, 1770], "expr": "…"}` dans le plan** (6/12, la mine 7000172 ; autre chose que `--sonde`) : l'expression
  est lue dans le jeu de chaque voiture après ces images de la passe 1 et notée au journal (« sonde <rejeu> image <f> : … »). Avec
  `--camera-seule`, c'est la façon de comparer le décor ou l'état du navigateur à la course sans écran quand un contrôle diffère.
  `"film": [0, 30, 90]` lit la même expression dans le jeu de l'hôte après ces images du film (passe 2).
- **`"utile": [45, 659]` dans le plan** (6/12, session chef) : la partie du film montrée au montage (sans l'élan coupé). Les traversées ne font
  échouer le plan que dedans ; ailleurs, un avertissement (`horsUtile` dans `controle.json`). Sans `utile` : tout le film.
- **Le cadre à l'écran (6/12, verdict meute v2 du chef)** : à chaque image du film, `images.json` donne par voiture `largeur` (largeur à
  l'écran de la carrosserie, en px de l'image de sortie, sans jets ni lueurs), `cachee` (1 si le décor la cache : deux rayons caméra →
  caisse, centre et toit, arrêtés par une maille opaque du décor à plus de 1 m de la caisse), `bord` (1 si elle déborde du cadre), et
  `cameraDecor` (1 si la caméra est dans le décor : une maille à moins de 1,5 m devant elle, ou prise entre deux surfaces à moins de 3 m
  au-dessus et au-dessous ; 2 si elle est DERRIÈRE une surface : un des six rayons, devant, derrière, haut, bas, côtés, touche le dos
  d'une face à moins de 2 m, comme sous la chaussée ou dans une roche ; 3 si elle a TRAVERSÉ une surface depuis l'image d'avant, dans le même
  plan : une caméra rapide passe la chaussée entre deux images. Pour ces rayons-là, toutes les faces comptent des deux côtés).
  ⚠ Les rayons ont besoin des sommets des pistes, que le jeu jette une fois envoyés au GPU (`memLibere`) : la passe 2 charge donc le jeu
  avec `&memoire=ancien`, qui ne change que la mémoire (`"memoireAncien": false` dans le plan = sans, et alors la route ne bloque aucun
  rayon). `controle.json` → `_plan.passe2` dit si le monde du film a refait EXACTEMENT la course de l'hôte : décisions, hasard, image coupée,
  route, et avec quelle mémoire (`memoire`). Le bilan est dans `controle.json` → `_plan.cadre`, sur la partie `utile` :
  taille (la caisse sujet, cible du plan de caméra, ≥ 120 px, les autres montrées ≥ 60 px), occultation (une caisse montrée cachée),
  écran (deux caisses montrées dont les centres à l'écran sont plus proches que la moitié de la plus large), chacune en échec au-delà de
  6 images d'affilée ; caméra dans le décor en échec dès 1 image.
  `"cadre": {"taille": {"sujet": 120, "autres": 60}, "max": 6, "maxCamera": 1, "exige": ["taille", "occultation", "ecran", "camera"]}`
  dans le plan choisit ce qui fait échouer. Par plan de caméra (6/12, meute v3) : `"montrees": [rejeux]` = les caisses que ce plan montre ;
  les autres y sont des figurants, comptés ni pour la taille, ni pour l'occultation, ni pour le recouvrement : un traînard qui sort du cadre ne fait
  pas échouer. `"sujets": [rejeux]` = tenues à la taille du sujet en plus de la `cible`, par exemple pour une cible `barycentre`. **Sans `cadre`, tout est mesuré, seule la caméra dans le décor fait échouer.** Le film reste,
  `tourner.js` sort en 1 et le dit (« CADRE (…) → PLAN EN ECHEC »).
- **Le cadre, suite (6/12, verdict meute v3 de la chef)** :
  - **largeur** = l'étendue horizontale, à l'écran, des SOMMETS de la carrosserie (dédoublonnés à 5 cm, 3 000 au plus), sans les ailes de vol
    (une pièce dont le centre est à plus de 1,2 m de l'axe). Les ailes restent à l'image. La boîte en 8 coins dépassait l'œil de 5 à 44 % sur
    une caisse en roulis (avec les ailes, de 50 à 60 %). `?boiteDiag=1` (`tourner.js --boite-diag`) journalise la boîte et ses pièces.
  - **toutes les caisses à l'écran comptent** (taille, bord, recouvrement), figurant ou pas ; `"cadre": {"figurants": "libres"}`
    = l'ancienne règle (seules les `montrees` du plan). L'**occultation** ne compte que les caisses que le plan montre (cible, `sujets`,
    `montrees`) : une caisse au loin, cachée par la route, n'est pas à l'écran (meute v4 : le témoin, à 55 m, caché 16 images par la route dans le dernier plan, dont seule la tête est le sujet).
  - **bord** : une caisse coupée par le bord du cadre plus de `maxBord` (3) images d'affilée ; échec si `exige` contient `"bord"`.
  - **croix** : `angleHaut` (images.json) = l'angle entre l'axe caméra → caisse et le haut de la caisse ; sous 30° (de dessus) ou au-delà
    de 150° (de dessous), plus de `max` images : échec pour un SUJET si `exige` contient `"croix"`, avertissement pour les autres.
  - **devant l'objectif** : `devantObjectif` (images.json) = la part de 5 × 5 rayons à travers l'image qui touchent le décor à moins de 4 m ;
    avertissement au-delà de 10 %.
  - **bougé** : `bouge` (images.json), en px de l'image de sortie sur la fenêtre de l'obturateur : `caisses` = le déplacement du centre de
    chaque caisse à l'écran ; `cadre` = le plus grand déplacement de neuf points du cadre par la seule ROTATION de la caméra (panoramique,
    bascule, roulis : tout le cadre file ; le décor qui défile dans un travelling n'en est pas). Bilan `_plan.cadre.bouge` : un sujet au-delà
    de `bougeMax` (15) px, le cadre au-delà de `bougeCadreMax` (30) px. Échec si `exige` contient `"flou"` (sujet, plus de `max` images),
    avertissement sinon.
  - **coupes posées pile sur une image** (`CAMERAS.coupesPile`, `_plan.coupesPile`, annoncées dans `serveur.log` du film) : une coupe à moins de
    1/1 000 s de l'instant d'une image. « SECOUSSE » = l'image de la coupe va au plan d'AVANT. Poser les coupes au milieu de deux images,
    (n − 0,5)/60. `node outils/coupes-pile.cjs <plans>` les cherche dans des plans sans les tourner. Preuve : `films/coupe-pile-ch1-m1`
    (ch1-m1 avec l'ancienne coupe à 0,666667 s : image 40 → plan 0, attendu 1, comme dans `images.json`).
  - **hors navigateur** : `$VIDEO_LABO/studio/outils/precadre.cjs <plan> <camera.json déjà tournés>` estime, par plan de caméra, largeur, bord
    (et sa plus longue suite), croix, sens de la course à l'écran, bougé, vitesse de la caméra, et le changement d'axe à chaque coupe. Les
    poses viennent de films déjà tournés de la même course ; ni décor ni occultation.
- **Les rejeux utilisés (6/12, chef ; piège trouvé par ch3)** : trois fichiers différents s'appellent `expert-g6000481.json`
  (`studio/labo` = la course en ALLÉGÉ, `casting/max` = la scène de 70 s en max, `casting/max-expert` = la course entière en max).
  `tourner.js` note au journal, pour chaque voiture, le chemin, l'empreinte sha1 et le régime du rejeu, et les écrit dans `controle.json` →
  `_plan.rejeux`. Il **REFUSE** (code 2, avant toute file) un plan dont un rejeu `expert-*` ou au régime allégé viendrait du labo par défaut
  (sans `--labo`), sauf si le plan dit `"regime": "allege"` (l'exception écrite pour les épreuves à palier imposé).
- **La colonne `boom` de `sons.json` (6/12, ch5)** : la caisse est dessinée entre deux pas de jeu, la page porte l'état du pas suivant. Le
  `mode` passe donc à 3 un pas trop tôt pour l'image : au ralenti × 0,1, dix images où la caisse vole encore vers le choc (mine A 7000645 :
  mode 3 au film 215, la caisse touche au film 225, compteur à 0). 7e colonne, au pas où la caisse dessinée arrive : 0 rien, 1 coup contre
  une paroi (la caisse s'écrase 0,11 s, `gameplay/impact.js`), 2 boule de feu. **Le son du crash se pose sur `boom` 0 → 1 ou 2**, pas sur
  `mode` → 3. Après la fin du rejeu, l'état n'est plus relevé (boom 0) : la boule de feu qui suit se pose à l'image. `--kmh-seul` ajoute la
  colonne aux films déjà tournés. ⚠ Les EFFETS du jeu (étoile du choc, étincelles) sont dessinés au pas suivant, la caisse entre deux pas :
  au ralenti profond, l'étoile paraît jusqu'à une image de jeu avant que la caisse la touche.
- **Choc en avance au ralenti (6/12, chef)** : `controle.json` → `_plan.chocRalenti`, pour chaque voiture qui meurt dans le film :
  l'image du film où la page porte le pas de la mort (étoile du choc, phares éteints), le ralenti, les images du film par pas de jeu,
  contre une paroi ou non, `distanceDessinee_m` (la caisse DESSINÉE à cette image → point du choc) et `distanceAuPas_m` (la caisse du jeu
  au pas de la mort). Avertissement sous × 0,5, annoncé par `tourner.js` ; jamais un échec. Mine A 7000645 (`films/choc-ralenti-mine-a`) :
  image 215, × 0,1, 10 images par pas, caisse dessinée à 7,49 m de la roche. Repli accordé : passer le choc à vitesse réelle au montage.
- **`--kmh-seul --film <dossier>` (6/12, chef)** : réécrit la colonne km/h du `sons.json` d'un film déjà tourné, sans rendu (passe 1 seule ;
  l'ancien fichier gardé en `sons-avant-kmh.json` ; contrôle dans `<film>-kmh/`). Mode d'emploi et liste des films : `$VIDEO_LABO/etat/studio-regle-kmh.md`.
- **Le flou de mouvement (6/12, chef et ch5)** : les sous-images couvrent le temps de jeu de l'image du film (au ralenti ×0,25, le quart d'une
  image de jeu). Leur NOMBRE monte seul, image par image, pour qu'une caisse montrée ne saute pas plus de `sortie.pasFlou` px (3, mesurés sur
  une image de 1920) d'une sous-image à l'autre, jusqu'à `sortie.sousImagesMax` (25) ; `sortie.sousImagesAuto: false` = l'ancien nombre fixe.
  `"obturateur"` par plan de caméra (sinon `sortie.obturateur`, 0,5 = 180° ; 0,1 = caisse presque nette). Bilan : `_plan.flou`.
- **Caméra `fixe` à cadre verrouillé (6/12, ch5)** : `"visee": "figee"` (+ `"viseDecalage": [côté, haut, avant]`), ou `"vise": [x, y, z]`.
- **Les km/h de `sons.json` (6/12 9 h, sonde `kmh-sonde-mine-b`)** : c'est le chiffre que le compteur du jeu ÉCRIT (`elSpeed`), lu
  directement. Le studio met `loop._nu` à false dans chaque page (comme le crochet de banc `o.compteur` du jeu, `rubans-nets.js`) : seuls
  le texte du compteur et celui de l'argent s'écrivent en plus, rien ne change dans la course. Et chaque ligne de `sons.json` prend
  l'image de jeu que la page porte à cette image du film (avec le décor entre deux images, celle vers laquelle la voiture est dessinée).
  Avant : une image de jeu trop tôt, et une formule fausse quand la vitesse change après le compteur (image 50 de la mine-b : 1 665 contre
  1 595 affichés). Les autres colonnes (mode, nitro, argent) suivent la même image : leurs changements arrivent 1/60 s plus tard qu'avant.
- **L'étalonnage commun (6/12, demande de charte-son)** : tout film sort avec l'étalonnage de la vidéo entière, le même que les autres
  chapitres. Lueur en lumière linéaire (seuil de luminance 0,55, force 0,30, flou gaussien sigma 7 px au quart de taille, deux passes H + V),
  puis `etalonner()` de `reglages/etalonnage.js` (point noir, courbe en S autour d'un pivot, vibrance, teinte des ombres et des lumières) sur
  les valeurs sRGB d'affichage, puis un tramage FIXE d'un demi-pas (pas de grain qui bouge d'une image à l'autre). **Pas de vignette.**
  Les valeurs viennent de `reglages/reglages.json` (`etalonnage`, `lueur`) ; tant que ce fichier n'est pas sur la branche, le serveur
  (`/__reglages`) prend celles de charte-son du 6/12 et `etalonnage-commun.js` (copie, à ne pas modifier). Le contrôle les écrit dans
  `controle.json` (`_plan.etalonnage`). **Le bloc `etalonnage` d'un plan est ignoré** ; `"etalonnageStudio": {…}` (l'ancien : exposition,
  contraste, noirs, saturation, vignette, grain) reste possible pour un essai, jamais pour le film.
  Essai : `node tourner.js <plan> --essai-etalonnage` passe 32 400 pavés de couleurs connues dans l'accumulateur (lueur coupée) et donne
  l'écart avec `etalonner()` en JS (attendu : moins d'un pas sur 255).
- **`trainee`** (verdict meute v1 : « le jeu reste au premier plan, les traînées sont un accent ») : `duree` 0,4 s (bornée à 0,45), `longueur`
  12 m (bornée), `largeur` 0,09 m de demi-largeur par ruban (bornée au 1/8 de la largeur de la caisse : les deux rubans ensemble font au plus
  la moitié de la caisse), pointe qui s'effile, opacité qui baisse avec l'âge, `eclat` 1,3. `"libre": true` lève les bornes (à justifier).
  `"on": false` : aucune traînée ; `teinte.trainee: false` : pas de traînée pour cette voiture.
- **Les effets du jeu** (rubans de nitro, feu de pixels, traînées pop, lumières) de la caisse hôte sont **rendus** (verdict meute v1 : « c'est le
  jeu qu'on vend »). `effetsJeu: false` les masque. **`effetsVitesse: true`** : garder le flou radial de vitesse du jeu.
- **`decorEntre`** (vrai par défaut) : au ralenti, le décor qui bouge (objets, instances, particules, uniformes des matières) est posé entre deux
  images du jeu à chaque sous-image, puis remis à l'identique (la course n'en voit rien : l'hôte est recontrôlé). Un saut de plus de 30 m (objet
  recyclé) n'est pas interpolé. `"decorEntre": false` (ou `?decor=0`) : l'ancien rendu, décor par images entières.
- **`chauffe`** (90 par défaut) : les images du jeu jouées EN DESSINANT avant le début du plan. Limite connue : les ~35 premières images
  dessinées après le chargement du jeu sortent vides (le fond seul), quelle que soit la caméra ; la cause dans le jeu n'est pas trouvée. Un
  plan qui commence avant 1,5 s de course garde donc une partie vide (le journal le dit).
- **`traversees`** : `{"max": 3}` — le contrôle des caisses qui se traversent (voir plus bas).

## Le contrôle des caisses qui se traversent (écrit dans l'outil)

Règle de `traversees.js` (ch1), dans chaque tournage et en `--camera-seule` : à chaque image du film, deux voitures **montrées** (pas
`visible: false`, pas en mode `fantome`, vivantes, sur la route de l'hôte) dont les boîtes se coupent — axe = sens de marche, côtes = moyenne
des longueur, largeur, hauteur de leurs fiches CARS. Une paire qui se coupe, l’une au moins dans le cadre, plus de `traversees.max` images d’affilée (3, session chef) : **le plan est
signalé en échec** (`controle.json` → `_plan.traversees`, journal « TRAVERSEE », code de sortie 1) ; le film est fait quand même. Règle de
Sacha : 0 m d'écart, aucun décalage d'affichage ; on choisit l'instant et la meute. Essayez une fenêtre en `--camera-seule` avant de la rendre.

## La pose longue (ch4, ch7)

Des centaines de traînées de la route 0, tirées des **trajectoires sans écran du casting** (format `cashcar-jeurec-1`, `.json.gz`), posées à
plat dans le monde de l'hôte et dessinées selon un horaire :

    "poseLongue": {"trajectoires": [{"fichier": "casting/max/trajectoires/temoin-g6001517.json.gz", "couleur": "#9b4bf1",
                                     "apparait": 7.5, "trace": 1.2, "rejeu": "temoin-g6001517"}, …],
                   "largeur": 0.8, "eclat": 0.7, "tete": 1.5, "ecranPoints": 0}

- `fichier` : chemin relatif à `$VIDEO_LABO` (lu seulement). Seule la route 0 est gardée.
- `apparait` (s du film) : la traînée commence à se dessiner, du départ à la fin de son tracé en `trace` s (0 = d'un coup), avec une pointe
  brillante (`tete`) ; elle reste ensuite (les traînées s'accumulent). Le temps est celui du FILM : elles se dessinent aussi pendant un gel.
- Vérifié avant le rendu (sinon refus) : même graine et même version du jeu que l'hôte, **même empreinte de la route 0** pour toutes, même
  régime que l'hôte (`regimeLibre: true` pour mêler, noté). `rejeu` : si cette course est aussi une voiture du plan, l'écart entre les points
  du casting et ses poses dans le navigateur va dans `controle.json` (`_plan.poseLongue.ecarts`).
- `ecranPoints: n` : la position à l'écran de n points pris le long de chaque traînée, image par image, dans `images.json`
  (`poseLongue` : [x, y, dessiné] par point ; ch7 : le logo de lumière).
- La caméra `montee` accepte une `hauteur` animée (`{"cles": [[0, 3], [0.17, 260], [1, 90]]}` : monter puis redescendre) et un `devant` animé.

## Les fantômes transposés (ch5)

Une course qui n'est PAS un rejeu (relevés de position de l'enregistreur du jeu, 10 par seconde : t, s, lat, h, mode), posée sur la route de
l'hôte par la fonction de route du jeu : `frameAt(s0 + s)` + côté × lat + normale × h. Une caisse fantôme translucide, hors de la course
(l'hôte n'en voit rien) :

    "transposes": [{"fichier": "studio/donnees/ch5-fantome.json", "cle": "sacha", "nom": "sacha", "couleur": "#22e6ff", "opacite": 0.4,
                    "s0": 429.1, "t0": 6.57, "fondu": 0.2}]

`s0` et `t0` (défaut : `s0abs` et `t0` des données) : l'abscisse de départ sur la route de l'hôte et le temps de COURSE de l'hôte où commence la
fenêtre. **Le contrôle** : la même formule appliquée à l'état de l'hôte (au sol : s, lat, hauteur ; en vol : le point de route le plus proche et
les écarts, comme l'enregistreur) doit retomber sur sa caisse ; l'écart va dans `controle.json` (`_plan.transposes`), et au-delà de 1,5 m au
sol le film est refusé. En vol, l'enregistreur ne garde pas l'écart LE LONG de la route : la pose en vol est approchée (l'écart est mesuré).
L'hôte doit être sur la route 0 au début du plan. À dire à l'écran : c'est une course posée sur une autre route, pas un rejeu.

## Les épreuves à palier imposé (ch5, ch6)

Un rejeu qui porte des `ecritures` (casting : `{carteTenue, apresImage: [[image, palier], [image, "pieces", n]]}`) est rejoué avec elles : sans
écran par `rejouer-ecritures.js` (la référence du contrôle), et dans le navigateur aux mêmes endroits (après `J.lancer` : `dbgBancCarte`, puis
après l'image i : `dbgTremble({tier})` ou `coinsGot = n`). **Exception écrite** (session chef, verdict meute v1) à la règle « tout en régime
max » : une épreuve tourne dans le régime que le jeu impose à l'épreuve (allégé), puisque c'est le vrai jeu ; `controle.json` → `_plan.regimes`
le dit pour chaque voiture. Les graines d'épreuve sont 7000000 + 43 i.

## Fabriquer un rejeu

    node ml/ecurie/portfolio/video-portfolio/studio/faire-rejeu.js <pilote.js> <graine> --labo $VIDEO_LABO/studio/labo --id m1 --tmax 120 [--regime max|allege] [--robot 3,2]

`--regime max` par défaut : **le tournage veut le régime max** (le régime allégé retire du décor). Toutes les voitures d'une scène doivent être du
même régime et de la même graine. Les rejeux du casting faits en `allege` ne se mêlent pas à ceux-là.

## Les limites (à connaître avant d'écrire un plan)

- **Seule la première route est commune** à toutes les courses d'une graine (casting : identique 288 fois sur 288 ; la deuxième, 0 fois sur 208).
  Après le premier portail, chaque voiture a sa propre route : le studio ne montre une voiture que tant qu'elle est sur la route de l'hôte
  (empreinte de la route vérifiée image par image ; le journal donne, pour chaque voiture, sa part d'images sur la route commune). Une scène à
  plusieurs voitures se tourne donc dans les 60 à 110 premières secondes de course.
- **Le monde avance à la cadence du jeu** (1/60 s) : dans un ralenti ou un temps figé, les voitures, la caméra et le décor qui bouge sont posés
  entre deux images (`decorEntre`) ; ce qui se recrée d'une image à l'autre (un objet recyclé, une matière qui change de texture) saute.
- **Le temps de la course ne recule jamais** dans un plan (le jeu ne se rembobine pas). Pour revoir un moment sous un autre angle : un second plan.
- **Les effets du jeu sont ceux de la caisse hôte** : la nitro, le feu, les rubans vivent dans son monde ; les autres voitures n'ont que leurs
  pièces (jets, flammes des pots, ailes, roues) et la traînée du studio. Choisir comme hôte la voiture dont on veut voir la nitro.
- **Les clones ont la forme de la caisse de l'hôte** (toutes les courses de bots partent avec la même voiture) ; une caisse rebâtie en course
  (seconde chance) ne suit plus que sa pose d'ensemble pendant ce temps (dit au journal).
- **Pas de son enregistré** : le jeu filmé est muet (son prélude coupe tout son). `sons.json` donne, image par image, ce qu'il faut pour poser les
  sons du jeu au montage (décollages, atterrissages, crashs, nitro, pièces, vitesse, distance à la caméra) avec les sons propres de `charte-son`.
- **Le ralenti et le temps figé** : voitures, roues, ailes, jets et traînées sont rendus **entre** deux images du jeu (poses interpolées) : aucune
  image doublée pour elles ; le décor aussi (`decorEntre`, voir plus haut).
- **Les pièces ramassées** : le monde est celui de l'hôte ; les pièces que les autres voitures ramassent restent posées à l'image.
- **La pose longue** dessine des points du casting (au mètre, tous les 0,1 s), pas des poses rendues dans le navigateur : l'écart avec une voiture du plan qui a aussi sa trajectoire est mesuré (`rejeu`).
- Coût mesuré (Mac, chargé à ~100) : 0,13 s par sous-image 4K, soit 0,65 s par image de sortie à 5 sous-images ; voir `SUIVI.md` pour 8 et 4.
