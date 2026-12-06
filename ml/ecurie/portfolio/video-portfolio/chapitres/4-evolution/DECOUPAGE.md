# Chapitre 4 — L'évolution : le découpage

Session `ch4`, 6/12/2026. Script : `../../SCRIPT.md`, chapitre 4 (1:30–2:25). **55 s = 3 300 images à 60 i/s.** Les images sont comptées
**dans le chapitre** (0 à 3 299) ; dans la vidéo entière, ajouter 5 400 (1:30,000).

## 1. La grille

- La boucle du chapitre est **apesanteur** (`VERSION PRINCIPALE/assets/audio/music/boucles/boucles-donnees.js` : 96 BPM, 16 mesures, 40 s).
  Un temps = 0,625 s = **37,5 images** ; une mesure = 2,5 s = **150 images**. 55 s = **22 mesures pile** : toute coupe tombe sur une mesure, un
  temps ou un demi-temps (18,75 images, arrondi à l'image paire la plus proche).
- **Hypothèse à confirmer par `charte-son`** (carte des temps) : le premier temps fort de la boucle tombe sur l'image 0 du chapitre. Si la musique
  du montage final est décalée, tout le découpage glisse d'un bloc (aucune coupe ne change de place relative).
- Le script prévoit « tempo qui accélère » au milieu : la boucle ne change pas de vitesse ; c'est **le montage** qui accélère (une génération par
  demi-mesure, puis par temps, puis par demi-temps).

## 2. Les trois familles de gènes : correction proposée à Sacha

Le script dit « ACCÉLÉRER · SE PLACER · NITRO ». **Le bot ne décide jamais d'accélérer** : la voiture accélère seule (c'est un runner) ; sa main
n'a que le volant, la nitro et, en vol, le manche et les gestes (`ml/bot/doigts.js` l. 5-8), et son cerveau ne demande jamais le frein
(`ml/evolution/modele.js` l. 47). Aucun gène ne règle l'accélération. Les 129 gènes du génome (`ml/evolution/genome.js`, `BORNES`) se rangent
vraiment ainsi (classement de cette session, gène par gène, d'après les commentaires de `ml/ecurie/pilote-voltige.js` ; la liste exacte est dans
`donnees/extraire.js`) :

| famille | gènes | ce qu'ils règlent | partie de la voiture |
|---|---|---|---|
| **SE PLACER** | 23 | la marge au bord, la ligne visée, jusqu'où on vise les pièces, le cap, le volant dans les virages, le slalom | le train avant (les roues qui braquent) |
| **NITRO** | 29 | quand l'allumer, quand la couper, la jauge gardée, la nitro au décollage et en vol | le réacteur |
| **VOLER** | 76 | le radar en vol, les raccourcis, les figures, le retour vers la route, la pose | les ailes |
| (figé) | 1 | la seconde chance de la main : la sélection n'y touche pas | — |

Plus deux petits réseaux de neurones dans le même génome : la tête RAYON (222 poids, en vol) et la tête SOL (90 poids, au sol : seuil de nitro,
ligne visée, goût du raccourci). **Un génome = 441 nombres** (129 + 222 + 90).

