/* (30/11/2026) faire-compose.js, pour PLUSIEURS bots : le titre (?titre=), la course (?course=) et le film (?film=) se donnent dans l'adresse ;
   deux compteurs de plus sous l'image (FIGURES, RACCOURCIS, lus dans la course ecrite par course-pilote.js) ; la note du bas dit si les liaisons de
   sortie du pilote sont a zero ou non. Ecrit compose2.html dans le dossier donne (ou ici).   usage : node faire-compose2.js [dossier]
   fabrique compose.html a partir de scene.html : meme panneau des reseaux, mais a gauche l'IMAGE DU VRAI JEU (le film de la salle de projection, relu image par image). */
'use strict';
const fs=require('fs'),path=require('path');
let h=fs.readFileSync(path.join(__dirname,'scene.html'),'utf8');
const rempl=(a,b)=>{if(h.indexOf(a)<0)throw new Error('introuvable : '+a.slice(0,60));h=h.replace(a,b);};
rempl("fetch('course.json')","fetch(Q.get('course')||'course.json')");
rempl('width="1280" height="720"','width="1760" height="720"');
rempl('W=1280,H=720,GX=800','W=1760,H=720,GX=1280');
rempl('const xI=1010,xH=1118,xO=1196','const xI=1490,xH=1598,xO=1676');
const NOUVEAU=String.raw`
/* ===== L'IMAGE DU VRAI JEU A GAUCHE ===== */
function gauche2(t,s,img){
  g.drawImage(img,0,0,GX,H);
  const R=C.routes[s.r];
  let d=g.createLinearGradient(0,0,0,84);d.addColorStop(0,'rgba(8,12,20,.78)');d.addColorStop(1,'rgba(8,12,20,0)');g.fillStyle=d;g.fillRect(0,0,GX,84);
  g.fillStyle=K.encre;g.font='600 26px '+TIT;g.textAlign='left';g.textBaseline='alphabetic';g.fillText(Q.get('titre')||'CASH CAR · LE CHAMPION c0025',20,36);
  g.fillStyle=K.encre;g.globalAlpha=.8;g.font='15px '+TXT;g.fillText('le vrai jeu, rejoué image par image · route '+(s.r+1)+' sur '+C.routes.length+' · '+R.nm.toLowerCase(),20,58);g.globalAlpha=1;
  d=g.createLinearGradient(0,H-110,0,H);d.addColorStop(0,'rgba(8,12,20,0)');d.addColorStop(.45,'rgba(8,12,20,.72)');d.addColorStop(1,'rgba(8,12,20,.9)');g.fillStyle=d;g.fillRect(0,H-110,GX,110);
  const nf=(D.figures||[]).filter(e=>e[0]<=t).reduce((a,e)=>a+e[1],0),nr=(D.raccourcis||[]).filter(e=>e[0]<=t).length;
  const cases=[['PALIER',String(s.pal)],['KM/H',String(s.kmh)],['PIÈCES',String(s.pieces)],['FIGURES',String(nf)],['RACCOURCIS',String(nr)],['TEMPS',fr(Math.min(t,FIN),1)+' s']];
  cases.forEach((c,i)=>{const x=24+i*150;g.fillStyle=K.doux;g.font='600 13px '+TXT;g.fillText(c[0],x,H-58);g.fillStyle=i===0?K.piece:(i===3||i===4)?K.pos:K.encre;g.font='600 40px '+TIT;g.fillText(c[1],x,H-18);});
  g.textAlign='right';g.font='600 20px '+TIT;
  if(s.mort){g.fillStyle=K.encre;g.fillText('MORT · '+(CAUSES[C.fin.cause]||C.fin.cause).toUpperCase(),GX-22,H-44);g.fillStyle=K.doux;g.font='15px '+TXT;g.fillText('au palier '+D.resultat.palier+', après '+fr(FIN,1)+' s',GX-22,H-20);}
  else{g.fillStyle=s.vol?K.pos:K.doux;g.fillText(s.vol?('EN VOL · '+Math.round(s.h)+' m'):'AU SOL',GX-22,H-44);if(s.nit){g.fillStyle=K.piece;g.fillText('NITRO',GX-22,H-18);}}
  g.textAlign='left';}
/* LES PAUSES DU JEU : un trou de plus de 0,15 s entre deux decisions (table imgT de course-pilote.js) est une pause (l'ecran de la seconde
   chance) ; l'horloge de l'enregistrement s'y arrete. tempsDe(ti) = le temps de l'enregistrement au temps ti des images. */
const PAUSES=[];{const T=D.imgT||[];for(let k=1;k<T.length;k++){const d=T[k]-T[k-1];if(d>0.15)PAUSES.push([T[k-1]+0.1,d-0.1]);}}
function tempsDe(ti){let tp=ti;for(const p of PAUSES){if(ti>=p[0]+p[1])tp-=p[1];else if(ti>p[0])tp-=ti-p[0];}return tp;}
function composer(ti,img){const t=tempsDe(ti),s=etat(t);gauche2(t,s,img);droite(ti,s);}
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
    /* (30/11/2026) une course longue : ?coupeLeger=<secondes> ecrit la copie legere en DEUX fichiers (-1, -2), coupes sur une image cle (une toutes les 60 images), pour rester sous la taille d'un envoi */
    const coupe=S.c===cv2?Math.round(+(Q.get('coupeLeger')||0)*IPS/60)*60:0;
    const lots=coupe>0&&coupe<S.m.length?[[S.m.slice(0,coupe),S.nom.replace(/\.mp4$/,'-1.mp4')],[S.m.slice(coupe),S.nom.replace(/\.mp4$/,'-2.mp4')]]:[[S.m,S.nom]];
    for(const lot of lots){const b=mp4(lot[0],S.avcC,S.w,S.h,IPS);const r=await fetch('/sauver?nom='+encodeURIComponent(lot[1]),{method:'POST',body:b});bilan.push(lot[1]+' '+lot[0].length+' images '+b.size+' octets ('+await r.text()+')');}}
  dire('FINI : '+bilan.join(' ; '));}
`;
const DEPART="if(Q.get('encoder'))fabriquer().catch(e=>dire('ECHEC : '+e.message));";
rempl(DEPART,NOUVEAU+"\nif(Q.get('encoder'))fabriquer2().catch(e=>dire('ECHEC : '+e.message));");
rempl("g.fillText('Les liaisons de sortie sont à zéro (pointillés) : ses neurones calculent,',GX+22,690);g.fillText('mais ne pèsent pas encore sur la conduite.',GX+22,708);","{const nz=D.poids.WS.slice(72).concat(D.poids.WV.slice(216)).filter(w=>w!==0).length;if(nz){g.fillText(nz+' liaisons de sortie sur 24 sont actives : ses neurones',GX+22,690);g.fillText('pèsent sur sa conduite.',GX+22,708);}else{g.fillText('Les liaisons de sortie sont à zéro (pointillés) : ses neurones calculent,',GX+22,690);g.fillText('mais ne pèsent pas encore sur la conduite.',GX+22,708);}}");
fs.writeFileSync(path.join(process.argv[2]||__dirname,'compose2.html'),h);
console.log('compose2.html ecrit',h.length);
