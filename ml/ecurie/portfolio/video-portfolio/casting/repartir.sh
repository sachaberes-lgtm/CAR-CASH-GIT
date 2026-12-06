#!/bin/sh
# (6/12/2026, casting de la video portfolio) REPARTIR LES 3 PLACES (regle de la chef : 3 courses sans ecran a la fois au plus).
# Les lots deja lances gardent leurs travailleurs ; ce script lance les courses d'un lot UNE PAR UNE (un jouer-lot d'une course, meme nom de lot,
# donc meme journal .jsonl) des qu'une place est libre. Places prises = travailleurs de jouer-lot.js en vie + 1 si un controle du studio
# (tourner.js de ce worktree, plans du casting) est lance, ou annonce par $VIDEO_LABO/casting/controle-studio/EN-COURS (les controles passent avant), meme s'il attend une place du banc (il prendra sa place des qu'elle vient : prudence).
# usage (racine du depot) : sh ml/ecurie/portfolio/video-portfolio/casting/repartir.sh <lot.json> <labo> [places=3]
LOT=$1; LABO=$2; PLACES=${3:-3}; C=ml/ecurie/portfolio/video-portfolio/casting; U=$LABO/lots-unitaires; mkdir -p $U
RAC=$(pwd)
occupe(){ w=$(ps -eo command | grep -c "[e]space-debug-ed5d53/ml/ecurie/portfolio/video-portfolio/casting/jouer-lot.js$"); s=0
  for t in $(pgrep -f "^node ml/ecurie/portfolio/video-portfolio/studio/tourner.js .*casting/plans-controle"); do s=1; done; [ -n "$VIDEO_LABO" ] && [ -e "$VIDEO_LABO/casting/controle-studio/EN-COURS" ] && s=1; echo $((w+s)); }
# (6/12 ~10 h, consigne de la chef : « le film passe en premier ») tant que la file de tournage du studio a plus de 5 tickets, UNE place seulement
places(){ t=$(ls "$VIDEO_LABO/file-tournage" 2>/dev/null | wc -l); [ $t -gt 5 ] && echo 1 || echo $PLACES; }
for i in $(node -e "const L=require(process.cwd()+'/$LOT');L.courses.forEach((c,i)=>console.log(i))"); do
  f=$U/$(basename $LOT .json)-$i.json
  node -e "const L=require(process.cwd()+'/$LOT');const o=Object.assign({},L,{courses:[L.courses[$i]]});require('fs').writeFileSync('$f',JSON.stringify(o));"
  n=$(node -e "const L=require('$f'),fs=require('fs'),j='$LABO/lots/'+L.nom+'.jsonl';const c=L.courses[0];const ok=fs.existsSync(j)&&fs.readFileSync(j,'utf8').split('\n').filter(Boolean).map(JSON.parse).some(x=>x.id===c.id&&x.graine===c.graine&&x.exacte&&x.tmax>=(c.tmax||L.tmax));console.log(ok?1:0)")
  [ "$n" = 1 ] && continue
  pgrep -f "jouer-lot.js $f " >/dev/null && { echo "course $i deja en cours"; continue; }
  while [ $(occupe) -ge $(places) ]; do sleep 30; done
  echo "$(date +%H:%M) place libre : course $i ($(occupe) prises sur $(places), file de tournage $(ls "$VIDEO_LABO/file-tournage" 2>/dev/null | wc -l))"
  nohup nice -n 5 node $C/jouer-lot.js $f --labo $LABO --travailleurs 1 >> $LABO/repartir.log 2>&1 &
  sleep 20
done
wait; echo "$(date +%H:%M) toutes les courses du lot sont faites"
