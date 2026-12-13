#!/usr/bin/env bash
# L'essai « murs » (29/11/2026) : 12 graines x 2 bras sur la ville tenue (temoin, ville0), puis 12 x 2 sur la grotte tenue (temoin, cap15).
# UNE course a la fois, en alternant les bras graine par graine. Ne demarre qu'une fois le lot de sondes fini (une seule course sur ce PC pour moi).
cd "$(dirname "$0")"
while ! grep -q FINI sorties/sondes/journal.jsonl 2>/dev/null; do sleep 30; done
mkdir -p sorties/essai
for carte_bras in "ville:ville0" "grotte:cap15"; do carte=${carte_bras%%:*}; b=${carte_bras##*:}
  for i in $(seq 0 11); do g=$((7000000+37*i))
    for bras in temoin $b; do
      [ -f sorties/essai/$carte-$bras/$g.json.gz ] && continue
      node essai.js --bras $bras --graine $g --carte $carte --tmax 240 2>/dev/null >> sorties/essai/courses.jsonl
    done; done; done
echo FINI >> sorties/essai/courses.jsonl
