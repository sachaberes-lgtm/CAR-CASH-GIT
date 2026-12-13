#!/usr/bin/env node
/* ===== LE DEPOUILLEMENT DE L'ESSAI « MURS » (29/11/2026, etude « murs des maps fermees » ; la prediction est dans prediction.md) =====
   Lit sorties/essai/<carte>-<bras>/*.json.gz. Par test (ville : temoin contre ville0 ; grotte : temoin contre cap15) et par bras : le temps de
   course, les morts contre le mur de la map (tour / roche) et les autres, les morts mur par minute avec leur intervalle de Poisson a 95 %
   (approximation de Wilson-Hilferty du khi-deux), les sorties par le bord par minute, la part du temps au sol a |cap| > 0,35 rad, les pieces par
   minute ; puis, graine par graine, qui vit le plus longtemps (un test du signe). usage : node analyser-essai.js -> stdout et sorties/essai/bilan.json */
'use strict';
const fs=require('fs'),path=require('path');const C=require('./commun');const DE=path.join(__dirname,'sorties','essai');
const z=1.959964,chi2=(p,nu)=>{if(nu<=0)return 0;const zz=p<.5?-z:z;return nu*Math.pow(1-2/(9*nu)+zz*Math.sqrt(2/(9*nu)),3);};
const ic=(k,m)=>[k===0?0:chi2(.025,2*k)/2/m,chi2(.975,2*k+2)/2/m];
const binom=(k,n)=>{let s=0;for(let i=0;i<=k;i++){let c=1;for(let j=0;j<i;j++)c=c*(n-j)/(j+1);s+=c;}return Math.min(1,2*s/Math.pow(2,n));};
const out={};
for(const [carte,var_] of [['ville','ville0'],['grotte','cap15']]){out[carte]={};const parG={};
  for(const bras of ['temoin',var_]){const D=path.join(DE,carte+'-'+bras);if(!fs.existsSync(D))continue;
    let s=0,mur=0,autres=0,bords=0,sol=0,trav=0,pieces=0,n=0;const cible=C.CIBLES[carte];
    for(const f of fs.readdirSync(D).filter(f=>/\.json\.gz$/.test(f))){const X=C.lire(path.join(D,f)),c=X.partie,col={};c.cols.forEach((k,i)=>col[k]=i);const E=c.ech,g=(e,k)=>e[col[k]];n++;
      const T=c.fin.t;s+=T;pieces+=X.resultat.pieces;(parG[f]=parG[f]||{})[bras]=T;
      for(const e of c.ev){if(e[1]==='mort'){if(e[2]===cible)mur++;else autres++;}if(e[1]==='decol'&&e[2]==='bord')bords++;}
      for(let i=1;i<E.length;i++){const a=E[i-1],b=E[i];if(g(a,'m')!==0||g(b,'m')!==0)continue;const dt=g(b,'t')-g(a,'t');if(dt<.05||dt>.2)continue;
        const v=g(b,'kmh')/3.6;if(v<30)continue;const cap=Math.abs(g(b,'lat')-g(a,'lat'))/dt/v;if(cap>1.5)continue;sol+=dt;if(cap>.35)trav+=dt;}}
    const mn=s/60,r={courses:n,minutes:+mn.toFixed(1),morts_mur:mur,morts_autres:autres,mur_par_min:+(mur/mn).toFixed(3),ic95:ic(mur,mn).map(x=>+x.toFixed(3)),
      bords_par_min:+(bords/mn).toFixed(2),travers_035:+(trav/Math.max(sol,1e-9)).toFixed(4),pieces_par_min:+(pieces/mn).toFixed(1)};
    out[carte][bras]=r;console.log(carte.padEnd(7)+bras.padEnd(8)+JSON.stringify(r));}
  const G=Object.values(parG).filter(o=>o.temoin!=null&&o[var_]!=null);const plus=G.filter(o=>o[var_]>o.temoin).length,moins=G.filter(o=>o[var_]<o.temoin).length;
  const p=binom(Math.min(plus,moins),plus+moins);out[carte].paires={n:G.length,variante_vit_plus:plus,variante_vit_moins:moins,p_signe:+p.toFixed(3)};
  console.log('  par graine : '+var_+' vit plus longtemps '+plus+' fois, moins '+moins+' fois sur '+G.length+' (test du signe, p = '+p.toFixed(3)+')');}
fs.writeFileSync(path.join(DE,'bilan.json'),JSON.stringify(out,null,1)+'\n');
