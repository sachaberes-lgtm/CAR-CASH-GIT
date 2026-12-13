# Les parties des joueurs — l'étalon

Dépose ici les fichiers exportés par le jeu (`cashcar-parties-….json`). Rien d'autre à faire : `node ../etalon.js` les lit tous.

Depuis le 24/11/2026 l'étalon compte deux joueurs (décision de Sacha). **Rien dans un export ne dit qui a joué** : la liste est tenue
ici et dans `JOUEURS` (en tête de `../etalon.js`), fichier par fichier — jamais par date (corrigé le 24/11 : le fichier du 24/11 à 12:13 est à Sacha).

| Fichier | Joueur | Ce qu'il contient |
|---|---|---|
| `cashcar-parties-2026-11-23-1950.json` | Sacha (au clavier) | 7 morceaux (23/11, 19:29 à 19:47), dont une reprise par seconde chance (19:42, recollée à 19:33) |
| `cashcar-parties-2026-11-23-2020.json` | Sacha (au clavier) | 3 parties (23/11, 20:15 à 20:19) |
| `cashcar-parties-2026-11-24-1213.json` | Sacha (au clavier) | 6 parties : les 3 de 20:20 **en double** (écartées par `etalon.js`) + 3 morceaux nouveaux (24/11, 12:05 à 12:10 ; 12:10 est la reprise par seconde chance de 12:06) |
| `cashcar-parties-2026-11-24-11-05.json` | Léo (au doigt, sur téléphone) | 5 parties (24/11, 10:44 à 11:00), dont celle de 10:44 à l'auto-école (écartée) |
| `cashcar-parties-2026-11-28-1715.json` | Sacha (au clavier) | 3 parties (28/11, séance 1 : paliers 16, 20 et 6), sans seconde chance |
| `cashcar-parties-2026-11-28-1731.json` | Sacha (au clavier) | 3 parties (28/11, séance 2 : paliers 15, 7 et 16), sans seconde chance |

**Entrée du 29/11/2026** : les deux fichiers du 28/11 ont attendu dans `ml/ecurie/etude/echelle-de-bots/parties-28-11/` la fin des vagues du
banc (un fichier posé ici change l'époque des notes et arrêterait une vague). Ils y restent aussi, octet pour octet, parce que les études du
28/11 les lisent là ; les lecteurs qui prennent les deux dossiers ne comptent un fichier qu'une fois. Les deux séances de Léo manquent encore.

La barre d'un seul joueur, à côté : `node ../etalon.js --nom=Leo` (ses fichiers sont pris dans la liste) → `results/etalon-leo.json`.
**Un nouvel export** : l'ajouter à ce tableau ET à `JOUEURS` dans `../etalon.js` (sinon `etalon.js` demande « à qui est ce fichier ? »).

Ces fichiers restent dans git : une partie jouée ne se refabrique pas (leçon de `ml/train`).

Le mode d'emploi complet (allumer l'enregistreur, jouer, exporter) est dans `../README.md`, section « L'étalon ».

**Les tests de la sélection après cette entrée (29/11/2026, 2 h)** : 24 fichiers de test sur 26 passent (`ml/evolution/tests/*.test.js`). Le message
du commit `81d295a5e` dit « 22 sur 24 » : c'est une erreur de compte, le bon chiffre est ici. Les deux qui échouent ont été lancés pendant que le
PC jouait cinq courses à côté : `courses.test.js` sur le seul cas « d3 » (son chien de garde de 25 s tue une fois la course du pilote cassé
exprès, qui est ensuite mesurée : 2 lignes au lieu de 1), et `evoluer.test.js` sur des courses non mesurées. Aucun des deux ne touche au calcul
de la note. `evoluer.test.js` est à relancer PC au calme ; son résultat sera écrit ici.

**Relancé le 29/11 à 5 h 06, PC plus calme** : `evoluer.test.js` passe en entier (« TOUT PASSE », 1 675 s). 25 fichiers de test sur 26 passent
donc avec l'étalon de 20 parties ; reste `courses.test.js`, cas « d3 », qui n'a été lancé que PC chargé.

**Relancé le 29/11 à 5 h 35** : `courses.test.js` passe aussi (11 sur 11 ; le cas « d3 » n'a plus qu'une ligne, la course n'est plus tuée).
**Les 26 fichiers de test passent** avec l'étalon de 20 parties ; les trois échecs de la nuit venaient de la charge du PC.
