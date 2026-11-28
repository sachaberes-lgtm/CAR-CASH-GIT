# Le banc des gènes v2 (28/11/2026)

## En une minute

**À quoi il sert.** Le pilote de la sélection porte des « interrupteurs », éteints à la naissance : chacun est une idée de conduite (garder la
nitro avant une sortie, lâcher le volant pour mieux se poser, des secours en vol…). Une course est si capricieuse qu'une seule ne dit rien. Le banc
répond à une question simple : **cette idée, allumée, change-t-elle quelque chose, et dans quel sens ?**

**Comment il fait.**
1. Une **vague** compare 1 à 5 idées (des « bras ») au pilote de départ (le « témoin », c0025), sur les **mêmes courses** (mêmes graines).
2. Avant de jouer, la vague **écrit sa question et, pour chaque bras, ce qu'elle va regarder** (le critère : le palier, la survie, un type de mort,
   les pièces par minute… et, si on veut, une garde : ce que le bras n'a pas le droit de perdre).
   On ne change plus d'avis ensuite : le banc refuse une vague modifiée.
3. Elle regarde après 24 graines, puis toutes les 24, jusqu'à 192. Un bras **s'arrête dès que c'est clair** (« net »), s'il ne change presque
   aucune course (« trop rare »), s'il ne montre rien (« futilité ») ou au bout (« plafond »).
4. Les règles d'arrêt sont faites pour que, si aucune idée ne fait rien, le banc se trompe (un faux « net ») **moins de 5 fois sur 100 par vague**.
   C'est vérifié sur 2 000 vagues simulées (4,2 %).

**Ce qu'un résultat veut dire.**
- **« NET : aide »** = un **candidat**, pas une preuve. Il faut une **seconde vague**, sur des graines neuves, avec ce seul bras et un nombre fixe de
  graines (une « confirmation »). C'est la leçon du coffre : un « +2 paliers » sur des graines rejouées était la chance du gagnant.
- **« rien de net »** ne veut pas dire « ne fait rien » : à 192 graines, le banc voit un effet d'environ un palier 3 fois sur 4.
- **« net sur le critère, garde non tenue »** : le bras fait mieux sur son critère, mais coûte plus que ce que sa garde permettait (par exemple de la
  survie) : pas un candidat.
- **« trop rare »** : l'idée ne change presque aucune course sur ces maps. Essayer une vague sur une map où elle agit (par exemple la grotte).
- Le banc **n'allume jamais rien lui-même** et ne touche pas à la sélection. C'est toi qui décides.

## Lancer une vague

    node ml/evolution/banc/banc.js --vague ml/evolution/banc/vagues/v001-maps-a-decor

- **Vérifier sans jouer** : ajouter `--verifier` (fabrique les pilotes, calcule le plan, écrit `plan.json`, aucune course).
- **Courses à la fois** : `--travailleurs 2` (le défaut). ⚠ Pas de banc sur le Ryzen pendant que la sélection y tourne (la charge fait des pannes).
- **Arrêter** : créer un fichier vide `ml/evolution/banc/etat/STOP`, ou Ctrl+C. **Reprendre** : relancer la même commande (les courses déjà jouées
  viennent du cache, rien n'est rejoué ; les décisions sont les mêmes).
- **Relire le résumé** : `--resume`.

Codes de sortie : 0 fini ; 1 une entrée mal écrite ; 2 une course a mal tourné (yeux changés, erreur du cerveau, carte non appliquée, plus de
10 % de courses non mesurées) : rien n'est conclu ; 3 interrompue (relancer) ; 4 quelque chose a changé depuis le départ (la vague, le code du jeu ou du
pilote, la note) : refaire la vague sous un autre numéro ; 5 un autre banc tourne déjà.

## Écrire une vague

Un dossier `vagues/<nom>/` avec un fichier `vague.json` :

