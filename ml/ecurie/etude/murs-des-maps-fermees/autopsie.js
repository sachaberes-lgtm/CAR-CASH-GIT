#!/usr/bin/env node
/* ===== AUTOPSIE DES MORTS CONTRE LES MURS (29/11/2026, etude « murs des maps fermees ») =====
   Aucune course jouee. Pour chaque mort grotte/roche, canyon/paroi, ville/tour des pilotes machine et temoin (parties gardees de l'essai du
   handicap), les 5 dernieres secondes : le vol fatal (depuis quel decollage, bord ou saut, combien de temps), le sol d'avant (la pose d'avant,
   le temps roule), la vitesse rapportee a la croisiere du palier, la nitro, le volant a fond, l'ecart a l'axe, la courbure du trace.
   usage (depuis ce dossier) : node autopsie.js   ->  sorties/autopsie.json (une ligne par mort) et un resume sur stdout */
'use strict';
const fs=require('fs'),path=require('path');
const C=require('./commun');
const PILOTES=(process.argv[2]||'machine,temoin').split(',');
const L=[];
for(const pil of PILOTES)for(const P of C.partiesDe(pil)){const c=P.partie,col={};c.cols.forEach((k,i)=>col[k]=i);
  const E=c.ech,g=(e,k)=>e[col[k]],ev=c.ev.slice().sort((a,b)=>a[0]-b[0]),palDe=C.palierAuTemps(c);
  for(let j=0;j<ev.length;j++){const m=ev[j];if(m[1]!=='mort')continue;const tm=m[0];
    let iL=-1;for(let i=0;i<E.length;i++)if(g(E[i],'t')<=tm)iL=i;if(iL<0)continue;
    const r=g(E[iL],'r'),route=c.routes[r]||{},carte=route.carte;if(C.CIBLES[carte]!==m[2])continue;
    const rh=route.rh||28,F=E.filter(e=>g(e,'t')>tm-5&&g(e,'t')<=tm);
    /* le decollage du vol fatal, et la pose d'avant */
    let jd=j-1;while(jd>=0&&ev[jd][1]!=='decol'&&ev[jd][1]!=='pose'&&ev[jd][1]!=='seconde_chance')jd--;
    const dec=jd>=0&&ev[jd][1]==='decol'?ev[jd]:null;
    let jp=jd-1;while(jp>=0&&ev[jp][1]!=='pose'&&ev[jp][1]!=='seconde_chance')jp--;const pose=jp>=0&&ev[jp][1]==='pose'?ev[jp]:null;
    const td=dec?dec[0]:null,nDec5=ev.filter(e=>e[1]==='decol'&&e[0]>tm-5&&e[0]<=tm).length;
    const fen=(a,b)=>E.filter(e=>g(e,'t')>a&&g(e,'t')<=b);
    const part=(A,f)=>A.length?A.filter(f).length/A.length:null;
    const avant=td!=null?fen(td-1.5,td):[],vol=td!=null?fen(td,tm):F;
    const sDec=dec?dec[3]:g(E[iL],'s'),kDec=dec?dec[5]:g(E[iL],'kmh');
    const pal=C.palierAuTemps(c)(tm),vC=C.vCroisiere(pal);
    const rTr=C.rayonMinTrace(route,sDec-150,sDec+60,40),rTrMort=C.rayonMinTrace(route,m[3]-100,m[3]+100,40);
    /* le sens du virage au decollage (derivee horizontale du cap, degres pour 100 m) */
    let dcap=null;if(route.P){const k=Math.max(1,Math.min(route.P.length-2,Math.round(sDec/route.pas)));const k0=Math.max(0,k-4),k1=Math.min(route.P.length-1,k+2);
      let d=route.P[k1][3]-route.P[k0][3];while(d>180)d-=360;while(d<-180)d+=360;dcap=d/((k1-k0)*route.pas)*100;}
    const latMax=avant.length?Math.max(...avant.map(e=>Math.abs(g(e,'lat'))))/rh:null;
    const steerPlein=part(avant,e=>Math.abs(g(e,'steer'))>=.95);
    /* sens du volant juste avant le bord : vers l'axe (+) ou vers le bord (-) */
    let volVersAxe=null;if(dec&&avant.length){const sl=Math.sign(dec[4]||0);volVersAxe=part(avant.slice(-5),e=>Math.sign(g(e,'steer'))===-sl&&Math.abs(g(e,'steer'))>.2);}
    L.push({pilote:pil,graine:P.graine,t:tm,carte,cause:m[2],palier:pal,
      vol_s:td!=null?+(tm-td).toFixed(2):null,decol:dec?dec[2]:null,decol_lat_rh:dec?+(Math.abs(dec[4])/rh).toFixed(2):null,decol_cote:dec?Math.sign(dec[4]):null,
      sol_avant_s:dec&&pose?+(td-pose[0]).toFixed(2):null,pose_lat_rh:pose?+(Math.abs(pose[3])/rh).toFixed(2):null,pose_vol_s:pose?pose[5]:null,
      decol_5s:nDec5,kmh_decol:kDec,kmh_mort:g(E[iL],'kmh'),v_sur_croisiere:+(kDec/3.6/vC).toFixed(2),
      nitro_avant:part(avant,e=>g(e,'nit')===1),nitro_vol:part(vol,e=>g(e,'nit')===1),
      volant_plein_avant:steerPlein,volant_vers_axe:volVersAxe,volant_plein_vol:part(vol,e=>Math.abs(g(e,'steer'))>=.95),
      lat_max_avant_rh:latMax!=null?+latMax.toFixed(2):null,drift_avant:part(avant,e=>g(e,'drift')===1),dessous_avant:part(avant,e=>g(e,'dessous')===1),
      rayon_trace_decol:rTr!=null?Math.round(rTr):null,rayon_tenable:Math.round(C.rayonMin(kDec/3.6)),dcap100:dcap!=null?+dcap.toFixed(1):null,
      rayon_trace_mort:rTrMort!=null?Math.round(rTrMort):null,
      mort_lat_rh:+(Math.abs(m[4])/rh).toFixed(2),mort_h:g(E[iL],'h'),ds_vol:dec?Math.round(m[3]-dec[3]):null,
      figure_vol:part(vol,e=>g(e,'m')===2)});}}
fs.writeFileSync(path.join(__dirname,'sorties','autopsie.json'),JSON.stringify(L,null,0).replace(/\},\{/g,'},\n{')+'\n');
console.log(L.length+' morts');
const K=['vol_s','decol_lat_rh','sol_avant_s','kmh_decol','v_sur_croisiere','nitro_avant','volant_plein_avant','lat_max_avant_rh','rayon_trace_decol','rayon_tenable','dcap100','mort_lat_rh','mort_h','ds_vol'];
console.log(['pil','carte','pal','decol'].concat(K).join('\t'));
for(const x of L)console.log([x.pilote.slice(0,3),x.carte,x.palier,x.decol].concat(K.map(k=>x[k]==null?'-':typeof x[k]==='number'?+x[k].toFixed(2):x[k])).join('\t'));
