# Démarrage à froid — « le film lie le reste » (2026-12-10)

Demande de Sacha : « La version mobile met trop de temps à se lancer. Au premier démarrage, ça met trop de temps. »

## La cause

Au tout premier lancement après une installation ou une mise à jour, la puce n'a aucun shader en cache : chaque programme
coûte ~110 ms à lier (contre ~5 ms ensuite), l'un après l'autre. ~165 programmes ≈ 18 s. La chauffe attendait chaque liaison,
étape par étape, le fil du jeu ne faisant rien ; le film ne partait qu'au bout (26 à 30 s mesurés sur de vrais iPhone).

## Ce qui change (seulement à froid)

Section « LE FILM LIE LE RESTE » dans `code/interface/vignette-moteur.js`, portes dans `code/moteur/intro-161.js`.

- Détection automatique (`froidJuge`) : la 1re image met ≥ 1,2 s à se lier ET ≥ 45 ms par programme. À chaud le mode ne s'arme jamais.
- Sous le serpent, la chauffe LANCE toutes ses étapes sans attendre les liaisons (`froidLanceur`) ; les programmes du second
  contexte (moteur vif) sont lancés sans être lus (`engViveCompile`).
- Le film part dès que tout est lancé ; la puce continue de lier pendant le film.
- La boule n'accepte le toucher qu'à l'heure estimée de fin de liaison moins l'explosion (`froidFilm`, `froidFilmAttend`) ; plafond de 20 s inchangé.
- Au menu, les étapes dont le dessin avait sauté des programmes sont rejouées, liées, une par image (`froidRejoue`), puis la scène
  entière ; JOUER attend la fin comme avant (`CHAUFFE_R.fait`).

Mêmes étapes, mêmes programmes, même qualité d'image : seul le moment change.

Interrupteurs : `?sans=froid` (comme avant), `?froid=1` (forcer), `dbgFroid()`, note de boîte noire `chargement3`.

## Mesures (Chrome sans écran, iPhone émulé, liaison simulée à 110 ms par programme, processeur ÷2)

`node outils/banc-demarrage/lancement-froid.cjs --froid 1 --cpu 2 --lien 110 [--suite 1] [--q sans=froid]`

| | avant | après |
|---|---|---|
| film parti | 23,0 à 23,9 s | 15,4 à 15,6 s |
| boule prête | ~30 s | 22,4 à 22,6 s |
| menu ouvert | 36,0 s | 28,4 à 28,6 s |
| blocages de lecture de programme | 12 à 19 | 0 (1 en course, comme avant) |

Profil Chrome neuf, processeur ÷4, sans simulation : prêt 13,7 → 10,9 s, menu 27,5 → 24,7 s.
À chaud : inchangé (prêt 3,4 à 4,6 s avec ou sans le mode ; il ne s'arme pas). Suite garage / inventaire / course : aucune panne.

## Ce qui n'est pas prouvé

- Rien n'a été mesuré sur un vrai iPhone : la simulation suppose une file de liaison en série à 110 ms, tirée des notes de passation.
  À vérifier au premier lancement après installation : ligne `chargement3` de la boîte noire, et fluidité du film pendant que la puce lie.
- Le temps total de liaison (~18 s) ne bouge pas : il est dû à la puce. Le gain est sur le moment où le film part et où le menu s'ouvre.
- Le banc à chaud montre parfois un film parti à 14,9 s : c'est le garde « calme » (14 s) du banc sans écran, présent aussi avec `?sans=froid`.
