#!/usr/bin/env node
/* ===== CHOISIR LA COURSE A MONTRER (30/11/2026, session principale) : les courses d'un pilote « voltige » ou l'on voit le plus de sorties voulues =====
   Pour chaque course du pilote : sa duree, son palier, sa fin, ses figures payees, et ses sorties voulues de la regle (volees, posees, mortes),
   lues dans les notes du suivi. Ce n'est PAS une course moyenne : c'est une course choisie pour montrer le geste.
   usage (racine du depot) : node ml/ecurie/etude/figures-et-raccourcis/choisir-video.js voltige-3   (ecrit sorties/choisir-video-<pilote>.txt) */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const RACINE=path.resolve(__dirname,'..','..','..','..');
const {volsDe}=require(path.join(RACINE,'ml','bot','voltige.js'));
const pil=process.argv[2]||'voltige-3',d=path.join(__dirname,'parties',pil),L=[];
for(const x of fs.readdirSync(d).filter(x=>x.endsWith('.json.gz'))){const j=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(d,x))).toString('utf8')),r=j.resultat,V=volsDe(j.partie);
  const K=Object.keys(r.declenchements||{}),dec=K.filter(k=>k.indexOf('D|')===0).map(k=>k.split('|')),eng=K.filter(k=>k.indexOf('V|E|')===0).map(k=>k.split('|'));
  let voles=0,poses=0,morts=0,figs=0;
  for(const e of eng){const q=dec.find(q=>q[2]==='1'&&q[3]===e[2]);if(!q)continue;let b=null,bd=.6;for(const v of V){const dd=Math.abs(v.t-(+q[1]));if(dd<bd){bd=dd;b=v;}}
    if(!b)continue;voles++;if(b.mort)morts++;else{poses++;figs+=(b.figs||[]).length;}}
  let pay=0;for(const e of j.partie.ev||[])if(e[1]==='figure_payee')pay+=(e[2]||1);
  const cartes=[...new Set((j.partie.routes||[]).map(o=>o.carte))].join('>');
  L.push({graine:r.graine,duree:r.survie_s,palier:r.palier,cause:r.cause,payees:pay,racc:V.filter(v=>!v.mort&&v.gain>=60).length,voles:voles,poses:poses,morts:morts,figs:figs,cartes:cartes});}
L.sort((a,b)=>b.poses-a.poses||b.payees-a.payees);
const T=L.slice(0,12).map(o=>o.graine+' : '+o.duree+' s, palier '+o.palier+', fin '+o.cause+' ; sorties voulues volees '+o.voles+' (posees '+o.poses+', mortes '+o.morts+', '+o.figs+' figures) ; figures payees '+o.payees+' ; raccourcis '+o.racc+' ; '+o.cartes);
fs.writeFileSync(path.join(__dirname,'sorties','choisir-video-'+pil+'.txt'),T.join('\n')+'\n');console.log(T.join('\n'));
