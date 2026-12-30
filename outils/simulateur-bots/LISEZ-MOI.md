# Le simulateur de bots

Il fait courir des bots au hasard, en série, dans le vrai moteur du jeu, sans image. Il ne touche pas au jeu.

## Lancer
1. Il faut Node 22 ou plus. Rien d'autre à installer.
2. Une seule fois : `node outils/voitures.js` (écrit `voitures.json`, la liste des voitures).
3. `node simulateur.js --coureurs 4 --secondes 180`
4. Ouvrir http://127.0.0.1:8161 : classement, progrès, course en direct.

Options : `--coureurs N` (courses à la fois), `--secondes N` (durée la plus longue d'une course), `--courses N` (s'arrête après N), `--exact 1` (sans les accélérations), `--bots dossier`, `--etat dossier`, `--port N`.
Mesuré sur le Mac : environ 0,5 Go de mémoire par course à la fois (0,6 au plus), et 100 s de processeur pour 180 s de jeu.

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
Contrôle : `bash outils/controle.sh [secondes] [graine] [courses à la fois]` compare le moteur d'origine et l'accéléré, décor par décor, et écrit PAREIL ou DIFFERENT.
Vérifié le 30/12/2026 : PAREIL sur nuages, canyon, jade, espace, grotte, ville et crypto (25 s, une graine, virtuose) et sur une course de 100 s (espace, ville, jade, expert). Gain de processeur : jusqu'à 40 %.
Pas vérifié : les autres décors, d'autres graines. À relancer après tout changement du moteur.

## Le rapport chiffré
`node outils/rapport.js` : moyennes par bot, sur les seules courses que tous les bots ont faites (même graine, même voiture), puis la note course par course.
Les boosts sont comptés (combien par minute, et part du temps où ils sont allumés), mais ils n'entrent pas dans la note.

## Filmer un bot déposé
`outils/studio-vertical/filmer.sh <bot.js> [voiture] [graine] [secondes]` prend le même fichier et la même fiche que le simulateur. La course doit se rejouer à l'identique (EXACT), sinon rien n'est filmé. `PREPARER=1` s'arrête avant le tournage.