```json
{ "format": "banc-vague-1",
  "numero": 1,
  "nom": "v001-maps-a-decor",
  "question": "Les gènes A des maps à décor font-ils moins mourir à la grotte ?",
  "temoin": "c0025",
  "tmax": 900,
  "carte": "grotte",
  "fixes": {},
  "plan": { "premier": 24, "pas": 24, "plafond": 192, "alpha": 0.05, "futilite": 0.5, "fMin": 0.1 },
  "bras": [
    { "nom": "sortie",  "critere": { "type": "causes", "famille": ["roche", "paroi", "pic", "glace"], "sens": "bas" } },
    { "nom": "rien",    "critere": { "type": "mesure", "cle": "poseCentre", "sens": "haut" } },
    { "nom": "secours", "critere": { "type": "causes", "famille": ["air", "vide"], "sens": "bas" } } ] }
```

- **`numero`** : de 1 à 50 000, **jamais deux fois le même** (il fixe les graines de la vague ; `vagues/INDEX.md` tient la liste des numéros pris,
  même si un dossier est effacé). Le numéro **0** est l'essai `v000-essai` : hors de git, jamais conclu.
- **`carte`** : `null` (la graine tire les maps) ou une map de départ imposée (nuages, ville, jade, espace, grotte, canyon). Seule **la première map**
  est imposée : le jeu tire les suivantes.
- **`fixes`** : des gènes posés chez le témoin **et** chez tous les bras (le seul endroit où la seconde chance, `chancePalierMin`, peut changer).
- **`bras`** : des noms du catalogue `bras.json` (chaque bras y dit pourquoi il existe et quels gènes il change).
- **`critere`** : `palier`, `F`, `E` (la note de la sélection), `mesure` + `cle` (une des 15 mesures des joueurs), `causes` + `famille` (le nombre de
  morts de ces causes, toutes les morts de la partie comptées), `survie`, `vols`, `debit` (les pièces par minute de survie, ci-dessous) ;
  `sens` : `haut` (plus = mieux) ou `bas`.
  **Un compteur n'est jamais un critère** : chez le témoin l'idée est éteinte, son compteur vaut 0, le bras « gagnerait » par construction.
  Les compteurs (combien de fois chaque idée a vraiment agi) sont dans les mesures secondaires.
- **`gardes`** (facultatif, par bras) : voir « La garde » plus bas.

### Le critère « débit » (29/11)

Pourquoi : c0025 meurt à peu près aussi tôt que les joueurs mais ramasse moitié moins de pièces par minute (`ml/ecurie/etude/echelle-de-bots/pieces/`),
et aucun autre critère ne voit un débit. `{ "type": "debit", "sens": "haut" }` = **les pièces de la course ÷ sa survie en secondes × 60**, graine par
graine, apparié au témoin comme la survie.

- **Quelles pièces.** La ligne d'une course ne garde qu'un compte : `pieces`, les pièces de **la fin** de la course (`fin.pieces`, ce que le jeu
  affiche). Les pièces vraiment ramassées (`pieces_ramassees` de `ml/bot/mesures.js`) n'y sont pas, et les ajouter changerait l'époque des courses.
  **La limite** : une seconde chance retire un palier de pièces ; sur une course où elle est prise, le débit est sous-estimé d'environ un palier
  (de 40 à 240 pièces selon le palier). C'est rare (3 courses sur 105 dans l'état du banc du 28/11), et la seconde chance est réglée pareil chez le
  témoin et chez les bras ; les secondaires redonnent l'écart sans ces courses (`secondaires.debit.sansChance`).
- **Sous 20 s de survie, le débit n'est pas lu** (la graine ne compte pas). Sur les 1 250 courses de 900 s du banc d'étude, la plus courte vit 12,3 s
  (la division n'explose jamais) ; 35 vivent moins de 20 s (2,8 %), avec un débit plus bas et plus dispersé (163 pièces/min, écart-type 68, contre
  192 à 266 et 48 à 56 au-delà) : il dit le départ de la route, pas la conduite. Le seuil des mesures des joueurs (60 s) en écarterait 20 %.
- **Ce qu'il ne sépare pas.** La route est plus riche après chaque portail (de 55 à 240 pièces offertes par km) : un pilote qui vit plus longtemps
  ramasse plus par minute sans conduire autrement (corrélation 0,28 entre le log de la survie et le débit, 1 215 courses). Un débit plus haut peut
  donc venir d'une survie plus longue ; un débit plus haut **avec** une survie plus courte, c'est ce que la garde surveille.
