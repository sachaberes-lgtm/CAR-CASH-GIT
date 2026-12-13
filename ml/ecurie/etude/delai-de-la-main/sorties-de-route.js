#!/usr/bin/env node
/* ===== LES SORTIES PAR LE BORD : POURQUOI SACHA EN MEURT DEUX FOIS MOINS (29/11/2026, etude « le delai de la main ») =====
   Aucune course jouee. Pour chaque sortie par le bord (evenement decol « bord ») aux paliers 4 a 15 : la map, l'angle de sortie (vitesse
   laterale / vitesse, sur les deux derniers echantillons au sol avant la sortie : 0,35 = la regle du « travers » des murs), le volant au moment
   de sortir (vers la route ou vers le vide), la part du vol passee volant vers la route, et l'issue (une mort avant la pose suivante, dans les
   8 s). Puis la part de sorties mortelles par map et par angle, pour savoir si Sacha sort mieux ou se rattrape mieux.
   usage : node sorties-de-route.js   (ecrit sorties/sorties-de-route.json) */
'use strict';
const fs=require('fs'),path=require('path');const D=require('./commun-delai');const C=D.C;
const PILOTES=['sacha','main-lente','temoin','reaction-50','reaction-0','sans-coups','machine'];
const ANG=a=>a<.1?'a<0,10':a<.2?'b 0,10-0,20':a<.35?'c 0,20-0,35':'d >0,35';
const out={};
for(const p of PILOTES){const S=[];
  for(const c of D.parties(p)){const col={};c.cols.forEach((k,i)=>col[k]=i);const E=c.ech,g=(e,k)=>e[col[k]],pal=C.palierAuTemps(c);
    const T=E.map(e=>g(e,'t')),iAu=t=>{let lo=0,hi=E.length-1;while(lo<hi){const m=(lo+hi+1)>>1;if(T[m]<=t)lo=m;else hi=m-1;}return lo;};
    const ev=c.ev.slice().sort((x,y)=>x[0]-y[0]);
    for(let q=0;q<ev.length;q++){const x=ev[q];if(x[1]!=='decol'||x[2]!=='bord')continue;const n=pal(x[0]);if(n<4||n>15)continue;
      let i=iAu(x[0]);while(i>1&&g(E[i],'m')!==0)i--;const a=E[i-1],b=E[i];const dt=T[i]-T[i-1];
      const v=g(b,'kmh')/3.6,cote=Math.sign(x[4]||g(b,'lat'));const ang=dt>0&&v>5&&g(a,'m')===0?cote*(g(b,'lat')-g(a,'lat'))/dt/v:null;
      let mort=false,tf=x[0]+8;for(let r=q+1;r<ev.length;r++){if(ev[r][1]==='pose'){tf=ev[r][0];break;}if(ev[r][0]>x[0]+8)break;if(ev[r][1]==='mort'){mort=true;tf=ev[r][0];break;}}
      let vers=0,tot=0;for(let j=iAu(x[0])+1;j<E.length&&T[j]<=tf;j++){tot++;if(-cote*g(E[j],'steer')>.3)vers++;}
      /* volant lisse au moment de la sortie : > 0 = vers la route (le volant + est a gauche, la gauche est l'ecart negatif) */
      const R=c.routes[g(b,'r')];if(R&&R.P)D.prepareRoute(R);const kk=R&&R.P?D.kappa(R,g(b,'s')):null;
      /* exterieur : la sortie se fait du cote oppose au sens du virage (virage a gauche = courbure + ; la gauche est l'ecart negatif) */
      const exterieur=kk==null||Math.abs(kk)<.08?null:(kk>0)===(cote>0);let dessous=0;for(let j=iAu(x[0]-.5);j<=i;j++)if(g(E[j],'dessous'))dessous=1;
      const carte=((c.routes[g(b,'r')]||{}).carte||'?').replace('crypto','ville');
      S.push({carte,n,exterieur,dessous,ang:ang==null?null:+ang.toFixed(3),volant_sortie:+(-cote*g(b,'steer')).toFixed(2),vers_route:tot?+(vers/tot).toFixed(2):null,duree:+(tf-x[0]).toFixed(2),v_sur_croisiere:+(v/C.vCroisiere(n)).toFixed(2),mort});}}
  out[p]=S;}
