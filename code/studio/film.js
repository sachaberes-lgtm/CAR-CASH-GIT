/* ===== LE STUDIO, LE FILM (2026-12-30) =====
   REC refait le moment image par image, à 60 images par seconde pile, quel que soit l'ordinateur : le jeu dessine une image, la puce vidéo du
   navigateur (WebCodecs) l'encode en H.264, on passe à la suivante. Un vieux téléphone met plus longtemps, son film est aussi fluide. Le MP4 est
   écrit ici, octet par octet (stfMp4) ; rien ne part sur un serveur. Une page cachée continue son film.
   · Le navigateur sans WebCodecs filme en direct (MediaRecorder) ; sans rien du tout, un message clair, jamais un bouton muet.
   · La musique : AURA · 30 PALIERS, celle des courses (rendu figé, palier 6), coupée à la longueur du film, avec une sortie en douceur quand le
     navigateur sait encoder l'AAC ; sinon ses trames passent telles quelles.
   · L'horloge : pendant qu'une image se calcule (et seulement là), performance.now() donne l'heure du film. Les effets avancent au rythme du film. */
Object.assign(I18N,{'REC':'REC','ANNULER LE FILM':'CANCEL','TON FILM EST PRÊT':'YOUR CLIP IS READY','TÉLÉCHARGER':'DOWNLOAD','PARTAGER LE FILM':'SHARE','UN AUTRE':'ANOTHER ONE',
  'ENREGISTREMENT IMPOSSIBLE':'CANNOT RECORD','Ton navigateur ne sait pas fabriquer de vidéo. Essaie avec Chrome, Edge ou Safari à jour.':'Your browser cannot create videos. Try an up-to-date Chrome, Edge or Safari.',
  'FILM INTERROMPU':'CLIP INTERRUPTED','Le film n’a pas pu se terminer. Réessaie.':'The clip could not be finished. Try again.','Le film':'The clip'});
I18N_FR['PARTAGER LE FILM']='PARTAGER';I18N_FR['ANNULER LE FILM']='ANNULER';
const STF={stop:false,url:'',fich:null,mus:null,force:'',dit:null,MUS:'assets/audio/music/course/pal-aura-30/p6.m4a'};
/* un souffle entre deux images : la page répond (annuler, la barre), même cachée — un minuteur y serait freiné à une fois par seconde */
const stfSouffle=(function(){let c=null;const L=[];return function(){return new Promise(function(r){if(!c){c=new MessageChannel();c.port1.onmessage=function(){const f=L.shift();if(f)f();};}L.push(r);c.port2.postMessage(0);});};})();

/* ---- CE QUE LE NAVIGATEUR SAIT FAIRE ---- */
async function stfPlan(){const por=!!STU.fmt,D=function(k){const a=Math.round(1920*k/2)*2,b=Math.round(1080*k/2)*2;return por?[b,a]:[a,b];},grand=!ALLEGE||PAL.n>=2;
  if(STF.force!=='direct'&&typeof VideoEncoder==='function'&&typeof VideoFrame==='function'&&VideoEncoder.isConfigSupported)
    for(const e of [[1,60,16e6,'2A'],[1,30,10e6,'28'],[2/3,60,9e6,'20'],[2/3,30,6e6,'1F']]){if(e[0]===1&&!grand)continue;const d=D(e[0]);
      for(const p of ['avc1.6400','avc1.4D40','avc1.42E0']){const c={codec:p+e[3],width:d[0],height:d[1],bitrate:e[2],framerate:e[1],bitrateMode:'variable',latencyMode:'quality',avc:{format:'avc'}};
        try{const r=await VideoEncoder.isConfigSupported(c);if(r&&r.supported)return {api:'image',conf:c,w:d[0],h:d[1],ips:e[1]};}catch(x){}}}
  return stfPlanDirect(D(grand?1:2/3));}
