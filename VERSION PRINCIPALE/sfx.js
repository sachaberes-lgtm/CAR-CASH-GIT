/* ================================================================================================
   CASH CAR — LE LECTEUR DE SONS (sfx.js, 2026-09-28)
   Sacha : « il faut que tout ce qui se passe à l'écran ait un son propre et unique, parfaitement
   maîtrisé et mixé, réellement addictif — niveau top 1 App Store ».

   ⚠ TROIS FICHIERS, TROIS RÔLES :
     · `atelier-son/recettes.js` — l'ATELIER : chaque son est une recette de synthèse (jamais chargée par le jeu) ;
     · `sons-banque.js` — la BANQUE : les sons rendus, mesurés, encodés (générée par `node atelier-son/cuire.js`) ;
     · `sfx.js` (ici) — le LECTEUR : décode la banque en tâche de fond, puis joue. Jouer un son = UNE source + UN gain.
   Le banc d'écoute `sons.html` charge exactement ces deux fichiers : on y entend les vrais sons du jeu, un par un.

   ⚠ LES QUATRE BUS (+ la salle) : chaque famille a son bus, donc son niveau et sa part de réverbe.
     ui  — l'interface : sec, court, présent
     rec — les RÉCOMPENSES (argent, figures, style) : brillant, dans la salle, dans la TONALITÉ
     fx  — les chocs et le danger : sec, grave, au premier plan
     amb — les ambiances ponctuelles : loin, large
   La SALLE est une réverbe à convolution (réponse impulsionnelle calculée ici : plaque brillante de 1,1 s).
   C'est elle qui fait « cher » : un son sec sonne jouet, un son qui vit dans une pièce sonne produit.
   Tous les bus sortent dans la destination donnée à `init` (le MASTER du jeu : le curseur EFFETS, le
   compresseur et la pause s'y appliquent sans rien changer).

   ⚠ TRIM : l'étalonnage sur l'ANCIEN mixage. Mesuré le 2026-09-28 : les sons d'avant sortaient de −42 LUFS
   (le clic d'interface, presque inaudible) à −15 (l'explosion), la pièce à −34, les carillons à −32 ; le bus
   du jeu (MASTER → compresseur à gain de rattrapage automatique → tanh) ajoute ~+10 dB aux petits signaux.
   Les fichiers sortent à −20 LUFS (fenêtre 200 ms) : TRIM les ramène à −30, et chaque fiche se règle autour
   (`db` : la pièce −4, l'explosion +13…).
   ================================================================================================ */
