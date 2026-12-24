/* ===== LE LABO DU CLIGNOTEMENT (2026-12-24, Sacha : « les montagnes chinoises sont très mal définies, ça bug beaucoup, elle clignote ») =====
   Un Chrome sans fenêtre et muet reste OUVERT sur une carte ; chaque essai s'y branche en quelques secondes (la page met ~45 s à être prête, un essai 2 à 10 s).
     node outils/banc-clignote/labo.cjs ouvre   --cdp 9701 --http 8701 [--carte jade --meteo midi --graine 7 --w 1280 --h 720 --dsf 1.5 --dir "VERSION PRINCIPALE" --q "a=b"]   (à laisser tourner)
     node outils/banc-clignote/labo.cjs mesure  --cdp 9701 --s 300,900 [--n 10 --pas .4 --chauffe 0 --seuil 10 --out dossier --tag x]
     node outils/banc-clignote/labo.cjs photo   --cdp 9701 --s 300,900 --out dossier --tag x [--ht 5 --av 80 --loupe x,y,largeur,hauteur,grossissement]
     node outils/banc-clignote/labo.cjs ev      --cdp 9701 --f essai.js   (ou --e "dbgState()")
     node outils/banc-clignote/labo.cjs recharge --cdp 9701 [--q "sans=x"]  ·  ferme --cdp 9701
   MESURE : la caméra avance de --pas m par image, tout droit, le temps du jeu arrêté. Un pixel CLIGNOTE quand il monte puis redescend (ou l'inverse) de plus de --seuil niveaux sur trois images de suite.
   Rend les pour mille de pixels qui clignotent, et avec --out la vue et la carte du clignotement. Une image vide est une ERREUR, jamais un 0 (le piège du 24/12 : la plus grande toile de la page n'était pas celle du jeu). */
