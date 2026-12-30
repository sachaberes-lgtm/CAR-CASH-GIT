# Le simulateur de bots

Il fait courir des bots au hasard, en série, dans le vrai moteur du jeu, sans image. Il ne touche pas au jeu.

## Lancer
1. Il faut Node 22 ou plus. Rien d'autre à installer.
2. Une seule fois : `node outils/voitures.js` (écrit `voitures.json`, la liste des voitures).
3. `node simulateur.js --coureurs 4 --secondes 180`
4. Ouvrir http://127.0.0.1:8161 : classement, progrès, course en direct.

Options : `--coureurs N` (courses à la fois), `--secondes N` (durée la plus longue d'une course), `--courses N` (s'arrête après N), `--exact 1` (sans les accélérations), `--bots dossier`, `--etat dossier`, `--port N`.
Compter environ 1 Go de mémoire par course à la fois, à vérifier sur chaque machine.

## Déposer un bot (en direct, sans rien arrêter)
- `bots/<nom>.js` : le pilote prêt à jouer, tout dans un seul fichier. Contrat : `ml/bot/README.md`, § 1 à 3.
- `bots/<nom>.json` : sa fiche.
  `{"id":"…","classe":"S","origine":"…","date":"2026-12-30","main":{"type":"robot","decision":3,"appui":2}}`
- Main humaine : `"main":{"type":"humain"}`, ou pas de `main`. Un bot expert sans sa main robot meurt environ trois fois plus.
- Écrire la fiche d'abord, puis le pilote sous un nom provisoire (`x.js.tmp`), puis le renommer.
- Même nom de fichier = nouvelle version : elle rejoue d'abord les dernières courses de l'ancienne, et la page dit si elle a progressé.

## Lire la note
100 = comme un vrai joueur (moyenne de 20 vraies parties) : 4,9 figures, 7,8 vols et 432 pièces par minute. Les figures pèsent le plus (35 %).
Chaque course est écrite dans `etat/courses.jsonl`.

## Les accélérations (`vite.js`)
Elles sautent du travail de dessin. Une accélération n'est gardée que si la même graine donne la même empreinte de course qu'avec `--exact 1`.
Contrôle : `node outils/essai.js bots/<nom>.js max <graine> <secondes> <carte> tout` (moteur d'origine), puis la même ligne avec `-` à la place de `tout` : `emp` doit être identique.
Vérifié jusqu'ici : 5 secondes, une graine, un bot ; jade pour cubes, reflet et peinture, grotte pour bruit et roche. Tout le reste est à vérifier.
