# Chapitre 1 — Accroche : le suivi

Session `ch1`, branche `claude/video-ch1-accroche-7186f8` (partie de `video-portfolio`). 0:00–0:25, 1 500 images à 60 i/s.

## Où on en est (6/12/2026)

| étape | état |
|---|---|
| découpage à l'image près | fait : `DECOUPAGE.md` (v1) |
| animatique | faite : `animatique/animatique.html` (maquette three.js, durées exactes, grille d'hypervitesse, son de remplacement coupé par défaut) ; publiée pour Sacha : https://claude.ai/artifact/UpXJGJTLhZuo9pTmnpvm6h (page privée, la boucle hypervitesse convertie en MP3 à côté, non commitée) |
| demandes aux autres | envoyées : `$VIDEO_LABO/demandes/ch1-pour-{casting,studio,charte-son,ch7}.md` |
| tournage | attend `STUDIO-PRET`, `REGLAGES-PRETS`, `CHARTE-PRETE`, les moments de `casting` |
| essai de 10 s, chapitre complet, planche contact | à faire |
| accord de Sacha | à demander sur la planche contact |

## Les décisions prises ici (réversibles, à valider par Sacha)

- **Speed ramp et temps arrêté fusionnés** en un seul geste juste avant le logo (raison : deux trucages de temps à la suite s'affaiblissent ;
  le plus fort est mis là où l'attention est la plus haute). Le script les avait séparés.
- **La musique revient sur « tout repart »** (image 1196) et non sur l'atterrissage.
- **Le trait rose** de l'ouverture : la traînée de l'expert si le studio sait la montrer seule dans le noir, sinon un trait dessiné.
- **La voiture de l'expert est dorée** à l'image (traînée rose) : le chapitre 3 montre l'expert en voiture dorée.
- Meute : graine 6000740 (nuages, nuit), repérée par `casting` ; seule la route 0 est commune, la meute est donc filmée de 2,0 à ~9,5 s de course.

## Les réglages utilisés

En attendant `REGLAGES-PRETS` : 1920 × 1080, 60 i/s, zone sûre de 5 % (96 × 54 px), Press Start 2P, palette du jeu (`code/css/etalonnage.css` :
`--neoM` #ff3ec8, `--neoC` #00eaff, `--neoL` #b58cff, `--or` #ffd75e, `--k0` #07050f). Grille musicale : hypervitesse 174 BPM, entrée à l'image 120.
Jeu des tournages : cashcar-v1627 (sha e7e1eed4718f).

## Les chiffres à l'écran et leurs sources

| chiffre | source |
|---|---|
| PALIER 30 | le palier de la course filmée à chaque image (rejeu) ; course de l'expert : `ml/ecurie/PASSATION.md` (palier 30, graine 6000481) |
| 174 BPM, 16 mesures | `VERSION PRINCIPALE/assets/audio/music/boucles/boucles-donnees.js` (hypervitesse) |

## Les risques

- Le génome de l'expert (`d1760aa670de`) n'existe que sur le Xeon : Sacha doit l'apporter. Secours décrit dans `DECOUPAGE.md` § 6.
- Le temps figé et la vitesse du temps variable dépendent de ce que le studio saura faire.
- Le 6/12 vers 3 h le disque du Mac est tombé à 850 Mo libres (journal du studio qui se recopiait) : réglé par la session chef (23 Go libres).

## Journal

| quand | quoi |
|---|---|
| 6/12 | Découpage v1, animatique, demandes. Fusion de `video-portfolio` (08ae8f799) et des constats de `casting`. |
