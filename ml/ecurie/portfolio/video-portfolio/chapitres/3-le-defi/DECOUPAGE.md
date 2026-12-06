# Chapitre 3 — Le défi : le découpage à l'image près

Chapitre 3 de la vidéo portfolio : **1:00 → 1:30, 1 800 images à 60 i/s** (images 0 à 1 799 de ce fichier ; image 0 = 1:00,00 du film).
Écrit le 6/12/2026 par la session `ch3`. Version 2 (après la décision de Sacha : aucun plan réel ; avant la charte commune et la carte des temps de `charte-son`).

## La grille : garage-lofi, 82 temps par minute

`garage-lofi` (`VERSION PRINCIPALE/assets/audio/music/boucles/boucles-donnees.js` : `bpm 82`, 16 mesures, 46,83 s). Un temps = 60/82 s =
**43,90 images** ; une mesure (4 temps) = 175,6 images. **30 s = 41 temps tout juste** (82 / 2) : le chapitre commence et finit sur un temps.

Le temps n°b tombe à l'image **T(b) = arrondi(b × 1800 / 41)**. Les mesures : T(0)=0, T(4)=176, T(8)=351, T(12)=527, T(16)=702, T(20)=878,
T(24)=1054, T(28)=1229, T(32)=1405, T(36)=1580, T(40)=1756, T(41)=1800. Les doubles-croches : T(b + ¼) (≈ 11 images).

**Hypothèse à confirmer par la carte des temps de `charte-son`** : la boucle est posée par le chef avec un premier temps fort à l'image 0 du
chapitre (1:00,00). Si la carte donne un autre départ (une anacrouse, un décalage du premier temps dans le fichier), toute la grille glisse
d'autant : les numéros d'image ci-dessous se recalculent depuis `partition.js` (une seule constante, `DECALAGE`).

## Les plans

