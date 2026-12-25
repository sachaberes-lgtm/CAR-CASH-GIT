/* ===== LES DECISIONS DE L'EXPERT (2026-12-25, plan en ecran partage : « comment il reflechit ») =====
   Rejoue UNE course de l'expert (d1760aa670de, main de robot 3,2) sans ecran, avec son vrai pilote, et garde a chaque decision (20 par seconde) :
   ce qu'il voit, les trajectoires qu'il imagine et la note qu'il donne a chacune, ce qu'il choisit, et les touches image par image.
   Le texte du pilote est une COPIE instrumentee en memoire (rien n'est ecrit dans le depot) : des lignes qui LISENT, aucune qui decide.
   LA PREUVE : les touches doivent etre exactement celles du rejeu garde (celui que le studio filme) ; sinon le fichier n'est pas ecrit.
   --reseaux coupes  : les deux petits reseaux ne sont plus calcules du tout (ils rendent 0)
   --reseaux hasard  : leurs neurones recoivent des poids tires au hasard, sorties gardees
   Memes touches dans les deux cas = ces reseaux ne decident de rien chez lui.
   usage (depuis la racine du depot) :
     LABO_DIR=<labo a part> node ml/ecurie/portfolio/video-portfolio/animations-ml/outils/decisions-expert.js \
       --pilote <champion.js> --rejeu <expert-gN.json> --de 300 --a 515 --sortie <fichier.json.gz> [--reseaux coupes|hasard] [--traces]
   --bref (avec --traces) : une ligne par decision [image, en vol, trajectoires simulees, vitesse m/s, palier], pour chercher une fenetre sans remplir la memoire */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib'),crypto=require('crypto');
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:d;};
const RACINE=path.resolve(__dirname,'..','..','..','..','..','..');
if(!process.env.LABO_DIR){console.error('LABO_DIR manque : un labo a part, jamais ml/labo');process.exit(1);}
const RJ=JSON.parse(fs.readFileSync(opt('rejeu'),'utf8')),DE=+opt('de',0),AA=+opt('a',60),SORTIE=opt('sortie',null),RES=opt('reseaux','vrais');
const H=require(path.join(RACINE,'ml','bot','doigts')).HUMAIN;H.decision=3;H.appui=2;H.repos=2;
const L=require(path.join(RACINE,'ml','labo','labo'));
const {ouvrir,charger,course}=require(path.join(RACINE,'ml','bot','piloter'));
let texte=fs.readFileSync(opt('pilote'),'utf8');const sha=crypto.createHash('sha1').update(texte).digest('hex').slice(0,12);
if(sha!==RJ.cerveau.sha){console.error('pilote '+sha+' : le rejeu a ete joue par '+RJ.cerveau.sha);process.exit(2);}
const pose=(avant,apres)=>{const n=texte.split(avant).length-1;if(n!==1){console.error('ancre trouvee '+n+' fois : '+avant.slice(0,70));process.exit(2);}texte=texte.replace(avant,()=>apres);};
/* au sol : les nombres que auSol vient de calculer, juste apres la nitro */
pose("  m.facon=null;m.nFigVol=0;\n  /* LE RACCOURCI","  __K={force:force,sens:sens,marge:margeV,jauge:jauge,cible:cible,ligne:m.ligne,max:max,lache:lache,sur:sur,seuil:seuil,pose:pose,but:but};\n  m.facon=null;m.nFigVol=0;\n  /* LE RACCOURCI");
/* la sortie : apres decide, on relit les rayons avec les fonctions PURES du pilote (vaut, prime) et la memoire du pilote */
texte=texte.replace('module.exports={','var __K=null;\nmodule.exports={');
texte+=`
;(function(){const d0=module.exports.decide;
  const note=r=>r?Math.round(r*10)/10:0;
  module.exports.decide=function(v,m){__K=null;const o=d0(v,m);
    if(o&&typeof o==='object'){const e={k:__K,facon:m.facon||null,voulu:!!m.voulu,sortie:m.sortie?{cote:m.sortie.cote,facon:m.sortie.facon,gain:m.sortie.gain}:null,cible:m.cible==null?null:m.cible,nFig:m.nFigVol|0};
      if(v.mode==='vol'&&v.vol&&v.vol.radar&&Array.isArray(v.vol.radar.rayons))
        e.rayons=v.vol.radar.rayons.filter(r=>r).map(r=>[r.m,r.issue,r.t==null?null:+r.t,note(vaut(r,!!LONGS[r.m]||r.m==='tenu',v)+(r.m==='tenu'?0:prime(r.m))),r.propre!==false,!!r.dessous]);
      if(v.mode==='sol'&&v.sorties){e.sorties={};for(const c of ['gauche','droite']){const X=v.sorties[c];if(X&&Array.isArray(X.rayons))
        e.sorties[c]={t:X.t,r:X.rayons.filter(r=>r).map(r=>[r.m,r.issue,r.t==null?null:+r.t,r.gain==null?null:Math.round(r.gain),r.propre!==false,!!r.dessous])};}}
      o.__pense=e;}
    return o;};})();
`;
if(RES==='coupes')pose('function reseau(W,x,nIn,nH,nOut,out){','function reseau(W,x,nIn,nH,nOut,out){for(let k=0;k<nOut;k++)out[k]=0;return out;}\nfunction reseau_ancien(W,x,nIn,nH,nOut,out){');
if(RES==='hasard'){let g=20261225;const al=()=>{g=(g*1103515245+12345)&0x7fffffff;return (g/0x7fffffff*2-1).toFixed(4);};
  for(const [nom,n] of [['WV',216],['WS',72]])texte=texte.replace(new RegExp('const '+nom+'=new Float64Array\\(\\[([^\\]]*)\\]\\)'),(t,l)=>{const w=l.split(',');for(let i=0;i<n;i++)w[i]=al();return 'const '+nom+'=new Float64Array(['+w.join(',')+'])';});}
