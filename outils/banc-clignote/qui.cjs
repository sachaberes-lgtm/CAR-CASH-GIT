/* ===== QUI CLIGNOTE ? (2026-12-24, session des cartes nuages, ville, espace, grottes) =====
   Se branche sur un labo déjà ouvert (labo.cjs ouvre …), refait la même mesure du clignotement, puis NOMME les coupables : chaque objet dessiné est caché à son tour (par ses couches : le tic des nuages remet `visible` à chaque rendu), les pixels qui changent sont à lui.
     node outils/banc-clignote/qui.cjs qui    --cdp 9731 --s 300 [--n 6 --pas .4 --seuil 10 --top 12 --out dossier --tag x]
     node outils/banc-clignote/qui.cjs decor  --cdp 9731 --s 300,900,1500 [--n 8 --out dossier --tag x]   le ‰ du DÉCOR seul (la route, sa peinture et ce qui est posé dessus sont comptés à part)
     node outils/banc-clignote/qui.cjs cout   --cdp 9731 --s 300,900,1500        appels de dessin et triangles d'une image à chaque abscisse
     node outils/banc-clignote/qui.cjs zoom   --cdp 9731 --s 300 --x .2 --y .4 --z 4 --out dossier --tag x   un morceau d'image agrandi z fois, pixels nets (x, y : le centre, 0 à 1)
     node outils/banc-clignote/qui.cjs quoi   --cdp 9731 --s 300 --x .46 --y .55      quels objets dessinent ce point (couleur avant / après les avoir cachés)
     node outils/banc-clignote/qui.cjs sauts  --cdp 9731 --s 1000 [--long 300 --v 60]      roule à v m/s, 60 images par seconde : ce qui change D'UN COUP (part de l'écran qui saute en une image, au-delà du mouvement)
     node outils/banc-clignote/qui.cjs planche --cdp 9731 --s 1130 --x .67 --y .54 --z 2 --n 12 --saute 3 --v 60 --out dossier --tag x   n images de la même route, une sur `saute`, découpées autour de (x, y), sur une seule planche
   Options communes : --ht 5 (hauteur de l'œil), --av 80 (où il regarde), --cap 0 (degrés tournés autour de la verticale de la route), --dec 0 (mètres de côté).
   Sortie en ‰ de l'écran. Une image vide est une erreur, jamais un 0. */