| plan | images | temps | ce qu'on voit | texte à l'écran | son (pour le chef ; le fichier du chapitre n'a que les sons du jeu) |
|---|---|---|---|---|---|
| **A1** voiture seule | 0 – 350 | b0 – b8 (2 mesures, 5,85 s) | Coupe franche sur le temps fort. Une voiture seule sur la route, caméra de poursuite latérale basse et lente (travelling à la vitesse de la voiture, léger décalage vers l'avant). Elle est pleine, nette. Les **fantômes 1 à 4** apparaissent à côté et derrière elle, un par temps : T(4)=176, T(5)=220, T(6)=263, T(7)=307. Apparition en 12 images : des pixels qui s'assemblent en voiture, puis la voiture translucide (opacité 0,35, teinte cyan → violet). | **Titre pixel** « 3 · LE DÉFI », images 0 – 59 (1 s), puis il sort en 8 images de dissolution pixel. | Moteur de la voiture seule. Un petit « tic » de pixel à chaque fantôme (son du jeu à choisir avec `charte-son`). |
| **A2** les fantômes | 351 – 614 | b8 – b14 (1,5 mesure, 4,40 s) | Coupe sur la mesure. Plan drone qui s'élève lentement derrière la voiture : on découvre la route et la voiture au milieu des fantômes. **Fantômes 5 à 12**, un par croche : 351, 373, 395, 417, 439, 461, 483, 505. Ils roulent chacun leur vraie course sur la même graine (ils se doublent, l'un décolle). | « DES BOTS QU'ON NE DISTINGUE PAS D'UN JOUEUR » : entre à T(9)=395 (frappe pixel), tient, sort à T(13,5)=593. | Les moteurs des fantômes, plus bas. |
| **B1** l'échelle se bâtit | 615 – 1009 | b14 – b23 (9 temps, 6,58 s) | Coupe sur T(14)=615. Fond nuit violet profond (pas de jeu). Un **escalier de 30 barreaux en pixel**, une petite voiture sur chacun, montant de gauche à droite. Les barreaux apparaissent **un par double-croche** : barreau k à T(14 + (k−1)/4), soit 615, 626, 637 … le 30ᵉ à 933. Chaque voiture arrive en **contour néon** (le but : un bot à construire), du cyan (barreau 1) au rose (barreau 30). Caméra : serrée sur le barreau 1 (×2,2), elle recule en continu jusqu'au plan large à T(22)=966. Le chiffre du barreau s'affiche à côté du dernier posé (1 → 30). | « UN BOT PAR NIVEAU » entre à T(16)=702. | **Une note par barreau** (30 notes en gamme montante, sur les doubles-croches) ; à T(23)=1010 **silence d'une demi-mesure** avant l'impact. |
| **B2** l'expert | 1010 – 1228 | b23 – b28 (5 temps, 3,65 s) | Rien ne bouge de T(23)=1010 à T(24)=1054 (le silence ; seul le « 30 » respire). **À T(24)=1054, l'expert** : une voiture **dorée**, pleine, à part tout en haut à droite, sur un socle séparé de l'escalier par un vide. Arrivée par un éclair or (4 images), onde de pixels, puis lueur qui respire. | « · + UN EXPERT » s'ajoute à la ligne à T(24)=1054. Tout sort à T(27,75)=1218 en 10 images. | Impact grave et brillant sur le temps fort (mesure 7). |
| **C1** la ville du code | 1229 – 1404 | b28 – b32 (1 mesure, 2,93 s) | Coupe sur la mesure (sortie du noir en 8 images). **La ville du code** (décision de Sacha du 6/12 : aucun plan réel) : une tour néon par fichier du jeu (350 morceaux de `code/ORDRE.txt`), sur chaque façade le **vrai profil de ses lignes** qui s'allume, des bandes blanches qui montent (une lecture qui passe). La caméra entre au ras de l'avenue rose (la route du jeu) et vole entre les façades. | « JEU : CODÉ PAR LE COLLECTIF, ASSISTÉ PAR L'IA » entre à T(28,5)=1251. | Un souffle, la vitesse. |
| **C2** l'îlot d'or | 1405 – 1579 | b32 – b36 (1 mesure, 2,93 s) | La caméra monte et recule au-dessus de la ville : au bout de l'avenue, au-delà d'un vide, **l'îlot d'or du machine learning** (515 programmes de `ml/bot`, `ml/evolution`, `ml/ecurie`) s'allume de T(32) à T(34). L'or est la couleur de l'expert. | « MACHINE LEARNING : AVEC CLAUDE FABLE » s'ajoute sous la première ligne à T(32)=1405. | |
| **C3** le raccord | 1580 – 1799 | b36 – b41 (5 temps, 3,66 s) | La caméra continue de monter en roulant d'un quart de tour. De T(39)=1712 à la fin : **le raccord, 100 % jeu** — la ville s'éteint, le ciel passe au noir, il ne reste que l'avenue rose, devenue **une ligne de néon horizontale au milieu de l'écran** (dernière image). Elle ouvre le chapitre 4. | Les deux lignes sortent à T(39)=1712 en 10 images. | La musique passe à `apesanteur` (chapitre 4). |

Total : 351 + 264 + 395 + 219 + 176 + 175 + 220 = **1 800 images**.

## Les règles de ce découpage

- **Toutes les coupes tombent sur un temps** (T(0), T(8), T(14), T(28), T(32), T(36)) ; tous les événements graphiques aussi (temps, croche ou
  double-croche). Le titre de 1 s est posé **sur** le premier plan, pas devant : il ne crée pas de coupe hors du temps.
- **Les plans A1 et A2 se tournent sur la route 0** (constat de `casting` : sur une même graine, seule la première route est commune à toutes les
  voitures) : 10 s, bien dans les 60 à 110 s de la première route.
- **La transition depuis le chapitre 2** : coupe franche sur le premier temps de `garage-lofi`, le titre claque dessus. Le chapitre 2 finit sur un
  atterrissage où « la musique redescend » : la coupe franche marque le changement de boucle. Option si le chef la préfère : une dissolution pixel de
  8 images depuis la dernière image du chapitre 2 (demandée à `ch2`, voir `$VIDEO_LABO/demandes/ch3-pour-ch2.md`).
- Textes : Press Start 2P, palette du jeu, sur la grille de la charte commune (en attendant : marge de 96 px, lignes de base à 120 px du bas).

## L'honnêteté des images (à valider par Sacha)

- **« UN BOT PAR NIVEAU »** : aujourd'hui, à main humaine, seuls les barreaux 1 à 6 existent (`ml/ecurie/ECHELLE.md`, version 1 ; décision de Sacha
  du 6/12 : « Non, rester humain »). Le chapitre 3 montre **le défi**, pas le résultat. Les 30 voitures y sont donc dessinées **en contour** (des
  places à remplir), et seule l'expert est pleine (il existe : `d1760aa670de`). Au chapitre 6, les barreaux 1 à 6 se **remplissent** (ceux qui
  existent), le milieu reste en contour éteint. Aucun chiffre de bots réels n'est affiché au chapitre 3.
- **« DES BOTS QU'ON NE DISTINGUE PAS D'UN JOUEUR »** : c'est le but de Sacha (24/11), pas un résultat (le juge les reconnaît tous). Les fantômes
  sont de vraies courses de bots à main humaine ; la voiture seule, une course à main humaine (une partie de Sacha si elle se rejoue, sinon un bot :
  demandé à `casting`).
