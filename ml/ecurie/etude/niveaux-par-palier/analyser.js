#!/usr/bin/env node
/* ===== L'ANALYSE DE L'EPREUVE CORRIGEE (28/11/2026, etude « niveaux-par-palier ») =====
   Lit courses.jsonl (une ligne par course ; un lot incomplet suffit), ecrit resultats.json et tableau.txt (le meme tableau sur stdout).
   Par bras (impose-N, naturel-C) :
     · courses : lancees ; mortes avant le premier portail (pas d'epreuve : imposees) ; epreuves ; invalides (et pourquoi) ;
     · LA MONTEE (impose) : la part des epreuves mortes avant l'horloge (transition + montee), avec son intervalle (Wilson, 95 %), et le delai
       median de la montee (de l'entree dans la route du palier N a l'horloge, ou a la mort) ;
     · LA TENUE : temps tenu apres l'horloge (300 s au plus), morts, vie moyenne = temps total / morts avec son intervalle a 95 % (loi exponentielle,
       2T/chi2), morts par minute avec son intervalle (Garwood), mediane, causes ; le palier relu apres l'horloge (min, max) ;
     · LES TEMOINS : le rapport des vies moyennes impose-10 / naturel-10 (regle ecrite avant : 0,4 a 2,5, au moins 6 courses par bras), avec un
       intervalle bootstrap (les courses tirees avec remise dans chaque bras) ; le palier 7 impose contre la plage 26-162 s.
   usage : node ml/ecurie/etude/niveaux-par-palier/analyser.js */
'use strict';
const fs=require('fs'),path=require('path');
/* (28/11 au soir, session principale) --dossier <nom> : le lot d'un autre pilote (voir jouer.js) ; sans l'option, rien ne change. */
const DOS_=process.argv.indexOf('--dossier')>=0?process.argv[process.argv.indexOf('--dossier')+1]:null;
const ICI=DOS_?path.join(__dirname,DOS_):__dirname,LIGNES=path.join(ICI,'courses.jsonl');
function lnG(z){const c=[76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,.001208650973866179,-.000005395239384953];let x=z,y=z,t=x+5.5;t-=(x+.5)*Math.log(t);let s=1.000000000190015;for(let j=0;j<6;j++)s+=c[j]/++y;return -t+Math.log(2.5066282746310005*s/x);}
function P(a,x){if(x<=0)return 0;if(x<a+1){let ap=a,s=1/a,d=s;for(let n=0;n<500;n++){ap++;d*=x/ap;s+=d;if(Math.abs(d)<Math.abs(s)*1e-12)break;}return s*Math.exp(-x+a*Math.log(x)-lnG(a));}
  let b=x+1-a,c=1e300,d=1/b,h=d;for(let i=1;i<500;i++){const an=-i*(i-a);b+=2;d=an*d+b;if(Math.abs(d)<1e-300)d=1e-300;c=b+an/c;if(Math.abs(c)<1e-300)c=1e-300;d=1/d;const de=d*c;h*=de;if(Math.abs(de-1)<1e-12)break;}
  return 1-Math.exp(-x+a*Math.log(x)-lnG(a))*h;}
function chi2inv(p,k){let lo=0,hi=k*20+50;for(let i=0;i<200;i++){const m=(lo+hi)/2;if(P(k/2,m/2)<p)lo=m;else hi=m;}return (lo+hi)/2;}
const a1=x=>x==null||!isFinite(x)?null:+x.toFixed(1),a2=x=>x==null||!isFinite(x)?null:+x.toFixed(2);
const med=a=>{const b=a.slice().sort((x,y)=>x-y);return b.length?(b.length%2?b[(b.length-1)/2]:(b[b.length/2-1]+b[b.length/2])/2):null;};
function vie(T,d){if(!(T>0))return {moyenne:null,bas:null,haut:null};
  if(!d)return {moyenne:null,bas:a1(2*T/chi2inv(.95,2)),haut:null,note:'aucune mort : borne basse seule (95 %, un cote)'};
  return {moyenne:a1(T/d),bas:a1(2*T/chi2inv(.975,2*d+2)),haut:a1(2*T/chi2inv(.025,2*d))};}
