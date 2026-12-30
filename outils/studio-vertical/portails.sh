#!/bin/bash
# portails.sh <nom> <DEBUT> <video> : 10 images autour de chaque portail, bien calees sur la video montee -> travail/portails-<nom>.jpg
E="$(cd "$(dirname "$0")" && pwd)"; T=$(mktemp -d); j=0; A=()
for k in $(python3 -I -c "import json,sys;print(*[p['image0']-int(sys.argv[2]) for p in json.load(open(sys.argv[1]))['plans'][1:] if p['image0']>int(sys.argv[2])+5])" "$E/plans/$1.json" "$2"); do j=$((j+1)); A+=(-i "$T/$j.jpg")
 ffmpeg -nostdin -v error -y -ss "$(python3 -I -c "print(($k-5.5)/60)")" -i "$3" -frames:v 1 -vf "scale=160:-1,tile=10x1" -update 1 "$T/$j.jpg" & done; wait
[ $j = 0 ] && exit; F="vstack=$j"; [ $j = 1 ] && F=null; ffmpeg -nostdin -v error -y "${A[@]}" -filter_complex "$F" "$E/travail/portails-$1.jpg"; rm -rf "$T"
