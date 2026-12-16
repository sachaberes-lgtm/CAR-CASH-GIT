# Les bots de l'app, mis à jour par le serveur

Les joueurs qui ont installé CASH CAR depuis l'App Store reçoivent les nouvelles versions des bots **par le serveur de salles**
(`cashcar-survivant` chez Render), sans nouvelle version sur l'App Store. L'app reste la même : seul un **paquet de bots**
(du JavaScript et des données, lus par la WebView) change.

| quoi | où |
|---|---|
| la source du paquet (ce qu'on modifie) | `source/logique.js`, `source/donnees.json` |
| le paquet publié (ce que le serveur sert) | `publie/manifeste.json` + `publie/f/<sha256>` |
| l'outil qui publie et signe | `outils/multi/publier-bots-app.cjs` |
| le serveur | `serveur-multi/bots-app.cjs` : `GET /bots-app/manifeste.json`, `GET /bots-app/f/<sha256>` |
| l'app | `code/multi/bots-maj.js` (`BOTSMAJ`, `window.dbgBotsMaj()`) |
| les bancs | `serveur-multi/tests/bots-app.cjs` (serveur), `outils/multi/banc-bots-app.cjs` (le vrai jeu, édition App Store, dans Chrome) |

## Publier une nouvelle version des bots

1. Modifier `source/logique.js` et/ou `source/donnees.json` (le contrat : l'en-tête de `logique.js`).
2. `node outils/multi/publier-bots-app.cjs --numero <le suivant>` (option `--pilotes ml/paquet` : joint les pilotes ML, JS et poids).
3. `node serveur-multi/tests/bots-app.cjs` puis le banc : `node outils/multi/banc-bots-app.cjs` (sous le verrou du Mac).
4. Committer `source/` et `publie/`, puis — **sur le oui de Sacha** — pousser sur `serveur-public` : Render redéploie, et chaque app prend le paquet
   au lancement suivant, au retour dans l'app (au plus une fois par 10 min) ou dans les 30 min. ⚠ Le redéploiement coupe les courses en cours.

Le numéro doit monter à chaque fois : l'app ignore un numéro qu'elle a déjà vu ou plus bas.

## Revenir en arrière

- `--retrait` (avec un numéro neuf) : un paquet vide, signé, qui remet **les bots embarqués** partout.
- Ou republier l'ancienne source sous un numéro neuf.

## Ce que l'app vérifie (et ce qu'elle fait sinon)

Signature ECDSA P-256 (clé publique embarquée, `BOTSMAJ.CLE`) · format `bots-app-1` · contrat `1` · numéro plus haut que tout ce qu'elle a vu
· taille et SHA-256 de chaque fichier · autotest (pour chaque classe et 48 aleas : une voiture qui existe, un habit de sa table, la même réponse
deux fois ; chaque pilote rend sur sa vue étalon la réponse écrite au manifeste). Au moindre échec : les bots qu'elle a déjà (embarqués, ou le dernier
bon paquet). En jeu, une seule mauvaise réponse écarte le paquet. Jamais de changement pendant une salle.

## La clé

La clé privée est dans `~/.cashcar/bots-app/cle-privee.pem` sur le Mac de Sacha, **jamais dans le dépôt**. Sans elle on ne peut plus publier
pour les apps déjà installées : il faudrait embarquer une nouvelle clé publique (mise à jour en direct du jeu ou App Store). À sauvegarder.
