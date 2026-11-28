# Consigne : pourquoi les bots meurent contre les murs de la grotte, du canyon et de la ville (autopsie mesurée, sans changer le jeu)

(29/11/2026, 0 h 40, session principale. Agent sans écran, payé sur la clé d'API dans l'enveloppe de 40 $ accordée par Sacha pour la nuit ; ce
travail en prend 12 au plus.)

## Le contexte

Sacha veut deux familles de bots (`ml/ecurie/etude/echelle-de-bots/LISEZ-MOI.md` § 9.1, ses phrases y sont citées) : des bots « réalistes », un
niveau par palier de moteur (« ils ne meurt pas ou presque pas a un niveau de palier moteur donner »), et un **expert** qui, « meme au palier 30 a
vitesse max », « ne meurt pas ou tres rarement » (il peut avoir l'air d'un robot).

L'essai du handicap vient de finir : 6 pilotes × 48 graines, toutes les parties gardées dans
`ml/ecurie/etude/echelle-de-bots/handicap-essai/parties/<pilote>/<graine>.json.gz` (`{resultat, partie, touches}` ; `partie.ech` = un échantillon
toutes les 0,11 s, colonnes `partie.cols` : t, r (numéro de route), m, s, lat, h, kmh, vm, st, sv, doigt, steer, nit, drift, dessous, x, y, z ;
`partie.ev` = pièces, décollages, poses, morts, seconde chance ; `partie.routes[r]` = la map et le tracé). Deux pilotes comptent ici :
- `temoin` : le champion c0025 avec sa main « clavier » (réaction humaine) ;
- `machine` : le même cerveau avec la main sans délai. Il monte au palier 30 dans 17 courses sur 48.

Deux outils de cette nuit, à lire et à relancer (`ml/ecurie/etude/echelle-de-bots/main-decomposee/`) : `vie-par-palier.js` (morts par minute par
tranche de paliers) et `morts-par-map.js` (le même compte, par map). Ce qu'ils disent :

| pilote, paliers | où il meurt |
|---|---|
| machine, palier 30 : 22 morts en 13,2 min | **grotte : 10 morts en 1,5 min** (9 « roche », 1 « lave ») ; **canyon : 9 morts en 2,5 min** (9 « paroi ») ; les quatre autres maps (espace, jade, ville, nuages) : 3 morts en 9,3 min |
| machine, paliers 21 à 29 : 34 morts en 34,4 min | grotte 11 (8 roche), canyon 9 (8 paroi), ville 7 (3 tour, 4 air) |
| machine, paliers 1 à 20 : 30 morts en 177 min | ville 16 (14 « tour »), canyon 5 (paroi), grotte 3 (roche) |
| temoin, paliers 1 à 9 : 35 morts en 87 min | grotte 11 (10 roche), ville 10 (8 tour), canyon 6 (paroi) |
| temoin, paliers 10 à 20 : 19 morts en 11,6 min | grotte 8 (7 roche), ville 6 (tour) |

Donc : ce qui sépare ces pilotes d'un expert, et le témoin d'un niveau plus haut, ce sont surtout **trois façons de mourir contre le décor** :
la roche de la grotte, la paroi du canyon, la tour de la ville. Les six dernières parties de Sacha (paliers 6 à 20,
`ml/bot/etalon/cashcar-parties-2026-11-28-*.json`, même format d'échantillons) finissent d'ailleurs par deux parois, deux tours et une roche.

Ce qui existe déjà, à lire avant d'écrire une ligne : `ml/ecurie/etude/experts-palier-30/LISEZ-MOI.md` (ce que le code du jeu dit du palier, § 1 ;
`morts.js`), `ml/ecurie/etude/maps-a.md` et `maps-b.md` (les maps), `ml/ecurie/etude/morts.md`, `ml/ecurie/agents/tmp-voltige/etude-grotte-canyon/`
(une étude plus ancienne sur ces deux maps), `ml/bot/README.md` (les yeux, la main, le contrat du cerveau), et le texte du pilote
(`ml/ecurie/etude/echelle-de-bots/handicap-essai/pilotes/machine.js`, `temoin.js`).

## Les trois questions

1. **Le mécanisme.** Pour chaque mort « grotte/roche », « canyon/paroi » et « ville/tour » des pilotes `machine` et `temoin` (une centaine), que
   s'est-il passé dans les 5 dernières secondes ? Classe-les par scénario, avec des comptes : au sol ou en vol ; sortie par le bord puis choc, ou
   choc sur la route ; après une pose ; dans un virage (courbure du tracé) ou en ligne droite ; vitesse par rapport à la vitesse du palier ; nitro
   tenue ou non ; volant à fond ou non ; écart à l'axe. Écris les scénarios après avoir regardé les données, pas avant, et dis combien de morts
   n'entrent dans aucun.