const fs = require('fs'), path = require('path');
const { serveur, portLibre, lanceChrome, tueChrome, CDP, dormir, tmp } = require('../banc-trainees/cdp.cjs');
const cmd = process.argv[2], A = {}; for (let i = 3; i < process.argv.length; i += 2) A[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const JEU = path.resolve(A.dir || path.resolve(__dirname, '..', '..', 'VERSION PRINCIPALE')), HTTP = +(A.http || 8701), P = +(A.cdp || 9701), W = +(A.w || 1280), H = +(A.h || 720), D = +(A.dsf || 1.5);
const SAVE = { v: 2, sfx: false, mus: false, vox: false, tuto: 1, permis: 1, bank: 48500, owned: [0, 1, 2, 3], ex: { runs: 12 }, plq: { m: 'fr', x: 'BANC', ok: 1 } };
const adresse = q => `http://127.0.0.1:${A.http || HTTP}/index.html?intro=ancien&attente=0&prebati=0&colonne=0&poste=${A.poste || 'max'}&carte=${A.carte || 'jade'}&meteo=${A.meteo || 'midi'}&pistegraine=${A.graine || 7}` + (q ? '&' + q : '');
const LIT = `const R0=dbgScene().rdr,gl=R0.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,px=new Uint8Array(w*h*4);
  const lit=()=>{gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,px);R0.state&&R0.state.reset&&0;};
  const R=dbgRoute(),cad=(s,a,ht,av)=>{const i=Math.max(1,Math.min(R.NP-2,Math.round(s/R.L*(R.NP-1)))),p=R.pts[i],t=R.T[i],n=R.Nn[i];return {p:[p.x+t.x*a+n.x*ht,p.y+t.y*a+n.y*ht,p.z+t.z*a+n.z*ht],c:[p.x+t.x*(a+av)+n.x*(ht+4),p.y+t.y*(a+av)+n.y*(ht+4),p.z+t.z*(a+av)+n.z*(ht+4)],fov:72};};
  const image=(f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),im=g.createImageData(w,h),o=im.data;for(let y=0;y<h;y++){const a=(h-1-y)*w*4;o.set(px.subarray(a,a+w*4),y*w*4);}for(let i=3;i<o.length;i+=4)o[i]=255;if(f)f(o);g.putImageData(im,0,0);return c.toDataURL('image/jpeg',.93);};
  const loupe=(x0,y0,cw,ch,z)=>{const c=document.createElement('canvas');c.width=cw*z;c.height=ch*z;const g=c.getContext('2d'),im=g.createImageData(cw*z,ch*z),o=im.data;for(let y=0;y<ch*z;y++)for(let x=0;x<cw*z;x++){const a=((h-1-(y0+(y/z|0)))*w+x0+(x/z|0))*4,q=(y*cw*z+x)*4;o[q]=px[a];o[q+1]=px[a+1];o[q+2]=px[a+2];o[q+3]=255;}g.putImageData(im,0,0);return c.toDataURL('image/png');};
  const vide=()=>{let mn=255,mx=0;for(let j=1;j<px.length;j+=388){if(px[j]<mn)mn=px[j];if(px[j]>mx)mx=px[j];}return mx-mn<12;};`;
const MESURE = `(async function(s,N,PAS,SEUIL,img,ht,av,CH){${LIT}
  const I=[],heat=new Uint8Array(w*h);let nb=0,url=null,en=0;
  dbgAudit('vue',cad(s,-12,ht,av));await new Promise(r=>setTimeout(r,700));
  for(let k=-CH;k<0;k++)dbgAudit('vue',cad(s,-12+k*PAS,ht,av));
  for(let k=0;k<N;k++){dbgAudit('vue',cad(s,-12+k*PAS,ht,av));lit();if(k===0){if(vide())throw new Error('IMAGE VIDE à s'+s);if(img)url=image();}
    const L=new Uint8Array(w*h);for(let j=0,q=0;j<L.length;j++,q+=4)L[j]=(px[q]*54+px[q+1]*183+px[q+2]*19)>>8;I.push(L);if(I.length>3)I.shift();
    if(I.length===3){const a=I[0],b=I[1],e=I[2];for(let j=0;j<b.length;j++){const u=b[j]-a[j],v=e[j]-b[j];if((u>SEUIL&&v<-SEUIL)||(u<-SEUIL&&v>SEUIL)){nb++;en+=Math.min(Math.abs(u),Math.abs(v));if(heat[j]<255)heat[j]++;}}}
    if(k%4===3)await new Promise(r=>setTimeout(r,0));}
  let carte=null;if(img)carte=image(o=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=heat[(h-1-y)*w+x],q=(y*w+x)*4;o[q]=v?255:o[q]*.35;o[q+1]=v?Math.max(0,180-v*40):o[q+1]*.35;o[q+2]=v?0:o[q+2]*.35;}});
  return {s,w,h,pourMille:+(nb/(N-2)/(w*h)*1000).toFixed(2),force:+(en/(N-2)/(w*h)).toFixed(3),url,carte};})`;
const PHOTO = `(async function(s,ht,av,L,PAS,CH){${LIT} dbgAudit('vue',cad(s,-12,ht,av));await new Promise(r=>setTimeout(r,500));for(let k=-CH;k<0;k++)dbgAudit('vue',cad(s,-12+k*PAS,ht,av));dbgAudit('vue',cad(s,-12,ht,av));lit();if(vide())throw new Error('IMAGE VIDE à s'+s);return L?loupe.apply(null,L):image();})`;
const ecrit = (f, u) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); };
async function branche() { const t = await (await fetch(`http://127.0.0.1:${P}/json`)).json(), pg = t.find(x => x.type === 'page' && /127\.0\.0\.1/.test(x.url)) || t.find(x => x.type === 'page'), c = new CDP(pg.webSocketDebuggerUrl); await c.ok; c.url = pg.url; return c; }
async function prepare(c, url) {
  await c.send('Page.navigate', { url }); const attend = async (e, ms) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (await c.ev(e, 20000)) return true; } catch (x) {} await dormir(300); } return false; };
  if (!await attend("window.__gameReady&&typeof dbgJouer==='function'&&(!window.__ccCharge||__ccCharge())", 120000)) throw new Error('jeu pas prêt'); await c.ev("document.getElementById('splash')&&document.getElementById('splash').click()"); await attend("document.body.classList.contains('titreCiel')&&!document.body.classList.contains('voletSort')", 20000); await dormir(700); /* (24/12) JOUER touché avant que le menu soit ouvert : son ouverture annule le départ, et le 2e appui tire une autre carte */
  let ok = false; for (let k = 0; k < 3 && !ok; k++) { await c.ev('dbgJouer()'); ok = await attend('dbgState().started&&dbgState().running', 80000); } /* 80 s : appuyer deux fois sur JOUER tire une AUTRE carte (celle de l'adresse ne vaut que pour la première course) */ if (!ok) throw new Error('course pas partie');
  await c.ev('try{dbgImmortel(true)}catch(e){};dbgAuto(1,0,{nit:0})'); await dormir(+(A.attente || 6) * 1000);
  await c.ev("dbgAudit('vue',{p:[0,50,0],c:[0,50,100]})"); c.lieu = await c.ev("(dbgNiveau()||{}).lieu+' / '+(dbgNiveau()||{}).ciel+', '+Math.round(dbgRoute().L)+' m'"); }
