#!/usr/bin/env node
/* ===== QUESTION 2c : DE QUEL COTE LA CAISSE QUITTE LA ROUTE A L'ENTREE DU S DE LA MINE (29/11/2026, session principale) =====
   Aucune course jouee. Pour chaque passage dans une grotte batie au palier 26 ou plus (parties naturelles du pilote machine, et les rejeux sondes
   de sorties/rejeux/, ou d'un dossier d'essai donne par --dossier) : le debut du premier virage franc de la mine (le cap de la route tourne de 8 degres ou plus
   sur 100 m, apres 1 000 m) et son sens, lus sur le trace enregistre ; puis l'ecart a l'axe COMPTE VERS L'INTERIEUR de ce virage (+ = cote
   interieur, la demi-largeur est de 28 m) : 300 m avant, 150 m avant, au debut du virage, et le plus grand dans les 300 m qui precedent ;
   enfin le premier decollage par le bord entre 300 m avant et 700 m apres, et son cote (interieur / exterieur du premier virage).
   Le signe du trace est etalonne sur un rejeu sonde (la vue dit le sens du virage : + a gauche).
   usage (depuis ce dossier) : node cote.js [--dossier sorties/essai-xxx]    sorties : sorties/cote.txt (ou <dossier>/cote.txt), cote.json */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const K=require('./commun'),C9=require(path.join(K.ETUDE,'murs-des-maps-fermees','commun'));
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:d;};
const DOSS=opt('dossier',null);
const L=[],say=s=>{L.push(s);console.log(s);},out=[];
/* le cap de la route (radians, deroule) aux abscisses du trace */
function caps(route){const P=route.P,c=[];let prev=null,off=0;for(let k=0;k+1<P.length;k++){const a=P[k],b=P[k+1];let x=Math.atan2(b[0]-a[0],b[2]-a[2]);
  if(prev!=null){while(x+off-prev>Math.PI)off-=2*Math.PI;while(x+off-prev<-Math.PI)off+=2*Math.PI;}x+=off;c.push(x);prev=x;}return c;}
/* premier virage franc apres 1 000 m : abscisse de depart et signe (dans le repere du trace) */
function premierVirage(route){const c=caps(route),pas=route.pas,par=Math.round(100/pas);
  for(let k=Math.round(1000/pas);k+par<c.length;k++){const d=c[k+par]-c[k];if(Math.abs(d)>=8*Math.PI/180){
    /* on recule jusqu'ou le cap commence a tourner (moins de 1 degre sur 20 m) */
    let k0=k;while(k0>0&&Math.abs(c[k0+1]-c[k0])*(20/pas)>Math.PI/180*1)k0--;return {s:k0*pas,signe:Math.sign(d)};}}return null;}
/* un passage : la suite (s, lat, mode) de la route r d'une partie ; les decollages de cette route */
function passage(c,ri){const ci=n=>c.cols.indexOf(n),iR=ci('r'),iS=ci('s'),iL=ci('lat'),iM=ci('m');
  const E=c.ech.filter(e=>e[iR]===ri).map(e=>({t:e[0],s:e[iS],lat:e[iL],m:e[iM]}));
  const t0=E.length?E[0].t:0,t1=E.length?E[E.length-1].t:0;
  const dec=c.ev.filter(e=>e[1]==='decol'&&e[0]>=t0&&e[0]<=t1+.2).map(e=>({t:e[0],genre:e[2],s:e[3],lat:e[4]}));
  const morts=c.ev.filter(e=>e[1]==='mort'&&e[0]>=t0&&e[0]<=t1+.5).map(e=>({t:e[0],cause:e[2],s:e[3]}));return {E,dec,morts};}
function mesurer(nom,palier,c,ri,etalon){const route=c.routes[ri],V=premierVirage(route);if(!V)return null;const sg=V.signe*etalon,{E,dec,morts}=passage(c,ri);
  const au=s0=>{const e=E.find(x=>x.s>=s0&&x.m===0);return e?+(e.lat*sg).toFixed(1):null;};
  const fen=E.filter(x=>x.m===0&&x.s>=V.s-300&&x.s<=V.s),maxIn=fen.length?Math.max(...fen.map(x=>x.lat*sg)):null;
  const d=dec.find(x=>x.s>=V.s-300&&x.s<=V.s+700);
  const mortS=morts.find(m=>m.s>=1400&&m.s<=2500);
  const o={nom,palier,virage_m:V.s,lat300:au(V.s-300),lat150:au(V.s-150),lat0:au(V.s),maxInterieur:maxIn==null?null:+maxIn.toFixed(1),
    decol:d?{s:Math.round(d.s),relatif_m:Math.round(d.s-V.s),cote:(d.lat*sg>0?'interieur':'exterieur'),genre:d.genre}:null,mortDansLeS:!!mortS,passe:!mortS&&E.some(x=>x.s>=2500)};
  out.push(o);return o;}
