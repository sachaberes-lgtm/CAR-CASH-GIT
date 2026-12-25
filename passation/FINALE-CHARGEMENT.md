# Finale ordinateur : le chargement (25/12/2026)

Branche `claude/chargement-fluide-421402`, partie de `adea2ec77`. Tout son code est déjà dans `finale-ordinateur` (`7a88e58fa`, aucun conflit) : il ne reste que ce compte rendu à reprendre.

## Avant / après
Copie publiée, connexion simulée de 20 Mbit/s, carte AMD, passages avant et après mélangés dans le temps. Valeur du milieu, puis la plus petite et la plus grande.

**Première visite**

| | avant (3 passages) | après (4 passages) |
|---|---|---|
| téléchargé avant le menu | 6,4 Mo | 6,4 Mo |
| premier écran | 2,2 s (2,2 à 2,7) | 2,2 s (0,9 à 2,6) |
| départ du film | 20,6 s (20,5 à 20,7) | 15,1 s (14,3 à 17,2) |
| **menu jouable** | **36,8 s** (33,8 à 36,8) | **28,5 s** (26,9 à 29,6) |
| de JOUER à la course | 3,7 s (2,3 à 14,5) | 3,0 s (2,5 à 4,0) |
| plus long blocage avant le menu | 2,1 s (2,0 à 2,7) | 1,5 s (1,4 à 1,9) |
| blocages avant le menu, en tout | 10,6 s (10,3 à 11,7) | 5,7 s (5,1 à 6,2) |
| images figées plus de 40 ms pendant le film | 61 (56 à 71) | 14 (13 à 16) |

**Visites suivantes**

| | avant (2 passages) | après (4 passages) |
|---|---|---|
| départ du film | 13,5 s (12,5 à 14,5) | 14,4 s (11,9 à 17,4) |
| **menu jouable** | **31,8 s** (28,4 à 35,2) | **27,1 s** (24,1 à 29,1) |
| plus long blocage avant le menu | 3,1 s (0,6 à 5,6) | 1,2 s (0,8 à 3,9) |
| images figées plus de 40 ms pendant le film | 34 (33 à 34) | 12 (8 à 16) |

Zéro erreur dans tous les passages. À la première visite, tous les menus « après » arrivent avant tous les menus « avant ». Aux visites suivantes, les valeurs se chevauchent : le gain y est probable, pas prouvé. Le film et l'appui sur la boule comptent pour 12 s au moins dans ces temps.

Parmi les « après », seul le dernier passage de chaque tableau vient de la version finale exacte. Les autres avaient encore `tenufilm` (retiré depuis), et deux visites suivantes avaient l'attente de la carte coupée et le chemin « cache chaud » forcé (`?sans=froid,cartelibre`).

## Ce qui ralentissait, et ce qui a changé
Ordinateur seulement ; le téléphone et l'app gardent leur code d'avant. Mêmes étapes, même image : seuls le moment du travail et celui qui le fait changent. Chaque changement se coupe avec `?sans=<nom>`.

| ce qui ralentissait | ce qui a changé | preuve | interrupteur |
|---|---|---|---|
| Chrome peignait les textures du jeu sur la carte graphique, déjà prise par les programmes du jeu : le film attendait son plafond de 20 s | jusqu'au menu, le processeur les peint | le film part à 15 s (14 à 19 s) au lieu de 20,6 s | `toiles2d` |
| tout attendait le ciel complet, un programme de 24 s que ni le menu ni le départ ne dessinent | il se prépare à côté, personne ne l'attend | premiers programmes prêts à 13 s au lieu de 33 à 39 s | `cielapres` |
| demander à la carte si un programme est prêt bloquait le jeu tant qu'elle avait du retard | à la première visite seulement, on attend qu'elle ait rattrapé son retard, en calculant autre chose | plus long blocage 1,5 à 1,6 s au lieu de 3,3 à 5,7 s (2 paires) | `cartelibre` |
| les planètes étaient peintes par la carte, puis relues | peintes par le processeur | plus long bloc 0,14 s au lieu de 2,7 à 3,3 s | `toilescpu` |
| l'état de tous les programmes était redemandé à chaque étape | un programme prêt n'est plus redemandé | 2,2 s au menu et 1,3 s avant le film en moins (PC chargé) | `dejalie` |
| le petit moteur 3D de l'écran de fin se préparait à l'ouverture du menu | il attend que le menu soit calme, 12 s au plus | quatre gels de 310 à 460 ms en moins | `vifcalme` |
| les reflets du menu, cachés sous le film, faisaient repeindre la page à chaque image | en pause sous le film, ils repartent à l'ouverture | environ 20 ms de carte graphique par image | `voilefige` |
| le premier son attendait que Chrome démarre son service audio | ce service est réveillé avant le film | le premier son bloque 2 à 18 ms au lieu de 146 à 244 ms | `sonreveil` |
| JOUER tapé avant la fin de la préparation : le voile blanc attendait, une étape par image | sous le voile, le jeu ne dessine plus, il prépare la course | processeur 4 fois plus lent : course à 25,6 s au lieu de 30,1 s (1 paire). Un PC ordinaire n'y passe pas | `departplein` |

