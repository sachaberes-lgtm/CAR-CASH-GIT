/* joue UNE course du champion (ou d'un genome de pop-ryzen.json) en enregistrant, a chaque decision, l'etat des deux reseaux de neurones.
   Le texte du pilote est une COPIE instrumentee (rien n'est ecrit dans le depot) : la fonction reseau garde ses entrees, ses neurones et ses sorties,
   et decide les joint a son ordre ; l'hote les retire de l'ordre avant que la course ne le voie. La conduite ne change pas (verifie sur le resultat).
   usage (depuis la racine du depot) : node <ce fichier> --graine 6000037 --sortie <fichier.json> [--id <genome du Ryzen>] */
'use strict';
const fs=require('fs'),path=require('path');
const RACINE=process.cwd(),EVO=path.join(RACINE,'ml','evolution');
const ecrire=process.stdout.write.bind(process.stdout);
const versErr=function(){process.stderr.write(Array.prototype.map.call(arguments,String).join(' ')+'\n');};
console.log=versErr;console.info=versErr;console.warn=versErr;
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:d;};
const GRAINE=+opt('graine',NaN),SORTIE=opt('sortie'),ID=opt('id',null),TMAX=+opt('tmax',900);
const Gn=require(path.join(EVO,'genome'));
let g;
if(ID){const pop=JSON.parse(fs.readFileSync(path.join(__dirname,'pop-ryzen.json'),'utf8'));const ind=pop.vivants.find(x=>x.id===ID);if(!ind){versErr('id inconnu');process.exit(1);}
  g=JSON.parse(JSON.stringify(ind.genome));if(typeof Gn.migrer==='function')g=Gn.migrer(g)||g;g=Gn.reparer(g)||g;}
else g=Gn.genomeTemoin();
const texte0=Gn.ecrirePilote(g),sha0=Gn.shaPilote(texte0);
/* l'instrumentation : une seule fonction changee (reseau), et decide enveloppee a la fin du texte */
const AVANT='function reseau(W,x,nIn,nH,nOut,out){';
if(texte0.indexOf(AVANT)<0){versErr('reseau introuvable dans le texte du pilote');process.exit(2);}
const corps=texte0.slice(texte0.indexOf(AVANT));
const finFn=corps.indexOf('return out;}')+'return out;}'.length;
const NOUVEAU='var __S=null,__V=null,__NV=0;\nfunction reseau(W,x,nIn,nH,nOut,out){\n'
 +'  for(let k=0;k<nOut;k++)out[k]=0;\n  const b=nIn*nH,H=[];\n'
 +'  for(let j=0;j<nH;j++){let s=0;for(let i=0;i<nIn;i++)s+=W[j*nIn+i]*x[i];const h=Math.tanh(s);H.push(Math.round(h*1000)/1000);for(let k=0;k<nOut;k++)out[k]+=W[b+j*nOut+k]*h;}\n'
 +'  const e={x:Array.prototype.map.call(x,function(v){return Math.round(v*1000)/1000;}),h:H,o:Array.prototype.map.call(out,function(v){return Math.round(v*10000)/10000;})};\n'
 +'  if(nIn===12)__S=e;else{__V=e;__NV++;}\n  return out;}';
let texte=texte0.slice(0,texte0.indexOf(AVANT))+NOUVEAU+corps.slice(finFn);
texte+='\n;(function(){var d0=module.exports.decide;module.exports.decide=function(v,m){__S=null;__V=null;__NV=0;var r=d0(v,m);if(r&&typeof r===\'object\')r.__net={s:__S,v:__V,n:__NV};return r;};})();\n';
const {envelopper,resultatCompact,optionsCourse}=require(path.join(EVO,'enfant'));
const {ouvrir,charger,course}=require(path.join(RACINE,'ml','bot','piloter'));
const J=ouvrir({regime:'allege'});
const C=charger('evolution.js',{source:texte});
const journal=[];
const d0=C.decide;
C.decide=function(vue){const r=d0.call(this,vue);if(r&&r.__net){const n=r.__net;delete r.__net;journal.push([Math.round((+vue.t||0)*100)/100,n.s,n.v,n.n]);}return r;};
const compte=envelopper(C);
const r=course(J,C,GRAINE,optionsCourse({tmax:TMAX}));
const res=resultatCompact(r,J,C,GRAINE,compte);
fs.writeFileSync(SORTIE,JSON.stringify({resultat:{palier:res.palier,pieces:res.pieces,survie_s:res.survie_s,cause:res.cause,vols:res.vols},id:Gn.idDe?Gn.idDe(g):null,shaPilote:sha0,graine:GRAINE,
  poids:{WV:g.WV,WS:g.WS},partie:r.partie,journal:journal}));
ecrire(JSON.stringify({id:Gn.idDe?Gn.idDe(g):null,shaPilote:sha0,graine:GRAINE,palier:res.palier,pieces:res.pieces,survie_s:res.survie_s,cause:res.cause,decisions:journal.length,
  auSol:journal.filter(l=>l[1]).length,enVol:journal.filter(l=>l[2]).length})+'\n');
process.exit(0);
