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

`VIDEO_LABO` = un dossier du PC pour les films. Dans PowerShell, depuis `video-pc`, avec `$P` = le dossier de ce paquet :

    $P = "D:\paquet-pc"
    New-Item -ItemType Directory -Force "D:\video-labo" | Out-Null
    $env:VIDEO_LABO = "D:\video-labo"
    $T = "ml/ecurie/portfolio/video-portfolio/studio/tourner.js"
    node $T "$P\plans\expert-essai.json" --labo "$P\labo" --controle-seul --sortie "D:\video-labo\controle-expert"
    node $T "$P\plans\expert-essai.json" --labo "$P\labo"

La deuxième commande `node` ne se lance que si la première a dit « exact ». Changer `D:` si besoin.

Dans l'ordre :

| plan | quoi | durée |
|---|---|---|
| `expert-essai.json` | l'expert, 646 à 656 s | 10 s |
| `premier-bot-essai.json` | le bot d'octobre, que son réseau conduit seul, 7 à 17 s | 10 s |
| `expert-long.json` | l'expert, 643,5 à 739,5 s : **seulement après accord** | 96 s |
| `premier-bot-coupe.json` | le bot d'octobre, liaisons coupées, 0,5 à 8,5 s | 8 s |
| `premier-bot-long.json` | le bot d'octobre, 1 à 31 s : **seulement après accord** | 30 s |

Ce sont des moitiés gauches d'écran : 960 × 1080, c'est voulu. Les temps se comptent en images (1/60 s), seconde chance comprise.

## 3. Le contrôle attendu

Dans `$VIDEO_LABO/studio/films/<nom>/controle.json`, pour chaque voiture : `"exact": true`, `"ecartMaxMetres": 0`, `"imageCoupee": 0`, `"hasardDecale": 0`.

- L'expert (`labo/rejeux/expert-g6000481.json`, SHA-1 `eded69c719744b5e6580c8787c9e58f175a21d42`, 46 992 images ; d'autres fichiers portent ce nom) :
  `"decisions": [15665, 15665]`, et dans le journal « EXACT · empreinte 6e00cf7202a4 ».
- Le premier bot : `"decisions": [340, 340]`, empreinte 9d6e902bba4a.

**Si ce n'est pas exact, ne pas filmer, ne pas forcer : m'envoyer `controle.json` et la version de Node et de Chrome.** Chrome et Node
n'arrondissent pas toujours pareil au dernier chiffre ; sur certaines courses, la voiture finit par prendre un autre chemin. Une course exacte
sur le Mac peut donc demander un nouveau contrôle sur le PC.

## 4. Renvoyer : 100 Mo au plus par fichier

Pour chaque plan, les petits fichiers du dossier `$VIDEO_LABO/studio/films/<nom>/` (`controle.json`, `sons.json`, `images.json`, `camera.json`,
`planche.jpg`) et le film. `sons.json` est indispensable : le son et le compteur de vitesse en viennent. Le film du studio, en pleine qualité, reste
sur le PC. S'il dépasse 100 Mo, en renvoyer une copie allégée, coupée en morceaux de 30 s au plus (le Mac les recolle) :

    ffmpeg -i <nom>.mp4 -an -c:v libx264 -preset slow -crf 14 -maxrate 24M -bufsize 48M -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -force_key_frames "expr:gte(t,n_forced*30)" -f segment -segment_time 30 -reset_timestamps 1 <nom>-%02d.mp4

Le total des images doit rester le même : 600 pour 10 s, 5 760 pour le plan long de l'expert, 1 800 pour celui du premier bot.

## 5. Tous les plans, un par un

Même jeu, même studio, vitesse réelle, caméra simple derrière la voiture. Même commande : seul le nom du plan change.

- **Seule la première route est la même pour toutes les voitures d'une graine.** Après le premier portail, chacune a la sienne. Toutes les fenêtres
  ci-dessous sont dans la première route, sauf l'expert et la grotte.
- **M8 est une épreuve** (grotte et palier 30 imposés, régime allégé) : garder « epreuve » dans le nom du film.
- **M3, M4, M5** : les voitures partent du même point et se traversent au début. Le studio finit alors par « TRAVERSEE » et le code 1, mais le film
  est fait : le garder et me le signaler.
- **M10** : copier d'abord le dossier `trainees` du paquet dans `VIDEO_LABO`.
- **Si le contrôle refuse encore** et qu'il faut filmer le bot en direct : les pilotes sont dans `labo/cerveaux/` (celui de l'expert est déjà sur le PC),
  la graine, le régime et la main sont dans le tableau. La course ne sera alors plus forcément la même que l'enregistrée : me le dire.
- Une course montre une course : ne pas présenter ces images comme une preuve.

COURSES
