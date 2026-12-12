# Le serveur du mode SURVIVANT (multijoueur)

Un petit programme Node (une seule dépendance : `ws`). Il tient les salles, relaie les positions 15 fois par seconde,
arbitre (départ commun, morts, classement, chocs) et fait rouler les bots. Il ne calcule aucune physique : chaque joueur
conduit sa propre voiture. Il sert aussi le jeu lui-même, donc **une seule adresse** suffit pour jouer.

## Jouer sur ce PC

Double-clic sur `LANCER-SERVEUR.cmd` (ou `node serveur-multi/serveur.cjs`), puis ouvrir http://localhost:8787
JOUER → SURVIVANT → créer une salle → ajouter des bots → LANCER. Sur ordinateur, tenir ↑ pour accélérer.
Deux onglets du même navigateur ne peuvent pas jouer ensemble (le jeu n'accepte qu'un onglet actif) : prendre deux
navigateurs, ou un téléphone.

## La page d'essai (12/12) : un bouton par palier
Double-clic sur `LANCER-ESSAI.cmd` : le serveur démarre s'il ne tourne pas et http://localhost:8787/essai s'ouvre.
- Un bouton **PALIER N** par palier qui a des bots enregistrés. Il ouvre le jeu ; un clic sur l'intro, puis tout se fait seul : salle, 7 bots, course.
- Derrière le bouton : `/?dev=1&lecon=non&plaque=0&essai=1&palier=N&carte=nuages&bots=7`. `?palier=` et `?carte=` marchent aussi sans `essai` (parcours à la main).
- `/routes` rend la liste des routes de bots (JSON) ; le dossier `bots/` y est relu à chaque visite.

### Le palier de la salle
L'hôte lance avec un palier de départ (1 à 30, 1 par défaut). Le serveur le donne à tous dans `depart` ; chez chacun la piste se bâtit à ce palier
(puis +3 par zone) et la voiture part avec le moteur de ce palier. Une trace de bot ne vaut que sur SA piste : il faut donc une route enregistrée
par palier (`bots/nuages-510101-p2.json`…). Sans route pour le palier demandé, les bots sont factices (ils ne suivent pas la route).
```
node outils/multi/enregistrer-bot.cjs --ecurie <arbre bots-ecurie> --carte nuages --graine 510101 --palier 2 --variantes 4 --tmax 240
node serveur-multi/tests/bots-traces.cjs --carte nuages --palier 2 --bots 7
```
Quand le Xeon livrera un pilote par palier dans `ml/paquet/`, `--pilote <niveau>` choisit lequel enregistrer à chaque palier : rien d'autre ne change.