Le code est dans `code/moteur/charge-ordi.js`, `code/rendu/ciel2.js` (ciel) et `code/page/debut-corps.html` (toiles). `dbgChargeOrdi()` (version source) dit ce que chacun a fait. Tout couper d'un coup : `?sans=toiles2d,cielapres,cartelibre,toilescpu,dejalie,vifcalme,voilefige,sonreveil,departplein`.

## Deux pannes que j'avais créées, corrigées
**Le garage figé 25 s.** Le ciel complet pouvait être refait d'un bloc à son premier dessin dans le garage : **25 s de jeu figé**, mesurés en forçant le cas (`?cielretard=52`). three.js garde bien le programme, mais seulement après un premier dessin ; si la vraie scène le dessinait d'abord, sa clé changeait (elle contient le nombre de lumières) et tout était recompilé. Il se dessine maintenant une fois hors écran dès qu'il est prêt. Même cas forcé après correction : plus aucun blocage de ce genre.

**Les visites suivantes retardées.** L'attente de la carte (`cartelibre`) servait aussi quand la carte avait déjà les programmes en mémoire : film à 17,7 et 20,5 s avec, 13,5 et 17,4 s sans. Elle ne sert plus qu'à la première visite.

## Retiré, faute de gain mesuré
- `pompe` (enchaîner les étapes sans attendre l'image) : menu à 28,4 s avec, 28,6 s sans.
- `tenufilm` (finir la préparation à la fin du film) : les deux fois où il a servi, un trou de 1,2 et 1,5 s pendant le film.
- Lancer le ciel complet dès le début : film retardé de 2,6 s, menu pas plus fluide. Essayé seulement, jamais dans le code.

## Contrôlé
- **Ordinateur** (version source, 4 h 12) : menu, garage, boutique, missions, inventaire, achat, réglages, une course, deux portails vers le canyon. Aucune erreur JavaScript, aucun fichier manquant, aucune erreur WebGL, aucun message d'erreur. Plus long blocage après le menu : 0,8 s, à l'ouverture de la boutique et de l'achat. Après cela, une seule retouche (la carte, à la première visite seulement), revérifiée par une première visite jusqu'à la course et une visite suivante.
- **Téléphone** (`?tel=1`) : mêmes écrans et une course à 4 h 22, aucune erreur, tous les changements éteints. Même image qu'avant : les réglages sont identiques au pixel près ; missions, inventaire et achat diffèrent moins entre avant et après qu'entre deux passages de la même version ; le menu et le garage bougent tout le temps, donc ne se comparent pas ainsi. Seul `CY.gab` change aussi au téléphone.
- `node code/assembler.cjs --verifier` et `sh vercel-build.sh`, toutes gardes actives : réussis à 4 h 22 sur `ff2385572`, le dernier commit qui change le code.
- Tous les essais étaient muets.

## Pas contrôlé
- À l'œil sur un vrai écran, et le son à l'oreille : tous les essais étaient muets et sans fenêtre.
- Sur un PC libre. Celui-ci était occupé à 100 % par d'autres programmes : d'un passage à l'autre, les temps varient beaucoup. Les cinq premières secondes du menu surtout : de 0,2 à 4,8 s d'images figées, avant comme après. **Je ne prouve donc aucun gain de fluidité au menu.**
- Chaque gain du tableau ci-dessus a été mesuré séparément pendant le travail, pas refait un par un sur la version finale. Seul l'ensemble l'a été.
- Sur un autre PC, une autre carte graphique, Firefox, Safari ou un Mac.
- Sur un vrai téléphone, ni dans l'app iOS (seulement `?tel=1` dans Chrome).
- Le ciel complet est prêt 36 à 42 s après le clic. Avant cela, un changement de ciel dans l'atelier est une coupe nette au lieu d'un fondu. Aucun essai ne l'a rencontré, sauf en le forçant.

## Laissé tel quel
- Les téléchargements : 6,4 Mo avant le menu à la première visite, 0,4 Mo au plus ensuite. Le jeu part déjà en premier, il n'y a rien à y gagner. `sw.js`, `vercel.json` et les scripts `outils/publie-*` ne sont pas modifiés.
- La durée du film (12 s au moins) : c'est un choix artistique.
- Pas de barre de chargement sur l'ordinateur : c'est le serpent, voulu par Sacha. Son mouvement ne dépend pas du travail du jeu.

## Tes questions
- `CY.gab` n'était pas échangé dans `code/moteur/piste-prebati.js` : c'était bien un oubli. Le gabarit du canyon bâti d'avance se retrouvait dans la carte en cours. Je n'ai trouvé aucun effet visible, parce que seul le dernier gabarit écrit est relu, et c'est le bon. Il est échangé comme les autres champs ; deux vrais passages de portail vers le canyon fonctionnent.
- Les gabarits de la jade sous le voile du départ : taillés seulement si la course y va. `prebDepCible()` rend `null` une fois le tirage fait, donc je regarde d'abord ce tirage (`ordiVersJade`).
- Le premier dessin du ciel complet abandonné si une course commence : corrigé par la même retouche que la panne ci-dessus.

## Pour les autres sessions (fichiers que je n'ai pas touchés)
- Deux blocages restent au départ d'une course, sous le voile : la toile change de taille et attend la carte. `vhdBascule` (`code/rendu/nettete-qualite.js`, 330 ms) et `loupeToile` (`code/rendu/loupe-caisse.js`, 280 ms).
- La première ouverture de la boutique bloque 1 à 1,3 s.
- Le reflet des titres (`lgShine`, `code/css/socle-2-menu.css`) fait repeindre la page à chaque image tant que le menu est ouvert. Un reflet déplacé par `transform` ne coûterait presque rien.
- Écran des réglages : sur mes photos, des lettres sont à moitié dessinées ou absentes (RETOUR, LANGUE, FIGURES), avant comme après mon travail. C'est peut-être l'animation d'arrivée du texte, surprise par la photo. À regarder sur un vrai écran.

## Fichiers modifiés hors de ma liste (une à trois lignes chacun, sauf ciel2.js)
`code/rendu/ciel2.js`, `code/moteur/boucle-1.js`, `code/moteur/desktop-banc.js`, `code/interface/vignette-moteur.js`, `code/interface/chute-libre.js`, `code/interface/garage-rendu.js`, `code/ORDRE.txt`. Nouveau : `code/moteur/charge-ordi.js`.

## Les bancs (`outils/banc-demarrage/`)
- `ab-ordi.cjs` : avant/après en alternance. `node outils/banc-demarrage/ab-ordi.cjs --a <copie avant> --b <copie après> --sortie <dossier> --n 2 [--visite suivante] [--cpu 4]`
- `verif-ordi.cjs` : ouvre chaque écran dans la vraie page de l'ordinateur ou du téléphone (`--tel 1`), une photo, les erreurs et le plus long blocage par écran.
- `ordi.cjs` : un parcours complet, mesuré. `qui-peint.cjs` : ce que la page repeint sous le film. `son-veille.cjs` : le réveil du son. `tour.cjs` : une place de navigateur et le verrou commun.
- ⚠ Ce PC a deux cartes graphiques. Écran éteint, Chrome prend l'Intel, et le jeu passe en version allégée. Pour mesurer la version pleine : `CHROME_OPTIONS='--use-adapter-luid=0,39541'` (l'AMD ; ce numéro change au redémarrage du PC).
