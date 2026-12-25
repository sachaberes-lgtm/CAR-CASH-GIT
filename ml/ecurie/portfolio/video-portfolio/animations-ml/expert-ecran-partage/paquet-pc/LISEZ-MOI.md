# Filmer sur le PC : le paquet

Des vraies courses enregistrées (les touches, image par image) et des plans de caméra. Le studio rejoue la course dans le vrai jeu et la filme.
Rien d'autre n'est à calculer. Rien de payant, aucun son pendant le tournage, rien à changer dans le jeu.

## 1. Préparer (une fois)

Il faut Node 18 ou plus, Chrome ou Edge, `ffmpeg` et `ffprobe`, 8 Go libres. Depuis un clone du dépôt :

    git fetch origin
    git -c core.autocrlf=false worktree add --detach ../video-pc 3b0c3906b02d6e3ef0f7ea7df4d05ecacd4a43c1
    cd ../video-pc
    git -c core.autocrlf=false checkout 51e239afb9b980d0b58523d9616071c1c0550a48 -- ml/ecurie/portfolio/video-portfolio/studio
    node <paquet>/verifier.js

- Le premier numéro est la version du jeu (cashcar-v1627), le second celle du studio. Les deux sont déjà sur GitHub.
- `core.autocrlf=false` est obligatoire sur Windows : sinon les fichiers changent et la course n'est plus reconnue.
- `verifier.js` doit finir par « TOUT EST BON ».

## 2. Contrôler la course, puis filmer

`VIDEO_LABO` = un dossier vide du PC, pour les films (PowerShell : `$env:VIDEO_LABO="D:\video-labo"`).

    node ml/ecurie/portfolio/video-portfolio/studio/tourner.js <paquet>/plans/expert-essai.json --labo <paquet>/labo --controle-seul
    node ml/ecurie/portfolio/video-portfolio/studio/tourner.js <paquet>/plans/expert-essai.json --labo <paquet>/labo

Dans l'ordre :

| plan | quoi | durée |
|---|---|---|
| `expert-essai.json` | l'expert, 637 à 647 s | 10 s |
| `premier-bot-essai.json` | le bot d'octobre, que son réseau conduit seul, 7 à 17 s | 10 s |
| `expert-long.json` | l'expert, 635 à 731,5 s : **seulement après accord** | 96,5 s |
| `premier-bot-long.json` | le bot d'octobre, 1 à 31 s : **seulement après accord** | 30 s |

Ce sont des moitiés gauches d'écran : 960 × 1080, c'est voulu.

## 3. Le contrôle attendu

Dans `$VIDEO_LABO/studio/films/<nom>/controle.json`, pour chaque voiture : `"exact": true`, `"ecartMaxMetres": 0`, `"imageCoupee": 0`, `"hasardDecale": 0`.

- L'expert : `"decisions": [15665, 15665]`, et dans le journal « EXACT · empreinte 6e00cf7202a4 ».
- Le film : 600 images pour 10 s, 5 790 pour le long.

**Si ce n'est pas exact, ne pas filmer, ne pas forcer : m'envoyer `controle.json` et la version de Node et de Chrome.** Chrome et Node
n'arrondissent pas toujours pareil au dernier chiffre ; sur certaines courses, la voiture finit par prendre un autre chemin. Une course exacte
sur le Mac peut donc demander un nouveau contrôle sur le PC.

## 4. Renvoyer

Pour chaque plan, tout le dossier `$VIDEO_LABO/studio/films/<nom>/` : `<nom>.mp4`, `controle.json`, `sons.json`, `images.json`, `camera.json`,
`planche.jpg`. `sons.json` est indispensable : le son et le compteur de vitesse en viennent.

## 5. Les autres courses du paquet (`labo/`)

Même jeu, même studio, régime « max » sauf mention contraire. « Vu exact » = déjà passé le contrôle du navigateur sur le Mac.

COURSES
