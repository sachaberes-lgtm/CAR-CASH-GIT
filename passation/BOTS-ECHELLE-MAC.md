# Passation — les bots au niveau du joueur, à reprendre sur le Mac (12/12/2026)

Écrite par la session Fable du Xeon pour une session Claude ouverte sur le Mac de Sacha.
Demande de Sacha (12/12) : « j'ai un Mac de libre, ça irait plus vite si on l'utilisait en plus ».

## Le but, en une phrase

Sacha veut **des bots battables adaptés au palier du joueur**, rangés en six classes pour le multijoueur, **sans la main de robot**
(« le mode expert c'était juste pour la science »). Les tranches sont les siennes : E 0-5, D 5-10, C 10-15, B 15-20, A 20-25, S 25-30.
L'unité est le **palier moyen** qu'un bot atteint sur les mêmes 32 courses naturelles (départ au palier 1).

## Où on en est (branche `bots-ecurie`, le 12/12 à 20 h)

17 bots mesurés, tous à main humaine. La liste qui fait foi : `ml/paquet/echelle/classes.json`.

| Classe | Bots | Palier moyen |
|---|---|---|
| E | `premiers-pas`, `novice`, `debutant` | 3,13 · 3,84 · 4,84 |
| D | `apprenti`, `amateur` | 6,78 · 8,59 |
| C | `confirme`, `tout-public`, `solide` | 10,19 · 11,41 · 13,94 |
| B | `habile`, `rapide` | 16,22 · 18,59 |
| A | `tenace`, `affute`, `chevronne`, `avance`, `aguerri` | 21,63 · 21,75 · 23,75 · 23,81 · 24,16 |
| S | `redoutable`, `virtuose` | 25,06 · 28,47 |

`redoutable` (25,06) n'est en classe S que de 0,06 palier : une autre série de courses pourrait le mettre en A.
**L'usine de l'expert tourne de nouveau sur le Xeon depuis 19 h 27** (Sacha : « Oui, relance l'expert ») : le Xeon ne fait plus de mesures de bots.

**Comment ces bots sont faits.** Le niveau d'un bot tient autant à sa main qu'à son cerveau. De `solide` à `virtuose` (sauf `avance`,
le cerveau de l'expert), c'est **le cerveau du tout public `81d95bc8ff16`** avec une main plus ou moins vive :

| Recette (`fabriquer-mains.js`) | Bot | Palier moyen |
|---|---|---|
| `c100` (la main de clavier d'origine) | `tout-public` | 11,41 |
| `c75` | `solide` | 13,94 |
| `c50` | `habile` | 16,22 |
| `c25` | (pas inscrit : 16,16, doublon de `habile`) | — |
| `c0` | `rapide` | 18,59 |
| `m50` | `tenace` | 21,63 |
| `m42` | `affute` | 21,75 |
| `m35` | `aguerri` | 24,16 |
| `m25` | `chevronne` | 23,75 |
| `m17` | `redoutable` | 25,06 |
| `m10` | (sonde 8 courses : 28,9) | — |
| `machine` | `virtuose` | 28,47 |

`cK` = main de clavier avec le temps de réaction à K % ; `mK` = main « machine » (aucun délai de frappe, mais une décision toutes les
6 images comme un humain) avec K % du temps de réaction d'un joueur.

## Installer le Mac (10 minutes)

```
git clone https://github.com/sachaberes-lgtm/CAR-CASH-GIT.git ~/code/CASH-CAR-bots
cd ~/code/CASH-CAR-bots && git checkout bots-ecurie && git checkout -b echelle-mac
node -v        # il faut v24.22.3, la version du Xeon (nvm install 24.22.3)
```

Aucun `npm install` : les mesures n'utilisent que Node. Lire ensuite, dans cet ordre : `CLAUDE.md` (racine), `ml/paquet/LISEZ-MOI.md`
(section « Des bots au niveau du joueur »), `ml/LANCER-ML.md`. Les `.cmd` sont pour Windows : sur le Mac, appeler `node …` directement.

## Le contrôle à faire AVANT toute mesure

Personne n'a encore vérifié qu'un Mac rejoue les mêmes courses que le Xeon. À faire une fois :

```
node ml/usine/usine.js verifier                 # doit finir par « tout est bon »
node ml/usine/tests/echelle.test.js             # 39 contrôles
shasum ml/ecurie/echelle/pilotes/public-machine.js   # doit commencer par 2d912712f11f
node ml/bot/noter.js ml/paquet/echelle/pilotes/premiers-pas-07b56565.js --graines 4 --depart 6007104 --tmax 900 --regime allege --coeurs 4 --sortie /tmp/controle-e.json --force
node ml/bot/noter.js ml/paquet/echelle/pilotes/virtuose-2d912712.js   --graines 4 --depart 6007104 --tmax 900 --regime allege --coeurs 4 --sortie /tmp/controle-s.json --force
```

Attendu, comme sur le Xeon : jeu `e7e1eed4718f` ; `premiers-pas` paliers **5 3 2 3** ; `virtuose` paliers **29 30 29 19**.

- **Identique** : les mesures du Mac et du Xeon se mélangent sans précaution.
- **Empreinte du jeu différente** : ne rien mesurer. Les octets du jeu ne doivent pas changer (`.gitattributes`, `-text`) : chercher pourquoi.
- **Paliers différents avec la même empreinte** : le Mac ne calcule pas au bit près comme le Xeon. Ses mesures restent justes en moyenne,
  mais le dire au Journal, et ne pas compléter une mesure du Xeon avec des courses du Mac (`completer-mesure.js`) ni l'inverse.

## Mesurer un bot

```
node ml/ecurie/echelle/fabriquer-mains.js ml/ecurie/echelle/pilotes/public-machine.js m17 --nom public     # écrit pilotes/public-m17.js
mkdir -p ml/usine/etat/niveaux
nice -n 10 node ml/bot/noter.js ml/ecurie/echelle/pilotes/public-m17.js --graines 32 --depart 6007104 --tmax 900 --regime allege \
     --coeurs <cœurs rapides du Mac> --sortie ml/usine/etat/niveaux/public-m17.json --force
node ml/usine/completer-mesure.js ml/usine/etat/niveaux/public-m17.json ml/ecurie/echelle/pilotes/public-m17.js   # rejoue les courses qui manquent
```

Puis, s'il mérite sa place : une entrée `{rang, nom, dit, source, main:{type:"humain",decision:6,appui:4}}` dans
`ml/paquet/echelle/echelle.json` (`source` = le pilote fabriqué), et

```
node ml/usine/echelle.js mesurer --sans-jouer --depuis ml/usine/etat/niveaux    # adopte la mesure, range, pose la classe, refait classes.json
node ml/usine/tests/echelle.test.js && node ml/usine/usine.js verifier && node ml/usine/essai-niveaux.js
```

Repères de durée sur le Xeon (8 cœurs, 3 courses à la fois) : 32 courses d'un bot faible, 10 minutes ; d'un bot de classe A ou S,
1 h 30 à 2 h. Une sonde de 8 courses (`--graines 8`) coûte quatre fois moins mais se trompe de ± 3 paliers : `habile` sondé à 13,5
a fini à 16,22.

## Ce que le Mac peut faire, par ordre d'utilité

1. **Prendre toutes les mesures de l'échelle**, pour que le Xeon retourne à l'expert (l'usine et l'étude « morts en ville » sont en
   pause depuis 15 h le 12/12, sur ordre de Sacha, pour laisser le PC aux mesures).
2. **Le haut de l'échelle.** Dans l'essai en boucle fermée, les joueurs de palier 26 à 30 n'ont que 42 à 45 % de bots devant eux au
   lieu de 50 %, et l'ajout de `redoutable` n'a rien changé à ce chiffre : la cause est à chercher dans l'essai ou dans l'estimation du
   niveau (`choisir.js`), pas seulement dans le nombre de bots. Un bot vers 26-27 (`m12`, `m14`) comblerait l'écart 25,06 → 28,47.
3. **Suivre le tout public.** Les bots fabriqués sont figés sur le cerveau `81d95bc8ff16`. Quand l'usine promeut un meilleur tout
   public (`ml/paquet/index.json`), il faut refabriquer les neuf mains depuis le nouveau pilote et tout remesurer : c'est le gros
   travail récurrent, et rien ne le fait tout seul aujourd'hui. Un outil qui le fait en une commande serait le bon premier chantier.
4. **Affermir les bots près d'une frontière** : `aguerri` (24,16) est à moins d'un palier de la classe S, `habile` (16,22) à 1,2 de la
   classe C. Sur 32 courses, la moyenne d'un bot fort est connue à ± 1 palier environ.

## Règles (celles de Sacha et du tableau de bord)

- Travailler sur la branche **`echelle-mac`**, la pousser. **Ne pas pousser sur `bots-ecurie`** : la session du Xeon la fusionne en
  avance rapide après avoir vérifié que l'époque de l'usine n'a pas bougé. Jamais rien sur `main` sans le feu vert de Sacha.
- N'écrire que dans `ml/paquet/echelle/`, `ml/ecurie/echelle/`, `ml/usine/etat/` (hors git) et, pour un outil neuf, `ml/usine/`.
- **Ne jamais toucher** : `projection.js`, `ml/evolution/modele.js`, `ml/bot/yeux.js`, `doigts.js`, `piloter.js`,
  `ml/ecurie/expert/` (l'époque `227704033e5e` de la sélection de l'expert en dépend), ni `ml/bot/noter.js` (l'instrument de mesure :
  le changer périme les 17 mesures).
- Ces outils n'ont **jamais tourné sur macOS**. Si une commande casse sur un chemin ou une habitude de Windows, le dire au Journal et
  corriger dans `ml/usine/` seulement, sans contourner dans les fichiers ci-dessus.
- **Aucune main de robot** dans un bot proposé. Le barreau `expert` reste dans `echelle.json` pour mémoire, sans classe.
- Mesurer avant et après tout changement de comportement. Dire ce qui n'a pas été vérifié.
- Tant que le Mac tient l'échelle, le Xeon n'écrit plus dans `ml/paquet/echelle/` : un seul écrivain à la fois.
- Noter l'avancement au Journal du second cerveau (`projets/Cash Car/20 Tableau de bord sessions.md`, dépôt privé
  `sachaberes-lgtm/second-cerveau` : `git pull --rebase`, écrire, `git add`, `git commit`, `git push`). La session multijoueur du Ryzen
  y lit quels pilotes enregistrer.

## Limites connues, pas traitées

- Les paliers sont mesurés en partant du palier 1.
- Personne n'a regardé à l'écran les bots à main vive (`rapide`, `virtuose`, les `mK`) : ils peuvent paraître moins humains.
- `avance` (cerveau de l'expert) pose moins de figures que `rapide` : 10 par course contre 17. Il a été sélectionné pour survivre.
- Les classes E, D et C s'appuient sur d'anciens cerveaux et des mains ralenties ; une course sur deux de `premiers-pas` et de
  `novice` finit sans figure.
- Côté multijoueur, `serveur-multi/classes-bots.json` rangeait encore `tout-public` en B et réservait S au robot le 12/12 à 14 h 45.
