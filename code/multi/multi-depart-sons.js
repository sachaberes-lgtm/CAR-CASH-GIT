/* ===== LE MULTIJOUEUR, LES SONS DE LA LIGNE DE DÉPART (2026-12-12, Sacha : « lance une session de sound design pour le départ » — « ça doit marcher
   comme Mario Kart : si j'appuie sur nitro dès le 3e feu le moteur doit commencer à chauffer et donner un boost, si j'appuie avant ça doit faire un
   faux départ ») =====
   Deux fonctions sur MULTI.D, et rien d'autre de public. Les appels sont dans multi-depart.js, sous garde : `if(D.son)try{ D.son('feu',3); }catch(e){}`.
     · MULTI.D.son(ev,x) : un événement ponctuel —
         'moteurs'          (2026-12-13, Sacha : « il y a aucun son avant que la course se lance, il faut soit de la musique soit les bruits de moteur en
                            train de chauffer avant le départ ») LA GRILLE DÉMARRE, dès le chargement de la piste (appelé par multi-sons.js) : trois
                            démarreurs l'un après l'autre (à gauche, à droite, devant), chaque moteur prend dans un coup de gaz puis tourne au ralenti ;
                            ensuite, des coups de gaz espacés. La partie est en pause jusqu'au GO : ni la musique ni le moteur du jeu ne jouent, c'est
                            ici que tout se passe. 'coupe' : le chargement est abandonné, la grille se tait ;
         'presentation'     la grille se montre : mon moteur au ralenti (audible, plus un murmure), l'air, un souffle grave qui se lève ; les moteurs des
                            autres donnent des coups de gaz, chacun à sa place (gauche / droite), de plus en plus rapprochés ;
         'plan', n          une coupe franche de caméra : un coup sec et discret ;
         'figure', 0|1|2    toupie / tonneau / salto sur place : le pschitt de la nitro dépensée, le DOUM, le son de la figure (banque), la retombée ;
         'feu', 1..5        un feu rouge s'allume : le bip du jeu (banque, ui.bip) qui MONTE (0 0 +5 +7 +10 demi-tons : le 3e change de note, c'est
                            le feu à partir duquel on peut tenir NITRO), le clac du relais, un coup de grosse caisse qui grossit (doublé aux 4e et 5e) ;
                            la grille s'énerve à chaque feu (coups de gaz plus hauts, plus serrés ; au 5e tout le monde TIENT son régime), et elle
                            s'efface un instant sous le bip, et sous MA chauffe ;
         'faux'             faux départ : le moteur s'étouffe (glissade vers le grave), deux notes de « raté », la flamme qui tousse (banque, nitro.sec),
                            puis le moteur reste étouffé (teuf-teuf, fumée) jusqu'à 'etourdiFin' ;
         'go', qualité      la grille S'ÉLANCE (les moteurs montent et s'éloignent, 1,5 s ; en course, multi-sons.js prend le relais) ; les feux s'éteignent : le bip une octave au-dessus du 1er feu, tenu (la résolution), puis selon la qualité —
                            'parfait' : la détonation (grave qui tombe, claquement) + le grand souffle + l'ULTRA TURBO de la banque ;
                            'bon' : un coup plus petit + le SUPER TURBO ; 'normal' : un souffle court ; 'mauvais' : trois toux, le moteur reste étouffé ;
         'etourdiFin'       l'étourdissement finit : le moteur reprend (un coup de gaz), la fumée s'en va ;
         'fin'              on quitte la ligne de départ : tout s'éteint en fondu (20 ms), tout est arrêté et débranché.
     · MULTI.D.sonImage(dt,e) : à chaque image, e={chauffe:0..1, tenu, avant}. LA CHAUFFE est LA voix qui tourne (9 nœuds, bâtie une fois) : un moteur
       (une onde périodique, un filtre, un gain haché par un oscillateur lent) dont le régime, la brillance et le niveau suivent `chauffe`, et un
       sifflement de turbine (bruit en boucle dans un filtre étroit) qui monte avec elle ; à partir de 0,9 (le départ PARFAIT est acquis), le rupteur (le gain
       haché à 17 Hz). Quatre crans (0,2 : le BON départ est acquis ; 0,45 ; 0,7 ; 0,9 : le PARFAIT) claquent en montant (banque, drift.charge : le son de
       charge que le joueur connaît du drift), seulement si NITRO est tenue. Rien n'est alloué par image :
       huit consignes au plus, envoyées seulement quand la valeur change. LA GRILLE (3 moteurs, 2 sur un appareil allégé ; 4 nœuds chacun, bâtis une
       fois) n'est pas pilotée par image : chaque événement écrit sa partition sur l'horloge audio (elle joue donc aussi pendant que la piste se bâtit).
   Tout passe par le contexte et la sortie du jeu (AC, MASTER : curseur EFFETS, compresseur, limiteur) ; les sons de la banque par sfx(). Le bouton SON
   (SND.sfx) coupe tout, comme les autres effets. En solo (MULTI.on faux) : rien. La partie est en pause jusqu'au GO : si le contexte dort (onglet
   quitté pendant le chargement), 'presentation' et 'feu' le réveillent (acReveil) — le joueur a déjà cliqué JOUER.
   Un garde (1 fois par seconde, seulement tant que quelque chose vit) éteint tout si la ligne de départ a disparu sans 'fin'.
   La page d'écoute de Sacha charge CE fichier tel quel : maquettes/survivant/son-depart.html. Le banc (rendu hors ligne, niveaux, durées, silence
   après 'fin') : node outils/multi/son-depart-mesure.cjs.
   window.dbgDepartSon() : l'état (ce qui tourne, les niveaux, les événements reçus et leur heure) ; dbgDepartSon(ev,x) joue un événement à la main,
   même en solo ; dbgDepartSon('chauffe',0..1) tient la chauffe à cette valeur (0 la relâche) ; dbgDepartSon('fin') éteint tout. */
