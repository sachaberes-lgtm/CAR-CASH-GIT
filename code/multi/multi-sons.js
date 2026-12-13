/* ===== LE MULTIJOUEUR, LES SONS DE LA COURSE (2026-12-13, session SON — Sacha : « fusionne les sons et fais ça bien, mode sound designer pro, avec les
   bruits de collision et tout ») =====
   Tout ce que le mode SURVIVANT fait entendre APRÈS la ligne de départ (qui a son morceau : multi-depart-sons.js). Rien n'est modifié ailleurs : ce morceau
   s'accroche, comme multi-chocs.js, en enveloppant ce qui existe (MULTI.appel, MULTI.recu, MULTI.image, MULTI.arreter, MULTI.spectDebut, et dans MULTI.E :
   montre, jaugeJoue, spectPas). Chaque enveloppe appelle d'abord l'original, sous try : un son ne peut ni lever ni retarder le jeu.

     LES CHOCS (MULTI.appel('choc', MULTI.C.dernier))   trois genres, deux rôles, et la force (intensite 0..1) fait le volume et le grave :
         je COGNE (role 'frappe')      sec et devant : un coup mat, la tôle de l'autre qui claque ; en BÉLIER, le craquement et des bouts de tôle (banque) ;
         on me COGNE ('frappee')       sourd, dans le dos, plus long ; en BÉLIER (je suis éjecté) : la tôle qui encaisse (banque, pose.lourde) et mes pneus
                                       qui crissent — le cogneur et la victime n'entendent pas la même chose ;
         coup d'ÉPAULE ('cote')        portière contre portière (banque, garage.tole), du CÔTÉ du contact (panoramique).
     LE FROTTEMENT (MULTI.C._solide)   tant que ma caisse bute sur une autre (le mur de côté, le pare-chocs) : un raclement de tôle tenu, du côté de l'autre.
     L'ÉJECTION (elimine{ejecte})      la caisse frappée s'envole : un souffle, son sifflet qui tombe, le « boum » sous la route (banque) ; si c'est moi qui
                                       l'ai sortie, deux notes brèves le disent.
     LES AUTRES VOITURES               le moteur des 3 plus proches (2 sur un appareil allégé), chacun sa voix : plus fort et plus clair de près, à gauche ou à
                                       droite selon sa place à l'écran, un léger effet Doppler quand on se double, un sifflet quand il est à la nitro.
                                       Rien n'est alloué par image : trois voix fixes, données à la plus proche ; une voix muette 2 s est rendue.
     L'ÉLIMINATION                     d'un autre : s'il EXPLOSE (le couperet) une explosion au loin, s'il tombe un sifflet bref, puis le cran du compteur
                                       « en vie », qui monte d'un ton à chaque voiture en moins ; la mienne : la bannière qui s'abat (banque) et deux notes
                                       qui descendent (la mort elle-même garde les sons du solo). Le SPECTATEUR : un volet, puis on entend la voiture suivie.
     LE COUPERET                       seulement si je suis DERNIER : l'alarme du jeu (banque, alerte.dernier) aux 3 dernières secondes.
     LA FIN                            1er : la fanfare du record (banque) ; podium : le cha-ching ; sinon la bannière, bas. La FICHE DE CLASSE : la jauge
                                       s'égrène (ui.compte, qui monte ou descend), la prime tombe (argent.gros + la pluie de billets), la montée de classe
                                       (bannière + arpège), la descente (deux notes graves), le bouclier qui tient.
     LE PODIUM (2026-12-13, multi-podium.js, qui annonce ses étapes par MULTI.appel('podium',{etape,rang}) et ne sonne pas lui-même)
                                       'debut' : le sol gronde et monte ; 'bloc' 3, 2 : la pierre touche son sommet — un tambour grave de la banque
                                       (combo.frappe, un ton plus haut au 2e), le choc sourd, les éclats qui retombent, puis le grondement du bloc
                                       suivant qui monte ; 'bloc' 1 : le grand BOUM (combo.sceau) et l'éclair ; 'confettis' : le canon et une pluie de
                                       paillettes, à gauche et à droite ; 'large' : la caméra recule (un souffle) ; 'fin' : un volet, le classement s'ouvre.
                                       LA FANFARE DE FIN ne part plus à la fin de la course mais sur MON bloc (1er : le record ; 2e, 3e : le cha-ching) ;
                                       hors du podium, la bannière avec le titre du plan large ; podium passé d'un toucher avant : à l'ouverture du classement.
     LA NITRO BLOQUÉE                  un appui pendant MULTI.nitroBloque : la gâchette à vide du jeu (nitro.vide) et un coup sourd.
     LES ÉCRANS                        la recherche (un écho de radar, discret, toutes les 2,6 s), un joueur qui arrive (une note qui monte à chacun), le
                                       lancement (un volet et une montée), l'annulation, l'erreur. Les fruits de nitro gardent leur son du solo (ramassage).

   LE MIXAGE. Les sons synthétisés entrent dans MASTER (le bus du jeu : curseur EFFETS, compresseur, limiteur), ceux de la banque passent par sfx(). Les moteurs
   adverses ont leur propre gain (S.riv) qui RECULE une demi-seconde sous mon choc et sous mon élimination : ce qui m'arrive passe toujours devant.
   Rien n'est bâti tant qu'un son ne part pas ; tout est rendu quand la course s'arrête (MULTI.arreter) ou, hors course, après 6 s de silence. En solo
   (MULTI.on faux) rien ne tourne : MULTI.image n'appelle rien, et aucun événement n'arrive.
   La page d'écoute charge CE fichier tel quel : maquettes/survivant/son-course.html. Le banc : node outils/multi/son-course-mesure.cjs.
   window.dbgMultiSon() : l'état (voix, niveaux, événements reçus et leur heure, même son coupé) ; dbgMultiSon(nom,o) joue un son à la main :
   'choc' {genre,role,intensite,pan} · 'frotte' {k,pan} · 'ejecte' {pan,prox,parMoi} · 'elimine' {moi,cause,vivants,pan,prox} · 'spectateur' · 'suivant' ±1 ·
   'couperet' sec · 'fin' {rang} · 'jauge' {d,prime,saut,protege} · 'refus' · 'recherche' vrai/faux · 'joueur' n · 'lancement' · 'annule' · 'erreur' ·
   'podium' {etape:'debut'|'bloc'|'confettis'|'feu'|'couronne'|'medaille'|'large'|'saut'|'fin'|'monte', rang, n, heros, suivant} (à 'debut', rang = ma place et n = le nombre de voitures) ·
   les gains du podium : 'podium' {etape:'gains'|'compte'|'x2'|'encaisse'|'envol'|'piece'|'points'|'serie'|'classe'|'descente', ms, d, i, gros} ·
   'rival' {i,d,pan,v,nitro,vr} (une voix adverse tenue à la main) · 'stop' (tout éteindre) · 'journal0'. */
