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
| **C1 génération 1** | 1350–1574 | 6 temps | 10–11 | **Le même passage de la route 0, couru par une génération après l'autre, la même caméra.** Le meilleur de la génération 1 : il hésite, sort ou se pose mal (seulement s'il le fait vraiment) | le meilleur de la gén. 1 sur `G` · `poursuite` au même endroit de la route, mêmes réglages pour C1–C5 | compteur **001** (haut droite) ; **LE MEILLEUR DE LA GÉN. 1** | moteur |
| **C2 génération 10** | 1575–1724 | 4 temps | 11–12 | Le meilleur de la génération 10, même passage | idem, gén. 10 | → **010** ; **GÉNÉRATION SUIVANTE** clignote | tic, moteur |
| **C3 génération 50** | 1725–1837 | 3 temps | 12 | Le meilleur de la génération 50 | idem, gén. 50 | → **050** | tic, moteur |
| **C4 génération 100** | 1838–1912 | 2 temps | 13 | Le meilleur de la génération 100 | idem, gén. 100 | → **100** | tic, moteur |
| **C5 génération 215** | 1913–2099 | 5 temps | 13–14 | Le meilleur de la génération 215 : il passe net, vite, une figure en l'air (si elle existe dans sa course) | idem, gén. 215 | → **215** (impact) | impact, figure |
| **D1 les cinq ensemble** | 2100–2399 | 5 s | 15–16 | **L'évolution en un seul plan** : les cinq mêmes pilotes partent ensemble sur la route 0, chacun teinté de sa génération (violet 1 → rose → cyan → or 215) ; les plus récents prennent l'avance | les cinq rejeux de C, superposés, `teinte` par génération · `poursuite` basse puis `travelling` | **GÉN. 1** … **215** au-dessus de chacun, 2 s ; puis **LE MEILLEUR DE CHAQUE GÉNÉRATION** | cinq moteurs |
| **D2 la montée** | 2400–2549 | 2,5 s | 17 | La caméra quitte les cinq et s'élève ; leurs traînées s'allongent | mêmes rejeux, `trainee` · `montee` | — | souffle |
| **E1 la pose longue** | 2550–2999 | 7,5 s | 18–20 | Du ciel, la caméra **redescend lentement** : les traînées de la route 0 s'ajoutent génération après génération (violet → or), **une par pilote, jamais deux fois le même** ; les premières s'éparpillent, les dernières vont loin | une course par pilote de tête de chaque génération sur `G` (117 rejeux, § 5) · pose longue du studio (à faire chez lui), caméra `fixe` qui descend | **compteur** au centre haut, qui suit les traînées (001 → 215, lent puis vite) ; **JOUR ET NUIT · 191 HEURES** ; **303 COURSES / HEURE** | nappe, tics qui s'accélèrent, impact sur 215 (image 3 000, mesure 21) |
| **E2 l'œuvre** | 3000–3299 | 5 s | 21–22 | La pose entière ; la descente continue, lente | même plan | M22 (3150) **70 815 COURSES · DE LA GÉNÉRATION 0 À LA 215** | souffle |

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

**C et D : le meilleur de chaque génération sur la graine du tournage** (verdict v1, point 4). Pour chacune des générations 1, 10, 50, 100 et 215,
le casting fait courir **ses 26 bots** sur la route 0 de `G` (130 courses) et garde le meilleur : **celui qui finit la route 0 le plus vite ; à
défaut, celui qui va le plus loin**. Si ce meilleur a déjà été montré pour une génération plus ancienne (un survivant), on prend la génération
la plus proche dont le meilleur est un pilote nouveau, et l'étiquette dit ce numéro-là. **Le choix de la graine** (verdict v2, point 3) : le
plan doit se lire sans explication ; si sur une graine l'ordre ne monte pas proprement (une génération récente meurt avant une ancienne), on en
prend une autre où il monte. Ce n'est pas un mensonge tant que chaque voiture est bien le meilleur de sa génération sur cette graine ; la graine
retenue **et le nombre de graines essayées** sont notés dans le SUIVI.

En attendant le casting, l'animatique place des formes de remplacement ; la liste provisoire (le pilote de tête de chaque génération) est
dans `schemas/donnees-anim.js` (`cinq`, marqués `provisoire`) :

| génération | pilote de tête (provisoire) | palier estimé | courses |
|---|---|---|---|
| 1 | `8538e52517d6` (premier classé, aucun meneur à la gén. 1) | 9,04 | 12 |
| 10 | `613314026a8c` (meneur) | 7,55 | 72 |
| 50 | `f9bef74e83ca` (meneur) | 8,63 | 132 |
| 100 | `7d19ef0fa586` (meneur) | 9,24 | 48 |
| 215 | `26f6e3b232ff` (meneur) | 12,23 | 60 |

Le palier du premier classé de la génération 1 (9,04 sur 12 courses) est du bruit : c'est pourquoi la course sur la graine tranche, pas ce chiffre.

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
