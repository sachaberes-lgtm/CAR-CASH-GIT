/* ===== VIDÉO PORTFOLIO : L'ENCODEUR COMMUN, CÔTÉ NAVIGATEUR (6/12/2026, charte-son : « le même pour tous ») =====
   Toute image de la vidéo passe par ici. Pour chaque image, sur la carte graphique (WebGL2) :
     1. le FILM (le jeu rendu par le studio : 1920x1080, ou 3840x2160 ramené en 1080p par moyenne 2x2 en lumière linéaire ; ou la moyenne de
        sous-images accumulées pour le flou de mouvement) ;
     2. la LUEUR des néons (halo en lumière linéaire, reglages.json « lueur ») ;
     3. l'ÉTALONNAGE commun (etalonnage.js, le même calcul qu'en JS et que la table .cube) ;
     (un plan du studio déjà étalonné par lui — `filmEtalonne: true` — saute 2 et 3 : on n'étalonne jamais deux fois)
     4. l'HABILLAGE (le graphisme de la charte, un canvas transparent) posé PAR-DESSUS, non étalonné : les couleurs de la charte restent exactes ;
     5. la conversion en YUV 4:2:0 BT.709 plage limitée, avec un tramage fixe d'un demi-pas (pas de marches dans les ciels et les noirs) ;
   puis l'image part, sans jamais toucher le disque, vers ffmpeg/libx264 (moteur 'ffmpeg', par serveur.cjs) ou vers l'encodeur H.264 du
   navigateur (moteur 'webcodecs', le secours, MP4 écrit par mp4.js).
   Utilisation (la page charge mp4.js, etalonnage.js puis ce fichier, servis par serveur.cjs sous /depot/…/reglages/) :
     const enc = await EncodeurCommun.ouvrir({ nom: 'ch2/essai.mp4', images: 600 });   // nom : relatif au dossier de sortie de serveur.cjs
     for (…) await enc.image({ film: canvasDuJeu, habillage: canvasCharte });          // l'un ou l'autre peut manquer (noir / rien)
     // flou de mouvement : enc.accumuler(sousImage) × n, puis enc.image({ film: 'accumule', habillage })
     enc.son(gauche, droite);   // Float32Array 48 kHz, les sons du jeu du chapitre (facultatif : sinon un silence de la bonne longueur)
     const bilan = await enc.fermer();   // { ok, images, fichier, octets, verification… }
   Le nombre d'images, si donné, est vérifié à la fermeture (la durée du script, en images à 60 i/s). */