function tauxMin(T,d){const m=T/60;if(!(m>0))return {parMin:null,bas:null,haut:null};return {parMin:a2(d/m),bas:a2((d?chi2inv(.025,2*d)/2:0)/m),haut:a2(chi2inv(.975,2*d+2)/2/m)};}
function wilson(k,n){if(!n)return {part:null,bas:null,haut:null};const z=1.96,p=k/n,d=1+z*z/n,c=(p+z*z/(2*n))/d,h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;return {part:a2(p),bas:a2(Math.max(0,c-h)),haut:a2(Math.min(1,c+h))};}
/* un hasard a graine (le bootstrap rend toujours le meme chiffre) */
let gr=12345;const alea=()=>{gr=(gr*1103515245+12345)%2147483648;return gr/2147483648;};
const lignes=fs.existsSync(LIGNES)?fs.readFileSync(LIGNES,'utf8').split('\n').filter(l=>l.trim()).map(l=>JSON.parse(l)):[];
const parCle=new Map();for(const l of lignes)parCle.set(l.bras+'|'+l.graine,l); /* une course = un bras et une graine (la derniere ligne gagne) */
const bras={};for(const l of parCle.values())(bras[l.bras]=bras[l.bras]||[]).push(l);
const ordre=Object.keys(bras).sort((a,b)=>{const na=a.startsWith('naturel'),nb=b.startsWith('naturel');if(na!==nb)return na?1:-1;return (+a.split('-')[1])-(+b.split('-')[1]);});
const out={source:'courses.jsonl',courses:parCle.size,bras:{}},txt=[];
const tenueDe=C=>{const V=C.filter(l=>l.valide&&l.tenu_s!=null);return {V:V,T:V.reduce((s,l)=>s+l.tenu_s,0),d:V.filter(l=>!l.censure).length};};
for(const b of ordre){
  const C=bras[b].sort((x,y)=>x.graine-y.graine),nat=b.startsWith('naturel');
  const o={lancees:C.length,deduites:C.filter(l=>l.deduiteDe).length};
  if(!nat){
    const ep=C.filter(l=>l.phaseFin!=='avantImposition');
    o.mortesAvantLePortail=C.length-ep.length;o.epreuves=ep.length;
    const invalides=ep.filter(l=>!l.valide);
    o.invalides=invalides.map(l=>({graine:l.graine,raisons:l.raisons}));
    const mt=ep.filter(l=>l.phaseFin==='transition'||l.phaseFin==='montee');
    o.mortesPendantLaMontee=Object.assign({n:mt.length,dont_transition:mt.filter(l=>l.phaseFin==='transition').length},wilson(mt.length,ep.length));
    o.montee_s={mediane:a1(med(ep.filter(l=>l.montee).map(l=>l.montee.depuisEntree_s))),
      finies:ep.filter(l=>l.montee&&l.montee.finie).map(l=>l.montee.depuisEntree_s),mortes:mt.map(l=>({graine:l.graine,apres_s:l.montee?l.montee.depuisEntree_s:a2(l.tFin_s-l.imposeeA_s),cause:l.cause,phase:l.phaseFin}))};
    o.vSeuil=C.find(l=>l.vSeuil)?C.find(l=>l.vSeuil).vSeuil:null;
    o.routeBatieAuPalier=[...new Set(ep.filter(l=>l.routeEntreeBatieAuPalier!=null).map(l=>l.routeEntreeBatieAuPalier))];
    o.palierRelu={min:Math.min(...ep.map(l=>l.tenue&&l.tenue.palierMinApres).filter(x=>x!=null)),max:Math.max(...ep.map(l=>l.tenue&&l.tenue.palierMaxApres).filter(x=>x!=null)),
      remisesDuPalier:ep.reduce((s,l)=>s+(l.tenue?l.tenue.palierRepose:0),0)};
  }else{
    o.atteignentLaCible=C.filter(l=>l.horlogeA_s!=null).length;o.mortesAvant=C.length-o.atteignentLaCible;
    o.cibleAtteinteA_s=C.filter(l=>l.horlogeA_s!=null).map(l=>l.horlogeA_s);
    const ok=C.filter(l=>l.horlogeA_s!=null);
    o.paliersGagnesApres=ok.map(l=>l.tenue.palierMaxApres-l.cible);o.installeApres_s=ok.map(l=>l.installe?l.installe.apresHorloge_s:null);
    o.empreintes=C.map(l=>({graine:l.graine,empreinte:l.empreinte}));
  }
  const {V,T,d}=tenueDe(C);
  o.tenue={courses:V.length,morts:d,tempsTotal_s:a1(T),vieMoyenne_s:vie(T,d),mortsParMinute:tauxMin(T,d),mediane_s:a1(med(V.map(l=>l.tenu_s))),
    vivantesA300s:V.filter(l=>l.censure&&!l.coupeeAvant300).length,coupeesAvant300s:V.filter(l=>l.coupeeAvant300).length,temps:V.map(l=>l.tenu_s),
    causes:V.filter(l=>!l.censure).reduce((m,l)=>{m[l.cause]=(m[l.cause]||0)+1;return m;},{})};
  o.calcul_s={total:C.filter(l=>!l.deduiteDe).reduce((s,l)=>s+(l.calcul_s||0),0),mediane:med(C.filter(l=>!l.deduiteDe).map(l=>l.calcul_s))};
  out.bras[b]=o;
  const t=o.tenue,v=t.vieMoyenne_s,m=t.mortsParMinute;
  txt.push(b.padEnd(11)+' | lancees '+String(o.lancees).padStart(2)+(nat?' | atteignent le palier '+C[0].cible+' : '+o.atteignentLaCible:' | sans epreuve '+o.mortesAvantLePortail+' | epreuves '+o.epreuves+
    ' | mortes en montee '+o.mortesPendantLaMontee.n+'/'+o.epreuves+' ('+(o.mortesPendantLaMontee.part==null?'-':Math.round(o.mortesPendantLaMontee.part*100)+' %, '+Math.round(o.mortesPendantLaMontee.bas*100)+'-'+Math.round(o.mortesPendantLaMontee.haut*100)+' %')+')')+
    ' | tenue : '+t.courses+' courses, '+t.morts+' morts, vie '+(v.moyenne==null?'> '+v.bas:v.moyenne)+' s ('+v.bas+'-'+(v.haut==null?'?':v.haut)+'), '+m.parMin+' morts/min ('+m.bas+'-'+m.haut+'), mediane '+t.mediane_s+' s | causes '+JSON.stringify(t.causes));
}
/* ----- les temoins ----- */
const boot=(A,B,n)=>{const r=[];const est=X=>{let T=0,d=0;for(const l of X){T+=l.tenu_s;if(!l.censure)d++;}return d?T/d:Infinity;};
  for(let i=0;i<n;i++){const a=A.map(()=>A[Math.floor(alea()*A.length)]),b=B.map(()=>B[Math.floor(alea()*B.length)]);r.push(est(a)/est(b));}r.sort((x,y)=>x-y);return [a2(r[Math.floor(n*.025)]),a2(r[Math.floor(n*.975)])];};
