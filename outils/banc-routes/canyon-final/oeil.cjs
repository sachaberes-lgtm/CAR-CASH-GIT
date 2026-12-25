/* ===== L'ŒIL DU CANYON (2026-12-24, lot « canyon sans défaut ») =====
   Un Chrome sans fenêtre et muet reste OUVERT sur le canyon (Windows et Mac, Node seul) ; changer de graine ou de météo rebâtit la piste sur place (~5 s) au lieu de recharger la page (~40 s).
     node outils/banc-routes/canyon-final/oeil.cjs ouvre  --cdp 9721 --http 8721 [--graine 7 --meteo matin --vie 600 --q "sans=x" --dir "VERSION PRINCIPALE"]   (à laisser tourner)
     node …/oeil.cjs piste  --cdp 9721 --graine 3 [--meteo soir]            rebâtit et résume (longueur, tubes, tunnel, plan)
     node …/oeil.cjs photo  --cdp 9721 --s 600,1200 --out dossier --tag x   [--ht 5 --av 80 --lat 0 --cap 0 --rec -12 --haut monde|dalle --cols 3 --larg 640 --separe 1]
     node …/oeil.cjs vues   --cdp 9721 --f vues.json --out dossier --tag x  une planche de vues libres : [{s,lat,ht,rec,cap,av,haut,fov,titre} ou {p:[x,y,z],c:[x,y,z],up:[…],fov,titre}] ; {g,m} en plus : la graine et la météo de la vue
     node …/oeil.cjs ouvrages --cdp 9721 [--graine 3 --meteo soir --quoi tube,porte,galerie,pont,tunnel] --out dossier --tag x   une planche de tous les points sensibles de la graine
     node …/oeil.cjs roule  --cdp 9721 --s 9000 [--n 6 --ms 500 --lat 0] --out dossier --tag x   la vraie course et la vraie caméra (pilote automatique) : une photo toutes les ms
     node …/oeil.cjs mesure --cdp 9721 --s 300,900 [--n 10 --pas .4 --seuil 10 --out dossier --tag x --haut monde|dalle]   le clignotement : la formule de banc-clignote/labo.cjs, au pixel près
     node …/oeil.cjs couleur --cdp 9721 --s 300,900 [--out dossier --tag x]      la part de roche GRISE et FROIDE, clarté et couleur moyennes de la roche (Lab) ; essai --quoi couleur : la même chose par variante
     node …/oeil.cjs paires --cdp 9721 --f liste.json --out planche.jpg         une planche AVANT | APRÈS : [{titre, av, ap}, …]
     node …/oeil.cjs gpu --cdp 9721 --s 300,900 [--n 12]                        le temps de la carte graphique par image (médiane, quart bas) ; à alterner avant/après par « recharge »
     node …/oeil.cjs essai  --cdp 9721 --s 300,900 --f variantes.json [--noms jeu,a,b --out dossier --tag x]   le clignotement de la ROCHE pour des variantes du shader posées à chaud : { "nom": [["ancien","nouveau"]] }
     node …/oeil.cjs cout   --cdp 9721 --s 300,900                          appels de dessin et triangles de chaque vue
     node …/oeil.cjs ev     --cdp 9721 --e "expr" | --f fichier.js          dans la page ·  dedans : pareil, mais DANS la fermeture du jeu (CY, S, pts… : par le débogueur, sans toucher au code)
     node …/oeil.cjs ferme  --cdp 9721
   ⚠ POURQUOI PAS LE LABO : labo.cjs appelle dbgJouer() dès `__gameReady`, alors que la piste du MENU se bâtit encore par tranches (moteur/init.js) ; elle finit après le canyon et prend sa place : on photographiait
   un canyon bâti autour de la route du menu, avec les repères d'une autre (graine 7 : 17 259 m au lieu de 14 537). Ici on attend `__ccCharge()`, et `piste` refuse une route qui n'est pas celle de la graine. */
