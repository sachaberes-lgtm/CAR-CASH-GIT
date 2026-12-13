# figures-et-raccourcis — claude-opus-5-5 — 2026-11-30T02-39-51

facturation : ANTHROPIC_API_KEY · cout : 3.63 $ · 84 outils · fin : success

Sacha, voici le compte rendu. L'écart des raccourcis vient pour deux tiers des trois maps où le cerveau n'a pas le droit de sortir. J'ai écrit deux pilotes (« ennui » et « flow ») ; ils fonctionnent, mais rien ne dit encore s'ils sont meilleurs que le témoin : il reste 48 graines à jouer. 19 courses jouées sur 20 permises, aucun commit, aucun push. Tout est dans `ml/ecurie/etude/figures-et-raccourcis/` (LISEZ-MOI tenu à jour).

1. **Où se fait l'écart des raccourcis.** Il manque au témoin 2,6 raccourcis par minute face aux joueurs. 1,7 de ces 2,6 (63 %) se perdent en grotte, jade et canyon, les trois maps interdites. Dans les maps permises, il coupe trois fois moins que les joueurs : 1,05 par minute contre 3,0.
2. **Les filtres.** J'ai rejoué 7 courses avec une copie du témoin qui note ses décisions ; les 7 sont identiques au témoin (mêmes empreintes du jeu et des touches). Le filtre qui écarte le plus est `raccGain` (80 m de gain exigés). Mais quand tous les filtres passent (2,2 fois par minute), le témoin s'engage presque à chaque fois (1,9 par minute). En grotte, jade et canyon, seul `raccCartes` bloque.
3. **Les figures.** 60 % du manque vient de ce que le bot vole moins, 40 % de ce qu'il fait moins de figures par vol.
4. **Ce que coûte l'audace.** Par raccourci réussi, le témoin meurt 0,41 fois, les joueurs 0,05. S'il coupait autant qu'eux avec sa réussite actuelle, il mourrait 0,8 fois de plus par minute. Les joueurs choisissent mieux leur sortie : 41 % de leurs sorties par l'intérieur d'un virage deviennent des raccourcis, contre 22 % chez le témoin. Avec 14 parties, on ne peut pas dire s'ils se rattrapent mieux en l'air.
5. **Tes deux idées.**
   - Sorties « pour le plaisir » : les joueurs n'en font presque pas (7 vols sur 390).
   - Barre de flow : elle ne se recalcule pas à partir d'une partie enregistrée. Le pilote qui note ses décisions la lit : le témoin ne la remplit jamais (0 % du temps). Elle fuit au sol et chute quand la voiture se repose mal.
6. **Les deux règles.** J'ai écarté la réouverture des maps interdites : le 26/11, la grotte a tué 4 sorties voulues sur 4. Les deux pilotes ajoutent des vols voulus de 2,6 à 3,6 s, sans gain de piste exigé, aux nuages et dans l'espace seulement :
   - « ennui » : quand la route est calme ;
   - « flow » : quand la barre baisse au sol.
   La main est la même que celle du témoin (même profil, empreinte bb745b50cdb1).
7. **Essai sur 6 graines : un contrôle de fonctionnement, pas une preuve.** Verdict « rien de net » pour les deux, et 3 à 4 courses sur 6 sont restées identiques au témoin.
   - « flow » : ses 2 courses changées durent plus longtemps (167 s contre 83, 247 contre 206), avec plus de figures payées.
   - « ennui » : ses 3 courses changées sont plus courtes. Dans l'une, un vol de 5 s finit jauge d'air vide, alors que la règle vise 3,6 s au plus. C'est à comprendre avant de lancer les 48 graines.
8. **Ce qui reste incertain.** Seulement 14 parties de joueurs. Les 7 courses rejouées ont été choisies parmi les plus longues dans les maps permises, pas au hasard. Le verdict se fera sur les 48 graines, sans jeton : `lancer.js` puis `juger.js`, selon les règles écrites d'avance dans `prediction.md`.
