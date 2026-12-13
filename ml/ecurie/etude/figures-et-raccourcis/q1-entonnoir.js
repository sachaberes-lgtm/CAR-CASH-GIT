#!/usr/bin/env node
/* ===== QUESTION 1 : L'ENTONNOIR DU RACCOURCI ET LA BARRE DE FLOW, LUS DANS LE CARNET DU PILOTE A JOURNAL (30/11/2026) =====
   usage (racine du depot) : node ml/ecurie/etude/figures-et-raccourcis/q1-entonnoir.js
   Lit parties/journal/*.json.gz (les courses du pilote a journal) ; compare d'abord chacune a la course enregistree du temoin (memes
   empreintes du jeu et des touches = meme course). Puis additionne le carnet (resultat.declenchements) : une entree = une decision (0,1 s).
   « P » = maps permises (nuages, ville, espace), « I » = maps interdites (grotte, jade, canyon). Ecrit sorties/q1-entonnoir.txt et .json. */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const K=require('./commun.js');
const DJ=path.join(__dirname,'parties','journal'),DT=K.DOSSIERS.temoin;
const L=[],J={courses:[]};const dire=s=>L.push(s);
const C=Object.create(null);let vols=[],min=0;
for(const f of fs.readdirSync(DJ).filter(x=>x.endsWith('.json.gz')).sort()){
  const j=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(DJ,f)))),t=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(DT,f)))).resultat,r=j.resultat;
  const meme=r.empreinte===t.empreinte&&r.empreinteTouches===t.empreinteTouches;
  J.courses.push({graine:r.graine,survie:r.survie_s,meme:meme});dire(`course ${r.graine} : ${r.survie_s} s, palier ${r.palier} ; empreintes jeu ${r.empreinte}/${t.empreinte} touches ${r.empreinteTouches}/${t.empreinteTouches} : ${meme?'MEME COURSE que le temoin':'DIFFERENTE'}`);
  for(const k in r.declenchements)C[k]=(C[k]||0)+r.declenchements[k];
  const p=K.finVraie(j.partie);vols.push(...K.vols(p));}
const n=k=>C[k]||0,s=k=>K.r(n(k)/10,0);   /* secondes */
for(const g of ['P','I']){const sec=n('D:'+g+':sol')/10,mn=sec/60,pm=k=>K.r(n(k)/mn);   /* par minute de route */
  const o={minutes_sol:K.r(mn,1)};J[g]=o;
  dire(`== ${g==='P'?'MAPS PERMISES':'MAPS INTERDITES'} : ${K.r(mn,1)} min au sol, ${K.r(n('D:'+g+':vol')/600,1)} min en vol (decisions en vol)`);
  const part=k=>K.r(100*n(k)/Math.max(1,n('S:'+g)),0)+' %';
  dire(`  part du temps au sol : permis ${part('S:'+g+':permis')} | virage ${part('S:'+g+':virage')} | troncon offert ${part('S:'+g+':offre')} | regarde ${part('S:'+g+':regarde')} | couloir ${part('S:'+g+':couloir')} | carte interdite ${part('S:'+g+':carteInterdite')} | dessous ${part('S:'+g+':dessous')} | glisse ${part('S:'+g+':glisse')} | rebond ${part('S:'+g+':rebond')}`);
  for(const ctx of ['virage','calme','nonpermis']){const q='R:'+g+':'+ctx+':';
    const fil=['Attente','Gain','Axe','Tmin','Tmax','Chute','Air','Bord','Jumeau'];
    o[ctx]={pose_ep_min:pm('ep:'+q+'pose'),passe_ep_min:pm('ep:'+q+'passe'),plaisir_ep_min:pm('ep:'+q+'plaisir'),seul:{},echoue_s:{}};
    for(const f of fil){o[ctx].seul[f]=pm('ep:'+q+'seul:'+f);o[ctx].echoue_s[f]=s(q+'echoue:'+f);}
    dire(`  ${ctx.padEnd(9)} episodes/min : une pose propre proposee ${o[ctx].pose_ep_min} | toutes les conditions passent ${o[ctx].passe_ep_min} | sortie plaisir possible ${o[ctx].plaisir_ep_min}`);
    dire(`  ${''.padEnd(9)} bloquee par CE SEUL filtre (episodes/min) : `+fil.filter(f=>o[ctx].seul[f]).map(f=>f+' '+o[ctx].seul[f]).join(' · '));}
  o.engage_min=pm('S:'+g+':engage');o.engage_virage=n('S:'+g+':engage:virage');o.engage_autre=n('S:'+g+':engage:autre');
  dire(`  engagements voulus : ${n('S:'+g+':engage')} (${o.engage_min}/min ; ${o.engage_virage} dans un virage, ${o.engage_autre} sur un troncon offert ou ailleurs)`);
  /* LA BARRE DE FLOW */
  const tot=n('D:'+g+':sol')+n('D:'+g+':vol')+n('D:'+g+':boom'),pf=k=>K.r(100*n(k)/Math.max(1,tot),0);
  o.flow={plein_pct:pf('F:'+g+':plein'),niveaux:[0,1,2,3,4].map(l=>pf('F:'+g+':lv'+l)),dixiemes:[...Array(10).keys()].map(i=>pf('F:'+g+':v'+i)),
    baisse_sol_s:s('Fp:'+g+':sol'),baisse_sol_nitro_s:s('Fp:'+g+':sol:nitro'),baisse_vol_s:s('Fp:'+g+':vol'),hausse_sol_s:s('Fg:'+g+':sol'),hausse_vol_s:s('Fg:'+g+':vol'),
    chutes:Object.keys(C).filter(k=>k.startsWith('Fchute:'+g)).map(k=>k.slice(9)+' '+C[k]).join(' · '),pertes_niveau:Object.keys(C).filter(k=>k.startsWith('Fniv:'+g)).map(k=>k.slice(7)+' '+C[k]).join(' · ')};
  dire(`  FLOW : pleine ${o.flow.plein_pct} % du temps | niveaux 0-4 : ${o.flow.niveaux.join(' / ')} % | par dixieme de barre : ${o.flow.dixiemes.join(' ')} %`);
  dire(`  FLOW : baisse au sol ${o.flow.baisse_sol_s} s (dont nitro allumee ${o.flow.baisse_sol_nitro_s} s), en vol ${o.flow.baisse_vol_s} s | monte au sol ${o.flow.hausse_sol_s} s, en vol ${o.flow.hausse_vol_s} s`);
  dire(`  FLOW : chutes de plus de 20 points en 0,1 s : ${o.flow.chutes||'aucune'} | niveaux perdus : ${o.flow.pertes_niveau||'aucun'}`);}
/* ce que ces courses donnent en raccourcis et figures (pour situer ces 7 courses parmi les 48) */
for(const g of ['P','I']){const W=vols.filter(v=>(g==='P')===!K.INTERDITES[v.carte]);dire(`  vols ${g} : ${W.length}, raccourcis ${W.filter(v=>v.racc).length}, morts en vol ${W.filter(v=>v.mort).length}`);}
fs.writeFileSync(path.join(__dirname,'sorties','q1-entonnoir.txt'),L.join('\n')+'\n');fs.writeFileSync(path.join(__dirname,'sorties','q1-entonnoir.json'),JSON.stringify({J:J,carnet:C},null,1));
console.log(L.slice(0,40).join('\n'));
