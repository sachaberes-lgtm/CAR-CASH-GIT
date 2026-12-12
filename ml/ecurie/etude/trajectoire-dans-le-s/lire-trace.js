#!/usr/bin/env node
/* ===== LIRE UNE TRACE DE LA MINE (1/12/2026, etude trajectoire-dans-le-s) =====
   Lit traces/<nom>.json (ecrit par epreuve-trace.js) et montre, decision par decision entre --de et --a metres : ou est la caisse (ecart, cap), ce que la
   route fait SOUS elle (lacetRoute) et ce qu'elle fera 54, 107 et 160 m plus loin (calcule sur v.route), le volant demande, le volant du jeu, et le lacet
   que la caisse prend vraiment. Verifie aussi le lien entre v.route et lacetRoute (signe et echelle). Aucune course.
   usage : node ml/ecurie/etude/trajectoire-dans-le-s/lire-trace.js traces/champion-11300301.json [--de 1400] [--a 2400] */
'use strict';
const fs=require('fs'),path=require('path');
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?+A[i+1]:d;};
const j=JSON.parse(fs.readFileSync(path.resolve(__dirname,A[0]),'utf8')),DE=opt('de',1400),AA=opt('a',2500);
/* la courbure de la route a la distance D devant, tiree de v.route (l'angle cumule de la route a 30, 60, 100... m) : la pente du morceau qui contient D */
function courbure(route,D){let d0=0,a0=0;for(const [d,a] of route){if(D<=d)return (a-a0)/(d-d0);d0=d;a0=a;}return 0;}
const r2=x=>x==null?'   -  ':(x>=0?' ':'')+x.toFixed(2);
/* 1. le lien v.route / lacetRoute : lacetRoute devrait valoir k x courbure(15 m) x vitesse ; on cherche k (signe et echelle) par moindres carres */
{let sxy=0,sxx=0,n=0;for(const d of j.decisions){if(!d.route||!d.route.length)continue;const x=courbure(d.route,15)*d.v,y=d.lacetRoute;if(Math.abs(x)<.02&&Math.abs(y)<.02)continue;sxy+=x*y;sxx+=x*x;n++;}
  console.log('lien : lacetRoute = k x (angle de v.route sur 30 m / 30) x vitesse ; k = '+(sxx?(sxy/sxx).toFixed(3):'?')+' sur '+n+' decisions');}
console.log(path.basename(A[0])+' ; mort : '+JSON.stringify(j.mort));
console.log('   s     ecart   cap   vit | route: ici  +0,1s  +0,2s  +0,3s | lacetMax | ordre(ligne ou volant) frein | volantJeu  touches | virage d  sens rayon vSure');
const img=new Map();for(const r of j.images)img.set(Math.round(r[2]),r);
let prev=null;
for(const d of j.decisions){if(d.s<DE||d.s>AA)continue;
  const k=x=>courbure(d.route,x)*d.v,ici=d.lacetRoute;
  /* l'image la plus proche de cette decision */
  let im=null,best=1e9;for(const r of j.images){const e=Math.abs(r[2]-d.s);if(e<best){best=e;im=r;}}
  const o=d.ordre||{},vg=d.virage;
  console.log(String(Math.round(d.s)).padStart(6)+' '+r2(d.lat).padStart(7)+' '+r2(d.cap)+' '+String(Math.round(d.v)).padStart(5)+' |      '+r2(ici)+' '+r2(k(d.v*.1))+' '+r2(k(d.v*.2))+' '+r2(k(d.v*.3))+' |  '+r2(d.lacetMax)+'   | '+
    (o.volant!=null?'volant '+r2(o.volant):'ligne '+r2(o.ligne))+(o.nitro?' N':'  ')+(o.manche>0?' FREIN':'      ')+' |  '+r2(d.volant)+'   '+(im?(im[7]?'G':'.')+(im[8]?'D':'.')+(im[9]?'B':'.')+(im[10]?'N':'.'):'????')+
    ' | '+(vg?String(vg.d).padStart(5)+' '+String(vg.sens).padStart(3)+' '+String(vg.rayon).padStart(5)+' '+String(Math.round(vg.vSure)).padStart(5):'   -'));
  prev=d;}
/* 2. les images hors route (mode != drive) dans la fenetre */
const vols=[];let enVol=false;for(const r of j.images){if(r[2]<DE||r[2]>AA)continue;const v=r[1]!=='drive';if(v&&!enVol)vols.push({s:r[2],lat:r[3],cap:r[4],v:r[6]});enVol=v;}
console.log('decollages dans la fenetre : '+(vols.map(v=>'s='+Math.round(v.s)+' ecart '+v.lat+' cap '+v.cap+' a '+Math.round(v.v)+' m/s').join(' ; ')||'aucun'));