const fs = require('fs'), path = require('path');
const { serveur, portLibre, lanceChrome, tueChrome, CDP, dormir, tmp } = require('../../banc-trainees/cdp.cjs');
const cmd = process.argv[2], A = {}; for (let i = 3; i < process.argv.length; i += 2) A[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const RAC = path.resolve(__dirname, '..', '..', '..'), JEU = path.resolve(A.dir || path.join(RAC, 'VERSION PRINCIPALE')), HTTP = +(A.http || 8721), P = +(A.cdp || 9721), W = +(A.w || 1280), H = +(A.h || 720), D = +(A.dsf || 1.5);
const SAVE = { v: 2, sfx: false, mus: false, vox: false, tuto: 1, permis: 1, bank: 48500, owned: [0, 1, 2, 3], ex: { runs: 12 }, plq: { m: 'fr', x: 'BANC', ok: 1 } };
const adresse = q => `http://127.0.0.1:${A.http || HTTP}/index.html?intro=ancien&attente=0&prebati=0&colonne=0&poste=${A.poste || 'max'}&carte=canyon&meteo=${A.meteo || 'matin'}&pistegraine=${A.graine || 7}` + (q ? '&' + q : '');
/* ---- dans la page : une fois par chargement ---- */
const PAGE0 = `(function(){if(window.__oeil&&window.__oeil.v===VERSION)return 1;const O=window.__oeil={v:VERSION},sc=dbgScene(),cam=sc.cam,R0=sc.rdr,gl=R0.getContext();
  O.cadre=function(v){const R=dbgRoute(),D=Math.PI/180;if(v.p)return {p:v.p,c:v.c,up:v.up||[0,1,0],fov:v.fov||72};
    const i=Math.max(1,Math.min(R.NP-2,Math.round(v.s/R.L*(R.NP-1)))),p=R.pts[i],t=R.T[i],n=R.Nn[i],b=R.B[i],a=v.rec!=null?v.rec:-12,ht=v.ht!=null?v.ht:5,av=v.av||80,la=v.lat||0,k=(v.cap||0)*D,ck=Math.cos(k),sk=Math.sin(k),m=(v.leve!=null?v.leve:4);
    const P=[p.x+t.x*a+n.x*ht+b.x*la,p.y+t.y*a+n.y*ht+b.y*la,p.z+t.z*a+n.z*ht+b.z*la],d=[t.x*ck+b.x*sk,t.y*ck+b.y*sk,t.z*ck+b.z*sk];
    return {p:P,c:[P[0]+d[0]*av+n.x*m,P[1]+d[1]*av+n.y*m,P[2]+d[2]*av+n.z*m],up:v.haut==='dalle'?[n.x,n.y,n.z]:[0,1,0],fov:v.fov||72};};
  /* dbgAudit('vue') rend par la chaîne du jeu mais impose le haut du monde : on lui prête un lookAt qui pose le nôtre */
  O.rend=function(v){const c=O.cadre(v),la=cam.lookAt;cam.lookAt=function(x){cam.up.set(c.up[0],c.up[1],c.up[2]);return la.call(cam,x);};try{dbgAudit('vue',{p:c.p,c:c.c,fov:c.fov});}finally{delete cam.lookAt;if(cam.lookAt!==la&&!('lookAt' in Object.getPrototypeOf(cam)))cam.lookAt=la;}};
  O.lisse=function(){return !!(window.dbgLissage&&dbgLissage().actif);};O.raz=function(){if(window.dbgLissage)dbgLissage({raz:1});}; /* le lissage temporel (rendu/lissage-temporel.js) : raz = l'image suivante part sans histoire */
  O.pose=function(v,n){O.rend(v);if(O.lisse())for(let i=1;i<(n||20);i++)O.rend(v);}; /* une image arrêtée : vingt rendus décalés d'une fraction de pixel, comme en jeu */
  O.lit=function(){const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;if(!O.px||O.w!==w||O.h!==h){O.px=new Uint8Array(w*h*4);O.w=w;O.h=h;}gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,O.px);return O.px;};
  O.vide=function(){let mn=255,mx=0;const px=O.px;for(let j=1;j<px.length;j+=388){if(px[j]<mn)mn=px[j];if(px[j]>mx)mx=px[j];}return mx-mn<12;};
  O.toile=function(f){const w=O.w,h=O.h,px=O.px,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),im=g.createImageData(w,h),o=im.data;for(let y=0;y<h;y++){const a=(h-1-y)*w*4;o.set(px.subarray(a,a+w*4),y*w*4);}for(let i=3;i<o.length;i+=4)o[i]=255;if(f)f(o);g.putImageData(im,0,0);return c;};
  O.dort=function(ms){return new Promise(function(r){setTimeout(r,ms);});};
  O.pret=async function(v,ms){O.rend(v);await O.dort(ms||350);O.pose(v);O.lit();if(O.vide()&&!v.videOk)throw new Error('IMAGE VIDE '+JSON.stringify(v).slice(0,120));};
  O.photo=async function(v){await O.pret(v);return O.toile().toDataURL('image/jpeg',.93);};
  O.planche=async function(V,cols,larg){const n=V.length,co=Math.min(cols,n),li=Math.ceil(n/co);let g=null,C=null,la=larg,ha=0;
    for(let i=0;i<n;i++){const v=V[i];await O.pret(v,i?220:400);const t=O.toile();if(!C){ha=Math.round(la*O.h/O.w);C=document.createElement('canvas');C.width=co*la;C.height=li*ha;g=C.getContext('2d');g.imageSmoothingQuality='high';}
      const x=(i%co)*la,y=((i/co)|0)*ha;g.drawImage(t,x,y,la,ha);const s=v.titre||('s'+v.s);g.font='bold 15px Segoe UI';g.fillStyle='rgba(0,0,0,.65)';g.fillRect(x,y,g.measureText(s).width+12,21);g.fillStyle='#fff';g.fillText(s,x+6,y+16);}
    return C.toDataURL('image/jpeg',.9);};
  /* la roche seule : l'éclair (uFlash) n'éclaire que les matières du relief ; les pixels qui s'éclaircissent sont de la roche, le reste est la route, le ciel, la voiture */
  O.roche=function(){if(!O.mr){const S=new Set();sc.scene.traverse(function(o){const m=o.material;if(m&&m.uniforms&&m.uniforms.uFlash&&m.uniforms.uSTR)S.add(m.uniforms);});O.mr=Array.from(S);}return O.mr.length?O.mr:null;};
  O.mesure=async function(v,N,PAS,SEUIL,img){const a0=v.rec!=null?v.rec:-12,I=[];let nb=0,en=0,url=null,heat=null,masque=null;O.rend(v);await O.dort(700);if(O.lisse())for(let k=-10;k<0;k++)O.rend(Object.assign({},v,{rec:a0+k*PAS})); /* dix images de chauffe : l'histoire du lissage */
    for(let k=0;k<N;k++){O.rend(Object.assign({},v,{rec:a0+k*PAS}));const px=O.lit(),w=O.w,h=O.h;if(!heat)heat=new Uint8Array(w*h);if(k===0){if(O.vide())throw new Error('IMAGE VIDE à s'+v.s);if(img)url=O.toile().toDataURL('image/jpeg',.93);}
      const L=new Uint8Array(w*h);for(let j=0,q=0;j<L.length;j++,q+=4)L[j]=(px[q]*54+px[q+1]*183+px[q+2]*19)>>8;I.push(L);if(I.length>3)I.shift();
      if(I.length===3){const a=I[0],b=I[1],e=I[2];for(let j=0;j<b.length;j++){const u=b[j]-a[j],z=e[j]-b[j];if((u>SEUIL&&z<-SEUIL)||(u<-SEUIL&&z>SEUIL)){nb++;en+=Math.min(Math.abs(u),Math.abs(z));if(heat[j]<255)heat[j]++;}}}
      if(k%4===3)await O.dort(0);}
    {const M=O.roche();if(M){const w=O.w,h=O.h,vk=Object.assign({},v,{rec:a0+(N>>1)*PAS});O.raz();O.rend(vk);const B=O.lit().slice();for(const m of M)m.uFlash.value=.5;O.raz();O.rend(vk);const p2=O.lit();masque=new Uint8Array(w*h);for(let j=0,q=0;j<masque.length;j++,q+=4)masque[j]=((p2[q]*54+p2[q+1]*183+p2[q+2]*19)-(B[q]*54+B[q+1]*183+B[q+2]*19)>>8)>5?1:0;for(const m of M)m.uFlash.value=0;O.raz();}}
    const w=O.w,h=O.h;let carte=null,nr=0,cr=0,cr2=0;if(masque)for(let j=0;j<masque.length;j++){if(masque[j]){nr++;cr+=heat[j];}else cr2+=heat[j];}if(img)carte=O.toile(function(o){for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=heat[(h-1-y)*w+x],q=(y*w+x)*4;o[q]=u?255:o[q]*.35;o[q+1]=u?Math.max(0,180-u*40):o[q+1]*.35;o[q+2]=u?0:o[q+2]*.35;}}).toDataURL('image/jpeg',.93);
    return {s:v.s,w:w,h:h,partRoche:masque?+(nr/(w*h)).toFixed(2):null,roche:nr>w*h*.02?+(cr/(N-2)/nr*1000).toFixed(2):null,reste:nr<w*h*.98?+(cr2/(N-2)/(w*h-nr)*1000).toFixed(2):null,pourMille:+(nb/(N-2)/(w*h)*1000).toFixed(2),force:+(en/(N-2)/(w*h)).toFixed(3),url:url,carte:carte};};
  /* le temps de la CARTE GRAPHIQUE pour une image entière (EXT_disjoint_timer_query_webgl2) : insensible au processeur occupé ; n images par point, la médiane et le quart bas */
  O.gpu=async function(V,n){const x=gl.getExtension('EXT_disjoint_timer_query_webgl2');if(!x)return 'pas de chrono de la carte graphique';const T=V.map(function(){return [];});
    for(const v of V){O.rend(v);await O.dort(250);}
    for(let k=0;k<n;k++)for(let i=0;i<V.length;i++){O.rend(V[i]);const q=gl.createQuery();gl.beginQuery(x.TIME_ELAPSED_EXT,q);O.rend(V[i]);gl.endQuery(x.TIME_ELAPSED_EXT);gl.flush();const t0=performance.now();while(!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE)&&performance.now()-t0<3000)await O.dort(4);
      if(gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE)&&!gl.getParameter(x.GPU_DISJOINT_EXT))T[i].push(gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6);gl.deleteQuery(q);}
    return V.map(function(v,i){const a=T[i].sort(function(a,b){return a-b;});return {s:v.s,n:a.length,med:a.length?+a[a.length>>1].toFixed(2):null,bas:a.length?+a[a.length>>2].toFixed(2):null};});};
  /* la couleur de la roche seule (Lab) : clarté et couleur moyennes, part de GRIS (chroma < 16), part de FROID (b* < 0) — un pixel sur quatre */
  O.couleur=async function(v,img){O.rend(v);await O.dort(350);O.raz();O.rend(v);const a=O.lit().slice(),M=O.roche();if(!M)return null;const url=img?O.toile().toDataURL('image/jpeg',.93):null;for(const m of M)m.uFlash.value=.5;O.raz();O.rend(v);const b=O.lit();for(const m of M)m.uFlash.value=0;O.raz();
    if(!O.li){O.li=new Float32Array(256);for(let i=0;i<256;i++){const c=i/255;O.li[i]=c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4);}}const f=function(t){return t>.008856?Math.cbrt(t):7.787*t+16/116;};let n=0,g=0,fr=0,sL=0,sC=0;
    for(let q=0;q<a.length;q+=16){if(((b[q]*54+b[q+1]*183+b[q+2]*19)-(a[q]*54+a[q+1]*183+a[q+2]*19)>>8)<=5)continue;const r=O.li[a[q]],u=O.li[a[q+1]],z=O.li[a[q+2]],X=f((.4124*r+.3576*u+.1805*z)/.9505),Y=f(.2126*r+.7152*u+.0722*z),Z=f((.0193*r+.1192*u+.9505*z)/1.089),L=116*Y-16,A=500*(X-Y),B=200*(Y-Z),C=Math.hypot(A,B);n++;sL+=L;sC+=C;if(C<16)g++;if(B<0)fr++;}
    const t=a.length/16;return {s:v.s,part:+(n/t).toFixed(2),L:n?+(sL/n).toFixed(1):0,C:n?+(sC/n).toFixed(1):0,gris:n?+(g/n*100).toFixed(1):0,froid:n?+(fr/n*100).toFixed(1):0,url:url};};
  /* les points sensibles de la piste : approche, bouche, dedans, sortie et retour en arrière de chaque tube ; porte, galerie, pont ; tunnel d'arrivée */
  O.ouvrages=function(quoi){const V=dbgCanyonVoute(),v3=dbgCanyonV3(),T=dbgTunnel(),R=[],a=function(t,s,o){R.push(Object.assign({s:s,ht:5,haut:'dalle',titre:t+' '+Math.round(s)},o||{}));};
    if(!quoi||/tube/.test(quoi))(V.tubes||[]).forEach(function(z){const l=z[1]-z[0];a('tube -300',z[0]-300);a('tube -120',z[0]-120);a('tube -35',z[0]-35);a('dedans',z[0]+60);a('dedans 1/4',z[0]+l*.25);a('dedans 1/2',z[0]+l*.5);a('dedans 3/4',z[0]+l*.75);a('sortie',z[1]-60);a('retour 40',z[1]+60,{cap:180});a('retour 250',z[1]+260,{cap:180});});
    if(!quoi||/porte|galerie|pont/.test(quoi))(v3.ouvrages||[]).forEach(function(z){const l=z.s1-z.s0;if(z.t==='bouchon'&&l>400)return;const n=z.t==='bouchon'?'porte':z.t;if(quoi&&quoi.indexOf(n)<0)return;a(n+' -200',z.s0-200);a(n+' -60',z.s0-60);a(n+' dedans',z.s0+l*.3);a(n+' 2/3',z.s0+l*.66);a(n+' retour',z.s1+90,{cap:180});});
    if((!quoi||/tunnel/.test(quoi))&&T&&T.s0){a('tunnel -350',T.s0-350);a('tunnel -160',T.s0-160);a('tunnel -50',T.s0-50);a('tunnel +15',T.s0+15);a('tunnel +150',T.s0+150);a('tunnel +300',T.s0+300);}return R;};
  O.cout=async function(v){O.rend(v);await O.dort(250);O.rend(v);const a=dbgAppels(0);return {s:v.s,appels:a.appels,tri:a.triangles};};
  O.resume=function(){const R=dbgRoute(),c=dbgCanyon(),r=dbgRoulis(),V=dbgCanyonVoute(),o={L:Math.round(R.L),meteo:R.niveau&&R.niveau.meteo,noeuds:c.noeuds,attente:c.attente,roulisL:r&&r.L,fin:c.sQ&&c.sQ.fin,pieces:c.hz?c.hz.p.map(function(p){return p[0];}).join(' '):null};
    try{o.tubes=V.tubes||null;}catch(e){}try{o.gab=dbgCanyonGab().map(function(z){return z.t+' '+Math.round(z.a)+'-'+Math.round(z.b);}).join(' · ');}catch(e){}try{o.v3=dbgCanyonV3().plan;}catch(e){}try{const t=dbgTunnel();o.tunnel=t&&{s0:t.s0,s1:t.s1,v2:t.v2};}catch(e){}return o;};
  return 1;})()`;
const PAGE = PAGE0.replace(/VERSION/g, "'" + require('crypto').createHash('md5').update(PAGE0).digest('hex').slice(0, 8) + "'"); /* l'outil modifié se réinstalle dans la page déjà ouverte */
const attend = async (c, e, ms) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (await c.ev(e, 20000)) return true; } catch (x) {} await dormir(250); } return false; };
const ecrit = (f, u) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); };
async function branche() { const t = await (await fetch(`http://127.0.0.1:${P}/json`)).json(), pg = t.find(x => x.type === 'page' && /127\.0\.0\.1/.test(x.url)) || t.find(x => x.type === 'page'), c = new CDP(pg.webSocketDebuggerUrl); await c.ok; c.url = pg.url; c.ws.addEventListener('close', () => { console.log('CHROME FERMÉ (fin de vie ?) : commande interrompue'); process.exit(3); }); return c; }
async function prepare(c, url) {
  await c.send('Page.navigate', { url });
  if (!await attend(c, "!!window.__gameReady&&typeof dbgJouer==='function'&&(!window.__ccCharge||__ccCharge())", 120000)) throw new Error('jeu pas prêt (chargement)');
  await c.ev("document.getElementById('splash')&&document.getElementById('splash').click()");
  let ok = false; for (let k = 0; k < 3 && !ok; k++) { await c.ev('dbgJouer()'); ok = await attend(c, 'dbgState().started&&dbgState().running', 25000); } if (!ok) throw new Error('course pas partie');
  await c.ev('try{dbgImmortel(true)}catch(e){};dbgAuto(1,0,{nit:0})'); await dormir(+(A.attente || 3) * 1000); await monde(c); await c.ev(PAGE); await c.ev("__oeil.rend({s:200})"); }
