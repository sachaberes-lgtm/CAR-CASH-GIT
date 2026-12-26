/* ===== LE FILM DESSINÉ PAR UN WORKER (2026-11-15, qualité · lot SONDEOC — PROTOTYPE, ÉTEINT PAR DÉFAUT : `?plus=filmworker`, vrai téléphone seulement) =====
   Sacha : « le film d'intro permet de charger le reste ». Pour charger PENDANT la boule sans à-coup, il faut que le film ne dépende plus du fil principal.
   Ici le film (la boule, « TOUCHE », « 1.61 PRESENTS ») est dessiné par un Worker dans une toile à lui (OffscreenCanvas 2D, transferControlToOffscreen), posée
   juste AU-DESSUS de #fxCv dans le voile. #fxCv ne peut pas être donnée au Worker : elle a déjà son contexte 2D (intro-161.js, 1re ligne), et une toile transférée
   ne se reprend jamais — le repli serait impossible. Avec une toile à part, le repli est immédiat : on la retire, et le fil principal redessine dans #fxCv à l'image suivante.
   AUCUN DESSIN N'EST RECOPIÉ : le Worker reçoit le TEXTE des vraies fonctions d'intro-161.js (rendu0, dBoule, dToucheBoule, dPresente, dAttenteJeu, halo, pciSaute… par
   Function.toString) et les fait tourner sur ses propres variables, tenues à jour par messages. Une retouche du film dans intro-161.js arrive donc toute seule dans le Worker ;
   si elle y appelle un nom inconnu, le Worker plante, le dit, et le repli se fait.
   CE QUI RESTE SUR LE FIL PRINCIPAL (à chaque image, quelques µs) : l'état du film — `dBoule` y tourne sur un contexte FACTICE (aucun dessin) : inertie du doigt, cloches
   sur l'horloge audio, serpent qui fond (chCl) —, puis l'état part au Worker s'il a changé (horloge, prêt, appui, angle de la boule, taille).
   CE QUI PART AU WORKER, une fois : les 660 vignettes de la boule (ImageBitmap, clonées), les 4 lueurs (ImageBitmap, transférées), la géométrie (tableaux), la police
   Press Start 2P (rechargée dans le Worker par FontFace : sans elle, pas de Worker).
   LE REPLI (retour au chemin d'avant, sans image noire) : pas de support, police absente, vignettes pas en ImageBitmap, erreur du Worker, Worker muet 2,5 s, casse (dEclats),
   banc `dbgIntro.voir`. La boîte noire dit pourquoi (« filmworker »). Les images du Worker (nombre, pire intervalle) s'écrivent à l'ouverture du menu (« intro | filmworker… »).
   `window.dbgFilmW` : etat(), fige(t) (le Worker dessine l'instant t, le banc photographie), cache(vrai) (le fil principal redessine). Banc : outils/banc-demarrage/filmworker.cjs.
   CORRIGÉ LE 15/11 D'APRÈS LE CONTRÔLE :
   · L'INERTIE de la boule n'est plus comptée deux fois : l'état porte aussi `bTP` (l'heure du film à laquelle le fil principal a intégré l'élan), le Worker le pose et
     n'intègre que de CETTE heure à celle de son image. Même heure de film = même angle des deux côtés.
   · LA FIN : dès que le voile quitte la page (ou que le film est fini), le Worker reçoit « fin », ferme ses 664 images (vignettes clonées, lueurs), vide sa toile et se ferme.
   · LE PIVOT : la toile n'est plus retaillée à la réception de l'état (une toile retaillée est VIDÉE : une image vide pouvait partir à l'écran). Elle l'est dans l'image
     du Worker, juste avant le dessin, dans la même tâche. `N.retVide` compte les retailles sans dessin dans la tâche (doit rester 0).
   · L'ARRIÈRE-PLAN : au retour (visibilitychange), le guet « Worker muet » repart de zéro.
   ===== ALLUMÉ DANS L'APP (2026-12-25, VITE.film, voir interface/vite-app.js et « LE FILM PART TOUT DE SUITE » dans intro-161.js) =====
   MESURÉ dans le simulateur (iOS 26.5, vrai WebKit, écran filmé et lu image par image) : le fil de la page bloqué 4 fois 1,5 s, sa toile est figée et celle du Worker avance 84 à 87 fois sur 90 images.
   Le film ne dépend donc plus du jeu : il part dès que la page est lue, le jeu charge dessous. Ce qui change par rapport au prototype (`F.vite`) :
   · le Worker naît tout de suite (`demarreVite`) et peint LUI-MÊME les 660 vignettes de la boule (`vignettePeint`, le même code) et ses lueurs, à côté du jeu : le fil principal n'en fait plus aucune.
     Il les peint dans l'ordre où les chiffres paraissent ; une vignette demandée avant d'être peinte l'est sur-le-champ (`vign`) ;
   · la police part en octets (ArrayBuffer) : pas d'adresse à relire dans le Worker, l'app sert ses fichiers par un protocole à elle (capacitor://) ;
   · le fil principal garde l'ÉTAT seul (`e.leger` : ni calcul des 520 points, ni vignettes) ;
   · repli : `A.repli` prévient intro-161.js, qui reprend le chemin d'avant. */
