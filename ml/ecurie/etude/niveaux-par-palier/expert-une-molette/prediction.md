# L'expert, une molette à la fois : la prédiction, écrite avant de jouer (29/11/2026, 3 h 10)

Écrit par la session principale, **avant la première épreuve d'un de ces cinq pilotes**. Aucun jeton.

## 1. D'où vient l'essai

Sacha veut un expert qui, « meme au palier 30 a vitesse max », « ne meurt pas ou tres rarement ». Le meilleur candidat d'aujourd'hui est le
pilote « machine » (le cerveau de c0025, la main sans délai). Mesuré cette nuit avec l'épreuve à palier imposé (`../machine/`, témoin haut
passé aux quatre paliers) : **1,67 mort par minute au palier 30** (16 morts en 9,6 minutes, 36 s de vie moyenne) et 0,71 au palier 22
(15 morts en 22,5 minutes).

L'autopsie (`../../murs-des-maps-fermees/LISEZ-MOI.md`) range ses morts : des rebonds après une pose près du bord, des sorties depuis une ligne
visée loin de l'axe, des sorties voulues, et une vitesse au-dessus de ce que le plus petit virage du canyon permet (1,15 à 1,21 fois la vitesse
de croisière, pour 1,10 permis). Chacune de ces causes a déjà un réglage dans le génome de c0025. On en change **un à la fois**.

## 2. Les cinq pilotes (`fabriquer.js` ; preuve « une seule molette » dans `sortie-fabriquer.txt`)

Tous ont la main machine. Ce qui change par rapport au pilote machine :

| pilote | le réglage | la cause visée |
|---|---|---|
| `suit` | `suitOn` 0 → 1 : après une pose, la ligne suit la caisse au lieu de la ramener d'un coup | le rebond |
| `bande-10` | `bandeDecor` 99 → 10 : sur les maps à décor, la ligne visée reste à 10 m de l'axe au plus (demi-largeur 28 m) | la ligne excentrée |
| `nitro-decor-05` | `nitroDecor` 1 → 0,5 : sur les maps à décor, la nitro est coupée dès que le volant dépasse la moitié du seuil habituel | la vitesse en virage |
| `nitro-decor-0` | `nitroDecor` 1 → 0 : la nitro n'y est gardée que volant droit | le même, à fond |
| `sans-racc` | `raccCartes` nuages, ville, espace 1 → 0 : plus aucun raccourci voulu par le bord | les sorties voulues |

## 3. Ce qui sera joué

L'épreuve de `../epreuve.js`, sans changement (palier imposé au premier portail, horloge une fois la caisse au sol à 85 % de la vitesse du
palier, palier tenu, seconde chance refusée, 300 s au plus après l'horloge). **Palier 30 d'abord**, puis palier 22 ; 16 graines par pilote et
par palier (7 000 000 + 43 × i), **les mêmes que celles du pilote machine**, qui sert de repère sans être rejoué. 160 épreuves, trois à la fois
au plus (trois pilotes en parallèle, une épreuve à la fois par pilote).

    node ml/ecurie/etude/niveaux-par-palier/jouer.js --lot --lot-paliers 30 --pilote ml/ecurie/etude/niveaux-par-palier/expert-une-molette/pilotes/<nom>.js --dossier expert-une-molette/<nom>

## 4. La règle, écrite d'avance

Pour chaque pilote et chaque palier, on compare ses morts par minute **après l'horloge** à celles du pilote machine.

- **Valide** seulement s'il a au moins 12 épreuves avec horloge sur 16 (sinon : « trop d'épreuves perdues », et on donne le compte).
- **« Net »** : test exact à un côté sur les deux comptes de morts, compte tenu des deux temps roulés (loi binomiale : si les deux pilotes
  mouraient au même rythme, chaque mort tomberait chez le candidat avec une probabilité égale à sa part du temps roulé), **p < 0,01**
  (cinq pilotes : 5 % en tout). Le verdict se lit au palier 30 ; le palier 22 confirme ou non le sens.
- **« Candidat »** : pas « net », mais un rythme au plus égal à la moitié de celui du pilote machine (0,83 au palier 30).
- **« Nuit »** : le même test dans l'autre sens, p < 0,01.
- Sinon : **« rien de net »**, ce qui ne veut pas dire « ne fait rien » : avec 16 épreuves, seul un rythme divisé par deux environ se voit.
- Les morts pendant la montée en vitesse sont données à part ; un pilote qui en a 4 ou plus sur 16 au palier 30 est signalé (le pilote machine :
  0 sur 16).
- **Ce n'est pas une épreuve d'admission.** Seize épreuves de 300 s sans une seule mort (80 minutes) ne prouveraient qu'un rythme sous 0,04 par
  minute environ. Aucun pilote ne sera appelé « l'expert » sur cet essai.

## 5. Mes paris (morts par minute au palier 30 ; le pilote machine : 1,67)

| pilote | pari | pourquoi |
|---|---|---|
| `suit` | 1,2 à 1,9 | le rebond pèse 12 morts sur 35 aux paliers hauts, mais ce geste n'a rien montré de net avec la main humaine (vague 1 du banc) |
| `bande-10` | 0,8 à 1,5 | la ligne excentrée précède la moitié des sorties ; mais le pilote ramassera moins et les sauts restent |
| `nitro-decor-05` | 1,0 à 1,6 | |
| `nitro-decor-0` | 0,6 à 1,3 | le plus fort des cinq ; l'autopsie prévient pourtant que les sorties mortelles ne sont pas plus rapides que les autres |
| `sans-racc` | 1,3 à 1,9 | les sorties voulues tuent surtout en ville et à bas palier |

Pari d'ensemble : aucun pilote sous 0,4 mort par minute au palier 30 ; un « net » au plus (`nitro-decor-0` ou `bande-10`).

## 6. Ce que l'essai ne dira pas

- Si le pilote reste impressionnant : un pilote qui survit en roulant lentement n'est pas l'expert « pour le spectacle » que Sacha décrit. Les
  pièces ramassées par minute seront données à côté si l'épreuve les garde.
- Ce que feraient deux réglages ensemble.
- Rien sur les bots « réalistes » : la main est sans délai.
- Rien au-dessous du palier 22.
