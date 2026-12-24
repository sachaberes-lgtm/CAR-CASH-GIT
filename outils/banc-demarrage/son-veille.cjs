/* ===== COMBIEN COÛTE LE 1er AudioContext, AVEC ET SANS LE SERVICE AUDIO RÉVEILLÉ D'AVANCE (2026-12-24, finale · chargement) =====
   Une page vide, un Chrome neuf à chaque essai, muet. « sans » : l'AudioContext naît 3 s après l'ouverture ; « avec » : la liste des périphériques est demandée d'abord (sonVeille, code/moteur/charge-ordi.js).
   Les essais alternent (sans, avec, sans, avec). BANC_PRIORITE=haute : Chrome passe devant l'usine des bots.
     node outils/banc-demarrage/son-veille.cjs [--n 2] [--attente 2500] [--cdp 9874 --http 9873]
   --attente : ms entre la liste des périphériques et l'AudioContext (dans le jeu : ~25 s, du serpent à l'appui sur la boule). Relève aussi les processus « utilitaires » de Chrome (le service audio en est un) au début et à la fin de l'attente. */
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const { portLibre, lanceChrome, tueChrome, CDP, dormir } = require('../banc-trainees/cdp.cjs');
const A = {}; for (let i = 2; i < process.argv.length; i += 2) A[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const N = +(A.n || 2), ATT = +(A.attente || 2500), P_HTTP = +(A.http || 9873), P_CDP = +(A.cdp || 9874);
(async () => {
  await require('../banc-clignote/places.cjs').prendre(); /* une place de navigateur, partagée entre les sessions */
  for (const p of [P_HTTP, P_CDP]) if (!portLibre(p)) throw new Error('port occupé ' + p);
  const srv = http.createServer((q, r) => { r.writeHead(200, { 'Content-Type': 'text/html' }); r.end('<!doctype html><title>son</title>'); }); await new Promise(ok => srv.listen(P_HTTP, '127.0.0.1', ok));
  const L = { sans: [], avec: [], liste: [] };
  for (let i = 0; i < N * 2; i++) {
    const avec = i % 2 === 1, prof = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-son-')); let ch, c;
    try {
      for (let k = 0; k < 40 && !portLibre(P_CDP); k++) await dormir(250); if (!portLibre(P_CDP)) throw new Error('le Chrome d\'avant tient encore le port'); /* un Chrome neuf à chaque essai, sinon le service audio est déjà réveillé */
      const l = await lanceChrome(P_CDP, prof, 800, 600), pg = l.pg; ch = l.ch;
      c = new CDP(pg.webSocketDebuggerUrl); await c.ok; await c.send('Page.enable'); await c.send('Page.navigate', { url: `http://127.0.0.1:${P_HTTP}/` }); await dormir(800);
      const bw = new CDP((await (await fetch(`http://127.0.0.1:${P_CDP}/json/version`)).json()).webSocketDebuggerUrl); await bw.ok; const util = async () => { try { return (await bw.send('SystemInfo.getProcessInfo')).processInfo.filter(p => !/browser|renderer|gpu/i.test(p.type)).length; } catch (e) { return -1; } };
      const suivi = []; let fini = false; const guet = (async () => { while (!fini) { suivi.push(await util()); await dormir(Math.max(700, ATT / 12)); } })();
      const r = await c.ev(`(async function(){var a=performance.now(),liste=null;${avec ? "await navigator.mediaDevices.enumerateDevices();liste=Math.round(performance.now()-a);" : ''}window.__liste=1;await new Promise(function(r){setTimeout(r,${ATT});});var t=performance.now(),C=new AudioContext({sampleRate:48000});var d=performance.now()-t;C.close();return [Math.round(d*10)/10,liste];})()`, 30000 + ATT); fini = true; await guet; suivi.push(await util()); bw.close();
      L[avec ? 'avec' : 'sans'].push(r[0]); if (avec) L.liste.push(r[1]); console.log(avec ? 'avec' : 'sans', 'AudioContext', r[0], 'ms', avec ? '(liste ' + r[1] + ' ms, à côté)' : '', '· processus utilitaires', suivi.join(' '));
    } finally { try { c && c.close(); } catch (e) {} try { ch && tueChrome(ch); } catch (e) {} await dormir(600); try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) {} }
  }
  srv.close(); console.log(JSON.stringify(L)); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
