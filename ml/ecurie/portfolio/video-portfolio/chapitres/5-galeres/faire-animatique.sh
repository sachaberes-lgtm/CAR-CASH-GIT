#!/bin/sh
# Prépare le dossier de l'animatique à servir ou publier : $VIDEO_LABO/ch5/animatique/ (rien de lourd dans le dépôt).
# sh ml/ecurie/portfolio/video-portfolio/chapitres/5-galeres/faire-animatique.sh
set -e
ICI=$(cd "$(dirname "$0")" && pwd); RAC=$(cd "$ICI/../../../../../.." && pwd)
SORTIE="${VIDEO_LABO:?VIDEO_LABO non défini}/ch5/animatique"; mkdir -p "$SORTIE"
cp "$ICI/animatique/index.html" "$ICI/animatique/dessins.js" "$ICI/decoupage.js" "$SORTIE/"
cp "$RAC/VERSION PRINCIPALE/assets/fonts/pressstart2p.woff2" "$SORTIE/"
cp "$ICI/animatique/fantome.js" "$SORTIE/"
echo "animatique prête : $SORTIE"
