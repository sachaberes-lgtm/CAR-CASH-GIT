#!/usr/bin/env node
/* ===== LIRE UNE SONDE AUTOUR D'UNE MORT (29/11/2026, etude « murs des maps fermees ») =====
   Imprime, decision par decision, les N secondes avant chaque mort cible d'une course sondee : ou est la caisse, ce que disent les yeux du
   virage, de la tenue de route, du mur, des sorties et du radar, et ce que le pilote a commande. Les temps de la vue (vue.t) comptent le temps
   mort de la seconde chance : on cale chaque mort sur la derniere decision avant elle par l'abscisse s, pas par t.
   usage : node lire-sonde.js --pilote temoin --graine 6000962 [--avant 3] */
'use strict';
const path=require('path');const C=require('./commun');
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:d;};
const PIL=opt('pilote'),G=+opt('graine'),AV=+opt('avant',3);
const S=C.lire(path.join(__dirname,'sorties','sondes',PIL+'-'+G+'.json.gz')),D=S.decisions;
const f=x=>x==null?'-':typeof x==='number'?(Math.abs(x)>=100?Math.round(x):+x.toFixed(2)):x;
/* les morts : les « fins de vie » = une decision suivie d'un trou de plus de 1 s, ou la derniere */
const fins=[];for(let i=0;i<D.length;i++){if(i===D.length-1||D[i+1].t-D[i].t>1)fins.push(i);}
for(const iF of fins){const tF=D[iF].t;console.log('=== fin de vie a vue.t='+tF+' ('+D[iF].carte+')');
  for(let i=0;i<=iF;i++){const x=D[i];if(x.t<tF-AV)continue;
    const o=x.ordre||{},vg=x.virage||{},tn=x.tenue||{};
    let l='t '+f(x.t)+(x.vol?' VOL '+f(x.vol.t):' sol')+' s '+f(x.s)+' lat '+f(x.lat)+' cap '+f(x.cap)+' v '+f(x.v)+' p'+x.pal+' nit '+x.nitroOn+(x.glisse?' GLISSE':'')+(x.rebond?' REBOND':'');
    if(!x.vol)l+=' | rMin '+f(x.rayonMin)+' vir d'+f(vg.d)+' r'+f(vg.rayon)+' vSure '+f(vg.vSure)+' marge '+f(vg.marge)+' braq '+f(vg.braquage)+
      ' | tenue '+(tn.tient===false?'LACHE t'+f(tn.t)+' cote '+tn.cote+(tn.mur?' MUR':'')+(tn.mortel?' MORTEL':''):'tient')+(x.mur&&x.mur.ici?' | MUR ici bord '+f(x.mur.bord):'')+(x.couloir?' | couloir '+f(x.couloir.d0)+'-'+f(x.couloir.d1):'');
    else l+=' | proche lat '+f(x.vol.proche&&x.vol.proche.lat)+' haut '+f(x.vol.proche&&x.vol.proche.haut)+' axe '+f(x.vol.proche&&x.vol.proche.axe)+' | radar '+(x.vol.radar||[]).filter(r=>r).map(r=>r[0]+':'+r[1]+(r[1]==='choc'?f(r[2]):'')).join(' ');
    l+=' || ordre '+JSON.stringify(o);
    if(x.sorties)l+=' | sorties '+Object.entries(x.sorties).map(([k,s])=>k+':'+(s?(s.issue||'')+'t'+f(s.t)+'['+(s.rayons||[]).filter(r=>r).map(r=>r[0]+'>'+r[1]).join(',')+']':'-')).join(' ');
    console.log(l);}}