/* le relief part au travailleur : on attend sa pose, puis que la route soit bien celle des repères */
async function monde(c) { if (!await attend(c, 'dbgCanyon().on&&!dbgCanyon().attente', 40000)) throw new Error('le relief ne vient pas');
  const r = JSON.parse(await c.ev("JSON.stringify((function(){const R=dbgRoute(),r=dbgRoulis();return {L:Math.round(R.L),R:r&&r.L};})())")); if (r.R && Math.abs(r.L - r.R) > 2) throw new Error('la route affichée (' + r.L + ' m) n\'est pas celle qui vient d\'être générée (' + r.R + ' m)'); }
async function piste(c, g, m) { /* ?pistegraine= dans l'adresse l'emporterait sur la graine demandée : on l'ôte (sans recharger) */
  const r = await c.ev(`(function(){history.replaceState(null,'',location.href.replace(/[?&]pistegraine=\\d+/,''));const t=dbgTrace({graine:${+g},carte:'canyon',meteo:'${m}',pas:500});return JSON.stringify([t.L,t.graineOk,t.meteo]);})()`, 60000); await monde(c); await c.ev(PAGE); return JSON.parse(r); }
async function dedans(c, expr) { /* la première fois, le débogueur pose une porte (`__dans`) dans la fermeture ; ensuite un simple appel de page suffit */
  if (!await c.ev("typeof window.__dans==='function'")) await perce(c, 'window.__dans=function(x){return eval(x);};1');
  return c.ev(`(async function(){return await __dans(${JSON.stringify(expr)});})()`, +(A.delai || 90000)); }
