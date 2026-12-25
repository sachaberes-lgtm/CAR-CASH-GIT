// SOLEIL « 1.61 » : les grands numéros lumineux du studio se couchent à l'horizon
const sunSprite=(function(){
  const cv=document.createElement('canvas');cv.width=cv.height=512;
  const c=cv.getContext('2d');
  const tex=new THREE.CanvasTexture(cv);
  const cvO=document.createElement('canvas');cvO.width=cvO.height=512;const texO=new THREE.CanvasTexture(cvO); // (vague 2) les chiffres d'or
  function draw(){
    c.clearRect(0,0,512,512);
    // UNE VRAIE SOURCE DE LUMIÈRE (2026-08-03) : le disque était volontairement « contenu » et
    // dessiné en fusion NORMALE — il PEIGNAIT le ciel au lieu d'y AJOUTER de la lumière, d'où un
    // aplat terne. Il passe en additif (voir le matériau) et gagne un vrai noyau brûlant : un cœur
    // blanc franc, une couronne dorée large, puis la longue retombée corail qui se noie dans le ciel.
    const g=c.createRadialGradient(256,256,10,256,256,252);
    g.addColorStop(0,'rgba(255,252,242,1)');      // le NOYAU : blanc chaud, pas crème
    g.addColorStop(.09,'rgba(255,236,190,.98)');  // il tient jusqu'à 9 % — c'est ça qui fait « ça brûle »
    g.addColorStop(.20,'rgba(255,198,120,.62)');  // couronne dorée large
    g.addColorStop(.46,'rgba(255,132,104,.24)');
    g.addColorStop(1,'rgba(255,124,110,0)');      // retombée corail jusqu'à zéro AVANT le bord du disque
    c.fillStyle=g;c.beginPath();c.arc(256,256,252,0,7);c.fill();
    /* LE « 1.61 » EN OR (2026-09-26, vague 2 — « l'encre et l'or »). En additif, les chiffres blancs sur un ciel de jour clair ne
       pouvaient qu'AJOUTER un peu de lumière : un fantôme pâle, illisible (mesuré par le directeur artistique). Le disque reste ici,
       ADDITIF, avec son sillon creusé (le halo ne lave pas les glyphes) ; les CHIFFRES passent sur un second sprite, en fusion
       NORMALE, peints comme une plaque du HUD : OR #ffd75e, reflet #fff3b0 en tête, tranche #b8860b, liseré d'ENCRE #1c0430. La
       lumière, c'est l'argent : l'astre du niveau est une pièce d'or. */
    c.font='84px "Press Start 2P",monospace';c.textAlign='center';c.textBaseline='middle';
    c.lineJoin='round';
    c.globalCompositeOperation='destination-out';
    c.lineWidth=30;c.strokeStyle='rgba(0,0,0,.70)';c.strokeText('1.61',256,260); // le sillon
    c.globalCompositeOperation='source-over';
    tex.needsUpdate=true;
    // les CHIFFRES D'OR (même cadrage 512 : le sprite enfant se superpose au pixel près)
    const d=cvO.getContext('2d');d.clearRect(0,0,512,512);
    d.font=c.font;d.textAlign='center';d.textBaseline='middle';d.lineJoin='miter';
    d.lineWidth=16;d.strokeStyle='#1c0430';d.strokeText('1.61',256,266);d.strokeText('1.61',256,260); // le liseré d'encre, tranche comprise
    d.fillStyle='#b8860b';d.fillText('1.61',256,266);                                             // la TRANCHE : l'épaisseur de la pièce
    const cvL=document.createElement('canvas');cvL.width=cvL.height=512;const l=cvL.getContext('2d');   // la face : or plein, reflet clair en tête
    l.font=c.font;l.textAlign='center';l.textBaseline='middle';l.fillStyle='#ffd75e';l.fillText('1.61',256,260);
    l.globalCompositeOperation='source-atop';l.fillStyle='#fff3b0';l.fillRect(0,0,512,248);
    d.drawImage(cvL,0,0);toileRend(cvL); // (2026-10-14, passe perf mobile) toile de travail 512² : 1 Mo rendu tout de suite, à chaque dessin
    texO.needsUpdate=true;
  }
  draw();
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(draw).catch(function(){});
  // ADDITIF : c'est ce qui fait la différence entre un autocollant et une source de lumière — le disque
  // AJOUTE sa lumière au ciel, le bloom l'attrape, et le halo se fond au lieu de se découper.
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending}));
  // renderOrder ÉPINGLÉ (2026-07-20 v3) : sans lui, le tri des transparents (distance CAMÉRA,
  // recalculée chaque frame) faisait passer le soleil devant/derrière les titans au gré du shake
  // → gros clignotement à l'horizon. Le trio soleil/nappe/rayons dessine toujours JUSTE après le
  // skyDome (-9), donc toujours DERRIÈRE les nuages : ordre fixe, plus aucun flip possible.
  sp.renderOrder=-8;
  /* LE 1.61 DEVIENT UN ASTRE (2026-08-08). Il était « contenu » : 940 d'échelle à 3600 de distance,
     soit ~15° — un logo posé à l'horizon. Il passe à 2050, soit **~31° de large, 43 % de la hauteur
     d'écran** : on ne le regarde plus, il nous regarde. C'est l'ancre du niveau 1, le point fixe
     autour duquel tout le reste tourne. ⚠ l'échelle est la SEULE chose que la musique pilote ici
     (`sunSprite.scale`) : l'opacité appartient aux BIOMES (`bioApply`) et la lui disputer ferait
     clignoter le soleil à chaque portail. Le battement passe donc par `material.color`, que
     personne d'autre n'écrit. */
  sp.userData.base=2050;
  sp.scale.set(2050,2050,1);
  // (vague 2) LES CHIFFRES D'OR : un enfant du disque — même place, même échelle (la musique le fait battre avec lui), caché avec lui
  // (garage, étal, orbite, pluie). Fusion NORMALE : l'or se PEINT sur le ciel, il ne s'y dilue plus. Dessiné après la nappe et les rayons.
  const chif=new THREE.Sprite(new THREE.SpriteMaterial({map:texO,transparent:true,depthWrite:false,fog:false}));
  chif.renderOrder=-5;sp.add(chif);sp.userData.chif=chif;
  return sp;
})();
// LUEUR D'HORIZON + RAYONS CRÉPUSCULAIRES (purement visuels — constantes réglables)
const GLOW_DROP=260,RAY_LIFT=520,RAY_OFF=[-520,-180,150,480],RAY_ANGLES=[-.42,-.15,.12,.38],RAY_OPACITY=.12;
const horizonGlow=(function(){ // nappe très large et plate : l'horizon embrasé sous le soleil
  // ⚠ LE RECTANGLE À L'HORIZON, C'ÉTAIT ICI (corrigé 2026-08-03, MESURÉ). Le dégradé radial avait un
  // rayon de 124 px dans un canvas haut de 64 (32 depuis le centre) : verticalement il n'atteignait
  // JAMAIS sa dernière étape transparente, il était TRANCHÉ par le bord. Alpha relevé sur les bords
  // haut et bas : 149/255, soit 58 % d'opacité qui tombe à 0 d'un coup — sur un sprite ADDITIF de
  // 3000 × 560, ça dessine une barre rectangulaire franche en travers du ciel.
  // LA CORRECTION : on rend le dégradé ELLIPTIQUE (le canvas 2D ne sait faire que des cercles, donc
  // on écrase le repère en Y) et on cale son zéro AVANT le bord — 30 px sur 32, il reste une marge
  // de sécurité complètement transparente tout autour.
  const cv=document.createElement('canvas');cv.width=256;cv.height=64;
  const c=cv.getContext('2d');
  const R9=124;
  const g=c.createRadialGradient(0,0,2,0,0,R9);
  g.addColorStop(0,'rgba(255,182,128,.82)');g.addColorStop(.45,'rgba(240,110,126,.38)');g.addColorStop(1,'rgba(240,110,126,0)');
  c.save();
  c.translate(128,32);c.scale(1,30/R9); // 30 (et non 32) : le dégradé s'éteint 2 px avant le bord
  c.fillStyle=g;c.fillRect(-R9,-R9,R9*2,R9*2);
  c.restore();
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending,opacity:.8}));
  sp.renderOrder=-7; // épinglé derrière les nuages (voir sunSprite)
  sp.scale.set(3000,560,1);return sp;
})();
// ---------- LA PLANÈTE : une Terre bleu-vert qui flotte haut dans le ciel, vue depuis l'orbite ----------
// Un ancrage céleste de plus (comme la lune), volontairement PETIT : elle habite le cadre sans le manger.
const PLANET_DIR=new THREE.Vector3(-.76,.11,.64).normalize(); // BASSE et DÉPORTÉE : une partie sort du cadre → on lit une DEMI-SPHÈRE, pas une bille (et la route reste dégagée)
// ON EST AU RAS DE L'ATMOSPHÈRE : la Terre n'est plus une bille dans le ciel mais un MONDE dont on
// voit la COURBURE (~40° d'arc ≈ la moitié de la hauteur d'écran), posé bas, avec son limbe qui brille.
const PLANET_R=1560,PLANET_D=3400; // ~62 % de la hauteur : la demi-sphère barre franchement le ciel — on rase l'atmosphère
/* LA TERRE PEINTE (2026-11-09, Sacha : « retravaille la terre dans le niveau espace, là c'est juste une boule bleue »)
   Une toile équirectangulaire 1024 × 512, tout est procédural (aucun asset). Les vrais CONTINENTS (contours à la main, ~2-3° de
   pas) sont déformés par du bruit pour des côtes déchiquetées, entourés d'un PLATEAU CONTINENTAL turquoise ; les terres prennent
   leur BIOME (désert, steppe, prairie, forêt, jungle, taïga, toundra, glace), leur RELIEF (chaînes de montagnes, neiges, ombrage de
   colline). Les océans vont du marine des pôles à l'azur des tropiques. Le bruit est périodique en longitude (la toile boucle) et
   tiré de `Math.random` — la Terre est repeinte avec une graine fixe (voir peintTerre). `W`,`H` : la taille de la toile. */