- Le débit est dans les mesures secondaires de **toutes** les vagues (`secondaires.debit` : les moyennes, l'écart apparié et son erreur), même quand
  il n'est pas le critère.

### La garde (29/11)

`"gardes": [ { "type": "survie", "sens": "haut", "pasPire": 15 } ]` dans un bras = « ce bras ne peut être dit **NET : aide** que si, sur les graines
qu'il a lues, sa survie moyenne ne perd pas plus de 15 s sur le témoin ». Sinon son verdict s'écrit **« net sur le critère, garde non tenue »**
(`net-garde`), et ce n'est pas un candidat. Jusqu'à 3 gardes par bras ; types : `palier`, `survie`, `vols`, `causes`, `mesure`, `debit` (pas F ni E) ;
`pasPire` est dans l'unité de la garde (s, palier, mort par course, pièce/min).

- **Elle ne change pas la règle d'arrêt** : le bras s'arrête au même regard, sur la même décision ; la garde est lue à ce moment-là, sur les mêmes
  graines. Elle ne peut que retirer des « NET : aide » : **aucun risque de faux « net-aide » en plus** (vérifié : 1 000 vagues simulées prennent les
  mêmes décisions avec et sans garde, `tests/banc.test.js` b13).
- **Ce qu'elle vaut.** C'est l'écart moyen lu, sans marge statistique : sur peu de graines il est bruité. L'écart de survie apparié a un
  écart-type de 79 à 95 s par graine pour un bras qui change presque toutes les courses (lacheOn, suitOn, slalomOn, gestes5 du banc d'étude,
  96 graines chacun), 50 s pour un bras qui en change un tiers (fuirVite) : à 24 graines, une garde de 15 s sur un bras qui change tout et ne coûte
  rien tombe par hasard environ 1 fois sur 5 ; à 96 graines, environ 1 fois sur 20. Le banc écrit aussi la
  borne à 95 % de cet écart (`borne95`) et dit « tenue de peu » quand cette borne dépasse la limite : une garde tenue de peu se revérifie dans la
  vague de confirmation.
- **Le seuil, relu le 29/11 (le relecteur « banc-debit »), sur les mêmes 1 250 courses** (8 bras qui changent plus de la moitié des courses ;
  écart-type apparié par graine de la survie : médiane 79 s, de 61 à 95 s ; du débit : médiane 61, de 44 à 71 pièces/min ; le témoin vit 123 s en
  moyenne et ramasse 212 pièces/min). **15 s est trop large pour une garde du débit.** Les pièces d'une course ≈ débit × survie : un bras qui gagne
  7 % de débit (15 pièces/min, l'effet que le banc trouve environ 4 fois sur 5 à 192 graines avec l'écart-type médian) et perd 15 s de survie
  (12 %) ramasse environ 6 % de pièces **de moins** au total, et passe la garde. Pour que « net sur le débit, garde tenue » veuille dire « ne
  ramasse pas moins », la garde doit valoir à peu près 123 s × (gain de débit visé ÷ 212) : **10 s** pour le gain que le banc sait voir à
  192 graines. Le prix : un bras qui ne coûte vraiment rien rate une garde de 10 s par hasard environ 4 fois sur 100 à 192 graines (de 1 à 7 selon
  le bras), 11 sur 100 à 96 graines (de 5 à 15) ; avec 15 s : 0,4 et 3 sur 100. Un « net » sur le débit qui s'arrête tôt demande un gain énorme (à
  24 graines, |z| ≥ 7,5, soit environ +90 pièces/min, +40 %) : là, 10 s ou 15 s ne changent rien au total des pièces, et la garde lue sur si peu
  de graines est surtout du bruit (une garde de 10 s y tombe par hasard 1 fois sur 4). Calcul : loi normale de l'écart moyen, écart-type ÷
  racine(n) ; pas simulé course par course.
- Une garde écrite seulement dans la question (comme celle de `slalom` dans v001) n'est pas lue par le banc : elle se juge à la main.

