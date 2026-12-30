#!/bin/bash
# controle.sh [secondes] [graine] [paralleles] : le moteur accelere fait-il la MEME course que le moteur d'origine ?
# Une ligne par map : l'empreinte des deux courses doit etre identique.
cd "$(dirname "$0")/.."; S=${1:-25}; G=${2:-21000007}; N=${3:-3}; L=()
for c in ${CARTES:-nuages canyon jade grotte espace ville crypto}; do L+=("$c:tout" "$c:-"); done
P=${P:-bots/virtuose-2d912712.js} bash outils/lot.sh "$S" "$G" "$N" "${L[@]}" | node -e '
const M={};for(const l of require("fs").readFileSync(0,"utf8").split("\n")){if(!l)continue;let o;try{o=JSON.parse(l);}catch(e){console.log("ERREUR "+l.slice(0,200));continue;}(M[o.carte]=M[o.carte]||{})[o.sans]=o;}
let mal=0;for(const c in M){const a=M[c].tout,b=M[c]["-"],ok=a&&b&&a.emp===b.emp&&a.vues===b.vues;if(!ok)mal++;console.log((ok?"PAREIL    ":"DIFFERENT ")+c.padEnd(8)+(a&&b?a.cartes+" · "+a.s+" s · calcul "+a.course+" s -> "+b.course+" s"+(b.rate?" · pieces non posees : "+b.rate:""):" essai manquant"));}process.exit(mal?1:0);'
