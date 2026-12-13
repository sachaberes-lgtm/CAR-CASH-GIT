# La mosaïque : plusieurs courses de bots côte à côte dans une seule vidéo

Fait le 5/12/2026, à la demande de Sacha : « montre-moi les bots tout public, par exemple lance une course avec 8 bots
classiques qu'un joueur rencontrerait dans une partie s'il mourait en moyenne au palier 20 ».

## Ce que la vidéo montre, et ce qu'elle ne montre pas

- **Le jeu n'a pas de course à plusieurs voitures.** CASH CAR se joue seul ; un matchmaking montrerait des « fantômes »
  (des courses enregistrées). La vidéo est donc une **mosaïque** : 8 films côte à côte (4 × 2), chaque bot seul sur sa
  propre course (sa graine à lui), partis en même temps, avec sous chaque film le palier atteint, les pièces et le rang.
- **Ce ne sont pas des courses ordinaires.** Aucun bot à temps de réaction humain ne « tient » le palier 20. Les courses
  choisies sont les meilleures (sur 48 chacun) de quatre bots dont la course ordinaire finit entre le palier 6 et le
  palier 9 (flèche tenue : médiane 9, moyenne 10,8 ; sans suivi : médiane 7 ; le témoin : médiane 6 ; le champion du Ryzen :
  médiane 7). Le titre, le sous-titre et le pied du classement le disent dans la vidéo.
- Toutes ont utilisé la seconde chance. Le palier affiché est le **plus haut palier atteint** (le sommet des pièces),
  comme dans `ml/ecurie/echelle.js`.
- Les courses qui composent la vidéo sont dans la liste (`huit-palier-20.json`) ; la plupart viennent du même bot
  (« flèche tenue », `main-decomposee/pilotes/sans-coups.js`) et presque toutes du même cerveau (c0025).

## La chaîne (quatre commandes, depuis la racine du dépôt)

Le labo est un dossier **hors du dépôt** (les films pèsent 150 à 250 Mo chacun) ; rien ne s'écrit dans `ml/labo`.

