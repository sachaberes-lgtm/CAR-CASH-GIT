/* (6/12/2026) LES PHOTOS « MULTIJOUEUR », etape 2. Pour chaque photo du plan : la course du bot « principal » est projetee dans le vrai jeu
   (salle de projection, ml/labo/projection.js, navigateur sans fenetre, sauvegarde videe), arretee a la seconde voulue ; mise-en-scene.js pose
   alors les autres bots a la position qu'ils avaient A LA MEME SECONDE sur la meme route (leurs trajectoires du simulateur, meme graine, meme
   map), et la photo est prise sous chaque angle demande. Le jeu n'a pas de course a plusieurs : c'est une MISE EN SCENE de vraies courses.
   La voiture principale est controlee : sa position dans le navigateur est comparee a sa trajectoire du simulateur (ecart en metres, ecrit).
   usage (racine du depot) : node ml/ecurie/portfolio/outils/photos-multijoueur/photographier.js <plan.json> <labo> <dossier des photos>
                             [--salle http://localhost:3175] [--seulement nom1,nom2] [--echelle 2]
   (la salle doit tourner : LABO_DIR=<labo> node ml/labo/projection.js --port 3175) */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib'),NV=require('../video-mosaique/navigateur.js');
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
const PLAN=JSON.parse(fs.readFileSync(A[0],'utf8')),LABO=path.resolve(A[1]),SORTIE=path.resolve(A[2]),SALLE=opt('salle','http://localhost:3175');
const SEUL=opt('seulement',null),ECH=+opt('echelle',2);
fs.mkdirSync(SORTIE,{recursive:true});
const dors=ms=>new Promise(r=>setTimeout(r,ms)),dire=s=>console.log(new Date().toTimeString().slice(0,8)+' '+s);
const MISE=fs.readFileSync(path.join(__dirname,'mise-en-scene.js'),'utf8');

/* les trajectoires (une mesure toutes les 0,1 s : t, route, s, lat, x, y, z...) */
const TR={};
for(const b of PLAN.bots){const t=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(LABO,'trajectoires',b.id+'-g'+PLAN.graine+'.json.gz'))));
  const c=t.cols,ix=n=>c.indexOf(n);TR[b.id]={fin:t.fin,E:t.ech.map(e=>({t:e[ix('t')],r:e[ix('r')],s:e[ix('s')],x:e[ix('x')],y:e[ix('y')],z:e[ix('z')]})),
    morts:t.ev.filter(e=>e[1]==='mort').map(e=>e[0])};}
/* la position d'un bot a la seconde t (interpolee), et sa direction (de t-0,15 a t+0,15) ; null s'il n'est plus en course ou plus sur la route 0 */
function etat(id,t){const T=TR[id],E=T.E;if(t>T.fin.t)return null;if(T.morts.some(m=>m<=t&&m>t-1.5))return null;
  const at=u=>{let i=0;while(i+1<E.length&&E[i+1].t<=u)i++;const a=E[i],b=E[Math.min(i+1,E.length-1)],k=b.t>a.t?Math.max(0,Math.min(1,(u-a.t)/(b.t-a.t))):0;
    return {r:a.r,s:a.s+(b.s-a.s)*k,x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k,z:a.z+(b.z-a.z)*k};};
  const p=at(t);if(p.r!==0)return null;const a=at(Math.max(0,t-.15)),b=at(t+.15);return Object.assign(p,{d:[b.x-a.x,b.y-a.y,b.z-a.z]});}
/* l'ecart au premier : le temps que le premier a mis pour aller de la ou est ce bot jusqu'a la ou il est */
function quandA(id,s){const E=TR[id].E;for(let i=1;i<E.length;i++)if(E[i].r===0&&E[i].s>=s){const a=E[i-1],b=E[i];return a.t+(b.t-a.t)*((s-a.s)/Math.max(1e-6,b.s-a.s));}return null;}

