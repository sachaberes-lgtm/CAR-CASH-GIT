#!/usr/bin/env node
/* ===== LA PLANCHE DU CHAPITRE 4 SUR LES VRAIES IMAGES DU JEU (2026-12-06, session ch4 : « fais ta planche v2 avec de vraies images du jeu ») =====
   Pour chaque seconde k du chapitre (image 60 k) : l'image du film du studio qui tombe a cet instant (plans/brouillon/*.json, films dans
   $VIDEO_LABO/ch4/brouillon/<plan>/), et par-dessus les surimpressions de ch4.js en mode « reel » (mots, compteur, nombres de l'ADN ;
   jamais de forme de remplacement). Les etiquettes GEN. N se posent a la vraie place de chaque voiture (images.json du studio).
   Une seconde sans film du studio reste en maquette, marquee. Chrome sans fenetre et muet : a lancer SOUS verrou-banc.sh, par l'appelant.
   usage : VIDEO_LABO=… node composer.cjs <sortie.jpg> [--images <dossier des images pleines>] */
'use strict';
const fs=require('fs'),path=require('path'),http=require('http'),net=require('net'),{spawn,execFileSync}=require('child_process');
const ICI=__dirname,RACINE=path.resolve(ICI,'../../../../../../..'),LABO=process.env.VIDEO_LABO;if(!LABO)throw new Error('VIDEO_LABO manquant');
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
const SORTIE=path.resolve(A[0]),IMAGES=opt('images',null);
const CHROME='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PLANS=[[0,'A1 entrée, titre'],[150,"A2 l'ADN"],[300,'A3 se placer'],[412,'A4 nitro'],[525,'A5 voler'],
  [600,'B1 génération 1'],[900,'B2 au ras du sol'],[1200,'B3 sélection'],[1350,'C1 gén. 1'],[1575,'C2 gén. 10'],[1725,'C3 gén. 51'],
  [1838,'C4 gén. 100'],[1913,'C5 gén. 215'],[2100,'D1 les cinq'],[2400,'D2 la montée'],[2550,'E1 la pose longue'],[3000,"E2 l'œuvre"]];
const nomPlan=F=>{let p=PLANS[0][1];for(const[a,b]of PLANS)if(F>=a)p=b;return p;};
/* les films : pour chaque plan, le film final ($VIDEO_LABO/ch4/films/<plan>/), sinon l'essai (ch4/essai/<plan>/, ses premieres images
   seulement), sinon le brouillon (ch4/brouillon/<plan>/, doublures a 2 i/s) ; v2c (6/12, chef : « refais la planche v2c sur les vrais films ») */
const FI=path.join(ICI,'..','plans','final'),BR=path.join(ICI,'..','plans','brouillon');
const lire=f=>{try{return JSON.parse(fs.readFileSync(f,'utf8'));}catch(e){return null;}};
const sources=[];
for(const f of fs.readdirSync(FI).filter(f=>f.endsWith('.json'))){const P=lire(path.join(FI,f));if(!P||!P.nom)continue;
  for(const [genre,dos,nomF,PP] of [['film','films',P.nom,P],['essai','essai',P.nom,P],['brouillon','brouillon',P.nom+'-brouillon',lire(path.join(BR,P.nom+'-brouillon.json'))]]){
    if(!PP)continue;const d=path.join(LABO,'ch4',dos,P.nom),mp4=path.join(d,nomF+'.mp4');if(!fs.existsSync(mp4))continue;
    const im=lire(path.join(d,'images.json')),c=lire(path.join(d,'controle.json'));
    const n=im&&im.images?im.images.length:Math.round(PP.duree*PP.ips);
    sources.push({genre,P:PP,debut:P.debutDansLeChapitre,mp4,im,n,
      echec:!!(c&&c._plan&&((c._plan.traversees&&c._plan.traversees.ok===false)||(c._plan.garde&&c._plan.garde.ok===false))),
      doublures:genre==='brouillon'?PP.voitures.map(v=>v.rejeu.replace(/-g\d+$/,'')):[]});}}