(function(){
  if(typeof MULTI==='undefined'||!MULTI||typeof MULTI.appel!=='function')return;
  /* LES NIVEAUX (gains à l'entrée de MASTER), réglés au banc contre la banque et les sons du départ */
  const N={rival:.07,rivalNitro:.03,pschitt:.04,frotte:.2,coup:.2,froisse:.2,tinte:.1,crisse:.09,ejecte:.13,sifflet:.06,ko:.07,chute:.065,
    verdict:.1,spect:.08,refus:.11,ping:.016,riser:.06,montee:.05,podMonte:.085};
  const NV=3,PORTEE=70;
  const S={ac:null,dest:null,out:null,riv:null,bus:null,bruit:null,onde:null,nz:null,V:[null,null,null],F:null,vifs:[],poign:[],garde:0,force:false,
    recus:{},journal:[],t0:0,derA:0,chocA:-9,frotOn:false,frotFin:0,nitA:false,refusA:0,coupSec:-1,elimA:0,nJ:0,rechI:0,rechK:0,imgA:0,images:0,
    pid:[null,null,null],pd:[0,0,0],pan:0,prox:0,k:0,err:0,errD:'',elimMoiA:-1e9,
    pod:{on:false,place:0,n:0,sonne:false},podM:null,podT:0,finRang:0,finN:0,finAttend:false,finT:0,finDeja:false};
  const borne=function(v){ return v<0?0:v>1?1:v; };
  /* une erreur d'ici ne remonte jamais dans le jeu : elle est comptée, et dbgMultiSon() la montre */
  const rate=function(e){ S.err++; S.errD=String(e&&e.message||e).slice(0,160); };
  const effets=function(){ try{ return typeof SND==='undefined'||!!SND.sfx; }catch(e){ return true; } };
  const cachee=function(){ try{ return typeof document!=='undefined'&&!!document.hidden; }catch(e){ return false; } };
  const allege=function(){ try{ return typeof ALLEGE!=='undefined'&&!!ALLEGE; }catch(e){ return false; } };
  const moiId=function(){ return (MULTI.moi&&MULTI.moi.id)||null; };
  const enVie=function(){ try{ return !!MULTI.on&&started&&!gameOver&&mode!=='boom'&&!MULTI._mortDite; }catch(e){ return false; } };
  /* ce qui est arrivé, même son coupé : c'est par là que le contrôle en jeu vérifie les événements */
  const note=function(ev,x){
    const n=performance.now(); if(!S.t0)S.t0=n;
    S.recus[ev]=(S.recus[ev]|0)+1; if(S.journal.length>=80)S.journal.shift(); S.journal.push(Math.round(n-S.t0)+' '+ev+(x!=null&&x!==''?' '+x:''));
  };

  /* ----- le contexte et la sortie du jeu ; rien n'est bâti tant qu'un son ne part pas ----- */
  const pret=function(){
    try{
      const a=(typeof AC!=='undefined')?AC:null, m=(typeof MASTER!=='undefined')?MASTER:null;
      if(!a||!m||!effets()||cachee())return false;
      if(typeof sfxOk==='function'?!sfxOk():a.state!=='running')return false;
      if(S.ac!==a||S.dest!==m){ if(S.out)libere(); S.ac=a; S.dest=m; }
      if(!S.out){ S.out=a.createGain(); S.out.gain.value=1; S.out.connect(m); S.riv=a.createGain(); S.riv.gain.value=1; S.riv.connect(S.out); garde(); }
      S.derA=performance.now();
      return true;
    }catch(e){ return false; }
  };
  const garde=function(){
    if(S.garde)return;
    S.garde=setInterval(function(){
      try{
        if(!S.out){ clearInterval(S.garde); S.garde=0; return; }
        const n=performance.now();
        if(!effets()){ libere(); return; }
        if(S.force){ if(n-S.derA>30000)libere(); return; } /* un essai à la main oublié s'éteint seul */
        if(!MULTI.on){ if(aDesVoix())taire(.1); if(!S.rechI&&n-S.derA>6000)libere(); }
      }catch(e){}
    },1000);
  };

  /* ----- les matières : un tampon de bruit (toujours le même : le banc rend deux fois la même chose), l'onde des moteurs adverses, les sorties gauche / droite ----- */
  const bruitBuf=function(){
    if(S.bruit)return S.bruit;
    const ac=S.ac, n=Math.floor(ac.sampleRate*1.5), b=ac.createBuffer(1,n,ac.sampleRate), d=b.getChannelData(0); let a=2718281;
    for(let i=0;i<n;i++){ a=(Math.imul(a,1664525)+1013904223)|0; d[i]=(a>>>8)/8388608-1; }
    return (S.bruit=b);
  };
  /* un moteur « d'en face » : plus sombre que le mien (moins d'harmoniques), pour ne pas le masquer */
  const onde=function(){
    if(S.onde)return S.onde;
    const n=25, re=new Float32Array(n), im=new Float32Array(n);
    for(let k=1;k<n;k++)im[k]=(k&1)?.3/k:1.6/k;
    return (S.onde=S.ac.createPeriodicWave(re,im));
  };
  /* le bruit en boucle, partagé par les sifflets de nitro et le frottement : une seule source */
  const nz=function(){
    if(S.nz)return S.nz;
    const s=S.ac.createBufferSource(); s.buffer=bruitBuf(); s.loop=true; s.start(); return (S.nz=s);
  };
  /* quatre sorties panoramiques fixes (bâties au 1er son de côté) : un coup part dans la plus proche de sa place, sans rien bâtir par coup */
  const bus=function(pan){
    if(!(pan>.15||pan<-.15)||!S.ac.createStereoPanner)return S.out;
    if(!S.bus){ S.bus=[]; for(const v of [-.8,-.42,.42,.8]){ const p=S.ac.createStereoPanner(); p.pan.value=v; p.connect(S.out); S.bus.push(p); } }
    return S.bus[pan<-.6?0:pan<0?1:pan<.6?2:3];
  };
  const suit=function(src,a,b){
    S.vifs.push(src);
    src.onended=function(){ const i=S.vifs.indexOf(src); if(i>=0)S.vifs.splice(i,1); try{ src.disconnect(); }catch(e){} if(a)try{ a.disconnect(); }catch(e){} if(b)try{ b.disconnect(); }catch(e){} };
  };
  /* une note : forme, f0 → f1 (Hz) sur dur secondes, attaque, puis elle s'éteint ; fc = un passe-bas (0 : sans) ; d = la sortie */
  const ton=function(t,forme,f0,f1,dur,vol,att,fc,d){
    if(S.vifs.length>30)return;
    const ac=S.ac, o=ac.createOscillator(), g=ac.createGain(); let lp=null;
    o.type=forme; o.frequency.setValueAtTime(f0,t); if(f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(1,f1),t+dur);
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol,t+(att||.004)); g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    if(fc){ lp=ac.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=fc; o.connect(lp); lp.connect(g); }else o.connect(g);
    g.connect(d||S.out); o.start(t); o.stop(t+dur+.02); suit(o,g,lp);
  };
  /* un souffle : le bruit dans un filtre (type, f0 → f1, Q), attaque puis extinction */
  const souffle=function(t,dur,vol,type,f0,f1,q,att,d){
    if(S.vifs.length>30)return;
    const ac=S.ac, s=ac.createBufferSource(), f=ac.createBiquadFilter(), g=ac.createGain();
    s.buffer=bruitBuf(); s.loop=true;
    f.type=type; f.Q.value=q||.7; f.frequency.setValueAtTime(f0,t); if(f1!==f0)f.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol,t+(att||.003)); g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    s.connect(f); f.connect(g); g.connect(d||S.out);
    S.k=(S.k+1)%11; s.start(t,S.k*.127); s.stop(t+dur+.02); suit(s,f,g);
  };
  /* la tôle qui tinte : deux partiels qui ne sont pas des harmoniques (f et f × 2,76), brefs */
  const tinte=function(t,f,dur,vol,d){ ton(t,'sine',f,f*.97,dur,vol,.002,0,d); ton(t,'sine',f*2.76,f*2.7,dur*.6,vol*.55,.002,0,d); };
  /* un son de la banque, par sfx() (le chef d'orchestre, le recul du mix, le bouton SON) ; rend sa poignée, ou null */
  const banque=function(id,o){
    try{
      if(typeof sfx!=='function')return null;
      const h=sfx(id,o); if(h){ if(S.poign.length>=24)S.poign.shift(); S.poign.push(h); } return h||null;
    }catch(e){ return null; }
  };
  const coupeBanque=function(){ try{ const t=S.ac?S.ac.currentTime:0; for(const h of S.poign)try{ if(h&&(h.fin>t||h.t0>t))h.stop(.03); }catch(e){} }catch(e){} S.poign.length=0; };
  /* les moteurs adverses reculent sous ce qui m'arrive : à `bas` tout de suite, de retour en `dur` secondes */
  const recul=function(bas,dur){ try{ if(!S.riv)return; const t=S.ac.currentTime, g=S.riv.gain; g.cancelScheduledValues(t); g.setTargetAtTime(bas,t,.012); g.setTargetAtTime(1,t+dur*.5,dur*.35); }catch(e){} };
  /* la place d'un point du monde pour l'oreille : S.pan (−1 gauche … +1 droite, sur l'axe droit de la caméra) et S.prox (1 tout près … 0 hors de portée) */
  const lieu=function(x,y,z,large){
    S.pan=0; S.prox=.35;
    try{
      const L=enVie()?carGroup.position:camera.position, m=camera.matrixWorld.elements, dx=x-L.x, dy=y-L.y, dz=z-L.z, d=Math.sqrt(dx*dx+dy*dy+dz*dz);
      const p=(dx*m[0]+dy*m[1]+dz*m[2])/((large||3)+d*.3); S.pan=(p<-1?-1:p>1?1:p)*.85;
      S.prox=d>=PORTEE?0:Math.min(1,(PORTEE-d)/20)/(1+(d/9)*(d/9));
    }catch(e){}
  };

  /* ----- LES MOTEURS ADVERSES : trois voix (onde → passe-bas → gain → panoramique), plus le sifflet de nitro (le bruit partagé → passe-bande → gain) ----- */
  const voixRival=function(i){
    if(S.V[i])return S.V[i];
    const ac=S.ac, o=ac.createOscillator(), lp=ac.createBiquadFilter(), g=ac.createGain(), p=ac.createStereoPanner?ac.createStereoPanner():ac.createGain();
    o.setPeriodicWave(onde()); o.frequency.value=30; lp.type='lowpass'; lp.frequency.value=500; lp.Q.value=.9; g.gain.value=0;
    o.connect(lp); lp.connect(g); g.connect(p); p.connect(S.riv); o.start();
    let bp=null, ng=null;
    if(!allege()){ bp=ac.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=2200; bp.Q.value=5; ng=ac.createGain(); ng.gain.value=0; nz().connect(bp); bp.connect(ng); ng.connect(p); }
    return (S.V[i]={o:o,lp:lp,g:g,p:p,bp:bp,ng:ng,id:null,det:1+(i-1)*.045,dA:0,vr:0,nit:false,neuf:false,muetA:0,c:[0,0,0,0,0,0]});
  };
  /* une cible sur un paramètre : seulement si elle a bougé (2 %, ou 0,03 en absolu), pour ne pas empiler d'automations à chaque image */
  const vers=function(V,p,i,v,tc){
    const a=V.c[i]; if(a===v)return; const e=v-a;
    if((e<0?-e:e)<(i===3?.03:Math.max(1e-5,(a<0?-a:a)*.02))&&v!==0)return;
    V.c[i]=v; p.setTargetAtTime(v,S.ac.currentTime,tc);
  };
  /* la voix V jouée à d mètres, à ce panoramique, pour une caisse à v m/s, nitro ou pas, qui se rapproche à vr m/s ; fort = 1, ou plus pour la voiture suivie */
  const regle=function(V,d,pan,v,nit,vr,fort){
    const prox=d>=PORTEE?0:Math.min(1,(PORTEE-d)/20)/(1+(d/9)*(d/9)), r=v>=120?1:v<=0?0:v/120;
    const dop=1+Math.max(-.08,Math.min(.08,vr/340*1.6));
    vers(V,V.o.frequency,0,22*Math.pow(3.4,r)*V.det*dop,.06);
    vers(V,V.lp.frequency,1,360+2500*prox*(.45+.55*r),.1);
    vers(V,V.g.gain,2,N.rival*prox*(.5+.5*r)*(nit?1.3:1)*fort,.09);
    if(V.p.pan)vers(V,V.p.pan,3,pan,.08);
    if(V.ng){ vers(V,V.ng.gain,4,nit?N.rivalNitro*prox*fort:0,.07); if(nit)vers(V,V.bp.frequency,5,1700+2300*r,.1); }
    if(nit&&!V.nit&&!V.neuf&&prox>.12&&S.vifs.length<20)souffle(S.ac.currentTime,.32,N.pschitt*prox,'bandpass',900,3600,1.2,.03,bus(pan)); /* il ouvre la nitro : un pschitt de son côté */
    V.nit=nit; V.neuf=false;
  };
  const muet=function(V){ if(V.c[2]!==0){ V.c[2]=0; V.g.gain.setTargetAtTime(0,S.ac.currentTime,.06); } if(V.ng&&V.c[4]!==0){ V.c[4]=0; V.ng.gain.setTargetAtTime(0,S.ac.currentTime,.05); } };
  const tue=function(i){
    const V=S.V[i]; if(!V)return; S.V[i]=null;
    try{ const t=S.ac.currentTime; V.g.gain.setTargetAtTime(0,t,.03); if(V.ng)V.ng.gain.setTargetAtTime(0,t,.03); V.o.stop(t+.2);
      const nz9=S.nz; /* (2026-12-13, optimisation multi mobile) la source de bruit partagée garde sinon une sortie morte vers chaque voix rendue */
      V.o.onended=function(){ try{ V.o.disconnect(); V.lp.disconnect(); V.g.disconnect(); V.p.disconnect(); if(V.bp){ try{ if(nz9)nz9.disconnect(V.bp); }catch(e){} V.bp.disconnect(); V.ng.disconnect(); } }catch(e){} }; }catch(e){}
  };
  const aDesVoix=function(){ return !!(S.V[0]||S.V[1]||S.V[2]||S.F); };

  /* ----- LE FROTTEMENT : le bruit partagé dans deux résonances de tôle, haché à 43 Hz (le grain du raclement), sur son propre panoramique ----- */
  const frotte=function(k,pan){
    if(!(k>0)){ const F=S.F; if(F&&F.k!==0){ F.k=0; F.g.gain.setTargetAtTime(0,S.ac.currentTime,.05); } return; }
    let F=S.F;
    if(!F){
      const ac=S.ac, b1=ac.createBiquadFilter(), b2=ac.createBiquadFilter(), g=ac.createGain(), lfo=ac.createOscillator(), lg=ac.createGain(), p=ac.createStereoPanner?ac.createStereoPanner():ac.createGain();
      b1.type='bandpass'; b1.frequency.value=950; b1.Q.value=3.5; b2.type='bandpass'; b2.frequency.value=2700; b2.Q.value=6; g.gain.value=0;
      lfo.type='square'; lfo.frequency.value=43; lg.gain.value=0; nz().connect(b1); nz().connect(b2); b1.connect(g); b2.connect(g); lfo.connect(lg); lg.connect(g.gain); g.connect(p); p.connect(S.out); lfo.start();
      F=S.F={b1:b1,b2:b2,g:g,lfo:lfo,lg:lg,p:p,k:0,pan:9};
    }
    const t=S.ac.currentTime;
    if(Math.abs(k-F.k)>.04){ F.k=k; F.g.gain.setTargetAtTime(N.frotte*k,t,.03); F.lg.gain.setTargetAtTime(N.frotte*k*.45,t,.03); F.b1.frequency.setTargetAtTime(700+700*k,t,.08); F.b2.frequency.setTargetAtTime(2000+1400*k,t,.08); }
    if(F.p.pan&&Math.abs(pan-F.pan)>.05){ F.pan=pan; F.p.pan.setTargetAtTime(pan,t,.06); }
  };
  const tueFrotte=function(){
    const F=S.F; if(!F)return; S.F=null; const nz9=S.nz;
    try{ const t=S.ac.currentTime; F.g.gain.setTargetAtTime(0,t,.03); F.lg.gain.setTargetAtTime(0,t,.03); F.lfo.stop(t+.2);
      F.lfo.onended=function(){ try{ if(nz9){ try{ nz9.disconnect(F.b1); }catch(e){} try{ nz9.disconnect(F.b2); }catch(e){} } F.lfo.disconnect(); F.lg.disconnect(); F.b1.disconnect(); F.b2.disconnect(); F.g.disconnect(); F.p.disconnect(); }catch(e){} }; }catch(e){}
  };
  /* tout ce qui est tenu se tait (la course s'arrête, la pause) : les voix sont rendues */
  const taire=function(){ for(let i=0;i<NV;i++)tue(i); tueFrotte(); S.frotOn=false; for(let i=0;i<NV;i++)S.pid[i]=null; };

  /* ----- LES CHOCS : o = {genre:'belier'|'arriere'|'epaule', role:'frappe'|'frappee'|'cote', intensite:0..1, pan} ----- */
  const choc=function(o){
    const I=borne(o&&o.intensite!=null?+o.intensite:.5), k=.45+.55*I, pan=(o&&+o.pan)||0, role=o&&o.role, bel=!!(o&&o.genre==='belier');
    const t=S.ac.currentTime+.004, d=bus(pan);
    S.chocA=S.ac.currentTime; recul(.3,.9);
    if(role==='frappee'){
      /* on me rentre dedans : sourd, dans le dos, plus long */
      ton(t,'sine',95,36,.3,N.coup*k,.004,0,S.out); souffle(t,.16,N.froisse*k*.8,'lowpass',900,300,.7,.002,S.out);
      if(bel){ /* le bélier, côté victime : la tôle qui encaisse, le grave sale, mes pneus qui ne mordent plus, des bouts qui tombent */
        banque('pose.lourde',{vol:0}); ton(t+.02,'sawtooth',70,28,.5,N.coup*.35,.01,240,S.out);
        souffle(t+.06,.55,N.crisse,'bandpass',2600,1100,5,.05,d); banque('debris.tole',{t:.24,vol:-2,pan:pan}); }
      else banque('pose.choc',{vol:-10+8*I});
    }else if(role==='frappe'){
      /* je cogne : sec, devant, la tôle de l'autre qui claque */
      ton(t,'sine',150,52,.16,N.coup*k*.8,.003,0,S.out); souffle(t,.09,N.froisse*k*2.2,'bandpass',1900,900,.9,.001,S.out); tinte(t,410,.16,N.tinte*k,S.out);
      if(bel){ ton(t,'square',220,60,.12,N.coup*.22,.002,900,S.out); souffle(t+.03,.4,N.froisse*.55,'bandpass',500,2400,1.1,.06,S.out); banque('pose.choc',{vol:-3}); banque('debris.tole',{t:.08,vol:3}); }
      else banque('garage.tole',{vol:3*I,st:-2});
    }else{
      /* le coup d'épaule : portière contre portière, du côté du contact */
      banque('garage.tole',{vol:2+4*I,pan:pan,st:-3*I}); tinte(t,520,.16,N.tinte*k*2.2,d);
      souffle(t,.13,N.froisse*k*1.7,'bandpass',2300,1300,1.4,.002,d); ton(t,'sine',120,60,.1,N.coup*k*.6,.003,0,d);
    }
  };
  /* l'éjection d'une caisse : elle s'envole (souffle), siffle en tombant, et le boum arrive d'en dessous ; parMoi : deux notes brèves, c'est moi qui l'ai sortie */
  const ejecte=function(pan,prox,parMoi){
    const t=S.ac.currentTime+.004, d=bus(pan), p=Math.max(.25,prox);
    souffle(t,.7,N.ejecte*p,'bandpass',700,2600,1.3,.12,d); ton(t+.1,'sine',620,170,.95,N.sifflet*p,.06,0,d);
    banque('rival.boum',{t:1.05,vol:-8+8*p,pan:pan});
    if(parMoi){ ton(t+.1,'triangle',659,659,.09,N.ko,.004,0,S.out); ton(t+.19,'triangle',988,988,.2,N.ko,.004,0,S.out); }
  };
  /* un autre est éliminé : ce qui lui arrive (de son côté s'il est en vue), puis le cran du compteur « en vie » */
  const elimAutre=function(cause,vivants,pan,prox,deja){
    const n=S.ac.currentTime, off=Math.max(0,S.elimA-n); S.elimA=Math.max(n,S.elimA)+.15; /* plusieurs d'un coup : l'un après l'autre (à l'horloge du son) */
    const t=n+.004+off, d=bus(pan), p=Math.max(.2,prox);
    if(cause==='couperet'){ banque('explosion.loin',{t:off,vol:-9+9*p,pan:pan}); souffle(t,.25,N.chute*p,'lowpass',1400,200,.7,.004,d); }
    else if(!deja)ton(t,'sine',880,300,.38,N.chute*p,.02,0,d);
    const v=vivants|0; if(v>0){ banque('ui.compte',{t:off+.14,st:Math.max(0,Math.min(12,(8-v)*2)),vol:6}); if(v===2)banque('ui.compte',{t:off+.26,st:12,vol:6}); } /* plus que deux : le duel */
  };
  /* je suis éliminé : la bannière du verdict s'abat, deux notes descendent ; les moteurs des autres reculent */
  const elimMoi=function(rang){
    const t=S.ac.currentTime+.25; recul(.2,2.4);
    banque('ui.banniere',{t:.25,vol:2.5});
    ton(t,'triangle',392,392,.22,N.verdict*1.15,.006,1800,S.out); ton(t+.2,'triangle',(rang|0)>0&&(rang|0)<=3?349.2:311.1,294,.5,N.verdict,.006,1500,S.out);
  };
  const spectateur=function(){ const t=S.ac.currentTime+.004; banque('ui.volet',{vol:5}); souffle(t,.9,N.spect,'bandpass',300,1500,.8,.3,S.out); recul(.4,1.2); };
  /* le couperet approche et je suis dernier : l'alarme du jeu, plus haute et plus forte à chaque seconde */
  const couperet=function(sec){ banque('alerte.dernier',{vol:2+(3-sec)*2,st:(3-sec)*2}); };
  /* la fin : ma place fait le son */
  /* la fanfare selon la place, comme le titre du podium : 1er la victoire ; 2e ou 3e SANS être dernier, le podium ; sinon la course est terminée */
  const finType=function(rang,n){ const r=rang|0; return r===1?'victoire':(r===2||r===3)&&(!(n>0)||r<n)?'podium':'termine'; };
  const fin=function(rang,delai,n){
    const d=Math.max(0,+delai||0), ty=finType(rang,n);
    if(ty==='victoire')banque('ui.record',{t:d,vol:4});
    else if(ty==='podium')banque('verdict.1',{t:d,vol:0});
    else banque('ui.banniere',{t:d,vol:-8});
  };

  /* ----- LE PODIUM (multi-podium.js l'annonce, étape par étape) ----- */
  /* la pierre qui monte : un grondement qui s'ouvre, tenu jusqu'au choc du bloc (qui le coupe) */
  const podMonteStop=function(tc){ const M=S.podM; S.podM=null; if(!M)return; try{ const t=S.ac.currentTime; M.g.gain.cancelScheduledValues(t); M.g.gain.setTargetAtTime(0,t,tc||.02); M.s.stop(t+.25); }catch(e){} };
  const podMonte=function(dur,fort){
    podMonteStop(.02); if(S.vifs.length>24)return;
    const ac=S.ac, t=ac.currentTime+.01, s=ac.createBufferSource(), f=ac.createBiquadFilter(), g=ac.createGain(), v=N.podMonte*(fort?1.35:1);
    s.buffer=bruitBuf(); s.loop=true; f.type='lowpass'; f.Q.value=1.3; f.frequency.setValueAtTime(80,t); f.frequency.exponentialRampToValueAtTime(fort?520:380,t+dur);
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+dur); g.gain.setTargetAtTime(0,t+dur,.09);
    s.connect(f); f.connect(g); g.connect(S.out); s.start(t,.3); s.stop(t+dur+.7); suit(s,f,g); S.podM={s:s,g:g};
    ton(t,'sine',36,fort?66:56,dur,v*.9,dur*.85,0,S.out);
  };
  /* un bloc touche son sommet : le tambour de la banque (dans le ton du jeu), le choc de la pierre, ses éclats, le sol qui tremble encore */
  const podBloc=function(rang,roi){
    const t=S.ac.currentTime+.004;
    podMonteStop(.015);
    if(roi){ banque('combo.sceau',{var:0,vol:-2}); ton(t,'sine',82,30,.55,N.coup*.65,.003,0,S.out); souffle(t,.5,N.froisse*.8,'lowpass',900,140,.7,.002,S.out);
      souffle(t,.16,N.froisse*.45,'highpass',3600,6500,.7,.002,S.out); } /* (l'éclair) */
    else{ const k2=rang===2?1.2:.9; banque('combo.frappe',{var:2,st:rang===2?4:0,vol:rang===2?2:-1}); ton(t,'sine',96,38,.32,N.coup*.7*k2,.003,0,S.out); souffle(t,.3,N.froisse*.65*k2,'lowpass',800,160,.7,.002,S.out); }
    for(let k=0;k<(roi?4:3);k++)souffle(t+.14+k*.085,.05,N.froisse*.4,'bandpass',1500+k*430,950,2,.001,bus(k&1?.42:-.42));
    souffle(t+.05,roi?1.3:.8,N.podMonte*.7,'lowpass',115,60,.7,.05,S.out);
  };
  /* le canon à confettis, puis les paillettes qui retombent : des notes hautes et brèves, à gauche et à droite */
  const POD_G=[2093,2637,3136,2349,3520,2794,4186,3136,2637,3951], POD_P=[-.8,.42,-.42,.8];
  const podConfettis=function(){
    const t=S.ac.currentTime+.01, n=allege()?6:10;
    souffle(t,.3,N.froisse*.45,'highpass',2500,7000,.7,.004,S.out);
    for(let k=0;k<n;k++)ton(t+.14+k*.11+(k%3)*.02,'sine',POD_G[k],POD_G[k]*.99,.17,N.tinte*.5*(1-k/(n*1.7)),.002,0,bus(POD_P[k&3]));
  };
  /* (2026-12-13 soir) LE PODIUM REFAIT (multi-podium.js : seulement quand je gagne, P.T = blocs à 0,8 / 2,2 / 4,2 s, plan large à 7,4 s, fin à 10 s) : l'écart jusqu'au
     bloc suivant est lu dans son rythme. Les trois premiers passent sous la fanfare de la victoire, à mi-voix.
     (2026-12-13 nuit, UNE CÉRÉMONIE PAR PLACE) le podium dit lui-même l'écart jusqu'à la marche suivante ('bloc' {suivant, suivantHeros}) : MA marche sort toujours
     en dernier, quelle que soit ma place ; podEcart ne sert plus qu'aux annonces sans `suivant` (le banc son-course-mesure). Les FEUX D'ARTIFICE ne sont plus écrits
     d'avance : chaque gerbe tirée est annoncée ('feu' {x}) et sonne à son heure, à sa place gauche-droite. */
  const podT=function(){ try{ const T=MULTI.PODIUM&&MULTI.PODIUM.T; if(T&&T.b1>T.b2&&T.b2>T.b3&&T.fin>T.b1)return T; }catch(e){} return {b3:.8,b2:2.2,b1:4.2,large:7.4,fin:10}; };
  const podEcart=function(r){ const T=podT(); return r===3?T.b2-T.b3:T.b1-T.b2; };
  const podFeu=function(x){ /* une gerbe : un « pof » sourd et lointain puis son crépitement */
    const t=S.ac.currentTime+.02, d=bus(Math.max(-.8,Math.min(.8,+x||0))), h=.85+Math.random()*.5;
    ton(t,'sine',150*h,52*h,.2,N.coup*.3,.004,0,d); souffle(t+.05,.5,N.froisse*.3,'highpass',2400*h,6500,.8,.01,d);
  };
  /* le scintillement d'un trophée : des notes hautes qui montent, une cloche douce dessous */
  const podScintille=function(notes,vol){
    const t=S.ac.currentTime+.01;
    notes.forEach(function(f,i){ ton(t+i*.07,'sine',f,f*.995,.32,N.tinte*vol*(1-i*.08),.002,0,bus(i&1?.35:-.35)); });
    ton(t,'triangle',523.3,523.3,.9,N.montee*.7*vol,.004,3000,S.out);
  };
  const podLarge=function(){ const t=S.ac.currentTime+.01; souffle(t,.9,N.spect,'bandpass',1700,260,.8,.3,S.out); };
  /* le podium se ferme (fini, ou passé d'un toucher) : ce qui sonnait encore s'efface en 60 ms, ce qui était prévu plus tard ne part pas */
  const coupeVifs=function(){ try{ if(!S.out||!S.vifs.length)return; const t=S.ac.currentTime, g=S.out.gain; g.cancelScheduledValues(t); g.setTargetAtTime(0,t,.012); for(const x of S.vifs)try{ x.stop(t+.07); }catch(e){} g.setTargetAtTime(1,t+.08,.01); }catch(e){} };
  const coupeAVenir=function(){ try{ const t=S.ac?S.ac.currentTime:0; for(const h of S.poign)try{ if(h&&h.t0>t+.02)h.stop(.005); }catch(e){} }catch(e){} };
  /* (2026-12-13 nuit) TES GAINS (multi-podium-gains.js) : un compteur qui monte (des crans de plus en plus hauts, au rythme du chiffre), l'argent qui tombe,
     le tampon « ×2 », les pièces qui volent dans la banque (une note chacune, de plus en plus haute), le rail des points, la montée de classe */
  const crans=function(ms,n,monte,vol){ for(let k=0;k<n;k++)banque('ui.compte',{t:k*(ms/n)/1000,st:monte?Math.min(12,k):Math.max(0,11-k),vol:vol}); };
  const gains=function(et,o){
    if(et==='gains')banque('ui.volet',{vol:-3});
    else if(et==='compte'){ const ms=Math.max(200,+o.ms||600); crans(ms,Math.max(5,Math.min(14,Math.round(ms/55))),true,2); }
    else if(et==='x2'){ banque('ui.tampon',{vol:3}); banque('combo.frappe',{var:2,st:7,vol:-3}); }
    else if(et==='encaisse'){ if(o.gros)banque('argent.gros',{vol:-3}); else banque('argent.palier',{vol:-5}); }
    else if(et==='envol')banque('pluie.billets',{vol:-8});
    else if(et==='piece')banque('piece.recolte',{st:Math.min(14,o.i|0),vol:-9});
    else if(et==='points'){ const d=+o.d||0,ms=Math.max(300,+o.ms||900); if(d)crans(ms,Math.max(3,Math.min(14,Math.round(Math.abs(d)/4)+3)),d>0,3); }
    else if(et==='serie')banque('ui.tampon',{vol:2,st:5});
    else if(et==='classe'){ banque('ui.banniere',{vol:0}); const t=S.ac.currentTime+.12; [523.3,659.3,784,1046.5].forEach(function(f,i){ ton(t+i*.09,'triangle',f,f,i===3?.55:.14,N.montee,.005,4200,S.out); });
      podScintille([2093,2637,3136,4186],1); }
    else if(et==='descente'){ const t=S.ac.currentTime+.05; ton(t,'triangle',261.6,261.6,.2,N.montee,.006,1400,S.out); ton(t+.2,'triangle',196,185,.5,N.montee,.006,1200,S.out); }
  };
  const ETAPES_GAINS={gains:1,compte:1,x2:1,encaisse:1,envol:1,piece:1,points:1,serie:1,classe:1,descente:1};
  const podium=function(o){
    const et=o&&o.etape, r=o?o.rang|0:0, Pd=S.pod;
    if(et!=='piece'&&et!=='compte')note('podium',(et||'')+(r?' '+r:'')); /* les crans et les pièces : trop nombreux pour le journal */
    if(et==='debut'){
      Pd.on=true; Pd.sonne=S.finDeja; S.finDeja=false; Pd.place=r||S.finRang||0; Pd.n=(o&&o.n|0)||(S.finAttend?S.finN:0); clearTimeout(S.podT); S.podT=0;
      if(pret()){ try{ if(aDesVoix())taire(); }catch(e){} podMonte(.75,false); banque('ui.volet',{vol:-2}); }
    }else if(et==='monte'){ if(pret())podMonte(r===1?1.1:.9,r===1); }
    else if(et==='bloc'){
      clearTimeout(S.podT); S.podT=0;
      /* la marche suivante sort plus tard : son grondement part 0,45 s (0,6 s pour la mienne) avant, et c'est son choc qui le coupe */
      const heros=o.heros!=null?!!o.heros:r===1, sv=o.suivant!=null?+o.suivant:(r>1?podEcart(r):0), svH=o.suivant!=null?!!o.suivantHeros:r===2;
      if(sv>0&&Pd.on){ S.podT=setTimeout(function(){ S.podT=0; try{ if(S.pod.on&&pret())podMonte(svH?1.1:.9,svH); }catch(e){ rate(e); } },Math.max(200,Math.round((sv-(svH?.6:.45))*1000))); }
      if(!pret())return;
      podBloc(r,heros);
      if(Pd.on&&!Pd.sonne&&r>0&&r===Pd.place&&finType(Pd.place,Pd.n)!=='termine'){ Pd.sonne=true; fin(Pd.place,.16,Pd.n); } /* MON bloc : ma fanfare */
    }else if(et==='confettis'){ if(pret())podConfettis(); }
    else if(et==='feu'){ if(Pd.on&&pret()&&!(allege()&&S.feuA&&performance.now()-S.feuA<1200)){ S.feuA=performance.now(); podFeu(o.x); } }
    else if(et==='couronne'){ if(pret()){ podScintille([1568,2093,2637,3136,4186],1); banque('ui.tampon',{vol:-6,st:7}); } }
    else if(et==='medaille'){ if(pret()){ podScintille(r===2?[1760,2349,2960]:[1397,1865,2349],.8); banque('ui.tampon',{vol:-5}); } }
    else if(et==='large'){
      if(!pret())return;
      podLarge();
      if(Pd.on&&!Pd.sonne){ Pd.sonne=true; fin(Pd.place,1,Pd.n); } /* hors du podium : la bannière, avec le titre (1 s après le début du plan large) */
    }else if(et==='saut'){ /* un toucher : la cérémonie passée (droit aux gains), ou le comptage posé d'un coup */
      clearTimeout(S.podT); S.podT=0;
      if(S.ac&&S.out){ podMonteStop(.03); coupeVifs(); coupeAVenir(); }
      if(!pret())return;
      if(o.gains){ banque('argent.gros',{vol:-2}); return; }
      if(Pd.on&&!Pd.sonne&&finType(Pd.place,Pd.n)!=='termine'){ Pd.sonne=true; fin(Pd.place,.05,Pd.n); } /* passé avant mon bloc : ma fanfare tout de suite */
    }else if(ETAPES_GAINS[et]){ if(Pd.on&&pret())gains(et,o||{}); }
    else if(et==='fin'){
      const du=(Pd.on||S.finAttend)&&!Pd.sonne, etait=Pd.on;
      clearTimeout(S.podT); S.podT=0; clearTimeout(S.finT); S.finT=0; Pd.on=false; S.finAttend=false;
      if(S.ac&&S.out){ podMonteStop(.03); coupeVifs(); coupeAVenir(); }
      if(!pret())return;
      if(etait)banque('ui.volet',{vol:0});
      if(du){ Pd.sonne=true; fin(Pd.place||S.finRang,0,Pd.n||S.finN); } /* podium passé avant mon bloc (ou pas bâti) : la fanfare avec le classement */
    }
  };
  /* LA FICHE DE CLASSE (MULTI.E.jaugeJoue) : la jauge s'égrène au rythme de son animation, puis ce qu'elle annonce */
  const jauge=function(d,calme){
    d=d||{}; const monte=(+d.d||0)>=0, s1=d.saut===1, sM=d.saut===-1;
    let fin9=.1;
    if(!calme){
      const ms=s1?800:sM?900:1200, n=Math.max(3,Math.min(14,Math.round(Math.abs(+d.d||0)/4)+3));
      for(let k=0;k<n;k++)banque('ui.compte',{t:.6+k*(ms/n)/1000,st:monte?k:11-k,vol:4});
      fin9=.6+ms/1000;
      if(s1){ for(let k=0;k<6;k++)banque('ui.compte',{t:fin9+1.5+k*.11,st:k*2,vol:4}); }
    }
    if(s1){ /* la montée de classe : la bannière, un arpège qui grimpe */
      banque('ui.banniere',{t:fin9,vol:0});
      try{ if(pret()){ const t=S.ac.currentTime+fin9+.12; [523.3,659.3,784,1046.5].forEach(function(f,i){ ton(t+i*.09,'triangle',f,f,i===3?.5:.14,N.montee,.005,4200,S.out); }); } }catch(e){}
      fin9+=calme?.5:2.2;
    }else if(sM){ try{ if(pret()){ const t=S.ac.currentTime+fin9+.05; ton(t,'triangle',261.6,261.6,.2,N.montee,.006,1400,S.out); ton(t+.2,'triangle',196,185,.5,N.montee,.006,1200,S.out); } }catch(e){} fin9+=.5; }
    else if(d.protege)banque('ui.valide',{t:fin9,vol:-2});
    if((+d.prime||0)>0){ banque('argent.gros',{t:fin9+.05,vol:0}); banque('pluie.billets',{t:fin9+.2,vol:-4}); }
  };
  const refus=function(){ banque('nitro.vide',{vol:2}); try{ if(pret())ton(S.ac.currentTime+.004,'sine',84,46,.16,N.refus,.004,0,S.out); }catch(e){} };
  /* les écrans : la recherche (un écho de radar), un joueur qui arrive, le lancement, l'annulation, l'erreur */
  const ping=function(){
    try{ if(!pret())return; const t=S.ac.currentTime+.01, d=bus((S.rechK++&1)?.5:-.5);
      ton(t,'sine',1318.5,1318.5,.5,N.ping,.004,0,S.out); ton(t+.24,'sine',1318.5,1318.5,.4,N.ping*.4,.004,0,d); }catch(e){}
  };
  const recherche=function(on){
    if(!on){ clearInterval(S.rechI); S.rechI=0; return; }
    if(S.rechI)return; ping(); S.rechI=setInterval(function(){ try{ if(MULTI.on||(MULTI.E&&MULTI.E.ouvert!=='muRecherche'&&!S.force)){ recherche(false); return; } ping(); }catch(e){} },2600);
  };
  const joueur=function(n){ banque('ui.nav',{st:Math.max(0,Math.min(12,((n|0)-1)*2)),vol:-2}); };
  const lancement=function(){ banque('ui.volet',{vol:2}); try{ if(pret()){ const t=S.ac.currentTime+.01; souffle(t,1.1,N.riser,'bandpass',300,3200,1.6,.7,S.out); ton(t,'sawtooth',110,330,1.05,N.riser*.5,.6,1600,S.out); } }catch(e){} };

  /* les sons de la banque dont la course se sert, décodés pendant que la piste se bâtit : un choc ne doit pas partir en retard à son 1er appel */
  const chauffeBanque=function(){
    const L=['pose.choc','pose.lourde','garage.tole','debris.tole','rival.boum','explosion.loin','ui.compte','ui.banniere','ui.volet','ui.fleche','alerte.dernier','nitro.vide','ui.record','verdict.1','argent.gros','pluie.billets','ui.valide','combo.frappe','combo.sceau','ui.tampon','piece.recolte','argent.palier'];
    try{ if(typeof sonsChauffe==='function')sonsChauffe(L); else if(typeof window!=='undefined'&&window.CCSON&&window.CCSON.chauffe)window.CCSON.chauffe(L,false); }catch(e){}
  };

  /* ----- CE QUE LE JEU DIT (MULTI.appel) : chaque événement est noté, puis sonne si le son est prêt ----- */
  const grilleCoupe=function(){ try{ if(MULTI.D&&typeof MULTI.D.son==='function')MULTI.D.son('coupe'); }catch(e){} };
  const evenement=function(n,a){
    if(n==='choc'){
      const o=a||{}; note('choc',(o.genre||'')+' '+(o.role||'')+' '+(o.intensite!=null?o.intensite:''));
      if(!pret())return;
      let pan=0; if(o.point){ lieu(o.point[0],o.point[1],o.point[2],2.2); pan=S.pan; }
      choc({genre:o.genre,role:o.role,intensite:o.intensite,pan:pan});
    }else if(n==='elimine'){
      const m=a||{}, moi=m.id!=null&&m.id===moiId();
      note(moi?'elimineMoi':'elimineAutre',(m.cause||'')+(m.vivants!=null?' '+m.vivants:''));
      tempo(moi);
      if(!pret())return;
      if(moi){ S.elimMoiA=performance.now(); elimMoi(m.rang); return; }
      const A=MULTI.autres&&MULTI.autres[m.id]; let pan=0, prox=.3;
      if(A&&A.aff){ lieu(A.aff[0],A.aff[1],A.aff[2],3); pan=S.pan; prox=S.prox; }
      elimAutre(m.cause,m.vivants,pan,prox,!!m.ejecte);
    }else if(n==='mort'){ tempo(true); note('mort',a||''); try{ if(S.riv)recul(.25,1.6); }catch(e){} }
    else if(n==='fin'){ tempo(true);
      let rang=0; try{ const moi=moiId(), c=a&&a.classement&&a.classement.find(function(x){ return x.id===moi; }); rang=c?c.rang|0:0; }catch(e){}
      const nC=a&&a.classement?a.classement.length:0;
      note('fin',rang); recherche(false);
      try{ if(S.ac)taire(); }catch(e){}
      let dl=0; try{ const E=MULTI.E; if(E&&E.verdictA)dl=Math.max(0,E.verdictA+1800-Date.now())/1000; }catch(e){}
      S.finRang=rang; S.finN=nC;
      /* (13/12, DEBUG MULTI 3) le 2e (course à 3 au moins) et le 3e (à 4 au moins) ont aussi leur podium, la version courte : la fanfare l'attend de même
         (avant : elle sonnait tout de suite, puis une 2e fois sur le bloc) */
      if(typeof MULTI.podiumPuis==='function'&&nC>=2&&(rang===1||(rang===2&&nC>=3)||(rang===3&&nC>=4))){
        /* (2026-12-13) LE PODIUM vient d'abord (après le verdict) : la fanfare l'attend — elle sonnera sur mon bloc. Le secours : si aucun podium ne s'est
           ouvert 2,5 s après le moment prévu (pas de WebGL…), elle part quand même. (2026-12-13 soir) Le podium ne se joue plus que QUAND JE GAGNE
           (multi-podium.js refait) : perdu, la fin sonne tout de suite avec le classement, comme avant le podium — elle n'attend plus 2,5 s un podium qui ne vient pas */
        S.finAttend=true; S.finDeja=false; S.pod.sonne=false; clearTimeout(S.finT);
        S.finT=setTimeout(function(){ S.finT=0; try{ if(S.finAttend&&!S.pod.on){ S.finAttend=false; S.finDeja=true; note('fin:secours'); if(pret())fin(S.finRang,0,S.finN); } }catch(e){ rate(e); } },dl*1000+2500);
        return;
      }
      if(!pret())return;
      if(rang>3&&performance.now()-S.elimMoiA<4000)return; /* je viens d'être éliminé : la bannière du verdict a déjà sonné, pas deux fois */
      fin(rang,dl,nC);
    }else if(n==='podium'){ podium(a||{}); }
    else if(n==='salle'){
      const m=a||{}, nb=m.joueurs?m.joueurs.length:0, att=m.phase==='attente';
      if(att&&S.nJ>0&&nb>S.nJ){ note('joueur',nb); if(pret())joueur(nb); }
      S.nJ=att?nb:0;
    }else if(n==='chargement'){ MULTI.sonSolo=false; tempo(true); note('lancement'); recherche(false); S.nJ=0; S.coupSec=-1; clearTimeout(S.finT); S.finT=0; S.finAttend=false; S.pod.on=false; chauffeBanque(); if(pret())lancement();
      try{ if(MULTI.D&&typeof MULTI.D.son==='function')MULTI.D.son('moteurs'); }catch(e){} } /* (2026-12-13) la grille démarre et chauffe pendant que la piste se bâtit (multi-depart-sons.js) */
    /* (13/12/2026, pistes SURVIVANT 7, 33, 35, 42, 45, 22) les retours des moments clés */
    else if(n==='place'){ note('place',a); if(pret()&&enVie())banque((a|0)>0?'flow.1':'flow.perdu',{vol:(a|0)>0?-5:-9}); }
    else if(n==='plusDernier'){ note('plusDernier'); if(pret())banque('ui.ok',{vol:-3}); try{ hap(12); }catch(e){} }
    else if(n==='duel'){ note('duel'); if(pret())banque('frenesie.entre',{vol:-4}); tempo(); }
    else if(n==='chanceMu'){ note('chanceMu'); if(pret())banque('triade.renait',{vol:-4}); }
    else if(n==='aspiration'){ note('aspiration'); if(pret())banque('plus.vite',{vol:-10}); }
    else if(n==='emote'){ note('emote',a&&a.k); if(pret())banque('ui.bip',{vol:-12}); }
    else if(n==='annule'){ note('annule'); recherche(false); S.nJ=0; grilleCoupe(); if(pret())banque('ui.retour',{vol:-3}); }
    else if(n==='erreur'||n==='perdu'){ tempo(true); /* (13/12, DEBUG MULTI 3) la partie continue en solo : la bande ne reste pas accélérée (×1,08) jusqu'à la mort */ if(n==='perdu')try{ MULTI.sonSolo=!!(started&&!gameOver); }catch(e){} /* (2026-12-13) « ta partie continue en solo » : l'écran de mort du solo reparle (multiCache, gameplay/frole-contrats.js) */ note('erreur',a||''); recherche(false); grilleCoupe(); if(pret())banque('ui.erreur',{vol:-2}); }
  };

  /* ===== LA MUSIQUE MONTE (13/12/2026, pistes SURVIVANT 35 : « tempo plus rapide à 4, encore à 2 ») =====
     La bande en cours accélère un peu (sans changer de hauteur) quand il reste 4 pilotes puis 2 ; rendue à 1 à ma mort, au départ suivant et à la fin.
     Jamais pendant une FRÉNÉSIE (elle a la main sur la vitesse de la bande). `?tempomu=0` coupe. */
  const TEMPO_ON=!/[?&]tempomu=0\b/.test(location.search);
  const tempo=function(raz){
    try{
      if(!TEMPO_ON||typeof musicElGet!=='function')return; if(typeof FRENM!=='undefined'&&FRENM.on)return;
      const el=musicElGet(); if(!el)return;
      let v=1; if(!raz&&MULTI.on&&enVie()){ const n=MULTI.E?MULTI.E.vivants|0:8; v=n<=2?1.08:n<=4?1.04:1; }
      if(Math.abs((el.playbackRate||1)-v)<.001)return;
      el.preservesPitch=true; el.webkitPreservesPitch=true; el.playbackRate=v; S.tempo=v;
    }catch(e){}
  };
  /* ----- À CHAQUE IMAGE D'UNE COURSE (MULTI.image) : la nitro refusée, le couperet, le frottement, les moteurs des plus proches ----- */
  const dernier=function(){
    let n=0; const moi=(MULTI._base||0)+(MULTI._sMax||0);
    for(const id in MULTI.autres){ const A=MULTI.autres[id]; if(!A.vivant||!A.tampon||!A.tampon.length)continue; n++; if(A.tampon[A.tampon.length-1].e[1]<moi)return false; }
    return n>0;
  };
  const image=function(){
    S.images++;
    const crs=MULTI.course, t=MULTI.heure(), n=t, dt=Math.min(.1,Math.max(.004,(t-S.imgA)/1000)), parti=!!(crs&&crs.t0>0&&t>=crs.t0), vie=enVie();
    S.imgA=t;
    /* la nitro refusée : le front montant de la touche pendant le blocage d'après faux départ */
    const veut=(typeof keys!=='undefined')&&!!(keys.ShiftLeft||keys.ShiftRight||keys.Space);
    if(veut&&!S.nitA&&MULTI.nitroBloque&&parti&&vie&&n-S.refusA>300){ S.refusA=n; note('refus'); if(pret())refus(); }
    S.nitA=veut;
    /* le couperet : seulement si je suis dernier — (13/12/2026, pistes SURVIVANT 28 : « alarme dès 10 s, comme la vignette rouge ») un tic discret de 10 à 4 s,
       puis l'alarme des 3 dernières secondes, chacune avec une vibration */
    const E=MULTI.E;
    if(vie&&parti&&E&&typeof E.coupS==='function'){
      const c=E.coupS(), sec=c==null||c>10.2?-1:Math.ceil(c);
      if(sec!==S.coupSec){ S.coupSec=sec; if(sec>=1&&sec<=10&&dernier()){ note('couperet',sec);
        if(sec<=3){ if(pret())couperet(sec); try{ hap(sec===1?[40,40,60]:35); }catch(e){} }
        else if(pret())banque(sec%2?'alerte.tac':'alerte.tic',{vol:-11+(10-sec)*.8}); } }
    }else S.coupSec=-1;
    if(!parti||(typeof paused!=='undefined'&&paused&&!MULTI._retenue)){ if(S.ac&&aDesVoix()){ for(let i=0;i<NV;i++)if(S.V[i])muet(S.V[i]); if(S.F)frotte(0,0); } return; }
    if(!pret())return;
    /* les plus proches, en vue et en vie */
    const L=vie?carGroup.position:camera.position, m=camera.matrixWorld.elements, rx=m[0], ry=m[1], rz=m[2], nv=allege()?2:NV;
    for(let k=0;k<NV;k++){ S.pid[k]=null; S.pd[k]=PORTEE*PORTEE; }
    for(const id in MULTI.autres){
      const A=MULTI.autres[id]; if(!A.vivant||!A.vu||!A.aff)continue;
      const dx=A.aff[0]-L.x, dy=A.aff[1]-L.y, dz=A.aff[2]-L.z; let d2=dx*dx+dy*dy+dz*dz;
      if(d2<PORTEE*PORTEE&&((S.V[0]&&S.V[0].id===id)||(S.V[1]&&S.V[1].id===id)||(S.V[2]&&S.V[2].id===id)))d2*=.7; /* celle qui a déjà une voix la garde à distance presque égale : pas de bascule d'une image à l'autre */
      for(let k=0;k<nv;k++)if(d2<S.pd[k]){ for(let j=nv-1;j>k;j--){ S.pd[j]=S.pd[j-1]; S.pid[j]=S.pid[j-1]; } S.pd[k]=d2; S.pid[k]=id; break; }
    }
    for(let i=0;i<NV;i++){ const V=S.V[i]; if(V&&V.id&&S.pid.indexOf(V.id)<0){ V.id=null; V.muetA=n; } }
    for(let k=0;k<nv;k++){
      const id=S.pid[k]; if(!id)continue; let a=-1, libre=-1;
      for(let i=0;i<NV;i++){ const V=S.V[i]; if(V&&V.id===id)a=i; else if(libre<0&&(!V||!V.id))libre=i; }
      if(a<0&&libre>=0){ const V=voixRival(libre); V.id=id; V.dA=0; V.vr=0; V.nit=false; V.neuf=true; }
    }
    const suivi=!vie&&MULTI.spect?MULTI.spect.id:null; let panProche=0, dProche=1e9;
    for(let i=0;i<NV;i++){
      const V=S.V[i]; if(!V)continue;
      const A=V.id?MULTI.autres[V.id]:null;
      if(!A||!A.aff){ if(V.id){ V.id=null; V.muetA=n; } muet(V); if(n-V.muetA>2000)tue(i); continue; }
      const dx=A.aff[0]-L.x, dy=A.aff[1]-L.y, dz=A.aff[2]-L.z, d=Math.sqrt(dx*dx+dy*dy+dz*dz);
      let pan=(dx*rx+dy*ry+dz*rz)/(3+d*.3); pan=(pan<-1?-1:pan>1?1:pan)*.85;
      const B=A.tampon, e=B&&B.length?B[B.length-1].e:null;
      if(V.dA>0){ let b=(V.dA-d)/dt; b=b<-60?-60:b>60?60:b; V.vr+=(b-V.vr)*Math.min(1,dt*5); } V.dA=d;
      regle(V,d,pan,e?+e[9]||0:0,!!(e&&e[11]>0),V.vr,V.id===suivi?1.7:1);
      if(d<dProche){ dProche=d; panProche=pan; }
    }
    /* le frottement : ma caisse bute sur une autre (MULTI.C._solide, daté à chaque image du contact) */
    const C=MULTI.C;
    if(vie&&C&&C.on&&C._solide&&t-C._solide<90){
      const v=(typeof vKmh==='function'?vKmh():0)/3.6, cote=panProche<-.08?-.7:panProche>.08?.7:0;
      if(!S.frotOn){ S.frotOn=true; note('frotte'); if(S.ac.currentTime-S.chocA>.25&&n-S.frotFin>400)banque('garage.tole',{vol:-10,pan:cote,st:-4}); } /* le 1er contact : un toc, s'il n'y a pas déjà eu le choc */
      frotte(Math.min(1,.35+v/90),cote);
    }else if(S.frotOn){ S.frotOn=false; S.frotFin=n; frotte(0,0); }
    else if(S.F&&n-S.frotFin>1500)tueFrotte(); /* (2026-12-13, optimisation multi mobile) muet depuis 1,5 s : le frottement (2 résonances, l'onde à 43 Hz, 3 gains) est rendu au lieu de tourner jusqu'à la fin de la course ; il se rebâtit au contact suivant, comme les voix */
  };

  /* tout s'éteint : la sortie en fondu, les voix et les sources arrêtées, les sons de la banque encore à venir coupés, la matière rendue */
  const libere=function(){
    clearInterval(S.garde); S.garde=0; clearInterval(S.rechI); S.rechI=0; clearTimeout(S.podT); S.podT=0; S.podM=null;
    const ac=S.ac, out=S.out, riv=S.riv, bs=S.bus, nzS=S.nz;
    try{
      if(ac&&out){
        const t=ac.currentTime; out.gain.setTargetAtTime(0,t,.02);
        taire();
        for(const s of S.vifs)try{ s.stop(t+.15); }catch(e){}
        coupeBanque();
        if(nzS)try{ nzS.stop(t+.25); }catch(e){}
        setTimeout(function(){ try{ out.disconnect(); if(riv)riv.disconnect(); if(bs)for(const p of bs)p.disconnect(); if(nzS)nzS.disconnect(); }catch(e){} },600);
      }
    }catch(e){}
    S.vifs.length=0; S.poign.length=0; S.out=null; S.riv=null; S.bus=null; S.nz=null; S.bruit=null; S.onde=null; S.V[0]=S.V[1]=S.V[2]=null; S.F=null;
    S.frotOn=false; S.force=false; S.coupSec=-1; S.elimA=0; S.chocA=-9;
  };

  /* ----- LES ACCROCHES : chacune appelle d'abord l'original ; rien n'est remplacé ----- */
  const appel0=MULTI.appel;
  MULTI.appel=function(n,a){ const r=appel0.apply(MULTI,arguments); try{ evenement(n,a); }catch(e){ rate(e); } return r; };
  if(typeof MULTI.recu==='function'){ const recu0=MULTI.recu;
    MULTI.recu=function(m){
      /* l'éjection se lit AVANT le cœur : la place montrée de la caisse frappée est encore là */
      try{ if(m&&m.t==='elimine'&&m.ejecte&&MULTI.C&&MULTI.C.on&&m.id!==moiId()){ const par=m.ejecte.par===moiId(); note('ejecte',par?'par moi':'');
        if(pret()){ const A=MULTI.autres&&MULTI.autres[m.id]; let pan=0, prox=.3; if(A&&A.aff){ lieu(A.aff[0],A.aff[1],A.aff[2],3); pan=S.pan; prox=S.prox; } ejecte(pan,prox,par); } } }catch(e){ rate(e); }
      return recu0.apply(MULTI,arguments);
    }; }
  if(typeof MULTI.image==='function'){ const image0=MULTI.image; MULTI.image=function(){ const r=image0.apply(MULTI,arguments); if(MULTI.on)try{ image(); }catch(e){ rate(e); } return r; }; }
  if(typeof MULTI.arreter==='function'){ const arreter0=MULTI.arreter; MULTI.arreter=function(){ try{ if(S.ac&&aDesVoix())taire(); }catch(e){ rate(e); } return arreter0.apply(MULTI,arguments); }; }
  if(typeof MULTI.spectDebut==='function'){ const sd0=MULTI.spectDebut; MULTI.spectDebut=function(){ const r=sd0.apply(MULTI,arguments); try{ note('spectateur'); if(pret())spectateur(); }catch(e){ rate(e); } return r; }; }
  const E0=MULTI.E;
  if(E0){
    if(typeof E0.montre==='function'){ const f0=E0.montre; E0.montre=function(id){ const av=E0.ouvert, r=f0.apply(E0,arguments);
      try{ if(id==='muRecherche'&&av!=='muRecherche'){ note('recherche'); recherche(true); } else if(id!=='muRecherche'&&S.rechI)recherche(false);
        if(av==='muFin'&&id!=='muFin')coupeBanque(); }catch(e){ rate(e); } return r; }; }
    if(typeof E0.jaugeJoue==='function'){ const f0=E0.jaugeJoue; E0.jaugeJoue=function(H,d,deja){ const r=f0.apply(E0,arguments);
      if(deja===true)return r; /* (13/12 nuit) la jauge posée à sa valeur après les gains du podium : elle a déjà sonné là-bas */
      try{ note('jauge',d?(d.saut===1?'montee':d.saut===-1?'descente':'')+(d.prime>0?' prime':''):'');
        if(pret())jauge(d,!!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)||document.documentElement.getAttribute('data-reduced-motion')==='1'); }catch(e){ rate(e); } return r; }; }
    if(typeof E0.spectPas==='function'){ const f0=E0.spectPas; E0.spectPas=function(s){ const r=f0.apply(E0,arguments); try{ note('suivant',s); if(pret())banque('ui.fleche',{vol:3,pan:s<0?-.4:.4}); }catch(e){ rate(e); } return r; }; }
  }

  if(typeof window!=='undefined')window.dbgMultiSon=function(ev,o){
    try{
      if(ev==='journal0'){ S.recus={}; S.journal.length=0; S.t0=0; S.images=0; return 'remis à zéro'; }
      if(ev==='stop'){ if(S.out)libere(); }
      else if(ev!=null){
        if(ev!=='rival')note('main:'+ev);
        if(pret()){
          S.force=true;
          if(ev==='choc')choc(o||{});
          else if(ev==='frotte'){ const k=o?+o.k||0:0; frotte(k,o?+o.pan||0:0); if(!(k>0))tueFrotte(); }
          else if(ev==='ejecte')ejecte(o?+o.pan||0:0,o&&o.prox!=null?+o.prox:.8,!!(o&&o.parMoi));
          else if(ev==='elimine'){ if(o&&o.moi)elimMoi(o.rang); else elimAutre(o&&o.cause,o&&o.vivants!=null?o.vivants:5,o?+o.pan||0:0,o&&o.prox!=null?+o.prox:.6,false); }
          else if(ev==='spectateur')spectateur();
          else if(ev==='suivant')banque('ui.fleche',{vol:3,pan:(+o||1)<0?-.4:.4});
          else if(ev==='couperet')couperet(Math.max(1,Math.min(3,o|0||3)));
          else if(ev==='fin')fin(o&&o.rang!=null?o.rang:1,0,o&&o.n);
          else if(ev==='podium')podium(o||{});
          else if(ev==='jauge')jauge(o||{d:18},false);
          else if(ev==='refus')refus();
          else if(ev==='recherche')recherche(o!==false&&o!==0);
          else if(ev==='joueur')joueur(o|0||2);
          else if(ev==='lancement')lancement();
          else if(ev==='annule')banque('ui.retour',{vol:-3});
          else if(ev==='erreur')banque('ui.erreur',{vol:-2});
          else if(ev==='rival'){ const i=Math.max(0,Math.min(NV-1,o&&o.i|0)), V=voixRival(i); V.id='main';
            if(o&&o.d!=null&&o.d<PORTEE)regle(V,+o.d,+o.pan||0,+o.v||0,!!o.nitro,+o.vr||0,+o.fort||1); else tue(i); }
        }
      }
      const a=(typeof AC!=='undefined')?AC:null;
      return {multi:!!MULTI.on,son:effets(),contexte:a?a.state:'aucun',sortie:!!S.out,force:S.force,
        rivaux:S.V.map(function(V){ return V?{id:V.id,hz:+(V.c[0]*2).toFixed(1),filtreHz:Math.round(V.c[1]),gain:+V.c[2].toFixed(4),pan:+V.c[3].toFixed(2),nitro:+V.c[4].toFixed(4)}:null; }),
        frotte:S.F?+S.F.k.toFixed(2):null,recherche:!!S.rechI,podium:{on:S.pod.on,place:S.pod.place,n:S.pod.n,sonne:S.pod.sonne,attend:S.finAttend,monte:!!S.podM},erreurs:S.err,erreur:S.errD,coups:S.vifs.length,banque:S.poign.length,images:S.images,recus:Object.assign({},S.recus),journal:S.journal.slice()};
    }catch(e){ return {erreur:String(e&&e.message||e)}; }
  };
})();