(function(){
  if(typeof MULTI==='undefined'||!MULTI||!MULTI.D)return;
  const D=MULTI.D;
  /* LES NIVEAUX (gains à l'entrée de MASTER), réglés au banc contre les sons de la banque */
  const N={ral:.032,grille:.04,demarreur:.05,plein:.09,air:.005,siffle:.06,cale:.045,fumee:.012,reveil:.045,planT:.045,planC:.1,feuT:.055,feuC:.11,pschitt:.07,
    faux:.085,rate:.06,go:.09,clac:.09,detone:.16,detoneB:.1,souffle:.11,toux:.11,vroum:.1,reprise:.08,bip:.1};
  const F_RAL=52,R_MAX=3.9,F_BIP=493.9,/* la fondamentale de ui.bip (si4), mesurée au banc */SEUILS=[0,.2,.45,.7,.9],/* les crans de la chauffe : le 1er = le BON départ est acquis (0,2), le 4e = le PARFAIT (0,9), les seuils de multi-depart.js */RUPTEUR=.9,ST_FEU=[0,0,0,5,7,10],ST_CRAN=[0,2,4,7,12],
    G_RAL=[46,58,51],/* le ralenti de chaque moteur de la grille (Hz) */G_PAN=[-.7,.62,-.2],G_MAX=3.2;
  const S={ac:null,dest:null,out:null,V:null,ouvert:false,vifs:[],poign:[],bruit:null,onde:null,amb:false,cale:false,parti:false,feu:0,cran:0,force:false,garde:0,dbgI:0,dbgE:null,
    recus:{},journal:[],t0:0,images:0,chauffe:0,chMax:0,tenu:false,avant:true,derA:0,goA:0,reprise:0,reveilA:0,planA:-9,muet:0,k:0,
    G:null,gB:null,gD:1,ondeG:null,pre:false,preA:0,ga:1};
  const borne=function(v){ return v<0?0:v>1?1:v; };
  const effets=function(){ try{ return typeof SND==='undefined'||!!SND.sfx; }catch(e){ return true; } };
  const cachee=function(){ try{ return typeof document!=='undefined'&&!!document.hidden; }catch(e){ return false; } };

  /* ----- le contexte et la sortie du jeu ; rien n'est bâti tant qu'un son ne part pas ----- */
  const pret=function(){
    try{
      const a=(typeof AC!=='undefined')?AC:null, m=(typeof MASTER!=='undefined')?MASTER:null;
      if(!a||!m||!effets()||cachee())return false;
      if(typeof sfxOk==='function'?!sfxOk():a.state!=='running')return false;
      if(S.ac!==a||S.dest!==m){ if(S.out)libere(); S.ac=a; S.dest=m; }
      if(!S.out){ S.out=a.createGain(); S.out.gain.value=1; S.out.connect(m); garde(); }
      return true;
    }catch(e){ return false; }
  };
  /* la partie est retenue (en pause) jusqu'au GO : un contexte endormi (onglet quitté pendant le chargement) n'est réveillé par personne avant le 1er toucher */
  const reveil=function(){
    try{
      const a=(typeof AC!=='undefined')?AC:null, n=performance.now();
      if(!a||a.state==='running'||a.state==='closed'||!effets()||cachee()||n-S.reveilA<1000)return;
      if(typeof paused!=='undefined'&&paused&&!MULTI._retenue)return; /* une vraie pause : le jeu l'a endormi exprès */
      S.reveilA=n; if(typeof acReveil==='function')acReveil(a);
    }catch(e){}
  };
  const garde=function(){
    if(S.garde)return;
    S.garde=setInterval(function(){
      try{
        if(!S.out){ clearInterval(S.garde); S.garde=0; return; }
        const n=performance.now();
        if(S.force){ if(n-S.derA>20000&&!(S.chauffe>.004))libere(); return; } /* un essai à la main oublié s'éteint seul */
        if(S.pre&&!D.actif){ if(!effets()||n-S.preA>100000)libere(); return; } /* la grille pendant le chargement : la ligne de départ n'existe pas encore */
        if(!MULTI.on||!D.actif||!effets()||(S.parti&&n-S.goA>8000))libere();
      }catch(e){}
    },1000);
  };

  /* ----- les matières : un tampon de bruit (1,5 s, toujours le même : le banc rend deux fois la même chose) et l'onde du moteur ----- */
  const bruitBuf=function(){
    if(S.bruit)return S.bruit;
    const ac=S.ac, n=Math.floor(ac.sampleRate*1.5), b=ac.createBuffer(1,n,ac.sampleRate), d=b.getChannelData(0); let a=1618033;
    for(let i=0;i<n;i++){ a=(Math.imul(a,1664525)+1013904223)|0; d[i]=(a>>>8)/8388608-1; }
    return (S.bruit=b);
  };
  /* l'oscillateur tourne à la MOITIÉ du régime : ses harmoniques paires font la dent de scie du moteur, les impaires (plus faibles) le grain d'un cylindre sur deux */
  const onde=function(){
    if(S.onde)return S.onde;
    const n=41, re=new Float32Array(n), im=new Float32Array(n);
    for(let k=1;k<n;k++)im[k]=(k&1)?.42/k:2/k;
    return (S.onde=S.ac.createPeriodicWave(re,im));
  };
  const suit=function(src,a,b){
    S.vifs.push(src);
    src.onended=function(){ const i=S.vifs.indexOf(src); if(i>=0)S.vifs.splice(i,1); try{ src.disconnect(); }catch(e){} if(a)try{ a.disconnect(); }catch(e){} if(b)try{ b.disconnect(); }catch(e){} };
  };
  /* une note : forme, f0 → f1 (Hz) sur dur secondes, attaque, puis elle s'éteint ; fc = un passe-bas (0 : sans) */
  const ton=function(t,forme,f0,f1,dur,vol,att,fc,d){
    if(S.vifs.length>28)return;
    const ac=S.ac, o=ac.createOscillator(), g=ac.createGain(); let lp=null;
    o.type=forme; o.frequency.setValueAtTime(f0,t); if(f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(1,f1),t+dur);
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol,t+(att||.004)); g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    if(fc){ lp=ac.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=fc; o.connect(lp); lp.connect(g); }else o.connect(g);
    g.connect(d||S.out); o.start(t); o.stop(t+dur+.02); suit(o,g,lp);
  };
  /* un souffle : le bruit dans un filtre (type, f0 → f1, Q), attaque puis extinction */
  const souffle=function(t,dur,vol,type,f0,f1,q,att,d){
    if(S.vifs.length>28)return;
    const ac=S.ac, s=ac.createBufferSource(), f=ac.createBiquadFilter(), g=ac.createGain();
    s.buffer=bruitBuf(); s.loop=true;
    f.type=type; f.Q.value=q||.7; f.frequency.setValueAtTime(f0,t); if(f1!==f0)f.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol,t+(att||.003)); g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    s.connect(f); f.connect(g); g.connect(d||S.out);
    S.k=(S.k+1)%11; s.start(t,S.k*.127); s.stop(t+dur+.02); suit(s,f,g);
  };
  /* un son de la banque, par sfx() (le chef d'orchestre, le recul du mix, le bouton SON) ; rend sa poignée, ou null */
  const banque=function(id,o){
    try{
      if(typeof sfx!=='function')return null;
      const h=sfx(id,o); if(h){ if(S.poign.length>=16)S.poign.shift(); S.poign.push(h); } return h||null;
    }catch(e){ return null; }
  };
  const enBanque=function(id){ try{ return typeof sfx==='function'&&typeof window!=='undefined'&&!!window.CCSON&&window.CCSON.existe(id); }catch(e){ return false; } };
  /* la hauteur du bip du jeu (ui.bip), dans la tonalité du morceau qui joue : les notes tenues d'ici s'accordent dessus */
  const fBip=function(st){ let ton9=0; try{ if(typeof window!=='undefined'&&window.CCSON)ton9=+window.CCSON.etat().ton||0; }catch(e){} return F_BIP*Math.pow(2,(st+ton9)/12); };
  /* un bip carré (le repli des feux si la banque manque) et la note tenue du GO : la fondamentale et sa quinte, adoucies */
  const bip=function(t,st,dur,vol){ const f=fBip(st); ton(t,'square',f,f,dur,vol,.004,Math.min(6000,f*4)); };
  const accord=function(t,st,dur,vol){ const f=fBip(st); ton(t,'square',f,f,dur,vol,.006,Math.min(6000,f*3.2)); ton(t,'triangle',f*1.5,f*1.5,dur*.85,vol*.8,.006,0); };

  /* ----- LA VOIX DU MOTEUR (l'ambiance de la grille, la chauffe, le moteur étouffé) : bâtie une fois, pilotée par sonImage ----- */
  const voix=function(){
    if(S.V)return S.V;
    const ac=S.ac, t=ac.currentTime;
    const o=ac.createOscillator(), lp=ac.createBiquadFilter(), amp=ac.createGain(), lfo=ac.createOscillator(), lfoG=ac.createGain(),
      nz=ac.createBufferSource(), bp=ac.createBiquadFilter(), ng=ac.createGain();
    o.setPeriodicWave(onde()); o.frequency.value=F_RAL*.5;
    lp.type='lowpass'; lp.frequency.value=420; lp.Q.value=1; amp.gain.value=0;
    lfo.type='sine'; lfo.frequency.value=6.5; lfoG.gain.value=0;
    nz.buffer=bruitBuf(); nz.loop=true; bp.type='bandpass'; bp.frequency.value=600; bp.Q.value=.8; ng.gain.value=0;
    for(const p of [lp.frequency,bp.frequency,lfo.frequency])try{ if('automationRate' in p)p.automationRate='k-rate'; }catch(e){}
    o.connect(lp); lp.connect(amp); amp.connect(S.out); lfo.connect(lfoG); lfoG.connect(amp.gain);
    nz.connect(bp); bp.connect(ng); ng.connect(S.out);
    o.start(t); lfo.start(t); nz.start(t);
    const V={o:o,lp:lp,amp:amp,lfo:lfo,lfoG:lfoG,nz:nz,bp:bp,ng:ng,c:new Float32Array([F_RAL*.5,420,1,0,6.5,0,600,.8,0])};
    o.onended=function(){ for(const x of [o,lp,amp,lfo,lfoG,nz,bp,ng])try{ x.disconnect(); }catch(e){} };
    S.muet=0;
    return (S.V=V);
  };
  /* une consigne, seulement si la valeur a changé (i : sa case dans V.c) */
  const vers=function(V,p,i,v,tc){
    const c=V.c[i]; if(Math.abs(v-c)<=.002*(Math.abs(c)+.002))return;
    V.c[i]=v; try{ p.setTargetAtTime(v,S.ac.currentTime,tc); }catch(e){}
  };
  /* la voix se tait (fondu) et s'arrête dans d secondes */
  const tueVoix=function(d){
    const V=S.V; if(!V)return; S.V=null;
    try{
      const t=S.ac.currentTime, z=Math.max(0,d-.12);
      V.amp.gain.setTargetAtTime(0,t+z,.02); V.lfoG.gain.setTargetAtTime(0,t+z,.02); V.ng.gain.setTargetAtTime(0,t+z,.02);
      V.o.stop(t+d+.03); V.lfo.stop(t+d+.03); V.nz.stop(t+d+.03);
    }catch(e){}
  };
  /* ----- LA GRILLE QUI CHAUFFE : les moteurs des autres, autour de moi. Trois voix fixes (oscillateur, filtre, gain, place gauche / droite), jamais pilotées
     par image : chaque événement (démarrage, présentation, feu, GO) écrit la suite sur l'horloge audio, en consignes (setTargetAtTime) ----- */
  const allege=function(){ try{ return typeof ALLEGE!=='undefined'&&!!ALLEGE; }catch(e){ return false; } };
  const ha=function(){ S.ga=(Math.imul(S.ga,1664525)+1013904223)|0; return (S.ga>>>8)/16777216; }; /* le hasard de la partition, toujours le même (le banc rend deux fois la même chose) */
  const ondeG=function(){ /* plus sombre que mon moteur : il ne doit pas le masquer */
    if(S.ondeG)return S.ondeG;
    const n=25, re=new Float32Array(n), im=new Float32Array(n);
    for(let k=1;k<n;k++)im[k]=(k&1)?.3/k:1.6/k;
    return (S.ondeG=S.ac.createPeriodicWave(re,im));
  };
  const grille=function(){
    if(S.G)return S.G;
    const ac=S.ac, t=ac.currentTime, n=allege()?2:3, b=ac.createGain(); b.gain.value=1; b.connect(S.out); S.gB=b; S.gD=1; S.G=[];
    for(let i=0;i<n;i++){
      const o=ac.createOscillator(), lp=ac.createBiquadFilter(), g=ac.createGain(); let pn=null;
      o.setPeriodicWave(ondeG()); o.frequency.value=G_RAL[i]*.5; lp.type='lowpass'; lp.frequency.value=380; lp.Q.value=1.2; g.gain.value=0;
      o.connect(lp); lp.connect(g);
      if(ac.createStereoPanner){ pn=ac.createStereoPanner(); pn.pan.value=G_PAN[i]; g.connect(pn); pn.connect(b); }else g.connect(b);
      o.start(t); S.G.push({o:o,lp:lp,g:g,pn:pn,ral:G_RAL[i]});
    }
    return S.G;
  };
  /* un moteur de la grille va au régime r (0 : le ralenti … 1), au niveau a, en tc secondes */
  const gPose=function(v,t,r,a,tc){
    v.o.frequency.setTargetAtTime(v.ral*.5*Math.pow(G_MAX,r),t,tc); v.lp.frequency.setTargetAtTime(380+1700*Math.pow(r,1.2),t,tc); v.g.gain.setTargetAtTime(a,t,tc*1.2);
  };
  const gCoupe=function(v,t){ for(const q of [v.o.frequency,v.lp.frequency,v.g.gain])try{ if(q.cancelAndHoldAtTime)q.cancelAndHoldAtTime(t); else q.cancelScheduledValues(t); }catch(e){} };
  /* la partition de t0 à t0 + dur. ten = la tension : -1 le chargement (coups de gaz rares), 0 la présentation, 1 à 4 les feux (plus hauts, plus serrés),
     5 le dernier feu (tout le monde tient son régime, qui monte encore) */
  const gJoue=function(t0,dur,ten){
    const G=S.G; if(!G)return;
    const k=Math.max(0,ten), base=N.grille*(1+.07*k), per=ten<0?3.4:ten===0?2.3:ten<3?1.25:.8, ral=.03*k;
    for(let i=0;i<G.length;i++){
      const v=G[i]; gCoupe(v,t0); gPose(v,t0,ral,base,.1);
      if(ten>=5){ gPose(v,t0+.04+.07*i,.5+.07*i,base*1.2,.09); gPose(v,t0+.55,.68+.06*i,base*1.4,.4); continue; }
      let t=t0+per*(.15+.8*ha())*(i+1)/G.length;
      while(t<t0+dur){
        const r=Math.min(.85,.34+.09*k+.26*ha()), tient=.07+ha()*(k<3?.28:.12);
        gPose(v,t,r,base*(1.15+.6*r),.04); gPose(v,t+.11+tient,ral,base,.2);
        if(ha()<.4){ gPose(v,t+.11+tient+.26,r*.92,base*(1.1+.6*r),.04); gPose(v,t+.11+tient+.44,ral,base,.2); t+=.44; } /* le double coup de gaz : vroum-vroum */
        t+=.11+tient+per*(.65+.7*ha());
      }
    }
  };
  /* la grille s'efface un instant (sous le bip d'un feu) et reste en retrait sous MA chauffe (S.gD) */
  const gRecul=function(t,bas,dur){ try{ const q=S.gB.gain; if(q.cancelAndHoldAtTime)q.cancelAndHoldAtTime(t); else q.cancelScheduledValues(t); q.setTargetAtTime(S.gD*bas,t,.012); q.setTargetAtTime(S.gD,t+dur,.07); }catch(e){} };
  /* LES MOTEURS DÉMARRENT : le démarreur (cinq à-coups), le moteur prend dans un coup de gaz, retombe au ralenti */
  const gDemarre=function(){
    const G=grille(), t=S.ac.currentTime+.25; S.ga=20261213;
    for(let i=0;i<G.length;i++){
      const v=G[i], ts=t+i*.46, d=v.pn||S.gB;
      for(let k=0;k<5;k++)ton(ts+k*.085,'sawtooth',64-k,50,.06,N.demarreur,.004,620,d);
      souffle(ts,.44,N.demarreur*.45,'bandpass',880,720,1.6,.02,d);
      gCoupe(v,ts); gPose(v,ts+.43,.62,N.grille*2.3,.05); gPose(v,ts+.74,0,N.grille,.28);
    }
    return t+G.length*.46+1.1; /* (l'heure où tout le monde tourne) */
  };
  const tueGrille=function(d){
    const G=S.G, b=S.gB; if(!G)return; S.G=null; S.gB=null;
    try{ const t=S.ac.currentTime; for(const v of G){ v.g.gain.setTargetAtTime(0,t+Math.max(0,d-.2),.04); v.o.stop(t+d+.05); v.o.onended=function(){ for(const x of [v.o,v.lp,v.g,v.pn])try{ if(x)x.disconnect(); }catch(e){} }; }
      setTimeout(function(){ try{ b.disconnect(); }catch(e){} },(d+.3)*1000); }catch(e){}
  };
  const cran=function(k){
    if(!banque('drift.charge',{st:ST_CRAN[k],vol:k>=4?-2:-7+k}))souffle(S.ac.currentTime,.05,N.feuT*(.6+.15*k),'bandpass',1800+500*k,1800+500*k,3,.002);
    if(k>=4)souffle(S.ac.currentTime,.3,N.feuT*.8,'bandpass',5200,7400,2,.01); /* chauffé à fond : une étincelle */
  };

  D.sonImage=function(dt,e){
    try{
      S.images++;
      if(e){ S.chauffe=+e.chauffe||0; if(S.chauffe>S.chMax)S.chMax=S.chauffe; S.tenu=!!e.tenu; S.avant=!!e.avant; }
      if(!S.ouvert||(!MULTI.on&&!S.force))return; /* rien avant le 1er événement, rien après 'fin' */
      const avant=S.avant&&!S.parti, veut=S.cale||(avant&&(S.amb||S.chauffe>.004));
      if(!S.V){ if(!veut)return; if(!pret()){ reveil(); return; } voix(); }
      const V=S.V; if(!V||S.ac.currentTime<S.reprise)return;
      let f=F_RAL,fc=420,q=1,a=0,fl=6.5,pl=0,nf=600,nq=.8,ng=0;
      if(S.cale){ f=31; fc=520; a=N.cale; fl=8.5; pl=.92; nf=480; nq=.7; ng=N.fumee; } /* étouffé : grave, haché, dans la fumée */
      else if(avant){
        const r=borne(S.chauffe), amb=S.amb?N.ral:0, rup=r>=RUPTEUR;
        f=F_RAL*Math.pow(R_MAX,r); fc=560+2560*Math.pow(r,1.3); q=1+1.6*r;
        a=amb+(N.plein-amb)*Math.pow(r,.8);
        fl=rup?17:6.5+.6*S.feu+9*r; pl=rup?.6:.32-.2*Math.min(1,r*3);
        nf=600*Math.pow(6,r); nq=.8+9*r; ng=(S.amb?N.air*(1+.15*S.feu):0)+N.siffle*r*r;
        let k=0; while(k<4&&r>=SEUILS[k+1])k++;
        if(k>S.cran){ S.cran=k; if(S.tenu)cran(k); }
        else if(k<S.cran&&r<SEUILS[S.cran]-.08)S.cran=k;
      }
      vers(V,V.o.frequency,0,f*.5,.04); vers(V,V.lp.frequency,1,fc,.05); vers(V,V.lp.Q,2,q,.05); vers(V,V.amp.gain,3,a,.05);
      vers(V,V.lfo.frequency,4,fl,.05); vers(V,V.lfoG.gain,5,a*pl,.05); vers(V,V.bp.frequency,6,nf,.05); vers(V,V.bp.Q,7,nq,.05); vers(V,V.ng.gain,8,ng,.06);
      if(S.gB&&avant){ const d9=1-.42*borne(S.chauffe*1.6); if(Math.abs(d9-S.gD)>.04){ S.gD=d9; try{ S.gB.gain.setTargetAtTime(d9,S.ac.currentTime,.09); }catch(e){} } }
      /* plus rien à faire entendre depuis 0,6 s : la voix est rendue (elle se rebâtit à la prochaine chauffe) */
      if(veut)S.muet=0; else{ S.muet+=Math.min(.1,+dt||.016); if(S.muet>.6)tueVoix(.05); }
    }catch(e){}
  };

  /* ----- les drapeaux d'un événement : ils valent même si le son ne peut pas partir (contexte endormi, SON coupé) ----- */
  const etat=function(ev,x){
    S.ouvert=true;
    if(ev==='presentation'){ S.amb=true; S.parti=false; S.cale=false; S.feu=0; S.cran=0; S.reprise=0; }
    else if(ev==='feu'){ S.feu=Math.max(1,Math.min(5,x|0)); if(S.feu===1)S.parti=false; }
    else if(ev==='faux')S.cale=true;
    else if(ev==='go'){ S.parti=true; S.amb=false; S.goA=performance.now(); S.cale=x==='mauvais'; }
    else if(ev==='etourdiFin')S.cale=false;
  };
  const chauffeBanque=function(){
    const L=['ui.bip','drift.charge','nitro.sec','turbo.ultra','turbo.super','fig.explose','fig.toupie','fig.tonneau','fig.salto','pose.nette'];
    try{ if(typeof sonsChauffe==='function')sonsChauffe(L,true); else if(typeof window!=='undefined'&&window.CCSON&&window.CCSON.chauffe)window.CCSON.chauffe(L,true); }catch(e){}
  };
  const jouer=function(ev,x){
    const t=S.ac.currentTime+.004;
    if(ev==='presentation'){
      chauffeBanque();
      souffle(t,1.2,N.reveil,'lowpass',240,1300,.7,.55); ton(t+.5,'sine',74,36,.45,N.planC*1.2,.006,0);
      /* la grille : déjà démarrée au chargement, ou elle arrive ici (au ralenti, sans démarreur) ; puis ses coups de gaz jusqu'aux feux */
      if(!S.G){ S.ga=20261213; grille(); } S.pre=false; gJoue(t+.15,11,0);
    }else if(ev==='plan'){
      if(t-S.planA<.14&&t>=S.planA)return; S.planA=t; /* (l'horloge audio : le banc rend plus vite que le temps) */
      const h=(x|0)&1; souffle(t,.035,N.planT,'bandpass',h?2100:1700,h?2100:1700,2.2,.002); ton(t,'sine',h?92:80,42,.1,N.planC,.003,0);
    }else if(ev==='figure'){
      const k=x===1?1:x===2?2:0, id=['fig.toupie','fig.tonneau','fig.salto'][k];
      souffle(t,.24,N.pschitt,'bandpass',5200,1500,1.4,.004); /* la nitro dépensée */
      banque('fig.explose',{var:0,vol:-6});
      if(k===0){ banque(id,{t:.1,vol:-3}); banque(id,{t:.55,vol:-3,st:2,force:true}); souffle(t+.15,.8,N.pschitt*.6,'bandpass',900,1400,4,.2); } /* deux tours, les pneus qui frottent */
      else{ banque(id,{t:.18,vol:-3}); banque('pose.nette',{t:1.03,vol:-3}); ton(t+1.03,'sine',88,44,.12,N.planC,.003,0); } /* un tour en l'air, la retombée */
    }else if(ev==='feu'){
      const n=S.feu, st=ST_FEU[n];
      if(S.G){ gJoue(t+.02,n>=5?4:1.7,n); gRecul(t,.5,.17); }
      if(enBanque('ui.bip'))banque('ui.bip',{st:st,vol:n-1,force:true}); else bip(t,st,.13,N.bip*(1+.12*n));
      souffle(t,.03,N.feuT,'bandpass',2600,2600,2.5,.002);
      ton(t,'sine',88+7*n,44,.17,N.feuC*(.55+.11*n),.003,0);
      if(n>=4)ton(t+.13,'sine',82+7*n,44,.15,N.feuC*(.4+.08*n),.003,0);
    }else if(ev==='faux'){
      ton(t,'sawtooth',230,34,.6,N.faux,.006,900);
      ton(t+.02,'square',196,196,.17,N.rate,.004,1400); ton(t+.2,'square',138.6,138.6,.36,N.rate,.004,1100);
      souffle(t,.5,N.toux,'lowpass',1500,260,.8,.01);
      banque('nitro.sec',{vol:-3});
    }else if(ev==='go'){
      const q=(x==='parfait'||x==='bon'||x==='mauvais')?x:'normal';
      if(S.G){ const G=S.G; for(let i=0;i<G.length;i++){ const v=G[i]; gCoupe(v,t); gPose(v,t+.03+.06*i,.97,N.grille*1.5,.2); v.g.gain.setTargetAtTime(N.grille*.4,t+.45+.1*i,.3); } tueGrille(1.7); } /* la grille s'élance et s'éloigne */
      if(S.V&&q!=='mauvais'){ const V=S.V; V.amp.gain.setTargetAtTime(0,t,.025); V.lfoG.gain.setTargetAtTime(0,t,.025); V.ng.gain.setTargetAtTime(0,t,.025); tueVoix(.3); }
      souffle(t,.05,N.clac,'bandpass',3000,3000,2,.002);
      if(enBanque('ui.bip'))banque('ui.bip',{st:12,vol:q==='mauvais'?0:4,force:true});
      accord(t,12,.42,q==='mauvais'?N.go*.55:N.go);
      if(q==='parfait'){
        banque('fig.explose',{var:1,vol:-5}); banque('turbo.ultra',{t:.03,vol:-1});
        ton(t,'sine',170,34,.75,N.detone,.004,0); souffle(t,.22,N.detoneB,'lowpass',2600,300,.7,.003); souffle(t+.04,1.5,N.souffle,'bandpass',420,2600,.9,.25);
      }else if(q==='bon'){
        banque('turbo.super',{t:.03,vol:-2});
        ton(t,'sine',140,45,.4,N.detone*.45,.004,0); souffle(t+.03,.8,N.souffle*.6,'bandpass',500,2000,1,.15);
      }else if(q==='normal'){
        souffle(t+.02,.4,N.souffle*.4,'bandpass',600,1500,1.1,.1);
      }else{
        for(const d of [.06,.3,.6])souffle(t+d,.13,N.toux,'lowpass',900,300,.9,.008);
        banque('nitro.sec',{t:.06,vol:-4});
      }
    }else if(ev==='etourdiFin'){
      const V=S.V;
      if(V){ V.o.frequency.setTargetAtTime(F_RAL*.5*Math.pow(R_MAX,.62),t,.09); V.lp.frequency.setTargetAtTime(1900,t,.08); V.amp.gain.setTargetAtTime(N.vroum,t,.05);
        V.lfoG.gain.setTargetAtTime(0,t,.03); V.ng.gain.setTargetAtTime(0,t,.05); V.amp.gain.setTargetAtTime(0,t+.36,.08); tueVoix(.95); }
      souffle(t+.04,.5,N.reprise,'bandpass',500,2200,1.2,.08);
    }
  };
  /* tout s'éteint : la sortie en fondu, les sources arrêtées, les sons de la banque encore à venir ou en cours coupés, la matière rendue */
  const libere=function(){
    clearInterval(S.garde); S.garde=0; clearInterval(S.dbgI); S.dbgI=0; S.dbgE=null;
    const ac=S.ac, out=S.out;
    try{
      if(ac&&out){
        const t=ac.currentTime; out.gain.setTargetAtTime(0,t,.02);
        for(const s of S.vifs)try{ s.stop(t+.15); }catch(e){}
        if(S.V){ const V=S.V; S.V=null; try{ V.o.stop(t+.15); V.lfo.stop(t+.15); V.nz.stop(t+.15); }catch(e){} }
        if(S.G)tueGrille(.15);
        for(const h of S.poign)try{ if(h&&(h.fin>t||h.t0>t))h.stop(.02); }catch(e){}
        setTimeout(function(){ try{ out.disconnect(); }catch(e){} },500);
      }
    }catch(e){}
    S.vifs.length=0; S.poign.length=0; S.out=null; S.V=null; S.G=null; S.gB=null; S.gD=1; S.pre=false; S.bruit=null; S.onde=null; S.ondeG=null;
    S.ouvert=false; S.amb=false; S.cale=false; S.parti=false; S.feu=0; S.cran=0; S.force=false; S.reprise=0; S.muet=0; S.planA=-9;
  };

  D.son=function(ev,x){
    try{
      const n=performance.now(); if(!S.t0)S.t0=n;
      S.recus[ev]=(S.recus[ev]|0)+1; if(S.journal.length>=60)S.journal.shift(); S.journal.push(Math.round(n-S.t0)+' '+ev+(x!=null?' '+x:''));
      if(ev==='fin'){ libere(); return; }
      if(ev==='coupe'){ if(S.pre&&!D.actif)libere(); return; } /* le chargement est abandonné : la grille se tait */
      if(ev==='moteurs'){ /* dès le chargement : MULTI.on n'est pas encore vrai, la ligne de départ n'existe pas encore */
        S.pre=true; S.preA=n;
        if(!pret()){ reveil(); return; }
        S.derA=n; if(S.G)tueGrille(.05);
        gJoue(gDemarre(),45,-1);
        return;
      }
      if(!MULTI.on&&!S.force)return;
      etat(ev,x);
      if(!pret()){ if(ev==='presentation'||ev==='feu')reveil(); return; }
      S.derA=n;
      jouer(ev,x);
    }catch(e){}
  };

  if(typeof window!=='undefined')window.dbgDepartSon=function(ev,x){
    try{
      if(ev==='journal0'){ S.recus={}; S.journal.length=0; S.t0=0; S.images=0; S.chMax=0; return 'remis à zéro'; }
      if(ev==='chauffe'){
        S.force=true; S.ouvert=true; S.derA=performance.now(); const v=borne(+x||0);
        if(!S.dbgE)S.dbgE={chauffe:0,tenu:false,avant:true};
        S.dbgE.chauffe=v; S.dbgE.tenu=v>0;
        if(!S.dbgI&&!D.actif)S.dbgI=setInterval(function(){ try{ if(S.dbgE){ if(S.dbgE.chauffe>0)S.derA=performance.now(); D.sonImage(.033,S.dbgE); } }catch(e){} },33);
      }else if(ev!=null){
        if(ev!=='fin'){ S.force=true; S.derA=performance.now(); }
        D.son(ev,x);
      }
      const V=S.V, a=(typeof AC!=='undefined')?AC:null;
      return {multi:!!MULTI.on,actif:!!D.actif,force:S.force,son:effets(),contexte:a?a.state:'aucun',sortie:!!S.out,
        voix:!!V,grille:S.G?S.G.length:0,avantLigne:S.pre,retrait:+S.gD.toFixed(2),ambiance:S.amb,etouffe:S.cale,parti:S.parti,feu:S.feu,cran:S.cran,coups:S.vifs.length,banque:S.poign.length,
        chauffe:+S.chauffe.toFixed(3),chauffeMax:+S.chMax.toFixed(3),tenu:S.tenu,avant:S.avant,images:S.images,
        niveaux:V?{moteur:+V.c[3].toFixed(4),hache:+V.c[5].toFixed(4),sifflet:+V.c[8].toFixed(4),regimeHz:+(V.c[0]*2).toFixed(1),filtreHz:Math.round(V.c[1])}:null,
        recus:Object.assign({},S.recus),journal:S.journal.slice()};
    }catch(e){ return {erreur:String(e&&e.message||e)}; }
  };
})();
