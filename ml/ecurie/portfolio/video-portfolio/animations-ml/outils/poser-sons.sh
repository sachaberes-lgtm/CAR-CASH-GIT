#!/bin/bash
# ===== LES SONS DU JEU SUR UN FILM MUET DU STUDIO (25/12/2026) : conduite, nitro, vent, pieces ; sans musique ; l'image n'est pas reencodee =====
#   1. la course rejouee ici est bien celle du film (meme-course.js) ; 2. les instants des pieces sont pris dans sa trajectoire ;
#   3. la chaine du son du chapitre 6 (volume monte d'un bloc, pointes sous -1 dB) ; 4. le son est pose, et l'image est controlee octet pour octet.
# usage : VIDEO_LABO=<labo> DEPOT_VIDEO=<checkout avec studio/, son/, reglages/> poser-sons.sh <film.mp4> <dossier des annexes> <labo de la course> <sortie.mp4> [palier]
set -euo pipefail
FILM=$1; ANNEXES=$2; LABOR=$3; SORTIE=$4; PALIER=${5:-1}; ICI=$(cd "$(dirname "$0")" && pwd); VP=$DEPOT_VIDEO/ml/ecurie/portfolio/video-portfolio; T=$ANNEXES/travail-son; mkdir -p "$T"
node "$ICI/meme-course.js" "$ANNEXES" "$LABOR"
N=$(ffprobe -v error -count_packets -select_streams v:0 -show_entries stream=nb_read_packets -of csv=p=0 "$FILM"); K=$(node -e 'console.log(JSON.parse(require("fs").readFileSync(process.argv[1])).voitures[0].images.length)' "$ANNEXES/sons.json")
[ "$N" = "$K" ] || { echo "refuse : $N images dans le film, $K dans sons.json"; exit 1; }
{ node "$VP/chapitres/6-expert/montage/sons-corriges.cjs" "$ANNEXES" "$LABOR" "$T/sons"
  REL=$(python3 -c "import os,sys;print(os.path.relpath(sys.argv[1],sys.argv[2]))" "$T/sons" "$VIDEO_LABO/studio/films")
  ( cd "$VP" && node reglages/lancer-page.cjs son "conduite.html?plan=$REL&voiture=0&palier=$PALIER&nom=conduite" "$T" --qui "sons d'un film" )
  printf '{"images":%s,"graine":6,"pistes":[{"fichier":"%s","image":0}],"studio":[{"plan":"%s","image":0}]}\n' "$N" "$T/conduite.wav" "$T/sons" > "$T/partition.json"
  ( cd "$VP/son" && node mixer.cjs "$T/partition.json" --sortie "$T/mixe.wav" && node masteriser.cjs "$T/maitre" "$T/mixe.wav" ); } > "$T/son.log" 2>&1 || { tail -5 "$T/son.log"; exit 1; }
grep -E "pieces|^complet" "$T/son.log"
ffmpeg -nostdin -v error -y -i "$FILM" -i "$T/maitre-complet.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -movflags +faststart -shortest "$T/fini.mp4"
image() { ffmpeg -nostdin -v error -i "$1" -map 0:v -c copy -f md5 -; }
[ "$(image "$FILM")" = "$(image "$T/fini.mp4")" ] || { echo "refuse : l'image a change"; exit 1; }
mv "$T/fini.mp4" "$SORTIE"; echo "image identique octet pour octet"; ffprobe -v error -show_entries stream=codec_name,nb_frames:format=duration,size -of compact "$SORTIE"
