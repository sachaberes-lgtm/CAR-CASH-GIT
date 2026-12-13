#!/usr/bin/env node
/* ===== LE LANCEUR DE L'EPREUVE (28/11/2026, etude « experts-palier-30 ») : UNE course a la fois, l'une apres l'autre =====
   usage (depuis la racine du depot) :
     node ml/ecurie/etude/experts-palier-30/jouer.js --palier 7 --de 2 --valides 10 --max 16      les graines 6000000+41i, i = 2, 3… jusqu'a 10 valides ou 16 lancees
     node ml/ecurie/etude/experts-palier-30/jouer.js --palier 30 --graines 6000082,6000123 [--zones 5]
   Une sortie deja ecrite n'est pas rejouee. Chaque course lancee est notee dans sorties/courses-lancees.log (c'est le compte du budget). */
'use strict';
const fs=require('fs'),path=require('path'),cp=require('child_process');
const ICI=__dirname,RACINE=path.resolve(ICI,'..','..','..','..'),S=path.join(ICI,'sorties');
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:d;};
const PAL=opt('palier',null),ZONES=opt('zones',null),VAL=+opt('valides',1e9),MAX=+opt('max',1e9),DE=+opt('de',2);
const liste=opt('graines',null)?opt('graines').split(',').map(Number):null;
const nom=g=>'epreuve-impose-'+PAL+(ZONES!=null?'-z'+ZONES:'')+'-'+g+'.json';
const note=t=>{const l=new Date().toISOString()+' '+t;console.log(l);fs.appendFileSync(path.join(S,'courses-lancees.log'),l+'\n');};
let lancees=0,valides=0;
for(let k=0;;k++){
  const g=liste?liste[k]:6000000+41*(DE+k);
  if(g==null||lancees>=MAX||valides>=VAL)break;
  const f=path.join(S,nom(g));
  if(!fs.existsSync(f)){
    const err=fs.openSync(path.join(S,'err-'+nom(g).replace('.json','.txt')),'w');
    note('DEPART palier '+PAL+(ZONES!=null?' zone '+ZONES:'')+' graine '+g);
    const r=cp.spawnSync(process.execPath,[path.join(ICI,'epreuve.js'),'--graine',String(g),'--palier',String(PAL)].concat(ZONES!=null?['--zones',String(ZONES)]:[],['--sortie',f]),{cwd:RACINE,stdio:['ignore','ignore',err]});
    fs.closeSync(err);
    if(r.status!==0||!fs.existsSync(f)){note('ECHEC graine '+g+' (code '+r.status+')');lancees++;continue;}
  }
  const j=JSON.parse(fs.readFileSync(f,'utf8'));lancees++;if(j.valide)valides++;
  note('FIN graine '+g+' valide '+j.valide+' tenu '+j.tenu_s+' s'+(j.censure?' (coupee)':'')+' cause '+JSON.stringify(j.resultat.causesMorts)+' palier final '+j.resultat.palier+' calcul '+Math.round(j.msMur/1000)+' s'+(j.raisons&&j.raisons.length?' | '+j.raisons.join(' ; '):''));
}
note('LOT FINI : palier '+PAL+(ZONES!=null?' zone '+ZONES:'')+' ; lancees (ou relues) '+lancees+' ; valides '+valides);
