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

## Vérifier

```
node ml/usine/usine.js verifier
```

Il contrôle chaque fiche, l'empreinte de chaque pilote, que le pilote se charge, et que le génome redonne bien ce pilote.
