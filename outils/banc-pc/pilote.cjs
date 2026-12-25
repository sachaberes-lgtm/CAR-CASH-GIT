/* LE BANC DU PILOTE DE L'ORDINATEUR (2026-12-24) — sans navigateur, déterministe (graines fixes), une vingtaine de secondes.
   Les VRAIES fonctions du jeu (code/moteur/poste-juge.js en entier ; de code/moteur/cadence.js la cadence stable et le plafond à 60 ; de code/rendu/nettete-qualite.js la sonde, les bornes et la pose
   des crans ; de code/rendu/soleil-planete.js le classement des cartes) tournent sur une horloge simulée : un écran (vsync), un processeur, une carte graphique qui travaille image après image (deux images
   en vol au plus, comme Chrome), son chronomètre (résultat deux images plus tard), et ce qui les dérange (pic isolé, programmes qui se compilent, autre programme).
   Chaque MACHINE a une exigence : jamais un réglage touché sur un PC qui tient ; une correction en moins de tant de secondes sur un PC faible ; jamais de va-et-vient.

   node outils/banc-pc/pilote.cjs            toutes les machines (sortie 1 si une exigence casse)
   node outils/banc-pc/pilote.cjs lent       seulement celles dont le nom contient « lent » ; --journal : chaque changement ; --graines=5 : autant de tirages par machine ; --trace : chaque réponse de la sonde ; --fils=6 : sur combien de fils
   node outils/banc-pc/pilote.cjs --grille   écran (50 à 240 Hz) × vitesse de carte : où ça se pose, et si ça hésite (--hz=144 --ms=14,16 --dpr=2)
   node outils/banc-pc/pilote.cjs --avant    la règle d'avant (?sans=detectpc) sur les mêmes machines, sans exigence (pour comparer) */
'use strict';
const fs = require('fs'), path = require('path'), FIL = require('worker_threads');
const RACINE = path.join(__dirname, '../..'), lit = f => fs.readFileSync(path.join(RACINE, f), 'utf8').replace(/\r\n/g, '\n');
const arg = FIL.isMainThread ? process.argv.slice(2) : FIL.workerData.arg, opt = {}; let filtre = '';
for (const a of arg) { const m = /^--([a-z]+)(?:=(.*))?$/.exec(a); if (m) opt[m[1]] = m[2] == null ? true : m[2]; else filtre = a.toLowerCase(); }
const SRC = { cad: lit('code/moteur/cadence.js'), net: lit('code/rendu/nettete-qualite.js'), juge: lit('code/moteur/poste-juge.js'), pos: lit('code/rendu/soleil-planete.js'), b1: lit('code/moteur/boucle-1.js') };
function tranche(s, debut, fin) { const i0 = s.indexOf(debut); if (i0 < 0) throw new Error('début introuvable : ' + debut); const i1 = s.indexOf(fin, i0 + 1); if (i1 < 0) throw new Error('fin introuvable : ' + fin); return s.slice(i0, i1); }
const CORPS = [
  tranche(SRC.pos, 'function postePrevoit(s,r0){', '\nfunction postePuce('),
  tranche(SRC.pos, 'const POSTE_FORTES=', '\nfunction posteCarte('),
  tranche(SRC.net, 'const QLR={', '\n/* LA SONDE (2026-09-28)'),
  tranche(SRC.net, 'const QLT={', '\nwindow.dbgBarriere'),
  tranche(SRC.net, 'const QL={', '\nfunction qlNet('),
  tranche(SRC.net, 'function qlAuto(){', '\nfunction qSuivant('),
  tranche(SRC.net, 'function qlBornes(){', '\n/* (2026-11-14, LE PROFIL) les bornes'),
  tranche(SRC.net, 'function qlDpr(k,b){', '\nconst QL_OMB_REL='),
  tranche(SRC.net, 'function qlDoux(k,b){', '\nfunction qlReprise('),
  tranche(SRC.net, 'function posteCran(mpx){', '\nif(POSTE_NEUF&&POSTE.auto&&POSTE.mpx0>0)'),
  tranche(SRC.cad, 'const CAD30_REC=', '\nconst FPS_CAP='),
  tranche(SRC.cad, 'const FPS={', '\n/* ===== LA PÉRIODE D\'ÉCRAN EN MÉDIANE'),
  tranche(SRC.cad, 'const HUD_SOBRE=', '\n/* ===== LA CADENCE DE SURCHAUFFE'),
  tranche(SRC.cad, 'const CAD_CRIT20=', '\n/* ===== LE GOUVERNEUR DOUX'),
  tranche(SRC.cad, 'const GDX_GEL=', '\n/* ===== L\'HORLOGE DU CALAGE'),
  SRC.juge,
  tranche(SRC.b1, '  loop._jit=(loop._jit==null', '  loop._spk=').replace(/^/, 'function b1Rythme(ms9,now){') + '}',
  tranche(SRC.b1, '  if(!loop._qlT||now-loop._qlT>250){', '  QL.efT=').replace(/^/, 'function b1Centiles(now){') + '}',
  'let dprT=0;function b1Echelle(now,dt,calme9,qb9){dprT-=dt;' + tranche(SRC.b1, '  QL.efT=(calme9', '\n  if(started&&!gameOver&&!VHD.on') + tranche(SRC.b1, '  else if(!RESPIN&&dprT<=0', '\n  if(PERF_MON)perfMonTick').replace('  else if(', '  if(') + '}', /* la règle d'AVANT (?sans=detectpc), telle quelle */
].join('\n');