(async()=>{
  const NAV=NV.trouver(opt('navigateur',null));if(!NAV){console.error('aucun navigateur');process.exit(1);}
  const N=await NV.lancer(NAV,path.join(LABO,'profils','photos-'+Date.now()),SALLE+'/projection?rejeu='+PLAN.photos[0].principal+'-g'+PLAN.graine+'&images=600&cadence=libre','1400,900');
  const bilan=[];
  try{
    const attendre=async()=>{for(let i=0;i<200;i++){await dors(1500);const p=await NV.valeur(N,'window.__etat&&window.__etat.phase');if(p==='fini')return p;if(await NV.valeur(N,'window.__etat&&window.__etat.erreur'))return 'erreur';}return 'trop long';};
    dire('chauffe (le jeu se met en cache)…');await dors(3000);await attendre();
    for(const ph of PLAN.photos){
      if(SEUL&&!SEUL.split(',').includes(ph.nom))continue;
      const F=Math.round(ph.t*60),t=F/60,course=ph.principal+'-g'+PLAN.graine;
      await NV.valeur(N,"(function(){try{localStorage.removeItem('cashcarSave');}catch(e){}return 1;})()");
      await NV.cdp(N,'Page.navigate',{url:SALLE+'/projection?rejeu='+course+'&images='+F+'&cadence=libre'});await dors(2500);
      const ph9=await attendre();
      const pos=await NV.valeur(N,"JSON.stringify(document.getElementById('jeu').contentWindow.__EV('carGroup.position.toArray()'))");
      const vrai=etat(ph.principal,t),pp=JSON.parse(pos||'[0,0,0]'),ecart=vrai?Math.hypot(pp[0]-vrai.x,pp[1]-vrai.y,pp[2]-vrai.z):null;
      dire(ph.nom+' : '+course+' arretee a '+t.toFixed(2)+' s ('+ph9+') ; la voiture principale est a '+(ecart==null?'?':ecart.toFixed(1))+' m de sa trajectoire du simulateur');
      /* les autres bots a la meme seconde, le classement */
      const tous=PLAN.bots.map(b=>({b,e:etat(b.id,t)})).filter(x=>x.e);
      tous.sort((a,b)=>b.e.s-a.e.s);
      const tete=tous[0];
      const classement=tous.map((x,i)=>{let ec='';if(i>0){const q=quandA(tete.b.id,x.e.s);const g=q==null?null:t-q;ec=g==null?'':'+'+g.toFixed(g<10?2:1)+' s';}else ec='1ER';
        return {pseudo:x.b.pseudo,ecart:ec,moi:x.b.id===ph.principal};});
      const rang=id=>tous.findIndex(x=>x.b.id===id)+1;
      const P={principale:{voiture:PLAN.bots.find(b=>b.id===ph.principal).voiture,pseudo:PLAN.bots.find(b=>b.id===ph.principal).pseudo,rang:rang(ph.principal),d:vrai?vrai.d:[0,0,1]},
        fantomes:tous.filter(x=>x.b.id!==ph.principal).map(x=>({voiture:x.b.voiture,pseudo:x.b.pseudo,rang:rang(x.b.id),x:x.e.x,y:x.e.y,z:x.e.z,d:x.e.d})),
        classement:ph.classement===false?null:classement,titre:ph.titre||null,sousTitre:ph.sousTitre||null,ratio:ECH,cadre:ph.cadre||null};
      const ok=await NV.valeur(N,"(function(){const w=document.getElementById('jeu').contentWindow;w.__EV("+JSON.stringify(MISE)+");return typeof w.__MISE;})()");
      if(ok!=='function'){dire('  la mise en scene ne s est pas installee : '+ok);continue;}
      const rect=JSON.parse(await NV.valeur(N,"JSON.stringify(document.getElementById('jeu').getBoundingClientRect())"));
      for(const cam of ph.cameras||['jeu']){
        const r=await NV.valeur(N,"(function(){try{const w=document.getElementById('jeu').contentWindow;return JSON.stringify(w.__MISE("+JSON.stringify(Object.assign({},P,{camera:cam}))+"));}catch(e){return 'ERREUR '+e.message+' '+(e.stack||'').slice(0,300);}})()",30000);
        if(!r||/^ERREUR/.test(r)){dire('  '+cam+' : '+r);continue;}
        await dors(400);
        const img=await NV.cdp(N,'Page.captureScreenshot',{format:'png',clip:{x:rect.x,y:rect.y,width:rect.width,height:rect.height,scale:ECH},captureBeyondViewport:false},60000);
        if(!img||!img.data){dire('  '+cam+' : pas de capture');continue;}
        const f=path.join(SORTIE,ph.nom+'-'+cam+'.png');fs.writeFileSync(f,Buffer.from(img.data,'base64'));
        dire('  '+path.basename(f)+' ('+Math.round(fs.statSync(f).size/1024)+' Ko) · '+tous.length+' voitures en course');
        bilan.push({photo:path.basename(f),principal:ph.principal,t:+t.toFixed(2),camera:cam,ecartPrincipale_m:ecart==null?null:+ecart.toFixed(1),voitures:tous.length,classement:classement.map(c=>c.pseudo+' '+c.ecart)});
      }
    }
  }finally{NV.fermer(N);fs.writeFileSync(path.join(SORTIE,'bilan.json'),JSON.stringify({graine:PLAN.graine,carte:PLAN.carte,bots:PLAN.bots,photos:bilan},null,1));}
  dire('fini : '+bilan.length+' photos');process.exit(0);
})();
