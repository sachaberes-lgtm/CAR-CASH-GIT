# ml/paquet — ce que le jeu lit (le contrat de livraison)

Le jeu ne lit **que ce dossier**. L'usine (`ml/usine/`, mode d'emploi : `ml/LANCER-ML.md`) est la seule à y écrire.
Un bot n'y entre que s'il bat le titulaire sur le banc, et rien n'y est jamais effacé.

## Ce qu'il y a dedans

| fichier | rôle |
|---|---|
| `index.json` | la liste des niveaux, du plus bas palier au plus haut : `niveau`, `fichier`, `id`, `palierVise`, `main`, `pilote` |
| `<niveau>.json` | la fiche d'un niveau de bot (aujourd'hui `tout-public` et `expert`) |
| `pilotes/<niveau>-<id>.js` | le pilote prêt à charger : au bit près celui qui a été mesuré. Jamais réécrit |
| `historique/journal.jsonl` | une ligne par entrée ou par refus : date, niveau, qui, à la place de qui, les chiffres du duel |
| `historique/<niveau>/<date>-<id>.json` | les fiches d'avant, entières |

## Une fiche (`format: "paquet-bot-1"`)

| champ | sens |
|---|---|
| `niveau` | le nom du niveau (`expert`, `tout-public`) |
| `id` | l'identifiant du pilote dans sa sélection |
| `palierVise` | le palier du moteur pour lequel ce bot est fait (1 à 30) |
| `main` | `type` : `humain` ou `robot` ; `decision` et `appui` en images (1/60 s) |
| `genome` | `{v, A, WV, WS}` : les 129 réglages et les deux petits réseaux |
| `reglagesExpert` | (expert) ses 11 réglages de frein et de ligne |
| `fabrication` | comment le génome devient le pilote : `public` (`modele.js` seul) ou `expert` (plus les retouches d'une config) |
| `modele.sha1` | l'empreinte de `ml/evolution/modele.js` au moment de la pose |
| `pilote` | `fichier` (dans ce dossier), `sha` (son empreinte), `caracteres` |
| `jeu.sha` | l'empreinte du jeu sur lequel il a été mesuré (`index.html` + `figures.js`) |
| `date` | la date de la pose |
| `mesures` | des chiffres, chacun avec `quoi`, `valeur`, `unite`, `source` (le fichier d'où il sort) et `date` |
| `origine` | la sélection, l'époque, la génération du sacre, et `limite` : ce que ces chiffres ne disent pas |
| `promotion` | comment il est entré : par consigne, ou le duel gagné au banc (graines, chiffres, probabilité) |

## Charger un bot

```js
const fs = require('fs'), path = require('path');
const P = 'ml/paquet';
const index = JSON.parse(fs.readFileSync(path.join(P, 'index.json'), 'utf8'));
const bot = index.bots.find(b => b.niveau === 'expert');                 // ou le plus proche du palier voulu : b.palierVise
const fiche = JSON.parse(fs.readFileSync(path.join(P, bot.fichier), 'utf8'));
const source = fs.readFileSync(path.join(P, fiche.pilote.fichier), 'utf8');
```

- `source` est un cerveau ordinaire : `module.exports = { nom, profil, decide(vue, memoire) }` (le contrat : `ml/bot/README.md` § 1).
  Dans le simulateur : `require('ml/bot/piloter').charger(fiche.id + '.js', { source })`.
- **Prendre le pilote livré, pas le génome.** Le génome est là pour la trace et pour repartir en sélection. Il ne redonne le pilote que si
  `modele.js` a encore l'empreinte de la fiche, et pour l'expert il faut en plus les retouches de sa config.
- **La main** : `humain` = rien à faire (les limites de `ml/bot/doigts.js`). `robot` = avant la course, dans le processus qui joue, poser
  `HUMAIN.decision = main.decision`, `HUMAIN.appui = main.appui`, `HUMAIN.repos = main.appui` (comme `ml/ecurie/expert/epreuve.js`, option
  `--robot`, lignes 50 à 56). Sans cela l'expert joue avec une main humaine et meurt environ trois fois plus.
- Lire une fiche est toujours sûr : elle est remplacée d'un seul coup, jamais à moitié écrite.

## Des bots au niveau du joueur (12/12)

Deux fichiers de plus, faits pour le jeu :

| fichier | rôle |
|---|---|
| `echelle/echelle.json` | **l'échelle** : les bots rangés du plus faible au plus fort (`barreaux`), chacun avec sa mesure : le palier où il meurt sur les mêmes 32 courses naturelles (`mesure.paliers`, `palierMoyen`) |
| `echelle/pilotes/<nom>-<sha8>.js` | les pilotes des barreaux qui ne sont pas des titulaires du paquet (jamais réécrits) |
| `choisir.js` | **le choix** : quels bots mettre face à ce joueur. Un seul fichier, sans dépendance, pour Node (`require`) et pour le navigateur (`<script>` : il pose `CashCarBots`) |

L'unité de tout le système est **le palier atteint** : celui que le jeu connaît déjà pour le joueur à la fin de chaque partie.

```js
const Bots  = require('ml/paquet/choisir.js');                       // navigateur : window.CashCarBots
const echelle = JSON.parse(lire('ml/paquet/echelle/echelle.json'));
const index   = JSON.parse(lire('ml/paquet/index.json'));

let etat = Bots.etatNeuf();                       // à garder avec la sauvegarde du joueur (un petit objet JSON)
const bots = Bots.choisir(echelle, index, etat, 7);                  // avant la course : 7 bots autour de son niveau
//   -> [{ rang, nom, id, pilote: 'pilotes/…js', main: {type, decision, appui}, chance, palierMoyen }, …]
etat = Bots.apresCourse(etat, { palier: 9, place: 3, bots: 7 });     // après : son palier, sa place (1 = premier), le nombre de bots
```

- **Charger un bot choisi** : `pilote` est un fichier de ce dossier (le lire comme plus haut). Tous les bots proposés ont la main `humain` :
  rien à poser. **La main de robot ne sert pas aux classes** (Sacha, 12/12 : « le mode expert c'était juste pour la science ») : le barreau
  `expert` reste dans l'échelle pour mémoire, sans classe, et `choisir` ne le rend jamais (sauf `{avecRobot: true}`, pour un essai).
  Le barreau `avance` est le cerveau de l'expert **sans** sa main de robot : c'est voulu.
- **Le niveau du joueur** : la moyenne de ses 8 derniers paliers (un joueur neuf est placé au palier 5), plus un décalage qui monte d'un
  demi-palier quand il finit trop souvent devant les bots et descend quand il finit trop souvent derrière (± 4 paliers au plus).
- **Le choix** : les bots sont étalés autour de lui, du bot qu'il bat presque toujours à celui qui le bat presque toujours ; en moyenne un
  bot sur deux va plus loin que lui. Options : `{difficulte: 'facile' | 'normal' | 'difficile'}`, `{graine}` (même joueur et même
  graine = mêmes bots).
- **Les classes E, D, C, B, A, S** (E la plus faible) **se lisent dans la mesure** : le palier moyen du bot tombe dans une tranche,
  E 0-5, D 5-10, C 10-15, B 15-20, A 20-25, S 25-30. Personne ne pose une classe à la main : `mesurer` range les barreaux par palier
  moyen, refait les rangs et les classes ; un bot qui progresse change de classe tout seul. `choisir` rend la `classe` avec chaque bot et
  `Bots.parClasse(echelle, index)` rend les barreaux rangés par classe. Le même barreau peut revenir plusieurs fois dans un choix :
  `variante` (0, 1, 2…) les distingue, pour donner à chacun une autre graine de main ou une autre course enregistrée.
- **D'où viennent les barreaux du milieu** : le niveau d'un bot tient autant à sa main qu'à son cerveau. Le même cerveau va du palier 11
  (main « clavier ») au palier 28 (main « machine », sans délai mais aux limites humaines : une décision toutes les 6 images). Entre les
  deux, `node ml/ecurie/echelle/fabriquer-mains.js <pilote> c0 c50 m100…` règle le temps de réaction ; on mesure, la classe suit.
- **Bots enregistrés (multijoueur)** : `echelle/classes.json` est l'échelle à plat, une ligne par barreau mesuré avec les champs d'une ligne
  de `index.json` (`niveau`, `id`, `palierVise`, `main`, `pilote`) plus `classe`, `rang`, `palierMoyen`, `decision`, `appui`. Enregistrer
  une trace par barreau et par route : `node outils/multi/enregistrer-bot.cjs --ecurie <ce dépôt> --pilote ml/paquet/<pilote> --palier N`
  (`ml\usine.cmd echelle classes` affiche les chemins), puis prendre les traces des barreaux que `choisir` rend. Aucun réglage de main à
  poser : elle est écrite dans le pilote. ⚠ Les paliers de l'échelle sont mesurés **en partant du palier 1** : pour une salle qui démarre
  au palier N, choisir par classe plutôt que par `chance`.
- **L'essai sans course** : `node ml/usine/essai-niveaux.js` fait jouer des joueurs simulés, du plus faible au plus fort, contre les bots
  choisis, et dit s'ils finissent bien au milieu du peloton.
- **Quand les bots progressent, rien à changer dans le jeu.** Les barreaux `tout-public`, `avance` et `expert` disent `"paquet": "<niveau>"` :
  ils suivent le titulaire du paquet. Après une promotion, l'usine remesure toute seule ce qui a changé (10 min à 2 h par barreau ; à la
  main : `ml\usine.cmd echelle mesurer`) et refait `classes.json` ; d'ici là `usine verifier` dit « mesure périmée » et le jeu continue
  avec l'ancienne mesure.
- **Ajouter un barreau** : une entrée `{rang, nom, dit, source, main}` dans `echelle.json` (`source` = un pilote du dépôt), puis `mesurer`.
- **Une mesure à trous** : sur un PC chargé, une course peut ne rien rendre (`echecs` > 0, l'échelle refuse la mesure).
  `node ml/usine/completer-mesure.js <mesure.json> <pilote.js>` rejoue seulement les graines qui manquent (une course rejouée est la même
  au bit près), puis `ml\usine.cmd echelle mesurer --sans-jouer --depuis <dossier des mesures>`.
- `ml\usine.cmd echelle` affiche l'échelle. Limites dites : le barreau `expert` (main de robot, hors classe) n'est pas joué en course
  naturelle (jusqu'à 3 h : `mesurer --avec-robot`) ; il est **posé** au palier 30 et marqué `suppose`.

## Vérifier

```
node ml/usine/usine.js verifier
```

Il contrôle chaque fiche, l'empreinte de chaque pilote, que le pilote se charge, et que le génome redonne bien ce pilote ; puis l'échelle :
les pilotes des barreaux, leurs mesures (à jour ou périmées) et `choisir.js`. Les contrôles sans course : `node ml/usine/tests/echelle.test.js`.
