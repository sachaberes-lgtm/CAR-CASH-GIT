#!/bin/bash
# filmer.sh <bot.js> [voiture (index)] [graine] [secondes] : filme un bot depose, le meme fichier que dans le simulateur.
# 1. le bot court (avec la main robot de sa fiche <bot>.json), 2. la course doit se rejouer A L'IDENTIQUE (EXACT), 3. on choisit le passage et la camera, 4. tournage, son, montage.
# PREPARER=1 : s'arrete avant le tournage. Rien n'est publie. S'arrete sous 8 Go libres. Les numeros de voitures : node noms.js
E="$(cd "$(dirname "$0")" && pwd)"; [ -f "$1" ] || { echo "usage : filmer.sh <bot.js> [voiture] [graine] [secondes]"; exit 1; }
B="$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"; V=${2:-59}; G=${3:-$((RANDOM*1000+RANDOM%1000+1))}; D=${4:-68}; cd "$E"; export LABO_DIR="$E/labo"
[ -d depot ] && R="$E/depot" || R="$(cd "$E/../.." && pwd)"; mkdir -p labo/tampon travail
ID=$(basename "$B" .js | tr -cd 'A-Za-z0-9')
M=$(node -e 'const fs=require("fs"),f=process.argv[1].replace(/\.js$/,".json");let m=null;if(fs.existsSync(f))m=JSON.parse(fs.readFileSync(f,"utf8")).main;console.log(m&&m.type==="robot"?m.decision+","+m.appui:"humain")' "$B") || { echo "fiche illisible"; exit 1; }
place(){ [ "$(df -Pk "$E" | awk 'NR==2{print int($4/1048576)}')" -ge 8 ] || { echo "MOINS DE 8 GO LIBRES : arret"; exit 1; }; }; place
for k in 1 2 3; do N=$ID-g$G; F=bot-$ID-g$G; echo "$(date +%T) course $N, voiture $V, main $M"
  [ -s "labo/poses-$N.csv.gz" ] || nice -n 10 node courir.js "$B" "$ID" "$M" "$V" - - "$G" > "travail/course-$N.txt" 2>&1 || { echo "COURSE RATEE"; tail -3 "travail/course-$N.txt"; exit 1; }
  nice -n 10 node "$R/ml/ecurie/portfolio/video-portfolio/studio/rejouer-main.js" "labo/rejeux/$N.json" --serie "labo/tampon/serie-$N.json" > "travail/exact-$N.txt" 2>&1
  grep -q EXACT "travail/exact-$N.txt" || { echo "PAS EXACT, on ne filme pas : $(tail -1 "travail/exact-$N.txt" | cut -c1-200)"; exit 1; }
  A=$(python3 -I plans/accroche.py "$D" "$N"); [ -n "$A" ] && break; echo "pas de bon passage de $D s"; G=$((G+44)); done
[ -n "$A" ] || { echo "trois courses, aucun bon passage"; exit 1; }
python3 -I plans/camera.py "$N" "$(python3 -I -c 'import json,sys;print(json.loads(sys.argv[1])["debut"])' "$A")" "$D" "$F" > "travail/camera-$F.txt" 2>&1 || { echo "CAMERA RATEE"; tail -3 "travail/camera-$F.txt"; exit 1; }
echo "$(date +%T) EXACT, plan pret : plans/$F.json $A"; [ -n "$PREPARER" ] && exit 0
while pgrep -f "studio/tourner.js" >/dev/null 2>&1; do sleep 10; done; place
nice -n 5 ./tourner.sh "$E/plans/$F.json" > "travail/film-$F.txt" 2>&1; [ -s "studio/films/$F/$F.mp4" ] || { echo "PAS DE FILM"; tail -4 "travail/film-$F.txt"; exit 1; }
nice -n 5 ./son.sh "$F" 25 && nice -n 5 ./monter.sh "$F" && nice -n 8 ./controler.sh "$F" "$E/videos/$F.mp4" > "travail/controle-$F.txt" 2>&1
grep -o "CADRE EN ECHEC.*" "travail/controle-$F.txt" | head -1 | cut -c1-260 # la camera touche le decor : regarder ces secondes avant de garder le film
[ -s "videos/$F.mp4" ] && echo "$(date +%T) FILM PRET : $E/videos/$F.mp4" || { echo "montage rate"; exit 1; }
