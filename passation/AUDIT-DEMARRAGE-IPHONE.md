# Audit : démarrage et Survivant sur le vrai iPhone (14/12/2026)

iPhone 13 Pro, iOS 27.2, 19 passages par câble avec l'app de mesure CC BANC. Versions : v1759 (`a27ece74c`), v1743 (`e19055187`, main), v1739 (`5e304d3a3`), v1616 (`dfe4cb301`, 24/11). Rien n'a été corrigé dans le jeu.
Outil et mesures brutes : `outils/banc-iphone-demarrage/`. Plan de correction : `passation/FABLE-GROSSE-SESSION.md`.

## L'essentiel

1. **Le jeu gèle parce qu'il interroge la puce graphique pendant qu'elle compile.** Sur l'iPhone, chaque question (`getProgramParameter`, `getProgramInfoLog`) attend que la puce ait fini ce qu'elle a en file. Un seul appel a duré jusqu'à 12,9 s.
2. **`COMPLETION_STATUS_KHR` (« as-tu fini ? ») bloque aussi.** Tout le démarrage du jeu suppose l'inverse. Le banc Chrome aussi : il a validé des corrections pour un téléphone qui n'existe pas.
3. **Au-delà de 15 s dans un seul appel, la 3D est coupée et le jeu repart de zéro.** Vu dans 4 passages sur 19.
4. **Ce n'est pas une régression de la nuit du 13.** v1739, v1743 et même la version du 24/11 ont les mêmes gels. Revenir en arrière ne règle rien.
5. **Le Survivant est pire que le démarrage** : jusqu'à 32 s figées à l'ouverture, 20 s au départ, puis 8 à 11 images par seconde en course.

## Dans quelles conditions

- Le téléphone était à l'état thermique 2 (« serious ») **dès le début** de chaque passage, en charge, malgré 60 s de page noire entre les passages de la seconde série. C'est aussi l'état du lancement raté de Sacha. **Un iPhone froid fera mieux ; combien, on ne le sait pas.** Le 13/12 un 2e lancement avait été prêt en 7,4 s.
- Série 1 (`1759-*`, `1743-*`, `1739-*`) : mode économie d'énergie activé (écran à 30 i/s). Série 2 (`b-*`, `c-*`, `nov-*`) : désactivé. On ne compare donc pas directement les deux séries.
- Grosse dispersion : le même essai (v1759 à froid) donne la boule à 55, 63 et 80 s. **Un écart de moins de 30 % sur un seul passage ne prouve rien.**
- « froid » = app réinstallée. « chaud » = relancée. L'outil tue l'app brutalement à la fin : le cache de Metal n'a peut-être pas toujours le temps de s'écrire (hypothèse).
- La sonde elle-même ajoute un peu de coût aux dizaines de milliers d'appels comptés.

## Les chiffres

Secondes depuis l'ouverture. « Film » = la planète commence. « Boule » = on peut toucher. « Pire gel » = la plus longue image.

| Passage | Film | Boule | Menu | Pire gel | 3D coupée |
|---|---|---|---|---|---|
| v1759 froid (éco) | 58,4 | 79,6 | 86,5 | **35,4** | |
| v1759 froid n° 2 | 42,1 | 62,7 | 93,7 | 20,7 | |
| v1759 froid n° 3 | 35,1 | 55,3 | 78,0 | 17,7 | |
| v1759 2e lancement (éco) | 30,9 | 39,9 | 45,1 | 5,8 | |
| v1759 3e lancement (éco) | 17,4 | 24,6 | 29,6 | 2,0 | |
| v1759 relancé (série 2) | 50,6 | – | – | 18,1 | **oui** |
| v1743 froid (éco) | 35,6 | 55,8 | 64,8 | 13,8 | |
| v1743 relancé (éco) | 31,7 | 52,0 | – | 10,3 | |
| v1739 froid (éco) | 43,6 | 63,7 | 76,7 | 13,0 | |
| v1739 relancé (éco) | 29,5 | – | – | 5,4 | |
| v1739 3e lancement (éco) | 31,0 | 38,1 | 43,9 | 9,1 | |
| 24/11 froid | 45,9 | 52,9 | 97,9 | **40,2** | **oui** |
| 24/11 relancé | 33,9 | 42,6 | – | 9,5 | |
| v1759 froid, `sans=froid` | 64,5 | 71,5 | 79,4 | 40,1 | |
| v1759 froid, `sans=froid,dense,filmdessine,filmcharge` | 36,2 | 42,0 | 47,5 | 34,1 | **oui** |
| Survivant nuages | 37,2 | 48,7 | 54,0 | 31,9 | |
| Survivant ville | 61,3 | 80,4 | 85,3 | 39,1 | |
| Survivant nuages, froid | 40,0 | 60,1 | 77,9 | 20,0 | **oui**, avant la course |
| Survivant nuages n° 2 | 38,7 | 49,4 | 54,8 | 13,4 | |

