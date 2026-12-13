#!/usr/bin/env node
/* ===== CE QUE LE PILOTE VOYAIT A CHAQUE SORTIE PAR LE BORD (29/11/2026, etude « murs des maps fermees ») =====
   Lit les sondes (sorties/sondes/*.json.gz, ecrites par sonde.js). Une « sortie » = une decision au sol suivie d'une decision en vol, sur
   grotte, canyon ou ville. Pour chacune, a la derniere decision au sol : le virage que les yeux annoncent (rayon, vSure = la vitesse au-dessus
   de laquelle l'axe ne se tient plus, braquage demande : au-dessus de 1 il ne passe pas), la tenue de route (depuis combien de temps elle
   annoncait le bord, et si ce bord est un mur mortel), le mur de couloir, ce que le pilote commandait (une ligne = il suit la route ; un volant
   = il a engage une sortie voulue), la nitro. A la premiere decision en vol : combien de rayons du radar se posent (un vol rattrapable) et le
   choc le plus proche. Mortelle = la vie finit dans ce vol, par la cause mur de la map (les morts de la partie gardee, dans l'ordre).
   usage : node bilan-sondes.js -> stdout et sorties/bilan-sondes.json */
'use strict';
const fs=require('fs'),path=require('path');const C=require('./commun');
const DS=path.join(__dirname,'sorties','sondes');const L=[];
for(const f of fs.readdirSync(DS).filter(f=>/\.json\.gz$/.test(f)).sort()){const S=C.lire(path.join(DS,f)),D=S.decisions;
  const garde=C.lire(path.join(C.PARTIES,S.pilote,S.graine+'.json.gz')).partie,morts=garde.ev.filter(e=>e[1]==='mort');
  const fins=[];for(let i=0;i<D.length;i++)if(i===D.length-1||D[i+1].t-D[i].t>1)fins.push(i);
  for(let i=1;i<D.length;i++){const a=D[i-1],b=D[i];if(a.vol||!b.vol||!C.CIBLES[a.carte])continue;
    let j=i;while(j<D.length&&D[j].vol&&!fins.includes(j))j++;const kF=fins.indexOf(j);
    const mort=kF>=0&&j<D.length&&D[j].vol?morts[kF]:null;const fatal=!!(mort&&mort[2]===C.CIBLES[a.carte]);
    /* depuis quand la tenue annoncait-elle le bord ? et le volant commande (ordre.volant) depuis quand ? */
    let tLache=0;for(let k=i-1;k>=0&&!D[k].vol&&D[k].tenue&&D[k].tenue.tient===false;k--)tLache=a.t-D[k].t+.1;
    let tVolant=0;for(let k=i-1;k>=0&&!D[k].vol&&D[k].ordre&&D[k].ordre.volant!=null&&D[k].ordre.ligne==null;k--)tVolant=a.t-D[k].t+.1;
    const vg=a.virage||{},tn=a.tenue||{},R=(b.vol.radar||[]).filter(r=>r);
    const chocs=R.filter(r=>r[1]==='choc').map(r=>r[2]);
    /* (ajout) la ligne visee dans la seconde d'avant : la plus excentree, son plus grand saut d'une decision a l'autre ; le cote du virage */
    let ligneMax=0,sautLigne=0,prev=null,capMax=0;for(let k=i-1;k>=0&&!D[k].vol&&D[k].t>a.t-1.5;k--){const o=D[k].ordre||{};
      if(typeof o.ligne==='number'){if(D[k].t>a.t-1)ligneMax=Math.max(ligneMax,Math.abs(o.ligne));if(prev!=null)sautLigne=Math.max(sautLigne,Math.abs(prev-o.ligne));prev=o.ligne;}
      capMax=Math.max(capMax,Math.abs(D[k].cap||0));}
    const coteSortie=Math.sign(a.lat||0)||1,sensV=(a.virage&&a.virage.d!=null&&a.virage.d<a.v*.5)?a.virage.sens:0;
    L.push({pilote:S.pilote,graine:S.graine,t:a.t,carte:a.carte,pal:a.pal,v:a.v,lat:a.lat,cap:a.cap,demi:a.demi,fatal,cause:mort?mort[2]:null,
      vir_d:vg.d,vir_rayon:vg.rayon,vSure:vg.vSure,marge:vg.marge,braquage:vg.braquage,rayonMin:a.rayonMin,
      tenue_lache_depuis:+tLache.toFixed(2),tenue_mur:tn.mur?1:0,tenue_mortel:tn.mortel?1:0,mur_ici:a.mur&&a.mur.ici?1:0,
      sortie_voulue:tVolant>0?1:0,volant_depuis:+tVolant.toFixed(2),nitro:a.nitroOn,ordre:a.ordre,
      ligne_max_1s:+ligneMax.toFixed(1),saut_ligne:+sautLigne.toFixed(1),cap_max:+capMax.toFixed(2),cote_virage:sensV===0?'droit':sensV===-coteSortie?'dehors':'dedans',
      radar_poses:R.filter(r=>r[1]==='pose').length,radar_n:R.length,choc_min:chocs.length?Math.min(...chocs):null});}}
fs.writeFileSync(path.join(__dirname,'sorties','bilan-sondes.json'),JSON.stringify(L).replace(/\},\{/g,'},\n{')+'\n');
const med=a=>{a=a.filter(v=>v!=null&&isFinite(v)).sort((p,q)=>p-q);return a.length?+a[Math.floor(a.length/2)].toFixed(2):null;};
for(const p of ['machine','temoin'])for(const m of ['grotte','canyon','ville'])for(const fat of [true,false]){
  const X=L.filter(x=>x.pilote===p&&x.carte===m&&x.fatal===fat);if(!X.length)continue;
  console.log(p.padEnd(8)+m.padEnd(7)+(fat?'MORTELLES':'survies  ')+' n '+String(X.length).padStart(3)+
    ' | voulue '+X.filter(x=>x.sortie_voulue).length+' | tenue annoncait le bord '+X.filter(x=>x.tenue_lache_depuis>0).length+' (depuis med '+med(X.filter(x=>x.tenue_lache_depuis>0).map(x=>x.tenue_lache_depuis))+' s, mortel '+X.filter(x=>x.tenue_mortel).length+')'+
    ' | v>vSure '+X.filter(x=>x.vSure!=null&&x.v>x.vSure).length+' braq>1 '+X.filter(x=>x.braquage>1).length+' braq med '+med(X.map(x=>x.braquage))+
    ' | cap max med '+med(X.map(x=>x.cap_max))+' | ligne >=15 m '+X.filter(x=>x.ligne_max_1s>=15).length+' saut de ligne >=15 m '+X.filter(x=>x.saut_ligne>=15).length+' | virage dehors/dedans/droit '+['dehors','dedans','droit'].map(k=>X.filter(x=>x.cote_virage===k).length).join('/')+
    ' | nitro '+X.filter(x=>x.nitro).length+' | mur ici '+X.filter(x=>x.mur_ici).length+' | radar : un rayon se pose '+X.filter(x=>x.radar_poses>0).length+', choc min med '+med(X.map(x=>x.choc_min))+' s');}
