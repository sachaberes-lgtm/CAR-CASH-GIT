# Démarrage à froid — « le film lie le reste » (2026-12-10)

Demande de Sacha : « La version mobile met trop de temps à se lancer. Au premier démarrage, ça met trop de temps. »

## La cause

Au tout premier lancement après une installation ou une mise à jour, la puce n'a aucun shader en cache : chaque programme
coûte ~110 ms à lier (contre ~5 ms ensuite), l'un après l'autre. ~165 programmes ≈ 18 s. La chauffe attendait chaque liaison,
étape par étape, le fil du jeu ne faisant rien ; le film ne partait qu'au bout (26 à 30 s mesurés sur de vrais iPhone).

## Ce qui change (seulement à froid)

Section « LE FILM LIE LE RESTE » dans `code/interface/vignette-moteur.js`, portes dans `code/moteur/intro-161.js`, deux lignes dans `code/moteur/boucle-1.js`.

- Détection automatique (`froidJuge`) : la 1re image met ≥ 1,2 s à se lier ET ≥ 45 ms par programme. À chaud le mode ne s'arme jamais.
- Sous le serpent, PENDANT que la 1re image se lie, la chauffe LANCE toutes ses étapes sans attendre les liaisons (`froidLanceur`,
  `denseTick` appelé sous `lierDemarrage`) ; les programmes du second contexte (moteur vif) sont lancés sans être lus (`engViveCompile`) ;
  la passe du niveau neuf (`CHAUFFE_R.t`) est lancée en doux ; les tôles et le départ d'avance suivent.
- Le film part dès que tout est lancé (2e passe : il n'attend plus la liaison de la 1re image, ni les trois premières images du jeu).
- Pendant le film la puce lie. La boule l'interroge 5 fois par seconde, sans attente (`froidReste`, `froidFilmAttend`). Quand il ne reste
  que la durée de l'explosion, le jeu dessine ses trois premières images SOUS le film (`froidVraie`), puis la boule est prête. Plafond de 20 s inchangé.
- Au menu, les étapes dont le dessin avait sauté des programmes sont rejouées, liées, une par image (`froidRejoue`), puis la scène
  entière ; JOUER attend la fin comme avant (`CHAUFFE_R.fait`).

Mêmes étapes, mêmes programmes, même qualité d'image : seul le moment change.

Interrupteurs : `?sans=froid` (comme avant), `?froid=1` (forcer), `dbgFroid()`, note de boîte noire `chargement3`.

## Mesures (Chrome sans écran, iPhone émulé, liaison simulée à 110 ms par programme, processeur ÷2)

`node outils/banc-demarrage/lancement-froid.cjs --froid 1 --cpu 2 --lien 110 [--suite 1] [--q sans=froid]`

| | avant | 1re passe | 2e passe |
|---|---|---|---|
| film parti | 23,0 à 24,1 s | 15,4 à 15,6 s | 7,1 à 7,3 s |
| boule prête | 30 à 31 s | 22,4 à 22,6 s | 18,4 à 18,5 s |
| menu ouvert | 36 à 37 s | 28,4 à 28,6 s | 23,2 à 23,3 s |
| blocages de lecture de programme sous le serpent | 12 à 19 | 0 | 0 |

À chaud : inchangé (prêt 3,4 à 4,6 s avec ou sans le mode ; il ne s'arme pas). Profil Chrome neuf sans simulation : le mode ne s'arme pas
(Chrome lie en 150 ms), chemin d'origine. Suite garage / inventaire / course : aucune panne, aucune erreur.

## Ce qui n'est pas prouvé

- Rien n'a été mesuré sur un vrai iPhone : la simulation suppose une file de liaison en série à 110 ms, tirée des notes de passation.
  À vérifier au premier lancement après installation : ligne `chargement3` de la boîte noire, fluidité du film pendant que la puce lie.
- Les trois premières images du jeu se dessinent maintenant sous le film, juste avant que la boule soit prête (avant : sous le serpent).
  Au banc cela ne coûte aucune image longue du film ; sur une vraie puce à froid, un à-coup de la boule à cet instant est possible.
- Le temps total de liaison (~18 s) ne bouge pas : il est dû à la puce. Le gain est sur ce que le joueur voit pendant ce temps (le film, plus le serpent).
- Le banc à chaud montre parfois un film parti à 14,9 s : c'est le garde « calme » (14 s) du banc sans écran, présent aussi avec `?sans=froid`.
