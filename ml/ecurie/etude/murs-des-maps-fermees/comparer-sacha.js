#!/usr/bin/env node
/* ===== CE QUE FAIT SACHA DANS LA GROTTE, LE CANYON ET LA VILLE, CONTRE LES BOTS (29/11/2026, etude « murs des maps fermees ») =====
   Aucune course jouee. Les parties des joueurs au clavier (ml/bot/etalon, lues par partiesJoueurs de ml/bot/mesures.js, celles au doigt
   ecartees comme dans l'etude grotte-canyon) contre machine et temoin, sur chaque map fermee et par tranche de paliers : temps roule, vitesse
   rapportee a la croisiere du palier (mediane au sol), nitro tenue au sol, |ecart a l'axe| au sol (mediane, part au-dela de 0,7 demi-largeur),
   volant a fond au sol, sorties par le bord et sauts par minute, part de temps en vol, morts contre le decor et morts par minute.
   usage : node comparer-sacha.js -> stdout et sorties/comparer-sacha.json */
'use strict';
const fs=require('fs'),path=require('path');const C=require('./commun');
const BOT=path.join(C.RACINE,'ml','bot'),{partiesJoueurs}=require(path.join(BOT,'mesures'));
const D=path.join(BOT,'etalon');
const lus=fs.readdirSync(D).filter(x=>x.endsWith('.json')).map(x=>({nom:x,j:JSON.parse(fs.readFileSync(path.join(D,x),'utf8'))}));
const PJ=partiesJoueurs(lus).parties;
const joueurs=PJ.filter(c=>{const k=(c.cols||[]).indexOf('doigt');return !(k>=0&&c.ech.some(e=>e[k]));});
const lots={sacha:joueurs,machine:C.partiesDe('machine').map(q=>q.partie),temoin:C.partiesDe('temoin').map(q=>q.partie)};
const TR=n=>n<=9?'1-9':n<=20?'10-20':'21-30';
const out={parties_joueurs:joueurs.length,parties_doigt_ecartees:PJ.length-joueurs.length,lots:{}};
const med=a=>{a=a.slice().sort((p,q)=>p-q);return a.length?a[Math.floor(a.length/2)]:null;};
for(const [nom,P] of Object.entries(lots)){const T={};
  for(const c of P){const col={};c.cols.forEach((k,i)=>col[k]=i);const E=c.ech,g=(e,k)=>e[col[k]],pal=C.palierAuTemps(c),ev=c.ev||[];
    const carteE=e=>((c.routes||[])[g(e,'r')]||{}).carte;
    for(let i=1;i<E.length;i++){const e=E[i],carte=carteE(e);if(!C.CIBLES[carte])continue;const dt=g(e,'t')-g(E[i-1],'t');if(dt<=0||dt>.5)continue;
      const n=pal(g(e,'t')),k=carte.replace('crypto','ville')+' '+TR(n),o=T[k]=T[k]||{s:0,sSol:0,vr:[],lat:[],nit:0,plein:0,vol:0,bord:0,saut:0,morts:0,mortsAutres:0};
      o.s+=dt;if(g(e,'m')===0){o.sSol+=dt;o.vr.push(g(e,'kmh')/3.6/C.vCroisiere(n));o.lat.push(Math.abs(g(e,'lat'))/28);if(g(e,'nit')===1)o.nit+=dt;if(Math.abs(g(e,'steer'))>=.95)o.plein+=dt;}else o.vol+=dt;}
    for(const x of ev){if(x[1]!=='decol'&&x[1]!=='mort')continue;let e0=E[0];for(const e of E){if(g(e,'t')>x[0])break;e0=e;}const carte=carteE(e0);if(!C.CIBLES[carte])continue;
      const k=carte.replace('crypto','ville')+' '+TR(pal(x[0]));const o=T[k];if(!o)continue;
      if(x[1]==='decol'){if(x[2]==='bord')o.bord++;else if(x[2]==='saut')o.saut++;}else if(x[2]===C.CIBLES[carte])o.morts++;else o.mortsAutres++;}}
  out.lots[nom]={};console.log('== '+nom+(nom==='sacha'?' ('+joueurs.length+' parties au clavier)':''));
  for(const k of Object.keys(T).sort()){const o=T[k],mn=o.s/60;
    const r={minutes:+mn.toFixed(1),v_sur_croisiere_med:+(med(o.vr)||0).toFixed(2),nitro_sol:+(o.nit/Math.max(o.sSol,1e-9)).toFixed(2),lat_med:+(med(o.lat)||0).toFixed(2),
      lat_sup_07:+(o.lat.filter(x=>x>.7).length/Math.max(1,o.lat.length)).toFixed(3),volant_plein_sol:+(o.plein/Math.max(o.sSol,1e-9)).toFixed(2),part_vol:+(o.vol/o.s).toFixed(2),
      bords_min:+(o.bord/Math.max(mn,1e-9)).toFixed(1),bords:o.bord,sauts_min:+(o.saut/Math.max(mn,1e-9)).toFixed(1),morts_mur:o.morts,morts_autres:o.mortsAutres,morts_mur_min:mn>=1?+(o.morts/mn).toFixed(2):null};
    out.lots[nom][k]=r;console.log('  '+k.padEnd(14)+' '+JSON.stringify(r));}}
fs.writeFileSync(path.join(__dirname,'sorties','comparer-sacha.json'),JSON.stringify(out,null,1)+'\n');