/* l'etalon : le rejeu sonde machine-7000645 (la vue dit sens +1 pour le premier virage de la mine) */
let ETALON=1;{const f=path.join(__dirname,'sorties','rejeux','machine-7000645.partie.json.gz');
  if(fs.existsSync(f)){const c=JSON.parse(zlib.gunzipSync(fs.readFileSync(f))).partie,ri=c.routes.findIndex(r=>r.carte==='grotte');const V=premierVirage(c.routes[ri]);
    const j=JSON.parse(fs.readFileSync(path.join(__dirname,'sorties','rejeux','machine-7000645.json'),'utf8'));const sv=j.sonde.find(d=>d.virage&&d.s>1000);ETALON=V.signe*(sv?sv.virage.sens:1);}}
say('etalon du signe du trace : '+ETALON);
const lignes=[];
if(!DOSS){
  for(const g of C9.partiesDe('machine')){const c=g.partie,pal=C9.palierAuTemps(c),iR=c.cols.indexOf('r');
    c.routes.forEach((r,ri)=>{if(r.carte!=='grotte')return;const e=c.ech.find(x=>x[iR]===ri);if(!e)return;const N=pal(e[0]);if(N<26)return;mesurer('naturel '+g.graine+'/'+ri,N,c,ri,ETALON);});}}
const D=DOSS?path.resolve(__dirname,DOSS):path.join(__dirname,'sorties','rejeux');
for(const f of fs.readdirSync(D).filter(x=>x.endsWith('.partie.json.gz'))){const c=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(D,f)))).partie;
  const j=JSON.parse(fs.readFileSync(path.join(D,f.replace('.partie.json.gz','.json')),'utf8'));if(!j.horloge)continue;
  const iR=c.cols.indexOf('r');c.routes.forEach((r,ri)=>{if(r.carte!=='grotte')return;const e=c.ech.find(x=>x[iR]===ri);if(!e||e[0]<j.imposition.t)return;mesurer('epreuve '+f.replace('.partie.json.gz','')+'/'+ri,j.palierImpose,c,ri,ETALON);});}
say('passage | palier | 1er virage (m) | ecart vers l interieur (m) a -300, -150, 0 m | le plus grand avant | 1er decollage (m apres le debut du virage, cote) | issue');
for(const o of out)say([o.nom,o.palier,o.virage_m,[o.lat300,o.lat150,o.lat0].join(' / '),o.maxInterieur,o.decol?o.decol.relatif_m+' '+o.decol.cote+' ('+o.decol.genre+')':'aucun',o.mortDansLeS?'MORTE dans le S':o.passe?'passe':'autre'].join(' | '));
const grp=(f)=>{const X=out.filter(f);return {n:X.length,maxMed:K.med(X.map(o=>o.maxInterieur).filter(x=>x!=null)),lat0Med:K.med(X.map(o=>o.lat0).filter(x=>x!=null)),
  au20:X.filter(o=>o.maxInterieur!=null&&o.maxInterieur>=20).length,decolInt:X.filter(o=>o.decol&&o.decol.cote==='interieur'&&o.decol.relatif_m<=150).length,decol:X.filter(o=>o.decol).length};};
const m=grp(o=>o.mortDansLeS),p=grp(o=>o.passe);
say('\nMORTES dans le S : '+m.n+' ; ecart vers l interieur le plus grand dans les 300 m avant le virage : mediane '+m.maxMed+' m ; a 20 m ou plus : '+m.au20+' sur '+m.n+
  ' ; premier decollage du cote interieur, avant ou dans les 150 premiers m du virage : '+m.decolInt+' sur '+m.n+' (decollages : '+m.decol+')');
say('PASSEES : '+p.n+' ; le plus grand : mediane '+p.maxMed+' m ; a 20 m ou plus : '+p.au20+' sur '+p.n+' ; premier decollage interieur avant +150 m : '+p.decolInt+' sur '+p.n+' (decollages : '+p.decol+')');
const base=DOSS?path.resolve(__dirname,DOSS):path.join(__dirname,'sorties');
fs.writeFileSync(path.join(base,'cote.json'),JSON.stringify(out,null,1)+'\n');fs.writeFileSync(path.join(base,'cote.txt'),L.join('\n')+'\n');