(async () => {
  if (cmd === 'ouvre') { for (const p of [HTTP, P]) if (!portLibre(p)) { console.error('port occupé', p); process.exit(2); }
    const prof = tmp(), srv = await serveur(JEU, HTTP); if (process.platform === 'darwin') process.env.CHROME_OPTIONS = '--use-angle=metal --ignore-gpu-blocklist ' + (process.env.CHROME_OPTIONS || '');
    const { ch, pg } = await lanceChrome(P, prof, W, H), c = new CDP(pg.webSocketDebuggerUrl); await c.ok;
    const fin = code => { try { c.close(); } catch (e) {} tueChrome(ch); srv.close(); setTimeout(() => { try { fs.rmSync(prof, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch (e) {} process.exit(code); }, 700); };
    process.on('SIGINT', () => fin(0)); process.on('SIGTERM', () => fin(0)); c.ws.addEventListener('close', () => fin(0)); setTimeout(() => { console.log('DÉLAI du labo'); fin(3); }, +(A.vie || 5400) * 1000).unref();
    c.ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') console.log('ERREUR PAGE', ((m.params.exceptionDetails.exception || {}).description || m.params.exceptionDetails.text).slice(0, 300)); });
    await c.send('Page.enable'); await c.send('Runtime.enable'); await c.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: D, mobile: false });
    await c.send('Page.addScriptToEvaluateOnNewDocument', { source: 'try{localStorage.setItem("cashcarSave",' + JSON.stringify(JSON.stringify(SAVE)) + ')}catch(e){}' });
    try { await prepare(c, adresse(A.q)); console.log('PRÊT', P, c.lieu); } catch (e) { console.log('ÉCHEC', e.message); fin(1); } return; }
  const c = await branche(), sort = k => { c.close(); process.exit(k); };
  try {
    if (cmd === 'ferme') { await c.send('Browser.close').catch(() => {}); return sort(0); }
    if (cmd === 'recharge') { A.http = A.http || /:(\d+)\//.exec(c.url)[1]; const u = new URL(c.url); if (!A.carte) A.carte = u.searchParams.get('carte'); if (!A.meteo) A.meteo = u.searchParams.get('meteo'); if (!A.graine) A.graine = u.searchParams.get('pistegraine'); await prepare(c, adresse(A.q)); console.log('PRÊT', P, c.lieu); return sort(0); }
    if (cmd === 'ev') { const r = await c.ev(A.f ? fs.readFileSync(A.f, 'utf8') : A.e, +(A.delai || 90000)); console.log(typeof r === 'string' ? r : JSON.stringify(r, null, 1)); return sort(0); }
    const S = (A.s || '300,900,1500').split(',').map(Number), R = [], tag = A.tag || 'x';
    for (const s of S) {
      if (cmd === 'photo') { ecrit(path.join(A.out, `${tag}-s${s}.${A.loupe ? 'png' : 'jpg'}`), await c.ev(`${PHOTO}(${s},${A.ht || 5},${A.av || 80},${A.loupe ? '[' + A.loupe + ']' : 'null'},${A.pas || .4},${A.chauffe || 0})`, 60000)); continue; }
      const r = await c.ev(`${MESURE}(${s},${A.n || 10},${A.pas || .4},${A.seuil || 10},${A.out ? 1 : 0},${A.ht || 5},${A.av || 80},${A.chauffe || 0})`, 120000); if (A.out) { ecrit(path.join(A.out, `${tag}-s${s}-vue.jpg`), r.url); ecrit(path.join(A.out, `${tag}-s${s}-clignote.jpg`), r.carte); } R.push(r); }
    if (R.length) console.log(tag.padEnd(14), R[0].w + 'x' + R[0].h, '| clignote ‰ :', R.map(r => 's' + r.s + ' ' + r.pourMille).join(' · '), '| moyenne', (R.reduce((s, r) => s + r.pourMille, 0) / R.length).toFixed(2), '| force', (R.reduce((s, r) => s + r.force, 0) / R.length).toFixed(3));
    sort(0);
  } catch (e) { console.log('ÉCHEC', e.message.slice(0, 500)); sort(1); }
})();