const ORDRE={film:0,essai:1,brouillon:2};sources.sort((a,b)=>ORDRE[a.genre]-ORDRE[b.genre]);
function image(mp4,i){return execFileSync('ffmpeg',['-v','error','-i',mp4,'-vf','select=eq(n\\,'+i+')','-frames:v','1','-f','image2pipe','-c:v','mjpeg','-q:v','3','-'],{maxBuffer:1<<26});}
const secondes=[];
for(let k=0;k<55;k++){const F=60*k;
  const fm=sources.find(x=>{if(F<x.debut||F>=x.debut+Math.round(x.P.duree*60))return false;return Math.round((F-x.debut)/60*x.P.ips)<x.n;});
  let fond=null,etiq=null,note='MAQUETTE (pas de film)';
  if(fm){const i=Math.min(fm.n-1,Math.round((F-fm.debut)/60*fm.P.ips));
    fond='data:image/jpeg;base64,'+image(fm.mp4,i).toString('base64');
    if(fm.im&&fm.im.images[i]&&fm.im.images[i].ecran)etiq=fm.im.images[i].ecran.map((e,j)=>({x:e[0],y:e[1],vis:e[4],rejeu:fm.im.voitures[j]}));
    note=fm.genre.toUpperCase()+(fm.echec?' (EN ECHEC)':'')+' · '+fm.P.nom.replace(/-brouillon$/,'').replace(/^ch4-/,'')+' i'+i+(fm.doublures.length?' · doublures':'');}
  secondes.push({k,F,plan:nomPlan(F),fond,etiq,note});}