/* LE JEU : tout ce que ces morceaux lisent ailleurs, en bouchons ; l'horloge et la carte graphique viennent du banc (H) */
const PRELUDE = `
  const window={__ccNote:function(){}},document={hidden:false,body:{classList:{toggle:function(){}}},documentElement:{dataset:{}}},console={warn:function(){},log:function(){}};
  const performance={now:function(){return H.t;}},setTimeout=function(f,ms){H.minute(f,ms||0);},Date={now:function(){return 1.79e12+H.t;}};
  const location={search:M.url||''},innerWidth=M.w||1920,innerHeight=M.h||1080,devicePixelRatio=M.dpr||1;
  const navigator={hardwareConcurrency:8,deviceMemory:8};
  const localStorage={getItem:function(k){return H.memoire[k]||null;},setItem:function(k,v){H.memoire[k]=String(v);H.ecritures++;}};
  const TEL_NATIF=false,PRF={on:false,pc:false},PJG={on:false},MOB_GOUV=false,PIL_ON=false,PIL_CAD=false,MG={on:false},IMG_REGLE0={},REDUCED_MOTION=false,PC_PX=3.2e6,DPR_MIN=.5,BV={on:false};
  const POSTE_NEUF=!/sans=detectpc/.test(location.search),POSTE_BANC=[9,13];
  function mobGouvTick(){} function mobChaud(){return false;} function mobReactif(){} function pilRaf(){} function pilImg(){} function pilCout(){} function gdxOn(){return false;} function gpN1(){return false;} function prfJuge(){}
  function vdaTient(){return false;} function vdaDecor(){} function mchHalo(){return 1;} function pilVerrouV(){return 0;} function pilOn(){return false;} function prfGouv(){return 0;} function prfLourd(){return false;} function prfCrit(){return 2;} function prfDoux(){return false;}
  function qlNet(){return SAVE.d.q==='net'||SAVE.d.q==='haute';} function qHaute(){return SAVE.d.q==='haute';}
  function posteLit(){try{const a=JSON.parse(localStorage.getItem('cashcarPoste')||'null');return a&&a.v===1?a:null;}catch(e){return null;}}
  function posteEcrit(o){const a=Object.assign(posteLit()||{v:1},o,{t:Date.now()});localStorage.setItem('cashcarPoste',JSON.stringify(a));return a;}
  const SAVE={d:{q:M.q||'net'}},VHD={on:false},VDA={pT:-1e9},LVL={cur:{id:M.carte||'nuages'}},PAL={n:[0,1,2,2][M.r==null?3:M.r],B:{qlMin:[4,0,0],cadence30:[1,1,0],cadenceDepart:[1,0,0],bloomOff:[1,0,0]},b:function(k,d){const a=this.B[k];return a?a[this.n]:d;},bT:function(k,d){return d;},imgOn:function(){return false;}};
  let started=false,running=false,gameOver=false,garageOn=false,paused=false,RESPIN=false,BLOOM_RES=.5,FLOU_OK=true,QUAL_MED=false,QUAL_LOW=false;const BLOOM_BASE=.5;
  const LISSE_LEG=(M.r==null?3:M.r)<3,LISSE={permis:M.lisse!==false,coupe:0},LOUPE={force:null}; /* le lissage temporel et la loupe ; LISSE_LEG (25/12) : sous le MAX, il tourne à tous les crans (rendu/soleil-planete.js) */
  function loop(){} loop._ms=16;loop._rebuildT=-1e9;
  const sun={shadow:{mapSize:{x:1024,set:function(a){this.x=a;}},map:null}},bloomPass={enabled:true};
  const ALLEGE=(M.r==null?3:M.r)<=2;
  /* le plafond de résolution, comme dprPlafond0 (rendu/palier-appareil.js) : un budget de pixels réels, 3,2 Mpx (2 sur un écran 4K), 1,6 / 1,2 / 0,9 aux régimes allégés */
  const ECRAN=innerWidth*innerHeight/1e6,BUD=[.9,1.2,1.6,ECRAN*devicePixelRatio*devicePixelRatio>=4.5?2:3.2][M.r==null?3:M.r],DPR_CAP=Math.min(devicePixelRatio,Math.sqrt(BUD/ECRAN),4);
  let curDPR=DPR_CAP;function applyDPR(){H.poses++;H.gene=Math.max(H.gene,M.pose==null?45:M.pose);}
  const G9={SYNC_GPU_COMMANDS_COMPLETE:1,SYNC_STATUS:2,SIGNALED:3,QUERY_RESULT_AVAILABLE:4,QUERY_RESULT:5,RGBA:6,UNSIGNED_BYTE:7,
    getExtension:function(){return M.chrono===false?null:{TIME_ELAPSED_EXT:1,GPU_DISJOINT_EXT:2};},createQuery:function(){return {};},beginQuery:function(t,q){H.q=q;H.sondes++;},endQuery:function(){H.aFinir=H.q;H.q=null;},deleteQuery:function(){},
    getQueryParameter:function(q,k){return k===4?(q.fin!=null&&H.t>=q.fin):q.ms*1e6;},getParameter:function(){return false;},flush:function(){},
    fenceSync:function(){const s={};H.barriere=s;H.sondes++;return s;},getSyncParameter:function(s){return s.fin!=null&&H.t>=s.fin?3:0;},deleteSync:function(){},readPixels:function(){H.sondes++;H.vide();}};
  const renderer={capabilities:{isWebGL2:true},getContext:function(){return G9;},setRenderTarget:function(){},shadowMap:{autoUpdate:true,needsUpdate:false}};
  const POSTE=Object.assign({pc:true,auto:true,fixe:!!M.fixe,logiciel:!!M.logiciel,r:M.r==null?3:M.r,k0:0,mpx0:M.mpx0||0,vit:M.m||0,ref:M.ref||M.m||0,carte:null,banc:M.banc==null?4.5:M.banc,src:'poste récent',appris:null,puce:'banc'},M.poste||{});
  {const a=posteLit();POSTE.appris=a;if(a&&a.vit)POSTE.vit=a.vit;}
`;
const SUITE = `
  /* la mise en route du jeu : le cran de départ (rendu/nettete-qualite.js) */
  if(POSTE_NEUF&&POSTE.mpx0>0)POSTE.k0=Math.max(POSTE.k0,posteCran(POSTE.mpx0));
  if(M.r===0)POSTE.k0=Math.max(5,POSTE.k0);
  if(POSTE.k0>0)qlPose(POSTE.k0);H.poses=0;H.gene=0;
  let _pn=0;if(H.trace){const d9=pcDescend,m9=pcMonte,a1=function(x){return Math.round(x*10)/10;},l9=function(q,now,C,S){H.trace(a1((now-PCP.t0)/1000)+' s '+q+' cpu '+a1(C.cpu)+' carte '+a1(C.gpu)+(S?' · moy '+a1(S.moy)+' méd '+a1(S.med)+' écart '+a1(S.ecart)+' tard '+a1(S.tard*100)+' % n '+S.n+' en retard depuis '+a1((now-PCP.retT)/1000):'')+' · cran '+QL.k+' à '+a1(pcBase()));};
    pcDescend=function(now,C,S,j,g){l9(g?'UN PEU EN RETARD':'EN RETARD',now,C,S);return d9(now,C,S,j,g);};pcMonte=function(now,C){l9('marge ?',now,C);return m9(now,C);};}
  /* une image d'écran : rend false si le jeu la saute ; travail(k) fait avancer l'horloge du travail du processeur */
  function image(now,travail){
    if(CAD.ok&&cadSaute(now))return false;
    if(!CAD.on&&fpsSaute(now))return false;
    QLR.t0=performance.now();if(QLR.sN>0)qlSondeDebut();
    const rawMs=Math.min(100,now-(_pn||now)),ms9=CAD.on?Math.max(0,rawMs-(CAD.per-CAD.ecran)):rawMs;loop._ms=(loop._ms||16)*.96+ms9*.04;_pn=now;
    b1Rythme(ms9,now);QLR.a[QLR.i]=ms9;QLR.i=(QLR.i+1)%QLR.a.length;if(QLR.n<QLR.a.length)QLR.n++;
    CAD.calme=!document.hidden&&now-(loop._rebuildT||0)>(loop._rebuildD||2500)&&!loop._r30;
    b1Centiles(now);b1Echelle(now,Math.min(.05,rawMs/1000),CAD.calme,qlBornes());
    travail();
    if(CAD.ok)cadFin(now);if(QLR.sN>0)qlSonde();return true;}
  return {image:image,FPS:FPS,QL:QL,QLR:QLR,CAD:CAD,PCP:PCP,PJ:PJ,sun:sun,bloomPass:bloomPass,POSTE:POSTE,LVL:LVL,SAVE:SAVE,document:document,loop:loop,postePrevoit:postePrevoit,posteForte:posteForte,posteVitesse:posteVitesse,POSTE_K:POSTE_K,qlBornes:qlBornes,qlDpr:qlDpr,posteCran:posteCran,dbgPoste:window.dbgPoste,LISSE:LISSE,
    choisit:function(q){SAVE.d.q=q;QL.mur=0;QL.up=0;curDPR=-1;qlPose(Math.min(QL.k,QL.N_EFF));},dpr:function(){return curDPR;},mpx:function(){return innerWidth*innerHeight*curDPR*curDPR/1e6;},course:function(on){started=running=on;gameOver=!on;if(on)loop._rebuildT=H.t-2000;},pause:function(v){paused=v;}};
`;
let FAB; try { FAB = new Function('M', 'H', PRELUDE + CORPS + SUITE); } catch (e) { console.error('le code du jeu ne se monte plus dans le banc : ' + e.message); process.exit(2); }