Exemple (la vague 2 annoncée le 28/11 : cinq réglages de l'étude des pièces, jugés sur le débit, gardés sur la survie) :

```json
{ "format": "banc-vague-1", "numero": 2, "nom": "v002-debit",
  "question": "Les cinq reglages de l etude des pieces font-ils ramasser plus de pieces par minute, sans mourir plus tot ?",
  "temoin": "c0025", "tmax": 900, "carte": null, "fixes": {},
  "plan": { "premier": 24, "pas": 24, "plafond": 192, "alpha": 0.05, "futilite": 0.5, "fMin": 0.1 },
  "bras": [
    { "nom": "nitro-sol",   "critere": { "type": "debit", "sens": "haut" }, "gardes": [ { "type": "survie", "sens": "haut", "pasPire": 10 } ] },
    { "nom": "vise-large",  "critere": { "type": "debit", "sens": "haut" }, "gardes": [ { "type": "survie", "sens": "haut", "pasPire": 10 } ] },
    { "nom": "racc-fermes", "critere": { "type": "debit", "sens": "haut" }, "gardes": [ { "type": "survie", "sens": "haut", "pasPire": 10 } ] },
    { "nom": "fig3",        "critere": { "type": "debit", "sens": "haut" }, "gardes": [ { "type": "survie", "sens": "haut", "pasPire": 10 } ] },
    { "nom": "nitro-decor", "critere": { "type": "debit", "sens": "haut" }, "gardes": [ { "type": "survie", "sens": "haut", "pasPire": 10 } ] } ] }
```

(Un exemple, pas une vague écrite : le numéro 2 et les seuils sont à décider avant de la jouer ; 10 s : voir « Le seuil » ci-dessus.)

**Ce que vaut le débit comme critère** (relu le 29/11 sur les 1 250 courses du banc d'étude, 96 graines par bras, aucune course jouée) :
- *Le seuil de 20 s ne favorise presque pas un bras qui meurt tôt.* Une graine n'est perdue que d'un côté (le bras sous 20 s et pas le témoin, ou
  l'inverse) 0 à 3 fois sur 96 selon le bras ; 3 graines sur 96 sont sous 20 s chez le témoin et chez presque tous les bras (le départ de ces
  routes). L'écart lu avec et sans le seuil diffère d'au plus 1,8 pièce/min (slalomOn −28,5 contre −30,3 ; gestes5 −37,2 contre −35,5), contre un
  effet visible d'environ 15.
- *L'effet que le banc voit* environ 4 fois sur 5 (5 bras ; (c + 0,84) × écart-type ÷ racine(n)) : à 192 graines, 11 à 18 pièces/min (médiane 15,
  7 % du témoin) ; dans une vague dont le plafond serait 96 graines, 16 à 25 (médiane 21).
- *Il voit de vrais effets* : slalomOn et gestes5 y ramassent 29 et 37 pièces/min de moins que le témoin (z −4,5 et −5,3, 92 graines lues), alors
  que leur survie bouge à peine (+4 s et −0,4 s).
- *Faux « net » avec les vrais écarts* : 4 000 vagues de 5 bras tirés parmi les 12 bras du banc d'étude, leurs écarts appariés recentrés (aucun
  effet ; les courses identiques restent à 0) et retirés graine par graine avec remise, jugés par la règle du banc (`plan.decision`) : **3,9 %
  [3,3 ; 4,5]** de vagues avec un faux « net » ; les 157 faux « net » s'arrêtent tous entre 96 et 192 graines.

## Ce que le banc écrit (dans le dossier de la vague)

| fichier | ce qu'il dit |
|---|---|
| `plan.json` | la vague telle qu'au départ : les pilotes (leur identifiant), le plan, les graines, l'époque ; la reprise compare tout à lui |
| `regards.json` | chaque regard : pour chaque bras, les graines lues, la part de courses changées, l'écart, sa décision |
| `resume.txt` | **pour toi** : pendant la vague, seulement l'avancement (aucun chiffre : on ne conclut rien d'une lecture en cours) ; à la fin, une ligne par bras, ce qu'on peut dire et ce qu'on ne peut pas dire |
| `resultat.json` | les verdicts, l'écart au premier regard (l'écart à l'arrêt est gonflé par l'arrêt tôt), les mesures secondaires (« ne décident rien ») |
| `journal.md` | le portfolio : la question, les bras et pourquoi, le plan et ses nombres, chaque regard, les verdicts, le coût |

