#!/bin/bash
# compare des réglages du suivi : lissage-compare.sh "<args 1>" "<args 2>" … (en parallèle, 5 au plus à la fois) ; une ligne par réglage
cd "$(dirname "$0")/../.."
for a in "$@"; do ( node outils/multi/banc-lissage.cjs --json=1 $a 2>/dev/null | tail -1 | node -e '
let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{let o;try{o=JSON.parse(s)}catch(e){console.log(process.argv[1],"ÉCHEC");return}const f=(x)=>x?[x.med,x.p95,x.p99].map(v=>v.toFixed(2)).join("/"):"—";
console.log((process.argv[1]||"(défaut)").padEnd(46)+" SOL écart "+f(o.sol.dist).padEnd(17)+" rot "+f(o.sol.rot).padEnd(17)+" tremblé "+f(o.sol.tremble).padEnd(15)+" | VOL écart "+f(o.vol.dist).padEnd(18)+" rot "+f(o.vol.rot).padEnd(19)+" tremblé "+f(o.vol.tremble).padEnd(15)+" figées "+o.gelees+" cachées "+o.cachees)})' -- "$a" ) & while [ "$(jobs -r | wc -l)" -ge 5 ]; do sleep .1; done; done; wait