function stfPlanDirect(d){const cv=renderer.domElement;if(typeof MediaRecorder!=='function'||!cv.captureStream||STF.force==='rien')return null;
  for(const t of ['video/mp4;codecs=avc1.64002A,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'])try{if(MediaRecorder.isTypeSupported(t))return {api:'direct',type:t,w:d[0],h:d[1],ips:60,debit:14e6};}catch(x){}
  return null;}

/* ---- REC ---- */
async function stuFilme(){if(!STU.on||!STU.pret||STU.film||STU.direct||STF.att||ecranWipe._on)return;
  STF.att=true;let P=null;try{P=await stfPlan();}catch(e){}STF.att=false;if(!STU.on||!STU.pret)return;
  if(!P){modale({titre:'ENREGISTREMENT IMPOSSIBLE',texte:'Ton navigateur ne sait pas fabriquer de vidéo. Essaie avec Chrome, Edge ou Safari à jour.',boutons:[{l:'OK',ic:'coche',v:0}]});return;}
  const j9=STU.joue;STF.stop=false;STF.err=null;STF.t0=performance.now();STU.el.classList.add('filme');stfDit(0);try{wakeAsk();}catch(e){}
  let R=null;try{R=P.api==='image'?await stfImages(P):await stfDirect(P);
      if(!R&&!STF.stop&&P.api==='image'){const Q=stfPlanDirect([P.w,P.h]);if(Q)R=await stfDirect(Q);}}catch(e){STF.err=e;console.warn('studio, film',e);}
  try{wakeLache();}catch(e){}STU.film=false;STU.direct=false;STU.fw=0;if(!STU.on)return;STU.el.classList.remove('filme');stuTaille();stuAffiche();
  if(R){STF.dit={api:P.api,w:P.w,h:P.h,ips:P.ips,images:R.n,ms:Math.round(performance.now()-STF.t0),octets:R.blob.size,type:R.blob.type,son:R.son||'',codec:P.conf?P.conf.codec:P.type};stfFini(R.blob);}
  else{STU.joue=j9;stuVa(STU.a);stuLecture();if(!STF.stop)modale({titre:'FILM INTERROMPU',texte:'Le film n’a pas pu se terminer. Réessaie.',boutons:[{l:'OK',ic:'coche',v:0}]});}}
function stfDit(u){const t='REC '+Math.round(Math.min(1,u)*100)+' %';if(t===STF.txt)return;STF.txt=t;const e=stQ('.stCadre em');if(e)e.textContent=t;}

