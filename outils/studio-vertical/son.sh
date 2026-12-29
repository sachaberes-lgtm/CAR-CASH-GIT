#!/bin/bash
# son.sh <nom du film> [palier] : pose les vrais sons du jeu (nitro, vent, pieces a l'instant de leur ramassage) sur un film du studio.
# Repris de la fonction son() de animations-ml/expert-ecran-partage/assembler.sh (horloge du jeu calee sur celle du studio).
set -euo pipefail
E="$(cd "$(dirname "$0")" && pwd)"; export VIDEO_LABO="$E"; N=$1; PALIER=${2:-30}
VP="$(cd "$E/../.." && pwd)/ml/ecurie/portfolio/video-portfolio"; F=$E/studio/films/$N; T=$E/travail/$N; mkdir -p "$T/film" "$E/videos"
cp "$F/sons.json" "$T/film/sons.json"
IMAGES=$(node - "$F/images.json" "$E/labo" "$T/film/images.json" <<'EOF'
const fs=require('fs'),zlib=require('zlib'),[f,labo,sortie]=process.argv.slice(2),I=JSON.parse(fs.readFileSync(f)),de=I.images[0].image/60;
I.avance=I.voitures.map((v,k)=>{const n=v.rejeu||v,R=JSON.parse(fs.readFileSync(labo+'/rejeux/'+n+'.json')),T=JSON.parse(zlib.gunzipSync(fs.readFileSync(labo+'/trajectoires/'+n+'.json.gz')));
  const ch=T.ev.filter(e=>e[1]==='seconde_chance'),e=R.images/60-T.fin.t;if(ch.length>1)throw new Error('plusieurs secondes chances');return ch.length&&ch[0][0]<de?-e:0;});
fs.writeFileSync(sortie,JSON.stringify(I));console.log(I.images.length);
EOF
)
# la banque des sons du jeu : fabriquee une fois sur chaque ordinateur
[ -d "$E/banque/charte-son/sons/banque" ] || { mkdir -p "$E/banque"; ( cd "$VP/son" && VIDEO_LABO="$E/banque" node extraire-sons.cjs && VIDEO_LABO="$E/banque" node fabriquer-sons.cjs ) > "$T/banque.log" 2>&1 || { tail -5 "$T/banque.log"; exit 1; }; }
{ node "$VP/chapitres/6-expert/montage/sons-corriges.cjs" "$T/film" "$E/labo" "$T/sons"
  REL=$(python3 -c "import os,sys;print(os.path.relpath(sys.argv[1],sys.argv[2]))" "$T/sons" "$E/studio/films")
  [ -s "$T/conduite.wav" ] || ( cd "$VP" && node reglages/lancer-page.cjs son "conduite.html?plan=$REL&voiture=0&palier=$PALIER&nom=conduite" "$T" --qui "expert vertical, son" )
  printf '{"images":%s,"graine":6,"pistes":[{"fichier":"%s","image":0}],"studio":[{"plan":"%s","image":0}]}\n' "$IMAGES" "$T/conduite.wav" "$T/sons" > "$T/partition.json"
  ( cd "$VP/son" && export VIDEO_LABO="$E/banque" && node mixer.cjs "$T/partition.json" --sortie "$T/mixe.wav" && node masteriser.cjs "$T/maitre" "$T/mixe.wav" ); } > "$T/son.log" 2>&1 || { tail -8 "$T/son.log"; exit 1; }
echo "son pret : $T/maitre-complet.wav (le montage final : monter.sh)"
