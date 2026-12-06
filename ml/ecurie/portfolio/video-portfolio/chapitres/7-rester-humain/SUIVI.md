# Chapitre 7 — Rester humain et fin (4:10–5:00) : le suivi

Session `ch7`, branche `claude/video-ch7-rester-humain-2a16d3` (partie de `video-portfolio`, fusionnée jusqu'à 73556a0f9 ; fusionnés aussi :
l'échelle de `ch3`, le studio `claude/video-studio-fadcd6`, les réglages `claude/video-charte-son-f87752`, le casting `claude/video-casting-687d96`). Labo : `$VIDEO_LABO/ch7/`. À lire avec `DECOUPAGE.md` (chaque plan à l'image près).

## Où on en est (6/12/2026)

| quoi | état |
|---|---|
| Découpage à l'image près, 3 000 images, calé sur APESANTEUR (96) puis NÉON DRIVE (118) | **fait** (`DECOUPAGE.md`) ; grille provisoire, tirée des tempos déclarés |
| Main de robot dorée (pixel art procédural) | **faite** (`graphismes/main-robot.js`) |
| Logo final CASH CAR en pixel or, allumable bloc par bloc, signature | **fait, provisoire** (`graphismes/logo-final.js`) ; à recaler sur le logo de la charte |
| L'échelle de `ch3` en petite fenêtre sur la meute, la main de robot réduite à 1,5 s (consignes de Sacha : le jeu d'abord) | **faites** dans l'animatique |
| Le compte « le jeu d'abord » | jeu plein écran 97,7 % ; surimpressions 5,5 s (échelle + main) et 7,2 s (logo) ; voir `DECOUPAGE.md` |
| Animatique des 3 000 images | page faite ; planche v2 rendue ; **soumise** à la session chef (`$VIDEO_LABO/validation/ch7-decoupage-animatique-v1.md`) ; film en cours (attend le verrou de tournage) |
| Demandes aux autres sessions | **posées** : `$VIDEO_LABO/demandes/ch7-pour-{casting,studio,ch1,ch2,ch3,ch6,charte-son}.md` |
| Plans du jeu (meute, rafale, temps arrêté, montée, pose longue) | **attend** `studio` (`STUDIO-PRET`) et `casting` (route 0) |
| Charte, réglages, carte des temps, sons | **attend** `charte-son` (`CHARTE-PRETE`, `REGLAGES-PRETS`) |
| Essai de 10 s, chapitre complet sans musique, planche contact, accord (cette nuit : la session chef juge à la place de Sacha) | à faire |

## Ce qui est fabriqué et comment

- **Main de robot** : `CH7.mainRobot.dessiner(ctx,{x,y,case,ouverture,ferme,lueur,terni,avantBras,led,angle})`. Formes en distances signées
  (capsules, ronds, boîte arrondie), éclairage quantifié en palette or, coutures, contour, diodes cyan. Dessin par plages en `fillRect`,
  halo par flou en boîte fait à la main.
- **Logo** : `CH7.logo.dessiner(ctx,{cx,cy,bloc,t,texte,signature,tSignature,opacite,apparition(i,j),tFin})`. Masque de Press Start 2P à
  8 px, blocs en relief, reflet qui balaie. `apparition` = l'image où chaque bloc s'allume (le logo fait de la lumière des traînées).
- **Animatique** (`animatique/index.html`) : le chapitre entier en canvas 2D, en fonction de l'image (déterministe). La meute, la rafale,
  le temps arrêté, la montée et la pose longue y sont un **petit monde de remplacement** (route, trous, 16 voitures-boîtes, 900 traînées),
  à remplacer par les plans du studio. Commandes : lecture, image par image (flèches, Maj = 1 s), annotations, musique proposée (case
  décochée par défaut, jamais cochée dans un banc). `window.rendreImage(n,o)` pour les bancs.
