# experts-palier-30-relecture — claude-opus-5-5 — 2026-11-28T19-10-41

facturation : ANTHROPIC_API_KEY · cout : 3.25 $ · 52 outils · fin : success

Rapport de relecture de l'épreuve « c0025 au palier 30 » :

- **Le témoin tient.** Le critère a bien été écrit avant les courses : la prédiction est figée 20 secondes avant la première course. Au palier 7 imposé, c0025 vit 72 s, dans la plage prévue de 26 à 162 s. Mais ce témoin ne repère qu'une erreur d'un facteur 3 ou plus, et il ne fait monter la caisse que du palier 2-5 au palier 7. Le grand saut vers le palier 30 n'est donc jamais contrôlé.
- **J'ai rejoué 6 courses, une à la fois.** Une course rejouée sur la même graine redonne exactement le même résultat. Cinq courses naturelles sur les mêmes graines donnent environ 90 s de vie après le palier 7, contre 85 s quand on l'impose, ce qui va dans le sens du témoin. Mais elles ne sont que 3 à atteindre le palier 7.
- **L'instrument pose bien le moteur, les pièces et la route du palier 30.** Les journaux le prouvent : moteur relu au palier 30 du début à la fin, route bâtie au palier 30 dix fois sur dix, virages environ 2,5 fois plus larges, chrono lancé au bon instant.
- **Ce qu'il ne pose pas : la vitesse.** Le jeu dessine cette route pour environ 440 m/s. La caisse y entre entre 80 et 207 m/s et meurt en accélérant. C'est un palier 30 « pris en route », pas un palier 30 installé. Il manquait aussi à sa liste l'élan accumulé et le FLOW, ainsi que la réserve de nitro dans 4 courses sur 10.
- **Tous les chiffres sont justes au centième** (je les ai recomptés avec mon propre script) : 14,6 s de vie moyenne au palier 30 (intervalle 8 à 30 s), 9 graines sur 10 plus courtes qu'au palier 7, mêmes causes de mort.
- **Ce qui tombe :**
  - « les 20 courses du témoin sont valides » : c'était 10 ;
  - « le palier 30 est 5 fois plus dur que son niveau naturel » : c'est vrai seulement pour cette entrée lente ;
  - « le témoin prouve que l'instrument ne casse pas la course » : seulement pour un petit saut de palier.
  
  J'ai corrigé ces trois phrases directement dans `LISEZ-MOI.md`.
- **Ce qui tient :** c0025 n'est pas un expert du palier 30, de très loin. Ce serait encore vrai si l'instrument se trompait d'un facteur 10.
- **Rien n'a été touché hors du dossier** et je n'ai rien commité. Mon travail est dans `relecture.md` et dans `relecteur/`.
- **Reste à faire, non mesuré :** un palier 30 où l'on compte seulement une fois la caisse à pleine vitesse, et un témoin qui fait faire un grand saut de palier.