(function (racine) {
  'use strict';
  const ICI = (document.currentScript && document.currentScript.src) ? document.currentScript.src.replace(/[^/]*$/, '') : '/depot/ml/ecurie/portfolio/video-portfolio/reglages/';
  const W = 1920, H = 1080;

  const VS = `#version 300 es
in vec2 p; void main(){ gl_Position=vec4(p,0.0,1.0); }`;
  const ENTETE = `#version 300 es
precision highp float; precision highp int;
out vec4 sortie;
vec3 versLin(vec3 c){ return mix(c/12.92, pow((c+0.055)/1.055, vec3(2.4)), step(vec3(0.04045), c)); }
vec3 versAff(vec3 c){ c=max(c,0.0); return mix(c*12.92, 1.055*pow(c, vec3(1.0/2.4))-0.055, step(vec3(0.0031308), c)); }
ivec2 ici(){ return ivec2(gl_FragCoord.xy); }
`;
  /* 1. le film en lumière linéaire, 1080p (ligne 0 = haut de l'image partout) */
  const FS_ENTREE = ENTETE + `
uniform sampler2D src; uniform int facteur; uniform int vide;
void main(){
  if(vide==1){ sortie=vec4(0.0,0.0,0.0,1.0); return; }
  ivec2 q=ici(); vec3 s=vec3(0.0);
  for(int j=0;j<facteur;j++) for(int i=0;i<facteur;i++) s+=versLin(texelFetch(src, q*facteur+ivec2(i,j), 0).rgb);
  sortie=vec4(s/float(facteur*facteur),1.0);
}`;
  /* accumulation des sous-images (flou de mouvement) : on additionne, on divise à la fin */
  const FS_DIVISE = ENTETE + `
uniform sampler2D acc; uniform float n;
void main(){ sortie=vec4(texelFetch(acc, ici(), 0).rgb/n, 1.0); }`;
  /* 2a. lueur : les parties lumineuses, au quart de la taille (moyenne 4x4) */
  const FS_CLAIR = ENTETE + `
uniform sampler2D lin; uniform float seuil;
void main(){
  ivec2 q=ici()*4; vec3 s=vec3(0.0);
  for(int j=0;j<4;j++) for(int i=0;i<4;i++) s+=texelFetch(lin, q+ivec2(i,j), 0).rgb;
  s/=16.0; float y=dot(s, vec3(0.2126,0.7152,0.0722));
  float k=max(0.0, y-seuil)/max(y,1e-4);
  sortie=vec4(s*k,1.0);
}`;
  /* 2b. flou gaussien séparable (direction donnée) */
  const FS_FLOU = ENTETE + `
uniform sampler2D t; uniform ivec2 dir; uniform float sigma; uniform ivec2 taille;
void main(){
  ivec2 q=ici(); vec3 s=vec3(0.0); float w=0.0; int r=int(ceil(sigma*3.0));
  for(int k=-r;k<=r;k++){ float g=exp(-float(k*k)/(2.0*sigma*sigma)); ivec2 c=clamp(q+dir*k, ivec2(0), taille-1); s+=texelFetch(t,c,0).rgb*g; w+=g; }
  sortie=vec4(s/w,1.0);
}`;
  /* 3-4. film + lueur → affichage → étalonnage ; habillage par-dessus (prémultiplié) ; résultat en valeurs d'affichage */
  const FS_FINAL = ENTETE + `
uniform sampler2D lin; uniform sampler2D lueur; uniform sampler2D hab; uniform float forceLueur; uniform int avecHab; uniform int avecFilm; uniform int etalonne;
@ETALONNAGE@
void main(){
  ivec2 q=ici(); vec3 c=vec3(0.0);
  if(avecFilm==1){
    if(etalonne==1){ c=versAff(texelFetch(lin,q,0).rgb); }
    else { vec3 l=texelFetch(lin,q,0).rgb + forceLueur*texture(lueur, (vec2(q)+0.5)/vec2(${W}.0,${H}.0)).rgb; c=etalonner(versAff(l)); }
  }
  if(avecHab==1){ vec4 h=texelFetch(hab,q,0); c=h.rgb+(1.0-h.a)*c; }
  sortie=vec4(clamp(c,0.0,1.0),1.0);
}`;
  /* 5. YUV 4:2:0 BT.709 plage limitée, rangé en I420 dans une cible RGBA8 de 480 x 1620 (une lecture = l'image I420 entière, dans l'ordre) */
  const FS_YUV = ENTETE + `
uniform sampler2D fin;
float trame(ivec2 p, int k){ uint h=uint(p.x)*1664525u ^ uint(p.y)*1013904223u ^ uint(k)*2654435761u; h^=h>>16; h*=0x7feb352du; h^=h>>15; h*=0x846ca68bu; h^=h>>16; return float(h&0xffffu)/65535.0; }
float tpdf(ivec2 p,int k){ return (trame(p,k)+trame(p,k+7)-1.0)*0.5; }
const vec3 KY=vec3(0.2126,0.7152,0.0722);
float octY(ivec2 p){ vec3 c=texelFetch(fin,p,0).rgb; return clamp(floor(16.0+219.0*dot(c,KY)+0.5+tpdf(p,1)),16.0,235.0); }
vec3 moy4(ivec2 p){ return (texelFetch(fin,p,0).rgb+texelFetch(fin,p+ivec2(1,0),0).rgb+texelFetch(fin,p+ivec2(0,1),0).rgb+texelFetch(fin,p+ivec2(1,1),0).rgb)*0.25; }
float octC(int b, int plan){
  int r=b/${W / 2}, x=b-r*${W / 2}; ivec2 p=ivec2(2*x,2*r); vec3 c=moy4(p); float y=dot(c,KY);
  float v= plan==0 ? (c.b-y)/1.8556 : (c.r-y)/1.5748;
  return clamp(floor(128.0+224.0*v+0.5+tpdf(ivec2(x,r),plan==0?3:5)),16.0,240.0);
}
void main(){
  ivec2 q=ici(); vec4 o;
  if(q.y<${H}){ for(int k=0;k<4;k++) o[k]=octY(ivec2(q.x*4+k,q.y)); }
  else { int r=q.y-${H}; int plan=r<${H / 4}?0:1; if(plan==1) r-=${H / 4};
    for(int k=0;k<4;k++) o[k]=octC(r*${W}+q.x*4+k, plan); }
  sortie=o/255.0;
}`;

  function programme(gl, fs) {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]]) {
      const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error('shader : ' + gl.getShaderInfoLog(sh));
      gl.attachShader(p, sh);
    }
    gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('programme : ' + gl.getProgramInfoLog(p));
    return p;
  }
  function cible(gl, w, h, format) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    const F = { f16: [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT], f32: [gl.RGBA32F, gl.RGBA, gl.FLOAT], u8: [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE] }[format];
    gl.texImage2D(gl.TEXTURE_2D, 0, F[0], w, h, 0, F[1], F[2], null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('cible ' + format + ' incomplète');
    return { t, fb, w, h };
  }

  /* la chaîne d'image : rend un I420 (Uint8Array W*H*1.5) */
  function chaine(R) {
    const cv = new OffscreenCanvas(W, H);
    const gl = cv.getContext('webgl2', { antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: false });
    if (!gl) throw new Error('pas de WebGL2');
    if (!gl.getExtension('EXT_color_buffer_float')) throw new Error('pas de EXT_color_buffer_float');
    const E = ETALONNAGE.fabrique(R.etalonnage);
    const P = { entree: programme(gl, FS_ENTREE), divise: programme(gl, FS_DIVISE), clair: programme(gl, FS_CLAIR), flou: programme(gl, FS_FLOU),
      final: programme(gl, FS_FINAL.replace('@ETALONNAGE@', E.GLSL)), yuv: programme(gl, FS_YUV) };
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const T = { lin: cible(gl, W, H, 'f16'), acc: cible(gl, W, H, 'f32'), tmp: cible(gl, W, H, 'f16'), c1: cible(gl, W / 4, H / 4, 'f16'), c2: cible(gl, W / 4, H / 4, 'f16'),
      fin: cible(gl, W, H, 'f16'), yuv: cible(gl, W / 4, H * 3 / 2, 'u8') };
    const src = gl.createTexture(), hab = gl.createTexture();
    for (const t of [src, hab]) { gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); }
    let nAcc = 0;
    const L = R.lueur;
    function passe(prog, dest, textures, unif) {
      gl.useProgram(prog); gl.bindFramebuffer(gl.FRAMEBUFFER, dest.fb); gl.viewport(0, 0, dest.w, dest.h);
      textures.forEach(([nom, t], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(gl.getUniformLocation(prog, nom), i); });
      for (const k in (unif || {})) { const v = unif[k], loc = gl.getUniformLocation(prog, k);
        if (Array.isArray(v)) gl.uniform2i(loc, v[0], v[1]); else if (Number.isInteger(v) && k !== 'n' && k !== 'sigma' && k !== 'seuil' && k !== 'forceLueur') gl.uniform1i(loc, v); else gl.uniform1f(loc, v); }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function charger(t, source, premult) {
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!premult);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, source);
    }
    function taille(s) { const w = s.displayWidth || s.videoWidth || s.naturalWidth || s.width, h = s.displayHeight || s.videoHeight || s.naturalHeight || s.height; return [w, h]; }
    function versLin(source, dest) {
      const [w, h] = taille(source);
      const f = w === W && h === H ? 1 : w === 2 * W && h === 2 * H ? 2 : 0;
      if (!f) throw new Error('film de ' + w + 'x' + h + ' : il faut 1920x1080 ou 3840x2160');
      charger(src, source, false);
      passe(P.entree, dest, [['src', src]], { facteur: f, vide: 0 });
    }
    const yuv = new Uint8Array(W * H * 3 / 2);
    return {
      gl,
      accumuler(source) {
        versLin(source, T.tmp);
        if (nAcc === 0) { gl.bindFramebuffer(gl.FRAMEBUFFER, T.acc.fb); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
        passe(P.divise, T.acc, [['acc', T.tmp.t]], { n: 1.0 });
        gl.disable(gl.BLEND); nAcc++;
      },
      image(film, habillage, dejaEtalonne) {
        let avecFilm = 1;
        if (film === 'accumule') { if (!nAcc) throw new Error('rien d’accumulé'); passe(P.divise, T.lin, [['acc', T.acc.t]], { n: nAcc }); nAcc = 0; }
        else if (film) versLin(film, T.lin);
        else avecFilm = 0;
        if (avecFilm && !dejaEtalonne && L.force > 0) {
          passe(P.clair, T.c1, [['lin', T.lin.t]], { seuil: L.seuil });
          for (let k = 0; k < 2; k++) {
            passe(P.flou, T.c2, [['t', T.c1.t]], { dir: [1, 0], sigma: L.rayon, taille: [W / 4, H / 4] });
            passe(P.flou, T.c1, [['t', T.c2.t]], { dir: [0, 1], sigma: L.rayon, taille: [W / 4, H / 4] });
          }
        }
        if (habillage) charger(hab, habillage, true);
        passe(P.final, T.fin, [['lin', T.lin.t], ['lueur', T.c1.t], ['hab', hab]], { forceLueur: avecFilm ? L.force : 0, avecHab: habillage ? 1 : 0, avecFilm, etalonne: dejaEtalonne ? 1 : 0 });
        passe(P.yuv, T.yuv, [['fin', T.fin.t]], {});
        gl.readPixels(0, 0, W / 4, H * 3 / 2, gl.RGBA, gl.UNSIGNED_BYTE, yuv);
        return yuv;
      },
      /* pour le contrôle : l'image finale en valeurs d'affichage (avant YUV), en flottants */
      lireFinal() { gl.bindFramebuffer(gl.FRAMEBUFFER, T.fin.fb); const o = new Float32Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.FLOAT, o); return o; },
      etalonnage: E
    };
  }

  /* ---------- moteur ffmpeg : les images partent au serveur local, qui les donne à ffmpeg/libx264 ---------- */
  async function moteurFfmpeg(o, R) {
    const r = await fetch('/video/ouvrir?nom=' + encodeURIComponent(o.nom) + (o.images ? '&images=' + o.images : ''), { method: 'POST' });
    const j = await r.json(); if (!j.ok) throw new Error('ouverture refusée : ' + j.erreur);
    const id = j.id;
    let enVol = [];
    return {
      async image(yuv) {
        enVol.push(fetch('/video/image?id=' + id, { method: 'POST', body: yuv.slice() }).then(x => x.ok ? null : x.text().then(t => { throw new Error('image refusée : ' + t); })));
        if (enVol.length >= 3) await enVol.shift();
      },
      async fermer(wav) {
        await Promise.all(enVol); enVol = [];
        if (wav) { const s = await fetch('/video/son?id=' + id, { method: 'POST', body: wav }); if (!s.ok) throw new Error('son refusé : ' + await s.text()); }
        const f = await fetch('/video/fermer?id=' + id, { method: 'POST' });
        return await f.json();
      }
    };
  }

  /* ---------- moteur webcodecs (secours : sans ffmpeg) : H.264 matériel du navigateur, MP4 écrit en flux par mp4.js ---------- */
  async function moteurWebcodecs(o, R) {
    const conf = { codec: 'avc1.64002A', width: W, height: H, framerate: 60, bitrate: 40e6, bitrateMode: 'variable', hardwareAcceleration: 'prefer-hardware', latencyMode: 'quality', avc: { format: 'avc' } };
    if (!(await VideoEncoder.isConfigSupported(conf)).supported) throw new Error('H.264 1080p60 refusé par le navigateur');
    const entete = MP4.entete(); let pos = 0, attente = [], tampon = [], tTampon = 0, erreur = null, avcC = null;
    const tailles = [], decalages = [], cles = [];
    const ecrire = async (octets, p, neuf) => { const r = await fetch('/sauver?nom=' + encodeURIComponent(o.nom) + '&pos=' + p + (neuf ? '&neuf=1' : ''), { method: 'POST', body: octets }); if (!r.ok) throw new Error('écriture refusée'); };
    await ecrire(entete, 0, true); pos = entete.length;
    const vider = () => { if (!tTampon) return; const b = new Uint8Array(tTampon); let d = 0; for (const t of tampon) { b.set(t, d); d += t.length; } attente.push(ecrire(b, pos - tTampon)); tampon = []; tTampon = 0; };
    const enc = new VideoEncoder({ output: (ch, meta) => { const d = new Uint8Array(ch.byteLength); ch.copyTo(d);
      if (meta && meta.decoderConfig && meta.decoderConfig.description && !avcC) avcC = new Uint8Array(meta.decoderConfig.description);
      if (ch.type === 'key') cles.push(tailles.length); tailles.push(d.length); decalages.push(pos); tampon.push(d); tTampon += d.length; pos += d.length;
      if (tTampon > 8e6) vider(); }, error: e => { erreur = e; } });
    enc.configure(conf);
    let n = 0, depuisCle = 0;
    return {
      async image(yuv, coupe) {
        if (erreur) throw erreur;
        const f = new VideoFrame(yuv, { format: 'I420', codedWidth: W, codedHeight: H, timestamp: Math.round(n * 1e6 / 60), duration: Math.round(1e6 / 60),
          colorSpace: { primaries: 'bt709', transfer: 'bt709', matrix: 'bt709', fullRange: false } });
        const cle = n === 0 || coupe || depuisCle >= 30; depuisCle = cle ? 1 : depuisCle + 1;
        enc.encode(f, { keyFrame: cle }); f.close(); n++;
        while (enc.encodeQueueSize > 4) await new Promise(r => enc.addEventListener('dequeue', r, { once: true }));
        if (attente.length > 4) await attente.shift();
      },
      async fermer(wav) {
        await enc.flush(); enc.close(); vider(); await Promise.all(attente);
        if (erreur) throw erreur;
        const moov = MP4.moov({ video: { w: W, h: H, avcC, tailles, decalages, cles } });
        await ecrire(moov, pos); await ecrire(MP4.tailleMdat(pos - entete.length), MP4.POS_TAILLE_MDAT);
        if (wav) await fetch('/sauver?nom=' + encodeURIComponent(o.nom.replace(/\.mp4$/, '.wav')) + '&neuf=1', { method: 'POST', body: wav });
        const hex = Array.from(avcC).map(b => b.toString(16).padStart(2, '0')).join('');
        return { ok: true, moteur: 'webcodecs', images: n, octets: pos + moov.length, avcC: hex, avcCConforme: hex === R.secours.webcodecs.match(/[0-9a-f]{40,}/)[0] };
      }
    };
  }

  /* le WAV flottant 32 bits (format 3) avec son bloc « fact » */
  function wav(g, d) {
    const n = g.length, o = new ArrayBuffer(58 + n * 8), v = new DataView(o); let p = 0;
    const s = t => { for (const c of t) v.setUint8(p++, c.charCodeAt(0)); }, u32 = x => { v.setUint32(p, x, true); p += 4; }, u16 = x => { v.setUint16(p, x, true); p += 2; };
    s('RIFF'); u32(50 + n * 8); s('WAVE'); s('fmt '); u32(18); u16(3); u16(2); u32(48000); u32(48000 * 8); u16(8); u16(32); u16(0);
    s('fact'); u32(4); u32(n); s('data'); u32(n * 8);
    for (let i = 0; i < n; i++) { v.setFloat32(p, g[i], true); v.setFloat32(p + 4, d[i], true); p += 8; }
    return new Uint8Array(o);
  }

  const EncodeurCommun = {
    async reglages() { return await (await fetch(ICI + 'reglages.json', { cache: 'no-store' })).json(); },
    async ouvrir(o) {
      o = Object.assign({ moteur: 'ffmpeg' }, o);
      if (!/^[\w.\-\/]+\.mp4$/.test(o.nom || '')) throw new Error('nom de fichier refusé : ' + o.nom);
      const R = await EncodeurCommun.reglages();
      const C = chaine(R);
      const M = o.moteur === 'webcodecs' ? await moteurWebcodecs(o, R) : await moteurFfmpeg(o, R);
      let n = 0, son = null;
      return {
        chaine: C,
        accumuler(source) { C.accumuler(source); },
        async image(x) { x = x || {}; const yuv = C.image(x.film || null, x.habillage || null, !!x.filmEtalonne); await M.image(yuv, !!x.coupe); n++; },
        son(g, d) { son = [g, d || g]; },
        get images() { return n; },
        async fermer() {
          const L = n * 800;
          const g = new Float32Array(L), d = new Float32Array(L);
          if (son) { g.set(son[0].subarray(0, L)); d.set(son[1].subarray(0, L)); }
          const b = await M.fermer(wav(g, d));
          b.imagesDemandees = o.images || null;
          if (o.images && o.images !== n) { b.ok = false; b.erreur = (b.erreur ? b.erreur + ' ; ' : '') + n + ' images au lieu de ' + o.images; }
          if (son && son[0].length !== L) b.avertissementSon = 'son de ' + son[0].length + ' échantillons pour ' + L + ' attendus (coupé ou complété de silence)';
          C.gl.getExtension('WEBGL_lose_context') && C.gl.getExtension('WEBGL_lose_context').loseContext();
          return b;
        }
      };
    },
    _chaine: chaine, _wav: wav
  };
  racine.EncodeurCommun = EncodeurCommun;
})(self);