const FILMW=(function(){
  const F={on:false,vite:false,tient:false,etat:'éteint',pourquoi:'',image:function(){return false;},accroche:function(){},pret:function(){return false;}};
  try{F.vite=VITE.film&&!!TEL_NATIF&&!CTX_RELANCE&&!/[?&]premier=fondu\b/.test(location.search);F.on=F.vite||(!!TEL_NATIF&&/[?&]plus=[^&]*filmworker/.test(location.search));}catch(e){F.on=F.vite=false;}
  /* ===== LE FILM AVANT LE JEU (26/12/2026, l'app iPhone seulement : VITE.avant) =====
     Dans la page de l'app, ce Worker-ci est déjà né : app-ios/natif/film-avant.js l'a lancé juste après l'écran de démarrage, avant que ce script soit lu. MESURÉ (vrai WebKit) : le film partait à
     2,0-2,6 s, le temps de lire et d'exécuter le jeu ; la page, elle, est là à 0,2 s. Ici on le REPREND : même toile, même Worker, même horloge (`reprend`). Il a échoué, ou le jeu ne veut pas de
     film : sa toile s'en va et tout se passe comme avant. Sur le site, `window.__ccFilmAvant` n'existe pas. `?sans=viteavant` : comme avant. */
  F.avant=null;try{const a=window.__ccFilmAvant;if(a&&!a.mort){if(F.vite&&VITE.avant)F.avant=a;else a.arrete('refusé par le jeu');}}catch(e){}
  if(!F.on)return F;
  let A=null,T=null,el=null,pret=false,vu=false,mort=false,eEnv=null,dern='',vieT=0,sansVie=0,cache=false,figeOn=false,attFige=null,BIL=null,wEl=0,hEl=0,SUIVI=null,attSuivi=null,guetTO=0,tP=0,nP=0;
  const note=function(g,m){try{if(window.__ccNote)window.__ccNote(g,m);}catch(e){}};
  const FACTICE=(function(){const f=function(){};return{save:f,restore:f,drawImage:f,fillRect:f,fillText:f,strokeText:f,beginPath:f,arc:f,stroke:f,fill:f,setTransform:f,globalAlpha:1,globalCompositeOperation:'source-over',fillStyle:'',strokeStyle:''};})(); /* un contexte qui ne dessine rien : `dBoule` y fait vivre l'état (inertie, cloches) sans rien peindre */
  function abandon(pq){ /* LE REPLI : la toile du Worker s'en va, le fil principal redessine dès cette image */
    if(mort)return;mort=true;F.tient=false;F.etat='repli';F.pourquoi=String(pq).slice(0,160);
    try{if(el)el.remove();}catch(e){}try{if(T)T.terminate();}catch(e){}el=null;T=null;
    note('filmworker','repli : '+F.pourquoi);
    if(F.vite&&A&&A.repli)try{A.repli(F.pourquoi);}catch(e){}
    if(attFige){const f=attFige;attFige=null;try{f(false);}catch(e){}}
  }
  /* ---- CE QUI TOURNE DANS LE WORKER (jamais appelé ici : son texte est envoyé). Les noms libres (g, W, H, S, pretT, ETS, rendu0, pciSaute…) sont ceux du Worker, posés par `source()`. ---- */
  function corpsW(){
    let cvW=null,tLE=0,latV=0,dH=0,actif=false,figeT=null,sprH=null,ditVu=false,vide=false,clos=false,SV=null,police=false,ORD=[];
    const RAF=typeof self.requestAnimationFrame==='function'?self.requestAnimationFrame.bind(self):function(f){return setTimeout(function(){f(performance.now());},16);};
    const N={n:0,mx:0,k:0,prev:0,rd:0,rdMx:0,des:0,ret:0,retVide:0,vn:0,vms:0,vs:0,vv:0,l:[],raf:typeof self.requestAnimationFrame==='function'?1:0};
    const dit=function(o){try{self.postMessage(o);}catch(e){}};
    const tFilm=function(now){return(self.performance.timeOrigin+now+dH-tLE)/1000-latV;};
    const dessine=function(t){const a=performance.now();rendu0(t);vide=false;const d=performance.now()-a;N.rd=d;N.des++;if(d>N.rdMx)N.rdMx=d;if(SV&&SV.length<2400)SV.push([t,bYaw,bPit]);};
    const taille=function(){const w=Math.round(W*S),h=Math.round(H*S);if(cvW&&w>0&&h>0&&(cvW.width!==w||cvW.height!==h)){cvW.width=w;cvW.height=h;vide=true;N.ret++;return true;}return false;}; /* ⚠ retailler VIDE la toile : seulement juste avant un dessin, dans la même tâche (`image`, `fige`) */
    const finTache=function(){if(vide){vide=false;N.retVide++;}}; /* une tâche qui a retaillé sans redessiner laisserait une image vide à l'écran : comptée (doit rester 0) */
    function image(now){
      if(clos)return;RAF(image);if(!actif||figeT!==null||!g||!ETS.boule)return;
      const rt=taille(); /* (le pivot) la nouvelle taille se pose ICI, et le dessin suit dans la même tâche */
      const d=now-N.prev;if(N.prev&&d<2000){N.n++;if(d>N.mx)N.mx=d;if(d>20){N.k++;if(N.l.length<6)N.l.push(tFilm(now).toFixed(1)+'s '+Math.round(d));}if(N.n%30===0)dit({k:'vie',n:N.n});}N.prev=now;
      if(!rt&&PCI_60&&tapT===null&&pciSaute(now))return; /* (une toile qu'on vient de retailler est toujours redessinée, même une image que le 120 Hz aurait sautée) */
      const noir=tapT===null&&tFilm(now)<.66;if(noir&&!rt&&now-dernD<58){fond(13);return;} /* (26/12/2026) LE NOIR D'OUVERTURE : voir AU PAS DE LA PUCE, plus bas */
      dernD=now;
      try{dessine(tFilm(now));}catch(e){actif=false;dit({k:'err',m:String(e&&e.stack||e).slice(0,300)});return;}
      finTache();
      if(!ditVu){ditVu=true;dit({k:'vu'});}
      if(ORD.length)fond(noir?9:d>20?1:4);
    }
    /* (VITE.film) LES VIGNETTES PEINTES ICI, à côté du film (`fond`) ; celle qu'une image réclame avant son tour se peint sur-le-champ (`vign`).
       AU PAS DE LA PUCE (26/12/2026, Sacha : « l'écran de démarrage […] c'était trop lent »). Dans Safari, dessiner ne fait qu'ENVOYER le dessin à un autre processus : le chronomètre d'ici voyait
       partir les 590 vignettes en quelques dixièmes de seconde, et l'autre processus en avait pour plusieurs secondes. MESURÉ (vrai WebKit, la coquille de l'app) : pendant ce temps le film restait figé
       sur son image, et le fil du jeu avec lui — poser une image du film garde un verrou que la page doit prendre chaque fois qu'elle retouche son affichage (une seule écriture de texte y a attendu
       1 031 ms, dans la plaque d'immatriculation). D'où :
       · une vignette se peint dans la mémoire du Worker (`willReadFrequently`), sur une seule toile découpée à chaque fois : 2,5 ms au lieu de 5,5, son premier affichage compris (mêmes images à 1/255 près) ;
       · elle est posée une fois sur un point caché (`puceLa`) : son envoi est payé là, pas dans une image du film ; et relire ce point oblige à attendre que tout l'envoyé soit peint : le temps compté est le vrai ;
       · quelques-unes après chaque image, jamais en rafale, dans l'ordre où le film les réclamera (`ordonne`) ;
       · le noir d'ouverture (il ne montre qu'une lueur à peine visible) ne pose qu'une image sur quatre : le reste du temps va aux vignettes. */
    let mire=null,boite=null,enFond=false,dernD=-1e9;
    const vign=function(k,st){const L=sprH[k];if(L[st])return L[st];const a=performance.now(),cc=new OffscreenCanvas(48,64);cc.getContext('2d',{willReadFrequently:true});vignettePeint(cc,Math.floor(k/GLYPHES.length),k%GLYPHES.length,st);
      L[st]=cc;N.vn++;N.vv++;createImageBitmap(cc).then(function(b){if(!clos&&L[st]===cc)L[st]=b;else b.close();},function(){});N.vms+=performance.now()-a;return cc;};
    const puceLa=function(b){if(!mire)mire=new OffscreenCanvas(1,1).getContext('2d');mire.drawImage(b,0,0,1,1);mire.getImageData(0,0,1,1);};
    const fond=async function(b){if(enFond||clos||!police||!ORD.length)return;enFond=true;const a=performance.now();
      try{if(!boite)boite=new OffscreenCanvas(48,64).getContext('2d',{willReadFrequently:true});
        while(ORD.length&&performance.now()-a<b){const c=ORD.shift(),k=Math.floor(c/NLUM),st=c%NLUM;if(sprH[k][st])continue;
          boite.clearRect(0,0,48,64);vignettePeint({getContext:function(){return boite;}},Math.floor(k/GLYPHES.length),k%GLYPHES.length,st);
          const im=await createImageBitmap(boite.canvas);if(clos||sprH[k][st]){im.close();if(clos)return;continue;}
          sprH[k][st]=im;N.vn++;puceLa(im);}
      }catch(e){ORD=[];N.fond=String(e).slice(0,120);} /* le reste se peindra à la demande */
      enFond=false;N.vs+=performance.now()-a;
      if(!ORD.length)dit({k:'vignettes',n:N.vn,ms:Math.round(N.vs),a:Math.round(tFilm(performance.now())*1000)});};
    const fondSeul=function(){clearTimeout(fondSeul.to);if(actif||clos||!police||!ORD.length)return;fond(13).then(function(){fondSeul.to=setTimeout(fondSeul,0);});}; /* le film n'est pas parti : rien à l'écran, on avance (les images prennent la suite) */
    /* L'ORDRE OÙ LE FILM LES RÉCLAMERA : le film est joué une fois À BLANC (le vrai dBoule, sur un contexte qui ne dessine rien, douze images par seconde), et chaque vignette est notée à sa première
       demande. Avant : signe par signe, les dix lumières de chacun ; vers 4,5 s de film, deux cents vignettes pas encore peintes étaient réclamées presque ensemble (mesuré : 6 images par demi-seconde au lieu de 30). */
    const ordonne=function(e){
      const vu=new Set(),rien=function(){},blanc={save:rien,restore:rien,drawImage:rien},note=function(k,st){const c=k*NLUM+st;if(!vu.has(c)){vu.add(c);ORD.push(c);}return blanc;};
      const garde=[bTP,bYaw,bPit,bVy,bVp,bDown,pasSon,tapT],a=performance.now();ORD=[];
      const f=Object.assign({},e,{sprH:sprH.map(function(){return[];}),vign:note,pciQ:new Float64Array(e.n*4),pciZ:new Int8Array(e.n),pciL:new Uint8Array(e.n)});
      try{tapT=null;bDown=true;for(let t=.7;t<14;t+=t<7?1/12:1/5){bTP=null;dBoule(blanc,t,f);}}catch(x){N.ordre=String(x).slice(0,120);}
      [bTP,bYaw,bPit,bVy,bVp,bDown,pasSon,tapT]=garde;N.demandees=vu.size;
      for(let i=0;i<e.n;i++)for(let st=0;st<NLUM;st++)note(e.gk[i],st); /* le reste : une boule tournée au doigt peut les montrer */
      N.ordreMs=Math.round(performance.now()-a);
    };
    const lettres=function(src){
      if(typeof FontFace!=='function'||!self.fonts)throw new Error('pas de FontFace dans le Worker');
      const ff=new FontFace('Press Start 2P',src);
      ff.load().then(function(f){self.fonts.add(f);g.font='44px "Press Start 2P",monospace';const a=g.measureText('W1.').width;g.font='44px monospace';const b=g.measureText('W1.').width;
        if(Math.abs(a-b)<.5)dit({k:'err',m:'police non appliquée dans le Worker'});else{police=true;RAF(image);dit({k:'pret'});fondSeul();}},function(e){dit({k:'err',m:'police : '+e});});};
    const ferme=function(){ /* LA FIN : plus une image, les 664 ImageBitmap rendues, la toile vidée, le Worker fermé */
      clos=true;actif=false;let nb=0;
      try{if(sprH)for(const Lg of sprH)for(const b of Lg){try{b.close();nb++;}catch(e){}}}catch(e){}
      for(const k of ['atmB','atmV','atmJ','bl']){try{if(SPR[k]){SPR[k].close();nb++;}}catch(e){}SPR[k]=null;}
      sprH=null;ETS.boule=null;try{cvW.width=cvW.height=0;}catch(e){}
      dit({k:'fin',N:N,pas:PCI_N.pas,sautees:PCI_N.sautees,fermees:nb});try{self.close();}catch(e){}
    };
    self.onmessage=function(ev){const m=ev.data;try{
      if(m.k==='init'){cvW=m.cv;g=cvW.getContext('2d');if(!g)throw new Error('pas de contexte 2d');sprH=m.spr;SPR.atmB=m.halos[0];SPR.atmV=m.halos[1];SPR.atmJ=m.halos[2];SPR.bl=m.halos[3];lettres('url("'+m.police+'")');}
      else if(m.k==='vite'){cvW=m.cv;g=cvW.getContext('2d');if(!g)throw new Error('pas de contexte 2d');sprH=[];for(let k=0;k<ZONES.length*GLYPHES.length;k++)sprH.push([]);SPR.bl=lueur(255,255,255);} /* (VITE.film) rien à attendre du fil principal : les vignettes et les lueurs se peignent ici */
      else if(m.k==='police')lettres(m.b);
      else if(m.k==='geo'){const n=m.g.n;ETS.boule=Object.assign({},m.g,{sprH:sprH,spr:[],vign:vign,pciT0:m.T0,pciQ:new Float64Array(n*4),pciZ:new Int8Array(n),pciL:new Uint8Array(n)});if(m.peint){ordonne(ETS.boule);fondSeul();}} /* la boule ENTIÈRE du fil principal (voir `envoieGeo`), et ses vignettes clonées */
      else if(m.k==='etat'){const v=m.v;tLE=v[0];latV=v[1];pretT=v[2];tapT=v[3];presFin=v[4];tenuJeu=!!v[5];bYaw=v[6];bPit=v[7];bVy=v[8];bVp=v[9];bDown=!!v[10];W=v[11];H=v[12];S=v[13];ku=v[14];actif=!!v[15]&&!v[16];bTP=v[19];} /* `bTP` : l'heure du film où le fil principal a intégré l'élan — `dBoule` d'ici n'intègre que de cette heure à celle de son image (sinon l'élan compte deux fois). La taille : posée dans `image`, pas ici. */
      else if(m.k==='ping')dit({k:'pong',m:m.m,w:self.performance.timeOrigin+performance.now()});
      else if(m.k==='horloge')dH=m.d;
      else if(m.k==='fige'){figeT=m.t;if(figeT!==null){taille();dessine(figeT);}else N.prev=0;dit({k:'fige',t:figeT});}
      else if(m.k==='fin'){ferme();return;}
      else if(m.k==='suivi'){if(m.on)SV=[];else{dit({k:'suivi',l:SV||[]});SV=null;}} /* (banc) l'angle de la boule à chaque image dessinée */
      else if(m.k==='bilan')dit({k:'bilan',N:N,pas:PCI_N.pas,sautees:PCI_N.sautees});
      finTache();
    }catch(e){actif=false;dit({k:'err',m:String(e&&e.stack||e).slice(0,300)});}};
  }
  function source(){ /* le texte du Worker : ses variables (les noms d'intro-161.js), les constantes, les VRAIES fonctions du film, puis `corpsW` */
    const L=["'use strict';",
      'let W=0,H=0,S=1,ku=1,g=null,pretT=null,tapT=null,presFin=0,tenuJeu=false,bTP=null,bDown=false,bYaw=0,bPit=0,bVy=0,bVp=0,pasSon=-1,SON=null,filmMuet=true,iAC=null,casse=false,tCasse=0;',
      'let pciPrec=0,pciMin=99,pciNm=0,pciDer=-1e9,pciCourts=0;const PCI_N={lectures:0,rendus:0,sautees:0,ecranMs:0,pas:1,prepares:0,prepEvitees:0};',
      'const document={createElement:function(){return new OffscreenCanvas(1,1);}};', /* les toiles que les fonctions du film fabriquent (lueur) */
      'const SPR={},ETS={boule:null},FILMW={on:false},BOULE=true,LANG='+JSON.stringify(typeof LANG==='undefined'?'fr':LANG)+',chCl=function(){},bouleInit=function(){},crea=function(n,f){return f();},geoLabSphere=function(){return null;};'];
    for(const k in A.K)L.push('const '+k+'='+JSON.stringify(A.K[k])+';');
    for(const k in A.src){const s=String(A.src[k]);L.push(/^function[\s(]/.test(s)?s:'const '+k+'='+s+';');}
    L.push('('+String(corpsW)+')();');
    return L.join('\n');
  }
  function envoieGeo(e){ /* (2026-11-16, après la fusion de la boule de Fibonacci) la géométrie part EN ENTIER : tout nombre et tout tableau de la boule (px, py, pz, gk, et th, ca, sa, t0 de la glissade depuis le pôle…), sauf les vignettes et les tampons d'image. Une boule qui gagne un tableau demain le transmet seule. */
    const g={};for(const k in e){if(k==='sprH'||k==='spr'||k==='pciP'||k==='pciQ'||k==='pciZ'||k==='pciL'||k==='pciT0')continue;const x=e[k];
      if(typeof x==='number'||typeof x==='boolean'||x===null)g[k]=x;else if(x&&ArrayBuffer.isView(x))g[k]=x.slice();}
    delete g.leger;T.postMessage({k:'geo',g:g,T0:e.pciT0?e.pciT0.slice():A.T0(e),peint:F.vite?1:0});}
  function recu(ev){const m=ev.data||{};
    if(m.k==='pret'){pret=true;F.etat='prêt';T.postMessage({k:'ping',m:performance.timeOrigin+performance.now()});}
    else if(m.k==='pong'){const m1=performance.timeOrigin+performance.now();if(m.w<m.m-3||m.w>m1+3){T.postMessage({k:'horloge',d:(m.m+m1)/2-m.w});F.horloge=Math.round((m.m+m1)/2-m.w);}else F.horloge=0;} /* l'horloge du Worker n'a pas la même origine : on la recale (sinon : rien) */
    else if(m.k==='vu')vu=true;
    else if(m.k==='vignettes'){F.vignettes=[m.n,m.ms,Math.round(performance.now()),m.a];}
    else if(m.k==='vie'){sansVie=0;vieT=performance.now();}
    else if(m.k==='err')abandon('Worker : '+m.m);
    else if(m.k==='fige'){if(attFige){const f=attFige;attFige=null;f(true);}}
    else if(m.k==='bilan'||m.k==='fin'){BIL=m.N;BIL.pas=m.pas;BIL.sautees=m.sautees;if(m.k==='fin'){BIL.fermees=m.fermees;F.fermees=m.fermees;try{ev.target.terminate();}catch(e){}}if(F.attBilan){const f=F.attBilan;F.attBilan=null;f(BIL);}}
    else if(m.k==='suivi'){if(attSuivi){const f=attSuivi;attSuivi=null;f(m.l);}}
  }
  function arret(pq){ /* LA FIN DU FILM (le voile a quitté la page, ou le film est fini) : le Worker ferme ses images et s'arrête TOUT DE SUITE — il ne dessine plus sous le menu */
    clearTimeout(guetTO);if(mort)return;mort=true;F.tient=false;F.etat='fini';F.finA=performance.now();F.finPq=pq;
    const t=T;T=null;try{if(el)el.remove();}catch(e){}el=null;eEnv=null;
    if(t){try{t.postMessage({k:'fin'});}catch(e){}setTimeout(function(){try{t.terminate();}catch(e){}},400);} /* (il se ferme seul après avoir rendu ses images ; 400 ms plus tard on s'en assure) */
  }
  function guet(){ /* depuis l'ouverture du menu : toutes les 50 ms, la toile est-elle encore dans la page ? */
    if(mort||!T)return;let f=false;try{f=!!A.lit()[16];}catch(e){f=true;}
    if(f||!el||!el.isConnected){arret(f?'film fini':'toile hors de la page');return;}
    if(performance.now()-F.revA>2500){arret('2,5 s après le menu');return;}
    guetTO=setTimeout(guet,50);
  }
  function demarre(e){ /* les ingrédients sont là (la chauffe de l'intro a fini) : la toile, le Worker, les images */
    try{
      for(const Lg of e.sprH)for(const b of Lg)if(!(b instanceof ImageBitmap)){abandon('vignettes pas en ImageBitmap');return;}
      el=document.createElement('canvas');el.id='fxCvW';el.setAttribute('aria-hidden','true');el.style.cssText='position:absolute;left:0;top:0;pointer-events:none;visibility:hidden';A.cv.after(el);
      const oc=el.transferControlToOffscreen();
      T=new Worker(URL.createObjectURL(new Blob([source()],{type:'text/javascript'})));
      T.onerror=function(x){abandon('Worker : '+((x&&x.message)||'erreur'));};T.onmessage=recu;
      Promise.all(['atmB','atmV','atmJ','bl'].map(function(k){return createImageBitmap(A.SPR[k]);})).then(function(h){
        if(mort)return;
        try{T.postMessage({k:'init',cv:oc,police:new URL('assets/fonts/pressstart2p.woff2',location.href).href,spr:e.sprH.map(function(Lg){return Lg.slice();}),halos:h},[oc].concat(h));}catch(x){abandon('envoi : '+x);}
      },function(x){abandon('lueurs : '+x);});
      F.etat='démarre';
    }catch(x){abandon('démarrage : '+x);}
  }
  function reprend(e){ /* (VITE.avant) le film joue déjà : sa toile et son Worker passent ici, avec ce que le Worker a dit en attendant */
    const a=F.avant;a.repris=performance.now();el=a.el;T=a.T;eEnv=e;F.etat='repris';
    T.onerror=function(x){abandon('Worker : '+((x&&x.message)||'erreur'));};T.onmessage=recu;
    if(a.n!==e.n)envoieGeo(e); /* (la taille de l'écran a changé entre-temps, assez pour changer le nombre de points) */
    for(const m of a.L.splice(0))recu({data:m,target:T});
    note('filmworker','le film jouait déjà depuis '+((a.repris-a.t0)/1000).toFixed(2)+' s ('+Math.round(a.t0)+' ms après la page)');
  }
  function demarreVite(){ /* (VITE.film) dès la fin du script : la toile, le Worker, la géométrie de la boule, la police en octets. Le Worker peint le reste pendant que le jeu charge. */
    try{
      const e=A.geo();e.leger=true;setTimeout(function(){if(!pret&&!mort)abandon('pas prêt en 6 s');},6000);
      if(F.avant){reprend(e);return;}
      el=document.createElement('canvas');el.id='fxCvW';el.setAttribute('aria-hidden','true');el.style.cssText='position:absolute;left:0;top:0;pointer-events:none;visibility:hidden';A.cv.after(el);
      const oc=el.transferControlToOffscreen();
      T=new Worker(URL.createObjectURL(new Blob([source()],{type:'text/javascript'})));
      T.onerror=function(x){abandon('Worker : '+((x&&x.message)||'erreur'));};T.onmessage=recu;
      T.postMessage({k:'vite',cv:oc},[oc]);eEnv=e;envoieGeo(e);
      fetch(new URL('assets/fonts/pressstart2p.woff2',location.href).href).then(function(r){if(!r.ok&&r.status)throw new Error(r.status);return r.arrayBuffer();}).then(function(b){if(!mort&&T)T.postMessage({k:'police',b:b});}).catch(function(x){abandon('police : '+x);});
      F.etat='démarre';
    }catch(x){abandon('démarrage : '+x);}
  }
  F.pret=function(){return pret&&!mort;};
  function attend(){ /* la chauffe de l'intro (intro-161.js, `chauffe` → `bouleChauffe`) fabrique la boule et ses vignettes : on attend qu'elle ait fini, sans rien lui prendre */
    if(mort||T)return;
    let v=null,e=null;try{v=A.lit();e=A.e();}catch(x){}
    if(v&&v[16]){abandon('film fini avant le Worker');return;}
    if(e&&e.pciT0&&e.pciP&&A.SPR.bl){Promise.all(e.pciP).then(function(){if(mort||T)return;if(A.e()!==e){setTimeout(attend,150);return;}
      try{if(!A.SPR.atmB)A.boule(FACTICE,0);}catch(x){} /* les trois lueurs de la Terre naissent au 1er dessin de la boule : on les fait naître */
      demarre(e);});return;}
    setTimeout(attend,150);
  }
  F.accroche=function(a){A=a; /* (appelé par intro-161.js, une ligne) */
    try{if(typeof Worker!=='function'||typeof OffscreenCanvas!=='function'||!HTMLCanvasElement.prototype.transferControlToOffscreen||typeof createImageBitmap!=='function'||typeof ImageBitmap!=='function'){abandon('pas de support (OffscreenCanvas, Worker, ImageBitmap)');return;}}catch(e){abandon('pas de support');return;}
    if(F.vite)demarreVite();else setTimeout(attend,150);
    document.addEventListener('visibilitychange',function(){vieT=performance.now();sansVie=0;}); /* l'app part en arrière-plan ou en revient : le Worker n'a rien pu dire entre-temps, le guet « Worker muet » repart de zéro (sinon : un faux repli au retour) */
    document.addEventListener('cc:revele',function(){if(mort||!T)return; /* le menu s'ouvre : le bilan des images du Worker, puis il s'arrête DÈS que le voile a quitté la page (`guet`) */
      F.revA=performance.now();guetTO=setTimeout(guet,50);
      F.bilan().then(function(N){if(N)note('intro','filmworker · à l\'ouverture du menu : '+N.n+' images du Worker ('+N.des+' dessinées), pire '+Math.round(N.mx)+' ms, images > 20 ms : '+N.k+(N.l.length?' ('+N.l.join(' · ')+')':'')+' · rendu pire '+N.rdMx.toFixed(1)+' ms · rAF de Worker '+N.raf);});
    });
  };
  F.bilan=function(){return new Promise(function(ok){if(!T){ok(BIL);return;}F.attBilan=ok;T.postMessage({k:'bilan'});setTimeout(function(){if(F.attBilan===ok){F.attBilan=null;ok(null);}},1500);});};
  /* L'IMAGE (appelée par `rendu0`, une ligne) : vrai = le Worker dessine cette image, le fil principal ne peint rien */
  F.image=function(t){
    if(mort||!pret||cache||!A)return false;
    let v;try{v=A.lit();}catch(e){return false;}
    if(v[17]||(v[18]&&!figeOn)){if(F.tient){F.tient=false;if(el)el.style.visibility='hidden';}return false;} /* la casse (dEclats) et le banc `voir` : le fil principal */
    try{A.chCl(1-A.src.lisse(.7,1.25,t));A.boule(FACTICE,t);}catch(e){abandon('état : '+e);return false;} /* l'état du film vit ici : le serpent fond, l'inertie du doigt, les cloches */
    try{
      v=A.lit();v[0]+=performance.timeOrigin;if(SUIVI&&SUIVI.length<2400)SUIVI.push([t,v[6],v[7],v[8],v[9],v[10]]);
      if(v[11]!==wEl||v[12]!==hEl){wEl=v[11];hEl=v[12];el.style.width=wEl+'px';el.style.height=hEl+'px';}
      const e=A.e();if(e!==eEnv){if(!e.pciT0&&!F.vite)return false;eEnv=e;envoieGeo(e);}
      const cle=v.slice(0,19).join(',');if(cle!==dern){dern=cle;T.postMessage({k:'etat',v:v});} /* (`bTP`, v[19], change à chaque image : il part AVEC l'état, il ne le fait pas partir) */
    }catch(e){abandon('envoi : '+e);return false;}
    if(!F.tient){if(!vu){if(!F.vite)return false; /* le Worker n'a pas encore dessiné : cette image reste au fil principal */
        if(!tP)tP=performance.now();if(++nP>20&&performance.now()-tP>2500){abandon('aucune image en 2,5 s');return false;}return true;} /* (VITE.film) c'est le noir d'ouverture : la toile du dessous est noire, rien à peindre en attendant */
      el.style.visibility='visible';F.tient=true;F.etat='worker';sansVie=0;vieT=performance.now();note('filmworker','le Worker dessine le film depuis t = '+t.toFixed(2)+' s');}
    else if(!figeOn&&++sansVie>45&&performance.now()-vieT>2500){abandon('Worker muet');return false;}
    return true;
  };
  window.dbgFilmW={etat:function(){return{on:F.on,etat:F.etat,tient:F.tient,pourquoi:F.pourquoi,pret:pret,vu:vu,horloge:F.horloge,bilan:BIL,vie:Math.round(performance.now()-vieT),sansVie:sansVie,finA:F.finA,finPq:F.finPq,revA:F.revA,fermees:F.fermees,toile:!!(el&&el.isConnected),worker:!!T,vite:F.vite,vignettes:F.vignettes||null};},
    suivi:function(on){ /* (banc) l'angle de la boule, image par image, des deux côtés : suivi(true) commence, suivi(false) rend { m : fil principal [t, angle, pente, élans, doigt], w : Worker [t, angle, pente] } */
      if(!T||mort)return Promise.resolve(null);if(on){SUIVI=[];T.postMessage({k:'suivi',on:1});return Promise.resolve(true);}
      const m=SUIVI||[];SUIVI=null;return new Promise(function(ok){attSuivi=function(l){ok({m:m,w:l});};T.postMessage({k:'suivi',on:0});setTimeout(function(){if(attSuivi){attSuivi=null;ok(null);}},1500);});},
    bilan:function(){return F.bilan();},
    fige:function(t){if(!T||mort)return Promise.resolve(false);figeOn=t!=null;cache=false;if(el&&F.tient)el.style.visibility='visible';
      if(figeOn){try{window.dbgIntro.voir(t);}catch(e){}}
      return new Promise(function(ok){attFige=ok;T.postMessage({k:'fige',t:figeOn?t:null});});},
    panne:function(){if(T)T.postMessage({k:'geo',g:{n:-1},T0:null});}, /* (banc) une erreur provoquée dans le Worker : le repli doit se faire */
    cache:function(b){cache=!!b;if(F.vite)try{A.main(cache);}catch(e){}if(el)el.style.visibility=(cache||!F.tient)?'hidden':'visible';}};
  return F;
})();
