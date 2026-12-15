// LA PUCE D'UN IPHONE, SIMULÉE (2026-12-14, demarrage-iphone-fable, lot 0 — passation/FABLE-GROSSE-SESSION.md, mesures : passation/AUDIT-DEMARRAGE-IPHONE.md).
// L'ancien `--lien` de lancement-froid.cjs répondait « pas encore » SANS ATTENDRE à COMPLETION_STATUS_KHR : c'est faux sur l'iPhone (audit, P2 et P13), et les corrections
// du 10/12 et du 13/12 ont été réglées sur ce banc sans pouvoir voir le problème. Ce modèle-ci est posé AVANT la 1re ligne du jeu (et de three.js) :
//   · FILE UNIQUE : chaque programme lancé (linkProgram) occupe la puce `lien` ms, l'un après l'autre, tous contextes confondus (le second contexte passe par la même puce) ;
//   · TOUTE lecture d'un programme attend la file — COMPLETION_STATUS_KHR (0x91B1) compris :
//       COMPLETION_STATUS_KHR attend que la file soit vidée JUSQU'AU programme demandé, puis répond « fini » ;
//       LINK_STATUS aussi (audit : lue juste après « fini », elle n'a jamais attendu — 46 lectures, 7 ms en tout) ;
//       les autres lectures (journal, uniformes, attributs, emplacements) attendent TOUTE la file (`lecture:'file'`, le défaut pessimiste — audit P3 : une lecture d'uniformes a
//       attendu 15 s alors que son programme était dit « fini » ; P9 : 29,2 s pour 11 getProgramInfoLog) ou seulement leur programme (`lecture:'programme'`) ;
//   · les autres appels SYNCHRONES (readPixels, checkFramebufferStatus, getError, clientWaitSync, getBufferSubData, finish) attendent toute la file ;
//   · après « fini », la PREMIÈRE lecture des uniformes ou des attributs d'un programme coûte encore `uni` ms (réglable) ;
//   · un appel bloqué plus de `coupe` ms (15 000) perd le contexte : WEBGL_lose_context.loseContext() sur tous les contextes vus (iOS coupe la 3D de la page entière) ;
//   · PRÉSENTER une image dessinée pendant que la file n'est pas vide coûte `present` ms (audit : b-froid-detail, film à 11,9 i/s avec 11,3 s de trous sur 11,6 HORS de tout
//     appel du jeu — le fil n'attend aucune réponse, c'est la puce occupée qui rend les images en retard ; `sans=froid`, rien à compiler pendant le film : 38 i/s) ;
//   · relevé (window.__PI) : chaque blocage de plus de 60 ms avec sa pile ENTIÈRE, le pire, le total, par appel ; le plus grand nombre de programmes en vol.
// DEUX MODES. `pessimiste` (le critère) : toute question bloque. `hasard` (graine fixe) : comme sur l'iPhone, la plupart des questions répondent tout de suite et une sur
// `1/q` attend (q = 0,0001 : l'audit compte 4 blocages sur 21 332 questions dans b-froid-detail, 9 sur 45 180 dans b-froid2) ; une lecture qui a besoin du programme attend
// toujours au moins son programme ; la PREMIÈRE lecture des uniformes ou des attributs d'un programme attend une part de la file (tirée au sort) une fois sur `1/qu` (qu = 0,03 : l'audit compte
// 1 lecture bloquée sur 34 dans b-chaud-detail, 2 ou 3 sur 7 dans b-froid2, presque toutes sur 11 dans b-froid-sansfroid ; 3 à 8 s d'attente, 15 s une fois).
// ⚠ Ce mode est une ILLUSTRATION, calé à la main sur 19 passages : la part de hasard de l'iPhone n'est pas connue. Le critère est le mode pessimiste. ; les lectures suivantes du même programme n'attendent plus.
// (lot 2) `perte: s` : une coupure provoquée s secondes après l'ouverture de la première page ; `indispo: ms` : après une coupure, aucun contexte WebGL ne s'ouvre pendant ms
// (la 3D pas encore revenue : « getShaderPrecisionFormat de null » de l'audit). sessionStorage : bancPertes, bancRefus (contextes refusés).
// Ce que le modèle NE fait PAS : le temps de la puce pour dessiner, la chaleur, la mémoire. Les envois de textures : `tex` ms par mégapixel (0 = rien), pour le lot 5.
// Usage : require('./puce-iphone.cjs')({lien:350,mode:'pessimiste',uni:30,present:50}) rend le JS à injecter (Page.addScriptToEvaluateOnNewDocument).
'use strict';
function MODELE(O) {
  var pn = performance.now.bind(performance);
  var D = O.lien, UNI = O.uni, PRESENT = O.present, COUPE = O.coupe, HASARD = O.mode === 'hasard', Q = O.q, QU = O.qu, TOUT = O.lecture !== 'programme', TEX = O.tex || 0;
  var fin = 0;                    /* l'instant où la puce aura vidé sa file */
  var F = new WeakMap();          /* programme → l'instant où il sera fini */
  var U = new WeakSet();          /* programmes dont les uniformes / attributs ont déjà été lus une fois */
  var CTX = [];                   /* les contextes vus (pour la coupure) */
  var VOL = [];                   /* les instants de fin des programmes en vol (pour le relevé) */
  var perdu = false, dessine = false;
  var g = O.graine >>> 0; var alea = function () { g = (g + 0x6D2B79F5) >>> 0; var t = g; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  var S = window.__PI = { mode: O.mode, lien: D, uni: UNI, present: PRESENT, lecture: TOUT ? 'file' : 'programme', q: Q, graine: O.graine, n: 0, questions: 0, lectures: 0, autres: 0, nb: 0, ms: 0, pire: 0, pireQuoi: '', par: {}, blocs: [], enVolMax: 0, pertes: 0, presentMs: 0, presentN: 0, uniMs: 0, texMs: 0 };
  try { Error.stackTraceLimit = 80; } catch (e) {}
  var pile = function () { try { return String(new Error().stack).split('\n').slice(4, 70).map(function (l) { var m = /at (?:async )?(\S+) .*?:(\d+):\d+\)?$/.exec(l.trim()); return m ? m[1] + ':' + m[2] : l.trim().replace(/^at /, '').replace(/https?:\/\/[^/]+\//, '').slice(0, 70); }).join(' < '); } catch (e) { return ''; } };
  var enVol = function (n) { var k = 0; for (var i = VOL.length - 1; i >= 0; i--) { if (VOL[i] > n) k++; else VOL.splice(i, 1); } return k; };
  var perdre = function () { if (perdu) return; perdu = true; S.pertes++; if (O.indispo > 0) try { sessionStorage.setItem('bancIndispo', String(Date.now() + O.indispo)); } catch (e) {} try { sessionStorage.setItem('bancPertes', String((+sessionStorage.getItem('bancPertes') || 0) + 1)); } catch (e) {}
    try { var L = JSON.parse(sessionStorage.getItem('bancPuces') || '[]'); L.push({ n: S.n, nb: S.nb, ms: Math.round(S.ms), pire: Math.round(S.pire), pireQuoi: S.pireQuoi, par: S.par, enVolMax: S.enVolMax, blocs: S.blocs.filter(function (b) { return b[1] > 1000; }).slice(-12) }); sessionStorage.setItem('bancPuces', JSON.stringify(L)); } catch (e) {} /* la page va se recharger : ses blocages sont gardés pour le relevé */
    CTX.forEach(function (c) { try { var x = c.__piPerte || (c.__piPerte = c.getExtension('WEBGL_lose_context')); if (x) x.loseContext(); } catch (e) {} }); };
  /* attendre jusqu'à l'instant `t` (fil bloqué) ; rend les ms attendus */
  var attendre = function (t, quoi, plus) {
    var n = pn(), cible = Math.max(t, n) + (plus || 0), coupe = false; if (perdu || cible <= n) return 0;
    if (cible - n > COUPE) { cible = n + COUPE; coupe = true; }
    while (pn() < cible) {}
    var d = pn() - n; S.nb++; S.ms += d; S.par[quoi] = Math.round((S.par[quoi] || 0) + d);
    if (d > S.pire) { S.pire = d; S.pireQuoi = quoi; }
    if (d > 60 && S.blocs.length < 400) S.blocs.push([Math.round(n), Math.round(d), quoi, enVol(n), pile(), window.__BPph || '']);
    if (coupe) perdre();
    return d; };
  var vu = function (c) { if (CTX.indexOf(c) < 0) CTX.push(c); };
  [window.WebGL2RenderingContext, window.WebGLRenderingContext].forEach(function (C) {
    if (!C) return; var P = C.prototype;
    var l0 = P.linkProgram;
    P.linkProgram = function (p) { vu(this); var r = l0.apply(this, arguments); var n = pn(); fin = Math.max(n, fin) + D; if (p) F.set(p, fin); VOL.push(fin); S.n++; var k = enVol(n); if (k > S.enVolMax) S.enVolMax = k; return r; };
    var g0 = P.getProgramParameter;
    P.getProgramParameter = function (p, k) {
      vu(this); var f = p && F.get(p);
      if (k === 0x91B1) { S.questions++;
        if (f === undefined) return g0.apply(this, arguments);
        if (HASARD && alea() >= Q) { if (pn() < f) return false; return g0.apply(this, arguments); }
        attendre(f, 'COMPLETION_STATUS'); return g0.apply(this, arguments); }
      S.lectures++;
      if (f !== undefined) { var u = (k === 0x8B86 || k === 0x8B89) && !U.has(p); if (u) { U.add(p); S.uniMs += UNI; }
        attendre(TOUT && k !== 0x8B82 && k !== 0x8B83 && k !== 0x8B80 && !(HASARD && !(u && alea() < QU)) ? (HASARD ? Math.max(f, pn() + (fin - pn()) * alea()) : Math.max(f, fin)) : f, k === 0x8B82 ? 'LINK_STATUS' : k === 0x8B86 ? 'uniformes' : k === 0x8B89 ? 'attributs' : 'getProgramParameter', u ? UNI : 0); }
      return g0.apply(this, arguments); };
    ['getProgramInfoLog', 'getActiveUniform', 'getActiveAttrib', 'getUniformLocation', 'getAttribLocation', 'getActiveUniformBlockName', 'getActiveUniformBlockParameter', 'getUniformBlockIndex', 'getUniformIndices', 'getActiveUniforms', 'getFragDataLocation', 'validateProgram'].forEach(function (m) {
      var o = P[m]; if (!o) return;
      P[m] = function (p) { vu(this); var f = p && F.get(p); if (f !== undefined) { S.lectures++; var u = m !== 'getProgramInfoLog' && m !== 'validateProgram' && !U.has(p); if (u) { U.add(p); S.uniMs += UNI; }
          attendre(TOUT && !(HASARD && !(u && alea() < QU)) ? (HASARD ? Math.max(f, pn() + (fin - pn()) * alea()) : Math.max(f, fin)) : f, m, u ? UNI : 0); }
        return o.apply(this, arguments); }; });
    ['readPixels', 'checkFramebufferStatus', 'getError', 'clientWaitSync', 'getBufferSubData', 'finish', 'getSyncParameter'].forEach(function (m) {
      var o = P[m]; if (!o) return;
      P[m] = function () { vu(this); S.autres++; if (!(HASARD && alea() >= Q)) attendre(fin, m); return o.apply(this, arguments); }; });
    ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'drawRangeElements', 'clear', 'blitFramebuffer'].forEach(function (m) {
      var o = P[m]; if (!o) return; P[m] = function () { dessine = true; return o.apply(this, arguments); }; });
    if (TEX) ['texImage2D', 'texSubImage2D'].forEach(function (m) { var o = P[m]; if (!o) return;
      P[m] = function () { var a = arguments, s = a[a.length - 1], w = 0, h = 0; try { if (s && (s.width || s.videoWidth)) { w = s.naturalWidth || s.videoWidth || s.width; h = s.naturalHeight || s.videoHeight || s.height; } else if (typeof a[3] === 'number' && typeof a[4] === 'number' && a.length >= 9) { w = a[3]; h = a[4]; } } catch (e) {}
        var d = w * h / 1e6 * TEX; if (d > 1) { S.texMs += d; attendre(pn(), m, d); } return o.apply(this, arguments); }; });
  });
  /* une PHOTO de la toile 3D (toDataURL, toBlob, drawImage de la toile WebGL dans une toile 2D) relit la puce : elle attend la file, comme readPixels */
  try { var estGL = function (c) { try { return !!(c && c.tagName === 'CANVAS' && c.__piGL); } catch (e) { return false; } };
    var gc0 = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t) {
      if (/^webgl|^experimental-webgl/.test(String(t))) { var j = 0; try { j = +sessionStorage.getItem('bancIndispo') || 0; } catch (e) {} if (Date.now() < j) { try { sessionStorage.setItem('bancRefus', String((+sessionStorage.getItem('bancRefus') || 0) + 1)); } catch (e) {} return null; } } /* (lot 2) la 3D indisponible après une coupure : aucun contexte pendant `indispo` ms */
      var r = gc0.apply(this, arguments); if (r && /^webgl|^experimental-webgl/.test(String(t))) this.__piGL = 1; return r; };
    ['toDataURL', 'toBlob'].forEach(function (m) { var o = HTMLCanvasElement.prototype[m]; HTMLCanvasElement.prototype[m] = function () { if (estGL(this)) { S.autres++; attendre(fin, m); } return o.apply(this, arguments); }; });
    var d0 = CanvasRenderingContext2D.prototype.drawImage; CanvasRenderingContext2D.prototype.drawImage = function (src) { if (estGL(src)) { S.autres++; attendre(fin, 'drawImage(toile 3D)'); } return d0.apply(this, arguments); };
  } catch (e) {}
  /* (lot 5) LE RELEVÉ DES TEXTURES ET DES TOILES 2D — ce que le PC ne peut pas chronométrer comme l'iPhone, il peut le COMPTER : chaque envoi de texture (texImage2D, texSubImage2D, texStorage2D) avec sa
     taille, et chaque putImageData / getImageData avec sa taille et sa durée ; par phase, les 12 plus gros avec la pile courte de l'appelant. window.__PI.tex, window.__PI.d2. */
  try { var T9 = S.tex = { n: 0, mpx: 0, phase: {}, gros: [], qui: {} }, D9 = S.d2 = { put: 0, putMpx: 0, putMs: 0, get: 0, getMpx: 0, getMs: 0, phase: {}, gros: [], qui: {}, premiers: [] };
    var compte = function (Q, k, px) { var q = Q[k] || (Q[k] = [0, 0]); q[0]++; q[1] = Math.round((q[1] + px) * 1000) / 1000; };
    var court = function () { try { return String(new Error().stack).split('\n').slice(3, 30).map(function (l) { var m = /at (?:async )?(?:Object\.|Array\.)?([\w$.<>]+)/.exec(l.trim()); return m ? m[1] : ''; }).filter(function (n) { return n && n.length > 2 && !/^(ws\.|Wn\.|Ts\.|la\.|Jr\.|<anonymous>|HTMLCanvasElement|CanvasRenderingContext2D|WebGL2RenderingContext)/.test(n); }).slice(0, 6).join(' < '); } catch (e) { return ''; } };
    var garde = function (L, x) { L.push(x); L.sort(function (a, b) { return b[0] - a[0]; }); if (L.length > 12) L.length = 12; };
    [window.WebGL2RenderingContext, window.WebGLRenderingContext].forEach(function (C) { if (!C) return; var P = C.prototype;
      ['texImage2D', 'texSubImage2D', 'texStorage2D', 'texImage3D', 'compressedTexImage2D'].forEach(function (m) { var o = P[m]; if (!o) return;
        P[m] = function () { var a = arguments, w = 0, h = 0; try { var src = a[a.length - 1]; if (m === 'texStorage2D') { w = a[3]; h = a[4]; } else if (src && typeof src === 'object' && !ArrayBuffer.isView(src) && (src.width || src.videoWidth)) { w = src.naturalWidth || src.videoWidth || src.width; h = src.naturalHeight || src.videoHeight || src.height; } else if (m === 'texSubImage2D') { w = a[4]; h = a[5]; } else { w = a[3]; h = a[4]; } } catch (e) {}
          var px = (w * h) / 1e6 || 0, ph = window.__BPph || '?'; T9.n++; T9.mpx += px; var q = T9.phase[ph] || (T9.phase[ph] = [0, 0]); q[0]++; q[1] += px; var qi = court(); if (px > 0.001) compte(T9.qui, (ph === 'script' || ph === 'serpent' ? 'avant le film' : ph) + ' · ' + m + ' · ' + qi, px); if (px >= 0.06) garde(T9.gros, [+px.toFixed(2), w + '×' + h, m, ph, qi]);
          return o.apply(this, arguments); }; }); });
    var C2D = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
    if (C2D) ['putImageData', 'getImageData'].forEach(function (m) { var o = C2D[m];
      C2D[m] = function () { var a = arguments, w = 0, h = 0; try { if (m === 'putImageData') { w = a[0].width; h = a[0].height; } else { w = a[2]; h = a[3]; } } catch (e) {} var t0 = pn(), r = o.apply(this, arguments), d = pn() - t0, px = Math.abs(w * h) / 1e6 || 0, ph = window.__BPph || '?', k = m === 'putImageData' ? 'put' : 'get';
        D9[k]++; D9[k + 'Mpx'] += px; D9[k + 'Ms'] += d; var q = D9.phase[ph] || (D9.phase[ph] = [0, 0, 0]); q[0]++; q[1] += px; q[2] += d; var qi = court(); compte(D9.qui, (ph === 'script' || ph === 'serpent' ? 'avant le film' : ph) + ' · ' + m + ' · ' + qi, px); if (D9.premiers.length < 8) D9.premiers.push([Math.round(t0), m, w + '×' + h, +d.toFixed(1), qi]); if (px >= 0.03) garde(D9.gros, [+px.toFixed(2), w + '×' + h, m, ph, +d.toFixed(1), qi]);
        return r; }; });
  } catch (e) {}
  /* le film d'intro est une toile 2D : sur l'iPhone elle passe par la même puce (les 11,3 s de trous du film de b-froid-detail sont hors de tout appel WebGL) — une image qui dessine en 2D compte aussi */
  try { var C2 = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype; if (C2) ['drawImage', 'fill', 'stroke', 'fillRect', 'strokeRect', 'clearRect', 'putImageData', 'fillText', 'strokeText'].forEach(function (m) { var o = C2[m]; if (!o) return; C2[m] = function () { dessine = true; return o.apply(this, arguments); }; }); } catch (e) {}
  /* (lot 2) `perte` : une coupure provoquée `perte` secondes après l'ouverture de la PREMIÈRE page (iOS reprend la puce : mémoire, autre app) */
  S.perdre = perdre; if (O.perte > 0) { var deja = 0; try { deja = +sessionStorage.getItem('bancPertes') || 0; } catch (e) {} if (!deja) setTimeout(function tente() { if (!CTX.length) { setTimeout(tente, 500); return; } perdre(); }, O.perte * 1000); } /* pas avant que le jeu ait ouvert son contexte (une page lente à démarrer : la coupure tombait dans le vide) */
  /* présenter une image dessinée pendant que la puce compile : `present` ms de plus (une fois par image) */
  if (PRESENT > 0) { var raf0 = window.requestAnimationFrame;
    window.requestAnimationFrame = function (f) { return raf0.call(window, function (t) { try { return f(t); } finally { if (dessine) { dessine = false; var n = pn(); if (!perdu && n < fin) { var c = Math.min(fin, n + PRESENT); while (pn() < c) {} S.presentMs += pn() - n; S.presentN++; } } } }); }; }
}
/* LES PHASES, comme la sonde du vrai iPhone (outils/banc-iphone-demarrage/sonde.js) : serpent → film → boule → menu, puis pour le Survivant (`multi`) salle (ouvert, la course pas partie) → depart (le décompte et les
   8 premières secondes de la course) → course. Pour chacune : le nombre d'images, la durée, le pire trou, l'histogramme ≤20/36/52/110/300/+ ms. La boule est touchée 0,6 s après qu'elle est prête.
   Tout est gardé d'une page à l'autre (sessionStorage) : une coupure du contexte recharge la page. window.__BP ; la phase en cours : window.__BPph. */
function PHASES(O) {
  var pn = performance.now.bind(performance), raf = window.requestAnimationFrame.bind(window);
  var G = null; try { G = JSON.parse(sessionStorage.getItem('bancPhases') || 'null'); } catch (e) {}
  if (!G) G = { t0: Date.now(), pages: 0, ev: [], H: {}, trous: [], progs: {} }; G.pages++;
  var abs = function () { return Date.now() - G.t0; }, garde = function () { try { sessionStorage.setItem('bancPhases', JSON.stringify(G)); } catch (e) {} };
  window.__BP = G; G.ev.push([abs(), 'page ' + G.pages]); garde();
  var rev = 0, tPart = 0; document.addEventListener('cc:revele', function () { rev = 1; });
  var jeu = function () { if (!O.multi) return ''; try { var m = window.dbgMulti && window.dbgMulti(); if (m && m.on) { var e = m.phase || ''; if (m.jeu && m.jeu.fini && tPart) return 'fin'; if (e === 'course') { if (!tPart) tPart = pn(); return pn() - tPart < 8000 ? 'depart' : 'course'; } return e === 'decompte' ? 'depart' : 'salle'; } /* salle : le Survivant ouvert (attente, chargement) · depart : le décompte et les 8 premières secondes de course */ } catch (e) {} return ''; };
  var phase = function () { if (!document.body) return 'page'; if (rev) return jeu() || 'menu'; var I = window.__ccIntroAuto; if (!I) return 'script'; if (!I.lance()) return 'serpent'; if (!I.pret()) return 'film'; return I.fini() ? (jeu() || 'menu') : 'boule'; };
  var ph = '', l = pn(), pretA = 0;
  (function tour() { var n = pn(), d = n - l; l = n; var p = phase();
    if (p !== ph) { G.ev.push([abs(), ph + ' → ' + p]); G.progs[p] = (window.__PI && window.__PI.n) | 0; ph = p; window.__BPph = p; garde(); }
    var h = G.H[p] || (G.H[p] = { n: 0, ms: 0, i: [0, 0, 0, 0, 0, 0], pire: 0 }); h.n++; h.ms += d; h.i[d <= 20 ? 0 : d <= 36 ? 1 : d <= 52 ? 2 : d <= 110 ? 3 : d <= 300 ? 4 : 5]++; if (d > h.pire) h.pire = d;
    if (d > 150 && G.trous.length < 400) { G.trous.push([abs() - Math.round(d), Math.round(d), p]); garde(); }
    raf(tour); })();
  setInterval(function () { try { var I = window.__ccIntroAuto, n = pn(); if (I && I.pret() && !I.fini()) { if (!pretA) pretA = n; else if (n - pretA > 600) I.tapBoule(); }
      if (O.multi) { var m = window.dbgMulti && window.dbgMulti(); if (m && m.on && m.jeu && m.jeu.parti && !m.jeu.fini) { try { window.dbgImmortel(true); } catch (e) {} if (m.jeu.mode === 'drive' || m.jeu.mode === 'fly') try { window.dbgAuto(true, 0, { vol: true, nit: 2 }); } catch (e) {} } }
      garde(); } catch (e) {} }, 300);
}
/* le résumé commun : I = window.__PI de la dernière page, P = window.__BP, AV = les pages d'avant une coupure (sessionStorage.bancPuces), pertes = sessionStorage.bancPertes */
function resume(I, P, AV, pertes) {
  for (const a of AV || []) { if (a.pire > I.pire) { I.pire = a.pire; I.pireQuoi = a.pireQuoi; } I.nb += a.nb; I.ms += a.ms; for (const k in a.par) I.par[k] = (I.par[k] || 0) + a.par[k]; I.enVolMax = Math.max(I.enVolMax, a.enVolMax); }
  const quand = k => { const e = P.ev.filter(x => x[1].endsWith('→ ' + k)); return e.length ? +(e[e.length - 1][0] / 1000).toFixed(1) : null; }, H = P.H, ips = k => H[k] && H[k].ms > 500 ? +(H[k].n * 1000 / H[k].ms).toFixed(1) : null;
  const pire = k => H[k] ? Math.round(H[k].pire) : 0, K = Object.keys(H).filter(k => k !== 'script' && k !== 'page');
  const r = { film_s: quand('film'), boule_s: quand('boule'), menu_s: quand('menu'), pages: P.pages, coupures: pertes | 0,
    pireGel_ms: Math.max(0, ...K.map(pire)), pireGel: {}, ips: {}, filmGelsPlus150: P.trous.filter(x => x[2] === 'film').length,
    pireAppel_ms: Math.round(I.pire), pireAppel: I.pireQuoi, appelsBloques: I.nb, bloque_s: +(I.ms / 1000).toFixed(1), par: I.par, enVolMax: I.enVolMax,
    programmes: { avantFilm: P.progs.film, avantBoule: P.progs.boule, avantMenu: P.progs.menu, fin: I.n } };
  for (const k of K) { r.pireGel[k] = pire(k); r.ips[k] = ips(k); }
  if (H.salle || H.depart || H.course) { r.salle_s = quand('salle'); r.depart_s = quand('depart'); r.course_s = quand('course'); r.programmes.avantSalle = P.progs.salle; r.programmes.avantDepart = P.progs.depart; r.programmes.avantCourse = P.progs.course;
    const pa = {}; for (const b of I.blocs || []) { const k = b[5] || '?'; if (!pa[k] || b[1] > pa[k]) pa[k] = b[1]; } r.pireAppelParPhase = pa; }
  return r;
}
/* (2026-12-15, retour-iphone-fable, lot A) LES CHIFFRES QUE LE VRAI IPHONE NOTE LUI-MÊME — passation/RETOUR-IPHONE-V1767.md compare le banc à la boîte noire de l'iPhone chaud : les instants où
   `etapes` et `lier` se libèrent, « prêt en », les programmes au « prêt » (renderer.info.programs.length, PAS le compte de linkProgram du banc), les trous de plus de 120 ms sous le serpent et le pire,
   la ligne « dense ». Le banc lit ces mêmes lignes dans les notes du jeu (`notes` : « 12.3 chargement | … ») et les trous de la sonde du serpent (`serpent` : dbgSerpent(), les 60 derniers avec leur
   colonne JS / GL / fil). Rend aussi `gels` : les lignes « gel » (une image de plus d'une seconde) avec leur instant. */
function vrai(notes, serpent) {
  const r = { etapes_s: null, lier_s: null, pret_s: null, plafond: null, programmesPret: null, etapes: null, dense: null, guetFin_s: null, trousSerpent: null, pireTrouSerpent_ms: null, trous250: null, pires: [], gels: [] };
  for (const n of notes || []) { const s = String(n); let m;
    if (/^[\d.]+ chargement \| /.test(s) && (m = /prêt en ([\d.]+) s/.exec(s))) { r.pret_s = +m[1];
      if ((m = /PLAFOND (\d+) s, manque « ([^»]+) »/.exec(s))) r.plafond = m[2];
      if ((m = /libérés : ([^·]*)/.exec(s))) { const e = /etapes ([\d.]+)/.exec(m[1]), l = /lier ([\d.]+)/.exec(m[1]); if (e) r.etapes_s = +e[1]; if (l) r.lier_s = +l[1]; }
      if ((m = /· programmes (\d+)/.exec(s))) r.programmesPret = +m[1];
      if ((m = /étapes (\d+)/.exec(s))) r.etapes = +m[1];
      if ((m = /dense (\d+) im, (\d+) pas, (\d+) tôles, (\d+) ms/.exec(s))) r.dense = { images: +m[1], pas: +m[2], toles: +m[3], ms: +m[4] }; }
    if ((m = /^([\d.]+) serpent \| fin du guet à ([\d.]+) s : (\d+) trou\(s\) > 120 ms, le pire (\d+) ms/.exec(s))) { r.guetFin_s = +m[2]; r.trousSerpent = +m[3]; r.pireTrouSerpent_ms = +m[4]; }
    if ((m = /^([\d.]+) gel \| ([\d.]+) s/.exec(s))) r.gels.push([+m[1], +m[2]]); }
  if (Array.isArray(serpent)) { r.trous250 = serpent.filter(x => x.d > 250).length;
    r.pires = serpent.slice().sort((a, b) => b.d - a.d).slice(0, 6).map(x => (x.t / 1000).toFixed(1) + ' s : ' + x.d + ' ms · JS ' + x.js + ' · GL ' + x.gl + ' · fil ' + x.fil); }
  return r;
}
module.exports = function puceIphone(o) {
  const O = Object.assign({ lien: 350, mode: 'pessimiste', uni: 30, present: 50, coupe: 15000, q: 0.0001, qu: 0.03, graine: 161, lecture: 'file', tex: 0 }, o || {});
  return '(' + MODELE.toString() + ')(' + JSON.stringify(O) + ');';
};
module.exports.phases = function (o) { return '(' + PHASES.toString() + ')(' + JSON.stringify(o || {}) + ');'; };
module.exports.resume = resume;
module.exports.vrai = vrai;
/* (lot A) LA CADENCE DE L'ÉCRAN, FIXÉE À 60 HZ. requestAnimationFrame suit l'écran du PC : 32 Hz dans une session de bureau à distance (MESURÉ le 15/12 : tout le banc tournait à 32 images/s, le film « à 32 i/s »
   au lieu de 53 la veille au même code), 75 ou 144 Hz sur d'autres écrans — or le chargement fait UNE étape par image, et le guichet un passage par image. Un iPhone donne 60 images/s à la page.
   Posé AVANT tout le reste (la sonde et les phases prennent requestAnimationFrame à leur naissance) : les rappels partent d'un minuteur calé sur 1000/hz ms, avec l'heure courante. Une erreur dans un rappel
   est relancée hors de la tournée (elle arrive à window.onerror, comme avec le vrai). `--hz 0` : la cadence de l'écran, comme avant. */
function CADENCE(HZ) {
  var P = 1000 / HZ, q = [], id = 0, pn = performance.now.bind(performance), st = window.setTimeout.bind(window), prochain = pn() + P;
  window.__bancHz = HZ;
  window.requestAnimationFrame = function (f) { q.push([++id, f]); return id; };
  window.cancelAnimationFrame = function (i) { for (var k = 0; k < q.length; k++) if (q[k][0] === i) { q.splice(k, 1); return; } };
  (function tic() { var n = pn(), L = q; q = [];
    for (var i = 0; i < L.length; i++) { try { L[i][1](n); } catch (e) { (function (x) { st(function () { throw x; }, 0); })(e); } }
    var m = pn(); prochain += P; if (prochain < m) prochain = m + P - ((m - prochain) % P); st(tic, Math.max(0, prochain - m)); })();
}
module.exports.cadence = function (hz) { return hz > 0 ? '(' + CADENCE.toString() + ')(' + (+hz) + ');' : ''; };
/* (lot A) LA VITESSE DU PC AU MOMENT DU PASSAGE : une boucle de calcul fixe, chronométrée dans le banc (pas dans la page), la meilleure de 5. Le N de --cpu est calé sur UN PC dans UN état de charge :
   ce chiffre, écrit dans chaque sortie (`pcRef_ms`), dit si deux passages se comparent (le 15/12 ce PC faisait tourner un autre travail à 80 % du processeur : 1,6 fois plus lent que la veille au même banc). */
module.exports.refPC = function () { let m = 1e9; for (let k = 0; k < 5; k++) { const t = process.hrtime.bigint(); let x = 0; for (let i = 0; i < 2e7; i++) x = (x + Math.sqrt(i * 1.0001) * 3.7) % 1000003; const d = Number(process.hrtime.bigint() - t) / 1e6; if (d < m) m = d; if (x < 0) m = 0; } return Math.round(m * 10) / 10; };
module.exports.options = function (A) { /* les options de ligne de commande communes aux bancs : --iphone 1 [--lien 350] [--mode pessimiste|hasard] [--uni 30] [--present 50] [--proba 0.0001] [--probauni 0.03] [--graine 161] [--lecture file|programme] [--tex 0] [--perte s] [--indispo ms] */
  const o = {}; if (A.lien !== undefined) o.lien = +A.lien; if (A.mode) o.mode = A.mode; if (A.uni !== undefined) o.uni = +A.uni; if (A.present !== undefined) o.present = +A.present;
  if (A.proba !== undefined) o.q = +A.proba; if (A.probauni !== undefined) o.qu = +A.probauni; if (A.graine !== undefined) o.graine = +A.graine; if (A.lecture) o.lecture = A.lecture; if (A.tex !== undefined) o.tex = +A.tex; if (A.coupe !== undefined) o.coupe = +A.coupe; if (A.perte !== undefined) o.perte = +A.perte; if (A.indispo !== undefined) o.indispo = +A.indispo; return o;
};
