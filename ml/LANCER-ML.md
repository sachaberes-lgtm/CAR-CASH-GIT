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

La première fois, pour lui dire où est la pépinière de la mine (il s'en souvient ensuite) :

```
ml\usine.cmd expert --etat ml\ecurie\expert\etat-xeon-mine --config ml\ecurie\expert\config-mine.json --n 3
```

Les fois suivantes : `ml\usine.cmd expert`.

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
3. **Elle secoue une sélection qui stagne** : après 10 générations sans sacre (expert) ou 30 (tout public), quelques générations avec plus
   d'immigrés et des mutations plus fortes ; pour l'expert, d'anciens champions reviennent. Le tableau donne la diversité de la population
   avant et après, et dit si un sacre a suivi.
4. **Elle vérifie l'instrument** : `ml/bot/verifier.js` passe une fois par version du jeu et du bot avant toute promotion. Un seul de ses
   contrôles ne bloque pas : le budget de temps des yeux (« trop cher par vue »), qui dépend de la charge du PC et pas du bot.

Pour que le paquet parte sur GitHub après chaque promotion : ajouter `--envoyer` une fois (`ml\usine.cmd public --envoyer`). À la main :
`ml\usine.cmd envoyer`. Il ne pousse jamais sur `main`.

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
| `ml\usine.cmd mesurer expert` | fait jouer au titulaire le premier lot du coffre et ajoute le chiffre à sa fiche |
| `ml\usine.cmd envoyer` | range `ml/paquet/` dans git et le pousse sur la branche de ce dossier (jamais `main`) |
| `node ml\usine\essai.js chaine` | l'essai de bout en bout dans un bac à part (une heure) ; `duel` : le banc sur de vrais pilotes |

Ce qui a été essayé et mesuré avant de te le donner (10/12, sur le Xeon) : `ml/ecurie/PASSATION.md`, § 0.

Les réglages (seuils du duel, plateaux, graines réservées) sont dans `ml/usine/usine.json`. L'état de l'usine sur ce PC est dans
`ml/usine/etat/` (jamais dans git). Le contrat de `ml/paquet/` pour le jeu : `ml/paquet/LISEZ-MOI.md`.
