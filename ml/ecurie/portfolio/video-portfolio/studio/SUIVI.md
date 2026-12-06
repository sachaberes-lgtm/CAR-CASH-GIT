# Studio — suivi

Session `studio`, branche `claude/video-studio-fadcd6` (partie de `video-portfolio`). Le mode d'emploi : `LISEZ-MOI.md`.

## Les fichiers

| fichier | rôle |
|---|---|
| `tourner.js` | le chef de plateau : courses sans écran, disque, verrous, serveur, navigateur, journal |
| `serveur.js` | sert le vrai jeu (comme la salle de projection), les rejeux, la course sans écran ; contrôle ; ffmpeg ; annexes |
| `studio.html` | passe 1 (contrôle et poses) et passe 2 (fantômes, caméra, rendu 4K, accumulation, étalonnage, planche, sons) |
| `cameras.js` | les caméras, la courbe de temps, le lissage (calcul pur, testable dans Node) |
| `navigateur.js` | Chrome sans fenêtre, profil neuf, port libre, fermé par son profil |
| `faire-rejeu.js` | fabrique un rejeu (régime max par défaut) |
| `plans/` | `essai-meute-10s.json` (l'essai), `sonde.json` |

## Réglages utilisés

- Jeu : cashcar-v1627 (empreinte e7e1eed4718f), le jeu de la branche, régime max, `&poste=3&pcpx=…&pcmin=1&fps=0`, `dbgQual(0)`, pas de tremblement.
- Rendu 3840 × 2160 (vérifié par la sonde : canevas et tampon 3840 × 2160, pixelRatio 1), 5 sous-images, obturateur 180°, réduction en lumière
  linéaire (filtre en tente), étalonnage du plan, grain de tramage.
- Encodage (en attendant `REGLAGES-PRETS` de charte-son) : ffmpeg libx264 High, preset slow, CRF 14, GOP 60, yuv420p, BT.709 plage limitée,
  60 i/s CFR, faststart. Le serveur lit `reglages/reglages.json` (champ `video`) dès qu'il est fusionné.

## Journal

| quand | quoi |
|---|---|
| 6/12, 2 h 30 | Lecture du SUIVI, du script, des outils de la mosaïque et des neurones ; relevé du code du jeu (route par zone, caisse `carGroup` à 64 pièces, rendu unique `composer.render`, objets collés à la caméra). |
| 6/12 | Premières pièces : serveur, navigateur, caméras, rejeux d'essai (graine 6000518). |
| 6/12 | **Faute du studio** : un `cat *.log > tout.log` dans le dossier lu par le motif a écrit 9,6 Go et rempli le disque (la session chef l'a effacé). Règle : jamais une sortie dans le dossier qu'un motif lit ; les journaux du studio vont dans `$VIDEO_LABO/studio/journaux/`. |
| 6/12 | ffmpeg installé (session chef) : l'encodage passe par ffmpeg ; Sacha : aucun plan réel, la beauté d'abord. |
| 6/12 | Sonde : le jeu dessine bien en 3840 × 2160 dans le navigateur sans fenêtre. Meute d'essai : 8 bots à main humaine, graine 6000740 (repérée par le casting), régime max. |
| 6/12, 3 h 20 | **Debug-4** (4 voitures, 60 images) : exact (0 m sur 1200, 1200, 641, 211 décisions), 0,65 s par image à 5 sous-images 4K (0,13 s par sous-image), charge ~100 à 108. Défaut : les 34 premières images vides. |
| 6/12, 3 h 30 | **Cause** (relevée par `camera.json`, `--camera-seule`) : la route du départ descend à 37° ; la poursuite posait sa hauteur à la verticale et son recul à l'horizontale : à 16 m derrière, elle était 6 m SOUS la route. Les caméras se placent maintenant dans le repère du mouvement (avant 3D, haut perpendiculaire) ; `plat: true` pour l'ancien. Le centre du groupe : médiane puis moyenne pondérée (m4 et m7 partent à 90-150 m du peloton au décollage). |
| 6/12, 3 h 45 | Ajouts : positions à l'écran (`images.json`), temps image par image, apparition datée, fouet. Réponses : `$VIDEO_LABO/demandes/studio-pour-tous.md`. STUDIO-PRET posé (partiel). |
| 6/12, 3 h 40 | **Les 34 images vides revenaient** avec la caméra corrigée. Cherché avec `--diag a,b` (`--diag-rendu`, `--diag-temps`) : ni la brume, ni l'exposition, ni les passes, ni la loupe, ni les textures (31/31 chargées), ni le temps réel ; même la caméra du jeu voit le fond seul pendant ~35 pas du jeu dessinés après le chargement. Correction prudente : **chauffe du rendu** (90 images du jeu dessinées avant chaque plan, `plan.chauffe`). Cause exacte non trouvée. |
| 6/12, 3 h 50 | **Décor entre deux images du jeu** (`decorEntre`, demande de la session chef) : relevé avant le dernier pas, pose interpolée par sous-image, remise à l'identique ; l'hôte reste exact. **Coupe** : l'image d'une coupe gardait des sous-images du plan d'avant (double exposition) ; Catmull-Rom limité au plan. |
| 6/12, 4 h | **Épreuves à palier imposé** : `rejouer-ecritures.js` (référence sans écran avec les écritures du casting) + écritures dans `pas()`. Essai palier 30 grotte, graine 7000000, pilote `machine` : exact sans écran (4 626 images). |
| 6/12, 4 h 05 | **Essai meute v2** soumis (`validation/studio-essai-meute-v1.md`). Temps : 0,30 s/image à 8 sous-images (charge ~35), 0,27 s à 4 (charge ~20), 0,65 s à 5 (charge ~100). Faiblesses : le bloc de caisses en vol, les traînées laser (bornées depuis à 18 m). |
| 6/12, 4 h 20 | **Verdict meute v1** (session chef) : outils accordés, essai refusé pour l'image (bloc de caisses en vol, traînées-lasers, effets du jeu masqués, travelling mal cadré). |
| 6/12, 4 h 30 | Corrections (ea5a51d58) : traînées bornées (0,4 s, 12 m, 1/4 de caisse par ruban, pointe, opacité qui baisse, éclat 1,3) ; effets du jeu de l'hôte rendus par défaut ; `cible: "tete"` (choisie au milieu du plan) ; contrôle des caisses qui se traversent (règle de `traversees.js` de ch1, côtes de la fiche CARS, fantômes exclus) dans chaque tournage et `--camera-seule`, plan signalé en échec dans `controle.json` ; régime par voiture dans `controle.json` ; `roulis` animé. |
| 6/12, 4 h 30 | **Faute du studio** : mes files d'attente attendaient avec `pgrep -f "<motif>"`, qui trouvait la commande de la file elle-même (attente sans fin). Remplacées par `studio/file/file.sh` (attend un numéro de processus, puis tourne les plans un par un). |
| 6/12, 4 h 35 | Essai v2 de la meute en caméra seule : la fenêtre 8,6–12,4 s donnait une traversée m2/m6 (3 images à 8,83 s) → départ à 9,2 s. Voiture de tête du travelling : m5. |
| 6/12, 4 h 40 | **Décor au ralenti, avant / après** à caméra fixe : sans interpolation le feu de pixels s'empile en double exposition ; avec, des cubes nets qui avancent (validation/studio-ralenti-decor.md). |
| 6/12, 4 h 45 | **Pose longue** écrite (336e1829d) : trajectoires du casting (route 0, au mètre, 0,1 s), rubans à plat, horaire par traînée, contrôles graine / version / route 0 / régime, écart mesuré avec une voiture du plan, positions à l'écran pour ch7. La `montee` accepte une hauteur animée (ch4). Route 0 identique en max et en allégé (vérifié sur 6001517), mais les COURSES diffèrent (666 m d'écart pour le même pilote) : pas de mélange de régimes. |
| 6/12, 5 h | **Étalonnage commun** (demande de charte-son) : lueur linéaire + `etalonner()` de `reglages/etalonnage.js` + tramage fixe d'un demi-pas, sans vignette ; le bloc `etalonnage` des plans est ignoré ; CRF 8. Essai `--essai-etalonnage` (32 400 pavés comparés à `etalonner()` en JS). Traversées : max 3 images, dans le cadre. |
| 6/12, 5 h | **Essai v2 sur la meute de niveaux 6001147** (consigne de la session chef) : caméra seule refusée par le contrôle (au sol, de 4,0 à 6,6 s, les 7 LA HONTE roulent sur la même ligne : 80 à 187 images de traversée). Nouveau découpage : départ à 6,8 s (juste après le décollage), gel à 9,0 s, l'instant le plus ouvert relevé dans les trajectoires (16,9 m au moins entre deux caisses, 239 m d'un bout à l'autre). File refaite pour passer la v2 avant la pose longue ; l'essai du fantôme ch5 retiré de l'attente puis remis en file (règle des 3 processus node). |
| 6/12, 6 h 20 | **Main de robot accordée** ; essai de ch6 avec avances, en max : 7/7 EXACTES (expert 1 400 / 1 400 décisions). km/h de sons.json = le chiffre du compteur (`elSpeed`). Essai de l'étalonnage : écart max 0,98/255, 0 pixel noir avec la lueur. |
| 6/12, 6 h 25 | **Mine 7000172 de ch5 (max + écritures, morte à l'image 1770 dans le navigateur seulement)** : sans écran, à cette image la voiture tombe dans Crypto City, la map de départ (y ≈ −281 m), pas dans la grotte. La carte tenue n'y est pour rien. `"sonde"` dans le plan pour comparer la ville des deux côtés. Meute v2 : traversée à 9,42 s de course (reprise après le gel) → reprise arrêtée à 9,38 s, orbite de 115 m. |
| 6/12, 8 h 20 | **tmax de ch2 : ce n'était pas tmax, deux défauts du navigateur**. (1) La sauvegarde du jeu s'écrit par propriété (`localStorage[SAVE.K]`), que le prélude ne bouchait pas : une course allée jusqu'à sa fin passait sa sauvegarde à la page suivante (second essai, voiture suivante). Le « argent 3,26 contre 4,91 à 4,2 s » venait de là (`ECOD.k` 1 au lieu de 2). La page de projection reçoit maintenant les deux objets de stockage du simulateur (6f0a3a56a). (2) À l'écran de mort, la chauffe de l'atelier attend `document.fonts.check` ; le simulateur n'en a pas, il bâtit l'atelier aussitôt (60 198 tirages à l'image 18 979). Les six polices du jeu sont chargées avant la course (82cec964a). Contrôle tt + main en file. |
| 6/12, 8 h 30 | **tmax confirmé** (`films/sonde-essai2`) : main-ch2-g6000481 EXACT 3 662 / 3 662 dès le 1er essai, puis tt-ch2 EXACT 300 / 300 dans la même page. ch2, casting, ch1, ch6 et le chef sont prévenus. `&lier=0` (0fac6e96b) contre le garde de course du jeu (carrosserie et début de plan en retard de ~30 images) ; preuve en film en file. Cible caméra `barycentre` (cb7a45aeb). |
| 6/12, 8 h 45 | **Mine 7000172 : la cause est le Math du navigateur** (empreinte de 21 fonctions à l'image 0). Chrome 158 et Node 26.7 diffèrent au dernier bit sur sin, cos, tan, atan, atan2, asin, acos, exp, log, log10, expm1 ; sqrt, pow, hypot sont identiques. Crypto City se bâtit donc autrement. Recopier le Math de Node dans la page ne marche pas simplement : fdlibm (recopié, essayé au bit près sur 2 M d'entrées) n'est ni celui de Node ni celui de Chrome, et Node n'est pas non plus correctement arrondi (juste sur exp, faux sur log là où fdlibm est juste). Laissé de côté (une seule course) ; essai dans le bloc-notes de la session. |
| 6/12, 8 h 40 | **`&lier=0` prouvé en film** (`sonde-carrosserie-film`, clone g215-90c6218e, sonde toutes les 3 images) : 50 relevés sur 50 identiques dès l'image 0 (23 pièces visibles, 23 programmes liés, caisse rouge), garde éteint, 0 objet sauté, hôte exact sur 143 décisions. Les films d'avant 0fac6e96b sont touchés (liste dans `demandes/studio-pour-tous.md`) ; chapitres et chef prévenus. |
| 6/12, 9 h 10 | **km/h exacts** (62ad55a0a) : sonde `kmh-sonde-mine-b` (le chiffre écrit par le compteur, à chaque image) ; le studio lisait une image de jeu trop tôt (312 images à plus de ±1), et la formule de fin d'image ratait l'image 50. Lecture directe d'`elSpeed` (`loop._nu` false) → `kmh-verif-mine-b` : 449/449, 0 écart. Règle : `etat/studio-regle-kmh.md`. ACCORDÉ. |
| 6/12, 9 h 30 | Contrôles du cadre (taille à l'écran, caisses fondues, occultation, caméra dans le décor). Essai sur la meute v2 : taille et recouvrement retrouvés (main-lente/meneur 33 images, 4,50–5,03 s), mais **la caméra dans la chaussée n'est pas vue** (les rayons ne touchent pas la route) : sonde `sonde-route-rayon` en file. 1er essai planté (Raycaster sans caméra : sprites), corrigé. |
| 6/12, 10 h 15 | 74966b17b : **garde des rejeux** (sha1, chemin, régime ; refus d'un expert-* ou allégé du labo par défaut, prouvé) ; **flou à sous-images automatiques** (ch5 image 217 : copies → flou lisse, 6,2 sous-images en moyenne) ; `obturateur` par plan ; `--kmh-seul` (preuve en file) ; cadre en avertissement ; 3e8f1e09b : caméra `fixe` à visée figée (ch5). Tout ACCORDÉ sauf `--kmh-seul` (à prouver). |
| 6/12, 11 h 10 | **`--kmh-seul` accordé** (mine-b 449/449). **Pourquoi les rayons du cadre ne voyaient pas la route** : le jeu jette la copie JavaScript des sommets d'une piste une fois envoyée au GPU (`memLibere`) ; la passe 1 ne dessine pas, donc garde tout (sonde : le rayon touche « piste bitume » à 8 m), la passe 2 si. 8f8209ef5 : passe 2 en `&memoire=ancien` (mémoire seule), faces des deux côtés pour la caméra (la piste est FrontSide), `cameraDecor` 2 = derrière une surface. 726b36342 : `montrees` / `sujets` par plan. Meute v3 écrite d'après l'étude (`etude-meute-v3`, caméra seule) et un précadre hors navigateur (`$VIDEO_LABO/studio/outils/precadre.cjs`, poses des camera.json + vrai cameras.js) : ouverture en vol à 7,88 s (flèche/champion se traversent à 7,75-7,87 s), figé 8,81 s, soleil « 1.61 » à 157° d'orbite gardé hors du figé. |

## Ce qui reste

- La meute v3 (`file/essai-meute-v3.json`) : rendre, regarder, soumettre (`validation/studio-essai-meute-v3.md`) ; l'essai `cadre-essai-route` doit voir la caméra dans la chaussée.
- La pose longue : regarder l'essai sur 6001517 ; les 117 courses de ch4 dès que le casting les livre en max.
- Les touches en direct au-dessus de la voiture (ch6) : le studio peut sortir, par image, les touches de chaque voiture (elles sont dans le rejeu).
- Garder les poses de la passe 1 entre deux tournages du même plan (aujourd'hui elle est refaite à chaque fois).
- Les demandes de ch5 (`$VIDEO_LABO/demandes/ch5-pour-studio.md`) : la mine au palier imposé, les cent crashs.
