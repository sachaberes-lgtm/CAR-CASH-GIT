/* LA MÊME IMAGE, AU PIXEL PRÈS ? (2026-12-25, « un PC qui tient 60 images/s reste au maximum au pixel près »)
   Le jeu joue la même course dans deux versions, sur une HORLOGE FABRIQUÉE : chaque image avance de 16,67 ms, quoi qu'en dise la vraie carte. C'est un PC qui tient 60 images/s sans une image en retard, et la course
   est la même d'un chargement à l'autre (hasard semé, minuteries comprises). Aux images demandées, la toile du jeu est relue et comparée pixel par pixel.
     node outils/banc-pc/pixels.cjs --avant=05a258260 [--apres=sha] [--q=carte=nuages&nompuce=…] [--w=1280 --h=720 --dsf=1 --mobile=1] [--images=60,240,600] [--luid=haut,bas] [--dossier=captures]
   Trois chargements : avant, après, avant, chacun dans une page neuve. La première et la troisième disent ce que vaut la comparaison (0 pixel d'écart = l'horloge fabriquée suffit) ; la deuxième, ce que la nouvelle version change.
   Sortie 1 si l'après s'écarte de l'avant plus que l'avant de lui-même. */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const { portLibre, lanceChrome, tueChrome, CDP, dormir, tmp } = require('../banc-trainees/cdp.cjs');
const RACINE = path.join(__dirname, '../..'), DOS = path.join(RACINE, 'VERSION PRINCIPALE'), A = {};
for (const a of process.argv.slice(2)) { const m = /^--([a-z]+)=?(.*)$/.exec(a); if (m) A[m[1]] = m[2]; }
const W = +(A.w || 1280), H = +(A.h || 720), D = +(A.dsf || 1), IM = (A.images || '60,240,600').split(',').map(Number), Q = A.q || 'carte=nuages&meteo=midi';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.woff2': 'font/woff2', '.wasm': 'application/wasm' };
const de = c => { if (!c) return fs.readFileSync(path.join(DOS, 'index.html')); const r = spawnSync('git', ['show', c + ':VERSION PRINCIPALE/index.html'], { cwd: RACINE, maxBuffer: 1 << 28 }); if (r.status !== 0) throw new Error('git show ' + c); return r.stdout; };
/* dans la page, avant tout : la sauvegarde muette, le nom de la puce, le hasard semé, et l'horloge. Le temps, les minuteries et les images n'avancent que par __pas(n), DÈS LE CHARGEMENT, et jamais tant qu'un fichier,
   une image à décoder, une police ou un travailleur n'a pas répondu : l'ordre des choses est le même d'un chargement à l'autre */
