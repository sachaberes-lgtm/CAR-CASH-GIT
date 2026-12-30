#!/bin/bash
# monter.sh <nom du film> : le montage final (images a retirer dans RETIRER="1301,1302" ; DEBUT=318 : la video commence a cette image, son compris), son deja fait par son.sh
E="$(cd "$(dirname "$0")" && pwd)"; N=$1; SEL=null; SS=(); [ -n "${DEBUT:-}" ] && SS=(-ss "$(python3 -c "print(round($DEBUT/60,6))")")
[ -n "${RETIRER:-}" ] && SEL="select='not($(echo "$RETIRER" | sed 's/\([0-9]*\)/eq(n\\,\1)/g; s/,eq/+eq/g'))',setpts=N/60/TB"
# les portails : 1 a 4 images d'un monde pas encore pret, puis une au ciel d'une autre couleur. On tient l'image d'avant a leur place (le son ne bouge pas). FIGER=non pour s'en passer.
if [ "$SEL" = null ] && [ "${FIGER:-}" != non ]; then
 X=$(python3 -I -c "import json,sys;print('+'.join('eq(n\\\\,%d)'%(p['image0']-int(sys.argv[2])-i) for p in json.load(open(sys.argv[1]))['plans'][1:] for i in(3,2,1,0,-1) if p['image0']-int(sys.argv[2])>4))" "$E/plans/$N.json" "${DEBUT:-0}")
 [ -n "$X" ] && SEL="select='not($X)',fps=60"; fi
ffmpeg -nostdin -v error -y "${SS[@]}" -i "$E/studio/films/$N/$N.mp4" "${SS[@]}" -i "$E/travail/$N/maitre-complet.wav" -map 0:v -map 1:a -vf "$SEL" -r 60 -c:v libx264 -preset fast -crf 17 -maxrate 28M -bufsize 56M -threads 8 -pix_fmt yuv420p \
 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -af "afade=in:d=0.12" -c:a aac -b:a 256k -movflags +faststart -shortest "$E/videos/$N.mp4" && echo MONTE
