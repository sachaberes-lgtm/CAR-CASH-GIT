# Chapitre 5 — Les galères : le suivi

Session `ch5`, branche `claude/video-ch5-galeres-03101b` (partie de `video-portfolio`). Labo : `$VIDEO_LABO/ch5/`. Commencé le 6/12/2026.

## Où on en est

| étape | état |
|---|---|
| chiffres vérifiés dans les données | **fait** (tableau ci-dessous ; deux points à trancher par Sacha) |
| découpage à l'image près | **refait « le jeu d'abord »** (consigne de Sacha, 6/12) : `DECOUPAGE.md` (fabriqué par `faire-decoupage.js` depuis `decoupage.js`), 17 plans, tous de vraies parties filmées, 3 300 images, grille 128 BPM, **phase provisoire 0** |
| surimpressions : titre, bandeaux GALÈRE N, textes, compteur de vitesse, touche FREIN, rangées 4/16 · 12/16, tampons BOT, hauteurs du fantôme, compteur de morts | **esquissées** dans `animatique/dessins.js` (image par image, sans état : le même code servira au montage), posées sur de vraies captures du jeu |
| animatique | **refaite le 6/12 sur de vraies captures du jeu** (chaque plan marqué « À TOURNER »), page privée « Galères animatique » republiée pour Sacha ; les captures (`animatique/img/`, hors git) viennent du labo ; en local : `sh faire-animatique.sh` → `$VIDEO_LABO/ch5/animatique/` (servir le dossier, ouvrir `index.html` ; `planche([images])` dans la console pour une mosaïque) |
| tournage, montage, essai de 10 s, chapitre, planche contact | attend `STUDIO-PRET`, `REGLAGES-PRETS`, `CHARTE-PRETE`, le casting (mine, crashs) |

## Les chiffres affichés et leurs sources

