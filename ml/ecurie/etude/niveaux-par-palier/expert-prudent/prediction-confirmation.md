# La confirmation du pilote « prudent » sur des graines neuves : la règle, écrite avant de jouer (29/11/2026, 08:07, heure lue à l'horloge)

Écrit par la session principale, **avant la première épreuve de la confirmation**. Aucun jeton.

Le pilote `prudent` est « candidat » au palier 30 (0,81 mort par minute contre 1,67 pour le pilote machine, p = 0,03, 16 graines). Un
candidat lu sur 16 graines peut devoir une part de son écart au hasard. La confirmation :

- **palier 30 seulement**, l'épreuve de `../epreuve.js` sans changement ;
- **32 graines neuves** : 7 000 000 + 43 × i, i = 16 à 47, jamais jouées par aucun pilote ;
- les deux pilotes y sont joués : `machine` (le repère) et `prudent` ; 64 épreuves, quatre à la fois (dossiers `confirmation/machine-a`,
  `machine-b`, `prudent-a`, `prudent-b`) ;
- **un seul test** (`confirmer.js`, écrit avant ; son compte est contrôlé sur les 16 premières graines) : exact, à un côté, sur les deux
  comptes de morts compte tenu des deux temps roulés après l'horloge. **« Confirmé » si p < 0,05**, « non confirmé » sinon. Pas de second
  regard, pas d'autre mesure qui décide. Si moins de 32 épreuves par pilote sont jouées : « incomplet », aucun verdict.

**Mes paris** : le rapport des rythmes retombe un peu (entre 0,5 et 0,8 ; le premier essai, 0,48, était sans doute flatté) ; confirmé, à deux
chances sur trois.

Ce que cela ne dira pas : rien de plus sur l'expert ; un pilote confirmé à 0,8 mort par minute reste à quarante secondes de vie moyenne de mieux
que le repère, pas « ne meurt presque jamais ».