### La version Vercel de la branche
`vercel.json` autorise le déploiement de la branche `multijoueur` (un aperçu Vercel, pas le site public). Vercel ne tient pas de salles :
depuis une page `*.vercel.app`, le jeu parle au serveur de CE PC (`ws://localhost:8787`, donc `LANCER-SERVEUR.cmd` ouvert). D'un autre appareil :
ajouter `?serveur=wss://…` (l'adresse du tunnel). L'adresse fixe du lancement ira dans `MULTI.ADRESSE` (`code/multi/multi-coeur.js`).

## Jouer à plusieurs par Internet (répétition)

**Un double-clic : `LANCER-REPETITION.cmd`.** Il démarre le serveur dans sa fenêtre (s'il ne tourne pas déjà), ouvre un tunnel rapide
Cloudflare (aucun compte) et annonce l'adresse `https://….trycloudflare.com/?dev=1&lecon=non` : dans la fenêtre, dans le presse-papiers,
dans `journal/ADRESSE.txt` et en **QR code** dans le navigateur (à viser avec le téléphone). **La checklist de la répétition : `REPETITION.md`.**

- `cloudflared` : cherché dans le PATH puis dans `%LOCALAPPDATA%\Programs\cloudflared\cloudflared.exe`. Sur le Ryzen il est installé là
  (version 2026.12.0, l'exécutable officiel signé « Cloudflare, Inc. », sans droits d'administrateur). Ailleurs : le lanceur dit quoi télécharger.
- `?dev=1&lecon=non` : chaque tunnel est une adresse neuve, donc une sauvegarde vide, et le 1er JOUER d'une sauvegarde vide est l'auto-école.
- Limites du tunnel rapide : l'adresse **change à chaque lancement**, s'éteint quand la fenêtre se ferme, et Cloudflare ne garantit pas ce
  service (prévu pour les essais). Tout le jeu (5 Mo) vient alors de ce PC : le 1er chargement est long.
- `LANCER-SERVEUR.cmd` + `LANCER-TUNNEL.cmd` font la même chose en deux fenêtres. `--sans-page` n'ouvre pas le QR code.
- Le tunnel attend que l'adresse existe dans le DNS avant de la demander : la demander trop tôt fait retenir « nom inexistant » à la box,
  et ce PC ne trouve plus le jeu pendant une à deux minutes (constaté le 11/12). En secours sur ce PC : `http://localhost:8787/?dev=1&lecon=non`.

### Ce que le serveur mesure (le journal de répétition)

À la fin de chaque course le serveur écrit dans `journal/AAAA-MM-JJ.jsonl` (hors du dépôt) ce qu'il a mesuré pour chaque joueur : positions
reçues par seconde, plus long silence, retard des positions, aller-retour (un ping par seconde), temps de construction de la piste, coupures
et reprises, appareil (`téléphone iPhone Safari`…) et chemin (`tunnel` ou `direct`). `BILAN-REPETITION.cmd` (`node bilan.cjs [date] [--tout]`)
relit ce journal et juge chaque mesure ; ses seuils viennent des constantes du jeu (`SEUILS`, en tête de `bilan.cjs`).

### Le lien qui se tait

Un tunnel peut perdre sa connexion une seconde sans fermer les prises des joueurs : elles restent « ouvertes » et muettes. Le jeu **veille son
lien** (`MULTI.veille`, `code/multi/multi-coeur.js`) : 3,5 s sans rien recevoir en course (9,5 s en salle), ou une prise qui ne s'ouvre pas en
5 s, et il en rouvre une et reprend sa place (le serveur garde la place 15 s). `tests/lien-muet.cjs` rejoue la panne.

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
| `CHOCS=0` | coupe les chocs entre voitures (allumés par défaut depuis le 12/12 : coups d'épaule, auto-tamponneuse, coup de bélier) |
| `BOTS` | le dossier des courses de bots (`serveur-multi/bots`, voir son LISEZ-MOI) |
| `JEU` | le dossier du jeu servi (`VERSION PRINCIPALE`) |
| `ORIGINES` | les sites autorisés à se connecter, séparés par des virgules (vide : tous) |
| `JOURNAL` | le dossier du journal de répétition (`serveur-multi/journal`) ; `JOURNAL=0` : aucun journal |

Le reste (8 voitures par salle, reprise de 15 s après une coupure, course tranchée à 5 min…) est dans `REGLAGES`,
en tête de `serveur.cjs`. `http://localhost:8787/sante` dit si le serveur tourne et combien de salles sont ouvertes.

## Les tests (chacun imprime ses mesures et sort avec 0 si tout est vert)

```
node tests/charge.cjs --duree 20     8 faux clients : salles, coupures, reprise, cadence et latence du relais
node tests/clients-reels.cjs         4 vrais jeux sans écran : même piste pour tous, écart affiché ↔ vrai AU PRÉSENT (M22)
                                     [--latence 70] réseau simulé (ms, chaque sens) · [--sortie f.json] les mesures brutes
node tests/bots-traces.cjs           1 vrai jeu + des bots rejoués : sur la route, morts à l'heure, classement
node tests/chocs.cjs                 l'arbitrage des chocs (faux clients) : protections 3 s / 1 s, coup de bélier, CHOCS=0
node tests/couperet.cjs              le couperet par classe : le moins loin explose à l'heure, classe de la salle, table des durées
node tests/chocs-reels.cjs           2 vrais jeux qui se touchent (sensible à la charge du PC : à relancer seul s'il rate)
node tests/lien-muet.cjs             1 vrai jeu dont le lien devient muet en pleine course : il le refait seul (--sans : le témoin, qui doit rater)
node tests/pouvoirs.cjs              les fruits-pouvoirs (faux clients) : le 1er qui touche prend, cibles de la grenade / mûre / durian, flaque, ananas
node tests/pouvoirs-reels.cjs        2 vrais jeux : mêmes fruits chez les deux, vraie prise, durian, mûre, ananas, grenade, flaque (≈ 3 min)
node ../outils/multi/solo-identique.cjs   le solo, joué sans écran sur HEAD et sur le dossier de travail : identique au chiffre près
node tests/tunnel.cjs --adresse https://….trycloudflare.com [--duree 300]
                                     par l'adresse publique : page entière et identique, cache, salle, cadence, latence, coupures
node tests/qr.cjs                    le QR code de l'adresse, relu par un vrai lecteur (demande `npm install --no-save jsqr`)
```

## Le banc des chocs (12/12)
`BANC-CHOCS.cmd` (double-clic) : serveur sur le port 8790 et le jeu ouvert en `?banc=chocs`. Crée une salle SURVIVANT : un 2e joueur, le SPARRING, entre tout seul.
Le panneau en haut à gauche règle en direct la force, qui gagne, le réseau simulé, le sparring (ATTAQUE : coups d'épaule et une charge nitro par derrière ; CIBLE : il roule devant, tiens la nitro 1 s et rentre-lui dedans) et l'affichage des autres (au présent ou l'ancien, 120 ms en retard). Le journal montre chaque choc (genre, rôle, écart de vitesse, ta nitro).
