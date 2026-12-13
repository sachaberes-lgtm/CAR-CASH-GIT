# niveaux-par-palier — claude-opus-5-5 — 2026-11-28T19-36-11

facturation : ANTHROPIC_API_KEY · cout : 9.23 $ · 70 outils · fin : success

J'ai corrigé l'épreuve, et les deux témoins passent selon les règles écrites avant de jouer. Celui du grand saut passe de justesse. J'ai joué 45 courses, une à la fois. Tout est dans `ml/ecurie/etude/niveaux-par-palier/`, rien n'est commité et aucun fichier n'a changé ailleurs.

1. **Ce que change la correction.** Le temps ne se compte plus qu'une fois la caisse lancée : au sol, à 85 % de la vitesse que le jeu donne au palier. Le palier ne monte plus tout seul pendant l'épreuve. Jusqu'au palier 10, cela ne change presque rien : la caisse est déjà assez rapide en entrant. Au palier 30, la mise en vitesse dure 1,4 à 7,5 s, et 1 épreuve sur 5 y meurt.
2. **J'ai écarté la montée par marches** (+3 paliers à chaque portail). Pour atteindre le palier 30, le pilote devrait traverser 8 routes intermédiaires. Par le calcul, il arriverait au bout vivant entre 1 fois sur 19 et 1 fois sur 1 300.
3. **Témoin du petit saut (palier 7) : il passe.** Le pilote c0025 y vit 78 s en moyenne sur 6 courses, pour une plage admise de 26 à 162 s.
4. **Témoin du grand saut (palier 10) : il passe de justesse.** Imposé, c0025 vit 62,6 s ; arrivé au palier 10 par lui-même, 32,1 s. Le rapport est de 1,95 (intervalle 0,99 à 3,32) pour une plage admise de 0,4 à 2,5. Ce témoin ne sait pas voir une erreur d'un facteur 2 : l'instrument pourrait surestimer la vie jusqu'à 3 fois.
5. **Essai court, 5 épreuves par palier.** Vie moyenne : 55 s au palier 5, 21 s au palier 13, 20 s au palier 30. Les ordres de grandeur sont fiables, pas les décimales.
6. **Toi, sur tes 16 parties :** tu meurs 0,1 à 0,4 fois par minute aux paliers 1 à 12, et 0,7 à 0,85 fois par minute aux paliers 13 à 20. En comparaison, c0025 meurt 1 fois par minute au palier 5 et 3 fois par minute au palier 30.
7. **Pas encore mesuré :** les paliers 1, 3, 9, 11, 16, 19, 22 et 26, et aucun témoin au-dessus du palier 10.
8. **Le lot complet, prêt et non lancé :** `node ml/ecurie/etude/niveaux-par-palier/jouer.js --lot` depuis la racine du dépôt. Il reste au plus 123 courses, soit 3 à 5 heures sur le Xeon. On peut l'arrêter et le reprendre ; il faut ensuite lancer `analyser.js`, qui marche aussi sur un lot incomplet.