/* (2026-12-09, passe debug Vercel) UN PINCEAU PAR ÉTAPES : générateur comme lunePinceau. La Terre ne se peint plus à l'évaluation du script (350-490 ms d'un bloc sur ordinateur, 150-200 sur téléphone) mais au menu, par tranches de 5 ms (planetesPrepeint) ; même image au pixel près (banc hors navigateur : 0 octet différent en 1024 et en 512). `rnd` remplace Math.random (graine fixe planetesAlea(77)). */
function* terrePinceau(x,W,H,rnd){
  const S=W/1024,cl=function(v,a,b){return v<a?a:v>b?b:v;},sm=function(a,b,v){const t=cl((v-a)/(b-a),0,1);return t*t*(3-2*t);},mx=function(a,b,t){return a+(b-a)*t;};
  /* ---- le bruit : une table de valeurs, interpolée ; `cx` cases en travers (la toile boucle), `o` décale la table par octave ---- */
  const T=new Float32Array(65536);for(let i=0;i<65536;i++)T[i]=rnd();yield;
  const nz=function(u,v,cx,o){const cy=cx>>1,px=u*cx,py=v*cy,ix=px|0,iy=py|0,fx=px-ix,fy=py-iy,sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy),
    x0=((ix%cx)+o*37)&255,x1=(((ix+1)%cx)+o*37)&255,y0=(iy+o*91)&255,y1=(iy+1+o*91)&255,a=T[y0*256+x0],b=T[y0*256+x1],c=T[y1*256+x0],d=T[y1*256+x1];
    return a+(b-a)*sx+(c-a)*sy+(a-b-c+d)*sx*sy;};
  const fbm=function(u,v,cx,o,n){let s=0,a=.5,t=0;for(let k=0;k<n;k++){s+=a*nz(u,v,cx<<k,o+k);t+=a;a*=.5;}return s/t;};
  /* les champs DOUX (montagnes, climats, bruits de couleur) se calculent sur une grille 256 × 128 puis se lisent en bilinéaire : 16 fois moins de calcul, même image */
  const GW=256,GH=128,grille=function*(fn){const a=new Float32Array(GW*GH);for(let j=0;j<GH;j++){if(j&&!(j&15))yield;for(let k=0;k<GW;k++)a[j*GW+k]=fn((k+.5)/GW,(j+.5)/GH);}return a;};
  const lit=function(a,u,v){const px=u*GW-.5,py=cl(v*GH-.5,0,GH-1.001),ix=Math.floor(px),iy=py|0,fx=px-ix,fy=py-iy,x0=((ix%GW)+GW)%GW,x1=(x0+1)%GW,
    A=a[iy*GW+x0],Bv=a[iy*GW+x1],C=a[(iy+1)*GW+x0],Dv=a[(iy+1)*GW+x1];return A+(Bv-A)*fx+(C-A)*fy+(A-Bv-C+Dv)*fx*fy;};
  /* ---- les terres : [lon,lat, lon,lat, …] ---- */
  const TERRES=[
    // AMÉRIQUE DU NORD + CENTRALE
    [-168,65.5,-163,69,-156,71.3,-141,70,-128,70,-115,68.5,-100,68,-95,69.5,-86,69,-82,66,-88,64,-93,60,-94.5,58.5,-90,57,-85,55,-82,52.5,-79.5,51.5,-79,55,-77,59,-78,62,-72,61.5,-65,60,-62,57,-57,53,-56,51.5,-60,50,-66,49.2,-64,46,-61,45.6,-66,44.5,-70,43.5,-70,41.7,-74,40.5,-76,37.5,-76,35,-81,31.5,-80,27,-80,25.2,-82,26.8,-83,29.5,-85,29.8,-89,30,-91,29.2,-94,29.6,-97,27.5,-97.7,23,-96,19.5,-94,18.3,-91,18.8,-90,21,-87,21.5,-87.5,18,-88.5,15.8,-84,15.5,-83.4,11,-81,8.8,-79,9.4,-77.5,8.5,-78,7.2,-80.5,7.5,-83,8.3,-85.7,10,-87.5,12.8,-91,13.6,-94,16,-97,15.8,-101,17.6,-105.5,20,-105.4,22.6,-108,25.5,-110.5,28.5,-112.8,31,-114.8,31.8,-114.5,30,-112.5,27,-110.2,24.2,-109.4,23.2,-111.8,25.2,-113.5,28,-115.2,29.8,-116.8,32.5,-118.5,34,-120.6,34.8,-122.5,37.5,-124,40.5,-124.3,43,-124,46.5,-124.7,48.4,-123,48.8,-123.2,50,-127,52.2,-130,54.8,-134,58,-137,58.5,-140.5,59.8,-145,60.2,-149.5,59.7,-152,58.5,-154,57.3,-158,56.3,-162,55,-164.5,54.6,-160,57.5,-157.5,58.7,-162,59.8,-165.5,61.5,-166,63,-161,64.5,-164,64.6,-168,65.5],
    // AMÉRIQUE DU SUD
    [-77.5,8.5,-75.5,10.8,-72,12.2,-71.2,10.9,-68,10.7,-64,10.5,-61.5,10.3,-59,8,-57,6,-53.5,5.4,-51.5,4.2,-50,1.5,-50,-0.2,-47,-0.8,-44,-2.4,-40,-2.9,-37,-4.8,-35,-6,-34.9,-8,-36.5,-10.8,-38.8,-13,-39,-17.5,-40.5,-20.5,-41.9,-22.7,-44.5,-23.2,-48.5,-26,-48.8,-28.5,-51.5,-31,-53.5,-33.8,-56,-34.8,-57.2,-36,-57,-38,-62,-39.2,-62.3,-41,-65,-41,-64.2,-42.5,-65.5,-45,-67.5,-46.2,-66.5,-48.3,-69,-50.2,-68.5,-52.5,-65.5,-55,-68.5,-55.1,-72,-54.2,-73.8,-51,-75.5,-48,-74,-44,-73.5,-40,-73.5,-37,-72,-32,-71.5,-28,-70.5,-22,-70.3,-18.3,-75,-15.5,-76.2,-13.5,-78.5,-10,-81,-6.2,-81.2,-4.7,-80.3,-2.3,-79.7,0.6,-78.8,1.8,-77.5,3.8,-77.3,6.5,-77.5,8.5],
    // EUROPE + ASIE
    [-9.5,37,-9,39,-9.5,41.5,-8.8,43.4,-4,43.5,-1.8,43.3,-1.2,46,-4.6,47.8,-4.5,48.6,-1.5,48.7,-1.2,49.7,1.6,50.8,3.4,51.4,4.5,52.8,7,53.4,8.7,54,8.6,56.5,10.5,57.7,10.5,56,9.8,54.8,12,54.2,14.3,54,18.5,54.7,19.8,54.4,21.2,56.8,24,57.2,24.2,59.2,28,59.5,30,60,28.4,60.4,23,59.9,21.5,61.5,21.3,63,25.3,65.2,24.5,65.8,21.5,65.2,17.5,62.5,17.3,60.8,19.5,60.3,18.6,59,16.5,57.3,15.6,56.2,13,55.5,11.5,58,11.2,59.2,8,58,6,58.5,5,60.5,5.5,62.5,9.5,64.5,13,66.5,15,68.5,19,70,25,71.1,31,70.5,31.2,69.5,40,67.7,33.5,66.2,35,64.8,38,64.2,40.5,66.2,44,66.4,43.5,68.5,46,68,53,68.4,59,68.7,65,69,68.5,68.2,73,68.4,73.5,71.2,80.5,72.7,80.8,73.7,87,74.8,98,76.2,104,77.6,113,75.5,113,73.5,120,73.2,129,72,140,72.8,150,71.4,160,70.2,170,70,180,68.8,180,65,175,64.5,177.5,62.5,172,60.5,165,60.2,164,62,160.2,61.2,163,59.2,162,56.5,156.7,51.2,156,53,155.8,57,157,58.5,152,59,143.5,59.2,136,54.5,141.5,53.2,140.5,50,140,48,135.5,43.5,132,42.8,129.5,41,129.3,38,129,35.6,126.7,34.5,126.5,37,125,38.5,125.2,39.6,121.6,39,121.4,40.6,119,39.2,118.6,37.6,122.5,37.2,120,35.5,121.8,32,121,31,122,30,120.5,27.5,119.5,25.5,117.5,23.5,114.5,22.4,111,21.3,110.5,20.2,109.8,21.7,108,21.5,106.5,18.8,108.5,15.8,109.3,12.5,107,10.4,105.4,8.7,104.8,10.4,102.3,12.4,100.5,13.4,99.2,10.5,100.3,7.5,102.5,5.5,103.5,2.5,104.2,1.4,102,2.5,100.3,4.2,98.5,8.2,98.4,11,97.7,16.5,94.5,16.5,94.2,19,92.2,21.3,91.5,22.8,90,22,88,21.8,86.8,20.5,85,19.5,82,17,80.2,15.6,80.3,13,79.9,10.3,78.5,9,77.4,8.1,76,10.5,74.8,12.7,73.4,16.5,72.7,20,72.9,21.5,70.5,20.8,68.8,22.5,70.2,23.2,67,24.7,66.5,25.4,61.5,25.2,57.3,25.9,56.5,27.2,54,26.7,51.5,27.8,50.2,29.7,48.5,30,48,29.2,50,26.5,51.5,24.5,51.8,24,54,24.2,56.2,26,56.5,24.5,59.8,22.5,57.8,19,55.2,17.2,52,16,49,14.2,45,12.8,43.3,12.8,42.8,15.5,41,19,39,21.5,37,25,35,28.5,34.5,28.1,33.2,28.3,32.6,30,32.8,31.2,34.2,31.3,35.2,33.5,35.9,34.6,36,36.7,34.5,36.8,32.5,36.1,30.5,36.5,28.5,36.8,27.2,37.2,26.3,38.5,26.7,40.2,29,40.4,29.2,41.1,31.5,41.1,33.8,42,36.5,41.4,38,41,41.5,41.3,41.8,42.5,38,44.5,37.6,47,38.5,47.2,35.5,45.4,35,45,33.5,44.6,32.5,46,30.5,46.4,29.8,45.2,28.6,44,28.1,42,27.8,41.8,26.4,40.8,25.5,40.9,24,40.3,23,40.2,22.8,38.5,24,37.7,23,36.5,21.7,36.8,21,38.3,19.5,40,18.2,40.3,17,39.5,16.1,38,15.7,38,16.2,40,13,41.5,10.4,43.2,8,44.2,6.8,43.2,4,43.4,3.1,42.4,0,39.6,-0.4,38.4,-2.2,36.8,-5.4,36.1,-6.5,36.9,-9.5,37],
    // AFRIQUE
    [-5.9,35.8,-2,35.2,3,36.8,10,37.3,11,35.7,10.2,34.3,11.2,33.2,15,32.3,19.5,30.6,20.2,32.2,23,32.6,25,31.7,29.5,30.9,32.5,31.2,32.7,29.8,34,27.5,35.5,24,37.2,21,37.5,18,39.7,15.3,41.5,13.6,43.3,12.8,45,11.9,51.3,11.8,51,10.4,49.5,7.5,47.7,4.5,45,2,42,-1,40.2,-3.5,39.3,-5.5,38.8,-9,40.5,-11,40.7,-15,36.5,-18.5,35,-22,35.5,-24,33,-25.8,32.8,-28.5,31,-30.5,28.5,-32.5,25.5,-34,22,-34.2,19,-34.8,18.2,-32,17.2,-29,15.2,-26.5,14.5,-22.5,12,-18,13.5,-12.5,13,-9,12,-5.5,9,-1,9.7,3.7,8,4.5,5,5.8,2,6.3,-2,4.8,-5,5.2,-7.8,4.4,-11,6.8,-13.3,9,-14.8,10.8,-16.8,12.5,-16.8,14.8,-17.2,17.5,-16.1,19.8,-16.5,23,-14.8,26,-13,27.6,-10,29.5,-9.6,31.5,-8.5,33.3,-6.8,34.5,-5.9,35.8],
    // AUSTRALIE
    [113.7,-22,113.4,-26,115,-30,115.2,-34,118,-35,121.5,-33.8,124.5,-33.5,129,-31.6,131.5,-31.5,134,-32.8,135.8,-34.8,137.8,-33,138,-35.5,140,-37.5,142,-38.2,144.5,-38.2,146.5,-39,149.5,-37.6,150.8,-34.5,152.5,-32,153.6,-28.5,153,-25.5,150.8,-22.5,149,-20,146.3,-18.7,145.5,-15,143.8,-14,143.2,-11,142.3,-10.7,141.6,-13,141.5,-16.5,139.5,-17.5,136.8,-15.8,135.5,-14.8,136.8,-12.2,133,-11.5,131,-12,129,-14.9,127,-14,125,-15.4,123,-17,121,-19.2,119,-20,116,-20.7,113.7,-22],
    // GROENLAND
    [-73,78.5,-67,80,-60,82,-45,83.2,-30,83.6,-20,81.5,-18.5,78,-19.5,75,-21.5,72,-24,70.5,-22.5,69.5,-26,68.3,-31,68,-34,66,-38,65.5,-41.5,63.5,-43.5,60,-47,60.5,-49.5,62,-51.5,64,-53,66.5,-54,69,-55.5,71,-56,73.5,-60.5,75.5,-66,76.5,-72,77.5,-73,78.5],
    // ANTARCTIQUE
    [-180,-90,-180,-77,-170,-78.5,-160,-78,-150,-77,-140,-76,-125,-74,-110,-73.5,-100,-73,-90,-72.5,-80,-73,-72,-72,-67,-70,-65,-65.5,-62,-64,-58,-63.5,-60,-67,-62,-70,-61,-72.5,-56,-74.5,-48,-77.5,-40,-78.5,-30,-77,-24,-74,-15,-71,0,-70,15,-69.5,30,-69.5,40,-68.5,50,-67.5,60,-67.5,68,-69,73,-69.5,80,-67.5,88,-66.5,100,-66,110,-66.2,120,-66.6,135,-66,145,-67,155,-69,164,-70.8,172,-72,180,-71,180,-90],
    // GRANDES ÎLES
    [-5.5,50.1,-2.5,50.6,1.4,51.1,1.7,52.7,0.3,53.4,-0.3,54.5,-1.7,55.6,-2.2,57.6,-3.5,58.6,-5,58.6,-6,57,-5.6,55.3,-3,54.8,-3.1,53.4,-4.6,52.8,-4.2,51.6,-5.5,50.1],
    [-10.3,52,-6.2,52.2,-6,53.8,-5.8,54.6,-8,55.3,-10,54,-10.3,52],
    [-24,64.2,-21.5,63.8,-18,63.4,-14.5,64.4,-13.6,65.3,-15.2,66.4,-19,66.2,-22.5,66.4,-24.2,65.4,-24,64.2],
    [130.2,31.2,131.5,31.4,132,33.6,134.5,34,135.3,33.6,136.8,34.3,138.8,34.6,140.8,35.5,141,38.5,142,39.8,141.5,41.3,140,40.2,139.8,38,137,37,136,35.8,132.5,35.5,131,34.5,130.2,33.5,130.2,31.2],
    [140,42,141.5,41.7,143.4,42,145.5,43.3,144,44.2,142,45.4,141.7,44.2,140.3,43.3,140,42],
    [108.5,1,109.5,2,111,2.5,113,3.3,114.8,4.8,116.5,6.9,119,5.2,118,2,117.5,0,117,-1.2,116.5,-3.3,114.5,-4,113.5,-3,111.5,-3.2,110,-1.7,109,-0.5,108.5,1],
    [95.3,5.6,97.5,5.2,100,3,102,1.7,104,-1,106,-3,106,-5.8,104.5,-5.8,102,-4,100.5,-2,98.5,0.5,96.5,2.7,95.3,5.6],
    [105.5,-6.8,106.5,-6,108.5,-6.5,111,-6.6,113,-6.9,114.5,-7.8,114.4,-8.7,111,-8.3,108,-7.8,106,-7.3,105.5,-6.8],
    [119.3,-5.5,119.5,-3,119.8,-0.8,121.6,0.8,124.7,1.5,125,0.6,123,0.3,121.5,-1,122.4,-3,123.3,-4.8,121.5,-4.6,120.5,-5.6,119.3,-5.5],
    [131,-1.2,134,-0.8,135.5,-3.3,138,-1.6,141,-2.7,144.5,-3.8,146,-5.7,147.5,-6.2,148,-8.3,150.7,-10.2,148,-10.2,146,-8.2,143.5,-8.5,141,-9.1,138.5,-8.3,138,-7.5,139.8,-6,137.5,-5,135,-4.3,133,-4,132.5,-2.6,131,-1.2],
    [120,18.4,122.2,18.5,122.5,16.5,121.7,14.2,123.8,12.8,124,13.6,121.4,13.8,120.6,14.6,120,16.5,120,18.4],
    [122,7.8,124,8.6,126.2,7.3,126.5,6.2,125.4,5.6,124.3,6.9,123,7.4,122,7.8],
    [80.1,9.7,81.8,7.5,81.1,6,79.9,6.4,79.8,8.6,80.1,9.7],
    [44.2,-25.3,46,-25.6,47.8,-24.8,49.5,-17,49.8,-15.2,49.2,-12.2,47.8,-13.8,44.2,-16.2,43.8,-21,44.2,-25.3],
    [172.8,-34.5,174.8,-36.8,175.8,-37.6,178.5,-37.7,177,-39,175.2,-41.5,174.6,-40,173.8,-39.2,174.5,-37.5,172.8,-34.5],
    [172.8,-40.6,174.2,-41.5,173.3,-43,171,-44.5,169,-46,166.8,-46,167.5,-44.3,170.2,-42.8,172.8,-40.6],
    [144.7,-40.8,148.3,-40.9,148,-43.2,146.5,-43.6,145.2,-42.2,144.7,-40.8],
    [-85,21.9,-82,23.1,-79,22.5,-77.2,21,-74.2,20.2,-77.8,19.9,-80,21.5,-82.5,22.2,-85,21.9],
    [-74.4,19.8,-72,19.8,-69.9,19.7,-68.4,18.6,-70,18.2,-72.7,18.2,-74.4,18.4,-74.4,19.8],
    [-59.5,47.6,-56.5,51.5,-55.5,51.3,-52.8,47.8,-53.5,46.7,-56,47.4,-59.5,47.6],
    [-80.5,63.5,-77,65.5,-72,67.2,-68,68.7,-62.5,66.7,-64,64,-65.5,62.2,-71,61.8,-74,62.5,-78.5,62.7,-80.5,63.5],
    [-118,71.2,-110,73.3,-104,73,-100.5,71,-103,69.2,-109,68.7,-114,69.8,-118,71.2],
    [-120,74.5,-112,76.5,-105,75.5,-102,73.8,-111,73.7,-118,73.5,-120,74.5],
    [-96,76.5,-88,77.4,-82,79,-75,79.5,-63,81.7,-70,83,-85,82.5,-92,81,-96,76.5],
    [-98,74,-93,74.4,-90,72,-95,71.3,-98,72.5,-98,74],
    [-120,75.4,-112,76,-108,77.8,-116,77.4,-120,75.4],
    [52,71,55,73.2,62,75.8,68,76.8,60,74,56,72,52,71],
    [10,78,15,80.2,22,80,27,79,22,77,15,76.7,10,78],
    [138,-8.6,141,-8.9,141,-7,138,-7.2,138,-8.6],
    [-157,19,-155,19.6,-155,18.9,-156,18.9,-157,19],
    [178,-17,180,-16.5,180,-18,178,-18.2,178,-17],
    [141,45.8,142.8,47.2,144,49.8,143,53,142,54.3,141.5,52,142,49,141,45.8],
    [120,22,121.4,25.2,122,25,120.8,22,120,22]
  ];
  const cm=document.createElement('canvas');cm.width=W;cm.height=H;const cx2=cm.getContext('2d');
  cx2.fillStyle='#000';cx2.fillRect(0,0,W,H);cx2.fillStyle='#fff';
  for(const P of TERRES){cx2.beginPath();for(let i=0;i<P.length;i+=2){const px=(P[i]+180)/360*W,py=(90-P[i+1])/180*H;if(i)cx2.lineTo(px,py);else cx2.moveTo(px,py);}cx2.closePath();cx2.fill();}
  const md=cx2.getImageData(0,0,W,H).data,M=new Float32Array(W*H);
  for(let i=0;i<W*H;i++)M[i]=md[i*4]/255;toileRend(cm);yield;
  /* ---- le flou de la carte des terres (la distance à la côte), séparable, bouclé en longitude ---- */
  const blur=function(src,r){const t=new Float32Array(W*H),o=new Float32Array(W*H),n=2*r+1;
    for(let y=0;y<H;y++){const row=y*W;let s=0;for(let k=-r;k<=r;k++)s+=src[row+((k+W)%W)];
      for(let q=0;q<W;q++){t[row+q]=s/n;s+=src[row+((q+r+1)%W)]-src[row+((q-r+W)%W)];}}
    for(let q=0;q<W;q++){let s=0;for(let k=-r;k<=r;k++)s+=t[Math.min(H-1,Math.max(0,k))*W+q];
      for(let y=0;y<H;y++){o[y*W+q]=s/n;s+=t[Math.min(H-1,y+r+1)*W+q]-t[Math.max(0,y-r)*W+q];}}
    return o;};
  const r1=Math.max(1,Math.round(2*S)),B0=blur(M,r1);yield;const B=blur(B0,r1);yield;const B2=blur(B,Math.max(2,Math.round(9*S)));yield;
  /* ---- les chaînes de montagnes : [lon1,lat1,lon2,lat2, largeur(°), force] ---- */
  const CHAINES=[
    [-135,62,-125,55,4,.9],[-125,55,-114,46,4,1],[-114,46,-107,37,4.5,1],[-107,37,-105,31,3,.6],[-106,30,-101,22,3.2,.7],[-101,22,-96,17,2.5,.55],
    [-86,36.5,-77,40,2.4,.45],[-77,40,-70,45,2.2,.4],[-152,61,-142,62.5,3,.8],[-92,17,-85,13,2.2,.5],
    [-77,8,-76,0,2.8,.85],[-76,0,-71,-14,3.4,1.05],[-71,-14,-68.5,-23,3.2,1.1],[-68.5,-23,-70,-34,2.6,1.1],[-70,-34,-72,-46,2.4,.85],[-72,-46,-72.5,-53,2.2,.6],
    [-67,5,-61,5,3,.45],[-45,-17,-42,-21,2.6,.4],
    [-8,31,-1,34,2.2,.6],[-1,34,8,36.2,1.6,.5],[-5,36.8,-3,37,1.6,.45],[6,44,7.5,46.5,2.4,.9],[7.5,46.5,13,47,2.8,1],[13,47,20,47.5,2.2,.7],[15,41,10,44,2,.4],
    [7,61,13,64,2.4,.7],[13,64,18,68,2.4,.75],[60,51,59,57,1.6,.55],[59,57,64,66,1.7,.6],[64,66,66,69,1.4,.5],
    [36,43,43,42.2,1.8,.75],[43,42.2,49,40.5,1.8,.6],[44,38,48,34,2.6,.6],[48,34,54,28,2.6,.65],[56,27,62,25.5,2.4,.45],
    [62,37,70,37,3,.6],[68,36,74,36.5,3,.95],[72,35,80,33,3.4,1.1],[80,32,88,28.5,3.4,1.15],[88,28.5,95,28,3,1.1],[95,28,98,24.5,2.6,.8],[98,24.5,99,17,2.4,.55],
    [74,43,80,43,3.2,.85],[80,43,87,42.5,3.2,.8],[96,49,105,50,3,.55],[88,32,95,33,6,.8],[100,31,103,27,3.5,.7],[106,36,108,33,2.6,.5],
    [120,52,126,48,2.4,.4],[130,45,134,48,2,.35],[137,35.5,139,36,1.4,.5],[142,38,141,42,1.2,.4],
    [38,12,40,8,3,.8],[35,5,37,-5,2.4,.5],[33,-9,34.5,-14,2,.45],[29,-31,31,-27,2,.6],[24,-33,19,-33.7,1.4,.4],[12,-17,15,-10,2.4,.35],[10,4,12,1,2,.4],[5,8,9,7,2.4,.35],
    [145,-37.5,149,-34,2.2,.45],[149,-34,147,-25,2.2,.5],[147,-25,145.5,-16.5,2,.5],[134,-23,129,-25,2.6,.5],
    [146,-6,142,-6,2.2,.75],[142,-6,137,-4,2.2,.7],[174,-41,171,-43.5,1.4,.9],[171,-43.5,168.5,-45.7,1.4,.8],
    [-70,-80,-120,-85,10,.9],[-60,-72,-65,-66,3,.6],[20,-80,70,-82,8,.8],[100,-78,150,-80,8,.8],
    [-45,70,-40,64,2.5,.5],[-54,67,-30,72,6,.5]];
  const mont=function(lon,lat){let m=0,k=Math.cos(lat*.01745);for(let i=0;i<CHAINES.length;i++){const c=CHAINES[i],dx=(c[2]-c[0])*k,dy=c[3]-c[1],
      px=(lon-c[0])*k,py=lat-c[1],l2=dx*dx+dy*dy,t=l2>0?cl((px*dx+py*dy)/l2,0,1):0,ex=px-dx*t,ey=py-dy*t,d2=(ex*ex+ey*ey)/(c[4]*c[4]);
      if(d2<6){const v=c[5]*Math.exp(-d2);if(v>m)m=v;}}return m;};
  /* ---- les régions de climat : [lon,lat, rayonLon,rayonLat, force] ---- */
  const DESERTS=[[2,24,24,7,1],[16,26,10,6,1],[30,25,8,6,1],[40,25,14,10,1],[52,23,10,6,1],[60,31,12,6,.55],[68,27,6,5,.8],[66,43,13,6,.6],[100,42,13,6,.75],
    [88,41,10,4,.6],[22,-23,8,7,.8],[16,-26,3,6,.9],[134,-25,13,8,.95],[121,-26,6,7,.7],[-110,32,7,5,.65],[-114,36,4,4,.5],[-70,-25,3,6,.85],[-67,-40,6,8,.5],[44,8,5,5,.6],
    [-102,28,5,4,.5],[-70,12,3,2,.35]];
  const JUNGLES=[[-62,-4,15,8,1],[-72,-8,5,6,.6],[22,0,10,6,1],[10,4,5,4,.6],[-5,6,6,3,.5],[104,5,5,6,.9],[117,0,8,5,1],[112,-6,7,3,.5],[135,-5,9,3,.8],
    [-78,6,5,4,.6],[-85,11,4,3,.55],[96,22,5,4,.55],[106,15,5,6,.6],[50,-17,2,4,.7],[-47,-3,6,3,.45],[82,22,6,4,.35],[75,12,2,5,.45],[145,-16,3,4,.4]];
  const rg=function(L,lon,lat){let m=0;for(let i=0;i<L.length;i++){const c=L[i],dx=(lon-c[0])/c[2],dy=(lat-c[1])/c[3],d=dx*dx+dy*dy;if(d<1.6){const v=c[4]*(1-sm(.25,1.4,d));if(v>m)m=v;}}return m;};
  /* ---- les champs doux, sur la grille ---- */
  const GM=yield* grille(function(u,v){return mont(u*360-180,90-v*180);});yield;const GD=yield* grille(function(u,v){return rg(DESERTS,u*360-180,90-v*180);});yield;const GJ=yield* grille(function(u,v){return rg(JUNGLES,u*360-180,90-v*180);});
    yield;const GH0=yield* grille(function(u,v){return fbm(u,v,9,21,3);});yield;const GS=yield* grille(function(u,v){return fbm(u,v,18,31,2);});yield;const GP=yield* grille(function(u,v){return fbm(u,v,26,41,2);});
    yield;const GN=yield* grille(function(u,v){return fbm(u,v,30,51,2);});yield;const GI=yield* grille(function(u,v){return fbm(u,v,20,61,2);});yield;const GE=yield* grille(function(u,v){return fbm(u,v,14,11,3);});
    yield;const GR=yield* grille(function(u,v){return 1-Math.abs(2*nz(u,v,40,13)-1);});yield;const GO=yield* grille(function(u,v){return fbm(u,v,8,71,3);});yield;const GG=yield* grille(function(u,v){return fbm(u,v,14,81,3);});yield;const GV=yield* grille(function(u,v){return fbm(u,v,40,91,3);});yield;
  /* ---- passe 1 : où est la terre (la côte déchiquetée), à quelle hauteur ---- */
  const LAND=new Uint8Array(W*H),EL=new Float32Array(W*H),AW=14*S,AW2=5*S;
  for(let y=0;y<H;y++){if(y&&!(y&3))yield;const v=(y+.5)/H,lat=90-v*180;
    for(let q=0;q<W;q++){const i=y*W+q,b2=B2[i];
      if(b2<.003)continue;
      const u=(q+.5)/W;
      if(b2<.997){const wx=(nz(u,v,10,1)-.5)*2*AW+(nz(u,v,36,2)-.5)*2*AW2,wy=(nz(u,v,10,3)-.5)*2*AW*.7+(nz(u,v,36,4)-.5)*2*AW2,
          bx=((q+wx+.5)|0),by=cl((y+wy+.5)|0,0,H-1),Lw=B[by*W+((bx%W)+W)%W]+(fbm(u,v,24,6,4)-.5)*.62;
        if(Lw<=.5)continue;}
      LAND[i]=1;
      const inl=sm(.5,.92,b2);
      EL[i]=cl((.05+.16*lit(GE,u,v)+lit(GM,u,v)*(.34+.5*lit(GR,u,v))*(.5+.5*inl))*(.4+.6*inl),0,1);}}
  /* ---- passe 2 : les couleurs (sans allocation : R,G,Bc se mélangent en place ; ce qui ne dépend que de la latitude se calcule une fois par ligne) ---- */
  const img=x.createImageData(W,H),D=img.data;
  const SABLE=[226,196,136],OCRE=[196,146,92],PALE=[238,222,176],STEPPE=[176,170,100],PRAIRIE=[104,152,70],FORET=[46,114,62],JUNGLE=[26,92,54],TAIGA=[40,88,68],
    TOUNDRA=[138,138,116],ROCHE=[148,126,102],NEIGE=[246,250,253],GLACE=[222,236,248];
  let R=0,G=0,Bc=0;
  const set=function(a){R=a[0];G=a[1];Bc=a[2];},to=function(a,t){R+=(a[0]-R)*t;G+=(a[1]-G)*t;Bc+=(a[2]-Bc)*t;};
  const CU9=new Float32Array(W),SU9=new Float32Array(W);for(let q=0;q<W;q++){const a9=(q+.5)/W*Math.PI*2;CU9[q]=Math.cos(a9);SU9[q]=Math.sin(a9);}
  for(let y=0;y<H;y++){if(!(y&3))yield;const v=(y+.5)/H,lat=90-v*180,al=Math.abs(lat),
      base=.62-.34*Math.exp(-Math.pow((al-24)/9,2))+.14*Math.exp(-Math.pow(lat/8,2)),
      tTaiga=sm(48,58,al),tTundra=al,ligne=.68-.28*Math.min(1,al/66),trop=1-sm(8,58,al),glN=lat>0?77:64,
      pr0=mx(8,22,trop*.7+.1),pg0=mx(40,100,trop*.8+.1),pb0=mx(92,182,trop*.7+.2),sr=mx(30,56,trop),sg=mx(150,196,trop),sb=mx(176,194,trop);
    for(let q=0;q<W;q++){const i=y*W+q,u=(q+.5)/W;let r,g,b;
      if(LAND[i]){
        const lon=u*360-180,el=EL[i],des=lit(GD,u,v),jun=lit(GJ,u,v),
          hum=cl(base+(lit(GH0,u,v)-.5)*.9-des*1.15+jun*.9,0,1);
        if(hum<.3){const t=sm(.1,.3,hum),k=sm(.35,.75,lit(GS,u,v));R=SABLE[0]+(OCRE[0]-SABLE[0])*k;G=SABLE[1]+(OCRE[1]-SABLE[1])*k;Bc=SABLE[2]+(OCRE[2]-SABLE[2])*k;to(STEPPE,t*.6);if(hum<.12)to(PALE,sm(.55,.8,lit(GP,u,v))*.55);}
        else if(hum<.5){set(STEPPE);to(PRAIRIE,sm(.3,.5,hum));}
        else{set(PRAIRIE);to(FORET,sm(.5,.72,hum));}
        if(jun>.35)to(JUNGLE,sm(.35,.8,jun));
        if(tTaiga>0)to(TAIGA,tTaiga*sm(.35,.55,hum)*(1-jun));
        if(al>58)to(TOUNDRA,sm(60,68,al-el*8));
        if(el>.3)to(ROCHE,sm(.3,.55,el)*.85);
        if(el>.5-.28*Math.min(1,al/66))to(NEIGE,sm(ligne,ligne+.24,el+(lit(GN,u,v)-.5)*.16));
        let ice=0;
        if(lat<-63)ice=1;
        else if(lat>59.5){if(lon>-75&&lon<-11){ice=sm(60,70,lat);if(lon>-26&&lat<67)ice*=.25;}else if(al>78)ice=sm(78,84,al);}
        let sh=1;
        if(ice>0){const k=sm(.4,.6,lit(GI,u,v));R+=(GLACE[0]+(NEIGE[0]-GLACE[0])*k-R)*ice;G+=(GLACE[1]+(NEIGE[1]-GLACE[1])*k-G)*ice;Bc+=(GLACE[2]+(NEIGE[2]-GLACE[2])*k-Bc)*ice;}
        else{ // l'ombrage de colline : le soleil au nord-ouest (un voisin qui n'est pas de la terre prend la hauteur d'ici : pas de ressaut au bord)
          const iN=(y>0?i-W:i),iS=(y<H-1?i+W:i),iE=(q<W-1?i+1:i-W+1),iW=(q>0?i-1:i+W-1),
            eN=LAND[iN]?EL[iN]:el,eS=LAND[iS]?EL[iS]:el,eE=LAND[iE]?EL[iE]:el,eW=LAND[iW]?EL[iW]:el;
          sh=cl(1+((eW+eN)-(eE+eS))*1.1,.84,1.16);}
        const gr=sh*(1+((nz(u,v,200,9)-.5)*.16+(nz(u,v,100,10)-.5)*.1+(lit(GV,u,v)-.5)*.5)*(1-ice*.8)); /* le grain fin + les plaques de terrain (champs, forêts claires, roche) */ // le grain : la terre n'est pas lisse
        r=R*gr;g=G*gr;b=Bc*gr;
      }else{
        const b2=B2[i],bruit=lit(GO,u,v)-.5,
          k=sm(.02,.36,b2)*(.28+.5*trop),
          pr=pr0+bruit*7,pg=pg0+bruit*30,pb=pb0+bruit*45;
        r=pr+(sr-pr)*k;g=pg+(sg-pg)*k;b=pb+(sb-pb)*k;
        if(al>glN-16){const glace=sm(0,1,(al-glN-(lit(GG,.9+(90-al)/200*CU9[q],.5+(90-al)/100*SU9[q])-.5)*16)/7); /* (25/12/2026) le bruit du bord se lit À PLAT autour du pôle : lu en longitude, il se pinçait avec les méridiens et la banquise dessinait une ÉTOILE */
          if(glace>0){r+=(236-r)*glace;g+=(244-g)*glace;b+=(250-b)*glace;}}
      }
      const o=i*4;D[o]=r<0?0:r>255?255:r;D[o+1]=g<0?0:g>255?255:g;D[o+2]=b<0?0:b>255?255:b;D[o+3]=255;}}
  x.putImageData(img,0,0);
}
const TERRE_VOLUTES=false; // (2026-10-14, passe graphismes) interrupteur d'UNE ligne : les volutes blanches peintes sur la Terre (les seuls « nuages » qu'on voie en orbite — buildClouds/buildCoton/mkCloud n'y créent rien, lvlNuageOk dit non). false = Terre sans nuages. FALSE (Sacha a validé le retrait des « nuages » de l'espace, 14/10) : la Terre du matin est nette ; remettre true pour les revoir.
const TERRE_PETITE=(function(){try{var q=location.search,mm=function(m){return !!(window.matchMedia&&matchMedia(m).matches);},tn=(mm('(pointer:coarse)')||('ontouchstart' in window)||navigator.maxTouchPoints>0)&&(mm('(hover:none)')||Math.min(screen.width,screen.height)<600);return !/[?&]allege=0\b/.test(q)&&(tn||/[?&](tel|mobile|allege)=1\b/.test(q));}catch(e){return false;}})(); /* (2026-11-09) la toile de la Terre : 512 × 256 sur téléphone (même test qu'ALLEGE, défini plus bas : SANS_DAUPHIN fait pareil), 1024 × 512 sur l'ordi */
const planetGroup=(function(){
  const g=new THREE.Group();
  // texture : océans profonds, continents verts, calottes blanches et volutes nuageuses
  // TEXTURE ÉQUIRECTANGULAIRE d'après la réf : EUROPE + AFRIQUE, océan azur vif, Sahara ocre,
  // massifs enneigés, récifs et fosses. Tout est procédural (aucun asset) mais géographiquement lisible.
  const W9=TERRE_PETITE?512:1024,H9=W9>>1,cv=document.createElement('canvas');cv.width=W9;cv.height=H9;const x=cv.getContext('2d');
  const peintTerre=function(x){const p9=terrePinceau(x,W9,H9,planetesAlea(77));while(!p9.next().done){}}; /* (2026-12-09, passe debug Vercel) d'une traite (repeinte par planetesPeint) — graine fixe : la Terre est la même à chaque repeinte */
  const tex=new THREE.CanvasTexture(cv);tex.wrapS=THREE.RepeatWrapping;tex.version=0;texLibere(tex);let pinceau9=null,peinte9=false; /* (2026-12-09, passe debug Vercel) version 0 : la toile encore vide n'est ni envoyée ni rendue (three n'envoie que version > 0) ; terreAvance la marque une fois peinte */ // (2026-10-14, passe perf mobile) 1024 × 512 peinte une fois : 2 Mo rendus après l'envoi (paliers 0-1)
  // ⚠ le grade final (expo + saturation + bloom) BRÛLE tout ce qui est clair : mesurée à [253,231,239],
  // la planète ressortait BLANCHE. On la rentre donc volontairement sombre — c'est le post qui la rallume.
  const globe=new THREE.Mesh(new THREE.SphereGeometry(PLANET_R,44,30),
    new THREE.MeshBasicMaterial({map:tex,fog:false,color:0x8a98b0})); // teinte multiplicative : garde le bleu-vert au lieu de saturer
  /* LE JOUR ET LA NUIT SUR LA TERRE (2026-09-26). En MeshBasic, le globe était éclairé UNIFORMÉMENT — une bille peinte, sans
     volume. Il prend un soleil — ⚠ PAS `SUN_DIR` : en orbite la planète suit le CAP de la caméra (lvlPlanete), et avec le vrai
     soleil on la voyait par sa face de NUIT la moitié du niveau (mesuré : en roulant vers le couchant, un disque bleu-noir). La
     lumière vient donc du dessus, un peu de côté et de derrière l'œil : la face visible est TOUJOURS le jour, le terminateur
     court sur le bord bas (le plus souvent sous la route). En orbite le disque « 1.61 » est éteint : rien ne le contredit.
     Une face de jour un peu plus vive, une face de NUIT bleu-nuit (jamais noire — la Terre reste lisible), un TERMINATEUR large et
     ourlé d'une bande de couchant, le REFLET du soleil sur les océans (masqué hors des bleus : Mars ou Vénus n'ont pas de mer),
     et un liseré d'atmosphère DANS le disque, plus fort côté jour. ⚠ le limbe additif et le halo qui BAT au rythme sont d'autres
     coquilles : on n'y touche pas. Compilé au menu par les `renderer.compile` de chauffe (le globe est dans la scène, même caché). */
  globe.material.onBeforeCompile=function(sh){
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWN9,vWP9,vL9;')
      .replace('#include <project_vertex>','#include <project_vertex>\nvWN9=normalize(mat3(modelMatrix)*normal);vWP9=(modelMatrix*vec4(transformed,1.)).xyz;'+
        'vec3 tc9=normalize(cameraPosition-modelMatrix[3].xyz),sd9=normalize(cross(tc9,vec3(0.,1.,0.))+vec3(1e-4));vL9=normalize(tc9*.5+vec3(0.,.75,0.)+sd9*.45);'+
        'gl_Position.z=gl_Position.w;'); // (2026-09-26, vague 2) sur le plan lointain, comme le dôme : tout ce qui est devant la cache, test de profondeur compris
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWN9,vWP9,vL9;')
      .replace('#include <envmap_fragment>',[
        '{ vec3 N=normalize(vWN9),V=normalize(cameraPosition-vWP9),uSol=normalize(vL9);float ndl=dot(N,uSol);',
        '  float jour=smoothstep(-.22,.30,ndl);vec3 c0=outgoingLight;',
        '  vec3 c=mix(c0*vec3(.30,.36,.58)+vec3(.004,.008,.026),c0*1.12,jour);',            // nuit bleu-nuit ↔ jour
        '  c+=vec3(1.,.42,.20)*.16*(1.-smoothstep(0.,.20,abs(ndl-.02)));',                  // le couchant qui court sur le terminateur
        '  float mer=smoothstep(.02,.12,c0.b-max(c0.r,c0.g));vec3 H=normalize(uSol+V);',
        '  c+=vec3(1.,.9,.74)*pow(max(dot(N,H),0.),70.)*mer*jour*.55;',                     // le soleil qui scintille sur l océan
        '  vec3 rim9=mix(mix(vec3(.85,.52,.30),vec3(.92,.82,.58),clamp(opacity*3.,0.,1.)),vec3(.30,.62,1.),step(.9,opacity));diffuseColor.a=1.;', // (2026-10-14, passe graphismes) la couleur du liseré se lit dans `opacity` (uniforme déjà là, inutilisé par un globe opaque) : 1 = bleu de la Terre (inchangé), 0 = ocre (Mars), .3 = crème (Jupiter, Saturne) ; l'alpha reste 1
        '  c+=rim9*pow(1.-clamp(dot(N,V),0.,1.),3.)*(.12+.40*jour);',                // l atmosphère vue par la tranche, DANS le disque
        '  outgoingLight=c; }',
        '#include <envmap_fragment>'].join('\n'));
  };
  globe.material.customProgramCacheKey=function(){return 'globeJourNuit3';};
  globe.rotation.z=.28; // axe incliné, comme la vraie
  g.add(globe);
  // ATMOSPHÈRE : un liseré bleu qui déborde du disque (BackSide = on ne voit que le pourtour)
  // LE LIMBE : vu d'aussi près, c'est LUI qui vend l'altitude — un liseré d'atmosphère qui déborde
  const atmo=new THREE.Mesh(new THREE.SphereGeometry(PLANET_R*1.045,40,28),
    new THREE.MeshBasicMaterial({color:0x8fd4ff,transparent:true,opacity:.20,side:THREE.BackSide,
      blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
  /* L'ATMOSPHÈRE EN DÉGRADÉ (2026-09-26, vague 2). La coquille ajoutait une opacité CONSTANTE : autour du disque un anneau bleu marine
     plat (mesuré #072e61, cerné net des deux côtés) — un liseré de dessin animé, pas de l'air — et un voile uniforme sur tout le globe.
     Elle dose désormais sa lumière à l'angle de vue : pleine au ras du disque (là où le regard traverse le plus d'air), nulle au bord
     extérieur de la coquille et au centre du globe. Même couleur, même opacité pilotée par la musique (LVLFX) et par le niveau (lvlAstre) :
     seul le PROFIL change. Le halo qui bat au rythme (la coquille suivante) n'est pas touché. */
  atmo.material.onBeforeCompile=function(sh){
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vN9a,vV9a;')
      .replace('#include <project_vertex>','#include <project_vertex>\nvN9a=normalMatrix*normal;vV9a=-mvPosition.xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vN9a,vV9a;')
      .replace('vec4 diffuseColor = vec4( diffuse, opacity );',
        'float nd9=abs(dot(normalize(vN9a),normalize(vV9a)));'+ // 0 au bord extérieur de la coquille, ≈ .29 au ras du disque (R / 1,045 R), → 1 au centre
        'vec4 diffuseColor=vec4(diffuse,opacity*2.2*smoothstep(0.,.29,nd9)*(1.-smoothstep(.29,.66,nd9)));');
  };
  atmo.material.customProgramCacheKey=function(){return 'atmoDegrade';};
  g.add(atmo);
  /* LE LIMBE QUI RESPIRE (2026-08-08) — « fais briller certains éléments comme la planète ».
     ⚠ ON NE TOUCHE PAS AU GLOBE. La doc juste au-dessus le dit : le grade final BRÛLE tout ce qui
     est clair, la planète est rentrée volontairement sombre pour que le post la rallume. Éclairer
     la TEXTURE la ramènerait au blanc plat qu'on avait déjà corrigé une fois. C'est donc le LIMBE,
     et lui seul, qui prend la musique : une seconde coquille additive plus large que la première,
     dont l'opacité et la teinte cognent au beat. Un halo qui gonfle autour d'un globe sombre se lit
     comme une atmosphère qui s'illumine ; un globe qui blanchit se lit comme un bug. */
  const halo=new THREE.Mesh(new THREE.SphereGeometry(PLANET_R*1.135,36,24),
    new THREE.MeshBasicMaterial({color:0x6fc0ff,transparent:true,opacity:.10,side:THREE.BackSide,
      blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
  g.add(halo);
  // ⚠ le renderOrder d'un GROUP ne se propage PAS aux enfants (mesuré : la planète n'apparaissait
  // pas du tout — différence de pixels 0). Comme tout astre, elle se dessine en PREMIER, sans test
  // de profondeur : le ciel derrière, tout le reste (nuages, route) la recouvre naturellement ensuite.
  g.traverse(o=>{if(o.material){o.material.depthWrite=false;o.material.depthTest=false;o.renderOrder=-8;}});
  /* (2026-09-26, vague 2 — audit GPU) LE GLOBE SE PEINT APRÈS LE CIEL. Le dôme passe désormais APRÈS les opaques (voir skyDome) : le globe,
     s'il restait premier et sans test de profondeur, serait recouvert par le ciel. Il se pose donc lui aussi sur le plan lointain (z = w)
     et se dessine juste après le dôme (21 > 20), AVEC le test de profondeur : la route, les caisses, la ville le cachent sans qu'on ait
     à peindre ses pixels pour rien. Même image. */
  globe.material.depthTest=true;globe.renderOrder=21;
  /* ⚠ LE HALO TRAVERSAIT LA ROUTE (2026-09-25, user : « on voit le rayonnement de la Terre à travers la route »).
     Le globe est OPAQUE : il passe dans la liste opaque, en premier, et la route le recouvre — parfait. Mais l'atmosphère
     et le limbe sont TRANSPARENTS : three.js dessine TOUS les transparents APRÈS tous les opaques, renderOrder ou pas.
     Sans test de profondeur, ils se peignaient donc PAR-DESSUS la route déjà posée. Ils reprennent le test (sans écrire
     de profondeur) : la route, les caisses, la ville les masquent ; le ciel, lui, est plus loin qu'eux. */
  atmo.material.depthTest=true;halo.material.depthTest=true;
  g.userData.globe=globe;g.userData.atmo=atmo;g.userData.halo=halo;
  const terreAvance=function(ms){if(peinte9)return true; /* (2026-12-09, passe debug Vercel) une tranche de `ms` millisecondes du pinceau ; vrai quand la Terre est peinte */
    try{if(!pinceau9)pinceau9=terrePinceau(x,W9,H9,planetesAlea(77));const t0=performance.now();let r9;do{r9=pinceau9.next();}while(!r9.done&&performance.now()-t0<ms);if(!r9.done)return false;}catch(e){try{console.warn('terrePinceau',e);}catch(_){}}
    peinte9=true;pinceau9=null;tex.needsUpdate=true;return true;};
  g.userData.terreTex=tex;g.userData.terreAvance=terreAvance;g.userData.terreAssure=function(){terreAvance(Infinity);};g.userData.terrePeinte=function(){return peinte9;};
  g.userData.tex=tex;g.userData.peintTerre=peintTerre;g.userData.W9=W9;g.userData.H9=H9;g.userData.peint='terre'; // (2026-10-14, passe graphismes) de quoi repeindre la toile (planetesPeint)
  scene.add(g);return g;
})();
/* <<<FIN CIEL>>> */
/* ===== LE FLOU DES TOILES SANS `ctx.filter` (24/10, relecture WebKit : « les bugs qui n'existent que sous Safari / WKWebView ») =====
   `ctx.filter='blur(Npx)'` n'existe dans AUCUN Safari (iOS 15 → 18 : derrière le réglage « Canvas Filters », éteint par défaut) : l'affectation
   y crée une simple propriété et rien n'est flouté — les rayons du soleil et les faisceaux des phares de TOUTES les caisses sortaient à bords
   nets sur iPhone (le `try` ne voit rien : il n'y a pas d'erreur). Là où le filtre manque, `flou2dRepli` floute la toile APRÈS le dessin :
   trois flous-boîtes séparables (≈ la gaussienne d'écart-type N du filtre CSS), en alpha prémultiplié (pas de frange sombre), le dehors de la
   toile transparent. Une fois par texture, au chargement (256 × 256 : quelques ms). Là où `ctx.filter` existe (Chrome, Firefox, Android) :
   la fonction rend tout de suite, rien ne change. */
function flou2dNatif(){if(flou2dNatif.v===undefined){try{flou2dNatif.v=typeof CanvasRenderingContext2D!=='undefined'&&('filter' in CanvasRenderingContext2D.prototype);}catch(e){flou2dNatif.v=false;}}return flou2dNatif.v;}
function flou2dRepli(c,w,h,s){if(flou2dNatif()||!(s>0))return;try{
  const im=c.getImageData(0,0,w,h),d=im.data,n=w*h,A=new Float32Array(n*4),B=new Float32Array(n*4);
  for(let i=0;i<n;i++){const a=d[i*4+3]/255;A[i*4]=d[i*4]*a;A[i*4+1]=d[i*4+1]*a;A[i*4+2]=d[i*4+2]*a;A[i*4+3]=d[i*4+3];}
  const wi=Math.sqrt(4*s*s+1);let wl=Math.floor(wi);if(wl%2===0)wl--;const m=Math.round((12*s*s-3*wl*wl-12*wl-9)/(-4*wl-4)); /* les 3 boîtes d'une gaussienne : m de largeur wl, les autres wl+2 */
  const passe=function(S,D,r,hz){const L=hz?w:h,K=hz?h:w,st=hz?4:w*4,k=1/(2*r+1);
    for(let j=0;j<K;j++){const o=hz?j*w*4:j*4;for(let ch=0;ch<4;ch++){let acc=0;for(let t=0;t<=r&&t<L;t++)acc+=S[o+t*st+ch];
      for(let i=0;i<L;i++){D[o+i*st+ch]=acc*k;const ad=i+r+1,ot=i-r;if(ad<L)acc+=S[o+ad*st+ch];if(ot>=0)acc-=S[o+ot*st+ch];}}}};
  for(let b=0;b<3;b++){const r=((b<m?wl:wl+2)-1)/2;passe(A,B,r,true);passe(B,A,r,false);}
  for(let i=0;i<n;i++){const a=A[i*4+3],q=a>0?255/a:0;d[i*4+3]=Math.round(a);d[i*4]=Math.round(A[i*4]*q);d[i*4+1]=Math.round(A[i*4+1]*q);d[i*4+2]=Math.round(A[i*4+2]*q);}
  c.putImageData(im,0,0);}catch(e){}}
const RAYS=(function(){ // 3-4 faisceaux diffus en éventail derrière les nuages (discrets)
  const cv=document.createElement('canvas');cv.width=64;cv.height=256;
  const c=cv.getContext('2d');
  try{c.filter='blur(5px)';}catch(e){}
  // MÊME PIÈGE que la nappe d'horizon : la 1re étape valait .5 EN BAS DU CANVAS, pile sur le bord —
  // une coupure franche en travers d'un sprite additif de 260 × 1700. On part donc de zéro et on
  // monte en 6 % de hauteur : le pied du rayon s'allume au lieu d'être tranché au couteau.
  const g=c.createLinearGradient(0,256,0,0);
  g.addColorStop(0,'rgba(255,190,150,0)');g.addColorStop(.06,'rgba(255,190,150,.5)');
  g.addColorStop(.55,'rgba(250,150,140,.18)');g.addColorStop(1,'rgba(240,130,130,0)');
  c.fillStyle=g;
  c.beginPath();c.moveTo(26,256);c.lineTo(38,256);c.lineTo(58,0);c.lineTo(6,0);c.closePath();c.fill();
  flou2dRepli(c,64,256,5); /* (24/10) Safari n'a pas `ctx.filter` : le même flou, après coup (voir LE FLOU DES TOILES SANS ctx.filter) */
  const tex=new THREE.CanvasTexture(cv);
  const arr=[];
  for(let i=0;i<RAY_ANGLES.length;i++){
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending,opacity:RAY_OPACITY,rotation:RAY_ANGLES[i]}));
    sp.renderOrder=-6; // épinglé derrière les nuages (voir sunSprite)
    sp.scale.set(260,1700,1);arr.push(sp);
  }
  return arr;
})();
const SUN_PERP=new THREE.Vector3().crossVectors(SUN_DIR,new THREE.Vector3(0,1,0)).normalize();
// Détection mobile / matériel faible AVANT le renderer : elle pilote antialias, DPR, ombres et post-traitement.
/* ⚠ `?tel=1` (ou `?mobile=1`) — LA VERSION TÉLÉPHONE SUR L'ÉCRAN D'ORDI (2026-09-24). « Une version
   mobile et tactile, jouable sur mon écran d'ordi avec le même affichage que sur un téléphone, mais
   sans simuler un écran de téléphone » : le jeu garde TOUTE la fenêtre, et prend le chemin téléphone
   complet — coque de menu, écran nu, volant à gauche, NITRO à droite, gaz auto, rendu mobile.
   Ce qui change par rapport à un vrai téléphone, et seulement ça : pas de gel « téléphone couché »
   (un écran d'ordi est en paysage, c'est normal), pas de plein écran forcé au premier clic, et une
   résolution d'image à la mesure d'un moniteur (voir `applyQ`). Toutes les commandes tactiles ont un
   repli souris ; le clavier reste branché ; un écran tactile d'ordi marche au doigt. */
/* ⚠ LES DEUX ÉDITIONS : `EDITION` est déclarée dans le <head> (2026-09-28), à côté de la COLONNE de l'ordi qui en dépend —
   c'est toujours la SEULE ligne qui diffère entre VERSION PRINCIPALE et AUTRE VERSION (voir synchro-versions.js). Dans la
   colonne, ce qui suit voit un écran de 390 × 844 non tactile : c'est donc ce chemin `FORCE_TEL` qui y tourne. */
const TACTILE_NATIF=(window.matchMedia&&matchMedia('(pointer:coarse)').matches)||('ontouchstart'in window)||navigator.maxTouchPoints>0;
const TEL_NATIF=TACTILE_NATIF&&((window.matchMedia&&matchMedia('(hover:none)').matches)||Math.min(screen.width,screen.height)<600); // (2026-10-01) l'ÉCRAN, pas la fenêtre — même test que la colonne du <head>
const FORCE_TEL=/[?&](tel|mobile)=1/.test(location.search)||(EDITION==='mobile'&&!TEL_NATIF&&!/[?&](pc|desktop)=1/.test(location.search)); // l'ORDI qui joue la version téléphone
const IS_MOBILE=FORCE_TEL||TEL_NATIF;
const PC_CLAVIER=document.documentElement.classList.contains('pcClavier'); /* (2026-11-16, Sacha : « une vraie version PC ») l'ORDINATEUR joue au CLAVIER : posé dans le <head> (html.pcClavier, voir LA VRAIE VERSION PC) ; interface seulement (les touches à l'écran, l'auto-école), jamais le rendu */
/* ===== LES DEUX VERSIONS DU JEU : MAX SUR ORDINATEUR, OPTIMISÉE SUR TÉLÉPHONE (2026-10-25, Sacha : « quand on lance Vercel, ça arrive sur la version
   maximum ; quand on lance le téléphone, c'est la version optimisée — que j'aie pas à te le redire ») =====
   UN SEUL code, DEUX régimes, séparés par UN SEUL drapeau :
     · `ALLEGE` = la version OPTIMISÉE : le VRAI téléphone (TEL_NATIF), ou un essai à la main (`?tel=1` / `?mobile=1` / `?allege=1`). `?allege=0` la coupe (comparer).
       C'est LUI qui garde TOUT ce qui retire de l'image : résolution, ombres, bloom, anticrénelage, densité des décors, satellites, cartes retirées du tirage…
     · l'ORDINATEUR (Vercel, /jouer/) = le MAX : chaque branche « PC » du code, jamais allégée.
   ⚠ `IS_MOBILE` NE DIT PAS « téléphone » : il est vrai AUSSI sur l'ordi, qui joue l'édition 'mobile' dans son cadre de téléphone (FORCE_TEL, voir EDITION). Il ne sert
   donc QU'À L'INTERFACE (tactile, disposition, cadre). Tout allègement de rendu ou de contenu se garde sur `ALLEGE` — `garde-allege.sh` (lancée par vercel-build.sh)
   REFUSE la publication si `IS_MOBILE` apparaît hors de la liste des fichiers d'interface. Les paliers `PAL.b(...)` restent sûrs (l'ordi est au palier 2).
   Le 24/10, des retraits « téléphone » gardés par IS_MOBILE ont dégradé le PC (forêt, dunes, Crypto City, Jade, satellites) : c'est pour que ça ne revienne pas. */
/* `LOOK_TEL` = L'IMAGE TELLE QU'ELLE A ÉTÉ RÉGLÉE (DA, étalonnage dans l'ACES, bloom .44, flou de boost) : elle a été mise au point dans le cadre téléphone,
   donc la MÊME sur ordi et sur téléphone — ce n'est PAS un allègement, on n'y touche pas pour « améliorer » le PC (ça changerait les couleurs et le halo que Sacha a validés). */
const LOOK_TEL=FORCE_TEL||TEL_NATIF;
/* ===== LE PROFIL DE L'APPAREIL — PRF (2026-11-14, Sacha : « mon pote en iPhone 15 a la même image que mon 13 Pro. Un iPhone 17/18 doit avoir la version Vercel ; mon 13 Pro la meilleure version possible. Plus de MOYENNE, seulement HAUTE et BASSE ») =====
   Un axe À PART de PAL (PAL.n reste 0/1/2 : les tables PAL.B n'ont que 3 colonnes). Seulement sur un VRAI téléphone (TEL_NATIF) : l'ordinateur, Vercel compris, n'en voit RIEN.
   LA CLASSE (PRF.c0 = le modèle `window.__ccAppareil`, « iPhone14,2 » posé par l'app avant ce script ; `?appareil=iPhone17,1` au banc) :
     0 hors profil (ordinateur, iPhone sans modèle connu — Safari —, paliers 0-1 : RIEN ne change) · 1 RÉCENT iPhone13,x-14,x (12, 13, 13 Pro, 14, SE 3 : A14-A15)
     2 FORT iPhone15,x-16,x (14 Pro, 15, 15 Pro : A16-A17 Pro) · 3 TRÈS FORT iPhone17,x (16, 16 Pro : A18) · 4 MAX iPhone18,x et au-dessus (17, Air, 18… : A19 et après).
     (2026-11-15) la classe suit désormais la FAMILLE du modèle exact : le 16e (iPhone17,5, A18 à 4 cœurs GPU) est en classe 2 — voir LA TABLE DES PROFILS RECALÉE, plus bas.
     `?classe=1..4` force. `PRF.c` = la classe du MODÈLE (ou forcée) : le juge ne la touche plus.
   LE PLAFOND `PRF.plaf` (1 à 4 ; 4 = aucun) = le NIVEAU MAXIMAL TENU par ce modèle, appris en course par le juge (moteur/profil-juge.js, `localStorage.cashcarProfil` v2, `prfApprend(plaf)`) :
     (2026-11-14, pilote : « baisser la classe 4 en 3 ne changeait rien en HAUTE ») le niveau est min(niveau de (classe, réglage), plafond), le statique suit min(nMax de la classe, plafond)
     au lancement suivant ; jamais sous N1. Le plafond porte aussi une CADENCE (`PRF.plafFps`, champ `pf` : 30 ou rien) : l'échelle des CRANS (`prfK`) est 1 N1 · 2 N2 · 3 N3 à 30 · 4 N3 (à la cadence
     de la table) · 5 N4 = aucun plafond ; une classe 4 en BASSE (N3 à 60) qui rame passe d'abord à N3 à 30, puis N2. Mur fini (`mur.fin` passé, pas de témoin en vol) → dès ce lancement on retente
     UN CRAN au-dessus du plafond (`PRF.essai`, 2026-11-14, pilote), pas le niveau du modèle.
     `?classe=` / `?prfniv=` forcent : le plafond ne joue pas.
   LE RÉGLAGE `PRF.q` : 'fast' (BASSE) ou 'haute' (HAUTE), lu BRUT dans `cashcarSave` (SAVE n'existe pas encore) ; jamais choisi, ou l'ancien 'net' (MOYENNE) = le défaut de la classe. Suivi à chaud (`prfRegle`).
   LE NIVEAU `PRF.n` = f(classe, réglage), table `PRF.T.c` : classe 1 BASSE N1 / HAUTE N2 · 2 : N2 / N3 · 3 : N3 / N4 · 4 : N3 / N4 (défaut HAUTE) ; (2026-11-15) tous à 30 i/s, le 60 se MÉRITE (voir plus bas) ;
     le 60 mérité vaut dans les deux réglages jusqu'au niveau où il a été tenu (la HAUTE ne vise jamais moins que la BASSE à niveau égal).
     N1 = l'image d'aujourd'hui + les traînées nettes (rendu/rubans-nets.js) + la loupe allongée le long des rubans (classe 1 en BASSE ; `?sans=profil` = le témoin d'avant) · N2 = DPR 1,5, halo plein à 4 étages, ombre 1024, ciel et traits pleins (leviers a b d e éteints)
     N3 = N2 + DPR 2 + l'image PC statique (ombre 1280 PCFSoft, 5 étages, leviers c et i éteints) · N4 = N3 + maps pleines + le budget de pixels du N4 (2026-11-15 : par famille, voir plus bas ; avant : les pixels réels dans 3,2 Mpx et 60 i/s visés).
   STATIQUE (figé à la construction : filtre d'ombre, anisotropie, livrées, photos du ciel, autoroute, vitrine) = `PRF.nMax` (le niveau HAUTE de la classe) ; `PRF.pc` = nMax ≥ 3.
   À CHAUD (DPR, résolution et étages du halo, taille d'ombre, ciel, densités, cadence) = `PRF.n`. Tous les chiffres sont dans `PRF.T` ; essais : `?prfdpr=1.75` `?prfniv=3` `?prffps=60`.
   `?sans=profil` = tout comme avant. `window.dbgPrf()` décrit (rendu/nettete-qualite.js ; `dbgProfil` reste l'écran PROFIL du joueur, voitures/plaque.js) ; une ligne `profil` dans la boîte noire au chargement et à chaque changement, sur un téléphone profilé seulement. */
function prfLit(){try{const a=JSON.parse(localStorage.getItem('cashcarProfil')||'null');return a&&a.v===2&&(a.plaf==null||(a.plaf>=1&&a.plaf<=4))&&(!a.pf||a.pf===30)?a:null;}catch(e){return null;}} /* (2026-11-14, LE PLAFOND) format v2 {v:2,m,t,plaf,pf,mur:{n,j,fin},l,lT,vol} (pf = 30 : le plafond est « N3 à 30 ») ; l'ancien v1 (une classe apprise, jamais publié hors de la branche) est ignoré */
function prfK(n,f){return n>=4?5:n===3?(f===60?4:3):Math.max(1,n|0);} /* (2026-11-14, LE PLAFOND) le CRAN d'un niveau tenu à une cadence (voir PRF) */
function prfKPlaf(pl,pf){return !pl||pl>=4?5:pl===3?(pf===30?3:4):Math.max(1,pl|0);} /* le cran d'un plafond enregistré */
function prfDeK(k){return k>=5?{plaf:4,pf:0}:k===4?{plaf:3,pf:0}:k===3?{plaf:3,pf:30}:{plaf:Math.max(1,k|0),pf:0};} /* le plafond {plaf, pf} d'un cran */
function prfApprend(pl,plus){ /* (pour le juge) le niveau maximal que ce téléphone tient vraiment (1 à 4) : appliqué au lancement SUIVANT */
  try{if(!PRF.c0)return null;const a=Object.assign(prfLit()||{v:2},plus||{},{v:2,plaf:Math.max(1,Math.min(4,pl|0)),m:PRF.modele,t:Date.now()});localStorage.setItem('cashcarProfil',JSON.stringify(a));if(PRF.on)try{window.__ccNote('profil','appris : plafond N'+a.plaf+' (classe '+PRF.c0+')');}catch(e){}return a;}catch(e){return null;}}
/* ===== LA TABLE DES PROFILS RECALÉE SUR LA MESURE (2026-11-15, Sacha : « aller au maximum du couple fluidité / qualité ») =====
   MESURÉ (13 Pro de Sacha, branché, économie d'énergie, 30 i/s visés, budget 33 ms) : N1 (DPR 1,25, 0,51 Mpx de scène) 15-16 ms ; N2 (1,5 · 0,74 Mpx) 18-21 ms, tient 9 min à serious ;
   N3 (2,0 · 1,32 Mpx, statique PC) 29 ms puis critical en 3 min ; N4 (3,0) critical, 20 i/s. Ce qui tient, c'est une PART DU BUDGET (≈ 55-64 %), pas un DPR : désormais
     · UN BUDGET DE PIXELS DE SCÈNE PAR FAMILLE DE PUCE ET PAR NIVEAU (`T.px`, en Mpx ; `prfDprDe` le rend en DPR pour l'écran réel, arrondi à 0,05, jamais au-dessus des pixels
       de l'écran ni sous le plancher du niveau `pxMin`) : un Pro Max ne calcule plus 20 % de pixels de plus qu'un 13 Pro à niveau égal. Les familles (`prfFam`, le modèle exact) :
       A = iPhone13,x (A14) et iPhone14,4 / 14,5 / 14,6 (13 mini, 13, SE 3 : A15 à 4 cœurs GPU) · B = iPhone14,2 / 14,3 / 14,7 / 14,8 (13 Pro, 13 Pro Max, 14, 14 Plus : A15 à 5 cœurs)
       · C = iPhone15,x (A16 : 14 Pro, 15) ET iPhone17,5 (16e : A18 à 4 cœurs GPU, classe 2) · D = iPhone16,x (A17 Pro : 15 Pro) · E = iPhone17,x (A18 : 16, 16 Pro) · F = iPhone18,x et au-dessus (A19+).
       Classes : A B → 1 · C D → 2 · E → 3 · F → 4. ⚠ Les chiffres de A et de C à F sont des ESTIMATIONS (écarts de puce publics, rien de mesuré ici) que le juge et le juge de chaleur
       corrigent ; seuls B N1 (= l'image d'aujourd'hui, au pixel près sur 390×844) et B N2 sont mesurés. Les cases hors de la table du pilote (un niveau qu'une famille n'atteint que forcé
       ou plafonnée) sont des REPLIS, notés « r ». `?prfpx=0.9` impose un budget (Mpx) aux niveaux N2-N4 (au N1 il ne peut que BAISSER : borné par le plafond d'aujourd'hui) ; `?famille=A..F` choisit
       la famille ; `?classe=N` SEUL garde les DPR fixes d'avant (comparables aux mesures du build 117 ; arbitrage du pilote, 15/11) : la famille ne se force que par `?famille=` ou `?appareil=` ;
       `?sans=familles` = les DPR fixes d'avant (N2 1,5 · N3 2 · N4 3,2 Mpx entre 2 et 3) et la classe par le premier numéro du modèle.
       (2026-11-15, arbitrages du pilote après le contrôle adverse) AUCUNE BAISSE NON MESURÉE sous l'image d'aujourd'hui : la famille A n'a PAS de budget au N1 (le plafond d'aujourd'hui, 1,25, au pixel près ;
       en HAUTE N2 elle est à 1,3). AUCUNE HAUSSE NON MESURÉE EN BASSE : en BASSE le DPR d'une famille ne dépasse jamais celui d'avant (`prfDprAvant` : la famille C reste à 1,5 au N2) ; les hausses
       par famille ne valent qu'en HAUTE.
     · LE 60 SE MÉRITE : toutes les classes démarrent à 30 i/s (N4 compris). Familles E et F seulement (classes 3-4, 16e exclu) : une course entière (≥ 60 s jugées, nominal ou fair, hors
       économie d'énergie) dont le TRAVAIL d'une image (`CAD.w`, le processeur ; la seule mesure fiable à 30 calées sans réarmer de sonde) a une médiane sous 11 ms = CANDIDAT ; la course
       suivante part à 60 et l'ESSAIE 10 s (`PRF.e60n`) ; tenue → le 60 est DÉBLOQUÉ pour ce téléphone (`cashcarProfil.f60` : jusqu'à ce niveau), raté → mur de 1, 2, 4, 8 jours.
       Deux courses où le 60 n'est pas tenu → retour à 30 avec mur (moteur/profil-juge.js). `fair60` = 0 : après un serious, le 60 ne revient qu'au retour à nominal.
       Défauts : classes 1-2-3 BASSE, classe 4 HAUTE (N4 à 30 = « la version Vercel » en image). `?sans=merite60` = la cadence d'avant (N4 et classe 4 à 60 d'office, classe 3 en HAUTE, fair60 = 1).
     · À SERIOUS (gouverneur doux, capteur) les N3 et N4 rendent de la résolution : N3 × 0,75, N4 × 0,7 (`dkDoux`, moteur/gouverneur-paliers.js ; `?sans=douxn3`) ; N1 et N2 gardent la leur.
     · LE TÉMOIN « PAGE TUÉE » : une seule page tuée en course ne baisse plus rien (batterie vide, redémarrage forcé, Xcode) ; il en faut DEUX en 7 jours (`tv`, `?sans=temoin2` = un seul). */
const PRF=(function(){
  const q=location.search,nb=function(re){const m=re.exec(q);return m?+m[1]:0;};
  const T={
    /* N1 : AUCUNE valeur de cette ligne n'est lue — c'est le code d'aujourd'hui (leviers a-f, i ; DPR 1,25 ; halo ½ à 3 étages ; ombre 768 PCF ; loupe) — sauf (2026-11-15) le plancher du budget de pixels `pxMin` */
    n:{1:{nom:'N1',loupeArete:0,fps:30,eteints:'',pxMin:1}, /* loupeArete (2026-11-15, lot ombre-image, rendu/loupe-caisse.js) : la loupe reconstruit aussi les ARÊTES hors du disque de la caisse — éteinte en N1 ; en N2-N4 allumée SEULEMENT en HAUTE (arbitrage du pilote : BASSE = la fluidité d'abord, coût non mesuré sur le 13 Pro) ; `?loupearete=1` la force, `?sans=loupearete` la retire */
       2:{nom:'N2',loupeArete:1,dpr:1.5,pl:1.25,bas:1,ombre:1280,mips:4,fps:30,eteints:'abde',pxMin:1.25}, /* (2026-11-14, pilote) ombre 1280 : le bord en escalier se voyait à 1024 PCF sur les planches */
       3:{nom:'N3',loupeArete:1,dpr:2,pl:1.5,bas:1.25,gros:1,ombre:1280,mips:5,fps:30,eteints:'abcdei',pxMin:1.5,dkDoux:.75},
       4:{nom:'N4',loupeArete:1,px:3.2e6,dprMin:2,dprMax:3,plK:.72,basK:.5,bas0:1.25,gros:1,ombre:1280,mips:5,fps:30,eteints:'abcdei',dkS:.7,pxMin:2,dkDoux:.7}}, /* dkS (2026-11-14, pilote) : à serious (et serious qui dure ; sans capteur, le palier 2 de la dose) le N4 descend à 70 % de son plafond (gouverneur-paliers.js ; les autres niveaux 80 %) ; dkDoux (2026-11-15) : la même chose sous le gouverneur doux, N3 et N4 seulement ; dpr / px / dprMin / dprMax : la règle d'avant (`?sans=familles`) */
    /* pl/bas : planchers de l'échelle QL (NETTE puis effondrement) ; plK/basK : en part du plafond ; gros : 2 + 1 crans de résolution (chacun réalloue la toile) au lieu des pas de 0,08 */
    px:{A:{1:0,2:.55,3:.74,4:.9},B:{1:.51,2:.74,3:1.32,4:2},C:{1:.51,2:.9,3:1.05,4:1.32},D:{1:.51,2:1,3:1.25,4:1.6},E:{1:.51,2:1,3:1.32,4:2},F:{1:.51,2:1.2,3:1.6,4:2.6}}, /* (2026-11-15) Mpx de scène par famille et par niveau. Table du pilote : A N1-N2 (A N1 = 0 : pas de budget, le plafond d'aujourd'hui — arbitrage du 15/11) · B N1-N2 · C N2-N3 · D N2-N3 · E N3-N4 · F N3-N4 ; replis (r) : A N3 .74 N4 .9 · B N3 1,32 (le N3 mesuré) N4 2 · C-F N1 .51 (l'image du 13 Pro) · C N4 1,32 · D N4 1,6 · E N2 1 · F N2 1,2 */
    c:{1:{fast:1,haute:2,def:'fast'},2:{fast:2,haute:3,def:'fast'},3:{fast:3,haute:4,def:'fast'},4:{fast:3,haute:4,def:'haute'}}, /* (2026-11-15) la classe 3 part en BASSE ; plus de 60 d'office (fpsFast) : le 60 se mérite */
    fair60:0, /* (2026-11-15, pilote) profil à 60 i/s : après un serious, le 60 ne revient qu'au retour à nominal (la retenue MOB_S.actif, gouverneur-thermique.js) ; 1 = dès fair (14/11) */
    jugeH:1.3, /* (2026-11-14, pilote) le juge en HAUTE : lente si p50 > période × 1,3 (« quelques accrocs acceptés ») ; en BASSE × 1,15 (moteur/profil-juge.js) */
    hauteK:2, /* HAUTE : l'échelle QL ne descend pas au-delà de ce cran (ombre en vol ½, ombre 768) ; le gouverneur de chaleur garde la main */
    vhd:{3:{px:1.8e6,dpr:3,ombre:2048},4:{px:2.6e6,dpr:3,ombre:2048}}, /* la vitrine du menu quand l'image est « PC » (nMax ≥ 3) ; nMax ≤ 2 : celle d'aujourd'hui (densité 2, ombre 1024). ⚠ vhdDpr ne descend jamais sous le plafond de la course : en N4 HAUTE (DPR 3) c'est lui qui joue, px ne compte qu'en BASSE */
    fam:!/[?&]sans=[^&]*familles/.test(q),m60:!/[?&]sans=[^&]*merite60/.test(q),t2:!/[?&]sans=[^&]*temoin2/.test(q),
    n7:!/[?&]sans=[^&]*inactifcrs/.test(q),n9:!/[?&]sans=[^&]*roset/.test(q),n10:!/[?&]sans=[^&]*pqsuit/.test(q), /* (2026-11-15) les interrupteurs des relectures n7 (moteur/profil-juge.js), n9 (rendu/nettete-qualite.js qlDoux), n10 (moteur/cadence.js cadFin) */pxForce:nb(/[?&]prfpx=([\d.]+)/),
    dprForce:nb(/[?&]prfdpr=([\d.]+)/),nivForce:Math.max(0,Math.min(4,nb(/[?&]prfniv=([1-4])\b/))),fpsForce:nb(/[?&]prffps=(30|60)\b/)};
  if(!T.m60){T.n[4].fps=60;T.c[3].def='haute';T.c[4].fpsFast=60;T.fair60=1;} /* `?sans=merite60` : la cadence d'avant (14/11) */
  /* (2026-11-14, LE JUGE DE CHALEUR, moteur/profil-juge.js) `T.chaudK` = le CRAN (prfK) au-dessus duquel le niveau ne monte plus POUR LE RESTE DE LA SÉANCE : posé à chaud par le juge quand une course a fait
     passer le téléphone de serious (ou moins) à critical ; gardé dans `sessionStorage.ccPjgChaud` (le rechargement qui suit une perte du contexte 3D reste la même séance) ; jamais le statique (nMax). `?prfniv=` et `?sans=jugechaud` : jamais. */
  T.chaudK=0;try{const c9=JSON.parse(sessionStorage.getItem('ccPjgChaud')||'null');if(c9&&c9.k>=1&&c9.k<=4&&!T.nivForce&&!/[?&]sans=[^&]*jugechaud/.test(q)){T.chaudK=c9.k|0;T.chaudC=c9.c|0;}}catch(e){}
  const P={on:false,c:0,c0:0,q:'fast',n:1,nMax:1,pc:false,fps:30,dpr:0,src:'',modele:'',fam:'',appris:null,plaf:4,plafFps:0,essai:false,f60n:0,e60n:0,temoin:null,T:T};
  P.haute=function(){return P.q==='haute';};
  if(!TEL_NATIF){P.src='ordinateur';return P;}
  if(/[?&]sans=[^&]*\bprofil\b/.test(q)){P.src='?sans=profil';return P;}
  let m='';try{const x=/[?&]appareil=(iPhone\d+,\d+)/.exec(q);m=x?x[1]:String(window.__ccAppareil||'');}catch(e){}
  P.modele=m;const g=+((/^iPhone(\d+),\d+$/.exec(m)||[])[1]||0);
  P.c0=T.fam?prfClasseFam(prfFam(m)):!g||g<=12?0:g<=14?1:g<=16?2:g===17?3:4; /* (2026-11-15) la classe suit la FAMILLE du modèle exact (16e en classe 2) ; `?sans=familles` : le premier numéro */
  const fc=/[?&]classe=([1-4])\b/.exec(q),ff=/[?&]famille=([A-F])\b/.exec(q);
  if(fc){P.c0=P.c=+fc[1];P.src='?classe='+fc[1]+(m?' (modèle '+m+')':'');}
  else{P.c=P.c0;P.src=m?'modèle '+m:'modèle inconnu';let a=prfLit();
    if(a&&a.vol&&a.m===m&&P.c0>=1){ /* (2026-11-15, relecture n8) LE TÉMOIN D'UNE PAGE TUÉE : il faut DEUX pages tuées en course en 7 jours pour qu'il baisse ; la première rend l'enregistrement d'avant (et se note dans `tv`) */
      let r9=null;try{r9=a.vol.r?JSON.parse(a.vol.r):null;}catch(e){}r9=r9&&r9.v===2&&r9.m===m&&(r9.plaf==null||(r9.plaf>=1&&r9.plaf<=4))&&(!r9.pf||r9.pf===30)?r9:null;
      const t9=Date.now(),L9=(r9&&Array.isArray(r9.tv)?r9.tv:[]).filter(function(x){return x>0&&t9-x<7*864e5;});L9.push(a.vol.t||t9);
      P.temoin={n:L9.length,de:a.vol.de|0,garde:!T.t2||L9.length>=2};
      if(P.temoin.garde){a=Object.assign({},r9||{},{v:2,m:m,t:a.t||t9,plaf:a.plaf,pf:a.pf,mur:a.mur,l:0,lT:0,vol:a.vol,tv:[]}); /* (2026-11-15, contrôle 3) le témoin ne garde que plaf/pf/mur : le reste de l'enregistrement d'avant (f60, e60, m60, l6, br) est rendu */P.src+=' · page tuée en course ('+(T.t2?'2e en 7 j':'?sans=temoin2')+') : le témoin baisse';}
      else{a=Object.assign({},r9||{v:2,m:m,t:t9},{tv:L9});delete a.vol;P.src+=' · page tuée en course (1re en 7 j) : rien ne baisse';}
      P.temoin.rec=a;}
    if(a&&P.c0>=1&&a.m===m&&a.plaf&&prfKPlaf(a.plaf,a.pf)<5&&!T.nivForce){P.appris=a; /* (2026-11-14, LE PLAFOND) le cran maximal tenu, appris en course ; mur fini (et pas de témoin en vol) = UN cran au-dessus, DÈS CE LANCEMENT */
      const k0=prfKPlaf(a.plaf,a.pf),tx=function(k){const d=prfDeK(k);return k>=5?'aucun':'N'+d.plaf+(d.pf?' à '+d.pf:'');};
      if(a.mur&&Date.now()>=a.mur.fin&&!a.vol){const d=prfDeK(k0+1);P.essai=true;P.plaf=d.plaf;P.plafFps=d.pf;P.src+=' · mur fini : plafond '+tx(k0)+' → '+tx(k0+1)+' retenté';}
      else{P.plaf=a.plaf;P.plafFps=a.pf===30?30:0;P.src+=' · plafond appris en course : '+tx(k0);}}
    if(a&&P.c0>=3&&a.m===m&&T.m60){ /* (2026-11-15, LE 60 SE MÉRITE) le 60 débloqué (f60 : jusqu'à ce niveau), ou un essai de 10 s en attente (e60) */
      if(a.f60&&a.f60.n>=1)P.f60n=Math.min(4,a.f60.n|0);
      if(a.e60&&a.e60.n>(P.f60n|0)&&!(a.m60&&Date.now()<a.m60.fin))P.e60n=Math.min(4,a.e60.n|0); /* (2026-11-15, contrôle 5) lus indépendamment : un essai au N4 en attente survit au 60 mérité du N3 */
      if(P.f60n)P.src+=' · 60 i/s mérité (jusqu\'au N'+P.f60n+')';if(P.e60n)P.src+=' · essai du 60 en attente (N'+P.e60n+')';}}
  if(P.c<1){P.c=0;P.src+=' · hors profil';return P;}
  P.fam=T.fam?(ff?ff[1]:fc&&!/[?&]appareil=iPhone\d+,\d+/.test(q)?'':prfFam(m))||'':''; /* (2026-11-15) la famille du budget de pixels ; `?classe=` seul : aucune (les DPR fixes d'avant, arbitrage du pilote) */
  P.on=true;if(T.chaudK&&T.chaudC!==P.c)T.chaudK=0; /* (LE JUGE DE CHALEUR) le cran de la séance ne vaut que pour la classe qui l'a appris (un banc qui change de ?classe= repart sans) */if(T.chaudK)P.src+=' · séance brûlante : '+(T.chaudK>=5?'N4':'N'+prfDeK(T.chaudK).plaf+(prfDeK(T.chaudK).pf?' à '+prfDeK(T.chaudK).pf:''))+' au plus';
  let s=null;try{s=JSON.parse(localStorage.getItem('cashcarSave')||'null');}catch(e){}s=s&&typeof s==='object'?s:{};
  const netq=s.q==='net'||s.q==='haute',choisi=s.qChoisi===1||(s.qChoisi===undefined&&netq);
  const v9=choisi?s.q:null;P.q=v9==='haute'||v9==='fast'?v9:T.c[P.c].def;P.qBrut=s.q==null?null:String(s.q);
  P.n=prfNivT(T,P.c,P.q,P.plaf,m);P.nMax=T.nivForce||Math.min(T.c[P.c].haute,P.plaf);P.pc=P.nMax>=3;P.fps=prfFpsT(T,P.c,P.q,P.n,P.plafFps,P);
  return P;})();
/* ===== LES GRAPHISMES EN PLUS — GRAPHPLUS (2026-12-14, Sacha : « de meilleurs graphismes sans perdre de performance ») =====
   MESURÉ (vrai iPhone 13 Pro, Survivant à 8, v1743) : 5 à 6 ms de rendu GPU par image pour ~33 ms de processeur : la puce graphique a de la marge, pas le processeur.
   Le téléphone de classe 1 (familles A et B : iPhone 13 et 14) en BASSE, niveau N1, reçoit ce qui ne coûte QUE de la puce graphique (aucun appel de dessin en plus) :
     · la RÉSOLUTION du N2 de sa famille (B : 0,74 Mpx = DPR 1,5 au lieu de 1,25 ; A : 0,55 Mpx ≈ 1,3), voir prfDprDe (palier-appareil.js) ; le plancher NETTE reste 1,25 :
       l'échelle QL a donc des crans de résolution 1,5 → 1,25 et redescend seule si les images ralentissent ; le gouverneur de chaleur garde la main sur DPR_CAP ;
     · l'OMBRE en carte 1024 au lieu de 768 (cran QL 0-3), 768 aux crans 4+ (au lieu de 512) ; le gouverneur la borne toujours (qlOmbN1, triptyque-bloom.js ombreTel).
        · (vague 2) le HALO en pleine résolution au lieu de ½ aux crans QL 0-2, ½ au-delà (×0,75 au cran 3+, comme avant), tant que le gouverneur n'a pas réglé le halo lui-même (IMG_REGLE0.ok), voir qlPose ;
   Jamais : hors profil, en HAUTE (déjà N2), après une descente du pilote N2 → N1, sous un plafond appris au N1, une séance brûlante, ou un niveau forcé. `?sans=graphplus` = comme avant ; `dbgGraphPlus()`. */
const GRAPHPLUS=TEL_NATIF&&!/[?&]sans=[^&]*\bgraphplus\b/.test(location.search);
const GP_MULTI_CHAUD=!/[?&]sans=[^&]*\bgpmulti\b/.test(location.search);
function gpN1(n){if(n===undefined)n=PRF.n;return GRAPHPLUS&&PRF.on&&PRF.c===1&&n<=1&&PRF.q!=='haute'&&!PRF.T.chaudK&&!PRF.T.nivForce&&(PRF.plaf|0)>=2&&!!PRF.fam&&!gpPiloteDescend()&&!(function(){try{return MOB_S.thermo>=3||(MOB_S.thermo>=2&&GP_MULTI_CHAUD&&MULTI.on);}catch(e){return false;}})();} /* (2026-12-14, lot 7 — audit P11) en SURVIVANT, dès serious (thermique 2) : la résolution, l'ombre et le halo rendus le 13/12 sont les premiers à s'éteindre (le N1 reprend son budget d'avant). Le solo ne les perd qu'au critique, comme avant. `?sans=gpmulti` : comme avant */ /* (14/12, relecture) au critique, le N1 reprend son budget d'avant (DPR 1,25 × 0,8) */
/* ===== LES CAISSES BELLES — RETIRÉ (2026-12-14, vague 4 de GRAPHPLUS) =====
   La vague 3 posait `FSTU.uHdr` (l'éclat des reflets du ciel sur la carrosserie, voitures/finition.js `fstuHdr`) à 0,35 en course, en croyant qu'il y valait 0.
   MESURÉ au banc (course, nuages midi, N1 classe 1) : il y vaut DÉJÀ 0,7 × le jour du niveau, téléphone comme ordinateur — LA FINITION EN COURSE (20/10, passe-textes.js :
   chaque ciel de niveau repeint en reflets nets et `finLaque('menu')`). Le code ne s'armait donc jamais (FSTU.garage = 'menu') : retiré. Reste le crochet du banc :
   `dbgCaissesBelles(v)` pose l'éclat à v À CHAUD (caméra figée : la même image à plusieurs forces) ; `dbgCaissesBelles()` le lit. Le prochain ciel le repose. */
window.dbgCaissesBelles=function(v){try{if(v!=null)FSTU.uHdr.value=Math.max(0,Math.min(2,+v||0));return {uHdr:FSTU.uHdr.value,garage:FSTU.garage,env:FSTU.env,menuW:FSTU.menuW};}catch(e){return {err:String(e)};}};
/* ===== GRAPHPLUS, VAGUE 5 (2026-12-14) — LA ROUTE NETTE AU LOIN ET LES ARÊTES (N1 de la classe 1, gpN1) =====
   Vu dans le code : le téléphone avait DÉJÀ l'anisotropie 4 sur la route (rendu/bitume-beton.js, autoroute.js ; l'ordinateur 8) et le FXAA de la passe finale (FXAA_ON, partout).
   Ce que le N1 a de moins que l'ordinateur et le N2, et qui ne coûte que de la puce graphique (aucun appel, aucune passe de plus) :
     · (essayé puis RETIRÉ, mesuré invisible) l'anisotropie 8 au lieu de 4 sur l'asphalte et les lignes : même image figée, 0,04-0,07 % de pixels changés = le bruit de la scène ;
       `dbgGraphPlus({aniso:n})` la règle à chaud au banc ;
     · GP_ARETES (`?sans=gparetes`) : les ARÊTES de la loupe (rendu/loupe-caisse.js, l'agrandissement qui suit les contours hors du disque de la caisse, réservé au N2+
       en HAUTE) au N1, tant que l'échelle QL est à son départ (cran ≤ 1) : elles sautent au premier cran qui descend, et la loupe entière tombe au chaud (son propre garde).
   `?sans=graphplus` coupe tout. */
const GP_ARETES=GRAPHPLUS&&!/[?&]sans=[^&]*\bgparetes\b/.test(location.search);
function gpPiloteDescend(){try{return pilOn()&&(PILO.N0>1||!!PILO.gpOff);}catch(e){return false;}} /* (lot 7) PILO.gpOff : le premier ROUGE de la course a éteint les ajouts (moteur/pilote-qualite.js) */ /* (2026-12-14, vague 2) le N1 où le PILOTE est descendu depuis le N2 (cran K ≥ 9) n'est pas un N1 « de base » : graphplus ne lui rend rien, sinon il annulerait la descente (le pilote n'est pas encore déclaré au tout premier appel : faux) */
window.dbgGraphPlus=function(o){if(o&&o.aniso){try{for(const t9 of [ASPH_TEX,LIGNE_TEX])if(t9&&t9.anisotropy!==(o.aniso|0)){t9.anisotropy=o.aniso|0;t9.needsUpdate=true;}}catch(e){}} /* (vague 5, banc) {aniso:n} : l'anisotropie de la route à chaud */let b=null;try{b=qlBornes();}catch(e){}return {on:GRAPHPLUS,n1:gpN1(),classe:PRF.c,fam:PRF.fam,n:PRF.n,q:PRF.q,plaf:PRF.plaf,dprCap:+DPR_CAP.toFixed(3),curDPR:+curDPR.toFixed(3),cran:QL.k,pl:b&&+b.pl.toFixed(3),kNet:b&&b.kNet,ombre:sun.shadow.mapSize.x,ombre0:QL.ombre0,toile:[renderer.domElement.width,renderer.domElement.height],uHdr:FSTU.uHdr.value,halo:BLOOM_BASE,aniso:typeof ASPH_TEX!=='undefined'&&ASPH_TEX?ASPH_TEX.anisotropy:null,aretes:typeof LOUPE!=='undefined'&&LOUPE.U&&LOUPE.U.uAr?LOUPE.U.uAr.value.x:null,loupe:typeof LOUPE!=='undefined'?LOUPE.on:null};};
function prfFam(m){const x=/^iPhone(\d+),(\d+)$/.exec(m||'');if(!x)return '';const g=+x[1],k=+x[2]; /* (2026-11-15) la FAMILLE de puce d'un modèle exact (voir LA TABLE DES PROFILS RECALÉE) ; '' = hors profil */
  return g<=12?'':g===13?'A':g===14?([2,3,7,8].indexOf(k)>=0?'B':'A'):g===15?'C':g===16?'D':g===17?(k===5?'C':'E'):'F';}
function prfClasseFam(f){return f==='A'||f==='B'?1:f==='C'||f==='D'?2:f==='E'?3:f==='F'?4:0;}
function prfNivT(T,c,q,pl,m){const nf=q!=='haute'&&c===2&&T.fam&&m==='iPhone17,5'?3:0; /* (2026-11-15, profils2 tour 3) le 16e (classe 2) garde en BASSE le niveau (N3, DPR 2) qu'il avait quand il était classe 3 : aucun plafond de résolution plus bas qu'avant en BASSE */
  return T.nivForce||Math.max(1,Math.min(pl||4,T.chaudK?prfDeK(T.chaudK).plaf:4,Math.max(nf,T.c[c][q==='haute'?'haute':'fast'])));} /* (2026-11-14) borné par le plafond appris ; et par le cran de la séance (T.chaudK, LE JUGE DE CHALEUR) */
function prfFpsT(T,c,q,n,pf,G){if(T.fpsForce)return T.fpsForce;if(pf===undefined)pf=PRF.plafFps;if(!G)G=PRF; /* (prfRegle passe 4 arguments : le plafond de cadence et le 60 mérité de PRF) */
  const m60=T.m60&&c>=3&&((G.f60n&&n<=G.f60n)||(G.e60n&&n<=G.e60n)); /* (2026-11-15, LE 60 SE MÉRITE) débloqué jusqu'à ce niveau, ou à l'essai */
  const f=Math.max(m60?60:0,T.c[c].fpsFast&&(T.nivForce||n>=T.c[c].fast)?T.c[c].fpsFast:0,T.n[n].fps);const pc=T.chaudK&&!T.nivForce?prfDeK(T.chaudK).pf:0;return Math.min(pf&&!T.nivForce?Math.min(f,pf):f,pc||f);} /* (2026-11-14, pilote) la classe 4 garde ses 60 au N3, en BASSE COMME EN HAUTE (à niveau égal, la HAUTE n'est jamais sous la BASSE) ; sous un plafond plus bas : la cadence du niveau ; un plafond « N3 à 30 » borne à 30 — (2026-11-15) fpsFast n'existe plus que sous `?sans=merite60` */
function prfDef(){return PRF.on?PRF.T.c[PRF.c].def:'fast';} /* (2026-11-14, intégration) LE défaut du réglage d'un téléphone profilé : lu par prfQ, TOILE1_Q (palier-appareil.js) et qDefautTel (sauvegarde.js) — une seule règle */
function prfQ(v){return v==='haute'||v==='fast'?v:prfDef();} /* 'net' (l'ancienne MOYENNE) et le jamais-choisi = le défaut de la classe */
function prfHors(pq){if(!PRF.on)return;PRF.on=false;PRF.c=0;PRF.plaf=4;PRF.plafFps=0;PRF.n=PRF.nMax=1;PRF.pc=false;PRF.fps=30;PRF.src+=' · hors profil : '+pq;}
const POSTE_BANC=[7,10]; /* le banc du processeur (ms) : au-delà du 1er seuil le poste part ALLÉGÉ, du 2e LÉGER — voir POSTE */
/* ===== LE RÉGIME DU POSTE — POSTE (2026-11-10, Sacha : « une vraie session d'optimisation pour la version Vercel PC, qui s'adapte à chaque type de PC : pas de latence, peu importe l'ordi ») =====
   MESURÉ (outils/banc-pc/lent.cjs, page-cadre 1920×1080, course au pilote auto) : l'ordi de Sacha tient 55-59 i/s ; le même avec un processeur 4× plus lent : 22 i/s HACHÉES (17 / 33 / 50 ms en vrac) ;
   sans carte graphique (rendu logiciel) : 1 i/s. Dans les trois cas le jeu restait au MAXIMUM, cran 0 : depuis le 14/10 l'échelle de qualité ne décidait que sur un vrai téléphone, et « l'ordi a toujours
   le max » (25/10) valait aussi pour l'ordi qui ne le tient pas. La règle devient : l'ordinateur a le maximum QUE SA MACHINE TIENT. Un poste qui tient 60 i/s ne change pas d'un pixel.
   QUATRE RÉGIMES, choisis AU CHARGEMENT (les budgets de contenu se lisent à la construction) :
     3 · MAX      : l'image d'avant, au pixel près.
     2 · ALLÉGÉ   : la version optimisée du téléphone récent (ALLEGE : maps sobres, résolution plafonnée à 1,5, ombres et halo du téléphone).
     1 · LÉGER    : ALLÉGÉ + palier MOYEN (budgets de triangles, de particules, menus à 30 i/s).
     0 · MINIMUM  : ALLÉGÉ + palier ANCIEN (30 i/s stables dès le départ, halo coupé).
   COMMENT ON SAIT : `?poste=0..3` (banc) · IMAGE = HAUTE choisie par le joueur → MAX, jamais baissé · ce que le jeu a APPRIS sur ce poste (`localStorage.cashcarPoste`, écrit par le juge de course :
   moteur/poste-juge.js) · sinon, à la 1re visite : la carte graphique (rendu logiciel → MINIMUM ; puce intégrée ancienne → ALLÉGÉ), le nombre de cœurs, la mémoire, et un petit banc du processeur.
   EN COURSE, À CHAUD (aucun rechargement) : l'échelle QL joue désormais sur l'ordi aussi (ombre, halo, puis la résolution jusqu'à 72 % — 50 % en cas d'effondrement — des pixels réels ; elle remonte
   seule quand la marge revient), puis la cadence stable (30 i/s régulières plutôt que 22 hachées). Le JUGE compte : à bout de leviers et toujours lent, ou calé sur 30 la moitié de la course →
   un régime plus bas à la prochaine visite ; une course entière avec de la marge → un régime plus haut (un régime qui a échoué est un MUR : 1 jour, puis 2, 4, 8, 14).
   `?poste=max` = le jeu d'avant (rien ne s'adapte) ; `dbgPoste()` décrit ; `dbgPoste('oubli')` efface ce qui a été appris. Le téléphone (TEL_NATIF) n'est pas concerné : POSTE.auto y est faux. */
/* ===== LA CARTE GRAPHIQUE SE MESURE DÈS LA PREMIÈRE VISITE (2026-12-24, Sacha : « chaque ordinateur, ça détecte l'ordinateur automatiquement et ça booste le jeu dans les plus belles performances possibles, aucun lag ») =====
   LE TROU : à la 1re visite la carte n'était connue que par son NOM. Un nom inconnu (une AMD FirePro W4100 de 2014) ou masqué par le navigateur (Firefox, Safari) partait au MAXIMUM ; une puce Intel « HD », ALLÉGÉE,
   restait trop lourde. MESURÉ (outils/banc-pc/lent.cjs, 1920×1080, nuages, première course) : 48 secondes sur 49 sous 25 images/s pour la première, 24 sur 31 pour la seconde.
   · `posteForte` : les familles qui tiennent le maximum à coup sûr ne sont jamais mesurées, rien ne change pour elles ;
   · `POSTE_PUCES` : ce que coûte le jeu à chaque famille courante (deux puces mesurées, les autres d'après leurs caractéristiques) ;
   · `posteCarte` : la puce dessine, sous l'écran d'attente, une image de 512×512 que personne ne voit, avec le mélange de travail du jeu (des lectures et des mélanges d'images en demi-flottants, du bruit calculé) : des ms par
     million de pixels. DEUX LECTURES : à l'horloge (le script attend 0,1 à 0,3 s), seulement pour un nom inconnu ou masqué, qui n'a rien d'autre pour choisir son régime ; et au chronomètre de la carte, qui n'attend rien et répond
     une seconde plus tard. MESURÉ (FirePro prise à moitié par un autre jeu) : 1,35 neuf fois sur neuf au chronomètre, 1,5 à 2,2 à l'horloge, jusqu'à 200 dans le jeu. Rien si l'onglet est caché ou si le navigateur arrondit son horloge ;
   · `postePrevoit` en tire l'image de départ : tous les pixels, ou ce qu'il en faut pour tenir 60 images/s. Le pilote de course (moteur/poste-juge.js) corrige ensuite, dans les deux sens.
   La mesure se refait aux trois premières visites et la MEILLEURE est gardée (la carte était peut-être prise ailleurs, ou le portable sur sa batterie). Ce que la course a appris passe avant elle, sans pouvoir s'en écarter de plus
   d'un facteur deux (`POSTE.ref`) : un jeu ouvert à côté ne doit pas faire passer une bonne carte pour une mauvaise.
   UN PORTABLE À DEUX PUCES : `powerPreference` demande la puissante, mais c'est le système qui choisit (sous Windows, Chrome tourne tout entier sur une seule carte, réglée par « Paramètres graphiques » ou par la batterie).
   Le nom de la puce est donc relu à CHAQUE visite (~5 ms), et ce qui est appris est rangé PAR PUCE (`autres`) : la visite sur la puce Intel ne dégrade plus celle sur la GeForce.
   `?sans=detectpc` = tout comme avant (ici, les crans de rendu/nettete-qualite.js, le pilote de moteur/poste-juge.js). `dbgPoste()` décrit. Le téléphone n'est pas concerné. */
const POSTE_NEUF=!TEL_NATIF&&!/[?&]sans=[^&]*\bdetectpc\b/.test(location.search);
const POSTE_FORTES=/\bRTX\b|GeForce GTX (1[06]\d\d|9[5-8]0(?! ?M)|TITAN)|\bTITAN (X|V)\b|Quadro (P[2-6]\d{3}|GV)|Radeon(\(TM\))? RX (4[78]0|5[6-9]0|5[5-7]\d\d|6[4-9]\d\d|7\d{3}|9\d{3}|Vega (?!(3|6|7|8|9|10|11)\b))|Radeon Pro (W?[5-7]\d{3}|Vega|5[6-8]\d\b)|Radeon VII|Arc(\(TM\))? [AB]\d{3}|Apple M\d/i;
function posteForte(p){return POSTE_FORTES.test(p)&&!/, or similar$/.test(p);} /* « , or similar » : Firefox range toute une génération sous un seul nom (« GeForce GTX 980 » = toute NVIDIA depuis 2014, les plus petites comprises) : on mesure */
const POSTE_PUCES=[ /* [ s, famille ] — s : ms par (0,6 + Mpx) d'une image des nuages au MAX (voir postePrevoit) ; la première qui convient. MESURÉES : Intel P530 (9,6) et FirePro W4100 (11,5) ; les autres : estimées d'après leurs caractéristiques */
  [3.2,/Iris\S* Xe/i],[1.8,/Intel\S* Arc/i],[5.5,/Iris\S* (Plus|Pro)|Iris\S* Graphics 5[45]0/i],[7.5,/Iris/i],[6.5,/UHD Graphics 7[57]0/i],[9,/UHD Graphics 730/i],[13,/UHD Graphics 710/i],[9.6,/HD Graphics P?(5[23]0|6[23]0)\b/i],
  [16,/HD Graphics (5[13]5|61[57])\b/i],[19,/HD Graphics (510|610)\b/i],[28,/HD Graphics (40[05]|50[05]|60[05])\b/i],[9,/HD Graphics [56]000/i],[12,/HD Graphics (5[56]00|P?4[67]00)/i],[18,/HD Graphics (4[24]00|5300)/i],[22,/HD Graphics P?4000/i],[45,/HD Graphics [23][05]00/i],
  [4.5,/Vega (9|10|11)\b/i],[6,/Vega [678]\b/i],[11,/Vega [35]\b/i],[2.5,/Radeon\S* [678][4-9]0M/i],[12,/Radeon\S* R7 Graphics/i],[16,/Radeon\S* R[56] Graphics/i],[35,/Radeon\S* R[234] Graphics/i],[50,/Radeon\S* HD (6[23]\d0|7[23]\d0|8[2345]\d0)/i],
  [9,/Radeon\S* (R7 2[45]0|HD 77[57]0)/i],[5,/RX 550|Radeon\S* (Pro WX [23]1|5[34]0)/i],[11.5,/FirePro W4100/i],[17,/FirePro W2100/i],
  [3.8,/GT 1030|MX[12]50/i],[5.5,/MX1[13]0|9[45]0MX/i],[2.8,/MX[345]\d0/i],[3.6,/GTX? (750|660|9[56]0M)/i],[6.5,/GTX? 650|9[34]0M/i],[13,/GT 7[34]0|9[12]0M|8[1234]0M/i],[20,/GT (710|6[0-3]0)|GeForce 7[01]0/i],[14,/Quadro K[46]\d\d|GT 64\d/i],[7.5,/Quadro K[12]\d{3}/i],[4,/Quadro P[4-6]\d\d/i]];
const POSTE_K=8; /* s = 8 × la mesure de posteCarte (MESURÉ : 1,39 ms/Mpx sur la FirePro W4100, dont le jeu tire s = 11,5) */
function posteVitesse(p,m,sur){ /* la vitesse s d'une puce d'après son nom et sa mesure (sur : prise au chronomètre de la carte) ; 0 = on ne sait pas */
  let f=0;if(!/, or similar$/.test(p))for(const x of POSTE_PUCES)if(x[1].test(p)){f=x[0];break;}
  const d=sur?2.5:1.4;return !(m>0)?f:f?Math.max(f/d,Math.min(f*d,POSTE_K*m)):POSTE_K*m/(sur?1:1.25);} /* un nom inconnu : 25 % de doute en faveur de la belle image, la course corrige en deux secondes */
function posteCarte(g,max,suite,su){ /* g : un contexte WebGL 2 jetable. Rend des ms par million de pixels, ou null si rien de sûr (max = 0 : aucune attente, le chronomètre seul ; su : ce qu'il avait dit la dernière fois) ; `suite(m)` : la même chose au chronomètre de la carte, une à deux secondes plus tard (voir LE CHRONOMÈTRE) */
  const non=function(){if(suite)suite(null);return null;};
  try{if(!g||!g.createVertexArray)return non();const now=function(){return performance.now();},T0=now();let gr=0;for(let i=0;i<4e5&&!gr;i++)gr=now()-T0;if(!(gr>0)||gr>3)return non(); /* l'horloge arrondie à 16 ou 100 ms (Firefox, « résister au pistage ») : aucune mesure */
    if(!g.getExtension('EXT_color_buffer_float')&&!g.getExtension('EXT_color_buffer_half_float'))return non();
    const N=512,V='#version 300 es\nout vec2 v;void main(){v=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(v*2.-1.,0.,1.);}',
      F='#version 300 es\nprecision highp float;uniform sampler2D t;uniform float u;in vec2 v;out vec4 o;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){vec3 c=vec3(u);for(int i=-6;i<=6;i++)c+=textureLod(t,v+vec2(float(i)*.0031,0.),0.).rgb*.06;float s=0.,a=.5;vec2 p=v*9.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+1.7;a*=.55;}o=vec4(c*s*.01,1.);}'; /* textureLod : avec texture(), Direct3D déroule la boucle et compile en 0,45 s au lieu de 0,06 */
    const p=g.createProgram();for(const q of [[g.VERTEX_SHADER,V],[g.FRAGMENT_SHADER,F]]){const x=g.createShader(q[0]);g.shaderSource(x,q[1]);g.compileShader(x);g.attachShader(p,x);}g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))return non();
    const tex=function(){const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA16F,N,N,0,g.RGBA,g.HALF_FLOAT,null);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);return t;};
    const lue=tex(),cible=tex();g.bindFramebuffer(g.FRAMEBUFFER,g.createFramebuffer());g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,cible,0);if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE)return non();
    g.bindTexture(g.TEXTURE_2D,lue);g.useProgram(p);g.viewport(0,0,N,N);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE); /* additif : une puce à tuiles ne peut pas jeter les couches recouvertes */
    const u=g.getUniformLocation(p,'u'),px=new Float32Array(4),tour=function(n){const t=now();for(let i=0;i<n;i++){g.uniform1f(u,i*1e-4);g.drawArrays(g.TRIANGLES,0,3);}g.readPixels(0,0,1,1,g.RGBA,g.FLOAT,px);return now()-t;};
    let n=su>0?Math.max(1,Math.min(256,Math.ceil(4.5/(su*N*N/1e6)))):16,m=null;
    if(max>0){tour(1);let base=1e9;for(let i=0;i<3;i++)base=Math.min(base,tour(0));
    /* assez de dessins pour durer 4 ms, puis le tour le plus court. À vide et chargé TOUR À TOUR : un autre programme qui occupe la carte retarde les deux de la même façon. Une puce au repos met jusqu'à 0,1 s à prendre
       sa vitesse : on continue tant que les tours raccourcissent ; et un tour ralenti par la mise en route ne suffit pas à dire « assez » (deux par taille) */
    const seuil=Math.max(4,gr*8);let vus=0,T1=now(),mieux=T1;n=1;m=1e9;for(let k=0;k<400;k++){const t=tour(n),d=now();vus++;if(t<m*.95)mieux=d;if(t<m)m=t;if(k%3===1)base=Math.min(base,tour(0));if(d-T0>450)break;
      if(vus>1&&m-base<seuil&&n<256){n*=m-base<seuil*.25?4:2;m=1e9;vus=0;T1=mieux=now();}else if((d-T1>max&&d-mieux>40)||d-T1>250)break;}
    m-=base;m=m>=.5*seuil?+(m/n/(N*N/1e6)).toFixed(2):null;} /* moins de la moitié du travail prévu : la carte était prise, cette mesure ne dit rien */
    /* LE CHRONOMÈTRE (EXT_disjoint_timer_query_webgl2 : Chrome, Edge) : le même dessin, minuté par la carte elle-même, en trois rafales d'une cinquantaine de millisecondes (une puce au repos doit se réveiller) pendant que le jeu
       charge. Ce que les autres programmes demandent à la carte n'y entre pas (MESURÉ, FirePro prise à 60 % par un autre jeu : 1,5 à 61 ms/Mpx à l'horloge, 1,36 à chaque fois au chronomètre) — mais il répond trop tard pour
       choisir le régime de CETTE visite : il sert au réglage de départ de la première course (moteur/poste-juge.js) et au régime de la visite suivante. */
    const X=suite&&g.getExtension('EXT_disjoint_timer_query_webgl2');if(X){const Q=[];let v=1e9,rafales=0;const pas=function(){try{
        while(Q.length&&g.getQueryParameter(Q[0],g.QUERY_RESULT_AVAILABLE)){const q=Q.shift(),x=g.getQueryParameter(q,g.QUERY_RESULT)/1e6;g.deleteQuery(q);if(x>0&&!g.getParameter(X.GPU_DISJOINT_EXT))v=Math.min(v,x);}
        if((!Q.length&&rafales>=3)||now()-T0>20000||g.isContextLost())return suite(v<1e9?+(v/n/(N*N/1e6)).toFixed(2):null);
        if(!Q.length){rafales++;for(let j=0;j<10;j++){const q=g.createQuery();g.beginQuery(X.TIME_ELAPSED_EXT,q);for(let i=0;i<n;i++)g.drawArrays(g.TRIANGLES,0,3);g.endQuery(X.TIME_ELAPSED_EXT);Q.push(q);}g.flush();}
        setTimeout(pas,120);}catch(e){suite(null);}};setTimeout(pas,300);}else if(suite)suite(null);
    return m;}catch(e){if(suite)suite(null);return null;}}
