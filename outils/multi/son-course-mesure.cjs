/* LE BANC DES SONS DE LA COURSE DU SURVIVANT (2026-12-13) : code/multi/multi-sons.js rendu HORS LIGNE (OfflineAudioContext : aucun son ne sort), dans un
   vrai Chrome sans écran (--mute-audio), avec le vrai lecteur (sfx.js) et la vraie banque (sons-banque.js), à travers une copie du bus du jeu (creux de
   l'oreille, compresseur, épaule, limiteur : graphe-audio.js). Le frère de son-depart-mesure.cjs. Un seul rendu : des repères (la banque, le GO parfait du
   départ), puis chaque son de la course par window.dbgMultiSon, une voiture qui me double image par image (60 i/s), le pire cas (trois moteurs tout près,
   le frottement à fond, un bélier reçu), et « stop ». On mesure pour chaque fenêtre : la durée, la crête avant et après le bus, le niveau (pondération K,
   fenêtre de 200 ms), et l'écart gauche − droite (le panoramique) ; puis on juge : pas d'exception, pas d'écrêtage, le silence après « stop », les côtés
   du bon côté, mes chocs au-dessus des moteurs adverses, la victime plus grave que le cogneur, le Doppler (plus aigu en approche qu'en éloignement).
   node outils/multi/son-course-mesure.cjs [--cdp=9800] [--port=9810] [--json=fichier]      Sort 0 si tout est dans les clous, 1 sinon.
   --page=1 : contrôle AUSSI la page d'écoute (maquettes/survivant/son-course.html) dans ce Chrome muet : de vrais clics, le niveau relevé à la sortie du
   morceau, aucune exception ; --page=seul : la page seulement ; --fichier=1 : la page ouverte comme d'un double-clic (file://). */
const {spawn,spawnSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path'),http=require('http');
const CHROME=process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const opt={};for(const a of process.argv.slice(2)){const m=/^--([a-zA-Z0-9]+)=(.*)$/.exec(a);if(m)opt[m[1]]=m[2];}
const CDP=+(opt.cdp||9800),PORT=+(opt.port||9810),RACINE=path.resolve(__dirname,'..','..');
const dort=ms=>new Promise(r=>setTimeout(r,ms));
const getJson=u=>new Promise((ok,ko)=>http.get(u,r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});}).on('error',ko));
const putJson=u=>new Promise((ok,ko)=>{const r=http.request(u,{method:'PUT'},r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});});r.on('error',ko);r.end();});

