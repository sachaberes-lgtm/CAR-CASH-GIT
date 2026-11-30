# La prédiction, écrite avant toute course d'épreuve (28/11/2026)

Ce fichier est écrit après 4 courses de mise au point et avant la première course d'épreuve. Il n'est pas commité (la consigne interdit tout commit) :
sa seule preuve d'antériorité est l'heure du fichier et l'ordre des sorties dans `sorties/`.

## Ce qui a déjà été vu (mise au point, 4 courses)

| n° | graine | ce qui est joué | ce que cela a montré |
|---|---|---|---|
| 1 | 6000000 | `pilote-voltige.js`, naturel, sans sonde | palier 5, 277 pièces, 83,1 s, mort « air », empreinte `111f508c32c9` |
| 2 | 6000000 | le texte du témoin du banc (`6d76492dc893.js`), naturel, sans sonde | la même course, mêmes trois empreintes : les deux textes conduisent pareil |
| 3 | 6000000 | le même, avec la sonde et la seconde chance refusée | la même course, mêmes trois empreintes : lire ne change rien |
| 4 | 6000041 | palier 15 imposé au premier portail | l'instrument marche : route d'après bâtie au palier 15 (`DUREE_NOTE.eng` = 14), 74,1 s tenues, mort « roche » |

La course 4 est un palier intermédiaire vu avant cette prédiction : elle ne compte ni dans le témoin ni dans le palier 30, et sera montrée à part.
Elle m'a appris deux choses dont la prédiction tient compte : c0025 a tenu 74 s à un palier 15 imposé, et 1 s de jeu y coûte environ 1,6 s de
calcul (contre 0,5 s avant l'imposition).

## L'instrument, tel qu'il sera utilisé (plus rien n'y change après ce fichier)

- Le pilote : le texte du témoin du banc (c0025), seconde chance refusée.
- La course part normalement. Une demi-seconde avant le premier portail, l'instrument appelle le crochet du jeu `dbgTremble({tier:N-1})` : le moteur
  devient celui du palier N, les pièces de la course deviennent le seuil de ce palier. Rien d'autre n'est écrit (bras « zone 5 » : le compteur de
  portails aussi).
- Le portail bâtit la route suivante : le jeu la bâtit donc pour le palier N. Le temps « tenu » se compte de l'entrée dans cette route à la mort,
  300 s au plus.
- Une course d'épreuve est **valide** si : la route d'après a été bâtie au palier imposé (lu dans `DUREE_NOTE[zone].eng`, que le jeu écrit en
  bâtissant) ; le palier lu toutes les 2 s ne redescend jamais sous N ; une seule mort ; aucune erreur de la sonde.
- Une course morte avant son premier portail n'a pas d'épreuve : sa graine est écartée pour tous les bras (la course d'avant l'imposition est la
  même dans tous les bras). Une course morte entre l'imposition et l'entrée dans la route neuve est comptée à part, hors du temps tenu.

## (a) Le témoin : palier 7 imposé contre palier 7 naturel

**La référence naturelle** vient du banc des gènes, pas de mes courses : 154 courses du témoin c0025 (`reference-banc-temoin.jsonl`, copie figée de
`ml/evolution/banc/etat/courses-2026-48.jsonl`, graines 4000000 à 4037333, même jeu, même simulateur). 72 atteignent le palier 7 (400 pièces).
Le banc ne garde que la fin des courses : l'instant où le palier 7 est atteint n'y est pas. La vie restante après le palier 7 est donc encadrée
(`reference-naturelle.js`) :

| estimation | toutes les courses | sans celles qui ont pris la seconde chance |
|---|---|---|
| « linéaire » (pièces à débit constant) | 81,6 s en moyenne (72 courses) | 55,7 s (58 courses) |
| vie restante des courses en vie à 105 s | 74,7 s (75 courses) | 51,7 s (61 courses) |

L'épreuve refuse la seconde chance ; le témoin du banc la prend au palier 12 et plus (14 courses). « Toutes » compte donc trop long, « sans »
écarte les meilleures courses et compte trop court. **Référence retenue : 65 s de vie restante en moyenne, avec une incertitude de 52 à 82 s.**

Le palier 7 naturel se joue sur la 2e route (les courses finies aux paliers 7 et 8 ont vu 2,3 cartes en moyenne) : imposer au premier portail
met le palier 7 imposé sur la même zone (zone 1) que le naturel.

**Le critère.** Pour le palier 7 imposé : vie moyenne estimée = temps tenu total ÷ nombre de morts (les courses coupées à 300 s comptent leur temps,
pas de mort).
- **Le témoin passe** si cette vie moyenne est entre **26 s et 162 s** (65 s divisé ou multiplié par 2,5), ET si toutes les courses des graines
  arrivées au portail sont valides, à une près.
- **Le témoin ne passe pas** hors de cette plage, ou si 2 courses ou plus sont invalides pour une raison d'instrument. Alors rien n'est conclu sur
  le palier 30.

**Ce que ce témoin sait voir** (`puissance.js`, vies exponentielles, 10 courses) : il passe dans 99 % des cas si l'instrument ne change rien ; il
ne passe que dans 4 % des cas si l'instrument tue 4 fois plus vite, 11 % s'il fait vivre 4 fois plus longtemps. Il **ne sait pas voir** un écart de
2 (il passe encore 7 fois sur 10) : c'est un détecteur d'erreur grossière, pas une mesure fine. Avec 8 courses : 98 %, 6 %, 14 %.

Lecture en plus, sans seuil : les paliers gagnés après le 7. Naturel (72 courses) : 0 palier gagné pour 18, 1 pour 10, 2 pour 14, 3 pour 8, 4 pour 8,
5 ou plus pour 14.

## (b) Ce que j'attends au palier 30

Ce que le jeu dit (lu dans le code, non mesuré) : la vitesse de pointe du moteur (hors nitro et élan) est de 159,6 m/s au palier 30 contre 36,0 m/s au
palier 7, soit 4,4 fois plus (poussée 4,20 contre 1,42, surmultipliée 1,5 contre 1) ; les virages sont bâtis 4,4 fois plus larges qu'au départ (1,41 fois au palier 7, soit un rapport de 3,1 entre les deux) ; la route reste
large de 56 m ; la route vise 20 s (39 s au palier 7).

**Ma prédiction** :
- Les routes : rayon des virages serrés (9e décile de la courbure de côté, sur la première route) **2 à 4,5 fois plus grand** au palier 30 qu'au
  palier 7, sur les mêmes graines. Vitesse au sol lue : 400 à 800 m/s au palier 30 (100 à 200 m/s au palier 7).
- Le temps tenu : **vie moyenne entre 10 et 60 s, au mieux une course sur dix encore en vie à 300 s.** Je penche pour 25 s. Je ne m'attends pas à
  « mort en moins de 5 s à chaque fois » : à un palier 15 imposé il a tenu 74 s, et le jeu agrandit ses virages avec la vitesse.
- Les causes : surtout des morts en vol ou hors de la route (« air », « vide ») et contre le décor (« roche », « paroi », « tour »), plus de morts
  en vol qu'au naturel (25 sur 154 « air », 23 « vide »).

**Ce que chaque issue voudrait dire pour « des experts qui ne peuvent pas perdre au palier 30 »** :
- **Vie moyenne sous 10 s** : c0025 ne sait pas rouler à cette vitesse. Un expert ne sortira pas d'un réglage de c0025 : il faut d'autres yeux ou
  une autre main.
- **Entre 10 et 100 s** : il roule, mais il meurt au rythme où il meurt déjà à son niveau, ou plus vite. Tenir 15 minutes dans 95 % des courses
  demande 0,34 % de risque par minute (chiffre de l'étude) : une vie moyenne de 60 s, c'est environ 63 % de risque par minute, près de 200 fois trop.
- **Plus de 100 s, ou plusieurs courses encore en vie à 300 s** : le palier 30 n'est pas plus dur pour lui que le palier 7. L'obstacle à l'expert
  serait alors son rythme de morts en général, pas la vitesse du palier 30.
- **Dans aucun cas cette épreuve ne peut montrer qu'un pilote est un expert.** Même 10 courses sur 10 en vie à 300 s (50 minutes sans mort) ne
  prouveraient qu'un risque sous 6 % par minute environ, 18 fois plus que les 0,34 % demandés. L'épreuve peut refuser un candidat, pas l'admettre.

## (c) Le nombre de courses, fixé à l'avance

Budget : 40 courses, 4 déjà jouées. Une course lancée compte, valide ou non.

1. **Palier 7 imposé** : graines 6000000 + 41 × i, i = 2, 3, 4… dans l'ordre, jusqu'à **10 courses valides ou 16 courses lancées**, au premier des
   deux (au naturel, environ 2 courses sur 3 arrivent au premier portail).
2. **Palier 30 imposé** : les graines valides du palier 7, dans le même ordre, **10 au plus**.
3. Avec ce qui reste (6 courses au moins) : d'abord **palier 30 avec la zone 5 imposée** (les pièces à leur densité de fin de partie) sur les 3
   premières graines valides ; puis les paliers **22 et 15**, graine par graine (22 puis 15), sur les graines valides dans l'ordre, jusqu'à la 40e
   course.
4. Si une course au palier 30 coûte trop cher en calcul (plus de 20 minutes), je réduis le point 3 et je le dis.

Si le témoin ne passe pas : je joue quand même le point 2 (les données serviront à comprendre), mais je n'en conclus rien.
