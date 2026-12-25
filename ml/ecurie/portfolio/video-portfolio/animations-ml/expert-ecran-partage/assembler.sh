#!/bin/bash
# ===== L'EXPERT EN ECRAN PARTAGE : DU FILM TOURNE AU PLAN FINI (25/12/2026, Sacha : « un long plan du mode expert ou on voit [...] les touches ») =====
#   1. le film du studio est exact (controle.json) et a la bonne duree ;
#   2. le panneau de droite est rendu sur la MEME fenetre (DE et DUREE lus dans le plan de tournage) ;
#   3. les sons du jeu, sans musique : conduite (nitro, vent, roulement) et sons ponctuels, a -14 LUFS (chaine du chapitre 6) ;
#   4. l'assemblage : film a gauche, panneau a droite, bandeau palier + compteur en haut a gauche.
# usage : VIDEO_LABO=<labo> DEPOT_VIDEO=<checkout de la branche ch6, avec studio/, son/, reglages/> assembler.sh <plan.json> <dossier du film> <decisions.json.gz> <sortie.mp4>
#         JUSQUA=1 : le controle du film seulement (ni rendu ni navigateur).
set -euo pipefail
: "${VIDEO_LABO:?VIDEO_LABO manquant}"
PLAN=$(cd "$(dirname "$1")" && pwd)/$(basename "$1"); FILM=$(cd "$2" && pwd); DECISIONS=$3; SORTIE=$4
ICI=$(cd "$(dirname "$0")" && pwd); LABOR=${LABOR:-casting/max-expert}; PALIER=${PALIER:-30}; PANNEAU=${PANNEAU:-expert-panneau.js}   # M2 : PANNEAU=reseau-panneau.js PALIER=1 LABOR=<labo du rejeu>
lire() { node -e 'const p=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));console.log(eval(process.argv[2]))' "$PLAN" "$1"; }
NOM=$(lire p.nom); DE=$(lire 'p.temps[0].course'); DUREE=$(lire p.duree); IMAGES=$(lire 'Math.round(p.duree*p.ips)')
T=$VIDEO_LABO/anim-ml/expert/travail-$NOM; mkdir -p "$T"
# la fenetre exacte est celle du film (images.json) : le tournage a pu decaler le depart de quelques dixiemes
read -r DE DUREE IMAGES < <(node -e 'const fs=require("fs"),I=JSON.parse(fs.readFileSync(process.argv[1])).images,a=I[0].image,n=I.length,ips=+process.argv[3];
if(Math.abs(a/60-process.argv[2])>1.5){console.error("refuse : le film part a "+a/60+" s, le plan a "+process.argv[2]+" s");process.exit(1);}
for(let i=1;i<n;i++)if(I[i].image-I[i-1].image!==60/ips){console.error("refuse : image en double ou manquante a l\u0027image "+i+" du film");process.exit(1);}
console.log(a/60,n/ips,n)' "$FILM/images.json" "$DE" "$(lire p.ips)") || { echo "refuse : fenetre du film illisible"; exit 1; }
echo "== 1. controle du film ($NOM : $DE s, $DUREE s, $IMAGES images)"
node - "$FILM" "$IMAGES" <<'EOF'
const fs=require('fs'),d=process.argv[2],n=+process.argv[3],C=JSON.parse(fs.readFileSync(d+'/controle.json')),S=JSON.parse(fs.readFileSync(d+'/sons.json'));let mal=[];
for(const k in C){if(k==='_plan')continue;console.log('  ',k,C[k].exact?'EXACT':'PAS EXACT',C[k].decisions,'decisions');if(!C[k].exact)mal.push(k+' pas exact');}
if(S.voitures[0].images.length!==n)mal.push('sons.json : '+S.voitures[0].images.length+' images au lieu de '+n);
if(!S.voitures[0].images.some(x=>+x[3]>0))mal.push('sons.json sans km/h (studio trop ancien ?)');
if(mal.length){console.error('refuse : '+mal.join(' ; '));process.exit(1);}
EOF
VU=$(ffprobe -v error -count_packets -select_streams v:0 -show_entries stream=nb_read_packets -of csv=p=0 "$FILM/$NOM.mp4"); [ "$VU" = "$IMAGES" ] || { echo "refuse : $VU images dans le film"; exit 1; }
[ "${JUSQUA:-9}" -lt 2 ] && exit 0
source "$ICI/garde.sh"; attendre_capture; surveiller_place
: "${DEPOT_VIDEO:?DEPOT_VIDEO manquant}"; VP=$DEPOT_VIDEO/ml/ecurie/portfolio/video-portfolio
panneau() { if [ "$PANNEAU" = reseau-panneau.js ]; then cp "$DECISIONS" "$T/reseau.json"; else cp "$DECISIONS" "$T/expert-decisions.json.gz"; fi; cp "$FILM/sons.json" "$T/sons.json"; DE=$DE DUREE=$DUREE nice -n 15 node "$ICI/../$PANNEAU" --donnees "$T" --sortie "$T/panneau.mp4" --coeurs 2 > "$T/panneau.log" 2>&1; }
son() {
  # le studio compte les images, la trajectoire suit l'horloge du jeu, qui s'arrete pendant une seconde chance : on donne l'ecart au correcteur
  mkdir -p "$T/film" && cp "$FILM/sons.json" "$T/film/sons.json" && node - "$FILM/images.json" "$VIDEO_LABO/$LABOR" "$DE" "$T/film/images.json" <<'EOF' &&
const fs=require('fs'),zlib=require('zlib'),[f,labo,de,sortie]=process.argv.slice(2),I=JSON.parse(fs.readFileSync(f));
I.avance=I.voitures.map((v,k)=>{const n=v.rejeu||v,R=JSON.parse(fs.readFileSync(labo+'/rejeux/'+n+'.json')),T=JSON.parse(zlib.gunzipSync(fs.readFileSync(labo+'/trajectoires/'+n+'.json.gz')));
  const ch=T.ev.filter(e=>e[1]==='seconde_chance'),e=R.images/60-T.fin.t;if(!ch.length){if(Math.abs(e)>.1)throw new Error(n+' : ecart d\'horloge de '+e.toFixed(2)+' s sans seconde chance');return (I.avance||[])[k]||0;}
  if(ch.length>1)throw new Error('plusieurs secondes chances : a caler a la main');const d=ch[0][0]<+de?-e:0;console.log(n+' : horloge du jeu '+d.toFixed(2)+' s');return d+((I.avance||[])[k]||0);});
fs.writeFileSync(sortie,JSON.stringify(I));
EOF
  node "$VP/chapitres/6-expert/montage/sons-corriges.cjs" "$T/film" "$VIDEO_LABO/$LABOR" "$T/sons" &&
  REL=$(python3 -c "import os,sys;print(os.path.relpath(sys.argv[1],sys.argv[2]))" "$T/sons" "$VIDEO_LABO/studio/films") &&
  ( cd "$VP" && node reglages/lancer-page.cjs son "conduite.html?plan=$REL&voiture=0&palier=$PALIER&nom=conduite" "$T" --qui "expert partage, son" ) &&
  printf '{"images":%s,"graine":6,"pistes":[{"fichier":"%s","image":0}],"studio":[{"plan":"%s","image":0}]}\n' "$IMAGES" "$T/conduite.wav" "$T/sons" > "$T/partition.json" &&
  ( cd "$VP/son" && node mixer.cjs "$T/partition.json" --sortie "$T/mixe.wav" && node masteriser.cjs "$T/maitre" "$T/mixe.wav" ); }
echo "== 2 et 3. panneau et sons, en meme temps"
panneau & A=$!; son > "$T/son.log" 2>&1 & B=$!; wait $A || { tail -5 "$T/panneau.log"; exit 1; }; wait $B || { tail -5 "$T/son.log"; exit 1; }
echo "== 4. assemblage"
nice -n 15 ffmpeg -nostdin -v error -y -i "$T/panneau.mp4" -i "$FILM/$NOM.mp4" -i "$T/maitre-complet.wav" -filter_complex \
 "[0:v]split[p][q];[q]crop=960:92:0:0[b];[p][1:v]overlay=0:0:shortest=1[a];[a][b]overlay=0:0,format=yuv420p[v]" -map "[v]" -map 2:a -c:v libx264 -preset slow -crf 16 -threads 4 \
 -profile:v high -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 320k -movflags +faststart -t "$DUREE" "$T/fini.mp4"
mv "$T/fini.mp4" "$SORTIE"; ranger_travail; echo "place : $(libres) Mio libres"; ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames:format=duration,size -of compact "$SORTIE"
