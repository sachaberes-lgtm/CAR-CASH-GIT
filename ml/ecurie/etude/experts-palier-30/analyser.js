#!/usr/bin/env node
/* ===== L'ANALYSE DE L'EPREUVE (28/11/2026, etude « experts-palier-30 ») =====
   Lit sorties/epreuve-*.json (une course par fichier) et sorties/mise-au-point-4-*.json, ecrit resultats.json et un tableau lisible sur stdout.
   Par bras : les courses, leur validite, le temps tenu (de l'entree dans la route du palier impose a la mort, 300 s au plus), la vie moyenne
   estimee = temps total / nombre de morts, avec son intervalle a 95 % (loi exponentielle : 2T/chi2), les causes, la route (palier de construction lu
   dans le jeu, longueur, rayon des virages), la vitesse lue, le cout en calcul.
   usage : node ml/ecurie/etude/experts-palier-30/analyser.js */
'use strict';
const fs=require('fs'),path=require('path');
const S=path.join(__dirname,'sorties');
const REF={moyenne:65,bas:52,haut:82},PASSE=[26,162];
/* ----- chi2 : la fonction gamma incomplete regularisee P(a,x), et son inverse par dichotomie ----- */
function lnG(z){const c=[76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,.001208650973866179,-.000005395239384953];let x=z,y=z,t=x+5.5;t-=(x+.5)*Math.log(t);let s=1.000000000190015;for(let j=0;j<6;j++)s+=c[j]/++y;return -t+Math.log(2.5066282746310005*s/x);}
function P(a,x){if(x<=0)return 0;if(x<a+1){let ap=a,s=1/a,d=s;for(let n=0;n<500;n++){ap++;d*=x/ap;s+=d;if(Math.abs(d)<Math.abs(s)*1e-12)break;}return s*Math.exp(-x+a*Math.log(x)-lnG(a));}
  let b=x+1-a,c=1e300,d=1/b,h=d;for(let i=1;i<500;i++){const an=-i*(i-a);b+=2;d=an*d+b;if(Math.abs(d)<1e-300)d=1e-300;c=b+an/c;if(Math.abs(c)<1e-300)c=1e-300;d=1/d;const de=d*c;h*=de;if(Math.abs(de-1)<1e-12)break;}
  return 1-Math.exp(-x+a*Math.log(x)-lnG(a))*h;}
function chi2inv(p,k){let lo=0,hi=k*20+50;for(let i=0;i<200;i++){const m=(lo+hi)/2;if(P(k/2,m/2)<p)lo=m;else hi=m;}return (lo+hi)/2;}
const a1=x=>x==null||!isFinite(x)?null:+x.toFixed(1),moy=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
const med=a=>{const b=a.slice().sort((x,y)=>x-y);return b.length?(b.length%2?b[(b.length-1)/2]:(b[b.length/2-1]+b[b.length/2])/2):null;};
function vie(T,d){ /* temps total, morts -> estimation et intervalle a 95 % */
  if(!d)return {moyenne:null,bas:a1(2*T/chi2inv(.95,2)),haut:null,note:'aucune mort : seule une borne basse (95 %, un cote)'};
  return {moyenne:a1(T/d),bas:a1(2*T/chi2inv(.975,2*d+2)),haut:a1(2*T/chi2inv(.025,2*d))};}
