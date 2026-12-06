#!/bin/sh
# ===== LANCER UN TOURNAGE DE LA GALÈRE 1 SOUS LES DEUX VERROUS (6/12/2026, ch5) =====
# sh tourner.sh <plans.json> <trace.json> <sortie> [--essai]   (VIDEO_LABO doit être posé)
set -u
ICI=$(cd "$(dirname "$0")" && pwd)
VERROU_BANC=${VERROU_BANC:-$HOME/cash-car/verrou-banc.sh}
[ -d "$VIDEO_LABO" ] || { echo "VIDEO_LABO ?"; exit 2; }
LIBRE=$(df -g / | awk 'NR==2{print $4}'); [ "$LIBRE" -ge 8 ] || { echo "moins de 8 Go libres ($LIBRE)"; exit 2; }
# la FILE DU TOURNAGE À TICKETS du studio (6/12, 5 h 15) : un ticket <prio>-<ms>-<qui>-<pid> ; seule la tête de file prend le verrou
PRIO=${PRIO:-2}; FILE_T="$VIDEO_LABO/file-tournage"; mkdir -p "$FILE_T"
TICKET="$FILE_T/$PRIO-$(date +%s)000-ch5-galere1-$$"; echo "{\"pid\":$$,\"nom\":\"ch5-galere1\",\"priorite\":$PRIO}" > "$TICKET"
trap 'rm -f "$TICKET"' EXIT INT TERM
N=0; while :; do
  TETE=""; for t in $(ls "$FILE_T" | grep -E '^[1-3]-[0-9]{13}-.*-[0-9]+$' | sort); do kill -0 "${t##*-}" 2>/dev/null && { TETE=$t; break; }; done
  if [ "$TETE" = "$(basename "$TICKET")" ] && mkdir "$VIDEO_LABO/verrou-tournage" 2>/dev/null; then break; fi
  N=$((N+1)); [ $N -gt ${ESSAIS:-1800} ] && { echo "pas mon tour depuis $((N*2/60)) min"; exit 3; }; sleep 2
done
rm -f "$TICKET"
echo "ch5 galère 1 · depuis $(date) · pid $$" > "$VIDEO_LABO/verrou-tournage/qui"
"$VERROU_BANC" prendre "ch5-galere1" || { rm -rf "$VIDEO_LABO/verrou-tournage"; exit 3; }
node "$ICI/tournage.cjs" "$VIDEO_LABO/ch5/train-5799" "$@"; R=$?
"$VERROU_BANC" rendre; rm -rf "$VIDEO_LABO/verrou-tournage"
exit $R