| à l'écran | vrai ? | source |
|---|---|---|
| 300 GÉNÉRATIONS | oui | `ml/train/results/runs/run-seed1000.json` et `run-seed1101.json` (`gens: 300`), commit `5799d5bb1` (20/10/2026) |
| FIGURES : 0 | oui | commit `5799d5bb1` : « cerveau champion rejoue sur 24 bots — aura totale 0 » |
| (en réserve) 92 % des fins de course : explosé en l'air | oui | `ml/train/results/runs/multi-2026-10-20T13-23-01-740Z.json`, `deaths` : airtime 32 594 sur 35 516 fins (idle 1 156, arrivée 1 256, vide 510) ; « airtime » = plus de 6 s en l'air (`AIR_MAX`, `ml/train/train.html`) |
| OCT. 2026 (petit, sur la meute) | oui | date du run de 300 générations |
| la jauge d'air de 6 s, les disparitions à 37,12 → 38,28 s | oui | `AIR_MAX=6` (`train.html` de 5799d5bb1) ; `galere1/meute.cjs trace 44` (graine 44, manche au sol) |
| SANS FREIN 4/16 · AVEC FREIN 12/16 | oui | `node ml/ecurie/etude/frein-avant-la-mine/essai.js compter` (machine 4 sur 16, frein-60 12 sur 16) ; détail graine par graine dans `animatique/dessins.js` (`MINES`) |
| compteur KM/H (galère 2, vivant) | oui | le chiffre AFFICHÉ par le compteur du jeu, image par image : la **4e colonne de `sons.json`** des films du studio, prise telle quelle, sans calcul (règle `etat/studio-regle-kmh.md`, 6/12 ~10 h). Le studio ≥ 62ad55a0a lit `elSpeed` (le texte que le jeu écrit, `code/moteur/boucle-6-hud.js`) à l'image de jeu que montre l'image du film ; vérifié 449/449 sur la mine-b. A : `secours-a-v5` (tourné avec le studio 74966b17b). B : `secours-b-v4`, colonne refaite par `tourner.js --kmh-seul` (10 h 19 ; 388 valeurs changées sur 450, écart max 38 ; identique au film de contrôle du studio `studio/films/kmh-verif-mine-b`, 0 écart ; l'ancienne colonne est gardée dans `sons-avant-kmh-seul.json`). **Abandonné** : `montage/compteur.cjs` (recalcul depuis la trajectoire du jeu, une image de jeu de retard : 354 images à plus de ±1 sur B, mesure du studio). Format du jeu : « 1857 », sans zéros devant ni espace des milliers. Unité : celle du compteur du jeu, seule (consigne de la session chef, 6/12) |
| SANS FREIN, ICI : **1859** (épreuve 7000645, le plan principal de la galère 2 depuis le 6/12 : 7000172 abandonnée, décision de la session chef) | oui | le compteur de machine à son entrée dans le S, image **2964** du jeu (`sA`), lu dans SON film : 4e colonne de `ch5/galere2/secours-a-v5/sons.json`, image 151 du film (`images.json` : image du jeu 2964), **1859**, telle quelle (règle `etat/studio-regle-kmh.md`). Voisins : 2962 → 1856, 2963 → 1857, 2965 → 1860. **Changé le 6/12 vers 10 h 30** : 1856 (essai v4, accordé) venait de `montage/compteur.cjs`, qui avait une image de jeu de retard ; 1857 en v3. frein-60 à l'entrée du S : image **2990** du jeu (`sB`), **1293** (4e colonne de `secours-b-v4/sons.json` refaite par `--kmh-seul`, = `studio/films/kmh-verif-mine-b`) ; 1289 avant (même retard). Premier frein, image 2862 : 1589 (1585 avant) ; IL PASSE., image 3059 : 1483 (1478 avant). En vol vers la roche : **1787** (images 190 à 224 du film A v5 ; 1786 dans le texte de la v4). |
| IL PASSE. | oui | frein-60 passe l'endroit où machine meurt et continue : 7000645, à 2 000 m image ~3059 (50,98 s), mort bien plus loin (image 3821) ; 7000172, bosse passée au sol image 2787, mort à 93,88 s (`scenes/la-mine.json`) |
| LE MÊME, AVEC UN FREIN | oui | frein-60 = le cerveau de machine + la règle du frein (`ml/ecurie/etude/frein-avant-la-mine/pilotes/frein-60.js`) ; mêmes touches jusqu'au premier frein (7000645 : image 2862 ; 7000172 : image 2580) |
| touche ↓ allumée | oui | les touches B (enfoncée) / b (relâchée) du rejeu de frein-60, comparées à l'image du jeu de chaque image du film (`images.json`) |
| ÉPREUVE · PALIER 30 | oui (une ÉPREUVE, pas une course naturelle : consigne de la session chef) | l'épreuve impose le palier 30 à l'entrée de la grotte (`sorties/grotte/*/*.json`, `palierImpose`) |
| LE JUGE RECONNAÎT TOUS LES BOTS | oui | `ml/ecurie/ECHELLE.md` § 3 : les 7 barreaux « trahi » à 120 s |
| ET AUSSI LÉO | oui | `ml/ecurie/ECHELLE.md` § 3 : Léo 0,98 / 0,95, « trahi / trahi » (le juge dit « pas Sacha », pas « pas humain ») |
| VOL MÉDIAN : 38 m · 5 m | oui | `node …/5-galeres/extraire-fantome.js` : Sacha 38 m sur 379 vols posés (19 parties de ses 5 fichiers), le bot témoin 5 m sur 492 ; mêmes valeurs dans `ECHELLE.md` (38 m, 5 m) |
| P14 : Sacha décolle vers 8,8 s, 221 m, 3,2 km en l'air, se pose à 13,25 s ; +2,3 KM | oui | `donnees/fantome.json` : Sacha, `ml/bot/etalon/cashcar-parties-2026-11-23-1950.json`, partie du 23/11 à 19:44:25 (nuages), vol posé à 13,25 s (221 m, 4,68 s) ; relevés en l'air (h > 5 m) de 8,77 à 13,23 s, s 403 → 3 641 m. Témoin : `…/handicap-essai/parties/temoin/6000740.json.gz`, mêmes secondes (t0 = 6,57) : saut de 54 m à 9 s, puis h = 0 de 1 800 à 4 200 m ; fin de fenêtre : Sacha à 3 906 m, le bot à 1 571 m → +2,3 km |
| 100 MORTS | à faire vrai | 100 crashs réels demandés au casting |

### À trancher par Sacha — tranchés la nuit du 6/12 (option la plus prudente, consigne de la session chef)

- 1 → « OCT. 2026 » ; 2 → « IL NE FREINAIT JAMAIS » (exact) ; 3 → fantôme transposé, dit à l'écran (« SA VRAIE COURSE, POSÉE SUR LA MÊME ROUTE »).
- Pas d'image figée ni de ralenti par images doublées (verdict ch2) : galère 1 en temps réel ; seul ralenti, celui du studio, interpolé (P8).
- Soumis à la session chef : `$VIDEO_LABO/validation/ch5-animatique-v1.md` (+ planche une image par seconde).


1. **« Les voitures de septembre » : ce sont celles d'octobre.** En septembre, les runs vont jusqu'à 50 générations (`run-seed*.json`, `multi-2026-09-*`). Le run de 300 générations
   et son « 0 figure » datent du **20 octobre** (`5799d5bb1`), toujours dans la copie du jeu (`ml/train/train.html`). Le texte « 300 GÉNÉRATIONS · FIGURES : 0 » est juste ;
   je mets « OCT. 2026 » en petit sur la meute (ou rien, si Sacha préfère).
2. **« LE FREIN N'EXISTAIT PAS »** : la touche existait (le bot a les touches d'un joueur) ; c'est son **cerveau** qui ne demandait jamais le frein (`ml/evolution/modele.js` l. 47 :
   « ni saut, ni figure, ni raccourci cherché, ni drift, ni frein »). Le clavier pixel le montre bien (touche présente, grise). Je garde le texte du script ; une variante plus exacte : « IL NE FREINAIT JAMAIS ».