| étape | commande | ce qu'elle fait |
|---|---|---|
| 1 | `node ml/ecurie/portfolio/outils/video-mosaique/jouer.js <liste.json> <labo>` | rejoue chaque course (main humaine, ou `--robot 3,2`) et la garde comme rejeu ; compare le palier et la durée à la course déjà gardée (`garde`) |
| 2 | `node …/filmer.js <liste.json> <labo>` | filme chaque rejeu dans la salle de projection (`ml/labo/projection.js`), **sans écran**, un navigateur sans fenêtre et un profil neuf par film ; ne garde que les films exacts |
| 3 | `node …/faire-mosaique.js <liste.json> <labo> <dossier>` | prépare les chiffres image par image (palier, pièces, rang, mort, écrans de seconde chance) ; refuse une course dont le film n'est pas exact |
| 4 | `node …/assembler.js <dossier> <labo>` | assemble la vidéo sans écran : `<nom>.mp4` (1920 × 720) et `<nom>-leger.mp4` (1280 × 480, pour l'envoi) |

`mosaique.html` est la page qui dessine et encode (8 lecteurs de films, 8 décodeurs, deux encodeurs H.264, un MP4 écrit
à la main) ; `serveur.js` la sert, avec les films, sur 127.0.0.1 seulement ; `navigateur.js` lance et ferme le navigateur
sans fenêtre. Options utiles de l'étape 4 : `--essai 300` (300 images seulement, pour voir), `--coupeLeger <secondes>`
(coupe le fichier léger en parties), `--debit`, `--debitLeger`.

## La règle des films

Un film n'est gardé que s'il est **la même course que sans écran, à chaque décision** : `exact === true`, écart 0 m,
autant de décisions des deux côtés, aucune image coupée. « Écart 0 m » seul ne suffit pas (voir le piège 1).
Jamais de son. Un tournage à la fois.

## Les pièges mesurés le 5/12/2026

1. **La sauvegarde du jeu reste dans le navigateur d'un film à l'autre** (`localStorage`, clé `cashcarSave`, par origine).
   Après la longue course de l'expert (record à 12 millions), deux films suivants différaient de la course sans écran
   (63,3 m et 85,2 m), de la même façon à chaque essai ; un autre, à « écart 0 m », mourait 3,6 s plus tôt. Même une
   projection de 10 s change la sauvegarde (le compteur d'argent diffère dès 4,2 s). Remède : un profil neuf par film,
   et la sauvegarde vidée juste avant le tournage ; contrôle strict (`exact`).
2. **À froid, la course part avant que le jeu tourne.** Dans un profil neuf rien n'est en cache ; la page attend 2,5 s,
   ce qui ne suffit pas : « différente à partir de 0,1 s » (1 783 m d'écart). Remède : une projection de 10 s d'abord
   (la chauffe), et un second tournage pour ce cas-là seulement.
3. **Le volet caché ou la session Windows déconnectée arrête l'encodeur.** Dans le navigateur de l'application, un film
   s'est figé à 96 % quand la session à distance s'est déconnectée. Remède : un navigateur du PC sans fenêtre
   (`--headless=new`), qui ne dépend ni du volet ni de l'écran (la carte graphique sert quand même).
4. **Edge se relance lui-même au démarrage** : le processus lancé sort aussitôt, le vrai navigateur porte un autre
   numéro. Le tuer « par son numéro » ne ferme rien : trois navigateurs sans fenêtre sont restés ouverts deux heures.
   Ils gardaient le port de mise au point ; les navigateurs suivants s'y mettaient aussi, sans erreur, et les ordres
   partaient chez l'ancien pendant que le nouveau tournait en même temps. Remède (`navigateur.js`) : on ferme par le
   dossier du profil, et chaque lancement demande un port libre au système.
5. **Huit films à lire à la fois** : un navigateur n'ouvre que 6 connexions par serveur ; les films sont donc lus par
   tranches de 4 Mo (requêtes `Range`), pas en 8 flux ouverts.

## Les courses qui ne se filment pas

Avec une sauvegarde vierge, ces courses ne sont pas les mêmes dans le navigateur et dans le simulateur. Ce sont de
vraies différences entre les deux, pas des pannes de tournage ; elles sont écartées, pas corrigées (le jeu ne change pas).

| course | ce qui se passe |
|---|---|
| sans suivi, graine 6001147 (palier 19) | dans le navigateur la voiture meurt en plein vol à 358,5 s ; sans écran la course continue |
| flèche tenue, graine 6001702 (palier 21) | différente à partir de 77,7 s (2 920 décisions sans écran, 2 884 dans le navigateur), deux fois de suite |
| le témoin, graine 6000999 (palier 17) | différente à partir de 193,8 s (3 492 décisions contre 3 525), deux fois de suite, la seconde le 6/12 avec l'outil corrigé |

Trois courses sur treize essayées : à garder en tête pour toute mesure faite au simulateur sur de longues courses.
La cause n'est pas cherchée ici.

Deux courses de rechange restent : flèche tenue 6001295 (palier 18), filmée et exacte le 6/12 avec l'outil corrigé
(elle n'est pas dans la vidéo, déjà assemblée), et champion du Ryzen 6000777 (palier 16), pas refilmée après un
départ à froid (piège 2).

## La vidéo du 5/12/2026

Huit films exacts, paliers 22, 20, 19, 18, 18, 17, 16, 16 (moyenne 18,25) : six courses de « flèche tenue », une du
champion du Ryzen, une de « sans suivi de ligne ». Les MP4 sont chez Sacha, hors du dépôt (dossier des vidéos du jeu) :
`huit-courses-de-bots.mp4` et `huit-courses-de-bots-leger.mp4`.
