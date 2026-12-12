#!/usr/bin/env node
/* ===== JUGER DEUX BRAS JOUES SUR LES MEMES GRAINES (12/12/2026, etude « morts-en-ville ») =====
   Lit un fichier de lignes ecrites par lot.js (une par epreuve : cle, bras, graine, compte, mort, expo_s, carte, cause, parCarte…) et dit, par bras :
   les epreuves comptees, les morts, les minutes au palier, les morts par minute (fourchette a 95 %, la meme formule que expert.js : Byar), ou il
   meurt (map / cause), les minutes passees sur chaque map et les morts par minute de map. Puis le duel : le test exact pMoins de expert.js
   (recopie tel quel) — la probabilite d'avoir aussi peu de morts dans le bras essaye si les deux rythmes etaient egaux — sur tout, et sur la ville.
   Aucune course n'est jouee. usage : node juger.js --fichier mesures/general.jsonl --avant <bras> --apres <bras> [--json f] */
'use strict';
const fs=require('fs'),path=require('path');
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:d;};
const FICHIER=opt('fichier'),AVANT=opt('avant','avant'),APRES=opt('apres','apres'),JSON_SORTIE=opt('json',null);
const L=fs.readFileSync(FICHIER,'utf8').split('\n').filter(Boolean).map(l=>JSON.parse(l));
const r2=x=>Math.round(x*100)/100,r3=x=>Math.round(x*1000)/1000,fr=x=>x==null?'—':String(x).replace('.',',');
/* recopies de ml/ecurie/expert/expert.js */
function pMoins(dA,tA,dB,tB){
  const D=dA+dB;if(D===0||!(tA>0)||!(tB>0))return 1;
  const q=tA/(tA+tB);let p=0,lc=0;
  for(let x=0;x<=dA;x++){if(x>0)lc+=Math.log(D-x+1)-Math.log(x);p+=Math.exp(lc+x*Math.log(q)+(D-x)*Math.log(1-q));}
  return Math.min(1,p);
}
function byar(d,min){if(!(min>0))return [null,null];const z=1.96,bas=d?d*Math.pow(1-1/(9*d)-z/(3*Math.sqrt(d)),3):0,e=d+1,haut=e*Math.pow(1-1/(9*e)+z/(3*Math.sqrt(e)),3);return [r2(Math.max(0,bas)/min),r2(haut/min)];}
function bras(nom){
  const T=L.filter(l=>l.bras===nom),C=T.filter(l=>l.compte&&!l.panne);
  const o={bras:nom,jouees:T.length,comptees:C.length,nonComptees:T.filter(l=>!l.compte).map(l=>l.graine+' ('+(l.raisons||[]).join(' ; ')+')'),
    morts:C.reduce((a,l)=>a+l.mort,0),minutes:r2(C.reduce((a,l)=>a+l.expo_s,0)/60),enVie:C.filter(l=>!l.mort).length,ou:{},parCarte:{},sha:[...new Set(T.map(l=>(l.sha||'').slice(0,12)))]};
  o.mpm=o.minutes>0?r3(o.morts/o.minutes):null;o.ic=byar(o.morts,o.minutes);o.vie_s=o.morts?Math.round(o.minutes*60/o.morts):null;
  const V=C.filter(l=>typeof l.vMoy==='number');o.vMoy=V.length?Math.round(V.reduce((a,l)=>a+l.vMoy,0)/V.length):null;
  for(const l of C){if(l.mort){const k=l.carte+'/'+l.cause;o.ou[k]=(o.ou[k]||0)+1;}
    for(const c in (l.parCarte||{})){const p=o.parCarte[c]||(o.parCarte[c]={minutes:0,morts:0});p.minutes+=l.parCarte[c]/60;}
    if(l.mort&&l.type!=='avantPortail'&&l.type!=='transition'&&l.carte){const p=o.parCarte[l.carte]||(o.parCarte[l.carte]={minutes:0,morts:0});p.morts++;}}
  o.avantPortail=C.filter(l=>l.type==='avantPortail'||l.type==='transition').reduce((a,l)=>a+l.mort,0);
  for(const c in o.parCarte){const p=o.parCarte[c];p.minutes=r2(p.minutes);p.mpm=p.minutes>0?r3(p.morts/p.minutes):null;}
  return o;
}
const a=bras(AVANT),b=bras(APRES);
const dire=o=>{
  console.log('\n— bras « '+o.bras+' » (pilote '+o.sha.join(', ')+') : '+o.comptees+' epreuves comptees sur '+o.jouees+' ; '+o.morts+' morts en '+fr(o.minutes)+' min au palier 30 = '+fr(o.mpm)+' mort/min [95 % : '+fr(o.ic[0])+' a '+fr(o.ic[1])+'] ; vie moyenne '+o.vie_s+' s ; '+o.enVie+' finies en vie ; vitesse au sol '+o.vMoy+' m/s');
  if(o.nonComptees.length)console.log('  non comptees : '+o.nonComptees.join(' | '));
  console.log('  ou il meurt : '+Object.entries(o.ou).sort((x,y)=>y[1]-x[1]).map(([k,n])=>k+' '+n).join(', ')+(o.avantPortail?' (dont '+o.avantPortail+' avant ou pendant le premier portail)':''));
  console.log('  par map (minutes apres l entree, morts, morts/min) : '+Object.entries(o.parCarte).sort((x,y)=>y[1].minutes-x[1].minutes).map(([k,p])=>k+' '+fr(p.minutes)+' min, '+p.morts+' morts, '+fr(p.mpm)).join(' ; '));};