async function perce(c, expr) { /* le débogueur s'arrête dans dbgState (une fonction de la fermeture du jeu) et évalue là : tout ce que voit le jeu se voit */
  const scr = []; let suite = null; const ec = e => { const m = JSON.parse(e.data); if (m.method === 'Debugger.scriptParsed') scr.push(m.params); if (m.method === 'Debugger.paused' && suite) { const f = suite; suite = null; f(m.params); } }; c.ws.addEventListener('message', ec);
  await c.send('Debugger.enable'); const g = scr.filter(s => /index\.html/.test(s.url)).sort((a, b) => (b.length || 0) - (a.length || 0))[0]; if (!g) throw new Error('script du jeu introuvable');
  const src = (await c.send('Debugger.getScriptSource', { scriptId: g.scriptId })).scriptSource, cle = 'window.dbgState=function(){'; let i = src.indexOf(cle); if (i < 0) throw new Error('dbgState introuvable'); i += cle.length;
  const av = src.slice(0, i), li = av.split('\n').length - 1, co = i - (av.lastIndexOf('\n') + 1), bp = await c.send('Debugger.setBreakpoint', { location: { scriptId: g.scriptId, lineNumber: g.startLine + li, columnNumber: li ? co : g.startColumn + co } });
  const p = new Promise((r, j) => { suite = r; setTimeout(() => j(new Error('pas de pause')), 15000).unref(); }), appel = c.send('Runtime.evaluate', { expression: 'dbgState()' }).catch(() => {}), pa = await p;
  const r = await c.send('Debugger.evaluateOnCallFrame', { callFrameId: pa.callFrames[0].callFrameId, expression: expr, returnByValue: true }, 90000);
  await c.send('Debugger.removeBreakpoint', { breakpointId: bp.breakpointId }); await c.send('Debugger.resume'); await appel; await c.send('Debugger.disable'); c.ws.removeEventListener('message', ec);
  if (r.exceptionDetails) throw new Error(((r.exceptionDetails.exception || {}).description || r.exceptionDetails.text).slice(0, 600)); return r.result.value; }
