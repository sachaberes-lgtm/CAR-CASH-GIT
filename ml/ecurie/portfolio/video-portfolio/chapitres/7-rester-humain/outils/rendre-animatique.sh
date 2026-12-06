#!/bin/bash
# Rend l'animatique du chapitre 7 en MP4 (1280 × 720, 60 i/s) et sa planche contact, sous les deux verrous du SUIVI :
# le verrou de tournage du labo ($VIDEO_LABO/verrou-tournage, un film à la fois) et le verrou commun des navigateurs sans fenêtre.
# Usage : VIDEO_LABO=… bash rendre-animatique.sh [premiere-derniere]
set -u
ICI="$(cd "$(dirname "$0")" && pwd)"
RACINE="$(cd "$ICI/../../../../../../.." && pwd)"
: "${VIDEO_LABO:?VIDEO_LABO manque}"
PLAGE="${1:-0-2999}"
VT="$VIDEO_LABO/verrou-tournage"
# le verrou commun des navigateurs : à côté du labo, sauf si VERROU_BANC dit où il est
VB="${VERROU_BANC:-$(dirname "$VIDEO_LABO")/verrou-banc.sh}"
LIBRE=$(df -g "$VIDEO_LABO" | awk 'NR==2{print $4}')
if [ "$LIBRE" -lt 8 ]; then echo "moins de 8 Go libres ($LIBRE) : rendu refusé"; exit 1; fi
until mkdir "$VT" 2>/dev/null; do
  t=$(awk '{print $2}' "$VT/qui" 2>/dev/null); now=$(date +%s)
  echo "verrou de tournage tenu : $(cat "$VT/qui" 2>/dev/null)"; sleep 30
done
echo "ch7 $(date +%s) animatique" > "$VT/qui"
trap 'rm -rf "$VT"; "$VB" rendre' EXIT
"$VB" prendre "ch7 animatique film"
cd "$RACINE"
PAGE=ml/ecurie/portfolio/video-portfolio/chapitres/7-rester-humain/animatique/index.html
mkdir -p "$VIDEO_LABO/ch7/animatique"
node "$ICI/capturer.cjs" "$PAGE" "$VIDEO_LABO/ch7/animatique" --film "$PLAGE" --largeur 1280 --annotations 1 --nom animatique-ch7 &
P=$!
# un rendu long réécrit l'heure de ses places toutes les 5 minutes (sinon le verrou commun les reprend après 15 min)
while kill -0 $P 2>/dev/null; do sleep 300; for f in /private/tmp/cashcar-banc.lock*/qui "$VT/qui"; do
  grep -q "ch7" "$f" 2>/dev/null && awk -v t="$(date +%s)" '{$2=t; print}' "$f" > "$f.n" && mv "$f.n" "$f"; done; done
wait $P
node "$ICI/capturer.cjs" "$PAGE" "$VIDEO_LABO/ch7/animatique" --planche 1 --annotations 0 --nom animatique-ch7
