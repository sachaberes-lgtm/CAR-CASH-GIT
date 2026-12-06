# Chapitre 6 — L'expert : le suivi

Session `ch6`, branche `claude/video-ch6-expert-a5a8d5` (partie de `video-portfolio`, fusionnée jusqu'à 08ae8f799). Labo : `$VIDEO_LABO/ch6/`.

## Où on en est (6/12, nuit)

- **Version 2, le jeu d'abord** (Sacha : « il faut qu'on montre le jeu, des visuels ») : `DECOUPAGE.md` réécrit ; les mains dessinées et les
  barres de vie sont retirées. Partie 1 = deux vraies courses dans la grotte au palier 30 (main humaine qui meurt à 12,1 s, main de robot qui
  tient), touches en direct au-dessus des voitures ; partie 2 = l'expert filmé ; partie 3 = l'échelle de `ch3` en surimpression sur le jeu.
- Animatique v2 : `animatique/index.html` (`?f=N`, `?jouer=1`), rendu par `animatique/rendre.js` (sous les deux verrous) vers
  `$VIDEO_LABO/ch6/rendu/animatique-ch6.mp4` + `planche-ch6.png`. Touches : `animatique/extraire-touches.js` → `touches-partie1.js`.
- Nuit du 6 au 7/12 : Sacha dort, la session chef valide (`$VIDEO_LABO/validation/`). Option prudente prise : l'expert filmé sera le secours de
  `ch1` (pilote de départ de la pépinière à main de robot) ; à l'écran rien ne l'appelle « l'expert », et les chiffres de fin seront ceux de
  sa course (pas 11 min 40 · 33 · 18, qui sont ceux du champion `d1760aa670de`).