(–) : le passage s'est arrêté avant. Dans la vraie app, au lancement de Sacha : film à 32,6 s, boule à 54,1 s, gels au menu de 5,1 et 7,3 s.

`sans=froid` mérite l'attention : le film passe à **38 i/s** et le menu ensuite à **43 i/s** (contre 12 à 16 et 12 à 17), mais l'attente avant le film monte à 64 s. Le travail fait pendant le film est donc bien ce qui le rend saccadé. Aucun interrupteur existant ne règle les deux : **il faut moins de programmes**.

## Les problèmes, du plus grave au moins grave

### P1. La 3D coupée au bout de 15 s, puis le jeu repart de zéro
Appels bloqués à 15 001 / 15 002 ms, « Context Lost » aussitôt, puis `ctxRecharge()` (`code/rendu/palier-appareil.js`) recharge la page. La répétition de cette durée exacte fait penser à un délai maximal de WebKit entre la page et le processus graphique (déduit, pas documenté ici).
- La page rechargée retombe parfois sur une 3D encore indisponible : `getShaderPrecisionFormat` de `null`, puis `Y.autoReset`, deuxième rechargement.
- Déclencheurs : `photoLie` sous `carPhoto` (Survivant à froid, pile complète) et `froidRendu` (relance). Pour les deux autres passages, l'appel est `getProgramInfoLog` au menu, sans pile.