fs.writeFileSync(path.join(__dirname,'sorties','sorties-de-route.json'),JSON.stringify(out));
const part=L=>L.length?(L.filter(s=>s.mort).length+'/'+L.length+' = '+(100*L.filter(s=>s.mort).length/L.length).toFixed(1)+' %'):'-';
const med=a=>{a=a.filter(x=>x!=null).sort((p,q)=>p-q);return a.length?a[Math.floor(a.length/2)]:null;};
console.log('pilote       | angle median | sorties > 0,35 | volant vers la route a la sortie | mortelles par angle : <0,10 | 0,10-0,20 | 0,20-0,35 | >0,35');
for(const [p,S] of Object.entries(out)){const by=k=>S.filter(s=>s.ang!=null&&ANG(s.ang)===k);
  console.log(p.padEnd(12),'|',med(S.map(s=>s.ang)),'|',(100*S.filter(s=>s.ang>.35).length/S.length).toFixed(0)+' %','|',(100*S.filter(s=>s.volant_sortie>.3).length/S.length).toFixed(0)+' %','|',['a<0,10','b 0,10-0,20','c 0,20-0,35','d >0,35'].map(k=>part(by(k))).join(' | '));}
console.log('par map (mortelles / sorties) :');
const cartes=[...new Set([].concat(...Object.values(out).map(S=>S.map(s=>s.carte))))].sort();
for(const [p,S] of Object.entries(out))console.log(p.padEnd(12),cartes.map(k=>k+' '+part(S.filter(s=>s.carte===k))).join(' ; '));
/* ce que fait le pilote pendant le vol qui suit la sortie : part du vol volant vers la route, duree jusqu'a la pose ou la mort */
console.log('en vol apres la sortie : volant vers la route (mediane de la part du vol) | duree mediane (s), survivantes / mortelles');
for(const [p,S] of Object.entries(out)){const sv=S.filter(s=>!s.mort),mo=S.filter(s=>s.mort);
  console.log(p.padEnd(12),'| vers la route',med(sv.map(s=>s.vers_route)),'/',med(mo.map(s=>s.vers_route)),'| duree',med(sv.map(s=>s.duree)),'/',med(mo.map(s=>s.duree)),'| v/croisiere',med(sv.map(s=>s.v_sur_croisiere)),'/',med(mo.map(s=>s.v_sur_croisiere)));}
/* l'exposition : la part mortelle de Sacha, map par map, appliquee au melange de maps du temoin */
const tx=k=>{const L=out.sacha.filter(s=>s.carte===k);return L.length?L.filter(s=>s.mort).length/L.length:null;};
let a=0,nn=0;for(const s of out.temoin){const r=tx(s.carte);if(r!=null){a+=r;nn++;}}
console.log('part mortelle de Sacha reponderee sur les maps du temoin :',(100*a/nn).toFixed(1)+' % ('+nn+' sorties du temoin)');
/* la part mortelle selon le volant au moment de sortir, le cote du virage, et la dalle au-dessus */
const FERMEES=['grotte','canyon','ville'];
console.log('part mortelle : volant vers la route / neutre / vers le vide | exterieur / interieur du virage | sous une dalle | maps fermees / ouvertes');
for(const [p,S] of Object.entries(out))console.log(p.padEnd(12),'|',part(S.filter(s=>s.volant_sortie>.3)),'/',part(S.filter(s=>Math.abs(s.volant_sortie)<=.3)),'/',part(S.filter(s=>s.volant_sortie<-.3)),
  '|',part(S.filter(s=>s.exterieur===true)),'/',part(S.filter(s=>s.exterieur===false)),'|',part(S.filter(s=>s.dessous)),'|',part(S.filter(s=>FERMEES.includes(s.carte))),'/',part(S.filter(s=>!FERMEES.includes(s.carte))));