- **Verdict du chef sur la v2b : structure ACCORDÉE** (`$VIDEO_LABO/validation/ch6-decoupage-animatique-v1-VERDICT.md`). Appliqué (v2c,
  soumis en `ch6-decoupage-animatique-v2.md`) : plus de coup de blanc (coupe franche après une demi-seconde de silence), titre
  `6 · MAIN DE ROBOT` tant que c'est le secours (`6 · L'EXPERT` si le champion arrive : `decoupage.js`, `pilote`), chiffres de la partie 2 lus
  dans le seul rejeu filmé (`chiffres` ; tirets en attendant), la meute visible sous l'échelle ; repli du palier imposé accordé.
- Secours de `ch1` en préparation : un rejeu `s3-g6000481` (graine du champion) existe dans son labo, mort contre une **tour** à 327 s, avec une
  seconde chance ; j'attends son signal `CASTING-expert-secours-PRET` avant de m'en servir.
- Fusionnés : `video-portfolio` (73556a0f9), le casting (constats), l'échelle de `ch3` (`ECHELLE-PRETE`, dde96a539).
- Attend : `STUDIO-PRET`, `REGLAGES-PRETS`, `CHARTE-PRETE` + carte des temps, `CASTING-expert-secours-PRET` (ch1), la meute du casting.

## Les chiffres à l'écran et leurs sources

| à l'écran | vérifié | source |
|---|---|---|
| MAIN HUMAINE 10 / s | oui : une décision toutes les 6 images à 60 i/s ; mesuré sur la course humaine : 53 écarts de 6 images sur 54 | `ml/bot/doigts.js` l. 14 (`HUMAIN.decision:6`) ; trace `$VIDEO_LABO/ch6/touches/trace-humaine-11300301.json` |
| MAIN DE ROBOT 20 / s | oui : une décision toutes les 3 images ; mesuré : 993 écarts de 3 images sur 1 000 (les autres sont plus longs) | `expert/config*.json` `"main": {"decision": 3, "appui": 2}` ; trace `trace-robot-11300301.json` |
| (appui le plus court) | humaine 4 images (67 ms), robot 2 images (33 ms), mesurés | les mêmes traces |
| 30,9 s → 2 min 22 | oui (6/12, 4 h 25) : vie moyenne dans la grotte au palier 30 du champion à main humaine `c1f50ef15e62` (197 épreuves, 197 morts en 101,6 min) contre le champion à main de robot `d1760aa670de` (478 épreuves, 457 morts en 1 081,3 min) ; 142,0 s = 2 min 22. **Pas la main seule** (16 gènes et réglages d'expert différents) : d'où « EN MOYENNE », jamais « grâce à la main ». Si on l'écrit « 4,6× PLUS LONGTEMPS EN VIE » : 142,0 / 30,9 = 4,60 | `donnees-xeon/RESUME.md`, « Les chiffres » (recomptés par un second chemin depuis `courses.jsonl`) |
| 302 h DE CALCUL | oui : la pépinière à main de robot, 28 générations, 3 852 épreuves, 302,0 h (somme des temps de chaque épreuve), lue le 6/12 à 2 h 44 | `donnees-xeon/RESUME.md`, « la pépinière » |
| (fin du crash) | les chiffres du rejeu filmé EN MAX (casting, `CASTING-expert-max-PRET`) ; 699,6 s · 33 · 18 sont ceux de la course du 5/12 en régime allégé : à n'afficher que sur un film de cette course-là (décision du chef, 4 h 25) | `donnees-xeon/RESUME.md` ; `demandes/chef-pour-tous-expert.md` |
| 33 FIGURES · 18 RACCOURCIS | oui (figures payées ; raccourci = 60 m gagnés au moins, `ml/bot/mesures.js`) | idem ; à recompter dans le rejeu |
| MAIN HUMAINE : NIVEAUX 1 À 6 · ENTRE LES DEUX : RIEN | oui : « avec une main aux délais humains, des bots qui tiennent les paliers 1 à 6. Rien de 7 à 30 » ; « les deux » = la main humaine (1 à 6) et l'expert à main de robot (en haut) | `ml/ecurie/PASSATION.md` l. 41 (§ 2) ; `ml/ecurie/ECHELLE.md`, version 1 (l'échelle) ; repris par `ch3` (`chapitres/3-le-defi/SUIVI.md`) |

## Les courses des touches (6/12, sans écran)

- Graine 7000129 (partie 1, version 2) : main humaine 12,11 s tenues dans la grotte, morte « roche » (horloge à l'image 123 de la grotte, mort à 850 :
  (850 − 123) / 60 = 12,12 s) ; main de robot rejouée avec trace cette nuit : 111,15 s tenues, morte « roche », 3 516 décisions (le même temps que l'étude, `sorties/robot-3/7000129.json`). C'est la paire de l'animatique v2b (`touches-partie1.js`).

`node ml/ecurie/etude/trajectoire-dans-le-s/epreuve-trace.js --graine 11300301 --palier 30 --carte grotte --pilote ml/ecurie/etude/trajectoire-dans-le-s/pilotes/champion.js --tmax 360 --apres 300 --traceS 60000 --sortie … --trace …` (+ `--robot 3,2`).

- Main humaine : refait au bit près la trace de l'étude (`traces/champion-11300301.json`, 0 image différente) ; 4,26 s tenues dans la grotte, morte « roche ».
- Main de robot : 49,69 s tenues dans la grotte, 1 001 décisions, morte « roche ».
- La trace ne garde pas la flèche haut (← → ↓ ESPACE seulement) ; le vrai tournage lira le journal `touches` des rejeux, qui a les cinq.
- Ce sont des données pour l'animatique (même cerveau, deux mains). Au tournage, les touches viennent des rejeux de la scène filmée.

## Ce qui reste à décider ou à demander

- `charte-son` : la carte des temps d'hypervitesse (où tombe son premier temps fort dans la vidéo), la charte (titre de chapitre, compteurs).
- `casting` / `studio` : deux mains différentes ne partagent sûrement que la première map de la graine (le tirage dépend de la course) : où tourner
  les dépassements ? Et la position à l'écran de chaque voiture, image par image, pour poser les touches en direct au-dessus.
- `ch5` : sa dernière image (pour la transition). `ch7` : il repart de ma dernière image (l'échelle avec son trou).

## 6/12, 6 h — la scène accordée du casting (expert-contre-meute, régime max) et la main de robot réparée
- **Main de robot** : le défaut venait du rejeu, qui regardait le jeu (`Y.voir`) toutes les 6 images au lieu de 3. Preuve ch6 : `r1-g6000740`
  rejoué sans écran avec la main 3,2 sort EXACT. Corrigé par le studio (cadence par voiture, 7837aa4c5, e82162cfe), repris ici.
  `tournage/main-robot.cjs` ne sert plus.
- **Scène** : `casting/scenes/expert-contre-meute.json` (graine 6000481, Crypto City au soir). Rejeux copiés dans `$VIDEO_LABO/ch6/expert`.
  Dépassements recalculés depuis les trajectoires, avances comprises : 9,43, 18,15, 22,47, 25,9, 29,45, 32,9 s (ceux du casting).
- **Essai** `tournage/essai-expert-10s.json` : l'expert entre 21 et 31 s ; trois dépassements, dont un serré (29,45 s, 3,6 m). Les bots
  ont une `avance`. Ce champ est **demandé au studio**, il n'existe pas encore. Pas mis en file avant.
- **Honnêteté** (verdict casting-expert-max) : `montage.html?plan9=…` montre « LES BOTS PARTENT AVEC DE L'AVANCE » en 40 px pendant tout le
  plan, et « +7,6 S » au-dessus de chaque bot. Les touches de chaque bot sont lues à SON temps de course.
- **Chiffres de fin** (rejeu en max) : 70 s (arrêtée par le temps, pas une mort), 0 figure, 461 pièces, 8 469,14, 722 km/h,
  `decoupage.js` → `chiffres.championMax`. Ils ne vont pas avec l'écran de fin prévu (chrono à la mort, FIGURES, RACCOURCIS) : la forme est à
  trancher par le chef. Dans le montage, pendant la course : chrono, PIÈCES et KM/H (les FIGURES seulement si la course en a).
- **Tranché par le chef (6 h 10)** : « 70 S SANS UNE FAUTE » est REFUSÉ, parce que 70 s est le plafond du casting et pas un exploit. Le casting rejoue
  l'expert en max sans plafond, jusqu'à sa vraie mort : `expert-g6000481-complet.json`, même début, donc les dépassements de l'essai restent
  valables. Les chiffres de fin viendront de ce rejeu-là : chrono à la mort, figures, raccourcis, vrai crash. `chiffres.champion` reste null
  d'ici là, et `championMax` reste pour mémoire, jamais à l'écran.
- **Vitesse à l'écran (chef, 6 h 15, unité trouvée par ch5)** : on affiche seulement ce que montre le compteur du jeu. Au sol, il affiche `|vA| × 3,6 × SPD × vitMult()`
  (`code/moteur/boucle-2-conduite.js:140`, SPD = 0,48). La trajectoire garde `|vA| × SPD × 3,6` dans la colonne `kmh` (`code/moteur/enregistreur-jeu.js:70`)
  et `vitMult()` dans la colonne `vm`. Le montage affiche donc `kmh × vm`, **au sol seulement**. En vol, la trajectoire compte aussi la chute,
  alors que le compteur ne la compte pas (`volH`, `boucle-3-physique.js:392`) : on n'affiche rien plutôt qu'un chiffre faux. Dans l'essai (expert de 21 à 31 s),
  l'expert est au sol tout le temps, et le compteur va de 444 à 572 km/h. Les « 722 km/h » (`fin.vmax` du rejeu) sont d'unité non vérifiée et ne vont jamais à l'écran.

## 6/12, ~8 h 15 — l'expert sans plafond : la fin du chapitre
- **Source** : `$VIDEO_LABO/casting/expert-g6000481-complet.json` (casting aadde2323, en max, exact 3/3 sans écran). Course 6000481 : **774,33 s**,
  palier 30, **28 figures payées** (instants lus dans la trajectoire `casting/max-expert/trajectoires/expert-g6000481.json.gz`), **9 raccourcis**
  (bilan du casting ; la trajectoire ne les date pas, d'où aucun compteur de raccourcis pendant la course, seulement le total à la fin), 321 km.
  Mort « pic » **en l'air**, à 3 069 km/h au compteur : en vol, le casting compte la vitesse à plat, comme le compteur. **Une seconde chance a été prise**
  (mort « roche » à 459,38 s). Les deux autres graines ont aussi pris une seconde chance : 6001184 (363 s), 6001221 (359,6 s).
- **Choix de ch6** (le chef m'a laissé décider) : le chapitre finit sur **cette mort-là** (plan « LE CRASH EN L'AIR CONTRE UN PIC », jade de nuit,
  route 20). Les plans de fin sont à tourner sur le rejeu `casting/max-expert/rejeux/expert-g6000481.json`, autour de 770 → 774,33 s.
- **À l'écran** (règles 6 à 9 du chef) : « CETTE COURSE » au-dessus de « 12 MIN 54 », puis « 28 FIGURES · 9 RACCOURCIS », puis
  « 1 SECONDE CHANCE PRISE ». Tout est en 40 px au moins, chaque ligne reste 2 s au moins. Le temps est tronqué, pas arrondi : 774,33 s = 12 min 54.
  **Aucun chiffre sur l'expert en général** : la place est gardée pour la médiane des 12 graines (`chiffres.mediane12`). Je ne montre pas l'étendue
  sur 3 graines, qui est permise.
- Compteur en cours de film : le chrono et les figures suivent la vraie course (route 0 de 0 à 43,23 s, puis la course en accéléré jusqu'à 770 s,
  puis la mort).
- **Verdict du chef (8 h 30)** : la fin sur la vraie mort de 6000481 est ACCORDÉE, et la mention « 1 SECONDE CHANCE PRISE » aussi. Deux corrections :
  - Le minimum de la charte est **42 px**. Tout l'écran de fin, le montage (bandeau, compteurs, « +N S ») et l'animatique sont passés à 42 px au moins.
    Le chrono du montage est à 56 px, « 12 MIN 54 » reste à 96 px (le chiffre clé : 56 au moins).
  - **Le plan de la mort (vers 774 s, tmax d'environ 800) ne se tourne pas** avant que le studio ait corrigé son défaut tmax (le hasard décroche
    quand tmax est long) et que le contrôle de ce rejeu dans le navigateur sorte EXACT.
  - Le casting donnera deux médianes, avec et sans seconde chance.

## 6/12, matin — essai v2 (verdict v1 : fond accordé, image refusée)
- **Cadrage vérifié avant de tourner** : `tournage/cadrage.js` projette la boîte de chaque caisse (fiche CARS de LA HONTE : 4,0 × 1,9 × 0,75 m, cap tiré des poses voisines, haut de la caisse) par la caméra de `camera.json` (position, visée, haut, fov vertical, roulis), en 1920 × 1080. Recalé sur les centres d'`images.json` : écart médian 9 px. Critère du chef : chaque voiture ≥ 120 px de large et ≥ 80 % de sa boîte dans le cadre, ±0,3 s. Résultat du plan `essai-expert-10s-v2.json` (caméra seule `cam-v2b`, puis film) : 36/36 (min 175 px), 35/35 (213), 35/35 (378).
- **Le studio vise avec le haut du monde** (0,1,0), pas celui de la caisse ; les décalages de poursuite sont dans le repère de la caisse. Sur la route relevée de 25,9 s (~18°) un modèle qui visait avec le haut de la caisse se trompait : c'est ce qui coupait le bot.
- **Montage** : `montage/montage-v2.html`, sur la charte (`charte/charte.js`) : étiquette or EXPERT, « +N S » cyan (au-dessus, sinon sous la caisse ; zones des textes fixes réservées ; l'étiquette EXPERT descend sous la bannière), mention haut-gauche présente dès la 1re image, compteurs chrono / PIÈCES / KM/H, un seul clavier (touches du robot, 64 px).
- **Son** : `son/conduite.html` (voiture 0) puis `son/mixer.cjs` (piste de conduite + sons du jeu depuis le sons.json). Le sons.json du studio avait km/h = 0 et argent = 0 pour toutes les voitures, même après fb81b419c : le son vient d'une copie corrigée dans le labo (`ch6/son/sons-v2/`) : km/h = kmh × vm de la trajectoire (au sol ; −1 en vol), argent = nombre d'événements `piece`, au temps de course de chaque voiture (hôte + avance). Signalé au studio (`demandes/ch6-pour-studio.md`).

## 6/12, fin de matinée — les trois tournages (partie 1, partie 2, mort)
- **Partie 2, route 0** (`tournage/partie2-route0.json`) : six dépassements de 6000481 (9,42 · 18,12 · 22,45 · 25,87 · 29,43 · 32,93 s, lus dans les poses) puis le portail, coupé à 42,7 s parce que la voiture saute à 43,23 s. **Trouvaille : les sauts de temps veulent de l'élan.** La poursuite du studio lisse la caméra sur les poses à ±0,2 s du temps de course, donc au bord d'un plan elle va chercher les poses du plan voisin et s'envole. Chaque plan se tourne avec 15 images d'élan avant et 30 après ; le montage ne garde que le milieu (`partie2-route0.garder.json`, 662 images montrées sur 977). `cadrage.js --auto <hôte>` trouve tout seul les dépassements, saute les sauts de temps et les déplacements de plus de 30 m. `--garder` ne juge que les images montrées. Avant le tournage : 6/6 dépassements passent, l'expert fait au moins 240 px.
- **Partie 1** : les films v2 perdaient la voiture dans les virages de la grotte. Nouvelle poursuite (recul 7, hauteur 2,6, fov 62, lissage 3), vérifiée par `cadrage.js --toujours` (médianes 343 et 347 px) ; v3 en file. Les seuls trous sont la 1re image (le temps est figé au départ) et, pour l'humaine, l'image de la mort.
- **Mort à 774,33 s** (`tournage/fin-expert-mort.json`) : le contrôle dans le navigateur est EXACT (15 665/15 665 décisions). Le temps du plan est une table, avec saut, ralenti ×0,25, choc à l'image 147, ×0,1, puis temps arrêté. Neuf caméras essayées pour le saut (cam-mort-a … h, g2). On garde g2 : une poursuite qui plonge, repère à plat (`plat:true`), viseHaut −1,9. L'expert fait au moins 120 px sur 418 images sur 419. La dernière (773,89 s) montre la caisse sur la tranche en plein tonneau : 80 px de large, mais 335 px de haut, entière dans le cadre.
- **km/h** : depuis le studio 62ad55a0a, la colonne 4 du sons.json est exacte. `montage-v2.html` la lit (au sol seulement, mode 1) et note sa source dans le résultat. `sons-corriges.cjs` ne refait les km/h et l'argent que s'ils sont tous à 0.
- **Chaîne d'après tournage** : `montage/apres-tournage.sh` enchaîne le contrôle du film TOURNÉ (EXACT, `garde.ok`, traversées), le cadrage, les sons corrigés aux images gardées, la conduite et le mixage, le montage, puis la planche numérotée (`planche-numerotee.py` : seconde · plan · temps de course · bot et son « +N S »).

## 6/12, midi — partie 1 v2 (verdict v1 refusé, 10 corrections ; plan accordé avec une correction de chiffre)
- **Les moyennes du coffre** (`donnees-xeon/RESUME.md`, l. 38) : vie moyenne 18,7 s (main humaine) contre 80,6 s (main de robot), sur les graines
  jamais utilisées pour choisir. **Le coffre n'a que 13 épreuves (humaine) et 14 (robot)**, 12 graines en commun : les fourchettes sont larges
  (RESUME.md, l. 56). L'écran garde « EN MOYENNE » et n'écrit jamais de rapport (« ×4 »).
- **Écrites comme le jeu écrit une durée** : `plqDuree` (`code/voitures/plaque.js:234`, `Math.round` à la seconde), recopiée dans
  `montage/montage-partie1.html` et appliquée aux DEUX chiffres : 18,7 s → « 19 S », 80,6 s → « 1 MIN 21 » (comme 141,97 s → « 2 MIN 22 »).
- **Ligne d'honnêteté** sous les chiffres : « UNE AUTRE MAIN + 302 H D'ÉVOLUTION ». Les deux voitures sont deux pilotes : `c1f50ef15e62`
  (main humaine, 1re génération, 29,9 h) et `d1760aa670de` (main de robot, 16 gènes mutés, 28 générations, **302 h**, rattachées au robot).
  RESUME.md le dit : le gain de la seule main n'a pas été mesuré. DÉCOUPAGE corrigé (« deux pilotes, pas le même cerveau »).
- **L'étude « même pilote » n'est pas montrée** (`ml/ecurie/etude/trajectoire-dans-le-s/LISEZ-MOI.md`, l. 14-17 : 28 s → 69 s sur 16 grottes) :
  mon recompte sur ses données brutes donne 28,7 → 65,5 s, sur 15 épreuves et non 16. L'écart n'est pas expliqué, donc on ne l'affiche pas
  (décision du chef).
- **Le chrono** : le HUD du jeu écrit son chrono de frénésie en `M:SS` (`frenDuree`, `code/gameplay/frenesie.js:221`) et ses décimales
  françaises avec une virgule (`VERSION PRINCIPALE/index.html`, l. 40338 : `LANG==='fr'?',':'.'`). Le montage écrit `M:SS,d` (frenDuree plus
  le dixième, avec la virgule du jeu).
- **10 et 20 décisions/s, sur les rejeux FILMÉS** : `ml/ecurie/etude/trajectoire-dans-le-s/epreuve-trace.js` relancé sur la graine 7000129,
  palier 30, grotte, avec les deux pilotes filmés. Il refait les mêmes courses que les rejeux `h-g7000129` et `r-g7000129` (12,11 s et 106,5 s
  tenues, mort « roche » aux images 5702 et 11328, comme `sorties/h-7000129.json` et `r-7000129.json`). Traces (labo, hors dépôt) :
  `ch6/touches/filmes/trace-h-7000129.json` : 948 décisions, 946 des 947 intervalles valent 0,1 s (**10/s**) ;
  `trace-r-7000129.json` : 3 647 décisions, 3 636 des 3 646 intervalles valent 0,05 s (**20/s**). Les tics du son (gauche et droite) sont
  posés sur ces décisions (`montage/son-partie1.cjs --trace-h/--trace-r`).