const num = (v, d) => v == null ? d : +v, vue = s => ({ s: +s, ht: num(A.ht, 5), av: num(A.av, 80), lat: num(A.lat, 0), cap: num(A.cap, 0), rec: num(A.rec, -12), haut: A.haut || 'monde', fov: num(A.fov, 72) });
(async () => {
  if (cmd === 'ouvre') { for (const p of [HTTP, P]) if (!portLibre(p)) { console.error('port occupé', p); process.exit(2); }
    const prof = tmp(), srv = await serveur(JEU, HTTP); if (process.platform === 'darwin') process.env.CHROME_OPTIONS = '--use-angle=metal --ignore-gpu-blocklist ' + (process.env.CHROME_OPTIONS || '');
    const { ch, pg } = await lanceChrome(P, prof, W, H), c = new CDP(pg.webSocketDebuggerUrl); await c.ok;
    const fin = code => { try { c.close(); } catch (e) {} tueChrome(ch); srv.close(); setTimeout(() => { try { fs.rmSync(prof, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch (e) {} process.exit(code); }, 700); };
    process.on('SIGINT', () => fin(0)); process.on('SIGTERM', () => fin(0)); c.ws.addEventListener('close', () => fin(0)); setTimeout(() => { console.log('FIN DE VIE (--vie) : fermé'); fin(0); }, +(A.vie || 600) * 1000).unref();
    c.ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') console.log('ERREUR PAGE', ((m.params.exceptionDetails.exception || {}).description || m.params.exceptionDetails.text).slice(0, 300)); });
    await c.send('Page.enable'); await c.send('Runtime.enable'); await c.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: D, mobile: false });
    await c.send('Page.addScriptToEvaluateOnNewDocument', { source: 'try{localStorage.setItem("cashcarSave",' + JSON.stringify(JSON.stringify(SAVE)) + ')}catch(e){}' });
    try { await prepare(c, adresse(A.q)); console.log('PRÊT', P); } catch (e) { console.log('ÉCHEC', e.message); fin(1); } return; }
  const c = await branche(), sort = k => { c.close(); process.exit(k); };
  try {
    if (cmd === 'ferme') { await c.send('Browser.close').catch(() => {}); return sort(0); }
    if (cmd === 'recharge') { A.http = A.http || /:(\d+)\//.exec(c.url)[1]; const u = new URL(c.url); if (!A.meteo) A.meteo = u.searchParams.get('meteo'); if (!A.graine) A.graine = u.searchParams.get('pistegraine'); await prepare(c, adresse(A.q)); console.log('PRÊT', P); return sort(0); }
    if (cmd === 'ev' || cmd === 'dedans') { const x = A.f ? fs.readFileSync(A.f, 'utf8') : A.e, r = cmd === 'ev' ? await c.ev(x, +(A.delai || 90000)) : await dedans(c, x); console.log(typeof r === 'string' ? r : JSON.stringify(r)); return sort(0); }
    await c.ev(PAGE); const cols = +(A.cols || 3), larg = +(A.larg || 640), tag = A.tag || 'x', out = A.out || '.';
    if (cmd === 'piste') { const r = await piste(c, A.graine || 7, A.meteo || 'matin'); console.log('graine', A.graine || 7, 'ok', r[1], r[2], JSON.stringify(await c.ev('__oeil.resume()'))); return sort(0); }
    if (A.graine) await piste(c, A.graine, A.meteo || 'matin');
    if (cmd === 'vues' && A.separe) { /* une photo par vue : {nom, g, m, s, ht, haut, …} ; la graine et la météo changent sur place quand la vue les nomme */
      let ici = ''; for (const v of JSON.parse(fs.readFileSync(A.f, 'utf8'))) { const cle = (v.g || '') + (v.m || ''); if (v.g && cle !== ici) { await piste(c, v.g, v.m || A.meteo || 'matin'); ici = cle; } const f = path.join(out, `${tag}-${v.nom}.jpg`); ecrit(f, await c.ev(`__oeil.photo(${JSON.stringify(Object.assign({ ht: 5, av: 80, rec: -12, haut: 'dalle', fov: 72 }, v))})`, 60000)); console.log(f); } return sort(0); }
    if (cmd === 'vues') { const V = JSON.parse(fs.readFileSync(A.f, 'utf8')), f = path.join(out, tag + '.jpg'), G = []; /* les vues qui nomment une graine ou une météo {g, m} se suivent par bandes, l'une sous l'autre */
      for (const v of V) { const cle = (v.g || '') + (v.m || ''); if (!G.length || G[G.length - 1].cle !== cle) G.push({ cle, g: v.g, m: v.m, V: [] }); G[G.length - 1].V.push(v); }
      if (G.length < 2 && !G[0].g) { ecrit(f, await c.ev(`__oeil.planche(${JSON.stringify(V)},${cols},${larg})`, 120000)); console.log(f); return sort(0); }
      await c.ev('window.__pi=[];1'); for (const q of G) { if (q.g) await piste(c, q.g, q.m || A.meteo || 'matin'); await c.ev(`__oeil.planche(${JSON.stringify(q.V)},${cols},${larg}).then(function(u){window.__pi.push(u);return 1;})`, 120000); }
      ecrit(f, await c.ev(`(async function(){const I=await Promise.all(window.__pi.map(function(u){return new Promise(function(r){const i=new Image();i.onload=function(){r(i);};i.src=u;});}));window.__pi=null;const C=document.createElement('canvas');C.width=I[0].width;C.height=I.reduce(function(t,i){return t+i.height;},0);const g=C.getContext('2d');let y=0;for(const i of I){g.drawImage(i,0,y);y+=i.height;}return C.toDataURL('image/jpeg',.88);})()`, 60000)); console.log(f); return sort(0); }
    if (cmd === 'ouvrages') { const V = await c.ev(`__oeil.ouvrages(${JSON.stringify(A.quoi || '')})`), f = path.join(out, tag + '.jpg'); ecrit(f, await c.ev(`__oeil.planche(${JSON.stringify(V)},${cols},${larg})`, 120000)); console.log(f, V.length + ' vues'); return sort(0); }
    if (cmd === 'roule') { /* la vraie course, la vraie caméra : la caisse posée à s, le pilote automatique, une photo toutes les --ms */
      const n = +(A.n || 6), T = []; await c.ev(`dbgAuto(1,${num(A.lat, 0)},{nit:0});dbgJadeAller(${+A.s})`); await dormir(+(A.avant || 700));
      for (let k = 0; k < n; k++) { const e = await c.ev('(function(){const e=dbgState();return Math.round(e.s);})()'), q = await c.send('Page.captureScreenshot', { format: 'jpeg', quality: 88 }); T.push([e, 'data:image/jpeg;base64,' + q.data]); await dormir(+(A.ms || 500)); }
      const u = await c.ev(`(async function(T,co,la){const im=await Promise.all(T.map(t=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=t[1];}))),ha=Math.round(la*im[0].height/im[0].width),C=document.createElement('canvas');C.width=co*la;C.height=Math.ceil(T.length/co)*ha;const g=C.getContext('2d');g.imageSmoothingQuality='high';im.forEach((i,k)=>g.drawImage(i,(k%co)*la,((k/co)|0)*ha,la,ha));return C.toDataURL('image/jpeg',.9);})(${JSON.stringify(T)},${cols},${larg})`, 60000), f = path.join(out, tag + '.jpg'); ecrit(f, u); console.log(f, 's', T.map(t => t[0]).join(' ')); return sort(0); }
    const S = (A.s || '300,900,1500').split(',').map(Number), R = [];
    if (cmd === 'photo') { if (A.separe || S.length === 1) for (const s of S) { const f = path.join(out, `${tag}-s${s}.jpg`); ecrit(f, await c.ev(`__oeil.photo(${JSON.stringify(vue(s))})`, 60000)); console.log(f); }
      else { const f = path.join(out, tag + '.jpg'); ecrit(f, await c.ev(`__oeil.planche(${JSON.stringify(S.map(vue))},${cols},${larg})`, 120000)); console.log(f); } return sort(0); }
    if (cmd === 'cout') { for (const s of S) R.push(await c.ev(`__oeil.cout(${JSON.stringify(vue(s))})`, 60000)); console.log(tag.padEnd(14), R.map(r => `s${r.s} ${r.appels} appels ${r.tri} tri`).join(' · ')); return sort(0); }
    if (cmd === 'paires') { /* une planche AVANT | APRÈS : --f liste.json = [{titre, av:'a.jpg', ap:'b.jpg'}, …] --out planche.jpg [--larg 960 --cols 1] ; les images passent dans le Chrome ouvert */
      const L9 = JSON.parse(fs.readFileSync(A.f, 'utf8')), la = +(A.larg || 960), co = +(A.cols || 1); await c.ev('window.__pa=[];1');
      for (const p of L9) for (const k of ['av', 'ap']) await c.ev('window.__pa.push(' + JSON.stringify('data:image/jpeg;base64,' + fs.readFileSync(p[k]).toString('base64')) + ');1', 30000);
      const u = await c.ev(`(async function(){const T=${JSON.stringify(L9.map(p => p.titre))},I=await Promise.all(window.__pa.map(function(u){return new Promise(function(r){const i=new Image();i.onload=function(){r(i);};i.src=u;});}));window.__pa=null;
        const la=${la},co=${co},ha=Math.round(la*I[0].height/I[0].width),C=document.createElement('canvas');C.width=la*2*co;C.height=ha*Math.ceil(T.length/co);const g=C.getContext('2d');g.imageSmoothingQuality='high';const E=new OffscreenCanvas(la,30),q=E.getContext('2d'); /* le jeu remplace fillText des canvas de la page : l'étiquette passe par un canvas à part */
        T.forEach(function(t,n){const x=(n%co)*la*2,y=((n/co)|0)*ha;[0,1].forEach(function(k){g.drawImage(I[n*2+k],x+k*la,y,la,ha);const e=(k?'APRÈS':'AVANT')+' · '+t;q.clearRect(0,0,la,30);q.font='bold 17px Arial';const w=q.measureText(e).width+16;q.fillStyle=k?'rgba(0,70,20,.8)':'rgba(90,0,0,.8)';q.fillRect(0,0,w,27);q.fillStyle='#fff';q.fillText(e,8,20);g.drawImage(E,x+k*la,y);});g.fillStyle='#000';g.fillRect(x+la-1,y,2,ha);});
        return C.toDataURL('image/jpeg',.88);})()`, 60000);
      ecrit(A.out, u); console.log(A.out); return sort(0); }
    if (cmd === 'gpu') { const r = await c.ev(`__oeil.gpu(${JSON.stringify(S.map(vue))},${A.n || 12})`, 110000); if (typeof r === 'string') { console.log(r); return sort(1); }
      console.log(tag.padEnd(14), 'carte graphique, ms par image :', r.map(q => 's' + q.s + ' ' + q.med + ' (' + q.bas + ')').join(' · '), '| moyenne', (r.reduce((t, q) => t + q.med, 0) / r.length).toFixed(2)); return sort(0); }
    if (cmd === 'couleur') { for (const s of S) { const r = await c.ev(`__oeil.couleur(${JSON.stringify(vue(s))},${A.out ? 1 : 0})`, 60000); if (A.out) ecrit(path.join(out, `${tag}-s${s}.jpg`), r.url); R.push(r); } const P9 = R.reduce((t, r) => t + r.part, 0) || 1, moy = k => (R.reduce((t, r) => t + r[k] * r.part, 0) / P9).toFixed(1);
      console.log(tag.padEnd(14), 'roche grise % :', R.map(r => 's' + r.s + ' ' + r.gris + ' (froid ' + r.froid + ', L ' + r.L + ', C ' + r.C + ')').join(' · '), '| en tout : gris', moy('gris'), '· froid', moy('froid'), '· L', moy('L'), '· C', moy('C')); return sort(0); }
    if (cmd === 'mesure') { for (const s of S) { const r = await c.ev(`__oeil.mesure(${JSON.stringify(vue(s))},${A.n || 10},${A.pas || .4},${A.seuil || 10},${A.out ? 1 : 0})`, 120000); if (A.out) { ecrit(path.join(out, `${tag}-s${s}-vue.jpg`), r.url); ecrit(path.join(out, `${tag}-s${s}-clignote.jpg`), r.carte); } R.push(r); }
      console.log(tag.padEnd(14), R[0].w + 'x' + R[0].h, '| clignote ‰ :', R.map(r => 's' + r.s + ' ' + r.pourMille + (r.roche != null ? ' (roche ' + r.roche + ')' : '')).join(' · '), '| moyenne', (R.reduce((s, r) => s + r.pourMille, 0) / R.length).toFixed(2), '| roche', (R.filter(r => r.roche != null).reduce((s, r) => s + r.roche, 0) / Math.max(1, R.filter(r => r.roche != null).length)).toFixed(2), '| force', (R.reduce((s, r) => s + r.force, 0) / R.length).toFixed(3)); return sort(0); }
    if (cmd === 'essai') { /* des variantes du fragment de la roche, posées à chaud : un fichier JSON { nom: [[ancien, nouveau], …] } ; la première ligne est le shader du jeu */
      const V = JSON.parse(fs.readFileSync(A.f, 'utf8')), base = await c.ev(`dbgCanyon('frag')`, 20000), noms = (A.noms ? A.noms.split(',') : ['jeu', ...Object.keys(V)]);
      for (const nom of noms) { let f = base; for (const [x, y] of V[nom] || []) { if (f.split(x).length !== 2) { console.log(nom, ': ancre', f.split(x).length - 1, x.slice(0, 60)); return sort(1); } f = f.split(x).join(y); }
        await c.ev(`dbgCanyon('frag',${JSON.stringify(f)});1`, 20000); const R = [];
        for (const s of S) { if (A.quoi === 'couleur') { const r = await c.ev(`__oeil.couleur(${JSON.stringify(vue(s))},${A.out ? 1 : 0})`, 60000); if (A.out) ecrit(path.join(out, `${tag}-${nom}-s${s}.jpg`), r.url); R.push(r); continue; }
          const r = await c.ev(`__oeil.mesure(${JSON.stringify(vue(s))},${A.n || 8},${A.pas || .4},${A.seuil || 10},${A.out ? 1 : 0})`, 120000); if (A.out) { ecrit(path.join(out, `${tag}-${nom}-s${s}-vue.jpg`), r.url); ecrit(path.join(out, `${tag}-${nom}-s${s}-clignote.jpg`), r.carte); } R.push(r); }
        if (A.quoi === 'couleur') { console.log(nom.padEnd(16), R.map(r => 's' + r.s + ' gris ' + r.gris + ' froid ' + r.froid + ' L ' + r.L + ' C ' + r.C).join(' · ')); continue; }
        console.log(nom.padEnd(16), 'roche ‰ :', R.map(r => 's' + r.s + ' ' + r.roche).join(' · '), '| moyenne roche', (R.reduce((s, r) => s + (r.roche || 0), 0) / R.length).toFixed(2), '| tout', (R.reduce((s, r) => s + r.pourMille, 0) / R.length).toFixed(2)); }
      await c.ev(`dbgCanyon('frag',${JSON.stringify(base)});1`, 20000); return sort(0); }
    console.log('commande inconnue :', cmd); sort(2);
  } catch (e) { console.log('ÉCHEC', String(e.message).slice(0, 700)); sort(1); }
})();
