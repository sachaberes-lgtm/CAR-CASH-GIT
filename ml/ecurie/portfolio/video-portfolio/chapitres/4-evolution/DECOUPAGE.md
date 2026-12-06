# Chapitre 4 — L'évolution : le découpage (v2, le jeu d'abord)

Session `ch4`, 6/12/2026. Script : `../../SCRIPT.md`, chapitre 4 (1:30–2:25). **55 s = 3 300 images à 60 i/s**, comptées dans le chapitre
(0 à 3 299) ; dans la vidéo entière, ajouter 5 400.

**v2 (6/12, nuit)** — consignes de Sacha relayées par la session chef (« il faut qu'on montre le jeu, des visuels », « lancer des parties où on
voit l'évolution étape par étape ») et verdict de la v1 (`$VIDEO_LABO/validation/ch4-animatique-v1-VERDICT.md`, refusée : trop de schémas).
Ce qui change depuis la v1 (dans l'historique git) :

| verdict v1 | v2 |
|---|---|
| 1. titre posé sur le premier plan de jeu | **A1** : le titre est posé sur le passage du champion, pas sur un carton |
| 2. ADN : 4 s au plus, sur une vraie voiture | **A2** : 2,5 s de nombres en surimpression sur le champion en vol ; plus de vue éclatée ; les trois familles nommées sur trois gestes de la voiture en course (A3–A5) |
| 3. la sélection sur la route, pas de grille | **B** : les 26 vrais bots de la génération 1 en course ; temps figé, les 6 vrais renvoyés virent au gris et se désagrègent ; grille 2D supprimée |
| 4. jamais deux fois le même pilote ; « le meilleur de chaque génération sur cette graine » | **C, D** : générations **1, 10, 50, 100, 215**, chacune représentée par son meilleur **sur la graine du tournage** ; **E** : une traînée par pilote, jamais deux fois le même (§ 5) |
| 5. un seul compte de générations, de vrais chiffres | compteur jusqu'à **215** ; « 216 » n'apparaît nulle part ; **303 COURSES / HEURE** (la mesure, pas un arrondi) ; **191 HEURES** ; **70 815 COURSES · DE LA GÉNÉRATION 0 À LA 215** |
| 6. pose longue trop longue (20 s) | **12,5 s** de pose (E), précédée de 2,5 s de montée (D2) ; la caméra monte puis **redescend lentement vers la route** pendant que les traînées s'ajoutent et que le compteur monte ; 2,5 s rendues à la meute (B2) et 5 s à « étape par étape » (C) |
| 7. chaque plan dit son rejeu et sa caméra | colonnes « rejeu » et « caméra » du § 2 ; plans JSON du studio dans `plans/` dès que les rejeux existent |

## 1. La grille

- La boucle du chapitre est **apesanteur** (`boucles-donnees.js` : 96 BPM, 16 mesures, 40 s). Un temps = **37,5 images**, une mesure = **150
  images** ; 55 s = **22 mesures pile**. Toute coupe tombe sur une mesure ou un temps (arrondi à l'image).
- Hypothèse à confirmer par `charte-son` (carte des temps) : le premier temps fort tombe sur l'image 0. Sinon tout glisse d'un bloc.
- Le « tempo qui accélère » du script : la boucle garde sa vitesse ; c'est le **montage** qui accélère (section C : 6, 4, 3, 2 temps, puis 5 pour
  la dernière génération et sa figure).

## 2. Les plans

Tous les plans sont du **vrai jeu tourné par le studio** (`cashcar-v1627`, régime max, route 0 de la graine du tournage). « Surimpression » =
graphisme léger de cette session (`schemas/ch4.js`, mode `?couches=1`) posé sur le film, jamais à sa place. Rejeux : `$VIDEO_LABO/studio/labo/rejeux/`,
noms à donner par le casting (§ 7) ; `G` = la graine retenue pour la meute (le casting propose **6000740**, nuages de nuit).

| plan | images | durée | M | image (le jeu) | rejeu · caméra du studio | surimpression | son (sans musique) |
|---|---|---|---|---|---|---|---|
| **A1 l'entrée** | 0–149 | 2,5 s | 1 | Raccord avec la fin du chapitre 3 (une ligne de néon rose horizontale sur noir) : de côté, au ras de la route ; **le bord néon de la route est la même ligne** au milieu de l'écran. Le champion la traverse en trombe | champion `a87c5c96` seul, `G` · `fixe` latérale, hauteur de route | titre **4 · L'ÉVOLUTION** (composant de la charte), 1 s, sur le passage | souffle, passage du moteur |
| **A2 l'ADN** | 150–299 | 2,5 s | 2 | Le même champion en vol, ailes ouvertes | même rejeu, un saut · `orbite` lente | ses **441 vrais nombres** qui défilent en ruban dans le tiers haut ; **L'ADN D'UN BOT · 441 NOMBRES** | moteur en vol |
| **A3 se placer** | 300–411 | 3 temps | 3 | Il serre la corde dans un virage, au ras du bord | même rejeu, un virage · `poursuite` basse | **SE PLACER · 23 GÈNES** | crissement, moteur |
| **A4 nitro** | 412–524 | 3 temps | 3–4 | Il allume la nitro, la caméra est lâchée | même rejeu · `poursuite` qui décroche | **NITRO · 29 GÈNES** | nitro |
| **A5 voler** | 525–599 | 2 temps | 4 | Décollage, les ailes s'ouvrent | même rejeu · `poursuite` qui monte | **VOLER · 76 GÈNES** | décollage |
| **B1 la meute** | 600–899 | 5 s | 5–6 | **La génération 1 entière : 26 bots** sur la route 0, drone qui plonge sur la meute | les 26 de la génération 1 sur `G` (un processus par course, superposés) · `drone` | M6 : **GÉNÉRATION 1 · 26 BOTS** | les moteurs de la meute |
| **B2 au milieu** | 900–1199 | 5 s | 7–8 | Au ras du sol au milieu de la meute : elle se disperse, des bots tombent (seulement ceux qui tombent vraiment) | même meute · `travelling` bas | — | moteurs, chutes |
| **B3 la sélection** | 1200–1349 | 2,5 s | 9 | **Le temps se fige** ; caméra haute qui glisse sur la meute arrêtée. Au temps 2 (1238), **les 6 vrais renvoyés** de la génération 1 virent au gris et se désagrègent ; au temps 3 (1275), les autres prennent une teinte légèrement changée | même meute, `temps:{gel}` · `drone` haut qui glisse ; teinte `desagrege` sur les 6 (ids : `donnees-anim.js`, `grilles[0]`) | T1 **SÉLECTION** ; T3 **MUTATION** | désintégration 8-bit, puis « pop » |
| **C1 génération 1** | 1350–1574 | 6 temps | 10–11 | **Génération après génération, une course de chacun** : la course de la génération 1 la plus proche de sa médiane (12 graines, course entière), jusqu'à sa **première mort** (94,9 s, pic) | `meneur-g1-g6001517`, course 91,7 → 95,5 s · `poursuite` (la même pour C1–C5) | **GÉN. 1** · en petit LE MEILLEUR DE CHAQUE GÉNÉRATION · CETTE COURSE : 1RE MORT À 94,9 s | moteur |
| **C2 génération 10** | 1575–1724 | 4 temps | 11–12 | la course de la génération 10 la plus proche de sa médiane (12 graines, course entière), jusqu'à sa **première mort** (73,0 s, vide) | `meneur-g10-g6001517`, course 71,1 → 73,6 s · idem | **GÉN. 10** · en petit CETTE COURSE : 1RE MORT À 73,0 s | tic, moteur (selon la course) |
| **C3 génération 51** | 1725–1837 | 3 temps | 12 | la course de la génération 51 la plus proche de sa médiane (12 graines, course entière), jusqu'à sa **première mort** (164,7 s, paroi) | `meneur-g51-g6000888`, course 163,4 → 165,3 s · idem | **GÉN. 51** · en petit CETTE COURSE : 1RE MORT À 164,7 s | tic, moteur (selon la course) |
| **C4 génération 100** | 1838–1912 | 2 temps | 13 | la course de la génération 100 la plus proche de sa médiane (12 graines, course entière), jusqu'à sa **première mort** (177,4 s, en l'air) | `meneur-g100-g6000888`, course 176,7 → 178,0 s · idem | **GÉN. 100** · en petit CETTE COURSE : 1RE MORT À 177,4 s | tic, moteur (selon la course) |
| **C5 génération 215** | 1913–2099 | 5 temps | 13–14 | la course de la génération 215 la plus proche de sa médiane (12 graines, course entière), jusqu'à sa **première mort** (188,1 s, paroi) ; elle prend ensuite la seconde chance (on ne la montre pas) | `meneur-g215-g6000888`, course 185,6 → 188,7 s · idem | **GÉN. 215** · en petit CETTE COURSE : 1RE MORT À 188,1 s | impact, moteur (selon la course) |
| **D1 les cinq ensemble** | 2100–2399 | 5 s | 15–16 | **L'évolution en un seul plan** : les cinq mêmes pilotes courent ensemble sur la route 0, graine 6000333, course 10,4 → 13,15 s au ralenti ×0,55 (la seule graine des 12 où les cinq restent à moins de 150 m sans se chevaucher : partout ailleurs, les meneurs des gén. 1 et 10 roulent l'un dans l'autre au départ), chacun teinté de sa génération (violet 1 → rose → cyan → or 215) ; aucun classement de vitesse | `meneur-gN-g6000333` (casting, course entière), superposés, `teinte` par génération · `poursuite` haute derrière le barycentre | **GÉN. 1** … **215** au-dessus de chacun, 2 s ; puis **LE MEILLEUR DE CHAQUE GÉNÉRATION** | cinq moteurs |
| **D2 la montée** | 2400–2549 | 2,5 s | 17 | La caméra quitte les cinq et s'élève ; la génération 1 heurte sa tour (21,7 s) sous la caméra qui monte | mêmes rejeux, `trainee` · `montee` | — | souffle |
| **E1 la pose longue** | 2550–2999 | 7,5 s | 18–20 | Du ciel, la caméra **redescend lentement** : les traînées de la route 0 s'ajoutent génération après génération (violet → or), **une par pilote, jamais deux fois le même** ; les premières s'éparpillent, les dernières vont loin | une course par pilote de tête de chaque génération sur `G` (117 rejeux, § 5) · pose longue du studio (à faire chez lui), caméra `fixe` qui descend | **compteur** au centre haut, qui suit les traînées (001 → 215, lent puis vite) ; **JOUR ET NUIT · 191 HEURES** ; **70 815 COURSES · 303 COURSES / HEURE · GÉNÉRATIONS 0 À 215** | nappe, tics qui s'accélèrent, impact sur 215 (image 3 000, mesure 21) |
| **E2 la preuve** | 3000–3299 | 5 s | 21–22 | La pose entière, assombrie ; la descente continue, lente | même plan | **le graphique des 12 graines** (le compteur « GÉN. 215 » s'efface de 3000 à 3020) : SECONDES AVANT LA PREMIÈRE MORT · GÉN. 1 **98 s**, 10 **69 s**, 51 **148 s**, 100 **160 s**, 215 **193 s** (barre = médiane, trait fin = de la plus courte à la plus longue ; les cinq, sans tri, le creux de la 10 compris) · en petit MÉDIANE · 12 GRAINES · en grand **GÉN. 215 TIENT 2 FOIS PLUS LONGTEMPS QUE GÉN. 1** | souffle |

Surimpressions fabriquées : 2,5 s de nombres (A2) + les mots, le compteur et les étiquettes. Tout le reste est le jeu.
Un seul compte de générations : le compteur et les étiquettes disent le **numéro** de la génération (1, 10… 215) ; aucun texte ne dit
« 216 GÉNÉRATIONS ». La transition vers le chapitre 5 est dans le fichier du chapitre 5 : ce chapitre finit net sur l'image 3 299.

## 3. Les trois familles de gènes

Le script dit « ACCÉLÉRER · SE PLACER · NITRO ». **Le bot ne décide jamais d'accélérer** : la voiture accélère seule ; sa main n'a que le volant,
la nitro et, en vol, le manche et les gestes (`ml/bot/doigts.js` l. 5-8) ; aucun gène ne règle l'accélération. Les 129 gènes
(`ml/evolution/genome.js`, `BORNES`) se rangent ainsi (classement de cette session, liste exacte dans `donnees/extraire.js`) :

| famille | gènes | ce qu'ils règlent | le plan qui le montre |
|---|---|---|---|
| **SE PLACER** | 23 | marge au bord, ligne visée, pièces visées, cap, volant dans les virages, slalom | A3 |
| **NITRO** | 29 | quand l'allumer, la couper, la jauge gardée, au décollage, en vol | A4 |
| **VOLER** | 76 | radar en vol, raccourcis, figures, retour vers la route, pose | A5 |
| (figé) | 1 | la seconde chance de la main | — |

Plus deux petits réseaux de neurones (222 et 90 poids) : **un génome = 441 nombres**.

## 4. Les chiffres, vérifiés

Source : `origin/evolution-ryzen` au commit figé `e7c4db25e` (6/12, 2 h 00), lu par `donnees/extraire.js` ; sources détaillées dans `SUIVI.md`.

| le script dit | les données disent | à l'écran |
|---|---|---|
| 24 bots par génération | **26** sur la route (20 gardés + 6 nouveau-nés), 12 courses chacun | **26 BOTS** |
| les dernières virent au gris | **6 renvoyés** par génération ; témoin, champion et nouveau-nés protégés | les 6 vrais renvoyés de la génération 1 |
| compteur jusqu'à 208 | génération **215** finie au commit figé | **215** |
| ~300 courses / heure | **303 / h** sur les 24 dernières heures (370 en moyenne depuis le début ; 279 sur la dernière génération) | **303 COURSES / HEURE** |
| jour et nuit | 191,6 h du 28/11 0 h 26 au 6/12 1 h 04, aucun trou de plus de 2,5 h | **JOUR ET NUIT · 191 HEURES** |
| — | **70 815 courses**, générations 0 à 215 | **70 815 COURSES · DE LA GÉNÉRATION 0 À LA 215** |
| champions des gén. 1, 10, 50, 100, 208 | seulement **3 champions** (gén. 0, 23, 179) | **LE MEILLEUR DE LA GÉN. N** (§ 5) |

Si le studio tourne sur un commit plus récent, tout se refige d'une commande (`extraire.js --ref`) et l'écran suit ; jamais un chiffre à la main.

## 5. Les pilotes de l'évolution

**C et D : livrés par le casting** (`CASTING-evolution-PRET`, accordé par la session chef le 6/12 vers 5 h 20) : le meilleur de chaque génération
de l'entraînement (meneur = meilleur palier estimé), même départ, **graine 6000481** (Crypto City au soir), régime max, cinq courses contrôlées exactes.
La graine est choisie parmi douze pour que l'écart se voie : c'est un choix de plan, pas une mesure (ce qui prouve, c'est le graphique d'E2).
Source : `casting/scenes/evolution-un-plan.json`, lu par `schemas/faire-donnees-anim.js` (`cinq`, `douze`).

| génération | pilote | palier estimé (entraînement) | sur la route 0 de 6000481 |
|---|---|---|---|
| 1 | `bbd840aa45c3` (aucun meneur noté : meilleur palier sur 24 courses au moins) | 8,41 | heurte une tour à 21,73 s |
| 10 | `613314026a8c` | 7,55 | tombe en l'air à 50,55 s |
| 51 (la 50 n'existe pas) | `d75ae14cb202` | 8,94 | finit à 53,03 s |
| 100 | `7d19ef0fa586` | 9,24 | finit à 60,82 s |
| 215 | `26f6e3b232ff` | 12,23 | finit à 56,25 s |

**Verdict v2b (6/12) : ces cinq courses ne servent plus qu'à D1** (les cinq ensemble sur la route 0 : une image, pas une mesure). C ne montre
plus « TOMBE À / FINIT » : sur 12 graines, la génération 1 ne tombe pas sur la route 0 dans 9 cas, et la montrer tomber, c'était choisir
l'image qui conclut. « LE MEILLEUR DE CHAQUE GÉNÉRATION » est vrai : meneur = meilleur palier estimé de la génération (règle du casting) ;
pour la génération 1, aucun meneur noté, le meilleur palier sur 24 courses au moins.

Ce qu'on ne dit pas : aucun classement de vitesse ; jamais « chaque génération est meilleure ».

**E2 et C, la mesure de la course entière** (lot `evolution-max` du casting, 60 courses exactes, `tmax` 75 s, lu le 6/12 à 5 h 40) :

| génération | tiennent jusqu'à 75 s | durée médiane | palier médian |
|---|---|---|---|
| 1 | 8 / 12 | 75 s (plafond) | 4 |
| 10 | 5 / 12 | 68,9 s | 3,5 |
| 51 | 12 / 12 | 75 s (plafond) | 4 |
| 100 | 9 / 12 | 75 s (plafond) | 4 |
| 215 | 12 / 12 | 75 s (plafond) | 4 |

À 75 s la médiane bute sur le plafond : rien ne monte, rien ne se conclut. Demandé au casting (v4) : les mêmes 60 courses sans plafond.
Le graphique d'E2 n'existe que si cette mesure monte franchement ; `faire-donnees-anim.js` la prend dès que `evolution-12-graines.json` existe
et `ch4.js` ne dessine rien sans elle.

**La mesure sans plafond** (`$VIDEO_LABO/casting/evolution-12-graines.json`, signal CASTING-evolution-12-PRET, 6/12 ~10 h ; 60 courses sur 60,
régime max, `tmax` 600 s, toutes exactes, aucune au plafond). On compare sur la **première mort** (avant la seconde chance : conditions égales).

| génération | 1re mort, médiane | la plus courte / la plus longue | palier médian | distance médiane | course du plan C (la plus proche de la médiane) |
|---|---|---|---|---|---|
| 1 | 98,1 s | 21,7 / 216,2 s | 5 | 12,1 km | 6001517 : 1re mort à 94,9 s (pic) |
| 10 | 68,9 s | 34,4 / 215,1 s | 4 | 8,2 km | 6001517 : 73,0 s (vide) |
| 51 | 148,2 s | 82,6 / 310,0 s | 8,5 | 18,7 km | 6000888 : 164,7 s (paroi) |
| 100 | 159,6 s | 12,5 / 255,0 s | 10 | 21,6 km | 6000888 : 177,4 s (en l'air) |
| 215 | 193,5 s | 94,7 / 320,9 s | 10 | 23,7 km | 6000888 : 188,1 s (paroi ; seconde chance ensuite, total 200,3 s) |

Décision du chef : E2 montre ces cinq médianes, **sans tri** (la 10 est sous la 1 : on ne cache pas le creux), avec « MÉDIANE · 12 GRAINES ».
Phrase autorisée : **GÉN. 215 TIENT 2 FOIS PLUS LONGTEMPS QUE GÉN. 1** (193,5 / 98,1 = 1,97 ; `ch4.js` ne l'écrit que si le rapport est à
moins de 0,1 d'un entier). Interdit : toute phrase qui dirait que ça monte à chaque génération.

**E, la pose longue** : pour chaque génération 1 à 215, son **pilote de tête** (le meneur, sinon le premier classé) ; une traînée **seulement
quand ce pilote est nouveau** (un survivant refait exactement la même course : on ne la retrace pas) ; le compteur avance quand même à chaque
génération. Cela fait **117 pilotes distincts**, donc 117 courses de la route 0 (au lieu de 26 × 215). Le resserrement des traînées **sera mesuré
avant d'être montré** (écart latéral moyen par tranche de générations) ; s'il n'y est pas, l'image reste et aucun texte ne le prétend.
Repli si 117 courses sont trop lourdes pour la nuit : un pilote nouveau sur deux, dans l'ordre (≈ 59 courses).

## 6. Le son (sans musique)

Les sons du jeu (`charte-son`), posés d'après `sons.json` du studio : moteurs (meute, cinq), nitro, décollage, chutes. Fabriqués : désintégration
8-bit (B3), tic de compteur (C, E1), impact (C5, image 3 000).

## 7. Ce qu'il me faut des autres

| de | quoi | demande |
|---|---|---|
| `casting` | les rejeux (régime max, route 0 de `G`) : le champion seul (A) ; les 26 de la génération 1 (B) ; les 26 des générations 10, 50, 100, 215 et le meilleur de chacune (C, D) ; les 117 pilotes de tête (E) | `$VIDEO_LABO/demandes/ch4-pour-casting.md` (v3) |
| `studio` | les plans JSON de `plans/` tournés ; la pose longue (pas encore faite chez lui) ; la caméra qui descend pendant la pose | `$VIDEO_LABO/demandes/ch4-pour-studio.md` (v2) |
| `charte-son` | titre de chapitre, mots, compteur, étiquettes ; le premier temps d'apesanteur ; les sons | `$VIDEO_LABO/demandes/ch4-pour-charte-son.md` |
| session chef | le verdict sur cette v2 (`$VIDEO_LABO/validation/ch4-decoupage-animatique-v2.md`) | — |
