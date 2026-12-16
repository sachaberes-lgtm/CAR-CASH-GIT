# Le serveur du mode SURVIVANT (multijoueur)

Un petit programme Node (une seule dépendance : `ws`). Il tient les salles, relaie les positions 15 fois par seconde,
arbitre (départ commun, morts, classement, chocs) et fait rouler les bots. Il ne calcule aucune physique : chaque joueur
conduit sa propre voiture. Il sert aussi le jeu lui-même, donc **une seule adresse** suffit pour jouer.

## Jouer sur ce PC

Double-clic sur `LANCER-SERVEUR.cmd` (ou `node serveur-multi/serveur.cjs`), puis ouvrir http://localhost:8787
JOUER → SURVIVANT → JOUER : une partie publique de ta classe se remplit de pilotes (des bots si personne d'autre n'est en ligne) et part seule. L'accélération est automatique ; NITRO au départ (au 3e feu). La salle privée (code à 4 lettres, LANCER) n'est visible qu'en DEV (`?prive=1`).
Deux onglets du même navigateur ne peuvent pas jouer ensemble (le jeu n'accepte qu'un onglet actif) : prendre deux
navigateurs, ou un téléphone.

## Les parties publiques, « partie rapide » (12/12)
Deux sortes de salles : la **salle privée** (code à 4 lettres, un hôte qui ajoute des bots et lance) et la **salle publique** (le serveur range les joueurs par classe, pas d'hôte).
Seule une course **publique** verse la prime et les points de pilote ; une privée ne verse que les pièces ramassées (le jeu lit `publique`, `PILOTE.publique` dans `code/multi/multi-recompenses.js`).

| Qui → qui | Message | Ce qu'il fait |
|---|---|---|
| joueur → serveur | `chercher{pseudo,voiture,classe,v}` | « trouve-moi une partie de cette classe » (`classe` : E, D, C, B, A ou S ; inconnue : E ; `v` : la version du protocole, comme `creer`) |
| serveur → joueur | `bienvenue{id,jeton,salle,…}` | le même que pour une salle privée ; `salle.publique` vaut `true`, `salle.hote` vaut `null` |
| serveur → salle | `salle{…,publique:true,hote:null,classe,departDans,joueurs[]}` | à chaque arrivée ou départ (humain ou bot). `departDans` : les millisecondes avant le départ automatique (seulement en phase `attente`) |
| joueur → serveur | `annuler` | « je ne cherche plus » : le serveur rend la place et répond `annule`. `quitter` fait pareil, sans réponse |
| serveur → salle | `depart{…,publique:true,classe,couperet}` | la course part : la suite (`charge`, `feu`, `etats`, `elimine`, `fin`) est celle d'une salle privée |

- **Le départ est automatique** : tout de suite quand 8 humains sont là, sinon après une attente tirée au sort entre 6 et 16 s (`publiqueAttenteMs` 11 s ± `publiqueAttenteAlea` 45 %), puis `publiquePleineMs` (1,6 s) une fois la salle pleine (« PARTIE TROUVÉE »). Aucun compte à rebours n'est montré pendant la recherche. Les places vides sont prises par des bots **de la classe de la salle**, qui arrivent **un par un** pendant l'attente (chaque arrivée renvoie `salle` : l'écran de recherche n'a qu'à la redessiner). Un humain qui arrive dans une salle pleine prend la place d'un bot.
- **Interdits dans une salle publique** : `bot`, `lancer`, `retour` (erreur `refuse`) et `rejoindre` par son code (erreur `salle_inconnue`).
- **Erreurs de `chercher`** : `deja_en_salle` (envoyer `quitter` ou `annuler` d'abord), `version`, `serveur_plein`.
- **Après la fin** : personne ne relance. REJOUER = `quitter` puis un nouveau `chercher`. La salle disparaît avec son dernier humain (avant le départ comme après la fin).
- **La reprise après coupure** marche comme en salle privée (`reprendre{code,jeton}`, le code est dans `bienvenue.salle.code`).
- **Le matchmaking entre humains (13/12)** : un joueur qui cherche entre dans la salle publique qui attend **de sa classe** ; s'il n'y en a pas, dans celle d'une **classe voisine** (au plus `publiqueEcart` = 1 cran entre le plus bas et le plus haut humain de la salle : E avec D oui, E avec C jamais). À choix égal : la salle qui a le plus d'humains, puis la plus ancienne. Une salle mélangée prend **la classe de son humain le plus haut** (couperet, bots), et la reperd s'il s'en va avant le départ. Le jeu, lui, compte points et prime **dans la classe du joueur** (`PILOTE.juger`) : le plus bas joue « en montée », personne ne joue sous sa classe. `salle.joueurs[].classe` donne aussi la classe annoncée de chaque humain (son blason). Les salles du match de montée restent à part. `publiqueEcart:0` rend l'ancien comportement (chaque classe seule). Test : `node tests/matchmaking.cjs`.
- **Le match de montée** : `chercher{…,montee:true}` (le jeu l'envoie quand le pilote est dans ses 25 derniers points) range le joueur dans une salle de la classe du dessus, garnie des bots les plus faibles de cette classe.
- **La classe d'une course enregistrée** : `classes-bots.json` (début du nom du pilote → classe) passe avant la classe écrite dans la course. Pour redistribuer les pilotes entre classes, changer ce fichier et redémarrer le serveur : rien à réenregistrer. Une classe sans course prend celles de la classe la plus proche.
- **Les bots, partout** (salle privée aussi) : leur classe est celle de la salle ; `alea` varie toujours leur voiture dans la tranche de la classe. Les courses enregistrées vont aux bots selon leur *niveau* (tiré de leur `alea`) : la plus longue au plus haut niveau.
- Réglages (`REGLAGES`) : `publiqueAttenteMs` (11000), `publiqueAttenteAlea` (.45), `publiquePleineMs` (1600), `publiqueZoneHaute` (true), `inactifMs` (30000), `publiqueBotsUnParUn` (true ; false : tous les bots au moment du départ), `publiquePalier` (1), `publiqueEcart` (1). `/sante` dit le nombre de salles publiques.
- **Pas encore durci** : le serveur croit la classe que le joueur annonce, et c'est le jeu qui se verse la prime (voir « À durcir » dans la note de passation de la session).

## Les bots à relais et le contrat des pistes SURVIVANT (13/12/2026)
Note du chantier : `passation/CHANTIER-PISTES-SURVIVANT.md` (les messages ajoutés, tous lisibles par un vieux jeu).
- **Le relais de traces** (`bots.cjs`, `course()`) : un bot n'est plus UNE course rejouée du feu à sa mort. Quand sa trace va finir, il enchaîne sur une autre
  trace de la même route qui passe au même endroit (≤ 10 m, même distance, même zone), en fondant les deux poses pendant 1 s. Il ne meurt « tout seul » que si le
  serveur le veut et l'autorise : jamais deux morts à moins de 6 s (`mortEcartMs`), ni contre un couperet ; il meurt alors sur la vraie fin d'une trace (on le voit
  tomber). Plus aucune trace ne couvre sa distance : il finit sur la sienne. `node tests/relais.cjs` mesure tout ça hors ligne (sauts, nitro, clones, jusqu'où les
  bots tiennent par classe et par route).
- **Des bots qui ont l'air humains** (`botsVivants`, vrai par défaut) : chacun son temps de réaction au départ (parfois raté, parfois AFK), sa cadence (style
  prudent / normal / kamikaze / frimeur, `pseudos.cjs`), un ralenti quand on les percute, une emote de temps en temps (salut, grr, mdr, GG), un faux lag (pose
  envoyée avec ~ping/2 de retard et sa vraie date, quelques trous), une déconnexion simulée dans une course sur 8, un départ pendant la recherche dans une salle
  sur 4, une salle sur 8 à 7 pilotes, des blasons voisins (±1), des rivaux qui reviennent (graine du joueur), une place sur la grille tirée au sort.
- **Le coup de bélier** sur un bot : un seul mortel par attaquant et par course ; les suivants le font vaciller.
- **La fin** : le dernier humain éliminé, la course roule encore 5 s (`finApresHumainMs`, il regarde) puis s'arrête (`bots_seuls`). Après une mort qui n'est pas
  le couperet, le prochain couperet attend au moins 5 s (`couperetRepitMs`) ; `elimine{prochain}` donne la nouvelle heure.
- **Durées A et S raccourcies** (A 6:12, S 6:40) : les traces ne couvrent pas plus loin ; B, A et S se jouent sur la route dont les traces vont le plus loin
  (nuages). Pour les allonger : enregistrer des courses plus longues (`outils/multi/enregistrer-bot.cjs --tmax`).
- **Plus discret pour un curieux** : plus de `bot:true` ni d'id `b…` (`botsCaches`), `/routes` n'existe que là où le jeu est servi, `/sante` chez l'hébergeur
  ne dit plus le nombre de prises. Le jeu reconnaît un bot à son `alea`.
- Tests : `tests/contrat.cjs` (le contrat, faux clients, ≈ 30 s), `tests/relais.cjs` (hors ligne), `tests/bots-traces.cjs [--vivants]` (un vrai jeu ; sans
  `--vivants` : la règle stricte d'avant, bots rejoués tels quels).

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

### Mesuré le 12/12/2026 : quel tunnel pour l'adresse fixe

Sacha a choisi « ce PC + tunnel fixe ». Deux tunnels essayés depuis ce PC, 20 s de pings au rythme du jeu (15 par seconde), en passant par
l'entrée publique de chaque tunnel (aller-retour ce PC → Internet → ce PC, donc compté deux fois par rapport à un vrai joueur) :

| tunnel | adresse | médiane | p90 | p99 | verdict |
|---|---|---|---|---|---|
| Tailscale Funnel (`tailscale funnel --bg 8787`) | fixe, gratuite, sans domaine | 533 ms | 1779 ms | 2242 ms | **écarté** : la liaison passe par un relais (jamais directe), injouable |
| Cloudflare, tunnel rapide (`LANCER-TUNNEL.cmd`) | change à chaque lancement | 98 ms | 263 ms | 510 ms | jouable ; le même tunnel « nommé » garde une adresse fixe |

Une course entière a été jouée depuis la page publique par le Funnel (`?serveur=wss://…`) : tout marche, mais le serveur a mesuré jusqu'à
783 ms d'aller-retour médian. Le Funnel a été refermé (`tailscale funnel --https=443 off`).
**Suite, le même soir (Sacha : « non, gratuit »).** Le Funnel a été repris avec un gardien, `tunnel-fixe.cjs` (`LANCER-PUBLIC.cmd`), qui remet en
liaison DIRECTE les points d'entrée qui servent des joueurs (`tailscale ping --until-direct`). Ce que ça donne :

- liaison directe établie : **70 ms** de médiane (p90 100 ms), trois courses jouées depuis la page publique à 66-72 ms, sans coupure ;
- MAIS une prise neuve après quelques minutes de calme repart par le relais (0,2 à 1,5 s), et au moment où elle passe en direct elle s'est
  figée 30 s ; ce soir-là, 3 courses sur 9 par le tunnel ont fini en « déconnexion », et `/sante` a mis jusqu'à 18 s par Internet ;
- pendant ce temps le serveur, en local, répondait en 1 ms : c'est la route Internet de ce PC qui pèche (88 ms jusqu'à Paris d'après
  `tailscale netcheck`, liaison qui varie), pas le serveur.

**Conclusion : « ce PC + gratuit » fonctionne mais n'est pas fiable pour un lancement public.** `MULTI.ADRESSE` reste vide. Ce qui est prêt
pour le jour où une adresse existe : la mettre dans `MULTI.ADRESSE` (`code/multi/multi-coeur.js`) ; la page publique et l'app demandent alors
`/sante` au serveur et ne proposent le mode que s'il répond (`?pagepublique=1` pour l'essayer d'ici, `dbgSonde()`). Pistes gratuites :
un petit hébergeur Node avec offre gratuite (Render, Koyeb : adresse fixe, près de Paris, s'endort quand personne ne joue) ; payant mais
simple : un tunnel Cloudflare nommé (compte gratuit + nom de domaine, une dizaine d'euros par an).
Pour un essai par le tunnel gratuit : `LANCER-PUBLIC.cmd`, puis `https://car-cash-git.vercel.app/jouer/?survivant=1&serveur=wss://pc.tail9da415.ts.net`.
Pour refermer l'accès : `tailscale funnel --https=443 off`.

## Le serveur public chez Render, gratuit (12/12 nuit, Sacha : « oui, hébergeur gratuit »)

Tout est prêt dans le dépôt : `render.yaml` à la racine dit à Render d'installer `serveur-multi/` et de lancer `node serveur.cjs` (offre gratuite,
Francfort, `SANS_JEU=1` : il ne tient que les salles, le jeu reste chez Vercel). Il suit la branche **`serveur-public`** : le serveur ne redémarre
(et ne coupe les courses) que quand on pousse exprès sur cette branche, et seulement si `serveur-multi/` a changé.

**FAIT le 12/12 au soir** : le serveur tourne à `https://cashcar-survivant.onrender.com` (`/sante` répond), `ORIGINES` y est réglée (page Vercel et app :
une page ouverte depuis ce PC, `localhost`, est donc refusée, c'est voulu), et `MULTI.ADRESSE` pointe dessus depuis la v1707 (branche `mode-survivant`).
Mesuré d'ici : 54 ms de médiane, p90 100 ms, aucun message perdu en 30 s ; 3 courses jouées depuis la page Vercel, 9/9.
Il reste : publier le jeu sur `main` (feu vert de Sacha), puis un essai sur un vrai téléphone. Les étapes, pour mémoire :

1. **Sacha, une fois** : créer un compte sur render.com (« Sign in with GitHub »), puis New > Blueprint, choisir le dépôt `CAR-CASH-GIT`, la branche
   `serveur-public`, et valider. Render donne une adresse du genre `https://cashcar-survivant.onrender.com`.
2. Vérifier : `https://<adresse>/sante` répond `{"ok":true,…}`. Un essai sans rien publier :
   `https://car-cash-git.vercel.app/jouer/?survivant=1&serveur=wss://<adresse>`.
3. Mettre `wss://<adresse>` dans `MULTI.ADRESSE` (`code/multi/multi-coeur.js`), et dans Render la variable `ORIGINES`
   (`https://car-cash-git.vercel.app,capacitor://localhost`). Publier le jeu sur `main` ouvre alors le mode à tous : **feu vert de Sacha obligatoire**.
4. Mettre le serveur à jour plus tard : `git push origin mode-survivant:serveur-public` (hors des heures de jeu : les courses en cours sont coupées).

Ce qu'il faut savoir de l'offre gratuite (doc Render lue le 12/12) : 0,1 processeur et 512 Mo (mesuré ici : une course à 8 voitures prend 1 % d'un cœur
et 50 à 90 Mo), 750 heures par mois, et le serveur **s'endort après 15 minutes sans visite** ; il met environ une minute à se réveiller. Le jeu s'en
occupe : la page publique demande `/sante` à l'arrivée (ce qui le réveille), redemande toutes les 12 s tant qu'il dort, et ne montre le choix SOLO /
SURVIVANT que quand il répond. Un message reçu d'un joueur en course le tient éveillé. Pas encore mesuré : la latence réelle depuis un téléphone.

## Réglages (variables d'environnement)

| Variable | Effet |
|---|---|
| `PORT` | le port (8787) |
| `CHOCS=0` | coupe les chocs entre voitures (allumés par défaut depuis le 12/12 : coups d'épaule, auto-tamponneuse, coup de bélier) |
| `BOTS` | le dossier des courses de bots (`serveur-multi/bots`, voir son LISEZ-MOI) |
| `JEU` | le dossier du jeu servi (`VERSION PRINCIPALE`) |
| `SANS_JEU=1` | le serveur ne sert pas les fichiers du jeu (chez l'hébergeur : il ne tient que les salles) |
| `POUVOIRS=1` | rallume les fruits-pouvoirs contre les autres (éteints depuis le 12/12 nuit : le jeu sème des fruits de nitro à leur place ; le serveur le dit au départ, `depart{pouvoirs}`) |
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
node tests/depart-nitro.cjs          le départ à la NITRO (3 vrais jeux) : faux départ au 1er feu, chauffe dès le 3e, parfait / bon, double tap = figure, pouvoirs éteints
node tests/chocs.cjs                 l'arbitrage des chocs (faux clients) : protections 3 s / 1 s, coup de bélier, CHOCS=0
node tests/publiques.cjs             les parties publiques (faux clients, ≈ 10 s) : même classe = même salle, départ automatique, bots de la classe, annulation, reprise
node tests/matchmaking.cjs           le matchmaking entre humains (faux clients, ≈ 15 s) : deux humains au même instant = la même course, classes voisines mélangées, préférences, match de montée à part
node tests/portail-bots.cjs         les 3 s du portail (hors ligne, 5 s) : chaque bot figé 3,0 s à chaque changement de zone, comme les joueurs ; fichiers de traces intacts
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

## La modération (2026-12-15, règle 1.2 d'Apple)

Le pseudo est le seul texte qu'un joueur montre aux autres. Apple exige pour ce « contenu des joueurs » un filtre, un moyen de signaler,
un moyen de bloquer, des règles acceptées et une réponse sous 24 h. Tout est dans `moderation.cjs` (serveur) et `code/multi/multi-moderation.js` (jeu).

- **Le filtre** : les listes `MOTS` (racines) et `SEULS` (mots entiers) sont LES MÊMES dans les deux fichiers ; `node tests/moderation.cjs` le vérifie.
  Un pseudo refusé ne passe pas au jeu, et le serveur l'affiche `JOUEUR`.
- **Signaler** : `signaler{id,raison}` → une ligne `[SIGNALEMENT] {…}` dans les journaux de Render, une ligne dans `signalements.jsonl`
  (hors git ; ⚠ sur Render ce fichier disparaît à chaque déploiement : les journaux et le webhook font foi) et un message au webhook.
  Aucune adresse IP n'est écrite. Deux signaleurs dans une salle : le pseudo devient `JOUEUR` pour tous. Trois adresses en 24 h : exclusion de 24 h
  (une empreinte salée de l'adresse, en mémoire seulement).
- **Réglages (variables d'environnement sur Render)** :
  - `SIGNALEMENT_WEBHOOK` : l'adresse d'un webhook Discord ou Slack ; chaque signalement y arrive tout de suite. **À poser pour tenir les 24 h.**
  - `BANNIS` : des pseudos interdits, séparés par des virgules (`BANNIS=TOTO,MECHANT`) ; ils deviennent `JOUEUR`.
  - `SIGNALEMENTS` : un autre chemin pour le fichier.
- **Répondre sous 24 h** (la promesse faite au joueur et à Apple) : lire le webhook ; un pseudo fautif → l'ajouter à `BANNIS` ;
  effacer les signalements traités après 90 jours au plus (promis dans la politique de confidentialité).

## Les bots de l'app, mis à jour par le serveur (16/12/2026)
Le serveur sert aussi un **paquet de bots signé** que l'app lit sans passer par l'App Store : `GET /bots-app/manifeste.json` et
`GET /bots-app/f/<sha256>` (`bots-app.cjs`, dossier `bots-app/publie`, ou `BOTS_APP=<dossier>`). Publier, revenir en arrière, la clé :
`bots-app/LISEZ-MOI.md`. Test : `node tests/bots-app.cjs`.
