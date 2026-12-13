#!/usr/bin/env node
/* ===== LE JUGE DE L'ESSAI « PALIER 30 ET MAP TENUE » (29/11/2026, session principale ; les mesures sont celles de prediction.md) =====
   Aucune course jouee. Pour chaque pilote de sorties/essai-<carte>-p30/ :
     M1 : la part des visites de la map (apres l'horloge, 300 s au plus) traversees en vie ;
     M2 : la part des epreuves dont la caisse passe vivante les 3 000 premiers metres de la PREMIERE route batie au palier 30 (montee comprise :
          une mort avant l'horloge sur cette route compte comme un echec) ;
     et, pour dire le spectacle : les morts par minute apres l'horloge, la vitesse au sol rapportee a la vitesse du palier (lectures du journal
     au sol apres l'horloge, mediane), la part des lectures nitro allumee.
   Intervalles : Wilson a 95 % pour les parts ; p : test exact de Fisher, un cote (« le pilote passe plus souvent que machine »).
   usage (depuis ce dossier) : node juger.js [--carte grotte]    sorties : sorties/juge-<carte>.txt, juge-<carte>.json */
'use strict';
const fs=require('fs'),path=require('path');
const K=require('./commun');
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:d;};
const CARTE=opt('carte','grotte'),D=path.join(__dirname,'sorties','essai-'+CARTE+'-p30');
const L=[],say=s=>{L.push(s);console.log(s);},out={};
const wilson=(k,n)=>{if(!n)return [0,0];const z=1.96,p=k/n,d=1+z*z/n,c=(p+z*z/(2*n))/d,h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;return [+(c-h).toFixed(2),+(c+h).toFixed(2)];};
const lf=n=>{let s=0;for(let i=2;i<=n;i++)s+=Math.log(i);return s;};
/* Fisher un cote : P(X >= a) pour le tableau [[a,b],[c,d]] (a = passes du pilote) */
const fisher=(a,b,c,d)=>{const n=a+b+c+d,r1=a+b,c1=a+c;let p=0;for(let x=a;x<=Math.min(r1,c1);x++){const y=r1-x,z=c1-x,w=n-r1-z;if(w<0)continue;p+=Math.exp(lf(r1)+lf(n-r1)+lf(c1)+lf(n-c1)-lf(n)-lf(x)-lf(y)-lf(z)-lf(w));}return +Math.min(1,p).toFixed(4);};
if(!fs.existsSync(D)){console.log('rien a juger dans '+D);process.exit(0);}
const PIL=fs.readdirSync(D).filter(x=>fs.statSync(path.join(D,x)).isDirectory()).sort((a,b)=>a==='machine'?-1:b==='machine'?1:a.localeCompare(b));
for(const p of PIL){const F=fs.readdirSync(path.join(D,p)).filter(x=>/^\d+\.json$/.test(x));const o={epreuves:F.length,valides:0,visites:0,traversees:0,m2n:0,m2ok:0,morts:0,minutes:0,ratios:[],nitro:[0,0],mortsS:[],sansEntree:0,parGraine:{}};
  for(const f of F){const j=JSON.parse(fs.readFileSync(path.join(D,p,f),'utf8'));
    /* M2 */
    if(j.entree){const z=j.entree.zones;o.m2n++;let ok;
      const surLaRoute=(j.journal||[]).filter(e=>e.zones===z&&e.mode==='drive').map(e=>e.s);
      const mortIci=j.morte&&j.mort&&j.mort.etat&&j.mort.etat.zones===z;
      if(mortIci){const am=(j.avantMort||[]).filter(e=>e.mode==='drive'&&e.zones===z),sM=am.length?am[am.length-1].s:j.mort.etat.s;ok=sM>=3000;if(!ok)o.mortsS.push(Math.round(sM));}
      else ok=true; /* vivante sur cette route jusqu'a la fin, ou passee au portail suivant */
      if(ok)o.m2ok++;o.parGraine[j.graine]=ok?1:0;}
    else o.sansEntree++;
    /* M1 et le reste */
    const e=K.visites(j,p);if(!e)continue;o.valides++;
    for(const v of e.visites){if(v.carte!==CARTE)continue;o.visites++;if(v.fin==='traversee')o.traversees++;}
    o.minutes+=(j.tenu_s||0)/60;if(j.morte&&!j.censure)o.morts++;
    for(const r of (j.journal||[]).filter(x=>x.t>=j.horloge.t&&x.t<=j.horloge.t+300&&x.mode==='drive'&&x.vPalier>0)){o.ratios.push(r.vSol/r.vPalier);o.nitro[1]++;if(r.nitroOn)o.nitro[0]++;}}
  out[p]=o;}
const ref=out.machine;
say('ESSAI palier 30, map tenue : '+CARTE);
say('pilote | epreuves (valides) | M1 visites traversees en vie [IC 95 %] | M2 premiers 3 km passes [IC 95 %] | p (M2 > machine) | morts/min apres l horloge | vitesse au sol / vitesse du palier (mediane) | nitro (part des lectures)');
for(const p of PIL){const o=out[p];
  const pM2=ref&&p!=='machine'?fisher(o.m2ok,o.m2n-o.m2ok,ref.m2ok,ref.m2n-ref.m2ok):'-';
  say([p,o.epreuves+' ('+o.valides+')',o.traversees+' sur '+o.visites+' '+JSON.stringify(wilson(o.traversees,o.visites)),o.m2ok+' sur '+o.m2n+' '+JSON.stringify(wilson(o.m2ok,o.m2n)),pM2,
    o.minutes?(o.morts/o.minutes).toFixed(2)+' ('+o.morts+' en '+o.minutes.toFixed(1)+' min)':'-',o.ratios.length?K.med(o.ratios).toFixed(2):'-',o.nitro[1]?(o.nitro[0]/o.nitro[1]).toFixed(2):'-'].join(' | '));
  if(o.mortsS.length)say('    morts avant 3 000 m sur la premiere route : s = '+o.mortsS.sort((a,b)=>a-b).join(', '));}
/* par graine : le pilote passe-t-il les 3 km la ou machine echoue ? */
if(ref)for(const p of PIL.filter(x=>x!=='machine')){const o=out[p];let mieux=0,pire=0,n=0;for(const g of Object.keys(o.parGraine))if(g in ref.parGraine){n++;if(o.parGraine[g]>ref.parGraine[g])mieux++;else if(o.parGraine[g]<ref.parGraine[g])pire++;}
  say('par graine, '+p+' contre machine (M2) : passe la ou machine meurt '+mieux+' ; meurt la ou machine passe '+pire+' ; sur '+n+' graines communes');}
fs.writeFileSync(path.join(__dirname,'sorties','juge-'+CARTE+'.json'),JSON.stringify(out,(k,v)=>k==='ratios'?undefined:v,1)+'\n');
fs.writeFileSync(path.join(__dirname,'sorties','juge-'+CARTE+'.txt'),L.join('\n')+'\n');
