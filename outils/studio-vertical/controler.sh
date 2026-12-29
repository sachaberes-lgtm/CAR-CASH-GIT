#!/bin/bash
# controler.sh <nom du film> [fichier video] : planche d une image par seconde, 10 images autour de chaque coupe de camera (portails), images noires ou figees, cadre
E="$(cd "$(dirname "$0")" && pwd)"; N=$1; V=${2:-$E/studio/films/$N/$N.mp4}; T=$E/travail/controle-$N; mkdir -p "$T"
rm -f "$T"/p*.jpg; ffmpeg -nostdin -v error -y -threads 4 -i "$V" -vf "select='eq(mod(n\,60)\,24)',scale=200:-1,tile=12x6" -fps_mode vfr -frames:v 1 -update 1 "$T/planche.jpg" &
k=0; for d in $(python3 -I -c "import json,sys;print(*[max(0,p['de']-0.09) for p in json.load(open('$E/plans/$N.json'))['plans'][1:]])"); do k=$((k+1)); ffmpeg -nostdin -v error -y -ss $d -i "$V" -frames:v 1 -vf "scale=200:-1,tile=10x1" -update 1 "$T/portail$k.jpg" & done
( ffmpeg -nostdin -nostats -threads 4 -i "$V" -vf "scale=180:-2,blackdetect=d=0.03:pix_th=0.06,freezedetect=n=-60dB:d=0.1" -an -f null - 2>&1 | grep -E "black_start|freeze_start"; echo "noir/fige : controle fait" ) & 
wait; grep -E "CADRE|cadre|EXACT" "$E/studio/films/$N/serveur.log" | cut -c1-600
