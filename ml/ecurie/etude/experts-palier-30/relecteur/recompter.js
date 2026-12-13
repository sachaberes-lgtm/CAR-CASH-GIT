#!/usr/bin/env node
/* ===== LE RECOMPTE DU RELECTEUR (28/11/2026, relecture adverse de « experts-palier-30 ») =====
   Relit les sorties brutes (sorties/epreuve-impose-*.json), sans rien reprendre d'analyser.js, et refait chaque compte :
   validite (refaite a partir du journal, pas du champ « valide »), temps tenu (refait : mort - entree), morts, vie moyenne, intervalle exact de
   Poisson et intervalle bootstrap, mediane, causes, comparaisons graine par graine, etats lus (palier de construction, palier relu, vitesse).
   usage (depuis la racine du depot) : node ml/ecurie/etude/experts-palier-30/relecteur/recompter.js */
'use strict';
const fs=require('fs'),path=require('path');
const S=path.join(__dirname,'..','sorties');
/* ----- outils : gamma regularisee, quantile du chi2, graine pseudo-aleatoire pour le bootstrap ----- */
function lgamma(x){const c=[76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,.1208650973866179e-2,-.5395239384953e-5];
  let y=x,t=x+5.5;t-=(x+.5)*Math.log(t);let s=1.000000000190015;for(const k of c)s+=k/++y;return -t+Math.log(2.5066282746310005*s/x);}
function pgam(a,x){if(x<=0)return 0;if(x<a+1){let s=1/a,d=s,ap=a;for(let n=0;n<500;n++){ap++;d*=x/ap;s+=d;if(Math.abs(d)<Math.abs(s)*1e-14)break;}return s*Math.exp(-x+a*Math.log(x)-lgamma(a));}
  let b=x+1-a,c=1e300,d=1/b,h=d;for(let i=1;i<500;i++){const an=-i*(i-a);b+=2;d=an*d+b;if(Math.abs(d)<1e-300)d=1e-300;c=b+an/c;if(Math.abs(c)<1e-300)c=1e-300;d=1/d;const de=d*c;h*=de;if(Math.abs(de-1)<1e-14)break;}
  return 1-Math.exp(-x+a*Math.log(x)-lgamma(a))*h;}
function qchi2(p,k){let lo=0,hi=1000;for(let i=0;i<200;i++){const m=(lo+hi)/2;if(pgam(k/2,m/2)<p)lo=m;else hi=m;}return (lo+hi)/2;}
let gr=12345;const alea=()=>{gr=(gr*1103515245+12345)%2147483648;return gr/2147483648;};
const r1=x=>Math.round(x*10)/10,r2=x=>Math.round(x*100)/100;
const med=a=>{const b=a.slice().sort((x,y)=>x-y),n=b.length;return n?(n%2?b[(n-1)/2]:(b[n/2-1]+b[n/2])/2):NaN;};
/* ----- lecture ----- */
const fichiers=fs.readdirSync(S).filter(f=>/^epreuve-impose-.*\.json$/.test(f));
const C=fichiers.map(f=>Object.assign(JSON.parse(fs.readFileSync(path.join(S,f),'utf8')),{fichier:f}));
const bras={};for(const c of C)(bras[c.bras]=bras[c.bras]||[]).push(c);
const out={};
for(const b of Object.keys(bras).sort()){
  const L=bras[b].sort((x,y)=>x.graine-y.graine),N=L[0].palierImpose,rows=[];
  for(const c of L){
    const r={graine:c.graine,impose:!!c.imposition,tardif:c.imposition?c.imposition.tardif:null,engAvant:c.imposition?c.imposition.avant.eng:null,vPose:c.imposition?c.imposition.avant.v:null,
      tPose:c.imposition?c.imposition.t:null,entree:c.entree?c.entree.t:null,vEntree:c.entree?c.entree.v:null,routeEng:c.entree?c.entree.routeEng:null,routeD:c.entree?c.entree.routeD:null,
      carte:c.entree?c.entree.carte:null,zonesEntree:c.entree?c.entree.zones:null,mort:c.mort?c.mort.t:null,causes:c.resultat.causesMorts,chance:c.resultat.chancePrise,erreurs:c.erreursSonde.length,
      rayonCoteP90:c.entree&&c.entree.courbure?c.entree.courbure.rayonCote.p90:null,L:c.entree?c.entree.L:null,nRoutes:c.routes.filter(x=>c.entree&&x.t>=c.entree.t).length};
    /* la validite refaite : imposee, entree, route batie a N-1, palier relu jamais sous N-1 apres l'imposition (journal + anneau + mort), une seule mort, pas d'erreur */
    const lus=c.journal.concat(c.avantMort||[]).concat(c.mort?[c.mort.etat]:[]).filter(e=>c.imposition&&e.t>=c.imposition.t);
    r.engMinLu=lus.length?Math.min(...lus.map(e=>e.eng)):null;r.nLus=lus.length;
    const ent=c.entree?lus.filter(e=>e.t>=c.entree.t):[];
    r.vSolMed=ent.filter(e=>e.mode==='drive').length?r1(med(ent.filter(e=>e.mode==='drive').map(e=>e.v))):null;
    r.vMax=ent.length?Math.max(...ent.map(e=>e.v)):null;
    r.vMoteurLu=ent.length?[...new Set(ent.map(e=>e.vMoteur))]:null;
    r.premierVol=(()=>{const f=ent.find(e=>e.mode==='fall');return f?r2(f.t-c.entree.t):null;})();
    r.valide=!!(c.imposition&&c.entree&&c.entree.routeEng===N-1&&r.engMinLu>=N-1&&c.resultat.causesMorts.length===1&&!c.resultat.chancePrise&&!r.erreurs&&(c.zonesImposees==null||c.entree.zones===c.zonesImposees));
    r.tenu=c.entree&&c.mort?r2(Math.min(300,c.mort.t-c.entree.t)):null;
    r.ecartAuteur=r.tenu!=null&&c.tenu_s!=null?r2(r.tenu-c.tenu_s):null;r.valideAuteur=c.valide;
    rows.push(r);}
  const V=rows.filter(r=>r.valide&&r.tenu!=null),T=V.reduce((s,r)=>s+r.tenu,0),k=V.length; /* aucune course coupee a 300 s : k morts */
  const boot=[];for(let i=0;i<20000;i++){let s=0;for(let j=0;j<k;j++)s+=V[Math.floor(alea()*k)].tenu;boot.push(s/k);}boot.sort((x,y)=>x-y);
  const causes={};for(const r of V)causes[r.causes[0]]=(causes[r.causes[0]]||0)+1;
  out[b]={lancees:rows.length,imposees:rows.filter(r=>r.impose).length,valides:k,tempsTotal:r2(T),morts:k,vieMoyenne:r1(T/k),
    poisson95:[r1(2*T/qchi2(.975,2*k+2)),r1(2*T/qchi2(.025,2*k))],bootstrap95:[r1(boot[Math.floor(.025*boot.length)]),r1(boot[Math.floor(.975*boot.length)])],
    mortsParMinute:r2(60*k/T),mortsParMinute95:[r2(60*qchi2(.025,2*k)/(2*T)),r2(60*qchi2(.975,2*k+2)/(2*T))],
    mediane:r2(med(V.map(r=>r.tenu))),min:Math.min(...V.map(r=>r.tenu)),max:Math.max(...V.map(r=>r.tenu)),sous8:V.filter(r=>r.tenu<8).length,plus30:V.filter(r=>r.tenu>30).length,causes,
    tardifs:rows.filter(r=>r.tardif).length,rows};
}
/* ----- graine par graine : palier 30 contre palier 7 ----- */
const idx=b=>Object.fromEntries((out[b]?out[b].rows:[]).filter(r=>r.valide).map(r=>[r.graine,r]));
const p7=idx('impose-7'),p30=idx('impose-30'),p15=idx('impose-15'),p22=idx('impose-22');
const com=Object.keys(p30).filter(g=>p7[g]);
out.paires={n:com.length,p30PlusCourt:com.filter(g=>p30[g].tenu<p7[g].tenu).length,memeCarte:com.filter(g=>p30[g].carte===p7[g].carte).length,
  rapportVies:r2((com.reduce((s,g)=>s+p7[g].tenu,0)/com.length)/(com.reduce((s,g)=>s+p30[g].tenu,0)/com.length)),
  rapportRayonP90:com.map(g=>r2(p30[g].rayonCoteP90/p7[g].rayonCoteP90)),rapportRayonMedian:r2(med(com.map(g=>p30[g].rayonCoteP90/p7[g].rayonCoteP90))),
  rayonP90Median:{p7:med(com.map(g=>p7[g].rayonCoteP90)),p30:med(com.map(g=>p30[g].rayonCoteP90))},Lmed:{p7:med(com.map(g=>p7[g].L)),p30:med(com.map(g=>p30[g].L))}};
