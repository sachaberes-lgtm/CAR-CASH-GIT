/* fabrique compose.html a partir de scene.html : meme panneau des reseaux, mais a gauche l'IMAGE DU VRAI JEU (le film de la salle de projection, relu image par image). */
'use strict';
const fs=require('fs'),path=require('path');
let h=fs.readFileSync(path.join(__dirname,'scene.html'),'utf8');
const rempl=(a,b)=>{if(h.indexOf(a)<0)throw new Error('introuvable : '+a.slice(0,60));h=h.replace(a,b);};
rempl('width="1280" height="720"','width="1760" height="720"');
rempl('W=1280,H=720,GX=800','W=1760,H=720,GX=1280');
rempl('const xI=1010,xH=1118,xO=1196','const xI=1490,xH=1598,xO=1676');
const NOUVEAU=String.raw`
/* ===== L'IMAGE DU VRAI JEU A GAUCHE ===== */
function gauche2(t,s,img){
  g.drawImage(img,0,0,GX,H);
  const R=C.routes[s.r];
  let d=g.createLinearGradient(0,0,0,84);d.addColorStop(0,'rgba(8,12,20,.78)');d.addColorStop(1,'rgba(8,12,20,0)');g.fillStyle=d;g.fillRect(0,0,GX,84);
  g.fillStyle=K.encre;g.font='600 26px '+TIT;g.textAlign='left';g.textBaseline='alphabetic';g.fillText('CASH CAR · LE CHAMPION c0025',20,36);
  g.fillStyle=K.encre;g.globalAlpha=.8;g.font='15px '+TXT;g.fillText('le vrai jeu, rejoué image par image · route '+(s.r+1)+' sur '+C.routes.length+' · '+R.nm.toLowerCase(),20,58);g.globalAlpha=1;
  d=g.createLinearGradient(0,H-110,0,H);d.addColorStop(0,'rgba(8,12,20,0)');d.addColorStop(.45,'rgba(8,12,20,.72)');d.addColorStop(1,'rgba(8,12,20,.9)');g.fillStyle=d;g.fillRect(0,H-110,GX,110);
  const cases=[['PALIER',String(s.pal)],['KM/H',String(s.kmh)],['PIÈCES',String(s.pieces)],['TEMPS',fr(Math.min(t,FIN),1)+' s']];
  cases.forEach((c,i)=>{const x=24+i*160;g.fillStyle=K.doux;g.font='600 13px '+TXT;g.fillText(c[0],x,H-58);g.fillStyle=i===0?K.piece:K.encre;g.font='600 40px '+TIT;g.fillText(c[1],x,H-18);});
  g.textAlign='right';g.font='600 20px '+TIT;
  if(s.mort){g.fillStyle=K.encre;g.fillText('MORT · '+(CAUSES[C.fin.cause]||C.fin.cause).toUpperCase(),GX-22,H-44);g.fillStyle=K.doux;g.font='15px '+TXT;g.fillText('au palier '+D.resultat.palier+', après '+fr(FIN,1)+' s',GX-22,H-20);}
  else{g.fillStyle=s.vol?K.pos:K.doux;g.fillText(s.vol?('EN VOL · '+Math.round(s.h)+' m'):'AU SOL',GX-22,H-44);if(s.nit){g.fillStyle=K.piece;g.fillText('NITRO',GX-22,H-18);}}
  g.textAlign='left';}
function composer(t,img){const s=etat(t);gauche2(t,s,img);droite(t,s);}
/* le film de la salle de projection : un WebM ecrit a la main (ml/labo/projection.js, webm) ; on en sort les images VP9 dans l'ordre */
function demux(buf){const u=new Uint8Array(buf),V=[];let p=0;
  const id=()=>{const b=u[p];let l=1;if(b&0x80)l=1;else if(b&0x40)l=2;else if(b&0x20)l=3;else l=4;let v=0;for(let i=0;i<l;i++)v=v*256+u[p+i];p+=l;return v;};
  const taille=()=>{const b=u[p];let l=1;while(l<=8&&!(b&(1<<(8-l))))l++;let v=b&((1<<(8-l))-1);for(let i=1;i<l;i++)v=v*256+u[p+i];p+=l;return v;};
  function marche(fin,niveau){while(p<fin){const i=id(),n=taille(),q=p;
    if(i===0x18538067||i===0x1F43B675){marche(q+n,niveau+1);}
    else if(i===0xA3){V.push({k:!!(u[q+3]&0x80),d:u.subarray(q+4,q+n)});}
    p=q+n;}}
  marche(u.length,0);return V;}
const pause=()=>new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=()=>r();c.port2.postMessage(0);});
async function fabriquer2(){
  dire('lecture du film du jeu…');
  const V=demux(await (await fetch(Q.get('film')||'film.webm')).arrayBuffer());
  dire('film du jeu : '+V.length+' images');
  const cv2=document.createElement('canvas');cv2.width=1320;cv2.height=540;const g2=cv2.getContext('2d');
  const sorties=[{nom:Q.get('nom')||'champion-c0025-3d-neurones.mp4',c:cv,w:W,h:H,debit:+(Q.get('debit')||4500000),m:[],avcC:null},
                 {nom:Q.get('nomLeger')||'champion-c0025-3d-neurones-leger.mp4',c:cv2,w:1320,h:540,debit:+(Q.get('debitLeger')||1000000),m:[],avcC:null}];
  let erreur=null,faites=0;
  for(const S of sorties){const conf={codec:'avc1.640028',width:S.w,height:S.h,bitrate:S.debit,framerate:IPS,avc:{format:'avc'},latencyMode:'quality'};
    const ok=await VideoEncoder.isConfigSupported(conf);if(!ok.supported){dire('ECHEC : encodage '+S.w+'x'+S.h+' refuse');return;}
    S.enc=new VideoEncoder({output:(ch,meta)=>{const d=new Uint8Array(ch.byteLength);ch.copyTo(d);S.m.push({d,cle:ch.type==='key'});if(meta&&meta.decoderConfig&&meta.decoderConfig.description&&!S.avcC)S.avcC=new Uint8Array(meta.decoderConfig.description);},error:e=>{erreur=e;}});
    S.enc.configure(conf);}
  const dec=new VideoDecoder({output:f=>{try{const n=Math.round(f.timestamp*60/1e6);
      if(n%2===0){const j=n/2;composer(n/60,f);g2.drawImage(cv,0,0,1320,540);
        for(const S of sorties){const o=new VideoFrame(S.c,{timestamp:Math.round(j*1e6/IPS),duration:Math.round(1e6/IPS)});S.enc.encode(o,{keyFrame:j%60===0});o.close();}
        faites++;}}catch(e){erreur=e;}f.close();},error:e=>{erreur=e;}});
  dec.configure({codec:'vp09.00.31.08',codedWidth:1280,codedHeight:720});
  for(let i=0;i<V.length&&!erreur;i++){
    dec.decode(new EncodedVideoChunk({type:V[i].k?'key':'delta',timestamp:Math.round(i*1e6/60),data:V[i].d}));
    while(!erreur&&(dec.decodeQueueSize>8||sorties[0].enc.encodeQueueSize>5||sorties[1].enc.encodeQueueSize>5))await pause();
    if(i%300===0){dire('assemblage : image '+i+' sur '+V.length);await pause();}}
  await dec.flush();dec.close();
  for(const S of sorties){await S.enc.flush();S.enc.close();}
  if(erreur){dire('ECHEC : '+(erreur.message||erreur));return;}
  const bilan=[];
  for(const S of sorties){if(!S.avcC){dire('ECHEC : pas de description du codec');return;}
    const b=mp4(S.m,S.avcC,S.w,S.h,IPS);const r=await fetch('/sauver?nom='+encodeURIComponent(S.nom),{method:'POST',body:b});bilan.push(S.nom+' '+S.m.length+' images '+b.size+' octets ('+await r.text()+')');}
  dire('FINI : '+bilan.join(' ; '));}
`;
const DEPART="if(Q.get('encoder'))fabriquer().catch(e=>dire('ECHEC : '+e.message));";
rempl(DEPART,NOUVEAU+"\nif(Q.get('encoder'))fabriquer2().catch(e=>dire('ECHEC : '+e.message));");
fs.writeFileSync(path.join(__dirname,'compose.html'),h);
const m=h.match(/<script>([\s\S]*)<\/script>/);fs.writeFileSync(path.join(__dirname,'..','verif-compose.js'),m[1]);
console.log('compose.html ecrit',h.length);
