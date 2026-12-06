#!/bin/sh
# Prépare le dossier de l'animatique à servir ou publier : $VIDEO_LABO/ch5/animatique/ (rien de lourd dans le dépôt).
# sh ml/ecurie/portfolio/video-portfolio/chapitres/5-galeres/faire-animatique.sh
set -e
ICI=$(cd "$(dirname "$0")" && pwd); RAC=$(cd "$ICI/../../../../../.." && pwd)
SORTIE="${VIDEO_LABO:?VIDEO_LABO non défini}/ch5/animatique"; mkdir -p "$SORTIE"
cp "$ICI/animatique/index.html" "$ICI/animatique/dessins.js" "$ICI/decoupage.js" "$SORTIE/"
cp "$RAC/VERSION PRINCIPALE/assets/fonts/pressstart2p.woff2" "$SORTIE/"
cp "$ICI/animatique/fantome.js" "$SORTIE/"
# les vraies captures du jeu (hors git) : train.html (photos de ch5, chrome sans fenêtre) et les captures du chapitre 2
mkdir -p "$ICI/animatique/img" "$SORTIE/img"
for f in train-4000 train-9000 train-15000 train-22000; do [ -f "$ICI/animatique/img/$f.jpg" ] || sips -s format jpeg -s formatOptions 82 -Z 1280 "$VIDEO_LABO/ch5/animatique/img/$f.png" --out "$ICI/animatique/img/$f.jpg" >/dev/null; done
cp -n "$VIDEO_LABO"/ch2/animatique/img/*.jpg "$ICI/animatique/img/" 2>/dev/null || true
cp "$ICI"/animatique/img/*.jpg "$SORTIE/img/"
echo "animatique prête : $SORTIE"