/* ---- IMAGE PAR IMAGE ---- */
async function stfImages(P){const W=P.w,H=P.h,ips=P.ips,V=[],cv=renderer.domElement;let conf=null,err=null,n=0,faux=performance.now();
  const enc=new VideoEncoder({output:function(c,m){const d=new Uint8Array(c.byteLength);c.copyTo(d);V.push({d:d,t:c.timestamp,k:c.type==='key'});if(m&&m.decoderConfig&&m.decoderConfig.description)conf=m.decoderConfig;},error:function(e){err=e;}});
  try{enc.configure(P.conf);
    const total=Math.max(1,stuDuree(STU.a,STU.z)*ips),son=STU.mus?stfMusique(total/ips).catch(function(){return null;}):Promise.resolve(null);
    STU.film=true;STU.fw=W;STU.fh=H;stuTaille();cancelAnimationFrame(loop._raf);
    /* une image : la boucle entière, à l'heure du film. Si elle a sauté le dessin (un programme se lie encore), on la redemande sur place */
    const image=function(){let p=1/ips;faux+=1000/ips;for(let k=0;k<200;k++){const i0=window.__imagesJeu|0,T0=STU.T;STU.pas=p;performance.now=function(){return faux;};try{loop(faux);}finally{delete performance.now;}
        if((window.__imagesJeu|0)!==i0)return true;if(STU.T!==T0)p=0;faux+=1;}return false;};
    /* l'élan : un peu moins d'une seconde rejouée avant la première image, pour que le feu et les traînées soient déjà là */
    STU.T=Math.max(STU.M.p0,STU.a-.75);STU.saut=true;STU.finB=0;while(STU.T<STU.a-.5/ips&&!STF.stop&&!err){if(!image())throw new Error('image');await stfSouffle();}
    STU.T=STU.a;
    const max=Math.ceil(total*1.2)+ips;
    while(STU.T<STU.z-1e-3&&n<max&&!STF.stop&&!err){if(!STU.on)return null;if(!image())throw new Error('image');
      const f=new VideoFrame(cv,{timestamp:Math.round(n*1e6/ips),duration:Math.round(1e6/ips)});enc.encode(f,{keyFrame:n%ips===0});f.close();n++;
      if(n%6===0)stfDit(n/total*.97);await stfSouffle();while(enc.encodeQueueSize>4&&!err&&!STF.stop)await stfSouffle();}
    if(STF.stop||err)throw err||new Error('annulé');
    await enc.flush();if(err)throw err;const A=await son;stfDit(1);
    if(!conf||!V.length)throw new Error('encodeur muet');
    return {blob:stfMp4({w:W,h:H,ips:ips,V:V,conf:conf,A:A}),n:n,son:A?A.via:''};
  }catch(e){if(!STF.stop){STF.err=e;console.warn('studio, film',e);}return null;}
  finally{delete performance.now;try{if(enc.state!=='closed')enc.close();}catch(e){}STU.film=false;STU.fw=0;last=performance.now();loop._pn=0;STU.joue=false;cancelAnimationFrame(loop._raf);loop._raf=requestAnimationFrame(loop);}}

/* ---- EN DIRECT (repli) : le moment se joue une fois, le navigateur l'enregistre au vol ---- */
async function stfDirect(P){const cv=renderer.domElement,B9=[],son=STU.mus?await stfSonDirect(stuDuree(STU.a,STU.z)):null;STU.fw=P.w;STU.fh=P.h;STU.direct=true;stuTaille();
  return new Promise(function(fini){let R=null,parti=false,n=0;const bout=function(r){STU.direct=false;STU.fw=0;STU.joue=false;if(son)son.fin();fini(r);};
    try{const fl=cv.captureStream(P.ips);if(son)son.piste(fl);R=new MediaRecorder(fl,{mimeType:P.type,videoBitsPerSecond:P.debit});}catch(e){STF.err=e;return bout(null);}
    R.ondataavailable=function(e){if(e.data&&e.data.size)B9.push(e.data);};R.onerror=function(e){STF.err=e.error||e;try{R.stop();}catch(x){}};
    R.onstop=function(){bout(STF.stop||STF.err||!B9.length?null:{blob:new Blob(B9,{type:P.type.split(';')[0]}),n:n,son:son?'direct':''});};
    STU.T=Math.max(STU.M.p0,STU.a-.75);STU.saut=true;STU.finB=0;STU.joue=true;
    const pas=function(){if(!STU.on||STF.stop){STF.stop=true;if(parti)R.stop();else bout(null);return;}
      if(!parti&&STU.T>=STU.a){parti=true;R.start(1000);if(son)son.va();}
      if(parti){n++;stfDit((STU.T-STU.a)/(STU.z-STU.a));if(STU.T>=STU.z-1e-3){setTimeout(function(){try{R.stop();}catch(e){bout(null);}},120);return;}}
      requestAnimationFrame(pas);};
    requestAnimationFrame(pas);});}

/* ---- LA MUSIQUE ---- */
/* le contenu d'une boîte MP4, par son chemin : [début, fin] */
function stfBoite(d,a,z,N){for(let i=a;i+8<=z;){let t=d.getUint32(i);const n=String.fromCharCode(d.getUint8(i+4),d.getUint8(i+5),d.getUint8(i+6),d.getUint8(i+7));if(t===1)t=d.getUint32(i+12);if(t<8)t=z-i;
    if(n===N[0])return N.length>1?stfBoite(d,i+8,i+t,N.slice(1)):[i+8,i+t];i+=t;}return null;}
