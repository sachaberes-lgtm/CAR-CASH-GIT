# murs-des-maps-fermees-fin — claude-opus-5-5 — 2026-11-29T01-37-29

facturation : ANTHROPIC_API_KEY · cout : 1.89 $ · 28 outils · fin : success

J'ai écrit `LISEZ-MOI.md` dans le dossier de l'étude. Je n'ai joué ni course ni rejeu, je n'ai fait aucun commit et je n'ai modifié aucun script de l'autre agent.

1. **Les scénarios** : sur 97 morts contre le décor, toutes entrent dans un des six scénarios. `machine` (main sans délai) meurt surtout de rebonds (16), de raccourcis voulus en ville (14), de sauts (11) et de sorties rasantes (8). `temoin` (main humaine) meurt surtout d'embardées en travers (12), de sorties de sous la dalle (12) et de rebonds (8). Le vol mortel dure de 0,13 à 0,61 s.
2. **Évitable ?** Pour les bots réalistes aux paliers bas, oui en principe : Sacha survit à 44 de ses 45 sorties larges dans la grotte, quand `temoin` meurt de 15 sur 77. Pour l'expert au palier 30 à pleine vitesse, rien ne dit qu'un passage sans mort existe. Selon la formule du jeu, le virage le plus serré du canyon ne se tient plus au-dessus de 1,10 × la croisière, et `machine` roule à 1,15 à 1,21 ×. Pourtant ses sorties mortelles ne sont pas plus rapides que celles qu'il survit (1,09 contre 1,18 × au canyon). Au-delà du palier 20, Sacha n'a joué que 0,2 à 0,5 min par map : rien à comparer.
3. **L'essai contre la prédiction** : 48 courses, 0 panne, aux paliers 2 à 13. Les deux tests sont réfutés par leur propre clause.
   - **Ville sans raccourci** : les morts « tour » ne baissent pas (rapport 0,93, de 0,26 à 3,7 ; 5 morts contre 7), donc la prédiction est réfutée. Les sorties par le bord baissent de 27 % (la prédiction demandait au moins 30 %, donc non tenue). Le temps en travers baisse de 30 %, et la caisse vit plus longtemps sur 9 graines sur 12.
   - **Grotte, ligne visée deux fois plus doucement** : le temps en travers ne bouge pas (−3 % ; 6 graines plus bas, 6 plus haut), donc la prédiction est réfutée. Selon la prédiction, c'est alors la main qui met la caisse en travers, pas la consigne du cerveau. Les pièces par minute sont tenues dans les deux tests.
4. **Les pistes, rangées** (aucune n'est jouée) :
   - **n° 1, le rebond après une pose près du bord** (les deux familles) : il vise 24 morts.
   - **n° 2, une main humaine qui anticipe son propre délai** (réalistes) : elle garde le même délai, sans réflexe plus rapide.
   - **n° 3, lever la nitro dans les virages serrés aux paliers 25 à 30** (expert) : c'est la plus fragile, puisque la vitesse ne distingue pas les sorties mortelles des autres.
5. **Ce qui se refait** : les 15 scripts sans course ont été relancés, et leurs sorties (texte et JSON) se refont à l'octet près. Les 31 rejeux des sondes s'étaient refaits à l'identique. Je n'ai retiré aucun chiffre.
6. **Mes ajouts** : un script `juger-prediction.js` qui juge l'essai par paires de graines avec des intervalles, et qui se refait à l'identique. J'ai aussi relancé `analyser-essai.js`, qui a remplacé son bilan écrit à 1 h 24, avant la fin de l'essai.
7. **Ce qui reste incertain** : avec 5 à 8 morts par bras, aucun écart de morts n'est établi. Personne n'a encore regardé de quoi meurent les 48 courses de l'essai, alors que c'est la prochaine mesure, et elle est gratuite. Le tableau de rattrapage du cap vient d'un modèle simple, pas d'une mesure. Les sondes à haut palier ne couvrent que 30 sorties, dont 10 mortelles.