/* ce que la puce tiendra en course, d'après sa vitesse s. LE MODÈLE (MESURÉ le 24/12/2026 sur les sept cartes du jeu, 1920×1080, FirePro W4100 et Intel P530) : une image des nuages au MAX coûte s × (0,6 + Mpx) ms
   (0,6 : ce qui ne dépend pas de la résolution — ombre, sommets, halo) ; le canyon, la plus lourde après Jade, 1,3 fois plus ; un pixel coûte 0,8 à l'ALLÉGÉ, 0,7 au LÉGER, 0,65 au MINIMUM.
   LE RÉGIME : le plus haut où le canyon tient 60 images/s sans descendre sous 64 % de sa définition (Jade y tient alors 30 régulières) ; le LÉGER tant que Jade y tient 30. Au MAX une puce faible ne tiendrait que 30 images/s avec une image réduite ; au LÉGER elle
   rend 60 avec presque tous ses pixels. r0 : le régime d'avant, quand s vient de la course — 20 % de tolérance de part et d'autre, un poste à la limite ne change pas d'image à chaque visite.
   Rend { r : régime, mpx : les pixels qui tiennent 60 images/s sur une carte moyenne, en millions (0 = tous) }. */
function postePrevoit(s,r0){const e=innerWidth*innerHeight*Math.pow(devicePixelRatio||1,2)/1e6,B=[.9,1.2,1.6,e>=4.5?2:3.2].map(function(x){return Math.min(x,e);}),W=[.65,.7,.8,1];
  let r=3;while(r>0&&(r>1?1.3*W[r]*s*(.6+.41*B[r])/14.2:2.4*W[r]*s*(.6+.25*B[r])/28.3)>(r0==null?1:r0>=r?1.2:.85))r--;
  const x=14.7/(1.15*W[r]*s)-.6;return {r:r,mpx:x>=.8*B[r]?0:+Math.max(.41*B[r],x).toFixed(2)};}
