#!/usr/bin/env node
/* ===== LA CHAINE DE VOLS AVANT LA MORT (29/11/2026, etude « murs des maps fermees ») =====
   Aucune course jouee. Pour chaque mort cible precedee d'une pose a moins de 1 s du decollage fatal : le vol d'avant (d'ou il partait : bord,
   saut, et combien de temps il a dure), la pose (ecart a l'axe, meme cote ou cote oppose a la sortie fatale), et le nombre de vols dans les
   10 s d'avant. Et pour TOUTES les morts cibles : combien de vols la caisse a faits dans les 10 s d'avant la mort.
   usage : node chaine-vols.js -> stdout */
'use strict';
const C=require('./commun');const A=require('./sorties/approche-bord.json');
const parGraine={};for(const p of ['machine','temoin'])for(const q of C.partiesDe(p))parGraine[p+q.graine]=q.partie;
const R=[];
for(const x of A){const c=parGraine[x.pilote+x.graine],ev=c.ev.slice().sort((a,b)=>a[0]-b[0]);
  const D=ev.filter(e=>e[1]==='decol'&&e[0]<=x.t),P=ev.filter(e=>e[1]==='pose'&&e[0]<=x.t);
  const fatal=D[D.length-1],avant=D[D.length-2],pose=P[P.length-1];
  const vols10=D.filter(e=>e[0]>x.t-10).length;
  const r={pilote:x.pilote,carte:x.carte,vols10,apresPose:x.sol_avant_s!=null&&x.sol_avant_s<1};
  if(r.apresPose&&avant&&pose&&pose[0]>avant[0]){r.volAvant=avant[2];r.volAvant_s=+(pose[0]-avant[0]).toFixed(2);r.poseLat=x.pose_lat_rh;
    r.memeCote=Math.sign(pose[3])===Math.sign(fatal[4]);r.poseVol_s=pose[5];}
  R.push(r);}
const med=a=>{a=a.filter(v=>v!=null).sort((p,q)=>p-q);return a.length?a[Math.floor(a.length/2)]:null;};
for(const p of ['machine','temoin']){const X=R.filter(r=>r.pilote===p),Y=X.filter(r=>r.apresPose&&r.volAvant);
  console.log(p+' : '+X.length+' morts ; vols dans les 10 s d\'avant (mediane) '+med(X.map(r=>r.vols10))+' ; morts a moins de 1 s d\'une pose : '+X.filter(r=>r.apresPose).length);
  console.log('  le vol d\'avant (apres pose, n='+Y.length+') : parti du bord '+Y.filter(r=>r.volAvant==='bord').length+', saut '+Y.filter(r=>r.volAvant==='saut').length+
    ' ; duree mediane '+med(Y.map(r=>r.volAvant_s))+' s ; pose a |lat|/demi mediane '+med(Y.map(r=>r.poseLat))+' ; pose > 0,8 demi : '+Y.filter(r=>r.poseLat>.8).length+
    ' ; ressort du MEME cote que la pose '+Y.filter(r=>r.memeCote).length+', cote oppose '+Y.filter(r=>!r.memeCote).length);
  for(const m of ['grotte','canyon','ville']){const Z=Y.filter(r=>r.carte===m);console.log('   '+m+' : '+Z.length+' (vol d\'avant parti du bord '+Z.filter(r=>r.volAvant==='bord').length+', saut '+Z.filter(r=>r.volAvant==='saut').length+')');}}