- **Capture** : `outils/capturer.cjs <page> <sortie> [--images a,b] [--planche N] [--film a-b] [--largeur] [--annotations 0|1] [--nom]`.
  Serveur statique local, Chrome de l'ordinateur sans fenêtre et muet, profil neuf jeté après, groupe de processus tué ; images JPEG
  envoyées directement à ffmpeg (aucune suite d'images sur le disque). Refuse une image dont la toile est transparente.
- **Rendu du film** : `VIDEO_LABO=… bash outils/rendre-animatique.sh [a-b]` refuse sous 8 Go libres, prend le verrou de tournage du labo
  puis le verrou commun des navigateurs, rafraîchit leur heure toutes les 5 min, les rend à la sortie.

## Les décisions prises seul (réversibles)

- **Éblouir plutôt qu'expliquer** (consigne de Sacha) : 6 s de montée, 6 s de logo, peu de texte ; la meute perd 3 s.
- **Un seul accord à 300** sur NON. ; le reste de A est suspendu.
- **L'échelle en fenêtre** sur la meute qui roule déjà : un seul travelling de 0 à 1 650, sans coupe.
- **La main ne fait pas mentir l'échelle** : les marches 7 à 30 ne s'allument jamais, elles reçoivent seulement une lueur d'or qui s'éteint
  sur NON. (aucun bot ne les tient).
- **Le logo fait de la lumière des traînées** et la dernière image noire : proposés, en question pour Sacha.
- **Titre `7 · LE CHOIX`** (sans zéro, verdict v1) : posé sur le premier plan (règle commune).
- **La rafale en plans de course** (plus de cartes dessinées), **pas d'éclair blanc** de transition, **montée finale à ≈ 300 m** pour que le
  faisceau des traînées ait de la largeur.
- **La meute de l'essai de la fin passe de 8 à 6** (6/12 ~6 h) : le contrôle des caisses qui se traversent (studio) a mis le premier tournage
  en échec (m3/m6 0,53–0,62 s ; m3/m8 6,12–6,23 s ; m2/m6 6,4–6,47 s). La règle de Sacha est « 0 m d'écart, on choisit l'instant et la
  meute » : m6 (nitro tenue) et m8 (réaction 50) sont retirées du plan, car elles sont dans les trois paires. Les traînées de leurs courses restent
  dans la pose longue (ce sont des courses jouées).
- **Verdict essai v1 (6/12 ~6 h 45) appliqué** :
  - les traînées s'arrêtent à leur tête ; les têtes partent sur les voitures (× 1), puis accélèrent de 1,5 s à l'ACCORD jusqu'à × 6 : 29 comètes ;
  - régime max seul (29 courses) ;
  - la caméra est recadrée hors ligne par la projection des trajectoires : `cote` 250 puis 350 m, `roulis` 15°, `vise` 550 m, montée basse 79 → 120 m jusqu'à 1,5 s.
    La caméra drone n'a pas de lacet : elle vise toujours un point devant le groupe. C'est le glissement de côté qui sort le faisceau du logo et de la signature ;
  - le logo se pose de gauche à droite ;
  - les comètes vers le logo ont une traîne et partent d'une tête visible ;
  - signature à 42 px sur un halo fondu ; voile retiré ; halo du logo resserré en ellipse.
- **Verdict essai v2 (accordé) : la lueur d'horizon.** Le roulis de 15° faisait entrer la lueur d'horizon du jeu, une diagonale nette derrière
  « CAR ». La caméra v3 n'a plus de roulis. Elle monte à 850 m, glisse de 700 m sur le côté, avec un champ resserré à 48° et une visée à 750 m.
  Vérifié sur la caméra exacte du studio (`--camera-seule`) :
  - le haut de l'image reste à −6° sous l'horizon au plus (la v2 montait à +15,6°) ;
  - aucun point des 30 trajectoires dans le logo de l'image 204 à la fin ;
  - avant la signature (392), le faisceau passe sous le logo, là où elle s'écrira, puis il en sort.
  Pas besoin du dégradé de repli.
- **Le carton de fin** : `?collectif=<nom>` sur la page (`CH7.logo.signature`). Sans nom : `[NOM DU COLLECTIF]` (aucun nom inventé). La
  largeur est mesurée à 42 px ; au-delà de 1 760 px, le film est refusé.
- **Monter l'essai d'un coup** : `outils/monter-essai.sh <dossier du tournage> <version>`. Il fait le recompte, la composition, `verifier.cjs`,
  la planche et les images à 0,2 s et 9 s dans `validation/`.
- **La pose longue de l'essai reste celle de la page de composition**, pas encore la `poseLongue` du studio (écrite le 6/12, jamais tournée
  au moment de l'essai : on ne risque pas la place de tournage dessus). À essayer pour le chapitre entier : traînées dans le rendu 3D, max seul (29 courses).
- Nuit du 6/12 (Sacha dort) : signature comme le script, dernière image noire ; pas de plongée de drone ni d'orbite dans une vrille (ch. 1).

## Les chiffres et leurs sources

| ce qu'on voit | la source |
|---|---|
| 1 à 6 allumés, 7 à 30 éteints, l'expert allumé (la fenêtre de l'échelle) | l'échelle de `ch3` (`ml/ecurie/ECHELLE.md` : « les niveaux 7 à 30 avec une main humaine : aucun pilote ») |
| `LES BOTS GARDENT UNE MAIN HUMAINE` | vrai pour la meute filmée : ses 16 pilotes (graine 6000740) ont tous `main: "humaine"`, paliers 3 à 8, dans `$VIDEO_LABO/casting/meute/lots/meute-vivier.jsonl` (signal `CASTING-meute-public-PRET`) ; l'essai de la fin filme 8 d'entre eux, rejoués en régime max par le studio (m1–m8) |
| `LA MAIN DE ROBOT : L'EXPERT SEUL` (B3, 1 060–1 260) | **décision de Sacha du 6/12** : la main de robot (20 décisions/s, touches de 33 ms) est permise à l'expert seul, les bots tout public restent à main humaine — notée dans `ml/ecurie/portfolio/video-portfolio/donnees-xeon/RESUME.md` (branche `origin/video-donnees-xeon`, commit 07ea94302) ; confirmée par la session chef (`demandes/chef-pour-tous-expert.md`, point 5). D'accord avec ch6, qui filme le vrai expert `d1760aa670de` sous le titre `6 · L'EXPERT` |
| la pose longue : **55 traînées = 55 courses de 40 pilotes** (29 en régime max, 26 en allégé : un même pilote rejoué dans les deux régimes ne roule pas au mètre près pareil, ce sont deux courses jouées) | toutes les trajectoires enregistrées par le jeu sur la graine 6000740 trouvées dans le labo (casting : max, meute, générations, essai ; studio ; ch3, ch4, ch6), route 0 seulement, doublons exacts écartés (42 ; recompte du 6/12 ~6 h, 40 courses avant l'arrivée de casting/max) ; `outils/trajectoires-route0.cjs` ; plus de courses demandées au casting (`demandes/ch7-pour-casting-v2.md`) : le nombre sera recompté à chaque tournage |
| tempos 96 et 118 | `boucles-donnees.js`, champ `bpm` ; remplacés par la carte des temps mesurée de `charte-son` |

## L'essai de la fin sur le vrai jeu (comment il se fabrique)

1. **Le film** : `plans/fin-essai-10s.json`, tourné par le studio (`studio/tourner.js`, régime max, 4K → 1080p, flou de mouvement) : la montée
   en drone au-dessus de la meute (6 pilotes à main humaine, graine 6000740, route 0), de 13 à 23 s de course (images 2 300 à 2 900 du chapitre).
2. **Les trajectoires** : `outils/trajectoires-route0.cjs 6000740 $VIDEO_LABO/ch7/essai-fin/route0-g6000740.json <dossiers…>`.
3. **La composition** : `essai-fin/index.html`, lancée par `reglages/lancer-page.cjs` (verrou du banc, Chrome muet sans fenêtre) : le film du
   studio relu image par image (`LecteurPlan`, déjà étalonné), la pose longue projetée par la caméra exacte du studio (`camera.json` ; vérifié :
   moins d'un pixel d'écart avec les positions d'`images.json`), la lumière qui monte, le logo et la signature, encodés par l'encodeur commun,
   puis `reglages/verifier.cjs`.

## Les pièges

- **`shadowBlur` en mode `lighter` dans Chrome sans fenêtre** : avec beaucoup de dessins dans la même image, la toile se casse pour de bon
  (transparente même après `reset()`, `isContextLost` faux). `ctx.filter = blur()` en `lighter` donne les mêmes images blanches. Remède :
  halos dessinés à la main (`lueurRect`, flou en boîte) ; `capturer.cjs` vérifie l'alpha de chaque image.
- Les traînées de la pose longue se dessinent **après** la route, sinon son remplissage les cache.

## Questions pour Sacha (en attente ; cette nuit, la session chef tranche ou l'option prudente est prise, voir `DECOUPAGE.md`)

1. La signature sous le logo : seulement le nom du collectif (le logo dit déjà CASH CAR) ?
2. La dernière image : noire (proposé) ou le logo qui tient ?
3. Le logo fait de la lumière des traînées : d'accord ?
4. ~~Le titre~~ : `7 · LE CHOIX`, tranché par la session chef.

## Le journal

| quand | quoi |
|---|---|
| 6/12 | Lecture du SUIVI commun et du script ; grille des tempos ; `DECOUPAGE.md` v1 ; main de robot, logo, animatique, outil de capture (commit df65b1312). |
| 6/12 | Consigne de Sacha (éblouir) : découpage v2, montée et logo allongés, logo fait de lumière. Piège `shadowBlur` trouvé par bissection, contourné. |
| 6/12 | Fusion de l'échelle de `ch3` ; consigne de Sacha (l'échelle en petite surimpression) : mouvement A refait en fenêtre sur la meute ; contraintes de la route 0 ; demandes posées aux sept sessions. |
| 6/12 nuit | Consigne « le jeu d'abord » : main réduite à 1,5 s sur une petite fenêtre, RESTER HUMAIN. sur un bot de près, rafale en plans de course, éclairs retirés, montée plus basse, dernière image noire ; planche v2 ; soumission à la session chef. |
| 6/12 nuit | Verdict v1 (structure accordée, 7 points) : B ramené à 10 s (trois moments), rafale 16 temps, montée et pose longue plus longues ; NON. puis RESTER HUMAIN. seuls ; `7 · LE CHOIX` ; signature 40 px tenue 4,1 s ; phrase de la main de robot retirée ; studio, réglages et casting fusionnés ; essai de la fin préparé sur le vrai jeu (plan du studio, 40 vraies trajectoires, page de composition). |
| 6/12 ~4 h 30 | La session chef source la phrase de la main de robot (décision de Sacha du 6/12, `donnees-xeon/RESUME.md`) et annonce le vrai expert : la phrase revient en B3, seule, 48 px, source citée. |
| 6/12 ~6 h | Premier tournage de l'essai de la fin en échec (traversées) ; meute ramenée à 6 (m6, m8 retirées) ; studio repris de `claude/video-studio-fadcd6` ; casting/max arrivé : pose longue recomptée à 55 courses de 40 pilotes ; retournage en priorité 1. |
| 6/12 ~6 h 40 | Essai de la fin retourné sans traversée (contrôle : aucune paire), composé (55 traînées, lumière qui monte, logo, signature 40 px), `verifier.cjs` ok:true ; tracé coupé aux sauts de plus de 25 m (traits droits parasites), voile doux sous le logo ; soumis : `validation/ch7-essai-10s-v1.md`. |
| 6/12 ~7 h 15 | Verdict essai v1 (structure accordée) : comètes, max seul, recadrage simulé hors ligne puis tourné (v2, la boucle touchait la signature après 8,5 s → v3), signature 42 px, halo fondu ; retournage v3 en priorité 1. |
| 6/12 ~10 h 30 | Verdict essai v2 accordé (une correction : la lueur d'horizon) : caméra v3 sans roulis, vérifiée sur la caméra exacte ; carton de fin avec l'emplacement du nom ; script de montage ; studio repris deux fois (garde du jeu `&lier=0`, garde des rejeux) ; ticket reposé à son rang d'origine (`--horodatage`). |
