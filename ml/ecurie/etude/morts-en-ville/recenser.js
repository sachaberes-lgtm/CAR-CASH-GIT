#!/usr/bin/env node
/* ===== LE RECENSEMENT DES RACCOURCIS VOULUS (12/12/2026, etude « morts-en-ville ») =====
   Pour chaque raccourci engage sur une map a decor (traces de rejouer.js, champ « engages » : toute la course) : ce que le sol promettait du cote
   choisi (le choc le plus proche annonce par un rayon, le rayon qui promettait la pose), si la caisse sortait de sous la dalle, et ce qu'il est
   advenu : pose tenue, ou RACINE d'une mort (le vol tue, ou la chaine de rebonds qui le suit tue : moins de 1 s au sol entre deux vols).
   Dit aussi combien la regle « pas de raccourci vers le decor » en aurait refuse pour chaque tourT. Aucune course n'est jouee.
   usage : node recenser.js [--dossier avant-ville] [--carte ville] ; ecrit mesures/recensement<-dossier>.json */
'use strict';
const fs=require('fs'),path=require('path');
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:d;};
const SOUS=opt('dossier',''),CARTE=opt('carte','ville'),DOSSIER=path.join(__dirname,'traces',SOUS);
const r2=x=>typeof x==='number'?Math.round(x*100)/100:x;
const R=[];let courses=0,sansEngages=0,solCarte=0;
for(const f of fs.readdirSync(DOSSIER).filter(f=>/^\d+\.json$/.test(f)).sort()){
  const T=JSON.parse(fs.readFileSync(path.join(DOSSIER,f),'utf8')),F=T.fil;courses++;
  if(!Array.isArray(T.engages)){sansEngages++;continue;}
  solCarte+=F.filter(r=>r[1]===0&&r[2]===CARTE).length*3/60;
  /* les vols */
  const vols=[];let cur=null;
  for(let i=0;i<F.length;i++){const r=F[i];
    if(r[1]===1){if(!cur)cur={image0:r[0],carte:r[2],sol:i>0?F[i-1]:null};cur.image1=r[0];}
    else if(cur){cur.pose=true;cur.imagePose=r[0];cur.capPose=r[5];vols.push(cur);cur=null;}}
  if(cur){cur.pose=false;vols.push(cur);}
  /* les series d'engagement : des ordres « volant plein + ensuite » a moins de 10 images d'ecart */
  const series=[];for(const e of T.engages){const s=series[series.length-1];if(s&&e.image-s.fin<=9){s.fin=e.image;s.vues.push(e);}else series.push({debut:e.image,fin:e.image,vues:[e]});}
  for(const s of series){const e0=s.vues[0];if(e0.carte!==CARTE)continue;
    const cote=e0.cote>0?'gauche':'droite',X=e0[cote],Y=X&&Array.isArray(X.rayons)?X.rayons.filter(Boolean):[];
    const chocs=Y.filter(r=>r.issue==='choc').map(r=>+r.t||0),chocMin=chocs.length?Math.min.apply(null,chocs):null;
    const promis=Y.filter(r=>r.issue==='pose'||r.issue==='portail').map(r=>r.m+':'+r.issue+'@'+r2(r.t)+(r.gain!=null?' gain'+Math.round(r.gain):''));
    /* le vol qui suit : le premier decollage dans la seconde apres la derniere vue de la serie */
    const iv=vols.findIndex(v=>v.image0>s.fin&&v.image0-s.fin<=60);
    let issue='abandonne (pas de decollage)',racineMort=false,duree=null,capPose=null,chaine=0;
    if(iv>=0){const v=vols[iv];duree=r2(((v.pose?v.imagePose:(T.mort?T.mort.image:v.image1))-v.image0)/60);capPose=v.pose?v.capPose:null;
      let k=iv;while(vols[k].pose&&k+1<vols.length&&(vols[k+1].image0-vols[k].imagePose)/60<1)k++;
      chaine=k-iv+1;racineMort=!vols[k].pose&&!!T.morte;
      issue=racineMort?(k===iv?'MORT dans ce vol':'MORT apres '+(k-iv)+' rebond(s)'):(k===iv?'pose tenue':'pose, '+(k-iv)+' rebond(s), tenue');}
    R.push({graine:T.graine,image:s.debut,s:e0.s,vitesse:e0.vitesse,dessous:e0.dessous?1:0,cote:cote,bord_s:X?X.t:null,chocMin:chocMin,nChocs:chocs.length,nRayons:Y.length,promis:promis,issue:issue,racineMort:racineMort,duree_s:duree,capPose:capPose,chaine:chaine,
      cause:racineMort?T.cause:null});}
}
const E=R.filter(x=>!/abandonne/.test(x.issue));
console.log('\n===== '+CARTE+' : '+courses+' courses lues ('+sansEngages+' sans le champ « engages », ecartees) ; '+r2(solCarte/60)+' min au sol sur cette map ; '+R.length+' raccourcis engages, dont '+E.length+' suivis d un decollage =====');
for(const x of R)console.log('  '+x.graine+' s='+x.s+' v='+x.vitesse+(x.dessous?' DESSOUS':'')+' '+x.cote+' : choc le plus proche annonce '+(x.chocMin==null?'aucun':x.chocMin+' s')+' ('+x.nChocs+' rayon(s) sur '+x.nRayons+') ; promis '+(x.promis.join(', ')||'rien')+' → '+x.issue+(x.duree_s!=null?' (vol de '+x.duree_s+' s'+(x.capPose!=null?', cap a la pose '+x.capPose:'')+')':''));
const tab=[];
for(const T9 of [0.5,1,1.5,2,3]){const ref=E.filter(x=>x.chocMin!=null&&x.chocMin<T9),gar=E.filter(x=>!(x.chocMin!=null&&x.chocMin<T9));
  tab.push({tourT:T9,refuses:ref.length,refusesMortels:ref.filter(x=>x.racineMort).length,gardes:gar.length,gardesMortels:gar.filter(x=>x.racineMort).length});}
