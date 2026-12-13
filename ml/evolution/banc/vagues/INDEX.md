# Le banc des genes v2 : les vagues

Refait par le banc a chaque depart et a chaque fin de vague (`ml/evolution/banc/banc.js`). Ne pas l'editer a la main : la table cachee en bas
tient les numeros pris (un numero pris ne se reprend jamais : ses graines ont ete jouees).

**Vagues conclues : 2. Faux « net » attendus par hasard sur ces vagues : 0,10** (5 % par vague : sur 10 vagues, environ 0,5).
Un « net-aide » est un candidat ; seule une vague de confirmation (un bras, un numero neuf, un nombre fixe de graines) le confirme.

## Les numeros pris

| numero | vague | inscrit le |
|---|---|---|
| 1 | v001-confirmation-gestes | 2026-11-28 |
| 2 | v002-debit | 2026-11-28 |

## Les vagues conclues

| date | numero | vague | question | verdicts | statut |
|---|---|---|---|---|---|
| 2026-11-28 | 1 | v001-confirmation-gestes | Sur des graines neuves, les pistes du banc d etude du 28/11 tiennent-elles ? bord, bord-slalom, suit et fuir-vite sont juges sur la note F de la selection (palier - 4 E) ; slalom est juge sur E (la distance aux joueurs), avec une garde annoncee ici : un « net » de slalom ne vaudra candidat que si son palier moyen, lu sur toutes ses graines, ne perd pas plus de 0,75 palier sur le temoin. | bord : futilite, slalom : net-aide, bord-slalom : futilite, suit : futilite, fuir-vite : futilite | candidat |
| 2026-11-28 | 2 | v002-debit | Les cinq reglages tires de l etude des pieces du 28/11 (nitro-sol, vise-large, racc-fermes, fig3, nitro-decor) font-ils ramasser plus de pieces par minute a c0025, sans le faire mourir plus tot ? Chaque bras est juge sur le debit (pieces de la course / survie x 60), avec une garde lue par le banc : sa survie moyenne ne doit pas perdre plus de 10 s sur le temoin. Limite connue et ecrite avant de jouer : le debit d une course grandit avec sa duree (toute partie commence lentement ; les six parties de Sacha du 28/11 le montrent), donc un bras qui fait vivre plus longtemps peut gagner du debit sans ramasser mieux a temps egal : un net ici se relit sur le palier et sur la survie avant toute suite. | nitro-sol : futilite, vise-large : futilite, racc-fermes : net-nuit, fig3 : rare, nitro-decor : futilite | rien a confirmer |

<!-- banc-index {"format":"banc-index-1","numeros":{"1":{"nom":"v001-confirmation-gestes","date":"2026-11-28T14:00:37.279Z"},"2":{"nom":"v002-debit","date":"2026-11-28T17:52:55.834Z"}},"vagues":{"v001-confirmation-gestes":{"numero":1,"nom":"v001-confirmation-gestes","date":"2026-11-28T17:50:04.126Z","question":"Sur des graines neuves, les pistes du banc d etude du 28/11 tiennent-elles ? bord, bord-slalom, suit et fuir-vite sont juges sur la note F de la selection (palier - 4 E) ; slalom est juge sur E (la distance aux joueurs), avec une garde annoncee ici : un « net » de slalom ne vaudra candidat que si son palier moyen, lu sur toutes ses graines, ne perd pas plus de 0,75 palier sur le temoin.","alpha":0.05,"k":5,"verdicts":{"bord":"futilite","slalom":"net-aide","bord-slalom":"futilite","suit":"futilite","fuir-vite":"futilite"},"statut":"candidat"},"v002-debit":{"numero":2,"nom":"v002-debit","date":"2026-11-28T22:54:46.288Z","question":"Les cinq reglages tires de l etude des pieces du 28/11 (nitro-sol, vise-large, racc-fermes, fig3, nitro-decor) font-ils ramasser plus de pieces par minute a c0025, sans le faire mourir plus tot ? Chaque bras est juge sur le debit (pieces de la course / survie x 60), avec une garde lue par le banc : sa survie moyenne ne doit pas perdre plus de 10 s sur le temoin. Limite connue et ecrite avant de jouer : le debit d une course grandit avec sa duree (toute partie commence lentement ; les six parties de Sacha du 28/11 le montrent), donc un bras qui fait vivre plus longtemps peut gagner du debit sans ramasser mieux a temps egal : un net ici se relit sur le palier et sur la survie avant toute suite.","alpha":0.05,"k":5,"verdicts":{"nitro-sol":"futilite","vise-large":"futilite","racc-fermes":"net-nuit","fig3":"rare","nitro-decor":"futilite"},"statut":"rien a confirmer"}}} -->
