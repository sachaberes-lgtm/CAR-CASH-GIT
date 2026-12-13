# Le pilote `copie-15` à l'épreuve à palier imposé : la règle, écrite avant de jouer (30/11/2026, 1 h 09, heure lue à l'horloge du Xeon)

Écrit par la session principale, **avant la première épreuve**. Aucun jeton.

## Pourquoi

Sur 48 courses naturelles, `copie-15` glisse un tiers de moins de côté que le témoin (7,5 % du temps au sol contre 11,9 %) et monte en moyenne
au palier 8,4 contre 6,9, sans que ce dernier écart compte (intervalle à 99 % de − 0,3 à + 3,4). La suite était décidée d'avance
(`../prediction-48.md`) : l'épreuve à palier imposé, qui mesure ce que Sacha appelle un niveau (« ils ne meurt pas ou presque pas a un niveau de
palier moteur donner »).

## Ce qui est joué

- L'épreuve de `../../niveaux-par-palier/epreuve.js`, sans changement, par son lanceur `jouer.js`.
- **Paliers 5, 7, 9 et 11**, **32 graines neuves** par palier : 7 000 000 + 43 × i, i = 16 à 47, jamais jouées à ces paliers par aucun pilote.
- Deux pilotes : le témoin (`../../echelle-de-bots/handicap-essai/pilotes/temoin.js`, le champion c0025) et `../pilotes/copie-15.js`.
  256 épreuves, quatre à la fois (dossiers `temoin-a`, `temoin-b`, `copie-15-a`, `copie-15-b`).

## La règle (`juger-epreuve.js`, écrit avant ; son compte redonne 44 morts en 50,6 minutes sur les 16 premières graines de c0025)

Une seule mesure : les morts et le temps roulé après l'horloge, les quatre paliers ensemble ; un seul test, exact, à un côté.

- **« net »** si p < 0,01 ;
- **« candidat »** si p < 0,05 et un rythme de morts plus bas d'au moins 20 % ;
- sinon **« rien de net »** ;
- **« incomplet »**, sans verdict, si un pilote a moins de 128 épreuves lancées.

Pas de second regard, pas d'autre mesure qui décide. Le compte par palier et le nombre d'épreuves où `copie-15` tient plus longtemps sont
donnés pour lecture, sans verdict.

## Ce que cette épreuve peut voir

Environ 100 minutes roulées et 85 morts attendues pour le témoin. Un rythme plus bas de 25 % donnerait p vers 0,04 : l'épreuve ne voit bien
qu'un écart de cet ordre ou plus grand. Un écart de 10 % passerait inaperçu.

## Mes paris

- Rythme du témoin sur ces graines neuves : entre 0,75 et 1,0 mort par minute (0,87 sur les 16 premières).
- Rapport des rythmes `copie-15` / témoin : 0,85. Verdict : « rien de net » à 55 %, « candidat » à 30 %, « net » à 15 %.

## Ce que cela ne dira pas

Ni si le bot a l'air humain, ni s'il fait plus de figures ou de raccourcis (en courses naturelles : 2,3 figures payées par minute comme le
témoin, 0,80 raccourci par minute contre 0,74).
