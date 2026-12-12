#!/usr/bin/env node
/* ===== LE SOLO EST-IL RESTÉ LE MÊME ? (2026-12-12, session POUVOIRS : « le solo ne bouge pas d'un bit ») =====
   Joue la même partie solo, sans écran (ml/reel : le vrai jeu, horloge virtuelle, Math.random graine fixe), sur DEUX versions d'index.html :
   celle d'une révision git (par défaut HEAD) et celle du dossier de travail. Les mêmes touches, image par image ; on relève toutes les 15 images
   la caisse (s, travers, cap, vitesse, mode), l'argent, la nitro, les pouvoirs, et l'empreinte de ce qui est posé sur la piste (pièces, fruits,
   fruits-pouvoirs, flaques). Puis on compare au chiffre près. Le témoin : la version de travail jouée deux fois doit se répéter à l'identique.
     node outils/multi/solo-identique.cjs [--ref HEAD] [--images 2400] [--graines 11,23,37]
   Sort avec 0 si tout est identique. Rien n'est écrit (la version de référence est lue par git, en mémoire). */
'use strict';
const path=require('path'),cp=require('child_process'),os=require('os');
const RACINE=path.join(__dirname,'..','..');
const arg=function(n,d){ const i=process.argv.indexOf('--'+n); return i>0?process.argv[i+1]:d; };
try{ os.setPriority(process.pid,os.constants.priority.PRIORITY_BELOW_NORMAL); }catch(e){}

if(process.argv[2]==='--enfant'){
  /* UN ENFANT = une version, une graine : il remplace la lecture d'index.html par le texte qu'on lui donne, joue, et rend le relevé */
  const A=JSON.parse(process.argv[3]),fs=require('fs');
  const html=A.ref?cp.execSync('git show '+A.ref+':"VERSION PRINCIPALE/index.html"',{cwd:RACINE,maxBuffer:1<<28}).toString('utf8'):null;
  if(html){ const lire0=fs.readFileSync; fs.readFileSync=function(f){ if(typeof f==='string'&&/VERSION PRINCIPALE[\\/]+index\.html$/.test(f))return arguments[1]?html:Buffer.from(html,'utf8'); return lire0.apply(fs,arguments); }; }
  const {creer}=require(path.join(RACINE,'ml','reel','jeu-reel.js'));
  const J=creer({silence:true});
  J.ev('COTON_OUV.file.length=0;cotonTranche=function(){};1');
  Object.defineProperty(J.g.sandbox,'__introCouvre',{get:function(){ return false; },set:function(){},configurable:true});
  J.lancer(A.graine);
  const rel=[],r=function(x,n){ return Math.round(x*n)/n; };
  const posee='(function(){ let h=0,n=0; const m=function(v){ h=(Math.imul(h^Math.round(v*100),16777619)+n++)|0; }; for(const p of pickups){ m(p.s); m(p.lat||0); m(p.face||0); m(p.taken?1:0); m(p.pow?p.pow.charCodeAt(0):p.nitro?1:p.spin?2:3); } for(const o of OILS){ m(o.s); m(o.lat); } return [pickups.length,OILS.length,h]; })()';
  let q=0;
  for(let i=0;i<A.images;i++){
    /* les touches : gaz tenu ; on vise une place en travers qui va et vient (±7 m) avec les flèches, comme le pilote des tests multi (client-reel.cjs) ;
       la nitro par moments, un saut de temps en temps. Les touches suivent l'état : si les deux versions divergent, la comparaison le voit */
    const e0=J.etat(),c9=(e0.lat-7*Math.sin(i/240))+3*e0.psi;
    J.touche('ArrowUp',true);
    J.touche('ArrowLeft',c9<-.35); J.touche('ArrowRight',c9>.35);
    J.touche('ShiftLeft',(i%300)>220);
    J.touche('Space',(i%420)>400);
    J.image();
    if(i%15===0){
      const e=J.etat();
      rel.push([i,e.mode,r(e.s,1000),r(e.lat,1000),r(e.psi,1000),r(e.vA,1000),r(e.nitroX||0,1000),e.gameOver?1:0,J.ev('[coinsGot|0,runStats.zones|0,engTier|0,+pwrT("n").toFixed(3),+pwrT("v").toFixed(3),+pwrT("a").toFixed(3),+pwrT("m").toFixed(3),+pwrT("x").toFixed(3),+slipT.toFixed(3),+vitMult().toFixed(6)].join(",")'),J.ev(posee).join(',')]);
      if(e.gameOver||e.mode==='boom'){ if(++q>2)break; }
    }
  }
  process.stdout.write(JSON.stringify({rel:rel,multi:J.ev('typeof MULTI==="object"&&!!MULTI.on')}));
  process.exit(0);
}

const REF=arg('ref','HEAD'),IMAGES=+arg('images',2400)|0,GRAINES=String(arg('graines','11,23,37')).split(',').map(Number);
function jouer(ref,graine){
  const o=cp.spawnSync(process.execPath,[__filename,'--enfant',JSON.stringify({ref:ref,graine:graine,images:IMAGES})],{cwd:RACINE,maxBuffer:1<<28,encoding:'utf8'});
  if(o.status!==0)throw new Error('partie '+(ref||'travail')+' graine '+graine+' : '+(o.stderr||'').slice(-600));
  const t=o.stdout,i=t.lastIndexOf('{"rel"'); return JSON.parse(t.slice(i));
}
let tout=true;
for(const g of GRAINES){
  const a=jouer(REF,g),b=jouer(null,g),c=jouer(null,g);
  const tem=JSON.stringify(b.rel)===JSON.stringify(c.rel);
  let diff=-1; for(let i=0;i<Math.max(a.rel.length,b.rel.length);i++)if(JSON.stringify(a.rel[i])!==JSON.stringify(b.rel[i])){ diff=i; break; }
  const der=b.rel[b.rel.length-1]||[];
  console.log('graine '+g+' : '+b.rel.length+' relevés, '+der[0]+' images, s '+der[2]+' m, zone '+String(der[8]||'').split(',')[1]+', mode '+der[1]+
    ' · témoin (travail × 2) '+(tem?'identique':'DIFFÉRENT')+' · '+REF+' ↔ travail '+(diff<0?'IDENTIQUE':'DIFFÉRENT dès l\'image '+(b.rel[diff]||a.rel[diff])[0])+(b.multi?' · ⚠ MULTI.on vrai':''));
  if(diff>=0){ console.log('   '+REF+'     : '+JSON.stringify(a.rel[diff])); console.log('   travail : '+JSON.stringify(b.rel[diff])); }
  if(!tem||diff>=0||b.multi)tout=false;
}
console.log(tout?'RÉSULTAT : le solo est identique':'RÉSULTAT : DIFFÉRENCES (voir ci-dessus)');
process.exit(tout?0:1);
