#!/usr/bin/env node
/* ===== TOUTES LES SORTIES PAR LE BORD, MORTELLES OU NON (29/11/2026, etude « murs des maps fermees ») =====
   Aucune course jouee. Sur grotte, canyon et ville, chaque decollage « bord » des pilotes machine et temoin : finit-il par la mort (dans ce vol,
   cause cible), par une pose, ou autre ; combien de sorties par minute roulee sur la map ; et ce qui distingue les sorties mortelles des autres
   (vitesse / croisiere du palier, angle de sortie, nitro, volant, a moins de 1 s d'une pose, palier).
   usage : node sorties-de-route.js [pilotes] -> stdout et sorties/sorties-de-route.json */
'use strict';
const fs=require('fs'),path=require('path');const C=require('./commun');
const PIL=(process.argv[2]||'machine,temoin').split(',');const S=[],TPS={};
for(const p of PIL)for(const q of C.partiesDe(p)){const c=q.partie,col={};c.cols.forEach((k,i)=>col[k]=i);const E=c.ech,g=(e,k)=>e[col[k]];
  const ev=c.ev.slice().sort((a,b)=>a[0]-b[0]),pal=C.palierAuTemps(c);
  const carteA=t=>{let r=g(E[0],'r');for(const e of E){if(g(e,'t')>t)break;r=g(e,'r');}return (c.routes[r]||{}).carte;};
  for(let i=1;i<E.length;i++){const k=p+'|'+(c.routes[g(E[i],'r')]||{}).carte+'|'+(pal(g(E[i],'t'))>=21?'21+':'1-20');TPS[k]=(TPS[k]||0)+g(E[i],'t')-g(E[i-1],'t');}
  for(let j=0;j<ev.length;j++){const d=ev[j];if(d[1]!=='decol')continue;const carte=carteA(d[0]);if(!C.CIBLES[carte])continue;
    let jn=j+1;while(jn<ev.length&&!['pose','mort','seconde_chance','decol'].includes(ev[jn][1]))jn++;const fin=ev[jn]||null;
    const issue=!fin?'fin':fin[1]==='mort'?(fin[2]===C.CIBLES[carte]?'mort_mur':'mort_autre'):fin[1];
    const jp=ev.slice(0,j).filter(e=>e[1]==='pose').pop(),apresPose=!!(jp&&d[0]-jp[0]<1);
    const rh=28,cote=Math.sign(d[4])||1,sol=E.filter(e=>g(e,'t')<=d[0]&&g(e,'t')>d[0]-1.5&&g(e,'m')===0);
    let angle=null;if(sol.length>=2){const a=sol[sol.length-2],b=sol[sol.length-1],dt=g(b,'t')-g(a,'t');if(dt>0)angle=Math.atan(((g(b,'lat')-g(a,'lat'))/dt*cote)/Math.max(10,g(b,'kmh')/3.6));}
    const der=sol.filter(e=>g(e,'t')>d[0]-.35),volAxe=der.length?der.reduce((s,e)=>s-g(e,'steer')*cote,0)/der.length:null;
    const n=pal(d[0]);
    S.push({pilote:p,graine:q.graine,t:d[0],carte,type:d[2],issue,palier:n,apresPose,kmh:d[5],v_cr:+(d[5]/3.6/C.vCroisiere(n)).toFixed(2),
      angle:angle!=null?+angle.toFixed(3):null,volAxe:volAxe!=null?+volAxe.toFixed(2):null,nitro:sol.length?sol.filter(e=>g(e,'nit')===1).length/sol.length:null,
      vol_s:fin?+(fin[0]-d[0]).toFixed(2):null});}}
fs.writeFileSync(path.join(__dirname,'sorties','sorties-de-route'+(process.argv[2]?'-'+PIL.join('-'):'')+'.json'),JSON.stringify(S).replace(/\},\{/g,'},\n{')+'\n');
const med=a=>{a=a.filter(v=>v!=null).sort((p,q)=>p-q);return a.length?a[Math.floor(a.length/2)]:null;};
const ligne=(nom,X)=>{const M=X.filter(x=>x.issue==='mort_mur'),V=X.filter(x=>x.issue!=='mort_mur');
  console.log('  '+nom.padEnd(26)+' sorties '+String(X.length).padStart(4)+' | mortelles '+String(M.length).padStart(3)+' ('+(X.length?(100*M.length/X.length).toFixed(0):'-')+' %)'+
   ' | angle med mortelle '+med(M.map(x=>x.angle))+' / survie '+med(V.map(x=>x.angle))+' | v/croisiere '+med(M.map(x=>x.v_cr))+' / '+med(V.map(x=>x.v_cr))+
   ' | apres pose '+M.filter(x=>x.apresPose).length+'/'+M.length+' contre '+V.filter(x=>x.apresPose).length+'/'+V.length+
   ' | volant vers le bord '+M.filter(x=>x.volAxe<-.5).length+'/'+M.length+' contre '+V.filter(x=>x.volAxe<-.5).length+'/'+V.length);};
for(const p of PIL)for(const m of ['grotte','canyon','ville'])for(const b of ['1-20','21+']){
  const X=S.filter(x=>x.pilote===p&&x.carte===m&&(x.palier>=21?'21+':'1-20')===b);const mn=(TPS[p+'|'+m+'|'+b]||0)/60;if(!X.length&&!mn)continue;
  console.log(p+' '+m+' paliers '+b+' : '+mn.toFixed(1)+' min sur la map, '+X.filter(x=>x.type==='bord').length+' sorties par le bord ('+(X.filter(x=>x.type==='bord').length/Math.max(mn,1e-9)).toFixed(1)+' / min), '+X.filter(x=>x.type==='saut').length+' sauts');
  ligne('bord',X.filter(x=>x.type==='bord'));ligne('bord, angle > 0,3 rad',X.filter(x=>x.type==='bord'&&x.angle>.3));ligne('bord, angle <= 0,3 rad',X.filter(x=>x.type==='bord'&&x.angle!=null&&x.angle<=.3));ligne('saut',X.filter(x=>x.type==='saut'));}