2. **Est-ce évitable, et par quoi ?** Pour les scénarios qui pèsent le plus : ce que le pilote voyait (rejoue quelques courses avec la vue, option
   `trace` de `course()` dans `ml/bot/piloter.js`, ou une sonde `temoin`) : l'obstacle était-il dans sa vue, depuis combien de temps, et qu'a-t-il
   commandé ? Puis la mécanique : à la vitesse du palier 30, quel rayon de virage la voiture peut-elle tenir, quelle place laisse le couloir de la
   grotte ou du canyon, combien de temps avant le choc faut-il agir ? Dis clairement si un passage sans mort existe à pleine vitesse, ou s'il faut
   lever la nitro, ou si rien ne le dit. Compare avec ce que fait Sacha dans la grotte, le canyon et la ville dans ses 16 parties (vitesse, nitro,
   écart à l'axe, vols) : fait-il quelque chose que le bot ne fait pas ?
3. **Les pistes, sans les coder dans le pilote de référence.** Trois pistes au plus, rangées, chacune avec : ce qu'elle changerait (un gène
   existant, une règle nouvelle, la vue), le scénario qu'elle vise et le nombre de morts concernées, **une prédiction chiffrée**, et la mesure la
   moins chère qui la départagerait. Si une piste se teste par un réglage simple d'un pilote copié dans ton dossier, tu peux la jouer (voir les
   limites) : écris alors `prediction.md` **avant** la première course, avec l'heure.

## Ce que tu produis, dans `ml/ecurie/etude/murs-des-maps-fermees/` (dossier neuf)

- `LISEZ-MOI.md` : « En une minute » d'abord (ce qui tue, si c'est évitable, la piste n° 1), puis les trois questions, une section « ce que cela
  ne dit pas », et à la fin chaque affirmation chiffrée, une par ligne, avec la commande qui la redonne. Français simple, pour un jury qui ne
  code pas ; les mots du métier expliqués en une demi-phrase.
- Tes scripts (commentés en français, `/* … */`), leurs sorties dans `sorties/`, `prediction.md` si tu joues un essai.

## Les règles strictes

- **Le jeu ne change pas** : rien dans `code/`, `VERSION PRINCIPALE/`, ni dans `ml/bot/`, `ml/reel/`, `ml/evolution/` (ces fichiers fixent
  l'empreinte des courses de la sélection). Tu ne crées des fichiers QUE dans ton dossier. Tu ne modifies aucun fichier existant.
- Tu n'arrêtes aucun processus. D'autres lots tournent sur ce PC (8 cœurs, 5 pris) : **une course à la fois**, jamais deux. Tu ne lances ni
  `jouer.js` d'un autre dossier, ni `banc.js`, ni `evoluer.js`, ni `chaine.js`, ni `boucle.js`.
- Limites de calcul : au plus 40 rejeux de courses déjà jouées (pour regarder la vue ou sonder), et au plus 60 courses d'un pilote modifié,
  `tmax` 900 s au plus, régime allégé (`ouvrir({regime:'allege'})`, la recette est dans `handicap-essai/course.js`). Une course se rejoue à
  l'identique avec le même texte de pilote et la même graine : vérifie-le une fois (empreinte) avant de te fier à un rejeu.
- **Aucun commit**, aucune commande git qui écrit.
- Mesure avant d'écrire : une affirmation sans compte ne va pas dans le LISEZ-MOI. Un intervalle ou un « n sur N » à côté de chaque taux. Si
  l'échantillon est trop petit pour conclure, écris-le.
- Aucune main plus rapide qu'un humain n'est candidate pour les bots « réalistes » (règle de Sacha : « pas de reflexes surhumains ») ; pour
  l'expert, tout est permis. Dis toujours pour quelle famille vaut une piste.
- Ménage ton budget : ne lis pas les parties à l'écran, écris des scripts ; garde 1,5 $ pour le LISEZ-MOI et ton rapport.
- Français partout. Aucun nom de PC, aucune adresse, aucune clé. Les deux PC s'appellent « le Xeon » (celui-ci) et « le Ryzen ».

Ton rapport final : douze lignes au plus : les scénarios et leurs comptes, la réponse à « évitable ? », les pistes rangées avec leur prédiction,
ce que tu as joué, ce qui reste incertain.