/* la fiche du son (AudioSpecificConfig), au fond des poupées d'un « esds » */
function stfFiche(u,i,z){const long=function(){let l=0,b;do{b=u[i++];l=l<<7|b&127;}while(b&128);return l;};
  while(i<z){const tag=u[i++],l=long();if(tag===3)i+=3;else if(tag===4)i+=13;else if(tag===5)return u.slice(i,i+l);else i+=l;}return null;}
/* un .m4a → ses trames AAC, sa fiche, sa cadence, les trames de chauffe à sauter */
function stfTrames(buf){const d=new DataView(buf),u=new Uint8Array(buf),S=function(n){return stfBoite(d,0,buf.byteLength,['moov','trak','mdia','minf','stbl',n]);},T9=[];
  const sz=S('stsz')[0],co=S('stco')[0],sc=S('stsc')[0],sd=S('stsd'),fixe=d.getUint32(sz+4),n=d.getUint32(sz+8),nc=d.getUint32(co+4),ns=d.getUint32(sc+4);
  let k=0,e=0;for(let c=1;c<=nc&&k<n;c++){while(e+1<ns&&d.getUint32(sc+8+(e+1)*12)<=c)e++;let o=d.getUint32(co+8+(c-1)*4);for(let j=d.getUint32(sc+8+e*12+4);j>0&&k<n;j--,k++){const t=fixe||d.getUint32(sz+12+k*4);T9.push(u.subarray(o,o+t));o+=t;}}
  const m=sd[0]+8+8,ch=d.getUint16(m+16),hz=d.getUint32(m+24)>>>16,es=stfBoite(d,m+28,sd[1],['esds']),asc=stfFiche(u,es[0]+4,es[1]);
  const el=stfBoite(d,0,buf.byteLength,['moov','trak','edts','elst']),saut=el?Math.round(d.getUint32(el[0]+12)/1024):0;
  return {T:T9,asc:asc,hz:hz,ch:ch,saut:saut>0&&saut<T9.length/2?saut:1};}
async function stfSource(){if(STF.mus)return STF.mus;for(const a of [STF.MUS,MENU_MUS.tire.garage])try{const r=await fetch(a);if(!r.ok)continue;return STF.mus=stfTrames(await r.arrayBuffer());}catch(e){}return null;}
/* les trames pour `s` secondes : la boucle tourne si le film est plus long qu'elle */
function stfCoupe(M,s,plus){const L9=[],n=Math.ceil(s*M.hz/1024)+(plus||0),N=M.T.length-M.saut-1;for(let i=0;i<n;i++)L9.push(M.T[M.saut+i%N]);return L9;}
/* les mêmes trames décodées : chaque trame reçoit son en-tête ADTS, que decodeAudioData sait lire partout */
async function stfDecode(M,s){const F=stfCoupe(M,s,4),hz=[96e3,88200,64e3,48e3,44100,32e3,24e3,22050,16e3,12e3,11025,8e3].indexOf(M.hz);if(hz<0)return null;let n=0;for(const t of F)n+=t.length+7;const o=new Uint8Array(n);let k=0;
  for(const t of F){const l=t.length+7;o[k]=255;o[k+1]=241;o[k+2]=64|hz<<2|M.ch>>2;o[k+3]=(M.ch&3)<<6|l>>11;o[k+4]=l>>3&255;o[k+5]=(l&7)<<5|31;o[k+6]=252;o.set(t,k+7);k+=l;}
  const C=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,Math.ceil(s*M.hz),M.hz),b=await new Promise(function(ok,non){const p=C.decodeAudioData(o.buffer,ok,non);if(p&&p.then)p.then(ok,non);});
  const g=C.createGain(),q=C.createBufferSource();q.buffer=b;q.connect(g);g.connect(C.destination);g.gain.setValueAtTime(0,0);g.gain.linearRampToValueAtTime(.9,.04);const f=Math.max(.05,s-Math.min(1.1,s*.25));g.gain.setValueAtTime(.9,f);g.gain.linearRampToValueAtTime(0,s);
  q.start(0);return new Promise(function(ok,non){C.oncomplete=function(e){ok(e.renderedBuffer);};const p=C.startRendering();if(p&&p.catch)p.catch(non);});}
