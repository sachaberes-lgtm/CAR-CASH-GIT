#!/usr/bin/env node
/* ===== L'AUTOPSIE DES MORTS EN VILLE (12/12/2026, etude « morts-en-ville ») =====
   Lit les traces ecrites par rejouer.js (dossier traces/, hors git) et dit, pour chaque course finie par une mort :
     · LA CHAINE : on remonte les vols tant que la caisse est restee moins de 1 s au sol entre deux ; le premier est la RACINE de la mort.
       La racine est VOULUE (le cerveau tenait le volant a fond vers le bord avec « ensuite » : un raccourci engage, ou une sortie de sous la
       dalle) ou SUBIE (la caisse est sortie en essayant de tenir la route) ;
     · a l'engagement d'une racine voulue : ou etait la caisse (ecart a l'axe, cap, vitesse), de quel cote du virage qui vient elle sort, ce que
       les rayons du sol annoncaient de ce cote (le choc le plus proche, le rayon qui promettait la pose), combien de temps avant le decollage ;
     · le vol fatal : sa duree, et ce que le radar annoncait en l'air (combien de vues avec au moins un rayon qui sauve) ;
     · sur toute la course en ville : combien de vols, voulus ou subis, et combien se reposent.
   Aucune course n'est jouee. usage : node autopsie.js [--dossier avant-ville] [--carte ville] [--detail] [graine…]
   ecrit mesures/autopsie<-dossier>.json */