const police=fs.readFileSync(path.join(RACINE,'VERSION PRINCIPALE/assets/fonts/pressstart2p.woff2')).toString('base64');
const html=`<!doctype html><html><head><meta charset="utf-8"><style>@font-face{font-family:"Press Start 2P";src:url(data:font/woff2;base64,${police}) format("woff2");}</style></head><body>
<canvas id="c" width="1920" height="1080"></canvas>
<script>${fs.readFileSync(path.join(ICI,'donnees-anim.js'),'utf8')}</script><script>${fs.readFileSync(path.join(ICI,'ch4.js'),'utf8')}</script>
<script>
const A=window.CH4ANIM,cv=document.getElementById('c'),x=cv.getContext('2d'),couche=document.createElement('canvas');couche.width=1920;couche.height=1080;const cc=couche.getContext('2d');
const COL=5,TW=576,TH=324,BAR=24,pl=document.createElement('canvas');pl.width=COL*TW;pl.height=Math.ceil(55/COL)*(TH+BAR);const p=pl.getContext('2d');
p.fillStyle='#05030c';p.fillRect(0,0,pl.width,pl.height);
/* les cinq : quel rejeu porte quelle generation (D1) */
const QUIGEN={};
window.poser=async function(s){
  x.clearRect(0,0,1920,1080);
  if(s.fond){const im=new Image();im.src=s.fond;await im.decode();x.drawImage(im,0,0,1920,1080);A.dessiner(cc,s.F,{reel:true});x.drawImage(couche,0,0);}   /* dessiner() efface son canevas : les surimpressions sur un calque a part */
  else A.dessiner(x,s.F,{});
  /* D1 : les etiquettes a la vraie place des voitures */
  if(s.etiq&&s.F>=2112&&s.F<2232)s.etiq.forEach((e,j)=>{if(!e.vis)return;const g=A.CINQ[j];if(g==null)return;
    x.save();x.font='16px "Press Start 2P"';x.textAlign='center';x.shadowColor=A.couleurGen(g);x.shadowBlur=10;x.fillStyle=A.couleurGen(g);x.fillText('GÉN. '+g,e.x,e.y);x.restore();});
  const c=(s.k%COL)*TW,r=Math.floor(s.k/COL)*(TH+BAR);p.imageSmoothingQuality='high';p.drawImage(cv,c,r,TW,TH);
  p.fillStyle='#120b24';p.fillRect(c,r+TH,TW,BAR);p.fillStyle='#ffc53d';p.font='bold 13px monospace';p.fillText(String(s.k).padStart(2,'0')+' s · '+s.F+' · '+s.plan,c+6,r+TH+16);
  p.fillStyle=!s.fond||/ECHEC|doublures/.test(s.note)?'#ff5b7a':'#8c87a3';p.font='11px monospace';p.textAlign='right';p.fillText(s.note.slice(0,46),c+TW-6,r+TH+16);p.textAlign='left';
  return cv.toDataURL('image/jpeg',.9);
};
window.planche=()=>pl.toDataURL('image/jpeg',.88);
document.fonts.load('16px "Press Start 2P"').then(()=>{window.__pret=true;});
</script></body></html>`;
const portLibre=()=>new Promise(ok=>{const s=net.createServer();s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>ok(p));});});
const dors=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(html);});
  const pHttp=await portLibre();await new Promise(ok=>srv.listen(pHttp,'127.0.0.1',ok));
  const profil=path.join(path.dirname(SORTIE),'profil-'+process.pid+'-'+Date.now()),pCdp=await portLibre();
  const ch=spawn(CHROME,['--headless=new','--user-data-dir='+profil,'--remote-debugging-port='+pCdp,'--no-first-run','--mute-audio','--hide-scrollbars',
    '--window-size=1920,1200','http://127.0.0.1:'+pHttp+'/'],{stdio:'ignore',detached:true});
  const fin=code=>{try{process.kill(-ch.pid,'SIGKILL');}catch(e){}try{execFileSync('pkill',['-9','-f',path.basename(profil)],{stdio:'ignore'});}catch(e){}
    try{fs.rmSync(profil,{recursive:true,force:true});}catch(e){}srv.close();process.exit(code);};
  try{
    let ws=null;
    for(let i=0;i<60&&!ws;i++){await dors(500);try{const j=await new Promise((ok,non)=>http.get('http://127.0.0.1:'+pCdp+'/json',r=>{let s='';r.on('data',d=>s+=d);r.on('end',()=>ok(JSON.parse(s)));}).on('error',non));
      const p=j.find(x=>x.type==='page');if(p)ws=p.webSocketDebuggerUrl;}catch(e){}}
    if(!ws)throw new Error('pas de page');
    const W=new WebSocket(ws);await new Promise((ok,non)=>{W.onopen=ok;W.onerror=non;});
    let id=0;const att=new Map();W.onmessage=m=>{const d=JSON.parse(m.data);if(att.has(d.id)){att.get(d.id)(d.result);att.delete(d.id);}};
    const ev=e=>new Promise(ok=>{const k=++id;att.set(k,ok);W.send(JSON.stringify({id:k,method:'Runtime.evaluate',params:{expression:e,awaitPromise:true,returnByValue:true}}));});
    for(let i=0;i<60;i++){const r=await ev('!!window.__pret');if(r&&r.result&&r.result.value)break;await dors(250);}
    if(IMAGES)fs.mkdirSync(IMAGES,{recursive:true});
    for(const s of secondes){const r=await ev('window.poser('+JSON.stringify(s)+')');const u=r&&r.result&&r.result.value;if(!u)throw new Error('seconde '+s.k+' : '+JSON.stringify(r).slice(0,200));
      if(IMAGES)fs.writeFileSync(path.join(IMAGES,String(s.k).padStart(2,'0')+'.jpg'),Buffer.from(u.slice(u.indexOf(',')+1),'base64'));}
    const r=await ev('window.planche()');const u=r.result.value;fs.writeFileSync(SORTIE,Buffer.from(u.slice(u.indexOf(',')+1),'base64'));
    console.log('FINI',SORTIE,'·',secondes.filter(s=>s.fond).length,'secondes de jeu sur 55');
    fin(0);
  }catch(e){console.error('ECHEC',e.message);fin(1);}
})();
