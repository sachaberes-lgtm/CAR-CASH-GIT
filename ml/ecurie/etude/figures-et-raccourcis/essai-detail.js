#!/usr/bin/env node
/* ===== L'ESSAI DE BON FONCTIONNEMENT, COURSE PAR COURSE (30/11/2026, etude « figures et raccourcis ») =====
   usage (racine du depot) : node ml/ecurie/etude/figures-et-raccourcis/essai-detail.js  (ecrit sorties/essai-detail.txt)
   Pour chaque course des pilotes ennui et flow : meme course que le temoin ou non (empreinte du jeu), duree, palier, cause de la fin ;
   ses vols de route calme partis du bord (la signature de la regle ennui) et les vols a figure ; la mort qui finit la course : d'ou partait le
   vol, sur route calme ou non, combien de temps apres le decollage. */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const K=require('./commun.js');
const L=[],lire=f=>JSON.parse(zlib.gunzipSync(fs.readFileSync(f)));
for(const pil of ['ennui','flow']){const D=path.join(__dirname,'parties',pil);if(!fs.existsSync(D))continue;
  for(const f of fs.readdirSync(D).filter(x=>x.endsWith('.json.gz')).sort()){
    const j=lire(path.join(D,f)),t=lire(path.join(path.resolve(K.DOSSIERS.temoin),f));
    const desc=x=>{const p=K.finVraie(x.partie),V=K.vols(p),M=V.filter(v=>v.mort);
      return {s:x.resultat.survie_s,pal:x.resultat.palier,cause:x.resultat.cause,vols:V.length,calmeBord:V.filter(v=>v.calme&&v.origine==='bord').length,
        avecFig:V.filter(v=>v.figs.length).length,payees:V.reduce((a,v)=>a+v.payees,0),racc:V.filter(v=>v.racc).length,
        morts:M.map(v=>`${v.carte} ${v.origine}${v.calme?' calme':v.interieur?' interieur':''} ${v.duree}s ${v.mort}`).join(' ; ')};};
    const a=desc(j),b=desc(t),meme=j.resultat.empreinte===t.resultat.empreinte;
    L.push(`${pil.padEnd(5)} ${f.slice(0,7)} ${meme?'MEME COURSE que le temoin':'differente'} | ${a.s} s (temoin ${b.s}) palier ${a.pal} (${b.pal}) | vols ${a.vols} (${b.vols}), route calme depuis le bord ${a.calmeBord} (${b.calmeBord}), a figure ${a.avecFig} (${b.avecFig}), payees ${a.payees} (${b.payees}), racc ${a.racc} (${b.racc})`);
    if(!meme)L.push(`      morts en vol : ${a.morts||'aucune'}   | temoin : ${b.morts||'aucune'} ; fin ${a.cause} (temoin ${b.cause})`);}}
fs.writeFileSync(path.join(__dirname,'sorties','essai-detail.txt'),L.join('\n')+'\n');console.log(L.slice(0,40).join('\n'));