**Texte proposé : L'ADN D'UN BOT · SE PLACER · NITRO · VOLER.** (À trancher par Sacha ; en attendant, l'animatique montre cette version.)

## 3. Les autres chiffres du script, vérifiés

Source unique : `origin/evolution-ryzen`, commit figé `e7c4db25e` (6/12, 2 h 00, « generation 215 »), lu par `donnees/extraire.js`, résumé
dans `donnees/chiffres.json`. Toutes les valeurs ci-dessous en sortent.

| le script dit | les données disent | ce que je propose d'afficher |
|---|---|---|
| 24 bots par génération | **26** sur la route : 20 gardés + 6 nouveau-nés (`config.json` `mu` 20, `lambda` 6) ; chacun joue **12 courses** par génération (312 courses) | **26 BOTS** |
| les dernières virent au gris | **6 renvoyés** par génération (1 290 en tout). Le témoin, le champion et les 6 nouveau-nés sont protégés : deux nouveau-nés peuvent être sous un renvoyé dans le classement | les 6 vrais renvoyés, le témoin et le champion marqués |
| les premières se dédoublent | les parents sont tirés par **tournoi à 3**, pas « les premiers » : à la génération 215, parents aux rangs 18, 5, 4, 1, 3, 8+4. Naissances : 727 mutations, 348 croisements, 215 immigrés | les 6 vrais parents de chaque naissance, à leur vrai rang |
| compteur jusqu'à 208 | génération **215** finie au commit figé (216 générations, de 0 à 215) ; la 216ᵉ tourne. Au rendu, je refige sur le dernier commit | **GÉNÉRATION 215** (ou la dernière au rendu) |
| ~300 courses / heure | **303 / h sur les 24 dernières heures** ; 370 / h en moyenne depuis le début (le débit baisse : les pilotes vivent plus longtemps) | **~300 COURSES / HEURE** (juste) |
| jour et nuit | 191,6 h sans un trou de plus de 2,5 h, du 28/11 0 h 26 au 6/12 1 h 04 (heure de Paris) : **8 jours** | **JOUR ET NUIT · 8 JOURS** |
| — | **70 815 courses** jouées, **1 316 bots nés** | **70 815 COURSES** (fin du chapitre) |
| RYZEN · XEON | la sélection des 26 ne tourne **que sur un PC** ; l'autre fait la pépinière de l'expert (chapitre 6) | **rien** : plus de plan des PC (décision de Sacha du 6/12, aucun plan réel) |
| champions des gén. 1, 10, 50, 100, 208 | il n'y a eu que **3 champions** : le témoin (gén. 0 à 22), `f2eca54e` (sacré gén. 23), `a87c5c96` (sacré gén. 179). Gén. 1 et 10 = le témoin, 50 et 100 = `f2eca54e` : 5 voitures, 3 pilotes | voir § 5, plan P11 |

## 4. Les plans

Temps = images du chapitre. M = mesure (M1 = 0–149). « Studio » = tourné dans le studio commun ; « 2D » = animé en code par cette session
(`schemas/`), sur la charte commune.

| plan | images | durée | M | image | texte (Press Start 2P) | son (sans musique) | fait par |
|---|---|---|---|---|---|---|---|
| **P0 titre** | 0–59 | 1 s | 1 | Coupe franche depuis le dernier plan du chapitre 3 (sur le temps fort) : noir, le titre pixel s'écrit | **4 · L'ÉVOLUTION** | un « blip » pixel | 2D (charte) |
| **P1 la voiture entière** | 60–149 | 1,5 s | 1 | La voiture du bot, entière, tourne lentement sur fond noir ; reflets néon | — | souffle | studio |
| **P2 vue éclatée** | 150–299 | 2,5 s | 2 | Sur le temps fort, elle s'ouvre en quatre : carrosserie, train avant, réacteur, ailes, qui s'écartent et flottent | — | déclic métallique sur chaque pièce (4 temps) | studio |
| **P3 l'ADN** | 300–449 | 2,5 s | 3 | Au-dessus, le ruban d'ADN se forme : une double hélice faite des **441 vrais nombres** du génome du champion `a87c5c96`, qui défilent | **L'ADN D'UN BOT** | nappe | 2D sur studio |
| **P4 se placer** | 450–599 | 2,5 s | 4 | Les 23 gènes SE PLACER s'allument en cyan sur l'hélice ; un fil cyan descend au train avant, qui braque | **SE PLACER** | | 2D sur studio |
| **P5 nitro** | 600–749 | 2,5 s | 5 | Les 29 gènes NITRO en rose ; un fil au réacteur, qui crache sa flamme | **NITRO** | souffle de nitro | 2D sur studio |
| **P6 voler** | 750–861 | 1,9 s | 6 | Les 76 gènes VOLER en violet ; un fil aux ailes, qui s'ouvrent | **VOLER** | ailes qui s'ouvrent | 2D sur studio |
| **P6b la mutation** | 862–899 | 0,6 s | 6 (temps 4) | Gros plan sur l'hélice : un vrai nombre change (une vraie mutation d'une naissance de la génération 2), éclair blanc | — | « bip » qui monte | 2D |
| **P7 la meute, drone** | 900–1199 | 5 s | 7–8 | La génération 1 entière, **26 bots** sur la même route (une des 12 graines qu'ils ont vraiment jouées), drone qui plonge sur la meute | M8 : **GÉNÉRATION 1 · 26 BOTS** (en bas à gauche) | les 26 moteurs | studio |
| **P8 au ras du sol** | 1200–1499 | 5 s | 9–10 | Travelling au ras de la route au milieu de la meute ; les bots tombent un par un | — | moteurs, chutes | studio |
| **P9 le classement** | 1500–1799 | 5 s | 11–12 | Les 26 voitures en grille, rangées par leur vraie note (12 courses chacun). T3 (1575) : les 6 renvoyés virent au gris puis se désagrègent en pixels (1612–1680). M12 (1650) : les 6 parents se dédoublent, l'enfant prend une teinte légèrement changée et glisse dans une place libre. T3 (1725) : le compteur passe à 2 | T3 M11 **SÉLECTION** · M12 **MUTATION** · T3 M12 **GÉNÉRATION SUIVANTE** | 8-bit de désintégration ; « pop » de naissance | 2D sur vignettes du studio |
| **P10 la boucle s'emballe** | 1800–2099 | 5 s | 13–14 | La même grille, avec les vraies données de chaque génération : 2 générations par mesure (M13), puis une par temps (M14) ; les trois mots clignotent avec | compteur **GÉNÉRATION 2 → 7** | tics de plus en plus serrés | 2D |
| **P11 l'évolution en un seul plan** | 2100–2399 | 5 s | 15–16 | Cinq bots partent ensemble sur la même route, chacun la couleur de sa génération : **GÉN. 0** (le témoin) · **23** (1ᵉʳ sacre) · **100** (le meilleur de la gén. 100) · **179** (2ᵉ sacre) · **215** (le meilleur aujourd'hui). M15 en temps réel, poursuite basse ; M16 la caméra s'élève, le temps accélère, chacun laisse sa traînée sur la route 0 ; les plus récents prennent l'avance (une gerbe de pixels là où l'un tombe, s'il tombe) | une étiquette pixel au-dessus de chaque voiture (**GÉN. 0** …) | moteurs, puis souffle | studio |
| **P12 la pose longue** | 2400–2999 | 10 s | 17–20 | La caméra continue de monter jusqu'au-dessus des nuages. Les traînées s'ajoutent **génération après génération**, dans l'ordre : le meilleur de chaque génération sur la même graine, couleur de sa génération (violet → rose → cyan → or). Les premières lignes s'éparpillent et s'arrêtent tôt ; les dernières vont loin et se resserrent en un faisceau. Le compteur en surimpression suit exactement les traînées posées : **8 → 215**, lent puis de plus en plus vite | compteur **GÉNÉRATION 8 → 215** ; M17 **JOUR ET NUIT** ; M19 **~300 COURSES / HEURE** | nappe qui monte, tics du compteur qui s'accélèrent ; impact quand il se pose sur 215 (image 3 000) | studio + 2D |
| **P13 l'œuvre** | 3000–3299 | 5 s | 21–22 | Le compteur se pose sur 215 (impact) et s'efface ; image tenue, dérive très lente : la pose longue entière, toutes les générations, le faisceau d'or au centre | M22 (3150) **216 GÉNÉRATIONS · 70 815 COURSES** | souffle, silence | studio + 2D |