### P2. La question « as-tu fini ? » bloque
`lierPret0` (`code/interface/vignette-moteur.js`) interroge CHAQUE programme en attente, à chaque passage.
- 22,4 s perdues sur 21 332 questions dans `b-froid-detail`, pire 9,3 s ; 24,4 s sur 45 180 dans `b-froid2`, pire 12,9 s.
- Presque toutes les questions sont instantanées. Quelques-unes attendent toute la file.
- Autres endroits qui posent la même question : `froidReste` (5 fois par seconde pendant le film ; 7,8 s d'un coup dans `c-multi-chaud`), `chauffeRendu`, `lierPassesPretes`.
- Le commentaire de `lierImage` l'avait noté (« posée tout de suite, elle attend la file de la puce »), seulement pour la course.

### P3. « Lié » ne veut pas dire « prêt »
Même quand la réponse est « fini », la première lecture des uniformes (`froidRendu` → three.js) attend encore : 37,6 s cumulées dans le démarrage de `b-multi2`, 15 s d'un coup dans `b-chaud-detail`. Ajouter des questions ou des images d'attente ne suffira pas.

### P4. Trop de programmes
93 à 134 programmes avant le film, 145 à la fin, jusqu'à 400 ms chacun à chaud de température. Le code crée 189 `MeshBasicMaterial`, 95 `MeshPhongMaterial`, 86 `ShaderMaterial`, 30 `MeshLambertMaterial`, avec 50 clés de programme sur mesure. **C'est la cause de fond** : à 350 ms pièce, 145 programmes font 50 s, quelle que soit la façon de les ranger.

### P5. Le film tourne pendant la compilation
Il part au plafond de 30 s (`INTRO_PLAFOND`) même si rien n'est prêt, puis « le film lie le reste » et « le film dessine le reste » occupent la même puce. Résultat : 2 à 16 i/s à froid.

### P6. L'écran noir pendant l'attente
Le serpent natif se retire seul au bout de **45 s** (`JeuViewController.swift`). La boule arrive souvent après. Passé ce délai, plus rien d'animé par iOS ne couvre un gel (déduit du code, pas filmé).

### P7. « CASH CAR » sans la voiture qui tombe
`lierScene` met `visible=false` aux matières dont le programme n'est pas prêt. L'écran titre peut donc s'ouvrir sans la voiture. Explication cohérente avec le code et avec ce que Sacha a vu ; **pas vérifiée sur une image**.

### P8. Le menu gèle
Juste après la boule : `cielChauffe` → `lierScene` → `lierPret` (8,7 s puis 3,6 s dans `b-froid-detail`). Le plus long gel d'un démarrage à froid tombe souvent là, quand le joueur croit que c'est fini.

### P9. Survivant : l'ouverture
Gels de 31,9 s (nuages), 14,6 s (ville), 10,5 s (nuages n° 2). Dans `b-multi1`, 29,2 s viennent de 11 programmes lus par `getProgramInfoLog`.
Coupable identifié dans les deux passages avec pile complète : **les photos des voitures des bots** (`multi-ecrans.js` `phTour` → `carPhoto` → `photoLie`). `photoLie` compile exprès « pour de bon », sans aucune protection, et garde `checkShaderErrors`. S'y ajoutent `premMoteursTic` → `engVigRendRT` (5,4 s).

### P10. Survivant : le départ
19,8 s (nuages), 14,7 s (ville), 8,9 s (nuages n° 2) figées après le lancement : 31 programmes lus dans `lierCourseRendu`, puis `ventGlRendu` (2,2 s) et une passe de l'image (`render` l. 262 du bundle, 2,5 s) par `getProgramInfoLog`. La partie est déjà commencée pour les autres joueurs pendant ce temps.

### P11. Survivant : la course
Sur nuages : 95 à 120 ms par image (8 à 10 i/s), 98 à 100 % d'images ratées, presque aucune image sous 36 ms. Sur ville : 90 ms relevés par le pilote, 87 % d'images ratées, mais un peu plus de la moitié des images tiennent sous 36 ms.
Le pilote de qualité part à K5 alors que le téléphone est déjà au rouge, puis met 25 s pour aller de K5 à K10. Gels de 2,3 à 3,9 s pendant la course.

### P12. Autres coûts du démarrage
| Quoi | Coût mesuré |
|---|---|
| `chargeTexturesG` (envoi de textures) | 4,6 s sur `c-multi-froid` ; `texImage2D` jusqu'à 7,4 s (v1739) |
| Un `putImageData` isolé au début du serpent | 0,4 à 2,7 s, appelant non identifié |
| « Coup de l'appui pré-rendu » | 1,1 à 6,7 s, 22 s dans un cas |
| Un trou de 10,3 s au début du serpent (`b-froid-detail`) | 2,3 s expliquées par `putImageData`, le reste inconnu |

### P13. La méthode de validation
`outils/banc-demarrage/lancement-froid.cjs`, option `--lien` : `COMPLETION_STATUS_KHR` y répond « pas encore » **sans attendre**. C'est faux sur l'iPhone. Les corrections du 10/12 et du 13/12 ont donc été réglées sur ce banc sans pouvoir voir le problème. Les passations disaient d'ailleurs « rien vérifié sur iPhone ».

## Ce qu'on ne sait pas
- Le comportement sur un iPhone froid et débranché, ou sur un autre modèle.
- Ce qui a changé pour que Sacha ait trouvé le jeu fluide avant : température, cache déjà plein, version d'iOS ? Les versions d'avant gèlent autant aujourd'hui.
- Quels programmes coûtent le plus cher un par un.
- Si compiler moins de programmes à la fois réduit le temps total, ou seulement les gels.