Et `vagues/INDEX.md` : une ligne par vague conclue, les numéros pris, et le nombre de faux « net » qu'on attend par hasard sur toutes les vagues
(5 % par vague : sur 10 vagues, environ un demi).

Les vagues vont dans git (elles sont légères) ; `etat/` (le cache des courses) jamais.

## Les détails (pour qui relit le code)

- Le contrat : `ml/evolution/notes/genes-v4.md` § 6 et § 8.4. Les fichiers : `banc.js` (la ligne de commande, la boucle des regards `derouler`, le
  résultat), `plan.js` (le plan, la constante d'O'Brien-Fleming, la décision, les graines), `criteres.js`, `bras.js`, `rapport.js`.
- **La règle** : à chaque regard, `z = d / se` sur les graines mesurées chez le bras et chez le témoin (`m`) ; arrêt « net » si `|z| ≥ c × √(plafond / m)` ;
  puis « rare » au 1er regard si la part de courses changées est sous `fMin` ; puis « futilité » dès le 2e si `|z| < futilite` ; puis « plafond ».
  `c` : la constante d'O'Brien-Fleming au risque `alpha / k` (Bonferroni sur les `k` bras), par simulation de la marche aléatoire aux temps des
  regards (200 000 chemins, `mulberry32(20261128)`, dichotomie à 40 pas). Pour 24/24/192 et 5 bras : 2,645.
- **« Identique »** = mêmes `empreinte` et `empreinteTouches` (pas `empreinteVues` : un bras qui demande des lois aux yeux a d'autres vues même sans
  conduire autrement).
- **Les graines** : `4 000 000 + 37 × (1 000 × (numero − 1) + i)`. Le reste modulo 37 vaut 4 ; aucune autre plage (entraînement 22, validation 1,
  repli 25, coffre 28, banc d'étude 3, mesures du 27/11 5) ne l'a : aucune graine commune, quelle que soit la longueur des plages.
- **Les mesures du banc** (`tests/banc.test.js`, sans course, une dizaine de secondes) : faux « net » 4,2 % sur 2 000 vagues de 5 bras sans effet
  (102 graines par bras en moyenne) ; un effet de 0,25 écart-type par graine trouvé 74 % des fois (137 graines en moyenne) ; la reprise après un
  arrêt au milieu d'un paquet rend le même résultat.
- **Les tests du 29/11** (débit et gardes, b10 à b13) : la vague v001 telle qu'écrite, jouée sur le faux ordonnanceur par le code d'avant (lu dans
  git) et par celui-ci, rend les mêmes `plan.json`, `regards.json`, `resume.txt` et `journal.md`, et le même `resultat.json` hors la date et
  `secondaires.debit` ; une vague lancée par l'ancien code reprend avec le nouveau. Faux « net » d'une vague de 5 bras jugés sur le débit : 4,6 %
  sur 1 000 vagues simulées.
- **L'époque des courses lit les octets de 10 fichiers** (`ml/bot`, `ml/reel`, `modele.js`, `enfant.js`) : une copie du dépôt dont git a écrit ces
  fichiers avec des fins de ligne CRLF a une autre époque (et une vague y serait refusée en code 4), même si git les dit inchangés. L'époque de la
  note en dépend (elle hache l'époque des courses) : elle change aussi. Relu le 29/11 dans une telle copie : 5 des 10 fichiers y sont en CRLF, les
  10 ont le même texte une fois les fins de ligne ramenées ; `--verifier` sur une copie de v001 y rend le code 4 (les deux époques), et la même
  copie, l'époque d'origine passée au banc et un faux ordonnanceur qui ne sert que le cache copié (aucune course), redonne le même `plan.json` et
  le même premier regard, octet pour octet, puis s'arrête faute de courses au 2e (code 2). Une vague se reprend donc depuis l'arbre où elle est née.
- Le banc d'étude d'avant (`ml/ecurie/etude/banc-des-genes/`) reste tel quel ; le v2 en reprend la façon de jouer (l'ordonnanceur de
  `courses.js`, un dossier d'état à lui, le verrou, STOP, les courses graine par graine) et compte comme le contrat le dit pour le reste.
