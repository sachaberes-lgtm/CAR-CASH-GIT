#!/usr/bin/env node
/* ===== L'AUTOPSIE DES MORTS EN VILLE (12/12/2026, etude « morts-en-ville ») =====
   Lit les traces ecrites par rejouer.js (dossier traces/, hors git) et dit, pour chaque course :
     · le dernier decollage avant la mort : voulu (le cerveau tenait le volant a fond vers le bord avec « ensuite » : un raccourci engage) ou subi ;
       la vitesse, le cote, l'angle de la caisse (cap) et l'ecart a l'axe a la derniere vue au sol ; ce que le rayon du sol promettait ;
     · le vol : sa duree, ce que le radar annoncait a chaque vue pour la facon tenue ;
     · sur toute la course en ville : combien de vols, voulus ou subis, et combien se reposent.
   Aucune course n'est jouee. usage : node autopsie.js [--detail] [graine…] ; ecrit mesures/autopsie.json */
'use strict';
const fs=require('fs'),path=require('path');
const A=process.argv.slice(2),DETAIL=A.indexOf('--detail')>=0,G=A.filter(x=>/^\d+$/.test(x));
const SOUS=A.indexOf('--dossier')>=0?A[A.indexOf('--dossier')+1]:'',DOSSIER=path.join(__dirname,'traces',SOUS);
const fichiers=fs.readdirSync(DOSSIER).filter(f=>/^\d+\.json$/.test(f)&&(!G.length||G.indexOf(f.replace('.json',''))>=0)).sort();
const r2=x=>typeof x==='number'?Math.round(x*100)/100:x,med=a=>{const b=a.filter(x=>typeof x==='number').sort((x,y)=>x-y);return b.length?b[Math.floor(b.length/2)]:null;};
/* un rayon, en court */
const ray=r=>r?r.m+':'+r.issue+(r.cause?'('+r.cause+')':'')+'@'+r2(r.t)+(r.issue==='pose'?' axe'+r2(r.axe)+(r.gain!=null?' gain'+Math.round(r.gain):''):''):'—';
const bilan=[];
for(const f of fichiers){
  const T=JSON.parse(fs.readFileSync(path.join(DOSSIER,f),'utf8')),F=T.fil,An=T.anneau;
  /* les vols de la course : une suite de vues en vol ; voulu = la derniere vue au sol portait un ordre « volant » plein avec « ensuite » */
  const parImage=new Map(An.map(x=>[x.vue.image,x]));
  const vols=[];let cur=null;
  for(let i=0;i<F.length;i++){const r=F[i];
    if(r[1]===1){if(!cur){const sol=i>0?F[i-1]:null;cur={i0:i,image0:r[0],carte:r[2],s0:r[3],sol:sol,voulu:!!(sol&&sol[16]!=null&&Math.abs(sol[16])===1&&sol[17]==null),n:0};}cur.n++;cur.image1=r[0];}
    else if(cur){cur.pose=true;cur.imagePose=r[0];cur.capPose=r[5];cur.latPose=r[4];cur.duree=r2((r[0]-cur.image0)/60);vols.push(cur);cur=null;}}
  if(cur){cur.pose=false;cur.duree=r2((T.mort?T.mort.image-cur.image0:cur.image1-cur.image0)/60);vols.push(cur);}
  /* un ordre « volant » plein au sol n'est un raccourci engage que s'il porte « ensuite » : on le confirme dans l'anneau quand la vue y est */
  for(const v of vols){const a=v.sol&&parImage.get(v.sol[0]);if(a)v.voulu=!!(a.ordre&&typeof a.ordre.volant==='number'&&Math.abs(a.ordre.volant)===1&&a.ordre.ensuite);}
  const enVille=vols.filter(v=>v.carte==='ville'),dernier=vols[vols.length-1],fatal=dernier&&!dernier.pose&&T.morte?dernier:null;
  const solVille=F.filter(r=>r[1]===0&&r[2]==='ville').length*3/60,volVille=F.filter(r=>r[1]===1&&r[2]==='ville').length*3/60;
  const o={graine:T.graine,tFin:T.tFin,cause:T.cause,carte:T.mort&&T.mort.etat.carte,palier:T.mort?T.mort.etat.eng+1:null,phase:T.phaseFin,
    ville:{sol_s:r2(solVille),vol_s:r2(volVille),vols:enVille.length,voulus:enVille.filter(v=>v.voulu).length,voulusPoses:enVille.filter(v=>v.voulu&&v.pose).length,
      subis:enVille.filter(v=>!v.voulu).length,subisPoses:enVille.filter(v=>!v.voulu&&v.pose).length}};
  if(fatal){
    const sol=fatal.sol,E=T.mort.etat;
    /* LA CHAINE : on remonte les vols tant que la caisse est restee moins de 1 s au sol entre deux ; le premier est la RACINE de la mort */
    let ir=vols.length-1;while(ir>0&&vols[ir-1].pose&&(vols[ir].image0-vols[ir-1].imagePose)/60<1)ir--;
    const racine=vols[ir];
    o.chaine={vols:vols.length-ir,duree_s:r2((T.mort.image-racine.image0)/60),racineVoulue:racine.voulu,racineCarte:racine.carte,
      racine:{duree_s:racine.duree,vitesse:racine.sol?racine.sol[6]:null,cap:racine.sol?racine.sol[5]:null,lat:racine.sol?racine.sol[4]:null,capPose:racine.capPose,latPose:racine.latPose},
      poses:vols.slice(ir,-1).map(v=>({duree_s:v.duree,capPose:v.capPose,latPose:v.latPose}))};
    /* ce que le sol promettait a l'engagement de la racine (traces recentes : T.engages, toute la course) */
    /* les premieres traces n'ont pas T.engages : on le refait depuis l'anneau (les 20 dernieres secondes) */
    if(!Array.isArray(T.engages))T.engages=An.filter(x=>x.vue.mode!=='vol'&&x.ordre&&typeof x.ordre.volant==='number'&&Math.abs(x.ordre.volant)===1&&x.ordre.ensuite)
      .map(x=>({image:x.vue.image,carte:x.vue.carte,cote:x.ordre.volant,gauche:x.vue.sorties&&x.vue.sorties.gauche,droite:x.vue.sorties&&x.vue.sorties.droite}));
    if(racine.voulu&&Array.isArray(T.engages)){const Eg=T.engages.filter(e=>e.image<racine.image0&&racine.image0-e.image<=180);
      if(Eg.length){const e0=Eg[0],X=e0[e0.cote>0?'gauche':'droite'];o.chaine.promesse=X&&X.rayons?X.rayons.filter(Boolean).map(ray).join(' | '):null;
        o.chaine.chocMin=X&&X.rayons?X.rayons.filter(r=>r&&r.issue==='choc').reduce((a,r)=>Math.min(a,+r.t||0),Infinity):null;if(o.chaine.chocMin===Infinity)o.chaine.chocMin=null;}}
    o.fatal={voulu:fatal.voulu,duree_s:fatal.duree,s:fatal.s0,vitesse:sol?sol[6]:null,croisiere:E.vPalier,vSurCroisiere:sol&&E.vPalier?r2(sol[6]/E.vPalier):null,
      lat:sol?sol[4]:null,cap:sol?sol[5]:null,virage:sol&&sol[11]!=null?{d:sol[11],rayonSigne:sol[12],vSure:sol[13]}:null,dessous:sol?sol[18]:null,nitroSol:sol?sol[7]:null};
    /* l'engagement : la premiere vue de la serie d'ordres « volant plein » qui mene au decollage */
    let k=fatal.i0-1;while(k>0&&F[k-1][1]===0&&F[k-1][16]!=null&&Math.abs(F[k-1][16])===1&&F[k-1][17]==null)k--;
    const eng=F[k];
    if(fatal.voulu&&eng){o.fatal.engage={tAvantDecollage:r2((fatal.image0-eng[0])/60),lat:eng[4],cap:eng[5],vitesse:eng[6],cote:eng[16]};
      const a=parImage.get(eng[0]);
      if(a&&a.vue.sorties){const S=a.vue.sorties,X=S[eng[16]>0?'gauche':'droite'];
        o.fatal.engage.sortie=X?{t:X.t,rayons:(X.rayons||[]).map(ray)}:null;o.fatal.engage.virageLoin=a.vue.route?a.vue.route.map(p=>p.d+':'+r2(p.virage)).join(' '):null;
        o.fatal.engage.troncons=(a.vue.troncons||[]).length;}}
    /* le vol, vue par vue : ce que le radar annonce */
    o.fatal.vol=[];
    for(let i=fatal.i0;i<F.length;i++){const a=parImage.get(F[i][0]);if(!a)continue;const vl=a.vue.vol||{},Y=vl.radar&&Array.isArray(vl.radar.rayons)?vl.radar.rayons:[];
      o.fatal.vol.push({t:r2((F[i][0]-fatal.image0)/60),lat:F[i][14],haut:F[i][15],ordre:JSON.stringify(a.ordre),rayons:Y.map(ray).join(' | ')});}
    /* le radar a-t-il vu le choc ? premiere vue ou TOUS les rayons longs meurent ; premiere vue ou un rayon au moins sauve */
    const vues=o.fatal.vol,sauveQ=s=>/:(pose|levre|portail)/.test(s);
    o.fatal.radar={vues:vues.length,unRayonSauve:vues.filter(x=>x.rayons.split(' | ').some(sauveQ)).length,
      premiereVue:vues[0]?vues[0].rayons:null};
  }
  bilan.push(o);
  const V=o.ville;
  console.log('\n=== graine '+o.graine+' : morte a '+o.tFin+' s, '+o.carte+'/'+o.cause+', palier '+o.palier+' ['+o.phase+'] ===');
  console.log('  en ville : '+V.sol_s+' s au sol, '+V.vols+' vols ('+V.voulus+' voulus dont '+V.voulusPoses+' poses ; '+V.subis+' subis dont '+V.subisPoses+' poses)');
  if(o.fatal){const X=o.fatal,Ch=o.chaine;
    console.log('  CHAINE : '+Ch.vols+' vol(s) enchaines en '+Ch.duree_s+' s ; la racine ('+Ch.racineCarte+') est '+(Ch.racineVoulue?'un raccourci VOULU':'une sortie SUBIE')+' : decollage a '+Ch.racine.vitesse+' m/s, cap '+Ch.racine.cap+', vol de '+Ch.racine.duree_s+' s'+(Ch.poses.length?' ; poses de la chaine (cap a la pose) : '+Ch.poses.map(p=>p.capPose).join(', '):'')+(Ch.promesse?' ; le sol promettait a la racine : '+Ch.promesse:''));
    console.log('  vol fatal : '+(X.voulu?'VOULU (raccourci engage)':'SUBI')+', '+X.duree_s+' s de vol ; derniere vue au sol : vitesse '+X.vitesse+' m/s ('+X.vSurCroisiere+' x la croisiere), lat '+X.lat+', cap '+X.cap+' rad, nitro '+X.nitroSol+(X.dessous?', SOUS la dalle':'')+(X.virage?', virage a '+X.virage.d+' m rayon '+X.virage.rayonSigne+' vSure '+X.virage.vSure:''));
    if(X.engage)console.log('  engage '+X.engage.tAvantDecollage+' s avant le decollage, cote '+(X.engage.cote>0?'gauche':'droite')+', lat '+X.engage.lat+', cap '+X.engage.cap+' ; le sol promettait : '+(X.engage.sortie?'bord dans '+r2(X.engage.sortie.t)+' s ; '+X.engage.sortie.rayons.join(' | '):'(vue hors de l anneau)'));
    console.log('  radar en vol : '+X.radar.vues+' vues, '+X.radar.unRayonSauve+' avec au moins un rayon qui sauve');
    if(DETAIL)for(const x of X.vol)console.log('    +'+x.t+' s lat '+x.lat+' haut '+x.haut+' ordre '+x.ordre+'\n        '+x.rayons);
  }else console.log('  pas de vol fatal (mort au sol ou en vie)');
}
fs.mkdirSync(path.join(__dirname,'mesures'),{recursive:true});
fs.writeFileSync(path.join(__dirname,'mesures','autopsie.json'),JSON.stringify(bilan,null,1)+'\n');
/* le resume */
const M=bilan.filter(o=>o.fatal&&o.carte==='ville');
console.log('\n===== RESUME : '+bilan.length+' courses, '+M.length+' morts en vol en ville =====');
console.log('  vol fatal voulu (raccourci engage) : '+M.filter(o=>o.fatal.voulu).length+' ; subi : '+M.filter(o=>!o.fatal.voulu).length);
console.log('  duree du vol fatal (mediane) : voulu '+med(M.filter(o=>o.fatal.voulu).map(o=>o.fatal.duree_s))+' s ; subi '+med(M.filter(o=>!o.fatal.voulu).map(o=>o.fatal.duree_s))+' s');
console.log('  cap a la derniere vue au sol (mediane, valeur absolue) : voulu '+med(M.filter(o=>o.fatal.voulu).map(o=>Math.abs(o.fatal.cap)))+' rad ; subi '+med(M.filter(o=>!o.fatal.voulu).map(o=>Math.abs(o.fatal.cap)))+' rad');
console.log('  RACINE de la chaine fatale : raccourci voulu '+M.filter(o=>o.chaine.racineVoulue).length+' ; sortie subie '+M.filter(o=>!o.chaine.racineVoulue).length+' ; morts au premier vol '+M.filter(o=>o.chaine.vols===1).length+', apres une chaine de rebonds '+M.filter(o=>o.chaine.vols>1).length);
const S=k=>bilan.reduce((a,o)=>a+o.ville[k],0);
console.log('  tous les vols en ville de ces courses : '+S('vols')+' ; voulus '+S('voulus')+' (poses '+S('voulusPoses')+') ; subis '+S('subis')+' (poses '+S('subisPoses')+') ; '+r2(S('sol_s')/60)+' min au sol en ville');
