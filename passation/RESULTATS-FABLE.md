# Résultats : démarrage et Survivant sur l'iPhone (session Fable, 14/12/2026)

Branche `demarrage-iphone-fable`, partie d'`origin/audit-demarrage-iphone` (v1759). Rien n'est poussé sur `main`, rien n'est envoyé aux stores.
À lire avec `passation/AUDIT-DEMARRAGE-IPHONE.md` (les mesures sur le vrai iPhone) et `passation/FABLE-GROSSE-SESSION.md` (le plan).
**Tout ce qui suit est mesuré au banc, sur un PC. Rien n'a été vu sur un iPhone : « réglé au banc, à confirmer ».**

## En bref

- **Les neuf lots (0 à 8) sont faits**, un commit par lot, tous poussés sur `demarrage-iphone-fable`. Version finale : **v1767**.
- **Au banc** (une puce d'iPhone simulée : chaque lecture de programme attend la file) : le gel de 35 s sous le serpent tombe à 1,6 s ; le film part à 22,7 s au lieu de 40,3 au premier lancement, à 7,9 s au lieu de 19,4 relancé ; plus aucun appel ne bloque plus de 0,2 s ; plus aucune coupure de la 3D en mode hasard (jusqu'à 4 par passage avant) ; le Survivant, de l'ouverture à la course, n'a plus de gel de plus de 1,3 s (7 s avant).
- **Pas atteint** : la boule prête en moins de 20 s au premier lancement (29,7 s) et en moins de 8 s relancé (14,8 s).
- **Rien n'a été vu sur un iPhone.** La liste des essais à refaire est en partie 3 ; les choix à trancher en partie 4.
- **L'ordinateur n'est pas touché** : le guichet ne s'allume que sur un vrai iPhone ou iPad (et au banc).

## 0. Le banc, et les chiffres de départ (lot 0)

### Ce que le banc simule

`outils/banc-demarrage/puce-iphone.cjs` (partagé par les deux bancs) remplace l'ancien `--lien`, qui répondait « pas encore » sans attendre à `COMPLETION_STATUS_KHR` :

- **file unique** : chaque programme lancé occupe la puce 350 ms (`--lien`), l'un après l'autre, tous contextes confondus ;
- **toute lecture attend** : `COMPLETION_STATUS_KHR` et `LINK_STATUS` attendent leur programme ; uniformes, attributs, journal attendent **toute** la file (audit P3 et P9) ; `readPixels`, `getError`, `checkFramebufferStatus`, `clientWaitSync`, `toDataURL` / `toBlob` / `drawImage` de la toile 3D aussi ;
- après « fini », la première lecture des uniformes coûte encore 30 ms (`--uni`) ;
- un appel bloqué plus de 15 s **coupe le contexte** (`WEBGL_lose_context`), le jeu se recharge ;
- une image dessinée (3D ou film en 2D) pendant que la puce compile coûte 50 ms de plus (`--present`) : sur l'iPhone le film perdait 11,3 s en trous sur 11,6 **sans** que le jeu attende un appel ;
- relevé : chaque blocage de plus de 60 ms avec sa pile entière, par phase (serpent, film, boule, menu, salle, départ, course).

Deux modes. **Pessimiste** (le critère) : toute question bloque. **Hasard** (graine fixe) : la plupart des questions répondent tout de suite, une sur dix mille attend son programme, une première lecture d'uniformes sur trente attend une part de la file. Le mode hasard est calé à la main sur les 19 passages de l'audit : c'est une illustration, pas une loi de l'iPhone.

### Deux choses apprises en le construisant

