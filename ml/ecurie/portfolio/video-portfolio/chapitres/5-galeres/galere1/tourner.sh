#!/bin/sh
# ===== LANCER UN TOURNAGE DE LA GALÈRE 1 SOUS LES DEUX VERROUS (6/12/2026, ch5) =====
# sh tourner.sh <plans.json> <trace.json> <sortie> [--essai]   (VIDEO_LABO doit être posé)
set -u
ICI=$(cd "$(dirname "$0")" && pwd)
VERROU_BANC=${VERROU_BANC:-$HOME/cash-car/verrou-banc.sh}
[ -d "$VIDEO_LABO" ] || { echo "VIDEO_LABO ?"; exit 2; }
LIBRE=$(df -g / | awk 'NR==2{print $4}'); [ "$LIBRE" -ge 8 ] || { echo "moins de 8 Go libres ($LIBRE)"; exit 2; }
N=0; until mkdir "$VIDEO_LABO/verrou-tournage" 2>/dev/null; do N=$((N+1)); [ $N -gt 180 ] && { echo "verrou-tournage pris depuis 1 h"; exit 3; }; sleep 20; done
echo "ch5 galère 1, $(date)" > "$VIDEO_LABO/verrou-tournage/qui"
"$VERROU_BANC" prendre "ch5-galere1" || { rm -rf "$VIDEO_LABO/verrou-tournage"; exit 3; }
node "$ICI/tournage.cjs" "$VIDEO_LABO/ch5/train-5799" "$@"; R=$?
"$VERROU_BANC" rendre; rm -rf "$VIDEO_LABO/verrou-tournage"
exit $R
