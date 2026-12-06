# Vidéo portfolio — le suivi commun

À lire en premier par toute session qui travaille sur la vidéo, puis `SCRIPT.md` (le script), `ml/ecurie/PASSATION.md`,
`ml/ecurie/portfolio/outils/video-mosaique/LISEZ-MOI.md` et `ml/ecurie/portfolio/outils/video-neurones/LISEZ-MOI.md` (les outils de
tournage existants et leurs pièges : sauvegarde du jeu qui reste dans le navigateur, départ à froid, navigateur qui se relance, etc.).

Commencé le 6/12/2026. Branche commune : `video-portfolio` (partie de `bots-ecurie`, jamais poussée sans l'accord de Sacha).

## 1. L'exigence

Le rendu d'un trailer de vrai studio. Le jeu doit avoir l'air incroyable ; maîtrise du montage, du son, du rythme et de la typo. Aucun plan qui
traîne, aucune transition cheap, aucun texte mal aligné, aucun saut de couleur, aucune image pixelisée. Un plan qui n'est pas au niveau se refait
ou se remplace. Le script est une base, pas une limite : une meilleure idée se propose à Sacha. **Tout est tourné neuf** : les films d'aperçu
existants (mosaïque des 8 bots, film de l'expert) ne servent que de repère, ils sont trop pixelisés.

**Décidé par Sacha le 6/12 : pas de plans réels.** « On leur vend de l'art et de la beauté. On veut juste leur couper le souffle. » Aucun
plan du collectif, des PC, des mains ni des écrans filmés : tout ce que le script confiait à des plans réels est remplacé par des images
fabriquées, belles en elles-mêmes (le jeu, les traînées, les données mises en lumière). Quand il faut choisir entre expliquer et éblouir,
on éblouit : le texte à l'écran reste court, la voix de Sacha portera l'explication.

**Précisé par Sacha le 6/12, ensuite : le JEU d'abord, pas des images générées.** « Il faut qu'on montre le jeu, des visuels » ;
« pas trop de générations 3D ». La vidéo est faite **à l'immense majorité de vraies parties filmées dans le vrai jeu** (le studio : les
vraies courses rejouées, sous des caméras de cinéma, à plusieurs voitures, au ralenti, au temps arrêté, en pose longue — tout ce que
rend le moteur du jeu à partir de vraies courses est bienvenu). L'évolution des bots se **montre par des parties**, étape par étape
(les vraies courses de la génération 1, puis 10, 50, 100, la dernière), pas par des schémas. Les illustrations fabriquées à part
(vue éclatée, ruban d'ADN, mains, juge, clavier, échelle dessinée, main de robot dorée…) sont **réduites au strict minimum** : quelques
secondes au plus par chapitre, et de préférence en surimpression légère sur des images du jeu, jamais à la place du jeu. Le texte et
les compteurs restent, posés sur le jeu.

## 2. Qui fait quoi (une session par partie, toutes en même temps)

Chaque session travaille dans son propre worktree, sur sa propre branche partie de `video-portfolio`, et **n'écrit que dans ses dossiers**.
Elle commite sur sa branche quand elle veut ; elle ne pousse rien et ne fusionne rien dans `main`, `bots-ecurie` ni `video-portfolio`.
L'assemblage (étape 5), la musique (6), la relecture extérieure (7) et les trois rendus (8) sont faits à la fin par la session chef, qui
fusionne les branches dans `video-portfolio`.

| session | ce qu'elle fabrique | ses dossiers dans le dépôt (sous `ml/ecurie/portfolio/video-portfolio/`) |
|---|---|---|
| `studio` | le studio de tournage : toutes les voitures dans une seule scène 3D, caméras scriptables, rendu image par image 4K → 1080p avec flou de mouvement, contrôle d'exactitude | `studio/` |
| `charte-son` | le fichier de réglages, la charte graphique en code (titres, cartons, compteurs, animations de texte), la carte des temps des boucles, les sons du jeu enregistrés proprement | `reglages/`, `charte/`, `son/` |
| `casting` | les courses : beaucoup de courses sans écran, puis les graines et les pilotes qui donnent les plus beaux moments, pour chaque scène du plan de fabrication | `casting/` |
| `ch1` … `ch7` | un chapitre chacun : découpage, graphismes propres au chapitre, plans tournés, fichier vidéo du chapitre (sans musique) | `chapitres/N-nom/` |

Les noms de dossier des chapitres : `1-accroche`, `2-le-jeu`, `3-le-defi`, `4-evolution`, `5-galeres`, `6-expert`, `7-rester-humain`.

## 3. Le labo commun (hors du dépôt)

Les films, rejeux et rendus ne vont **jamais** dans git (le dépôt est public, les fichiers sont lourds). Ils vont dans le labo commun, un dossier
hors du dépôt dont le chemin est donné aux sessions par leur consigne (dans le code : la variable d'environnement `VIDEO_LABO`, jamais un
chemin écrit en dur). Chaque session écrit seulement dans `$VIDEO_LABO/<sa-session>/` et lit celui des autres.

- `$VIDEO_LABO/etat/<session>.md` : l'état de chaque session, tenu par elle seule (ce qui est fait, ce qui attend, sa branche, son dernier commit).
- `$VIDEO_LABO/signaux/` : un fichier par livraison, posé par la session qui livre, par exemple `CHARTE-PRETE`, `REGLAGES-PRETS`, `STUDIO-PRET`,
  `CASTING-meute-public-PRET`. Le fichier dit la branche, le commit et ce qui est livré. Pour s'en servir : `git merge <cette branche>` dans
  la sienne (branche locale, rien n'est poussé). Une livraison corrigée pose `…-v2`, etc.
- `$VIDEO_LABO/demandes/<de>-pour-<a>.md` : une demande d'une session à une autre (un plan de caméra en plus, une course de plus).

## 4. Les ressources du Mac (Apple M4, 10 cœurs, 16 Go, **peu de disque**)

- **Navigateur sans fenêtre** : toujours par `verrou-banc.sh` (deux navigateurs à la fois au plus sur tout le Mac, consigne de Sacha). Une place
  tenue plus de 15 minutes est reprise : un rendu long réécrit l'heure de sa place toutes les 10 minutes. Toujours rendre la place, même après un
  échec.
- **Un tournage à la fois** (règle de Sacha) : en plus du verrou du banc, un rendu de film prend `$VIDEO_LABO/verrou-tournage` (créé par
  `mkdir`, avec dedans qui et depuis quand) et le rend à la fin. Un profil de navigateur neuf et une sauvegarde du jeu vide par film.
- **Courses sans écran (node)** : trois processus à la fois au plus par session, quatre pour `casting`.
- **Disque** : environ 17 Go libres au départ. Aucune suite d'images gardée sur le disque (les images vont directement à l'encodeur) ; chaque
  session garde son dossier du labo sous 3 Go ; avant chaque rendu, vérifier qu'il reste au moins 8 Go libres, sinon s'arrêter et le dire.
- **ffmpeg est installé sur le Mac depuis le 6/12** (accord de Sacha) : `ffmpeg` 6.0 (libx264, ProRes, VideoToolbox, `loudnorm`, `ebur128`,
  `zscale`, `lut3d`) et `ffprobe` 4.4, dans le `PATH`. Assemblage sans réencodage vérifié (`-f concat -c copy`).
- **Le Xeon et le Ryzen ne sont pas joignables depuis ce Mac** (aucune connexion à distance). Le Ryzen se lit par git
  (`git fetch origin evolution-ryzen`). Ce qui ne vit que sur le Xeon (le champion de l'expert `d1760aa670de`, son état de pépinière) est
  demandé à Sacha.

## 5. Les règles

- Ne rien modifier dans le jeu (`code/`, `VERSION PRINCIPALE/`), ni dans `ml/bot`, `ml/evolution`, `ml/labo`. Les outils existants se lisent et
  se copient, ils ne se modifient pas.
- Dépôt public : aucune clé, aucun chemin personnel, aucun nom de PC (« le Xeon », « le Ryzen », « le Mac »).
- **Les chiffres à l'écran viennent des vraies données**, jamais inventés : chaque chiffre affiché a sa source (fichier, commande) notée dans le
  suivi du chapitre. Un chiffre du script qui ne se retrouve pas dans les données se signale à Sacha au lieu d'être affiché.
- Un film n'est gardé que s'il est exact : chaque voiture refait sa course sans écran, écart 0 m à chaque décision, autant de décisions des deux
  côtés, aucune image coupée.
- **Aucun plan réel** (décision de Sacha, § 1) : pas de carton « PLAN RÉEL À VENIR », on fabrique une image qui coupe le souffle à la place.
- Le carton de fin affiche `CASH CAR · [NOM DU COLLECTIF]` tant que Sacha n'a pas donné le nom.
- Chaque chapitre : un fichier vidéo à lui, **sans musique** (seulement les sons du jeu), aux réglages communs, de la durée exacte du script (en
  images à 60 i/s). Une transition entre deux chapitres se fait dans le fichier du chapitre suivant. Avant le chapitre complet, un essai de 10 s.
  Après le chapitre, une planche contact (une image par seconde) montrée à Sacha dans la session du chapitre ; **on attend son accord**.
- Tenir à jour le `SUIVI.md` de son propre dossier (réglages utilisés, ce qui est fait, ce qui reste, sources des chiffres) pour qu'une autre
  session puisse reprendre exactement où on en est.

## 6. Ce que Sacha doit fournir (demandé le 6/12)

- Du Xeon : le génome du champion de l'expert `d1760aa670de` (ou son rejeu de la graine 6000481), pour les chapitres 1 et 6.
- Le nom du collectif.

## 7. Le journal

| quand | quoi |
|---|---|
| 6/12 | Script posé (`SCRIPT.md`), branche `video-portfolio`, dix sessions lancées en même temps : `studio`, `charte-son`, `casting`, `ch1` à `ch7`. |
| 6/12 | Sacha : pas de plans réels, « de l'art et de la beauté » ; ffmpeg installé ; le Xeon reste injoignable (le champion de l'expert est demandé à la session du Xeon par Sacha). |
| 6/12 | Sacha : le jeu d'abord, de vraies parties filmées ; l'évolution montrée par des parties génération après génération ; les illustrations générées réduites au minimum. |