const F=fs.readdirSync(S).filter(f=>/^(epreuve-impose-|mise-au-point-4-).*\.json$/.test(f)).map(f=>Object.assign(JSON.parse(fs.readFileSync(path.join(S,f),'utf8')),{fichier:f}));
const bras={};
for(const j of F){const b=(j.fichier.startsWith('mise')?'mise-au-point-':'')+j.bras;(bras[b]=bras[b]||[]).push(j);}
const out={reference:REF,plageDuTemoin:PASSE,bras:{}};
for(const b of Object.keys(bras).sort()){
  const C=bras[b].sort((x,y)=>x.graine-y.graine),V=C.filter(j=>j.valide);
  const lignes=C.map(j=>{const E=j.entree,R=j.resultat,ap=E?j.journal.filter(e=>e.t>=E.t):[],sol=ap.filter(e=>e.mode==='drive').map(e=>e.v),tous=ap.map(e=>e.v);
    return {graine:j.graine,valide:!!j.valide,raisons:j.raisons||[],imposeeA_s:j.imposition?j.imposition.t:null,tardif:j.imposition?j.imposition.tardif:null,
      palierAvant:j.imposition?j.imposition.avant.eng+1:null,vitesseAvant:j.imposition?j.imposition.avant.v:null,
      entreeA_s:E?E.t:null,zone:E?E.zones:null,carte:E?E.carte:null,routeBatieAuPalier:E&&E.routeEng!=null?E.routeEng+1:null,routeLongueur_m:E?E.L:null,routeDureeVisee_s:E?E.routeD:null,
      rayonCoteP90_m:E?E.courbure.rayonCote.p90:null,rayonCoteMin_m:E?E.courbure.rayonCote.min:null,rayonTotalP90_m:E?E.courbure.rayonTotal.p90:null,
      tenu_s:j.tenu_s==null?null:j.tenu_s,coupee:!!j.censure,cause:(R.causesMorts||[])[0]||null,modeALaMort:j.avantMort&&j.avantMort.length?j.avantMort[j.avantMort.length-1].mode:null,
      palierFinal:R.palier,piecesFinales:R.pieces,routesVues:j.routes.length,cartes:R.cartes,
      vitesseSolMediane:a1(med(sol)),vitesseMax:tous.length?Math.max.apply(null,tous):null,vMoteurLue:ap.length?ap[0].vMoteur:null,partEnVol:ap.length?+(ap.filter(e=>e.mode==='fall').length/ap.length).toFixed(2):null,
      palierMinLuApres:ap.length?Math.min.apply(null,ap.map(e=>e.eng))+1:null,
      calculAvant_sParS:j.msAvantPose&&j.sAvantPose?+(j.msAvantPose/1000/j.sAvantPose).toFixed(2):null,calculApres_sParS:j.msApresPose&&E&&j.tFin>j.imposition.t?+(j.msApresPose/1000/(j.tFin-j.imposition.t)).toFixed(2):null,calcul_s:Math.round(j.msMur/1000)};});
  const T=V.reduce((s,j)=>s+j.tenu_s,0),d=V.filter(j=>!j.censure).length,cs={};
  for(const j of V)if(!j.censure){const c=(j.resultat.causesMorts||[])[0];cs[c]=(cs[c]||0)+1;}
  const LV=lignes.filter(l=>l.valide);
  out.bras[b]={lancees:C.length,valides:V.length,sansPortail:C.filter(j=>!j.imposition).length,mortesEntreImpositionEtRoute:C.filter(j=>j.imposition&&!j.entree).length,
    invalidesInstrument:C.filter(j=>j.imposition&&j.entree&&!j.valide).length,
    tempsTotal_s:a1(T),morts:d,coupeesA300s:V.length-d,vieMoyenne:vie(T,d),tenuMediane_s:a1(med(V.map(j=>j.tenu_s))),tenuMin_s:V.length?Math.min.apply(null,V.map(j=>j.tenu_s)):null,tenuMax_s:V.length?Math.max.apply(null,V.map(j=>j.tenu_s)):null,
    tenus:V.map(j=>j.tenu_s),causes:cs,
    rayonCoteP90Median_m:med(LV.map(l=>l.rayonCoteP90_m).filter(x=>x!=null)),routeLongueurMediane_m:med(LV.map(l=>l.routeLongueur_m)),vitesseSolMediane:a1(med(LV.map(l=>l.vitesseSolMediane).filter(x=>x!=null))),vitesseMaxMediane:a1(med(LV.map(l=>l.vitesseMax).filter(x=>x!=null))),
    partEnVolMoyenne:LV.length?+moy(LV.map(l=>l.partEnVol)).toFixed(2):null,calculApresMedian_sParS:med(LV.map(l=>l.calculApres_sParS).filter(x=>x!=null)),calculAvantMedian_sParS:med(lignes.map(l=>l.calculAvant_sParS).filter(x=>x!=null)),
    calculTotal_s:lignes.reduce((s,l)=>s+l.calcul_s,0),courses:lignes};
}
/* ----- le temoin ----- */
const T7=out.bras['impose-7'];
if(T7){const m=T7.vieMoyenne.moyenne,arrivees=T7.lancees-T7.sansPortail;
  out.temoin={vieMoyenne_s:m,plage:PASSE,dansLaPlage:m!=null&&m>=PASSE[0]&&m<=PASSE[1],coursesArriveesAuPortail:arrivees,valides:T7.valides,invalides:arrivees-T7.valides,
    passe:m!=null&&m>=PASSE[0]&&m<=PASSE[1]&&arrivees-T7.valides<=1,rapportALaReference:m!=null?+(m/REF.moyenne).toFixed(2):null,
    paliersGagnes:T7.courses.filter(l=>l.valide).reduce((o,l)=>{const g=Math.min(5,l.palierFinal-7);const k=g>=5?'5 ou plus':String(g);o[k]=(o[k]||0)+1;return o;},{})};}
