#!/usr/bin/env node
/* ===== LE RECOMPTE DE LA SESSION PRINCIPALE (30/11/2026) : un second chemin, sans commun.js ni juger.js =====
   Le controle surprise du 30/11 l'a note : l'etude de l'agent avait ete rangee apres une relecture de ses sorties, pas un recomptage.
   Ici chaque partie est relue a la main : le palier et la duree dans « resultat », les figures EN L'AIR (evenement fig) et les BUMPS
   (evenement bump) comptes a part dans « partie.ev » (les « figures payees » de l'etude melangent les deux).
   Difference graine par graine, moyenne, intervalle a 99 % (Student). Ecrit sorties/recompte-session.txt.
   usage (racine du depot) : node ml/ecurie/etude/vols-annonces/recompte-session.js */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const ICI=__dirname,FR=path.join(ICI,'..','figures-et-raccourcis','parties');
const OU={'voltige-marge-20':path.join(ICI,'parties','voltige-marge-20'),'voltige-marge-16':path.join(ICI,'parties','voltige-marge-16'),
  'voltige-3':path.join(FR,'voltige-3'),'suivi-temoin':path.join(FR,'suivi-temoin')};
const graine=i=>6000000+37*i;
function lire(nom,g){const f=path.join(OU[nom],g+'.json.gz');if(!fs.existsSync(f))return null;
  const d=JSON.parse(zlib.gunzipSync(fs.readFileSync(f)).toString('utf8')),r=d.resultat,ev=(d.partie&&d.partie.ev)||[];
  const min=r.survie_s/60;let fig=0,bump=0;for(const e of ev){if(e[1]==='fig')fig++;else if(e[1]==='bump')bump++;}
  return {palier:r.palier,survie:r.survie_s,figMin:fig/min,bumpMin:bump/min,air:r.cause==='air'?1:0};}
/* t de Student a 99,5 % (bilateral 99 %) : table courte, puis l'approximation normale corrigee */
function t995(dl){const T={5:4.032,11:3.106,23:2.807,47:2.685,95:2.629,143:2.611};if(T[dl])return T[dl];return 2.576+2.576*(1+2.576*2.576)/(4*dl);}
function diff(a,b,cle,lot){const d=[];for(const i of lot){const g=graine(i),x=lire(a,g),y=lire(b,g);if(x&&y)d.push([x[cle],y[cle]]);}
  const n=d.length,ma=d.reduce((s,v)=>s+v[0],0)/n,mb=d.reduce((s,v)=>s+v[1],0)/n,dd=d.map(v=>v[0]-v[1]),m=dd.reduce((s,v)=>s+v,0)/n;
  const sd=Math.sqrt(dd.reduce((s,v)=>s+(v-m)*(v-m),0)/(n-1)),e=t995(n-1)*sd/Math.sqrt(n),f=x=>(Math.round(x*100)/100).toFixed(2);
  return cle.padEnd(8)+' '+a+' '+f(ma)+'  '+b+' '+f(mb)+'  difference '+f(m)+'  ['+f(m-e)+' ; '+f(m+e)+']  ('+n+' graines)';}
const L=[];const dire=s=>{L.push(s);console.log(s);};
const neuf=[];for(let i=144;i<192;i++)neuf.push(i);
const tout=[];for(let i=48;i<192;i++)tout.push(i);
const CLES=['palier','figMin','bumpMin','survie'];
dire('== LES 48 GRAINES NEUVES (i = 144 a 191) ; figMin = figures EN L\'AIR par minute, bumpMin = bumps par minute');
for(const p of ['voltige-marge-20','voltige-marge-16']){for(const ref of ['voltige-3','suivi-temoin'])for(const c of CLES)dire('   '+diff(p,ref,c,neuf));dire('');}
dire('== voltige-3 CONTRE LE TEMOIN, sur ce lot puis sur toutes les graines neuves jouees (i = 48 a 191)');
for(const c of CLES)dire('   '+diff('voltige-3','suivi-temoin',c,neuf));
for(const c of CLES)dire('   '+diff('voltige-3','suivi-temoin',c,tout));
dire('');dire('== morts jauge d\'air vide, par course (toutes causes de vol confondues) sur les 48 graines neuves');
for(const p of Object.keys(OU)){let n=0,a=0;for(const i of neuf){const x=lire(p,graine(i));if(x){n++;a+=x.air;}}dire('   '+p.padEnd(18)+a+' sur '+n);}
fs.writeFileSync(path.join(ICI,'sorties','recompte-session.txt'),L.join('\n')+'\n');