dire(a);dire(b);
/* le duel */
const p=pMoins(b.morts,b.minutes,a.morts,a.minutes),pInv=pMoins(a.morts,a.minutes,b.morts,b.minutes);
const Va=a.parCarte.ville||{morts:0,minutes:0},Vb=b.parCarte.ville||{morts:0,minutes:0},pV=pMoins(Vb.morts,Vb.minutes,Va.morts,Va.minutes);
/* par graine : sur combien de graines jouees ET comptees dans les deux bras le bras essaye tient plus longtemps */
const parG=new Map();for(const l of L){if(!l.compte||l.panne||(l.bras!==AVANT&&l.bras!==APRES))continue;const g=parG.get(l.graine)||{};g[l.bras]=l;parG.set(l.graine,g);}
let plus=0,moins=0,egal=0,paires=0;for(const g of parG.values()){if(!g[AVANT]||!g[APRES])continue;paires++;const d=g[APRES].expo_s-g[AVANT].expo_s;if(Math.abs(d)<.5)egal++;else if(d>0)plus++;else moins++;}
const verdict=p<=.015?'gagne au seuil du sacre (p <= 0,015)':p<=.05?'gagne au seuil de 5 %, pas a celui du sacre (0,015)':pInv<=.05?'PERD (le bras essaye meurt plus, p <= 0,05)':'pas tranche';
console.log('\n— le duel « '+APRES+' » contre « '+AVANT+' » : rapport des morts par minute '+fr(a.mpm>0?r2(b.mpm/a.mpm):null)+' ; pMoins = '+fr(r3(p))+' (dans l autre sens : '+fr(r3(pInv))+') → '+verdict);
console.log('  en ville seulement : '+Vb.morts+' morts en '+fr(Vb.minutes)+' min contre '+Va.morts+' en '+fr(Va.minutes)+' min ; pMoins = '+fr(r3(pV)));
console.log('  par graine ('+paires+' paires) : le bras essaye tient plus longtemps sur '+plus+', moins sur '+moins+', pareil sur '+egal);
if(JSON_SORTIE)fs.writeFileSync(JSON_SORTIE,JSON.stringify({avant:a,apres:b,duel:{rapport:a.mpm>0?r2(b.mpm/a.mpm):null,pMoins:p,pInverse:pInv,verdict:verdict,ville:{pMoins:pV},paires:{n:paires,plus:plus,moins:moins,egal:egal}}},null,1)+'\n');