async function stfMusique(s){const M=await stfSource();if(!M)return null;
  try{if(STF.force!=='trames'&&typeof AudioEncoder==='function'&&typeof AudioData==='function'){const c={codec:'mp4a.40.2',sampleRate:M.hz,numberOfChannels:2,bitrate:160e3},r=await AudioEncoder.isConfigSupported(c);
      if(r&&r.supported){const b=await stfDecode(M,s),T9=[];let asc=null,err=null;
        const E=new AudioEncoder({output:function(x,m){const d=new Uint8Array(x.byteLength);x.copyTo(d);T9.push(d);if(m&&m.decoderConfig&&m.decoderConfig.description&&!asc){const q=m.decoderConfig.description;asc=new Uint8Array(q.buffer?q.buffer.slice(q.byteOffset,q.byteOffset+q.byteLength):q.slice(0));if(asc[0]===3)asc=stfFiche(asc,0,asc.length);/* Safari donne les poupées entières, Chrome la fiche seule */}},error:function(e){err=e;}});
        E.configure(c);const g=b.getChannelData(0),d=b.numberOfChannels>1?b.getChannelData(1):g;
        for(let i=0;i<b.length;i+=4096){const n=Math.min(4096,b.length-i),x=new Float32Array(n*2);x.set(g.subarray(i,i+n),0);x.set(d.subarray(i,i+n),n);const a=new AudioData({format:'f32-planar',sampleRate:M.hz,numberOfFrames:n,numberOfChannels:2,timestamp:Math.round(i/M.hz*1e6),data:x});E.encode(a);a.close();}
        await E.flush();E.close();if(!err&&asc&&T9.length)return {T:T9,asc:asc,hz:M.hz,ch:2,via:'encodée'};}}}catch(e){console.warn('studio, musique',e);}
  return {T:stfCoupe(M,s),asc:M.asc,hz:M.hz,ch:M.ch,via:'trames'};}
/* le repli en direct : la même musique, branchée sur l'enregistreur seul (rien dans le haut-parleur) */
async function stfSonDirect(s){try{const M=await stfSource(),C=window.AudioContext||window.webkitAudioContext;if(!M||!C)return null;const b=await stfDecode(M,s+.3),A=new C();try{await A.resume();}catch(e){}const D=A.createMediaStreamDestination(),q=A.createBufferSource();q.buffer=b;q.connect(D);
    return {piste:function(f){const p=D.stream.getAudioTracks()[0];if(p)f.addTrack(p);},va:function(){q.start();},fin:function(){try{A.close();}catch(e){}}};}catch(e){return null;}}

/* L'APERÇU AUSSI A SA MUSIQUE : celle du film, partie avec lui, arrêtée avec lui, revenue au début à chaque boucle ; elle s'éteint sur la dernière
   seconde, comme dans le fichier. Rien ne se charge si le joueur a coupé la musique du jeu. */
function stuAirPret(){if(STU.air||!SND.music)return;try{const a=STU.air=new Audio(STF.MUS);a.loop=true;a.preload='auto';const p=a.play();if(p&&p.catch)p.catch(function(){});a.pause();}catch(e){STU.air=null;}} /* dans le geste du joueur : Safari n'autorise la suite qu'à ce prix */
function stuAir(){const A=STU.air;if(!A)return;const veut=STU.joue&&STU.mus&&SND.music&&STU.on&&!STU.sort&&!STU.film&&!STU.direct&&!STU.fini&&!document.hidden;
  if(!veut){if(!A.paused)A.pause();return;}
  if(STU.airS){STU.airS=false;try{A.currentTime=stuDuree(STU.a,STU.T)%20;}catch(e){}}
  const v=Math.max(0,Math.min(1,VOL.mus*.85*Math.min(1,Math.max(0,(STU.z-STU.T-.05)/1.1))));if(Math.abs(A.volume-v)>.02||(!v&&A.volume))try{A.volume=v;}catch(e){}
  if(A.paused&&!(STU.airKo>performance.now())){const p=A.play();if(p&&p.catch)p.catch(function(){STU.airKo=performance.now()+2000;});}}
