/* ===== VIDÉO PORTFOLIO, SON : LE SON DE CONDUITE DU JEU, RENDU HORS LIGNE, À L'IMAGE PRÈS (6/12/2026, charte-son) =====
   CE QU'ON ENTEND EN CONDUISANT, tel que le jeu le fait sur ordinateur (main, sans ?plus=moteurson) :
     · le VENT et le SIFFLET d'air (vitesse, vol),
     · le NITRO : le grondement brun, le jet, le grave, la dent de scie, LE FEU QUI RUGIT (gorge + crépitement), les POK au sol, les rafales de
       pap après 1,6 s tenues, l'allumage (spool, PSSHT, coup de poitrine, ruée d'air), la soupape et la pétarade au lâcher, la traîne des braises,
     · le ROULEMENT des pneus (la régie),
     · le tout par LE BUS DU JEU : cloche −2,5 dB à 3,1 kHz, compresseur, épaule douce, volume des effets (0,58 sur ordinateur), plafond −1 dBFS.
   ⚠ PAS DE MOTEUR : le 17/11 Sacha a retiré la voix du moteur (« le son du nitro est amplement suffisant », code/rendu/billets-devises.js:247).
     Le jeu publié n'a donc plus de moteur ; la vidéo ne lui en invente pas un.
   Pas rendus (les données du studio ne les portent pas) : la gomme et la quinte du drift, le bourdon de la charge de drift, le rase-bord, la pluie
   (muette dans le jeu), le 2e étage bleu du nitro. Les sons PONCTUELS (pièces, décollage, atterrissage, crash) : mixer.cjs, depuis la banque.

   LE CODE DU JEU N'EST PAS RECOPIÉ, IL EST EXÉCUTÉ : la page lit les fichiers de code/ (servis par /depot), en extrait les fonctions par leur nom
   (rugRoar, rugTampons, rugPas, nitroWhoomp, subBoom, noiseBuf…) et les exécute dans un OfflineAudioContext. Seuls sont portés à la main (car ils
   vivent DANS la boucle, pas dans une fonction) : le câblage des chaînes (graphe-audio.js:317-332, 450-512 ; regie.js:39-42) et les lignes de
   chaque image (boucle-5-sons.js:4-12, 134-200 ; regie.js:85-95 ; boucle-1.js:220-235), cités ligne à ligne ci-dessous.
   Différence voulue : `stt` sans sa garde `AC.state==='running'` (un rendu hors ligne est « suspendu » quand on règle une image) ; le reste de
   stt est celui du jeu (son dédoublonnage compris). Le hasard est SEMÉ (&graine=) : deux rendus identiques donnent le même fichier.

   ENTRÉES (paramètres de l'adresse) :
     ?plan=<film du studio>&voiture=<k>   les états image par image de $VIDEO_LABO/studio/films/<plan>/sons.json (mode, nitro, km/h)
     ?scenario=<nom>                       son/scenarios/<nom>.json : {images, palier, etats:[[de, a, 'route'|'vol'|'mort', nitro 0/1, kmDe, kmA], …]}
     &palier=1..30 (15)   &de=&a= (une tranche du plan)   &pose=0.5 (force des atterrissages)   &espace=0..1 (orbite)   &graine=1
     &volEffets=0.58 (le curseur EFFETS du jeu sur ordinateur)   &nom=<sortie>   → <sortie>.wav (float 32 bits, 48 kHz, stéréo, images × 800)
   usage : node reglages/lancer-page.cjs son "conduite.html?plan=essai-meute-v2&voiture=0&nom=meute-v2-0" $VIDEO_LABO/charte-son/sons/conduite */
