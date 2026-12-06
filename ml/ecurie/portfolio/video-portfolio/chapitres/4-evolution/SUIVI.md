# Chapitre 4 — L'évolution : le suivi

Session `ch4`, branche `claude/video-ch4-evolution-41d010` (partie de `video-portfolio`). Labo : `$VIDEO_LABO/ch4/`. Découpage : `DECOUPAGE.md`.

## Où on en est (6/12)

| étape | état |
|---|---|
| vraies données extraites | fait : `donnees/extraire.js` → `donnees/chiffres.json` (dépôt) et `$VIDEO_LABO/ch4/donnees/donnees.json` (labo, ~640 Ko) |
| découpage à l'image près | **v2** : `DECOUPAGE.md`, 17 plans sur 22 mesures d'apesanteur ; le jeu d'abord ; verdict de la v1 intégré point par point (tableau en tête) |
| surimpressions (titre, nombres de l'ADN, mots, compteur, étiquettes) | v2 : `schemas/ch4.js` (les plans du jeu y sont des maquettes marquées), données `schemas/donnees-anim.js` |
| animatique | v1 refusée (verdict chef 02:59) ; **v2** : `$VIDEO_LABO/ch4/animatique/ch4-animatique-v2.mp4`, planche `planche/planche-animatique-v2.jpg`, page `animatique.html` |
| demandes aux autres | posées : `$VIDEO_LABO/demandes/ch4-pour-{studio,casting,charte-son,ch3}.md` (casting v3, studio v2) ; aucune réponse encore |
| plans du studio | écrits par `plans/faire-plans.js` : `plans/final/` (11 plans, 60 i/s, 4K) copiés dans `$VIDEO_LABO/demandes/ch4-plans-pour-studio/` ; C et D-E avec les vrais pilotes du casting (graine 6000481) ; B attend la génération 1 entière (doublures m1-m8, `A-REMPLACER.txt`) ; la pose longue attend le studio |
| brouillons (planche sur les vraies images) | `plans/brouillon/` (mêmes plans, 2 i/s), tournés dans `$VIDEO_LABO/ch4/brouillon/<plan>/` ; `schemas/composer.cjs` pose les surimpressions et fait `$VIDEO_LABO/ch4/planche-v2b/planche-v2b.jpg` |
| essai de 10 s de l'évolution | `plans/final/ch4-DE-evolution.json --essai 600`, priorité 2, sortie `$VIDEO_LABO/ch4/essai/ch4-DE-evolution/` |
| charte définitive | attend `CHARTE-PRETE` (palette provisoire en un seul endroit : `C` en tête de `ch4.js`) |
| essai de 10 s, chapitre complet, planche | à faire |
| accord | la nuit, par la session chef (`$VIDEO_LABO/validation/ch4-decoupage-animatique-v2.md`) |

## Refaire

```
git fetch origin evolution-ryzen
VIDEO_LABO=… node chapitres/4-evolution/donnees/extraire.js            # commit figé e7c4db25e (--ref pour un autre)
VIDEO_LABO=… node chapitres/4-evolution/schemas/faire-donnees-anim.js
VIDEO_LABO=… node chapitres/4-evolution/schemas/faire-animatique.js     # → $VIDEO_LABO/ch4/animatique/animatique.html
# sous les verrous (verrou-banc.sh et $VIDEO_LABO/verrou-tournage) :
node chapitres/4-evolution/schemas/rendre.cjs $VIDEO_LABO/ch4/animatique/animatique.html $VIDEO_LABO/ch4/animatique/ch4-animatique-v2.mp4 --largeur 1280
```

`animatique.html` : barre de temps, boutons par plan, espace = lecture, flèches = image par image. `?rendu=1` : sans interface ;
`?couches=1` : seulement les schémas sur fond transparent (pour les poser sur les films du studio). Rendu de l'animatique : 312 s.

## Les chiffres affichés et leur source

Tous viennent de `origin/evolution-ryzen` au commit `e7c4db25e` (6/12, 2 h 00), lus par `donnees/extraire.js`.

| à l'écran | valeur | source |
|---|---|---|
| 441 NOMBRES | 129 gènes + 222 + 90 poids | `ml/evolution/genome.js` `BORNES`, génome du champion dans `population.json` |
| SE PLACER / NITRO / VOLER · 23 / 29 / 76 GÈNES | classement des 129 gènes | classement de cette session (`extraire.js`, listes `SOL` et `NITRO`) |
| les nombres du ruban (A2) | le génome de `a87c5c961f95` (champion depuis la gén. 179) | `population.json` `vivants[].genome` |
| GÉNÉRATION 1 · 26 BOTS | 20 gardés + 6 nouveau-nés | `config.json` `mu`, `lambda` ; `generations.jsonl` (génération 1) |
| les 6 renvoyés (B3) | les 6 de la génération 1 | `generations.jsonl` (`morts`) + `morts.jsonl` (leur note) |
| GÉN. 1 / 10 / 51 / 100 / 215 (C, D1) | les meneurs (meilleur palier estimé de la génération ; gén. 1 : meilleur sur ≥ 24 courses) | `casting/scenes/evolution-un-plan.json` `pilotes[].qui` → `donnees-anim.js` `cinq` |
| ~~TOMBE À 21,7 s / FINIT~~, ~~NE TOMBENT PAS SUR LA ROUTE 0 : 9, 6, 12, 9, 12~~ | **retirés** (verdict v2b, 6/12 : une seule graine ; la route 0 ne mesure pas l'évolution) | — |
| E2 : SECONDES AVANT LA PREMIÈRE MORT · 98 / 69 / 148 / 160 / 193 s · MÉDIANE · 12 GRAINES ; GÉN. 215 TIENT 2 FOIS PLUS LONGTEMPS QUE GÉN. 1 | médiane de `premiere_mort_s` des 12 courses de chaque génération ; 193,48 / 98,08 = 1,97 | `$VIDEO_LABO/casting/evolution-12-graines.json` (`generations[].stats.premiere_mort_s`, CASTING-evolution-12-PRET, lu le 6/12 à 10 h) → `donnees-anim.js` `douze` |
| C : CETTE COURSE : 1RE MORT À 94,9 / 73,0 / 164,7 / 177,4 / 188,1 s | la course la plus proche de la médiane (choix du casting), sa première mort | même fichier : `la_plus_proche_de_la_mediane` + `par_graine[].premiere_mort_s` |
| le compteur 001 → 215 | dernière génération finie : 215 | `generations.jsonl` |
| les traînées de la pose longue | 117 pilotes de tête distincts (générations 1 à 215) | `generations.jsonl` (`meneur`, sinon 1er de `population`) ; `donnees-anim.js` `suite[g][4]` |
| JOUR ET NUIT · 191 HEURES | 191,6 h = date de la génération 215 (`2026-12-06T00:04:05Z`) − date de la génération 0 (`2026-11-28T00:26:29Z`), arrondi vers le bas ; aucun trou > 2,5 h | `git show e7c4db25e:ml/evolution/etat/generations.jsonl` (216 lignes, champ `date`), lu le 6/12 à 2 h 40 et relu à 5 h 45 par `donnees/extraire.js` (lignes 64-80) |
| 303 COURSES / HEURE | 303 / h sur les 24 dernières heures (moyenne 370, dernière génération 279) | `generations.jsonl` (`courses.jouees`, `duree_s`) |
| 70 815 COURSES · GÉNÉRATIONS 0 À 215 | somme de `courses.jouees` sur les 216 lignes (générations 0 à 215) | `git show e7c4db25e:ml/evolution/etat/generations.jsonl` (commit figé `origin/evolution-ryzen` du 6/12 2 h 00), lu le 6/12 à 2 h 40, recompté à 5 h 45 : 70 815 ; `donnees/extraire.js` ligne 65 → `chiffres.json` `coursesJouees` |

## Remarques pour la charte

- Press Start 2P (celle du jeu, `VERSION PRINCIPALE/assets/fonts/pressstart2p.woff2`) dessine **É en petite capitale** : « GéNéRATION ». À trancher
  par `charte-son` (une autre glyphe, ou accepter).

## Journal

| quand | quoi |
|---|---|
| 6/12 2 h 40 | données extraites, découpage, commit `dab6a4194` |
| 6/12 2 h 50 | Sacha : aucun plan réel → fin refaite (évolution en un plan + pose longue avec compteur) ; disque plein pendant ~10 min (journal du studio) |
| 6/12 2 h 57 | schémas animés, animatique rendue (3 300 images), commit `46159ada2` |
| 6/12 03:00 | verdict chef sur la v1 : refusée (trop de schémas, même pilote en double, chiffres à unifier) |
| 6/12 03:15 | v2 : découpage et surimpressions refaits (jeu d'abord, gén. 1·10·50·100·215 au meilleur sur la graine, pose longue 12,5 s qui descend, chiffres exacts) ; demandes casting v3, studio v2 |
| 6/12 03:18 | verdict v2 : structure ACCORDÉE ; 303 / h accepté ; choisir une graine où l'ordre se lit |
| 6/12 03:45 | studio et charte-son fusionnés ; plans du studio écrits (finaux + brouillons) ; meneur gén. 215 refait en régime max (97 s) |
| 6/12 04:25 | premier brouillon A : temps de course négatifs (sauts de temps dans un plan) → A coupé en 4 plans continus |
| 6/12 05:00 | brouillons A, C (doublures), B, D-E tournés ; montée en NaN (clés non prises par `montee`) et B qui perd la meute → corrigés |
| 6/12 05:15 | file à tickets du studio : suite arrêtée, studio 4e33af766 fusionné ; CASTING-evolution-PRET accordé : C et D-E sur les vrais pilotes (6000481), textes TOMBE / FINIT, gén. 51, graphique des 12 graines en E2 ; essai de 10 s en file (priorité 2) |
| 6/12 05:45 | verdict v2b : A accordé ; C et E2 refusés (une seule graine, la route 0 ne mesure pas l'évolution). « TOMBE À / FINIT » et le graphique route 0 retirés ; lot `evolution-max` (tmax 75 s) lu : médianes au plafond, rien ne monte ; demande v4 au casting (course entière sans plafond, course la plus proche de la médiane pour C) ; brouillons C suspendus ; sources de 70 815 et 191 h écrites |
| 6/12 05:58 | verdict mesure v1 : corrections ACCORDÉES ; le palier estimé à l'entraînement n'est PAS affiché (conditions inégales) ; on attend la mesure du casting sans plafond : si elle monte, grand graphique ; sinon pas de graphique de progrès, la phrase parle de ce qui se voit (voler, figures) |
| 6/12 06:05 | demande du chef : avancer l'essai de 10 s en vrai jeu (A et D1). A1 : caméra rapprochée ([3,5 ; 0,6 ; 3], pris 0,8) ; essai final de A (4 plans, 60 i/s, 4K, priorité 2) lancé à la suite de l'essai D-E déjà en file |
| 6/12 06:15 | casting : les 60 courses sans plafond tournent (5 meneurs × 12 graines, régime max, tmax 600 s, labo casting/max-entiere) ; morts entre 12,5 et 199 s pour les premières ; evolution-12-graines.json (médiane, min, max de durée, palier, distance ; course la plus proche de la médiane) dans ~1 h, après l'expert |
| 6/12 07:55 | règle du chef : les générations se comparent sur la PREMIÈRE mort (temps et distance), conditions égales ; un temps total affiché dit s'il contient une seconde chance (evolution-12-graines.json, casting 81c917417) |
| 6/12 08:00 | film de travail v1 : compteur sans zéro devant (« GÉN. 1 » → « GÉN. 215 »), plus de compteur en haut à droite pendant C (un seul compte : « GÉN. N · UNE COURSE ») ; animatique v3 rendue (3 300 images, ch4/animatique/ch4-animatique-v3.mp4) ; le noir à 145 s est la 1re image de ch5, pas de ch4 |
| 6/12 08:45 | studio du jour repris (1cc3731cd, lier=0 : garde du jeu éteint, plus d'objets manquants au début des plans) ; essais D-E et A arrêtés avant leur tour puis relancés avec lui (priorité 2) ; à vérifier sur chaque film : controle.json _plan.garde.ok |
| 6/12 10:15 | CASTING-evolution-12-PRET (60/60, max, exactes) + décisions du chef : E2 = médianes de la 1re mort (98 / 69 / 148 / 160 / 193 s), sans tri, « GÉN. 215 TIENT 2 FOIS PLUS LONGTEMPS QUE GÉN. 1 » ; C = la course la plus proche de la médiane de chaque génération (g1, g10 sur 6001517 ; g51, g100, g215 sur 6000888), finie sur sa 1re mort, « CETTE COURSE : 1RE MORT À t » ; rejeux copiés dans ch4/labo ; tickets C finaux posés (priorité 2, studio du jour) ; images de contrôle E2 et C en rendu |
| 6/12 10:25 | studio 74966b17b repris (8183d153e : garde des rejeux, flou automatique, cadre) ; essais D-E, A et plans C arrêtés avant tournage puis relancés dessus, avec leur rang d'origine (--horodatage) : D-E et A1-A2 en tête de file, C à la suite de A |
| 6/12 10:50 | verdict E2/C : accordé sur le fond ; corrigé : légende E2 en deux lignes de 42 px, barres une à une (0,25 s), graphique tenu ~1,2 s puis phrase en or seule 2,07 s ; textes de C à 42 px avec halo ; plus de MAQUETTE en haut à droite dans un rendu pour le film |
| 6/12 11:00 | verdict E2/C v2 : C accordé ; E2 : le graphique RESTE jusqu'à la fin, barres en 1,25 s, graphique seul ~0,8 s, puis la phrase en or s'ajoute dans la moitié basse et tient 2,75 s (graphique resserré vers le haut) ; à montrer dans la planche v2c |
| 6/12 11:10 | chef : partage d'E2 (graphique seul ~0,8 s, phrase 2,75 s) accordé ; animatique v4 transmise à charte-son pour le film de travail |
| 6/12 11:00 | essai D-E (6000481, 16,5 s) : TRAVERSÉE g1/g10, mur à la 1re seconde, une seule caisse dans la poursuite. Cause : les meneurs des gén. 1 et 10 roulent la même ligne au départ de CHAQUE graine (6000481 : jusqu'à 17,4 s). Banc des 12 graines (trajectoires du casting) : seule 6000333 garde les cinq à moins de 150 m sans chevauchement (10,4 → 13,2 s). D1 refait dessus (ralenti ×0,55, poursuite haute derrière le barycentre), montée reprise à 13,6 s après un frôlement 51/215 ; contrôle `--camera-seule` puis nouvel essai |
| 6/12 11:15 | contrôle `--camera-seule` du D-E sur 6000333 : aucune traversée ; mais derrière le barycentre la caméra passait devant la queue (51, 215) et la tête faisait 20 px : poursuite de la DERNIÈRE (gén. 51), la 215 à côté (55-100 px), les trois de tête à 80-130 m (15-25 px, traînées). Nouvel essai D-E en file. A3-A5 et les cinq C inscrits tout de suite (le script en série les aurait mis derrière 16 tickets) |
| 6/12 11:20 | essai A1-A2 sorti (garde et traversées OK) : 1,5 s sans voiture lisible (28 px) et une pièce en gros plan contre l'objectif. Caméra fixe à 2 m (au lieu de 0,6), écartée à 4,5 m, focale 24 → 42 ; essai refait en file. Signalé au studio : `erreursRayon` 1200/1200 (occultation jamais mesurée) |