function postePuce(a,p){ /* la puce de cette visite n'est pas celle de la dernière : on range ce qui était appris sous son nom, on reprend ce qu'on savait de celle-ci */
  if(!a||!p||!a.puce||a.puce===p)return a;const A=a.autres||{},v={};for(const k in a)if(k!=='autres'&&k!=='v'&&k!=='t')v[k]=a[k];
  const n=Object.assign({v:1,puce:p,banc:a.banc,bv:a.bv},A[p]||{});delete A[p];A[a.puce]=v;const C=Object.keys(A);while(C.length>3)delete A[C.shift()];n.autres=A;n.t=Date.now();
  try{localStorage.setItem('cashcarPoste',JSON.stringify(n));}catch(e){}return n;}
function posteLit(){try{const a=JSON.parse(localStorage.getItem('cashcarPoste')||'null');return a&&a.v===1?a:null;}catch(e){return null;}}
function posteEcrit(o){try{const a=Object.assign(posteLit()||{v:1},o,{t:Date.now()});localStorage.setItem('cashcarPoste',JSON.stringify(a));return a;}catch(e){return null;}}
function posteRend(g){if(g)try{const l=g.getExtension('WEBGL_lose_context');if(l)l.loseContext();}catch(e){}} /* le contexte jetable rendu tout de suite : un navigateur n'en garde que 16 */
const POSTE=(function(){
  const P={pc:!TEL_NATIF,auto:false,r:3,pal:2,allege:false,src:'défaut',puce:'',logiciel:false,faible:false,coeurs:navigator.hardwareConcurrency||0,mem:navigator.deviceMemory||0,banc:null,appris:null,k0:0,carte:null,vit:0,ref:0,vu:false,mpx0:0}; /* vit : la vitesse de la puce (voir postePrevoit), ref : la même HORS course, vu : vit vient de la course */
  const q=location.search;
  if(!P.pc){P.src='téléphone';return P;}
  if(/[?&]poste=max\b/.test(q)){P.src='?poste=max';return P;}
  if(/[?&](tel|mobile|allege)=[01]\b/.test(q)){P.src='essai à la main (?tel / ?allege)';return P;} /* les essais « téléphone sur l'ordi » et les bancs gardent leur régime exact */
  P.auto=true;
  /* (2026-11-11, Sacha : « mon Mac a eu 15 Go de RAM utilisés par Vercel, ça a crashé ») macOS : la résolution ne change JAMAIS en course (aucune réallocation de la toile ni des cibles à chaud — non vérifiable sur Mac depuis le banc, et c'est le seul travail à chaud du régime qui alloue de la mémoire graphique). Le Mac s'adapte par le régime choisi au chargement, les crans sans réallocation (ombre en vol) et la cadence stable. `?postefixe=0|1` force. */
  P.fixe=/[?&]postefixe=1/.test(q)||(!/[?&]postefixe=0/.test(q)&&(/Mac/i.test(navigator.platform||'')||/Macintosh|Mac OS X/i.test(navigator.userAgent||'')));
  let a=posteLit(),ctx=null;P.appris=a;
  /* la carte graphique : retenue d'une visite à l'autre (palPuce la relit sur le vrai contexte et corrige) ; à la 1re visite, un contexte d'une ligne, rendu aussitôt */
  let puce=POSTE_NEUF?'':(a&&a.puce)||''; /* (2026-12-24) relue à chaque visite : voir UN PORTABLE À DEUX PUCES */
  if(!puce){try{const c=document.createElement('canvas');c.width=c.height=1;const o={powerPreference:'high-performance'},g=c.getContext('webgl2',o)||c.getContext('webgl',o);
    if(g){const ff9=/Firefox\//.test(navigator.userAgent),x=ff9?null:g.getExtension('WEBGL_debug_renderer_info');puce=x?String(g.getParameter(x.UNMASKED_RENDERER_WEBGL)||''):ff9?String(g.getParameter(g.RENDERER)||''):''; /* (2026-12-10, passe debug Vercel) Firefox : RENDERER rend la même puce, sans l'avertissement « WEBGL_debug_renderer_info is deprecated in Firefox » */if(POSTE_NEUF)ctx=g;else{const l=g.getExtension('WEBGL_lose_context');if(l)l.loseContext();}}}catch(e){}}
  if(POSTE_NEUF)P.appris=a=postePuce(a,puce);
  P.puce=puce;
  P.logiciel=/SwiftShader|llvmpipe|softpipe|Software|Basic Render|WARP/i.test(puce);
  P.faible=/Intel[^,]*\b(HD|UHD) Graphics|\bGMA \d|Mali-|Adreno|PowerVR|VideoCore|Radeon\(?T?M?\)? (HD|R[2-5]) |GeForce (GT|GTS)? ?[2-7]\d\d\b/i.test(puce)&&!(/, or similar$/.test(puce)&&/Intel\(R\) HD Graphics(?! \d)|Radeon HD 3200 Graphics/.test(puce)); /* (2026-12-10, passe debug Vercel) FIREFOX ASSAINIT LA PUCE (nom suivi de « , or similar ») : une Intel sans numéro après « Graphics » (Iris Xe, Iris Plus d'Ice Lake, mais aussi les vieilles HD 2000-4600) y devient « Intel(R) HD Graphics », et une AMD sans numéro (« AMD Radeon(TM) Graphics » des Ryzen) « Radeon HD 3200 Graphics ». Ces portables partaient ALLÉGÉ sous Firefox et au MAX sous Chrome : ces deux classes ambiguës laissent décider le banc du processeur et le juge de course */
  /* le petit banc du processeur (le même que PAL : ~4-5 ms sur un ordi récent), UNE fois par poste */
  const banc=function(){try{const N=4096,x=new Float32Array(N),y=new Float32Array(N);let m=1e9;
      const T9=performance.now(); /* (2026-12-09, passe debug Vercel) le meilleur des tours joués pendant 60 ms (4 au moins, 24 au plus) : 4 tours fixes mesuraient surtout l'attente du compilateur optimisant au tout début du script, et un PC puissant pouvait partir ALLÉGÉ ou LÉGER pour de bon */
      for(let r=0;r<24&&(r<4||performance.now()-T9<60);r++){const t0=performance.now();let s=0,h=7;
        for(let k=0;k<120;k++)for(let i=0;i<N;i++){h=(Math.imul(h,1103515245)+12345)|0;x[i]=(h>>>8)*5.96e-8;y[i]=x[i]*x[(i+17)&4095]+y[(i+4095)&4095]*.5;s+=y[i];}
        const d=performance.now()-t0;if(s===s&&d<m)m=d;}
      return +m.toFixed(1);}catch(e){return null;}};
  const force=/[?&]poste=([0-3])\b/.exec(q);
  let haute=false;try{const s9=JSON.parse(localStorage.getItem('cashcarSave')||'null');haute=!!(s9&&s9.q==='haute'&&s9.qChoisi!==0);}catch(e){}
  if(force){P.r=+force[1];P.src='?poste';}
  else if(haute){P.r=3;P.src='IMAGE : HAUTE (choix du joueur)';}
  else if(P.logiciel){P.r=0;if(POSTE_NEUF)P.mpx0=.2; /* chaque pixel se calcule sur le processeur : au plus petit dès le départ */P.src='rendu logiciel (pas de carte graphique)';}
  else if(a&&a.src==='mesure'&&a.r>=0&&a.r<=3){P.r=a.r;P.src='appris en course';P.banc=a.banc!=null?a.banc:null;if(POSTE_NEUF&&(a.vit>0||a.carte>0)){P.carte=a.carte||null;P.vu=a.vit>0;P.vit=P.vu?a.vit:posteVitesse(puce,a.carte,a.ch);P.mpx0=P.vit>0?postePrevoit(P.vit,a.r).mpx:0;}}
  else{
    P.banc=(a&&a.banc!=null&&a.bv===2)?a.banc:POSTE_NEUF&&document.hidden?null:banc(); /* (2026-12-09) bv:2 = mesuré par le banc à 60 ms : les postes classés par l'ancien banc refont la mesure UNE fois */
    let r=3,pq=[];
    let m=null,nc=(a&&a.nc)|0;if(POSTE_NEUF&&!posteForte(puce)){m=a&&a.carte>0?a.carte:null;if(nc<3&&!document.hidden){const c9=ctx,su=a&&a.ch?a.carte:0,nom=posteVitesse(puce,null)>0&&!!c9&&!!c9.getExtension('EXT_disjoint_timer_query_webgl2');ctx=null;const x=posteCarte(c9,su||nom||(a&&a.vit>0)?0:60, /* une puce connue par son nom, sous Chrome ou Edge : rien ne bloque, le chronomètre suffit */function(x9){posteRend(c9);if(!(x9>0))return;if(su)x9=Math.min(su,x9);P.carte=x9;P.ref=posteVitesse(puce,x9,true);if(!P.vu)P.vit=P.ref;posteEcrit({carte:x9,ch:1});},su);nc++;if(x>0)m=m?Math.min(m,x):x;}}
    const vu=!!(a&&a.vit>0),vs=!POSTE_NEUF?0:vu?a.vit:posteForte(puce)?0:posteVitesse(puce,m,a&&a.ch);P.vu=vu;
    let rg=null;if(vs>0){const v=postePrevoit(vs,vu&&a.rg!=null?a.rg:null);P.carte=m;P.vit=vs;r=rg=v.r;P.mpx0=v.mpx;pq.push('carte '+vs.toFixed(1)+(vu?' (vue en course)':m?' (mesure '+m+')':' (sa famille)'));} /* la vitesse vue EN COURSE (moteur/poste-juge.js) passe avant la mesure du chargement */
    else if(P.faible){r=2;pq.push('puce intégrée');}
    if(P.coeurs&&P.coeurs<=2){r=Math.min(r,1);pq.push(P.coeurs+' cœurs');}
    else if(P.coeurs&&P.coeurs<=4&&P.mem&&P.mem<=4&&!navigator.brave){r=Math.min(r,2);pq.push(P.coeurs+' cœurs, '+P.mem+' Go');} /* (2026-12-10, passe debug Vercel) BRAVE (boucliers par défaut) tire au hasard, à chaque session, les cœurs entre 4 et le vrai nombre et la mémoire entre 4 Go et la vraie : un PC de 8 cœurs et 8 Go tombait sur « 4 cœurs, 4 Go » une session sur dix et partait ALLÉGÉ. Sous Brave, le banc du processeur et la puce décident seuls */
    if(P.banc!=null&&P.banc>=POSTE_BANC[1]){r=Math.min(r,1);pq.push('banc '+P.banc+' ms');}
    else if(P.banc!=null&&P.banc>=POSTE_BANC[0]){r=Math.min(r,2);pq.push('banc '+P.banc+' ms');}
    P.r=r;P.src=pq.length?pq.join(' · '):'poste récent';
    posteEcrit(Object.assign({r:r,src:'depart',puce:puce},P.banc==null&&POSTE_NEUF?{}:{banc:P.banc,bv:2},nc?{nc:nc}:{},m?{carte:m}:{},rg!=null&&vu?{rg:rg}:{}));} /* rg : le régime tiré de la vitesse vue EN COURSE ; celui d'une mesure de chargement ne retient pas le suivant */
  if(POSTE_NEUF)P.ref=P.ref||(posteForte(puce)?2.5:posteVitesse(puce,P.carte,P.appris&&P.appris.ch));
  posteRend(ctx);
  P.pal=[0,1,2,2][P.r];P.allege=P.r<=2;
  if(!POSTE_NEUF&&a&&a.k>0&&a.kr===P.r)P.k0=a.k|0; /* (2026-12-24) sous le pilote, chaque carte du jeu a le sien : `cartes` */ /* le cran où l'échelle s'était posée à la dernière course de ce régime : on en repart, sans les secondes de saccades du début */
  try{document.documentElement.dataset.poste=String(P.r);}catch(e){}
  return P;})();
function posteVu(r){ /* (appelé par palPuce) la carte graphique du VRAI contexte : si elle contredit celle retenue, on la note pour la prochaine visite */
  if(!POSTE.auto||!r||r===POSTE.puce)return;POSTE.puceVraie=r;if(!POSTE_NEUF)posteEcrit({puce:r});}
const ALLEGE=!/[?&]allege=0\b/.test(location.search)&&(TEL_NATIF||POSTE.allege||/[?&](tel|mobile|allege)=1\b/.test(location.search)); /* (2026-11-10) + l'ordinateur qui ne tient pas le maximum : voir POSTE */
/* ===== L'ORDINATEUR ALLÉGÉ GARDE L'ANTI-CLIGNOTEMENT (25/12/2026, Sacha : « les montagnes chinoises… elle clignote ») ===== le lissage temporel n'existait qu'au MAX : un PC modeste, que le jeu allège tout
   seul, voyait encore les monts clignoter (Jade, régime ALLÉGÉ : 6,1 pour mille, contre 8,7 sur le site d'avant). Il y tourne maintenant en course, à tous les crans : le pilote rend les pixels qu'il coûte.
   LISSE_NON = le téléphone (vrai, ou ?tel=1 · ?mobile=1 · ?allege=1) : rien n'y change, pas un caractère de programme. `?sans=lisseleg` = l'avant. */
const LISSE_LEG=ALLEGE&&!TEL_NATIF&&POSTE.allege&&!/[?&](tel|mobile|allege)=1\b/.test(location.search)&&!/[?&]sans=([^&]*,)?lisseleg(,|&|$)/.test(location.search),LISSE_NON=ALLEGE&&!LISSE_LEG;
/* ===== LES VAO DES MAILLAGES INSTANCIÉS (2026-11-13, gpu-base) ===== three r128 (`vendor/three.min.js`, WebGLBindingStates.setup) réécrivait TOUS les attributs d'un InstancedMesh à chaque appel de
   dessin (`isInstancedMesh → updateBuffers=true`), alors que son VAO les garde déjà. MESURÉ (banc 390×844, ?tel=1, ville de nuit en course) : 1 866 appels WebGL par image, dont 402 `vertexAttribPointer` et 336
   `bindBuffer` — 366 de ces 402 pour UN maillage instancié. Sur iPhone chaque appel WebGL traverse le processus GPU de WebKit (traduit en Metal) : c'est du travail par image, sans aucun pixel.
   `self.__ccVao` vrai : la retouche de three ne réécrit le VAO que si la matrice ou la couleur d'instances (ou leur tampon GL) a changé depuis le dernier passage sur ce VAO. Même image au pixel près.
   Seulement en ALLEGE (téléphone, `?tel=1`) ; `?sans=vao` = comme avant. */
self.__ccVao=ALLEGE&&!/[?&]sans=[^&]*\bvao\b/.test(location.search);
/* ===== LES PROGRAMMES EN DOUBLE (2026-11-15, lot programmes2 — Sacha : « ce qui prend du temps c'est le serpent avant le film ») ===== 165 programmes de shader se lient au lancement ; une vingtaine le sont pour rien :
   three r128 range ses programmes par une clé faite de TOUS les paramètres du matériau et de la scène, même ceux que la source du programme ne lit pas. Sous `self.__ccProgDouble` (`vendor/three.min.js`, ccPD) :
   · brouillard de la scène ignoré d'une matière `fog:false` ; `fogExp2`, `skinning`, `vertexAlphas` ramenés à vrai/faux ; `combine` ignoré sans envMap (le préfixe ne les lit pas autrement) ;
   · matière SANS onBeforeCompile dont la source complète (#include résolus) ne contient aucun NUM_…_LIGHT : nombres de lumières et d'ombres à 0 ; aucun SHADOWMAP : pas de USE_SHADOWMAP ; aucun DOUBLE_SIDED : pas de #define DOUBLE_SIDED.
   La source compilée ne change que de lignes #define que personne ne lit : même image au pixel (banc : passation/qualite/programmes2.md). + le halo (interface/vignette-moteur.js, lierPassesInutiles) et la caisse-nuage (gameplay/zones-caisses.js).
   Seulement sur un vrai téléphone (TEL_NATIF) ; `?sans=progdouble` = comme avant. */
const PROG_DOUBLE=TEL_NATIF&&!/[?&]sans=[^&]*progdouble/.test(location.search);self.__ccProgDouble=PROG_DOUBLE;
window.__ccAllege=ALLEGE; /* (2026-11-09, musique figée) pouce-bleu-jeu.js (un fichier à part) y lit « téléphone » (vrai ou ?tel=1) : les 10 morceaux de course y jouent en paliers pré-rendus ; ?musique=live = le direct */
/* (2026-10-09, Léo : « la capacité d'aller dans cette map avec une voiture, la mobilité comme le main, mais seulement ça : pas de jeu, que la
   voiture dans la map ») LA BALADE — `?map=jade` : la caisse sur la route des PICS DE JADE, sa conduite telle quelle ; ni pièces, ni plots,
   ni score, ni HUD ; la mort n'est qu'un replacement (le bac à sable) ; rien n'est écrit dans la sauvegarde. Voir « LES PICS DE JADE ». */
const BALADE=/[?&](map=jade|balade=1)\b/.test(location.search);
/* (2026-10-12, Léo : « là, il n'y a pas de fruits, tout ça : fais-en un niveau complet avec ses aspects — fruits custom, pièces ¥ yuan
   yen — qu'on ajoute au système audio (le simulateur) pour tester, référencé par un nom que tu choisis ») LE NIVEAU « SOLEIL DE JADE » :
   la map des PICS DE JADE en VRAI niveau (pièces, fruits, plaques, plots, pouvoirs, score, HUD, mort) — `dbgNiveauJade()` le lance
   (le simulateur l'appelle), `?niveau=jade` le choisit dès le chargement. JADE_JEU vrai = lvlChoisir rend la map, ses fruits à elle,
   ses pièces frappées du ¥. La BALADE (`?map=jade`, la voiture seule) ne change pas. */
let JADE_JEU=/[?&]niveau=jade\b/.test(location.search)&&!BALADE;
/* (2026-10-12, Léo : « lance-le en tant que map qui se déclenche quand on appuie sur JOUER, avec CETTE musique-là, précisément ; on retouchera
   la map directement sur le main ») LE JOUER = LE SOLEIL DE JADE : le JOUER de l'accueil et celui du garage lancent ce niveau (jadeJouer) —
   sauf pour un tout premier joueur (l'auto-école d'abord) et au simulateur pour ses parties SANS FIN (`?play=sansfin`). (Sa musique, GLISSE V2, est partie le 18/10 : Pouce bleu joue seul en course.) */
const JADE_PLAY=/[?&]play=jade\b/.test(location.search)&&!BALADE; // (2026-10-13, Sacha : « refonte du mode classique ») JOUER lance le MODE CLASSIQUE AU HASARD (classiqueJouer) — le SOLEIL DE JADE en direct : `?play=jade`
/* (2026-10-12, Léo : « l'important avec ce simulateur, c'est qu'on puisse jouer dans la map : enlève l'écran d'accueil ») LE JEU DU SIMULATEUR —
   `?simu=1` (posé par simulateur/course.html) : pas d'écran titre (le voile s'ouvre tout seul, comme la balade), pas de rechargement automatique
   quand une nouvelle version sort (le simulateur garde la main) ; le reste est le jeu tel quel. `dbgQuitte()` finit la course sans explosion. */
const SIMU_JEU=/[?&]simu=1\b/.test(location.search);
/* ===== L'INTRO NE COMMENCE QUE QUAND TOUT EST PRÊT (2026-11-08, Sacha, sur le 13 Pro : « l'animation du début a toujours des latences, c'est pas acceptable ; rallonge le temps de chargement s'il le faut ») =====
   INTRO_APRES : 0 = l'ancien (le film part tout de suite, le chargement se fait SOUS la boule) ; 1 = TÉLÉPHONE (TEL_NATIF) : tout le travail se fait AVANT le film, sous le serpent (script, étapes, liaison des programmes, chauffe du menu,
   textures, vignettes de la boule, photos, départ d'avance, son), le film part tout seul dès que tout est prêt, et RIEN ne travaille pendant qu'il joue (`window.__introPause` : la boucle du jeu, les photos, le pré-bâti se taisent ;
   ils reprennent au menu) ; 2 = comme 1, mais le film attend un toucher (retenu s'il est venu avant). `?intro=sous` = l'ancien ; `?introapres=0|1|2` règle (banc : sur le Mac, ?tel=1 ne suffit pas, il faut ?introapres=1). Ordinateur : 1 depuis le 14/12/2026 (voir CHARGE_ORDI). */
/* ===== L'ORDINATEUR CHARGE AUSSI AVANT LE FILM (2026-12-14, Sacha : « il y a plein de petits lags, notamment au démarrage ») =====
   MESURÉ sur la copie publiée (outils/banc-demarrage/ordi.cjs, RX 6600) : l'ordinateur gardait l'ancien chemin — le film partait tout de suite et la chauffe du menu (moteurs, scène entière,
   tôles), les photos des caisses et la piste de la 1re course se payaient AU MENU par blocs de 130 à 400 ms, et au JOUER d'un seul bloc de 2 s. Il prend désormais le chemin du téléphone,
   rodé depuis le 8/11 : le chargement dense sous le serpent, le départ d'avance par tranches pendant la boule, les photos quand leur carte est en vue.
   Rien de l'image ne change (ni résolution, ni ombres, ni halo) : seul le MOMENT du travail change. `?sans=chargeordi` : l'ancien chemin. */
const CHARGE_ORDI=!TEL_NATIF&&!/[?&]sans=([^&]*,)?chargeordi(,|&|$)/.test(location.search);
const INTRO_APRES=(function(){const m=/[?&]introapres=([012])\b/.exec(location.search);if(BALADE||SIMU_JEU||/[?&]depart=toucher\b/.test(location.search))return 0;if(m)return +m[1];if(/[?&]intro=sous\b/.test(location.search))return 0;return TEL_NATIF||CHARGE_ORDI?1:0;})();
/* (2026-10-12, le simulateur) la page des maps pose ce jeu en PETIT sur une image puis en PLEIN ÉCRAN : son cadre change de zoom, donc de
   devicePixelRatio — le plafond de résolution (DPR_CAP), pris une fois au démarrage, restait celui de la petite image (plein écran flou).
   En ?simu=1 seulement, il suit le zoom du cadre (même calcul qu'au démarrage). */
if(SIMU_JEU){let dpr9=devicePixelRatio;setInterval(function(){if(Math.abs(devicePixelRatio-dpr9)<.01)return;dpr9=devicePixelRatio;
  try{DPR_CAP=Math.min(devicePixelRatio,ALLEGE?1:1.5);qlReprise();}catch(e){}},250);}
if(BALADE)document.documentElement.classList.add('balade');
/* (2026-11-03, Léo : « les graphismes sont nuls sur Vercel ») le nombre de cœurs ne rabat plus l'ORDINATEUR : un Mac à 4 cœurs perdait anticrénelage, MSAA, ombres et bloom — contre « l'ordi a toujours le MAX ». Seul ALLEGE (vrai téléphone) allège. */
const IS_LOW_END=ALLEGE;
