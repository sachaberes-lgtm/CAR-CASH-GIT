# Consigne : écrire le dépouillement de l'essai du handicap (sans jouer une course)

(28/11/2026 au soir, session principale. Agent sans écran, payé sur la clé d'API ; Sacha a accordé 40 $ pour la nuit, ce travail en prend 9 au plus.)

## Le contexte

L'essai du handicap tourne en ce moment : `ml/ecurie/etude/echelle-de-bots/handicap-essai/jouer.js` joue 288 courses (6 variantes du pilote c0025 ×
48 graines, 2 à la fois), une ligne par course dans `courses.jsonl`, la partie complète dans `parties/<variante>/<graine>.json.gz`. Il finira vers
minuit. **Tout ce qu'il faut regarder a été écrit et commité avant de jouer** dans `prediction.md` (lis-le en entier, avec `LISEZ-MOI.md`,
`variantes.json`, `seances.json`, `juge-calibre.js` et `relecture-juge.js`). Il manque une seule chose, que le relecteur a signalée : **le script
qui dépouille**. C'est ton travail.

Depuis, Sacha a tranché (`../LISEZ-MOI.md` § 9.1) : les bots conduiront **en direct**, donc la règle d'abandon n° 3 (« fantômes ») ne joue pas ; et
il veut « un niveau de bot par palier de moteur ». Cela ne change pas les critères de `prediction.md` : tu les appliques tels qu'écrits.

## Ce que tu dois produire, dans `ml/ecurie/etude/echelle-de-bots/handicap-essai/analyse/` (dossier neuf)

1. `depouiller.js` (lancé depuis la racine du dépôt), qui lit `courses.jsonl` et `parties/` et applique `prediction.md` **à la lettre** :
   - **(a) l'ordre** : pour chaque variante, la différence appariée au témoin sur les mêmes graines (palier moyen, survie médiane), par tirage des
     graines (2 000 tirages), intervalle à 99 % ; « descend » selon les seuils écrits (−1,5 palier ou −35 s) ; « trop rare » (plus de la moitié des
     courses identiques au témoin, même empreinte) ; l'ordre exigé machine ≥ témoin > fautes.
   - **(b) la ressemblance** : les témoins de l'instrument d'abord (nul, Sacha contre lui-même, positifs), puis B1 et B2, à T = 60 s et T = 120 s,
     avec le juge tel qu'il est (`juge-calibre.js` : réutilise son code, par `require` s'il exporte ce qu'il faut, sinon en le lançant avec ses
     options ; ne le modifie pas et ne le recopie pas en le changeant). Le critère retenu par le relecteur : une molette doit atteindre « pas trahi ».
   - **(c) meurt comme un joueur** : la part des morts avant 66 s, le dernier vol (`dernier-vol.js`), les causes par map, comme écrit.
   - **(d) les règles d'abandon** : dis, règle par règle, si elle joue.
   - Il doit marcher sur un essai **incomplet** : il dit alors « PROVISOIRE : n graines complètes sur 48 » en tête et ne rend aucun verdict final.
     Une graine ne compte que si ses six variantes sont finies.
2. Il écrit `analyse/resultats.json` et `analyse/RAPPORT.md` : un tableau par critère, puis, pour chaque variante, le verdict au sens de
   `prediction.md`, chaque prédiction du concepteur à côté de ce qui est mesuré (tenue ou non), et une section « Ce que l'essai ne dit pas »
   reprise de `prediction.md`. Français simple, pour un jury qui ne code pas. Aucune recommandation de suite.
3. Lance-le toi-même sur ce qui est déjà joué pour vérifier qu'il tourne (le rapport sera donc provisoire). La session principale le relancera
   quand les 288 courses seront finies : donne la commande exacte dans ton rapport.

## Les règles strictes

- Tu ne joues **aucune course**. Tu n'arrêtes aucun processus. Tu ne lances ni `jouer.js`, ni `course.js`, ni `banc.js`, ni `evoluer.js`.
- Tu ne crées des fichiers QUE dans `handicap-essai/analyse/`. Tu ne modifies aucun fichier existant, surtout pas `prediction.md`, `courses.jsonl`,
  `seances.json`, `juge-calibre.js`. Si un outil existant écrit ailleurs par défaut (par exemple dans `sorties/`), passe-lui une sortie dans
  `analyse/` ou lis son résultat sans le relancer.
- **Aucun commit**, aucune commande git qui écrit. (Cette règle passe avant la phrase générale sur les commits que tu as reçue.)
- Le PC est chargé (7 courses en même temps) : tes calculs doivent rester légers ; si le juge est long, limite d'abord le nombre de tirages pour
  l'essai et laisse la valeur de `prediction.md` par défaut pour le passage final.
- Ménage ton budget : ne lis pas les parties une à une à l'écran, écris des scripts. Garde 1,5 $ pour ton rapport.
- Français partout ; commentaires en `/* … */`. Aucun nom de PC, aucune adresse, aucune clé.
- Si un critère de `prediction.md` est ambigu, ne tranche pas en silence : applique la lecture la plus sévère pour la molette et écris l'ambiguïté
  dans le rapport.

Ton rapport final : dix lignes au plus : ce que le script calcule, ce qui est provisoire, les ambiguïtés trouvées, la commande à relancer.
