# Consigne : l'épreuve à palier imposé, corrigée, pour mesurer un niveau à chaque palier moteur

(28/11/2026 au soir, session principale. Agent sans écran, payé sur la clé d'API. Sacha a dit « Oui lance » pour ce travail, 20 $ au plus avec sa relecture.)

## Ce que Sacha veut (ses mots, le 28/11)

- « je veux juste un niveau de bot par palier de moteur […] c'est a dire qu'ils ne meurt pas ou presque pas a un niveau de palier moteur donner et arpes on verra le matchmaking »
- L'expert : « meme au palier 30 a vitesse max il doit etre tellement bon qu'il ne meurt pas ou tres rarement, vu que la vitesse est plaffoner ca devrait etre possible »

Donc un niveau se mesure ainsi : poser un pilote à un palier moteur N, et compter s'il y meurt, et à quel rythme.

## Ce qui existe déjà : lis-le en entier avant tout

`ml/ecurie/etude/experts-palier-30/` : `LISEZ-MOI.md` (la carte du code du jeu au § 1, l'instrument au § 3, le § 10 de la session principale),
`relecture.md`, `epreuve.js`, `jouer.js`, `analyser.js`, `prediction.md`. Cette première épreuve pose le moteur d'un palier au premier portail ; le
jeu bâtit la route suivante pour ce palier ; on compte le temps tenu. Résultat pour le pilote c0025 : 72 s de vie au palier 7, 30 s au 15, 23 s au
22, 15 s au palier 30.

**Ses deux défauts, trouvés par le relecteur, sont ton travail :**

1. **La vitesse n'est pas posée.** La caisse entre dans la route du palier 30 à 20-47 % de la vitesse pour laquelle la route est dessinée, et meurt
   en accélérant. Le temps compté mélange « monter en vitesse » et « tenir à ce palier ».
2. **Le témoin ne contrôle qu'un petit saut** (du palier 2-5 au palier 7). Rien ne dit que l'instrument est juste quand le saut est grand.

## Ce que tu dois produire, dans `ml/ecurie/etude/niveaux-par-palier/`

### A. L'instrument corrigé (`epreuve.js`, repris et adapté de l'ancien : copie-le, ne modifie pas l'ancien dossier)

- **L'horloge ne part qu'une fois le palier « installé ».** À toi de choisir la définition d'après le code du jeu et de la justifier : par exemple
  le premier instant, sur une route bâtie pour le palier N, où la vitesse au sol atteint 85 % de la vitesse de conception de ce palier (`vPalier`).
  Tu peux aussi essayer de poser la vitesse elle-même si le code le permet sans rien casser ; dans ce cas prouve-le dans les journaux.
- Chaque course rend **deux choses séparées** : (a) est-elle morte **pendant la montée en vitesse** (avant l'horloge), et au bout de combien de
  temps ; (b) le temps tenu **après** l'horloge, plafonné à 300 s, et la cause de la mort.
- Comme avant : seconde chance refusée, chaque état posé est relu dans le jeu pendant la course et écrit dans un journal pas à pas.
- Option à étudier, et à garder si elle est plus juste : **monter par marches** (par exemple + 3 paliers à chaque portail) au lieu d'un seul saut.
  Dis laquelle des deux tu retiens et pourquoi, avec les chiffres.

### B. Le témoin d'un grand saut (obligatoire avant toute conclusion)

Au palier 7 on a un témoin naturel. Il en faut un plus haut. Le pilote c0025 atteint naturellement le palier 10 ou plus sur certaines graines
(lis `ml/evolution/banc/etat/courses-2026-48.jsonl`, lignes `id` « temoin » ou « depart » de palier ≥ 10 : elles donnent les graines). Rejoue une
douzaine de ces courses **au naturel, avec la sonde**, pour lire sa vie après avoir atteint le palier 10 par lui-même ; compare à la vie mesurée par
l'instrument au palier 10 imposé (un saut de 5 à 8 paliers). Écris **avant** de jouer, dans `prediction.md`, l'écart qui ferait dire « l'instrument
ne passe pas ce témoin », et la différence que ce témoin est capable de voir avec ce nombre de courses.

### C. Un essai court, puis le lot complet PRÊT mais NON lancé

- Un essai court pour prouver que tout marche : 3 paliers (par exemple 5, 12, 30) × 4 graines.
- `jouer.js --lot` : le lot complet, **prêt à être lancé par la session principale** (ne le lance pas) : paliers 1, 3, 5, 7, 9, 11, 13, 16, 19, 22,
  26, 30, 16 graines par palier, une course à la fois, reprise possible (une course finie n'est pas rejouée), une ligne par course dans
  `courses.jsonl`. Donne dans ton rapport la commande exacte et la durée estimée.
- `analyser.js` : lit `courses.jsonl` et écrit `resultats.json` et un tableau lisible : par palier, la part des courses mortes pendant la montée en
  vitesse, la vie moyenne après l'horloge avec son intervalle, les morts par minute, les causes. Il doit marcher sur un lot incomplet.

### D. La référence humaine : à quel rythme Sacha meurt-il à chaque palier ? (aucune course à jouer)

Ses 16 parties sont dans `ml/bot/etalon/` (les fichiers des 23 et 24/11 ; `ml/bot/etalon/LISEZ-MOI.md` dit lesquelles sont à lui) et dans
`ml/ecurie/etude/echelle-de-bots/parties-28-11/` (6 parties du 28/11, toutes à lui). Avec `partiesDe`, `palierDe` et `SEUILS` de
`ml/bot/mesures.js` et les événements `piece` de chaque partie, calcule pour chaque tranche de paliers (1-3, 4-6, 7-9, 10-12, 13-15, 16-20) le
temps que Sacha y a passé et le nombre de morts qu'il y a eues, donc ses morts par minute à ce niveau, avec un intervalle. C'est ce qui chiffrera
« ne meurt pas ou presque pas » : un bot de niveau N ne doit pas mourir plus souvent au palier N qu'un joueur qui y est à l'aise.
Attention aux secondes chances (une mort rattrapée est une mort) et dis combien de parties portent chaque tranche.

### E. Le compte rendu `LISEZ-MOI.md`, pour un jury qui ne code pas

La question dans les mots de Sacha ; l'instrument corrigé en mots simples ; les deux témoins (passent ou non, avec les chiffres) ; l'essai court ;
la référence humaine ; ce qui reste à mesurer (le lot) ; « Ce que cela ne dit pas » ; la liste de chaque affirmation chiffrée, une par ligne.
Aucune recommandation de suite.

## Les règles strictes

Une vague du banc des gènes (4 courses à la fois) et un essai (2 courses à la fois) tournent sur ce PC. La moindre modification d'un fichier
existant de `ml/` peut les arrêter.

- Tu ne crées ou modifies des fichiers QUE dans `ml/ecurie/etude/niveaux-par-palier/`. Tout le reste est en lecture seule.
- **Aucun commit**, aucune commande git qui écrit. (Cette règle passe avant la phrase générale sur les commits que tu as reçue.)
- Ne lance JAMAIS `banc.js`, `evoluer.js`, `chaine.js`, `boucle.js`, ni aucun `.cmd`. N'arrête aucun processus node que tu n'as pas lancé toi-même.
- Courses : **UNE à la fois**, jamais en parallèle, 45 courses au plus en tout pour toi (témoins et essai court compris). Sous Git Bash, jamais de
  chemin `/c/...` passé à node.
- Graines neuves : 7000000 + 43 × i, sauf pour le témoin naturel du § B, qui rejoue des graines du banc.
- Ménage ton budget : ne relis pas les gros fichiers de sortie en entier, écris des scripts qui les résument. Garde 2 $ pour écrire ton rapport.
- Français partout ; commentaires en `/* … */`. Aucun nom de PC, aucune adresse, aucune clé. « le Xeon » pour ce PC.
- Un chiffre non mesuré se dit « non mesuré ». Si un témoin ne passe pas, dis-le et ne conclus pas.

Ton rapport final à Sacha : dix lignes au plus, en français simple : ce que change la correction, les deux témoins, la référence humaine en une
phrase, et la commande du lot à lancer.
