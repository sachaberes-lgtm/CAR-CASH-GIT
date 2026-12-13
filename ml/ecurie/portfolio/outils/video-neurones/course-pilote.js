/* (30/11/2026) course-neurones.js, avec deux ajouts : --pilote <fichier.js> joue le TEXTE d un pilote deja ecrit (la main machine, le champion du Ryzen, un pilote d etude), --genome <fichier.json> donne les poids a dessiner (sans lui : ceux du temoin) ; et la sortie porte les seuils des paliers, les figures payees et les raccourcis dates (memes regles que ml/bot/mesures.js), pour les compteurs de la video.
   joue UNE course du champion (ou d'un genome de pop-ryzen.json) en enregistrant, a chaque decision, l'etat des deux reseaux de neurones.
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
const GRAINE=+opt('graine',NaN),SORTIE=opt('sortie'),ID=opt('id',null),TMAX=+opt('tmax',900),PILOTE=opt('pilote',null),GENOME=opt('genome',null);
const Gn=require(path.join(EVO,'genome'));
let g;
if(ID){const pop=JSON.parse(fs.readFileSync(path.join(__dirname,'pop-ryzen.json'),'utf8'));const ind=pop.vivants.find(x=>x.id===ID);if(!ind){versErr('id inconnu');process.exit(1);}
  g=JSON.parse(JSON.stringify(ind.genome));if(typeof Gn.migrer==='function')g=Gn.migrer(g)||g;g=Gn.reparer(g)||g;}
else if(GENOME){g=JSON.parse(fs.readFileSync(path.resolve(RACINE,GENOME),"utf8"));if(g.genome)g=g.genome;}
else g=Gn.genomeTemoin();
const texte0=PILOTE?fs.readFileSync(path.resolve(RACINE,PILOTE),"utf8"):Gn.ecrirePilote(g),sha0=Gn.shaPilote(texte0);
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
const journal=[],imgT=[];   /* imgT[k] = le temps de la course a la decision k, c'est-a-dire a l'image 6 k du film (une decision toutes les 6 images) */
const d0=C.decide;
C.decide=function(vue){imgT.push(Math.round((+vue.t||0)*1000)/1000);const r=d0.call(this,vue);if(r&&r.__net){const n=r.__net;delete r.__net;journal.push([Math.round((+vue.t||0)*100)/100,n.s,n.v,n.n]);}return r;};
const compte=envelopper(C);
const r=course(J,C,GRAINE,optionsCourse({tmax:TMAX}));
const res=resultatCompact(r,J,C,GRAINE,compte);
/* les figures payees et les raccourcis, dates : memes regles que ml/bot/mesures.js (un raccourci = 60 m gagnes au moins, pose sur la meme route ou passage du portail) */
const M=require(path.join(RACINE,'ml','bot','mesures')),P=r.partie,col={};P.cols.forEach((n,i)=>col[n]=i);
const ev=P.ev.slice().sort((a,b)=>a[0]-b[0]),figures=ev.filter(e=>e[1]==='figure_payee').map(e=>[e[0],e[2]|0]),raccourcis=[];
{const E=P.ech,ici=(t,rt)=>{let b=null,bd=1e9;for(const e of E){if(rt!=null&&e[col.r]!==rt)continue;const q=Math.abs(e[col.t]-t);if(q<bd){bd=q;b=e;}else if(e[col.t]>t+.3)break;}return bd<=.3?b:null;};
  const vole=(a,b)=>Math.hypot(b[col.x]-a[col.x],b[col.y]-a[col.y],b[col.z]-a[col.z]);let d=null;
  for(const e of ev){if(e[1]==='decol')d={e:e,portail:null};else if(e[1]==='route'&&d&&d.portail==null)d.portail=e[0];
    else if(e[1]==='pose'&&d){const a=ici(d.e[0]);let gain=null;
      if(a){if(d.portail!=null){const r0=a[col.r],b=ici(d.portail,r0),Lr=((P.routes||[])[r0]||{}).L;if(b&&Lr)gain=(Lr-80-d.e[3])-vole(a,b);}
        else{const b=ici(e[0]);if(b&&a[col.r]===b[col.r])gain=(e[2]-d.e[3])-vole(a,b);}}
      if(gain!=null&&gain>=M.RACC)raccourcis.push([e[0],Math.round(gain)]);d=null;}
    else if(e[1]==='mort')d=null;}}
fs.writeFileSync(SORTIE,JSON.stringify({imgT:imgT,seuils:M.SEUILS,figures:figures,raccourcis:raccourcis,resultat:{palier:res.palier,pieces:res.pieces,survie_s:res.survie_s,cause:res.cause,vols:res.vols},id:Gn.idDe?Gn.idDe(g):null,shaPilote:sha0,graine:GRAINE,
  poids:{WV:g.WV,WS:g.WS},partie:r.partie,journal:journal}));
ecrire(JSON.stringify({id:Gn.idDe?Gn.idDe(g):null,shaPilote:sha0,graine:GRAINE,palier:res.palier,pieces:res.pieces,survie_s:res.survie_s,cause:res.cause,figures:figures.reduce((a,e)=>a+e[1],0),raccourcis:raccourcis.length,cartes:(P.routes||[]).map(x=>x.carte).join(">"),appels:imgT.length,decisions:journal.length,
  auSol:journal.filter(l=>l[1]).length,enVol:journal.filter(l=>l[2]).length})+'\n');
process.exit(0);
