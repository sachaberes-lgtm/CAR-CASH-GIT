#!/usr/bin/env node
/* ===== ml/usine/completer-mesure.js : REJOUER LES COURSES QUI MANQUENT A UNE MESURE (12/12/2026) =====
   Sur un PC charge (l'usine tourne a cote), une course de `ml/bot/noter.js` peut ne rien rendre : le cerveau a une seconde pour se charger
   (piloter.js) et la rate quand tous les coeurs sont pris. La mesure a alors `echecs` > 0 et l'echelle la refuse, avec raison.
   Une course = un processus neuf = la meme course au bit pres (noter.js, en tete) : on peut donc rejouer SEULEMENT les graines qui manquent,
   une a la fois, et les remettre a leur place. Rien d'autre n'est touche ; `note` (le tableau de mesures.js) reste celle des courses du
   premier passage et la mesure le dit (`completee`). L'echelle ne lit que `courses`.

     node ml/usine/completer-mesure.js <mesure.json> <pilote.js> [--essais 3]
   Refuse si le pilote n'est plus celui de la mesure (empreinte) ou si le jeu a change. */
'use strict';
const fs=require('fs'),path=require('path'),os=require('os'),cp=require('child_process');
const NOTER=path.join(__dirname,'..','bot','noter.js');

function manquantes(v){
  const vues=new Set(v.courses.filter(Boolean).map(c=>c.graine)),M=[];
  for(let i=0;i<v.graines.n;i++){const g=v.graines.depart+i*(v.graines.pas||37);if(!vues.has(g))M.push(g);}
  return M;
}
function fondre(v,ajouts){
  const par=new Map(v.courses.filter(Boolean).map(c=>[c.graine,c]));
  for(const c of ajouts)if(!par.has(c.graine))par.set(c.graine,c);
  const w=Object.assign({},v,{courses:[...par.values()].sort((a,b)=>a.graine-b.graine)});
  w.echecs=v.graines.n-w.courses.length;
  w.ecartees=w.courses.filter(c=>c.ecartee).map(c=>({graine:c.graine,raison:c.ecartee}));
  w.completee=(v.completee||[]).concat(ajouts.map(c=>c.graine));
  return w;
}
function rejouer(v,pilote,graine){
  const tmp=path.join(os.tmpdir(),'cashcar-completer-'+process.pid+'-'+graine+'.json');
  const r=cp.spawnSync(process.execPath,[NOTER,pilote,'--graines','1','--depart',String(graine),'--tmax',String(v.tmax),'--regime',v.regime,'--coeurs','1','--sortie',tmp,'--force'],{cwd:path.join(__dirname,'..','..'),stdio:'ignore',windowsHide:true});
  let u=null;try{u=JSON.parse(fs.readFileSync(tmp,'utf8'));fs.unlinkSync(tmp);}catch(e){}
  if(!u||r.status!==0||!u.courses||!u.courses[0])return {raison:'la course n\'a rien rendu'};
  if(u.sha_cerveau!==v.sha_cerveau)return {raison:'le pilote n\'est plus celui de la mesure',fatal:true};
  if(u.jeu_sha!==v.jeu_sha||u.jeu!==v.jeu)return {raison:'le jeu a change depuis la mesure',fatal:true};
  return {course:u.courses[0]};
}
if(require.main===module){
  const A=process.argv.slice(2),i=A.indexOf('--essais'),essais=i>=0?+A.splice(i,2)[1]:3;
  if(A.length<2){console.log('usage : node ml/usine/completer-mesure.js <mesure.json> <pilote.js> [--essais 3]');process.exit(2);}
  let v=JSON.parse(fs.readFileSync(A[0],'utf8'));const M=manquantes(v);
  if(!M.length){console.log('rien a rejouer : '+v.courses.length+' courses sur '+v.graines.n);process.exit(0);}
  console.log(M.length+' course(s) a rejouer : graines '+M.join(' '));
  const ajouts=[];let fatal=null;
  for(const g of M){
    let c=null;
    for(let e=0;e<essais&&!c&&!fatal;e++){const r=rejouer(v,A[1],g);if(r.course)c=r.course;else{console.log('  graine '+g+' : '+r.raison);if(r.fatal)fatal=r.raison;}}
    if(fatal)break;
    if(c){ajouts.push(c);console.log('  graine '+g+' : palier '+c.palier+' ('+c.cause+', '+c.duree_s+' s)'+(c.ecartee?' ECARTEE':''));}
  }
  if(fatal){console.log('ARRET : '+fatal+'. La mesure n\'est pas touchee.');process.exit(1);}
  if(ajouts.length){v=fondre(v,ajouts);fs.writeFileSync(A[0]+'.tmp',JSON.stringify(v,null,1));fs.renameSync(A[0]+'.tmp',A[0]);}
  console.log(v.echecs?'il manque encore '+v.echecs+' course(s)':'mesure complete : '+v.courses.length+' courses');
  process.exit(v.echecs?1:0);
}
module.exports={manquantes,fondre};
