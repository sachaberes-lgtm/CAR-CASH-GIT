/* LE BLANC LAQUÉ de la boutique (2026-10-14, Léo : « les piliers lisses et blanc brillant », puis « le triple sol aussi blanc et lisse que
   les piliers ») : une matière partagée par les colonnes et le socle à gradins ; `k` assombrit à peine (les filets entre les gradins). */
function bqLaqueMat(k){bqLaqueMat._m=bqLaqueMat._m||{};const cle=String(k||1);if(bqLaqueMat._m[cle])return bqLaqueMat._m[cle];
  const lq=new THREE.MeshMatcapMaterial({color:0xffffff,fog:false,matcap:(function(){ /* le VERNIS PEINT (matcap) : base blanche, bords gris perle, un large reflet et un point
      de brillance net en haut à gauche — le blanc laqué se lit quelle que soit la lampe (avec Phong, la lampe du studio ne donnait qu'un blanc mat lavande) */
     const cv=document.createElement('canvas');cv.width=cv.height=256;const x=cv.getContext('2d');
     /* un fût vertical se lit sur la LIGNE MÉDIANE du matcap (ses normales sont presque horizontales) : les reflets y sont donc des BANDES
        verticales — un large reflet doux et un trait de brillance net côté lampe, un contre-reflet de l'autre côté, le bord qui s'assombrit */
     let gr=x.createRadialGradient(128,128,0,128,128,128);gr.addColorStop(0,'#f4f6f9');gr.addColorStop(.7,'#e9edf2');gr.addColorStop(.9,'#cfd6e0');gr.addColorStop(1,'#aeb8c6');x.fillStyle=gr;x.fillRect(0,0,256,256);
     const bande=function(cx,w,a){const g9=x.createLinearGradient(cx-w,0,cx+w,0);g9.addColorStop(0,'rgba(255,255,255,0)');g9.addColorStop(.5,'rgba(255,255,255,'+a+')');g9.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g9;x.fillRect(cx-w,0,2*w,256);};
     bande(96,46,.85);bande(92,9,1);bande(92,4,1);bande(186,22,.45);
     x.globalCompositeOperation='destination-in';gr=x.createRadialGradient(128,128,120,128,128,128);gr.addColorStop(0,'#000');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(0,0,256,256);
     x.globalCompositeOperation='destination-over';x.fillStyle='#aeb8c6';x.fillRect(0,0,256,256);x.globalCompositeOperation='source-over';
     {const g9=x.createLinearGradient(0,0,0,84);g9.addColorStop(0,'rgba(250,251,253,1)');g9.addColorStop(.55,'rgba(250,251,253,.9)');g9.addColorStop(1,'rgba(250,251,253,0)');x.fillStyle=g9;x.fillRect(0,0,256,84);} /* le HAUT du matcap en blanc brillant : les dessus (gradins du socle) regardent vers le ciel et lisaient le bord gris */
     const t=new THREE.CanvasTexture(cv);return t;})()});lq.onBeforeCompile=function(sh){sh.fragmentShader=sh.fragmentShader.replace('vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;',
     'vec3 outgoingLight = diffuseColor.rgb * (matcapColor.rgb*1.05 + 4.2*pow(matcapColor.r,16.));');}; /* le reflet passe AU-DELÀ du blanc : l'étalonnage du jeu
     écrase les blancs contre un plafond (le sol a dû monter à ×3,4) — un vernis linéaire y sortait uniforme ; là, le corps reste un blanc doux et
     le reflet claque */
  if(k)lq.color.setScalar(k);return bqLaqueMat._m[cle]=lq;}
/* LE 1.61 (2026-10-14, Léo : « à la limite, un petit 1.61 blanc en 3D qui ressort du mur blanc de la boutique ») — la signature du jeu (le
   soleil « 1.61 »), en chiffres PIXEL (la police du jeu, 3 × 5) taillés en cubes, dans le BLANC LAQUÉ des colonnes (bqLaqueMat : le relief se lit
   à ses reflets, blanc sur blanc) ; derrière la caisse, au-dessus de son nom, loin dans la salle. Un seul maillage instancié. */
function bq161(g){
  const G={'1':['.X.','XX.','.X.','.X.','XXX'],'6':['XXX','X..','XXX','X.X','XXX'],'.':['.','.','.','.','X']},txt='1.61',P=.38,D=.5,pos=[];
  let lx=0;for(const ch of txt){const m=G[ch],w=m[0].length;for(let j=0;j<5;j++)for(let i=0;i<w;i++)if(m[j][i]==='X')pos.push([lx+i,4-j]);lx+=w+1;}
  const W=(lx-1)*P,im=new THREE.InstancedMesh(new THREE.BoxGeometry(P*.96,P*.96,D),bqLaqueMat(),pos.length),M9=new THREE.Matrix4();
  pos.forEach(function(p,k){M9.makeTranslation(-W/2+p[0]*P+P/2,p[1]*P+P/2,0);im.setMatrixAt(k,M9);});
  // il RESSORT D'UN MUR : un pan blanc (le blanc du fond, invisible en lui-même) juste derrière, qui porte son OMBRE douce, décalée en bas à droite
  const cv=document.createElement('canvas'),S=24,mg=3;cv.width=(lx-1+2*mg)*S;cv.height=(5+2*mg)*S;const x=cv.getContext('2d');x.filter='blur('+(S*.35)+'px)';x.fillStyle='rgba(60,70,90,.55)';
  pos.forEach(function(p){x.fillRect((mg+p[0])*S,(mg+4-p[1])*S,S,S);});flou2dRepli(x,cv.width,cv.height,S*.35); /* (2026-12-09, passe debug Vercel) Safari / WKWebView n'ont pas ctx.filter : l'ombre douce du 1.61 y sortait à bords nets ; le repli floute la toile après coup (rend tout de suite là où le filtre existe, voir LE FLOU DES TOILES SANS ctx.filter, rendu/soleil-planete.js) */
  const L9=(lx-1+2*mg)*P,H9=(5+2*mg)*P,mur=new THREE.Mesh(new THREE.PlaneGeometry(L9,H9),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false,fog:false}));
  const grp=new THREE.Group();grp.add(im);mur.position.set(P*.45,-P*.55+2.5*P,-D/2-.02);grp.add(mur);
  grp.position.set(0,7.2,-22);grp.rotation.set(.06,-.18,0);g.add(grp);GBQ.s161=grp;}