/* ----- ce qui tourne DANS la page ----- */
function DANS_LA_PAGE(){
  window.__banc=async function(){
    const attend=ms=>new Promise(r=>setTimeout(r,ms));
    for(let i=0;i<900;i++){const e=CCSON.etat();if(e.total>0&&e.decodes>=e.total)break;await attend(100);}
    const banque=CCSON.etat();
    const SR=48000,FIN=142,oac=new OfflineAudioContext(4,SR*FIN,SR);
    AC=oac;MASTER=oac.createGain();
    /* le bus du jeu (mix doux) */
    const epaule=function(g,kn){const n=4097,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1,a=Math.abs(x)*g;c[i]=(x<0?-1:1)*(a<=kn?a:kn+(1-kn)*Math.tanh((a-kn)/(1-kn)));}return c;};
    const BUSOUT=oac.createGain(),or9=oac.createBiquadFilter(),cmp=oac.createDynamicsCompressor(),lim=oac.createWaveShaper(),e9=oac.createGain(),lim2=oac.createDynamicsCompressor();
    or9.type='peaking';or9.frequency.value=3100;or9.Q.value=.8;or9.gain.value=-2.5;
    cmp.threshold.value=-18;cmp.knee.value=14;cmp.ratio.value=3;cmp.attack.value=.006;cmp.release.value=.2;lim.oversample='2x';lim.curve=epaule(1.57,.7);
    e9.gain.value=.937;lim2.threshold.value=-1;lim2.knee.value=0;lim2.ratio.value=20;lim2.attack.value=.001;lim2.release.value=.1;
    MASTER.connect(BUSOUT);BUSOUT.connect(or9);or9.connect(cmp);cmp.connect(lim);lim.connect(e9);e9.connect(lim2);
    /* 4 pistes : l'entrée du bus en mono, la sortie du bus en mono, l'entrée du bus à gauche et à droite (le panoramique) */
    const mono=function(){const g=oac.createGain();g.channelCount=1;g.channelCountMode='explicit';g.channelInterpretation='speakers';return g;};
    const st=oac.createGain();st.channelCount=2;st.channelCountMode='explicit';st.channelInterpretation='speakers';
    const pre=mono(),post=mono(),mer=oac.createChannelMerger(4),sp=oac.createChannelSplitter(2);
    MASTER.connect(pre);pre.connect(mer,0,0);lim2.connect(post);post.connect(mer,0,1);MASTER.connect(st);st.connect(sp);sp.connect(mer,0,2);sp.connect(mer,1,3);
    oac.destination.channelCount=4;oac.destination.channelCountMode='explicit';oac.destination.channelInterpretation='discrete';mer.connect(oac.destination);
    CCSON.init(oac,MASTER);
    const D=MULTI.D,E=[],FEN=[],SIL=[],PHOTOS=[],PASSES=[];
    const son=(t,nom,o)=>E.push({t:t,f:()=>window.dbgMultiSon(nom,o)}),bq=(t,id,o)=>E.push({t:t,f:()=>CCSON.play(id,o)}),dep=(t,nom,x)=>E.push({t:t,f:()=>D.son(nom,x)});
    const fen=(nom,a,b,quoi)=>FEN.push({nom:nom,a:a,b:b,quoi:quoi||''}),sil=(nom,a,b)=>SIL.push({nom:nom,a:a,b:b});
    const photo=(t,nom)=>E.push({t:t,f:()=>PHOTOS.push({nom:nom,t:t,e:window.dbgMultiSon()})});
    /* une voix adverse tenue image par image : la caisse va de x0 à x1 (m, le long de la route ; négatif = derrière moi), à `lat` m de côté, à v m/s */
    const passe=(i,a,b,x0,x1,lat,v,nitro)=>PASSES.push({i:i,a:a,b:b,x0:x0,x1:x1,lat:lat,v:v,nitro:!!nitro});
    /* ----- les repères : la banque, et le GO parfait du départ (le son le plus fort du mode jusqu'ici) ----- */
    bq(1,'ui.bip');fen('repère ui.bip',1,1.9,'repère');bq(2,'pose.choc',{vol:0});fen('repère pose.choc',2,2.9,'repère');bq(3,'turbo.ultra');fen('repère turbo.ultra',3,4.4,'repère');
    bq(4.5,'explosion',{var:0});fen('repère explosion (ma mort, solo)',4.5,7.4,'repère');
    dep(7.5,'go','parfait');fen('repère GO parfait (départ)',7.5,9.9,'repère');dep(10,'fin');
    /* ----- les chocs ----- */
    son(11,'choc',{genre:'epaule',role:'cote',intensite:.3,pan:-.7});fen('épaule léger, à gauche',11,11.9,'G');
    son(12,'choc',{genre:'epaule',role:'cote',intensite:1,pan:.7});fen('épaule fort, à droite',12,12.9,'D');
    son(13,'choc',{genre:'arriere',role:'frappe',intensite:.4,pan:0});fen('je cogne, léger',13,13.9);
    son(14,'choc',{genre:'arriere',role:'frappe',intensite:1,pan:0});fen('je cogne, fort',14,14.9);
    son(15,'choc',{genre:'belier',role:'frappe',intensite:.9,pan:0});fen('je cogne en bélier',15,16.4);
    son(16.5,'choc',{genre:'arriere',role:'frappee',intensite:.4,pan:0});fen('on me cogne, léger',16.5,17.4);
    son(17.5,'choc',{genre:'arriere',role:'frappee',intensite:1,pan:0});fen('on me cogne, fort',17.5,18.4);
    son(18.5,'choc',{genre:'belier',role:'frappee',intensite:1,pan:.5});fen('bélier reçu (je suis éjecté)',18.5,20.4);
    /* ----- le frottement ----- */
    son(20.5,'frotte',{k:.5,pan:-.7});fen('frottement moyen, à gauche',20.6,21.4,'G');son(21.5,'frotte',{k:1,pan:.7});fen('frottement fort, à droite',21.7,22.4,'D');
    son(22.5,'frotte',{k:0});sil('après le frottement',22.9,23.4);photo(23.2,'frottement rendu');
    /* ----- l'éjection ----- */
    son(23.5,'ejecte',{pan:.6,prox:.9,parMoi:true});fen('éjection tout près, à droite, par moi',23.5,25.9,'D');son(26,'ejecte',{pan:-.6,prox:.2});fen('éjection au loin, à gauche',26,28.4,'G');
    /* ----- l'élimination ----- */
    son(28.5,'elimine',{cause:'couperet',vivants:6,pan:.5,prox:.8});fen('un autre explose (couperet), 6 en vie',28.5,30.4);
    son(30.5,'elimine',{cause:'chute',vivants:3,pan:-.5,prox:.6});fen('un autre tombe, 3 en vie',30.5,31.4);
    son(31.5,'elimine',{cause:'chute',vivants:2,pan:0,prox:.6});fen('un autre tombe : plus que 2',31.5,32.4);
    son(32.5,'elimine',{cause:'chute',vivants:5});son(32.5,'elimine',{cause:'couperet',vivants:4});son(32.5,'elimine',{cause:'chute',vivants:3});fen('trois éliminés d un coup',32.5,34.4);
    son(34.5,'elimine',{moi:true,rang:5});fen('je suis éliminé',34.5,36.9);
    son(37,'spectateur');fen('spectateur',37,38.4);son(38.5,'suivant',1);fen('voiture suivante',38.5,39.2);
    son(39.5,'couperet',3);fen('couperet, 3 s',39.5,40.4);son(40.5,'couperet',2);fen('couperet, 2 s',40.5,41.4);son(41.5,'couperet',1);fen('couperet, 1 s',41.5,42.4);
    son(42.5,'refus');fen('nitro bloquée',42.5,43.4);
    /* ----- les moteurs adverses ----- */
    passe(0,44,50,-60,60,3,70,false);fen('une voiture me double : en approche',45.5,46.5,'D');fen('… au plus près',46.6,47.4,'D');fen('… qui s éloigne',47.6,48.6,'D');
    photo(46.2,'approche');photo(47.8,'éloignement');
    passe(1,50.5,52.5,6,6,-3,80,true);fen('une voiture à la nitro, à 6 m à gauche',50.9,52.4,'G');photo(51.5,'nitro à gauche');
    passe(0,53,56.5,4,4,3,90,false);passe(1,53,56.5,-5,-5,-3,90,true);passe(2,53,56.5,9,9,0,90,false);fen('trois moteurs tout près',53.6,54.9);photo(54.5,'trois moteurs');
    /* le pire cas : trois moteurs, le frottement à fond, un bélier reçu — et le recul des moteurs sous le choc */
    son(55,'frotte',{k:1,pan:.7});son(55.2,'choc',{genre:'belier',role:'frappee',intensite:1,pan:.5});fen('le pire cas (3 moteurs + frottement + bélier reçu)',55.2,56.4);photo(55.3,'recul');
    son(56.5,'frotte',{k:0});sil('moteurs et frottement rendus',57.2,57.9);photo(57.6,'voix rendues');
    /* ----- la fin et la fiche de classe ----- */
    son(58,'fin',{rang:1});fen('fin : victoire',58,62.4);son(62.5,'fin',{rang:2});fen('fin : podium',62.5,64.9);son(65,'fin',{rang:6});fen('fin : course terminée',65,66.9);
    son(67,'jauge',{d:18,prime:0,saut:0});fen('fiche de classe : la jauge monte',67,69.4);
    son(69.5,'jauge',{d:40,prime:5000,saut:1});fen('fiche de classe : montée + prime',69.5,77.9);
    son(78,'jauge',{d:-12,prime:0,saut:-1});fen('fiche de classe : descente',78,80.9);
    son(81,'jauge',{d:-8,prime:0,saut:0,protege:true});fen('fiche de classe : le bouclier tient',81,83.4);
    /* ----- les écrans ----- */
    son(83.5,'recherche',true);fen('recherche (un écho)',83.5,84.6);son(84.7,'recherche',false);
    son(85,'joueur',2);son(85.4,'joueur',5);son(85.8,'joueur',8);fen('des joueurs arrivent (2, 5, 8)',85,86.4);
    son(86.5,'lancement');fen('lancement',86.5,88.4);son(88.5,'annule');fen('annulé',88.5,89.4);son(89.5,'erreur');fen('erreur',89.5,90.4);
    /* ----- tout à la fois, puis « stop » ----- */
    passe(0,91,93.5,4,4,3,90,true);son(91.2,'frotte',{k:1,pan:-.7});son(91.6,'choc',{genre:'epaule',role:'cote',intensite:1,pan:-.7});
    son(92.5,'stop');fen('stop en plein son (le fondu)',92.5,92.75);sil('après stop',92.8,95.5);photo(93.2,'après stop');
    /* ----- LA VRAIE BOUCLE (MULTI.image, comme dans le jeu) : des caisses simulées autour de moi, le choix des trois voix, le frottement, la nitro refusée,
       le couperet, puis les événements du jeu par MULTI.appel et MULTI.recu avec leurs vraies charges ----- */
    const AU=MULTI.autres,car=(x,z,v,nit,dist)=>({vivant:true,vu:true,aff:[x,0,z],tampon:[{e:[0,dist,x,0,z,0,0,0,1,v,0,nit]}]});
    const B0=97;let boucle=false;
    E.push({t:B0,f:()=>{AU.a=car(3,-30,75,0,300);AU.b=car(-3,6,80,0,320);AU.c=car(0,25,60,0,400);AU.d=car(5,40,60,0,500);AU.e=car(0,200,60,0,900);MULTI.moi={id:'j1'};boucle=true;}});
    fen('la vraie boucle : trois voix',B0+1,B0+1.9);photo(B0+1.5,'boucle : trois voix');
    E.push({t:B0+1.5,f:()=>{AU.b.tampon[0].e[11]=2;}});photo(B0+1.9,'boucle : nitro');
    fen('la vraie boucle : frottement',B0+2.2,B0+2.9);photo(B0+2.6,'boucle : frottement');
    E.push({t:B0+3.5,f:()=>{MULTI.nitroBloque=true;keys.Space=true;}});E.push({t:B0+3.7,f:()=>{keys.Space=false;MULTI.nitroBloque=false;}});fen('la vraie boucle : nitro refusée',B0+3.5,B0+3.95);
    fen('la vraie boucle : couperet (je suis dernier)',B0+4,B0+6.9);
    E.push({t:B0+6,f:()=>{for(const k in AU)AU[k].vu=false;}});photo(B0+6.3,'boucle : plus personne en vue');photo(B0+8.4,'boucle : voix rendues');
    E.push({t:B0+7,f:()=>{AU.a.aff=[2,0,1];MULTI.appel('choc',{genre:'epaule',role:'cote',intensite:.6,point:[1,0,.5]});}});fen('événement : choc à droite (MULTI.appel)',B0+7,B0+7.4,'D');
    E.push({t:B0+7.5,f:()=>{AU.a.aff=[-4,0,6];MULTI.recu({t:'elimine',id:'a',ejecte:{par:'j1'},cause:'chute',vivants:3});MULTI.appel('elimine',{id:'a',ejecte:{par:'j1'},cause:'chute',vivants:3});}});fen('événement : éjection par moi + le compteur (MULTI.recu, MULTI.appel)',B0+7.5,B0+8.3);
    E.push({t:B0+8.5,f:()=>{MULTI.appel('elimine',{id:'j1',rang:3,cause:'chute',vivants:2});}});
    E.push({t:B0+9.3,f:()=>{MULTI.appel('fin',{classement:[{id:'b',rang:1},{id:'c',rang:2},{id:'j1',rang:3},{id:'d',rang:4}]});boucle=false;}});fen('événement : fin, podium (MULTI.appel)',B0+9.3,B0+10.2);
    son(B0+10.3,'stop');sil('après la vraie boucle',B0+10.6,B0+10.95);photo(B0+10.8,'après la boucle');
    /* ----- LE PODIUM (multi-podium.js) : ses annonces, aux instants où il les fait (blocs à 0,8 / 2,2 / 4,2 s, plan large à 7,4 s, fin à 10 s ; le podium ne se joue que quand je gagne), par
       MULTI.appel comme dans le jeu. Les grondements « du bloc suivant » partent d'une minuterie dans le jeu : ici on les déclenche à la main, à leur heure.
       1) je gagne ; 2) je suis 3e sur 3, dernier : pas de podium (le 2e et le 3e ont le leur depuis le 13/12, à 3 et à 4 au moins ; un 4e, lui, a déjà eu la bannière de son élimination), la fin sonne tout de suite ; 3) je gagne et je passe le podium d'un toucher avant mon bloc. ----- */
    const pod=(t,et,rg)=>E.push({t:t,f:()=>MULTI.appel('podium',{etape:et,rang:rg||0})}),mon=(t,rg)=>son(t,'podium',{etape:'monte',rang:rg});
    const cls=(moi,n)=>{const L=[];for(let k=1;k<=n;k++)L.push({id:k===moi?'j1':'p'+k,rang:k});return {classement:L};};
    const P0=109,P1=122.5,P2=132;
    E.push({t:P0,f:()=>{MULTI.podiumPuis=function(){};MULTI.moi={id:'j1'};MULTI.appel('fin',cls(1,6));}});sil('la fanfare de fin attend le podium',P0+.1,P0+.9);photo(P0+.5,'podium : la fanfare attend');
    pod(P0+1,'debut',1);fen('podium : le sol gronde',P0+1,P0+1.78);
    pod(P0+1.8,'bloc',3);fen('podium : le bloc du 3e',P0+1.8,P0+2.7);mon(P0+2.75,2);
    pod(P0+3.2,'bloc',2);fen('podium : le bloc du 2e',P0+3.2,P0+4.5);mon(P0+4.6,1);fen('podium : le grondement avant le 1er',P0+4.65,P0+5.18);
    pod(P0+5.2,'bloc',1);pod(P0+5.2,'confettis',1);fen('podium : le 1er, ma victoire, les confettis',P0+5.2,P0+6.6);fen('podium : après le choc du 1er, je gagne',P0+5.78,P0+6.6);photo(P0+5.35,'podium : ma fanfare');fen('podium : les feux d artifice (après la fanfare)',P0+7.75,P0+8.38);
    /* (2026-12-13, podium par place) les gerbes ne partent plus d'une minuterie des sons : le podium annonce chaque fusée qui éclate ('feu', x = son côté) */
    E.push({t:P0+7.76,f:()=>MULTI.appel('podium',{etape:'feu',x:-4})});E.push({t:P0+8.05,f:()=>MULTI.appel('podium',{etape:'feu',x:3})});
    pod(P0+8.4,'large');fen('podium : le plan large',P0+8.4,P0+10.6);
    pod(P0+11,'fin');fen('podium : le classement s ouvre',P0+11,P0+11.75);photo(P0+12,'podium : fini');sil('après le podium',P0+12,P0+12.45);
    E.push({t:P1,f:()=>{MULTI.appel('fin',cls(3,3));}});
    fen('fin sans podium, je suis 3e sur 3 : la bannière tout de suite',P1,P1+2);photo(P1+.5,'fin 3e sur 3 : rien n attend');sil('après la fin sans podium',P1+7,P1+8);
    E.push({t:P2,f:()=>{MULTI.appel('fin',cls(1,6));}});
    pod(P2+1,'debut',1);pod(P2+1.8,'bloc',3);pod(P2+2.3,'fin');fen('podium passé d un toucher : ma fanfare avec le classement',P2+2.3,P2+4.4);photo(P2+2.4,'podium : passé');
    sil('après le podium passé',P2+6,P2+6.9);son(P2+7,'stop');photo(P2+7.5,'podium : rendu');
    E.sort((a,b)=>a.t-b.t);
    let iE=0,coupsMax=0,erreurs=0,dernErr='';const DT=1/60,o9={i:0,d:0,pan:0,v:0,nitro:false,vr:0};
    const image=function(i){const t=i*DT;
      try{
        while(iE<E.length&&E[iE].t<=t+1e-6){E[iE].f();iE++;}
        if(boucle){ /* une image du jeu : l'heure de la course, la caisse « a » qui me double par la droite, le contact de 2 à 3 s, le couperet de 4 à 7 s */
          const u=t-B0;window.__h=1e6+t*1000;AU.a.aff[2]=-30+u*11.7;window.__coup=u>=4&&u<7?7-u:null;if(u>=2&&u<3)MULTI.C._solide=window.__h;
          MULTI.image();
        }
        if(t<92.5)for(const P of PASSES){
          if(t<P.a||t>P.b+DT*1.5)continue;
          if(t>P.b){o9.i=P.i;o9.d=999;window.dbgMultiSon('rival',o9);continue;}
          const u=(t-P.a)/(P.b-P.a),x=P.x0+(P.x1-P.x0)*u,vx=(P.x1-P.x0)/(P.b-P.a),d=Math.sqrt(x*x+P.lat*P.lat);
          let pan=P.lat/(3+d*.3);pan=Math.max(-1,Math.min(1,pan))*.85;
          o9.i=P.i;o9.d=d;o9.pan=pan;o9.v=P.v;o9.nitro=P.nitro;o9.vr=-x*vx/Math.max(.5,d);
          const s=window.dbgMultiSon('rival',o9);if(s.coups>coupsMax)coupsMax=s.coups;
        }
      }catch(x){erreurs++;dernErr=String(x&&x.message||x);}
    };
    const N_IM=Math.floor(FIN/DT);
    const pas=function(i){if(i>=N_IM)return;oac.suspend(i*DT).then(function(){image(i);pas(i+1);oac.resume();});};
    image(0);pas(1);
    const t0=performance.now(),buf=await oac.startRendering(),msRendu=Math.round(performance.now()-t0);
    const A=buf.getChannelData(0),B=buf.getChannelData(1),G=buf.getChannelData(2),Dr=buf.getChannelData(3);
    /* la pondération K (BS.1770, 48 kHz) */
    const K=new Float32Array(A.length);{let x1=0,x2=0,y1=0,y2=0,u1=0,u2=0,v1=0,v2=0;
      for(let i=0;i<A.length;i++){const x=A[i],y=1.53512485958697*x-2.69169618940638*x1+1.19839281085285*x2+1.69065929318241*y1-0.73248077421585*y2;x2=x1;x1=x;y2=y1;y1=y;
        const v=y-2*u1+u2+1.99004745483398*v1-0.99007225036621*v2;u2=u1;u1=y;v2=v1;v1=v;K[i]=v;}}
    const db=x=>x>0?20*Math.log10(x):-200,r1=x=>Math.round(x*10)/10;
    /* le centre de gravité du spectre (Hz) : ce qui est « grave » ou « clair », sur une fenêtre de 4096 échantillons au plus fort du son */
    const centre=function(i0,i1){let m=0,im=i0;for(let i=i0;i<i1;i+=64){const a=Math.abs(A[i]);if(a>m){m=a;im=i;}}const n=4096,d0=Math.max(i0,Math.min(i1-n,im-512));if(d0<0||d0+n>A.length||m<1e-4)return 0;
      let sp=0,sf=0;for(let f=40;f<=8000;f*=1.06){const w=2*Math.PI*f/SR,c=2*Math.cos(w);let s1=0,s2=0;for(let i=0;i<n;i++){const h=.5-.5*Math.cos(2*Math.PI*i/n),s0=A[d0+i]*h+c*s1-s2;s2=s1;s1=s0;}const p=s1*s1+s2*s2-c*s1*s2;sp+=p;sf+=p*f;}return sp>0?Math.round(sf/sp):0;};
    const mesure=function(a,b){const i0=Math.round(a*SR),i1=Math.min(A.length,Math.round(b*SR));let cA=0,cB=0,deb=-1,fin=-1,s2=0,saut=0,g2=0,d2=0;const seuil=.001;
      for(let i=i0;i<i1;i++){const x=Math.abs(A[i]),y=Math.abs(B[i]);if(x>cA)cA=x;if(y>cB)cB=y;if(x>seuil){if(deb<0)deb=i;fin=i;}s2+=K[i]*K[i];g2+=G[i]*G[i];d2+=Dr[i]*Dr[i];if(i>i0){const d=Math.abs(A[i]-A[i-1]);if(d>saut)saut=d;}}
      let lm=-200;const W=Math.round(.2*SR),H=Math.round(.05*SR);
      for(let j=i0;j+W<=i1;j+=H){let q=0;for(let i=j;i<j+W;i++)q+=K[i]*K[i];const l=-0.691+10*Math.log10(q/W+1e-20);if(l>lm)lm=l;}
      return {dureeS:deb<0?0:Math.round((fin-deb)/SR*100)/100,creteAvant:r1(db(cA)),creteApres:r1(db(cB)),lufs200:r1(lm),gd:g2>1e-12&&d2>1e-12?r1(10*Math.log10(g2/d2)):0,centreHz:centre(i0,i1),saut:saut};};
    return {banque:{decodes:banque.decodes,total:banque.total},msRendu:msRendu,erreurs:erreurs,dernErr:dernErr,coupsMax:coupsMax,images:N_IM,
      fenetres:FEN.map(f=>Object.assign({nom:f.nom,quoi:f.quoi},mesure(f.a,f.b))),silences:SIL.map(f=>Object.assign({nom:f.nom},mesure(f.a,f.b))),photos:PHOTOS,fin:window.dbgMultiSon()};
  };
}
const PAGE='<!doctype html><meta charset="utf-8"><title>banc : sons de la course</title>\n'+
  '<script>var MULTI={on:true,D:{actif:true},sur:{},autres:{},appel:function(n,a){var f=MULTI.sur[n];if(typeof f==="function")f(a);}},AC=null,MASTER=null,SND={sfx:true},SONV2=true;function sfxOk(){return true;}function sfx(id,o){return window.CCSON.play(id,o);}\n'+
  /* ce que la vraie boucle lit dans le jeu : ma caisse à l'origine, la caméra derrière (x = la droite, z = l'avant), l'heure et l'état de la course */
  'var started=true,gameOver=false,mode="drive",paused=false,keys={},carGroup={position:{x:0,y:0,z:0}},camera={position:{x:0,y:3,z:-8},matrixWorld:{elements:[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]}};function vKmh(){return 250;}\n'+
  'MULTI.image=function(){};MULTI.recu=function(){};MULTI.arreter=function(){};MULTI.heure=function(){return window.__h||0;};MULTI.course={t0:1};MULTI.C={on:true,_solide:0};MULTI.E={coupS:function(){return window.__coup;}};MULTI._base=0;MULTI._sMax=100;</script>\n'+
  '<script src="/VERSION%20PRINCIPALE/sons-banque.js"></script>\n<script src="/VERSION%20PRINCIPALE/sfx.js"></script>\n<script src="/code/multi/multi-depart-sons.js"></script>\n<script src="/code/multi/multi-sons.js"></script>\n'+
  '<script>('+DANS_LA_PAGE.toString()+')();</script>\n';