3. **Le fantôme de Sacha (et Léo) ne peut pas être un rejeu.** Les parties des joueurs (`ml/bot/etalon/`, format `cashcar-jeurec-1`) sont des
   **relevés à 10 par seconde** (abscisse, écart, hauteur, vitesse, pouce), **sans graine ni touches**, et d'autres versions du jeu (casting) :
   le jeu ne peut pas les rejouer. Choix retenu (voie (b) du casting) : un **fantôme TRANSPOSÉ** — sa vraie abscisse, son vrai écart et sa vraie
   hauteur posés sur la route 0 de la graine 6000740 (nuages, la même map que sa partie), à côté du bot témoin rejoué sur cette graine, aux mêmes
   secondes de course. C'est à dire à l'écran (proposé : « SA VRAIE COURSE, POSÉE SUR LA MÊME ROUTE », en petit). Le studio ne filme que des
   rejeux : la voiture fantôme est à fabriquer (demande posée au studio).

## Ce qui a changé par rapport au script

- **Le jeu d'abord** (Sacha, 6/12 : « il faut qu'on montre le jeu, des visuels », « pas trop de générations 3D ») : tous les plans sont de vraies parties
  filmées ; le clavier pixel devient une touche FREIN en coin qui s'allume, le juge devient un tampon BOT qui s'abat sur la course.