(function(G){
'use strict';
const S={ac:null,dest:null,bus:{},buf:{},off:{},voix:{},der:{},dern:{},ton:0,ok:false,grp:{},m:null,nDec:0,nTot:0,dec:false,
  att:{},use:{},enFile:{},tard:0,perdus:0,evinces:0,demande:null}; // (2026-11-05) LES SONS À LA DEMANDE : voir charge()
const TRIM=-10,FEN=.11,RECUL=-9;
const BUS={ // niveau du bus (dB) · part envoyée dans la SALLE
  ui: {db:-5, rev:.05}, // (−3 → −5 : le clic neuf sortait 9 dB au-dessus de l’ancien, quasi inaudible ; on garde la présence sans crier)
  rec:{db: 0, rev:.20},
  fx: {db:+1, rev:.07},
  amb:{db:-4, rev:.30}
};
/* LA DENSITÉ (2026-11-11, LA RÉGIE — Sacha : « quand tu ramasses des pièces, il y a trop de sons aigus, c'est mal géré ») : les récompenses (bus `rec` : pièces, fruits, billets,
   frôlés, maillons) arrivent par FILES — dix tintements par seconde, chacun réglé pour sonner seul, s'empilaient en un rideau d'aigus. Le bus `rec` passe désormais par un PLATEAU
   d'aigus (au-dessus de 3,2 kHz) : −2 dB au repos, et un compteur qui fuit (`n` : +1 par son, vidé en ~0,8 s) le creuse de 1,6 dB par son en cours, jusqu'à −11 dB ; il se rouvre
   en ~0,5 s dès que la file s'arrête. Les sons COURTS (< 1 s) de la file baissent aussi de 1,3 dB par son au-delà du 2e, jusqu'à −7 dB : la première pièce sonne entière, la
   dixième chuchote — la mélodie reste, le rideau s'en va. Les longues récompenses (fanfares, verdicts) ne baissent pas. `?densite=0` : comme avant. */
const POLY_TOUJOURS=/[?&]sans=[^&]*polycourse/.test(String((G.location&&G.location.search)||'')); /* (2026-11-13, son-solide) voir LA POLYPHONIE SOUS LA CHALEUR dans play */
const DENS={off:/[?&]densite=0\b/.test(String((G.location&&G.location.search)||'')),tau:.8,seuil:2,pas:1.3,max:7,base:-2,sh:1.6,shMax:9,n:0,t:0};
function dbL(x){return Math.pow(10,x/20);}
function hasard(a){a>>>=0;return function(){a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
/* LA SALLE : réponse impulsionnelle d'une plaque brillante (stéréo décorrélée, premières réflexions à 7-29 ms,
   queue de 1,1 s dont l'aigu meurt plus vite que le grave, comme dans l'air) */
function salleIR(ac){
  const sr=ac.sampleRate,T=1.25,n=Math.round(sr*T),b=ac.createBuffer(2,n,sr),R=hasard(1618),LN=6.907755;
  for(let c=0;c<2;c++){const d=b.getChannelData(c);let lp=0;
    for(let i=0;i<n;i++){const t=i/sr,dec=Math.exp(-LN*t/1.1),k=Math.min(.95,.25+t*1.4);
      lp+=(R()*2-1-lp)*(1-k);d[i]=lp*dec*(t<.004?t/.004:1);}
    for(const [ms,g] of [[7,.5],[13,.36],[19,.28],[29,.2]]){const i=Math.round(ms/1000*sr)+(c?37:0);if(i<n)d[i]+=g*(c?.9:1);}
  }
  return b;
}
/* ---- LE DÉCODAGE DE LA BANQUE, EN TÂCHE DE FOND ----
   Il commence DÈS LE CHARGEMENT de la page (`charge()`), avant le premier toucher : un OfflineAudioContext
   décode sans geste de l'utilisateur. Quatre fichiers à la fois au plus, les fiches `pre:1` (interface,
   pièce, pose) en tête — elles doivent être prêtes au premier appui. Les tampons restent à 32 kHz (un tiers
   de mémoire en moins) : le navigateur les rééchantillonne à la lecture. */
function b64ab(s){const bin=atob(s),n=bin.length,u=new Uint8Array(n);for(let i=0;i<n;i++)u[i]=bin.charCodeAt(i);return u.buffer;}
function charge(){
  if(S.dec)return;const B=G.CCSON_BANQUE;if(!B)return;S.dec=true;S.m=B.m;
  /* (débogage 2026-09-29) WebKit avant iOS 14.1 n'accepte que 44,1 à 96 kHz dans un OfflineAudioContext : à 32 kHz le constructeur levait,
     `ctx` restait nul, et l'ÉTALON (décodé seulement par ce chemin) ne l'était jamais — toutes les attaques retombaient sur la détection
     son par son. On essaie 32 kHz puis 44,1 kHz, et l'étalon passe désormais par la même file que le reste, quel que soit le contexte. */
  const OC=G.OfflineAudioContext||G.webkitOfflineAudioContext;let ctx=null;
  for(const r of [B.sr||32000,44100]){try{ctx=OC?new OC(1,1,r):null;}catch(e){ctx=null;}if(ctx)break;}
  /* (2026-10-24, allègement son mobile) VIEIL APPAREIL (palier 0 : iPhone 7 et avant, Android d'entrée de gamme) : les ambiances propres à une map (forêt, banquise, ailes) ne sont pas
     décodées (≈ 4 Mo de PCM en moins en mémoire) ; elles se taisent, comme tout son pas encore prêt. `?sonsplein=1` = tout décoder, comme avant. */
  const SKIP0=(function(){try{return document.documentElement.dataset.palier==='0'&&!/[?&]sonsplein=1/.test(location.search);}catch(e){return false;}})()?{foret:1,banquise:1,ailes:1}:null;
  const saute=function(k){return !!SKIP0&&k!=='__etalon'&&!!SKIP0[(B.m[k.split('#')[0]]||{}).fam];};
  const cles=Object.keys(B.d).filter(function(k){return k!=='__etalon'&&!saute(k);}).sort(function(a,b){const ia=a.split('#')[0],ib=b.split('#')[0];return ((B.m[ib]&&B.m[ib].pre)|0)-((B.m[ia]&&B.m[ia].pre)|0);});
  /* ===== LES SONS À LA DEMANDE (2026-11-05, Sacha, après le bilan « LA MÉMOIRE DE L'ORDI » : « Sons à la demande ») =====
     MESURÉ (memory-infra de Chrome, ordi de Sacha) : la banque entière décodée pesait ~130 Mo de PCM dans le processus de rendu, pour 229 sons
     dont la plupart ne servent pas dans une partie (forêt, banquise, ailes, richesse, machine : 4,3 des 6,9 Mo de MP3). Désormais :
       · au chargement on ne décode que les fiches `pre:1` et l'interface (`ui.*`), comme la 1re moitié publiée (scinde-banque) ;
       · un son demandé par play() et pas encore décodé est DÉCODÉ EN PRIORITÉ (en tête de file) ; s'il est prêt dans les TARD ms, il part — un
         peu en retard, quelques ms à quelques dizaines (`S.tard` les compte) ; sinon on se tait comme avant (`S.perdus`). Son texte base64 est
         GARDÉ (pas `B.d[cle]=null`) pour pouvoir le refaire ;
       · un son décodé qui n'a pas joué depuis VIE ms, sans voix vivante, est ÉVINCÉ (le tampon rendu, le base64 reste ; `S.evinces`).
     `?sons=tout` = tout décoder au chargement et jeter le base64, comme avant. Les fiches `pre:1` et `ui.*` ne sont jamais évincées. */
  const DEMANDE=!/[?&](sons|audio)=tout\b/.test(location.search)&&!/[?&]memoire=ancien\b/.test(location.search),TARD=120,VIE=60000; /* (2026-11-07, Perf 3 P1) `?audio=tout` (ou `?memoire=ancien`) = la banque entière décodée, comme avant */
  S.gardes=S.gardes||{}; /* (2026-11-07, chasse SONDE-N01) les clés gardées par chauffe(ids,true) : décodées, jamais évincées */
  const garde=function(k){const f=B.m[k.split('#')[0]]||{};return !!f.pre||/^ui\./.test(k)||!!S.gardes[k];}; // toujours décodé, jamais évincé
  const fond=DEMANDE?cles.filter(garde):cles,file=[]; // fond : la file de fond ; file : les sons DEMANDÉS (servis d'abord)
  S.nTot=cles.length;let i=0,enCours=0,etalon=B.d.__etalon?0:2; // 0 à faire · 1 en cours · 2 fait
  const tete=B.tete||.03;
  /* ===== L'ATTAQUE COUPÉE DES SONS STÉRÉO, SUR iPHONE (24/12/2026, équipe SON : « clics et craquements au début d'un son ») =====
     Toute la banque se lit à partir d'UN instant : la crête de l'étalon, un fichier MONO. Mesuré dans WebKit (le moteur de Safari et de l'app) : le décodeur d'Apple retire les 18 ms de retard de
     l'encodeur aux MP3 STÉRÉO et les laisse aux MONO. Les 217 fichiers stéréo (explosion, chocs, figures, pads, coffres, verdicts, aura…) étaient donc lus 16,5 ms APRÈS leur attaque : le coup
     manquait, et la lecture commençait en pleine onde — un clic. Chrome traite les deux pareil : rien de tout ça ne s'entendait sur l'ordinateur.
     Désormais chaque fichier dit s'il a été rogné : sa longueur entière (trames × 1152, l'en-tête Xing du MP3) contre sa longueur décodée. Rogné quand l'étalon ne l'est pas : l'attaque est à la tête
     exacte (30 ms) ; l'inverse : l'étalon + 18 ms. Même état que l'étalon (Chrome) : rien ne change. `?sans=attaquestereo` : comme avant · CCSON.attaques().recales : combien. */
  const ATT_ST=!/[?&]sans=[^&]*attaquestereo/.test(String((G.location&&G.location.search)||''));
  const entier=function(ab){ // les échantillons du fichier MP3 entier (0 : en-tête absent ou illisible → on ne sait pas, comme avant)
    const u=new Uint8Array(ab,0,Math.min(ab.byteLength,900));
    for(let i=4;i<u.length-12;i++){const X=u[i]===88&&u[i+1]===105&&u[i+2]===110&&u[i+3]===103,I=u[i]===73&&u[i+1]===110&&u[i+2]===102&&u[i+3]===111;
      if(X||I)return u[i+7]&1?((u[i+8]<<24)+(u[i+9]<<16)+(u[i+10]<<8)+u[i+11])*1152:0;}
    return 0;};
  const rogne=function(buf,n){return n>0?buf.duration*(B.sr||32000)<n-64:null;}; // le décodeur a-t-il retiré le retard et le remplissage de l'encodeur ? (null : on ne sait pas)
  const attaque=function(buf,n){ // l'instant d'attaque : la crête de l'étalon − 1,5 ms ; sans étalon, le premier échantillon audible
    if(S.t0!=null){const r=ATT_ST?rogne(buf,n):null;if(r===null||S.etR==null||r===S.etR)return S.t0;S.recales=(S.recales|0)+1;return r?Math.max(0,tete-.0015):S.t0+.018;}
    const d=buf.getChannelData(0),sr=buf.sampleRate,lim=Math.min(d.length,Math.round((tete+.08)*sr));let k=0;
    while(k<lim&&Math.abs(d[k])<2e-4)k++;
    return k>=lim?tete:Math.max(0,(k-Math.round(.0015*sr))/sr);
  };
  const decode=function(c,b64,ok){let fait=false,nE=0;const une=function(x){if(!fait){fait=true;ok(x,nE);}}; // une seule réponse, quoi que fasse le navigateur
    try{const ab=b64ab(b64);nE=entier(ab); /* lu AVANT le décodage : decodeAudioData vide le tampon */const p=c.decodeAudioData(ab,une,function(){une(null);});if(p&&p.catch)p.catch(function(){une(null);});}catch(e){une(null);}};
  const suivant=function(){
    const c=ctx||S.ac;if(!c)return; // pas encore de contexte (pas d'OfflineAudioContext) : init() relancera
    if(etalon<2){if(etalon===1)return;etalon=1; // l'étalon d'abord, SEUL : tout le reste en dépend
      decode(c,B.d.__etalon,function(buf,nE){
        if(buf){const d=buf.getChannelData(0);let k=0,m=0;for(let j=0;j<Math.min(d.length,Math.round(.12*buf.sampleRate));j++){const a=Math.abs(d[j]);if(a>m){m=a;k=j;}}
          if(m>.05){S.t0=Math.max(0,(k-Math.round(.0015*buf.sampleRate))/buf.sampleRate);S.etR=rogne(buf,nE);}}
        B.d.__etalon=null;etalon=2;suivant();});
      return;}
    while(enCours<4&&(file.length||i<fond.length)){
      const cle=file.length?file.shift():fond[i++],b64=B.d[cle];if(!b64||S.buf[cle]){delete S.enFile[cle];continue;}
      enCours++;
      decode(c,b64,function(buf,nE){enCours--;delete S.enFile[cle];
        if(buf){S.buf[cle]=buf;S.off[cle]=(B.m[cle.split('#')[0]]||{}).pcm?Math.max(0,tete-.0015):attaque(buf,nE);S.nDec++;S.use[cle]=performance.now();if(S.amF&&!S.amT&&S.amF[cle.split('#')[0]]===0)amorceSuite();} // (2026-10-16) un son rangé en WAV (`pcm:1`, cuire.js PCM=1) n'a pas le retard de l'encodeur MP3 : son attaque est à la tête exacte, pas sur l'étalon
        if(!DEMANDE||garde(cle))B.d[cle]=null; // le texte base64 n'est plus utile : la mémoire est rendue (à la demande : gardé, pour refaire un son évincé)
        const a=S.att[cle];if(a){delete S.att[cle];const ret9=Math.round(performance.now()-a.t);S.tardIds=S.tardIds||{};S.tardIds[a.id]=Math.max(S.tardIds[a.id]|0,ret9); /* (2026-11-10) qui part en retard, et de combien (ms) : `CCSON.etat().tardIds` — la liste à préchauffer */const du9=(a.o&&a.o.t>0?a.o.t*1000:0);if(buf&&ret9<TARD+du9){S.tard++;try{play(a.id,du9?Object.assign({},a.o,{t:Math.max(0,du9-ret9)/1000}):a.o);}catch(e){}}else S.perdus++;} /* (2026-12-24) un son programmé pour plus tard (o.t) a jusqu'à SON heure pour être prêt, et part à son heure */ // le son demandé part, un peu tard — ou se tait
        suivant();});
    }
  };
  S.demande=function(cle){if(!DEMANDE||S.buf[cle]||S.enFile[cle]||!B.d[cle])return false;S.enFile[cle]=1;file.push(cle);suivant();return true;};
  /* (2026-12-24, passe de sortie) UN SON PRÉCHAUFFÉ, JOUÉ AVANT LA FIN DE SON DÉCODAGE, ÉTAIT PERDU : `demande` répondait « déjà en file », play() n'inscrivait donc personne à l'attente, et le son se
     taisait alors qu'il était prêt 20 à 80 ms plus tard (vu à la sonde : les trois voitures des coffres se garaient en silence à la première ouverture ; tout son joué juste après sa chauffe était dans
     ce cas). `presse` : la clé est en file ou en décodage → vrai, et elle passe DEVANT les autres. `?sans=sonpresse` : comme avant. */
  const PRESSE=!/[?&]sans=[^&]*sonpresse/.test(location.search);
  S.presse=function(cle){if(S.demande(cle))return true;if(!PRESSE||!S.enFile[cle])return false;const k=file.indexOf(cle);if(k>0){file.splice(k,1);file.unshift(cle);}return true;};
  /* (2026-11-07, chasse SONDE-N01) LA CHAUFFE : le jeu annonce les sons dont une course va avoir besoin (le départ, le nitro, les pouvoirs, la frénésie,
     l'explosion…) : ils passent en tête de file AVANT leur premier play(), au lieu de partir « tardifs » (23 ms à 2,7 s mesurés à la sonde) ou de se taire.
     fixe : gardés comme `pre:1` (jamais évincés). Un id inconnu est ignoré. Rend le nombre de tampons mis en file. */
  S.chauffe=function(ids,fixe){let n9=0;try{for(const id of ids||[]){const f=B.m[id];if(!f)continue;const bases=f.bases&&f.bases.length?f.bases:[0],nv=Math.max(1,f.v|0);
    for(let v=0;v<nv;v++)for(const b of bases){const cle=id+'#'+v+'#'+b;if(fixe)S.gardes[cle]=1;if(S.buf[cle]){S.use[cle]=performance.now();continue;}if(S.demande(cle))n9++;else if(!fixe&&DEMANDE&&B.d[cle]==null)(S.voulus||(S.voulus={}))[cle]=1;}}}catch(e){}return n9;}; /* (2026-12-09, passe debug Vercel) un son de la 2e moitié de la banque pas encore arrivée est noté (S.voulus) : S.ajoute le met en file à son arrivée, la chauffe n'est plus perdue */ /* déjà décodé : on le rajeunit (sinon l'éviction le reprenait 60 s après le décodage, avant la mort) */
  const evince=function(vie,seul){ // un son muet depuis `vie` ms, sans voix vivante, rend son tampon (son base64 est gardé : il se refera)
    const now=performance.now(),n=S.ac?S.ac.currentTime:0;
    for(const cle in S.buf){if(!B.d[cle]||garde(cle)||now-(S.use[cle]||0)<vie||(seul&&!seul[cle]))continue;
      const L=S.voix[cle.split('#')[0]];let vive=false;if(L)for(const x of L)if(x.fin>n){vive=true;break;}if(vive)continue;
      delete S.buf[cle];delete S.off[cle];S.nDec--;S.evinces++;if(L)L.length=0;} /* (2026-12-09, passe debug Vercel) les voix finies lâchent leur source : elles gardaient l'AudioBuffer joignable et l'éviction ne rendait rien des sons JOUÉS */
    for(const g9 in S.grp)if(n-S.grp[g9].t>1)S.grp[g9].voix.length=0;};
  if(DEMANDE)setInterval(function(){if(S.enCourse)return;evince(VIE);},10000); // L'ÉVICTION — (2026-11-10, refonte du son) JAMAIS pendant une course : un son de course muet depuis 60 s (un pouvoir, la fronde, la récolte) rendait son tampon et repartait 75 à 115 ms EN RETARD à son prochain appel (mesuré à la fumée) ; la course est un paquet, rendu à la mort (finCourse)
  /* ===== LA COURSE EST UN PAQUET (2026-11-07, Perf 3 P1, DIR-02/SON-02 : « libérer entre deux courses ce qui n'est pas en jeu ») =====
     MESURÉ (banc, iPhone émulé) : 15,5 Mo de PCM au menu (fiches `pre:1` + `ui.*`), 21-26 Mo en course ; l'éviction à 60 s ne rendait rien pendant l'écran de fin
     — alors que c'est LÀ que le pré-bâti de la piste suivante pèse le plus. Désormais : `finCourse()` (la mort) note les sons joués depuis `debutCourse()`, puis, 4 s
     après (la queue de l'explosion), rend tous les tampons qui ne sont pas `pre`/`ui.` ; `debutCourse()` (REJOUER / JOUER, sous le volet) les redemande d'avance :
     ils sont décodés avant le premier tour de roue. `?audio=tout` / `?memoire=ancien` : rien de tout cela. */
  S.paquet={};S.t0Course=0;
  S.finCourse=function(){S.enCourse=false;if(!DEMANDE)return;const lu={};for(const cle in S.use)if(S.use[cle]>=S.t0Course&&!garde(cle)&&S.buf[cle])lu[cle]=1;
    for(const cle in lu)S.paquet[cle]=1;
    clearTimeout(S.tLib);S.tLib=setTimeout(function(){evince(4000,lu);},4000); /* seulement les sons de la COURSE (ceux de l'écran de fin, joués ensuite, restent) */};
  S.debutCourse=function(){S.t0Course=performance.now();S.enCourse=true;if(!DEMANDE)return;clearTimeout(S.tLib);for(const cle in S.paquet)if(!S.buf[cle]&&B.d[cle])S.demande(cle);};
  S.relance=suivant;suivant();
  /* (2026-10-24, passe perf — « le 1er lancement ») LA 2e MOITIÉ DE LA BANQUE : la copie PUBLIÉE ne porte d'abord que les fiches `pre:1` (outils/scinde-banque.cjs) ; le reste
     (sons-banque-2.js, ~4,3 Mo transférés) arrive après l'événement load, et ses sons entrent dans la même file de décodage. Un son pas encore là : play() se tait. */
  S.ajoute=function(d){for(const k in d){if(B.d[k]!=null||!d[k]||saute(k))continue;B.d[k]=d[k];cles.push(k);if(!DEMANDE||garde(k))fond.push(k);else if(S.voulus&&S.voulus[k]){delete S.voulus[k];S.demande(k);}}S.nTot=cles.length;suivant();};
  if(B.partiel)suite();
}
function suite(){
  const go=function(n){const sc=document.querySelector('script[src*="sons-banque.js"]');if(!sc)return;
    const e=document.createElement('script');e.async=true;e.src=sc.getAttribute('src').replace('sons-banque.js','sons-banque-2.js');
    e.onload=function(){const B2=G.CCSON_BANQUE_2;if(B2&&B2.d&&S.ajoute){S.ajoute(B2.d);G.CCSON_BANQUE_2=null;}};
    e.onerror=function(){e.remove();if(n<3)setTimeout(function(){go(n+1);},4000*(n+1));};
    document.head.appendChild(e);};
  const lance=function(){if(typeof requestIdleCallback==='function')requestIdleCallback(function(){go(0);},{timeout:3000});else setTimeout(function(){go(0);},500);};
  /* (2026-11-15, qualité · lot LANCEMENT) LA BANQUE TARDIVE, DANS L'APP SEULEMENT : sous WebKit (pas de requestIdleCallback), les ~6 Mo de sons-banque-2.js tombaient 500 ms
     après load, en plein chargement dense sous le serpent. Dans l'app (Capacitor natif ; `?banquetard=1` = la même chose au banc), on attend l'ouverture du menu (cc:revele)
     puis 1,2 s (l'entrée du menu jouée), ou le 1er toucher du menu, ou une course relancée (debutCourse) s'ils viennent avant, ou 45 s après load (filet : intro sautée, plantée, ancienne).
     Le site ne change pas : hors de l'app, la ligne d'au-dessus telle quelle. `?sans=banquetard` = comme avant, dans l'app aussi. */
  const q9=String((G.location&&G.location.search)||'');
  const app9=(function(){try{return /[?&]banquetard=1\b/.test(q9)||!!(G.Capacitor&&typeof G.Capacitor.isNativePlatform==='function'&&G.Capacitor.isNativePlatform());}catch(e){return false;}})();
  if(app9&&!/[?&]sans=[^&]*banquetard/.test(q9)){
    const BANQUE_DELAI=3000;let parti=false,F=null;const tot=function(){if(parti)return;parti=true;S.banqueTard=Math.round(performance.now());
      if(F&&!F.err){const t9=performance.now(),fin9=function(){if(F.err){go(0);return;}
          if(!F.t&&performance.now()-t9>BANQUE_DELAI){F.err='délai';F.tDelai=Math.round(performance.now());go(0);return;} /* (2026-11-16, 3e passe) la lecture du fichier traîne encore 3 s après : la balise <script>, comme avant (la lecture qui finirait plus tard est ignorée : F.err) */
          if(S.filmTranche(performance.now()+4))setTimeout(fin9,30);};fin9();return;} /* le film l'a commencée : on la finit, par tranches de 4 ms */
      go(0);};
    /* ===== LA BANQUE 2 PENDANT LE FILM (2026-11-15, qualité · lot lancement2) =====
       Chargée par une balise <script>, la 2e moitié est UN bloc (l'analyse et l'exécution de ~6 Mo de texte d'un trait) : impossible pendant le film. Ici le fichier est LU comme un texte
       (fetch : hors du fil principal), puis ses paires "clé":"son" sont relevées par tranches (une expression régulière qui avance, jusqu'à l'échéance donnée) et versées dans la banque
       (S.ajoute) au fil de l'eau. C'est le film qui donne les tranches (moteur/intro-161.js : filmDebut à l'arrêt d'avant-film, sous le serpent — la lecture du fichier y tombe ; filmTranche(échéance) après les images du film).
       Pas finie au toucher : `tot` (menu + 1,2 s, 1er toucher, course) la finit par tranches de 4 ms. Fichier illisible : la balise <script>, au moment d'avant. `?sans=filmcharge` ou `?sans=filmbanque` : jamais appelé. */
    S.filmDebut=function(){if(parti||F||typeof fetch!=='function')return false;const sc=document.querySelector('script[src*="sons-banque.js"]');if(!sc)return false;
      const f9=F={t:null,re:null,err:false,fini:false,n:0,tr:0,ms:0,pire:0,t0:Math.round(performance.now()),tLu:0,tFin:0};S.banqueFilm=f9;
      try{fetch(sc.getAttribute('src').replace('sons-banque.js','sons-banque-2.js')).then(function(r){if(!r.ok)throw new Error('http '+r.status);return r.text();})
        .then(function(t){if(f9.err)return;if(t.indexOf('CCSON_BANQUE_2')<0)throw new Error('format');f9.t=t;f9.re=/"([^"\\]+)":"([^"\\]*)"/g;f9.tLu=Math.round(performance.now());},function(e){f9.err=String(e&&e.message||e)||true;});}catch(e){f9.err=true;}
      return true;};
    S.filmTranche=function(lim){ /* vrai : il reste du travail (ou le fichier n'est pas encore lu) */
      const f9=F;if(!f9||f9.err||f9.fini)return false;if(!f9.t)return true;
      const a=performance.now(),d={};let n=0,bout=false;
      while(performance.now()<lim){const m=f9.re.exec(f9.t);if(!m){bout=true;break;}d[m[1]]=m[2];n++;} /* (une recherche qui échoue remet l'expression au début : `bout` le retient) */
      if(n){f9.n+=n;try{S.ajoute(d);}catch(e){}}
      if(bout){f9.fini=true;f9.t=null;f9.re=null;f9.tFin=Math.round(performance.now());parti=true;if(!S.banqueTard)S.banqueTard=f9.tFin;}
      const d9=performance.now()-a;f9.tr++;f9.ms+=d9;if(d9>f9.pire)f9.pire=d9;
      return !f9.fini;};
    const dc=S.debutCourse;S.debutCourse=function(){tot();return dc.apply(this,arguments);};
    document.addEventListener('cc:revele',function(){setTimeout(tot,1200);addEventListener('pointerdown',tot,{once:true,capture:true});},{once:true}); /* un toucher du menu (JOUER tapé tout de suite : la 1re course passe par start(), pas par debutCourse) part aussi tout de suite */
    const filet=function(){setTimeout(tot,45000);};
    if(document.readyState==='complete')filet();else addEventListener('load',filet);
    return;}
  if(document.readyState==='complete')lance();else addEventListener('load',lance);
}
function init(ac,dest){
  if(S.ok)return;
  try{
    S.ac=ac;S.dest=dest||ac.destination;
    // la SALLE : pré-délai 14 ms → passe-haut 280 Hz (pas de boue dans le grave) → convolution → retour
    const pre=ac.createDelay(.1);pre.delayTime.value=.014;
    const hp=ac.createBiquadFilter();hp.type='highpass';hp.frequency.value=280;
    const cv=ac.createConvolver();cv.normalize=true;cv.buffer=salleIR(ac);
    const ret=ac.createGain();ret.gain.value=.55;
    pre.connect(hp);hp.connect(cv);cv.connect(ret);S.salRet=ret;S.salOn=false; // (optimisation 2026-09-29) la salle n'est branchée que quand un son passe
    /* LA SALLE AU REPOS : une convolution de 1,25 s calcule même sur un silence (2,7 % d'un cœur MESURÉS, en permanence). Elle se branche
       au premier son et se débranche 1,4 s après la fin du dernier (sa queue est éteinte) — débranchée, elle ne calcule plus rien. */
    setInterval(function(){if(!S.salOn||!S.ac)return;const n=S.ac.currentTime;let fin=S.coupe||0; /* une voix COUPÉE sort du compte, sa queue de salle non */for(const k in S.voix)for(const x of S.voix[k])if(x.fin>fin)fin=x.fin;
      if(n>fin+1.4){try{S.salRet.disconnect(S.dest);}catch(e){}S.salOn=false;}},500);
    for(const k in BUS){const g=ac.createGain();g.gain.value=dbL(BUS[k].db);
      if(k==='rec'&&!DENS.off){const sh=ac.createBiquadFilter();sh.type='highshelf';sh.frequency.value=3200;sh.gain.value=DENS.base;g.connect(sh);sh.connect(S.dest);S.shelf=sh;}else g.connect(S.dest); /* (2026-11-11) LA DENSITÉ : le plateau d'aigus des récompenses */
      const s=ac.createGain();s.gain.value=BUS[k].rev;g.connect(s);s.connect(pre);S.bus[k]=g;(S.env||(S.env={}))[k]=s;}
    S.ok=true;
  }catch(e){S.ok=false;}
  charge();if(S.relance)S.relance();
}
/* LES BASES D'OCTAVE (`bases:[0,12]`) : un son accordé transposé de deux octaves par `playbackRate` serait joué
   4× plus vite — attaque écrasée, aigu replié. Il est donc cuit sur plusieurs bases et le lecteur prend la plus
   proche EN DESSOUS de la note voulue : jamais plus d'une octave de transposition. */
function baseDe(f,st){const B=f.bases;if(!B)return 0;let b=B[0];for(const x of B)if(x<=st+.5)b=x;return b;}
/* LE CHEF D'ORCHESTRE. Une pose peut lancer quinze sons dans la même image (audit du 2026-09-28 : 15 à 20 notes en
   200 ms quand la frénésie part à la pose). Les fiches d'un même GROUPE (`grp`) et leur PRIORITÉ (`prio`) règlent la
   préséance dans une fenêtre de 110 ms : le plus important passe DEVANT, les autres reculent de 9 dB (on les entend
   encore — c'est une texture — mais ils ne se battent plus). Un son `cede:1` s'efface tout à fait devant plus grand. */
function chef(f,t0){
  const g=f.grp;if(!g)return 0;
  let G1=S.grp[g];if(!G1||t0-G1.t>FEN){G1=S.grp[g]={t:t0,prio:-1,voix:[]};}
  const p=f.prio||0;
  if(p<G1.prio){if(f.cede)return null;return RECUL;} // un moindre ne prolonge PAS la fenêtre du plus grand (débogage 2026-09-29)
  if(p>G1.prio){const n=Math.max(t0,S.ac.currentTime);
    for(const y of G1.voix){if(!(y.fin>n))continue; // une voix finie ou évincée ne remonte pas à −9 dB (elle « ressuscitait » jusqu'à son stop)
      try{if(y.cede)y.stop(.01);else y.g.gain.setTargetAtTime(y.g0*dbL(RECUL),n,.012);}catch(e){}}
    G1.prio=p;G1.voix=[];}
  G1.t=Math.max(G1.t,t0);return 0;
}
/* JOUER. o = {st: demi-tons · t: délai (s) · vol: dB · pan: −1…1 · rate: multiplicateur · loop: boucle ·
   force: ignore le délai minimal · var: variante imposée · bus: autre bus}. Rend une poignée (stop/gain/rate) ou null. */
function play(id,o){
  if(!S.ok||!S.m)return null;const f=S.m[id];if(!f)return null;o=o||{};
  const ac=S.ac,now=ac.currentTime,t0=now+(o.t||0);
  if(f.cd>0&&!o.force&&S.der[id]!=null&&Math.abs(t0-S.der[id])<f.cd)return null;
  const st=(o.st||0)+(f.key?S.ton:0),base=baseDe(f,st);
  // la variante : au hasard, jamais deux fois la même d'affilée (un doublon s'entend comme un bug)
  let v=0;if(o.var!=null)v=Math.max(0,Math.min(f.v-1,o.var|0));else if(f.v>1){v=Math.floor(Math.random()*f.v);if(v===S.dern[id])v=(v+1)%f.v;}
  let cle=id+'#'+v+'#'+base,ab=S.buf[cle];
  if(!ab){const voulu=cle;for(let k=0;k<f.v&&!ab;k++){cle=id+'#'+k+'#'+base;ab=S.buf[cle];}
    if(!ab){if(S.presse&&S.presse(voulu)&&!o.loop)S.att[voulu]={id:id,o:o,t:performance.now()};return null;}} /* (2026-11-05, DEBUG-TOTAL, preuve-boucle-tardive.cjs) PAS de départ en retard pour une BOUCLE : l'appelant a reçu null, il n'aurait aucune poignée pour l'arrêter (le slide qui frotte pour toujours, les rouleaux du Final Spin) — le décodage est lancé quand même, l'appel suivant (tick, chien de garde) la trouvera prête */ // pas encore décodé : demandé en priorité, il partira s'il arrive à temps (LES SONS À LA DEMANDE) ; sinon on se tait plutôt que d'attendre
  /* (2026-11-08, vitesse-fluide : « le son coûte +4 à +10 ms de processeur par image ») LA POLYPHONIE SOUS LA CHALEUR : `G.__ccPoly` est posé par le gouverneur thermique du jeu (moteur/gouverneur-paliers.js : `on` seulement en course,
     au palier 2 ou plus, sur téléphone récent ; `?mob_poly=0` = jamais). Allumé : un son de moins de `min` secondes (hors boucle, hors `force`) est IGNORÉ, et la polyphonie de chaque son est ramenée à `k` fois son `max` (au moins 1) —
     les plus anciennes voix s'effacent comme d'habitude. Éteint ou absent (ordinateur, froid, hors course) : le code d'avant, ligne pour ligne. */
  /* (2026-11-13, son-solide) …et SEULEMENT PENDANT LA COURSE DU LECTEUR (`S.enCourse`, rendu faux par finCourse dès la fin de partie) : `__ccPoly.on` n'est relu qu'une fois par seconde
     par le gouverneur, et il était encore vrai quand l'écran de mort programme sa voix (endGame → mFill, même instant) — les crans courts du compte étaient IGNORÉS sur un téléphone chaud.
     `?sans=polycourse` : comme avant. */
  const PP=(S.enCourse||POLY_TOUJOURS)?G.__ccPoly:null;if(PP&&PP.on&&!o.loop&&!o.force&&(ab.duration-(S.off[cle]||0))<PP.min){PP.ign=(PP.ign|0)+1;return null;}
  S.use[cle]=performance.now();S.dern[id]=v;
  const dbC=chef(f,t0);if(dbC===null)return null;
  /* (2026-11-10, refonte du son) LE PLAFOND GLOBAL DE VOIX. Chaque son avait SA polyphonie (`max`), mais rien ne bornait la somme : une pose en frénésie sur un nitro
     empilait 25 à 30 voix (chacune un décodage rééchantillonné + un gain + la salle) — de la bouillie, et un pic de calcul sur le fil audio. Au-delà de PLAF voix
     courtes qui SONNENT (16 ; 11 puis 8 quand le gouverneur du son a vu la machine décrocher : `__ccSonCharge`), celle qui allait FINIR LA PREMIÈRE s'efface en
     15 ms (la moins audible à perdre : une longue queue — l'explosion, une fanfare — n'est jamais prise devant une pièce). L'interface (`ui`), les boucles et les
     sons programmés pour plus tard ne comptent pas. Placé APRÈS les refus (délai minimal, chef d'orchestre, polyphonie sous la chaleur) : on ne retire une voix
     que si le nouveau son part vraiment. `S.plaf` compte les effacements. */
  {const ch9=G.__ccSonCharge|0,PLAF=ch9>=2?8:ch9===1?11:16;let nv=0,vic=null;
    for(const k in S.voix)for(const x of S.voix[k]){if(!(x.fin>now)||x.fin===1e9||x.bus==='ui'||x.t0>now+.02)continue;nv++;if(!vic||x.fin<vic.fin)vic=x;}
    if(nv>=PLAF&&vic){S.plaf=(S.plaf|0)+1;vic.stop(.005);}}
  // la polyphonie de CE son : au-delà de `max`, la plus ancienne voix s'efface (en 15 ms, jamais coupée net)
  const L=S.voix[id]||(S.voix[id]=[]);for(let i=L.length-1;i>=0;i--)if(L[i].fin<now)L.splice(i,1);
  const mx9=(PP&&PP.on&&!o.loop)?Math.max(1,Math.round(f.max*PP.k)):f.max;
  while(L.length>=mx9){if(mx9<f.max)PP.cou=(PP.cou|0)+1;const x=L.shift(),tt=Math.max(now,t0);x.fin=0;S.coupe=Math.max(S.coupe||0,tt+.05);try{x.g.gain.cancelScheduledValues(tt);x.g.gain.setTargetAtTime(0,tt,.005);x.s.stop(tt+.05);}catch(e){}} // à l'instant du NOUVEAU son (débogage 2026-09-29)
  try{
    const s=ac.createBufferSource();s.buffer=ab;
    let rate=Math.pow(2,(st-base)/12)*(o.rate||1)*(1+(Math.random()*2-1)*f.rj);
    if(!(rate>=.125))rate=1;else if(rate>16)rate=16; /* (2026-11-08, SON-14) NaN, 0, négatif ou démesuré : un son joué à vitesse normale plutôt qu'une source figée ou un playbackRate refusé (les vraies valeurs vont de 0,25 à 4) */
    s.playbackRate.value=rate;
    const off=S.off[cle]||0;
    let dep=off;
    if(o.loop){ /* la boucle EXACTE : de l'attaque (étalon + 1,5 ms) sur `lg` secondes — ni le rembourrage de fin du MP3 ni la marge de tête
                   n'y entrent (débogage 2026-09-29 : un trou et un clic à chaque tour) */
      s.loop=true;const B0=G.CCSON_BANQUE;dep=(S.t0!=null?off+.0015:(B0&&B0.tete)||.03); /* (24/12/2026) `off` et non S.t0 : une boucle stéréo rognée par WebKit tourne sur son vrai corps */
      s.loopStart=dep;s.loopEnd=f.lg?Math.min(ab.duration,dep+f.lg):ab.duration;}
    let dD=0;
    if(S.shelf&&!o.loop&&(o.bus||f.bus)==='rec'&&(o.t||0)<.12){ /* LA DENSITÉ (voir DENS) */
      DENS.n=DENS.n*Math.exp(-Math.max(0,now-DENS.t)/DENS.tau)+1;DENS.t=now;
      if(ab.duration<1)dD=-Math.min(DENS.max,DENS.pas*Math.max(0,DENS.n-DENS.seuil));
      try{const sg=S.shelf.gain;sg.cancelScheduledValues(now);sg.setTargetAtTime(DENS.base-Math.min(DENS.shMax,DENS.sh*Math.max(0,DENS.n-1)),now,.04);sg.setTargetAtTime(DENS.base,now+.35,.45);}catch(e){}}
    const g0=dbL(TRIM+f.db+(o.vol||0)+dbC+dD+(Math.random()*2-1)*f.vj);
    const g=ac.createGain();g.gain.value=g0;
    let tete=g;
    if(o.pan&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,o.pan));g.connect(p);tete=p;}
    s.connect(g);tete.connect(S.bus[o.bus||f.bus]||S.bus.rec);
    s.start(t0,dep);S.der[id]=t0;
    if(!S.salOn&&S.salRet&&!(G.__ccSonCharge|0)){try{S.salRet.connect(S.dest);}catch(e){}S.salOn=true;} /* (2026-11-10) machine qui décroche : la salle (une convolution de 1,25 s) reste débranchée */
    const x={s:s,g:g,g0:g0,t0:t0,bus:o.bus||f.bus,cede:!!f.cede,fin:o.loop?1e9:t0+(ab.duration-dep)/rate,
      stop:function(tc){try{const n=ac.currentTime;g.gain.cancelScheduledValues(n);g.gain.setTargetAtTime(0,n,tc||.03);s.stop(n+(tc||.03)*6);S.coupe=Math.max(S.coupe||0,n+(tc||.03)*6);}catch(e){}x.fin=0;},
      gain:function(db,tc){try{g.gain.setTargetAtTime(dbL(TRIM+f.db+db),ac.currentTime,tc||.05);}catch(e){}},
      rate:function(r,tc){try{r=+r;if(!(r>=.125))r=1;else if(r>16)r=16;s.playbackRate.setTargetAtTime(r,ac.currentTime,tc||.05);}catch(e){}}};
    if(S.amF&&!S.amT)for(const k9 in S.amF)if(!S.amF[k9]){if(amPeut())amorceSuite();break;} /* (lot lenteur) une amorce attendait le contexte réveillé ; (3e tour) seulement si le jeu dit oui (amPeut) */
    L.push(x);if(f.grp&&S.grp[f.grp]){const V=S.grp[f.grp].voix;V.push(x);if(V.length>32)V.shift();}
    return x;
  }catch(e){return null;}
}
function ton(n){S.ton=+n||0;}
/* les sons programmés à plus de `apres` secondes (billets volants, plein de nitro différé…) : annulés. Appelé à la PAUSE — sans ça ils
   survivaient à la mise en veille du contexte et partaient à la reprise, sur un tout autre moment de jeu. */
/* à la PAUSE : les sons de JEU en cours (queue d'explosion, fanfare, scène moteur…) s'éteignent — sinon, la sortie remise à plein à la
   reprise, leur fin rejouait pendant le 3-2-1. L'INTERFACE (le clic ⏸, la feuille qui s'ouvre) et les BOUCLES (qui ont leur propre logique) restent. */
function stopJeu(){if(!S.ac)return;const n=S.ac.currentTime;for(const k in S.voix)for(const x of S.voix[k]){if(x.bus==='ui'||x.fin===1e9||!(x.fin>n))continue;x.stop(.02);}}
function annuleFutur(apres){if(!S.ac)return;const n=S.ac.currentTime+(apres||0);for(const k in S.voix)for(const x of S.voix[k])if(x.t0>n&&x.fin>0){try{x.s.stop();}catch(e){}x.fin=0;}}
function stop(id){const now=S.ac?S.ac.currentTime:0;S.coupe=Math.max(S.coupe||0,now+.08);for(const k in S.voix){if(id&&k!==id)continue;for(const x of S.voix[k]){try{x.g.gain.setTargetAtTime(0,now,.01);x.s.stop(now+.08);}catch(e){}}S.voix[k]=[];}}
function liste(){const o={},M=S.m||(G.CCSON_BANQUE&&G.CCSON_BANQUE.m)||{};for(const id in M){const f=M[id];(o[f.fam]||(o[f.fam]=[])).push({id:id,dit:f.dit});}return o;}
/* ===== L'AMORCE (2026-11-17, qualité · lot lenteur — vol du build 120 : la carte du NOUVEAU MOTEUR, à 0,8 s de course, a gelé 332 ms dont 157 ms dans son rappel
   engSwapArme → engSwapSnd → play('moteur.palier'), le premier jeu de ce son dans la session) =====
   amorce(ids) : chaque son de la liste est joué UNE fois, en silence (gain 0, 30 ms), par le même chemin de lecture (tampon décodé, source, gain, bus), au MENU — à l'heure
   où rien ne presse — pour que son premier vrai jeu ne paie plus rien de « première fois » (décodage, tampon, chemin du bus). Un son à la fois, en tranches (un minuteur
   chacun). Pas encore décodé ou contexte endormi : il attend (relancé au premier son qui joue, au décodage). Ni la polyphonie, ni le chef d'orchestre, ni le délai minimal
   ne le voient : le résultat sonore est le même, au silence près. Le jeu l'appelle (console-son.js) ; `?sans=swapchaud` = jamais appelé.
   (2e tour, contrôle) JAMAIS EN COURSE ni quand le jeu dit non (`ok()`, donné par le jeu : effets coupés, page cachée, partie lancée) : l'amorce attend le menu suivant.
   (3e tour, contrôle) PAS `S.enCourse` : il veut dire « paquet de course chargé », pas « partie lancée ». Le jeu le pose DÈS L'INIT (sonsChauffe(SONS_COURSE) → enCourse()),
   et l'amorce ne partait donc jamais avant la 1re course — le cas visé (le gel de 157 ms était le 1er jeu du son dans la session). C'est `ok()` qui dit « partie lancée »
   (started&&!gameOver, console-son.js amorceOk) ; `S.enCourse` ne sert plus que si le jeu n'a pas donné d'`ok`. */
function amPeut(){if(!S.amOk)return !S.enCourse;try{return !!S.amOk();}catch(e){return false;}}
function amorce(ids,ok){try{if(typeof ok==='function')S.amOk=ok;for(const id of ids||[]){if(!S.amF)S.amF={};if(S.amF[id]==null)S.amF[id]=0;}amorceSuite();}catch(e){}}
function amorceSuite(){if(S.amT||!S.amF)return;S.amT=setTimeout(function(){S.amT=0;try{amorceUn();}catch(e){}},120);}
function amorceUn(){const ac=S.ac;if(!S.ok||!ac||ac.state!=='running')return; /* relancé par play() */
  if(!amPeut()){S.amNon=(S.amNon|0)+1;return;} /* son coupé, page cachée, partie lancée : pas maintenant */
  for(const id in S.amF){if(S.amF[id])continue;const f=S.m&&S.m[id];if(!f){S.amF[id]=2;continue;}
    const cle=id+'#0#'+((f.bases&&f.bases[0])||0),ab=S.buf[cle];if(!ab){if(S.demande)S.demande(cle);continue;} /* pas encore décodé : demandé, il attend */
    const n=ac.currentTime,src=ac.createBufferSource(),g=ac.createGain();src.buffer=ab;g.gain.value=0;src.connect(g);g.connect(S.bus[f.bus]||S.bus.rec||S.dest);
    src.start(n,S.off[cle]||0);src.stop(n+.03);S.use[cle]=performance.now();S.amF[id]=1;S.amN=(S.amN|0)+1;amorceSuite();return;}} /* un son par tranche ; le suivant au minuteur d'après */
G.CCSON={charge:charge,init:init,play:play,amorce:amorce,chauffe:function(ids,fixe){try{return S.chauffe?S.chauffe(ids,fixe):0;}catch(e){return 0;}},ton:ton,stop:stop,liste:liste,annuleFutur:annuleFutur,stopJeu:stopJeu,
  bus:function(k){return S.bus[k]||null;},
  salle:function(k,v){try{const s=S.env&&S.env[k];if(s&&v>=0&&v<=1)s.gain.setTargetAtTime(v,S.ac.currentTime,.15);}catch(e){}}, /* (2026-11-10) la part de SALLE d'un bus (0…1) : l'interface sonne dans la pièce où l'on est (garage : .13, ciel : .05) */
  existe:function(id){return !!(S.m&&S.m[id]);},
  filmDebut:function(){try{return S.filmDebut?S.filmDebut():false;}catch(e){return false;}},filmTranche:function(lim){try{return S.filmTranche?S.filmTranche(lim):false;}catch(e){return false;}}, /* (2026-11-15) LA BANQUE 2 PENDANT LE FILM */
  finCourse:function(){if(S.finCourse)S.finCourse();},enCourse:function(){S.enCourse=true;},horsCourse:function(){S.enCourse=false;},debutCourse:function(){if(S.debutCourse)S.debutCourse();},
  densite:function(){return {actif:!!S.shelf,n:+DENS.n.toFixed(2),plateau:S.shelf?+S.shelf.gain.value.toFixed(1):null};}, /* (2026-11-11) LA DENSITÉ des récompenses */
  etat:function(){let oct=0,n=0;for(const k in S.buf){const b=S.buf[k];if(b){n++;oct+=b.length*b.numberOfChannels*4;}}
    return{amorces:S.amN|0,amorcesRefusees:S.amNon|0,ok:S.ok,ton:S.ton,decodes:S.nDec,total:S.nTot,salle:!!S.salOn,residents:n,mo:Math.round(oct/104857.6)/10,tardifs:S.tard,perdus:S.perdus,tardIds:S.tardIds||{},plafonnes:S.plaf|0,evinces:S.evinces,enAttente:Object.keys(S.att).length,banqueTard:S.banqueTard|0,banqueFilm:S.banqueFilm?{debut:S.banqueFilm.t0,lu:S.banqueFilm.tLu,fin:S.banqueFilm.tFin,sons:S.banqueFilm.n,tranches:S.banqueFilm.tr,ms:Math.round(S.banqueFilm.ms),pire:Math.round(S.banqueFilm.pire*10)/10,err:S.banqueFilm.err,delai:S.banqueFilm.tDelai||0}:null};}, // (2026-11-05) residents/mo : le PCM en mémoire ; tardifs/perdus/evinces : LES SONS À LA DEMANDE
  // le banc : où commence chaque son (ms) — tous doivent tomber près des 30 ms de tête (± le retard de l'encodeur)
  attaques:function(){const v=Object.keys(S.off).map(function(k){return Math.round(S.off[k]*1000);}).sort(function(a,b){return a-b;});
    return {etalon:S.t0==null?null:Math.round(S.t0*10000)/10,etalonRogne:S.etR==null?null:S.etR,recales:S.recales|0,n:v.length,min:v[0],med:v[v.length>>1],max:v[v.length-1],hors:Object.keys(S.off).filter(function(k){return S.off[k]<.02||S.off[k]>.07;})};}};
// le décodage part tout de suite, sans attendre le premier toucher (voir charge)
// (2026-10-12, passe qualité) …sauf dans la PAGE-CADRE de l'ordi (CC_COLONNE) : elle ne joue aucun son, le jeu tourne dans la colonne —
// la banque y était décodée une 2e fois au lancement (processeur et mémoire doublés pour rien)
try{if(!G.CC_COLONNE){if(typeof requestIdleCallback==='function')requestIdleCallback(charge,{timeout:1500});else setTimeout(charge,300);}}catch(e){}
})(typeof window!=='undefined'?window:globalThis);