document.addEventListener('visibilitychange',function(){if(!document.hidden||!STU.on)return;if(STU.air&&!STU.air.paused)STU.air.pause();const v=stQ('.stFini video');if(v&&!v.paused)v.pause();});

/* ---- LE FICHIER MP4 : la table d'abord (lecture immédiate partout), puis les images et le son mêlés par demi-secondes ---- */
function stfO(){let n=0;for(const a of arguments)n+=a.length;const o=new Uint8Array(n);let k=0;for(const a of arguments){o.set(a,k);k+=a.length;}return o;}
function stfB(nom){const A=[].slice.call(arguments,1);let n=8;for(const a of A)n+=a.length;return stfO.apply(null,[stf4(n),[nom.charCodeAt(0),nom.charCodeAt(1),nom.charCodeAt(2),nom.charCodeAt(3)]].concat(A));}
function stf4(){const o=[];for(const v of arguments)o.push(v>>>24&255,v>>>16&255,v>>>8&255,v&255);return o;}
function stf2(){const o=[];for(const v of arguments)o.push(v>>>8&255,v&255);return o;}
function stfMp4(F){const V=F.V,A=F.A,n=V.length,HZ=90000,pas=HZ/F.ips,dur=n/F.ips,ms=Math.round(dur*1000),na=A?Math.min(A.T.length,Math.ceil(dur*A.hz/1024)):0,MAT=stf4(65536,0,0,0,65536,0,0,0,1073741824);
  /* l'ordre : le navigateur peut livrer les images dans l'ordre du décodage ; l'écart avec l'ordre d'affichage s'écrit alors (ctts) */
  const ec=V.map(function(v,i){return Math.round(v.t*HZ/1e6)-i*pas;});let dec=0;for(const e of ec)dec=Math.max(dec,-e);const range=ec.some(function(e){return e!==0;});
  const M=[];for(let k=0;k*.5<dur;k++){const v0=Math.round(k*.5*F.ips),v1=Math.min(n,Math.round((k+1)*.5*F.ips)),a0=A?Math.min(na,Math.round(k*.5*A.hz/1024)):0,fin=(k+1)*.5>=dur,a1=A?(fin?na:Math.min(na,Math.round((k+1)*.5*A.hz/1024))):0;M.push([v0,v1,a0,a1]);}
  const C=F.conf.colorSpace||{},co=[{bt709:1,bt470bg:5,smpte170m:6}[C.primaries]||1,{bt709:1,smpte170m:6,'iec61966-2-1':13}[C.transfer]||1,{rgb:0,bt709:1,bt470bg:5,smpte170m:6}[C.matrix]];if(co[2]==null)co[2]=1;
  const ds=F.conf.description,avcc=new Uint8Array(ds.buffer?ds.buffer.slice(ds.byteOffset,ds.byteOffset+ds.byteLength):ds.slice(0)),dinf=stfB('dinf',stfB('dref',stf4(0,1),stfB('url ',stf4(1)))),nul6=[0,0,0,0,0,0];
  const piste=function(id,video,hz,duree,sup,stbl){return stfB('trak',stfB('tkhd',stf4(3,0,0,id,0,ms,0,0),stf2(0,0,video?0:256,0),MAT,stf4(video?F.w*65536:0,video?F.h*65536:0)),sup,
    stfB('mdia',stfB('mdhd',stf4(0,0,0,hz,duree),stf2(0x55C4,0)),stfB('hdlr',stf4(0,0),[video?118:115,video?105:111,video?100:117,video?101:110],stf4(0,0,0),[0]),stfB('minf',video?stfB('vmhd',stf4(1,0,0)):stfB('smhd',stf4(0,0)),dinf,stbl)));};
  const lots=function(j){const o=[];let p=-1;M.forEach(function(m,i){const q=m[j+1]-m[j];if(q!==p){o.push(i+1,q,1);p=q;}});return stfB('stsc',stf4(0,o.length/3),stf4.apply(null,o));};
  const table=function(X,f){const o=[];for(let i=0;i<X.length;i++)o.push.apply(o,f(X[i],i));return new Uint8Array(o);};
  const moov=function(ov,oa){
    const vs=stfB('stbl',stfB('stsd',stf4(0,1),stfB('avc1',nul6,stf2(1,0,0),stf4(0,0,0),stf2(F.w,F.h),stf4(0x480000,0x480000,0),stf2(1),new Uint8Array(32),stf2(24,65535),stfB('avcC',avcc),stfB('colr',[110,99,108,120],stf2(co[0],co[1],co[2]),[C.fullRange?128:0]),stfB('pasp',stf4(1,1)))),
      stfB('stts',stf4(0,1,n,pas)),range?stfB('ctts',stf4(0,n),table(ec,function(e){return stf4(1,e+dec);})):[],(function(){const K=[];V.forEach(function(v,i){if(v.k)K.push(i+1);});return stfB('stss',stf4(0,K.length),table(K,function(k){return stf4(k);}));})(),
      lots(0),stfB('stsz',stf4(0,0,n),table(V,function(v){return stf4(v.d.length);})),stfB('stco',stf4(0,ov.length),table(ov,function(o){return stf4(o);})));
    let son=[];if(A&&na){const a9=A.asc.length,es=stfB('esds',stf4(0),[3,23+a9,0,2,0,4,15+a9,64,21,0,0,0],stf4(192000,160000),[5,a9],A.asc,[6,1,2]);
      son=piste(2,false,A.hz,na*1024,[],stfB('stbl',stfB('stsd',stf4(0,1),stfB('mp4a',nul6,stf2(1),stf4(0,0),stf2(A.ch,16,0,0),stf4(A.hz*65536),es)),stfB('stts',stf4(0,1,na,1024)),lots(2),stfB('stsz',stf4(0,0,na),table(A.T.slice(0,na),function(t){return stf4(t.length);})),stfB('stco',stf4(0,oa.length),table(oa,function(o){return stf4(o);}))));}
    return stfB('moov',stfB('mvhd',stf4(0,0,0,1000,ms,65536),stf2(256,0),stf4(0,0),MAT,stf4(0,0,0,0,0,0,A?3:2)),piste(1,true,HZ,n*pas,dec?stfB('edts',stfB('elst',stf4(0,1,ms,dec,65536))):[],vs),son);};
  const ftyp=stfB('ftyp',[105,115,111,109],stf4(512),[105,115,111,109,105,115,111,50,97,118,99,49,109,112,52,49]);
  const zero=M.map(function(){return 0;}),t0=ftyp.length+moov(zero,zero).length+8,ov=[],oa=[],D=[];let o=t0;
  for(const m of M){ov.push(o);for(let i=m[0];i<m[1];i++){D.push(V[i].d);o+=V[i].d.length;}oa.push(o);for(let i=m[2];i<m[3];i++){D.push(A.T[i]);o+=A.T[i].length;}}
  return new Blob([ftyp,moov(ov,oa),new Uint8Array(stf4(o-t0+8)),new Uint8Array([109,100,97,116])].concat(D),{type:'video/mp4'});}