- **Les cent morts** (idée forte du script, sans place dans le tableau) ferment le chapitre : 10 s, de 3:10 à 3:20. Les 4 premiers crashs en plein écran,
  un par temps, puis la caméra recule sur 4 × 4 et 10 × 10. Une fin qui monte, et qui prépare le chapitre 6 (l'expert qui ne meurt presque plus).
- **Le fantôme de Sacha** est dans la galère 3, juste après « ET AUSSI LÉO » : il dit pourquoi le juge les reconnaît.
- **La mine** se tourne en course naturelle (voie recommandée par le studio) : le casting a trouvé `machine` qui meurt de lui-même au palier 30 dans
  le S d'une grotte (6000925 route 8, 6000037 route 9) et joue `frein-60` sur les mêmes graines ; à défaut, l'épreuve 7 000 645 avec ses `ecritures`.
- Décision de Sacha du 6/12 (« de l'art et de la beauté ») : les crashs seront filmés comme au cinéma (ralenti d'un temps avant l'impact, silence).

## La galère 1 se tourne hors du vrai jeu (train.html de 5799d5bb1)

- **Pourquoi pas le jeu d'aujourd'hui** (verdict v1, point 1) : le cerveau d'octobre est le petit réseau de `ml/train` (15 entrées calculées par
  la copie du jeu, 4 sorties) ; le studio ne rejoue que des pilotes de `ml/bot` (interdit d'y toucher), et la physique a changé juste après
  (`71bac35b6`, une heure plus tard : gravité ×1,45, route ×2). Branché ailleurs, il ne conduirait plus pareil : ce ne serait plus « la meute d'octobre ».
- **Le monde** : `git archive 5799d5bb1 ml/train` dans `$VIDEO_LABO/ch5/train-5799/` (+ `../sim/node_modules/three` = le `three.min.js` du
  dossier, pour la référence sans écran), et `train-banc.html` = `train.html` + une seule ligne (`window.__ev`, pour poser la caméra).
- **La course** : le champion (`results/champion.json` de ce commit, gén. 290, record 10 723) dans les 24 voitures, graine 44, manche au sol
  (la 2e de la génération : la 1re part en vol). Même mise en place des deux côtés (`galere1/commun.js`).
- **Ce qui s'y passe vraiment** (`node galere1/meute.cjs … trace 44 40`) : entre 31,10 et 32,27 s, 10 voitures glissent hors du bord gauche
  (écart −14 m) et tombent sous la route ; chacune meurt « airtime » exactement 6 s plus tard (37,12 → 38,28 s). Les 14 autres meurent de même
  plus loin. Graines 22 et 33 : aucune mort de toute la course ; 11 : tout le monde à 80 s ; 55 : 38,6 s ; 66 : 63 s.
- **Pas d'explosion** : dans `train.html`, un bot mort est simplement effacé (`TRAIN.kill` : `mesh.visible=false`). Le film le montre tel quel ;
  une petite bouffée pixel, en surimpression, marque l'instant. Le « FIGURES : 0 » vient après la dernière disparition.
- **Le tournage** : `galere1/tournage.cjs` (Chrome sans fenêtre, muet, CDP ; requestAnimationFrame capturé : une image du film = un pas de
  1/60 s de `TRAIN.tick`), caméras `galere1/camera.js`, lancé par `galere1/tourner.sh` sous `verrou-banc.sh` et `verrou-tournage`.
  **Exactitude** : l'état des 24 voitures est comparé à chaque image à la trace sans écran ; au premier écart, on s'arrête (`controle.json`).
- La galère 1 est une seule course en temps réel (course 29,46 → 39,30 s), coupée entre quatre caméras : rien n'est ralenti ni figé.

## Réglages utilisés

En attendant `REGLAGES-PRETS` et `CHARTE-PRETE` : 1920 × 1080, 60 i/s ; police Press Start 2P du jeu (`VERSION PRINCIPALE/assets/fonts/pressstart2p.woff2` ; ses majuscules
accentuées sortent trop petites, les accents sont donc posés en pixels par `texte()`) ; palette provisoire rose #ff3ea5, violet #8a3bff, cyan #9fe8ff, or #ffd75e, rouge #ff2b2b,
fond #0a0818 ; marge du texte 96 px, positions sur une grille de 8 px.

## Demandes posées

`$VIDEO_LABO/demandes/ch5-pour-casting.md` (la mine ; cent crashs ; vignettes du juge ; la course de Léo et le témoin sur 6000740), `ch5-pour-studio.md` (la mine, cent petits films, train.html, les fantômes transposés), `ch5-pour-charte-son.md` (carte des temps, cartons, sons).

## Journal

| quand | quoi |
|---|---|
| 6/12 | Chiffres vérifiés, découpage, données du fantôme, demandes, animatique. |
| 6/12 nuit | Verdict v1 ACCORDÉ avec conditions : galère 1 ramenée à 21 temps (la chute, pas la poursuite), suite avancée de 9 temps, cent morts sur 14 s (6 en plein écran), plus de flash ; outils du tournage de train.html ; fantôme : 8 s si le studio pose une voiture fantôme, sinon 4 s. |
| 6/12 nuit | Trois points tranchés prudemment, grille des cent morts au rythme des crashs (√n, écran plein), soumission v1 à la session chef. |
| 6/12 | « Le jeu d'abord » : découpage refait (17 plans), fantôme transposé sur 6000740 (alignement dans le temps, données vérifiées), animatique sur vraies captures, cent morts : 4 en plein écran puis 4 × 4 et 10 × 10 ; réponses du casting et du studio intégrées. |
| 6/12, 4 h → 6 h 30 | La mine : studio repris (file à tickets), films A et B de 7000645 exacts ; caméra fixe dans la roche puis poursuite dans l'explosion refusées (taches noir pur sur les plus fortes lumières : signalées au studio) ; km/h de sons.json × 0,48 (bug signalé) ; nouvelle mine 7000172 en max accordée, mais refusée par le contrôle du navigateur (max + écritures, signalé) ; repli accordé par la chef : l'essai se monte sur 7000645 en allégé, mêmes temps (mort au temps 29, coupe au 31, frein au 32). |
| 6/12, 6 h 30 → 7 h 45 | Essai v3 : compteur du jeu (`montage/compteur.cjs` : kmh × vm au sol, vitesse à plat en vol), caméra fixe sur la route avant la roche (A retourné, exact), son (conduite du jeu + événements du studio + silence avant la roche, `masteriser.cjs` à −14 LUFS) ; animatique propre pour le film de travail ; découpage calé sur l'essai. Soumis : `validation/ch5-essai-10s-v3.md`. |

| 6/12, 8 h → 9 h 15 | Essai v4 : 7000645 = plan principal ; ralenti ×0,25 juste avant la roche (temps en table) ; caméra fixe 18 m de l'impact, 15 m avant la roche, choisie par une sonde de 10 points de vue (`galere2/sonde-roche.json` : au-delà de l'impact, c'est la roche) ; ~250 px à l'impact, explosion ~30 % du cadre ; studio 41d510386 (lier=0) ; musique −6 dB, crête vraie du MP4 −2,0 dBTP. Soumis : `validation/ch5-essai-10s-v4.md`. |
| 6/12, 9 h 30 → 10 h 55 | Essai v5 : plan fixe A à cadre verrouillé (« vise » absolu), du côté ouvert de la trajectoire (18 m à gauche, 4 m au-dessus de l'impact), choisi sur `galere2/sonde-cadre.json` ; ×0,1 sur les 30 dernières images, obturateur 0,25 ; caisse ≥ 300 px sur les images 209–221 ; nuage mesuré par `galere2/sonde-explosion.json` (70°) → caméra relevée de 9°, champ 40° → 46° après l'impact ; km/h sur la colonne du studio (1859, 1293), `compteur.cjs` retiré ; son au master −14 de charte-son (explosion −2,3 dB sur 50 ms, retombée −8 dB), MP4 −2,0 dBTP. Soumis : `validation/ch5-essai-10s-v5.md`. |
| 6/12, 11 h → 12 h 15 | Essai v6 (verdict v5 : impact refusé) : plan fixe A de trois quarts, 31° de la trajectoire, 35,5 m de l'impact, choisi sur `galere2/sonde-trois-quarts.json` ; position, visée et champ 40° fixes de 212 à 280 ; caisse nette ≥ 325 px sur 212–222 (11 images) ; choc à vitesse réelle : 224 = jeu 3005, 225 = jeu 3007 (3006 sauté : l'étoile y flotte devant le nez), puis ×1 sur 3 images, rampe, ×0,6 sur l'explosion ; son de l'explosion à 225 ; explosion plus petite (~17 % du cadre, prix de la caméra à 35 m). Son −14,0 LUFS, MP4 −2,0 dBTP. Soumis : `validation/ch5-essai-10s-v6.md`. |