'use strict';
const fs=require('fs'),path=require('path');
const A=process.argv.slice(2),DETAIL=A.indexOf('--detail')>=0,opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:d;};
const SOUS=opt('dossier',''),CARTE=opt('carte','ville'),DOSSIER=path.join(__dirname,'traces',SOUS),G=A.filter((x,i)=>/^\d+$/.test(x)&&!/^--/.test(A[i-1]||''));
const fichiers=fs.readdirSync(DOSSIER).filter(f=>/^\d+\.json$/.test(f)&&(!G.length||G.indexOf(f.replace('.json',''))>=0)).sort();
const r2=x=>typeof x==='number'?Math.round(x*100)/100:x;
const tri=a=>a.filter(x=>typeof x==='number'&&isFinite(x)).sort((x,y)=>x-y),med=a=>{const b=tri(a);return b.length?b[Math.floor(b.length/2)]:null;};
const etendue=a=>{const b=tri(a);return b.length?b[0]+' a '+b[b.length-1]+' (mediane '+med(b)+', n = '+b.length+')':'—';};
/* un rayon, en court */
const ray=r=>r?r.m+':'+r.issue+(r.cause?'('+r.cause+')':'')+'@'+r2(r.t)+(r.issue==='pose'?' axe'+r2(r.axe)+(r.gain!=null?' gain'+Math.round(r.gain):''):''):'—';
const bilan=[];let enVie=0;
for(const f of fichiers){
  const T=JSON.parse(fs.readFileSync(path.join(DOSSIER,f),'utf8')),F=T.fil,An=T.anneau;
  if(!T.morte||!T.mort){enVie++;continue;}
  const parImage=new Map(An.map(x=>[x.vue.image,x])),filParImage=new Map(F.map(r=>[r[0],r]));
  /* les premieres traces n'ont pas T.engages (les raccourcis engages de toute la course) : on le refait depuis l'anneau (les 20 dernieres secondes) */
  if(!Array.isArray(T.engages))T.engages=An.filter(x=>x.vue.mode!=='vol'&&x.ordre&&typeof x.ordre.volant==='number'&&Math.abs(x.ordre.volant)===1&&x.ordre.ensuite)
    .map(x=>({image:x.vue.image,carte:x.vue.carte,s:Math.round(x.vue.s||0),cote:x.ordre.volant,lat:x.vue.lat,cap:x.vue.cap,vitesse:x.vue.vitesse,dessous:x.vue.dessous?1:0,gauche:x.vue.sorties&&x.vue.sorties.gauche,droite:x.vue.sorties&&x.vue.sorties.droite}));
  const engages=new Set(T.engages.map(e=>e.image));
  /* les vols de la course ; voulu = la derniere vue au sol portait un ordre de raccourci engage */
  const vols=[];let cur=null;
  for(let i=0;i<F.length;i++){const r=F[i];
    if(r[1]===1){if(!cur){const sol=i>0?F[i-1]:null;cur={i0:i,image0:r[0],carte:r[2],s0:r[3],sol:sol,voulu:!!(sol&&engages.has(sol[0])),n:0};}cur.n++;cur.image1=r[0];}
    else if(cur){cur.pose=true;cur.imagePose=r[0];cur.capPose=r[5];cur.latPose=r[4];cur.duree=r2((r[0]-cur.image0)/60);vols.push(cur);cur=null;}}
  if(cur){cur.pose=false;cur.duree=r2((T.mort.image-cur.image0)/60);vols.push(cur);}
  const surCarte=vols.filter(v=>v.carte===CARTE),dernier=vols[vols.length-1],fatal=dernier&&!dernier.pose?dernier:null,E=T.mort.etat;
  const o={graine:T.graine,tFin:T.tFin,cause:T.cause,carte:E.carte,palier:E.eng+1,phase:T.phaseFin,
    surCarte:{carte:CARTE,sol_s:r2(F.filter(r=>r[1]===0&&r[2]===CARTE).length*3/60),vols:surCarte.length,voulus:surCarte.filter(v=>v.voulu).length,voulusPoses:surCarte.filter(v=>v.voulu&&v.pose).length,
      subis:surCarte.filter(v=>!v.voulu).length,subisPoses:surCarte.filter(v=>!v.voulu&&v.pose).length}};
  if(fatal){
    const sol=fatal.sol;
    let ir=vols.length-1;while(ir>0&&vols[ir-1].pose&&(vols[ir].image0-vols[ir-1].imagePose)/60<1)ir--;
    const racine=vols[ir],rs=racine.sol;
    o.chaine={vols:vols.length-ir,duree_s:r2((T.mort.image-racine.image0)/60),racineVoulue:racine.voulu,racineCarte:racine.carte,
      racine:{duree_s:racine.duree,vitesse:rs?rs[6]:null,vSurCroisiere:rs&&E.vPalier?r2(rs[6]/E.vPalier):null,cap:rs?rs[5]:null,lat:rs?rs[4]:null,dessous:rs?rs[18]:null,capPose:racine.capPose,latPose:racine.latPose,
        tenue_s:rs?rs[9]:null,virage:rs&&rs[11]!=null?{d:rs[11],rayonSigne:rs[12],vSure:rs[13]}:null,pouvoirVitesse:null},
      poses:vols.slice(ir,-1).map(v=>({duree_s:v.duree,capPose:v.capPose,latPose:v.latPose}))};
    {const a=rs&&parImage.get(rs[0]);if(a&&a.vue.pouvoirs)o.chaine.racine.pouvoirVitesse=a.vue.pouvoirs.vitesse>0?a.vue.pouvoirs.vitesse:0;}
    if(racine.voulu){const Eg=T.engages.filter(e=>e.image<racine.image0&&racine.image0-e.image<=180);
      /* la premiere vue de la serie continue d'ordres qui mene au decollage */
      let k=Eg.length-1;while(k>0&&Eg[k].image-Eg[k-1].image<=9)k--;
      const e0=Eg[k];
      if(e0){const X=e0[e0.cote>0?'gauche':'droite'],Y=X&&Array.isArray(X.rayons)?X.rayons.filter(Boolean):[],chocs=Y.filter(r=>r.issue==='choc').map(r=>+r.t||0),fe=filParImage.get(e0.image);
        const promis=Y.filter(r=>r.issue==='pose'||r.issue==='portail');
        o.chaine.engage={tAvantDecollage:r2((racine.image0-e0.image)/60),cote:e0.cote,lat:e0.lat,cap:e0.cap,vitesse:e0.vitesse,dessous:e0.dessous?1:0,
          virage:fe&&fe[11]!=null?{d:fe[11],rayonSigne:fe[12]}:null,versInterieur:fe&&fe[12]!=null?(fe[12]>0)===(e0.cote>0):null,
          bord_s:X?X.t:null,promesse:Y.map(ray).join(' | '),chocMin:chocs.length?Math.min.apply(null,chocs):null,nChocs:chocs.length,nRayons:Y.length,
          rayonPromis:promis.map(r=>r.m+':'+r.issue).join(', ')};}}
    /* le vol fatal, vue par vue : ce que le radar annonce */
    const vol=[];
    for(let i=fatal.i0;i<F.length;i++){const a=parImage.get(F[i][0]);if(!a)continue;const vl=a.vue.vol||{},Y=vl.radar&&Array.isArray(vl.radar.rayons)?vl.radar.rayons:[];
      vol.push({t:r2((F[i][0]-fatal.image0)/60),lat:F[i][14],haut:F[i][15],ordre:JSON.stringify(a.ordre),rayons:Y.map(ray).join(' | ')});}
    const sauveQ=s=>/:(pose|levre|portail)/.test(s);
    o.fatal={voulu:fatal.voulu,duree_s:fatal.duree,s:fatal.s0,vitesse:sol?sol[6]:null,vSurCroisiere:sol&&E.vPalier?r2(sol[6]/E.vPalier):null,lat:sol?sol[4]:null,cap:sol?sol[5]:null,dessous:sol?sol[18]:null,
      radar:{vues:vol.length,unRayonSauve:vol.filter(x=>x.rayons.split(' | ').some(sauveQ)).length}};
    if(DETAIL)o.fatal.vol=vol;
  }
  bilan.push(o);
  const V=o.surCarte;
  console.log('\n=== graine '+o.graine+' : morte a '+o.tFin+' s, '+o.carte+'/'+o.cause+', palier '+o.palier+' ['+o.phase+'] ===');
  console.log('  sur '+CARTE+' : '+V.sol_s+' s au sol, '+V.vols+' vols ('+V.voulus+' voulus dont '+V.voulusPoses+' poses ; '+V.subis+' subis dont '+V.subisPoses+' poses)');
  if(o.fatal){const X=o.fatal,Ch=o.chaine,R=Ch.racine,Eg=Ch.engage;
    console.log('  RACINE ('+Ch.racineCarte+') : '+(Ch.racineVoulue?'sortie VOULUE':'sortie SUBIE')+(R.dessous?' depuis le DESSOUS de la dalle':'')+' ; decollage a '+R.vitesse+' m/s ('+R.vSurCroisiere+' x la croisiere), ecart a l axe '+R.lat+' m, cap '+R.cap+' rad'+(R.pouvoirVitesse?', pouvoir de vitesse actif ('+R.pouvoirVitesse+' s)':'')+(R.virage?', virage a '+R.virage.d+' m de rayon '+R.virage.rayonSigne+' m':'')+' ; '+Ch.vols+' vol(s) enchaine(s), mort '+Ch.duree_s+' s apres le decollage'+(Ch.poses.length?' (caps aux poses : '+Ch.poses.map(p=>p.capPose).join(', ')+')':''));
    if(Eg)console.log('  ENGAGEMENT '+Eg.tAvantDecollage+' s avant le decollage, cote '+(Eg.cote>0?'gauche':'droite')+(Eg.versInterieur==null?'':Eg.versInterieur?' (interieur du virage qui vient)':' (exterieur du virage qui vient)')+', ecart a l axe '+Eg.lat+' m, cap '+Eg.cap+' rad, '+Eg.vitesse+' m/s ; choc le plus proche annonce : '+(Eg.chocMin==null?'aucun':Eg.chocMin+' s')+' ('+Eg.nChocs+' rayon(s) sur '+Eg.nRayons+') ; les rayons : '+Eg.promesse);
    console.log('  vol fatal : '+(X.voulu?'celui de la racine':'SUBI (rebond)')+', '+X.duree_s+' s ; radar en vol : '+X.radar.vues+' vues, '+X.radar.unRayonSauve+' avec au moins un rayon qui sauve');
    if(DETAIL)for(const x of X.vol)console.log('    +'+x.t+' s lat '+x.lat+' haut '+x.haut+' ordre '+x.ordre+'\n        '+x.rayons);
  }else console.log('  pas de vol fatal (mort au sol)');
}
fs.mkdirSync(path.join(__dirname,'mesures'),{recursive:true});
if(!G.length)fs.writeFileSync(path.join(__dirname,'mesures','autopsie'+(SOUS?'-'+SOUS:'')+'.json'),JSON.stringify(bilan,null,1)+'\n');
/* ----- le resume ----- */
const M=bilan.filter(o=>o.carte===CARTE),V=M.filter(o=>o.fatal&&o.chaine.racineVoulue),S=M.filter(o=>o.fatal&&!o.chaine.racineVoulue),E9=V.map(o=>o.chaine.engage).filter(Boolean);
console.log('\n===== RESUME ('+(SOUS||'traces')+') : '+fichiers.length+' courses, '+enVie+' finies en vie, '+bilan.length+' mortes, dont '+M.length+' sur '+CARTE+' ('+Object.entries(M.reduce((a,o)=>{a[o.cause]=(a[o.cause]||0)+1;return a;},{})).map(([k,n])=>k+' '+n).join(', ')+') ; ailleurs : '+bilan.filter(o=>o.carte!==CARTE).map(o=>o.carte+'/'+o.cause).join(', ')+' =====');
console.log('  RACINE de la mort sur '+CARTE+' : sortie VOULUE '+V.length+' (dont '+V.filter(o=>o.chaine.racine.dessous).length+' depuis le dessous de la dalle) ; sortie SUBIE '+S.length+' (dont '+S.filter(o=>o.chaine.racine.pouvoirVitesse>0).length+' sous le pouvoir de vitesse) ; mort au sol '+M.filter(o=>!o.fatal).length);
console.log('  morts dans le vol de la racine : '+M.filter(o=>o.fatal&&o.chaine.vols===1).length+' ; apres une chaine de rebonds : '+M.filter(o=>o.fatal&&o.chaine.vols>1).length);
if(V.length){
  console.log('  LES SORTIES VOULUES MORTELLES :');
  console.log('    vitesse au decollage (m/s) : '+etendue(V.map(o=>o.chaine.racine.vitesse))+' ; rapportee a la croisiere : '+etendue(V.map(o=>o.chaine.racine.vSurCroisiere)));
  console.log('    cap au decollage (rad, valeur absolue) : '+etendue(V.map(o=>Math.abs(o.chaine.racine.cap)))+' ; ecart a l axe au decollage (m, valeur absolue) : '+etendue(V.map(o=>Math.abs(o.chaine.racine.lat))));
  console.log('    a l engagement : ecart a l axe (m, valeur absolue) '+etendue(E9.map(e=>Math.abs(e.lat)))+' ; cap (rad, valeur absolue) '+etendue(E9.map(e=>Math.abs(e.cap)))+' ; vers l interieur du virage qui vient : '+E9.filter(e=>e.versInterieur===true).length+', vers l exterieur : '+E9.filter(e=>e.versInterieur===false).length+', pas de virage en vue : '+E9.filter(e=>e.versInterieur==null).length);
  console.log('    choc le plus proche annonce a l engagement (s apres le decollage) : '+etendue(E9.map(e=>e.chocMin))+' ; sans aucun choc annonce : '+E9.filter(e=>e.chocMin==null).length+' ; rayons qui annoncaient un choc : '+E9.reduce((a,e)=>a+e.nChocs,0)+' sur '+E9.reduce((a,e)=>a+e.nRayons,0));
  console.log('    le rayon qui promettait : '+Object.entries(E9.reduce((a,e)=>{a[e.rayonPromis]=(a[e.rayonPromis]||0)+1;return a;},{})).map(([k,n])=>k+' × '+n).join(' ; '));
  console.log('    de l engagement au decollage (s) : '+etendue(E9.map(e=>e.tAvantDecollage))+' ; du decollage a la mort (s) : '+etendue(V.map(o=>o.chaine.duree_s))+' ; de l engagement a la mort (s) : '+etendue(V.filter(o=>o.chaine.engage).map(o=>r2(o.chaine.engage.tAvantDecollage+o.chaine.duree_s))));
  const D=V.filter(o=>o.chaine.vols===1);
  console.log('    quand la mort vient dans le vol meme ('+D.length+') : vol de '+etendue(D.map(o=>o.fatal.duree_s))+' s ; vues du radar en vol avec au moins un rayon qui sauve : '+D.reduce((a,o)=>a+o.fatal.radar.unRayonSauve,0)+' sur '+D.reduce((a,o)=>a+o.fatal.radar.vues,0));}
if(S.length)console.log('  LES SORTIES SUBIES MORTELLES : vitesse au decollage '+etendue(S.map(o=>o.chaine.racine.vitesse))+' m/s ('+etendue(S.map(o=>o.chaine.racine.vSurCroisiere))+' x la croisiere) ; cap '+etendue(S.map(o=>Math.abs(o.chaine.racine.cap)))+' ; causes : '+S.map(o=>o.cause).join(', '));
const N=k=>bilan.reduce((a,o)=>a+o.surCarte[k],0);
console.log('  tous les vols sur '+CARTE+' des courses mortes : '+N('vols')+' ; voulus '+N('voulus')+' (poses '+N('voulusPoses')+') ; subis '+N('subis')+' (poses '+N('subisPoses')+') ; '+r2(N('sol_s')/60)+' min au sol');