/* ---- LE FILM EST PRÊT : on le regarde, on le garde ---- */
function stfNom(t){return 'cash-car-'+String(STU.M&&STU.M.r.nom||'vol').replace(/[^a-z0-9]+/gi,'-')+'-'+(STU.fmt?'vertical':'paysage')+(/webm/.test(t)?'.webm':'.mp4');}
function stfFini(blob){STU.joue=false;stfOublie();const nom=stfNom(blob.type);STF.url=URL.createObjectURL(blob);STF.fich=null;try{STF.fich=new File([blob],nom,{type:blob.type});}catch(e){}
  let part=false;try{part=!!(STF.fich&&navigator.canShare&&navigator.canShare({files:[STF.fich]}));}catch(e){}
  const e=STU.el,p=document.createElement('div');p.className='stFini'+(part&&TEL_NATIF?' tel':'');
  p.innerHTML='<video playsinline loop controls preload="auto" aria-label="Le film"></video><div class="stSuite"><b data-fr="TON FILM EST PRÊT">'+TR('TON FILM EST PRÊT')+'</b><small></small>'+
    '<a class="pbtn '+(part&&TEL_NATIF?'pb-cyan':'pb-gold')+' stTele" role="button">'+pxi('importer')+'<span data-fr="TÉLÉCHARGER">'+TR('TÉLÉCHARGER')+'</span></a>'+(part?'<div class="pbtn '+(TEL_NATIF?'pb-gold':'pb-cyan')+' stPart" role="button" tabindex="0">'+pxi('fleches')+'<span data-fr="PARTAGER LE FILM">'+TR('PARTAGER LE FILM')+'</span></div>':'')+
    '<div class="pbtn stRefait" role="button" tabindex="0">'+pxi('rejouer')+'<span data-fr="UN AUTRE">'+TR('UN AUTRE')+'</span></div></div>';
  const v=p.querySelector('video'),t=p.querySelector('.stTele');t.href=STF.url;t.download=nom;p.querySelector('small').textContent=stuVirg(blob.size/1048576,1)+(LANG==='fr'?' Mo':' MB')+' · '+(STF.dit?STF.dit.w+'×'+STF.dit.h:'');
  p.addEventListener('click',function(ev){if(ev.target.closest('.stTele'))uiClic('');else if(ev.target.closest('.stPart')){uiClic('');try{navigator.share({files:[STF.fich],title:'CASH CAR'}).catch(function(){});}catch(x){}}else if(ev.target.closest('.stRefait')){uiClic('retour');stfFerme();}});
  v.muted=!SND.music||!STU.mus;v.src=STF.url;e.appendChild(p);e.classList.add('fini');STU.fini=true;stuPlace();v.volume=Math.max(0,Math.min(1,VOL.mus+.1));uiPop(p.querySelector('.stSuite'));
  /* sans geste récent, le navigateur refuse le son : on repart muet. Il refuse tout (iPhone en économie d'énergie) ? son bouton de lecture attend le joueur, le son revenu */
  const m9=v.muted,j=v.play();if(j&&j.catch)j.catch(function(){v.muted=true;v.play().catch(function(){v.muted=m9;});});}
function stfFerme(){const p=stQ('.stFini');if(p){const v=p.querySelector('video');try{v.pause();v.removeAttribute('src');v.load();}catch(e){}p.remove();}if(STU.el)STU.el.classList.remove('fini');STU.fini=false;stfOublie();if(STU.on&&STU.M){stuPlace();STU.joue=true;stuVa(STU.a);stuLecture();}}
function stfOublie(){if(STF.url)try{URL.revokeObjectURL(STF.url);}catch(e){}STF.url='';STF.fich=null;}
/* Échap pendant le film : on annule ; devant le film prêt : on revient aux réglages */
function stuFilmTouche(ev){if(STU.film||STU.direct){if(ev.code==='Escape')STF.stop=true;return true;}if(STU.el&&STU.el.classList.contains('fini')){if(ev.code==='Escape')stfFerme();return ev.code!=='Tab';}return false;}
window.dbgFilm=function(){return {dit:STF.dit,err:STF.err?String(STF.err):null,url:STF.url,film:STU.film,direct:!!STU.direct};};