console.log('\n  la regle, par tourT (sur les '+E.length+' raccourcis suivis d un decollage, dont '+E.filter(x=>x.racineMort).length+' racines d une mort) :');
for(const t of tab)console.log('    tourT '+t.tourT+' s : refuse '+t.refuses+' (dont '+t.refusesMortels+' mortels), garde '+t.gardes+' (dont '+t.gardesMortels+' mortels)');
/* PAR PROMESSE (ajoute apres la ville tenue) : qui promettait, de ce cote ? un portail traverse par le seul rayon « vers la route », un portail
   traverse par un autre rayon (rien, plane, viser, viserPlane), ou une pose sans portail ; et la tour annoncee ou non a moins de 1,5 s */
const classe=x=>{const P=x.promis.filter(p=>/:portail@/.test(p)).map(p=>p.split(':')[0]);
  return (P.length?(P.every(m=>m==='versRoute')?'portail, rayon « vers la route » seul':'portail, par un autre rayon'):'pose sans portail')+(x.chocMin!=null&&x.chocMin<1.5?' ; choc annonce a moins de 1,5 s':' ; aucun choc a moins de 1,5 s');};
const parPromesse={};for(const x of E){const k=classe(x),c=parPromesse[k]=parPromesse[k]||{engages:0,mortels:0};c.engages++;if(x.racineMort)c.mortels++;}
console.log('  par promesse :');for(const k of Object.keys(parPromesse).sort())console.log('    '+k+' : '+parPromesse[k].engages+' engages, '+parPromesse[k].mortels+' mortels');
const D=E.filter(x=>x.dessous),H=E.filter(x=>!x.dessous);
console.log('  depuis le dessus : '+H.length+' (mortels '+H.filter(x=>x.racineMort).length+') ; depuis le dessous de la dalle : '+D.length+' (mortels '+D.filter(x=>x.racineMort).length+')');
fs.writeFileSync(path.join(__dirname,'mesures','recensement'+(SOUS?'-'+SOUS:'')+'.json'),JSON.stringify({carte:CARTE,courses:courses,sansEngages:sansEngages,minutesAuSol:r2(solCarte/60),raccourcis:R,parTourT:tab,parPromesse:parPromesse},null,1)+'\n');
