# handicap-depouillement — claude-opus-5-5 — 2026-11-28T19-45-33

facturation : ANTHROPIC_API_KEY · cout : 6.34 $ · 51 outils · fin : success

Le script de dépouillement est écrit et il tourne. Je l'ai lancé sur l'essai encore en cours, donc le rapport actuel est **provisoire** : 21 graines complètes sur 48, et un juge allégé à 10 tirages au lieu de 200. Aucune course jouée, aucun processus arrêté, aucun commit. Rien n'a été écrit hors de `handicap-essai/analyse/` ; j'avais créé un dossier vide au mauvais endroit, je l'ai supprimé aussitôt.

1. **Ce que calcule `analyse/depouiller.js`** :
   - (a) les écarts au témoin sur les mêmes graines, intervalle à 99 % sur 2 000 tirages, « descend », « trop rare » et l'ordre machine ≥ témoin > fautes ;
   - (b) `juge-calibre.js` lancé sans changement, sorties envoyées dans `analyse/juge/` : témoins de l'instrument, puis B1 et B2 à 60 s et 120 s, avec « pas trahi » exigé ;
   - (c) les morts avant 66 s, le dernier vol, les causes par map ;
   - (d) les six règles d'abandon, puis le verdict de chaque pilote et chaque pari du concepteur, « tenu » ou non.
2. **Vérifié** : sur les parties de Sacha, le script retrouve les chiffres de `prediction.md` (16 parties, 4 morts avant 66 s, 9 vols courts sur décor, 3 vols de 5 s et plus). Je n'ai pas relancé `dernier-vol.js`, parce qu'il écrit dans le dossier de l'essai : sa règle est refaite avec la même fonction `volsDe`.
3. **État provisoire, aucun verdict** : les témoins de l'instrument passent, les six pilotes sont « trahis » (témoin compris), et main-lente est la seule molette qui descend pour l'instant (−2,5 paliers).
4. **Ambiguïtés**, chaque fois tranchées du côté le plus sévère pour la molette ; elles sont toutes listées dans `RAPPORT.md` :
   - « −35 s de survie médiane » peut se lire comme l'écart des médianes ou la médiane des écarts : j'exige les deux ;
   - les seuils sont lus sur l'estimation, pas sur la borne de l'intervalle ;
   - une case « indécise » entre 60 s et 120 s ne compte pas comme « pas trahi » ;
   - en B2, « se voit » sans sens net ne compte pas comme réussi ;
   - « trop rare » et (c) bloquent aussi le verdict, alors que `prediction.md` ne les y lie pas.
5. **Durée** : le passage léger a pris environ 22 minutes. Le passage final (200 tirages, 48 graines) n'est pas mesuré : je l'estime entre 1 h 30 et 3 h.

**Commande à relancer, depuis la racine, une fois les 288 courses finies :**
`node ml/ecurie/etude/echelle-de-bots/handicap-essai/analyse/depouiller.js`

L'option `--reprendre-juge` réécrit le rapport sans relancer le juge. Si l'essai n'est pas fini, elle limite tout aux graines déjà jugées.