/* --traces : garde aussi le TRACE de chaque trajectoire imaginee (les points par lesquels le simulateur des yeux passe), la piste et la caisse.
   Le texte des yeux (ml/bot/yeux.js) est instrumente en memoire, lui aussi : il note ou passe chaque trajectoire, il n'en change aucune. */
const TRACES=A.includes('--traces');
if(TRACES){const Y=require(path.join(RACINE,'ml','bot','yeux'));let t=Y.YEUX_CODE;
  const met=(av,ap)=>{const n=t.split(av).length-1;if(n!==1){console.error('yeux : ancre trouvee '+n+' fois : '+av.slice(0,70));process.exit(2);}t=t.replace(av,()=>ap);};
  met("const b0=e.bumps;let k=0;R.issue='libre';R.cause='';","const b0=e.bumps;let k=0;R.issue='libre';R.cause='';if(window.__TRC)TRACE=[e.px,e.py,e.pz];");
  met("const o={m:m,issue:R.issue,t:n2(R.k*H60),d:n0(R.d)};","const o={m:m,issue:R.issue,t:n2(R.k*H60),d:n0(R.d)};if(window.__TRC&&TRACE){const T9=[],n9=TRACE.length/3;for(let i9=0;i9<n9;i9+=6)T9.push(M.round(TRACE[i9*3]*10)/10,M.round(TRACE[i9*3+1]*10)/10,M.round(TRACE[i9*3+2]*10)/10);window.__TRC.push([m,R.issue,R.k,T9,[M.round(E.px*10)/10,M.round(E.py*10)/10,M.round(E.pz*10)/10]]);TRACE=null;}");
  met("copieG(GS,G0);let r;","copieG(GS,G0);let r;if(window.__TRC)window.__TRC.push(['>',loi,bord?1:0]);");
  met("  return yeux;\n})();",`  const CD9={px:0,py:0,pz:0,tx:0,ty:0,tz:1,nx:0,ny:1,nz:0,bx:1,by:0,bz:0};
  yeux.piste9=function(){const seg=gL/(gNP-1),pas=M.max(1,M.round(8/seg)),o=[],r=x=>M.round(x*1000)/1000;for(let i=0;i<gNP;i+=pas){const q=gP[i],n=gN[i],b=gB[i];o.push(r(q.x),r(q.y),r(q.z),r(b.x),r(b.y),r(b.z),r(n.x),r(n.y),r(n.z),gTR&&gTR[i]?1:0);}return JSON.stringify({L:gL,pas:pas*seg,demi:ROAD_HALF,pts:o});};
  yeux.signe9=function(){return gP;};
  yeux.corps9=function(){if(mode==='fall')return JSON.stringify([E0.px,E0.py,E0.pz,E0.ux,E0.uy,E0.uz,E0.vx,E0.vy,E0.vz]);cadre(s,CD9,side<0?-1:1);return JSON.stringify([CD9.px+CD9.bx*lat,CD9.py+CD9.by*lat,CD9.pz+CD9.bz*lat,CD9.nx,CD9.ny,CD9.nz,CD9.tx,CD9.ty,CD9.tz]);};
  return yeux;
})();`);
  Y.installer=J=>{J.ev(t);return J;};}
