#!/usr/bin/env node
/* ===== LES SORTIES DE machine AUX PALIERS 21 A 30, VUES DE L'INTERIEUR (29/11/2026, etude « murs des maps fermees ») =====
   Lit les sondes de machine. Chaque sortie par le bord (decision au sol puis decision en vol) sur grotte ou canyon, palier 21 ou plus, rangee
   par la PREMIERE raison qui convient, regardee dans les 1,5 s d'avant :
     voulue    : le pilote commandait un volant (sortie de sous la dalle ou raccourci) ;
     rebond    : la caisse sortait d'un vol fini il y a moins de 1 s ;
     limite    : les yeux annoncaient un virage proche (moins de 1,5 s) que la vitesse ne tient pas (braquage > 1 ou marge < 0) ;
     ligne     : la caisse etait deja a plus de 18 m de l'axe (au-dela de la ligne la plus excentree que le pilote vise) 1 s avant ;
     autre.
   Pour chacune : mortelle ou non, l'angle de cap le plus grand, la vitesse / vSure. usage : node bilan-machine.js */
'use strict';
const fs=require('fs'),path=require('path');const C=require('./commun');const DS=path.join(__dirname,'sorties','sondes');
const L=[];
for(const f of fs.readdirSync(DS).filter(f=>/^machine-.*\.json\.gz$/.test(f))){const S=C.lire(path.join(DS,f)),D=S.decisions;
  const garde=C.lire(path.join(C.PARTIES,'machine',S.graine+'.json.gz')).partie,morts=garde.ev.filter(e=>e[1]==='mort');
  const fins=[];for(let i=0;i<D.length;i++)if(i===D.length-1||D[i+1].t-D[i].t>1)fins.push(i);
  for(let i=1;i<D.length;i++){const a=D[i-1],b=D[i];if(a.vol||!b.vol||(a.carte!=='grotte'&&a.carte!=='canyon')||!(a.pal>=21))continue;
    let j=i;while(j<D.length&&D[j].vol&&!fins.includes(j))j++;const kF=fins.indexOf(j);const mort=kF>=0&&j<D.length&&D[j].vol?morts[kF]:null;
    const fatal=!!(mort&&mort[2]===C.CIBLES[a.carte]);
    const W=[];for(let k=i-1;k>=0&&!D[k].vol&&D[k].t>a.t-1.5;k--)W.push(D[k]);
    let k0=i-1;while(k0>=0&&!D[k0].vol)k0--;const depuisVol=k0>=0?a.t-D[k0].t:99;
    const voulue=W.some(x=>x.ordre&&x.ordre.volant!=null&&x.ordre.ligne==null);
    const limite=W.some(x=>x.virage&&x.virage.d!=null&&x.virage.d<x.v*1.5&&(x.virage.braquage>1||x.virage.marge<0));
    const W1=W.filter(x=>x.t<=a.t-.9);const ligne=W1.length&&Math.abs(W1[0].lat)>18;
    /* (ajout) un S : dans la fenetre, la route devant tourne d'un cote puis de l'autre (deux virages de plus de 0,1 rad de sens opposes) */
    const enS=W.some(x=>Array.isArray(x.route)&&x.route.some(r=>r>.1)&&x.route.some(r=>r<-.1))||new Set(W.filter(x=>x.virage&&x.virage.d!=null&&x.virage.d<x.v*1.5).map(x=>x.virage.sens)).size>1;
    const raison=voulue?'voulue':depuisVol<1?'rebond':limite?'limite':ligne?'ligne':'autre';
    L.push({graine:S.graine,t:a.t,carte:a.carte,pal:a.pal,fatal,raison,S:enS,capMax:Math.max(...W.map(x=>Math.abs(x.cap||0)),0),v:a.v});}}
const R=['voulue','rebond','limite','ligne','autre'];
console.log('toutes : dans un S '+L.filter(x=>x.S).length+' (mortelles '+L.filter(x=>x.S&&x.fatal).length+')');
console.log('machine, paliers 21-30, grotte + canyon, '+new Set(L.map(x=>x.graine)).size+' courses sondees : '+L.length+' sorties par le bord, '+L.filter(x=>x.fatal).length+' mortelles');
for(const r of R){const X=L.filter(x=>x.raison===r);const c=X.map(x=>x.capMax).sort((p,q)=>p-q);
  console.log('  '+r.padEnd(7)+' sorties '+String(X.length).padStart(3)+' | mortelles '+X.filter(x=>x.fatal).length+' | dans un S '+X.filter(x=>x.S).length+' | cap max median '+(c.length?c[Math.floor(c.length/2)].toFixed(2):'-'));}
fs.writeFileSync(path.join(__dirname,'sorties','bilan-machine.json'),JSON.stringify(L)+'\n');
