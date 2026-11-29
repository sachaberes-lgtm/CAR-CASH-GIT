#!/usr/bin/env node
/* ===== QUESTION 1 : LE FAIT TIENT-IL ? (29/11/2026, session principale) =====
   Aucune course jouee. Refait, par un script independant de traversees.js, le compte des visites, traversees et morts par map et par palier,
   et le groupement des morts le long de la route (abscisse de la derniere lecture au sol avant la mort).
   Puis les morts NATURELLES du pilote machine (48 parties gardees de l'essai du handicap) dans la grotte et le canyon : palier au moment de la
   mort, abscisse de la sortie, longueur de la route, et les accidents du trace (« mods ») a cet endroit.
   usage (depuis ce dossier) : node compte.js     sortie : sorties/compte.json et sorties/compte.txt */
'use strict';
const fs=require('fs'),path=require('path');
const K=require('./commun'),C9=require(path.join(K.ETUDE,'murs-des-maps-fermees','commun'));
const L=[],say=s=>{L.push(s);console.log(s);},out={epreuves:{},naturel:{}};
const SIX=['machine'].concat(K.VARIANTES);
function tableau(titre,pilotes,N){
  const E=K.epreuves(pilotes,[N]);if(!E.length)return;const parMap={};
  for(const e of E)for(const v of e.visites){const o=parMap[v.carte]=parMap[v.carte]||{visites:0,traversees:0,mortes:0,coupees:0,s:[]};
    o.visites++;o[v.fin==='traversee'?'traversees':v.fin==='morte'?'mortes':'coupees']++;if(v.fin==='morte')o.s.push(v.sMort);}
  say('\n'+titre+' — palier '+N+' ('+E.length+' epreuves valides)');
  say('map | visites | traversees en vie | mortes | coupees a 300 s | mort : mediane (1er-3e quart) en m | avant 3 000 m | entre 1 500 et 2 300 m');
  for(const c of Object.keys(parMap).sort((a,b)=>parMap[b].mortes-parMap[a].mortes)){const o=parMap[c];
    say([c,o.visites,o.traversees,o.mortes,o.coupees,o.s.length?K.med(o.s)+' ('+K.quart(o.s,.25)+'-'+K.quart(o.s,.75)+')':'-',
      o.s.filter(x=>x<3000).length+' sur '+o.s.length,o.s.filter(x=>x>=1500&&x<=2300).length+' sur '+o.s.length].join(' | '));}
  out.epreuves[titre+'|'+N]=parMap;}
for(const N of [30,26,22,16])tableau('six pilotes a main machine',SIX,N);
tableau('machine seul',['machine'],26);
for(const N of [30,26,22,19,16,13,11,9,7])tableau('c0025 (sa main d origine)',['c0025'],N);

/* ----- les morts naturelles du pilote machine ----- */
say('\nMORTS NATURELLES DU PILOTE MACHINE (48 parties gardees ; la sortie = le dernier decollage dans les 3 s avant la mort, sinon la mort)');
const P=C9.partiesDe('machine'),nat=[];
for(const g of P){const c=g.partie,pal=C9.palierAuTemps(c),cols=c.cols,iR=cols.indexOf('r');
  /* l'entree sur chaque route : premier echantillon de la route r */
  const entree={};for(const e of c.ech){if(entree[e[iR]]===undefined)entree[e[iR]]=e[0];}
  for(const m of c.ev.filter(e=>e[1]==='mort')){const t=m[0];let r=null;for(const e of c.ech){if(e[0]>t)break;r=e[iR];}
    const route=c.routes[r];if(!route)continue;const carte=route.carte;
    const dec=c.ev.filter(e=>e[1]==='decol'&&e[0]<=t&&e[0]>=t-3).pop();
    const sSortie=dec?dec[3]:m[3];
    const mods=(route.mods||[]).filter(x=>sSortie>=x[0]-100&&sSortie<=x[1]+100).map(x=>x[2]||'sans-nom');
    nat.push({graine:g.graine,carte,cause:m[2],palier:pal(t),r,L:route.L,sMort:m[3],sSortie,depuisEntree_s:+(t-entree[r]).toFixed(2),mods});}}
for(const carte of ['grotte','canyon']){const M=nat.filter(x=>x.carte===carte);
  for(const [a,b] of [[1,10],[11,20],[21,25],[26,30]]){const m=M.filter(x=>x.palier>=a&&x.palier<=b),s=m.map(x=>x.sSortie);if(!m.length)continue;
    say(carte+' paliers '+a+'-'+b+' : '+m.length+' morts ; sortie mediane '+K.med(s)+' m ('+K.quart(s,.25)+'-'+K.quart(s,.75)+') ; avant 3 000 m : '+s.filter(x=>x<3000).length+' sur '+m.length+
      ' ; entre 1 500 et 2 300 m : '+s.filter(x=>x>=1500&&x<=2300).length+' ; depuis l entree, mediane '+K.med(m.map(x=>x.depuisEntree_s))+' s');}
  for(const x of M.filter(x=>x.palier>=21))say('   '+carte+' graine '+x.graine+' palier '+x.palier+' cause '+x.cause+' sortie '+x.sSortie+' / '+x.L+' m, '+x.depuisEntree_s+' s apres l entree, accident(s) la : '+(x.mods.join(',')||'aucun'));}
out.naturel=nat;
fs.writeFileSync(path.join(__dirname,'sorties','compte.json'),JSON.stringify(out,null,1)+'\n');
fs.writeFileSync(path.join(__dirname,'sorties','compte.txt'),L.join('\n')+'\n');
