/* ===== LA SONDE DU CLIGNOTEMENT (2026-12-24, Sacha : « les montagnes chinoises clignotent ») =====
   La caméra avance de --pas mètres par image, tout droit, à hauteur de conduite, le temps du jeu arrêté. Un pixel CLIGNOTE quand il monte puis redescend (ou l'inverse) de plus de --seuil niveaux
   sur trois images de suite : un vrai déplacement ne fait presque jamais ça, une surface qui se bat avec une autre, si. Rend les pour mille de pixels qui clignotent par image, et avec --out les images
   (la 1re vue, la carte du clignotement en rouge). node outils/banc-jade/clignote.cjs --q "invar=0" --tag avant [--carte jade --meteo midi --graine 7 --s 300,900,1500 --n 14 --pas .4 --out dossier] */
const fs = require('fs'), path = require('path');
const { serveur, portLibre, lanceChrome, tueChrome, CDP, dormir, tmp } = require('../banc-trainees/cdp.cjs');
const A = {}; for (let i = 2; i < process.argv.length; i += 2) A[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const JEU = path.resolve(__dirname, '..', '..', 'VERSION PRINCIPALE'), HTTP = +(A.http || 8461), P = +(A.cdp || 9661), W = +(A.w || 844), H = +(A.h || 475), D = +(A.dsf || 2.5);
const carte = A.carte || 'jade', S = (A.s || '300,900,1500').split(',').map(Number), N = +(A.n || 14), PAS = +(A.pas || .4), SEUIL = +(A.seuil || 10), tag = A.tag || 'x';
const SAVE = { v: 2, sfx: false, mus: false, vox: false, tuto: 1, permis: 1, bank: 48500, owned: [0, 1, 2, 3], ex: { runs: 12 }, plq: { m: 'fr', x: 'BANC', ok: 1 } };
const MESURE = `(async function(s,N,PAS,SEUIL,img){
  const R=dbgRoute(),i=Math.max(1,Math.min(R.NP-2,Math.round(s/R.L*(R.NP-1)))),p=R.pts[i],t=R.T[i],n=R.Nn[i];
  let cv=null;for(const c of document.querySelectorAll('canvas')){let g3=null;try{g3=c.getContext('webgl2')||c.getContext('webgl');}catch(e){}if(g3&&(!cv||c.width*c.height>cv.width*cv.height))cv=c;} /* la toile 3D, pas un calque du HUD de même taille */
  const w=cv.width,h=cv.height,c2=document.createElement('canvas');c2.width=w;c2.height=h;const g=c2.getContext('2d',{willReadFrequently:true}),I=[],heat=new Uint8Array(w*h);let nb=0,url=null;
  const pose=k=>{const a=-12+k*PAS;return {p:[p.x+t.x*a+n.x*5,p.y+t.y*a+n.y*5,p.z+t.z*a+n.z*5],c:[p.x+t.x*(a+80)+n.x*9,p.y+t.y*(a+80)+n.y*9,p.z+t.z*(a+80)+n.z*9],fov:72};};
  dbgAudit('vue',pose(0));await new Promise(r=>setTimeout(r,1500));
  for(let k=0;k<N;k++){dbgAudit('vue',pose(k));g.drawImage(cv,0,0);const d=g.getImageData(0,0,w,h).data,L=new Uint8Array(w*h);for(let j=0,q=0;j<L.length;j++,q+=4)L[j]=(d[q]*54+d[q+1]*183+d[q+2]*19)>>8;
    if(k===0&&img)url=c2.toDataURL('image/jpeg',.92);I.push(L);if(I.length>3)I.shift();
    if(I.length===3){const a=I[0],b=I[1],e=I[2];for(let j=0;j<b.length;j++){const u=b[j]-a[j],v=e[j]-b[j];if((u>SEUIL&&v<-SEUIL)||(u<-SEUIL&&v>SEUIL)){nb++;if(heat[j]<255)heat[j]++;}}}
    await new Promise(r=>setTimeout(r,0));}
  let carte=null;if(img){const im=g.getImageData(0,0,w,h);for(let j=0,q=0;j<heat.length;j++,q+=4){const v=heat[j];im.data[q]=v?255:im.data[q]*.35;im.data[q+1]=v?Math.max(0,180-v*40):im.data[q+1]*.35;im.data[q+2]=v?0:im.data[q+2]*.35;}g.putImageData(im,0,0);carte=c2.toDataURL('image/jpeg',.9);}
  return {s,w,h,pourMille:+(nb/(N-2)/(w*h)*1000).toFixed(2),url,carte};})`;
(async () => {
  for (const p of [HTTP, P]) if (!portLibre(p)) { console.error('port occupé', p); process.exit(2); }
  const prof = tmp(), srv = await serveur(JEU, HTTP); process.env.CHROME_OPTIONS = '--use-angle=metal --ignore-gpu-blocklist ' + (process.env.CHROME_OPTIONS || '');
  const { ch, pg } = await lanceChrome(P, prof, W, H), c = new CDP(pg.webSocketDebuggerUrl); await c.ok; const err = [];
  const fin = code => { try { c.close(); } catch (e) {} tueChrome(ch); srv.close(); setTimeout(() => { try { fs.rmSync(prof, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch (e) {} process.exit(code); }, 700); };
  setTimeout(() => { console.log('DÉLAI'); fin(3); }, +(A.delai || 170) * 1000).unref();
  c.ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') err.push(((m.params.exceptionDetails.exception || {}).description || m.params.exceptionDetails.text).slice(0, 200)); });
  try {
    await c.send('Page.enable'); await c.send('Runtime.enable'); await c.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: D, mobile: false });
    await c.send('Page.addScriptToEvaluateOnNewDocument', { source: 'try{localStorage.setItem("cashcarSave",' + JSON.stringify(JSON.stringify(SAVE)) + ')}catch(e){}' });
    const t0 = Date.now(); await c.send('Page.navigate', { url: `http://127.0.0.1:${HTTP}/index.html?intro=ancien&attente=0&prebati=0&colonne=0&poste=max&carte=${carte}&meteo=${A.meteo || 'midi'}&pistegraine=${A.graine || 7}` + (A.q ? '&' + A.q : '') });
    const attend = async (e, ms) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (await c.ev(e, 20000)) return true; } catch (x) {} await dormir(300); } return false; };
    if (!await attend("window.__gameReady&&typeof dbgJouer==='function'", 90000)) throw new Error('jeu pas prêt'); await c.ev("document.getElementById('splash')&&document.getElementById('splash').click()");
    let ok = false; for (let k = 0; k < 3 && !ok; k++) { await c.ev('dbgJouer()'); ok = await attend('dbgState().started&&dbgState().running', 25000); } if (!ok) throw new Error('course pas partie');
    await c.ev('try{dbgImmortel(true)}catch(e){};dbgAuto(1,0,{nit:0})'); await dormir(+(A.attente || 6) * 1000);
    await c.ev("(function(){for(const id of ['hud','garage','mobCtl','bNitro','serieW','mvW']){const e=document.getElementById(id);if(e)e.style.display='none';}})()"); const pret = Date.now() - t0, R = [];
    for (const s of S) { const r = await c.ev(`${MESURE}(${s},${N},${PAS},${SEUIL},${A.out ? 1 : 0})`, 90000); if (A.out) { fs.mkdirSync(A.out, { recursive: true }); for (const k of ['url', 'carte']) if (r[k]) fs.writeFileSync(path.join(A.out, `${tag}-s${s}-${k === 'url' ? 'vue' : 'clignote'}.jpg`), Buffer.from(r[k].split(',')[1], 'base64')); } R.push(r); }
    console.log(tag.padEnd(14), 'toile', R[0].w + 'x' + R[0].h, '| pixels qui clignotent (‰) :', R.map(r => 's' + r.s + ' ' + r.pourMille).join(' · '), '| moyenne', (R.reduce((s, r) => s + r.pourMille, 0) / R.length).toFixed(2), '| prêt', (pret / 1000).toFixed(0) + ' s', '| erreurs', err.length, err.slice(0, 2).join(' / ')); fin(0);
  } catch (e) { console.log(tag, 'ÉCHEC', e.message, err.slice(0, 3)); fin(1); }
})();