const fs = require('fs'), path = require('path');
const { CDP } = require('../banc-trainees/cdp.cjs');
const cmd = process.argv[2], A = {}; for (let i = 3; i < process.argv.length; i += 2) A[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const P = +(A.cdp || 9731), num = (k, d) => A[k] == null ? d : +A[k];
const LIT = `const S0=dbgScene(),R0=S0.rdr,SC=S0.scene||S0.sc,gl=R0.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,px=new Uint8Array(w*h*4);
  const lit=()=>{gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,px);};
  const R=dbgRoute(),cad=(s,a,ht,av,cap,dec)=>{const i=Math.max(1,Math.min(R.NP-2,Math.round(s/R.L*(R.NP-1)))),p=R.pts[i],t=R.T[i],n=R.Nn[i],b=R.B[i],c=Math.cos(cap*Math.PI/180),q=Math.sin(cap*Math.PI/180),
    d={x:t.x*c+b.x*q,y:t.y*c+b.y*q,z:t.z*c+b.z*q},o={x:p.x+t.x*a+n.x*ht+b.x*dec,y:p.y+t.y*a+n.y*ht+b.y*dec,z:p.z+t.z*a+n.z*ht+b.z*dec};
    return {p:[o.x,o.y,o.z],c:[o.x+d.x*av+n.x*4,o.y+d.y*av+n.y*4,o.z+d.z*av+n.z*4],fov:72};};
  const image=(f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),im=g.createImageData(w,h),o=im.data;for(let y=0;y<h;y++){const a=(h-1-y)*w*4;o.set(px.subarray(a,a+w*4),y*w*4);}for(let i=3;i<o.length;i+=4)o[i]=255;if(f)f(o);g.putImageData(im,0,0);return c;};
  const url=c=>c.toDataURL('image/jpeg',.93);
  const vide=()=>{let mn=255,mx=0;for(let j=1;j<px.length;j+=388){if(px[j]<mn)mn=px[j];if(px[j]>mx)mx=px[j];}return mx-mn<12;};
  const lum=()=>{const L=new Uint8Array(w*h);for(let j=0,q=0;j<L.length;j++,q+=4)L[j]=(px[q]*54+px[q+1]*183+px[q+2]*19)>>8;return L;};
  const LIS=typeof dbgLissage==='function'&&dbgLissage().permis,CHF=LIS?12:0,lisse=v=>{if(LIS)dbgLissage({on:v});}; /* le lissage temporel mêle une image aux précédentes : douze images d'avance pour mesurer ou photographier, coupé quand on compare deux images */
  const pause=ms=>new Promise(r=>setTimeout(r,ms));
  const det=(m,M)=>{try{const g=m.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const t=M&&(M.map||M.alphaMap||M.emissiveMap),i=t&&t.image,k=Object.keys(m.userData||{}).slice(0,4).join('/');return ' r'+Math.round(g.boundingSphere.radius)+(M&&M.color?' #'+M.color.getHexString():'')+(M&&M.opacity<1?' op'+M.opacity.toFixed(2):'')+(M&&M.blending===2?' additif':'')+(i?' toile'+i.width+'x'+i.height+(t.generateMipmaps?'':' SANS MIPMAPS')+' aniso'+t.anisotropy:'')+(k?' {'+k+'}':'');}catch(e){return '';}};
  const nom=m=>{let n=m.name||'';for(let p=m.parent,k=0;p&&k<3;p=p.parent,k++)if(p.name)n+=(n?' < ':'')+p.name;const M=Array.isArray(m.material)?m.material[0]:m.material;let ck='';try{ck=M&&M.customProgramCacheKey?String(M.customProgramCacheKey()).slice(0,60):'';if(/^\\s*(function|\\()/.test(ck)||ck.length>58)ck='';}catch(e){}
    return (n||'(sans nom)')+' ['+(m.isInstancedMesh?'inst×'+m.count:m.isPoints?'points':m.type)+' '+(M?M.type.replace('Material','')+(M.name?':'+M.name:'')+(ck?':'+ck:''):'?')+(M&&M.transparent?' transp':'')+(M&&M.alphaTest?' alphaTest':'')+' tri'+Math.round((m.geometry.index?m.geometry.index.count:m.geometry.attributes.position?m.geometry.attributes.position.count:0)/3)+']'+(m.name?'':det(m,M));};
  const visibles=()=>{const V=new Set(),av=[];SC.traverseVisible(m=>{if((m.isMesh||m.isPoints||m.isSprite||m.isLine)&&m.geometry){av.push([m,m.onBeforeRender]);const f=m.onBeforeRender;m.onBeforeRender=function(){V.add(m);return f.apply(this,arguments);};}});return {V,rend:()=>{for(const [m,f] of av)m.onBeforeRender=f;}};};
  const PN=window.__pn9||(window.__pn9=performance.now.bind(performance));let H9=Math.max(window.__h9||0,PN());const tic=ms=>{H9+=ms;window.__h9=H9;performance.now=()=>H9;},libre=()=>{delete performance.now;};
  const chauffe=async(s,N,PAS,SEUIL,ht,av,cap,dec)=>{const I=[],heat=new Uint8Array(w*h);libre();dbgAudit('vue',cad(s,-12,ht,av,cap,dec));await pause(600);tic(0);for(let k=-CHF;k<0;k++){tic(1000/60);dbgAudit('vue',cad(s,-12+k*PAS,ht,av,cap,dec));}
    for(let k=0;k<N;k++){tic(1000/60);dbgAudit('vue',cad(s,-12+k*PAS,ht,av,cap,dec));lit();if(k===0&&vide())throw new Error('IMAGE VIDE à s'+s);I.push(lum());if(I.length>3)I.shift();
      if(I.length===3){const a=I[0],b=I[1],e=I[2];for(let j=0;j<b.length;j++){const u=b[j]-a[j],v=e[j]-b[j];if((u>SEUIL&&v<-SEUIL)||(u<-SEUIL&&v>SEUIL))if(heat[j]<255)heat[j]++;}}if(k%4===3)await pause(0);}return heat;};
  const rouge=heat=>image(o=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=heat[(h-1-y)*w+x],q=(y*w+x)*4;o[q]=v?255:o[q]*.35;o[q+1]=v?Math.max(0,180-v*40):o[q+1]*.35;o[q+2]=v?0:o[q+2]*.35;}});
  const change=(ref,seuil)=>{const m=new Uint8Array(w*h);for(let j=0,q=0;j<m.length;j++,q+=4)m[j]=(Math.abs(px[q]-ref[q])+Math.abs(px[q+1]-ref[q+1])+Math.abs(px[q+2]-ref[q+2]))>seuil?1:0;return m;};`;
const QUI = `(async function(s,N,PAS,SEUIL,ht,av,cap,dec,top,img){${LIT}
  const t0=performance.now(),heat=await chauffe(s,N,PAS,SEUIL,ht,av,cap,dec),C=cad(s,-12+(N>>1)*PAS,ht,av,cap,dec),v=visibles();dbgAudit('vue',C);v.rend();lit();const vue=img?url(image()):null,carte=img?url(rouge(heat)):null;
  let tot=0;for(let j=0;j<heat.length;j++)tot+=heat[j];
  const F=4,W=w/F|0,H=h/F|0,T3=R0.capabilities&&window.THREE,rt=(()=>{const f=gl.createFramebuffer(),t=gl.createTexture(),d=gl.createRenderbuffer();return {f,t,d};})(),pq=new Uint8Array(W*H*4),cam=S0.cam;
  gl.bindTexture(gl.TEXTURE_2D,rt.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,rt.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,rt.t,0);R0.state.reset();
  const petit=()=>{R0.setRenderTarget(null);const ac=R0.autoClear;R0.autoClear=true;R0.shadowMap.autoUpdate=false;R0.render(SC,cam);R0.autoClear=ac;gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,rt.f);gl.blitFramebuffer(0,0,w,h,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,rt.f);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,pq);gl.bindFramebuffer(gl.FRAMEBUFFER,null);R0.state.reset();};
  const hq=new Uint16Array(W*H);for(let y=0;y<H*F;y++)for(let x=0;x<W*F;x++)hq[(y/F|0)*W+(x/F|0)]+=heat[y*w+x];
  const au=R0.shadowMap.autoUpdate;petit();const ref=pq.slice(),pris=new Uint8Array(W*H),L=[];let k9=0;
  for(const m of v.V){if(++k9%8===0)await pause(0);const a9=m.layers.mask;m.layers.mask=0;petit();m.layers.mask=a9;let n=0,sf=0;for(let j=0,q=0;j<hq.length;j++,q+=4)if(Math.abs(pq[q]-ref[q])+Math.abs(pq[q+1]-ref[q+1])+Math.abs(pq[q+2]-ref[q+2])>5){sf++;if(hq[j]&&!pris[j]){n+=hq[j];pris[j]=1;}}
    if(sf)L.push({nom:nom(m),cl:n/(N-2)/(w*h)*1000,surf:sf/(W*H)*1000});}
  R0.shadowMap.autoUpdate=au;gl.deleteFramebuffer(rt.f);gl.deleteTexture(rt.t);R0.state.reset();libre();
  let r9=0;for(let j=0;j<hq.length;j++)if(!pris[j])r9+=hq[j];const G={};for(const o of L){const g=o.nom.replace(/×\\d+/,'').replace(/ tri\\d+/,'').replace(/ r\\d+/,'');(G[g]=G[g]||{nom:g,cl:0,surf:0,n:0});G[g].cl+=o.cl;G[g].surf+=o.surf;G[g].n++;}
  const M9=Object.values(G).sort((a,b)=>b.cl-a.cl);
  return {s,w,h,total:tot/(N-2)/(w*h)*1000,personne:r9/(N-2)/(w*h)*1000,objets:v.V.size,ms:Math.round(performance.now()-t0),L:M9.slice(0,top),vue,carte};})`;
const QUOI = `(async function(s,x,y,ht,av,cap,dec){${LIT} const C=cad(s,-12,ht,av,cap,dec);dbgAudit('vue',C);await pause(500);tic(0);const v=visibles();dbgAudit('vue',C);v.rend();const cam=S0.cam,X=Math.round(x*w)-4,Y=Math.round((1-y)*h)-4,b=new Uint8Array(8*8*4),rend=()=>{R0.setRenderTarget(null);const ac=R0.autoClear;R0.autoClear=true;R0.render(SC,cam);R0.autoClear=ac;gl.readPixels(X,Y,8,8,gl.RGBA,gl.UNSIGNED_BYTE,b);};
  R0.shadowMap.autoUpdate=false;rend();const ref=b.slice(),L=[];for(const m of v.V){const a9=m.layers.mask;m.layers.mask=0;rend();m.layers.mask=a9;let d=0;for(let i=0;i<b.length;i+=4)d+=Math.abs(b[i]-ref[i])+Math.abs(b[i+1]-ref[i+1])+Math.abs(b[i+2]-ref[i+2]);if(d>64)L.push({nom:nom(m),d:Math.round(d/64),apres:[b[0],b[1],b[2]]});}
  R0.shadowMap.autoUpdate=true;libre();return {coul:[ref[0],ref[1],ref[2]],L};})`;
const DECOR = `(async function(s,N,PAS,SEUIL,ht,av,cap,dec,img){${LIT}
  const heat=await chauffe(s,N,PAS,SEUIL,ht,av,cap,dec),vus=[];for(let k=-CHF;k<=0;k++){tic(1000/60);dbgAudit('vue',cad(s,-12+k*PAS,ht,av,cap,dec));}lit();const vue=img?url(image()):null,carte=img?url(rouge(heat)):null;
  const D=new Set(R.trackMeshes.filter(Boolean));const cache=[];SC.traverse(m=>{if(!m.visible)return;let p=m,r=D.has(m);for(;p&&!r;p=p.parent)if(D.has(p))r=true;if(r)cache.push(m);});
  const masque=new Uint8Array(w*h);lisse(false);for(const k of [0,N>>1,N-1]){const C=cad(s,-12+k*PAS,ht,av,cap,dec);dbgAudit('vue',C);lit();const ref=px.slice();const mk=cache.map(m=>m.layers.mask);for(const m of cache)m.layers.mask=0;dbgAudit('vue',C);lit();cache.forEach((m,i)=>m.layers.mask=mk[i]);const ch=change(ref,9);for(let j=0;j<ch.length;j++)if(ch[j])masque[j]=1;await pause(0);}
  lisse(true);libre();let ro=0,de=0,sr=0;for(let j=0;j<heat.length;j++){if(masque[j]){ro+=heat[j];sr++;}else de+=heat[j];}const f=1000/(N-2)/(w*h);return {s,w,h,route:ro*f,decor:de*f,surfRoute:sr/(w*h),pistes:cache.length,vue,carte};})`;
const COUT = `(async function(S,ht,av,cap,dec){${LIT} const o=[];for(const s of S){const C=cad(s,-12,ht,av,cap,dec);dbgAudit('vue',C);await pause(700);dbgAudit('vue',C);const I=R0.info,a9=I.autoReset;I.autoReset=false;I.reset();dbgAudit('vue',C);o.push({s,appels:I.render.calls,tri:I.render.triangles,geo:I.memory.geometries,tex:I.memory.textures,prog:I.programs?I.programs.length:0});I.autoReset=a9;}return o;})`;
const ZOOM = `(async function(s,x,y,z,ht,av,cap,dec,a9){${LIT} dbgAudit('vue',cad(s,a9,ht,av,cap,dec));await pause(500);for(let k=-CHF;k<=0;k++)dbgAudit('vue',cad(s,a9+k*.4,ht,av,cap,dec));lit();if(vide())throw new Error('IMAGE VIDE à s'+s);const c=image(),W=1600,H=900,d=document.createElement('canvas');d.width=W;d.height=H;const g=d.getContext('2d');g.imageSmoothingEnabled=false;
  const sw=W/z,sh=H/z,sx=Math.max(0,Math.min(w-sw,x*w-sw/2)),sy=Math.max(0,Math.min(h-sh,y*h-sh/2));g.drawImage(c,sx,sy,sw,sh,0,0,W,H);return url(d);})`;
const SAUTS = `(async function(s,long,v,ht,av,cap,dec){${LIT} const F=4,W=w/F|0,H=h/F|0,f=gl.createFramebuffer(),t=gl.createTexture(),pq=new Uint8Array(W*H*4);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);R0.state.reset();
  const lis=()=>{gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,f);gl.blitFramebuffer(0,0,w,h,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.LINEAR);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,pq);gl.bindFramebuffer(gl.FRAMEBUFFER,null);R0.state.reset();const L=new Uint8Array(W*H);for(let j=0,q=0;j<L.length;j++,q+=4)L[j]=(pq[q]*54+pq[q+1]*183+pq[q+2]*19)>>8;return L;};
  const PI=new Set(R.trackMeshes.filter(Boolean)),cache=[];SC.traverse(m=>{let r=PI.has(m);for(let p=m.parent;p&&!r;p=p.parent)r=PI.has(p);if(r)cache.push([m,m.layers.mask]);});for(const c of cache)c[0].layers.mask=0; /* la route est cachée : son grain saute à chaque image */
  libre();dbgAudit('vue',cad(s,0,ht,av,cap,dec));await pause(700);tic(0);const n=Math.round(long/(v/60)),D=[];let a=null,b=null;
  for(let k=0;k<n;k++){tic(1000/60);dbgAudit('vue',cad(s+k*v/60,0,ht,av,cap,dec));const c=lis();if(b&&a){let d=0;for(let j=0;j<c.length;j++){const e=Math.abs(c[j]-b[j]),e0=Math.abs(b[j]-a[j]);if(e>14&&e>2.5*e0)d++;}D.push(d/c.length*1000);}a=b;b=c;if(k%12===11)await pause(0);}
  libre();for(const c of cache)c[0].layers.mask=c[1];gl.deleteFramebuffer(f);gl.deleteTexture(t);R0.state.reset();const m=D.slice().sort((p,q)=>p-q),md=m[m.length>>1],P=D.map((d,k)=>[d,k]).sort((p,q)=>q[0]-p[0]);
  return {s,n:D.length,mediane:md,moy:D.reduce((p,q)=>p+q,0)/D.length,exces:D.reduce((p,q)=>p+Math.max(0,q-2.5*md),0),pics:P.slice(0,6).map(([d,k])=>'s'+Math.round(s+(k+2)*v/60)+' '+d.toFixed(1))};})`;
const PLANCHE = `(async function(s,x,y,z,n,saute,v,ht,av,cap,dec){${LIT} const col=4,W=480,H=300,c=document.createElement('canvas');c.width=W*col;c.height=H*Math.ceil(n/col);const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  libre();dbgAudit('vue',cad(s,0,ht,av,cap,dec));await pause(700);tic(0);for(let k=0,q=0;q<n;k++){tic(1000/60);dbgAudit('vue',cad(s+k*v/60,0,ht,av,cap,dec));if(k%saute)continue;lit();const sw=W/z,sh=H/z,i=image();g.drawImage(i,Math.max(0,Math.min(w-sw,x*w-sw/2)),Math.max(0,Math.min(h-sh,y*h-sh/2)),sw,sh,(q%col)*W,(q/col|0)*H,W-2,H-2);g.fillStyle='#ff0';g.font='16px sans-serif';g.fillText('+'+(k*v/60).toFixed(1)+' m',(q%col)*W+6,(q/col|0)*H+18);q++;}
  libre();return url(c);})`;
const ecrit = (f, u) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); };
(async () => {
  const t = await (await fetch(`http://127.0.0.1:${P}/json`)).json(), pg = t.find(x => x.type === 'page' && /127\.0\.0\.1/.test(x.url)), c = new CDP(pg.webSocketDebuggerUrl); await c.ok;
  const sort = k => { c.close(); process.exit(k); }, S = (A.s || '300,900,1500').split(',').map(Number), tag = A.tag || 'x', geo = `${num('ht', 5)},${num('av', 80)},${num('cap', 0)},${num('dec', 0)}`, r2 = v => v.toFixed(2);
  try {
    if (cmd === 'cout') { for (const r of await c.ev(`${COUT}([${S}],${geo})`, 90000)) console.log(tag.padEnd(12), 's' + r.s, '| appels', r.appels, '| triangles', r.tri, '| géométries', r.geo, 'textures', r.tex, 'programmes', r.prog); return sort(0); }
    if (cmd === 'quoi') { for (const s of S) console.log(tag, 's' + s, JSON.stringify(await c.ev(`${QUOI}(${s},${num('x', .5)},${num('y', .5)},${geo})`, 90000), null, 1)); return sort(0); }
    if (cmd === 'zoom') { for (const s of S) { ecrit(path.join(A.out, `${tag}-s${s}-zoom.jpg`), await c.ev(`${ZOOM}(${s},${num('x', .5)},${num('y', .5)},${num('z', 4)},${geo},${num('a', -12)})`, 60000)); } return sort(0); }
    if (cmd === 'sauts') { for (const s of S) { const r = await c.ev(`${SAUTS}(${s},${num('long', 300)},${num('v', 60)},${geo})`, 170000); console.log(tag.padEnd(12), 's' + s, '|', r.n, 'images | ce qui saute en une image, ‰ de l\'écran : médiane', r2(r.mediane), '· moyenne', r2(r.moy), '· excès total', r2(r.exces), '| pics', r.pics.join(' · ')); } return sort(0); }
    if (cmd === 'planche') { for (const s of S) ecrit(path.join(A.out, `${tag}-s${s}-planche.jpg`), await c.ev(`${PLANCHE}(${s},${num('x', .5)},${num('y', .5)},${num('z', 2)},${num('n', 12)},${num('saute', 3)},${num('v', 60)},${geo})`, 120000)); return sort(0); }
    const R = []; for (const s of S) {
      if (cmd === 'qui') { const r = await c.ev(`${QUI}(${s},${num('n', 6)},${num('pas', .4)},${num('seuil', 10)},${geo},${num('top', 12)},${A.out ? 1 : 0})`, 240000);
        console.log(`${tag} s${s} ${r.w}x${r.h} | total ${r2(r.total)} ‰ | sans propriétaire ${r2(r.personne)} | ${r.objets} objets dessinés | ${r.ms} ms`); for (const o of r.L) if (o.cl > .005) console.log('  ' + r2(o.cl).padStart(6) + ' ‰  (surface ' + o.surf.toFixed(0).padStart(4) + ' ‰)  ' + (o.n > 1 ? o.n + ' × ' : '') + o.nom);
        if (A.out) { ecrit(path.join(A.out, `${tag}-s${s}-vue.jpg`), r.vue); ecrit(path.join(A.out, `${tag}-s${s}-clignote.jpg`), r.carte); } continue; }
      const r = await c.ev(`${DECOR}(${s},${num('n', 8)},${num('pas', .4)},${num('seuil', 10)},${geo},${A.out ? 1 : 0})`, 120000); if (A.out) { ecrit(path.join(A.out, `${tag}-s${s}-vue.jpg`), r.vue); ecrit(path.join(A.out, `${tag}-s${s}-clignote.jpg`), r.carte); } R.push(r); }
    if (R.length) { const m = k => R.reduce((a, r) => a + r[k], 0) / R.length; console.log(tag.padEnd(14), R[0].w + 'x' + R[0].h, '| DÉCOR ‰ :', R.map(r => 's' + r.s + ' ' + r2(r.decor)).join(' · '), '| moyenne', r2(m('decor')), '| (route', r2(m('route')) + ')'); }
    sort(0);
  } catch (e) { console.log('ÉCHEC', e.message.slice(0, 500)); sort(1); }
})();