out.temoins={};
if(bras['impose-10']&&bras['naturel-10']){
  const I=tenueDe(bras['impose-10']),N=tenueDe(bras['naturel-10']);
  const vi=I.d?I.T/I.d:null,vn=N.d?N.T/N.d:null,r=vi&&vn?vi/vn:null;
  const assez=I.V.length>=6&&N.V.length>=6;
  out.temoins.grandSaut={regle:'passe si vie(impose-10)/vie(naturel-10) entre 0,4 et 2,5, au moins 6 courses par bras',coursesImpose:I.V.length,coursesNaturel:N.V.length,
    vieImpose_s:a1(vi),vieNaturel_s:a1(vn),rapport:a2(r),intervalleBootstrap:r?boot(I.V,N.V,20000):null,
    verdict:!assez?'non concluant (moins de 6 courses dans un bras)':(r!=null&&r>=.4&&r<=2.5?'passe':'ne passe pas')};
  txt.push('TEMOIN GRAND SAUT (palier 10) : impose '+a1(vi)+' s ('+I.V.length+' courses) / naturel '+a1(vn)+' s ('+N.V.length+') = '+a2(r)+' ; bootstrap '+JSON.stringify(out.temoins.grandSaut.intervalleBootstrap)+' -> '+out.temoins.grandSaut.verdict);
}
if(bras['impose-7']){
  const I=tenueDe(bras['impose-7']),vi=I.d?I.T/I.d:null;
  out.temoins.petitSaut={regle:'passe si la vie au palier 7 impose est entre 26 et 162 s (reference naturelle 65 s, banc), au moins 6 courses',courses:I.V.length,vie_s:a1(vi),
    verdict:I.V.length<6?'non concluant':(vi!=null&&vi>=26&&vi<=162?'passe':'ne passe pas')};
  txt.push('TEMOIN PETIT SAUT (palier 7) : '+a1(vi)+' s ('+I.V.length+' courses) -> '+out.temoins.petitSaut.verdict);
}
fs.writeFileSync(path.join(ICI,'resultats.json'),JSON.stringify(out,null,1)+'\n');
fs.writeFileSync(path.join(ICI,'tableau.txt'),txt.join('\n')+'\n');
console.log(txt.join('\n'));
