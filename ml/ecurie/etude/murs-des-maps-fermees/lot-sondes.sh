#!/usr/bin/env bash
# Lot de sondes (29/11/2026, etude « murs des maps fermees ») : rejoue UNE course a la fois (jamais deux), dans l'ordre ci-dessous.
# Les courts d'abord (ville, canyon, grotte du temoin et quelques machine), puis six courses longues de machine aux paliers 21 a 30.
cd "$(dirname "$0")"
LISTE="machine:6000444 machine:6000407 machine:6000666 machine:6000296 temoin:6000962 temoin:6001591 temoin:6000703 temoin:6001110 temoin:6001147 temoin:6001702
temoin:6000333 temoin:6001221 temoin:6000814 temoin:6000222 temoin:6001443 temoin:6001554
temoin:6000111 temoin:6000296 temoin:6000185 temoin:6000555 temoin:6001258 temoin:6000444 temoin:6001332 temoin:6000666
machine:6001702 machine:6001628 machine:6000222 machine:6001480 machine:6001221 machine:6000518"
for x in $LISTE; do p=${x%%:*}; g=${x##*:}
  [ -f sorties/sondes/$p-$g.json.gz ] && continue
  node sonde.js --pilote $p --graine $g 2>/dev/null >> sorties/sondes/journal.jsonl
done
echo FINI >> sorties/sondes/journal.jsonl