1. **Sur ce PC, Chrome sans fenêtre refusait WebGL** (carte en liste noire) : l'ancien banc n'y mesurait rien (« Error creating WebGL context »). Corrigé dans `outils/banc-trainees/cdp.cjs` (`--ignore-gpu-blocklist` sous Windows).
2. **Le profil Chrome doit être chaud** (`--profil <dossier>`, un passage d'amorce d'abord). Chrome compile pour de bon chaque programme (D3D11, jusqu'à plusieurs secondes pour les gros), en parallèle quand le jeu les lance tous d'un coup, l'un après l'autre quand il les lance deux par deux. Ce coût du PC n'existe pas sur l'iPhone ; avec un profil neuf il écrasait tout (11 programmes liés en 55 s). Profil chaud : seule la puce simulée compte. **Toutes les mesures de ce document sont faites ainsi**, avant comme après.

### Les commandes

```
# démarrage (profil chaud ; le premier passage sur un profil neuf est une amorce, à jeter)
node outils/banc-demarrage/lancement-froid.cjs --iphone 1 --profil <dossier> [--mode hasard --graine 161] [--q "sans=xxx"] [--suite 1]
# Survivant (essai, 7 bots)
node outils/multi/banc-iphone-survivant.cjs --carte nuages|ville --profil <dossier> [--mode hasard --graine 161] [--q "sans=xxx"]
# tableau (médiane et pire par série)
node outils/banc-demarrage/tableau-iphone.cjs <fichiers.json> [--detail]
```

Le Survivant demande `npm ci` dans `serveur-multi/` (le paquet `ws`).

### v1759 reproduit-il l'audit ? Oui.

| Défaut de l'audit (vrai iPhone) | Au banc, v1759 |
|---|---|
| Gels de plus de 10 s (18 à 35 s à froid) | **33,3 s** d'une seule image sous le serpent (pessimiste, 3 passages : 32,8 / 33,3 / 33,9) ; 14,6 à 15,2 s (hasard) |
| Un appel WebGL de 12,9 s | **14,3 s** dans un seul appel (hasard, graine 162) |
| Coupure de la 3D à 15 s, le jeu repart de zéro | **2 passages sur 3** en hasard (graines 161 et 163) : 4 coupures d'affilée, le jeu ne s'en remet pas ; Survivant hasard : 4 coupures (nuages), 1 (ville) |
| Film à 2 à 16 i/s | **7,1 i/s** (hasard, graine 162), un gel de 8,4 s en plein film |
| Boule à 55 à 80 s | 45,9 s (pessimiste), 53,2 s (hasard sans coupure) : le PC calcule plus vite qu'un iPhone chaud, les attentes de la puce sont les mêmes |
| 93 à 134 programmes avant la boule | 91 (pessimiste), 151 (hasard) ; 80 à 126 en vol en même temps |
| Menu qui gèle après la boule | 3,1 s, menu à 5,5 i/s pendant 10 s (pessimiste) |
| Survivant : gel à l'ouverture, au départ | 4,8 s au menu quand la salle se crée (les photos des bots, `photoLie`), 2,6 s en salle, 1,4 s en course (pessimiste) |

Les mêmes coupables que sur l'iPhone sortent des piles : `lierPret0` sous `lierDemarrage`, `lierScene`, `cielChauffe` ; `froidRendu` (première lecture des uniformes) sous `froidTranche` pendant le film ; `photoLie` sous `carPhoto` ; `lierCourseRendu` ; la passe ACES (`FullScreenQuad.render`).

**Limite connue** : en pessimiste, tout le gel tombe d'un bloc sous le serpent (la première question attend la file entière) ; le film et le Survivant, qui viennent après, trouvent donc une file déjà vide et gèlent moins qu'en vrai (Survivant : 2,6 à 4,8 s au banc, 10 à 32 s sur l'iPhone). Le mode hasard montre les gels tardifs, mais deux fois sur trois il coupe la 3D avant. Le banc dit donc **si** un chemin bloque et **qui** bloque ; la durée exacte d'un gel tardif reste à lire sur l'iPhone.

### Chiffres de départ (v1759, médiane · pire)

Démarrage, 3 passages par mode :

| | Pessimiste | Hasard |
|---|---|---|
| Film (s) | 38,9 · 39,3 | 124,7 · 133,5 |
| Boule (s) | 45,9 · 46,3 | 144,8 · 153,5 |
| Menu (s) | 51,1 · 51,7 | 149,6 · 158,5 |
| Pire gel (s) | 33,3 · 33,9 | 15,2 · 15,2 (coupure) |
| Pire appel bloquant (ms) | 356 · 364 | 15 000 · 15 000 |
| Temps passé bloqué dans des appels (s) | 44,9 · 45,1 | 87,5 · 89 |
| Film (i/s) | 28,1 · 28 | 18,8 · 7,1 |
| Menu (i/s) | 5,5 · 5 | 31,7 · 23 |
| Programmes lancés avant la boule | 91 · 94 | 151 · 151 |
| Programmes en vol en même temps | 80 · 81 | 102 · 126 |
| Coupures de la 3D | 0 · 0 | 4 · 4 |

Survivant, pessimiste, 3 passages par carte (hasard : 1 passage, entre parenthèses) :

| | Nuages | Ville |
|---|---|---|
| Gel au menu, la salle se crée (s) | 4,8 · 4,8 | 4,8 · 4,8 |
| Gel en salle (s) | 2,6 · 2,6 | 2,6 · 2,6 |
| Gel au départ (s) | 0,1 · 0,5 | 0,3 · 0,6 |
| Gel en course (s) | 1,4 · 1,4 | 1,4 · 1,4 |
| Pire appel bloquant (ms) | 1 725 · 1 759 (15 000) | 1 722 · 1 772 (15 000) |
| Course (i/s, PC non ralenti) | 30 · 29,9 | 30 · 29,8 |
| Programmes à l'entrée en course | 145 | 142 |
| Coupures de la 3D | 0 (4) | 0 (1) |

Les résumés de chaque passage, avec les trois pires blocages et leur pile : `passation/mesures-fable/lot0-v1759.json`.

## 1. Tableau avant / après

Le contrôle final (lot 8) : **35 passages de banc en une seule série**, v1759 (une copie montée depuis le commit de l'audit, `--jeu`) et v1767 **en alternance**, un seul banc à la fois, le même profil Chrome chaud, la même puce simulée (file unique, toute lecture de programme attend, coupure à 15 s, image en retard quand la puce compile). Les chiffres des lots 0 à 6, plus haut, viennent de séries faites une par une au fil de la journée, parfois à deux bancs en même temps : ceux d'ici font foi.

« Médiane · pire » sur 3 passages. Le mode « hasard » (la puce répond le plus souvent « pas encore » sans faire attendre ; seule une petite part des lectures, tirée au sort avec une graine fixe, attend la file) n'est pas le critère : il montre seulement ce qui arrive quand une lecture tombe mal.

**Premier lancement (350 ms par programme, toute lecture attend la file)** — 3 passages « avant » (v1759), 3 « après » (v1767), en alternance, un seul banc à la fois. Médiane · pire.

`node outils/banc-demarrage/lancement-froid.cjs --iphone 1 --reel 1 --profil <dossier> [--jeu <copie de v1759>]`

| | v1759 | v1767 |
|---|---|---|
| Le film part (s) | 40,3 · 41,6 | 22,7 · 22,9 |
| Boule prête : on peut toucher (s) | 47,2 · 48,6 | 29,7 · 29,9 |
| Le menu (s) | 52,3 · 53,5 | 34,8 · 34,9 |
| Pire gel sous le serpent (s) | 35,3 · 36,0 | 1,6 · 2,3 |
| Pire gel pendant le film et la boule (s) | 0,07 · 0,71 | 0,04 · 0,05 |
| Images par seconde pendant le film | 51,0 · 46,5 | 53,5 · 52,9 |
| Gels de plus de 150 ms pendant le film | 0 · 1 | 0 · 0 |
| Pire appel bloquant (ms) | 350 · 350 | 148 · 164 |
| Temps passé bloqué (s) | 43,4 · 46,9 | 2,7 · 2,8 |
| Programmes avant la boule | 97 · 99 | 44 · 45 |
| Programmes en vol, au plus | 80 · 82 | 2 · 2 |
| Coupures de la 3D | 0 · 0 | 0 · 0 |

**Relancé (cache chaud : 20 ms par programme)** — 3 passages « avant » (v1759), 3 « après » (v1767), en alternance, un seul banc à la fois. Médiane · pire.

`node outils/banc-demarrage/lancement-froid.cjs --iphone 1 --reel 1 --lien 20 --profil <dossier> [--jeu …]`

| | v1759 | v1767 |
|---|---|---|
| Le film part (s) | 19,4 · 20,4 | 7,9 · 9,5 |
| Boule prête : on peut toucher (s) | 26,4 · 27,4 | 14,8 · 16,4 |
| Le menu (s) | 31,6 · 32,8 | 19,9 · 21,4 |
| Pire gel sous le serpent (s) | 3,3 · 3,3 | 1,7 · 1,9 |
| Pire gel pendant le film et la boule (s) | 0,08 · 0,59 | 0,53 · 0,60 |
| Images par seconde pendant le film | 50,5 · 50,1 | 48,2 · 47,9 |
| Gels de plus de 150 ms pendant le film | 0 · 1 | 1 · 1 |
| Pire appel bloquant (ms) | 30 · 30 | 30 · 30 |
| Programmes avant la boule | 169 · 170 | 37 · 37 |

**Premier lancement, mode « hasard » (graines 161, 162, 163 : une illustration, pas le critère)** — 3 passages « avant » (v1759), 3 « après » (v1767), en alternance, un seul banc à la fois. Médiane · pire.

`node outils/banc-demarrage/lancement-froid.cjs --iphone 1 --reel 1 --mode hasard --graine 161|162|163 --profil <dossier> [--jeu …]`

| | v1759 | v1767 |
|---|---|---|
| Coupures de la 3D (par passage) | 2 · 4 | 0 · 0 |
| Pire appel bloquant (ms) | 15000 · 15000 | 30 · 30 |
| Le menu (s) | 111,5 · 156,9 | 31,3 · 35,2 |
| Images par seconde pendant le film | 16,4 · 3,2 | 53,1 · 48,9 |

**Survivant nuages, 7 bots, du lancement à 30 s de course** — 3 passages « avant » (v1759), 3 « après » (v1767), en alternance, un seul banc à la fois. Médiane · pire.

`node outils/multi/banc-iphone-survivant.cjs --carte nuages --profil <dossier> [--jeu …]`

| | v1759 | v1767 |
|---|---|---|
| Pire gel au menu, avant l'ouverture (s) | 5,08 · 6,66 | 0,11 · 0,18 |
| Pire gel, ouverture et salle (s) | 2,58 · 2,59 | 0,91 · 1,02 |
| Durée de la salle, de l'entrée au décompte (s) | 4,2 · 4,2 | 11,1 · 11,8 |
| « chargé » dit après (s) | — | 11,1 · 11,7 |
| Programmes prêts au décompte | 141 · 142 | 83 · 85 |
| Pire gel au départ, décompte + 8 s (s) | 0,40 · 0,40 | 0,09 · 0,11 |
| Pire gel en course, 30 s (s) | 1,43 · 1,43 | 0,21 · 0,22 |
| Images par seconde au départ | 51,1 · 51,0 | 50,7 · 50,5 |
| Images par seconde en course | 49,5 · 48,9 | 49,3 · 49,0 |
| Pire appel bloquant, tout le passage (ms) | 1762 · 1772 | 153 · 164 |

**Survivant ville, 7 bots, du lancement à 30 s de course** — 3 passages « avant » (v1759), 3 « après » (v1767), en alternance, un seul banc à la fois. Médiane · pire.

`node outils/multi/banc-iphone-survivant.cjs --carte ville --profil <dossier> [--jeu …]`

| | v1759 | v1767 |
|---|---|---|
| Pire gel au menu, avant l'ouverture (s) | 7,13 · 7,42 | 0,15 · 0,16 |
| Pire gel, ouverture et salle (s) | 2,57 · 2,58 | 0,88 · 1,00 |
| Durée de la salle, de l'entrée au décompte (s) | 3,7 · 4,4 | 11,2 · 11,5 |
| « chargé » dit après (s) | — | 11,2 · 11,4 |
| Programmes prêts au décompte | 140 · 144 | 82 · 83 |
| Pire gel au départ, décompte + 8 s (s) | 0,40 · 0,56 | 0,06 · 0,09 |
| Pire gel en course, 30 s (s) | 1,43 · 1,44 | 0,21 · 0,21 |
| Images par seconde au départ | 50,9 · 50,1 | 50,7 · 50,6 |
| Images par seconde en course | 49,5 · 49,5 | 49,0 · 47,6 |
| Pire appel bloquant, tout le passage (ms) | 1761 · 1771 | 179 · 187 |

**Survivant, mode « hasard » (graine 161, nuages puis ville)** — 2 passages « avant » (v1759), 2 « après » (v1767), en alternance, un seul banc à la fois. Médiane · pire.

`node outils/multi/banc-iphone-survivant.cjs --carte nuages|ville --mode hasard --graine 161 --profil <dossier> [--jeu …]`

| | v1759 | v1767 |
|---|---|---|
| Coupures de la 3D (par passage) | 0 · 4 | 0 · 0 |
| Pire appel bloquant (ms) | 14190 · 15000 | 30 · 30 |
| Entrée en course (s) | 87,1 · 204,1 | 70,0 · 72,4 |

**Comment lire ces tableaux.**
- **Ce qui est gagné au banc** : le gel de 35 s sous le serpent n'existe plus (1,6 s : l'évaluation du script, pas la puce) ; le film part 17,6 s plus tôt au premier lancement, 11,5 s plus tôt relancé ; plus aucun appel ne bloque plus de 0,2 s (0,35 s puis 1,8 s en Survivant avant) ; en mode hasard, plus aucune coupure de la 3D (jusqu'à 4 par passage avant) ; le Survivant n'a plus de gel de plus de 1 s, de l'ouverture à la course.
- **Ce qui n'est pas atteint** : la boule prête au premier lancement en moins de 20 s (29,7 s ; plancher : 4,7 s de chargement, 44 programmes × 0,35 s, 7 s de film) ; la boule prête relancé en moins de 8 s (14,8 s : le film part à 7,9 s, la boule vient 7 s après, c'est la durée du film).
- **Ce qui est plus long qu'avant, et voulu** : la salle du Survivant au premier lancement (11 s au lieu de 4 : elle attend que la course soit prête, voir lot 6).
- **Le trou de 0,5 à 0,7 s au lancement du film** existe dans les deux versions, à chaque passage : selon l'instant où il tombe, le banc le compte sous le serpent ou dans le film. C'est lui, le « 0,53 » de la ligne « pire gel pendant le film » du relancé ; ce n'est ni la puce ni du JavaScript mesurable (la boîte noire dit « JS - · GL - »). Pas traité.
- **Les images par seconde ne disent rien ici** : ce PC n'est pas ralenti, les deux versions tournent à 50 images/s. Sur l'iPhone c'est le processeur qui limite (audit P11) ; le banc ne le simule pas.
- La série a été mesurée **avant** la dernière correction du lot 8 (les photos de vitrine de la boutique, qui ne tournent pas dans ces passages). Six passages de confirmation ont été refaits après : voir le lot 8.

Les résumés de chaque passage : `passation/mesures-fable/final-v1759-v1767.json`.


## 2. Par lot

| Lot | Version | Commit | État | Interrupteurs (`?sans=…` : comme avant) |
|---|---|---|---|---|
| 0. Le banc | v1759 | `b675cf848` | fait | — (outils seulement) |
| 1. Le guichet de la puce | v1760 | `43e37f23c` | fait | `guichet` ; réglage `?guichet=1…8` |
| 2. La relance douce | v1761 | `1fea0a043` | fait | `ctxdoux` |
| 3. Les paquets | v1762 | `fb53b66e9` | fait ; aucune fusion de programmes | `paquets` |
| 4. Un démarrage simple | v1763 | `313eae0ed` | fait pour l'essentiel ; Swift non compilé | essai `?premier=fondu` (éteint) |
| 5. Les autres coûts | v1764 | `60452653e` | fait en partie (1 coût sur 4) | `feupose` |
| 6. Survivant, ouverture et départ | v1765 | `3d1e26959` | fait, sauf les images toutes faites | `photorepos`, `chargepret` |
| 7. Survivant, la course | v1766 | `b2be26b21` | pilote fait, profil fait | `pilmulti`, `pileff`, `gpmulti`, `gprouge` |
| 8. Contrôle final | v1767 | le commit qui porte ce fichier | fait | `ctxchauffe`, `passevite`, `vitdoux` ; `?puce=1` |

### Lot 0. Un banc qui dit la vérité — fait
- `outils/banc-demarrage/puce-iphone.cjs` (le modèle, les phases, le résumé), `lancement-froid.cjs --iphone 1`, `outils/multi/banc-iphone-survivant.cjs`, `tableau-iphone.cjs`.
- `outils/banc-trainees/cdp.cjs` : Chrome sans fenêtre accepte WebGL sur un PC à carte en liste noire.
- Pas fait : le temps que la puce met à dessiner, la chaleur, la mémoire. Les envois de textures ont une option (`--tex`, ms par mégapixel) qui servira au lot 5.

### Lot 1. Plus aucun blocage long — fait (v1760, interrupteur `?sans=guichet`)

**Le guichet de la puce** (`code/rendu/guichet-puce.js`). Au téléphone, un seul endroit envoie les programmes à la puce et lui pose des questions :
- `linkProgram` n'est plus envoyé tout de suite : file d'attente, **2 programmes en vol au plus** (`?guichet=N`, 1 à 8). La pire attente d'une question vaut donc 2 programmes, plus jamais la file entière ; la coupure des 15 s est hors d'atteinte par construction ;
- une seule question à la fois, sur le plus ancien, pas avant la durée attendue (apprise sur les précédents) ; on s'arrête au premier « non » ;
- la **première lecture** de chaque programme (uniformes, attributs, état) est faite par le guichet, la puce au repos ; le premier dessin ne lit plus rien ;
- `lierPret0`, `froidReste`, `lierPassesPretes`, `chauffeRendu` lisent le résultat gardé : `getProgramParameter(…, COMPLETION_STATUS_KHR)` répond depuis le guichet sans rien demander à la puce ;
- le second contexte (moteur vif) et celui du podium passent par le même guichet.

Les chemins qui échappaient au garde, trouvés au banc par leur pile (`dbgGuichet().forces`) et couverts :
| Chemin | Ce qui a changé |
|---|---|
| `photoLie` sous `carPhoto` (garage, boutique, photos des bots) | lance en doux ; la photo est **reprise** quand ses programmes sont prêts (`photoReprend`) ; ils passent en tête du guichet et sont retenus entre deux essais |
| lecture des pixels d'une photo pendant que la puce compile | le guichet se tait le temps de la photo (`guichetPause`) |
| une passe de l'image née dans son dessin, en course | lancée en doux ; l'image d'avant reste à l'écran, 1,5 s au plus (`lierPassesCourse`) |
| la loupe (ACES vers sa cible + son carré), née à la première image de course | lancée au menu avec la chauffe (`loupeChauffe`), et gardée en course |
| le vent en WebGL (`ventGlRendu`) | sa scène est « douce » : il paraît quand son programme est prêt |
| `checkShaderErrors` | coupé sur `TEL_NATIF` pour les trois renderers ; `?erreursshader=1` le remet ; un programme raté reste dit dans la console par le guichet |
| les films des figures (`photoLie` sans reprise) | pas converti : lecture forcée, bornée par le guichet (3 programmes au pire). Non vu au banc |

Mesures (médiane · pire ; mêmes commandes qu'au lot 0) :

| Démarrage | v1759 pessimiste | Lot 1 pessimiste | v1759 hasard | Lot 1 hasard |
|---|---|---|---|---|
| Pire appel bloquant (ms) | 356 · 364 | **98 · 118** | 15 000 | **30 · 30** |
| Temps bloqué dans des appels (s) | 44,9 | **3,7** | 87,5 | **3,3** |
| Pire gel (s) | 33,3 · 33,9 | **1,7 · 1,8** (*) | 15,2 (coupure) | **1,7 · 1,8** (*) |
| Coupures de la 3D | 0 | 0 | 4 dans 2 passages sur 3 | **0 sur 3** |
| Programmes en vol en même temps | 80 | **2** | 102 | **2** |
| Film (s) / Boule (s) / Menu (s) | 38,9 / 45,9 / 51,1 | 16,4 / 36,5 / 41,3 | 124,7 / 144,8 / 149,6 | 16,4 / 36,5 / 41,2 |
| Film (i/s) | 28,1 | **18,9** | 18,8 (pire 7,1) | 19 |

(*) Ce 1,7 s n'est pas une attente de la puce : c'est la lecture du script, à 1 s du lancement, sous le serpent natif. Hors serpent, le pire gel est de 0,2 s (film) et 0,1 s (menu).

| Survivant (pessimiste) | v1759 nuages | Lot 1 nuages | v1759 ville | Lot 1 ville |
|---|---|---|---|---|
| Gel au menu, la salle se crée (s) | 4,8 | **0,2** | 4,8 | **0,1** |
| Gel en salle (s) | 2,6 | 1,1 (du calcul, pas la puce) | 2,6 | 1,0 |
| Gel en course (s) | 1,4 | **0,1** | 1,4 | **0,1** |
| Pire appel bloquant (ms) | 1 725 | **98** | 1 722 | **100** |
| Coupures (hasard) | 4 | **0** | 1 | **0** |
| Course (i/s) | 30 | **22,9** | 30 | **22,9** |

Le témoin `?sans=guichet` retrouve v1759 (une image de 32,6 s). 1, 2, 3 ou 4 programmes en vol : mêmes durées au banc (sa file est unique) ; le pire appel monte avec le nombre (99, 98, 75, 192 ms).

**L'ordinateur.** Le guichet est réservé au vrai téléphone (`TEL_PUCE` : `TEL_NATIF`, ou `?tel=1` pour le banc). Un PC lent passé seul en ALLÉGÉ ne le prend pas : vérifié avec `outils/banc-demarrage/ordi-sain.cjs` (édition ordinateur, menu puis course, aucune erreur, `guichet: false`). Au premier essai il s'allumait sur ce PC (régime ALLÉGÉ) et le menu arrivait à 42 s au lieu de 32, parce que Chrome compile en parallèle quand on lui donne tout d'un coup.

**Ce que le lot 1 ne règle pas, et qui se voit dans ces chiffres :**
- le film tourne encore pendant que la puce compile : **18,9 i/s** au lieu de 28 (le film d'avant ne « tenait » ses 28 i/s au banc pessimiste que parce que tout avait gelé avant lui). C'est le lot 4 ;
- le temps total de compilation n'a pas changé (≈ 150 programmes à 350 ms) : il n'est plus dans un gel, il est étalé. La boule arrive encore à 36 s. Ce sont les lots 3 et 4 ;
- au Survivant, la course tourne à 22,9 i/s pendant ses 20 premières secondes : le reste de la chauffe du menu et les programmes nés à l'entrée en course se compilent pendant la course. Ce sont les lots 4 et 6.

### Lot 2. Perdre la 3D sans tout perdre — fait (v1761, interrupteur `?sans=ctxdoux`)

Le guichet retire la cause connue des coupures, mais iOS coupe aussi la 3D pour d'autres raisons (mémoire, autre app, chaleur). `code/rendu/palier-appareil.js` :
- **avant de recharger, on attend que la 3D soit revenue** (`ctx3DAttend` : un contexte d'essai toutes les 0,4 s, 8 s au plus). La page neuve ne tombe plus sur une 3D absente. Au premier plan, l'attente commence 0,7 s après la perte (avant : 5 s de noir d'office) ;
- **la page rechargée dans les 2 minutes démarre au minimum** (`CTX_RELANCE`) : un seul programme en vol au guichet, pas de film (un fondu dès que la première image du menu est liée, 15 s au plus), pas de chauffe du menu (chaque programme naît à son heure, en doux), pas de photo tant que le guichet travaille. Le lancement suivant redémarre normalement ;
- `?ctxrelance=1` force la relance douce (banc), `dbgCtx()` dit l'état, la boîte noire écrit « contexte : 3D revenue après … ms », « relance douce … ».

Mesures (banc : `--perte 10 --indispo 4000`, une coupure provoquée à 10 s, aucun contexte pendant 4 s ; 3 passages) :

| Coupure à 10 s | Sans (`sans=ctxdoux`) | Lot 2 |
|---|---|---|
| Menu de nouveau là (s depuis l'ouverture) | 55,2 | **30,7** |
| Programmes compilés après la relance | 105 à 109 | **58 à 60** |
| Coupure à 25 s : menu de nouveau là | 70,6 | **45,3** |
| 3D absente 9 s : rechargements | 3 (deux tombés sur « 3D indisponible au démarrage ») | **1** (« 3D revenue après 8,2 s ») |
| 3D absente 9 s : menu de nouveau là | 62,5 | **35** |

Pas fait : « scène de menu réduite ». La relance ne compile déjà que ce que le menu montre (pas de chauffe) ; réduire le menu lui-même est l'objet du lot 3 (le paquet « menu »).
Limite du banc : la 3D « absente » y est un contexte refusé ; sur l'iPhone l'absence peut prendre d'autres formes (un contexte qui s'ouvre puis se perd). À regarder dans la boîte noire.

### Lot 3. Moins de programmes avant la boule : les paquets — fait (v1762, interrupteur `?sans=paquets`)

Deux constats de mesure ont guidé ce lot :
- **même sans aucune chauffe, le menu seul liait 101 programmes**, dont 48 pour ce qu'il montre : `renderer.compile` prend aussi tout le caché de la scène, et d'autres morceaux compilent la scène entière sous le serpent (`nuageChauffe` : une cinquantaine de programmes à elle seule ; la ville, les fruits, le burn-out) ;
- **le banc hérité ne mesurait pas le vrai écran titre** : `lancement-froid.cjs` passait `chute=0&attente=0`, l'ancien accueil dans l'atelier (55 programmes à l'écran). Le vrai (la caisse dans le ciel) en dessine 36. Option `--reel 1` ajoutée ; les deux adresses sont mesurées ci-dessous.

Ce qui change, au téléphone seulement (`code/interface/vignette-moteur.js`, « LES PAQUETS » ; `code/rendu/guichet-puce.js`, « LES RANGS ») :
- **paquet « menu »** (rang 0) : les passes de l'image et la caisse sont lancées d'abord ; le reste naît au dessin des vraies images du menu, en doux — donc seulement ce que l'écran titre dessine. Le film part quand ce paquet est lié **et** dessiné en entier (deux images complètes) : **il tourne seul**, la puce au repos ;
- **paquet « course »** (rang 1) : ce que les autres morceaux compilent sous le serpent n'est pas retiré, il attend dans la file ; envoyé dès que le menu est ouvert, avec le caché de la scène, l'atelier et les étapes de chauffe dont la première course a besoin (`CHAUFFE_PAQ`). Le JOUER n'attend plus que lui ;
- **le reste** (rang 2) : autres maps, boutique, ciel, 31 paliers de moteur, scène entière redessinée, second contexte, studio photo. Une étape à la fois, **au repos** (écran pas touché depuis 1,5 s, pas en course) ;
- tout programme qu'une image attend passe en tête du guichet ; sous le serpent, le fil fait le calcul pur (tôles, départ d'avance, gabarits de la jade) ;
- `INTRO_PLAFOND` ne lance plus le film quand le menu n'est pas lié (47 s au plus au lieu de 30) ;
- « le film lie le reste » et « le film dessine le reste » (FROID, FD) s'éteignent sous les paquets : plus rien ne se compile pendant le film ;
- deux défauts trouvés au passage et corrigés : les drapeaux de three (`__ccLier`…) étaient remis à faux au lieu d'être rendus (un compile lancé pendant un dessin doux l'éteignait) ; le second renderer (moteur vif) est toujours doux au téléphone.

La liste de tous les programmes, par paquet, avec qui s'en sert : `passation/PROGRAMMES.md`.

Mesures, pessimiste, 3 passages (médiane · pire) :

| Vrai écran titre (`--reel 1`) | v1759 | Lot 3 | Cible |
|---|---|---|---|
| Programmes liés avant la boule | 96 | **36** | ≤ 50 ✔ |
| Programmes en vol en même temps | 79 | **2** | |
| Film à (s) / Boule à (s) / Menu à (s) | 40,4 / 47,3 / 52,6 | **20,2 / 27,2 / 32,5** | boule < 20 ✘ |
| Film (i/s), gels du film de plus de 150 ms | 28,1 (après 35 s de gel) | **32,1, aucun** | ≥ 28, aucun ✔ |
| Pire gel hors lecture du script (s) | 35,1 | **0,2** | |
| Pire appel bloquant (ms) | 350 (43 s bloquées en tout) | **162 · 180** | < 250 ✔ |
| Hasard : pire appel (ms) / boule (s) | 14 918 / 51,9 | **30 / 28** | |

| Adresse héritée (ancien accueil) | v1759 | Lot 1 | Lot 3 |
|---|---|---|---|
| Programmes liés avant la boule | 91 | 77 | **60** |
| Boule à (s) | 45,9 | 36,5 | 37,4 |
| Film (i/s) | 28,1 | 18,9 | **32,1** |

| Survivant (pessimiste, 2 passages) | v1759 | Lot 1 | Lot 3 |
|---|---|---|---|
| Menu à (s) | 52,6 | 42,5 | **31,6** |
| Course (i/s) | 30 | 22,9 | **29,5** |
| Gel en course (s) | 1,4 | 0,1 | 0,2 |
| Pire appel bloquant (ms) | 1 725 | 98 | 168 |

`?sans=paquets` retrouve le lot 1 (boule à 36,3 s, film à 18,8 i/s). L'ordinateur n'est pas touché (`ordi-sain.cjs`).

**Pas atteint : la boule en moins de 20 s.** À 350 ms par programme, 36 programmes font 12,6 s ; s'y ajoutent le chargement (4,7 s au banc) et le film lui-même (la boule n'est prête que 7 s après son départ : `BOULE_PRET_T`). Plancher : 4,7 + 12,6 + 7 = 24 s ; mesuré 27,2 s. Pour passer sous 20 s il faut soit raccourcir le film au premier lancement (lot 4, à l'essai), soit descendre sous 15 programmes au menu.

**Pas fait : fusionner des programmes.** Aucune matière n'a été touchée, aucune image ne change. Les jumeaux qui restent (78 programmes en 21 groupes de « mêmes sources, defines différents ») demandent chacun une retouche de matière et sa preuve au pixel ; le détail et les raisons sont à la fin de `PROGRAMMES.md`.

**Ce que ce lot déplace** : le temps total de compilation est le même (≈ 170 programmes). Après l'ouverture du menu, le paquet « course » (76 programmes) met encore ≈ 30 s à passer ; un JOUER tapé avant attend sous le voile (20 s au plus, comme avant), puis la course part et ce qui manque paraît quand son programme est prêt. Au menu, pendant que le reste se compile, le banc compte 26 i/s (une image coûte plus cher quand la puce compile) ; il s'arrête dès qu'on touche.

### Lot 4. Un démarrage simple — fait pour l'essentiel (v1763)

L'ordre demandé est en place depuis le lot 3 : serpent natif + paquet « menu » par petits morceaux, **film seul**, écran titre ; la course puis le reste au menu, le reste au repos et arrêté dès qu'on touche. Ce lot ajoute :

| Demande | État |
|---|---|
| Le film et la compilation ne partagent plus la puce | fait (lot 3). Film : 32 i/s, aucun gel de plus de 150 ms au banc pessimiste |
| `INTRO_PLAFOND` ne lance plus le film quand rien n'est prêt | fait (lot 3) : 47 s au plus tant que le menu n'est pas lié |
| L'écran titre ne se montre pas sans la voiture | fait (lot 3) : la caisse est lancée en tête du paquet « menu », et le film n'attend plus seulement « lié » mais deux images du menu dessinées en entier. **Pas vérifié sur une image** : le banc ne regarde pas l'écran |
| Le serpent natif tient tant que la page n'a pas pris la suite | `app-ios/ios/App/App/JeuViewController.swift` : le filet passe de 45 s à 120 s. **Une constante changée, NON COMPILÉE** (pas de Mac) : à vérifier au prochain build. La page le retire déjà elle-même (`fondu` au départ du film, `retire` à l'ouverture du menu) |
| Un film court, ou une animation CSS, au premier lancement, derrière un interrupteur | `?premier=fondu`, **éteint par défaut**. Quand la puce est lente (même le programme le plus vite rendu a pris plus de 100 ms), le film ne passe pas : le voile s'efface en fondu (une transition CSS d'opacité, `fonduDoux`) dès que le menu est prêt. Cache chaud : le film d'origine, toujours (vérifié au banc à 20 ms par programme). C'est le choix de Sacha : voir la partie 4 |
| Plus de programmes en vol quand la puce est rapide | le guichet passe à 3 puis 4 en vol quand il a appris moins de 80 puis 50 ms par programme (l'attente possible reste sous 250 ms) |

Mesures (vrai écran titre, pessimiste, médiane) :

| | v1759 | Lot 4 | Lot 4, `?premier=fondu` |
|---|---|---|---|
| **Premier lancement** (350 ms par programme) : on peut toucher | boule à 47,3 s | boule à 27,2 s | **menu à 20,3 s** (pas de boule) |
| **Relancé** (20 ms par programme) : le film part | 19,3 s | **12,6 s** | 12,6 s (le film passe) |
| Relancé : boule prête | 26,3 s | **19,6 s** | 19,6 s |
| Relancé : programmes avant la boule / en vol | 158 / 75 | 36 / 4 | |

Le paquet « menu » dépend de la map tirée pour la première course (elle se voit derrière la caisse) : **36 à 45 programmes** selon les passages, donc 20 à 29 s avant le film au premier lancement.

**Pas atteint : « boule prête relancé < 8 s ».** Au banc, relancé, le film part à 12,6 s : 4 à 5 s de chargement des étapes (piste, caisse, textures), puis les tôles et le départ d'avance qui occupent le fil pendant que le guichet passe ses 36 programmes. La boule, elle, n'est prête que 7 s après le départ du film (`BOULE_PRET_T`), quoi qu'on fasse. Sur l'iPhone du 13/12 un 2e lancement avait été « prêt » (le film part) en 7,4 s : c'est ce chiffre-là qu'il faut relire, pas celui de la boule.

### Lot 5. Les autres coûts du démarrage — fait en partie (v1764, interrupteur `?sans=feupose`)

Le PC ne chronomètre pas ces coûts comme l'iPhone ; le banc les **compte et nomme l'appelant** (`resume.textures`, `resume.toiles2D`, et `iphone.tex` / `iphone.d2` : les plus gros, par appelant, les premiers appels).

| Coût de l'audit (P12) | Ce que le banc a trouvé | Ce qui est fait |
|---|---|---|
| Un `putImageData` isolé au début du serpent, 0,4 à 2,7 s, appelant non identifié | **Identifié : le feu de l'atelier.** 70 des 78 `putImageData` du démarrage viennent d'une boucle de `code/interface/garage-salle.js` : 70 pas d'avance du feu (`feuPixPas`), chacun calculant et posant ses 96 × 48 cases, pour une image dont seule la dernière se verra | **1 pose au lieu de 70** : les 69 premiers pas n'avancent que les braises. Au téléphone la toile du feu est en mémoire (`willReadFrequently`). Banc : 75 → 5 `putImageData` sous le serpent |
| Le trou de 10,3 s au début du serpent (`b-froid-detail`), 2,3 s expliquées | Le reste est dans la note du jeu lui-même : « JS minuteur chauffe 5 671 ms » — la préparation du film d'intro (la boule, ses vignettes), d'un seul bloc, puis `irPret` (0,4 s) | **pas fait.** Sous le serpent natif ce bloc ne se voit pas, mais il retarde tout de 5 à 6 s sur un iPhone chaud. Le découper demande d'entrer dans le film : à faire avec l'iPhone en main |
| `chargeTexturesG` : 4,6 s ; `texImage2D` jusqu'à 7,4 s | 43 envois, 2,7 mégapixels en tout, déjà un par pas (deux images de 1000 × 500, une de 512 × 512, le reste petit). Les longues durées de l'iPhone ne viennent pas de la taille : ce sont des attentes de la puce occupée à compiler | **rien de plus** : le guichet ne laisse plus que 2 programmes en vol, l'envoi d'une texture n'attend plus 100 programmes. `createImageBitmap` pas tenté (three r128 retourne ces images autrement : risque sur l'image, sans mesure possible ici) |
| Le « coup de l'appui pré-rendu », 1,1 à 6,7 s (22 s une fois) | Rendu audio hors ligne (`bumPrerend`, moteur/intro-161.js) que le film attend avant de partir. Le banc tourne sans son : **non mesurable ici** | **pas fait.** Piste : le film n'en a besoin qu'au toucher de la boule, 7 s après son départ ; ne plus l'attendre ferait gagner ce temps au relancement, au prix d'un rendu audio pendant le film (à écouter sur l'iPhone) |

### Lot 6. Survivant : ouverture et départ — fait, sauf les images toutes faites (v1765, interrupteurs `?sans=photorepos`, `?sans=chargepret`)

| Demande | Ce qui est fait |
|---|---|
| Les photos des bots (P9 : 10 à 32 s figées à l'ouverture) | Depuis le lot 1 une photo ne fige plus (elle est reprise quand ses propres programmes sont prêts). Ce lot ajoute : au téléphone, **une photo du Survivant n'est prise que si le guichet n'a plus rien à faire**. Sinon la case garde la silhouette et la file attend — au plus tard jusqu'à l'écran de fin. Les photos déjà en cache (mémoire, et base de l'appareil d'un lancement à l'autre) s'affichent tout de suite, comme avant. `?sans=photorepos` |
| Des images toutes faites, livrées avec le jeu | **pas fait.** Une image par caisse et par habit, c'est un lot d'images à produire, à peser et à tenir à jour à chaque nouvelle caisse : un choix de Sacha (partie 4). La silhouette + la photo au repos donnent déjà l'ouverture sans gel au banc |
| La chauffe des vignettes de moteur pendant l'ouverture (P9 : `premMoteursTic`, 5,4 s) | elle ne tourne plus tant que l'écran du Survivant est ouvert ou la course lancée ; la chaîne reprend au retour au menu |
| P10 : 9 à 20 s figées après le lancement, « la partie est déjà commencée pour les autres » | Le message « chargé » (celui que le serveur attend pour lancer le décompte) ne part plus dès que 8 images sont fluides : il attend **aussi** que plus aucun programme demandé par les images de la course ne soit en attente au guichet. Plafond 13 s (le serveur, lui, part sans les retardataires à 15 s : le protocole ne change pas). La boîte noire le dit : « multi \| chargé en … ms ». `?sans=chargepret` |
| Un bug du lot 1, trouvé ici | Une photo en attente de reprise repassait toutes les 150 ms et faisait **taire le guichet à chaque passage** : pendant une course, plus aucun programme ne passait. Vu au banc à cache chaud (« chargé » jamais dit avant le plafond). Corrigé : le guichet ne se tait qu'au moment de prendre la photo (`photoReprend`, interface/photos-films.js) |

Mesures (pessimiste, 3 passages nuages + 3 ville, un seul banc à la fois ; médiane · pire) :

| | v1759 (lot 0) | Lot 6 | Lot 6, cache chaud (20 ms) |
|---|---|---|---|
| Pire gel au menu (avant l'ouverture) | 4,8 s · 4,8 s | **0,1 s** · 0,1 s | 0,1 s |
| Pire gel, ouverture et salle | 2,6 s · 2,6 s | **0,9 s** · 1,3 s | 0,8 s |
| Durée de la salle (entrée → décompte) | 4,3 s | 10,9 s · 11,8 s (« chargé en 10,0 à 11,8 s ») | **2,7 à 3,4 s** |
| Programmes déjà compilés au décompte | 142 (tout le jeu, dans le désordre) | 82 (ceux de cette course) | 92 |
| Pire gel au départ (décompte + 8 s) | 0,14 s · 0,59 s | **0,06 s** · 0,10 s | 0,06 s |
| Pire gel en course (30 s) | 1,4 s · 1,4 s | **0,22 s** · 0,22 s | 0,21 s |
| Pire appel bloquant, tout le passage | 1 725 ms · 1 772 ms | **148 ms** · 185 ms | 30 ms |
| Coupures de la 3D, mode hasard (graine 161), nuages / ville | 4 / 1 | **0 / 0** (pire appel 30 ms) | |

- **La salle dure plus longtemps au premier lancement** (11 s au lieu de 4) : c'est voulu. Avec `?sans=photorepos,chargepret` le décompte part 0,5 s après l'entrée en salle avec 48 programmes prêts sur les 88 de la course : les objets manquants apparaissent pendant le décompte et les premières secondes, avec un gel de 0,7 s au départ et 25 images/s au lieu de 51 pendant cette phase. À cache chaud la différence tombe à 3 s.
- **Ce qui reste à l'ouverture : 0,8 à 1,3 s** au moment où l'on touche SURVIVANT. Ce n'est plus une attente de la puce (pire appel 148 ms) : c'est du calcul d'un seul bloc (la route de la salle, la grille). Pas découpé dans ce lot.
- ⚠ **Les images par seconde de ce tableau ne se comparent pas d'un lot à l'autre** : les séries des lots 0 à 3 faisaient tourner deux bancs à la fois (le PC tombait à 30 images/s), celles du lot 6 un seul (60). Le contrôle final (lot 8) remesure v1759 dans les mêmes conditions que la version finale.

Les résumés : `passation/mesures-fable/lot6-v1765.json`.

### Lot 7. Survivant : la course — fait pour le pilote, profil fait, pas de levier de plus (v1766, interrupteurs `?sans=pilmulti`, `?sans=pileff`, `?sans=gpmulti`, `?sans=gprouge`)

Le banc ne chauffe pas et ne rame pas comme l'iPhone : ici le pilote de qualité est essayé avec ses capteurs **simulés** (`dbgPiloteSim` : état thermique, images par seconde). Ce lot prouve la logique, pas le résultat à l'écran.

| Demande | Ce qui est fait | Essai au banc |
|---|---|---|
| Thermique 2 au départ : partir au cran où il finit | Le Survivant est une **condition à part** du pilote (`moteur/pilote-qualite.js`) : sa clé finit par « M » (`B0E0T2M`), donc sa séance et sa mémoire ne se mélangent pas à celles du solo. À thermique 2 il part à **K8** (K9 branché + économie) au lieu de K5 / K6, sans la borne « jamais plus léger que la base » (elle vaut « sans vrais ratés » : ici ils sont mesurés). Il remonte comme toujours (60 s de marge par cran). `?sans=pilmulti` | `--tot "dbgPiloteSim({t:2})"` : « départ N1 K8 · clé iPhone14,2\|B0E0T2M ». Avec `sans=pilmulti,gpmulti` : « départ N1 K5 · clé …B0E0T2 » |
| Sous 15 i/s pendant 2 s : sauter plusieurs crans | **L'effondrement** : deux secondes calmes de suite à moins de 15 images calculées → tous les crans de course d'un coup (K6), trois crans de plus en dette, et l'urgence armée tout de suite (elle paie la résolution en course, une fois) au lieu d'attendre 8 s de ROUGE. Une fois toutes les 6 s au plus, et seulement s'il reste quelque chose à faire. Vaut aussi en solo. `?sans=pileff` | 10 i/s simulées : **K0 → K6 tout de suite, K8 à 3 s, K11 à 9 s**. Avec `sans=pileff` : K6 à 15 s, K8 à 29 s, jamais K11 dans la course |
| Les ajouts du 13/12, premiers à s'éteindre « au rouge » | Deux lectures, les deux faites. (1) **Téléphone au rouge = thermique 2, en Survivant** : `gpN1()` devient faux (résolution 1,5 → 1,25, ombre 1024 → 768 puis 512 au cran, halo entier → ½). Le solo ne les perd qu'au critique, comme avant. `?sans=gpmulti`. (2) **Zone ROUGE du pilote (vrais ratés), solo ou Survivant** : au premier ROUGE d'une course les ajouts s'éteignent d'abord ; le départ suivant les rallume. `?sans=gprouge` | Thermique 2 en Survivant : `dbgGraphPlus().n1` faux, DPR 1,25, ombre 512. Sans : n1 vrai, DPR 1,5 |
| Le vent léger (`VENT-LEGER.md`) | **rien changé.** C'est un allègement (un appel WebGL au lieu d'une toile plein écran), pas un ajout d'image : l'éteindre remettrait la toile. Le vent lui-même est divisé par deux à K8 (`ventK`), comme avant | — |
| Vérifier que le solo ne perd rien | `outils/banc-pilote/pilote.cjs --mode borne` (les 16 conditions branché × économie × thermique), v1765 contre v1766 : **16 sur 16 identiques**, levier par levier (cran, niveau, DPR, ombre, halo, ciel, traits, vent). `--mode rouge` : le même escalier, à la seconde près ; seule ligne en plus : « rouge · les ajouts du 13/12 s'éteignent d'abord » | commandes ci-dessous |

**Un bug d'avant ma session, trouvé en route.** Depuis le 12/12, `multi/multi-recompenses.js` pose un autre `window.dbgPilote` (le pilote = le joueur classé) **par-dessus** celui du pilote de qualité : `outils/banc-pilote/pilote.cjs` lisait donc l'état du classement et ne testait plus rien. Le jeu garde maintenant l'alias `window.dbgPiloteQualite` (il porte aussi `multi`, `nEff`, `gpOff`), et le banc du pilote relit le bon crochet. Sur l'iPhone, c'est `dbgPiloteQualite()` qu'il faut appeler.

**Le profil d'une image à 8 voitures** (`node outils/multi/banc-perf-multi.cjs --carte=nuages --profil=1 --lent=4 --appels=18 --duree=20`, processeur ralenti ×4, nuages, 7 bots) :

| Poste | Mesure |
|---|---|
| Appels de dessin de la scène | **156**, 606 000 triangles |
| Le décor | coton des nuages : 36 appels, 267 000 triangles ; nappe de nuages : 14 appels, 73 000 ; piste : 20 appels, 86 000 |
| Les 7 adversaires | **3 appels** pour les caisses (soudées par modèle : 53 pièces en 18 lots), **1 appel** pour toutes les flammes (576 triangles), 17 appels pour les carrosseries non soudées (la mienne et les proches) |
| Leurs ombres | **6 appels, 121 000 triangles** dans la carte d'ombre (« moba ombre pivot ») : un cinquième des triangles de l'image. Coupées au-delà de 60 m |
| Les traînées | 0,12 ms par image : négligeable |
| Le temps | 865 ms de boucle par seconde (×4), dont 546 pour le rendu de la scène ; `prebTick` (la piste bâtie d'avance) 52 ; `scene.updateMatrixWorld` 51 |
| **Trouvé et corrigé** | `lierPassesCourse` → `lierPasses` : **53 ms/s, 6 % de la boucle, à chaque image** — une vérification ajoutée au lot 1 qui relançait pour toujours les passes compilées mais jamais dessinées (three ne note la version d'une matière qu'à son premier dessin). Après correction : absent du profil, script 275 → 261 ms/s |
| Les passes plein écran | **pas comptées** : aucun outil du dépôt ne les liste, je n'en ai pas ajouté |

Ce que le profil suggère, **sans que je l'aie fait** (il faudrait le voir sur l'iPhone, où c'est le processeur qui limite : 33 ms de calcul pour 5 à 6 ms de puce d'après `GRAPHISMES-PLUS.md`) : couper les ombres des autres caisses à partir de K8 en Survivant (6 appels et 121 000 triangles de moins).

**L'ouverture du Survivant, la seconde qui reste** (lot 6) : le profil du processeur entre le menu et le décompte (`--cpuprofil menu:depart`) ne montre pas de coupable unique — le ciel de la carte (`envCielCalc`, 0,16 s), la mise en page de la salle (0,12 s), la toile redimensionnée (0,11 s), la piste, une caisse. Pas découpé.

Le banc du Survivant a gagné trois options : `--tot "expr"` (une condition posée dès le chargement), `--encourse "s:expr"` (posée s secondes après le départ), `--cpuprofil phase:phase`. Le pilote de qualité n'y tourne qu'avec un profil : `--q "appareil=iPhone14,2"`.

Commandes des essais :
```
node outils/multi/banc-iphone-survivant.cjs --carte nuages --lien 20 --q "appareil=iPhone14,2" --tot "dbgPiloteSim({t:2})"
node outils/multi/banc-iphone-survivant.cjs --carte nuages --lien 20 --q "appareil=iPhone14,2" --encourse "10:dbgPiloteSim({ni:10,rates:.6})"
node outils/banc-pilote/pilote.cjs --mode borne            (puis --jeu <copie de v1765>)
node outils/banc-pilote/pilote.cjs --mode rouge
```
Les résumés : `passation/mesures-fable/lot7-v1766.json` (le journal du pilote de chaque essai est dans `notes`).

### Lot 8. Contrôle final — fait (v1767, interrupteurs `?sans=ctxchauffe`, `?sans=passevite`, `?sans=vitdoux`, `?puce=1`)

**La relecture du diff.** Tout le diff du jeu (`git diff 240f22b14 -- code app-ios`) a été relu par un relecteur indépendant (un second agent, sans mes conclusions), avec une seule question : qu'est-ce qui peut casser un ordinateur ou un vieux téléphone ? Verdict : à l'ordinateur sans écran tactile, aucun chemin n'allume le guichet, les paquets ou la relance douce. Les défauts étaient ailleurs. J'ai vérifié chaque point dans le code avant d'y toucher :

| # | Ce que la relecture a trouvé | Décision |
|---|---|---|
| 1 | Le guichet s'allumait sur **tout appareil tactile** (`TEL_NATIF`) : Android, tablette Windows, portable tactile. Or le défaut qu'il soigne n'est mesuré que sur l'iPhone, et ailleurs deux programmes en vol ralentissent Chrome | **corrigé** : `TEL_PUCE` = un vrai iPhone / iPad (`TEL_IOS`, le test de `moteur/cadence.js`), ou le banc (`?tel=1`). `?puce=1` l'allume ailleurs pour l'essayer. **Android garde donc le démarrage de v1759** : voir partie 4 |
| 2 | Après **une seule** coupure de la 3D (un appel, une autre app), toute la session restait sans chauffe : pas de départ d'avance, pas de photos d'avance, tout naît en course | **corrigé** : une coupure isolée garde « pas de film, 1 programme en vol » mais chauffe au menu, par paquets. À partir de la 2e coupure de suite : plus de chauffe. Mesuré : le menu revient à 32,7 s au lieu de 30,3 (il attend d'être dessiné en entier), puis 131 programmes compilés en 45 s de menu, pire appel 187 ms, pas de 2e coupure. `?sans=ctxchauffe` : comme au lot 2 |
| 3 | `lierPassesCourse` relançait `lierPasses` à chaque image de course | **corrigé au lot 7** (vu aussi au profil : 6 % de la boucle) |
| 4 | Le guichet retenait pour toujours le contexte WebGL de chaque podium fermé (WebKit plafonne les contextes vivants et coupe le plus ancien : celui du jeu) | **corrigé** : un contexte secondaire perdu sort du guichet. Le plafond de WebKit n'est pas vérifié, la rétention l'était |
| 5 | Vue tournante d'une caisse dans la boutique, à froid : 32 poses reprises hors de la ronde, deux caisses rebâties par pose dans la même fenêtre de 150 ms | **corrigé** : la pose pas prête est refaite dans la ronde (30 s au plus). **Pas rejoué au banc** : lu seulement |
| 6 | Deux écrans (la révélation d'une voiture, la récompense du jour) attendaient le rappel de la photo pour montrer leur bouton : jusqu'à 30 s d'écran sans caisse ni bouton | **corrigé** : un filet de 6 s au téléphone (`carPhotoFilet`), l'écran part sans la photo. **Pas rejoué au banc** |
| 7 | Dans la table des paquets, la carte EN ORBITE s'appelait « orbite » ; son vrai nom est « espace » : sa chauffe restait dans « le reste » | **corrigé** |
| 8 | En course, l'image d'avant restait jusqu'à 1,5 s pendant que la voiture avançait : conduire à l'aveugle | **corrigé** : l'image n'est tenue que sous 60 km/h (la grille, le décompte : c'est là que la passe naît). En roulant, on dessine tout de suite : une lecture forcée, bornée par le guichet, pendant laquelle tout s'arrête ensemble. Au banc du Survivant : 83 images tenues sur la grille, 1 forcée à 0 ms. `?sans=passevite` |
| 9 | Aucun plafond sur un programme en vol qui ne répondrait jamais « fini » | **filet** : lu de force après 20 s |
| — | `guichetTic()` sans garde dans la boucle ; `paqChauffeTour` suspendu à un seul événement | **filets** posés |
| — | La chauffe d'un niveau neuf sautée si la course part avant la fin du paquet « course » | **laissé** : la faire en course forcerait des lectures ; les objets du niveau naissent en doux |
| — | Les photos du Survivant attendent le repos complet du guichet : au premier lancement les silhouettes peuvent rester plusieurs minutes | **laissé**, c'est le choix du lot 6 (`?sans=photorepos`) : voir partie 4 |
| — | `PHOTO.tenus` : des programmes de photo jamais rendus (fuite bornée) | **laissé** |
| — | Le serpent natif (120 s) n'est pas retiré par l'écran « a calé » | **laissé** : c'est du Swift, non compilable ici. Voir partie 4 |

**Les contrôles.**

| Contrôle | Commande | Résultat |
|---|---|---|
| Tous les bancs du lot 0, trois passages par version, avant / après en alternance | la série de la partie 1 (35 passages) | voir partie 1 |
| **L'ordinateur** (1280 × 720, ni tactile ni `?tel`) : intro, menu, une course | `node outils/banc-demarrage/ordi-sain.cjs` | **SAIN** à chaque lot : guichet éteint, aucune exception, aucune panne |
| **Menu → garage → inventaire → boutique → course en solo**, premier lancement | `node outils/banc-demarrage/lancement-froid.cjs --iphone 1 --reel 1 --suite 1`, v1759 puis v1767 | aucune exception, aucune panne, aucune lecture forcée, pire appel 188 ms (350 en v1759). La course part. **La boutique** : voir ci-dessous |
| **Un Survivant entier**, jusqu'au classement et au retour au menu (cache chaud) | `node outils/multi/banc-iphone-survivant.cjs --carte nuages --lien 20 --course 200 --duree 420` | « chargé en 1,7 s », la course finie à 105 s, retour au menu, les 196 programmes du jeu compilés au repos ; 0 exception, 0 coupure, pire appel 30 ms, 27 images tenues sur la grille, 0 forcée |
| La perte de la 3D à 10 s | `… --reel 1 --perte 10 --indispo 4000` | 1 rechargement, menu de nouveau là à 32,5 s, chauffe gardée |
| Le pilote en solo | `node outils/banc-pilote/pilote.cjs --mode borne`, v1765 puis v1766 | 16 conditions sur 16 identiques (lot 7) |
| Les quatre gardes du dépôt | `node code/assembler.cjs --verifier`, `node outils/garde-demarrage.cjs`, `sh garde-allege.sh`, `sh garde-charte.sh` | passent à chaque commit |
| Six passages de confirmation sur la version commitée (après la correction des vitrines) | froid, relancé, Survivant nuages, ville, perte, Survivant entier | dans les fourchettes de la partie 1 : film à 19,1 s (36 programmes ce passage-là) et 9,1 s, Survivant sans gel de plus de 1,2 s, pire appel 151 ms |

**Ce que le contrôle a trouvé : la première ouverture de la boutique.** En v1759 comme en v1767 d'avant correction, ouvrir la boutique 25 s après un premier lancement figeait **2,3 à 2,5 s** : les photos de VITRINE lisaient encore la puce de force (le lot 1 n'avait mis au guichet que les photos des caisses). Corrigé (`interface/vitrine-miniature.js`, `vitDoux` / `vitReprend`, `?sans=vitdoux`) : la photo n'est prise que quand ses programmes sont prêts, la boîte de verre vide attend.

| Première ouverture de la boutique | v1759 | v1767 |
|---|---|---|
| Plus longue tâche à l'ouverture | 2,49 s | **0,26 s** |
| Lectures forcées | (pas de guichet) | 0 |
| Les 3 vitrines en vue ont leur photo après | 2 s | **9 à 10 s** |
| La photo de la carte en vue dans l'inventaire | 5 s | plus de 8 s (10 à 11 s aux lots 3 et 4) |

C'est un compromis : plus de gel, mais des photos plus tardives la première fois (ensuite elles sont gardées). Voir partie 4.

**Pas rejoué au banc** : la vue tournante d'une caisse dans la boutique, l'écran de révélation d'une voiture, la récompense du jour (corrections de la relecture, lues et non jouées) ; rien sur un vrai Android, un vrai iPad, un iPhone ancien.

Les résumés : `passation/mesures-fable/lot8-v1767.json`, `passation/mesures-fable/final-v1759-v1767.json`.


## 3. À VÉRIFIER SUR L'IPHONE

Rien de ce qui précède n'a été vu sur un iPhone. Tout est « réglé au banc, à confirmer ». Le banc simule l'attente de la puce ; il ne simule ni sa chaleur, ni sa mémoire, ni son temps de dessin.

Outil : `outils/banc-iphone-demarrage/` (la sonde du vrai iPhone, celle de l'audit). Même téléphone (13 Pro), **même état thermique pour l'avant et pour l'après** (noter `th` au départ de chaque passage), débranché, sans économie d'énergie.
« Avant » = la même version, tout éteint : `?sans=guichet,paquets,ctxdoux,feupose,photorepos,chargepret,pilmulti,pileff,gpmulti,gprouge,vitdoux` (au plus près de v1759 ; ou v1759 elle-même).

| # | Essai | Passages | Ce qu'on lit | Attendu (banc) | Si ça ne va pas, comparer avec |
|---|---|---|---|---|---|
| 1 | **Premier lancement à froid** (app supprimée puis réinstallée) | 3 + 3 « avant » | instants du film, de la boule prête, du menu ; pire gel par phase ; ligne « guichet » de la boîte noire (lectures forcées, pire attente) ; la 3D est-elle coupée | film vers 20 s sans gel, boule vers 27 s, aucun appel de plus de 0,3 s, 0 coupure | `?sans=paquets` (l'ordre d'avant, guichet gardé), puis `?sans=guichet` |
| 2 | **Relancé** (app tuée puis rouverte) | 3 + 3 « avant » | instant « prêt » (le film part), boule prête | film vers 12 s au banc (7,4 s mesurés le 13/12 sur l'iPhone, à relire) | `?guichet=4` (plus de programmes en vol), `?sans=paquets` |
| 3 | **Survivant nuages**, 7 bots (`sdmulti=1`) | 3 + 3 « avant » | gel en touchant SURVIVANT, durée de la salle, ligne « multi \| chargé en … ms », gel au départ, i/s des 30 premières secondes | ouverture sans gel de plus de 1,5 s ; « chargé » en 3 à 12 s ; départ sans gel | `?sans=photorepos`, `?sans=chargepret` |
| 4 | **Survivant ville**, 7 bots | 3 + 3 « avant » | comme 3 | comme 3 | comme 3 |
| 5 | **Survivant, téléphone chaud** (thermique 2 au départ : après 10 min de jeu) | 3 | ligne « pilote » : cran de départ, « effondrement », « urgence » ; i/s des 30 premières secondes ; l'image à K8 est-elle acceptable ; remonte-t-il (« bleu ») | « départ N1 K8 · clé …T2M » ; plus de 25 s à 8-11 i/s | `?sans=pilmulti` (départ K5 comme avant), `?sans=pileff`, `?sans=gpmulti` |
| 6 | **Solo chaud** (thermique 2) | 2 | cran de départ, image | K5 ou K6 comme avant : rien ne doit avoir changé | — |
| 7 | **Premier lancement sans film** : `?premier=fondu` | 3 | le menu arrive-t-il plus tôt ; le fondu est-il propre ; la voiture est-elle là | menu vers 20 s | sans le paramètre : c'est un choix (partie 4) |
| 8 | **Perte de la 3D** : app en arrière-plan 30 s pendant le serpent, puis retour ; puis une 2e fois dans la minute | 3 | ligne « contexte » ; nombre de rechargements ; le menu revient-il sans film, avec la voiture ; la 2e fois : « pas de chauffe du menu » | 1 seul rechargement par coupure, menu direct | `?sans=ctxdoux`, `?sans=ctxchauffe` |
| 9 | **Menu, garage, boutique** juste après un premier lancement | 2 | un gel en ouvrant la boutique ; le temps que mettent les photos des vitrines et de l'inventaire ; une voiture absente, un moteur sans image ; **la vue tournante d'une caisse** (l'ouvrir tout de suite) | pas de gel ; boîtes de verre vides puis photos en 10 s au plus ; le « reste » se compile au repos et s'arrête dès qu'on touche | `?sans=vitdoux` (les vitrines comme avant), `?sans=paquets` |
| 10 | **Gagner une voiture** (écran de révélation) et **la récompense du jour**, juste après un premier lancement | 1 | l'écran montre-t-il la caisse et son bouton sans attendre | au pire 6 s, puis l'écran part sans la photo | — |
| 11 | **Première course sur EN ORBITE** (`?carte=espace` si le tirage ne la donne pas) | 1 | la lune et les rochers sont-ils là au départ | oui | — |
| 12 | **En course, un changement de cran du pilote** (jouer jusqu'à un « K3→4 » dans la boîte noire) | 1 | un gel de tout (court) et non une image figée pendant que la voiture avance | moins de 1 s | `?sans=passevite` |
| 13 | **Build iOS** | 1 | le Swift compile ; le serpent natif reste jusqu'à ce que la page le retire | — | la constante de `JeuViewController.swift` |

Les lignes à lire dans la boîte noire : « guichet » (programmes passés, en vol, ms par programme, lectures forcées), « paquets » (menu / course / reste, instants), « contexte » (perte, relance douce), « multi | chargé en », « pilote » (départ, effondrement, urgence). Dans la console : `dbgGuichet()`, `dbgPaq()`, `dbgCtx()`, `dbgLier().passesCourse`, `dbgPiloteQualite()` (pas `dbgPilote()` : voir lot 7).

Réglages à essayer si un chiffre déçoit : `?guichet=1`, `2` (défaut), `4` (programmes en vol) ; `?guichetqui=1` (nomme qui demande chaque programme).


## 4. Les choix qui attendent Sacha

Rien de ce qui suit n'est fait d'office. Pour chacun : ce que j'ai choisi par prudence, et ce que ça coûte.

1. **Fusionner sur `main`.** Pas fait, pas poussé sur `main`, rien envoyé aux stores. La branche `demarrage-iphone-fable` porte un commit par lot. À faire seulement après les essais de la partie 3.
2. **Le premier lancement sans film** (`?premier=fondu`). Éteint. Allumé, le menu arrive environ 7 s plus tôt au tout premier lancement (pas de boule : un fondu), et le film revient dès le 2e lancement. C'est un choix d'image, pas de technique.
3. **Le guichet sur Android.** Limité à l'iPhone et à l'iPad, parce que c'est là que le défaut est mesuré. Android garde le démarrage de v1759. Si un Android montre les mêmes gels, `?puce=1` allume tout pour l'essayer ; l'ouvrir d'office demande une mesure sur un vrai Android.
4. **Le Swift non compilé.** `app-ios/ios/App/App/JeuViewController.swift` : le filet du serpent natif passe de 45 s à 120 s. Une constante, jamais compilée (pas de Mac ici). Et l'écran « a calé » (`window.__crash`) ne retire pas ce serpent : il tournerait par-dessus jusqu'à 120 s. À corriger et à compiler au prochain build.
5. **Des photos de voitures toutes faites, livrées avec le jeu** (lot 6). Pas fait : une image par caisse et par habit à produire, peser et tenir à jour. Aujourd'hui : la silhouette, puis la photo quand la puce est libre. Au premier lancement la photo peut arriver après la course.
6. **La salle du Survivant qui attend que la course soit prête** (lot 6). Au premier lancement elle dure 11 s au lieu de 4 ; ensuite 3 s. Sans cette attente (`?sans=chargepret`) le décompte part tout de suite mais la course commence à moitié vide. À juger sur l'iPhone, avec de vrais adversaires qui attendent.
7. **Le cran de départ du Survivant chaud** (lot 7). K8 à thermique 2. L'audit dit que le pilote finissait à K10 : si K8 rame encore, monter la table à K9 ou K10 (une ligne dans `pilTableC`) ; si l'image est trop pauvre, redescendre. À régler à l'œil.
8. **Couper les ombres des autres caisses à partir de K8** (lot 7). Le profil dit : 6 appels et 121 000 triangles, un cinquième de l'image. Pas fait sans mesure sur l'iPhone.
9. **Après une coupure de la 3D** (lot 8). Une coupure isolée : le menu revient 2,4 s plus tard qu'au lot 2, mais la session garde sa chauffe. `?sans=ctxchauffe` pour l'inverse.
10. **Les fusions de programmes** (lot 3, `passation/PROGRAMMES.md`). Aucune faite : les paquets ont atteint l'objectif (37 à 45 programmes avant la boule au lieu de 97) sans toucher une matière. Il reste 78 programmes « jumeaux » en 21 groupes ; chaque fusion change une matière et demande sa preuve au pixel.
11. **Ce que je n'ai pas pu faire au banc** (lot 5) : découper le bloc de préparation du film d'intro (5 à 6 s sur un iPhone chaud) ; ne plus attendre le « coup de l'appui pré-rendu » (du son : le banc est muet) ; `createImageBitmap` pour les textures. Les trois demandent l'iPhone en main.
12. **Les objectifs non atteints, avec la mesure.** Boule prête au premier lancement : 29,7 s au banc pour un objectif de 20 (plancher : 4,7 s de chargement + 44 programmes × 0,35 s + 7 s de film). Boule prête relancé : 14,8 s pour un objectif de 8 (le film part à 7,9 s ; la boule vient 7 s après, quoi qu'on fasse). Le seul moyen restant de gagner gros est le point 2.
13. **La boutique à sa première ouverture** (lot 8). Avant : 2,5 s figées, puis les vitrines tout de suite. Maintenant : pas de gel, une boîte de verre vide, et les photos des vitrines en vue arrivent en 9 à 10 s au banc (elles attendent leurs programmes). Ensuite elles sont gardées d'un lancement à l'autre. `?sans=vitdoux` pour l'inverse. Même compromis pour les photos de l'inventaire depuis le lot 1.
14. **`window.dbgPilote`** désigne deux choses depuis le 12/12 (le pilote de qualité et le joueur classé). J'ai ajouté l'alias `dbgPiloteQualite` sans renommer l'autre : à trancher.