const PISTES=[],BREF=A.includes('--bref');let sg9=null;
const J=L.ensilence(()=>ouvrir({regime:(RJ.jeu&&RJ.jeu.regime)||'max'}));
const C=L.ensilence(()=>charger('expert.js',{source:texte}));
const D=[],leger=[];let der=-1;const t0=Date.now();
const d0=C.decide;
C.decide=function(vue){const r=d0.call(this,vue);let p=null;if(r&&r.__pense){p=r.__pense;delete r.__pense;}
  leger.push([vue.image,(vue.moteur|0)+1,vue.mode==='vol'?1:0]);
  let corps=null,trace=null;
  if(TRACES){const S=J.g.sandbox;if(vue.t>=DE-1&&!S.__TRC)S.__TRC=[];
    if(S.__TRC){trace=S.__TRC;S.__TRC=[];const g=S.__YEUX.signe9();if(g!==sg9&&!BREF){sg9=g;PISTES.push(JSON.parse(S.__YEUX.piste9()));}corps=JSON.parse(S.__YEUX.corps9()).map(x=>Math.round(x*1000)/1000);}}
  if(BREF){if(vue.t>=DE)D.push([vue.image,vue.mode==='vol'?1:0,(trace||[]).filter(x=>x[0]!=='>'&&x.length>4).length,Math.round(vue.vitesse*10)/10,(vue.moteur|0)+1]);}
  else if(vue.t>=DE&&vue.t<=AA&&SORTIE){const v=JSON.parse(JSON.stringify(vue));if(v.vol&&v.vol.radar)delete v.vol.radar.rayons;delete v.sorties;const o=JSON.parse(JSON.stringify(r));delete o.retours;const e={v:v,o:o,p:p};if(trace){e.c=corps;e.piste=PISTES.length-1;e.tr=trace;}D.push(e);}
  const q=Math.floor(vue.t/60);if(q!==der){der=q;process.stderr.write('course '+Math.round(vue.t)+' s, palier '+((vue.moteur|0)+1)+', '+Math.round((Date.now()-t0)/1000)+' s de calcul\n');}
  return r;};
const r=L.ensilence(()=>course(J,C,RJ.graine,{tmax:AA}));
const N=Math.round(AA*60),att=L.decoderTouches(RJ.touches).filter(x=>x[0]<N),eu=r.touches.filter(x=>x[0]<N);
let i=0;while(i<att.length&&i<eu.length&&att[i][0]===eu[i][0]&&att[i][1]===eu[i][1]&&!!att[i][2]===!!eu[i][2])i++;
const memes=i===att.length&&i===eu.length;
const dit={graine:RJ.graine,reseaux:RES,jusqu_a_s:AA,touches:eu.length,attendues:att.length,memes_touches:memes,premier_ecart_s:memes?null:+((att[i]||eu[i])[0]/60).toFixed(2),decisions:leger.length,gardees:D.length,calcul_s:Math.round((Date.now()-t0)/1000)};
if(SORTIE&&(memes||A.includes('--quand-meme')))fs.writeFileSync(SORTIE,zlib.gzipSync(JSON.stringify({format:'expert-decisions-1',dit:dit,rejeu:path.basename(opt('rejeu')),de:DE,a:AA,touches:att.filter(x=>x[0]>=(DE-3)*60),tenues_au_debut:(()=>{const T={};for(const x of att){if(x[0]>=(DE-3)*60)break;T[x[1]]=x[2]?1:0;}return T;})(),paliers:leger,pistes:PISTES,evenements:(r.partie.ev||[]).filter(e=>e[1]!=='piece'),decisions:D})));
console.log(JSON.stringify(dit));process.exit(memes?0:3);
