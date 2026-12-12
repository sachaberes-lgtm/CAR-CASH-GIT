# Lancer le machine learning — l'antisèche

Tout passe par **une seule commande**, `ml\usine.cmd`, à taper dans une fenêtre de commande ouverte dans le dossier du dépôt
(barre d'adresse de l'Explorateur, taper `cmd`, Entrée).

| Je veux | Je tape |
|---|---|
| lancer ou reprendre l'entraînement de l'expert | `ml\usine.cmd expert` |
| lancer ou reprendre l'entraînement des bots tout public | `ml\usine.cmd public` |
| voir où tout en est | `ml\usine.cmd tableau` (ou double-clic sur `usine.cmd`) |
| arrêter proprement | `ml\usine.cmd arreter` (une seule filière : `ml\usine.cmd arreter expert`) |

Laisse la fenêtre de `expert` ou `public` ouverte : elle n'affiche presque rien, c'est normal. Rien n'est jamais perdu : après un arrêt, une
coupure de courant ou un redémarrage, la même commande reprend où on en était. Lancée deux fois, la seconde ne fait rien.

## Sur le Xeon (4 cœurs) : l'expert

**Depuis le 12/12, l'expert s'entraîne sur toutes les maps, sous l'usine** (sélection générale : `ml\ecurie\expert\etat`, `config.json`).
Pour le lancer ou le reprendre : `ml\usine.cmd expert`. Le Xeon fait jouer **6 épreuves à la fois** (mesuré le 12/12 : +33 % d'épreuves par
heure par rapport à 3 ; les résultats sont les mêmes au mètre près). Pour changer ce nombre : `ml\usine.cmd expert --n 6` (il s'en souvient).

La pépinière de la mine (grotte seule) est à l'arrêt, gardée entière dans `ml\ecurie\expert\etat-xeon-mine`. Pour y revenir :
`ml\usine.cmd arreter expert`, puis `ml\usine.cmd expert --etat ml\ecurie\expert\etat-xeon-mine --config ml\ecurie\expert\config-mine.json`.

**La boucle de sélection a changé le 12/12** (sacre « au dossier », vétérans, 20 pilotes et 8 naissances par génération) : deux fois plus de
progrès à calcul égal au banc d'essai, quatre fois moins de faux champions. Les chiffres et les limites : `ml/ecurie/expert/LISEZ-MOI.md`,
« Le rythme de la sélection ». Tout est dans `ml/ecurie/expert/config.json` ; une usine en marche prend les changements de ce fichier et de
`expert.js` à la génération suivante, sans arrêt.

## Sur le Ryzen : les bots tout public (et l'expert si tu veux)

Dans le dossier de la sélection (`CASH-CAR-evolution`), une seule fois pour passer à l'usine :

```
ml\evolution\arreter.cmd
git fetch origin
git merge --no-edit origin/bots-ecurie
schtasks /delete /tn CashCarEvolution /f
schtasks /delete /tn CashCarEvolution-relance /f
ml\usine.cmd public
```

- Les deux `schtasks /delete` retirent l'ancien lancement automatique (la sauvegarde de chaque heure, `CashCarEvolution-traces`, reste).
- `ml\usine.cmd public` reprend la sélection où elle en était (génération 301 le 10/12), avec le même nombre de courses à la fois qu'avant.
- L'expert en plus, sur toutes les maps : `ml\usine.cmd expert --n 5` dans une seconde fenêtre, et relancer le tout public avec
  `ml\usine.cmd public --n 5` pour partager le processeur.

## Pour que ça reparte tout seul après un redémarrage du PC

```
ml\usine.cmd tache expert
ml\usine.cmd tache public
```

(Une ligne par filière qui tourne sur ce PC. Pour l'enlever : `ml\usine.cmd tache expert --retirer`.) Après un `arreter`, rien ne repart
tout seul : il faut relancer à la main.

## Ce que l'usine fait toute seule

1. **Elle fait tourner la sélection** par cycles (1 génération pour l'expert, 5 pour le tout public). Une erreur : elle relance 5 minutes plus
   tard, 20 fois de suite au plus.
2. **Elle garde `ml/paquet/`**, le dossier que le jeu lit. Quand la sélection sacre un champion, il affronte le titulaire du paquet sur des
   graines réservées, les mêmes pour les deux. Il ne le remplace que s'il gagne nettement (environ une chance sur 50 que ce soit du hasard,
   et au moins 5 % de morts en moins pour l'expert, un demi-palier de plus pour le tout public). Gagné ou perdu, c'est écrit dans
   `ml/paquet/historique/journal.jsonl`, et l'ancienne fiche est gardée. Un duel de l'expert, c'est 64 épreuves par regard et 4 regards
   au plus : plusieurs heures pendant lesquelles la sélection attend. Un sacre est rare (4 en 56 générations sur le Xeon).
3. **Elle sort une sélection de son plateau, en trois crans** (11/12). Après 10 générations sans sacre (expert) ou 30 (tout public), un
   *épisode* de 3 générations (5 pour le tout public) s'ouvre. S'il n'y a toujours pas de sacre, un nouvel épisode s'ouvre 5 générations
   plus tard (15 pour le tout public), un cran plus haut :
   - **cran 1, la mutation adaptative** : les naissances font de plus grands pas (1,5 fois plus de gènes changés, 1,5 fois plus loin).
     Si ces nouveau-nés passent leur premier renvoi à peu près aussi souvent que d'habitude, le pas grandit encore à l'épisode suivant
     (jusqu'à 3 fois) ; s'ils sont renvoyés en masse, il rapetisse ;
   - **cran 2, l'injection de diversité** (expert) : en plus, des pilotes venus d'ailleurs entrent dans la population : deux anciens
     champions, le « centre de l'élite » (la moyenne des meilleurs pilotes), deux explorateurs (le champion poussé loin) et un migrant
     (le génome du tout public du paquet, avec les réglages d'expert du champion) ;
   - **cran 3, le redémarrage partiel** : en plus, pendant une génération, la moitié la moins bien notée de la population est renvoyée
     et remplacée. Le champion et les mieux notés restent.

   Un sacre remet tout à zéro. Aucune note n'est remise à zéro par un épisode et le champion ne quitte jamais la population. Le tableau
   dit le cran, le pas, la diversité avant et après chaque épisode, et ce que sont devenus les nouveau-nés et les pilotes injectés.
4. **Elle vérifie l'instrument** : `ml/bot/verifier.js` passe une fois par version du jeu et du bot avant toute promotion. Un seul de ses
   contrôles ne bloque pas : le budget de temps des yeux (« trop cher par vue »), qui dépend de la charge du PC et pas du bot.

Pour que le paquet parte sur GitHub après chaque promotion : ajouter `--envoyer` une fois (`ml\usine.cmd public --envoyer`). À la main :
`ml\usine.cmd envoyer`. Il ne pousse jamais sur `main`.

## Des bots au niveau du joueur (12/12)

Le jeu ne choisit pas ses bots au hasard : `ml/paquet/echelle/echelle.json` les range du plus faible au plus fort (chaque barreau est mesuré
sur les mêmes 32 courses), et `ml/paquet/choisir.js` rend les bots à mettre face à un joueur d'après les paliers qu'il atteint. Mode d'emploi
pour le jeu : `ml/paquet/LISEZ-MOI.md`, « Des bots au niveau du joueur ».

- `ml\usine.cmd echelle` : voir l'échelle.
- **Quand un bot du paquet est remplacé par un meilleur** (une promotion), le jeu n'a rien à changer : les barreaux `tout-public`, `avance`
  et `expert` suivent le titulaire. Il reste à remesurer : `ml\usine.cmd echelle mesurer` (10 à 60 min par barreau qui a changé ; à lancer
  quand la sélection est à l'arrêt ou en acceptant qu'elle ralentisse), puis `ml\usine.cmd envoyer`.
- Le barreau `expert` (main de robot) n'est joué en course naturelle qu'avec `ml\usine.cmd echelle mesurer --avec-robot` (jusqu'à 3 h).

## Si le tableau dit…

| Le tableau dit | Quoi faire |
|---|---|
| `EN MARCHE` | Rien. |
| `A L'ARRET (voulu)` | `ml\usine.cmd expert` (ou `public`) pour reprendre. |
| `ARRETEE SANS PREVENIR` | Le PC a redémarré ou la fenêtre a été fermée. Relancer la même commande. |
| `la selection tourne HORS de l'usine` | Un ancien lanceur la fait tourner. `ml\usine.cmd arreter`, puis relancer par l'usine. |
| `BLOQUEE : … nouvelle epoque` | Le jeu ou un fichier du bot a changé (une fusion). Si c'est voulu : `ml\usine.cmd expert --nouvelle-epoque`. Les épreuves seront rejouées, la population est gardée. |
| `ARRETEE SUR UN PROBLEME` | Donner à Claude la fin de `ml\usine\etat\<filiere>\usine.log`. |
| `LE CONTRAT … NE TIENT PAS` | Aucune promotion ne se fera. Donner à Claude `ml\usine\etat\contrat-sortie.log`. |

## Les autres commandes

| Commande | Rôle |
|---|---|
| `ml\usine.cmd verifier` | contrôle `ml/paquet/` (avec `--contrat` : joue aussi `ml/bot/verifier.js`, une dizaine de minutes) |
| `ml\usine.cmd promouvoir expert` | refait tout de suite l'examen du champion contre le paquet |
| `ml\usine.cmd promouvoir expert --candidat fichier.json` | présente au même duel un pilote choisi à la main (un génome, ou un fichier de `champions\`) |
| `ml\usine.cmd plateau expert` | le diagnostic chiffré d'une sélection qui stagne, sans rien jouer (voir plus bas) |
| `ml\usine.cmd mesurer expert` | fait jouer au titulaire le premier lot du coffre et ajoute le chiffre à sa fiche |
| `ml\usine.cmd envoyer` | range `ml/paquet/` dans git et le pousse sur la branche de ce dossier (jamais `main`) |
| `node ml\usine\essai.js chaine` | l'essai de bout en bout dans un bac à part (une heure) ; `duel` : le banc sur de vrais pilotes ; `plateau` : les trois crans dans le vrai jeu |
| `node ml\usine\tests\plateau.test.js` | les contrôles de la stratégie anti-plateau, sans course (quelques secondes) |
| `ml\usine.cmd echelle` | l'échelle des niveaux de bots que le jeu lit pour s'adapter au joueur ; `echelle mesurer` remesure ce qui a changé ; `echelle verifier` |
| `node ml\ecurie\expert\banc-selection.js` | le banc d'essai de la sélection : la vraie boucle sur une épreuve simulée, pour comparer deux réglages de la boucle en quelques minutes |
| `node ml\ecurie\expert\puissance-sacre.js` | ce que la règle du sacre peut voir, par tirage (fausses alertes, vrais progrès manqués, coût) |
| `node ml\ecurie\expert\tests\selection.test.js` | les contrôles de la boucle de sélection (sacre au dossier, vétérans, reprise), sans course |
| `node ml\usine\tests\echelle.test.js` | les contrôles du choix des bots selon le niveau du joueur, sans course |

Ce qui a été essayé et mesuré avant de te le donner (10/12, sur le Xeon) : `ml/ecurie/PASSATION.md`, § 0.

Les réglages (seuils du duel, plateaux, graines réservées) sont dans `ml/usine/usine.json`. L'état de l'usine sur ce PC est dans
`ml/usine/etat/` (jamais dans git). Le contrat de `ml/paquet/` pour le jeu : `ml/paquet/LISEZ-MOI.md`.
