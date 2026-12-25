/* ===== L'ACCUEIL EN IMAGES (2026-12-25, session finale : « les petits nuages de l'écran d'accueil sont mouchetés de taches bleu nuit ») =====
   labo.cjs part toujours en course : celui-ci reste à l'accueil, dans la vraie page (aucune carte dans l'adresse), muet, et photographie ce qu'on y voit.
     node outils/banc-clignote/accueil.cjs ouvre    --cdp 9731 --http 8731 [--q "sans=x" --w 1280 --h 720 --dsf 1.5 --vie 600]   (à laisser tourner)
     node outils/banc-clignote/accueil.cjs recharge --cdp 9731 [--q "sans=x"]
     node outils/banc-clignote/accueil.cjs ecran    --cdp 9731 --out dossier --tag x [--t 0,3,6 --pose 1 --ui 0 --clip x,y,l,h --zoom 3]
   --pose 1 : sept cumulus posés aux mêmes endroits, la chute arrêtée (avant / après au même point) ; sans lui, l'accueil tel qu'il vit. `ferme` et `ev` : ceux de labo.cjs.
   `colonne=0` : sans lui, la page de l'ordinateur met le jeu dans un cadre (une page dans la page) et les crochets dbgXxx n'y sont pas à la surface. */
const fs = require('fs'), path = require('path');
const { serveur, portLibre, lanceChrome, tueChrome, CDP, dormir, tmp } = require('../banc-trainees/cdp.cjs');
const cmd = process.argv[2], A = {}; for (let i = 3; i < process.argv.length; i += 2) A[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const JEU = path.resolve(A.dir || path.resolve(__dirname, '..', '..', 'VERSION PRINCIPALE')), HTTP = +(A.http || 8731), P = +(A.cdp || 9731), W = +(A.w || 1280), H = +(A.h || 720), D = +(A.dsf || 1.5);
const SAVE = { v: 2, sfx: false, mus: false, vox: false, tuto: 1, permis: 1, bank: 48500, owned: [0, 1, 2, 3], ex: { runs: 12 }, plq: { m: 'fr', x: 'BANC', ok: 1 } };
const adresse = (q, port) => `http://127.0.0.1:${port || HTTP}/index.html?intro=ancien&attente=0&colonne=0&poste=${A.poste || 'max'}` + (q ? '&' + q : '');
/* [droite, devant, rayon, gabarit (celui de la place dans CHUTE_NU : 0 1 2 3 4 3 0), vitesse, hauteur] : de près, de côté, en haut, au loin */
const POSE = [[-34, 120, 17, 0, 0, 6], [30, 105, 14, 1, 0, 14], [6, 170, 20, 2, 0, -26], [-90, 260, 34, 3, 0, 40], [96, 280, 36, 4, 0, -14], [-14, 88, 8, 3, 0, 18], [58, 170, 20, 0, 0, 34]];
async function branche() { const t = await (await fetch(`http://127.0.0.1:${P}/json`)).json(), pg = t.find(x => x.type === 'page' && /127\.0\.0\.1/.test(x.url)) || t.find(x => x.type === 'page'), c = new CDP(pg.webSocketDebuggerUrl); await c.ok; c.url = pg.url; return c; }
async function prepare(c, url) {
  await c.send('Page.navigate', { url }); const attend = async (e, ms) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (await c.ev(e, 20000)) return true; } catch (x) {} await dormir(300); } return false; };
  if (!await attend("window.__gameReady&&typeof dbgChute==='function'&&(!window.__ccCharge||__ccCharge())", 120000)) throw new Error('jeu pas prêt');
  await c.ev("document.getElementById('splash')&&document.getElementById('splash').click()");
  if (!await attend("document.body.classList.contains('titreCiel')&&!document.body.classList.contains('voletSort')", 40000)) throw new Error("l'accueil ne s'ouvre pas");
  if (!await attend('dbgChute().nu>5', 40000)) throw new Error('pas de nuages à l\'accueil'); }
(async () => {
  if (cmd === 'ouvre') { for (const p of [HTTP, P]) if (!portLibre(p)) { console.error('port occupé', p); process.exit(2); }
    const prof = tmp(), srv = await serveur(JEU, HTTP), { ch, pg } = await lanceChrome(P, prof, W, H), c = new CDP(pg.webSocketDebuggerUrl); await c.ok;
    const fin = code => { try { c.close(); } catch (e) {} tueChrome(ch); srv.close(); setTimeout(() => { try { fs.rmSync(prof, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch (e) {} process.exit(code); }, 700); };
    process.on('SIGINT', () => fin(0)); process.on('SIGTERM', () => fin(0)); c.ws.addEventListener('close', () => fin(0)); setTimeout(() => { console.log('DÉLAI de l\'accueil'); fin(3); }, +(A.vie || 600) * 1000).unref();
    c.ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') console.log('ERREUR PAGE', ((m.params.exceptionDetails.exception || {}).description || m.params.exceptionDetails.text).slice(0, 300)); });
    await c.send('Page.enable'); await c.send('Runtime.enable'); await c.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: D, mobile: false });
    await c.send('Page.addScriptToEvaluateOnNewDocument', { source: 'try{localStorage.setItem("cashcarSave",' + JSON.stringify(JSON.stringify(SAVE)) + ')}catch(e){}' });
    try { await prepare(c, adresse(A.q)); console.log('PRÊT', P, 'accueil'); } catch (e) { console.log('ÉCHEC', e.message); fin(1); } return; }
  const c = await branche(), sort = k => { c.close(); process.exit(k); };
  try {
    if (cmd === 'recharge') { await prepare(c, adresse(A.q, /:(\d+)\//.exec(c.url)[1])); console.log('PRÊT', P, 'accueil', A.q || ''); return sort(0); }
    if (A.ui === '0') await c.ev("(function(){var s=document.getElementById('bancSansUi')||document.head.appendChild(Object.assign(document.createElement('style'),{id:'bancSansUi'}));s.textContent='body *{visibility:hidden!important}canvas{visibility:visible!important}';return 1;})()");
    if (A.pose) { await c.ev(`dbgChute({NU:${JSON.stringify(A.pose === '1' ? POSE : JSON.parse(A.pose))},orb:0,tour:0,faceA:0,vit:0,pasV:0,fige:1})&&1`); await dormir(1500); }
    const T = (A.t || '0').split(',').map(Number); let t = 0; fs.mkdirSync(A.out, { recursive: true });
    for (const x of T) { if (x > t) { await dormir((x - t) * 1000); t = x; }
      const o = { format: 'jpeg', quality: 93 }; if (A.clip) { const k = A.clip.split(',').map(Number); o.clip = { x: k[0], y: k[1], width: k[2], height: k[3], scale: +(A.zoom || 1) }; }
      const f = path.join(A.out, `${A.tag || 'x'}-t${x}.jpg`); fs.writeFileSync(f, Buffer.from((await c.send('Page.captureScreenshot', o)).data, 'base64')); console.log(f, JSON.stringify(await c.ev('(function(){var d=dbgChute();return {nu:d.nu,tris:d.tris,pas:d.pas.filter(function(p){return p[3];}).length};})()'))); }
    sort(0);
  } catch (e) { console.log('ÉCHEC', e.message.slice(0, 500)); sort(1); }
})();
