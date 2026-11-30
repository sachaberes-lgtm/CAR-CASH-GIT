# La main décomposée : le juge, après coup (29/11/2026, 4 h 25)

Écrit par la session principale **après** avoir lu les paliers (`analyse/RAPPORT.md`), **avant** tout passage du juge sur ces parties.
`prediction.md` disait que le juge ne serait pas lancé ; ce passage est donc **en plus, exploratoire** : il ne change aucun verdict de l'essai.

## Pourquoi

`sans-coups` garde la réaction humaine du témoin (200 ms au volant) et gagne pourtant 3,9 paliers ; dans ses courses naturelles il meurt 0,09 et
0,10 fois par minute aux paliers 1 à 6 (le témoin : 0,27 et 0,50). S'il ne s'éloigne pas de la façon de jouer de Sacha, c'est un candidat pour les
bots « réalistes ». S'il s'en éloigne, il gagne des paliers en perdant l'air humain.

## Ce qui est lancé

Le juge de l'essai du handicap, sans changement (`../handicap-essai/juge-calibre.js`), dans son mode « contre le témoin » (B2, `--contre V,temoin
--tirages 1`), pour les cinq pilotes à main clavier : `sans-coups`, `reaction-50`, `reaction-0`, `sans-suivi`, `nitro-tenue`. Les parties du
témoin sont celles de l'essai du handicap (mêmes graines). Sorties dans `analyse/juge/`.

## La règle (celle de l'essai du handicap, écrite le 28/11)

Un pilote « se voit » si le juge le sépare du témoin mieux que 95 % des mélanges au hasard ; s'il se voit, on regarde s'il s'éloigne ou se
rapproche de Sacha (distance moyenne sur les 16 mesures, intervalle à 95 %). À T = 60 s et T = 120 s ; les deux doivent donner la même case.
**Bon signe** : « ne se voit pas » ou « se rapproche ». **Mauvais signe** : « s'éloigne ». Rappel : le témoin lui-même est reconnu par le juge
face à Sacha ; ce passage ne peut donc pas dire qu'un pilote a l'air humain, seulement s'il s'en éloigne ou non.

## Mes paris

| pilote | pari |
|---|---|
| `sans-coups` | se voit et s'éloigne (les coups de volant brefs sont une signature de la main clavier, réglée sur les touches de Sacha) |
| `reaction-50` | ne se voit pas |
| `reaction-0` | se voit, sens incertain |
| `sans-suivi` | ne se voit pas |
| `nitro-tenue` | se voit et s'éloigne (la nitro hachée vient aussi des touches de Sacha) |