(async function () {
  'use strict';
  const Q = new URLSearchParams(location.search), SR = 48000, IPS = 60, PAR = SR / IPS;
  window.__etat = 'charge';
  const etat = m => { window.__etat = m; };
  try {
    /* ---------- le hasard semé (mulberry32) : il remplace Math.random pour TOUT le rendu, code du jeu compris ---------- */
    let graine = (+(Q.get('graine') || 1) >>> 0) || 1;
    Math.random = function () { graine = graine + 0x6D2B79F5 | 0; let t = Math.imul(graine ^ graine >>> 15, 1 | graine); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

    /* ---------- les états, image par image ---------- */
    let E = [], palier = +(Q.get('palier') || 15), source;
    const MODES = { 1: 'drive', 2: 'fall', 3: 'boom' }, MOTS = { route: 'drive', vol: 'fall', mort: 'boom' };
    if (Q.get('plan')) {
      const S = await (await fetch('/labo/studio/films/' + Q.get('plan') + '/sons.json')).json(), v = S.voitures[+(Q.get('voiture') || 0)];
      const de = +(Q.get('de') || 0), a = Q.get('a') != null ? +Q.get('a') : v.images.length;
      E = v.images.slice(de, a).map(x => ({ mode: MODES[x[0]] || 'drive', nitro: !!x[1], kmh: +x[3] || 0 }));
      source = { plan: Q.get('plan'), voiture: +(Q.get('voiture') || 0), rejeu: v.rejeu || null, de, a };
    } else if (Q.get('scenario')) {
      const S = await (await fetch('scenarios/' + Q.get('scenario') + '.json')).json();
      if (S.palier && !Q.get('palier')) palier = S.palier;
      E = Array.from({ length: S.images }, () => ({ mode: 'drive', nitro: false, kmh: 0 }));
      for (const [de, a, m, n, k0, k1] of S.etats) for (let i = de; i < Math.min(a, S.images); i++) { const u = a - de > 1 ? (i - de) / (a - de - 1) : 0; E[i] = { mode: MOTS[m] || m, nitro: !!n, kmh: k0 + (k1 - k0) * u }; }
      source = { scenario: Q.get('scenario') };
    } else throw new Error('ni ?plan= ni ?scenario=');
    const N = E.length; if (!N) throw new Error('aucune image');

    /* ---------- le code du jeu : extrait des fichiers, par nom ---------- */
    etat('lit le code du jeu');
    const FICHIERS = ['rendu/stries-vent.js', 'son/console-son.js', 'son/fanfare-turbo.js', 'son/graphe-audio.js', 'son/voix-moteur.js', 'son/regie.js', 'gameplay/camera.js', 'gameplay/pickups-fruits.js', 'gameplay/zones-caisses.js', 'gameplay/gravite-orbite.js'];
    const TX = {}; for (const f of FICHIERS) { const r = await fetch('/depot/code/' + f); if (!r.ok) throw new Error('code/' + f + ' : ' + r.status); TX[f] = await r.text(); }
    /* la fin d'un bloc qui commence à `i` (une accolade ou un crochet), en sautant chaînes, gabarits et commentaires */
    function finBloc(t, i) {
      let p = 0;
      for (; i < t.length; i++) {
        const c = t[i], d = t[i + 1];
        if (c === '/' && d === '*') { i = t.indexOf('*/', i + 2) + 1; continue; }
        if (c === '/' && d === '/') { i = t.indexOf('\n', i); continue; }
        if (c === '"' || c === "'" || c === '`') { for (i++; i < t.length && t[i] !== c; i++) if (t[i] === '\\') i++; continue; }
        if (c === '{' || c === '[' || c === '(') p++;
        else if (c === '}' || c === ']' || c === ')') { p--; if (p === 0) return i; }
      }
      throw new Error('bloc sans fin');
    }
    function fonction(f, nom) {
      const m = new RegExp('^function ' + nom + '\\(', 'm').exec(TX[f]); if (!m) throw new Error(nom + ' absente de ' + f);
      const i = TX[f].indexOf(')', m.index), j = TX[f].indexOf('{', i); return TX[f].slice(m.index, finBloc(TX[f], j) + 1);
    }
    function declaration(f, nom) { /* « const NOM=… ; » jusqu'au premier ; hors de tout bloc */
      const m = new RegExp('^const ' + nom + '=', 'm').exec(TX[f]); if (!m) throw new Error(nom + ' absente de ' + f);
      let i = m.index + m[0].length; const t = TX[f];
      for (; i < t.length && t[i] !== ';'; i++) if ('{[('.includes(t[i])) i = finBloc(t, i);
      return t.slice(m.index, i + 1);
    }
    const PRIS = [
      ['rendu/stries-vent.js', ['rugBq', 'rugRun', 'rugRose', 'rugNorme', 'rugRoar', 'rugCrep', 'rugPap', 'rugTampons', 'rugPas', 'rugUn', 'rugAllume', 'rugPetarade', 'nitroWhoomp']],
      ['son/console-son.js', ['noiseBuf', 'pinkBuf', 'brownBuf', 'flamePop']],
      ['son/fanfare-turbo.js', ['subBoom', 'nitroSpool', 'blowOff']],
      ['son/graphe-audio.js', ['noiseBurst', 'sonEpaule']],
      ['son/voix-moteur.js', ['engCurve']],
      ['gameplay/camera.js', ['engLate']]];
    const DECL = [['rendu/stries-vent.js', ['RUG_NIV', 'RUG_CORPS', 'RUG']], ['son/regie.js', ['REG_NIV']], ['son/voix-moteur.js', ['ENG_SND']],
      ['gameplay/pickups-fruits.js', ['ENGINE_TIERS']], ['gameplay/zones-caisses.js', ['NIT_GRONDE']], ['gameplay/gravite-orbite.js', ['SPD']], ['son/console-son.js', ['NZ_CACHE']]];
    let code = '';
    for (const [f, ns] of DECL) for (const n of ns) code += declaration(f, n) + '\n';
    for (const [f, ns] of PRIS) for (const n of ns) code += fonction(f, n) + '\n';
    const extrait = { fonctions: PRIS.flatMap(x => x[1]), constantes: DECL.flatMap(x => x[1]), octets: code.length };

    /* ---------- le monde du jeu, réduit à ce que ces fonctions lisent (valeurs de main, ordinateur) ---------- */
    const PRELUDE = `
      let AC=ENV.AC,MASTER=null,duckT=0,nA=0,engTier=ENV.palier-1;
      const REG_ON=true,TEL_NATIF=false,SON_DOUX=true,RUG_SON=true,NIT_ANC=false,RR_ON=false,SONV2=true,BTEST='',CRISSE_DOUX=true;
      const NPHY={ok:false,on:false,lit:1,ev(){}},LVL={espace:ENV.espace},JEAU={k:0},ECH=0,cloudInS=0,CARS=[{maxKmh:190}];
      const NFX={ign:0,t0:-9,sT:-9},SVOL={t:0,k:0},JETN={t:0,r:1,l:1},L={nOn:false,held:0,mode:'drive',jrT:0,jrP:false,jetWas:false};
      const REG={pose:0,app:0,dr:0};
      const THREE={MathUtils:{clamp:(x,a,b)=>Math.max(a,Math.min(b,x))}};
      const performance={now:()=>AC.currentTime*1000};
      function sfxOk(){return true;} function sonPanne(){} function rrPas(){} function crackle(){}
      function stt(p,v,t,tc){ /* console-son.js:265, SANS la garde AC.state==='running' (voir l'en-tête) */
        if(!AC||!p)return;
        if(!isFinite(v)||!isFinite(t)||!isFinite(tc)){ENV.pannes.push('stt v='+v);return;}
        const o=p._s9,now=AC.currentTime;
        if(o!==undefined&&p._c9===tc&&Math.abs(v-o)<=Math.abs(o)*.002+1e-5&&now-p._t9<.25)return;
        p._s9=v;p._c9=tc;p._t9=now;p.setTargetAtTime(v,t,tc);}
      function lateMul(){return engLate(engTier);}
      function vCroisiere(){return CARS[0].maxKmh*SPD*lateMul()*(ENGINE_TIERS[engTier]||ENGINE_TIERS[0]).push*1.55;} /* camera.js:327-331 */
      let windF,windG,whF,whG,jetF,jetG,jetLowG,jetOsc,jetOscG,jrF,jrG,jrDep,jcFb,jcDep;`;
    const ctx = new OfflineAudioContext(2, N * PAR, SR);
    const ENV = { AC: ctx, palier: Math.max(1, Math.min(30, palier)), espace: +(Q.get('espace') || 0), pose: +(Q.get('pose') || .5), volEffets: +(Q.get('volEffets') || .58), pannes: [] };
    const MONDE = new Function('ENV', '"use strict";' + PRELUDE + '\n' + code + '\n' + batir.toString() + '\n' + pas.toString() + '\nreturn {batir,pas,RUG};')(ENV);

    etat('bâtit le graphe');
    MONDE.batir();
    if (!MONDE.RUG.pret) throw new Error('le feu qui rugit n\'est pas prêt');
    const pannes = [];
    for (let i = 0; i < N; i++) {
      const tq = Math.floor(i * PAR / 128) * 128 / SR; /* une image = 800 échantillons ; suspend() tombe sur un quantum de 128 */
      ctx.suspend(tq).then(() => { try { MONDE.pas(i, E[i]); } catch (e) { pannes.push(i + ' : ' + e.message); } ctx.resume(); });
    }
    etat('rend ' + N + ' images');
    const buf = await ctx.startRendering();

    /* ---------- le WAV ---------- */
    etat('écrit');
    const n = buf.length, a = buf.getChannelData(0), b = buf.getChannelData(1), W = new DataView(new ArrayBuffer(58 + n * 8));
    const s4 = (o, x) => { for (let i = 0; i < 4; i++) W.setUint8(o + i, x.charCodeAt(i)); };
    s4(0, 'RIFF'); W.setUint32(4, 50 + n * 8, true); s4(8, 'WAVE'); s4(12, 'fmt '); W.setUint32(16, 18, true); W.setUint16(20, 3, true); W.setUint16(22, 2, true);
    W.setUint32(24, SR, true); W.setUint32(28, SR * 8, true); W.setUint16(32, 8, true); W.setUint16(34, 32, true); W.setUint16(36, 0, true);
    s4(38, 'fact'); W.setUint32(42, 4, true); W.setUint32(46, n, true); s4(50, 'data'); W.setUint32(54, n * 8, true);
    let crete = 0, e2 = 0;
    for (let i = 0; i < n; i++) { W.setFloat32(58 + 8 * i, a[i], true); W.setFloat32(62 + 8 * i, b[i], true); crete = Math.max(crete, Math.abs(a[i]), Math.abs(b[i])); e2 += a[i] * a[i] + b[i] * b[i]; }
    const nom = (Q.get('nom') || 'conduite').replace(/[^\w.\-]/g, '_');
    const r = await fetch('/sauver?nom=' + encodeURIComponent(nom + '.wav'), { method: 'POST', body: W.buffer });
    if (!r.ok) throw new Error('sauver : ' + r.status);
    const nit = E.filter(x => x.nitro).length, vol = E.filter(x => x.mode === 'fall').length;
    window.__resultat = { fichier: nom + '.wav', images: N, echantillons: n, palier: ENV.palier, source, nitroImages: nit, volImages: vol,
      creteDb: +(20 * Math.log10(crete || 1e-9)).toFixed(2), rmsDb: +(10 * Math.log10(e2 / (2 * n) || 1e-12)).toFixed(2), pannes: pannes.concat(ENV.pannes).slice(0, 20), extrait };
    etat(pannes.length ? 'ECHEC ' + pannes.length + ' images en panne' : 'FINI ' + N + ' images, crête ' + window.__resultat.creteDb + ' dBFS');
  } catch (e) { window.__resultat = { erreur: String(e && e.stack || e) }; etat('ECHEC ' + e.message); }

  /* ======== ce qui suit est exécuté DANS le monde du jeu (injecté par toString) ======== */
  function batir() {
    /* LE BUS (graphe-audio.js:317-332) */
    MASTER = AC.createGain(); MASTER.gain.value = 1;
    MASTER._vol = AC.createGain(); MASTER._vol.gain.value = ENV.volEffets;
    const BUSOUT = AC.createGain(), cmp = AC.createDynamicsCompressor(), lim = AC.createWaveShaper(); lim.oversample = '2x';
    cmp.threshold.value = -18; cmp.knee.value = 14; cmp.ratio.value = 3; cmp.attack.value = .006; cmp.release.value = .2; lim.curve = sonEpaule(1.57, .7);
    MASTER.connect(BUSOUT);
    { const or9 = AC.createBiquadFilter(); or9.type = 'peaking'; or9.frequency.value = 3100; or9.Q.value = .8; or9.gain.value = -2.5; BUSOUT.connect(or9); or9.connect(cmp); }
    cmp.connect(lim); lim.connect(MASTER._vol);
    MASTER._lim = AC.createDynamicsCompressor(); MASTER._lim.threshold.value = -1; MASTER._lim.knee.value = 0; MASTER._lim.ratio.value = 20; MASTER._lim.attack.value = .001; MASTER._lim.release.value = .1;
    { const e9 = AC.createGain(); e9.gain.value = .937; MASTER._vol.connect(e9); e9.connect(MASTER._lim); } MASTER._lim.connect(AC.destination);
    /* LE VENT (graphe-audio.js:450-453) */
    const wsrc = AC.createBufferSource(); wsrc.buffer = noiseBuf(2); wsrc.loop = true;
    windF = AC.createBiquadFilter(); windF.type = 'lowpass'; windF.frequency.value = 500; windF.Q.value = .2;
    windG = AC.createGain(); windG.gain.value = 0; wsrc.connect(windF); windF.connect(windG); windG.connect(MASTER); wsrc.start();
    /* LE SIFFLET D'AIR (:465-468) */
    const wsrc2 = AC.createBufferSource(); wsrc2.buffer = noiseBuf(1.4); wsrc2.loop = true;
    whF = AC.createBiquadFilter(); whF.type = 'bandpass'; whF.frequency.value = 2600; whF.Q.value = 2.4;
    whG = AC.createGain(); whG.gain.value = 0; wsrc2.connect(whF); whF.connect(whG); whG.connect(MASTER); wsrc2.start();
    /* LE JET DU NITRO, son peigne et sa saturation (:478-491) */
    const jsrc = AC.createBufferSource(); jsrc.buffer = noiseBuf(1.7); jsrc.loop = true;
    jetF = AC.createBiquadFilter(); jetF.type = 'bandpass'; jetF.frequency.value = 900; jetF.Q.value = .8;
    jetG = AC.createGain(); jetG.gain.value = 0;
    const jPre = AC.createGain(); jPre.gain.value = 2.6;
    const jetDist = AC.createWaveShaper(); jetDist.curve = engCurve(3); jetDist.oversample = 'none';
    jsrc.connect(jetF); jetF.connect(jPre);
    const jcomb = AC.createDelay(.05); jcomb.delayTime.value = .0071;
    jcFb = AC.createGain(); jcFb.gain.value = .12;
    jetF.connect(jcomb); jcomb.connect(jcFb); jcFb.connect(jcomb); jcomb.connect(jPre);
    jPre.connect(jetDist); jetDist.connect(jetG);
    const jcLfo = AC.createOscillator(); jcLfo.type = 'sine'; jcLfo.frequency.value = .4;
    jcDep = AC.createGain(); jcDep.gain.value = .0002; jcLfo.connect(jcDep); jcDep.connect(jcomb.delayTime); jcLfo.start();
    jetG.connect(MASTER); jsrc.start();
    /* LE GRAVE (:492-495) */
    const j2 = AC.createBufferSource(); j2.buffer = noiseBuf(2.3); j2.loop = true;
    const jlf = AC.createBiquadFilter(); jlf.type = 'lowpass'; jlf.frequency.value = 150;
    jetLowG = AC.createGain(); jetLowG.gain.value = 0; j2.connect(jlf); jlf.connect(jetLowG); jetLowG.connect(MASTER); j2.start();
    /* LA DENT DE SCIE (:496-499) */
    jetOsc = AC.createOscillator(); jetOsc.type = 'sawtooth'; jetOsc.frequency.value = 1200;
    const jof = AC.createBiquadFilter(); jof.type = 'bandpass'; jof.frequency.value = 2400; jof.Q.value = 6;
    jetOscG = AC.createGain(); jetOscG.gain.value = 0; jetOsc.connect(jof); jof.connect(jetOscG); jetOscG.connect(MASTER); jetOsc.start();
    /* LE CORPS DE LA FLAMME, ordinateur (:502-512) */
    const jr = AC.createBufferSource(); jr.buffer = brownBuf(2.7); jr.loop = true;
    jrF = AC.createBiquadFilter(); jrF.type = 'lowpass'; jrF.frequency.value = 300; jrF.Q.value = .4;
    const jrF2 = AC.createBiquadFilter(); jrF2.type = 'lowpass'; jrF2.frequency.value = 620;
    jrG = AC.createGain(); jrG.gain.value = 0;
    jr.connect(jrF); jrF.connect(jrF2);
    { const jrHp = AC.createBiquadFilter(); jrHp.type = 'highpass'; jrHp.frequency.value = 85; jrF2.connect(jrHp); jrHp.connect(jrG); }
    jrG.connect(MASTER); jr.start();
    const jrLfo = AC.createOscillator(); jrLfo.type = 'sine'; jrLfo.frequency.value = 5.3;
    jrDep = AC.createGain(); jrDep.gain.value = 0; jrLfo.connect(jrDep); jrDep.connect(jrG.gain); jrLfo.start();
    /* LE FEU QUI RUGIT : la fonction du jeu, tout de suite (vite:true) */
    rugTampons(AC, MASTER, { tel: false, stt: stt, vite: true });
    /* les paramètres pilotés à chaque image sont en k-rate (:530-532) */
    for (const p of [windF.frequency, whF.frequency, jrF.frequency, jetF.frequency, jetOsc.frequency]) { try { p.automationRate = 'k-rate'; } catch (e) {} }
    /* LE ROULEMENT (regie.js:37-42) ; le bus des pneus à ,8333 : sans moteur, la balance de la régie reste à ,5 (regie.js:163) */
    REG.pB = AC.createGain(); REG.pB.gain.value = .5 / .6; REG.pB.connect(MASTER);
    { const s = AC.createBufferSource(); s.buffer = pinkBuf(3); s.loop = true; s.playbackRate.value = .9; s.start();
      const hp = AC.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 70; hp.Q.value = .6;
      const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260; lp.Q.value = .5;
      const lp2 = AC.createBiquadFilter(); lp2.type = 'lowpass'; lp2.frequency.value = 700; lp2.Q.value = .5;
      const g = AC.createGain(); g.gain.value = 0; s.connect(hp); hp.connect(lp); lp.connect(lp2); lp2.connect(g); g.connect(REG.pB);
      try { lp.frequency.automationRate = 'k-rate'; } catch (e) {} REG.rG = g; REG.rF = lp; }
  }

  function pas(i, e) {
    const dt = 1 / 60, t = i / 60, mode = e.mode, speedKmh = Math.max(0, e.kmh), spd3 = speedKmh;
    const nitroOn = e.nitro && mode !== 'boom', nitroBlue = false;
    /* LES FRONTS DU NITRO (boucle-1.js:220-235) : spool au sol, le coup d'allumage, la soupape et la pétarade au lâcher */
    if (nitroOn) L.held += dt;
    if (nitroOn && !L.nOn && mode === 'drive') nitroSpool();
    if (nitroOn && !L.nOn && mode !== 'boom') { /* nitroAllume (stries-vent.js:310), sa part sonore */
      const n9 = performance.now(), rep = n9 - NFX.t0 < 650; NFX.t0 = n9; const k = rep ? .45 : 1; NFX.ign = 1; nitroWhoomp(k, nitroBlue, mode === 'fall'); }
    if (!nitroOn && L.nOn && L.held > .35 && mode !== 'boom') blowOff();
    if (!nitroOn && L.nOn && L.held >= .25 && mode !== 'boom') rugPetarade(Math.min(1, (L.held - .25) / 1.75)); /* nitroEteint (stries-vent.js:322) */
    if (!nitroOn) L.held = 0;
    L.nOn = nitroOn;
    NFX.ign = Math.max(0, NFX.ign - dt / .55); /* boost-depart.js:98 */
    /* décollage, atterrissage → la régie (regie.js:54-60) */
    if (L.mode === 'drive' && mode === 'fall') { REG.pose = 0; SVOL.t = 0; }
    if (L.mode === 'fall' && mode === 'drive') REG.pose = Math.min(1, .45 + ENV.pose);
    L.mode = mode;
    const T = AC.currentTime;
    /* boucle-5-sons.js:4-12 */
    if (duckT > 0) duckT = Math.max(0, duckT - dt * 2.6); else duckT = 0;
    const dk = (1 - .5 * duckT);
    nA += ((nitroOn && mode !== 'boom' ? 1 : 0) - nA) * Math.min(1, dt * 6);
    if (mode === 'fall') { SVOL.t += dt; const kT9 = Math.min(1, .85 * Math.min(1, SVOL.t / 2.5) + Math.min(.3, ECH * .06)); SVOL.k += (kT9 - SVOL.k) * (1 - Math.exp(-dt * 2.6)); }
    else if (SVOL.k > 0) SVOL.k = SVOL.k < .002 ? 0 : SVOL.k * Math.exp(-dt * 5);
    /* LE ROULEMENT (regie.js:64-95, sans virage ni drift : les données ne les portent pas) */
    { const vif = mode !== 'boom', sol = vif && mode === 'drive' ? 1 : 0, v = Math.min(1, spd3 / 600);
      if (REG.pose > 0) REG.pose = REG.pose < .02 ? 0 : REG.pose * Math.exp(-dt / .3);
      const nit = 1 - .5 * nA, eau = 1 - .85 * JEAU.k;
      const gR = sol ? REG_NIV.roul * Math.pow(v, .75) * (1 + 1.1 * REG.pose + .9 * REG.app) * nit * (1 - .4 * REG.dr) * eau * dk : 0;
      stt(REG.rG.gain, gR, T, sol ? .07 : .045); if (gR > 0) stt(REG.rF.frequency, Math.min(520, 210 + spd3 * .4 + 200 * REG.pose + 90 * REG.app), T, .12); }
    /* LE VENT (boucle-5-sons.js:134-137) */
    { const vg9 = spd3 < 500 ? spd3 * .0001 : .05 + .025 * Math.log(spd3 / 500) / Math.log(3.6), vC9 = Math.max(1, vCroisiere()), rf9 = .22 * THREE.MathUtils.clamp((spd3 - vC9) / vC9, 0, 1) * (mode === 'drive' ? 1 : .5),
        raf9 = 1 + rf9 * (.6 * Math.sin(t * 13.19) + .4 * Math.sin(t * 20.73 + 1.7));
      stt(windG.gain, mode === 'boom' ? 0 : Math.min(.075, vg9 + (mode === 'fall' ? .018 : 0) + .016 * SVOL.k + cloudInS * .02) * raf9 * (nitroOn && !NIT_ANC ? .25 : 1) * dk * (SONV2 ? 1 - Math.min(1, LVL.espace) : 1) * (1 - .85 * JEAU.k) * (REG_ON ? 1 - .3 * REG.dr : 1), AC.currentTime, mode === 'boom' ? .08 : rf9 > .01 ? .06 : .15); }
    stt(windF.frequency, Math.min(16000, (280 + spd3 * 1.25) * (1 - .6 * cloudInS) + (mode === 'fall' ? 260 : 0) + 340 * SVOL.k), AC.currentTime, .15);
    /* LE SIFFLET (:141-142) */
    stt(whG.gain, mode === 'boom' ? 0 : (spd3 < 824 ? Math.max(0, (spd3 - 560) / 4400) : Math.min(.085, .06 + .025 * Math.log(spd3 / 824) / Math.log(2.2))) * (1 - .7 * cloudInS) * (1 - (NIT_ANC ? .5 : .9) * nA) * dk * (SONV2 ? 1 - Math.min(1, LVL.espace) : 1) * (SON_DOUX ? .42 : 1), AC.currentTime, mode === 'boom' ? .08 : .12);
    stt(whF.frequency, SON_DOUX ? 1500 + spd3 * .7 : 2000 + spd3 * 1.2, AC.currentTime, .1);
    /* LE NITRO (:168-200) */
    const air9 = mode === 'fall';
    const nOn9 = nitroOn && mode !== 'boom' && BTEST !== 'feu0';
    const jb = nOn9 ? (REG_ON ? 1 + .45 * RUG.k : 1) * (nitroBlue ? .52 : .4) * NIT_GRONDE * (RUG_SON && RUG.pret ? RUG_CORPS : 1) * (NPHY.ok ? NPHY.lit : 1) : 0;
    if (nOn9 && !L.jrP) L.jrT = AC.currentTime; L.jrP = nOn9;
    JETN.t += dt; if (JETN.t >= .09) { JETN.t %= .09; JETN.r = .84 + .32 * Math.random(); JETN.l = .7 + .6 * Math.random(); }
    stt(jrG.gain, jb * (air9 ? 1.1 : 1.05) * JETN.r * dk, AC.currentTime, nOn9 && AC.currentTime - (L.jrT || 0) < .45 ? .18 : REG_ON && !nOn9 && RUG.q > 0 ? .08 + .4 * RUG.q : .08);
    stt(jrDep.gain, jb * (air9 ? .22 : .16) * dk, AC.currentTime, .1);
    stt(jrF.frequency, nOn9 ? (air9 ? 310 + spd3 * .3 : 430 + spd3 * .35) + (nitroBlue ? 80 : 0) : 240, AC.currentTime, .1);
    stt(jetG.gain, nOn9 && air9 ? .01 * dk : 0, AC.currentTime, .06);
    stt(jetLowG.gain, (nOn9 ? (air9 ? .14 : .12) : 0) * (TEL_NATIF ? .5 : 1) * JETN.l * dk, AC.currentTime, .07);
    stt(jetOscG.gain, nOn9 && !air9 ? .003 : 0, AC.currentTime, .09);
    stt(jcFb.gain, .12, AC.currentTime, .1); stt(jcDep.gain, .0002, AC.currentTime, .12);
    if (nOn9) { stt(jetF.frequency, 320 + spd3 * .6 + (nitroBlue ? 180 : 0), AC.currentTime, .07);
      stt(jetOsc.frequency, 900 + spd3 * 3.5 + (nitroBlue ? 400 : 0), AC.currentTime, .08);
      if (!air9 && Math.random() < dt * 2.4) { flamePop(.05 + Math.random() * .04, .3, 520); subBoom(.05); } }
    if (nOn9 && air9 && !L.jetWas && NFX.ign < .5) { noiseBurst(.35, .2, 300); subBoom(.15); } L.jetWas = nOn9 && air9;
    if (RUG_SON) rugPas(dt, { on: nOn9, air: air9, bleu: nitroBlue, v: spd3, dk: dk * (NPHY.ok ? NPHY.lit : 1) });
  }
})();