const AVANT = `try{localStorage.clear();sessionStorage.clear();localStorage.setItem('cashcarSave',JSON.stringify({v:2,sfx:false,mus:false,vox:false,tuto:1,permis:1,bank:48500,owned:[0,1,2,3],ex:{runs:12},plq:{m:'fr',x:'BANC',ok:1}}));}catch(e){}
(function(){var m=/[?&]nompuce=([^&]*)/.exec(location.search),nom=m?decodeURIComponent(m[1]):'';
[window.WebGLRenderingContext,window.WebGL2RenderingContext].forEach(function(C){if(!C)return;var g=C.prototype.getParameter,h=C.prototype.getProgramParameter;if(nom)C.prototype.getParameter=function(p){return p===37446?nom:g.call(this,p);};C.prototype.getProgramParameter=function(p,q){if(q===0x91B1){h.call(this,p,this.LINK_STATUS);return true;}return h.call(this,p,q);};});
var GL=[],GC=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t){var c=GC.apply(this,arguments);if(c&&/webgl/.test(t)&&GL.indexOf(c)<0)GL.push(c);return c;};
var P=performance.now.bind(performance),ST=window.setTimeout.bind(window),V=1000,D0=1798000000000,T=[],F=[],id=0,appels=0,a=20261225,J=new Set();
Math.random=function(){a=(a+0x6D2B79F5)>>>0;var t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
performance.now=function(){if(++appels>2e5){appels=0;V+=1;}return V;};var maintenant=function(){return Math.floor(D0+V);};
window.Date=new Proxy(Date,{construct:function(C,x){return x.length?Reflect.construct(C,x):new C(maintenant());},apply:function(C){return new C(maintenant()).toString();},get:function(C,k){return k==='now'?maintenant:C[k];}});
window.requestAnimationFrame=function(f){F.push([++id,f]);return id;};window.cancelAnimationFrame=function(i){F=F.filter(function(x){return x[0]!==i;});};
var pose=function(rep){return function(f,d){var x=[].slice.call(arguments,2),q=Math.max(rep?1:0,+d||0);if(typeof f!=='function')f=new Function(String(f));T.push([++id,V+q,f,x,rep?q:0]);return id;};},ote=function(i){T=T.filter(function(x){return x[0]!==i;});};
window.setTimeout=pose(false);window.setInterval=pose(true);window.clearTimeout=window.clearInterval=ote;window.requestIdleCallback=function(f){return window.setTimeout(function(){f({didTimeout:false,timeRemaining:function(){return 8;}});},1);};window.cancelIdleCallback=ote;
var jeton=function(){var j={t:P()};J.add(j);return j;},rend=function(j){ST(function(){J.delete(j);},0);},suit=function(o,k){var f=o&&o[k];if(!f)return;o[k]=function(){var j=jeton(),p=f.apply(this,arguments),r=function(){rend(j);};if(p&&p.then)p.then(r,r);else r();return p;};};
suit(window,'fetch');suit(window,'createImageBitmap');['arrayBuffer','json','text','blob'].forEach(function(k){suit(Response.prototype,k);});suit(HTMLImageElement.prototype,'decode');
[HTMLImageElement,HTMLScriptElement].forEach(function(C){var d=Object.getOwnPropertyDescriptor(C.prototype,'src');Object.defineProperty(C.prototype,'src',{configurable:true,enumerable:true,get:d.get,set:function(v){var j=jeton(),r=function(){rend(j);};this.addEventListener('load',r,{once:true});this.addEventListener('error',r,{once:true});d.set.call(this,v);}});});
/* un travailleur (Worker) répond quand il peut : le sien joue sur le fil principal, à la minuterie fabriquée suivante */
var BL=new Map(),B0=window.Blob,CU=URL.createObjectURL.bind(URL),W0=window.Worker;window.Blob=function(p,o){var b=new B0(p||[],o);if(o&&/javascript/.test(o.type||''))b.__src=(p||[]).join('');return b;};window.Blob.prototype=B0.prototype;URL.createObjectURL=function(b){var u=CU(b);if(b&&b.__src)BL.set(u,b.__src);return u;};
window.Worker=function(u,o){var src=BL.get(String(u)),w=this,L=[],h=null;if(!src)return new W0(u,o);w.onmessage=w.onerror=null;var dit=function(d){window.setTimeout(function(){if(w.fini)return;if(w.onmessage)w.onmessage({data:d});L.forEach(function(f){f({data:d});});},0);},lui={onmessage:null,postMessage:dit,close:function(){},addEventListener:function(t,f){if(t==='message')lui.onmessage=f;}};
try{h=new Function('self','postMessage','var onmessage=null;'+src+'\\n;return function(e){return (self.onmessage||onmessage).call(self,e);};')(lui,dit);}catch(e){console.error(e);}w.postMessage=function(d){window.setTimeout(function(){if(!w.fini&&h)h({data:d});},0);};w.terminate=function(){w.fini=true;};w.addEventListener=function(t,f){if(t==='message')L.push(f);};w.removeEventListener=function(){};};
var occupe=function(){var n=P();J.forEach(function(j){if(n-j.t>30000)J.delete(j);});return J.size>0||document.readyState!=='complete'||(document.fonts&&document.fonts.status==='loading');};
var un=function(){V+=1000/60;appels=0;var dus=T.filter(function(x){return x[1]<=V;}).sort(function(x,y){return x[1]-y[1]||x[0]-y[0];});dus.forEach(function(x){if(T.indexOf(x)<0)return;if(x[4])x[1]=Math.max(V,x[1]+x[4]);else T.splice(T.indexOf(x),1);try{x[2].apply(null,x[3]);}catch(e){console.error(e);}});
var L=F;F=[];L.forEach(function(x){try{x[1](V);}catch(e){console.error(e);}});};
/* n images au plus, ou jusqu'à ce que cond() soit vrai ; relit() est appelé dans la foulée de la dernière image (la toile est encore là) ; rend le nombre d'images jouées, ou ce que relit a lu */
window.__pas=function(n,relit,cond){return new Promise(function(ok){var k=0;(function tour(){if(occupe())return ST(tour,1);if(cond&&cond())return ok(k);un();k++;if(k>=n)return ok(relit?relit():k);GL.forEach(function(g){try{g.finish();}catch(e){}});ST(tour,0);})();});};
window.__temps=function(){return V;};})();`;
const RELIT = `function(){var R=dbgScene().rdr,g=R.getContext(),w=g.drawingBufferWidth,h=g.drawingBufferHeight,p=new Uint8Array(w*h*4);g.bindFramebuffer(g.FRAMEBUFFER,null);g.readPixels(0,0,w,h,g.RGBA,g.UNSIGNED_BYTE,p);var s='';for(var i=0;i<p.length;i+=32768)s+=String.fromCharCode.apply(null,p.subarray(i,i+32768));
var n=dbgNette(),st=dbgState(),k=null;try{k=dbgPoste();}catch(e){}return {w:w,h:h,b:btoa(s),cran:n.cran,dpr:n.curDPR,score:st.score,vitesse:st.speed,regime:k&&k.r,sondes:k&&k.pilote&&k.pilote.sondes,changements:k&&k.pilote&&(k.pilote.journal||[]).length,lissage:(function(){try{return JSON.stringify(dbgLissage()).slice(0,160);}catch(e){return null;}})(),programmes:R.info.programs.length,appels:R.info.render.calls};}`;
const PROGS = `(function(){var R=dbgScene().rdr,g=R.getContext(),L=[];R.info.programs.forEach(function(p){try{var s=g.getShaderSource(p.vertexShader)+g.getShaderSource(p.fragmentShader),h=5381;for(var i=0;i<s.length;i++)h=((h*33)^s.charCodeAt(i))>>>0;L.push(p.name+' '+s.length+' '+h);}catch(e){}});return L.sort();})()`;
(async () => {
  const port = await new Promise(ok => { const s = require('net').createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => ok(p)); }); }), cdp = await new Promise(ok => { const s = require('net').createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => ok(p)); }); });
  const X = { avant: de(A.avant), apres: de(A.apres) };
  const srv = http.createServer((rq, rs) => { let p = decodeURIComponent(rq.url.split('?')[0]), v = null; const m = /^\/(avant|apres)(\/.*)$/.exec(p); if (m) { v = m[1]; p = m[2]; } if (p.endsWith('/')) p += 'index.html'; const h = { 'Cache-Control': 'no-store' };
    if (v && p === '/index.html') { rs.writeHead(200, Object.assign(h, { 'Content-Type': MIME['.html'] })); return rs.end(X[v]); }
    const f = path.join(DOS, p); if (!f.startsWith(DOS)) { rs.writeHead(403); return rs.end(); } fs.readFile(f, (e, b) => { if (e) { rs.writeHead(404); return rs.end(); } rs.writeHead(200, Object.assign(h, { 'Content-Type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream' })); rs.end(b); }); });
  await new Promise(ok => srv.listen(port, '127.0.0.1', ok));
  if (A.luid) process.env.CHROME_OPTIONS = '--use-adapter-luid=' + A.luid + ' ' + (process.env.CHROME_OPTIONS || '');
  const prof = tmp(), { ch, pg } = await lanceChrome(cdp, prof, W, H), c = new CDP(pg.webSocketDebuggerUrl); await c.ok; let code = 0;
  try {
    await c.send('Page.enable'); await c.send('Runtime.enable'); await c.send('Network.enable'); await c.send('Network.setBypassServiceWorker', { bypass: true });
    await c.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: D, mobile: A.mobile === '1' }); if (A.mobile === '1') await c.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await c.send('Page.addScriptToEvaluateOnNewDocument', { source: AVANT });
    const attend = async (e, ms) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (await c.ev('!!(' + e + ')', 20000)) return true; } catch (x) { } await dormir(250); } return false; };
    const R = [];
    for (const v of ['avant', 'apres', 'avant']) {
      const t0 = Date.now(); await c.send('Page.navigate', { url: `http://127.0.0.1:${port}/${v}/index.html?intro=ancien&attente=0&prebati=0&colonne=0&graine=7&pistegraine=7&${Q}` });
      if (!await attend("location.href.indexOf('/" + v + "/')>0&&window.__pas", 30000)) throw new Error(v + ' : page jamais ouverte');
      const PRET = "window.__gameReady&&typeof dbgJouer==='function'&&(!window.__ccCharge||__ccCharge())"; let charge = 0, pret = false;
      for (let k = 0; k < 120 && !pret; k++) { charge += await c.ev(`__pas(30,null,function(){return !!(${PRET});})`, 120000); pret = await c.ev('!!(' + PRET + ')'); if (Date.now() - t0 > 150000) break; }
      if (!pret) throw new Error(v + ' : jeu pas prêt en ' + charge + ' images');
      await c.ev("document.getElementById('splash')&&document.getElementById('splash').click();1"); await c.ev('__pas(240)', 120000);
      let dep = false; for (let k = 0; k < 4 && !dep; k++) { await c.ev('dbgJouer();1'); for (let i = 0; i < 40 && !dep; i++) { await c.ev('__pas(15)', 120000); dep = await c.ev('dbgState().started&&dbgState().running'); } }
      if (!dep) throw new Error(v + ' : course jamais partie'); await c.ev('try{dbgImmortel(true)}catch(e){};dbgAuto(true,0);1');
      const O = { v, im: [] }; let n = 0; for (const k of IM) { while (k - n > 20) { await c.ev('__pas(20)', 120000); n += 20; } O.im.push(await c.ev(`__pas(${k - n},${RELIT})`, 120000)); n = k; }
      O.progs = await c.ev(PROGS); R.push(O); console.log(v.padEnd(6), Math.round((Date.now() - t0) / 1000) + ' s ·', 'chargé en ' + charge + ' images ·', O.im.map((x, i) => `image ${IM[i]} : ${x.w}×${x.h}, cran ${x.cran}, régime ${x.regime}, ${x.appels} appels, programmes ${x.programmes}`).join(' | '));
      if (A.dossier) { fs.mkdirSync(A.dossier, { recursive: true }); for (let i = 0; i < IM.length; i++) { const x = O.im[i], b = Buffer.from(x.b, 'base64'), f = path.join(A.dossier, `${A.tag || 'px'}-${R.length}-${v}-${IM[i]}.ppm`), o = Buffer.alloc(x.w * x.h * 3); for (let y = 0; y < x.h; y++) for (let j = 0; j < x.w; j++) { const s = ((x.h - 1 - y) * x.w + j) * 4, d = (y * x.w + j) * 3; o[d] = b[s]; o[d + 1] = b[s + 1]; o[d + 2] = b[s + 2]; } fs.writeFileSync(f, Buffer.concat([Buffer.from(`P6\n${x.w} ${x.h}\n255\n`), o])); } }
    }
    const ecart = (a, b) => { if (a.w !== b.w || a.h !== b.h) return { n: a.w * a.h, max: 255, taille: true }; const x = Buffer.from(a.b, 'base64'), y = Buffer.from(b.b, 'base64'); let n = 0, max = 0, s = 0; for (let i = 0; i < x.length; i += 4) { const d = Math.max(Math.abs(x[i] - y[i]), Math.abs(x[i + 1] - y[i + 1]), Math.abs(x[i + 2] - y[i + 2])); if (d) { n++; s += d; if (d > max) max = d; } } return { n, max, moy: n ? +(s / n).toFixed(1) : 0, part: +(n * 100 / (a.w * a.h)).toFixed(3) }; };
    for (let i = 0; i < IM.length; i++) { const t = ecart(R[0].im[i], R[2].im[i]), d = ecart(R[0].im[i], R[1].im[i]), dit = e => e.taille ? 'TAILLE DIFFÉRENTE' : e.n ? `${e.n} pixels (${e.part} %), au plus ${e.max} niveaux, en moyenne ${e.moy}` : 'AUCUN pixel d\'écart'; const mal = d.taille || d.n > t.n * 1.5 + 20; if (mal) code = 1;
      console.log(`image ${IM[i]} · avant contre avant : ${dit(t)} · avant contre APRÈS : ${dit(d)} ${mal ? '✘' : '✔'}`); }
    const pa = R[0].progs, pb = R[1].progs, sa = new Set(pa), sb = new Set(pb), ma = pa.filter(x => !sb.has(x)), mb = pb.filter(x => !sa.has(x)); console.log(`programmes de la carte graphique : ${pa.length} avant, ${pb.length} après, ${ma.length + mb.length ? 'DIFFÉRENTS : ' + ma.concat(mb).slice(0, 6).join(' · ') : 'les mêmes, texte pour texte'}`); if (ma.length + mb.length) code = 1;
    const u = R[1].im[IM.length - 1]; console.log(`pilote à la fin : régime ${u.regime}, ${u.sondes} sonde(s), ${u.changements} changement(s) · lissage ${u.lissage}`);
  } catch (e) { console.error('ÉCHEC', e.message.slice(0, 400)); code = 2; }
  try { await Promise.race([c.send('Browser.close'), dormir(3000)]); } catch (e) { } tueChrome(ch); srv.close(); setTimeout(() => { try { fs.rmSync(prof, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch (e) { } process.exit(code); }, 800);
})();
