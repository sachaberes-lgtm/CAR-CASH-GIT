/* ===== LE FILM AVANT LE JEU (26/12/2026, Sacha : « c'est juste le lancement du jeu, l'écran de démarrage […] c'était trop lent » ; 15/11 : « ce qui prend du temps c'est le serpent avant le film ») =====
   Ce fichier est un GABARIT : app-ios/outils/film-avant.cjs y met les fonctions de dessin du film, prises dans la page du jeu, et preparer-www.js pose le tout juste après l'écran de démarrage.
   MESURÉ (vrai WebKit, la vraie coquille au simulateur) : le script du jeu (7 Mo) finit de s'exécuter vers 0,9 s, et le film partait à 1,0 s (au banc Chrome ralenti : 1,3 à 2,7 s). Il part maintenant d'ici, à 0,08 s,
   avant que ce script soit lu. Ce qu'on voit est le même film, à la même vitesse : seul son départ avance.
   · le serpent d'iOS fond pendant le noir d'ouverture du film (son fondu est joué par iOS : il ne dépend pas de la page) ;
   · le jeu, une fois lu, REPREND ce film en route (film-worker.js, FILMW.avant) : même Worker, même toile, même horloge ; son son le rejoint (intro-161.js, sonRejoint) ;
   · un toucher venu avant lui est gardé (`tap`) ;
   · quoi que ce soit manque ou casse : la toile s'en va, le jeu fait son film lui-même, comme avant.
   `?sans=viteavant` : comme avant. */
(function(){'use strict';
  const q=location.search,sans=function(n){return new RegExp('[?&]sans=([^&]*,)?'+n+'(,|&|$)').test(q);};
  if(!(window.Capacitor||/[?&]app=1\b/.test(q))||sans('vite')||sans('vitefilm')||sans('viteavant')||/[?&](intro|premier|depart|introapres|label|survivant|plus|intros|boule|allege|simu|balade)=/.test(q))return;
  if(document.hidden||typeof Worker!=='function'||typeof OffscreenCanvas!=='function'||typeof ImageBitmap!=='function'||!HTMLCanvasElement.prototype.transferControlToOffscreen)return;
  try{if((+sessionStorage.ccCtxPerdu||0)>0&&Date.now()-(+sessionStorage.ccCtxT||0)<120000)return;}catch(e){} /* relancé après une coupure de la 3D : pas de film (CTX_RELANCE) */
  const sp=document.getElementById('splash'),sousCv=document.getElementById('fxCv');if(!sp||!sousCv)return;
  const X=window.__ccFilmAvant={mort:'',repris:0,t0:0,tap:0,n:0,el:null,T:null,L:[],
    arrete:function(pq){if(X.mort)return;X.mort=String(pq||'?').slice(0,160);try{if(X.el)X.el.remove();}catch(e){}try{if(X.T)X.T.terminate();}catch(e){}X.el=null;X.T=null;X.L=[];}};
  try{
    const TEL_NATIF=true,ALLEGE=true,PC_CLAVIER=false,TL={fondu:5.95}; /* un iPhone : ce que le jeu conclura lui-même (TL.fondu ne sert qu'à l'ancienne chute des chiffres) */
    const cv=document.createElement('canvas'),F={vite:true};let geoEtale=true; /* les vignettes de la boule : le Worker les peint */
    cv.id='fxCvW';cv.setAttribute('aria-hidden','true');cv.style.cssText='position:absolute;pointer-events:none';
    /*@FILM@*/
    const A={K:/*@K@*/{},src:/*@SRC@*/{},T0:bouleT0};
    const POLICE=/*@POLICE@*/'';
    mesure();sousCv.after(cv);X.el=cv; /* la taille de la toile : le calcul du jeu (mesure) */
    const toile=cv.transferControlToOffscreen(),T=X.T=new Worker(URL.createObjectURL(new Blob([source()],{type:'text/javascript'})));
    T.onerror=function(e){X.arrete('Worker : '+((e&&e.message)||'erreur'));};
    T.onmessage=function(ev){const m=ev.data||{};if(m.k==='err'){X.arrete('Worker : '+m.m);return;}m.recu=performance.now();X.L.push(m);};
    T.postMessage({k:'vite',cv:toile},[toile]);
    const e=geoLabSphere();X.n=e.n;envoieGeo(e);
    {const b=atob(POLICE),o=new Uint8Array(b.length);for(let i=0;i<b.length;i++)o[i]=b.charCodeAt(i);T.postMessage({k:'police',b:o.buffer},[o.buffer]);}
    X.t0=performance.now();T.postMessage({k:'etat',v:[X.t0+performance.timeOrigin,0,null,null,PRES_FIN,0,0,0,0,0,0,W,H,S,ku,1,0,0,0,null]});
    /* le serpent fond pendant le noir d'ouverture : le premier chiffre naît à 0,8 s de film */
    const D=1.15;
    if(window.__serpentNatif){try{const r=window.Capacitor.Plugins.SerpentNatif.fondu({duree:D});if(r&&r.catch)r.catch(function(){});}catch(x){}}
    else{const s=document.getElementById('spCharge');if(s&&s.animate)s.animate([{opacity:1},{opacity:0}],{duration:D*1000,fill:'forwards'});}
    sp.addEventListener('click',function(){if(!X.repris&&!X.tap)X.tap=performance.now();});
  }catch(x){X.arrete('départ : '+x);}
})();
