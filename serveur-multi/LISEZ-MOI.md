# Le serveur du mode SURVIVANT (multijoueur)

Un petit programme Node (une seule dépendance : `ws`). Il tient les salles, relaie les positions 15 fois par seconde,
arbitre (départ commun, morts, classement, chocs) et fait rouler les bots. Il ne calcule aucune physique : chaque joueur
conduit sa propre voiture. Il sert aussi le jeu lui-même, donc **une seule adresse** suffit pour jouer.

## Jouer sur ce PC

Double-clic sur `LANCER-SERVEUR.cmd` (ou `node serveur-multi/serveur.cjs`), puis ouvrir http://localhost:8787
JOUER → SURVIVANT → créer une salle → ajouter des bots → LANCER. Sur ordinateur, tenir ↑ pour accélérer.
Deux onglets du même navigateur ne peuvent pas jouer ensemble (le jeu n'accepte qu'un onglet actif) : prendre deux
navigateurs, ou un téléphone.

## Jouer à plusieurs par Internet (répétition)

1. `LANCER-SERVEUR.cmd` (laisser la fenêtre ouverte).
2. `LANCER-TUNNEL.cmd` : il affiche une adresse `https://….trycloudflare.com`. C'est l'adresse du jeu pour tout le monde
   (ordinateur, téléphone en 4G). Aucun compte. Il faut `cloudflared` : `winget install --id Cloudflare.cloudflared`.
3. Limites du tunnel rapide : l'adresse **change à chaque lancement** et Cloudflare ne le garantit pas (prévu pour les essais).

## Pour le lancement public (à décider)

- Le jeu reste publié sur Vercel (rapide, en cache sur les téléphones) et **seul le serveur de salles** passe par une adresse
  fixe : un tunnel Cloudflare nommé (compte + nom de domaine) ou un petit hébergeur Node. Cette adresse se met dans
  `MULTI.ADRESSE` (`code/multi/multi-coeur.js`) ; `?serveur=wss://…` la remplace pour un essai.
- Ce PC doit alors rester allumé, et il partage son processeur avec les simulations. Le serveur est léger (mesuré : 0,5 s de
  processeur pour 22 s de course à 8), mais une coupure de courant ou d'Internet arrête toutes les parties.

## Réglages (variables d'environnement)

| Variable | Effet |
|---|---|
| `PORT` | le port (8787) |
| `CHOCS=1` | allume les chocs entre voitures pour toutes les salles (coupés par défaut) |
| `BOTS` | le dossier des courses de bots (`serveur-multi/bots`, voir son LISEZ-MOI) |
| `JEU` | le dossier du jeu servi (`VERSION PRINCIPALE`) |
| `ORIGINES` | les sites autorisés à se connecter, séparés par des virgules (vide : tous) |

Le reste (8 voitures par salle, reprise de 15 s après une coupure, course tranchée à 5 min…) est dans `REGLAGES`,
en tête de `serveur.cjs`. `http://localhost:8787/sante` dit si le serveur tourne et combien de salles sont ouvertes.

## Les tests (chacun imprime ses mesures et sort avec 0 si tout est vert)

```
node tests/charge.cjs --duree 20     8 faux clients : salles, coupures, reprise, cadence et latence du relais
node tests/clients-reels.cjs         4 vrais jeux sans écran : même piste pour tous, écart affiché ↔ vrai
node tests/bots-traces.cjs           1 vrai jeu + des bots rejoués : sur la route, morts à l'heure, classement
node tests/chocs.cjs                 l'arbitrage des chocs (faux clients)
node tests/chocs-reels.cjs           2 vrais jeux qui se touchent
```
