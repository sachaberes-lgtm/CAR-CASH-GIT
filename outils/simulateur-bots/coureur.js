/* ===== LE COUREUR (30/12/2026) : UNE course, UN programme neuf =====
   Recoit par message { source, fichier, graine, voiture, carte, tmax, regime, requete }.
   Envoie pendant la course : {k:'route',...} a chaque nouvelle route, {k:'poses',p:[...]} deux fois par seconde de jeu ; puis {k:'fin',...} ou {k:'refus',...}.
   Le bot tourne dans le bac ferme de piloter.js (ni fichiers, ni reseau, ni horloge, ni hasard). */
'use strict';
const path = require('path'), ML = path.join(require('./moteur'), 'ml');
const muet = () => {}; for (const k of ['log', 'warn', 'error', 'info']) console[k] = muet;

/* la pose de la caisse, comme le studio : position, avant, mode (1 sol, 2 vol, 3 explosion), km/h, nitro, palier, pieces, figures */
const POSE = '(function(){const p=carGroup.position,q=carGroup.quaternion;let k=0,n=0;' +
  'try{k=mode==="drive"?Math.round(Math.abs(vA)*3.6*SPD*vitMult()):mode==="fall"?Math.round(volH(fallVel)*3.6*SPD):0;}catch(e){}' +
  'try{n=nitroOn?1:0;}catch(e){}' +
  'return [p.x,p.y,p.z,2*(q.x*q.z+q.w*q.y),2*(q.y*q.z-q.w*q.x),1-2*(q.x*q.x+q.y*q.y),2*(q.x*q.y-q.w*q.z),1-2*(q.x*q.x+q.z*q.z),2*(q.y*q.z+q.w*q.x),mode==="drive"?1:mode==="fall"?2:3,k,n,runStats.tricks|0];})()';
const r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100;

process.once('message', t => {
  let envoyer = m => { try { process.send(m); } catch (e) {} };
  try {
    const { ouvrir, charger, course } = require(path.join(ML, 'bot', 'piloter'));
    /* la main robot, demandee par la fiche du bot (ml/paquet/LISEZ-MOI.md) : a poser avant la course */
    if (t.main) { const { HUMAIN } = require(path.join(ML, 'bot', 'doigts')); HUMAIN.decision = t.main.decision; HUMAIN.appui = t.main.appui; HUMAIN.repos = t.main.appui; }
    let C;
    try { C = charger(t.fichier, { source: t.source, ms: 5000 }); }
    catch (e) { process.send({ k: 'refus', raison: String(e && e.message || e).slice(0, 300) }, () => process.exit(0)); return; }
    const c0 = Date.now(), J = ouvrir({ regime: t.regime, query: t.requete || '' }), chargement = Date.now() - c0;
    const rate = t.exact ? [] : require('./vite').poser(J, '');
    let route = -1, pts0 = null, lot = [];
    const image = (J9, fr) => {
      if (fr % 6) return;
      const T = J9.g.sandbox.__TRK();
      if (T.pts !== pts0 && T.pts.length > 10) {
        pts0 = T.pts; route++;
        /* la route, un point tous les ~12 m : l'axe et le cote (B) */
        const n = T.pts.length, pas = Math.max(1, Math.round(n / Math.max(20, T.L / 12))), A = [];
        for (let i = 0; i < n; i += pas) { const p = T.pts[i], b = T.B[i]; if (p && b) A.push(r1(p.x), r1(p.y), r1(p.z), r2(b.x), r2(b.y), r2(b.z)); }
        let carte = '?', demi = 28; try { carte = J9.ev('SF.der&&SF.der.carte||"?"'); demi = J9.ev('ROAD_HALF'); } catch (e) {}
        envoyer({ k: 'route', r: route, carte, demi, pts: A });
      }
      const p = J9.ev(POSE);
      lot.push([r2(fr / 60), route, r1(p[0]), r1(p[1]), r1(p[2]), r2(p[3]), r2(p[4]), r2(p[5]), r2(p[6]), r2(p[7]), r2(p[8]), p[9], p[10], p[11], p[12]]);
      if (lot.length >= 5) { envoyer({ k: 'poses', p: lot }); lot = []; }
    };
    const c1 = Date.now(), r = course(J, C, t.graine, { image, tmax: t.tmax, voiture: t.voiture, carte: t.carte || null });
    if (lot.length) envoyer({ k: 'poses', p: lot });
    const b = r.bilan;
    delete b.yeux;
    process.send({ k: 'fin', nom: C.nom, rate: rate.length ? rate : undefined, chargement, calcul: Date.now() - c1, cpu: Math.round((process.cpuUsage().user + process.cpuUsage().system) / 1e3), memoire: Math.round(process.resourceUsage().maxRSS / 1024 / (process.platform === 'darwin' ? 1024 : 1)), bilan: b, touches: t.garder ? r.touches : undefined }, () => process.exit(0));
  } catch (e) { process.send({ k: 'panne', raison: String(e && e.stack || e).slice(0, 600) }, () => process.exit(1)); }
});
