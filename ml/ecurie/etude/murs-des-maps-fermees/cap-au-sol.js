#!/usr/bin/env node
/* ===== LA CAISSE EN TRAVERS AU SOL : machine, temoin, Sacha (29/11/2026, etude « murs des maps fermees ») =====
   Aucune course jouee. Le cap de la caisse par rapport a la route, au sol, estime par (variation de lat / temps) / vitesse sur deux echantillons
   consecutifs (0,11 s) ; sur grotte, canyon et ville, par tranche de paliers : mediane de |cap|, part du temps au-dela de 0,2 et de 0,35 rad,
   et les « zigzags » : changements de sens de la vitesse laterale par seconde, quand elle depasse 5 % de la vitesse (au-dessous, c'est du bruit).
   usage : node cap-au-sol.js -> stdout */
'use strict';
const C=require('./commun');
const TR=n=>n<=9?'1-9':n<=20?'10-20':'21-30';
for(const p of ['sacha','machine','temoin']){const T={};
  for(const q of C.partiesDe(p)){const c=q.partie,col={};c.cols.forEach((k,i)=>col[k]=i);const E=c.ech,g=(e,k)=>e[col[k]],pal=C.palierAuTemps(c);
    let sgn=0;
    for(let i=1;i<E.length;i++){const a=E[i-1],b=E[i];const carte=((c.routes||[])[g(b,'r')]||{}).carte;if(!C.CIBLES[carte]||g(a,'m')!==0||g(b,'m')!==0||g(a,'r')!==g(b,'r')){sgn=0;continue;}
      const dt=g(b,'t')-g(a,'t');if(dt<.05||dt>.2){sgn=0;continue;}const v=Math.max(10,g(b,'kmh')/3.6);if(v<30)continue;
      const cap=(g(b,'lat')-g(a,'lat'))/dt/v;if(Math.abs(cap)>1.5)continue;
      const k=carte.replace('crypto','ville')+' '+TR(pal(g(b,'t'))),o=T[k]=T[k]||{n:0,s:0,c:[],c02:0,c035:0,inv:0};
      o.n++;o.s+=dt;o.c.push(Math.abs(cap));if(Math.abs(cap)>.2)o.c02++;if(Math.abs(cap)>.35)o.c035++;
      if(Math.abs(cap)>.05){const s=Math.sign(cap);if(sgn&&s!==sgn)o.inv++;sgn=s;}}}
  console.log('== '+p);
  for(const k of Object.keys(T).sort()){const o=T[k];o.c.sort((x,y)=>x-y);
    console.log('  '+k.padEnd(13)+' sol '+(o.s/60).toFixed(1).padStart(5)+' min | |cap| median '+o.c[Math.floor(o.c.length/2)].toFixed(3)+' | > 0,2 rad '+(100*o.c02/o.n).toFixed(1)+' % | > 0,35 rad '+(100*o.c035/o.n).toFixed(2)+' % | zigzags '+(o.inv/o.s).toFixed(2)+' /s');}}
