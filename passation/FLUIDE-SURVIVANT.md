# Survivant à 8 sur iPhone : pourquoi 20 i/s avec cad=30 (14/12, session fluide-survivant-ips, v1744)

## Constat : le téléphone était à l'état CRITICAL, et le jeu vise 20 i/s exprès
Je n'ai pas pu refaire la mesure : l'iPhone 13 Pro est resté verrouillé (« Locked ») de 00 h 07 à 00 h 20, avec un nouvel essai toutes les 20 s.
J'ai donc relu les journaux CCBANC de la mesure d'hier soir (`/private/tmp/claude-501/s/853181029972/scratchpad/tel/final.log` = AVEC, `finalB.log` = SANS) :

| | th (état iOS) | ips | ms | rendu_ms | h (≤20/≤36/≤52/≤70/≤110/>110 ms) |
|---|---|---|---|---|---|
| AVEC (final) | **3 sur toutes les lignes de course** | 19,8–20 | 33,4–34 | 4,9–6,3 | 0/0/**93–98**/1–5/0–1/0–1 |
| SANS (finalB) | **3 sur toutes les lignes** | 11–35 | 11–34 | 16–43 | irrégulier, jusqu'à 572 ms |

- `th=3` = iOS CRITICAL (le téléphone venait d'être installé, branché en charge). Au menu et en pause, juste avant, il était à `th=2`.
- À CRITICAL, `cadPer()` (`code/moteur/cadence.js`, « LA CADENCE DE SURCHAUFFE », 13/11, `?sans=crit20`) **vise 50 ms = 20 i/s** quand l'écran envoie 60 images par seconde. C'est voulu : un tiers de travail en moins pour que le téléphone refroidisse.
- `cad=30` dit seulement « calé », pas la cadence visée. `ms=33` est la durée ramenée à une image d'écran : 50 − 16,7 = 33,3. Ce n'est donc pas 33 ms de travail du processeur.
- L'histogramme le confirme : AVEC, 93 à 98 % des images tombent entre 36 et 52 ms. Le pas est régulier à 50 ms, sans images lentes.
- SANS, le même état CRITICAL donne 11 à 35 i/s parce que le pilote (K=10) lit un écran à 30 (`pilTic()` ≥ 20 → on garde 33 ms). Avec les gels de 100 à 572 ms, une partie des images passe au-delà de 30 i/s (la « fuite du calage »).
- **Ni le juge de cadence, ni `hcRepos`, ni `POSTE`, ni une attente dans la boucle, ni le GC n'est en cause.** Les optimisations de v1743 ne plafonnent rien : le plafond vient de l'état thermique.

## Changement (sûr, lecture seule)
- `code/economie/aura-banque-contrats.js` (`dbgBancPlus`) : le battement CCBANC ajoute `vise=` (20, 30 ou 60, la cadence réellement visée par `cadPer()`). Ainsi `cad=30 vise=20` ne trompe plus. `?sans=visebanc` rend la ligne d'avant. Seul le battement CCBANC appelle ce code.
- sw.js `cashcar-v1744`. Gardes : assembleur `--verifier`, `garde-demarrage`, `garde-allege` au vert. L'app CC BANC installée date d'avant ce champ : il faut la reconstruire pour le voir.

## Je n'ai pas touché au comportement
Tenir 30 i/s à CRITICAL contredit la décision du 13/11 (refroidir à 20). C'est un choix de Sacha, pas un correctif sûr.
Si Sacha le veut, une piste mesurable : à CRITICAL, ne passer à 50 ms que si le travail par image (`CAD.w`) dépasse ~15 ms. Avec v1743 il est d'environ 6 ms de rendu en Survivant à 8. À mettre derrière un `?sans=`, puis à mesurer 3 minutes à CRITICAL : i/s, et `th` qui redescend ou non.

## À refaire (téléphone déverrouillé et FROID, débranché si possible, `th` = 0 ou 1)
`sh app-ios/outils/app-banc.sh --installer`, puis 70 s chacun, SANS d'abord, puis AVEC :
`CC_QS="&chaleur=multi&essai=1&bots=7&carte=nuages&meteo=midi"` + `&sans=lodloin,lodbrume,ombreloin,etiqlegere,horspiste,flammesvues,allocmulti,guettefruits,murelente,filetraf,partagebots,videbots,hcclent,ecolelente,hudglisse,temoingels,filmdessine,meuteloin,presentsur,grottefine,meuteleg` pour SANS.
Attendu AVEC à `th` ≤ 2 : 30 i/s calé (`vise=30`), voire 60 au départ. Si la course reste à 20 avec `th` < 3, la cause est ailleurs et ce constat est faux.
`app-ios/node_modules` a été copié depuis `../optimisation-ultime` (il n'est pas suivi par git).
