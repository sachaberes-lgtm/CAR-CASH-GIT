# Résultats : le retour du vrai iPhone sur v1767 (session Fable, 15/12/2026)

Branche `retour-iphone-fable`, partie d'`origin/retour-iphone-v1767` (v1767 + la note du Mac). Rien n'est poussé sur `main`, rien n'est envoyé aux stores.
À lire avec `passation/RETOUR-IPHONE-V1767.md` (la demande, lots A à F) et `passation/RESULTATS-FABLE.md` (la session d'avant, lots 0 à 8).
**Tout ce qui suit est mesuré au banc, sur un PC. Rien n'a été vu sur un iPhone : « réglé au banc, à confirmer ».**

*(Ce document se remplit lot après lot ; le résumé « En bref », les chiffres avant / après et la liste des essais à refaire sur l'iPhone sont écrits au lot F.)*

## A. Un banc qui rame comme un iPhone chaud

### Ce qui a été ajouté aux bancs

Les deux bancs (`outils/banc-demarrage/lancement-froid.cjs --iphone 1` et `outils/multi/banc-iphone-survivant.cjs`) avaient déjà `--cpu N` (`Emulation.setCPUThrottlingRate` de Chrome), mais rien n'était calé ni relevé pour le comparer au téléphone. Ajouté :

- **`resume.vrai`** : les chiffres que le vrai iPhone note lui-même dans sa boîte noire, lus de la même façon — étapes libérées, « prêt en », `programmes` au « prêt » (`renderer.info.programs.length`), nombre d'étapes, ligne `dense`, trous de plus de 120 ms et de plus de 250 ms sous le serpent, le pire, et les six pires avec leur ligne `JS … · GL … · fil …`. `sortie.serpent` garde les 60 derniers trous (`dbgSerpent()`).
- **`--hz 60`** (le défaut avec la puce simulée) : les images de la page arrivent à 60 par seconde quel que soit l'écran du PC. Sans cela, dans une session de bureau à distance, Chrome sans fenêtre tourne à 32 images par seconde et tout le démarrage s'allonge (chaque étape du chargement prend une image).
- **`pcRef_ms`** : la vitesse du PC au moment du passage (une boucle de calcul fixe, la meilleure de cinq), écrite dans chaque sortie. Elle sert à écarter un passage fait pendant que le PC travaillait à autre chose.
- **`BANC_PRIORITE=haute`** (variable d'environnement, Windows) : le Chrome du banc passe en priorité haute. À utiliser quand le PC est occupé.
- **`--cpuprofil "a:b"`** : le profil du processeur entre deux instants du lancement, avec pour chaque image de plus de 250 ms les fonctions qui y ont coûté le plus (temps propre et temps total). C'est l'outil du lot B.
- **`--tot "expr"`** sur le banc du démarrage aussi (il n'existait que sur celui du Survivant) : par exemple `--q "appareil=iPhone14,2" --tot "dbgPiloteSim({t:2})"` pour l'état thermique 2.
- `tableau-iphone.cjs` : six colonnes de plus (étapes, « prêt », pire trou du serpent, trous > 120 et > 250 ms, programmes au « prêt »).

**Une erreur de mesure corrigée au passage.** `--profil <dossier>` (le profil Chrome chaud, obligatoire avec la puce simulée) allumait aussi le profileur de V8 pendant tout le film : toutes les mesures du 14/12 ont été faites avec lui. Il ne s'allume plus que sur `--profil 1`. L'effet sur les chiffres du 14/12 n'a pas été chiffré à part.

### Les conditions du PC, ce 15/12

PC Xeon 4 cœurs, **dans une session de bureau à distance (écran à 32 Hz)**, et **un autre travail occupait environ 80 % du processeur pendant toute la session** (un entraînement de bots lancé ailleurs, laissé tel quel). `pcRef_ms` : 255 à 280. Le 14/12, le PC était libre et à 60 Hz.
Conséquence : même sans ralentissement, le banc d'aujourd'hui est plus lent que celui du 14/12 (film à 13,3 s au lieu de 7,9 s). **Les chiffres de ce document ne se comparent qu'entre eux**, avant et après, mesurés le même soir, en alternance.

### Le calage : N = 5

Tous les passages : v1767, puce simulée, profil Chrome chaud, 60 Hz, priorité haute.

| | Vrai iPhone chaud (th 2) | ×1 | ×4 | **×5**, relancé (`--lien 20`) | **×5**, puce à 350 ms |
|---|---|---|---|---|---|
| Étapes libérées | **23,4 s** | 5,7 | 20,4 | **29,3 · 26,5** | 29,0 |
| « Prêt » (le film peut partir) | **40,8 s** | 13,3 | 30,1 | **37,9 · 37,2** | 47,0 (plafond « lier ») |
| Boule prête | **≈ 49 s** | 20,2 | 51,5 (plafond) | **46,2** · 58,6 (plafond « depart-avance ») | 55,3 |
| Pire trou sous le serpent | **9,66 s** | 1,7 | 9,9 | **13,4 · 12,9** | 12,8 |
| Une image de `loop()` de plusieurs secondes | **3,6 s** | 0,34 | 1,3 | **1,5 à 2,0** (deux par passage) | 2,0 |
| Trous de plus de 120 ms sous le serpent | **52** | 7 | 22 | **25 · 26** | 70 |
| `programmes` au « prêt » | **105** | 91 | 107 | **110** | 118 |
| Le pire pas de l'étape « piste » | **474 ms** | 105 | — | **472** | — |
| Ligne `dense` | 158 im, 4228 ms | 299 im, 1458 ms | 124 im, 3279 ms | 103 im, 4052 ms | 157 im, 4907 ms |

**Retenu : `--cpu 5`.** Le vrai iPhone (cache de la puce à moitié chaud) tombe entre le ×5 relancé et le ×5 à 350 ms : « prêt » 40,8 s entre 37,9 et 47,0 ; boule 49 s entre 46,2 et 55,3 ; 52 trous entre 25 et 70 ; 105 programmes pour 110 ; et le pire pas de la piste est le même à 2 ms près (474 contre 472), ce qui cale le calcul pur.

**Ce que le ×5 reproduit :**
- la durée d'ensemble (« prêt », boule) ;
- **les 105 programmes au « prêt »** : 91 sans ralentissement, 107 à 110 dès que le démarrage est lent. Ce n'est donc pas une différence entre le banc et l'iPhone, c'est un effet de la lenteur (voir le lot C) ;
- des images de `loop()` de 1,5 à 2 s juste à la fin des étapes ;
- le filet des 15 s de `chargementTick` : à ×6 (trop lent, non retenu) il se déclenche et donne la même signature que l'iPhone, en plus fort : `trou 13312 ms · JS image loop 12957 + étape garage 2770`. À ×5 il passe à 2 s près (les étapes durent 12,6 à 13 s après la première image).

**Ce que le ×5 ne reproduit pas, ou mal :**
- **La lecture du script est trop lente au banc.** Le premier grand trou (12,9 à 13,4 s) est la lecture du script du jeu par Chrome ralenti, dont 4,5 s d'un seul `texImage2D` à la création du moteur de rendu : c'est Chrome sous Windows qui démarre sa carte graphique (`#renderer 4630 ms` au banc, **29 ms** sur l'iPhone). Sur l'iPhone la toile 3D existe à 4 s, au banc à 13,7 s.
- **Ce qui suit est donc trop court au banc** : de la toile au « prêt », 24 s au banc contre 37 s sur l'iPhone. Les deux erreurs se compensent dans le total. Un N plus grand rapprocherait la suite mais éloignerait encore le début.
- **Les gels du film et du menu** (1,2 à 1,9 s sur l'iPhone) : 0,1 à 0,4 s au banc.
- **Le trou de 9,66 s de l'iPhone** n'est pas identifié (sa ligne est perdue). Au banc, le trou de cette taille est la lecture du script ; sur l'iPhone il tombe très probablement après (le filet des 15 s s'est déclenché à 19,7 s alors que les étapes ne demandent que 4 s de calcul à ×5 : le fil était pris ailleurs une dizaine de secondes).
- Le Survivant n'a pas de mesure sur l'iPhone en v1767 : rien à quoi le comparer.

### Le Survivant, ralenti ×5 (v1767, nuages, 7 bots, relancé)

| | ×1 | ×5 |
|---|---|---|
| Film · boule · menu | 13,3 · 20,3 · 25,3 s | 38,3 · 45,3 · 50,5 s |
| Pire gel au menu | 0,1 s | 0,4 s |
| Pire gel dans la salle (le Survivant ouvert, avant le départ) | 1,0 s | **6,1 s** |
| Pire gel au départ (décompte et 8 premières secondes) | 0,1 s | **5,7 s** |
| Pire gel en course | 0,2 s | 0,1 s |
| Images par seconde : salle · départ · course | 30 · 59 · 59 | 10 · 9 · 17 |
| Coupure de la 3D, erreur | 0 | 0 |

Un seul passage de chaque. À ×5 la salle et le départ gèlent 6 s : c'est du calcul (aucun appel WebGL ne bloque plus de 30 ms). Le Survivant ralenti n'est pas dans les lots B à E ; il est noté ici pour la suite.

### Les commandes

```
# démarrage, iPhone chaud, relancé puis « premier lancement » (profil Chrome chaud ; le premier passage sur un profil neuf est une amorce, à jeter)
BANC_PRIORITE=haute node outils/banc-demarrage/lancement-froid.cjs --iphone 1 --reel 1 --profil <dossier> --cpu 5 --lien 20
BANC_PRIORITE=haute node outils/banc-demarrage/lancement-froid.cjs --iphone 1 --reel 1 --profil <dossier> --cpu 5 --lien 350
# le profil du processeur des 48 premières secondes
… --cpu 5 --lien 20 --cpuprofil 0:48
# Survivant
BANC_PRIORITE=haute node outils/multi/banc-iphone-survivant.cjs --carte nuages --profil <dossier> --cpu 5 --lien 20
```

Les passages du calage sont rangés dans `passation/mesures-fable/retour-lotA-v1767.json`.

## B. Les trous sous le serpent (v1768)

### D'où ils venaient

Le profil du processeur au banc ralenti (`--cpu 5 --cpuprofil 0:48`, v1767) nomme les fonctions qui tiennent le fil principal pendant chaque trou. Les plus longs, hors lecture du script :

| Trou (v1767, ×5) | Qui tenait le fil | Ce qui a été fait |
|---|---|---|
| 3,4 s juste après la lecture du script | `openGarage` 2,4 s : le tic de 140 ms de la coque rappelait `garAccueil` avant que l'étape « garage » soit passée, et l'atelier se bâtissait d'un bloc | l'étape tient ; l'atelier est un générateur mené par tranches (`?sans=ateliertranches`) |
| image `loop` de 2,4 s (première vraie image du menu) | `richInit` 1,2 s (la pluie de richesse de l'écran titre) + un compile de scène 0,65 s | `richInit` est un générateur mené par une étape du chargement (`?sans=richessetranches`) |
| image `loop` de 1,6 s | `combiChauffe` 1,56 s : la découpe de la tôle du combi | la fabrique du combi est un générateur ; sa préchauffe rend la main toutes les 28 ms (`?sans=combitranches`) |
| dans le trou de la lecture du script | `chauffe` du film 2,4 s : 660 vignettes de la boule, leur conversion en ImageBitmap, le son hors ligne | la chauffe du film est une suite de tâches de 24 ms (`?sans=filmtranches`) |
| 0,57 s (minuteur à 9 s) | `fruitsChauffe` : cinq maillages + un compile de TOUTE la scène | une tâche par fruit, et un compile de ses seuls objets (`?sans=fruitstranches`, `?sans=compileseul`) |
| compiles de scène (0,3 à 0,65 s chacun) | `nuageChauffe`, `fruitsChauffe` : toute la scène, caché compris, d'un bloc | le caché de la scène naît en tranches sous le serpent, un enfant de la scène après l'autre (`?sans=cachestranches`) |
| image `loop` de 3,6 s sur l'iPhone (à 19,7 s) | le filet des 15 s de `chargementTick` : passé 15 s, il vidait tout le chargement restant d'un bloc (4,7 s + 15 s = 19,7 s) | au téléphone le filet ne vide plus rien : le chargement continue à son rythme (`?sans=filetdoux`) |

### Ce qui reste, et pourquoi

Mesuré au banc ralenti (`--cpu 5 --lien 20`, 60 Hz, relancé), passages alternés v1767 / v1768, puis le profil du processeur de la v1768 :

| Trou restant (v1768, ×5) | Qui tient le fil | Pourquoi il reste |
|---|---|---|
| 6,7 s (10,6 à 11,7 s sans le profileur) | la lecture du script : le jeu est UNE fonction de 14 Mo, que le navigateur lit puis exécute d'un trait (3,6 s d'exécution, 2,9 s de lecture) ; au banc s'y ajoutent 4,4 s de démarrage de la carte graphique de Chrome sous Windows, que l'iPhone n'a pas | indivisible sans couper le script en plusieurs fichiers : hors de ce lot |
| 1,2 s | `envCielCalc` (0,96 s) : le ciel d'ambiance du premier biome calculé sur le fil principal, son calcul d'avance par le travailleur n'étant pas demandé au lancement | repris au lot D |
| 1,2 s (0,8 s de calcul) | la première tranche de la piste : `pisteRoute` 0,49 s | une tranche du générateur de la piste, pas recoupée |
| 1,1 s | `initAudio` au départ du film (le banc de sons : `gomBatit` 0,43 s, `gomChant` 0,37 s) | voulu à cet instant (lot 6 de la v1765 : dans le noir d'avant le film) ; repris au lot D |
| 0,8 s | la première vraie image du menu : `garageRender` 0,24 s, `chuteRender` 0,22 s, un compile 0,17 s | repris au lot D |
| 0,7 s | l'étape « garage » : `garageShow` 0,53 s (`garageFamilles` 0,26 s, `buildCar` 0,22 s) | repris au lot D |
| 0,5 s | `garArgent` 0,42 s : les liasses de l'atelier, un seul pas du générateur de l'atelier | repris au lot D |
| 0,3 à 0,45 s | `buildCloudsG` 0,38 s, `pisteRoute` 0,33 s, un pas de `richInitG` 0,27 s (`fruitGeo`), `spawnPickupsG` 0,22 s | des pas de générateurs déjà en tranches, un peu gros à ×5 |

### Les chiffres (banc ralenti ×5, relancé)

| | v1767 | v1767 | v1768 | v1768 | v1768 (profil) |
|---|---|---|---|---|---|
| Passage | b4-av-1 | b4-av-2 | b4-ap-1 | b4-ap-2 | b4-ap-prof |
| Étapes finies | 29,9 s | 27,7 s | 29,2 s | 27,6 s | 25,0 s |
| « Prêt » | 39,2 s | 36,0 s | 38,2 s | 36,2 s | 33,0 s |
| Film · boule · menu | 39,9 · 46,9 · 52,1 | 37,4 · 57,4 · 62,7 | 39,5 · 46,5 · 51,5 | 37,5 · 44,5 · 49,9 | 34,5 · 41,5 · 46,9 |
| Lecture du script (le premier trou) | 11,1 s | 12,6 s | 11,7 s | 10,6 s | 6,7 s |
| Ensuite, trous de plus de 250 ms : nombre · somme | 10 · 13,7 s | 9 · 9,8 s | 4 · 2,3 s | 5 · 3,1 s | 6 · 3,4 s |
| Ensuite, trous de plus de 1 s | 4 | 3 | 1 | 1 | 1 |
| Ensuite, les pires | 5,6 · 2,2 · 1,6 · 1,2 s | 3,0 · 2,2 · 1,5 s | 1,3 · 0,5 · 0,3 s | 1,1 · 0,7 · 0,7 s | 1,2 · 0,7 · 0,6 s |
| Programmes nés au « prêt » | 109 | 109 | 91 | 93 | 91 |
| Programmes envoyés à la puce avant la boule | 36 | 35 | 36 | 36 | 36 |

Lecture :
- **Les trous après la lecture du script passent de 10 à 14 s cumulés à 2 à 3,5 s**, et il n'en reste qu'un de plus d'une seconde (contre trois ou quatre). La cible « moins de 250 ms » n'est pas atteinte : il reste 4 à 6 trous au-dessus, nommés dans le tableau précédent.
- **La durée totale ne bouge pas** (boule à 44,5 à 46,5 s contre 46,9 s) : le même travail est fait, en tranches. Au banc, c'est la lecture du script et la liaison des programmes qui fixent la durée. Le serpent, lui, n'est plus figé : 46 à 50 trous de plus de 120 ms contre 22 à 26, parce que le fil rend la main entre les tranches.
- Le passage b4-av-2 (boule à 57,4 s) est le cas, déjà vu au lot A, où la boule attend 20 s après le film. Il existe aussi en v1768 (passage b5-ap-1 : film à 37,7 s, boule à 57,8 s). La cause est trouvée et ne tient pas à ce lot : quand le film part avant la fin du « départ d'avance », celui-ci ne reçoit une tranche que si l'image du film n'est pas en retard, et à ×5 toutes le sont. Il n'avance plus, et la boule attend son plafond de 20 s. Repris au lot D.
- Le profil du processeur allège la lecture du script (pas de 4,4 s de `texImage2D` : le profileur démarre la carte graphique plus tôt). Les passages « profil » ne se comparent qu'entre eux.

### Un défaut de ma première version, trouvé au banc

Trois passages sur cinq de ma première version ouvraient le menu 0,2 s après le départ du film, sans la boule. Cause : j'avais nommé `FILM_TR` l'interrupteur de la chauffe en tranches, et ce nom masquait, dans la fonction de l'intro, l'objet `FILM_TR` du film (`interface/vignette-moteur.js`). Le film plantait à chaque image (`Cannot create property 'fin' on boolean`), et son filet ouvrait le jeu à la troisième. Corrigé (l'interrupteur s'appelle `CHAUFFE_TR`), et une image du film qui plante le dit désormais une fois dans la console (`console.warn('intro', …)`) : jusque-là elle ne laissait aucune trace. Le banc rend aussi `introErr`. Cinq passages après la correction : la boule à chaque fois, `introErr` vide.

Une relecture indépendante (sous-session Opus, lecture seule) a confirmé cette cause et relevé quatre points, tous intégrés : le chargement qui restait au départ du film se vide d'un bloc dans le noir d'avant le film, au lieu de continuer sous la boule ; une image n'enchaîne les étapes qu'après une étape légère (moins de 12 ms) ; une exception pendant la construction de l'atelier ne laisse plus un générateur fermé ; la découpe du combi ne prend qu'une demi-image.

### Les interrupteurs

`?sans=filetdoux`, `?sans=ateliertranches`, `?sans=richessetranches`, `?sans=combitranches`, `?sans=filmtranches`, `?sans=fruitstranches`, `?sans=compileseul`, `?sans=cachestranches`. Ils se cumulent (`?sans=filetdoux,combitranches`). Tout est gardé sur `ALLEGE` ou `TEL_NATIF` : l'ordinateur garde le chemin de la v1767.

Les passages sont rangés dans `passation/mesures-fable/retour-lotB-v1768.json`.

## C. Pourquoi 105 programmes au « prêt », et pas 36 à 45 (v1769)

### Les deux chiffres ne comptaient pas la même chose

- **« programmes 105 »** dans la ligne `chargement` de la boîte noire, c'est `renderer.info.programs.length` : tous les programmes **nés** dans three, y compris ceux que le guichet de la puce garde en file sans les envoyer (rang « course » et rang « reste » : la puce ne les reçoit qu'une fois le menu ouvert).
- **« 36 à 45 avant la boule »** dans mon tableau, c'était le nombre de programmes **envoyés à la puce** (`linkProgram`) avant la boule : le paquet « menu » seul.

L'iPhone ne lie donc pas le double. Le banc le confirme dans les deux sens :

| Banc | nés au « prêt » | envoyés à la puce avant la boule |
|---|---|---|
| v1767, sans ralentissement (lot 8) | 91 | 36 à 45 |
| v1767, ralenti ×5 | 107 à 110 | 35 à 36 |
| iPhone chaud, v1767 | 105 | non mesuré |
| v1768 et v1769, ralenti ×5 | 90 à 93 (99 au premier lancement) | 36 à 38 (45 au premier lancement) |

### D'où venaient les 15 à 20 de plus quand le démarrage est lent

L'écart entre 105 et 36 à 45 a donc deux parts. La plus grosse (une cinquantaine) est la file du guichet : des programmes nés, pas encore envoyés. Le reste (15 à 20) ne paraît que sur un démarrage lent :

`?guichetqui=1` au banc ralenti (v1767) nomme les demandeurs. Deux chauffes à heure fixe compilaient **toute la scène, caché compris** : `fruitsChauffe` (un minuteur à 9 s : 51 programmes) et `nuageChauffe` (35). Sur un démarrage rapide, elles passent quand la scène est encore presque vide ; sur un démarrage lent, la scène est déjà là, et tout son caché naît d'un coup sous le serpent. Aucune des pistes de la note n'est en cause : `TEL_PUCE`, la map tirée, la qualité N1 ou N2 ne changent pas ce compte au banc.

Depuis le lot B, ces deux chauffes ne compilent que leurs objets (`compileSeul`), et le caché naît par tranches. Ces programmes restent en file au rang « course » : ils ne coûtent rien à la puce avant le menu.

### La boîte noire le dit maintenant elle-même

Chaque programme mis en file est compté pour son demandeur (`GUI.parQui`, posé par `guichetPour(nom, fn)` autour de chaque compile nommé ; `code/rendu/guichet-puce.js`). Deux lignes de genre `programmes` sont écrites, au « prêt » puis quand la course est prête :

```
36.8 programmes | prêt · nés 91 (three 91) · envoyés à la puce 36 · prêts 36 · en file 55 (rang 0 : 0, course : 55, reste : 0) · par demandeur : caché 46, passes 12, menu 11, fruits 7, dessin 7, nuages 6, compile 2
```

(banc ralenti ×5, relancé, passage c2-ap-l20). Lecture : 91 programmes existent, 36 sont partis à la puce et sont prêts, 55 attendent le menu. Les demandeurs : `caché` = le caché de la scène en tranches ; `passes` = les passes d'écran ; `menu` = la voiture du menu ; `fruits`, `nuages` = les deux chauffes ; `dessin` = nés dans le dessin d'une image ; `compile` = un compile sans nom. `caché (menu)` apparaît si le caché finit de naître au menu.

Sur l'iPhone, **le chiffre à comparer aux 36 à 45 du banc est « envoyés à la puce »**, pas « nés ». Si « envoyés à la puce » dépasse 50 au « prêt » sur l'iPhone, la liste par demandeur dira qui.

`dbgGuichet()` rend les mêmes chiffres (`parQui`, `compte`). Le banc garde les lignes `programmes`. Rien d'autre ne change dans le jeu : c'est un compteur, téléphone seulement (le guichet), sans interrupteur.

Les passages sont rangés dans `passation/mesures-fable/retour-lotC-v1769.json`.

## D. Les gels notés « menu » (`titreCiel`, `inGarage`, `garMenuH`) et la boule en retard (v1770)

### Ce que cet état désigne

Les quatre gels de 1,2 à 4,4 s de la note, entre 19 et 52 s, portent tous l'état `post figDir bvF touch inGarage garMenuH titreCiel`. Ce n'est pas le menu vu par le joueur : à ces instants l'iPhone est encore sous le serpent, puis sous le film. C'est l'état du jeu **dessous** : le menu y est déjà ouvert (l'atelier, le ciel du titre), parce que le chargement dense rend de vraies images du menu sous le serpent. Ces gels sont donc les mêmes que ceux du lot B, vus par un autre témoin. Au banc ralenti, une fois le menu réellement affiché, le pire gel est de 0,3 à 0,5 s, en v1767 comme après.

Ce qui tourne dans cet état, d'après le profil du processeur : la pluie de richesse, l'atelier, le combi, les compiles de scène (lot B), puis ce qui restait après le lot B et qui est traité ici.

### La boule qui attend 20 s : le départ d'avance mourait de faim sous le film

C'est la cause la plus nette de « la boule vers 49 s ». Mesuré au banc ralenti, en v1767 comme en v1768 : un passage sur deux ou trois, la boule n'est prête que 20 s après le départ du film, au lieu de 7.

- Sur un téléphone lent, le film part à son plafond (`INTRO_PLAFOND`, 30 s), le « départ d'avance » (la première course bâtie d'avance) pas fini.
- Le film lui donne alors une tranche de 4 ms par image, **mais seulement si l'image n'est pas en retard** (`filmTranche`, `code/moteur/intro-161.js`). À ×5 elles le sont presque toutes (622 images sur 673 au-delà de 20 ms) : la ligne `chargement2` dit « tranches 4 ms : 0, sautées 97 ».
- Le départ d'avance n'avance donc plus du tout, et la boule tourne jusqu'à son propre plafond (20 s de film). Le toucher ouvre ensuite le menu avec un départ d'avance « PAS FINI ».

Correction (`?sans=filmfaim`, téléphone seulement) : une fois la boule écrite, si elle n'attend plus que le départ d'avance, chaque image lui donne 14 ms, en retard ou non ; avant, pendant que le film s'écrit, la règle d'avant reste, sauf si aucune tranche n'est passée depuis 180 ms.

| Banc ralenti ×5, relancé, v1770 | film | boule | boule − film | départ d'avance fini | images du film au-delà de 34 ms |
|---|---|---|---|---|---|
| d1-ap-1 | 38,5 s | 46,0 s | 7,5 s | 46,1 s | 76 sur 448 |
| d1-ap-2 | 38,7 s | 45,7 s | 7,0 s | 43,6 s | 74 sur 438 |
| d1-ap-3 | 39,1 s | 46,5 s | 7,4 s | 46,5 s | 80 sur 438 |
| d1-sans-1 (`?sans=filmfaim`) | 40,4 s | 47,4 s | 7,0 s | 41,1 s (fini dans le noir) | 49 sur 441 |
| d1-sans-2 (`?sans=filmfaim`) | 39,5 s | **59,5 s** | **20,0 s** | PAS FINI | 161 sur 877 |

Avec la correction, les trois passages donnent la boule 7 à 7,5 s après le film, départ d'avance fini. Sans elle, un passage sur deux retombe à 20 s (comme b4-av-2 en v1767, b5-ap-1 et c1-ap-l20 en v1768 et v1769). Le prix : une trentaine d'images de plus au-delà de 34 ms pendant que la boule attend (la boule tourne un peu moins vite pendant une à trois secondes).

Le budget de la boule qui attend se règle sans refaire l'app : `?filmfaim=20` (14 par défaut). Quand le film part alors que le départ d'avance n'a presque rien fait (passage d2-ap-1 : film à 33,1 s, boule à 47,3 s), la boule attend encore 14 s : c'est le temps du travail lui-même, fait à 14 ms par image, et le départ d'avance est cette fois fini au toucher.

### Les blocs de calcul restants (cinq corrections, préparées par un agent Opus, appliquées et mesurées ici)

| Correction | Interrupteur | Avant (v1768, profil ×5) | Après (v1770, profil ×5) |
|---|---|---|---|
| Le ciel d'ambiance du premier biome est demandé au travailleur dès que le niveau est connu (`envTot`, `code/voitures/finition.js`) : il n'était jamais demandé pour la piste bâtie au lancement | `?sans=cieltot` | un trou de 1,2 s (`envCielCalc` 0,96 s) | le trou a disparu |
| Les deux boucles du son de la gomme sont calculées d'avance par tranches du chargement, puis recopiées à la création du son (`gomTamponsG`, `code/son/graphe-audio.js`) ; mêmes échantillons, vérifié au bit près sous node | `?sans=gommeavance` | 1,1 s au départ du film (`initAudio`) | 0,53 s |
| Les liasses de l'atelier en tranches (`garArgentG`, `code/economie/argent-atelier.js`) ; même résultat au bit près | `?sans=argenttranches` | 0,49 s | 0,27 s, dont 0,14 s de ramasse-miettes |
| L'étape « garage » reprend la caisse que l'étape « caisse » vient de bâtir, au lieu de la rebâtir (`garageShow`, `code/interface/garage-lacher.js`) | `?sans=caisseaccueil` | 0,69 s | 0,45 s (il reste `garageFamilles` 0,26 s) |
| La mise en page de l'accueil est forcée une fois d'avance (`menuPret`, `code/interface/habillages-accueil.js`) | `?sans=menupret` | 0,81 s (première vraie image du menu) | 0,79 s : pas de gain mesurable |

### Les chiffres (banc ralenti ×5, relancé)

| | v1767 (d2-av-1) | v1770 (d2-ap-1) | v1770 (d2-ap-2) | v1770, profil (d2-ap-prof) |
|---|---|---|---|---|
| Étapes finies | 27,6 s | 25,4 s | 29,8 s | 24,5 s |
| Film · boule · menu | 37,4 · 44,4 · 49,6 | 33,1 · 47,3 · 52,4 | 38,1 · 45,1 · 50,3 | 32,3 · 39,3 · 44,2 |
| Après la lecture du script, trous de plus de 250 ms : nombre · somme | 11 · 10,7 s | 6 · 3,1 s | 4 · 3,0 s | 4 · 2,6 s |
| Trous de plus de 1 s | 3 | 1 | 1 | 1 |
| Les pires | 3,1 · 2,3 · 1,6 s | 1,1 · 0,6 · 0,6 s | 1,3 · 0,7 · 0,5 s | 1,3 · 0,8 · 0,3 s |

### Ce qui reste au-dessus de 250 ms (profil v1770, ×5)

- **1,3 s** (1,0 s de calcul) : la première tranche de la piste (`pisteRoute` 0,46 s et ce qui l'entoure). C'est maintenant le seul trou de plus d'une seconde après la lecture du script.
- **0,8 s** : la première vraie image du menu (`garageRender` 0,21 s, `chuteRender` 0,20 s, un compile 0,18 s). `menuPret` ne l'a pas réduite.
- **0,53 s** : `initAudio` (la console de son 0,15 s, la création du contexte audio, native).
- **0,45 s** : l'étape « garage » (`garageFamilles` 0,26 s : le HTML des deux bandes et sa mise en page ; le repousser décentrerait la barre des familles).
- **0,3 à 0,4 s** : des pas de générateurs déjà en tranches (`buildCloudsG`, `pisteRoute`, un fruit, `spawnPickupsG`, `buildCar` de l'étape « caisse »).

La cible « moins de 250 ms » n'est donc pas atteinte partout : 4 à 6 trous la dépassent encore, pour 2,6 à 3,1 s cumulées, contre 9 à 11 trous et 10 à 14 s en v1767.

Les passages sont rangés dans `passation/mesures-fable/retour-lotD-v1770.json`.

## E. La boîte noire : le résumé du dernier lancement, et la page cachée (v1771)

Écrit par une sous-session Opus, relu par une autre, appliqué et passé au banc ici.

### Le résumé : `localStorage.cashcarLancement`

Une seule clé, réécrite à chaque jalon du lancement en cours. Le lancement d'avant est gardé une fois dans `avant`. Elle ne passe pas par les 80 entrées de la boîte noire : une partie de 7 minutes ne l'efface plus.

- **Le socle** (`code/page/debut-corps.html`, premier script du corps) ouvre l'objet : version, heure, app ou web, paramètres. Il existe même si le grand script ne se charge jamais.
- **Les jalons** (`code/moteur/resume-lancement.js`, nouveau morceau) : `etapes`, `lier`, `pret` (avec le plafond, ce qui manquait s'il a joué, les programmes, la ligne du guichet et le compte par demandeur du lot C), `film`, `boule`, `menu`.
- À chaque écriture : **les 5 pires trous** avec leur ligne `JS … GL …`, leur nombre et leur somme ; **`th` et la batterie**, le premier relevé connu gardé à part (`etat0`, « au départ »).
- Coût : une écriture par jalon, au plus une toutes les 5 s pendant l'attente. Rien à chaque image. 2 à 3 Ko.
- `window.dbgLancement()` rend l'objet ; le banc le range dans sa sortie (`lancement`).

Extrait du passage e1-ap-l20 (banc ralenti ×5) : `"j":{"etapes":30.1,"lier":37.3,"pret":37.3,"film":38.3,"boule":55.9,"menu":60.8}`, `"retenu":["chauffe-intro","etapes","lier","tôles"]`, `"nTrous":52,"trousS":25`, puis les cinq pires trous, le premier étant la lecture du script (`11277 ms · JS tâche longue 10612 · GL texImage2D 4505`).

### Le lecteur

`sh outils/banc-perf/lire-banc.sh` affiche ce résumé **en tête**, avant les entrées de la boîte noire : une ligne par jalon, le guichet, les programmes par demandeur, l'état du téléphone au départ, les 5 pires trous, « LANCÉ CACHÉ » s'il y a lieu, et le lancement précédent sur une ligne. Toutes ses lignes commencent par `#` : `garde-iphone.cjs` et `iphone-auto.sh`, qui ne lisent que les lignes datées, ne voient rien changer. Une valeur inattendue dans le résumé n'empêche pas la suite de sortir.

### La page cachée au lancement

`window.__ccTempsVu()` = le temps écoulé moins le temps passé `document.hidden`. Le plafond du film (`introPoll`) et le filet des 15 s du chargement comparent ce temps vu. Le résumé note les intervalles cachés (`cache`, `cacheS`, `cacheDebut`) et le lecteur écrit « LANCÉ CACHÉ … → passage à écarter ». Rien d'autre ne change au démarrage.

Essai (Chrome sans fenêtre, page cachée simulée 8 s puis 3 s) : au « prêt », 32,7 s brutes mais 25,9 s vues, le plafond de 30 s n'a pas joué.

### Les interrupteurs

`?sans=resumelancement` (rien n'est écrit), `?sans=tempsvu` (les plafonds comme avant ; le caché est quand même noté).

### Ce qui n'est pas vérifié

- **Le bloc python du lecteur n'a jamais tourné** : il n'y a pas de Python sur ce PC. Il a été relu deux fois, ligne à ligne. À lancer une fois sur le Mac avant de s'y fier : `sh outils/banc-perf/lire-banc.sh banc | head -30`.
- **Le vrai « caché »** : l'essai simule `document.hidden`. Si la vue web de l'app ne dit pas « caché » quand elle est lancée en arrière-plan, le temps vu ne retire rien et le plafond joue comme avant. Signe à guetter : `cache` vide alors que `attend` stagne sur « etapes ».
- La sonde du serpent ferme toujours son guet à 60 s de temps brut, et le chien de garde des 8 s compte aussi le temps caché : non touchés (la note demandait de ne rien changer d'autre).

### Deux retouches du lot D faites ici, après relecture

Dans la « faim » du film : après un pas indécoupable qui a débordé de plus de 50 ms, l'image suivante reste libre (la boule ne se fige pas en enchaînant de gros pas) ; et le compteur de débordement suit le budget de la tranche.

Le passage est rangé dans `passation/mesures-fable/retour-lotE-v1771.json`.
