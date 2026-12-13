# niveaux-par-palier-relecture — claude-opus-5-5 — 2026-11-28T21-07-08

facturation : ANTHROPIC_API_KEY · cout : 2.77 $ · 45 outils · fin : success

Sacha, j'ai refait tous les comptes de l'épreuve « un niveau par palier » avec mes propres scripts. Les chiffres sont justes, mais trois phrases étaient trop fortes ou fausses, et le grand témoin passe seulement à la lettre de la règle. Le lot peut être lancé tel quel.

- **La prédiction** a bien été écrite avant : 5 secondes avant la première course de témoin, avec les seuils des deux témoins.
- **L'horloge est juste** dans les 29 courses : au départ, la voiture est au sol, au bon palier, sur une route faite pour ce palier, au-dessus du seuil. Le palier ne bouge plus ensuite. La seule course où l'horloge ne part jamais (palier 30, morte en accélérant) est comptée à part, pas jetée. En revanche, jusqu'au palier 13, la voiture arrive déjà assez vite : la correction de l'horloge ne change rien à ces paliers.
- **Témoin du palier 7** : il passe (78 s de vie), mais il ne verrait pas une erreur d'un facteur 2.
- **Témoin du palier 10** : il passe la règle écrite avant. Mais le plus probable est que l'épreuve imposée fait vivre la voiture environ 2 fois trop longtemps (62,6 s contre 32,1 s au naturel). Un écart pareil par simple hasard n'arriverait qu'environ 1 fois sur 40. L'auteur disait aussi qu'une erreur d'un facteur 3 ou plus était exclue : c'est faux, un facteur 3 à 5 ne l'est pas.
- **Ta référence de joueur est juste**, retrouvée au chiffre près par une autre méthode : 16 parties, 49 minutes, 18 morts (dont 2 rattrapées par une seconde chance). Tu meurs environ 0,1 à 0,4 fois par minute jusqu'au palier 12, et 0,7 à 0,85 fois par minute aux paliers 13 à 20.
- **Ce qui tombe** :
  - « mêmes résultats que le banc 12 courses sur 12 » : c'est 7 sur 12 ; les 5 autres divergent après une seconde chance que le banc avait prise ;
  - la vitesse au palier 30 repose sur trop peu de relevés : la voiture y est surtout en vol ;
  - deux comptes du lot étaient faux : il reste 123 courses à jouer.
- **Angle mort** : aux paliers 1 et 3, la voiture descend de palier, et l'auteur ne l'avait jamais essayé. J'ai joué 3 courses pour vérifier : le palier tient et l'horloge part bien. Mais elle part alors que la voiture va trop vite, et rien ne le contrôle. Sur une des deux courses au palier 1, la voiture quitte la route juste après l'entrée.
- **Le lot est prêt** : `node ml/ecurie/etude/niveaux-par-palier/jouer.js --lot`. Il joue une course à la fois, ne rejoue pas une course déjà faite, et n'écrit que dans son dossier. Il faut compter environ 3 à 5 heures, plus de 10 heures au pire. L'analyse marche même si le lot est coupé en route.

J'ai joué 4 courses, une à la fois, hors du fichier du lot. J'ai corrigé `LISEZ-MOI.md` (14 passages marqués « relecture », l'original est gardé à côté) et écrit `relecture.md`. Je n'ai rien touché hors du dossier et je n'ai fait aucun commit.