/* ----- les paires : memes graines, palier 30 contre palier 7 ----- */
const B30=out.bras['impose-30'];
if(T7&&B30){const PA=[];for(const l of B30.courses){const t=T7.courses.find(x=>x.graine===l.graine);if(t&&t.valide&&l.valide)PA.push({graine:l.graine,carte7:t.carte,carte30:l.carte,tenu7:t.tenu_s,tenu30:l.tenu_s,rayon7:t.rayonCoteP90_m,rayon30:l.rayonCoteP90_m,
    rapportRayon:t.rayonCoteP90_m&&l.rayonCoteP90_m?+(l.rayonCoteP90_m/t.rayonCoteP90_m).toFixed(2):null,longueur7:t.routeLongueur_m,longueur30:l.routeLongueur_m});}
  out.paires30contre7={n:PA.length,rapportRayonMedian:med(PA.map(p=>p.rapportRayon).filter(x=>x!=null)),memeCarte:PA.filter(p=>p.carte7===p.carte30).length,tenu30PlusLongQue7:PA.filter(p=>p.tenu30>p.tenu7).length,paires:PA};}
out.coursesLancees=fs.existsSync(path.join(S,'courses-lancees.log'))?fs.readFileSync(path.join(S,'courses-lancees.log'),'utf8').split('\n').filter(l=>/ DEPART /.test(l)).length:null;
fs.writeFileSync(path.join(__dirname,'resultats.json'),JSON.stringify(out,null,1)+'\n');
/* ----- le tableau ----- */
const W=[8,6,7,7,7,2,9,5,6,8,7,7,7,6,8,6,6,6,5,6],p=(x,n)=>String(x==null?'-':x).padEnd(n);
for(const b of Object.keys(out.bras)){const B=out.bras[b];
  console.log('\n=== '+b+' : '+B.lancees+' lancees, '+B.valides+' valides, '+B.sansPortail+' mortes avant le portail, '+B.mortesEntreImpositionEtRoute+' mortes entre imposition et route, '+B.invalidesInstrument+' invalides ===');
  console.log('vie moyenne '+JSON.stringify(B.vieMoyenne)+' ; mediane '+B.tenuMediane_s+' ; min '+B.tenuMin_s+' ; max '+B.tenuMax_s+' ; morts '+B.morts+' ; coupees '+B.coupeesA300s+' ; causes '+JSON.stringify(B.causes));
  console.log('rayon cote p90 median '+B.rayonCoteP90Median_m+' m ; longueur mediane '+B.routeLongueurMediane_m+' m ; vitesse sol mediane '+B.vitesseSolMediane+' ; vitesse max mediane '+B.vitesseMaxMediane+' ; part en vol '+B.partEnVolMoyenne+' ; calcul avant/apres (s par s de jeu) '+B.calculAvantMedian_sParS+' / '+B.calculApresMedian_sParS+' ; calcul total '+B.calculTotal_s+' s');
  console.log(['graine','val','impose','pal.av','entree','z','carte','bati','L','R90cote','tenu','coupee','cause','mode','pal.fin','v.sol','v.max','vMot','vol','routes'].map((x,i)=>p(x,W[i])).join(''));
  for(const l of B.courses)console.log([l.graine,l.valide,l.imposeeA_s,l.palierAvant,l.entreeA_s,l.zone,l.carte,l.routeBatieAuPalier,l.routeLongueur_m,l.rayonCoteP90_m,l.tenu_s,l.coupee,l.cause,l.modeALaMort,l.palierFinal,l.vitesseSolMediane,l.vitesseMax,l.vMoteurLue,l.partEnVol,l.routesVues].map((x,i)=>p(x,W[i])).join('')+(l.raisons.length?' | '+l.raisons.join(' ; '):''));}
if(out.temoin)console.log('\nTEMOIN : '+JSON.stringify(out.temoin));
if(out.paires30contre7)console.log('PAIRES 30 contre 7 : '+JSON.stringify(Object.assign({},out.paires30contre7,{paires:undefined}))+'\n'+out.paires30contre7.paires.map(x=>JSON.stringify(x)).join('\n'));
console.log('courses lancees par jouer.js : '+out.coursesLancees+' (+ 4 de mise au point)');