La transition vers le chapitre 5 est dans le fichier du chapitre 5 : ce chapitre finit net sur l'image 3 299.

## 5. Pourquoi cet ordre (une proposition à Sacha)

Décision de Sacha du 6/12 : **aucun plan réel** (« On leur vend de l'art et de la beauté. On veut juste leur couper le souffle. »). Les 20
dernières secondes (2:05–2:25, prévues pour les PC la nuit) deviennent **l'évolution en un seul plan, puis la pose longue avec le compteur de
générations en surimpression**. Le chapitre suit une seule ligne : **le mécanisme** (l'ADN), **le procédé** (une génération, la sélection, la
boucle qui s'emballe), **le résultat** (cinq générations côte à côte), puis **l'image** (la pose longue, où le temps passé — 8 jours, 215
générations — se voit au lieu de se dire). Le chapitre finit sur son plus beau plan, et le chapitre 5 (« GALÈRE 1 ») casse cette réussite.

Le **raccord réel → jeu** n'a plus de réel : je l'abandonne ici. Le passage de la grille (P10) à la course (P11) se fait par un raccord 100 % jeu :
sur la dernière image de la grille, la vignette du témoin (toujours dans la grille, protégé) grossit et devient la voiture GÉN. 0 sur la ligne de départ, les quatre autres entrent à côté d'elle. Le terminal de la
sélection est retiré aussi (il expliquait ; on éblouit).

**P11, les cinq voitures** : le script demandait les champions des générations 1, 10, 50, 100 et 208, mais il n'y a eu que trois champions (§ 3).
Je propose les **trois sacres** (gén. 0, 23, 179) **plus deux meilleurs de leur génération** (gén. 100 : `7d19ef0fa586`, palier estimé 9,2 sur 48
courses ; gén. 215 : `26f6e3b232ff`, palier 12,2 sur 60 courses, le meneur actuel, pas encore sacré). Paliers estimés : 6,9 · 7,9 · 9,2 · 11,1 ·
12,2. La graine sera choisie pour que chacun y fasse **à peu près sa course moyenne** (et non la plus belle) : sinon le plan mentirait.

**P12, la pose longue** : les courses du meilleur de chaque génération (0 à 215) sur une même graine, et au besoin les trois premiers (648
courses). **Le resserrement sera mesuré avant d'être montré** (écart moyen des trajectoires par tranche de générations) ; s'il n'y est pas, le plan
reste beau mais le texte ne dit rien de plus.

**La route 0** (constat du casting, 6/12) : sur une même graine, seule la première route (60 à 110 s de course) est commune à toutes les voitures.
P7-P8, P11 et P12 se tournent donc sur la route 0, version du jeu `cashcar-v1627`. Conséquences :
- **P11** : à des paliers estimés de 7 à 12, ces pilotes ne meurent sans doute pas sur la route 0. Le plan ne promet donc pas « les anciens
  tombent » : il montre **qui va le plus loin le plus vite** sur la même route, et les chutes seulement si elles y arrivent vraiment. Le casting
  mesure ; je cale le plan sur ce qu'il trouve (en accéléré, la route 0 entière tient dans les 2,5 s de M16).
- **P12** : la pose longue est faite des traînées de la route 0 : la même route pour toutes, c'est ce qui rend le resserrement lisible.

## 6. Le son (sans musique)

Les sons du jeu enregistrés par `charte-son` : moteurs de la meute (P7-P8, P11), nitro (P5), chutes (P8, P11). Sons à fabriquer : désintégration
8-bit (P9-P10), naissance, tics du compteur (P10, P12), impact (P12 → P13).

## 7. Ce qu'il me faut des autres

| de | quoi | demande |
|---|---|---|
| `studio` | une voiture en vue éclatée (ses sous-groupes déplaçables), les 26 voitures d'une génération en vignettes détourées (même angle, même lumière), la meute de 26 en drone et au ras du sol, cinq voitures teintées par génération, la vue de haut avec traînées et la pose longue | `$VIDEO_LABO/demandes/ch4-pour-studio.md` |
| `casting` | la meute de la génération 1 (26 génomes, une de ses 12 graines), les cinq de P11 sur une graine représentative, les centaines de courses de P12 | `$VIDEO_LABO/demandes/ch4-pour-casting.md` |
| `charte-son` | la charte (titre pixel, cartons, compteur), les réglages vidéo, le premier temps d'apesanteur, les sons | `$VIDEO_LABO/demandes/ch4-pour-charte-son.md` |
| `ch3` | sa dernière image (le raccord vers P0) ; je n'utilise pas le raccord réel → jeu | `$VIDEO_LABO/demandes/ch4-pour-ch3.md` |
| Sacha | 2 choix : les familles (§ 2), les cinq voitures (§ 5) | chat de la session `ch4` |