const BQ_COUTURE=!/[?&]sans=[^&]*couture/.test(location.search);
function garBqBatit(){if(GBQ.grp)return; // (2026-10-12, Léo : « lâche le magasin… plutôt un carré blanc futuriste — on a trop de salles, la boutique c'est un truc hors du temps ») L'ESPACE BLANC
  const g=new THREE.Group();g.visible=false;scene.add(g);GBQ.grp=g;
  const B=function(c,o){return new THREE.MeshBasicMaterial(Object.assign({color:c,fog:false},o||{}));};
  const cvT=function(w,h,f){const cv=document.createElement('canvas');cv.width=w;cv.height=h;f(cv.getContext('2d'),w,h);const t=new THREE.CanvasTexture(cv);t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return t;};
  // LE FOND : une sphère retournée, blanc pur au zénith, gris perle à l'horizon — aucun mur, aucun coin
  const R=60,tF=cvT(4,256,function(x,w,h){const gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#ffffff');gr.addColorStop(.42,'#fafbfc');gr.addColorStop(.5,BQ_COUTURE?'#f2f4f7':'#eceff2');gr.addColorStop(1,BQ_COUTURE?'#f2f4f7':'#eceff2');x.fillStyle=gr;x.fillRect(0,0,w,h);});
  const fond=new THREE.Mesh(new THREE.SphereGeometry(R,32,24),B(0xffffff,{map:tF,side:THREE.BackSide}));fond.renderOrder=-10;fond.material.color.setScalar(BQ_COUTURE?3.4:2.6);g.add(fond); /* (2026-11-14, qualité boutique, INT-AUDIT 28) LA COUTURE DU FOND : MESURÉ sur les photos du banc, le sol (blanc ×3,4) sortait plus clair que le gris perle de l'horizon (×2,6) — 233/237/240 au-dessus, 237/239/242 dessous — d'où un liseré net sous BOUTIQUE, qui bougeait d'un rayon à l'autre (l'horizon suit le cadrage). Le fond prend le même éclat que le sol et l'horizon le blanc moyen d'une dalle : le sol fond dans le ciel. `?sans=couture` = comme avant */ /* (×1,5 : l'étalonnage du jeu tasse les blancs — le fond doit sortir BLANC) */ // (elle écrit la profondeur : rien du monde ne passe derrière)
  /* LE BLANC STRUCTURÉ (2026-10-12, Léo : « le sol blanc pareil ; un arrière de la salle, même style ») : une toile de 4 × 4 petites dalles en
     relief (arête claire en haut à gauche, ombre en bas à droite, une teinte à peine différente par dalle) — la peau du sol, du socle, des murs */
  const tuileCv=document.createElement('canvas');tuileCv.width=tuileCv.height=128;{const x=tuileCv.getContext('2d'),r=mulberry32(0x7E1E);
    x.fillStyle='#edf0f4';x.fillRect(0,0,128,128);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const X=i*32,Y=j*32,l=(r()*6-3)|0;
      x.fillStyle='rgb('+(243+l)+','+(245+l)+','+(248+l)+')';x.fillRect(X+1,Y+1,30,30);x.fillStyle='#ffffff';x.fillRect(X+1,Y+1,30,2);x.fillRect(X+1,Y+1,2,30);
      x.fillStyle='#f0f2f5';x.fillRect(X+1,Y+29,30,2);x.fillRect(X+29,Y+1,2,30);}}
  const tuile=function(rx,ry){const t=new THREE.CanvasTexture(tuileCv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t;};
  GBQ.tuile=tuile;
  // LE SOL : en blanc structuré (des dalles de ~34 cm), à perte de vue
  const tS=cvT(512,512,function(x,w,h){const gr=x.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);gr.addColorStop(0,'#ffffff');gr.addColorStop(.25,'#f8f9fa');gr.addColorStop(1,'#eceff2');x.fillStyle=gr;x.fillRect(0,0,w,h);});
  const sol=new THREE.Mesh(new THREE.CircleGeometry(R*.97,64),B(0xffffff,{map:tuile(R*2*.97/1.36,R*2*.97/1.36)}));sol.rotation.x=-Math.PI/2;sol.material.color.setScalar(3.4);g.add(sol);bq161(g); /* (2026-10-13, Léo : « le sol de la boutique plus blanc, comme les socles qui tiennent les bras robots ») ×1,75 → ×3,4 (mesuré : 220 → 234, le blanc du fond) : le gris lavande devient blanc, les joints des dalles restent à peine lisibles */ // (2026-10-13, Léo : « le reflet en bas, c'est bof ») le sol miroir est retiré
  // (v3, Léo : « il y a juste l'ombre de la voiture ») plus de grille ni d'anneaux
  /* LE TRÔNE (2026-10-12, Léo : « une compo comme si la voiture était sur son trône ; la lueur en mode pics, comme l'iconographie de Jésus ;
     inspiré des compositions néo-classiques ; quelque chose qui met en avant la voiture ») : un socle de marbre à trois gradins cerclés d'or
     pâle, deux colonnes et une architrave derrière (le repère suit la caméra : la composition reste SYMÉTRIQUE autour de la caisse) ; la
     GLOIRE (rayons d'or pâle, longs et courts, une auréole) derrière elle — voir garBqGloire. */
  {
   /* (2026-10-14, Léo : « enlève les marches : la pièce blanche complète, juste les bras robots et tout ça ») plus de gradins (retirés du code
      le 18/10) ; les bras et leur plateau sortent du SOL (socleH ≈ 0, mais jamais 0 : plusieurs tests le lisent comme « il y a un socle ») */
   GBQ.socleH=.01;
   /* (2026-10-14, Léo : « essayons juste la salle blanche sans piliers ») la rotonde de seize colonnes laquées n'est plus posée (retirée du code le 18/10) */
   /* LA POUSSIÈRE D'OR (même demande, l'ambiance) : 90 grains carrés qui dérivent lentement dans la lumière autour de la caisse (bqPoussiere) */
   {const N=90,P=new Float32Array(N*3),r=mulberry32(0xD057);for(let i=0;i<N;i++){const a=r()*Math.PI*2,d=.8+r()*4.2;P[3*i]=Math.sin(a)*d;P[3*i+1]=.5+r()*4.5;P[3*i+2]=Math.cos(a)*d;}
    const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.BufferAttribute(P,3));
    const pt=new THREE.Points(ge,new THREE.PointsMaterial({color:0xe8b257,size:.045,sizeAttenuation:true,transparent:true,opacity:.7,depthWrite:false,fog:false}));pt.frustumCulled=false;g.add(pt);GBQ.poussiere=pt;GBQ.poussP0=P.slice();}}
  {const cv=document.createElement('canvas');cv.width=cv.height=1024;const x=cv.getContext('2d'),c0=512;
   {const gr=x.createRadialGradient(c0,c0,0,c0,c0,340);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.42,'rgba(255,246,228,.9)');gr.addColorStop(1,'rgba(255,240,215,0)');x.fillStyle=gr;x.fillRect(0,0,1024,1024);}
   const N=48;for(let i=0;i<N;i++){const a=i/N*Math.PI*2,L=i%2?330:505,w=i%2?.02:.032,gr=x.createRadialGradient(c0,c0,95,c0,c0,L);
     gr.addColorStop(0,'rgba(255,150,40,.72)');gr.addColorStop(.45,'rgba(255,196,70,.4)');gr.addColorStop(1,'rgba(255,214,110,0)');x.fillStyle=gr;x.beginPath();
     x.moveTo(c0+Math.cos(a-w)*95,c0+Math.sin(a-w)*95);x.lineTo(c0+Math.cos(a)*L,c0+Math.sin(a)*L);x.lineTo(c0+Math.cos(a+w)*95,c0+Math.sin(a+w)*95);x.closePath();x.fill();}
   x.strokeStyle='rgba(246,148,48,.72)';x.lineWidth=5;x.beginPath();x.arc(c0,c0,176,0,Math.PI*2);x.stroke();x.lineWidth=2;x.beginPath();x.arc(c0,c0,158,0,Math.PI*2);x.stroke();
   GBQ.gloire=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,opacity:0,depthWrite:false,fog:false}));
   GBQ.gloire.renderOrder=4;GBQ.gloire.visible=false;scene.add(GBQ.gloire);
   /* (2026-10-14, Léo : « la plate sous la voiture ») la gloire, plantée derrière la caisse, descend sous le sol : le sol la tranchait d'un trait
      net (sur le blanc, on croyait voir un sol invisible). Elle s'EFFACE en approchant du sol (alpha × lissé sur la hauteur du monde). */
   {const U=GBQ.gloireU={uY0:{value:0},uY1:{value:1}};GBQ.gloire.material.onBeforeCompile=function(sh){sh.uniforms.uY0=U.uY0;sh.uniforms.uY1=U.uY1;
     sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float vWy;').replace('#include <project_vertex>','#include <project_vertex>\nvWy=(modelMatrix*vec4(transformed,1.)).y;');
     sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vWy;uniform float uY0;uniform float uY1;').replace('#include <dithering_fragment>','gl_FragColor.a*=smoothstep(uY0,uY1,vWy);\n#include <dithering_fragment>');};}} /* (three r128 : pas d'output_fragment dans la matière de base — l'accroche est le dithering) */
  const tOmb=cvT(128,128,function(x,w,h){const gr=x.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(20,24,30,.55)');gr.addColorStop(1,'rgba(20,24,30,0)');x.fillStyle=gr;x.fillRect(0,0,w,h);});
  GBQ.omb=new THREE.Mesh(new THREE.PlaneGeometry(1,1),B(0x000000,{map:tOmb,transparent:true,opacity:.5,depthWrite:false}));GBQ.omb.rotation.x=-Math.PI/2;GBQ.omb.position.y=(GBQ.socleH||0)+.006;GBQ.omb.renderOrder=3;g.add(GBQ.omb);
  // L'ONDE DU BOUM : dans la scène (elle part encore dans l'atelier)
  GBQ.choc=new THREE.Mesh(new THREE.RingGeometry(.86,1,56),new THREE.MeshBasicMaterial({color:0xdfe7ff,transparent:true,opacity:0,depthWrite:false,fog:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));
  GBQ.choc.rotation.x=-Math.PI/2;GBQ.choc.visible=false;scene.add(GBQ.choc);
}
/* LE SON DE LA BOUTIQUE (2026-10-14, Léo : « et la boutique a son propre son ambiant ») : la musique du lobby s'y tait toujours (13/10 :
   « le sound design est terrifiant ») — la salle blanche a désormais SA voix, douce : une NAPPE DE VERRE (cinq voix, chacune un sinus et un
   triangle à peine désaccordés, sous 1,9 kHz) qui glisse toutes les 9 s entre deux accords de la pentatonique des petits sons (E 6/9 ↔
   C#m7(11), transposés sur la tonalité du moment, `sonTonSuit._t` : les clics restent justes), l'AIR de la salle (un souffle très aigu,
   très bas) et, toutes les 2,5-6 s, une petite note CRISTALLINE avec son écho. Bus des effets (MASTER). Monte en 1,2 s quand la boutique
   s'ouvre, s'efface en 0,6 s quand on en sort. */
const BQSON={n:null,off:0,acc:0,tP:0,atelier:false},BQSON_VOL=1;
/* (même soir, Léo : « session débogage sonore : à la boutique, au début, ça fait un bruit louche ») MESURÉ au banc muet (journal des sons +
   enregistrement de la sortie à l'ouverture de la boutique) : l'ATELIER continuait de sonner dans la salle blanche — `garage.ambiance` (le
   bourdon des néons, le tube qui GRÉSILLE) et `garage.feu` (la porte en feu qui gronde et crépite), aussi forts que la nouvelle nappe, sous le
   glitch (`ui.volet`) et la musique qui s'efface. En boutique, ces deux boucles plongent à −45 dB (0,35 s) ; au retour à l'atelier, le néon
   remonte et le feu reprend le niveau que lui donne garFeu. La nappe de la boutique arrive après le glitch (montée plus lente). */
function bqAtelierSourdine(on){
  /* (2026-10-14, session SON, relevé par GENERAL) la sourdine suit aussi les boucles qui NAISSENT en boutique : SON coupé à l'entrée (ou
     banque pas prête), le néon et le feu n'existaient pas encore ; la boucle principale les crée ensuite (toutes les 800 ms) et ils
     repartaient à plein dans la salle blanche — le « bruit louche » revenait en rallumant SON. On réapplique dès que l'une d'elles change. */
  const a9=openGarage._amb||null,f9=openGarage._feu||null;
  if(BQSON.atelier===on&&BQSON.amb9===a9&&BQSON.feu9===f9)return;BQSON.atelier=on;BQSON.amb9=a9;BQSON.feu9=f9;
  try{if(openGarage._amb)openGarage._amb.gain(on?-45:0,on?.12:.25);}catch(e){}
  try{if(openGarage._feu){if(on)openGarage._feu.gain(-45,.12);else if(GAR.porte)GAR.porte.db=null;else openGarage._feu.gain(0,.25);}}catch(e){}
}
const BQSON_ACC=[[52,59,66,68,73],[49,56,64,66,71]]; // E 6/9 (mi · si · fa# · sol# · do#) ↔ C#m7(11) (do# · sol# · mi · fa# · si) : chaque voix glisse d'un pas
function bqSon(dt,on,force){ // force : la leçon (musique.js, leconAmbiance) joue la nappe de la boutique hors de la boutique : ni sourdine de l'atelier, ni retrait derrière la musique
  if(!force)bqAtelierSourdine(!!on);
  if(on&&!force&&BQ_MUSIQUE&&SND.music)on=false; /* (2026-10-16, Sacha) la musique du garage a suivi : la nappe se tait (voir BQ_MUSIQUE) — l'atelier, lui, reste en sourdine */
  if(!on){if(BQSON.n&&!BQSON.off)bqSonCoupe(.6);return;}
  if(!AC||AC.state!=='running'||!SND.sfx)return;
  let n=BQSON.n;const now=AC.currentTime,ton=(sonTonSuit._t|0);
  if(!n){
    const g=AC.createGain();g.gain.value=0;g.connect(MASTER);
    const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1900;lp.Q.value=.3;lp.connect(g);
    const V=[];BQSON.acc=0;
    for(const m of BQSON_ACC[0]){const f=440*Math.pow(2,(m+ton-69)/12),gv=AC.createGain();gv.gain.value=.006;gv.connect(lp);
      const a=AC.createOscillator(),b=AC.createOscillator();a.type='sine';b.type='triangle';a.frequency.value=f;b.frequency.value=f;b.detune.value=6;a.detune.value=-4;
      a.connect(gv);b.connect(gv);a.start();b.start();V.push({a:a,b:b,g:gv});}
    const air=AC.createBufferSource();air.buffer=noiseBuf(2.7);air.loop=true;
    const ah=AC.createBiquadFilter();ah.type='highpass';ah.frequency.value=4200;const al=AC.createBiquadFilter();al.type='lowpass';al.frequency.value=9000;
    const ag=AC.createGain();ag.gain.value=.0028;air.connect(ah);ah.connect(al);al.connect(ag);ag.connect(g);air.start(); /* l'air de la salle — (2026-10-14, Léo : « alléger un tout petit peu le bruit constant ») .004 → .0028 (−3 dB) ; (2026-11-07, chasse SON2-N05) le branchement était tombé dans le commentaire : l'air ne jouait pas, et air.stop() jetait à la sortie en laissant l'écho branché sur MASTER à chaque visite */
    const ec=AC.createDelay(1);ec.delayTime.value=.38;const eg=AC.createGain();eg.gain.value=.35;const pg=AC.createGain();pg.gain.value=1;
    pg.connect(g);pg.connect(ec);ec.connect(eg);eg.connect(ec);eg.connect(g);
    n=BQSON.n={g:g,lp:lp,V:V,air:air,pg:pg,ec:ec,eg:eg,t:0,tA:0};BQSON.tP=1.5;
  }
  if(BQSON.off){clearTimeout(BQSON.off);BQSON.off=0;}
  n.t+=dt;stt(n.g.gain,BQSON_VOL*(.85+.15*Math.sin(n.t*.31))*Math.min(1,Math.max(0,(n.t-.35)/.5)),now,.45); // elle attend la fin du glitch (~0,35 s) puis monte
  n.tA+=dt;if(n.tA>9){n.tA=0;BQSON.acc^=1;}                                   // l'accord change toutes les 9 s, chaque voix glisse en ~1,5 s
  const A=BQSON_ACC[BQSON.acc];
  for(let i=0;i<n.V.length;i++){const f=440*Math.pow(2,(A[i]+ton-69)/12);stt(n.V[i].a.frequency,f,now,.5);stt(n.V[i].b.frequency,f,now,.5);
    stt(n.V[i].g.gain,.006*(.75+.25*Math.sin(n.t*(.13+.07*i)+i)),now,.6);}
  BQSON.tP-=dt;if(BQSON.tP<=0){BQSON.tP=2.5+Math.random()*3.5;              // la note cristalline : une note de la pentatonique, haut, qui s'éteint en ~2,5 s
    const PENTA=[0,2,4,7,9],m=76+PENTA[(Math.random()*5)|0]+12*((Math.random()*2)|0)+ton;
    try{const o=AC.createOscillator(),og=AC.createGain(),t0=AC.currentTime+.02;o.type='sine';o.frequency.value=440*Math.pow(2,(m-69)/12);
      og.gain.setValueAtTime(0,t0);og.gain.linearRampToValueAtTime(.022,t0+.006);og.gain.setTargetAtTime(0,t0+.01,.8);
      o.connect(og);og.connect(n.pg);o.start(t0);o.stop(t0+4);}catch(e){}}
}
function bqSonCoupe(d){const n=BQSON.n;if(!n||!AC)return;
  try{n.g.gain.cancelScheduledValues(AC.currentTime);n.g.gain.setTargetAtTime(0,AC.currentTime,d/3);n.g.gain._s9=0;}catch(e){}
  clearTimeout(BQSON.off);BQSON.off=setTimeout(function(){if(BQSON.n!==n)return;for(const v of n.V){try{v.a.stop();v.b.stop();}catch(e){}}try{n.air.stop();}catch(e){}try{n.g.disconnect();}catch(e){}try{n.eg.disconnect();}catch(e){} /* (2026-11-07, chasse SON2-N05) chaque arrêt dans son propre filet : un stop qui jette ne saute plus les débranchements */BQSON.n=null;BQSON.off=0;},d*1000+500);}
window.dbgBqSon=function(){return {on:!!BQSON.n,gain:BQSON.n?+BQSON.n.g.gain.value.toFixed(4):0,acc:BQSON.acc,veut:!!(typeof GBQ!=='undefined'&&GBQ.veut)};}; // (dev)
function garBqAmbiance(on){garLibre._r=null; // (v3) au BASCULEMENT (pic de la lueur) : la lumière, et les voiles d'encre du garage retirés (#garage.bqBlanc)
  if(gEl)gEl.classList.toggle('bqBlanc',on);try{bioApply(on?bqBio():BIOMES.atelier);}catch(e){}}
function bqVoile(v){let w=document.getElementById('gBqVoile'); // LE VOILE de la bascule garage ⇄ boutique (voir garBqIndus et LE SOUFFLE DE LUMIÈRE) : v=true blanc, false nuit, null = il se lève
  if(!w){w=document.createElement('div');w.id='gBqVoile';w.setAttribute('aria-hidden','true');document.body.appendChild(w);}
  clearTimeout(bqVoile._t);clearTimeout(bqVoile._t2);const cv=renderer.domElement,rm=REDUCED_MOTION;
  if(v===null){ // dessous, l'écran neuf est en place : l'image part un peu trop près (bqPose, sans transition), puis, deux images plus tard (l'écran neuf est peint), le voile se lève et l'image se pose
    cv.classList.remove('bqPasse','bqArrive');cv.classList.add('bqPose');
    requestAnimationFrame(function(){requestAnimationFrame(function(){cv.classList.remove('bqPose','recul');cv.classList.add('bqArrive');w.classList.add('leve');
      bqVoile._fin=performance.now()+(rm?220:560);bqVoile._t2=setTimeout(function(){cv.classList.remove('bqArrive');cv.style.transformOrigin='';},700);});});
    bqVoile._fin=performance.now()+1200;bqVoile._t=setTimeout(function(){w.className='';},rm?400:900);return;}
  // la lumière naît sur la caisse : son centre à l'écran
  try{const p=GBQ._vf||(GBQ._vf=new THREE.Vector3());carGroup.getWorldPosition(p);p.y+=.55;p.project(camera);
    if(p.z<1&&Math.abs(p.x)<1.5&&Math.abs(p.y)<1.5){const x=(p.x*.5+.5)*100,y=(.5-p.y*.5)*100;w.style.setProperty('--fx',x.toFixed(1)+'%');w.style.setProperty('--fy',y.toFixed(1)+'%');cv.style.transformOrigin=x.toFixed(1)+'% '+y.toFixed(1)+'%';}}catch(e){}
  w.className=v?'blanc':'nuit';void w.offsetWidth;w.classList.add('on');
  cv.classList.remove('bqPose','bqArrive');cv.classList.toggle('recul',!v);void cv.offsetWidth;cv.classList.add('bqPasse');
  bqVoile._fin=performance.now()+2e3;
  bqVoile._t=setTimeout(function(){if(!GBQ.bascule){GBQ.bascule=true;GBQ.on=GBQ.veut;bqClasses(GBQ.veut);try{garBqAmbiance(GBQ.veut);}catch(e){}}bqVoile(null);},1400);} // filet : jamais de voile collé ni d'interface à moitié basculée (onglet caché, garage quitté en plein geste)
function bqClasses(on){document.documentElement.classList.toggle('bqIndus',on);if(gEl){gEl.classList.toggle('bqIndus',on);gEl.classList.remove('bqEntre');}garLibre._r=null;} // dès le geste : l'interface du garage s'efface
/* LA LUEUR DERRIÈRE LA CAISSE (v3) : un disque blanc tourné vers la caméra, posé DERRIÈRE la caisse (elle reste devant : il est caché par
   elle), qui grandit jusqu'à couvrir le garage ; une nappe blanche s'étale au sol depuis sous elle. Deux objets de la scène (hors de
   l'atelier : ils survivent au basculement), blancs au-delà de 1 (le bloom les fait rayonner). */
function garBqLueurBatit(){if(GBQ.halo)return;
  const cv=document.createElement('canvas');cv.width=cv.height=256;const x=cv.getContext('2d'),gr=x.createRadialGradient(128,128,0,128,128,128);
  gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.45,'rgba(255,255,255,1)');gr.addColorStop(.72,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,256,256);
  const t=new THREE.CanvasTexture(cv),m=function(){const mt=new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:0,depthWrite:false,fog:false});mt.color.setScalar(1.3);return mt;};
  GBQ.halo=new THREE.Mesh(new THREE.PlaneGeometry(1,1),m());GBQ.halo.visible=false;GBQ.halo.renderOrder=5;scene.add(GBQ.halo);
  GBQ.nappe=new THREE.Mesh(new THREE.PlaneGeometry(1,1),m());GBQ.nappe.rotation.x=-Math.PI/2;GBQ.nappe.visible=false;GBQ.nappe.renderOrder=4;scene.add(GBQ.nappe);}
function garBqGloire(dt,t9){const G9=GBQ.gloire;if(!G9)return;if(GBQ.gloireU&&GBQ.grp){const y0=GBQ.grp.position.y+(GBQ.socleH||0);GBQ.gloireU.uY0.value=y0+.15;GBQ.gloireU.uY1.value=y0+1.6;}
  const kg=GBQ.on?Math.min(1,Math.max(0,(GBQ.t-.95)/.75)):Math.max(0,(GBQ.gk||0)-dt*5);GBQ.gk=kg;G9.visible=kg>.01;if(!G9.visible)return;
  const v=GBQ._vg||(GBQ._vg=new THREE.Vector3()),d=GBQ._dg||(GBQ._dg=new THREE.Vector3());carGroup.getWorldPosition(v);v.y+=.5;
  d.copy(v).sub(camera.position);d.y=0;d.normalize();G9.position.copy(v).addScaledVector(d,3.6);G9.quaternion.copy(camera.quaternion);G9.rotateZ(t9*.045);
  const e=kg*kg*(3-2*kg),fl9=GBQ.gFlash||0,sc=(13-3.2*e)*(1+.22*fl9*fl9);G9.scale.set(sc,sc,1);G9.material.opacity=Math.min(1,e*.95+.25*fl9);}
function garBqLueur(ay){const g=GBQ.lueur||0;garBqLueurBatit();const vis=g>.002;GBQ.halo.visible=GBQ.nappe.visible=vis;if(!vis)return;
  const v=GBQ._vl||(GBQ._vl=new THREE.Vector3()),d=GBQ._dl||(GBQ._dl=new THREE.Vector3());carGroup.getWorldPosition(v);v.y+=.55;
  d.copy(v).sub(camera.position);d.y=0;d.normalize();GBQ.halo.position.copy(v).addScaledVector(d,2.8);GBQ.halo.quaternion.copy(camera.quaternion);
  const e=g*g,s=1.2+80*e;GBQ.halo.scale.set(s,s,1);GBQ.halo.material.opacity=Math.min(1,g*1.7);
  const sn=2.5+90*Math.pow(g,1.6);GBQ.nappe.position.set(v.x,ay+GAR.POD+.016,v.z);GBQ.nappe.scale.set(sn,sn,1);GBQ.nappe.material.opacity=Math.min(1,g*1.5);}
/* L'INTERFACE DE LA BOUTIQUE v3 (2026-10-12, Léo : « le petit nom de la voiture en plus petit, mieux placé ; d'abord la boutique des
   voitures que tout le monde peut acheter, avec les pièces, et à côté on peut sélectionner les offres ; l'orange n'est pas beau, trouve
   quelque chose qui se marie mieux avec le blanc ») : l'accent devient un BLEU ÉLECTRIQUE (#3d4bff) sur blanc et noir. En haut à gauche
   BOUTIQUE, et dessous, en petit, la caisse affichée (rareté · nom · ÉDITION LIMITÉE et son compte à rebours) ; l'argent à droite. En bas :
   deux onglets — VOITURES (en pièces, pour tout le monde : bqPieces) d'abord, OFFRES (les éditions limitées de la semaine, en €,
   introuvables en jeu : bqEphemeres) à côté — et la rangée de vignettes ; RETOUR et ACHETER (noir) sous le pouce. */
function bqFigHab(k){const o=bqCos(k),d=o.d,hx=function(c9){return '#'+(c9>>>0).toString(16).padStart(6,'0');};
  if(o.cat==='figure')return '<i class="bqFig">'+pxi('rotation')+'</i>';
  if(o.cat==='peinture')return peintCarte(d); /* (2026-11-05, le nuancier v3) la grande pastille vernie, la cible du défi et sa jauge (voir peintCarte) */
  if(o.cat==='trainee')return traineeCarte(d); /* (2026-11-05) la traînée EN MOUVEMENT sur une route de nuit (voir traineeCarte) */
  if(o.cat==='trainee'){const I9=illuTr(d);if(I9)return illuPx(I9,'bqTrIc');} // (2026-10-14) une traînée POP : son pictogramme — (2026-10-16, TRAÎNÉES) TOUTES les traînées, et EN COULEUR (celui de l'inventaire) : en noir sur la salle blanche, SAKURA, MATRICE et LA GRILLE se ressemblaient ; NITRO, MENTHE, ROSE et OR n'étaient qu'un dégradé
  if(o.cat==='trainee')return '<i class="bqRub" style="background:'+(d.rainbow?'linear-gradient(90deg,#ff3b3b,#ff9b1a,#ffe23a,#3bff6a,#3bb4ff,#9b5bff)':'linear-gradient(90deg,rgba(255,255,255,0),'+(d.rgb?'rgb('+d.rgb.map(function(v){return Math.round(Math.min(1,v/1.45)*255);}).join(',')+')':'#ff6a14')+' 45%,#fff)')+'"></i>';
  return pxi(d.ico||'aile');}
window.dbgBqCousin=function(v){SAVE.d.cousin=v?1:0;GBQ.rk='';return cousin();}; /* (banc) le code cousin, sans le taper */
window.dbgBqVide=function(v){GBQ.vide=!!v;GBQ.rk='';return !!GBQ.vide;}; /* (banc) simule « toutes les caisses sont à toi » */
function bqPieces(){if(GBQ.vide)return [];const L=[];for(let i=0;i<CARS.length;i++){const u=CAR_UNLOCK[i];if(carRetiree(i))continue;if(!cousin()&&bqA('v:'+i)&&!(GBQ.partant&&GBQ.partant[i]))continue; /* (2026-11-11, Sacha, bande vide) le code COUSIN rend « à toi » TOUTES les caisses en pièces (carUnlockedVrai) : sans cette garde, la bande n'avait plus une carte — avec le code, la boutique garde ses cartes « À TOI » */ /* (2026-11-11, Sacha : « que la voiture disparaisse du shop ») une caisse à toi quitte la boutique (elle est dans le garage) — sauf celle qui PART à l'instant (GBQ.partant) : sa carte reste le temps de l'animation */if(u&&u.p>0&&u.k!=='premium')L.push([i,0]);else if(u&&u.k==='mis')L.push([i,1]);} /* les caisses qui s'achètent en PIÈCES (0) et celles des missions (1) */
  /* (2026-10-20, Sacha : « dans le menu cars du garage c'est le bordel, plusieurs sections de la même rareté : toutes les voitures d'une même rareté dans la même section ») UN SEUL CLASSEMENT, le même
     que celui des intertitres (bqVoitRail) : RARETÉ (l'ordre de RARETES : COMMUNES, RARES, ÉPIQUES…), puis dans la famille ce qui s'achète (du moins cher au plus cher) AVANT les missions ; les secrètes
     (m2Secrete, pas encore à toi) en dernier. Plus de liste figée : une secrète qu'on gagne quittait la fin de la liste en gardant sa rareté et rouvrait une 2e section de la même famille. */
  const g9=function(i){return m2Secrete(i)?99:Math.max(0,RARETES.findIndex(function(x){return x.id===carRar(i);}));};
  return L.sort(function(a,b){return (g9(a[0])-g9(b[0]))||(a[1]-b[1])||(a[1]?0:CAR_UNLOCK[a[0]].p-CAR_UNLOCK[b[0]].p)||(a[0]-b[0]);}).map(function(e){return e[0];});}
/* (2026-10-18) l'INTERTITRE de chaque famille dans le rayon VOITURES (comme ceux des figures) : le logo de la rareté à sa couleur, son nom, le
   nombre de caisses ; les missions secrètes ont le leur. `n` = nombre de caisses de la famille dans la liste. */
function bqRarSec(r,n,a,sous){const cpt='<em><i>'+a+'</i>/'+n+'</em>'; /* (2026-11-05) sous : la ligne qui dit la famille (UNIES · 1 €) */ /* (2026-10-20) « ceux à toi / le total » de la famille */
  if(r==='secret')return '<div class="bqSec bqRarS" data-rar="secret" style="--rc:#ff3ec8"><span class="bqRl">'+pxi('verrou')+'</span><b>'+sansAcc(TR('MISSIONS SECRÈTES'))+'</b><s></s>'+cpt+'</div>';
  const ri=rarInfo(r);return '<div class="bqSec bqRarS" data-rar="'+r+'" style="--rc:'+ri.c+'"><span class="bqRl">'+pxi(RAR_LOGO[r]||'etoile')+'</span><b>'+sansAcc(TR(ri.n))+'</b>'+(sous?'<i class="bqSecSous">'+sous+'</i>':'')+'<s></s>'+cpt+'</div>';}
function bqVoitRail(L){const fam=function(k){const i=+k.slice(2);return m2Secrete(i)?'secret':carRar(i);},nb={},ok={};
  /* (2026-11-21, qa/coherence) LE COMPTE « à toi / total » : une caisse à toi QUITTE le rayon (bqPieces, 11/11) — compté sur la liste, il restait « 0/8 » avec cinq caisses de la
     famille au garage. Il se compte donc sur TOUTES les caisses du rayon, celles déjà à toi comprises (les mêmes règles que bqPieces). `?sans=coherence` = l'ancien compte. */
  if(COHERENCE){for(let i=0;i<CARS.length;i++){const u=CAR_UNLOCK[i];if(carRetiree(i)||!u||!((u.p>0&&u.k!=='premium')||u.k==='mis'))continue;const f=fam('v:'+i);nb[f]=(nb[f]|0)+1;if(bqA('v:'+i))ok[f]=(ok[f]|0)+1;}}
  else L.forEach(function(k){const f=fam(k);nb[f]=(nb[f]|0)+1;if(bqA(k))ok[f]=(ok[f]|0)+1;});
  return L.map(function(k,n){const f=fam(k);return (n&&fam(L[n-1])===f?'':bqRarSec(f,nb[f],ok[f]|0))+bqCarteHtml(k,n,false);});} /* (2026-10-16) LES MISSIONS v2 : après les caisses à pièces, celles des missions, puis les secrètes en silhouette */
/* LE RAYON DES PEINTURES (2026-11-05, le nuancier v3) : un intertitre par RARETÉ, comme les voitures — son logo, son nom, ce qu'elle est et son prix
   (UNIES · 1 €, DÉGRADÉS · 1 €, MOTIFS · 2 €, ANIMÉES · 3 €), le compte « à toi / total » ; D'ORIGINE ouvre les communes. */
const BQ_PEINT_SOUS={commun:'UNIES',rare:'DÉGRADÉS',epique:'MOTIFS',legendaire:'ANIMÉES'};
const BQ_TRAINEE_SOUS={commun:'RUBANS',rare:'PARTICULES',epique:'EFFETS',legendaire:'SPECTACLE'}; /* (2026-11-05) les traînées : ce qu'est la famille (leurs prix sont en $, différents d'une carte à l'autre) */
/* LES AILES EN VITRINE (2026-11-05, Sacha : « les photos boutique des ailes et des voitures, ça ne donne pas assez envie ») : rangées par RARETÉ (l'ordre de
   RARETES), puis du moins cher au plus cher, celles des missions en dernier ; un intertitre par famille, comme les voitures et les traînées. */
function bqAilesOrdre(){const rg=function(d){return Math.max(0,RARETES.findIndex(function(x){return x.id===cosmRar('aile',d);}));},px=function(d){return d.p||(d.mis2?1e12:0);};
  return COSM.aile.map(function(d,j){return j;}).sort(function(a,b){const A=COSM.aile[a],B=COSM.aile[b];return (rg(A)-rg(B))||(px(A)-px(B))||(a-b);});}
function bqHabRail(L,cat,SOUS){const fam=function(k){return cosmRar(cat,bqCos(k).d);},nb={},ok={};L.forEach(function(k){const f=fam(k);nb[f]=(nb[f]|0)+1;if(bqA(k))ok[f]=(ok[f]|0)+1;});
  return L.map(function(k,n){const f=fam(k);return (n&&fam(L[n-1])===f?'':bqRarSec(f,nb[f],ok[f]|0,SOUS&&SOUS[f]?sansAcc(TR(SOUS[f])):''))+bqCarteHtml(k,n,false);});}
function bqTraineeRail(L){if(typeof trPisteHtml==='function'&&/[?&]piste=1\b/.test(location.search))return trPisteHtml(L);try{if(typeof bqRayonRegarde==='function')bqRayonRegarde('trainee');}catch(e){} /* (2026-11-07, Sacha : « chaque type d'item doit avoir un système propre ») en entrant, les cartes en cube regardent aussi la traînée PORTÉE (bqRayonRegarde, comme les autres rayons) */ /* (2026-11-07, Léo : « les trails, mets tous les nouveaux, mais remets les effets d'avant, avec le cube : pour les trails c'était mieux ; fais seulement ça ») la PISTE de Sacha est éteinte pour les traînées : retour aux cartes en cube (la traînée animée sur sa route de nuit, traineeCarte), avec TOUTES les traînées de la liste ; `?piste=1` = la piste. Les autres rayons gardent leur système. */ /* (2026-11-07) LA PISTE : le rayon des traînées a son propre système (interface/boutique-trainee.js) */const fam=function(k){return cosmRar('trainee',bqCos(k).d);},nb={},ok={};L.forEach(function(k){const f=fam(k);nb[f]=(nb[f]|0)+1;if(bqA(k))ok[f]=(ok[f]|0)+1;});
  return L.map(function(k,n){const f=fam(k);return (n&&fam(L[n-1])===f?'':bqRarSec(f,nb[f],ok[f]|0,BQ_TRAINEE_SOUS[f]?sansAcc(TR(BQ_TRAINEE_SOUS[f])):''))+bqCarteHtml(k,n,false);});}
function bqPeintRail(L){if(typeof bqNuancierHtml==='function')return bqNuancierHtml(L); /* (2026-11-07) LE NUANCIER : le rayon des peintures a son propre système (interface/boutique-peinture.js) */try{peintDefisVerifie(false);}catch(e){} /* un défi rempli depuis la dernière visite : la peinture tombe en ouvrant le rayon (PEINTURE GAGNÉE) */const fam=function(k){return cosmRar('peinture',bqCos(k).d);},nb={},ok={};L.forEach(function(k){const f=fam(k);nb[f]=(nb[f]|0)+1;if(bqA(k))ok[f]=(ok[f]|0)+1;});
  return L.map(function(k,n){const f=fam(k),sous=BQ_PEINT_SOUS[f]?sansAcc(TR(BQ_PEINT_SOUS[f]))+' · '+prixGroupe(L.filter(function(k2){return fam(k2)===f;}),PEINT_EUR[f]):'';return (n&&fam(L[n-1])===f?'':bqRarSec(f,nb[f],ok[f]|0,sous))+bqCarteHtml(k,n,false);});}
/* LES REFLETS DANS LA SALLE BLANCHE (2026-11-05, Sacha : « les voitures buggent visuellement ») : les « reflets qui éclatent » de la finition studio (fstuHdr :
   le presque-blanc du cube de reflets ×4,5) font de belles bandes dans le garage sombre ; sur les petites facettes des caisses, dans la boutique blanche,
   ils tombaient en taches blanches au hasard — on aurait dit une texture cassée (photos des cartes comprises : elles se prennent boutique ouverte).
   Boutique ouverte, ils sont ramenés à BQ_HDR ; le garage les retrouve en entier. `?bqhdr=1` = avant. */
const BQ_HDR=+((/[?&]bqhdr=([\d.]+)/.exec(location.search)||[0,.15])[1]);
function bqPxT(v){return fmtSolde(v);} /* (clarté 15/10) les prix de la boutique de Léo au format GTA de GAMEPLAY (chiffres pleins, un seul « $ ») */
function bqPxLg(t){return String(t).replace(/<[^>]*>/g,'').length>9;} /* un prix long (≥ 1 000 000) passe un corps en dessous : il tient dans sa carte */
function bqPrixCaisse(i){const u=CAR_UNLOCK[i]||{};if(bqA('v:'+i))return {t:sansAcc(TR('À TOI')),c:'acq'};if(m2Secrete(i))return {t:sansAcc(TR('SECRÈTE')),c:'defi sec'}; /* (2026-11-07, finition) « MISSION SECRÈTE » débordait de la carte (114 px dans 101) ; la section le dit déjà */if(u.k==='premium')return {t:prixTxt(i,u.eur),c:'eur'};
  if(u.p)return {t:bqPxT(u.p),c:'pc'};return {t:sansAcc(TR('MISSION')),c:'defi'};}
/* L'INTERFACE v4 (2026-10-12, Léo : « l'argent à côté de BOUTIQUE, et la boutique peut encore prendre tout cet espace ; le bouton VOITURES
   laisse choisir entre les traînées… ; sur le côté gauche qui défile, ce sont les objets hebdomadaires ») :
   · en-tête : BOUTIQUE et, juste à côté, l'argent ; dessous en petit ce qu'on regarde ; couché, la boutique monte jusqu'en haut à droite ;
   · onglets : le 1er dit la CATÉGORIE (VOITURES · PEINTURES · AILES · TRAÎNÉES) — retouché, il ouvre le choix (#gBqPan .bqMenu) —, le 2e les OFFRES ;
   · la colonne de gauche, qui défile : CETTE SEMAINE — trois caisses et trois habillages tirés sur la semaine (bqSemaine). */
/* (2026-10-15, Sacha) ACHAT : à la place de l'onglet OFFRES — TOUTES les caisses payantes (bqAchat), plus seulement les quatre de la semaine */
const BQ_CATS=[['voiture','VOITURES','voiture'],['peinture','PEINTURES','pinceau'],['aile','AILES','aile'],['figure','FIGURES','rotation'],['achat','ACHAT','panier']] /* (2026-12-12, Sacha : « le caddie pour les voitures payantes à la fin, en dernier onglet ») */.filter(function(c){return ACHAT_EUR||c[0]!=='achat';}); /* (2026-11-05, Opus : D3) plus de rayon ACHAT (en €) */ // (2026-10-14) FIGURES : les tricks du double-tap nitro (figures.js)
/* LES FIGURES PAR DIRECTION (2026-10-15, Sacha : « dans la boutique classe toutes les figures selon ces deux catégories » · puis « mets aussi
   une catégorie vers l'ARRIÈRE ; une même figure doit avoir marqué à quelle direction elle peut aller ») : VERS L'AVANT (pouce en avant), VERS
   L'ARRIÈRE (pouce en arrière), SUR LES CÔTÉS (pouce à gauche ou à droite : elle part de ce côté). Une figure à deux sens (rodéo, tire-bouchon,
   cosmique) a sa carte dans CHACUNE de ses sections : la carte porte sa direction (`data-dir`), ÉQUIPER la met dans CET emplacement (bqFigDir).
   Dans chaque section, l'ordre du catalogue (du moins cher au plus cher). Un intertitre `.bqSec` (bqFigSec) ouvre chaque section : ce n'est
   pas une carte — ni clic, ni compte (le compte de l'onglet reste celui des figures, une fois chacune : bqListe). */
function bqFigSec(c){const F=FIG_FAM[c];return '<div class="bqSec" data-fam="'+c+'" style="--dc:'+FIG_DC[c]+'">'+pxi(F[2])+'<b>'+sansAcc(TR(F[0]))+'</b><em>'+sansAcc(TR(F[1]))+'</em></div>';}
function bqFigRail(){const R=[];if(!window.FIG)return R;fsListe(FIG.liste.map(function(f){return f.id;}),'bq').forEach(function(id){R.push({k:'figure:'+id,c:fsAuto(id)});});return R;} /* (2026-11-05, le sélecteur : figures-selecteur.js) UNE carte par figure, filtrée et triée — plus d'intertitre par direction ni de carte en double ; c : le geste où elle ira */
function bqFigDir(id){const P=figPeut(id);return GBQ.figDir!=null&&P.indexOf(GBQ.figDir)>=0?GBQ.figDir:fsAuto(id);} // la direction de la carte touchée (sinon la 1re de la figure)
function bqFigAutres(id,dir){return figPeut(id).filter(function(x){return x!==dir;});} // (2026-10-31, clarté boutique) les AUTRES emplacements où cette même figure joue aussi (le badge « aussi » d'une carte à deux sens)
/* LES TROIS FIGURES ÉQUIPÉES, EN HAUT DU RAYON FIGURES (2026-10-16, Sacha : « dans la boutique, quand on arrive dans les figures, le truc des
   hexagones que tu avais mis dans l'inventaire, faut que tu le remettes, version adaptée, dans la boutique » · « tout en haut, tu remets les
   hexagones comme tu avais mis, mais en blanc ») — le sélecteur de l'inventaire (#gFigSel, voir gFigSelMaj : l'éclair du NITRO et « ×2 », puis
   les trois cases hexagonales ↑ avant · ↓ arrière · ◄► côté, la figure équipée qui tourne dedans, son nom dessous) redessiné pour la salle
   blanche : #bqFigSel, en haut du panneau, AU-DESSUS de la grille — il ne défile pas avec elle, on voit ce qu'on porte en feuilletant (son
   dessin : <style id="bqFigHex">). Toucher une case = toucher la carte de SA figure dans SA direction (essayée sur le plateau, le bouton dit
   ÉQUIPÉE) et l'amener en vue ; une case VIDE amène l'intertitre de sa direction. ÉQUIPER une figure (bqAction) fait flasher la case qui la
   reçoit ; la case de la figure qu'on regarde prend l'anneau d'encre, comme la carte choisie. */
/* (2026-11-07, Sacha : « le système de figure est horrible, reviens à la version précédente avec les hexagones » · « remets l'ancien, il était bien ») LA PELLICULE (boutique-figure.js) EST COUPÉE : le rayon FIGURES redevient celui de la v1268 — les trois hexagones en haut (#bqFigSel, l'éclair ×2), les pastilles, puis la grille des cartes. `?pellicule=1` = la pellicule. */
const BQ_PELLICULE=/[?&]pellicule=1\b/.test(location.search);
/* (2026-11-07, Sacha : « oui, essaie » — la liste n'avait que 320 px de haut debout, la colonne des six rayons prenait toute la moitié haute à
   gauche) LES RAYONS EN BANDEAU, DEBOUT : une rangée de six touches sous BOUTIQUE (l'icône seule, le rayon ouvert avec son nom) ; la caisse se
   recentre sur toute la largeur (garLibre lit GBQ.zone) et la liste prend la place libérée. Couché : la colonne, inchangée. `?rayons=colonne` = la colonne debout aussi. */
const BQ_BANDEAU=!/[?&]rayons=colonne\b/.test(location.search);
/* ===== LA BOUTIQUE EN VERSION A, POUR IPHONE (2026-11-10, Sacha : « objectif visibilité et ergonomie pour iPhone », « j'aime bien la A ») =====
   La caisse (le plateau de Léo, ses bras robot) devient l'écran : la liste se range en BANDE (debout) ou en colonne étroite (couché) et rend sa place à la scène,
   des flèches du plateau passent d'un objet à l'autre. Conçue pour l'iPhone, elle sert tous les formats (Sacha : « je la veux sur vercel ») ;
   `?bqa=0` rend l'ancienne mise en page. Rien d'autre ne change : plateau, bras, achat, vitre brisée, conditions. */
const BQ_A_P=/[?&]bqa=([01])\b/.exec(location.search);
function bqaPalette(){return bqaVeut(VP.w,VP.h)&&(BQ_BANDEAU||VP.w>VP.h*1.2);} /* (2026-11-11, Sacha : « dans l'onglet peinture mets juste une palette classique, pas de voiture ») en version A le rayon peintures est une PALETTE de pastilles de couleur : aucune photo de caisse à fabriquer (83 en moins) */
function bqaVeut(W,H){return BQ_A_P?BQ_A_P[1]==='1':true;} /* (2026-11-10, Sacha : « je la veux sur vercel ») la version A est celle de TOUS les formats, iPhone, tablette et ordinateur ; seul `?bqa=0` rend l'ancienne */
const BQA_K=(function(){const d=[.4,.48,.1,.3,.38,.36,.72,-.06,-.06],m=/[?&]bqk=([-\d.,]+)/.exec(location.search);if(m)m[1].split(',').forEach(function(x,i){if(x!==''&&isFinite(+x))d[i]=+x;});return d;})(); /* (2026-11-11) LE CADRAGE DE LA VERSION A : de combien la caisse grossit (debout, couché, puis avec des ailes debout, couché) et où son centre se pose dans la scène (debout, couché ; 0 = en haut), la part de ce grossissement au rayon FIGURES (la caisse y est posée de profil, sa plus grande largeur), enfin le grossissement couché sur un GRAND écran (la grille : sans ailes, avec) — lus par garage-rendu.js et garLibre ; `?bqk=` les règle à chaud au banc */
const BQA_DOCK=100; /* les trois emplacements des figures, tassés sur une ligne (56 px) + 6 px d'air */
function bqaBande(H){return Math.round(Math.max(136,Math.min(164,H*.176)));} /* (2026-11-11, Sacha : « redimensionne bien tout ») LA BANDE EST UN SÉLECTEUR, PAS UNE VITRINE : la vitrine, c'est la scène. Elle tombe de 27 % à 17,6 % de la hauteur (150 px sur un iPhone 15) : les cartes rapetissent, on en voit plus d'une à la fois, et la caisse gagne ce que la bande rend */
function bqaHaut(cat,H){return bqaBande(H)+(cat==='figure'?(H<700?BQA_DOCK-26:BQA_DOCK):0);} /* petit écran : sans la ligne du geste (26 px) */ /* la bande, par rayon : les figures y ajoutent leur rangée d'emplacements */
Object.assign(I18N,{'PRÉCÉDENT':'PREVIOUS','SUIVANT':'NEXT'});
function bqaCentre(rail,el){if(!rail||!el)return;const r=rail.getBoundingClientRect(),b=el.getBoundingClientRect();let dx=0,dy=0;
  if(rail.scrollWidth>rail.clientWidth+2)dx=rail.querySelector('.bqK.vo')?b.left-(r.left+38):(b.left+b.width/2)-(r.left+r.width/2);if(getComputedStyle(rail).overflowY==='hidden')dy=-rail.scrollTop;else if(rail.scrollHeight>rail.clientHeight+2)dy=(b.top+b.height/2)-(r.top+r.height/2); /* (2026-11-13, boutique perfectionnée) une BANDE (défile de côté, overflow-y caché) ne se recentre jamais en hauteur : la carte ÉQUIPÉE d'une aile a 8 px de plus que les autres, la bande descendait de 6 px et rognait le haut de toutes les cartes (iPhone SE : aucune carte entière) ; si elle a bougé, elle revient à 0 */
  if(Math.abs(dx)>2||Math.abs(dy)>2)rail.scrollBy({left:dx,top:dy,behavior:(REDUCED_MOTION||Math.abs(dx)>r.width*3)?'auto':'smooth'});} /* un saut de plus de trois écrans (la flèche qui repart du bout) se pose d'un coup : pas de défilé de quarante cartes */
function bqaPas(d){const pan=document.getElementById('gBqPan'),rail=pan&&pan.querySelector('.bqRail');if(!rail||!GBQ.on)return; /* la flèche suit l'ordre AFFICHÉ de la liste */
  const bande=pan.classList.contains('bqaB'),L=[].slice.call(rail.querySelectorAll('.bqK,.bcK,.pN')).filter(function(e){return e.hasAttribute('data-k')&&e.getBoundingClientRect().width>0;}).map(function(e){const b=e.getBoundingClientRect();return {e:e,x:Math.round(b.left/6),y:Math.round(b.top/6)};}).sort(function(a,b){return bande?(a.x-b.x||a.y-b.y):(a.y-b.y||a.x-b.x);}).map(function(o){return o.e;});if(L.length<2)return; /* (2026-11-11, Sacha : « les flèches reviennent en arrière une fois sur deux ») l'ordre VU, pas l'ordre du DOM : la palette à deux rangs se lit colonne par colonne (haut puis bas, puis la colonne suivante) ; la grille, rangée par rangée */
  const cur=bqCourant();let i=-1;for(let j=0;j<L.length;j++){if(L[j].getAttribute('data-k')===cur&&(!L[j].hasAttribute('data-dir')||GBQ.figDir==null||+L[j].getAttribute('data-dir')===GBQ.figDir)){i=j;break;}}
  let ti=i<0?(d>0?0:L.length-1):(i+d+L.length)%L.length;if(i<0&&GBQ.apresIdx!=null){const x=GBQ.apresIdx;GBQ.apresIdx=null;ti=d>0?x%L.length:(x-1+L.length)%L.length;} /* la caisse qu'on vient d'acheter a quitté la liste : ▶ prend celle qui a pris sa place, ◀ celle d'avant */
  const t=L[ti];GSON9=false;pan.classList.remove('menu');{const dd=t.getAttribute('data-dir');GBQ.figDir=dd!=null?+dd:null;}
  GBQ.muetGeste=1;try{bqEssaie(t.getAttribute('data-k'));}finally{GBQ.muetGeste=0;}hap(8);{const n9=performance.now();if(n9-(bqaPas._t||0)>70){bqaPas._t=n9;uiClic(d>0?'suivant':'precedent');}} /* (2026-11-11, mesuré) LA FLÈCHE A UN SEUL SON, TOUJOURS LE MÊME : ui.fleche dans le sens du geste (grave en arrière, aigu en avant, comme ◀ ▶ du garage). Avant, selon que le bras était libre ou non, on entendait la feuille seule, ou la feuille ET la flèche à 10 ms d'écart : le temps du pas, la feuille du geste se tait (`GBQ.muetGeste`, lu par bqGeste et bqOutil). Les bruits du monde restent (la bascule du bras, la figure). Une touche tenue ne mitraille pas : 70 ms au moins entre deux */bqaCentre(rail,t);}
function bqaTeinte(){const rail=document.querySelector('#gBqPan .bqRail'),ui=document.getElementById('gBq');if(!rail||!ui||!document.documentElement.classList.contains('bqA'))return;
  const rb=rail.getBoundingClientRect(),L=rail.querySelectorAll('.bqK,.bcK,.pN');let c='';
  for(let i=0;i<L.length;i++){const b=L[i].getBoundingClientRect();if(b.width>0&&b.right>rb.left+24&&b.bottom>rb.top+24){c=L[i].style.getPropertyValue('--rc');break;}}
  c=String(c).trim();if(c&&bqaTeinte._c!==c){bqaTeinte._c=c;ui.style.setProperty('--bqaRar',c);}} /* (2026-11-11, Sacha : « quand la barre passe, toute la zone de fond prend la couleur de la rareté ») la rareté de la première carte en vue colore le fond (--bqaRar, voir boutique-a-iphone.css) ; lue à chaque défilement, une fois par image */
/* LE CRAN DE COFFRE-FORT (2026-11-11, Sacha : « quand on défile les voitures avec le doigt ça doit faire une vibration comme un truc de coffre-fort un peu ») la bande tourne comme la molette d'un coffre : chaque carte qui passe au repère (le bord gauche de la bande) fait un TIC léger sous le doigt (Taptic LÉGER), et quand la bande se pose, un CLAC un cran plus fort — le cadran qui verrouille. Seulement quand c'est un geste qui défile (doigt, molette, glisser à la souris) : les flèches, le recentrage et l'ouverture du rayon restent muets (la flèche a son vibreur). Au plus un tic toutes les 34 ms : un lancer rapide roule comme un cliquet sans devenir un bourdonnement. */
/* LA BANDE À CRANS (2026-11-13, Sacha : « le défilement est pas agréable, je veux un système où ça lock un peu une voiture et chaque voiture qui défile ça fait une mini
   vibration », « mets-toi en mode designer, fais un truc parfait ») — une carte = UN cran, qu'on sent, qu'on entend et qu'on voit :
   · la carte qui passe au repère (le point où la bande se pose) se SOULÈVE (.bqaVise), le Taptic tique (l'app) et le tic `ui.cran` sonne — un par carte (avant : un tic
     tous les 64 px, sans rapport avec les cartes ; Safari sur iPhone n'a AUCUNE vibration, le son et la boîte qui se soulève y font le cran) ;
   · pendant qu'elle roule (.bqaRoule), la carte choisie redescend et son trait se replie : rien ne dit « choisie » tant que la bande n'est pas posée ;
   · la bande posée : le CLAC — la boîte verrouillée s'enfonce et revient (.bqaClac, sur le compositeur), le trait se redessine dessous, le Taptic frappe plus fort ;
   · puis, AVANT l'échange sur le plateau, les boîtes en vue encore vides sont photographiées (photoRafale, ~150 ms, la bande est immobile) : MESURÉ, entre deux
     gestes la file des photos était toujours bloquée (le défilement, puis l'échange GAR.sw de 1,06 s) — on défilait 24 s sans une photo. */
const BQA_RAFALE_MS=150;
function bqaVise(e){if(bqaCran._e===e)return;if(bqaCran._e)bqaCran._e.classList.remove('bqaVise');bqaCran._e=e||null;if(e)e.classList.add('bqaVise');}
/* LA BANDE EST-ELLE POSÉE ? (2026-11-13, MESURÉ au banc à CPU ×4 : une image toutes les 100 à 200 ms laissait passer 170 ms sans `scroll` EN PLEIN GLISSÉ de l'aimant —
   la bande « se verrouillait » en route et choisissait la caisse qui passait). Le clac attend que la bande repose sur une carte (son bord au repère, à 2,5 px près) ou
   sur un bout ; au plus 1,5 s après le dernier défilement vu. Les caisses seulement : les autres rayons gardent leur délai. Mesuré EN DIRECT : les repères pris au début
   du geste (rl._ofs) se décalent de 4 à 18 px en route (la barre de rareté se replie), ils ne disent pas où la bande s'est posée. */
function bqaAttend(rl,car,n){if(!car||!rl.isConnected||performance.now()-n>1500)return false;const sl=rl.scrollLeft;
  if(sl<=3||sl>=rl.scrollWidth-rl.clientWidth-3)return false;const r0=rl.getBoundingClientRect().left+38,L=rl.querySelectorAll('.bqK');
  for(let i=0;i<L.length;i++){const b=L[i].getBoundingClientRect();if(b.width>0&&Math.abs(b.left-r0)<2.5)return false;}return true;}
/* LA CARTE POSÉE (.bqaPose) est montrée choisie dès le clac ; la bande « roule » (l'ancienne choisie reste éteinte) jusqu'à ce que le jeu la choisisse vraiment —
   l'échange du plateau change la caisse à mi-course (~0,35 s) : sans ça, l'ancienne carte se resoulevait et reprenait son trait le temps de l'échange. 1,6 s au plus ;
   un nouveau geste reprend la main. */
function bqaPoseFin(rl,kc,attend){const t0=performance.now(),f=function(){if(bqaCran._k!=null)return;
  if(attend&&kc&&kc.isConnected&&!kc.classList.contains('sel')&&GBQ.on&&performance.now()-t0<1600){requestAnimationFrame(f);return;}
  rl.classList.remove('bqaRoule');if(kc)kc.classList.remove('bqaPose');};f();}
function bqaClac(e){if(!e||!e.isConnected)return;{const rl9=e.closest('.bqRail');if(rl9){rl9.classList.add('bqaFige');clearTimeout(rl9._fige);rl9._fige=setTimeout(function(){rl9.classList.remove('bqaFige');},400);}} /* (2026-11-13) l'aimant du navigateur suit la carte qui CLAQUE (elle grossit de 7 %) : la bande tremblait de 5 px — il se tait le temps du clac */e.classList.remove('bqaClac');void e.offsetWidth;e.classList.add('bqaClac');clearTimeout(e._clac);e._clac=setTimeout(function(){e.classList.remove('bqaClac');},360);}
/* ===== LE VERROU RAPIDE (2026-11-13, Sacha : « quand on arrête de défiler, il faut que ça se bloque plus rapidement et plus efficacement et de manière plus visible
   sur la voiture sélectionnée ») — les CAISSES ne passent plus par l'aimant du navigateur : sur iPhone, l'élan puis l'aimant natif mettaient 0,5 à 1 s à se poser, et le
   clac attendait encore 170 ms de calme. Désormais le doigt tire la bande (touch-action:pan-y, CSS) et, AU LÂCHER, on choisit la caisse tout de suite : la vitesse du
   doigt projetée sur BQA_V.proj ms (un lancer franc passe au moins une caisse) ; elle prend son cadre aussitôt (.bqaCible) et la bande y glisse sur un ressort court
   (BQA_V.w, ~0,2 s, sans rebond ; à BQA_V.fin px près il se pose) ; posée, le clac part sans attendre (rl._vite, voir bqaCran). Un nouveau toucher reprend la bande là où elle est. ===== */
const BQA_V={proj:190,w:38,lance:.22,fin:1.2};
const BQ_ARRET=!/[?&]sans=[^&]*arret/.test(location.search);
function bqaAimOk(rl){const pan=rl&&rl.closest('#gBqPan');return !!pan&&pan.classList.contains('bqaB')&&!pan.classList.contains('bqFigPel')&&document.documentElement.classList.contains('bqA')&&!!rl.querySelector('.bqK.vo');}
function bqaCible(rl,e){const p=rl._cib;if(p===e)return;if(p&&p.isConnected)p.classList.remove('bqaCible');rl._cib=e||null;if(e)e.classList.add('bqaCible');}
function bqaGlisseStop(rl){if(rl._gl){rl._gl=null;rl.classList.remove('bqaTire');}}
/* (2026-11-15, boutique iOS — audit des gestes) LA BANDE REMISE À ZÉRO : une glisse lancée puis un autre rayon touché (ou RETOUR) dans les ~0,2 s — la boucle de glisse
   continuait d'écrire scrollLeft sur la bande refaite (le rayon s'ouvrait défilé au hasard), puis le verrou en attente claquait (gros coup de vibration) dans le nouveau rayon
   ou au garage. Au changement de rayon et à la sortie : glisse arrêtée, verrou et visée annulés, classes de roulement retirées. */
function bqaRaz(rl){if(!rl)return;bqaGlisseStop(rl);clearTimeout(bqaCran._s);bqaCran._k=null;bqaCran._d=0;rl._ofs=null;rl._vite=0;rl._g=-1e9;try{bqaCible(rl,null);bqaVise(null);}catch(e){}rl.classList.remove('bqaRoule','bqaTire','bqaMol');}
function bqaVerrou(rl,v){const o0=rl.offsetLeft+rl.clientLeft+38,mx=Math.max(0,rl.scrollWidth-rl.clientWidth),sl=rl.scrollLeft,O=[];
  rl.querySelectorAll('.bqK.vo').forEach(function(e){if(e.offsetWidth>0)O.push({e:e,s:Math.max(0,Math.min(mx,e.offsetLeft-o0))});}); /* la place de MISE EN PAGE (offsetLeft, sans les transformations : c'est celle de l'aimant du navigateur — une carte qui claque ou se soulève décalait de 4 px la mesure à l'écran) */
  if(!O.length){rl.classList.remove('bqaTire');return;}
  const pr=sl+v*BQA_V.proj;let i0=0,ip=0;for(let i=1;i<O.length;i++){if(Math.abs(O[i].s-sl)<Math.abs(O[i0].s-sl))i0=i;if(Math.abs(O[i].s-pr)<Math.abs(O[ip].s-pr))ip=i;}
  if(ip===i0&&Math.abs(v)>BQA_V.lance){const j=i0+(v>0?1:-1);if(j>=0&&j<O.length&&O[j].s!==O[i0].s)ip=j;} /* un lancer franc qui retomberait sur la même caisse passe à la suivante */
  const C=O[ip];bqaCible(rl,C.e);bqaGlisse(rl,C.s,v,function(){rl._vite=1;rl._g=performance.now();bqaCran(rl);});}
function bqaGlisse(rl,tg,v0,fin){bqaGlisseStop(rl);rl.classList.add('bqaTire');const G={tg:tg,x:rl.scrollLeft,v:v0*1000,t:performance.now()};rl._gl=G;
  const f=function(){if(rl._gl!==G)return;const n=performance.now(),dt=Math.min(.05,(n-G.t)/1000),w=BQA_V.w,N=Math.max(1,Math.ceil(dt/.004)),h=dt/N,a0=G.tg-G.x;G.t=n;
    for(let i=0;i<N;i++){G.v+=(w*w*(G.tg-G.x)-2*w*G.v)*h;G.x+=G.v*h;}
    if(REDUCED_MOTION||(G.tg-G.x)*a0<0||(Math.abs(G.tg-G.x)<BQA_V.fin&&Math.abs(G.v)<90))G.x=G.tg; /* jamais au-delà de la caisse : pas de rebond */
    rl._g=n;rl.scrollLeft=G.x;if(G.x===G.tg){rl._gl=null;rl.classList.remove('bqaTire');if(fin)fin();return;}requestAnimationFrame(f);};
  if(Math.abs(tg-G.x)<.5){rl._gl=null;rl.scrollLeft=tg;rl.classList.remove('bqaTire');if(fin)fin();return;}requestAnimationFrame(f);}
function bqaCran(rl){const n=performance.now();
  if(!(n-(rl._g||-1e9)<1200||bqaCran._k!=null||rl.classList.contains('bqaTire'))||n-(bqaPas._t||-1e9)<700||!rl.closest('.bqaB')){bqaCran._k=null;rl._ofs=null;return;} /* (2026-11-13) un geste commencé suit la bande jusqu'à ce qu'elle se pose (_k, remis à zéro par le clac) : un grand lancer roule plus de 1,2 s après le dernier toucher, il se verrouillait en plein élan */
  const car=GBQ.cat==='voiture'||GBQ.cat==='achat'; /* (2026-11-11, Sacha : « ça se verrouille avec une vibration une fois une voiture sélectionnée ») les caisses se verrouillent AU CENTRE de la bande (aimant, voir le CSS) : la carte qui s'y pose est SÉLECTIONNÉE — le plateau la montre — avec le clac */
  if(!rl._ofs){const rb=rl.getBoundingClientRect(),O=[];rl.querySelectorAll('.bqK,.bcK,.pN').forEach(function(e){const b=e.getBoundingClientRect();if(b.width>0)O.push({x:b.left-rb.left+rl.scrollLeft,e:e});});rl._ofs=O;} /* les repères : pris une fois par geste */
  let ref=rl.scrollLeft+(car?38:16);const O=rl._ofs;if(car&&O.length){if(rl.scrollLeft<=3)ref=O[0].x;else if(rl.scrollLeft>=rl.scrollWidth-rl.clientWidth-3)ref=O[O.length-1].x;} /* (2026-11-12) plus de trou en tête : la bande au bout, c'est la carte du bout qui est visée */let best=1e9,key=null,vise=null;for(let i=0;i<O.length;i++){const d=Math.abs(O[i].x-ref);if(d<best){best=d;key=Math.round(O[i].x/6);vise=O[i].e;}}
  rl.classList.add('bqaRoule');
  if(bqaCran._k==null){bqaCran._k=key;bqaVise(vise);rl.querySelectorAll('.bqaPose').forEach(function(e){e.classList.remove('bqaPose');});}
  else if(key!==bqaCran._k){bqaCran._k=key;bqaCran._d=1;bqaVise(vise);if(n-(bqaCran._t||0)>34){bqaCran._t=n;try{hap(18);}catch(e){}/* (2026-11-13, Sacha : « un peu plus de vibration quand on défile ») le tic d'une carte : MOYEN (hap(18)), il était LÉGER (hap(9), à peine senti sur iPhone) */try{if(uiDetOk()&&n-(bqaCran._ts||0)>45){bqaCran._ts=n;sfx('ui.cran',{vol:0});}}catch(e){}}}
  clearTimeout(bqaCran._s);const vite9=rl._vite;bqaCran._s=setTimeout(function lk(){if(bqaAttend(rl,car,n)){bqaCran._s=setTimeout(lk,40);return;}bqaCible(rl,null);if(rl._vite){rl._vite=0;rl._g=-1e9;} /* le verrou rapide est posé : le dernier défilement, qui arrive une image plus tard, ne relance pas un second clac */const vu9=bqaCran._e;bqaVise(null);let rou9=true; /* rou9 : la bande cesse de « rouler » tout de suite — sauf quand la caisse change : alors avec le nouveau choix (pas d'image où l'ancienne carte choisie se resoulève) */
    if(bqaCran._d){bqaCran._d=0;try{hap([44,40,16]);}catch(e){}/* (2026-11-13, Sacha : « le lock doit être plus fort ») le verrou : un coup LOURD, puis son petit écho MOYEN 84 ms après (le cran d'un coffre-fort : clac-tic) — il était MOYEN, à égalité avec le tic de défilement */
      if(car&&GBQ.on&&GBQ.panOn){const rb=rl.getBoundingClientRect(),cx=rb.left+38,L9=[];let bd=1e9,bk=null;rl.querySelectorAll('.bqK').forEach(function(e){const b=e.getBoundingClientRect();if(b.width<=0)return;L9.push(e);const d=Math.abs(b.left-cx);if(d<bd){bd=d;bk=e;}}); /* (2026-11-14, qualité boutique, INT-AUDIT 7) UN seul balayage des cartes (il y en avait deux, 2 × 42 mesures au verrou) */{if(L9.length){if(rl.scrollLeft<=3)bk=L9[0];else if(rl.scrollLeft>=rl.scrollWidth-rl.clientWidth-3)bk=L9[L9.length-1];}} /* (2026-11-12) la bande au bout : la carte du bout */
        const kc9=bk||vu9;bqaClac(kc9);if(kc9)kc9.classList.add('bqaPose');rou9=false;
        const k9=bk&&bk.getAttribute('data-k')!==bqCourantVise()?bk.getAttribute('data-k'):null; /* (2026-11-15) comparée à la caisse EN ROUTE (bascule en cours), voir LE BOUTON ATTEND LA CAISSE CHOISIE */
        /* le clac part d'abord (une image), puis les boîtes vides en vue se photographient, puis la caisse change sur le plateau */
        requestAnimationFrame(function(){setTimeout(function(){try{if(!GBQ.on||!GBQ.panOn||!rl.isConnected)return;
          try{if(!k9&&!GAR.sw&&!GAR.go&&!(GFIG.D>0&&performance.now()-GFIG.vu<700)&&rl.querySelector('.bqK.vo:not(.vt)'))photoRafale(BQA_RAFALE_MS);}catch(e){} /* (2026-11-15, boutique iOS — audit des photos) !k9 : la caisse CHANGE — la rafale passait avant l'échange du plateau (une photo entière, puis la caisse d'avant rebâtie pour rien : 380 à 720 ms à puce ×4 avant que la caisse choisie n'arrive) ; ces boîtes se photographient après l'échange (la file attend la fin de GAR.sw) */
          if(k9&&k9!==bqCourantVise()){const pan=document.getElementById('gBqPan');GSON9=false;if(pan)pan.classList.remove('menu');GBQ.muetGeste=1;try{bqEssaie(k9);}finally{GBQ.muetGeste=0;}}}finally{bqaPoseFin(rl,kc9,!!k9);}},0);});}
      else bqaClac(vu9);}
    if(rou9)rl.classList.remove('bqaRoule');
    bqaCran._k=null;rl._ofs=null;},vite9?0:170);} /* (2026-11-13) vite9 : la bande arrive d'un glissé du VERROU RAPIDE, posée pile sur sa caisse — le clac part tout de suite */
/* LE MODE FOCUS (2026-11-11, Sacha : « le sélectionneur à droite est plus grand et dépasse du milieu de l'écran, mais dès qu'on touche la voiture il se rapetisse et on zoome sur la voiture ») couché : TENIR la caisse (le plateau, pour la tourner) resserre la colonne de droite et approche la caisse ; lâchée, tout revient. Toucher la colonne pendant le focus le referme ; le toucher qui le referme ne choisit rien. */
function bqaFocusOk(){return document.documentElement.classList.contains('bqA')&&VP.w>VP.h*1.2;}
function bqaFocus(on){on=!!on;if(on&&!bqaFocusOk())return;if(!!GBQ.focus===on)return;if(on)bqaFocusMesure();GBQ.focus=on?1:0;GBQ._fT=performance.now();document.documentElement.classList.toggle('bqFocus',on);try{hap(on?8:6);}catch(e){}
  if(!bqaFocus._i){bqaFocus._i=1;
    document.addEventListener('pointerdown',function(e){if(!GBQ.focus)return;const t=e.target;if(t&&t.closest&&t.closest('#gBqPan,#gBqCats')){bqaFocus(false);GBQ._noClk=performance.now()+420;}},true);
    document.addEventListener('click',function(e){if(performance.now()<(GBQ._noClk||0)){const t=e.target;if(t&&t.closest&&t.closest('#gBqPan,#gBqCats')){e.stopPropagation();e.preventDefault();}}},true);}}
/* (2026-11-12) PILOTÉ IMAGE PAR IMAGE par des ressorts à amortissement critique (partent sans à-coup, se posent sans rebond, repartent de là où ils sont si on relâche ou reprend en cours de route) ; (2e passe, « c'est horrible ») PAS D'ÉCRASEMENT : jamais de scaleX, la colonne RÉTRÉCIT POUR DE VRAI (largeur + marge gauche, le bord droit ne bouge pas, le même retrait en px pour tous) ; ses boîtes sont mesurées AU REPOS et plus rien ne les relit pendant le mouvement (voir LA PLACE). */
/* ===== LE FOCUS, 3e PASSE (2026-11-13, Sacha : « les petits boutons en haut pour choisir la catégorie ne doivent pas se compresser, c'est les autres boutons qui se compressent » · « quand on maintient appuyé la voiture, le menu doit partir vite et la voiture doit venir au centre vite » · « quand elle revient à sa place et que le menu revient, il faut que ça soit beaucoup plus smooth et beaucoup mieux organisé » · « optimise la boutique ») =====
   · LES RAYONS NE BOUGENT PLUS : seuls la bande, ◀ et la barre du bas (ÉQUIPER, RETOUR | JOUER) se resserrent.
   · LA CAISSE NE PASSE PLUS PAR LE CADRAGE DE L'ATELIER. MESURÉ au banc (844 × 390) : le focus élargissait la place libre et le grossissement,
     et c'étaient les ressorts du cadrage (recul ~1,1 s, glissé ~1 s) qui couraient après — la caisse finissait d'arriver 1,5 s après le menu, et
     grossissait ENCORE quand le menu revenait (puis dérivait jusqu'à 1,5 s après le lâcher). Désormais le cadrage reste celui du repos et le focus
     est un MOUVEMENT D'OBJECTIF posé par-dessus (bqaFocusCam : un zoom S et un glissement vers le milieu de la place que la colonne rend,
     appliqués à la projection juste après garCadre) : il suit le ressort à l'image près et revient pile à l'image du repos. Plus rien ne se
     recalcule pendant le mouvement (garLibre n'est plus relu à chaque image).
   · LA CHORÉGRAPHIE : à l'appui, le menu part d'abord (ressort raide : la moitié du chemin en 80 ms) et la caisse le suit ; au lâcher, la caisse
     rentre la première, en douceur, puis la bande, puis la barre du bas (BQA_FD) — rien ne se croise, chaque élément freine avant de repartir. */
const BQA_FS=.76,BQA_FMIN=330,BQA_FW={va:{col:21,cam:15},vient:{col:12,cam:10}},BQA_FD=[45,95],BQA_FZ=[1.12,1.45]; /* la colonne garde 76 % de sa largeur, jamais moins de 330 px (ÉQUIPER / JOUER y tiennent, « IL TE MANQUE € 30 000 » et « TOUCHE UNE FIGURE » compris) ; les raideurs (va = à l'appui, vient = au lâcher ; col = la colonne, cam = la caisse) ; au lâcher, le retard de la bande et de la barre du bas (ms) ; le zoom de la caisse, borné */
function bqaFocusEls(){return ['gBqPan','gBottom','gBqPv'].map(function(i){return document.getElementById(i);}).filter(Boolean);} /* PAS #gBqCats (2026-11-13) */
function bqaFocusMesure(){if(GBQ._fm)return; /* déjà en mouvement (on reprend pendant le retour) : les boîtes au repos sont celles d'avant */
  const L=[];let wc=0,wb=0;bqaFocusEls().forEach(function(e){const b=e.getBoundingClientRect();if(b.width<=0)return;const st=e.style,id=e.id;
    L.push({e:e,w:b.width,g:id==='gBqPan'?0:1 /* ◀ est sur la rangée d'ÉQUIPER : il va avec la barre du bas */,pv:id==='gBqPv',k:0,v:0,dp:0,m0:parseFloat(getComputedStyle(e).marginLeft)||0,mL:st.marginLeft,wd:st.getPropertyValue('width'),wp:st.getPropertyPriority('width'),bs:st.boxSizing});
    if(id==='gBottom')wb=b.width;if(id==='gBqPan')wc=b.width;});
  const minB=document.documentElement.classList.contains('bqaCs')?BQA_FMIN:340 /* grand écran : RETOUR garde son mot, la barre du bas a besoin de 340 px pour que JOUER tienne */;let d=wc?Math.max(0,Math.min(wc*(1-BQA_FS),wc-BQA_FMIN,(wb||wc)-minB)):0;if(d<8){d=0;L.length=0;} /* un écran si étroit que la colonne n'a rien à rendre : seule la caisse s'approche */
  const lb=garLibre(),la=Math.max(60,lb.x1-lb.x0);let D=0;try{const G=garGabarit(),c=GBQ._fc||(GBQ._fc=new THREE.Vector3()),p=carGroup.position;for(let q=0;q<4;q++){const sn=Math.sin(q*Math.PI/4),cs=Math.cos(q*Math.PI/4);let mn=1e9,mx=-1e9;for(const ax of [-1,1])for(const az of [-1,1])for(const ay of [0,1]){const x=ax*G.b,z=az*G.a;c.set(p.x+x*cs+z*sn,p.y+ay*G.H,p.z-x*sn+z*cs).project(camera);const X=(c.x*.5+.5)*VP.w;if(X<mn)mn=X;if(X>mx)mx=X;}if(mx-mn>D)D=mx-mn;}}catch(e){} /* D : la plus grande largeur à l'écran de la boîte de la caisse quand elle tourne (quatre angles, perspective comprise) — elle peut tourner sous le doigt pendant le focus */
  const S=Math.max(1,Math.min(D>0?(la+d)*.94/D:9,Math.max(BQA_FZ[0],Math.min(BQA_FZ[1],(la+d)/la*1.06)))); /* (2026-11-13, banc 1920 × 1080) borné par la caisse : sur grand écran elle remplit déjà sa place au repos, un zoom fixe la sortait de l'écran à gauche et la passait sous la grille */
  GBQ._fm={L:L,d:d,cam:{cx0:lb.cx,cy0:lb.cy,cx1:lb.cx+d/2,cy1:lb.cy+(VP.h*.5-lb.cy)*.5,S:S}};} /* la caisse va au milieu de la place que la colonne rend, à mi-chemin du milieu de l'écran en hauteur, et grossit d'autant que la place s'élargit (+6 %) */
function bqaFocusPose(){const M=GBQ._fm;if(!M)return;let reste=(GBQ.fk||0)>0;
  for(const o of M.L){const k=o.k>0?Math.round(M.d*o.k*4)/4:0;if(k>0)reste=true;if(k===o.dp)continue;o.dp=k;const st=o.e.style; /* au quart de pixel, et rien n'est écrit quand ça ne bouge pas */
    if(k<=0){st.marginLeft=o.mL;if(!o.pv){if(o.wd)st.setProperty('width',o.wd,o.wp);else st.removeProperty('width');}st.boxSizing=o.bs;}
    else{st.boxSizing='border-box';st.marginLeft=(o.m0+k)+'px';if(!o.pv)st.setProperty('width',(o.w-k)+'px','important');}}
  if(!reste&&GBQ._fpin==null){GBQ._fm=null;GBQ.fa=false;}}
function bqaFocusRendu(){const M=GBQ._fm;if(!M||!M.L.length)return 0;let k=1;for(const o of M.L)if(o.k<k)k=o.k;return M.d*k;} /* les px que la colonne rend à la scène à cet instant (son bord le plus à gauche) */
function bqaRessort(x,v,tg,w,dt){const N=Math.max(1,Math.ceil(dt/.008)),h=dt/N;for(let i=0;i<N;i++){v+=(w*w*(tg-x)-2*w*v)*h;x+=v*h;}if(Math.abs(tg-x)<.0015&&Math.abs(v)<.02){x=tg;v=0;}return [Math.max(0,Math.min(1,x)),v];}
function bqaFocusTick(){const n=performance.now(),dt=Math.min(.05,(n-(GBQ._ft||n))/1000);GBQ._ft=n;if(GBQ.focus&&(!bqaFocusOk()||!GBQ.drag))bqaFocus(false); /* le doigt n'est plus là (relâché hors de la fenêtre, geste du système) : la colonne revient */
  const M=GBQ._fm;if(!M){GBQ.fa=false;GBQ.fmv=false;GBQ.fk=0;GBQ._fv=0;return;}
  const on=!!GBQ.focus,R=on?BQA_FW.va:BQA_FW.vient,pin=GBQ._fpin,lache=n-(GBQ._fT||0);let x=GBQ.fk||0,v=GBQ._fv||0;
  if(pin!=null){x=pin;v=0;}else if(REDUCED_MOTION){x=on?1:0;v=0;}else{const r9=bqaRessort(x,v,on?1:0,R.cam,dt);x=r9[0];v=r9[1];}
  GBQ.fk=x;GBQ._fv=v;let fa=x>0,mv=pin==null&&(x!==(on?1:0)||v!==0);
  for(const o of M.L){const tg=on?1:lache<BQA_FD[o.g]?o.k:0; /* au lâcher, chacun attend son tour en freinant (cible = là où il est), puis rentre */
    if(pin!=null){o.k=pin;o.v=0;}else if(REDUCED_MOTION){o.k=on?1:0;o.v=0;}else{const r9=bqaRessort(o.k,o.v,tg,R.col,dt);o.k=r9[0];o.v=r9[1];}if(o.k>0)fa=true;if(pin==null&&(o.k!==(on?1:0)||o.v!==0))mv=true;}
  GBQ.fa=fa||pin!=null;GBQ.fmv=mv;bqaFocusPose();} /* GBQ.fmv : quelque chose bouge encore — le menu reste à 60 i/s (hcGeste, cadence.js) */
function bqaFocusRaz(){if(GBQ.focus)bqaFocus(false);GBQ._fpin=null;GBQ.fk=0;GBQ._fv=0;const M=GBQ._fm;if(M){for(const o of M.L){o.k=0;o.v=0;}bqaFocusPose();}GBQ._fm=null;GBQ.fa=false;GBQ.fmv=false;if(GBQ._fcam){GBQ._fcam=0;try{camera.updateProjectionMatrix();}catch(e){}}} /* sortie de la boutique : tout revient d'un coup, l'objectif compris */
/* L'OBJECTIF DU FOCUS : garageRender l'appelle juste après garCadre, qui vient de refaire la projection du repos (décentrement compris). On la
   reconstruit (updateProjectionMatrix : idempotent, le décentrement est gardé) puis on la multiplie par un zoom S autour de la place de la caisse
   au repos, et un glissement vers sa place de focus — en coordonnées d'écran : x' = c1 + S·(x − c0). La caisse, son nom (projeté) et le plateau
   suivent ; le doigt aussi (le lancer de rayon lit la même projection). */
function bqaFocusCam(){const k=GBQ.fk||0,C=GBQ._fm&&GBQ._fm.cam;
  if(!(k>0)||!C||!GBQ.on){if(GBQ._fcam){GBQ._fcam=0;camera.updateProjectionMatrix();}return;}
  const S=1+(C.S-1)*k,cx=C.cx0+(C.cx1-C.cx0)*k,cy=C.cy0+(C.cy1-C.cy0)*k,W=Math.max(1,VP.w),H=Math.max(1,VP.h),P=GBQ._fP||(GBQ._fP=new THREE.Matrix4());
  camera.updateProjectionMatrix();P.set(S,0,0,S-1+2*(cx-S*C.cx0)/W, 0,S,0,1-S-2*(cy-S*C.cy0)/H, 0,0,1,0, 0,0,0,1);
  camera.projectionMatrix.premultiply(P);camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();GBQ._fcam=1;}
window.dbgBqFk=function(k){if(k==null){GBQ._fpin=null;return {fk:GBQ.fk,fa:GBQ.fa};}if(!GBQ._fm)bqaFocusMesure();GBQ._fpin=Math.max(0,Math.min(1,+k));return {pin:GBQ._fpin,d:GBQ._fm&&GBQ._fm.d,cam:GBQ._fm&&GBQ._fm.cam};}; /* banc : fige le focus à k (0 → 1) pour le photographier ; dbgBqFk() rend la main */
function bqaClavier(d){if(!GBQ.on||!GBQ.panOn||!document.documentElement.classList.contains('bqA'))return false;bqaPas(d);return true;} /* ← → au clavier (ordinateur) : l'objet d'avant, l'objet d'après, dans l'ordre affiché */
window.dbgBqA=function(K){if(K&&K.forEach){K.forEach(function(x,i){if(x!=null)BQA_K[i]=x;});garLibre._r=null;}const G=garGabarit(),X=[],Y=[],v=new THREE.Vector3();for(const ax of [-1,1])for(const az of [-1,1])for(const ay of [0,1]){v.set(ax*G.b,ay*G.H,az*G.a).applyQuaternion(carGroup.quaternion).add(carGroup.position).project(camera);X.push((v.x*.5+.5)*VP.w);Y.push((.5-v.y*.5)*VP.h);} /* crochet de banc : la place libre et la boîte de la caisse à l'écran */
  return {A:document.documentElement.classList.contains('bqA'),zone:GBQ.zone,caisse:[Math.round(Math.min.apply(0,X)),Math.round(Math.min.apply(0,Y)),Math.round(Math.max.apply(0,X)),Math.round(Math.max.apply(0,Y))],k:+GBQ.k.toFixed(2),fk:+(GBQ.fk||0).toFixed(2),focus:!!GBQ.focus,lib:(function(){const l=garLibre();return [Math.round(l.x0),Math.round(l.x1),Math.round(l.cx),Math.round(l.y0),Math.round(l.y1),Math.round(l.cy)];})(),cat:GBQ.cat,cur:bqCourant()};};
/* (2026-11-11, Sacha : « pense à l'expérience Apple ») LES FLÈCHES SOUS LE POUCE : elles quittent la scène (elles mordaient sur la caisse dès qu'elle
   grossissait, et à mi-écran le pouce ne les atteint pas) pour encadrer le bouton d'état — ◀ ACHETER ▶ — sur la rangée d'action. La scène ne
   porte plus que la caisse et son nom. Le bouton leur laisse 52 px de chaque côté (CSS) ; ici on les pose à sa hauteur, aux bords de la barre. */
function bqaFlPlace(A){const p=document.getElementById('gBqPv'),n=document.getElementById('gBqNx'),bt=document.getElementById('gBqBtn'),ac=document.getElementById('gAct');if(!p||!n||!A||!bt||!ac)return;if(GBQ.fa)return; /* (2026-11-12) la colonne comprimée (bqaFocus) : les flèches ne se recalent pas sur une barre rétrécie — (2026-11-13) GBQ.fa : tant que QUOI QUE CE SOIT est resserré (au lâcher, la caisse rentre avant la colonne) */
  {const t9=performance.now(),c9=GBQ.lay+'|'+bt._k+'|'+bt.style.display;if(bqaFlPlace._c!==c9){bqaFlPlace._c=c9;bqaFlPlace._t0=t9;}else if(t9-bqaFlPlace._t0>700&&t9-(bqaFlPlace._t||0)<300)return;bqaFlPlace._t=t9;} /* (2026-11-11, optimisation) deux mesures de boîte par image pour rien : on remesure pendant 0,7 s après un changement (la barre qui entre en glissant), puis trois fois par seconde */
  const b=bt.getBoundingClientRect(),a=ac.getBoundingClientRect(),vu=b.height>8&&a.width>8,k=vu?Math.round(b.top+(b.height-44)/2)+':'+Math.round(a.left)+':'+Math.round(VP.w-a.right):'x';
  if(p._k===k)return;p._k=k;p.style.visibility=n.style.visibility=vu?'':'hidden';if(!vu)return;const q=k.split(':');p.style.top=n.style.top=q[0]+'px';p.style.left=q[1]+'px';p.style.right='auto';n.style.right=q[2]+'px';n.style.left='auto';}
function bqaVide(){return GBQ.on&&GBQ.panOn&&document.documentElement.classList.contains('bqA')?{e:'vide',t:document.querySelector('#gBqPan .bqVideV')?'TOUT EST À TOI':GBQ.cat==='figure'?(PC_CLAVIER?'CLIQUE SUR UNE FIGURE':'TOUCHE UNE FIGURE'):(PC_CLAVIER?'CLIQUE SUR UN OBJET':'TOUCHE UN OBJET')}:null;} /* (2026-12-10, passe debug Vercel) sur l'ORDINATEUR on clique : le bouton vide disait le geste du téléphone (comme INV_GESTE9) */ /* rien de choisi (le rayon FIGURES avant le premier toucher) : la rangée reste, le bouton dit quoi faire — les flèches gardent leur place */
Object.assign(I18N,{'TOUCHE UNE FIGURE':'TAP A TRICK','TOUCHE UN OBJET':'TAP AN ITEM','CLIQUE SUR UNE FIGURE':'CLICK A TRICK','CLIQUE SUR UN OBJET':'CLICK AN ITEM'});
const BQFS={k:'',S:null};
function bqFigSelEl(pan){let el=document.getElementById('bqFigSel');if(el)return el;
  el=document.createElement('div');el.id='bqFigSel';el.setAttribute('role','group');
  el.innerHTML='<div class="fsRow"><div class="fsNitro" aria-hidden="true">'+gFigNitroSvg()+'<b>×2</b></div>'
    +[0,1,2].map(fsHexHtml).join('')+'</div><div class="fsAide"></div><div class="fsBar"></div>'; /* (2026-11-05) la ligne du mode (fsAideHtml) et les pastilles (fsBarreHtml) : voir figures-selecteur.js */
  pan.insertBefore(el,pan.firstChild);
  el.addEventListener('click',function(e){const b=e.target.closest&&e.target.closest('.fsHex'),c=e.target.closest&&e.target.closest('[data-fs]');if(!b&&!c)return;e.stopPropagation();if(!garageOn||GAR.go||ecranWipe._on||!GBQ.on)return;
    if(b){fsCase(+b.getAttribute('data-k'),b);return;} // une case : viser ce geste (le filtre), essayer sa figure ; la retoucher revient à TOUT
    uiPop(c);uiClic('onglet');hap(6);fsBarreClic(c.getAttribute('data-fs'));});
  return el;}
function bqFigSelMaj(pan,on){if(!on||!window.FIG)return;const el=bqFigSelEl(pan);
  const S=figSlots(),cur=bqCourant(),k=S.join(',')+'|'+cur+'|'+GBQ.figDir+'|'+LANG+'|'+fsCle()+'|'+FIG.liste.filter(function(f){return figPossede(f.id);}).length;if(BQFS.k===k)return;BQFS.k=k;
  const P=BQFS.S;BQFS.S=S.slice();el.setAttribute('aria-label',sansAcc(TR('FIGURES ÉQUIPÉES')));
  el.querySelectorAll('.fsHex').forEach(function(b){const s=+b.getAttribute('data-k'),id=S[s],f=id&&FIG.par[id],
      vu=!!f&&cur==='figure:'+id&&(GBQ.figDir==null?bqFigDir(id)===s:GBQ.figDir===s);
    fsHexMaj(b,S,'#d3d8de',vu,!!P&&P[s]!==S[s]);}); /* (2026-11-05) la mise à jour d'une case est commune à la boutique et à l'inventaire (fsHexMaj) */
  {const ai=el.querySelector('.fsAide'),h=fsAideHtml('bq');if(ai&&ai._h!==h){ai._h=h;ai.innerHTML=h;}
   const ba=el.querySelector('.fsBar'),bh=fsBarreHtml('bq');if(ba&&ba._h!==bh){ba._h=bh;ba.innerHTML=bh;}}}
function bqAchat(){const eu=function(i){return parseFloat(String((CAR_UNLOCK[i]||{}).eur||'').replace(',','.'))||0;},une=function(i){return CAR_UNLOCK[i]&&CAR_UNLOCK[i].une?0:1;}; // l'offre de lancement (`une`) en tête, puis de la moins chère à la plus chère
  return bqPayantes().slice().sort(function(a,b){return (une(a)-une(b))||(eu(a)-eu(b))||(a-b);});}
function bqRkCle(ong,cat,L){return ong+':'+cat+':'+L.map(function(k){return k+((bqA(k)&&!(GBQ.partant&&k[0]==='v'&&GBQ.partant[+k.slice(2)]))?1:0);}).join(',')+':'+LANG+(cat==='figure'?':'+fsCle():'');} /* la clé de la bande : une liste, une langue, ce qui est à toi — si elle change, la bande est refaite */
/* (2026-11-11, Sacha, capture : une bande VIDE, sans un mot) les caisses à toi quittent la boutique (bqPieces) : quand il n'en reste plus à acheter, la bande le DIT */
function bqRailVide(cat){const t=cat==='achat'?'TOUTES LES OFFRES SONT À TOI':'TOUTES LES VOITURES SONT À TOI';return ['<div class="bqVide bqVideV"><span class="bqVideI" aria-hidden="true">'+pxi('coche')+'</span><b>'+sansAcc(TR(t))+'</b><span>'+sansAcc(TR('RETROUVE-LES AU GARAGE'))+'</span></div>'];}
Object.assign(I18N,{'TOUTES LES VOITURES SONT À TOI':'YOU OWN EVERY CAR','TOUTES LES OFFRES SONT À TOI':'YOU OWN EVERY OFFER','RETROUVE-LES AU GARAGE':'FIND THEM IN YOUR GARAGE','TOUT EST À TOI':'ALL YOURS'});
function bqListe(cat){if(cat==='voiture')return bqPieces().map(function(i){return 'v:'+i;});if(cat==='achat')return bqAchat().map(function(i){return 'v:'+i;});if(cat==='figure')return window.FIG?FIG.liste.map(function(f){return 'figure:'+f.id;}):[];if(cat==='peinture')return peintOrdre().map(function(j){return 'peinture:'+COSM.peinture[j].id;});if(cat==='trainee')return traineeOrdre().map(function(j){return 'trainee:'+COSM.trainee[j].id;});if(cat==='aile')return bqAilesOrdre().map(function(j){return 'aile:'+COSM.aile[j].id;}); /* (2026-11-05) les ailes par rareté */ /* (2026-11-05) les traînées par rareté (voir TRAINEE_CAT) */ /* (2026-10-16) rangées par RARETÉ (voir peintOrdre) */ return (COSM[cat]||[]).map(function(d){return cat+':'+d.id;});}
function bqCarteHtml(k,n,lim,dir){const vo=k[0]==='v',i=vo?+k.slice(2):-1,o=vo?null:bqCos(k),d=o&&o.d,a=bqA(k),sec9=vo&&m2Secrete(i);let ri=rarInfo(vo?carRar(i):cosmRar(o.cat,d)),nom=vo?TR(CARS[i].name):TR(d.n);if(sec9){ri={c:'#ff3ec8',n1:'SECRÈTE'};nom='? ? ?';} /* (2026-10-16) une SECRÈTE : ni nom, ni rareté, ni couleur */
  let px,c='';if(vo){const p9=bqPrixCaisse(i);px=(p9.c==='pc'?pxi('piece'):'')+String(p9.t).replace(/</g,'');c=p9.c;}
  else if(a&&o.cat==='figure'&&(FSEL.dir>=0&&bqaPalette()?figSlots()[FSEL.dir]===d.id:figSlots().indexOf(d.id)>=0)){px=sansAcc(TR('ÉQUIPÉE'));c='acq eqp';} /* version A : ÉQUIPÉE dans le geste visé (une figure portée dans un AUTRE emplacement dit « À TOI ») */ /* (2026-11-07) une figure portée dans un emplacement dit ÉQUIPÉE, comme partout */
  else if(a){px=sansAcc(TR('À TOI'));c='acq';}else if(d.pack==='chat'){px=sansAcc(TR('PACK CHAT'));c='eur';}else if(d.eur){px=prixTxt(o.cat+':'+d.id,d.eur);c='eur';}else if(d.p){px=pxi('piece')+bqPxT(d.p);c='pc';}else{px=sansAcc(TR('MISSION'));c='defi';} /* (2026-10-18 soir) l'ARC-EN-CIEL : PACK CHAT (voir chatPackI) */
  if(bqPxLg(px))c+=' lg';
  /* (2026-11-06, Léo : « la mission doit montrer sa progression ») une caisse à MISSION (pas la secrète) : une jauge sous le mot, remplie à l'avancement réel */
  if(vo&&c.indexOf('defi')>=0&&c.indexOf('sec')<0&&!a){try{const m9=m2DeCaisse(i);if(m9){const t9=m2Seuil(m9),f9=m2Frac(m9,m2Val(m9),t9),pc9=Math.round(100*f9);px+='<b class="jg" title="'+m2Prog(m9,m2Val(m9),t9).replace(/"/g,'')+'"><u style="width:'+pc9+'%"></u></b>';}}catch(e){}}
  /* (2026-10-31, clarté boutique) une figure à DEUX SENS a une carte dans chacune de ses sections : un petit badge dit qu'elle joue AUSSI
     dans l'autre emplacement (sinon ça ressemble à un doublon) — sa couleur reprend celle de CET autre emplacement (voir FIG_DC) */
  const autres=(!vo&&o.cat==='figure')?bqFigAutres(d.id,dir!=null?dir:figPeut(d.id)[0]):[];
  const badgeAutre=autres.map(function(x){return '<span class="bqKd2'+(FSEL.dir<0?' pick':'')+'"'+(FSEL.dir<0?' data-pick="'+x+'"':'')+' style="--dc:'+FIG_DC[x]+'" title="'+sansAcc(TR('AUSSI'))+' : '+sansAcc(TR(FIG_FAM[x][0]))+'">'+pxi(FIG_FAM[x][2])+'</span>';}).join('');
  /* (2026-11-07) une FIGURE dit son geste sur sa carte (« ↑ AVANT »), à la couleur de son emplacement */
  const geste=(!vo&&o.cat==='figure')?(function(x){return '<span class="bqKdir" style="--dc:'+FIG_DC[x]+'">'+pxi(FIG_FAM[x][2])+'<b>'+sansAcc(TR(FS_COURT[x]))+'</b></span>';})(dir!=null?dir:figPeut(d.id)[0]):'';
  return '<div class="bqK'+' b-'+(sec9?'secrete':ri.id||'commun')+(sec9?' m2sec':'')+(lim?' off':'')+(vo?' vo r-'+(sec9?'secret':carRar(i)):' hab r-'+cosmRar(o.cat,d))+'" data-k="'+k+'"'+(dir!=null?' data-dir="'+dir+'"':'')+' role="button" style="--rc:'+ri.c+';--i:'+Math.min(n,8)+'" aria-label="'+String(nom).replace(/"/g,'')+(autres.length?' · '+sansAcc(TR('AUSSI'))+' '+autres.map(function(x){return sansAcc(TR(FIG_FAM[x][0]));}).join(', '):'')+'">'
    +('<i class="bqKv" aria-hidden="true"><i class="f bk"></i><i class="f lf"></i><i class="f fl"></i><i class="f rt"></i><i class="f tp"></i><i class="f fr"></i>') /* (2026-11-06, Léo : « les boules de peinture dans les mêmes cubes de verre ») toutes les cartes, peintures comprises, ont leur cube ; (2026-11-06 : la photo est maintenant DANS le cube, au milieu des six faces) (2026-11-05, la VITRINE : les six faces du verre, dessinées par le CSS du palier 2 ; ailleurs elles restent cachées — (2026-11-05, Léo/Sacha) (2026-11-06, Léo : « les peintures, les ailes, les traînées aussi dans des vitres ») sur TOUTES les cartes, arrondies */
    +(vo?'<span class="bqKph scene" data-ph="'+i+'"></span>':o.cat==='aile'?'<span class="bqKph c-aile scene" data-pha="'+d.id+'"></span>':o.cat==='figure'?'<span class="bqKph c-figure" data-phf="'+d.id+'|'+FIG_DIR[dir!=null?dir:figPeut(d.id)[0]]+'">'+bqFigHab(k)+'</span>':'<span class="bqKph c-'+o.cat+'">'+bqFigHab(k)+'</span>')+'</i>'+(lim&&!(vo&&CAR_UNLOCK[i]&&CAR_UNLOCK[i].une)?'<span class="bqKl">'+sansAcc(TR('LIMITÉE'))+'</span>':'')+(vo&&!a&&i===chatPackI()?'<span class="bqKl arc">'+insec(sansAcc(TR('+ TRAÎNÉE ARC-EN-CIEL')))+'</span>':'')+badgeAutre+geste
    +'<span class="bqKr'+(sansAcc(TR(ri.n1)).length>8?' lg':'')+'">'+sansAcc(TR(ri.n1))+'</span><span class="bqKn">'+sansAcc(String(nom))+'</span><span class="bqKp '+c+'">'+px+'</span></div>';} /* (clarté 14/10) la RARETÉ s'écrit sur la carte */
/* LES PHOTOS DES DEUX BOUTIQUES (2026-10-14, session OPTIMISATION — PILOTAGE : « les photos des cartes de la boutique du jour ne s'affichent
   plus »). `bqPhotos` était déclarée DEUX fois : celle des cartes du bandeau de l'atelier (`.fnC` + `.fnPh`, OFFRES ÉPHÉMÈRES / DU JOUR) et
   celle de la boutique de Léo (`[data-ph]`) ; la seconde, hissée, écrasait la première — les cartes du bandeau restaient sans photo. Une
   seule fonction fait les deux (le `[data-ph]` couvre aussi `.fpPh i` et `.fpSlPh` de l'ancienne). */
/* ===== LA VOITURE POSÉE SUR LE SOL DU CUBE, À LA ROUE PRÈS (2026-11-07, Léo : « les roues sont coupées, pour certaines une seule, l'ombre est mal mise, un trait ») =====
   La photo est redressée de 15° (skewY) : un bout de la voiture descendait sous le plancher du cube, que le plancher coupait (roue, ombre, trait). On mesure donc, UNE fois par voiture, la ligne la plus basse de la photo (image réduite à 240 × 147, alpha > 12, ombre comprise) : `--bas` = sa hauteur en fraction de la photo ; le CSS pose alors cette ligne pile sur le sol. Photo illisible : 0,84 (l'ancien repère). Tant que `--bas` manque, la photo reste cachée (pas de saut). */
const BQ_BAS={};
/* (2026-11-07, Léo : « arrière de la voiture face à la gauche du cube, avant face au côté droit, complètement alignée au bas, sur TOUTES les voitures ») Chaque photo est mesurée UNE fois (réduite à 240 × 147). La photo contient un reflet de sol sous la voiture (alpha faible) : on s'appuie sur la CARROSSERIE seule (alpha > 230). L'échelle `--ech` est COMMUNE à toutes les voitures (1,2, réduite seulement si la caisse dépasserait 78 % de la hauteur du cube) : les longues restent longues, les petites petites (2026-11-07, Léo : « les tailles plus cohérentes entre elles »), son centre `--dx`, la pente de sa ligne de roues (droite des moindres carrés sur le bas des colonnes, bornée à 16°), posée sur le point le plus bas de la carrosserie (la roue la plus basse) : rien n'est coupé le redressement `--pen` (ligne des roues À PLAT, parallèle à l'arête du bas), cette droite coupe la photo (`--cl` à gauche, `--cr` à droite, entre `--gl` et `--gr` : le reflet et l'ombre cuite sous et autour des roues disparaissent), et sa hauteur redressée `--bas` est posée sur le sol. `--bas` est écrit EN DERNIER : tant qu'il manque, la photo est cachée (voir boites-blister.css). */
function bqBas(x,url){const r0=BQ_BAS[url];if(r0){for(const k in r0)x.style.setProperty(k,r0[k]);return;}
  const p=new Image();p.onload=function(){let r={'--ech':.86,'--dx':0,'--pen':'0deg','--cl':.84,'--cr':.84,'--bas':.84};try{const W=240,H=147,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(p,0,0,W,H);const d=g.getImageData(0,0,W,H).data;
    let l=1e9,rr=-1,t=1e9,bt=-1;const bas=new Array(W).fill(-1);
    for(let i=0;i<W;i++)for(let j=H-1;j>=0;j--){if(d[(j*W+i)*4+3]>230){bas[i]=j;if(i<l)l=i;if(i>rr)rr=i;if(j>bt)bt=j;break;}}
    for(let i=l;i<=rr;i++)for(let j=0;j<H;j++){if(d[(j*W+i)*4+3]>230){if(j<t)t=j;break;}}
    if(rr-l>20){const fw=(rr-l+1)/W,fh=(bt-t+1)/H;let ech=Math.min(1.2,.78*46/(36.7*fh));ech=Math.max(.5,ech);
      const i0=l+Math.round((rr-l)*.12),i1=rr-Math.round((rr-l)*.12);let n=0,sx=0,sy=0,sxx=0,sxy=0;for(let i=i0;i<=i1;i++){if(bas[i]<0)continue;n++;sx+=i;sy+=bas[i];sxx+=i*i;sxy+=i*bas[i];}
      let m=n>3?(n*sxy-sx*sy)/(n*sxx-sx*sx):0;if(!isFinite(m))m=0;m=Math.max(-.29,Math.min(0,m));let q=-1e9;for(let i=l;i<=rr;i++){if(bas[i]>=0&&bas[i]-m*i>q)q=bas[i]-m*i;}const th=Math.max(0,Math.min(.29,-m));
      const xl=Math.max(0,l-3),xr=Math.min(W-1,rr+3),yl=Math.max(.3,Math.min(1,(q+m*xl+.5)/H+.012)),yr=Math.max(.3,Math.min(1,(q+m*xr+.5)/H+.012));
      const nv=(q+m*((l+rr)/2)+.5)/H+(((l+rr)/2)/W-.5)*1.6376*th;
      r={'--ech':ech,'--dx':((l+rr+1)/2/W-.5),'--pen':(Math.atan(th)*180/Math.PI).toFixed(2)+'deg','--cl':yl,'--cr':yr,'--gl':xl/W,'--gr':(xr+1)/W,'--bas':Math.min(1,nv>0?nv:.84)};}
  }catch(e){}BQ_BAS[url]=r;for(const k in r)x.style.setProperty(k,r[k]);};
  p.onerror=function(){x.style.setProperty('--bas',.84);};p.src=url;}
function bqPhotos(el){
  el.querySelectorAll('.fnC[data-fn^="v:"],.fnC[data-fn^="o:"]').forEach(function(c){const i=+c.getAttribute('data-fn').slice(2);
    photoFile(i,function(url){const ph=c.querySelector('.fnPh');if(ph&&!ph.firstChild){const im=document.createElement('img');im.alt='';im.src=url;ph.appendChild(im);}},c);});
  el.querySelectorAll('[data-ph]').forEach(function(x){if(VITM.on&&x.closest('.bqK.vo .bqKv')){vitrinePose(x,+x.getAttribute('data-ph'));return;} /* (2026-11-07) une VOITURE de la boutique : sa photo de VITRINE (vitrine-miniature.js) */ photoFile(+x.getAttribute('data-ph'),function(url){if(!x.firstChild){const cube=!!x.closest('.bqKv');for(let k=0;k<(cube?5:1);k++){const im=document.createElement('img');im.alt='';im.src=url;if(cube){im.className='cL';im.style.setProperty('--k',k);}x.appendChild(im);}if(cube)bqBas(x,url);}},x);}); /* (2026-11-06, Léo : « une voiture pas plate dans le cube ») dans un cube, la photo est empilée en 5 tranches (k = 0 devant … 4 au fond) : l'épaisseur de la caisse, qui se lit au moindre mouvement (voir boites-blister.css `.cL`) */ /* (2026-10-16) l'élément : la photo attend que la carte soit EN VUE (voir LE STUDIO SANS À-COUPS) */
  el.querySelectorAll('[data-pha]:not(.ok)').forEach(function(x){aileFile(x.getAttribute('data-pha'),function(url){if(x.classList.contains('ok')||!url)return;const im=document.createElement('img');im.alt='';im.src=url;x.textContent='';x.appendChild(im);x.classList.add('ok'); /* (2026-11-06, Léo : « les ailes fixes, qui ne bougent pas ») une seule photo, immobile */},x);}); /* (2026-10-15) les AILES ont leur photo (aileFile) — (2026-11-05) les ailes battantes en deux moitiés sont retirées : les ailes gardent leur carte d'avant */
  el.querySelectorAll('[data-phf]:not(.ok)').forEach(function(x){const p=x.getAttribute('data-phf').split('|');figFile(p[0],p[1],function(url){if(x.classList.contains('ok')||!url)return;x.classList.add('ok');filmPose(x,url,p[0]);},x);});} /* (2026-10-15 soir) et les FIGURES leur photo-séquence (figFile), dans le sens de leur carte — (2026-10-18) leur FILM au ralenti (filmPose) */
function garBqUI(){let ui=document.getElementById('gBq');if(ui)return ui;
  ui=document.createElement('div');ui.id='gBq';
  ui.innerHTML='<div id="gBqTete"><div class="bqT1"><div class="bqTl"><b data-fr="BOUTIQUE">'+sansAcc(TR('BOUTIQUE'))+'</b><div class="bqArg"><b id="gBqArg"></b></div></div>'
      +'</div></div>'
    +'<div id="gBqNom"><span class="bqRar"></span><span class="bqNom"></span><span class="bqLim">'+pxi('horloge')+'<em></em></span></div>'
    +'<div id="gBqSkins"><b>'+sansAcc(TR('COLORIS'))+'</b><div class="bqSk"></div></div>'
    /* (2026-10-15, Sacha) à la place de CETTE SEMAINE : les RAYONS (voir le CSS « LES RAYONS DE LA BOUTIQUE ») ; plus de barre VOITURES ▾ · OFFRES au-dessus de la grille */
    +'<div id="gBqCats" role="tablist" aria-orientation="vertical">'+BQ_CATS.map(function(c){return '<button type="button" data-c="'+c[0]+'" role="tab" aria-selected="false" aria-label="'+sansAcc(TR(c[1]))+'">'+pxi(c[2])+'<span>'+sansAcc(TR(c[1]))+'</span></button>';}).join('')+'</div>'
    +'<div id="gBqPan"><div class="bqRail"></div></div>'
    +'<button type="button" id="gBqPv" class="bqFl" aria-label="'+sansAcc(TR('PRÉCÉDENT'))+'">'+pxi('gauche')+'</button><button type="button" id="gBqNx" class="bqFl" aria-label="'+sansAcc(TR('SUIVANT'))+'">'+pxi('droite')+'</button>';
  gEl.insertBefore(ui,gEl.firstChild);
  {const ga=document.getElementById('gAct');if(ga&&!document.getElementById('gBqBtn')){const bt=document.createElement('div');bt.id='gBqBtn';bt.setAttribute('role','button');bt.tabIndex=0;ga.appendChild(bt);
    bt.addEventListener('click',function(e){e.stopPropagation();if(!garageOn||GAR.go||ecranWipe._on||!GBQ.on)return;uiPop(bt);bqAction();});
    if(PC_CLAVIER)bt.addEventListener('keydown',function(e){if(e.code!=='Enter'&&e.code!=='Space')return;e.preventDefault();e.stopPropagation();if(!e.repeat)bt.click();}); /* (2026-12-10, passe debug Vercel) ACHETER / ÉQUIPER DE LA BOUTIQUE AU CLAVIER : #gBqBtn (div, tabindex 0) n'écoutait que le clic, Entrée sur lui remontait au garage, qui ne fait rien en boutique (shopRet). Sur l'ordinateur à clavier, Entrée ou Espace le pressent par le même clic, une seule fois par appui (la répétition d'une touche tenue n'achète pas deux fois) */}}
  const pan=ui.querySelector('#gBqPan'),ok=function(){return garageOn&&!GAR.go&&!ecranWipe._on&&GBQ.on;};
  ui.querySelector('#gBqCats').addEventListener('click',function(e){const b=e.target.closest&&e.target.closest('button');if(!b)return;e.stopPropagation();if(!ok())return;
    uiPop(b);uiClic('onglet');hap(6);const c=b.getAttribute('data-c');if(c!==GBQ.cat||GBQ.ong!=='cat'){if(c==='figure'&&GBQ.cat!=='figure'){fsRaz();if(bqaPalette()){const S9=figSlots();let d9=0;for(let s=0;s<3;s++)if(!S9[s]){d9=s;break;}FSEL.dir=d9;GBQ.figK=null;}} /* (2026-11-11) version A : on arrive sur un geste visé — le premier emplacement vide — et sans figure regardée */GBQ.cat=c;GBQ.ong='cat';GBQ.rk='';{const t9=c==='achat'?'voiture':c;if(SHOP_CATS.indexOf(t9)>=0&&SHOP.tab!==t9)shopTab(t9);} /* (2026-11-07, chasse TEL-N01) la vedette suit le rayon, comme quand on touche une vitrine (bqEssaie) */bqTourne(c);}});
  const essaie=function(sel){return function(e){const t=e.target.closest&&e.target.closest(sel);if(!t)return;e.stopPropagation();if(!ok())return;uiPop(t);GSON9=false;pan.classList.remove('menu');
    {const pk=e.target.closest&&e.target.closest('[data-pick]');if(pk&&String(t.getAttribute('data-k')).indexOf('figure:')===0){const dp=pk.getAttribute('data-pick');FSEL.pick[t.getAttribute('data-k').slice(7)]=+dp;t.setAttribute('data-dir',dp);GBQ.rk='';}} /* (2026-11-05) la pastille d'un AUTRE geste (figure à deux sens) : la carte passe dans ce sens */{const dd=t.getAttribute('data-dir');GBQ.figDir=dd!=null?+dd:null;}bqEssaie(t.getAttribute('data-k'));if(GSON9)hap(8);else uiClic('nav');/* (2026-10-14, session SON) essayer un objet = la bascule / le geste de l'atelier / la figure : le tick nav ne s'y ajoute plus */};};
  ui.querySelector('.bqRail').addEventListener('click',essaie('.bqK'));
  ui.querySelectorAll('.bqFl').forEach(function(b){b.addEventListener('click',function(e){e.stopPropagation();if(!ok())return;uiPop(b);bqaPas(b.id==='gBqNx'?1:-1);});});
  try{bqTap2(document.getElementById('gBqBtn'),'#gBqBtn');bqTap2(ui.querySelector('#gBqCats'),'button');ui.querySelectorAll('.bqFl').forEach(function(b){bqTap2(b,'.bqFl');});}catch(e){} /* (2026-11-14) le deuxième doigt : voir bqTap2 */
  {const rl=ui.querySelector('.bqRail');let tire=null,tireT=0; /* (2026-11-11) LA BANDE À LA SOURIS : sur ordinateur le jeu tient dans un cadre de téléphone, sans doigt — la molette fait défiler la bande, et on la tire en glissant (un glissé de plus de 6 px n'est pas un clic) */
    const bords=function(){const g=rl.scrollLeft>6,d=rl.scrollLeft<rl.scrollWidth-rl.clientWidth-6;if(rl._gb!==g){rl._gb=g;pan.classList.toggle('bqaGl',g);}if(rl._d!==d){rl._d=d;pan.classList.toggle('bqaDl',d);}};rl.addEventListener('scroll',function(){bords();if(!rl._tt){rl._tt=1;requestAnimationFrame(function(){rl._tt=0;bqaTeinte();bqaCran(rl);});}},{passive:true});GBQ.bords=function(){bords();bqaTeinte();}; /* le fondu des bords : seulement du côté où la bande continue */
    ['touchmove','wheel'].forEach(function(ev){rl.addEventListener(ev,function(){rl._g=performance.now();},{capture:true,passive:true});}); /* l'heure du dernier geste qui défile (bqaCran) */
    /* (25/12/2026, équipe ordinateur) UN CRAN DE MOLETTE = UNE CAISSE AU MOINS : un cran avance la bande de 70 px, une carte en fait 185 ; 180 ms après, l'aimant du navigateur la ramenait à zéro.
       Molette tournée cran par cran (MESURÉ : 5 crans, défilement 0) : les voitures ne bougeaient pas. Le calme revenu, c'est LE VERROU RAPIDE du doigt qui pose la bande, dans le sens tourné ; ailes et figures, sans verrou, restent où la molette les laisse (bqaRaz rend l'aimant). `?sans=molcran` = avant */
    const MOL1=!/[?&]sans=[^&]*molcran/.test(location.search);let molS=0;
    let molT=0;rl.addEventListener('wheel',function(e){if(!pan.classList.contains('bqaB')||pan.classList.contains('bqFigPel')||rl.scrollWidth<=rl.clientWidth+2)return;if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){if(MOL1&&!molT){bqaGlisseStop(rl);molS=rl.scrollLeft;}rl.classList.add('bqaMol');clearTimeout(molT);molT=setTimeout(function(){molT=0;if(MOL1&&!bqaAimOk(rl))return;if(MOL1){const d9=rl.scrollLeft-molS;bqaVerrou(rl,Math.abs(d9)<100?Math.sign(d9)*(BQA_V.lance+.02):0);}rl.classList.remove('bqaMol');},180); /* l'aimant se tait pendant que la molette défile (il ramenait chaque petit pas au début de la carte), puis reprend */rl.scrollLeft+=e.deltaY;e.preventDefault();}},{passive:false});
    rl.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse'||e.button!==0||!pan.classList.contains('bqaB'))return;tire={x:e.clientX,s:rl.scrollLeft,m:false};});
    addEventListener('pointermove',function(e){if(!tire)return;if(!(e.buttons&1)){if(tire.m)rl.classList.remove('bqaTire');tire=null;return;} /* le lâcher s'est perdu (fenêtre quittée en plein glisser) : on désarme */const dx=e.clientX-tire.x;if(!tire.m&&Math.abs(dx)>6){tire.m=true;rl.classList.add('bqaTire');}if(tire.m){rl._g=performance.now();rl.scrollLeft=tire.s-dx;}});
    const lache=function(){if(!tire)return;if(tire.m){rl.classList.remove('bqaTire');tireT=performance.now();if(bqaAimOk(rl))bqaVerrou(rl,0);}tire=null;};addEventListener('pointerup',lache);addEventListener('pointercancel',lache); /* (2026-11-13) les caisses : le verrou rapide au lâcher de la souris aussi */
    rl.addEventListener('click',function(e){if(tireT&&performance.now()-tireT<300){e.stopPropagation();e.preventDefault();}},true);
    /* LE DOIGT TIRE LA BANDE DES CAISSES (voir LE VERROU RAPIDE) : la bande ne défile plus d'elle-même (touch-action:pan-y, CSS) ; le doigt la pose, au lâcher bqaVerrou choisit la caisse et l'y amène */
    let dg=null;
    const abandonne=function(){const d=dg;dg=null;if(d&&(d.m||d.arret)){tireT=performance.now();bqaVerrou(rl,0);}}; /* (2026-11-15, boutique iOS — audit des gestes) un 2e doigt posé en plein glissé, ou un toucher qui arrête la glisse puis part en vertical, jetait le geste sans verrou : la bande restait entre deux cartes, `bqaTire` collée (cadre de la choisie éteint) jusqu'au glissé suivant. Abandonné, le geste se pose sur la carte la plus proche */
    rl.addEventListener('touchstart',function(e){try{hapPrepare(1);}catch(e9){} /* (2026-11-16, qualité · haptique) le doigt se pose : le Taptic se prépare avant le premier cran (puis chaque seconde tant qu'il bouge, voir touchmove) */if(e.touches.length!==1||!bqaAimOk(rl)){abandonne();return;}const roule=!!rl._gl&&BQ_ARRET;bqaGlisseStop(rl);const t=e.touches[0];dg={x:t.clientX,y:t.clientY,s:rl.scrollLeft,m:false,arret:roule,h:[[performance.now(),t.clientX]]};},{passive:true});
    rl.addEventListener('touchmove',function(e){try{hapPrepare();}catch(e9){} /* au plus une fois toutes les 0,9 s (hapPrepare se limite seul) */if(!dg||!e.touches.length)return;const t=e.touches[0],dx=t.clientX-dg.x,n=performance.now();
      if(!dg.m){if(Math.abs(dx)<6)return;if(Math.abs(t.clientY-dg.y)>Math.abs(dx)){abandonne();return;}dg.m=true;dg.x=t.clientX;rl.classList.add('bqaTire');bqaCible(rl,null);} /* le départ à 6 px : la bande ne saute pas de 6 px sous le doigt */
      dg.h.push([n,t.clientX]);while(dg.h.length>2&&n-dg.h[0][0]>90)dg.h.shift();rl._g=n;const mx=rl.scrollWidth-rl.clientWidth;rl.scrollLeft=Math.max(0,Math.min(mx,dg.s-(t.clientX-dg.x)));},{passive:true});
    const lacheDoigt=function(){if(!dg)return;const d=dg;dg=null;if(!d.m){if(d.arret){tireT=performance.now();bqaVerrou(rl,0);}return;} /* (2026-11-14, qualité boutique, INT-AUDIT 22) le doigt posé sur la bande qui ROULE l'arrête, comme partout sur iPhone : le clic qui suit est avalé (tireT) — la caisse sous le doigt n'est plus choisie par erreur — et la bande se pose sur la carte la plus proche. `?sans=arret` = comme avant */tireT=performance.now();const h=d.h,a=h[0],b=h[h.length-1],dt=b[0]-a[0];
      let v=dt>8?-(b[1]-a[1])/dt:0;if(performance.now()-b[0]>80)v=0; /* le doigt s'est arrêté avant de se lever : pas d'élan */bqaVerrou(rl,v);};
    rl.addEventListener('touchend',lacheDoigt,{passive:true});rl.addEventListener('touchcancel',lacheDoigt,{passive:true});}
  ui.querySelector('.bqRail').addEventListener('scroll',function(){PHQ.defile=performance.now();},{passive:true}); // (2026-10-16) pas de photo pendant qu'on fait défiler (voir LE STUDIO SANS À-COUPS)
  return ui;}
/* ===== LE DEUXIÈME DOIGT (2026-11-14, qualité boutique — audit des interfaces, INT-AUDIT 23 : « un doigt tient la caisse, l'autre tape ACHETER : rien ») =====
   iOS ne fait pas de clic pour un toucher SECONDAIRE (un autre doigt est déjà posé) : le même défaut que le ⏸ et la feuille de pause (mobile-tactile.js). Sur les
   boutons de la boutique (ACHETER / ÉQUIPER, les rayons, les flèches), un tap court (moins de 12 px) d'un doigt posé PENDANT qu'un autre est déjà là devient un clic
   (el.click() : les mêmes écouteurs, rien de dupliqué). Si le navigateur fait AUSSI son clic, il est avalé (700 ms). Un doigt seul garde son clic natif.
   `?sans=tap2` = comme avant. */
const BQ_TAP2=!/[?&]sans=[^&]*tap2/.test(location.search);
function bqTap2(zone,sel){if(!BQ_TAP2||!zone||zone._tap2)return;zone._tap2=1;const S={};
  zone.addEventListener('touchstart',function(e){if(e.touches.length<2)return;for(const t of e.changedTouches){const c=t.target&&t.target.closest&&t.target.closest(sel);if(c&&zone.contains(c))S[t.identifier]={c:c,x:t.clientX,y:t.clientY};}},{passive:true});
  const fin=function(e){for(const t of e.changedTouches){const o=S[t.identifier];if(!o)continue;delete S[t.identifier];
    if(e.type!=='touchend'||!e.touches.length||Math.hypot(t.clientX-o.x,t.clientY-o.y)>12)continue;
    o.c._t2=performance.now();try{o.c.click();}catch(_){}}};
  zone.addEventListener('touchend',fin,{passive:true});zone.addEventListener('touchcancel',fin,{passive:true});
  zone.addEventListener('click',function(e){if(!e.isTrusted)return;const c=e.target.closest&&e.target.closest(sel);if(c&&c._t2&&performance.now()-c._t2<700){c._t2=0;e.stopPropagation();e.preventDefault();}},true);}
/* L'AIMANT COUPÉ PENDANT L'ENTRÉE (2026-10-15, session du rangement des figures : « en ouvrant un onglet, la grille s'ouvre défilée de 14 px ») :
   les cartes entrent en glissant de 12 px (bqK) et l'aimant de défilement (scroll-snap) les attrapait EN PLEIN GLISSÉ — la grille restait
   collée à leur position de départ, la 1re rangée rognée de 12 px en haut (MESURÉ : scrollTop 14 sur PEINTURES, AILES, TRAÎNÉES, debout comme
   couché). Le dessin de Léo ne bouge pas : l'aimant est coupé (.entre) le temps que la 1re rangée se pose, puis il revient. */
/* ===== LES REFLETS HORS CHAMP DORMENT (2026-11-13, finition boutique — Sacha : « la boutique mérite d'être optimisée ») =====
   MESURÉ au banc (390×844 tactile, rayon VOITURES) : 15 reflets en boucle infinie (lgShine sur le prix et le nom des boîtes rares et plus, l'éclat bcLuit et les étincelles
   bcScint des ailes) tournaient sur des cartes HORS de la bande, à 1 500 px et plus du bord : un recalcul de style et une repeinte de leur couche à chaque image — sur
   l'iPhone, chaque `.lg::after` est sa propre couche (html.ifReflets). Mettre en pause ceux de la bande coupe le temps de recalcul du style au repos de 199 à 65 ms sur
   5 s (Chrome). Désormais un observateur (racine : la bande, 60 px d'avance) met `.bqHors` sur l'élément qui porte le reflet tant qu'il est hors de la bande : son
   animation est en PAUSE (jamais retirée : rien ne rejoue), elle reprend avant d'entrer en vue. Seulement des boucles infinies : aucune entrée n'est retenue.
   ALLEGE seulement ; `?sans=refletshors` = comme avant. */
const BQ_HORS=ALLEGE&&typeof IntersectionObserver==='function'&&!/[?&]sans=[^&]*refletshors/.test(location.search);
if(BQ_HORS)document.documentElement.classList.add('bqHorsOn');
function bqHorsVeille(rail){if(!BQ_HORS||!rail)return;if(rail._hio)rail._hio.disconnect(); /* l'ancienne bande (innerHTML refait) : on lâche ses éléments */
  const io=rail._hio=new IntersectionObserver(function(L){for(const x of L)x.target.classList.toggle('bqHors',!x.isIntersecting);},{root:rail,rootMargin:'60px'});
  rail.querySelectorAll('.lg,.bcEcl,.bcSc,.bcTv').forEach(function(e){io.observe(e);});}
window.dbgBqHors=function(){const r=document.querySelector('#gBqPan .bqRail');return {actif:BQ_HORS,veilles:r?r.querySelectorAll('.bqHors').length:0,suivis:r?r.querySelectorAll('.lg,.bcEcl,.bcSc,.bcTv').length:0};};
function bqAimant(rail){clearTimeout(GBQ.aimT);const K=rail.querySelectorAll('.bqK');let j=0;
  if(K.length){const y0=K[0].offsetTop;while(j+1<K.length&&K[j+1].offsetTop===y0)j++;}
  const d=K.length?(parseFloat(K[j].style.getPropertyValue('--i'))||j):0; /* bqK : délai .25 s + --i × 45 ms, puis .38 s de glissé */
  GBQ.aimT=setTimeout(function(){rail.classList.remove('entre');},250+d*45+380+80);}
function garBqPanneau(dt,t9){try{if(FSTU.on&&FSTU.garage===true&&!FSTU_SANS[(DOUBL&&DOUBL.on&&DOUBL.forme)||carGroup.userData.shape])FSTU.uHdr.value=GBQ.on?BQ_HDR:1;}catch(e){} /* (2026-11-05) les reflets qui éclatent, adoucis dans la salle blanche (voir BQ_HDR) */const ui=garBqUI(),pan=document.getElementById('gBqPan'),voulu=GBQ.on&&gModeM()==='shop'&&!GMODE.paye;
  if(voulu!==GBQ.panOn){GBQ.panOn=voulu;if(voulu){const t9=SHOP.tab;if(GBQ.cat!==t9&&BQ_CATS.some(function(c){return c[0]===t9;})){GBQ.cat=t9;GBQ.ong='cat';}try{if(window.ccAchat&&!Object.keys(ACH_PRIX).length)achatsPrix();}catch(e){}} /* (2026-11-14, qualité boutique, INT-AUDIT 3) la boutique s'ouvre avant que les prix d'Apple soient venus (réseau lent au lancement) : on les redemande, la bande les prend à l'arrivée (achatsRafraichit) */ /* (2026-11-07, chasse TEL-N01) FIGURES au garage puis BOUTIQUE : le rayon VOITURES s'allumait avec une figure en vedette et « ÉQUIPER — REMPLACE TONNEAU » */ui.classList.toggle('pan',voulu);pan.classList.remove('menu');garLibre._r=null;GBQ.lay='';GBQ.rk='';GBQ.uk='';GBQ.vu=-1;if(!voulu){bqaRaz(pan.querySelector('.bqRail'));GBQ.zone=null;document.documentElement.classList.remove('bqA','bqaCs','bqFocus');}}
  soldeEcrit(document.getElementById('gBqArg'),bank()); /* (2026-10-14) le SOLDE PRÉCIS */
  if((!voulu||SHOP.tab!=='voiture')&&GBQ.sec!=null)GBQ.sec=null; // (missions v2) hors du rayon des caisses, plus de secrète regardée
  try{bqAileMaj(pan,voulu);}catch(e){console.warn('bqAile',e);} /* (2026-11-07) le rayon AILES a sa molette (interface/boutique-aile.js) */
  if(!voulu){bqaFocusRaz();return;}
  bqaFocusTick();{const un9=document.getElementById('gBqCats');if(un9){const oy9=(pan.offsetTop-un9.offsetTop)+'px';if(pan._oy!==oy9){pan._oy=oy9;pan.style.setProperty('--bqaOy',oy9);}}} /* (2026-11-13, optimisation) écrit seulement quand ça change : une variable héritée réécrite à chaque image peut refaire le style de toute la bande (WebKit) */
  // LA BOUTIQUE : le rayon choisi dans la colonne de gauche (2026-10-15 : plus d'onglet OFFRES)
  const ong='cat',cat=BQ_CATS.some(function(c){return c[0]===GBQ.cat;})?GBQ.cat:'voiture',rail=pan.querySelector('.bqRail'),une=document.getElementById('gBqCats');
  /* (2026-11-15, boutique iOS — deux audits : « rayon et clé de la bande recalculés à CHAQUE image ») LA CLÉ DE LA BANDE AU QUART DE SECONDE : bqListe + bqRkCle refaisaient
     la liste du rayon et une clé de ~1,6 Ko à chaque image pour voir si la bande avait changé (au rayon PEINTURES, ~3 500 petites chaînes jetées par image). Elles se
     refont désormais tout de suite quand le rayon change ou quand quelqu'un a touché GBQ.rk (un achat, un équipement, un filtre la vident ; la fin d'une carte qui part la
     pose), et sinon au plus toutes les 250 ms (ce qui changerait sans prévenir — la langue — se voit au plus 250 ms plus tard). L ne sert qu'à refaire la bande. `?sans=rk250` = à chaque image. */
  const nRk=performance.now(),msRk=garBqPanneau._rkMs!==undefined?garBqPanneau._rkMs:(garBqPanneau._rkMs=/[?&]sans=[^&]*rk250/.test(location.search)?0:250);let L,rk;
  if(GBQ.rk!==GBQ._rkK||GBQ._rkC!==cat||!(nRk-(GBQ._rkT||0)<msRk)){L=bqListe(cat);rk=bqRkCle(ong,cat,L);GBQ._rkL=L;GBQ._rkK=rk;GBQ._rkC=cat;GBQ._rkT=nRk;}else{L=GBQ._rkL;rk=GBQ._rkK;}
  if(GBQ.rk!==rk){GBQ.rk=rk;GBQ.vu=-1;
    const fk9=cat+(cat==='figure'?FSEL.dir+FSEL.part+FSEL.tri:'');if(GBQ.rkF!==fk9)bqaRaz(rail);const sc9=(GBQ.rkF===fk9&&!rail.classList.contains('off'))?rail.scrollTop:0,sl9=(GBQ.rkF===fk9&&!rail.classList.contains('off'))?rail.scrollLeft:0;GBQ.rkF=fk9; /* (2026-11-05) un équipement ou une pastille de geste ne remonte pas la grille ; un filtre, un autre rayon, si */
    une.querySelectorAll('button').forEach(function(b){const c=b.getAttribute('data-c'),on=c===cat,C9=BQ_CATS.find(function(x){return x[0]===c;}),s=b.querySelector('span');b.classList.toggle('on',on);b.setAttribute('aria-selected',on);
      if(C9&&s){const t=sansAcc(TR(C9[1]));if(s.textContent!==t){s.textContent=t;b.setAttribute('aria-label',t);b.title=t;}if(on)une.setAttribute('data-cur',t);}}); /* (2026-11-03, Sacha : « cet écran, il est horrible ») `data-cur` : le NOM du rayon ouvert, écrit sous les carrés quand les libellés n'ont plus la place (.duo) */
    rail.classList.remove('off','habs');rail.classList.add('entre');rail.scrollTop=0;rail.scrollLeft=0; /* (2026-10-15, Sacha : « un menu plus grand pour les figures, les ailes, les peintures ») tous les rayons en GRANDES cartes, trois par rangée comme les voitures — à quatre, « D'ORIGINE » se coupait en « D'ORIGIN / E » */
    rail.innerHTML=(cat==='figure'?(BQ_PELLICULE?bqFigRailHtml():(function(R){return R.length?R.map(function(e,n){return bqCarteHtml(e.k,n,false,e.c);}):['<div class="bqVide">'+sansAcc(TR(FSEL.dir>=0?'AUCUNE FIGURE POUR CE GESTE':'RIEN À AFFICHER'))+'</div>'];})(bqFigRail())):(cat==='voiture'||cat==='achat')&&!L.length?bqRailVide(cat):cat==='voiture'?bqVoitRail(L):cat==='peinture'?bqPeintRail(L):cat==='trainee'?(BQC.on?bcRail('trainee',L):bqTraineeRail(L)):cat==='aile'?(BQC.on?bcRail('aile',L):bqHabRail(L,'aile')):L.map(function(k,n){return bqCarteHtml(k,n,false);})).join(''); /* (2026-10-18) les voitures : un intertitre par RARETÉ (bqVoitRail) */ /* (2026-11-05) les figures : une carte par figure (un seul intertitre quand on vise un geste) */bqPhotos(rail);bqAimant(rail);bqHorsVeille(rail);if(sc9)rail.scrollTop=sc9;if(sl9)rail.scrollLeft=sl9; /* (2026-11-11) la bande de la version A aussi : un achat ne la renvoie plus au début */
    pan.classList.toggle('bqFigOn',cat==='figure');pan.classList.toggle('bqFigPel',BQ_PELLICULE&&cat==='figure');pan.classList.toggle('bcOn',BQC.on&&(cat==='aile'||cat==='trainee')); /* (2026-11-07) AILES et TRAÎNÉES : les rayons classiques (boutique-classique.js) */BQFS.k='';} /* (2026-10-16, Sacha) les trois figures équipées en haut du rayon FIGURES (voir bqFigSelMaj) */
  if(cat==='figure')try{bqFigSelMaj(pan,true);if(BQ_PELLICULE)bqFigApres(pan,rail);}catch(e){console.warn('bqFigSel',e);} /* (2026-11-07) le rayon FIGURES a sa pellicule (boutique-figure.js : bqFigRailHtml, bqFigApres) */
  if(cat==='figure')try{filmJoue();}catch(e){} /* (2026-10-18) les films des cartes (voir LE FILM D'UNE FIGURE) */
  /* (clarté 14/10) des cartes restaient blanches : la file du studio photo s'arrête hors garage / sous `quiet` et ne repart qu'à la photo suivante — on la relance, et on re-demande ce qui manque */
  if(PHQ.q.length&&!PHQ.on){PHQ.on=true;requestAnimationFrame(photoTour);}
  else if(!PHQ.q.length&&!(performance.now()-(rail._phT||0)<500)){rail._phT=performance.now();if(rail.querySelector('[data-ph]:empty,[data-pha]:not(.ok),[data-phf]:not(.ok)'))bqPhotos(rail);} /* (2026-11-15, boutique iOS — audit du travail par image) deux fois par seconde au plus, plus à chaque image (un sélecteur à 3 parties sur toute la bande, la file vide = tout le temps au repos) : une carte restée blanche est redemandée en 0,5 s */
  bqBoutonMaj();
  if(BQC.on&&(cat==='aile'||cat==='trainee'))try{bcMaj(rail,cat);}catch(e){console.warn('bqc',e);} /* (2026-11-07) l'état des cartes suit l'équipement, les noms la largeur (boutique-classique.js) */
  if(VITM.on)try{vitrineEq(rail);}catch(e){} /* (2026-11-07) la caisse portée dit « ÉQUIPÉE » dans la grille (vitrine-miniature.js) */
  /* CE QU'ON REGARDE (2026-10-12, Léo : « le nom de la voiture et la rareté au-dessus de la voiture ; en dessous, les différents skins —
     coloris — de la voiture, pareil pour les ailes et les traînées ; pour l'instant ORIGINAL partout ») : #gBqNom suit la caisse (projeté au-
     dessus d'elle chaque image) ; #gBqSkins, sous elle, liste les COLORIS de l'objet (bqSkins) — une peinture n'en a pas : c'est un coloris. */
  const i=garageI,cur=bqCourant(),lim=false,te=document.getElementById('gBqTete'),nm=document.getElementById('gBqNom'),sk=document.getElementById('gBqSkins');
  const nk9=bqFigRien(cur)?'v:'+i:cur; /* (2026-11-13) le NOM de la scène : la caisse du plateau quand le rayon FIGURES n'a rien à montrer (voir bqFigRien) */
  const vu9=cur+(nk9!==cur?'#v':'')+(String(cur).indexOf('figure:')===0&&GBQ.figDir!=null?'@'+GBQ.figDir:'')+(cur==='v:'+chatPackI()&&carUnlockedVrai(chatPackI())?'*':''); // (2026-10-15) une figure à deux sens a deux cartes : la direction touchée fait partie de ce qu'on regarde (le cadre .sel suit la bonne)
  if(GBQ.vu!==vu9){GBQ.vu=vu9;let ri,nom;
    if(nk9[0]==='v'){const iv=+nk9.slice(2);if(m2Secrete(iv)){ri={c:'#ff3ec8',n1:'MISSION SECRÈTE'};nom='? ? ?';}else{ri=rarInfo(carRar(iv));nom=TR(CARS[iv].name);}}else{const o=bqCos(nk9);ri=rarInfo(cosmRar(o.cat,o.d));nom=o.d?TR(o.d.n):'';}
    nm.style.setProperty('--rc',ri.c);nm.classList.toggle('lim',lim);
    nm.querySelector('.bqRar').textContent=sansAcc(TR(ri.n1));nm.querySelector('.bqNom').textContent=sansAcc(String(nom));
    {let mt=nm.querySelector('.bqM2');if(!mt){mt=document.createElement('span');mt.className='bqM2';nm.appendChild(mt);} /* (2026-10-16) SE DÉBLOQUE : la mission, sa jauge — une secrète : rien (son étiquette dit déjà MISSION SECRÈTE) */
      let h9='';if(nk9[0]==='v'){const iv=+nk9.slice(2),m9=m2DeCaisse(iv);if(m9&&!carUnlockedVrai(iv))h9=m9.f==='secret'?'':m2DebloqueHtml(m9,true);
        if(!h9)h9=shArcHtml(iv,carUnlockedVrai(iv));} /* (2026-10-20, Sacha) le CHAT POP-TART : « + TRAÎNÉE ARC-EN-CIEL INCLUSE » sous son nom (voir shArcHtml) */
      else{const o9=bqCos(nk9),m9=o9&&o9.d&&m2DeHab(o9.cat,o9.d);if(m9&&!shopOwned(o9.cat,o9.d.id))h9=m2DebloqueHtml(m9,true);else if(o9&&o9.cat==='peinture'&&o9.d)h9=peintDefHtml(o9.d);else if(o9&&o9.cat==='trainee'&&o9.d&&o9.d.d)h9='<span class="tDesc">'+TR(o9.d.d)+'</span>';} /* (2026-11-05) une traînée : sa phrase — la caisse ne boost pas sur le plateau, c'est la carte et ces mots qui la vendent */ /* (2026-11-05) une peinture à défi : OU GAGNE-LA, sa jauge */
      mt.innerHTML=h9;mt.hidden=!h9;}
    {const L9=bqSkins(cur);sk.classList.toggle('vide',!L9.length);sk.querySelector('.bqSk').innerHTML=L9.map(function(x,n){return '<button class="bqS'+(n===0?' on':'')+'" data-s="'+x.id+'" style="--sc:'+x.c+'"><i></i><span>'+sansAcc(TR(x.n))+'</span></button>';}).join('');}
    rail.querySelectorAll('.bqK,.bcK').forEach(function(el){el.classList.toggle('sel',el.getAttribute('data-k')===cur&&(!el.hasAttribute('data-dir')||GBQ.figDir==null||+el.getAttribute('data-dir')===GBQ.figDir));});
    if(cat==='peinture'&&typeof bqNuancierSel==='function')bqNuancierSel(rail,cur); /* (2026-11-07) les pastilles du nuancier (boutique-peinture.js) */
    if(pan.classList.contains('bqaB')||pan.classList.contains('bqaC'))requestAnimationFrame(function(){bqaCentre(rail,rail.querySelector('.bqK.sel,.bcK.sel,.pN.sel,.pN.on,.pC.on'));if(GBQ.bords)GBQ.bords();});
}
  {const t=nm.querySelector('.bqLim em'),r=bqHebdoReste();if(t&&lim&&t.textContent!==r)t.textContent=r;}
  // LA PLACE : la colonne des rayons à gauche ; la boutique en bas (debout) ou à droite jusqu'en haut (couché)
  {const h9=document.documentElement,cs9=bqaVeut(VP.w,VP.h)&&VP.w>VP.h*1.2&&VP.h<560,col9=cs9?Math.round(Math.max(300,Math.min(520,VP.w*.54)))+'px':''; /* (2026-11-11) le sélectionneur couché passe la moitié de l'écran (54 % de la largeur) : le mode FOCUS (bqaFocus) le rapetisse quand on touche la caisse */ /* (2026-11-11) couché sur un téléphone : la barre RETOUR | JOUER se resserre à la largeur de la colonne (CSS, html.bqaCs) — la scène gagne ~90 px. Posé AVANT la mesure de la barre : la place se calcule sur la barre déjà resserrée, sans image intermédiaire */
   if(cs9&&h9._bqaCol!==col9){h9._bqaCol=col9;h9.style.setProperty('--bqaCol',col9);}if(h9.classList.contains('bqaCs')!==cs9)h9.classList.toggle('bqaCs',cs9);}
  const W=VP.w,H=VP.h,ac=document.getElementById('gAct'),tr=te.getBoundingClientRect(),arc=(GBQ.fa&&GBQ._arc0)||(GBQ._arc0=ac&&ac.getBoundingClientRect()) /* (2026-11-12) la colonne comprimée (bqaFocus) ne se remesure pas : sa boîte rétrécie refaisait la mise en page à chaque image */,cou=W>H*1.2;
  const bas=arc&&arc.height?arc.top:H-80,lay=W+'x'+H+':'+Math.round(bas)+':'+(arc?Math.round(arc.left):0)+':'+ong+':'+Math.round(tr.bottom)+':'+(bqaVeut(W,H)&&(cou||BQ_BANDEAU)?'A'+cat+(cou?(GBQ._arg||(GBQ._arg=te.querySelector('.bqArg'))||te).textContent.length:''):''); /* couché, les rayons se calent à droite du solde : sa longueur entre dans la clé */
  if(GBQ.lay!==lay){GBQ.lay=lay;GBQ._tard=1; /* (2026-12-12, optimisation finale) voir LA MESURE REMISE, plus bas */
    const UW=Math.round(Math.min(124,W*.31)),top=tr.bottom+(cou?12:14);une.style.left=cou?'calc(var(--sL,0px) + 16px)':'16px'; /* (2026-11-07, finition) la colonne des rayons sur la ligne de BOUTIQUE (16 px du bord, l'encoche comprise) : elle était à 12 px debout, 36 px couché */une.style.width=UW+'px';une.style.top=top+'px';let fond;
    const aG=arc&&arc.width?Math.round(arc.left)-2:14,aD=arc&&arc.width?Math.round(W-arc.right)-2:14; /* (2026-11-07, finition) les cartes (2 px de marge dans la liste) tombent d'aplomb sur le bouton d'action et RETOUR | JOUER : la grille débordait de 6 px de chaque côté (debout) et de 4 et 12 px (couché) */
    const A=bqaVeut(W,H)&&(cou||BQ_BANDEAU);document.documentElement.classList.toggle('bqA',A);const AB1=A&&(!cou||H<560); /* la BANDE : debout, et couché sur un téléphone (moins de 560 px de haut : une grille n'y montrait qu'une rangée) ; couché sur un grand écran, la colonne garde sa grille */pan.style.setProperty('--bqaC',(A&&!cou?bqaBande(H)-16:0)+'px'); /* la hauteur où une carte tient : les largeurs de la bande en découlent (CSS) */pan.classList.toggle('bqaB',AB1);pan.classList.toggle('bqa2',AB1&&cat==='peinture');pan.classList.toggle('bqaC',A&&cou);
    const BAND=!cou&&BQ_BANDEAU;une.classList.toggle('bandeau',BAND);une.setAttribute('aria-orientation',BAND?'horizontal':'vertical');
    if(BAND){une.style.left=aG+'px';une.style.width=Math.round(W-aG-aD)+'px';une.style.top=top+'px';}
    if(!cou){const ph=A?bqaHaut(cat,H):BAND?Math.round(Math.min(bas-10-(top+44+Math.max(160,Math.min(210,H*.24))),H*.56)):Math.round(Math.min(330,H*.4)); /* bandeau : la scène garde 160 à 210 px sous les touches, la liste prend le reste */pan.style.left=aG+'px';pan.style.right=aD+'px';pan.style.top=(bas-10-ph)+'px';pan.style.bottom=(H-bas+10)+'px';pan.classList.remove('cote');pan.classList.add('grille');fond=bas-10-ph-10;}
    else{const x0=A?(AB1&&arc&&arc.width?aG /* (2026-11-11) couché sur un téléphone, la colonne est d'aplomb sur RETOUR | JOUER : la caisse ne passe plus derrière les boutons, la bande montre deux à trois cartes */:Math.round(W-aD-(W<1000?Math.max(262,Math.min(292,W*.34)):Math.min(760,W*.42)))):Math.max(W*.5,arc&&arc.width?aG:W*.55-6);pan.style.left=x0+'px';pan.style.right='12px';pan.style.setProperty('--bqD',aD+'px');pan.style.top=Math.round(tr.top)+'px';pan.style.bottom=(H-bas+10)+'px';pan.classList.add('cote','grille');fond=H-12-(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sB'))||0);} /* (2026-10-17, session UI-REVUE) couché, la colonne des rayons s'arrête au-dessus de la barre d'accueil (FIGURES y entrait de 6 px) */
    const AC=A&&cou;une.classList.toggle('bqaCol',AC);
    if(AC){const xA=parseFloat(pan.style.left)||W*.6,yA=Math.round(tr.top);une.classList.add('bandeau');une.setAttribute('aria-orientation','horizontal');une.style.left=Math.round(xA)+'px';une.style.width=Math.round(W-aD-xA)+'px';une.style.top=yA+'px';pan.style.top=(yA+52)+'px';
      if(AB1){const ag=te.querySelector('.bqArg'),agr=ag&&ag.getBoundingClientRect(),xR=Math.max(xA,agr&&agr.width?Math.round(agr.right)+10:xA); /* les rayons s'arrêtent à droite du solde ; s'il ne reste pas la place de six touches, ils descendent sous la ligne du titre */
        une.classList.toggle('bqaSerre',W-aD-xR<284); /* moins de 284 px : les six touches se touchent (44 px chacune) au lieu de s'écarter */
        if(W-aD-xR>=262){une.style.left=xR+'px';une.style.width=Math.round(W-aD-xR)+'px';}else{const y9=Math.round(tr.bottom)+6;une.style.top=y9+'px';pan.style.top=(y9+52)+'px';}}
      if(AB1){const dispo=(bas-10)-(parseFloat(pan.style.top)||yA+52)-16,lg=W-aD-xA-(cat==='figure'?62:0);pan.style.setProperty('--bqaC',Math.round(Math.max(72,Math.min(dispo,cat==='peinture'?150:(lg-38)/(cat==='figure'?1.6:2.1))))+'px');}} /* la carte tient dans la hauteur de la colonne, et il en tient deux et demie de front */ /* (2026-11-11, Sacha : « rien sur vercel », capture couché à l'appui) couché, les rayons montent en rangée au-dessus de la liste, sous le pouce droit : la colonne de gauche disparaît, la scène prend toute la gauche */
    if(!(AC&&AB1))une.classList.remove('bqaSerre');
    if(BAND||AC){une.classList.remove('duo');une.style.setProperty('--cH','44px');une.style.setProperty('--cG','4px');}else bqRayons(une,fond-top);
    if(A&&!cou)une.style.top=Math.round(bas-10-bqaHaut(cat,H)-50)+'px'; /* (2026-11-10, version A) debout, les rayons se posent sur la bande qu'ils commandent : sous le pouce, et la scène gagne le haut */
    garLibre._r=null;}
  /* LA MESURE REMISE (2026-12-12, optimisation finale) — MESURÉ (390 × 844) : à l'ouverture du rayon PEINTURES, l'image qui vient de replacer la liste et les rayons (GBQ.lay changé) les remesurait
     aussitôt : une SECONDE mise en page d'affilée, 20 ms au Mac (83 pastilles). Cette image-là garde les boîtes d'avant ; la suivante les relit, la page déjà mise en place. Pas pendant le focus. */
  {const tard9=GBQ._tard===1&&!GBQ.fa,fz9=(GBQ.fa||tard9)&&GBQ._pr0&&GBQ._ru0,pr=fz9?GBQ._pr0:(GBQ._pr0=pan.getBoundingClientRect()),ru=fz9?GBQ._ru0:(GBQ._ru0=une.getBoundingClientRect()),SH=0,sb=cou?H-14:pr.top-10;GBQ._tard=(tard9&&fz9)?2:0;
   const BD=!cou&&une.classList.contains('bandeau'),AC9=cou&&une.classList.contains('bqaCol');if(GBQ.s161&&GBQ.s161.visible===(BD||AC9))GBQ.s161.visible=!(BD||AC9); /* le 1.61 du mur tombait derrière BOUTIQUE et le bandeau : debout, il se retire (couché, il reste) */
   sk.style.left=(BD?12:ru.right+6)+'px';sk.style.right=(W-(cou?pr.left-8:W-12))+'px';sk.style.top=(sb-40)+'px';
   const A9=pan.classList.contains('bqaB')||pan.classList.contains('bqaC'),AB=pan.classList.contains('bqaB');
   GBQ.zone=cou?{cote:true,x0:pr.left /* (2026-11-13) la place du REPOS, même pendant le focus : c'est l'objectif (bqaFocusCam) qui amène la caisse au milieu, le cadrage ne court plus après */,g:AC9?Math.max(8,tr.left-6):ru.right+8,y0:tr.bottom+(A9?(AC9?14:34):44),y1:sb-SH}:BD?(AB?{g:12,d:W-12,y0:tr.bottom+24,y1:ru.top-8,band:tr.bottom}:{g:12,d:W-12,y0:ru.bottom+40,y1:sb-SH,band:ru.bottom}):{g:ru.right+6,d:W-12,y0:tr.bottom+44,y1:sb-SH};bqaFlPlace(A9);}
  // le nom flotte AU-DESSUS de la caisse (son toit, projeté), sans sortir de sa place
  {const v=GBQ._vn||(GBQ._vn=new THREE.Vector3()),G=garGabarit();carGroup.getWorldPosition(v);v.y+=G.H*1.1+.5;v.project(camera);
   const z=GBQ.zone,m9=nm.querySelector('.bqM2'),mw9=m9?Math.max(110,Math.round((z.cote?z.x0-8:(z.d||W-12))-(z.g||0)))+'px':'';if(m9&&m9.style.width!==mw9)m9.style.width=mw9;
   {const lw9=Math.max(110,Math.round((z.cote?z.x0-8:(z.d||W-12))-(z.g||0)))+'px';if(nm.style.maxWidth!==lw9)nm.style.maxWidth=lw9;} /* (2026-11-07, Sacha, photo à l'appui : « là ça se superpose ») LE BLOC ENTIER est borné à la place libre : SE DÉBLOQUE (150 px au moins) et sa jauge (180 px au moins) passaient sous la liste et le bouton VOIR LA MISSION sur un écran couché */ /* (2026-10-17, Sacha) SE DÉBLOQUE prend TOUTE la place libre à côté des rayons (couché : jusqu'à la grille, qu'il ne passe plus — le compteur passait dessous ; debout : il tenait sur 180 px, quatre lignes) */
   {const nn=nm.querySelector('.bqNom'),aw9=Math.round((z.cote?z.x0-8:(z.d||W-12))-(z.g||0)),L9=nn.textContent.length,k9=aw9+':'+L9; /* (2026-11-05, finition — MESURÉ 667×375 : 85 noms de caisses sur ~180 passaient sous la grille ou sur les rayons, « LA PIZZA EXPRESS » 240 px dans 163) LE NOM TIENT DANS SA PLACE : le corps descend (1 em + 1 px par lettre) jusqu'à 10 px, puis le nom passe sur deux lignes */
     if(nn._k9!==k9){nn._k9=k9;nn.style.fontSize='';nn.style.whiteSpace='';nn.style.maxWidth='';const base9=parseFloat(getComputedStyle(nn).fontSize)||13,fit9=Math.floor((aw9-8)/Math.max(1,L9))-1;
       if(aw9>40&&fit9<base9){if(fit9>=10)nn.style.fontSize=fit9+'px';else{nn.style.fontSize='10px';nn.style.whiteSpace='normal';nn.style.maxWidth=(aw9-8)+'px';nn.style.textAlign='center';}}}}
   const w2=nm.offsetWidth/2,x=Math.max((z.g||0)+w2,Math.min((z.cote?z.x0-8+bqaFocusRendu():z.d)-w2,(v.x*.5+.5)*W)),y=Math.max(z.band?z.band+6:tr.bottom+8,(.5-v.y*.5)*H-nm.offsetHeight-8);
   {const X9=Math.round(x)+'px',Y9=Math.round(y)+'px';if(nm._x!==X9){nm._x=X9;nm.style.left=X9;}if(nm._y!==Y9){nm._y=Y9;nm.style.top=Y9;}}} /* (2026-11-13, optimisation) écrit seulement quand il bouge ; borné à la place que la colonne rend pendant le focus */
}
function bqSkins(k){if(!k)return [];if(k[0]==='v'&&m2Secrete(+k.slice(2)))return [];if(k[0]!=='v'){const c=k.slice(0,k.indexOf(':'));if(c==='peinture')return [];} // une peinture EST un coloris
  return [{id:'original',n:'ORIGINAL',c:'linear-gradient(135deg,#fff,#d9dde3)'}];} // (2026-10-12) aucun skin n'est encore dessiné : chaque voiture, aile, traînée a son ORIGINAL
function bqTourne(cat){if(GAR_TAB_ANG[cat]==null||!garageOn||GAR.go)return;garTourneVers(GAR_TAB_ANG[cat]);GBQ.lan=null;GBQ.yawV=0;GBQ.yawGo=1;} // (2026-10-24, Léo : « quand on sélectionne, ça ne tourne pas vers l'autre ») rayon ou objet touché : le plateau ET le lacet laissé par le doigt reviennent face à ce qu'on habille
function bqEssaie(k){if(String(k).indexOf('figure:')===0){GBQ.figK=k;garFigEssai(k.slice(7),bqFigDir(k.slice(7)));try{gShopJour();}catch(e){}GBQ.ck='';return;}GBQ.figK=null; // (2026-10-14) une FIGURE : la caisse la fait sur le plateau
  // toucher = ESSAYER (2026-10-12, Léo : « à droite un bouton ÉQUIPER / DÉSÉQUIPER / ACHETER qui change en fonction ») : c'est le bouton qui équipe (bqAction)
  if(k[0]==='v'&&m2Secrete(+k.slice(2))){GBQ.sec=+k.slice(2);if(SHOP.tab!=='voiture')shopTab('voiture');GBQ.vu=-1;GBQ.ck='';return;}GBQ.sec=null; /* (2026-10-16) une SECRÈTE n'est jamais construite : le plateau se vide (garageRender la tait) */
  if(k[0]==='v'){const i=+k.slice(2);if(SHOP.tab!=='voiture')shopTab('voiture');bqTourne('voiture');if(i!==garCibleI()){garageSaute(i); /* (2026-11-15) la cible de la bascule en cours, pas l'ancienne caisse : revenir à celle d'origine pendant le rideau compte */try{bqGeste('voiture');}catch(e){}}}
  else{const o=bqCos(k),j=COSM[o.cat].indexOf(o.d);if(SHOP.tab!==o.cat)shopTab(o.cat);bqTourne(o.cat);if(j>=0){SHOP.i[o.cat]=j; /* (2026-10-14, UX 8) la clé COURANTE se pose AU TOUCHER : le geste du bras ne pose la pièce qu'à 0,71 s, et ACHETER/ÉQUIPER agissait sur l'objet d'AVANT */ bqOutil(o.cat,'essai',o.d,function(){shopShow(o.cat,j);try{gShopJour();}catch(e){}});}} // (2026-10-13) LES BRAS D'ATELIER posent la pièce (voir bqOutil)
  try{gShopJour();}catch(e){}GBQ.ck='';}
/* LE BOUTON QUI CHANGE (#gBqBtn, à droite de RETOUR) : ACHETER (+ le prix) · ÉQUIPER · DÉSÉQUIPER (un habillage équipé, sauf celui d'origine) ·
   ÉQUIPÉE (la caisse que tu as) · À GAGNER (défi : il le dit) — il remplace ACHETER de la console en boutique */
/* (2026-10-14, ticket boutique P1) LE BOUTON DIT L'ÉTAT AVANT LE TOUCHER : caisse / habillage / figure à pièces trop chère : « IL TE MANQUE $ 49,6 k »
   + mini-jauge (la banque / le prix), inactif — plus de toast sombre APRÈS le toucher. */
function bqManque(k){
  let prix=0;
  if(k[0]==='v'){const i=+k.slice(2),u=CAR_UNLOCK[i]||{};if(!(carUnlockedVrai(i)||(SAVE.d.equipped|0)===i)&&u.k!=='premium'&&u.p)prix=u.p;}
  else{const o=bqCos(k),d=o&&o.d;if(d&&d.p){if(o.cat==='figure'){if(!figPossede(d.id))prix=d.p;}else if(!shopOwned(o.cat,d.id))prix=d.p;}}
  if(prix&&bank()<prix)return {e:'manque',t:'IL TE MANQUE',p:bqPxT(Math.ceil(prix-bank())),j:Math.max(0,Math.min(1,bank()/prix))};
  return null;}
/* LES RAYONS TIENNENT DANS LEUR PLACE (2026-10-15) : une ligne par rayon, de 44 à 52 px (la cible du pouce), l'écart se resserre d'abord ;
   s'il n'y a pas la place de six lignes de 44 px (petit téléphone, couché bas), deux colonnes de carrés, pictogramme seul (le nom reste dans aria-label) */
function bqRayons(el,dispo){const n=el.children.length||1;let g=6,h=Math.floor((dispo-g*(n-1))/n);if(h<46){g=4;h=Math.floor((dispo-g*(n-1))/n);}
  const duo=h<44;if(duo){g=8;const r=Math.ceil(n/2);h=Math.floor((dispo-18-g*(r-1))/r);} /* 18 px : la ligne du nom du rayon ouvert sous les carrés */
  h=Math.max(44,Math.min(duo?56:52,h));el.classList.toggle('duo',duo);el.style.setProperty('--cH',h+'px');el.style.setProperty('--cG',g+'px');}
/* RIEN À MONTRER AU RAYON FIGURES (2026-11-13, boutique perfectionnée) : aucune figure touchée, et celle que bqCourant donnerait n'est pas du geste visé
   (elle n'est pas dans la liste) — le bouton dit « TOUCHE UNE FIGURE » (bqaVide) et la scène nomme la caisse du plateau (garBqPanneau), plus « TAIL WHIP » sans rien autour */
function bqFigRien(k){return !!(GBQ.panOn&&GBQ.cat==='figure'&&!GBQ.figK&&!(String(k).indexOf('figure:')===0&&document.documentElement.classList.contains('bqA')&&(FSEL.dir<0||figPeut(k.slice(7)).indexOf(FSEL.dir)>=0)));}
function bqEtat(){const k=bqCourant();if(!k)return null;
  if(bqFigRien(k))return null; /* (2026-11-11) version A : la figure AFFICHÉE (son nom sur la scène, sa carte cerclée) a son bouton dès l'entrée dans le rayon — l'écran ne dit plus « TAIL WHIP » sans rien proposer */ /* (2026-11-05, Sacha : « on a toujours le bouton de l'écran peinture ») rayon FIGURES, aucune figure touchée : bqCourant retombe sur la caisse du plateau et le bouton vendait ACHETER 3 € la voiture — pas de figure, pas de bouton */
  {const m9=bqManque(k);if(m9)return m9;} // (2026-10-14, boutique P1) pas assez d'argent : voir bqManque
  if(k[0]==='v'){const i=+k.slice(2),u=CAR_UNLOCK[i]||{},eq=(SAVE.d.equipped|0)===i,a=carUnlockedVrai(i)||eq;
    if(eq)return {e:'eq',t:'ÉQUIPÉE'};if(a)return {e:'equip',t:'ÉQUIPER'};
    if(u.k==='mis'){const m9=m2Def(u.id);return m9&&m9.f==='secret'?{e:'sec',t:'MISSION SECRÈTE'}:{e:'mis',t:m2Pret(u.id)?'RÉCUPÈRE':'VOIR LA MISSION',m:u.id};} // (2026-10-16) LES MISSIONS v2 · (2026-10-31) réussie : RÉCUPÈRE sur place (m2VaMission → m2PrendIci)
    if(u.k==='premium')return {e:'achat',t:'ACHETER',p:prixTxt(i,u.eur)};if(u.p)return {e:'achat',t:'ACHETER',p:bqPxT(u.p)};return {e:'defi',t:'À GAGNER'};}
  const o=bqCos(k),d=o.d;if(!d)return null;
  if(o.cat==='figure'){if(!figPossede(d.id))return {e:'achat',t:'ACHETER',p:bqPxT(d.p)}; // (2026-10-14) une figure : on l'a, ou on l'achète
    if(!FIGV2.on)return {e:'eq',t:'ACQUISE'};
    const dir9=bqFigDir(d.id);if(GBQ.panOn&&GBQ.cat==='figure'&&BQ_PELLICULE&&typeof bqFigCarte==='function'&&figSlots()[dir9]!==d.id)return {e:'eq',t:'À TOI'}; /* (2026-11-07, passe finale) la pellicule : ÉQUIPER vit sur l'AFFICHE (un toucher, dans son emplacement) ; le grand bouton reste l'achat */ // (2026-10-31, clarté boutique) le bouton montre l'icône de CET emplacement : sur une figure à deux sens, on sait où elle va se ranger avant de toucher
    return figSlots()[dir9]===d.id?{e:'eq',t:'ÉQUIPÉE',dir:dir9}:{e:'figeq',t:'ÉQUIPER',dir:dir9,rem:fsRem(d.id,dir9)};} // (2026-11-05) le bouton dit AVANT le toucher ce que l'équipement remplace (rem) // (2026-10-15, les directions) dans la direction de SA carte : on en change en ÉQUIPANT une autre de cette direction, on ne la retire plus
  const a=shopOwned(o.cat,d.id),eq=shopEqD(o.cat)===d,j=COSM[o.cat].indexOf(d);
  if(a&&eq)return j>0?{e:'desequip',t:'DÉSÉQUIPER'}:{e:'eq',t:'ÉQUIPÉE'};if(a)return {e:'equip',t:'ÉQUIPER'};
  if(d.mis2)return {e:'mis',t:m2Pret(d.mis2)?'RÉCUPÈRE':'VOIR LA MISSION',m:d.mis2}; // (2026-10-16) LES MISSIONS v2
  if(d.pack==='chat'&&!carEnVente(chatPackI()))return {e:'defi',t:'INDISPONIBLE'}; // (2026-11-13) le chat n'est plus en boutique : sa traînée ne mène plus nulle part
  if(d.pack==='chat'){const u9=CAR_UNLOCK[chatPackI()]||{};return {e:'chat',t:'AVEC LE CHAT',p:u9.eur?prixTxt(chatPackI(),u9.eur):''};} // (2026-10-18 soir) l'ARC-EN-CIEL : il mène à l'offre du chat (voir chatPackI)
  if(d.eur)return {e:'achat',t:'ACHETER',p:prixTxt(o.cat+':'+d.id,d.eur)};if(d.p)return {e:'achat',t:'ACHETER',p:bqPxT(d.p)};return {e:'defi',t:'À GAGNER'};}
/* ===== LE BOUTON ATTEND LA CAISSE CHOISIE (2026-11-15, boutique iOS — deux audits indépendants, REPRODUIT au banc : la caisse A sur le plateau, la carte B touchée, ACHETER
   tapé 90 ms après → A achetée et équipée, le plateau finit sur B) la caisse choisie n'arrive sur le plateau qu'au milieu de la bascule (garage-rendu.js, 0,34 s) ; d'ici là
   garageI, donc le bouton et ACHETER (#gBuy → carBuy(garageI)), visent encore l'ancienne. Tant qu'une caisse est en route (bascule dans sa 1re moitié, bande qui roule
   ou tirée au doigt), le bouton ne fait rien : au plus ~0,35 s, puis il agit sur la caisse que la bande montre. Les habillages posent déjà leur clé au toucher (bqEssaie). */
function garCibleI(){return (GAR.sw&&!GAR.sw.fait)?GAR.sw.to:garageI;} /* la caisse que le plateau VA montrer */
function bqCourantVise(){const k=bqCourant();return (k&&k[0]==='v'&&GBQ.sec==null&&GAR.sw&&!GAR.sw.fait)?'v:'+GAR.sw.to:k;}
function bqBascule(){if(GAR.sw&&!GAR.sw.fait)return true;const rl=document.querySelector('#gBqPan .bqRail');return !!(rl&&rl.querySelector('.bqK.vo')&&(rl.classList.contains('bqaRoule')||rl.classList.contains('bqaTire')));}
function bqAction(){const s=bqEtat(),k=bqCourant(),bt=document.getElementById('gBqBtn');if(!s||!k)return;
  if(k[0]==='v'&&bqBascule())return; /* voir LE BOUTON ATTEND LA CAISSE CHOISIE */
  if(s.e==='manque'){if(bt)gSecoue(bt);uiClic('refus');return;} // (2026-10-14, charte 6) l'état se lit AVANT le toucher : ni toast, ni achat
  if(s.e==='achat'&&k.indexOf('figure:')===0){figAchete(k.slice(7),bt);return;} // (2026-10-14) acheter une FIGURE
  if(s.e==='figeq'||s.e==='figdes'){const id9=k.slice(7),c9=bqFigDir(id9);figEqToast(id9,c9);GBQ.rk='';try{gShopJour();}catch(e){}try{garFigEssai(id9,c9);}catch(e){}hap(8);if(s.e==='figeq')bqParcours('figure',1500);return;} // (LES FIGURES v2) un emplacement
  if(s.e==='achat'){const b=$('gBuy');if(b)b.click();try{uiGarde(450);}catch(e){}return;} /* (2026-12-09, passe debug Vercel) le 2e tap d'un double-tap sur ACHETER (aile, peinture en argent du jeu) tombait sur DÉSÉQUIPER et retirait l'objet tout juste payé : on avale les vrais clics 450 ms, comme aux changements d'écran */
  if(s.e==='equip'){if(k[0]==='v'){const i=+k.slice(2);if(garEquipeCaisse(i)){garageShow(i);bqParcours('voiture',900);}}else{const o=bqCos(k),j=COSM[o.cat].indexOf(o.d);if(garEquipeHabit(o.cat,j)){shopShow(o.cat,j);try{bqOutil(o.cat,'serre',o.d,null);}catch(e){}bqParcours(o.cat,900);}}try{hap(8);}catch(e){}return;}
  if(s.e==='desequip'){const o=bqCos(k),j=COSM[o.cat].indexOf(o.d);bqOutil(o.cat,'retire',o.d,function(){if(shopEquip(o.cat,0)){SHOP.prev=null;try{buildCar(CARS[equippedCar()]);}catch(e){}shopShow(o.cat,j);try{if(SONV2)sfx('ui.off');}catch(e){}}try{gShopJour();}catch(e){}});try{hap(6);}catch(e){}return;}
  if(s.e==='mis'){m2VaMission(s.m);return;} // (2026-10-16) VOIR LA MISSION : l'écran MISSIONS, la mission suivie
  if(s.e==='chat'){const ci=chatPackI();if(ci<0)return;GBQ.cat='achat';GBQ.ong='cat';GBQ.rk='';bqEssaie('v:'+ci);uiClic('nav');return;} // (2026-10-18 soir) AVEC LE CHAT : l'offre du chat, rayon ACHAT
  if(s.e==='sec'){if(bt)gSecoue(bt);uiClic('refus');return;}
  if(s.e==='defi'){if(bt)gSecoue(bt);uiClic('refus');if(k[0]==='v')toast(pxi('verrou')+' '+String(carUnlockText(+k.slice(2))).replace(/</g,'&lt;'));return;}
  try{uiClic('nav');}catch(e){}
  if(s.e==='eq')bqParcours(GBQ.cat,160);} /* (2026-12-12, LE PARCOURS) ÉQUIPÉE ✓ : le joueur garde ce qu'il a — la touche le mène au rayon suivant */
/* ===== LE PARCOURS (2026-12-12, Sacha : « tu choisis ta voiture, ça t'amène directement dans l'onglet suivant : ta peinture, tes ailes, ta figure — automatique — et une fois ta figure choisie, tu arrives dans la boutique ») =====
   Un objet ÉQUIPÉ par le bouton d'action (une caisse, une peinture, une aile, une figure posée sur un geste) fait passer au rayon suivant, dans l'ordre des touches (BQ_CATS : VOITURES,
   PEINTURES, AILES, FIGURES, puis ACHAT, le caddie). Le bouton ÉQUIPÉE ✓ (ce que le joueur porte déjà) y mène aussi, tout de suite. `ms` : le temps de voir le geste (les bras qui serrent, la caisse qui change, la figure essayée). Rien si le joueur a changé de
   rayon ou quitté la boutique entre-temps ; le passage est le toucher de la touche elle-même (même son, même garde). Retirer un objet ou acheter n'avance pas. `?sans=parcours` = rester sur le rayon. */
const BQ_PARCOURS=!/[?&]sans=[^&]*parcours/.test(location.search);
function bqParcours(cat,ms){if(!BQ_PARCOURS)return;const i=BQ_CATS.findIndex(function(c){return c[0]===cat;}),n=i>=0&&BQ_CATS[i+1];if(!n)return;
  const j=bqParcours._j=(bqParcours._j|0)+1;let essais=0;
  const va=function(){if(bqParcours._j!==j||!garageOn||!GBQ.on||!GBQ.panOn||GBQ.cat!==cat)return; /* un autre choix, un autre rayon, la boutique quittée : on ne tire pas le joueur ailleurs */
    const b=document.querySelector('#gBqCats button[data-c="'+n[0]+'"]');if(!b)return;b.click();
    if(GBQ.cat===cat&&++essais<6)setTimeout(va,220);}; /* la touche a refusé (une transition, la garde des clics) : on réessaie un peu */
  setTimeout(va,ms||900);}
/* LES FIGURES AU SHOP ET À L'INVENTAIRE (2026-10-14) — possédées : SAVE.d.figs ; achetées en pièces (la banque) ; toucher = la caisse la fait */
function figAchat(i){const d=COSM.figure[i];if(!d||!d.p)return {ok:false,raison:'pas-a-vendre'};if(figPossede(d.id))return {ok:false,raison:'deja-possedee'};
  if(bank()<d.p)return {ok:false,raison:'fonds-insuffisants',manque:d.p-bank()};
  SAVE.d.bank=bank()-d.p;if(!Array.isArray(SAVE.d.figs))SAVE.d.figs=['tailwhip'];SAVE.d.figs.push(d.id);SAVE.flush();return {ok:true,paye:d.p};}
function figPossede(id){if(cousin())return !!(window.FIG&&FIG.par[id]); // (2026-10-14) LE CODE COUSIN : toutes les figures
const L=SAVE.d.figs;return id==='tailwhip'||(Array.isArray(L)&&L.indexOf(id)>=0);} // (2026-10-15) le TAIL WHIP offert d'office ; le tonneau des anciennes sauvegardes reste dans leur liste
function figAchete(id,bt){const f=window.FIG&&FIG.par[id];if(!f||figPossede(id))return false;
  if(bank()<f.p){if(bt)gSecoue(bt);uiClic('refus');toast(pxi('piece')+' '+sansAcc(TR('IL MANQUE'))+' '+fmtC(Math.ceil(f.p-bank())));return false;}
  SAVE.d.bank=bank()-f.p;if(!Array.isArray(SAVE.d.figs))SAVE.d.figs=['tailwhip'];SAVE.d.figs.push(id);SAVE.flush();
  const c9=bqFigDir(id);if(FIGV2.on)try{figEquipe(id,c9);}catch(e){} // (LES FIGURES v2) achetée = ÉQUIPÉE — (2026-10-15) dans la direction de la carte touchée, à la place de celle qui y était
  try{if(SONV2){sfx('ui.achat');if(!REDUCED_MOTION)sfx('ui.tampon',{t:.266});}}catch(e){}try{gTampon(sansAcc(TR('À TOI !')));}catch(e){}hap([10,40,10]);GBQ.rk='';garFigEssai(id,c9);return true;} /* (2026-10-14, session SON) le même « À TOI ! » que l'achat d'une peinture ou d'une caisse : le même tampon qui s'abat (il manquait à la figure) */
const GFIG={lect:null,t:0,D:0,corps:null,pl:null,pulse:0,kick:0,vu:0}; // pl : le plan du saut en cours (garage-saut.js) · pulse : l'anneau du plateau qui s'allume à la pose · kick : le choc de la pose (0 → 1,3)
/* (2026-10-14, LES FIGURES v2) un emplacement pris ou rendu, et ce qu'on en dit */
function figEqToast(id,c){const f=window.FIG&&FIG.par[id];if(!f)return;const av=figSlots().slice(),r=figEquipe(id,c);if(!r)return;const F=FIG_FAM[r.slot],fam=pxi(F[2])+' '+sansAcc(TR(F[0])); // (2026-10-15, les directions) équiper dans la direction c (sans c : la 1re libre, voir figEquipe) ; le toast dit la DIRECTION (le geste)
  if(!r.deja){try{if(SONV2)sfx('ui.equipe');}catch(e){}
    fsMontre(id,r,av);} /* (2026-11-05) la puce « ANNULER » (figures-selecteur.js) remplace le toast : le même texte, plus le retour en arrière */
  else{uiClic('nav');if(!(INV&&INV.on))toast(pxi('rotation')+' '+sansAcc(TR(f.n))+' · '+sansAcc(TR('ÉQUIPÉE'))+' · '+fam);}} // déjà là : une par direction, toujours — on en change en équipant une autre de cette direction
function figEquipee(id){return figSlots().indexOf(id);} // son 1er emplacement (0 avant · 1 arrière · 2 côté), −1 sinon
function garFigEssai(id,c,libre){let f=window.FIG&&FIG.par[id];if(!f)return;if(c!=null&&c<2&&FIG.oriente)f=FIG.oriente(f,FIG_DIR[c]);
  GFGOM.p=null;GFIG.plat=!!(f.m&&f.m.length&&f.m.every(function(m){return m.a&&Math.abs(+m.a[1]||0)>.9;})); /* (2026-10-22, Sacha : « le tail whip à l'inventaire, la caisse décolle ; il faut que ça reste sur le sol, avec une trace de pneus comme les donuts ») une figure À PLAT (tail whip, toupie) reste POSÉE : pas de saut, et les pneus marquent le plateau */
  if(!libre&&!BRAS_FIG&&(brasVoulu()||brasBqVoulu())&&!figPosee()){if(GFIG.corps)GFIG.corps.vide();if(GFIG.lect)GFIG.lect.vide();GFIG.D=0;BRB.libre={id:id,c:c,t:.5};return;} // (19/10 soir) pas encore posée (pinces, bras d'argent qui rentrent) : elle la fera dès qu'elle l'est (brasTick)
  if(!libre&&BRAS_FIG&&(brasVoulu()||brasBqVoulu())){if(brasBqVoulu())BRB.bqVeut=true;if(GFIG.corps)GFIG.corps.vide();if(GFIG.lect)GFIG.lect.vide();GFIG.D=0;const r9=brasFigure(f);if(r9===true)return;if(r9==='libre'){BRB.libre={id:id,c:c,t:.5};return;}} // (2026-10-19) à l'inventaire, LE BRAS DES FIGURES la fait (sans plan sûr : il se range d'abord, puis elle la fait seule) // (2026-10-15) la caisse la fait dans le sens de la carte (le rodéo avant ≠ le rodéo arrière)
  if(FIGV2.on&&FIG.Corps){figSautRaz();GFIG.pl=null;try{GFIG.pl=FIG_SAUT.on?figPlan(f,GFIG.plat):null;}catch(e){GFIG.pl=null;console.warn('figPlan',e);} /* (2026-10-23) LE VRAI SAUT : un plan joué à l'horloge du jeu (voir garage-saut.js) — sans lui (erreur), l'ancien Corps vivant ci-dessous */
    if(GFIG.pl){if(GFIG.corps)GFIG.corps.vide();GFIG.t=0;GFIG.D=GFIG.pl.D;GFIG.vu=performance.now();try{if(SONV2){sfx('turbo.mini',{vol:-6,t:GFIG.pl.tA});GSON9=true;}}catch(e){}return;}
    if(!GFIG.corps)GFIG.corps=new FIG.Corps();const C=GFIG.corps;C.vide();C.lance(f,1,f.D*1.2);C.evts.length=0;GFIG.t=0;GFIG.D=f.D*1.2*(FIG.PHY.elan?1:1/.85)+.6; /* (2026-10-15 soir) le coup net : la figure en f.D × 1,2, puis le planté */
    try{if(SONV2){sfx('turbo.mini',{vol:-6});GSON9=true;}}catch(e){}return;} // (LES FIGURES v2) la caisse fait la figure en vraie physique : explosion, élan, planté
  if(!GFIG.lect)GFIG.lect=new FIG.Lecteur();GFIG.lect.vide();GFIG.lect.lance(f,1,f.D*1.25);GFIG.t=0;GFIG.D=f.D*1.25;
  try{if(SONV2){sfx('fig.vrille',{st:2});GSON9=true;}}catch(e){}}
function garFigTick(dt){garFigPas(dt);try{figOmbre();}catch(e){if(!garFigTick._w){garFigTick._w=1;console.warn('figOmbre',e);}}} // (2026-10-23) chaque image du garage : la figure, puis l'ombre de la caisse là où elle est (voir garage-ombre.js)
function garFigPas(dt){
  {const e9=Math.exp(-Math.min(dt,.05)*8);GFIG.pulse*=e9;GFIG.kick*=e9;if(GFIG.pulse<.003)GFIG.pulse=0;if(GFIG.kick<.003)GFIG.kick=0;} // (2026-10-23) l'éclat de la pose retombe
  if(brasTick(dt))return; // (2026-10-19) LE BRAS DES FIGURES tient la caisse
  if(GFIG.pl&&GFIG.D>0&&figSaut(dt))return; // (2026-10-23) LE VRAI SAUT (garage-saut.js)
  if(GFIG.corps&&GFIG.D>0){const C=GFIG.corps,d9=GFIG.gel!=null?Math.max(0,Math.min(dt,.05,GFIG.gel-GFIG.t)):Math.min(dt,.05);GFIG.t+=d9;C.budget=Math.max(0,GFIG.D-GFIG.t);C.tick(d9);C.evts.length=0; // (LES FIGURES v2) — (banc) GFIG.gel : l'horloge s'arrête à cet instant (voir dbgFigGel)
    const x=Math.min(1,GFIG.t/GFIG.D),hc=(CARS[equippedCar()].h||1.3)*.5,q=C.q;if(!GFIG.plat)carGroup.position.y+=1.5*Math.sin(Math.PI*x);
    VEQ.pv.set(0,hc,0).applyQuaternion(carGroup.quaternion);VEQ.qr.set(q[0],q[1],q[2],q[3]);carGroup.quaternion.multiply(VEQ.qr);
    VEQ.pv2.set(0,hc,0).applyQuaternion(carGroup.quaternion);carGroup.position.add(VEQ.pv).sub(VEQ.pv2);
    if(GFIG.plat)try{garFigGomme(d9,true);}catch(e){}
    if(x>=1&&!C.occupe()&&C.ecart()<.01){C.vide();GFIG.D=0;}return;}
  const L9=GFIG.lect;if(!L9||!L9.occupe())return;L9.tick(Math.min(dt,.05));GFIG.t+=Math.min(dt,.05);
  const x=Math.min(1,GFIG.t/GFIG.D),hc=(CARS[equippedCar()].h||1.3)*.5,lev=GFIG.plat?0:1.5*Math.sin(Math.PI*x); // elle saute du plateau, tourne, se repose
  carGroup.position.y+=lev;VEQ.pv.set(0,hc,0).applyQuaternion(carGroup.quaternion);
  VEQ.qr.set(L9.q[0],L9.q[1],L9.q[2],L9.q[3]);carGroup.quaternion.multiply(VEQ.qr);
  VEQ.pv2.set(0,hc,0).applyQuaternion(carGroup.quaternion);carGroup.position.add(VEQ.pv).sub(VEQ.pv2);
  if(GFIG.plat)try{garFigGomme(Math.min(dt,.05),true);}catch(e){}}
/* (banc, 2026-10-23) LES CROCHETS DE LA FIGURE DU GARAGE : `dbgFigEssai(id,c)` la lance (c : 0 avant · 1 arrière · 2 côté) et rend sa durée ; `dbgFigEtat()`
   dit où elle en est (horloge du jeu, pas celle du mur) ; `dbgFigGel(t)` arrête son horloge à t s (null = elle repart) pour photographier un instant exact. */
window.dbgFigEssai=function(id,c){garFigEssai(id,c==null?-1:c);return {D:+GFIG.D.toFixed(3),plat:!!GFIG.plat,plan:window.dbgFigPlan?window.dbgFigPlan():null};};
window.dbgFigEtat=function(){const o=GBQ.omb;return {t:+GFIG.t.toFixed(3),D:+GFIG.D.toFixed(3),plat:!!GFIG.plat,gel:GFIG.gel==null?null:GFIG.gel,omb:o?{vis:!!(o.visible&&GBQ.grp&&GBQ.grp.visible),y:+o.position.y.toFixed(3),x:+o.position.x.toFixed(3),z:+o.position.z.toFixed(3),s:[+o.scale.x.toFixed(2),+o.scale.y.toFixed(2)],o:+o.material.opacity.toFixed(2)}:null};};
window.dbgFigGel=function(t){GFIG.gel=t==null?null:+t;return GFIG.gel;};
/* ===== L'ACHAT SE VOIT DANS LA BOUTIQUE (2026-11-07, Sacha : « une boutique pro, game designer senior » — passe finale) =====
   Un achat en pièces débitait sans rien montrer : le tampon « À TOI ! » et l'éclat partent sur la fiche du garage (#gCard), CACHÉE en
   boutique ; seul le bouton passait à ÉQUIPÉE. Les sons (ui.achat, ui.tampon) partaient déjà : on n'en ajoute aucun. Ici, le même retour
   dans TOUS les rayons : le tampon d'or « À TOI ! » s'abat sur l'objet acheté (carte, pastille, voie, vignette, affiche) avec son éclat
   de pixels, et l'argent (#gBqArg) dit ce qui est parti (« − $ 40 000 ») pendant qu'il descend. Écouté avant le bouton (capture) : on note
   l'objet et la banque, puis on regarde ce qui a changé ; un achat en euros (StoreKit) se guette quelques secondes. */
document.addEventListener('click',function(e){if(!e.target.closest||!e.target.closest('#gBqBtn')||!GBQ.on)return;const k=bqCourant(),s=bqEtat();if(!k||!s||s.e!=='achat')return;if(k[0]==='v'||k.indexOf('aile:')===0)return; /* une caisse et une aile ont déjà LEUR achat : la vitre qui éclate (vitre-brisee.js) */
  const b0=bank(),t0=performance.now(),vu=function(){const a=k[0]==='v'?carUnlockedVrai(+k.slice(2)):k.indexOf('figure:')===0?figPossede(k.slice(7)):bqA(k);
    if(a){bqAchatVu(k,b0-bank());return;}if(performance.now()-t0<8000)setTimeout(vu,250);};setTimeout(vu,30);},true);
function bqAchatVu(k,paye){const pan=document.getElementById('gBqPan');if(!pan)return;
  const L=[].slice.call(pan.querySelectorAll('[data-k="'+k+'"]')).filter(function(x){const r=x.getBoundingClientRect();return r.width>0&&r.height>0;});
  const el=L.filter(function(x){return x.classList.contains('sel');})[0]||L[0];
  if(el){const r=el.getBoundingClientRect(),t=document.createElement('i');t.className='bqTampon';t.textContent=sansAcc(TR('À TOI !'));
    t.style.left=Math.round(r.left+r.width/2)+'px';t.style.top=Math.round(r.top+Math.min(r.height,140)/2)+'px';document.body.appendChild(t);setTimeout(function(){t.remove();},1700);
    el.classList.remove('bqAchete');void el.offsetWidth;el.classList.add('bqAchete');setTimeout(function(){el.classList.remove('bqAchete');},900);try{pixBurst(el,12);}catch(e){}}
  const ar=document.getElementById('gBqArg');if(ar&&paye>0){const r=ar.getBoundingClientRect(),d=document.createElement('i');d.className='bqDebit';d.textContent='− '+bqPxT(paye);
    d.style.left=Math.round(r.left+r.width/2)+'px';d.style.top=Math.round(r.bottom+4)+'px';document.body.appendChild(d);setTimeout(function(){d.remove();},1600);
    ar.classList.remove('bqPaye');void ar.offsetWidth;ar.classList.add('bqPaye');setTimeout(function(){ar.classList.remove('bqPaye');},1100);}}
window.dbgBqAchatVu=function(k,p){bqAchatVu(k||bqCourant(),p==null?40000:p);return k||bqCourant();}; /* (banc) le retour d'achat, sans rien acheter */
function bqBoutonMaj(){const bt=document.getElementById('gBqBtn');if(!bt)return;const s=bqEtat()||bqaVide(),cle=s?s.e+'|'+s.t+'|'+(s.p||'')+'|'+(s.j!=null?Math.round(s.j*100):'')+'|'+(s.dir!=null?s.dir:'')+'|'+(s.rem||'')+'|'+LANG:'';if(bt._k===cle)return;bt._k=cle;
  bt.style.display=s?'':'none'; /* (2026-11-05) rien à proposer : le bouton disparaît (la grille reprend sa place) */
  const lb9=s?sansAcc(TR(s.t))+((s.e==='figeq'&&s.dir!=null&&bqaPalette())?' · '+sansAcc(TR(FS_COURT[s.dir])):''):''; /* (2026-11-11) « ÉQUIPER · AVANT » : le bouton dit AUSSI le geste */bt.dataset.e=s?s.e:'';bt.classList.toggle('rem',!!(s&&s.rem));bt.innerHTML=s?((s.dir!=null?'<i class="bqBtnDir" style="--dc:'+FIG_DC[s.dir]+'">'+pxi(FIG_FAM[s.dir][2])+'</i>':'')+(s.rem?'<span class="bqBtnT"><span>'+lb9+'</span><small>'+sansAcc(TR('REMPLACE'))+' '+sansAcc(TR(FIG.par[s.rem]?FIG.par[s.rem].n:s.rem))+'</small></span>':'<span>'+lb9+'</span>')+(s.p?'<b'+(bqPxLg(s.p)?' class="lg"':'')+'>'+String(s.p).replace(/</g,'')+'</b>':'')+(s.e==='eq'?pxi('coche'):(s.e==='mis'||s.e==='chat')?pxi('droite'):s.e==='sec'?pxi('oeil'):'')+(s.e==='manque'?'<i class="bqJ" style="--v:'+s.j.toFixed(2)+'"></i>':'')):'';}
try{Object.assign(I18N,{"VERS L'ARRIÈRE":'BACKWARD','POUCE EN ARRIÈRE':'THUMB BACK',"VERS L'AVANT":'FORWARD','SUR LES CÔTÉS':'SIDEWAYS','POUCE EN AVANT':'THUMB FORWARD','POUCE À GAUCHE OU À DROITE':'THUMB LEFT OR RIGHT'});}catch(e){} // (2026-10-15) les deux familles de figures
try{Object.assign(I18N,{'ÉQUIPER':'EQUIP','DÉSÉQUIPER':'UNEQUIP','ÉQUIPÉE':'EQUIPPED','ÉQUIPÉ':'EQUIPPED','ACHETER':'BUY','À GAGNER':'TO EARN'});}catch(e){}
try{Object.assign(I18N,{'TES 3 EMPLACEMENTS':'YOUR 3 TRICKS',"TOUCHE UNE FIGURE EN DESSOUS POUR L'ÉQUIPER ICI":'TAP A TRICK BELOW TO EQUIP IT HERE','AUSSI':'ALSO'});}catch(e){} // (2026-10-31, clarté boutique)
try{Object.assign(I18N,{'CHOISIS UNE OFFRE':'PICK AN OFFER'});}catch(e){} // (2026-10-14, charte 6, boutique P1)
function garBqChoc(){if(!GBQ.choc)garBqBatit();GBQ.chocT=0;}
/* (2026-10-20 soir, Léo : « ces trucs marchent dans la boutique aussi ») LE TAP EN BOUTIQUE : la vitrine capte le doigt à part (voir
   garage-rendu.js), un toucher bref SUR la caisse ne faisait rien. Désormais il fait ce que le garage fait : un petit bond (`GBQ.tapT`, lu
   par le rendu de la vitrine), le coup de jointure (`garage.tole`), un tic dans le pouce, et L'ACTION SPÉCIALE de la caisse (`caisseAction` :
   phares de LA CERISE / du TOFU, crocs de LA SQUALE) — la caisse montrée est celle qu'`buildCar` vient de construire, son action est posée. */
function bqTape(){GBQ.tapT=0;try{if(SONV2)sfx('garage.tole');else{chimeNote(340,0,.05,.10);noiseBurst(.14,.05,1400);}}catch(e){}try{hap([6,12]);}catch(e){}try{caisseAction();}catch(e){}}
/* LA BOUTIQUE SE PRÉPARE AU MENU (2026-10-16, Léo : « la boutique rame de ouf ») — MESURÉ au banc : à la 1re ouverture, l'image figeait 1,2 s
   (la salle blanche, le trône, les bras d'atelier, les gerbes bâtis au toucher, puis 10 programmes compilés à sa 1re image, 4 autres ensuite).
   Comme l'atelier (atelierChauffe), elle est désormais bâtie CACHÉE au menu et compilée sous le même éclairage (les lumières ne changent que
   d'intensité en boutique : bqBio), puis dessinée une fois hors écran — chauffeRendu ne garde que ses sous-arbres. */
function bqChauffe(k){if(GBQ.chaud||garageOn)return; // k : 0 la salle bâtie · 1 les bras, l'outil, la lueur · 2 tout compilé et dessiné une fois (dans le garage, rien : l'ouverture bâtit ce qui manque, sous le voile)
  if(k===0){garBqBatit();return;}if(k===1){garBqLueurBatit();garBqOutilBatit();return;}
  GBQ.chaud=true;garBqBatit();garBqLueurBatit();garBqOutilBatit();
  const q=[GBQ.grp,GBQ.halo,GBQ.nappe,GBQ.bras,BQG.m,BQG.lame,BQT.g].filter(function(o){return o&&o.parent===scene;});
  if(q.length)chauffeRendu(q);}
/* LA POSE TENUE (2026-10-15, Léo : « boutique : toucher la voiture fait bouger la voiture comme actuellement, mais laisse la voiture dans sa
   position souhaitée ; et lorsqu'on rappuie sur la voiture, elle se replace et la plateforme se remet à faire tourner la voiture »).
   Le doigt la tourne et la penche comme avant (même prise, même élan) ; dès qu'il a GLISSÉ de plus de 8 px, elle est POSÉE À LA MAIN
   (GBQ.pose) : le plateau s'arrête net et, lâchée, elle garde sa pose — plus de ressort de tangage ni de roulis, son élan de lacet s'éteint
   comme avant. Un TOUCHER BREF SUR elle (moins de 8 px, moins de 0,3 s, le rayon touche la carrosserie : bqPrise → sur) la rend à sa pose de
   vitrine : tangage et roulis reviennent en ressort, le plateau repart en 0,9 s (GBQ.platK, adouci). À côté d'elle, ou quand elle tourne
   déjà : rien. Une autre caisse (sous le rideau de l'échange : à plat d'un coup), un autre onglet ou une autre catégorie (en douceur), la
   sortie de la boutique : retour au plateau. Seule la boutique passe par ici : le garage et l'inventaire gardent leur doigt. */
function bqPoseTient(){GBQ.pose=true;GBQ.platK=0;GBQ.poseI=garageI;GBQ.poseO=GBQ.ong||'cat';GBQ.poseC=GBQ.cat||'voiture';}
function bqPoseLache(m){GBQ.pose=false;if(m==='caisse'||m==='sort')GBQ.platK=1;if(m==='caisse'){GBQ.pit=GBQ.pitV=GBQ.rol=GBQ.rolV=GBQ.yawV=0;GBQ.lan=null;}}
