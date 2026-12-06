# Chapitre 1 — Accroche : le suivi

Session `ch1`, branche `claude/video-ch1-accroche-7186f8` (partie de `video-portfolio`). 0:00–0:25, 1 500 images à 60 i/s.

## Où on en est (6/12/2026)

| étape | état |
|---|---|
| découpage à l'image près | v2 ACCORDÉ par la session chef (6/12, 03:01) avec conditions ; **v3** soumis (logo 2,07 s, figé recalé sur le vrai plongeon à 9,40 s) |
| animatique | faite : `animatique/animatique.html` (maquette three.js, durées exactes, grille d'hypervitesse, son de remplacement coupé par défaut) ; publiée pour Sacha : https://claude.ai/artifact/UpXJGJTLhZuo9pTmnpvm6h (page privée, la boucle hypervitesse convertie en MP3 à côté, non commitée) |
| demandes aux autres | envoyées : `$VIDEO_LABO/demandes/ch1-pour-{casting,studio,charte-son,ch7}.md` |
| plans du studio | écrits : `plans/ch1-{m1,m3,t}.json` (M1, M3, T1→L) ; M2/M2b attendent le moment de `casting` |
| secours de l'expert (pour ch1, ch2, ch6) | trois courses en régime max en cours (`outils/pilote-secours.js`, semences 0 et 3, graines 6000481 et 6001184) |
| tournage | attend `STUDIO-PRET` et la place du tournage ; `REGLAGES-PRETS`, `CHARTE-PRETE` pour le montage |
| essai de 10 s, chapitre complet, planche contact | à faire |
| accord de Sacha | à demander sur la planche contact |

## Les décisions prises ici (réversibles, à valider par Sacha)

- **Speed ramp et temps arrêté fusionnés** en un seul geste juste avant le logo (raison : deux trucages de temps à la suite s'affaiblissent ;
  le plus fort est mis là où l'attention est la plus haute). Le script les avait séparés.
- **La musique revient sur « tout repart »** (image 1196) et non sur l'atterrissage.
- **Le trait rose** de l'ouverture : la traînée de l'expert si le studio sait la montrer seule dans le noir, sinon un trait dessiné.
- **La voiture de l'expert est dorée** à l'image (traînée rose) : le chapitre 3 montre l'expert en voiture dorée.
- Meute : graine 6000740 (nuages, nuit), repérée par `casting` ; seule la route 0 est commune, la meute est donc filmée de ~0,6 à ~10 s de course.
- **Logo 2,07 s** (verdict du chef) : pris sur le trait d'ouverture (52 images) et non sur M2b, pour garder toutes les coupes sur un premier temps (à trancher par le chef).
- **Le temps figé à 9,40 s de course** : le saut de la meute est un plongeon vers une boucle plus basse de la route ; à 9,40 s sept voitures se croisent sans se chevaucher (DECOUPAGE § 3).
- **Le jeu d'abord** (Sacha, 6/12) : tout le chapitre est du vrai jeu filmé, sauf le logo (83 images). Trait d'ouverture (93 images, la traînée
  de l'expert dans le jeu) + logo = 2,93 s. La mesure gagnée sur la v1 va à un plan de meute de plus (M2b, travelling latéral).

## Les fenêtres de course prises par ch1 (à ne pas reprendre ailleurs ; ch3, noter)

| graine | fenêtre (s de course) | plan | voitures |
|---|---|---|---|
| 6001147 (meute de niveaux, max) | **6,8 – 8,6** (accordée par le chef, 6/12) | M1 · le drone plonge | toutes sauf champion-ryzen |
| 6001147 | 19,0 – 21,75 (proposée) | M2 + M2b · les deux dépassements sur meneur-g51 (20,2 et 21,6 s) | les 7 |
| 6000740 (meute du studio, max) | 7,67 – 8,593 (proposée) | M3 · le plongeon | m1, m3–m8 |
| 6000740 | 8,593 – 12,40 (accordée) | T1 · T2 (gel à 9,40) · T3 · L | m1–m8 |

Pourquoi ces bornes : avant 6,8 s (6001147) et avant 7,45 s (6000740) les bots partent du même point avec la même caisse et se traversent
(`outils/traversees.js`) ; après 10 s, la meute de niveaux est éparpillée (au plus 2 voitures à moins de 30 m) et ne décolle plus groupée.

## Les réglages utilisés

En attendant `REGLAGES-PRETS` : 1920 × 1080, 60 i/s, zone sûre de 5 % (96 × 54 px), Press Start 2P, palette du jeu (`code/css/etalonnage.css` :
`--neoM` #ff3ec8, `--neoC` #00eaff, `--neoL` #b58cff, `--or` #ffd75e, `--k0` #07050f). Grille musicale : hypervitesse 174 BPM, premier temps à l'image 92,86 (16 mesures avant le logo, qui commence à 1417).
Jeu des tournages : cashcar-v1627 (sha e7e1eed4718f).

## Les chiffres à l'écran et leurs sources

| chiffre | source |
|---|---|
| PALIER 30 | rejeu complet de l'expert en max (`casting/expert-g6000481-complet.json` du labo, 774,3 s, exact) : palier = `palierDe(pièces)` de `ml/bot/mesures.js` (palier 30 = 4 385 pièces) ; pièces comptées sur la trajectoire du casting : palier 30 de 239,62 s à la seconde chance (459,38 s). E1–E6 et P01 sont tous dans 249–426 s. |
| 174 BPM, 16 mesures | `VERSION PRINCIPALE/assets/audio/music/boucles/boucles-donnees.js` (hypervitesse) |

## Les risques

- L'expert : le vrai champion `d1760aa670de` est arrivé ; E1–E6 et P01 sont écrits sur son rejeu complet (6/12 9 h 50), tournage après la correction tmax du studio et un contrôle EXACT.
  Avant : (branche `video-donnees-xeon`, 6/12 4 h 25). Le casting le rejoue en régime max
  (`CASTING-expert-max-PRET`). Les plans E1-E6, écrits sur le secours `s0-g6000481`, seront récrits sur ce rejeu. Le secours est abandonné.
- **Défaut du studio** : les ~35 premières images de chaque film sortent vides (bleu nuit uni). Chaque plan de ch1 a 40 images d'élan
  (`"elan"` dans les plans), que le montage saute (`source.image` + 40). À retirer quand le studio aura corrigé.
- Le temps figé et la vitesse du temps variable dépendent de ce que le studio saura faire.
- Le 6/12 vers 3 h le disque du Mac est tombé à 850 Mo libres (journal du studio qui se recopiait) : réglé par la session chef (23 Go libres).

## Journal

| quand | quoi |
|---|---|
| 6/12 | Découpage v1, animatique, demandes. Fusion de `video-portfolio` (08ae8f799) et des constats de `casting`. |
| 6/12 | Consigne « le jeu d'abord » (fusion de `video-portfolio` 73556a0f9) : découpage v2 et animatique refaits, trait + logo 4,3 s → 2,93 s, plan M2b ajouté. |
| 6/12 03:20 | Verdict ACCORDÉ ; découpage v3 (logo 2,07 s, figé à 9,40 s lu dans les rejeux m1–m8 en régime max), plans du studio, secours de l'expert lancé pour tous, casting prévenu. |
| 6/12 04:00 | v3 ACCORDÉ. Meute calée sur les rejeux m1–m8 du studio (régime max, rejeux exacts, approuvé par le chef). Page de montage par l'encodeur commun (`montage/montage.html`). |
| 6/12 04:40 | Défaut des premières images vides : 40 images d'élan devant chaque plan ; films de l'essai (m1, m3, t) relancés. Contrôle des secours s3 abandonné (sans écran ≠ rejeu, et course faible). |
| 6/12 04:55 | Meute du studio empilée avant le plongeon (`outils/traversees.js`) : M1 et M3 attendent la meute de niveaux du casting ; L arrêté à 12,40 s ; essai v2 = T1 → L + logo. Règles du verdict meute v1 appliquées. |
| 6/12 05:00 | Le vrai expert est arrivé : courses de secours arrêtées (chef). |
| 6/12 05:50 | M1 v3b ACCORDÉ (6001147, 6,8 → 8,6 s). M2/M2b proposés à 19,0 – 21,75 s (6001147), M3 à 7,45 – 8,593 s (6000740, sans m2). Charte prête fusionnée. |
| 6/12 05:40 | Verdict de l'essai v1 : structure, gel, flash et logo ACCORDÉS. v2 : orbite resserrée en fin (groupe ≥ 1/3 de la largeur, `outils/largeur.js` : 36 % au pire), T3 en poursuite de m6 à ×1,3 au plus, L devant m2 qui regarde en arrière (la cible « tete » du studio prenait m4, partie seule). |
| 6/12 06:20 | T3 : la poursuite 12/8/+5 laissait m3 à 5,9 m de la caméra (`outils/t3-grille.js`, calcul hors banc sur les poses du film v1) → recul 10, hauteur 11, côté −8 : aucune autre voiture à moins de 11 m, m6 à 17 m. Son de l'essai v2 : `montage/essai-10s-son.json` (mixer.cjs de charte-son fusionné, champ `silences` : 0,5 s à −40 dB avant le flash, mesuré −75,6 LUFS). Films M1, M2, M3 en file (priorité 2). |
| 6/12 06:28 | Contrôle caméra T v2 (`journaux/controles-t2.txt` du labo) : gel ≥ 36 % de la largeur ; T3 = m6 seule et nette à 17 m (~310 px), plus aucune voiture près de l'objectif ; L 5-6 voitures, 37-62 %. Traversées : m2/m6 dans l'élan (images 1-21, que le montage saute) et 2 images montrées (55-56, coin de 2 à 5 cm) : tolérées (verdict). Film T en priorité 1 (rang 4), puis `essai-v2.sh`. |
| 6/12 07:05 | Essai v2 a (labo `ch1/essais/essai-v2a`, vérifié 538 images) jugé sur la planche et en grand : NON SOUMIS. T3 : m6 calée en bas à droite, coupée par le bord (vise 16) ; L : la caméra devant m2 à 1,3 m traversait les pièces que m2 allait ramasser (image 395, 0,25 s avant le flash, pleine d'une pièce). Calculs hors banc (`outils/visee-t3.js`, `outils/camera-l.js`) : T3 vise 3, fov 42 (m6 près du centre, ~350 px) ; L à 3,5 m de haut, recul −10, vise −22, fov 52 (6-7 voitures, la plus proche à 10,5 m ; derrière m2, m6 passait à 1,2 m de l'objectif). Film T v2 b relancé en priorité 1. |
| 6/12 07:25 | Essai v2 b (labo `ch1/essais/essai-v2b`) : T3 270-330 bon (m6 nette au centre, m2 et m8 autour), L 350 fort ; NON SOUMIS : T3 248-260 la caméra tangue quand m6 se pose (m6 floue), L 385-410 la file de pièces que m2 va prendre passe devant elle (une pièce cache m2 à la dernière image avant le flash). T3 en repère plat, L à 4 m de côté. Film T v2 c en priorité 1. |
| 6/12 07:55 | Essai v2 c SOUMIS (`validation/ch1-essai-10s-v2.md` du labo, avec planche et la reprise/fin en grand) : gel ≥ 36 %, T3 repère plat (m6 nette au centre), L 10 m devant m2, 3,5 m de haut, 4 m de côté (m2 entière à la dernière image avant le flash), son des sons du jeu avec 0,5 s de silence avant le flash (−64 LUFS). |
| 6/12 09:35 | Essai 10 s v2 ACCORDÉ par la chef : modèle du chapitre ; pièces floues de L et caisse de T1 gardées. |
| 6/12 09:50 | E1–E6 et P01 récrits sur le vrai expert (`expert-g6000481`, max) : E1 orbite à la nitro 249,00 s · E2 face à face Crypto City sous l'orage 425,00 s · E3 virage de la grotte 299,45 s (il ne freine pas : il lâche la nitro et la remet) · E4-E5 raccourci de la ville vers la grotte 283,15 s (salto) · E6 pose sur la grotte à 286,27 s = image 487, travelling · P01 fixe au ras, orbite 344,00 s (décor éteint demandé au studio). Champ `utile` du studio sur tous les plans. |
| 6/12 10:00 | Film M1 tourné (code 0, hôte exact, aucune traversée montrée) : propre, mais 2–3 caisses sur 6 dans le cadre, l'éventail ne se lit pas. Choix soumis à la chef (`validation/ch1-m1-film-v1.md` : A tel quel, B drone haut sur la flèche, C sur le barycentre), mesures par `outils/drone-m1.js`. |
| 6/12 10:20 | Verdict M1 film v1 : A refusé, C avec recul qui suit l'ouverture. Plan M1 v4 (cible « barycentre », demandée au studio par la chef) : 12 → 100 m de haut, 20 → 60 m derrière, champ 50 → 65° ; hors banc : départ 6/6 à 175-235 px, milieu 4/6, fin 5/6 ≥ 27 px. Secours B (`plans/ch1-m1-b.json`, sur la flèche) si la cible n'est pas là vers 11 h 30 : départ 4/6, milieu 3/6, fin 5/6. |
| 6/12 08:21 | Studio repris (cible « barycentre », cb7a45aeb). Caméra seule de M1 v4 mesurée sur la vraie caméra (`outils/compte-cadre.js`) : départ 6/6 à 142–174 px, mais 3/6 au pire quand l'éventail s'ouvre et fin 5/6 à 24 px (< 25). `outils/m1-recadre.js` retire de cette caméra le barycentre lissé et la direction (le « plat » du studio garde 35 % de la pente ; reconstruction à 1 % près) et rejoue une grille : **M1 v5** = hauteur 12 → 57 → 75,7 → 90 m, recul 20 → 43,1 → 52,7 → 60 m, champ 50 → 60° ; hors banc départ ≥ 86 px, pire 4/6 (une image), fin 5/6 ≥ 27 px. Les 6 voitures vivantes tout le plan : baryVoitures inutile. Caméra seule v5 puis film en priorité 2 (`labo/ch1/m1-v5.sh`, le film ne part que si la mesure tient). Outil `outils/sons-tranche.js` pour le son du chapitre. |
| 6/12 08:37 | M1 v5 ACCORDÉE (chef) ; film en file (priorité 2). Studio : le garde du jeu retardait les objets neufs (~0,5 s) dans les films tournés avant 8 h 08 → **ch1-t re-tourné** (`labo/ch1/retourner-t.sh`, v2d ; remplace ch1-t seulement si `_plan.garde.ok`). M2 et M3 en file : leur page studio.html est lue au tournage (&lier=0 compris), contrôle `garde` à vérifier sur leur controle.json. Contrôle EXACT de l'expert (course entière, plan E2 jusqu'à 426 s) lancé ; E1–E6 + P01 partent ensuite (`labo/ch1/films-expert.sh`). |
| 6/12 08:50 | **Contrôle EXACT de l'expert** au navigateur (studio du jour, `--controle-seul` sur ch1-e2) : expert-g6000481 exact, 15 665 / 15 665 décisions, 46 992 images (la course entière, mort à 459 s et seconde chance comprises), écart 0 m, aucune image coupée, aucun écart du hasard (`labo/ch1/films/controle-expert-e2/controle.json`). E1, E2, E3, E4–E5, E6, P01 mis en file, priorité 2 (`labo/ch1/films-expert.sh`). |
| 6/12 08:51 | Chef : le re-tournage de ch1-t est retiré de la file (ticket enlevé par SIGTERM, ch1-t gardé tel quel) : le studio a mesuré que la partie montrée commence à 0,67 s, après la fenêtre de 0,5 s de l'ancien garde → ch1-t de 7 h 47 BON, l'essai 10 s accordé reste valable. P01 : le secours (exposition baissée au montage) est accordé, avec une capture avant/après dans la planche. M1 v5 : vérifier `_plan.garde.ok` à la sortie, puis soumettre `validation/ch1-m1-film-v2.md`. |
| 6/12 10:11 | Studio repris (101e57299 : garde des rejeux expert-* sans --labo, flou au ralenti par sous-images automatiques, km/h exacts, cadre en avertissement). `tourner.js` changé → les 9 films ch1 en attente relancés à LEUR rang (`--horodatage`, `labo/ch1/relancer-file.sh`) : M3 rang 2 sur 16, puis M2, M1 v5, E1, E2, E3, E4–E5, E6, P01. Rejeux de M2/M3 (labo du studio) vérifiés en régime max ; E et M1 avec `--labo ch1/labo`. |
| 6/12 10:41 | Règle d'ouverture (chef, film de travail v2 : « 0:00 noir ») : la 1re image du film est une image du jeu, ni noir ni aplat. **Animatique** : P01 n'a plus de fond noir, le trait passe sur la 1re image de E1 tenue (images 0, 30, 52 : `validation/ch1-ouverture-animatique.jpg`). **Découpage et montage** : P01 = la route de l'expert dans le vrai jeu dès l'image 0, décor visible ; `niveaux` éventuels sans aller au noir. |
| 6/12 10:42 | Ouverture de l'animatique ACCORDÉE (chef). La règle est tenue pour de bon quand P01 (vrai jeu, décor visible dès l'image 0) ouvre le montage : avant/après de P01 attendu à la sortie du film. |
| 6/12 11:25 | **Film M3 v3b** : garde ok, 7/7 exactes, traversées seulement dans l'élan ; mais l'image 40 (1re montrée) est la caméra fixe de l'élan, prise ailleurs (la coupe 0,666667 s tombe après 40/60). **Défaut général des plans** : chaque coupe entre plans de caméra posée sur une image exacte met l'image du bord dans le plan d'avant, et l'élan animait sa propre course (saut à l'image 41). Corrigé dans tous les plans : coupes au milieu de deux images (0,658333 ; 2,041667 ; 4,791667 ; 6,175), élan immobile au réglage de départ, caméra fixe = un seul plan (M3, P01 : point pris au même instant). E1–E6 et P01 relancés à leur rang ; M3 re-tourné (v3c, nouveau ticket ; v3b gardé en ch1-m3-v3b-camera40). M2 était déjà au tournage avec l'ancien plan : si son image 123 est la caméra de M2, M2b partira de 124 (le film a la place). M1 v5 : élan = réglage de départ, sans saut. **ch1-t (accordé)** : mesuré, l'image 40 (1re de T1) est l'élan (saut de 6 m) et 371 (1re de L) est encore T3 (la coupe tombe une image après le temps) ; plan corrigé, re-tournage soumis à la chef. |
| 6/12 11:26 | Décision de la chef sur ch1-t : pas de re-tournage, retouche au montage, durée et son inchangés. **Image 40** (1re de T1, caméra de l'élan) → copie de **41** (`source.remplace` de T1, montage.json et essai-10s.json ; montage.html le lit). **Image 371** (1re de L, encore T3) vue en pleine taille : continue avec 370 → gardée. Avant/après pleine taille des images 39, 40, 41, 370, 371, 372 : `labo/ch1/retouches/ch1-t-images-40-371/` (pour la prochaine soumission). Coupes corrigées accordées ; M2b partira de 124 si l'image 123 est fausse. |
| 6/12 11:31 | **Film M2 v1** (205 images, garde ok, 7/7 exactes, aucune traversée montrée ; l'image 123 est bien la 1re de M2b) **jugé faible** : poursuite au ras 7 m derrière le meneur = caméra dans la fumée de sa nitro (cubes orange et panneau rose plein cadre, `ch1-m2-v1-fumee/planche-numerotee.jpg`), main-lente (1er dépassement, 20,2 s) à 20 px. **M2 v2** : caméra 16 m DEVANT le meneur, 2,5 m de haut, 3,5 m de côté, visée 25 m derrière lui, champ 60° ; hors banc (`outils/m2-poursuite.js`, le modèle redonne v1 à 1 px près) : meneur ~230 px, main-lente fond du ciel derrière lui et le dépasse au ras de l'objectif (46 → 320 px, 79 images sur 83). M2b inchangé (machine se pose à côté du meneur à 21,5 s). Caméra seule puis film en priorité 2 (`labo/ch1/m2-v2.sh`). M1 : coupe à 0,658333 (studio : plan relu à son tour, aucun ticket à refaire). |
| 6/12 11:34 | M2 v2 ACCORDÉE en principe (chef), avec conditions : meneur de face entier ≥ 200 px, main-lente jamais coupée par un bord (sinon couper avant), pas de nitro ou décor flou > 10 % du cadre, voitures de trois quarts (pas une croix), coupes au milieu de deux images. Hors banc (`outils/m2-v2-cherche.js`) : la v2 d'avant (16 m devant, 3,5 m de côté) voyait le meneur à 15° (de face) et main-lente sortait par le bas à 112. **v2 retenue** : 12 m devant, 8 m de haut, 15 m de côté, visée 20 m derrière, champ 60° ; main-lente sort par le bas vers 20,1 s quel que soit le réglage (elle plonge sous la caméra) → M2 montre la course 18,717 → 20,1 s : meneur entier ≥ 202 px à ~55°, main-lente entière sur les 83 images (47 → 209 px, 18 → 42°). **M2b** est pris dans le film v1 (`films/ch1-m2b`, images 123–204, accordé tel quel) : pas de saut de temps dans un film. Caméra seule de contrôle (`camera-m2v2b`) ; film en file (relit le plan à son tour). |
| 6/12 11:40 | Caméra seule M2 v2 (`films/camera-m2v2b`) : meneur 199–202 px (bas droite, ~55°), main-lente entière 45 → 191 px qui fond du ciel vers le centre, machine aussi dans le cadre à gauche (35 → 73 px) ; aucune traversée. Le film en file prend ce plan. |
| 6/12 12:07 | **Film M1 v2 (plan v5)** tourné : garde ok, 6/6 exactes, image 40 dans le plan montré, aucune traversée montrée ; cadre identique à la caméra seule (départ 6/6 ≥ 86 px, pire 4/6 à 130–150, fin 5/6 ≥ 28 px). L'éventail se lit (image 170). Soumis : `validation/ch1-m1-film-v2.md` + planche numérotée + image 170 en grand. |
| 6/12 12:11 | **Verdict M1 film v2** : ACCORDÉ de 40 à ~140 (le départ et la montée), la fin 140–205 non (des points à demi-taille) ; pas de nouveau tournage. Montage : M1 coupé après l'image 142 du film → chapitre **548–650** (5 temps, dans la fenêtre 130–150) ; **M2 v2b commence plus tôt, chapitre 651–796** (146 images, course 17,683 → 20,1 s), caméra inchangée (meneur ≥ 200 px de trois quarts : le plan qui suit M1 montre une caisse d'au moins 200 px). Le film M2 en file relit le plan ; caméra seule de contrôle `camera-m2v2c`. |
| 6/12 12:40 | **Caméra seule M2 v2b** (`films/camera-m2v2c`, course 17,683 → 20,1 s) **refusée par moi** : sur la vraie caméra, le meneur sort par le BAS aux images 61–66 et 86–101 du film (il tangue à 18,1 et 18,5 s, la poursuite qui suit sa pente tangue avec lui ; en v2 il n'y avait pas ce passage). Nouvel outil `outils/rejoue-camera.js` : recalcule la caméra avec le VRAI `cameras.js` du studio (lissage compris) sur les poses d'un camera.json, et retrouve exactement les mêmes images coupées. Grille de 1 500 réglages → **v2c** : repère plat, 5 m de haut, 15 m de côté, 12 m devant, visée 25 m derrière et 4 m sous la caisse, champ 60° : meneur entier 40–185, 218–316 px, vu à 45–86° ; main-lente entre par la gauche à 48 (36 px), jamais coupée, 208 px à la fin, vue à 23–24° quand elle fait 61–72 px (120–140) puis ≥ 26°. machine coupée au bord gauche à 53 et 115–124 (44–76 px, pas une condition). Le film en file relit le plan à son tour ; caméra seule du studio relancée (`films/camera-m2v2d`). |
| 6/12 12:19 | **Caméra seule M2 v2c du studio** (`films/camera-m2v2d`) : confirme le rejeu hors banc (écart 0,9 m au plus) : meneur entier de 40 à 185, ≥ 218 px, vu à ≥ 45° ; main-lente jamais coupée, 208 px à la fin ; aucune traversée. Le film ch1-m2 en file prendra ce plan. |
| 6/12 12:25 | **Son du chapitre, premier jet** : `outils/partition-chapitre.js` écrit `montage/chapitre-son.json` depuis montage.json + `montage/son-plans.json` (conduite par plan) : tranches montrées des sons.json du studio (plans qui se suivent dans un film = une seule tranche), T1 → L + logo = le son de l'essai v2 accordé recalé de +962, silence avant le flash. Mixé (`son/mixer.cjs`) : 1 500 images exactes, crête −2 dBFS, −64 LUFS sur le silence. Manquent les films P01, E1–E6, M2, M3 (aucun son inventé à leur place). Conduites M1 et M2b (`$VIDEO_LABO/ch1/conduites-m.sh`) : 1er essai en échec (VIDEO_LABO absent du serveur de page), relancées. |
