# Consigne : finir l'étude « murs des maps fermées » (dépouiller l'essai, écrire le LISEZ-MOI) — aucune nouvelle enquête

(29/11/2026, vers 2 h, session principale. Agent sans écran, payé sur la clé d'API dans l'enveloppe de 40 $ accordée par Sacha pour la nuit ; ce
travail en prend 7 au plus.)

## La situation

Un premier agent a mené l'étude `ml/ecurie/etude/murs-des-maps-fermees/` selon la consigne `ml/ecurie/consignes-agents/murs-des-maps-fermees.md`
(lis-la : elle dit le contexte, les trois questions, ce qu'il faut produire et les règles). Il a écrit 22 scripts, leurs sorties (`sorties/*.txt`
et `*.json`, `sorties/sondes/`), une prédiction (`prediction.md`, écrite à 0 h 49 avant la première course) et lancé un essai de 48 courses
(`lot-essai.sh`, `essai.js`, `pilotes/`, résultats dans `sorties/essai/`). **Il a atteint son plafond de dépense avant d'écrire le `LISEZ-MOI.md`
et son rapport.** L'essai, lui, a continué et il est fini quand tu lis ceci (la dernière ligne de `sorties/essai/courses.jsonl` est `FINI` ;
si ce n'est pas le cas, attends-le par une seule commande qui boucle sur `grep`, sans rien lancer d'autre).

Tu n'as pas sa mémoire : tout ce qu'il a compris est dans ses scripts (lis leurs en-têtes) et dans leurs sorties.

## Ton travail, dans cet ordre

1. **Lis** `prediction.md`, les en-têtes des scripts et toutes les sorties texte (`sorties/*.txt`, 50 ko en tout). N'ouvre pas les `.json` ni
   `sorties/sondes/` à l'écran.
2. **Écris tout de suite un premier `LISEZ-MOI.md` complet** à partir de ces sorties (voir le plan plus bas), avant toute autre dépense. Tu le
   corrigeras ensuite. C'est la seule chose qui ne doit pas manquer à la fin.
3. **Vérifie** que les sorties se refont : relance les scripts légers qui ne jouent aucune course (ceux qui lisent les parties gardées ou les
   sondes déjà écrites) et compare avec `sorties/`. Un chiffre du LISEZ-MOI qui ne se refait pas est retiré ou signalé. Ne relance ni `sonde.js`
   en lot, ni `lot-sondes.sh`, ni `lot-essai.sh`, ni `essai.js`.
4. **Dépouille l'essai** avec `analyser-essai.js` (complète-le s'il est inachevé) et applique `prediction.md` **à la lettre** : pour chaque
   prédiction chiffrée, la valeur mesurée, « tenue » ou « non tenue », et la clause « réfutée si » ; par paires de graines, avec un « n sur N » ou
   un intervalle à côté de chaque taux. Si une ligne de `prediction.md` est ambiguë, prends la lecture la plus sévère pour la piste et écris
   l'ambiguïté. Aucun verdict au-delà de ce que 12 graines par bras permettent.
5. **Corrige le `LISEZ-MOI.md`** avec les points 3 et 4.

## Le plan du `LISEZ-MOI.md` (français simple, pour un jury qui ne code pas ; chaque mot du métier expliqué en une demi-phrase)

- **En une minute** : ce qui tue contre le décor, si c'est évitable, ce que l'essai a montré, la piste n° 1.
- **1. Le mécanisme** : les scénarios et leurs comptes (`scenarios.txt`, `autopsie.txt`, `sorties-de-route.txt`, `apres-sortie.txt`,
  `chaine-vols.txt`), pour le pilote `machine` et pour `temoin`, par map ; combien de morts n'entrent dans aucun scénario.
- **2. Est-ce évitable ?** : ce que le pilote voyait et commandait (`bilan-sondes.txt`, `bilan-machine.txt`, `ligne-excentree.txt`,
  `approche-bord.txt`, `cap-au-sol.txt`) ; la mécanique (`mecanique.txt` : rayon tenu, plus petit virage, erreur de cap rattrapable avec et sans
  délai de main) ; la gravité d'une sortie selon son angle (`letalite-angle.txt`) ; ce que fait Sacha (`comparer-sacha.txt`,
  `sorties-de-route-sacha.txt`, `vitesse-laterale.txt`). Dis clairement, pour l'expert au palier 30 puis pour les bots « réalistes » : un
  passage sans mort existe-t-il à pleine vitesse, à quelle marge, ou rien ne le dit.
- **3. L'essai** : ce qui a été joué, la prédiction, le résultat, ligne par ligne.
- **4. Les pistes** : trois au plus, rangées ; pour chacune la famille visée (expert, réalistes, ou les deux), le scénario visé et le nombre de
  morts concernées, une prédiction chiffrée, la mesure la moins chère qui la départagerait. Aucune n'est codée dans le pilote de référence.
- **5. Ce que cela ne dit pas.**
- **6. Chaque affirmation chiffrée, une par ligne**, avec la commande qui la redonne.

## Les règles strictes

- **Aucune course, aucun rejeu.** Tu ne joues rien : l'essai est fini, les sondes sont écrites. Tu n'arrêtes aucun processus.
- Tu n'écris QUE dans `ml/ecurie/etude/murs-des-maps-fermees/`. Tu ne modifies ni `prediction.md`, ni `sorties/essai/courses.jsonl`, ni les
  sorties des sondes. Si tu corriges un script de l'autre agent, dis-le dans le LISEZ-MOI (lequel, pourquoi).
- **Aucun commit**, aucune commande git qui écrit.
- Le jeu ne change pas : rien dans `code/`, `VERSION PRINCIPALE/`, `ml/bot/`, `ml/reel/`, `ml/evolution/`.
- Une affirmation sans compte ne va pas dans le LISEZ-MOI. Si l'échantillon est trop petit pour conclure, écris-le. Ne présente pas comme
  établi ce que seules 4 à 8 sondes montrent : donne le compte.
- Aucune main plus rapide qu'un humain n'est candidate pour les bots « réalistes » (règle de Sacha : « pas de reflexes surhumains »).
- Ménage ton budget : garde 1,5 $ pour corriger le LISEZ-MOI et écrire ton rapport.
- Français partout ; commentaires en `/* … */`. Aucun nom de PC, aucune adresse, aucune clé. Les deux PC : « le Xeon » et « le Ryzen ».

Ton rapport final : douze lignes au plus : les scénarios et leurs comptes, la réponse à « évitable ? », le résultat de l'essai contre la
prédiction, les pistes rangées, ce qui ne se refait pas ou reste incertain.
