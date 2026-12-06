#!/bin/bash
# ===== CHAPITRE 6, PARTIE 1 : DES DEUX FILMS TOURNES AU MONTAGE SOUMIS (6/12/2026, session ch6 ; verdict partie 1 v1) =====
# Pour les deux films de la partie 1 (main humaine, main de robot) :
#   1. controle.json : EXACT, _plan.garde.ok, aucune traversee ;
#   2. cadrage.js --toujours (>= 120 px, toit a +-60 degres) et les boites projetees (boites.json, dans le dossier du film) ;
#      vitesse-roulis.cjs (l'image ne tourne pas plus vite que 3 degres par image) ;
#   3. son de conduite de chaque film (son/conduite.html, &palier=30) ;
#   4. partition (son-partie1.cjs, tics sur les traces des rejeux filmes) -> mixer.cjs -> coupe a 830 (fondu 3) -> masteriser.cjs (-14 LUFS) ;
#   5. montage-partie1.html (boites, son maitre) ; 6. mesure EBU R128 du MP4, images pleine taille, planche.
# Les navigateurs passent par reglages/lancer-page.cjs (verrou du banc, muet).
# usage : VIDEO_LABO=<labo> apres-partie1.sh <version des films, ex. v4> <nom du montage, ex. v2>
set -euo pipefail
: "${VIDEO_LABO:?VIDEO_LABO manquant}"
VF=$1; VM=$2; L=$VIDEO_LABO
ICI=$(cd "$(dirname "$0")" && pwd); C=$(cd "$ICI/.." && pwd); VP=$(cd "$C/../.." && pwd)
SON=$L/ch6/son; M=$L/ch6/montage; FF=${FFMPEG:-$HOME/.local/bin/ffmpeg}; TR=$L/ch6/touches/filmes
FH=ch6/films/partie1-humaine-$VF; FR=ch6/films/partie1-robot-$VF
D=${DEPUIS:-1}   # DEPUIS=4 : reprend au son (les etapes 1 a 3 deja faites)
if [ $D -le 3 ]; then
echo "== 1. controle des films tournes"
for F in $FH $FR; do python3 - "$L/$F/controle.json" <<'EOF'
import json,sys
C=json.load(open(sys.argv[1]));P=C['_plan'];mal=[k for k,v in C.items() if k!='_plan' and not v.get('exact')]
g=P.get('garde',{});t=P.get('traversees',{})
print(' ',sys.argv[1].split('/')[-2],'exact' if not mal else 'PAS EXACT '+','.join(mal),'· garde.ok',g.get('ok'),'· traversees echec',t.get('echec'),'· chocRalenti',P.get('chocRalenti'))
if mal or not g.get('ok') or t.get('echec'):sys.exit('controle refuse')
EOF
done
echo "== 2. cadrage, toit, roulis"
for q in humaine robot; do F=$L/ch6/films/partie1-$q-$VF
  node "$C/tournage/cadrage.js" "$F" --plan "$C/tournage/partie1-$q.json" --toujours ${q:0:1}-g7000129 --boites "$F/boites.json" > "$M/partie1-$q-$VF-cadrage.json" || true
  python3 -c "import json,sys;t=json.load(open(sys.argv[1]))['toujours'];print('  $q',{k:t[k] for k in ('bonnes','images','plusPetite','mediane')},'trous',[(x['de'],x['a'],x['min']) for x in t['trous']],'toit',t.get('toit'))" "$M/partie1-$q-$VF-cadrage.json" | cut -c1-400
  node "$C/tournage/vitesse-roulis.cjs" "$F" | cut -c1-300; done
echo "== 3. son de conduite (palier 30)"
for q in humaine robot; do
  ( cd "$VP" && node reglages/lancer-page.cjs son "conduite.html?plan=../../ch6/films/partie1-$q-$VF&voiture=0&palier=30&nom=conduite-partie1-$q-$VF" "$SON" --qui "ch6 son conduite partie1 $q" 2>&1 | tail -2 | cut -c1-300 ); done
fi
echo "== 4. partition, mixage, coupe, maitre"
node "$ICI/son-partie1.cjs" partition "$L/$FH" "$L/$FR" "$SON/partition-partie1-$VF.json" --trace-h "$TR/trace-h-7000129.json" --trace-r "$TR/trace-r-7000129.json" \
  --conduite-h ch6/son/conduite-partie1-humaine-$VF.wav --conduite-r ch6/son/conduite-partie1-robot-$VF.wav
( cd "$VP/son" && node mixer.cjs "$SON/partition-partie1-$VF.json" --sortie "$SON/partie1-$VF.wav" 2>&1 | tail -3 | cut -c1-300 )
node "$ICI/son-partie1.cjs" couper "$SON/partie1-$VF.wav" 830 3
( cd "$VP/son" && node masteriser.cjs "$SON/partie1-$VF-maitre" "$SON/partie1-$VF.wav" 2>&1 | tail -6 | cut -c1-300 )
echo "== 5. montage"
( cd "$VP" && node reglages/lancer-page.cjs chapitres/6-expert/montage "montage-partie1.html?h=$FH&r=$FR&hn=ch6-partie1-humaine&rn=ch6-partie1-robot&labo=ch6/epreuves&hid=h-g7000129&rid=r-g7000129&hs=h-7000129&rs=r-7000129&hb=$FH/boites.json&rb=$FR/boites.json&de=0&a=860&son=ch6/son/partie1-$VF-maitre-complet.wav&nom=ch6-partie1-$VM.mp4" "$M" --qui "ch6 montage partie1 $VM" > "$M/ch6-partie1-$VM-montage.log" 2>&1 ) || { tail -5 "$M/ch6-partie1-$VM-montage.log"; exit 1; }
tail -3 "$M/ch6-partie1-$VM-montage.log" | cut -c1-600
echo "== 6. mesures et images"
$FF -nostats -i "$M/ch6-partie1-$VM.mp4" -vn -af ebur128=peak=true -f null - 2>&1 | sed -n '/Summary/,$p' | grep -E "I:|LRA:|Peak:" || true
mkdir -p "$M/ch6-partie1-$VM-images"
for n in 200 480 600 760 859; do $FF -v error -y -i "$M/ch6-partie1-$VM.mp4" -vf "select=eq(n\,$n)" -vsync 0 -frames:v 1 "$M/ch6-partie1-$VM-images/$n.png"; done
$FF -v error -y -i "$M/ch6-partie1-$VM.mp4" -vf "select=not(mod(n\,30)),scale=480:-1,drawtext=fontfile=/System/Library/Fonts/Menlo.ttc:text='%{eif\:n*30\:d}':x=6:y=6:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.6,tile=6x5:padding=4" -vsync 0 -frames:v 1 "$M/ch6-partie1-$VM-planche.jpg"
echo "fini : $M/ch6-partie1-$VM.mp4"
