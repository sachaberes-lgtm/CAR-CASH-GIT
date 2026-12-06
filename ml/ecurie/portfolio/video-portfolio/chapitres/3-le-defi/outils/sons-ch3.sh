#!/bin/bash
# ===== LES SONS DU JEU DU CHAPITRE 3 (6/12/2026, session ch3) =====
# Rend la conduite (nitro, vent, roulement : son/conduite.html de charte-son) de la voiture sujet de chaque plan du studio, puis mixe
# son/partition-son.json (mixer.cjs) → $VIDEO_LABO/ch3/final/3-le-defi-sons.wav (1 800 × 800 échantillons, sans musique).
# usage : VIDEO_LABO=<labo> bash outils/sons-ch3.sh   (depuis le dossier du chapitre ; chaque rendu prend le verrou du banc)
set -e
: "${VIDEO_LABO:?VIDEO_LABO manque}"
ICI=$(cd "$(dirname "$0")/.." && pwd); VP=$(cd "$ICI/../.." && pwd); OUT="$VIDEO_LABO/ch3/sons/conduite"
# plan du studio | voiture (index dans sons.json : le sujet) | options de conduite.html
for l in "ch3-a1a2-v4|0|" "ch3-b1-v2|0|" "ch3-b2-expert|0|&palier=30&espace=1" "ch3-c1-vol|0|&palier=30" "ch3-c2c3-v2|0|"; do
  IFS='|' read -r plan v opt <<< "$l"
  [ -f "$VIDEO_LABO/studio/films/$plan/sons.json" ] || { echo "pas encore tourné : $plan"; continue; }
  [ -f "$OUT/$plan-v$v.wav" ] && { echo "déjà rendu : $plan"; continue; }
  (cd "$VP" && node reglages/lancer-page.cjs son "conduite.html?plan=$plan&voiture=$v&nom=$plan-v$v$opt" "$OUT" --qui "ch3 conduite $plan" --max-minutes 15 | tail -1)
done
cd "$VP/son" && node mixer.cjs "$ICI/son/partition-son.json" --sortie "$VIDEO_LABO/ch3/final/3-le-defi-sons.wav" | tail -12