function alea(g) { let a = g >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* UNE COURSE (ou plusieurs) sur la machine M. Le coût de la carte : g × (c + Mpx) × effets × poids de la carte du jeu ; `gene(t,r)` rend {cpu, gpu, carte} ajoutés ou multipliés à l'instant t. */
function joue(M, graine) {
  const r = alea(graine || 7), V = 1000 / (M.hz || 60), file = [];
  const H = { t: 0, memoire: M.memoire || {}, ecritures: 0, poses: 0, gene: 0, sondes: 0, q: null, aFinir: null, barriere: null, trace: opt.trace ? x => console.log('        ' + x) : null, minute(f, ms) { file.push([H.t + ms, f]); }, vide() { if (gFin > H.t) H.t = gFin; } };
  let gFin = 0, gFins = [0, 0], courses = [];
  const url = (M.url || '') + (opt.avant ? '?sans=detectpc' : '');
  if (M.m && M.r == null) { const v = FAB({ url: '' }, { t: 0, memoire: {}, minute() { }, vide() { } }).postePrevoit(M.m); M = Object.assign({}, M, { r: v.r, mpx0: v.mpx }); M.gpu = { g: M.gpu.g * [.65, .7, .8, 1][v.r], c: M.gpu.c }; } /* m : la mesure du chargement ; elle choisit le régime, et un pixel d'un régime léger coûte moins */
  const J = FAB(Object.assign({}, M, { url }), H), n0 = M.courses || 1;
  let vs = 1; const echeances = () => { for (let i = 0; i < file.length; i++)if (file[i][0] <= H.t) { const f = file.splice(i, 1)[0][1]; i = -1; f(); } };
  for (let c = 0; c < n0; c++) {
    /* 3 s de menu (l'écran se fait connaître), puis la course */
    if (M.cartes) J.LVL.cur = { id: M.cartes[c % M.cartes.length] };
    const C = { im: [], ch: [], t0: 0 }; let der = 0, etat = '', dodo = 0; const menu = H.t + 3000, dur = (M.duree || 60) * 1000; let finC = 0;
    for (; ;) {
      const ts = vs * V, enMenu = ts < menu; if (H.t < ts) H.t = ts; echeances();
      if (!enMenu && !finC) { finC = ts + dur; C.t0 = ts; J.course(true); der = 0; }
      const tc = (ts - C.t0) / 1000; if (!enMenu && M.portail) for (const p of M.portail) if (tc >= p[0] && J.LVL.cur.id !== p[1] && !(p[2] && tc >= p[2])) { J.LVL.cur = { id: p[1] }; J.loop._rebuildT = ts; H.gene += 120; }
      if (!enMenu && M.veille && dodo < M.veille.length && tc >= M.veille[dodo][0]) { const v = M.veille[dodo++]; vs += Math.round(v[1] * 1000 / V); der = 0; if (v[2]) { J.document.hidden = true; J.image(ts, function () { }); J.document.hidden = false; J.loop._rebuildT = vs * V; } continue; } /* la mise en veille : l'horloge saute ; v[2] : la page l'a su (visibilitychange) */
      const frein = !enMenu && M.frein && tc > M.frein[0] && tc < M.frein[1];
      if (!enMenu && M.cache) J.document.hidden = tc > M.cache[0] && tc < M.cache[1];
      if (!enMenu && M.choix && tc >= M.choix[0] && J.SAVE.d.q !== M.choix[1]) J.choisit(M.choix[1]);
      if (finC && ts >= finC) break;
      const g = !enMenu && M.gene ? M.gene(tc, r) || {} : {}, debut = H.t;
      const fait = J.document.hidden || (frein && vs % Math.round(1000 / V)) ? false : J.image(ts, function () {
        const poids = enMenu ? .3 : (M.poids || {})[J.LVL.cur.id] || 1, effets = J.QL.k >= J.qlBornes().kMax ? .86 * (J.LISSE.coupe ? .88 : 1) : (J.QL.k >= 5 ? .93 : 1 - .014 * J.QL.k) * (J.LISSE.coupe ? .88 : 1);
        const cpu = (M.cpu || 4) * (enMenu ? .7 : 1) * (g.cpuX || 1) * (.93 + .14 * r()) + (g.cpu || 0) + H.gene, gpu = ((M.gpu ? (M.gpu.c + J.mpx()) * M.gpu.g : 3) * effets * poids * (g.gpuX || 1)) * (.96 + .08 * r()) + (g.gpu || 0); H.gene = 0;
        const dans = M.dansChrono ? (g.autre || 0) : 0, g0 = Math.max(debut + cpu * .35, gFin); gFin = Math.max(g0 + gpu, debut + cpu + .5) + (g.autre || 0); gFins.push(gFin); gFins.shift(); H.t = debut + cpu; H.coutG = frein ? 999 : gpu + dans; /* dansChrono : une puce dont le chronomètre compte aussi ce que les autres lui prennent */
      });
      if (!enMenu && tc > 3) { if (C.fn && C.fn !== J.FPS.n) C.fnN = (C.fnN || 0) + 1; C.fn = J.FPS.n; } /* le saut d'images (une image d'écran sur n) : n doit rester celui de l'écran */
      if (fait && J.LISSE.permis && !!J.LISSE.coupe !== (J.POSTE.r === 3 && J.QL.k >= 1)) C.desaccord = (C.desaccord || 0) + 1; /* le lissage temporel et le cran posé vont ensemble, tout le temps */
      if (fait) { if (H.aFinir) { H.aFinir.fin = Math.max(gFin, H.t) + V; H.aFinir.ms = gFin - Math.max(debut, gFins[0]) > H.coutG ? H.coutG * (1 + .1 * r()) : H.coutG; H.aFinir = null; } if (H.barriere) { H.barriere.fin = gFin + 4; H.barriere = null; }
        if (!enMenu) { if (der) C.im.push([tc, ts - der]); der = ts; const e = J.QL.k + '|' + J.dpr().toFixed(3) + '|' + (J.CAD.on ? Math.round(J.CAD.per * 10) / 10 : 0); if (e !== etat) { if (etat || e !== '0|' + J.dpr().toFixed(3) + '|0') C.ch.push([+tc.toFixed(1), J.QL.k, +J.dpr().toFixed(2), J.CAD.on ? +J.CAD.per.toFixed(1) : 0]); etat = e; } } }
      else H.t += .15;
      /* l'image suivante : la première vsync où le processeur est libre et où il ne reste qu'une image dans la file de la carte (une seule en vol : M.file = 1) */
      vs = Math.max(vs + 1, Math.ceil((Math.max(H.t, M.file === 1 ? gFin : gFins[0]) - .01) / V));
    }
    J.course(false); for (let i = 0; i < 30; i++) { vs++; H.t = Math.max(H.t, vs * V); echeances(); J.image(vs * V, function () { H.t += 2; gFin = H.t + 1; gFins = [gFin, gFin]; }); }
    C.etat = [J.QL.k, +J.dpr().toFixed(2)]; C.poste = JSON.parse(H.memoire.cashcarPoste || 'null'); courses.push(C);
  }
  return { courses, H, J };
}
/* LA LECTURE D'UNE COURSE : par seconde, les images par seconde et la part d'images qui dépassent 1,6 fois la cadence du moment ; une seconde est JOUABLE au-dessus de 27 images/s avec moins de 20 % d'images en retard */
function bilan(C, hz) {
  const S = []; for (const [t, d] of C.im) { const s = t | 0; (S[s] || (S[s] = [])).push(d); }
  let premiere = -1, mauvaises = 0; const J = [];
  for (let s = 0; s < S.length; s++) { const a = S[s] || []; const ips = a.length, m = a.slice().sort((x, y) => x - y)[a.length >> 1] || 999, tard = a.filter(d => d > Math.max(1.45 * m, 26)).length / Math.max(1, a.length), ok = ips >= 27 && tard < .2; J[s] = ok; if (!ok) mauvaises++; }
  for (let s = J.length - 1; s >= 0; s--) if (!J[s]) { premiere = s + 1; break; } if (premiere < 0) premiere = 0;
  /* le va-et-vient : combien de fois la résolution, puis la cadence, changent de SENS */
  const sens = i => { let d = 0, n = 0, v = null; for (const c of C.ch) { const x = i === 2 ? c[2] : -(c[3] || 16); if (v != null && Math.abs(x - v) > .005) { const q = x > v ? 1 : -1; if (d && q !== d) n++; d = q; } v = x; } return n; };
  const moy = (a, b) => { let n = 0; for (const [t] of C.im) if (t >= a && t < b) n++; return +(n / (b - a)).toFixed(1); }, D = C.im.length ? C.im[C.im.length - 1][0] : 1;
  return { ips5: moy(0, 5), ips15: moy(5, 15), ipsFin: moy(Math.max(0, D - 15), D), mauvaises, jouable: premiere, ch: C.ch.length, vvR: sens(2), vvC: sens(3), fin: C.ch.length ? C.ch[C.ch.length - 1].slice(1) : [0, null, 0] };
}

/* LES MACHINES. gpu : {g : ms par Mpx, c : part fixe en Mpx} ; cpu : ms de travail par image ; hz : l'écran ; exige : ce qui doit être vrai (B = bilan, R = résultat brut) ; */
const pic = (tc, r, tous, ms) => (tc % tous < .02 ? { cpu: ms } : {});
const INTACT = (B, R) => B.ch === 0 && R.H.poses === 0 && R.H.ecritures === 0;
const MACHINES = [
  ['PC rapide, 60 Hz', { cpu: 4, gpu: { g: 2, c: .8 }, duree: 180 }, (B, R) => INTACT(B, R) && R.H.sondes === 0],
  ['PC rapide, 144 Hz', { cpu: 4, gpu: { g: 2, c: .8 }, hz: 144, duree: 120 }, (B, R) => INTACT(B, R) && R.H.sondes === 0],
  ['PC rapide, 240 Hz', { cpu: 4, gpu: { g: 2, c: .8 }, hz: 240, duree: 60 }, (B, R) => INTACT(B, R) && R.H.sondes === 0],
  ['PC rapide, 75 Hz', { cpu: 5, gpu: { g: 2.5, c: .8 }, hz: 75, duree: 60 }, (B, R) => INTACT(B, R) && R.H.sondes === 0],
  ['PC juste assez rapide (15 ms sur 16,7), 60 Hz', { cpu: 6, gpu: { g: 5.25, c: .6 }, duree: 180 }, INTACT],
  ['PC rapide, un pic isolé de 250 ms toutes les 7 s', { cpu: 4, gpu: { g: 2, c: .8 }, duree: 120, gene: (t, r) => pic(t, r, 7, 250) }, INTACT],
  ['PC rapide, un pic de 1,5 s à 20 s', { cpu: 4, gpu: { g: 2, c: .8 }, gene: t => t > 20 && t < 20.02 ? { cpu: 1500 } : {} }, INTACT],
  ['PC rapide, les programmes se compilent pendant 4 s', { cpu: 4, gpu: { g: 2, c: .8 }, gene: (t, r) => t < 4 && r() < .3 ? { cpu: 60 + 180 * r() } : {} }, INTACT],
  ['PC rapide, compilation très dure pendant 5 s', { cpu: 4, gpu: { g: 2, c: .8 }, gene: (t, r) => t < 5 && r() < .6 ? { cpu: 80 + 220 * r() } : {} }, INTACT],
  ['PC rapide, un autre programme prend le processeur 3 s', { cpu: 4, gpu: { g: 2, c: .8 }, gene: (t, r) => t > 15 && t < 18 && r() < .6 ? { cpu: 25 * r() + 8 } : {} }, INTACT],
  ['PC rapide, un autre programme prend la carte 40 s', { cpu: 4, gpu: { g: 2, c: .8 }, duree: 120, gene: (t, r) => t > 15 && t < 55 ? { autre: 14 + 14 * r() } : {} }, (B, R) => B.ch <= 4 && R.H.poses === 0 && B.fin[2] === 0 && R.J.QL.k === 0],
  ['PC rapide, un autre programme prend la carte 40 s, et le chronomètre le compte (Windows)', { cpu: 4, ref: 2.5, dansChrono: 1, gpu: { g: 2, c: .8 }, duree: 120, gene: (t, r) => t > 15 && t < 55 ? { autre: 14 + 14 * r() } : {} }, (B, R) => B.ch <= 2 && B.vvR === 0 && R.H.poses === 0 && B.fin[2] === 0 && R.J.QL.k === 0 && R.courses[0].im.filter(x => x[0] > 66).every(x => x[1] < 20)], /* les pixels ne bougent pas, et 60 est revenu dix secondes après son départ */
  ['PC rapide, écran bridé à 30 Hz (économie d\'énergie)', { cpu: 4, gpu: { g: 2, c: .8 }, hz: 30, duree: 60 }, INTACT],
  ['PC moyen (20 ms), écran bridé à 30 Hz', { cpu: 5, gpu: { g: 7.5, c: .6 }, hz: 30, duree: 90 }, (B, R) => B.ch <= 2 && R.J.QL.k === 0 && !R.J.CAD.on],
  ['PC rapide, écran à 50 Hz', { cpu: 5, gpu: { g: 4, c: .8 }, hz: 50, duree: 60 }, INTACT],
  ['carte moyenne (16,5 ms), écran à 50 Hz : elle le tient, tous les pixels', { cpu: 5, gpu: { g: 6.18, c: .6 }, hz: 50, duree: 120 }, (B, R) => B.ch <= 2 && R.J.QL.k === 0 && !R.J.CAD.on && B.ipsFin >= 49],
  ['carte lente (26 ms), écran à 50 Hz : moins de pixels, jamais 25 images/s', { cpu: 5, gpu: { g: 9.74, c: .6 }, hz: 50, duree: 120 }, (B, R) => B.ch <= 2 && B.vvR <= 1 && !R.J.CAD.on && B.ipsFin >= 48], /* (25/12) elle rendait tous ses pixels à « l'écran à 50 Hz », puis tombait à 25 */
  ['carte lente (28 ms), écran à 240 Hz : le saut d\'images reste celui de l\'écran', { cpu: 5, gpu: { g: 10.5, c: .6 }, hz: 240, duree: 120 }, (B, R) => B.ch <= 3 && B.vvR <= 1 && !R.courses[0].fnN && B.ipsFin >= 55],
  ['Chrome arrête la page une seconde, deux fois (la carte prise ailleurs)', { cpu: 5, gpu: { g: 5.6, c: .6 }, duree: 90, veille: [[20, 1], [45, 1.2]] }, (B, R) => B.ch === 0 && R.J.QL.k === 0], /* (25/12) plus de trois images en attente d'affichage : Chrome ne redonne la main qu'une seconde plus tard */
  ['Chrome tient la page à une image par seconde dès le départ, 25 s, carte libre', { cpu: 6, m: 9.6, gpu: { g: 7.5, c: .6 }, duree: 70, frein: [0, 25] }, (B, R) => B.ch <= 1 && B.fin[0] <= 7 && B.ipsFin >= 55], /* (25/12, mesuré aux grottes) nos images n'y sont pour rien : rien ne bouge, et tout est là quand il relâche */
  ['PC rapide, l\'onglet caché 20 s', { cpu: 4, gpu: { g: 2, c: .8 }, duree: 60, cache: [20, 40] }, INTACT],
  ['PC rapide, la fenêtre recouverte 30 s : une image par seconde, sans que la page le sache', { cpu: 4, gpu: { g: 2, c: .8 }, duree: 90, frein: [20, 50] }, INTACT], /* VU le 25/12 dans un navigateur : « carte 999 ms », cran 11, régime baissé pour la visite suivante */
  ['carte modeste, la fenêtre recouverte 40 s', { cpu: 5, m: 9.6, gpu: { g: 9.6, c: .55 }, duree: 120, frein: [30, 70] }, (B, R) => B.ch <= 4 && B.vvR <= 1 && B.ipsFin >= 55 && !(R.courses[0].poste && R.courses[0].poste.de != null)],
  /* LA MISE EN VEILLE (25/12/2026) : l'horloge saute, puis le PC se réveille lentement (la carte à basse vitesse, tous les programmes qui repartent) */
  ['PC rapide, en veille 60 s, réveil lent pendant 4 s', { cpu: 4, gpu: { g: 2, c: .8 }, duree: 150, veille: [[30, 60]], gene: (t, r) => t > 90 && t < 94 ? { cpuX: 3, gpuX: 3.2, cpu: r() < .2 ? 60 * r() : 0 } : {} }, INTACT],
  ['PC rapide, l\'onglet quitté 60 s, retour lent pendant 4 s', { cpu: 4, gpu: { g: 2, c: .8 }, duree: 150, veille: [[30, 60, 1]], gene: (t, r) => t > 90 && t < 94 ? { cpuX: 3, gpuX: 3.2, cpu: r() < .2 ? 60 * r() : 0 } : {} }, INTACT],
  ['carte modeste bien réglée, en veille 60 s, réveil lent pendant 4 s : rien ne bouge', { cpu: 5, m: 9.6, gpu: { g: 9.6, c: .55 }, duree: 180, veille: [[40, 60]], gene: (t, r) => t > 100 && t < 104 ? { cpuX: 3, gpuX: 2.4, cpu: r() < .2 ? 60 * r() : 0 } : {} }, (B, R) => R.courses[0].ch.every(c => c[0] < 40) && B.ch <= 3 && B.ipsFin >= 55],
  ['carte modeste, cinq changements d\'onglet de 10 s, chaque retour lent pendant 3 s', { cpu: 5, m: 9.6, gpu: { g: 9.6, c: .55 }, duree: 200, veille: [[30, 10, 1], [60, 10, 1], [90, 10, 1], [120, 10, 1], [150, 10, 1]], gene: (t, r) => [40, 70, 100, 130, 160].some(q => t > q && t < q + 3) ? { cpuX: 2.5, gpuX: 2.2 } : {} }, (B, R) => R.courses[0].ch.every(c => c[0] < 30) && B.ch <= 3 && B.ipsFin >= 55],
  ['PC rapide, réveil très lent (25 s de mises à jour), deux courses de suite : l\'image et le régime ne bougent pas', { cpu: 4, gpu: { g: 2, c: .8 }, duree: 150, courses: 2, veille: [[30, 60]], gene: (t, r) => t > 90 && t < 115 ? { cpuX: 3.5 + 2 * r(), cpu: r() < .3 ? 40 * r() : 0 } : {} }, (B, R) => R.H.poses === 0 && B.fin[2] === 0 && B.vvC <= 1 && !R.courses.some(c => c.poste && (c.poste.de != null || c.poste.av))],
  ['carte lente, le joueur choisit HAUTE à 20 s : tous les pixels, et le lissage revient', { cpu: 5, gpu: { g: 9.6, c: .55 }, duree: 40, choix: [20, 'haute'] }, (B, R) => R.J.QL.k === 0 && !R.J.LISSE.coupe],
  ['carte moyenne au MAX, un cran déjà posé au chargement', { cpu: 5, m: 5.2, r: 3, mpx0: 1.5, gpu: { g: 5.2, c: .6 }, duree: 60 }, (B, R) => B.ch <= 3 && B.vvR <= 1],
  ['carte lente (25 ms)', { cpu: 5, gpu: { g: 9.6, c: .55 }, duree: 120 }, B => B.jouable <= 3 && B.ch <= 3 && B.vvR <= 1 && B.ipsFin >= 55],
  ['carte lente (25 ms), une seule image en vol', { cpu: 5, gpu: { g: 9.6, c: .55 }, duree: 120, file: 1 }, B => B.jouable <= 3 && B.ch <= 3 && B.vvR <= 1 && B.ipsFin >= 55],
  ['carte lente (25 ms), 144 Hz', { cpu: 5, gpu: { g: 9.6, c: .55 }, hz: 144, duree: 120 }, B => B.jouable <= 3 && B.ch <= 3 && B.vvR <= 1 && B.ipsFin >= 47],
  ['carte lente (25 ms), sans chronomètre (Firefox)', { cpu: 5, gpu: { g: 9.6, c: .55 }, duree: 120, chrono: false }, B => B.jouable <= 4 && B.ch <= 4 && B.vvR <= 1 && B.ipsFin >= 28],
  ['carte très lente (60 ms)', { cpu: 6, gpu: { g: 23, c: .55 }, duree: 120 }, B => B.jouable <= 4 && B.ch <= 3 && B.vvR <= 1 && B.ipsFin >= 28],
  ['carte très lente (60 ms), 120 Hz', { cpu: 6, gpu: { g: 23, c: .55 }, hz: 120, duree: 120 }, B => B.jouable <= 4 && B.ch <= 3 && B.vvR <= 1 && B.ipsFin >= 28],
  ['carte très lente (60 ms), sans chronomètre', { cpu: 6, gpu: { g: 23, c: .55 }, duree: 120, chrono: false }, B => B.jouable <= 5 && B.ch <= 4 && B.vvR <= 1 && B.ipsFin >= 28],
  ['carte hors de portée (160 ms)', { cpu: 12, gpu: { g: 62, c: .55 }, duree: 120 }, B => B.ch <= 3 && B.vvR <= 1 && B.fin[0] >= 9],
  ['carte limite (15 à 18 ms selon le décor)', { cpu: 5, gpu: { g: 6.2, c: .6 }, duree: 300, gene: t => ({ gpuX: 1 + .09 * Math.sin(t / 7) }) }, B => B.ch <= 4 && B.vvR <= 1 && B.mauvaises <= 12],
  ['carte limite, décor très changeant (±25 %)', { cpu: 5, gpu: { g: 7, c: .6 }, duree: 300, gene: t => ({ gpuX: 1 + .25 * Math.sin(t / 9) }) }, B => B.ch <= 5 && B.vvR <= 1 && B.mauvaises <= 20],
  ['carte lente, les programmes se compilent pendant 4 s', { cpu: 5, gpu: { g: 9.6, c: .55 }, duree: 90, gene: (t, r) => t < 4 && r() < .2 ? { cpu: 60 + 160 * r() } : {} }, B => B.jouable <= 7 && B.ch <= 3 && B.vvR <= 1 && B.ipsFin >= 55],
  ['processeur lent (21 ms)', { cpu: 21, gpu: { g: 2, c: .8 }, banc: 11, duree: 120 }, (B, R) => B.jouable <= 3 && B.ch <= 1 && R.J.QL.k === 0 && B.ipsFin >= 28],
  ['processeur lent (21 ms), banc du chargement bon', { cpu: 21, gpu: { g: 2, c: .8 }, banc: 5, duree: 120 }, (B, R) => B.jouable <= 7 && B.ch <= 1 && R.J.QL.k === 0 && B.ipsFin >= 28],
  ['processeur lent (21 ms), 144 Hz', { cpu: 21, gpu: { g: 2, c: .8 }, banc: 11, hz: 144, duree: 120 }, (B, R) => B.jouable <= 3 && B.ch <= 2 && R.J.QL.k === 0 && B.ipsFin >= 34],
  ['processeur très lent (45 ms)', { cpu: 45, gpu: { g: 2, c: .8 }, banc: 19, duree: 120 }, (B, R) => B.ch <= 1 && R.J.QL.k === 0 && R.courses[0].poste && R.courses[0].poste.r === 2],
  ['processeur ET carte lents (18 et 30 ms)', { cpu: 18, gpu: { g: 11.5, c: .55 }, banc: 10, duree: 120 }, B => B.jouable <= 4 && B.ch <= 3 && B.vvR <= 1 && B.ipsFin >= 28],
  ['carte modeste, la page se compose sur la même carte (4 ms que le chronomètre ne compte pas)', { cpu: 5, m: 11.5, gpu: { g: 13.5, c: .6 }, duree: 180, gene: (t, r) => ({ autre: 3.5 + r() }) }, B => B.jouable <= 6 && B.ch <= 2 && B.vvR === 0 && B.ipsFin >= 55], /* MESURÉ le 25/12 sur la FirePro W4100 : « carte 17+4 ms », puis une remontée pour rien à 8 s */
  ['Jade sur une carte modeste : le départ de la route est léger, la suite pèse moitié plus', { cpu: 6, m: 11.5, gpu: { g: 11.5, c: .6 }, carte: 'jade', poids: { jade: 2.4 }, duree: 150, gene: (t, r) => ({ autre: 2 + r(), gpuX: t < 9 ? .68 : 1 + .06 * Math.sin(t / 6) }) }, B => B.ch <= 3 && B.vvR === 0 && B.ipsFin >= 28], /* MESURÉ le 25/12 sur la FirePro W4100 : 91 % → 100 % à 3 s, défait à 8 s */
  ['canyon sur une carte modeste : 15 ms d\'image et 6 de page, jamais un « autre programme »', { cpu: 5, m: 11.5, gpu: { g: 11.2, c: .6 }, carte: 'canyon', poids: { canyon: 1.3 }, duree: 180, gene: (t, r) => ({ autre: 5 + 2 * r() }) }, B => B.jouable <= 7 && B.ch <= 3 && B.vvR === 0 && B.vvC === 0 && B.ipsFin >= 28], /* MESURÉ le 25/12 sur la FirePro W4100 : la cadence prise à 9,7 s seulement, 60 essayé à 18 s, défait à 20,6 s */
  ['carte lente, partagée avec un autre programme (+10 ms, toujours)', { cpu: 5, gpu: { g: 9.6, c: .55 }, duree: 180, gene: (t, r) => ({ autre: 6 + 8 * r() }) }, B => B.mauvaises <= 6 && B.ch <= 6 && B.vvR <= 1 && B.ipsFin >= 28], /* les pixels ne remontent pas pour un gêneur ; 60 s'essaie à 12 s, puis 1, 2, 4 minutes plus tard */
  ['carte lente, un autre programme les 30 premières secondes', { cpu: 5, gpu: { g: 9.6, c: .55 }, duree: 180, gene: (t, r) => (t < 30 ? { autre: 10 + 12 * r() } : {}) }, B => B.mauvaises <= 6 && B.ch <= 6 && B.vvR <= 1 && B.ipsFin >= 55], /* le gêneur parti, 60 revient */
  ['carte rapide (9 ms), un autre programme dans son chronomètre 25 s', { cpu: 5, gpu: { g: 3.4, c: .7 }, duree: 150, dansChrono: true, gene: (t, r) => (t > 20 && t < 45 ? { autre: 10 + 16 * r() } : {}) }, (B, R) => B.ch <= 5 && B.vvR <= 1 && B.ipsFin >= 55 && R.J.mpx() >= 1.6],
  ['carte moyenne (13 ms) toujours partagée, deux courses de suite puis une troisième', { cpu: 5, gpu: { g: 5, c: .6 }, duree: 60, courses: 3, gene: (t, r) => ({ autre: 5 + 9 * r() }) }, (B, R) => { const b = R.courses.map(c => bilan(c)); return b[2].jouable <= 2 && b[2].ch <= 4 && b.every(x => x.vvR <= 1); }],
  ['nuages puis Jade (2,6 fois plus lourde) puis nuages puis Jade', { cpu: 6, gpu: { g: 5.6, c: .55 }, duree: 200, poids: { jade: 2.6 }, portail: [[50, 'jade', 100], [100, 'nuages', 150], [150, 'jade']] }, B => B.mauvaises <= 8 && B.vvR <= 4],
  ['Jade d\'abord, trois courses de suite', { cpu: 8, gpu: { g: 9.6, c: .8 }, carte: 'jade', poids: { jade: 1.8 }, duree: 60, courses: 3 }, (B, R) => R.courses.map(c => bilan(c)).slice(1).every(b => b.jouable <= 1 && b.ch <= 3)],
  ['carte très lente, trois courses sur trois cartes du jeu différentes', { cpu: 6, gpu: { g: 23, c: .55 }, duree: 60, courses: 3, cartes: ['nuages', 'canyon', 'espace'], poids: { canyon: 1.1, espace: .95 } }, (B, R) => R.courses.map(c => bilan(c)).slice(1).every(b => b.jouable <= 1 && b.ch <= 3)],
  ['régime LÉGER avec beaucoup de marge (5 ms) : il remonte d\'un régime', { cpu: 4, gpu: { g: 2.8, c: .6 }, r: 1, banc: 4.5, duree: 100 }, (B, R) => B.ch === 0 && R.courses[0].poste && R.courses[0].poste.r === 2],
  ['régime LÉGER à 13 ms : il y reste', { cpu: 4, gpu: { g: 7.2, c: .6 }, r: 1, banc: 4.5, duree: 100 }, (B, R) => B.ch === 0 && !(R.courses[0].poste && R.courses[0].poste.r > 1)],
  ['puce bien classée (s = 6) : nuages, puis Jade par un portail', { cpu: 6, m: 6, gpu: { g: 6, c: .6 }, duree: 100, poids: { jade: 2.4 }, portail: [[40, 'jade', 80], [80, 'nuages']] }, B => B.mauvaises <= 2 && B.ch <= 5 && B.vvR <= 2 && B.fin[0] === 0 && B.fin[2] === 0],
  ['puce Intel ancienne (s = 9), première course', { cpu: 7, m: 8.9, gpu: { g: 8.9, c: .6 }, duree: 100 }, B => B.jouable <= 1 && B.ch <= 3 && B.vvR <= 1 && B.ipsFin >= 55],
  ['puce Intel ancienne (s = 9), première course sur Jade', { cpu: 9, m: 8.9, gpu: { g: 8.9, c: .6 }, duree: 100, carte: 'jade', poids: { jade: 2.4 } }, B => B.jouable <= 1 && B.ch <= 3 && B.vvR <= 1 && B.ipsFin >= 28],
  ['mesure deux fois trop pessimiste (la carte était occupée au chargement)', { cpu: 5, m: 9.6, gpu: { g: 4.8, c: .6 }, duree: 100 }, (B, R) => B.mauvaises === 0 && B.ch <= 3 && B.vvR <= 1 && B.ipsFin >= 55 && R.J.QL.k === 0],
  ['mesure deux fois trop optimiste', { cpu: 5, m: 4.8, gpu: { g: 9.6, c: .6 }, duree: 100 }, B => B.jouable <= 3 && B.ch <= 3 && B.vvR <= 1 && B.ipsFin >= 55],
  ['puce ancienne (s = 11,5), un autre programme prend la moitié du temps de la carte', { cpu: 6, m: 11.5, gpu: { g: 11.5, c: .6 }, duree: 60, gene: (t, r) => ({ autre: 14 + 10 * r() }) }, B => B.mauvaises <= 4 && B.ch <= 4 && B.vvR <= 1 && B.ipsFin >= 28],
  ['puce ancienne (s = 11,5), les programmes se compilent pendant 4 s', { cpu: 6, m: 11.5, gpu: { g: 11.5, c: .6 }, duree: 100, gene: (t, r) => t < 4 && r() < .5 ? { cpu: 25 + 60 * r() } : {} }, B => B.mauvaises <= 6 && B.ch <= 4 && B.vvR === 0 && B.ipsFin >= 55],
  ['un jeu ouvert à côté prend les trois quarts de la carte', { cpu: 5, m: 5, gpu: { g: 20, c: .6 }, duree: 60, courses: 2 }, (B, R) => { const a = (R.courses[R.courses.length - 1].poste || {}); return B.jouable <= 3 && !(a.cartes && a.cartes.nuages) && !(a.vit > 10.1); }],
  ['rendu logiciel (500 ms)', { cpu: 30, gpu: { g: 900, c: .3 }, r: 0, logiciel: true, mpx0: .2, banc: 6, duree: 120 }, B => B.ch <= 3 && B.vvR === 0],
  ['écran 4K, carte moyenne (30 ms à 2 Mpx)', { cpu: 5, gpu: { g: 11.7, c: .55 }, w: 1920, h: 1080, dpr: 2, duree: 120 }, B => B.jouable <= 3 && B.ch <= 3 && B.vvR <= 1 && B.ipsFin >= 28],
  ['Mac (résolution fixe), carte lente (25 ms)', { cpu: 5, gpu: { g: 9.6, c: .55 }, fixe: true, duree: 120 }, (B, R) => R.H.poses === 0 && B.ch <= 3 && B.ipsFin >= 28],
  ['IMAGE = HAUTE sur une carte lente : jamais baissé', { cpu: 5, gpu: { g: 9.6, c: .55 }, q: 'haute', duree: 60 }, (B, R) => R.H.poses === 0 && R.J.QL.k === 0],
];
/* LA PUCE INTEL P530 (vitesse 9,6), première course sur chaque carte du jeu ; `x` : la carte du jeu pèse 0,8 à 1,7 fois ce que le jeu croit (25/12/2026 ; en vrai, partagée, une image y prend 16 à 22 ms de puce aux réglages légers) */
for (const [c, w] of [['nuages', 1], ['espace', 1], ['ville', 1.1], ['crypto', 1.15], ['grotte', 1.2], ['canyon', 1.3], ['jade', 2.4]]) for (const x of [.8, 1, 1.3, 1.7]) {
  if (x === 1) for (const m of [15, 9.6]) MACHINES.push(['puce Intel P530 telle que mesurée libre, ' + c + (m === 15 ? '' : ' (sans la mesure du chargement)'), { cpu: 7, m, r: 2, mpx0: 1.06, w: 844, h: 437, dpr: 2.25, gpu: { g: 10.4, c: .6 }, carte: c, poids: { [c]: w }, duree: 90, gene: (t, r) => ({ autre: 5 + 4 * r(), gpuX: 1 + .1 * Math.sin(t / 5) }) }, (B, R) => (m === 15 ? B.jouable <= 10 && B.ch <= 5 && B.vvR === 0 && B.vvC === 0 : B.mauvaises <= 10 && B.ch <= 7 && B.vvR <= 1 && B.vvC <= 4) && B.ipsFin >= 27]); /* sans la mesure du chargement (limites connues) : l'image descend à 1 s et remonte une fois, pour de bon, vers 27 s ; ou 60 s'essaie deux fois en 90 s, une seconde à chaque fois. LIMITE CONNUE : un départ à 60 qui tient 41 à 50 images/s ne passe à 30 régulières qu'après 5 à 9 s. MESURÉ le 25/12 à 8 h, les autres programmes à 0 % : 18 à 22 ms de dessin au chronomètre à 82 % des pixels, plus 5 à 10 ms pour la page ; 27,5 images/s régulières (écran à 55 Hz) */
  if (x === 1) for (const [quoi, monte] of [['tout du long', 0], ['de plus en plus', 1]]) MACHINES.push(['puce Intel P530 partagée ' + quoi + ', ' + c, { cpu: c === 'jade' ? 12 : 8, m: 9.6, dansChrono: 1, gpu: { g: 9.6, c: .6 }, carte: c, poids: { [c]: w }, duree: 60, gene: (t, r) => ({ autre: monte && t < 3 ? 3 + 8 * r() : 10 + 22 * r() }) }, B => B.ch <= 6 && B.vvR === 0 && B.vvC === 0]); /* MESURÉ le 25/12 (48 à 70 % de la puce prise par d'autres, comptés par le chronomètre) : l'image baissait, remontait en passant à 30, rebaissait ; chaque changement de taille coûte 90 à 250 ms */
  MACHINES.push(['puce Intel P530 seule, ' + c + (x === 1 ? '' : x < 1 ? ' (plus légère que prévu)' : ' (' + Math.round(x * 100 - 100) + ' % plus lourde que prévu)'), { cpu: c === 'jade' ? 12 : 6, m: 9.6, gpu: { g: 9.6, c: .6 }, carte: c, poids: { [c]: w * x }, duree: 90, gene: (t, r) => ({ autre: 2 + 2 * r(), gpuX: 1 + .08 * Math.sin(t / 6) }) }, B => B.jouable <= 4 && B.ch <= 4 && B.vvR === 0 && B.vvC <= 1 && B.ipsFin >= 28]);
}
(async () => {
const G = +(opt.graines || 3); let casse = 0, n = 0; const T0 = Date.now(), L = (s, k) => String(s).padEnd(k), D = (s, k) => String(s).padStart(k);
const LISTE = MACHINES.filter(m => !filtre || m[0].toLowerCase().includes(filtre)); n = LISTE.length;
/* LA GRILLE (--grille ; --hz=120,144 ; --ms=12,14,16 ; --dpr=2 ; --ecran=3840x2160) : écran × coût d'une image entière. Pour chaque case : les images par seconde à la fin, les réglages changés, les va-et-vient, la part d'images de travers
   (plus de 1,4 fois la médiane) sur la dernière minute, le cran et la cadence où ça se pose. Une case fautive (un va-et-vient de trop, moins de 27 images/s) porte un ✘. */
if (opt.grille) { const HZ = String(opt.hz || '50,60,75,90,100,120,144,165,180,240').split(',').map(Number), MS = String(opt.ms || '8,11,12.5,13.5,14.5,15.5,16.5,17.5,19,21,24,28,35,50').split(',').map(Number), dpr = +(opt.dpr || 1), [w, h] = String(opt.ecran || '1920x1080').split('x').map(Number), px = Math.min(w * h * dpr * dpr >= 4.5e6 ? 2 : 3.2, w * h * dpr * dpr / 1e6); let mal = 0;
  for (const hz of HZ) { console.log('— écran ' + w + '×' + h + ', ' + hz + ' Hz' + (dpr > 1 ? ', densité ' + dpr : '')); for (const ms of MS) { let P = null; for (let g = 1; g <= G; g++) { const M = { cpu: 5, gpu: { g: ms / (.6 + px), c: .6 }, hz, dpr, w, h, duree: +(opt.duree || 150), gene: t => ({ gpuX: 1 + .07 * Math.sin(t / 7) }) }, X = joue(Object.assign({}, M, { memoire: {} }), g * 7919), B = bilan(X.courses[0], hz), D = X.courses[0].im.filter(x => x[0] > M.duree - 60).map(x => x[1]), m = D.slice().sort((a, b) => a - b)[D.length >> 1]; B.trav = Math.round(100 * D.filter(d => d > 1.4 * m || d < m / 1.4).length / D.length); B.med = m; B.k = X.J.QL.k; B.per = X.J.CAD.on ? X.J.CAD.per : 0; B.J = X.J.PCP.J; B.fnN = X.courses[0].fnN || 0; if (!P || B.vvR + B.vvC > P.vvR + P.vvC || (B.vvR + B.vvC === P.vvR + P.vvC && B.ch > P.ch)) P = B; }
      const ko = P.vvR > 1 || P.vvC > 1 || P.ch > 4 || (P.ipsFin < 27 && ms < 60); if (ko) mal++; console.log((ko ? '  ✘ ' : '    ') + D(ms, 5) + ' ms : ' + D(P.ipsFin, 5) + ' i/s · médiane ' + D(P.med.toFixed(1), 5) + ' · de travers ' + D(P.trav, 3) + ' % · réglages ' + P.ch + ' · va-et-vient ' + P.vvR + ',' + P.vvC + (P.fnN ? ' · saut d\'images changé ' + P.fnN + ' fois' : '') + ' · cran ' + D(P.k, 2) + (P.per ? ' à ' + P.per.toFixed(1) + ' ms' : '') + (ko || opt.journal ? '\n          ' + JSON.stringify(P.J) : '')); } }
  console.log(mal ? '✘ ' + mal + ' case(s) fautive(s)' : '✔ aucune case fautive'); process.exitCode = mal ? 1 : 0; return; }
if (FIL.isMainThread) console.log(L('', 62) + ' i/s 0-5  5-15   fin │ jouable après │ s. mauvaises │ réglages │ va-et-vient (rés., cadence) │ sondes');
function passe([nom, M, exige]) { /* une machine, tous ses tirages : ses lignes, et si une exigence casse */
  const T = []; let pire = null; const faux = [];
  for (let g = 1; g <= G; g++) { const R = joue(Object.assign({}, M, { memoire: {} }), g * 7919), B = bilan(R.courses[0], M.hz); let ok = true; try { ok = opt.avant ? true : !!exige(B, R) && !R.courses.some(c => c.desaccord); if (!opt.avant && R.courses.some(c => c.desaccord)) B.mot = 'lissage désaccordé du cran'; } catch (e) { ok = false; } if (!ok) faux.push(g); if (!pire || !ok) pire = [R, B]; }
  const [R, B] = pire;
  T.push((faux.length ? '✘ ' : '✔ ') + L(nom, 60) + D(B.ips5, 8) + D(B.ips15, 6) + D(B.ipsFin, 6) + ' │' + D(B.jouable + ' s', 14) + ' │' + D(B.mauvaises, 13) + ' │' + D(B.ch, 9) + ' │' + D(B.vvR + ', ' + B.vvC, 28) + ' │' + D(R.H.sondes, 6) + (faux.length ? '   (tirages ' + faux.join(',') + ')' : ''));
  if (opt.journal || faux.length) R.courses.forEach((C, i) => { const b = bilan(C, M.hz); T.push('      ' + (R.courses.length > 1 ? 'course ' + (i + 1) + ' (jouable après ' + b.jouable + ' s) : ' : '') + C.ch.map(c => c[0] + ' s → cran ' + c[1] + ' (' + c[2] + ')' + (c[3] ? ' à ' + c[3] + ' ms' : '')).join(' · ')); if (i === R.courses.length - 1) { T.push('      journal : ' + JSON.stringify(R.J.PCP.J)); if (C.poste) T.push('      appris  : ' + JSON.stringify(Object.assign({}, C.poste, { t: undefined }))); } });
  return { T, faux: faux.length };
}
/* les machines se répartissent sur des fils (chacune ne dépend d'aucune autre) ; --fils=1, ou --trace : tout dans l'ordre, dans un seul */
const NF = opt.trace ? 1 : Math.max(1, Math.min(LISTE.length, +(opt.fils || 6)));
if (!FIL.isMainThread) { for (let i = FIL.workerData.i; i < LISTE.length; i += FIL.workerData.nf) FIL.parentPort.postMessage([i, passe(LISTE[i])]); return; }
if (NF === 1) { for (const m of LISTE) { const r = passe(m); if (r.faux) casse++; console.log(r.T.join('\n')); } }
else { const R = []; let vu = 0; const sort = () => { while (R[vu]) { if (R[vu].faux) casse++; console.log(R[vu].T.join('\n')); vu++; } };
  await Promise.all(Array.from({ length: NF }, (_, i) => new Promise((ok, non) => { const w = new FIL.Worker(__filename, { workerData: { arg, i, nf: NF } }); w.on('message', m => { R[m[0]] = m[1]; sort(); }); w.on('error', non); w.on('exit', ok); }))); }
/* LE CLASSEMENT DES CARTES : plus une carte est lente, moins on lui en demande, jamais l'inverse ; les cartes fortes ne sont pas mesurées ; une carte à la limite ne change pas de régime d'une visite à l'autre */
{ const J = FAB({ url: '' }, { t: 0, memoire: {}, minute() { }, vide() { } }), faux = []; let av = null;
  for (let m = .3; m < 200; m *= 1.05) { const v = J.postePrevoit(m); if (av && (v.r > av.r || (v.r === av.r && (v.mpx || 9) > (av.mpx || 9) + 1e-9))) faux.push('pas monotone à s = ' + m.toFixed(1)); av = v; }
  const F = ['ANGLE (NVIDIA, NVIDIA GeForce RTX 4070 Direct3D11 vs_5_0 ps_5_0, D3D11)', 'ANGLE (NVIDIA, NVIDIA GeForce GTX 1660 SUPER Direct3D11 vs_5_0 ps_5_0, D3D11)', 'ANGLE (AMD, AMD Radeon RX 6700 XT Direct3D11 vs_5_0 ps_5_0, D3D11)', 'Apple M2', 'ANGLE (Intel, Intel(R) Arc(TM) A770 Graphics Direct3D11)'],
    P = ['ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11 vs_5_0 ps_5_0, D3D11)', 'ANGLE (AMD, AMD FirePro W4100 Direct3D11 vs_5_0 ps_5_0, D3D11)', 'NVIDIA GeForce GTX 980, or similar', 'Radeon HD 3200 Graphics, or similar', '', 'ANGLE (NVIDIA, NVIDIA GeForce GT 1030 Direct3D11)', 'ANGLE (Intel, Intel(R) Iris(R) Xe Graphics Direct3D11)', 'ANGLE (AMD, AMD Radeon(TM) Graphics Direct3D11)'];
  for (const p of F) if (!J.posteForte(p)) faux.push('mesurée à tort : ' + p); for (const p of P) if (J.posteForte(p)) faux.push('crue forte à tort : ' + p);
  for (const [m, r, nom] of [[3.2, 3, 'une puce intégrée récente (3,2)'], [9.6, 2, 'la puce Intel P530 (9,6)'], [11.5, 1, 'la FirePro W4100 (11,5)'], [120, 0, 'le rendu logiciel (120)']]) if (J.postePrevoit(m).r !== r) faux.push(nom + ' au régime ' + J.postePrevoit(m).r);
  for (let m = 2; m < 40; m *= 1.03) { const hasard = alea(m * 1000); let r = J.postePrevoit(m).r, n9 = 0, sens = 0; for (let v = 0; v < 12; v++) { const q = J.postePrevoit(m * (.9 + .2 * hasard()), r).r; if (q !== r) { const d = Math.sign(q - r); if (sens && d !== sens) n9++; sens = d; } r = q; } if (n9) faux.push('va-et-vient de régime à s = ' + m.toFixed(1) + ' (±10 % d\'une visite à l\'autre)'); }
  /* les familles : le nom que Chrome donne à la puce, le régime attendu à 1920×1080 ; et une mesure fausse d'un facteur trois (carte occupée, puce endormie) ne déplace que d'un régime */
  const N = [['Intel, Intel(R) UHD Graphics 620 (0x00005917)', 2], ['Intel, Intel(R) HD Graphics 520 (0x00001916)', 2], ['Intel, Mesa Intel(R) UHD Graphics 620 (KBL GT2)', 2], ['Intel, Intel(R) HD Graphics 4000 (0x00000166)', 0], ['Intel, Intel(R) HD Graphics 4600 (0x00000412)', 1], ['Intel, Intel(R) HD Graphics 5500 (0x00001616)', 1],
    ['Intel, Intel(R) UHD Graphics 600 (0x00003185)', 0], ['Intel, Intel(R) UHD Graphics 770 (0x00004680)', 3], ['Intel, Intel(R) Iris(R) Xe Graphics (0x00009A49)', 3], ['Intel, Intel(R) Iris(R) Plus Graphics (0x00008A52)', 3], ['Intel, Intel(R) Arc(TM) Graphics (0x00007D55)', 3], ['AMD, AMD Radeon(TM) Vega 8 Graphics (0x000015D8)', 3], ['AMD, AMD Radeon(TM) R5 Graphics (0x00009874)', 1],
    ['AMD, AMD Radeon(TM) R2 Graphics (0x00009853)', 0], ['AMD, AMD FirePro W4100 (FireGL V) Graphics Adapter (0x0000682C)', 1], ['NVIDIA, NVIDIA GeForce GT 1030 (0x00001D01)', 3], ['NVIDIA, NVIDIA GeForce MX150 (0x00001D10)', 3], ['NVIDIA, NVIDIA GeForce GT 710 (0x0000128B)', 0], ['NVIDIA, NVIDIA GeForce GTX 750 Ti (0x00001380)', 3], ['NVIDIA, NVIDIA GeForce 940M (0x00001347)', 3], ['NVIDIA, NVIDIA Quadro K620 (0x000013BB)', 1]];
  for (const [nom, r] of N) { const p = 'ANGLE (' + nom + ' Direct3D11 vs_5_0 ps_5_0, D3D11)', s = J.posteVitesse(p, null), q = J.postePrevoit(s).r; if (!(s > 0) || q !== r) faux.push(nom + ' : s = ' + s + ', régime ' + q + ' au lieu de ' + r);
    for (const x of [.33, 3]) { const y = J.postePrevoit(J.posteVitesse(p, x * s / J.POSTE_K)).r; if (Math.abs(y - r) > 1) faux.push(nom + ' : régime ' + y + ' avec une mesure ×' + x); } }
  if (J.posteVitesse('', null) || J.posteVitesse('Intel(R) HD Graphics, or similar', null)) faux.push('un nom masqué ne doit rien dire');
  if (faux.length) casse++;
  console.log((faux.length ? '✘ ' : '✔ ') + 'le classement des cartes : plus lente = moins demandé, ' + F.length + ' cartes fortes jamais mesurées, ' + P.length + ' autres mesurées, ' + N.length + ' familles au régime attendu (à un près si la mesure est fausse d\'un facteur trois), aucun va-et-vient à ±10 %' + (faux.length ? ' — FAUX : ' + faux.slice(0, 6).join(' | ') : ''));
  if (opt.journal) for (const m of [1, 2, 3.2, 4.5, 6, 8, 9.6, 11.5, 15, 20, 35, 120]) console.log('      s = ' + D(m, 5) + ' → ' + JSON.stringify(J.postePrevoit(m))); }
console.log((casse ? '✘ ' + casse + ' exigence(s) cassée(s)' : '✔ tout tient') + ' — ' + n + ' machines × ' + G + ' tirages, ' + ((Date.now() - T0) / 1000).toFixed(1) + ' s' + (opt.avant ? ' (la règle d\'AVANT, sans exigence)' : ''));
process.exitCode = casse ? 1 : 0;
})();