const TYPES={'.js':'text/javascript; charset=utf-8','.html':'text/html; charset=utf-8','.json':'application/json'};
const serveur=http.createServer(function(q,r){
  let u=decodeURIComponent(q.url.split('?')[0]);
  if(u==='/__banc.html'){r.writeHead(200,{'content-type':TYPES['.html']});r.end(PAGE);return;}
  const f=path.join(RACINE,u);if(f.indexOf(RACINE)!==0||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end('absent');return;}
  r.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream','cache-control':'no-store'});fs.createReadStream(f).pipe(r);});
let chrome=null;
function tueChrome(){if(!chrome)return;try{spawnSync('taskkill',['/F','/T','/PID',String(chrome.pid)],{stdio:'ignore'});}catch(e){}chrome=null;}
(async()=>{
  let code=1;
  await new Promise((ok,ko)=>{serveur.once('error',ko);serveur.listen(PORT,'127.0.0.1',ok);});
  try{
    const udd=path.join(os.tmpdir(),'cc-son-course-'+Date.now());fs.mkdirSync(udd,{recursive:true});
    chrome=spawn(CHROME,['--headless=new','--remote-debugging-port='+CDP,'--user-data-dir='+udd,'--no-first-run','--no-default-browser-check','--mute-audio','--autoplay-policy=no-user-gesture-required','--disable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding','about:blank'],{stdio:'ignore'});
    for(let i=0;;i++){try{await getJson('http://127.0.0.1:'+CDP+'/json/version');break;}catch(e){if(i>150)throw new Error('Chrome ne répond pas');await dort(200);}}
    const cible=await putJson('http://127.0.0.1:'+CDP+'/json/new?about:blank'),ws=new WebSocket(cible.webSocketDebuggerUrl);await new Promise((ok,ko)=>{ws.onopen=ok;ws.onerror=ko;});
    let n=0;const att={},fautes=[];
    ws.onmessage=m=>{const r=JSON.parse(m.data);if(r.id&&att[r.id]){const a=att[r.id];delete att[r.id];r.error?a.ko(new Error(JSON.stringify(r.error))):a.ok(r.result);}
      else if(r.method==='Runtime.exceptionThrown'){const d=r.params.exceptionDetails;fautes.push(String((d.exception&&d.exception.description)||d.text).split('\n').slice(0,2).join(' | ').slice(0,300));}};
    const call=(m,p)=>new Promise((ok,ko)=>{const id=++n;att[id]={ok,ko};ws.send(JSON.stringify({id,method:m,params:p||{}}));});
    await call('Page.enable');await call('Runtime.enable');
    let ok=true;const dit=(b,q,d)=>{if(!b)ok=false;console.log((b?'  OK   ':'  RATÉ ')+q+(d!=null&&d!==''?' — '+d:''));};
    if(opt.page!=='seul'){
    await call('Page.navigate',{url:'http://127.0.0.1:'+PORT+'/__banc.html?sons=tout'});
    for(let i=0;;i++){const r=await call('Runtime.evaluate',{expression:"typeof window.__banc==='function'&&typeof window.dbgMultiSon==='function'&&typeof window.dbgDepartSon==='function'&&!!window.CCSON",returnByValue:true});if(r.result.value)break;if(i>100)throw new Error('la page du banc ne se charge pas · '+fautes.join(' · '));await dort(200);}
    const r=await call('Runtime.evaluate',{expression:'window.__banc()',awaitPromise:true,returnByValue:true,timeout:600000});
    if(r.exceptionDetails)throw new Error('banc : '+String((r.exceptionDetails.exception&&r.exceptionDetails.exception.description)||r.exceptionDetails.text).slice(0,400));
    const R=r.result.value;if(opt.json)fs.writeFileSync(opt.json,JSON.stringify(R,null,1));
    const col=(s,w)=>{s=String(s);return s.length>=w?s:s+' '.repeat(w-s.length);};
    console.log('banque décodée : '+R.banque.decodes+'/'+R.banque.total+' · rendu de 142 s en '+R.msRendu+' ms · '+R.images+' images · erreurs levées : '+R.erreurs+(R.dernErr?' ('+R.dernErr+')':''));
    console.log(col('fenêtre',52)+col('durée',8)+col('crête',9)+col('crête bus',11)+col('K 200 ms',10)+col('G − D',8)+'centre');
    for(const f of R.fenetres)console.log(col(f.nom,52)+col(f.dureeS+' s',8)+col(f.creteAvant,9)+col(f.creteApres,11)+col(f.lufs200,10)+col(f.gd+' dB',8)+f.centreHz+' Hz');
    const F=nom=>R.fenetres.find(f=>f.nom.indexOf(nom)===0)||{lufs200:-200,centreHz:0,gd:0,creteAvant:-200};
    console.log('--- le jugement');
    dit(R.erreurs===0&&!fautes.length,'aucune exception',fautes.slice(0,2).join(' ‖ '));
    for(const f of R.silences)dit(f.creteAvant<-90,'silence : '+f.nom,f.creteAvant+' dBFS');
    const creteB=Math.max.apply(null,R.fenetres.map(f=>f.creteApres)),crete=Math.max.apply(null,R.fenetres.filter(f=>f.quoi!=='repère').map(f=>f.creteAvant));
    dit(creteB<-0.5,'pas d écrêtage : crête après le bus',creteB+' dBFS (avant le bus, mes sons : '+crete+')');
    for(const f of R.fenetres)if(f.quoi==='G'||f.quoi==='D')dit(f.quoi==='G'?f.gd>=3:f.gd<=-3,'le côté : '+f.nom,'gauche − droite = '+f.gd+' dB');
    const moteurs=F('trois moteurs').lufs200,un=F('… au plus près').lufs200;
    dit(F('épaule léger').lufs200>=un+3,'mon choc le plus léger passe au-dessus d un moteur adverse tout près','épaule léger '+F('épaule léger').lufs200+' · un moteur '+un);
    dit(F('je cogne, fort').lufs200>=moteurs+5&&F('on me cogne, fort').lufs200>=moteurs+5,'mes chocs forts passent 5 dB au-dessus de trois moteurs','je cogne '+F('je cogne, fort').lufs200+' · on me cogne '+F('on me cogne, fort').lufs200+' · trois moteurs '+moteurs);
    dit(F('je cogne, fort').lufs200>F('je cogne, léger').lufs200+2&&F('on me cogne, fort').lufs200>F('on me cogne, léger').lufs200+2&&F('épaule fort').lufs200>F('épaule léger').lufs200+2,'la force s entend (fort au moins 2 dB au-dessus de léger)');
    dit(F('on me cogne, fort').centreHz<F('je cogne, fort').centreHz*.8,'la victime est plus grave que le cogneur','centre : on me cogne '+F('on me cogne, fort').centreHz+' Hz · je cogne '+F('je cogne, fort').centreHz+' Hz');
    dit(F('bélier reçu').lufs200>=F('on me cogne, fort').lufs200&&F('bélier reçu').lufs200<=F('repère GO parfait').lufs200+3,'le bélier reçu est le choc le plus fort, sans dépasser le GO parfait de plus de 3 dB','bélier reçu '+F('bélier reçu').lufs200+' · GO parfait '+F('repère GO parfait').lufs200);
    dit(F('je suis éliminé').lufs200>=moteurs+5,'mon élimination passe au-dessus des moteurs','éliminé '+F('je suis éliminé').lufs200);
    const pA=R.photos.find(p=>p.nom==='approche'),pE=R.photos.find(p=>p.nom==='éloignement'),hz=p=>p&&p.e.rivaux[0]?p.e.rivaux[0].hz:0;
    dit(hz(pA)>hz(pE)*1.03,'le Doppler : plus aigu en approche qu en éloignement',hz(pA)+' Hz → '+hz(pE)+' Hz');
    dit(un>F('une voiture me double : en approche').lufs200+3,'un moteur est plus fort de près que de loin','au plus près '+un+' · en approche '+F('une voiture me double : en approche').lufs200);
    const pR=R.photos.find(p=>p.nom==='voix rendues'),pS=R.photos.find(p=>p.nom==='après stop'),p3=R.photos.find(p=>p.nom==='trois moteurs');
    dit(p3&&p3.e.rivaux.filter(Boolean).length===3,'trois voix au plus, toutes prises quand trois caisses sont là');
    dit(pR&&pR.e.rivaux.every(v=>!v)&&pR.e.frotte===null,'les voix et le frottement sont rendus quand plus rien ne les demande');
    dit(pS&&!pS.e.sortie&&pS.e.coups===0,'après stop : plus de sortie, plus rien de bâti');
    const ph=n=>R.photos.find(p=>p.nom===n),ids=p=>p?p.e.rivaux.filter(Boolean).map(v=>v.id).sort().join(' '):'';
    dit(ids(ph('boucle : trois voix'))==='a b c','la vraie boucle : les trois plus proches ont une voix (a, b, c ; pas d ni e)',ids(ph('boucle : trois voix')));
    dit(ph('boucle : nitro')&&ph('boucle : nitro').e.rivaux.some(v=>v&&v.id==='b'&&v.nitro>0),'la vraie boucle : la nitro d une adverse s entend');
    dit(ph('boucle : frottement')&&ph('boucle : frottement').e.frotte>0,'la vraie boucle : le frottement tient pendant le contact',ph('boucle : frottement')&&ph('boucle : frottement').e.frotte);
    dit(ph('boucle : voix rendues')&&ph('boucle : voix rendues').e.rivaux.every(v=>!v),'la vraie boucle : les voix sont rendues 2 s après que plus personne n est en vue');
    const rc=R.fin.recus;
    dit(rc.frotte>=1&&rc.refus>=1&&rc.couperet===3,'la vraie boucle : frottement, nitro refusée et les 3 coups du couperet sont vus','frotte '+rc.frotte+' · refus '+rc.refus+' · couperet '+rc.couperet);
    dit(rc.choc>=1&&rc.ejecte>=1&&rc.elimineAutre>=1&&rc.elimineMoi>=1&&rc.fin>=1,'les événements du jeu (MULTI.appel, MULTI.recu) sont vus','choc '+rc.choc+' · ejecte '+rc.ejecte+' · elimineAutre '+rc.elimineAutre+' · elimineMoi '+rc.elimineMoi+' · fin '+rc.fin);
    dit(R.fin.erreurs===0,'aucune erreur avalée par le morceau',R.fin.erreur);
    dit(ph('après la boucle')&&!ph('après la boucle').e.sortie,'après la vraie boucle : tout est rendu');
    /* le podium */
    const b3=F('podium : le bloc du 3e').lufs200,b2=F('podium : le bloc du 2e').lufs200,b1=F('podium : le 1er, ma victoire').lufs200;
    dit(ph('podium : la fanfare attend')&&ph('podium : la fanfare attend').e.podium.attend,'podium : à la fin de la course la fanfare ATTEND le podium (plus rien 9 s trop tôt)');
    dit(b3>-40&&b2>-40&&b1>=Math.max(b3,b2)+2,'podium : chaque bloc s entend, le 1er au moins 2 dB au-dessus des autres','3e '+b3+' · 2e '+b2+' · 1er (avec ma victoire) '+b1);
    dit(F('podium : le sol gronde').lufs200>-60&&F('podium : le grondement avant le 1er').lufs200>-60&&F('podium : le grondement avant le 1er').lufs200<b3,'podium : le grondement de la pierre qui monte s entend, sous les chocs','début '+F('podium : le sol gronde').lufs200+' · avant le 1er '+F('podium : le grondement avant le 1er').lufs200);
    const f1=F('podium : après le choc du 1er, je gagne').lufs200,fx=F('podium : les feux d artifice').lufs200;
    dit(ph('podium : ma fanfare')&&ph('podium : ma fanfare').e.podium.sonne&&f1>=-34,'podium : MA fanfare part sur MON bloc (0,58 s après le choc du 1er, la victoire sonne : au moins -34)',f1+'');
    dit(fx>-52&&fx<b3,'podium : les feux d artifice s entendent après la fanfare, sous les chocs des blocs','feux '+fx+' · bloc du 3e '+b3);
    dit(b1<=F('repère GO parfait').lufs200+3,'podium : la victoire ne dépasse pas le GO parfait de plus de 3 dB','victoire '+b1+' · GO parfait '+F('repère GO parfait').lufs200);
    dit(F('fin sans podium, je suis 3e sur 3').lufs200>-50&&ph('fin 3e sur 3 : rien n attend')&&!ph('fin 3e sur 3 : rien n attend').e.podium.attend,'je finis 3e sur 3 : pas de podium, la bannière de fin sonne TOUT DE SUITE (elle n attend plus 2,5 s un podium qui ne vient pas)',F('fin sans podium, je suis 3e sur 3').lufs200+'');
    dit(F('podium passé d un toucher').lufs200>-40&&ph('podium : passé')&&ph('podium : passé').e.podium.sonne&&!ph('podium : passé').e.podium.on,'podium passé d un toucher avant mon bloc : ma victoire part avec le classement',F('podium passé d un toucher').lufs200+'');
    dit(ph('podium : fini')&&!ph('podium : fini').e.podium.on&&!ph('podium : fini').e.podium.monte&&!ph('podium : fini').e.podium.attend,'podium : à la fin, plus rien d armé');
    dit(rc.podium>=12,'podium : toutes les étapes sont vues',rc.podium+' annonces');
    dit(ph('podium : rendu')&&!ph('podium : rendu').e.sortie,'après le podium : tout est rendu');
    console.log('--- coups simultanés au plus : '+R.coupsMax+' · reçus : '+JSON.stringify(R.fin.recus));
    for(const p of R.photos)console.log('  état à '+p.t+' s ('+p.nom+') : sortie '+p.e.sortie+' · coups '+p.e.coups+' · frottement '+p.e.frotte+' · rivaux '+JSON.stringify(p.e.rivaux));
    }
    if(opt.page){
      /* LA PAGE D'ÉCOUTE : de vrais clics, un analyseur posé sur MASTER (la sortie du morceau), relevé toutes les 100 ms */
      const ev=async x=>{const q=await call('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(q.exceptionDetails)throw new Error('page : '+String((q.exceptionDetails.exception&&q.exceptionDetails.exception.description)||q.exceptionDetails.text).slice(0,300));return q.result.value;};
      const clic=async sel=>{const pt=await ev("(function(){const b=document.querySelector("+JSON.stringify(sel)+");if(!b)return null;b.scrollIntoView({block:'center'});const r=b.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};})()");if(!pt)throw new Error('bouton absent : '+sel);
        await call('Input.dispatchMouseEvent',{type:'mouseMoved',x:pt.x,y:pt.y});await call('Input.dispatchMouseEvent',{type:'mousePressed',x:pt.x,y:pt.y,button:'left',clickCount:1});await dort(40);await call('Input.dispatchMouseEvent',{type:'mouseReleased',x:pt.x,y:pt.y,button:'left',clickCount:1});};
      fautes.length=0;
      await call('Emulation.setDeviceMetricsOverride',{width:1100,height:900,deviceScaleFactor:1,mobile:false});
      await call('Page.navigate',{url:opt.fichier?'file:///'+RACINE.replace(/\\/g,'/').replace(/ /g,'%20')+'/maquettes/survivant/son-course.html':'http://127.0.0.1:'+PORT+'/maquettes/survivant/son-course.html'});
      for(let i=0;;i++){if(await ev("typeof window.dbgMultiSon==='function'&&!!window.CCSON&&document.readyState==='complete'"))break;if(i>100)throw new Error('la page d écoute ne se charge pas');await dort(200);}
      await dort(1500);
      const alerte=await ev("getComputedStyle(document.getElementById('alerte')).display!=='none'?document.getElementById('alerte').textContent:''");
      console.log('--- LA PAGE D ÉCOUTE'+(alerte?' · ALERTE affichée : '+alerte:' · chargée sans alerte'));if(alerte)ok=false;
      const releve="window.__niv=[];window.__t0=performance.now();clearInterval(window.__iv);window.__iv=setInterval(function(){if(!window.AC||!window.MASTER)return;if(!window.__an){window.__an=AC.createAnalyser();__an.fftSize=4096;MASTER.connect(__an);window.__buf=new Float32Array(4096);}__an.getFloatTimeDomainData(__buf);let m=0;for(let i=0;i<__buf.length;i++){const a=Math.abs(__buf[i]);if(a>m)m=a;}__niv.push([Math.round((performance.now()-__t0)/100)/10,m>1e-6?Math.round(20*Math.log10(m)):-120]);},100);";
      const nb=await ev("document.querySelectorAll('button[data-s]').length");
      /* chaque bouton d'un son : un clic, 0,9 s, la crête relevée */
      const muets=[];await ev(releve+"0");
      for(let i=0;i<nb;i++){
        await ev("window.__niv.length=0;0");await clic('button.b'+i);await dort(900);
        const niv=await ev("window.__niv"),m=niv.length?Math.max.apply(null,niv.map(x=>x[1])):-120,nom=await ev("document.querySelector('button.b"+i+"').textContent.trim().slice(0,40)");
        if(m<-70)muets.push(nom+' ('+m+')');
      }
      dit(muets.length===0,nb+' boutons de son cliqués, chacun fait du son',muets.join(' · '));
      await clic('#stop');await dort(700);
      /* « UNE COURSE EN 30 SECONDES » */
      await ev("document.getElementById('journal').textContent='';window.__niv.length=0;window.__t0=performance.now();0");
      await clic('#course');await dort(33000);
      const j=await ev("document.getElementById('journal').textContent"),niv=await ev("window.__niv"),e=await ev("window.dbgMultiSon()");
      const tr=[];for(let t=0;t<33;t+=1){const L=niv.filter(x=>x[0]>=t&&x[0]<t+1).map(x=>x[1]);tr.push(L.length?Math.max.apply(null,L):null);}
      console.log('  UNE COURSE EN 30 SECONDES : crête par seconde (dBFS) : '+tr.join(' '));
      console.log('  les relevés les plus hauts (s, dBFS avant le bus) : '+niv.filter(x=>x[1]>-11).map(x=>x[0].toFixed(2)+' '+x[1]).join(' · '));
      dit(tr.filter(x=>x!=null&&x>-60).length>=22,'la course fait du son pendant au moins 22 des 33 secondes');
      dit(e.rivaux.every(v=>!v)&&e.frotte===null,'à la fin de la course : voix et frottement rendus',JSON.stringify(e.rivaux));
      dit(/fin/.test(j)&&/choc/.test(j)&&/elimine/.test(j),'le journal de la page montre les chocs, les éliminations et la fin');
      await clic('#stop');await dort(900);
      const fin=await ev("window.dbgMultiSon()"),nf=(await ev("window.__niv")).slice(-5).map(x=>x[1]);
      dit(!fin.sortie&&Math.max.apply(null,nf)<=-90,'TOUT ÉTEINDRE : plus de sortie, silence',nf.join(' '));
      await ev("clearInterval(window.__iv);0");
      dit(fautes.length===0,'aucune exception dans la page d écoute',fautes.slice(0,3).join(' ‖ '));
    }
    console.log(ok?'TOUT EST BON':'À REVOIR');code=ok?0:1;
  }catch(e){console.error('ÉCHEC : '+(e&&e.message||e));code=1;}
  finally{tueChrome();serveur.close();}
  process.exit(code);
})();