/* bootstrap apparie du rapport des vies moyennes */
{const bt=[];for(let i=0;i<20000;i++){let a=0,b=0;for(let j=0;j<com.length;j++){const g=com[Math.floor(alea()*com.length)];a+=p7[g].tenu;b+=p30[g].tenu;}bt.push(a/b);}bt.sort((x,y)=>x-y);
 out.paires.rapportBootstrap95=[r2(bt[500]),r2(bt[19500])];}
const cinq=Object.keys(p15).filter(g=>p22[g]&&p7[g]&&p30[g]);
const vm=(o,gs)=>r1(gs.reduce((s,g)=>s+o[g].tenu,0)/gs.length);
out.pente={graines:cinq.map(Number),p7:vm(p7,cinq),p15:vm(p15,cinq),p22:vm(p22,cinq),p30:vm(p30,cinq)};
/* vitesses lues (journal toutes les 2 s, au sol, apres l'entree) */
const vs=b=>{const a=[];for(const c of bras[b]){if(!c.entree||!c.valide)continue;for(const e of c.journal)if(e.t>=c.entree.t&&e.mode==='drive')a.push(e.v);}return {n:a.length,mediane:r1(med(a))};};
out.vitesseSolJournal={p7:vs('impose-7'),p30:vs('impose-30')};
fs.writeFileSync(path.join(__dirname,'recompte.json'),JSON.stringify(out,null,1)+'\n');
for(const b of Object.keys(out)){if(!out[b].rows){console.log(b,JSON.stringify(out[b]));continue;}const o=Object.assign({},out[b]);delete o.rows;console.log('\n== '+b+' ==\n'+JSON.stringify(o));
  for(const r of out[b].rows)console.log('  '+[r.graine,'val='+r.valide+'/'+r.valideAuteur,'tenu='+r.tenu+(r.ecartAuteur?' (ecart '+r.ecartAuteur+')':''),'cause='+r.causes,'tardif='+r.tardif,'engAvant='+r.engAvant,'vPose='+r.vPose,'vEntree='+r.vEntree,
    'routeEng='+r.routeEng,'engMinLu='+r.engMinLu,'carte='+r.carte,'z='+r.zonesEntree,'R90='+r.rayonCoteP90,'L='+r.L,'vSolMed='+r.vSolMed,'vMax='+r.vMax,'vMot='+r.vMoteurLu,'1erVol='+r.premierVol,'routes='+r.nRoutes,'nLus='+r.nLus].join(' '));}
