/* ===== L'ORBITE EMBELLIE (2026-10-21, Sacha : « apporter des améliorations visuelles à chaque map — ajouter des éléments, améliorer des textures, améliorer les lumières ») =====
   Sacha avait déjà fait de l'orbite un lieu (la lune au visage de troll, les Starlink, le soleil dur) ; il restait un VIDE : un noir mort derrière une Terre un peu
   « dessin animé », sans rien qui défile. Cinq touches, aucune lumière dynamique, aucune passe, UN seul programme de shader neuf (la poussière) :
   · LE FOND DU VIDE (pilier 1, la profondeur) : le ciel d'orbite n'est plus un noir mort mais une nuit bleue-violette (`orbVide`) — indigo au zénith, un voile bleu de Terre
     qui monte de l'horizon : le plan lointain est plus clair et plus froid, il SÉPARE la planète du noir. Un nombre dans le shader du ciel (zéro texture, zéro appel).
   · LES ÉTOILES-VEDETTES (pilier 3 + 5) : en plus du semis fin, quelques grosses étoiles à quatre pointes, de deux tailles et de deux températures (bleu-blanc,
     blanc chaud) ; une sur sept, l'éclat CASH : or ou rose. Même passe nette que les autres étoiles (`cielVedettes`).
   · LA PLANÈTE (pilier 2 + 3) : le globe prenait le soleil mais restait un disque plat. Il s'assombrit maintenant vers le limbe (du volume), le limbe s'allume en deux
     températures — le bleu-blanc de l'air côté soleil, l'AUBE or-rose là où le jour finit — et la coquille d'atmosphère suit le même soleil. La Terre est REPEINTE (`orbTerre` :
     océans profonds, plateaux turquoise le long des côtes, vrais continents zonés par la latitude, chaînes de montagnes) : la même toile 1024 × 512, peinte une fois au
     portail. Mars et Jupiter gardent leurs peintures et gagnent le volume et le limbe.
   · LA POUSSIÈRE COSMIQUE (pilier 4 + 5) : des grains de glace qui FILENT autour de la caméra (un seul `LineSegments`, tout dans le vertex shader : la boîte de poussière
     est enroulée autour de la caméra, la traînée s'étire avec la vitesse) — c'est ce qui dit la vitesse dans un décor qui ne défile pas. Jamais dans le couloir de jeu :
     un cône autour de l'axe de la caméra reste vide. (2026-11-09, Sacha : « trop de couleur » : les rares grains d'or et de rose sont retirés, la poussière est un blanc froid / neutre.)
   ⚠ Piste IDENTIQUE : aucun tirage dans le `rnd` de la piste. La poussière naît de `mulberry32(0x0C0510F)` ; la Terre de `planetesAlea(2161)`.
   ⚠ Hors orbite : tout est gardé par `uOrb` / `uSpace` (0 ailleurs) — le menu et les autres cartes rendent EXACTEMENT ce qu'ils rendaient.
   (2026-11-12, L'ORBITE FAÇON GRAVITY) les ÉTOILES-VEDETTES et la POUSSIÈRE COSMIQUE sont RETIRÉES, Mars et Jupiter aussi (plus de `uTyp`) ; la Terre est recomposée (nuit noire, villes,
   nuages, fil d'air fin : voir le patch du globe). Paliers : orbQ [0,1,1] (l'aube, la 3e octave des nuages ; les nuages à 60 % au palier 0).
   Hooks : `dbgBeau()` (état + réglages à chaud : vid, pl, nua), `dbgBeau('photo',{vid,pl,nua,yaw,pitch,fov,planete})` (UNE image rendue, renvoie le JPEG). */
PAL.B.orbQ=[0,1,1]; /* (2026-11-12, L'ORBITE FAÇON GRAVITY) les étoiles-vedettes et la poussière cosmique sont retirées : voir plus bas */
/* ===== LA FINITION DE L'ESPACE (2026-11-18, finition des maps : « le plus jolies possible tout en restant aussi optimisées qu'elles le sont ») =====
   Des NOMBRES seulement (aucune géométrie, aucune texture, aucun programme, aucune instruction de shader en plus) : voir « LA FINITION DE L'ESPACE, LES NOMBRES » plus bas
   et le globe de Mars et de Saturne ci-dessous. `?sans=espacefini` = l'image d'avant, au bit près. */
const ESPACE_FINI=!/[?&]sans=([^&]*,)?espacefini(,|&|$)/.test(location.search);
/* les nombres du lot ; pour le banc seulement, `?espnuit=r/g/b` (la face nuit de Mars et de Saturne) et `?espneb=k` (les étoiles sous Mars et Saturne) les remplacent */
function espFiniNb(k,d){const m=new RegExp('[?&]'+k+'=([^&]*)').exec(location.search);const v=m?m[1].split('/').map(Number):null;return v&&v.length===d.length&&v.every(isFinite)?v:d;}
const ESP_NUIT=espFiniNb('espnuit',[.030,.036,.095]),ESP_NEB=espFiniNb('espneb',[1.25])[0];
/* (2026-11-19, reprise) les amas à l'écart de la route : [liseré des satellites, Terre sous les satellites, liseré des météorites, planète sur leur face sombre, l'encre de l'ombre
   des satellites] ; `?espamas=a/b/c/d/e` pour le banc */
const ESP_AMAS_L=espFiniNb('espamas',[.26,.42,.62,.32,.50]);
const OBEAU={u:{uOrb:{value:0},uOrbQ:{value:PAL.b('orbQ',1)},uSunO:{value:new THREE.Vector3(-.55,.7,.4).normalize()},uNua:{value:PAL.b('orbQ',1)?1:.6},uTyp:{value:0}},kPl:1,kSol:.6,sunP:new THREE.Vector3(-.55,.7,.4).normalize(),sunOk:false,t2:new THREE.Vector3(),kPous:1,rate:[],cp:new THREE.Vector3(),vel:new THREE.Vector3(),t1:new THREE.Vector3(),ok:false,
  q:new THREE.Quaternion(),fov:0};
function orbRempl(src,cherche,par,qui){ /* remplace TOUTES les occurrences ; si le texte cherché a bougé (un autre morceau l'a réécrit), on le note : l'effet manque, rien ne casse */
  if(src.indexOf(cherche)<0){OBEAU.rate.push(qui);return src;}
  return src.split(cherche).join(par);}
/* ---- LE CIEL : le fond du vide et les étoiles-vedettes (les matériaux du dôme sont patchés AVANT leur 1re compilation) ---- */
skyU.uVid={value:1};
(function(){
  const C=skyDome.userData.ciel;
  const FOND=['uniform float uVid;',
    'vec3 orbVide(float y){',
    '  float h=1.-clamp(abs(y),0.,1.);',                                                                    /* 1 à l'horizon, 0 au zénith */
    /* (2026-10-31, Sacha : « l'espace est trop bleu, les versions d'hier étaient plus sombres et plus réalistes — Gravity, Soul »)
       LE VIDE REDEVIENT PRESQUE NOIR : un noir quasi pur au zénith (à peine une trace froide), la Terre ne jette plus un voile
       bleu électrique à l'horizon mais une lueur grise très faible — le noir domine, comme un vrai ciel d'orbite. */
    '  vec3 v=mix(vec3(.005,.005,.014),vec3(.009,.009,.024),smoothstep(0.,.72,h));', /* (2026-11-13, LA DA REJOINT LE JEU) une trace d\'indigo, la laque bleu nuit de la charte (le noir domine toujours) */                        /* zénith quasi noir → un souffle plus clair sur l\'horizon */
    '  float yy=(y-.03)/.30;v+=vec3(.009,.013,.028)*exp(-yy*yy);',                                                 /* le voile de la Terre, au ras de l\'horizon : discret */
    '  v+=vec3(.005,.004,.008)*smoothstep(.55,1.,h)*smoothstep(.0,.3,y);',                                  /* un fond très sombre au-dessus */
    '  return v*uVid;}'].join('\n');
  for(const nom of ['plein','basN','netN']){const m=C[nom];if(!m)continue;let f=m.fragmentShader;
    if(nom!=='netN'){f=orbRempl(f,'vec3 cielFond(float y){',FOND+'\nvec3 cielFond(float y){','vide def '+nom);
      f=orbRempl(f,'col=mix(col,vec3(0.),uSpace);','col=mix(col,orbVide(y),uSpace);','vide '+nom);}
    m.fragmentShader=f;}
})();
/* ===== LE TRAIT DE CÔTE DE LA TERRE (2026-12-24, Sacha : « tous les graphismes peaufinés ») =====
   La toile de la Terre fait 1024 × 512 et le globe couvre plus de 1 200 pixels sur un ordinateur : un texel y vaut 3 à 4 pixels, et les côtes (une carte terre / mer à
   deux valeurs) sortaient en marches d'escalier. La PEINTURE NE CHANGE PAS. Le globe relit la toile en B-spline cubique (4 lectures) : la frontière devient une courbe ; le
   pixel prend la couleur de la terre ou celle de la mer, lues à 1,6 texel de part et d'autre (2 lectures), séparées par un bord d'un pixel. Seulement où la frontière est
   franche (glaces et hauts-fonds, en dégradé, restent tels quels) et où un texel est plus gros qu'un pixel. Ni appel, ni triangle, ni texture en plus.
   Ordinateur seulement. `?sans=espcote` = avant. */
const TERRE_COTE=!ALLEGE&&!TEL_NATIF&&renderer.capabilities.isWebGL2&&!/[?&]sans=([^&]*,)?espcote(,|&|$)/.test(location.search);
/* (25/12/2026) MARS EN HAUTE DÉFINITION (orbite-mars.js) : le relief et le grain fin du globe, sous Mars seulement. `?sans=marsfin` = avant. */
const MARS_FIN=!ALLEGE&&!TEL_NATIF&&renderer.capabilities.isWebGL2&&!/[?&]sans=([^&]*,)?marsfin(,|&|$)/.test(location.search);
const TERRE_COTE_GLSL=['#ifdef USE_MAP','vec4 texelColor=texture2D(map,vUv);',
  ...(MARS_FIN?['if(uTyp>.5&&uTyp<1.5){hM9=texelColor.a;vec3 o9=normalize(vON9);float a9=nG9(o9*150.),b9=nG9(o9*150.+vec3(41.,17.,29.)),c9=nG9(o9*330.);vec4 q9=texture2D(map,vUv+(vec2(a9,b9)-.5)*vec2(.0011,.0014));if(hM9<.998){texelColor=q9;texelColor.rgb*=.87+.15*a9+.11*c9;}}']:[]), /* les bords de la toile froissés d'un demi-point, un grain fin : la toile (2,5 pixels par point) ne se voit plus */
  ...(TERRE_COTE?['if(uTyp<.5){vec2 z9=vec2('+(planetGroup.userData.W9||1024).toFixed(1)+','+(planetGroup.userData.H9||512).toFixed(1)+'),dx9=dFdx(vUv),dy9=dFdy(vUv);float px9=max(length(dx9*z9),length(dy9*z9));', /* px9 : texels par pixel */
  ' if(px9<1.1){vec2 p9=vUv*z9-.5,i9=floor(p9),f9=p9-i9,a9=1.-f9,wA=(4.-3.*f9*f9*(2.-f9))/6.,g0=a9*a9*a9/6.+wA,g1=1.-g0,h0=(i9-.5+wA/g0)/z9,h1=(i9+1.5+f9*f9*f9/(6.*g1))/z9;',
  '  const vec3 K9=vec3(.5,.5,-1.);',                                                                    /* la mer : ≤ -.30 ; la terre : ≥ -.08 (la peinture de terrePinceau) */
  '  float qA=dot(texture2DGradEXT(map,h0,dx9,dy9).rgb,K9),qB=dot(texture2DGradEXT(map,vec2(h1.x,h0.y),dx9,dy9).rgb,K9),qC=dot(texture2DGradEXT(map,vec2(h0.x,h1.y),dx9,dy9).rgb,K9),qD=dot(texture2DGradEXT(map,h1,dx9,dy9).rgb,K9);',
  '  vec2 n9=vec2(mix(qB-qA,qD-qC,g1.y),mix(qC-qA,qD-qB,g1.x));float l9=length(n9),k9=smoothstep(.08,.18,l9)*(1.-smoothstep(.7,1.1,px9));',
  '  if(k9>0.){float q9=mix(mix(qA,qB,g1.x),mix(qC,qD,g1.x),g1.y)+.19,w9=.75*(abs(dot(n9,dx9*z9))+abs(dot(n9,dy9*z9)));vec2 o9=n9*(1.6/l9)/z9;', /* w9 : ce que q9 change d'un pixel à l'autre */
  '   vec4 te9=texture2DGradEXT(map,vUv+o9,dx9,dy9),me9=texture2DGradEXT(map,vUv-o9,dx9,dy9);if(dot(te9.rgb,K9)<-.11)te9=texelColor;if(dot(me9.rgb,K9)>-.27)me9=texelColor;', /* une langue de terre ou un bras de mer trop fins : la lecture simple */
  '   texelColor=mix(texelColor,mix(me9,te9,clamp(q9/max(w9,1e-4)+.5,0.,1.)),k9);}}}']:[]),
  'texelColor=mapTexelToLinear(texelColor);diffuseColor*=texelColor;','#endif'].join('\n');
/* ---- LA PLANÈTE : le volume, le limbe en deux températures, l'atmosphère qui suit le soleil ---- */
(function(){
  const g=planetGroup.userData,gm=g.globe.material,am=g.atmo.material,ob=gm.onBeforeCompile,oa=am.onBeforeCompile;
  /* (2026-11-10, Sacha : « rebosse les shaders pour avoir une lumière vraiment spatiale ») LE SOLEIL DE LA PLANÈTE EST LE SOLEIL DE LA CAISSE. Le globe et sa coquille d'air prenaient un soleil
     « de décor » (au-dessus, derrière l'œil) : la caisse, la route, les satellites et les roches étaient éclairés du côté gauche, la planète d'en haut. `uSunO` (le monde, par image,
     OBEAU.sol : ORB.cle + un peu de la direction planète → œil, pour que le disque ne passe jamais en nuit) remplace ce soleil EN ORBITE SEULEMENT (mélange par uOrb : à 0, au bit près le même),
     et le globe sait quel CORPS il est (`uTyp` : 0 Terre · 1 Mars · 2 Jupiter) :
       · TERRE : l'air épais — terminateur large, couchant ; sa face de NUIT s'allume des LUMIÈRES DES VILLES (sur les terres seulement, en amas) ;
       · MARS  : un air fin à peine — terminateur NET, nuit presque noire, un voile de poussière ocre dans le disque ;
       · JUPITER : une atmosphère de 5 000 km — terminateur doux, nuit chaude et sombre, ASSOMBRISSEMENT DU BORD marqué (le centre brille, le limbe s'éteint).
     Le liseré bleu-blanc et l'aube or-rose du limbe ne sont plus qu'à la Terre : Mars garde son ocre, Jupiter sa crème. */
  gm.onBeforeCompile=function(sh){ob(sh);sh.uniforms.uOrb=OBEAU.u.uOrb;sh.uniforms.uOrbQ=OBEAU.u.uOrbQ;sh.uniforms.uSunO=OBEAU.u.uSunO;sh.uniforms.uNua=OBEAU.u.uNua;sh.uniforms.uNuaT=OBEAU.u.uNuaT;sh.uniforms.uTyp=OBEAU.u.uTyp;
    sh.vertexShader=orbRempl(sh.vertexShader,'varying vec3 vWN9,vWP9,vL9;','varying vec3 vWN9,vWP9,vL9,vON9'+(MARS_FIN?',vPo9':'')+';uniform float uOrb;uniform vec3 uSunO;','globe vdef');
    sh.vertexShader=orbRempl(sh.vertexShader,'vWN9=normalize(mat3(modelMatrix)*normal);','vWN9=normalize(mat3(modelMatrix)*normal);vON9=normal;'+(MARS_FIN?'vPo9=normalize(mat3(modelMatrix)*vec3(0.,1.,0.));':''),'globe vobjet');
    sh.vertexShader=orbRempl(sh.vertexShader,'vL9=normalize(tc9*.5+vec3(0.,.75,0.)+sd9*.45);','vL9=normalize(mix(normalize(tc9*.5+vec3(0.,.75,0.)+sd9*.45),uSunO,uOrb));','globe vsoleil');
    let f=orbRempl(sh.fragmentShader,'#include <common>','#include <common>\nvarying vec3 vON9'+(MARS_FIN?',vPo9;float hM9=1.':'')+';uniform float uOrb,uOrbQ,uNua,uTyp;uniform sampler2D uNuaT;float hG9(vec3 p3){p3=fract(p3*.1031);p3+=dot(p3,p3.zyx+31.32);return fract((p3.x+p3.y)*p3.z);}'+
      'float nG9(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hG9(i),hG9(i+vec3(1.,0.,0.)),f.x),mix(hG9(i+vec3(0.,1.,0.)),hG9(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(hG9(i+vec3(0.,0.,1.)),hG9(i+vec3(1.,0.,1.)),f.x),mix(hG9(i+vec3(0.,1.,1.)),hG9(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}','globe def');
    f=orbRempl(f,'  outgoingLight=c; }',[
      '  if(uOrb>0.){float nv=max(dot(N,V),0.);',
      /* (2026-11-12, Sacha : « fais pareil pour Mars et Saturne ») MARS (uTyp 1) : un air de 6 mbar — terminateur NET, nuit noire, rouille éteinte, un voile de poussière fin et pâle au bord.
         SATURNE (uTyp 2) : l'atmosphère épaisse — terminateur doux, l'assombrissement du bord marqué, les bandes crème. Même recette que la Terre, sans ses nuages ni ses villes. */
      '    if(uTyp>.5){bool ma=uTyp<1.5;'+(MARS_FIN?'float rl9=0.;if(ma){vec3 E9=normalize(cross(vPo9,N)+vec3(1e-5)),O9=cross(N,E9);float z9=dot(vPo9,N),hE=texture2D(map,vUv+vec2(.00048828,0.)).a-hM9,hN=texture2D(map,vUv+vec2(0.,.00097656)).a-hM9;rl9=-11.*(hE/max(.2,sqrt(max(1.-z9*z9,0.)))*dot(E9,uSol)+hN*dot(O9,uSol));ndl+=rl9*.35;}':''),
      '      float jr=ma?smoothstep(-.03,.07,ndl):smoothstep(-.18,.32,ndl),lu=dot(c0,vec3(.30,.59,.11));',
      /* (2026-11-18, LA FINITION DE L'ESPACE) côté jour, la rouille et la crème gardent leur couleur (Mars sortait chocolat à 62 % de saturation) ; côté NUIT, le disque n'est
         plus un trou plus noir que le ciel : (tour 2) une ombre bleu-violet FIXE, ESP_NUIT, au lieu de c0 × un facteur (Mars n'a presque pas de bleu : c0 × bleu restait noir, mesuré [2,1,3]
         sRGB pour un ciel à [15,18,42]) — (reprise du 19/11) le tour 2 avait gardé (.045,.054,.140) : [9-10,11-12,28-30] sRGB, juste sous le ciel du HAUT mais 2,5-3× plus clair que le
         ciel du BAS du cadre ([4,4,12]). Trois essais au banc (Mars g7 portrait, ESP_NUIT .045 / .030 / .022 de rouge) : gardé (.030,.036,.095) = [6,8,20] en haut (70 % du ciel
         voisin [10,11,28]) et [6,7,19] en bas (1,6× le ciel [4,4,12]) : une nuit bleu marine qui ne se lit plus comme une lueur. Une multiplication de MOINS (`?sans=espacefini` = avant). */
      '      vec3 cj=mix(vec3(lu),c0,ma?'+(ESPACE_FINI?'.80:.60':'.62:.50')+')*(ma?vec3(1.04,.94,.86):vec3(1.,.97,.90));'+(MARS_FIN?'if(ma&&hM9<.998)cj*=clamp(1.+1.5*rl9,.35,1.75)*mix(.92,1.42,smoothstep(0.,.75,ndl));':''),
      '      vec3 ct=mix('+(ESPACE_FINI?'vec3('+ESP_NUIT.map(function(x){return x.toFixed(4);}).join(',')+')':'c0*vec3(.012,.010,.012)')+',cj,jr);',
      '      ct*=ma?.52+.48*smoothstep(0.,.75,nv):.30+.70*pow(nv,.5);',
      /* (25/12/2026) base bornée au téléphone aussi : l'exposant varie, la puissance ne se réduit pas en produits, et une base négative rend NaN (mesuré sur Metal) */
      '      float fl=pow(max(1.-nv,0.),ma?10.:6.),sl=smoothstep(-.15,.6,ndl);',
      '      ct+=fl*(ma?vec3(.82,.64,.52):vec3(.90,.82,.62))*(.02+.50*sl);',
      '      c=mix(c,ct,uOrb);}else{',
      /* (2026-11-13, Sacha : « la Terre était mieux avant ») LA TERRE D'AVANT : le globe du menu, ses villes côté nuit, le volume, le fil du limbe bleu-blanc et l'aube or → rose — le dessin de la v1497 au bit près. */
      '      float lnd=smoothstep(.02,.10,max(c0.g,c0.r)-c0.b),cl=hG9(floor(N*8.)+5.);',
      '      float vil=step(.88,hG9(floor(N*95.)))*smoothstep(.30,.75,cl)*lnd;',
      '      c+=uOrb*vec3(1.,.72,.36)*vil*(1.-jour)*(1.-jour)*1.05;',
      '      c*=mix(1.,.46+.54*smoothstep(0.,.85,nv),uOrb);',
      '      float fil=pow('+(ALLEGE?'1.-nv':'max(1.-nv,0.)')+',5.),so=smoothstep(-.1,.8,ndl);',
      '      vec3 froid=mix(rim9,vec3(.80,.92,1.),.45);',
      '      c+=uOrb*fil*froid*(.35+1.15*so);',
      '      if(uOrbQ>.5)c+=uOrb*fil*mix(vec3(1.,.58,.30),vec3(1.,.36,.62),.35)*1.05*(1.-smoothstep(0.,.55,abs(ndl-.10)));}}',
      '  outgoingLight=c; }'].join('\n'),'globe limbe');
    if(TERRE_COTE||MARS_FIN)f=orbRempl(f,'#include <map_fragment>',TERRE_COTE_GLSL,'globe cote');
    sh.fragmentShader=f;};
  gm.customProgramCacheKey=function(){return 'globeTerreAvant1'+(TERRE_COTE?'c':'')+(MARS_FIN?'m':'');};
  am.onBeforeCompile=function(sh){oa(sh);sh.uniforms.uOrb=OBEAU.u.uOrb;sh.uniforms.uOrbQ=OBEAU.u.uOrbQ;sh.uniforms.uKh=this.userData.kh;sh.uniforms.uSunO=OBEAU.u.uSunO;sh.uniforms.uTyp=OBEAU.u.uTyp;
    sh.vertexShader=orbRempl(sh.vertexShader,'varying vec3 vN9a,vV9a;','varying vec3 vN9a,vV9a,vS9a;uniform float uOrb;uniform vec3 uSunO;','atmo vdef');
    sh.vertexShader=orbRempl(sh.vertexShader,'vV9a=-mvPosition.xyz;','vV9a=-mvPosition.xyz;vec3 tc9=normalize(cameraPosition-modelMatrix[3].xyz),sd9=normalize(cross(tc9,vec3(0.,1.,0.))+vec3(1e-4));vS9a=mat3(viewMatrix)*normalize(mix(normalize(tc9*.5+vec3(0.,.75,0.)+sd9*.45),uSunO,uOrb));','atmo vsoleil');
    let f=orbRempl(sh.fragmentShader,'varying vec3 vN9a,vV9a;','varying vec3 vN9a,vV9a,vS9a;uniform float uOrb,uOrbQ,uKh,uTyp;','atmo fdef');
    f=orbRempl(f,'vec4 diffuseColor=vec4(diffuse,opacity*2.2*smoothstep(0.,.29,nd9)*(1.-smoothstep(.29,.66,nd9)));',[
      'float so9=dot(normalize(vN9a),normalize(vS9a));',
      'float ka9=mix(1.,.40+1.0*smoothstep(-.35,.65,so9),uOrb)*mix(1.,.55,uKh*uOrb);',                                           /* la coquille brille côté soleil */
      'vec3 dc9=mix(diffuse,mix(diffuse,vec3(1.,.55,.30),.55),uOrb*uOrbQ*(1.-smoothstep(0.,.42,abs(so9-.05))));', /* … et prend l\'aube au terminateur */
      'float pf9=smoothstep(0.,.29,nd9)*(1.-smoothstep(.29,.66,nd9));pf9=mix(pf9,mix(.4545,pf9,uOrb),uKh);',  /* le halo (uKh=1) garde son aplat hors orbite, prend le dégradé en orbite */
      'float og9=uOrb*step(.5,uTyp);pf9=mix(pf9,.62*smoothstep(.19,.285,nd9)*(1.-smoothstep(.29,.36,nd9)),og9*(1.-uKh));pf9*=mix(1.,.10,og9*uKh);dc9=mix(dc9,vec3(.70,.84,1.),.5*og9*(1.-uKh));', /* (2026-11-13) la Terre garde l\'air d\'avant : le fil fin de Gravity ne vaut plus que pour Mars et Saturne (og9) */  /* (2026-11-12, GRAVITY) en orbite : l\'air est un FIL (≈ 1,5 % du rayon), le halo qui bat s\'éteint */
      'vec4 diffuseColor=vec4(dc9,opacity*2.2*pf9*ka9);'].join('\n'),'atmo corps');
    sh.fragmentShader=f;};
  am.customProgramCacheKey=function(){return 'atmoTerreAvant1';};
  am.userData.kh={value:0};const hm=g.halo.material;hm.userData.kh={value:1};hm.onBeforeCompile=am.onBeforeCompile;hm.customProgramCacheKey=am.customProgramCacheKey; /* le HALO (2e coquille, à bord dur) reprend le profil en dégradé, en orbite seulement */
})();
/* (2026-10-24, Sacha) LA TERRE REPEINTE (orbTerre) est retirée : l'orbite reprend la Terre d'avant (celle du menu). */
/* ===== LES NUAGES DE LA TERRE, PRÉCALCULÉS (2026-11-12, Sacha : « optimise au max ») =====
   Les systèmes nuageux de l'orbite étaient calculés À CHAQUE PIXEL du globe : un gauchissement, trois octaves et l'ombre — six bruits 3D (48 hachages) sur un disque qui couvre le
   tiers de l'écran, le pire pour un téléphone. Ce même bruit (hG9 / nG9, portés à l'identique) est calculé UNE fois sur une toile équirectangulaire 512 × 256 (256 × 128 sur téléphone)
   alignée sur les UV du globe : R = la couverture, G = l'ombre au sol. Le globe n'en fait plus qu'UNE lecture. Peinte au menu (orbiteChauffe), sinon à la pose de l'orbite. */
OBEAU.u.uNuaT={value:(function(){const d=new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1);d.needsUpdate=true;return d;})()};
const NUAGES_T={tex:null,ms:0};
function nuagesTerre(){if(NUAGES_T.tex)return NUAGES_T.tex;const t0=performance.now();
  const W=ALLEGE?256:512,H=W>>1,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d'),im=x.createImageData(W,H),D=im.data;
  const fr=function(v){return v-Math.floor(v);},hG=function(a,b,c){a=fr(a*.1031);b=fr(b*.1031);c=fr(c*.1031);const d=a*(c+31.32)+b*(b+31.32)+c*(a+31.32);a+=d;b+=d;c+=d;return fr((a+b)*c);};
  const nG=function(a,b,c){const i=Math.floor(a),j=Math.floor(b),k=Math.floor(c);let u=a-i,v=b-j,w=c-k;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);
    const l=function(p,q,r){return p+(q-p)*r;};
    return l(l(l(hG(i,j,k),hG(i+1,j,k),u),l(hG(i,j+1,k),hG(i+1,j+1,k),u),v),l(l(hG(i,j,k+1),hG(i+1,j,k+1),u),l(hG(i,j+1,k+1),hG(i+1,j+1,k+1),u),v),w);};
  const ss=function(e0,e1,v){const t=Math.max(0,Math.min(1,(v-e0)/(e1-e0)));return t*t*(3-2*t);};
  for(let r=0;r<H;r++){const th=Math.PI*(r+.5)/H,st=Math.sin(th),ny=Math.cos(th),la=Math.abs(ny),bande=.55+.45*ss(.12,.42,la)-.25*ss(.80,.97,la);
    for(let c=0;c<W;c++){const ph=2*Math.PI*(c+.5)/W,nx=-Math.cos(ph)*st,nz=Math.sin(ph)*st; /* la normale du globe à ces UV (SphereGeometry) */
      let qx=nx*4.2,qy=ny*4.2,qz=nz*4.2;const w9=nG(qx*.9+11,qy*.9+11,qz*.9+11)-.5;qx+=w9*1.5;qy-=w9*1.1;qz+=w9*1.3;
      const cn=nG(qx,qy,qz)*.5+nG(qx*2.3+7.1,qy*2.3+7.1,qz*2.3+7.1)*.3+nG(qx*5.6+3.3,qy*5.6+3.3,qz*5.6+3.3)*.2;
      const o=(r*W+c)*4;D[o]=255*ss(.53,.64,cn*bande+.06);D[o+1]=255*ss(.50,.66,nG(qx+.05,qy+.03,qz+.04)*.82*bande+.06);D[o+2]=0;D[o+3]=255;}}
  x.putImageData(im,0,0);const tex=new THREE.CanvasTexture(cv);tex.wrapS=THREE.RepeatWrapping;texLibere(tex);NUAGES_T.tex=tex;OBEAU.u.uNuaT.value=tex;NUAGES_T.ms=Math.round(performance.now()-t0);return tex;}
/* (2026-11-12, L'ORBITE FAÇON GRAVITY) LA POUSSIÈRE COSMIQUE est retirée : dans le vide, rien ne file — c'est la Terre qui dit la vitesse. */
function orbBeau(t,dt9,vr){ /* chaque image, depuis orbiteTick : l'intensité du niveau et le soleil de la planète — zéro allocation */
  const e=Math.min(1,LVL.espace);OBEAU.u.uOrb.value=e*OBEAU.kPl;OBEAU.u.uTyp.value=planetGroup.userData.typ|0;
  planetGroup.userData.halo.visible=e<.98||OBEAU.u.uTyp.value<.5; /* (2026-11-13) la Terre d'avant garde son halo */ /* (2026-11-12, optimisé) en orbite le halo qui bat n'était plus qu'à 10 % : il n'est plus dessiné du tout (une passe additive sur tout le disque en moins) */
  if(e>.001){planeteSoleil();OBEAU.u.uSunO.value.copy(OBEAU.sunP);}} /* le soleil de la planète est FIXE dans le monde (orbite-soleil.js) */
/* (2026-11-10, Sacha : « rebosse les shaders pour avoir une lumière vraiment spatiale ») LES LUMIÈRES DE LA SCÈNE EN ORBITE. Dans le vide il n'y a pas de ciel qui éclaire : un SOLEIL dur,
   et pour tout le reste la lueur de la planète. Les trois ambiances de l'orbite (Terre, Mars, Jupiter) avaient un hémisphère à 0,4 qui remplissait la route d'un voile uniforme (la dalle
   sortait d'un violet plat, sans côté soleil ni côté ombre). L'hémisphère est ramené de moitié, le remplissage d'un sixième, le soleil monte d'un sixième : l'ombre se creuse, le flanc
   éclairé de la caisse et de la dalle ressort, la couleur de l'ombre reste celle de la planète (hemiG, fillC). Posé APRÈS l'équilibre des maps (qui a fixé `lum`), une seule fois. */
/* (2026-11-12, Sacha : « je voulais pas les enlever ») LES AMBIANCES DE MARS ET DE SATURNE naissent ICI, après tout l'étalonnage commun de l'orbite (copies du lever de soleil), puis prennent
   la lumière de LEUR planète : le rebond rouille sombre de Mars, l'or pâle de Saturne ; contre-jour blanc froid comme la Terre. */
BIOMES.espaceMars=bioMet(BIOMES.espace,{nm:'ORBITE · MARS',sunI:2.3,hemiI:.4,fillI:.3,hemiG:[.30,.19,.13],fillC:[.58,.40,.30],sunC:[1,.96,.9],sunTint:[1,.9,.8],stars:.6,
  env:[[0,'#05060e'],[.3,'#0b1024'],[.48,'#2a2236'],[.58,'#7a4a38'],[.66,'#0b1024'],[1,'#020208']],eS1:[235,205,175,.38],eS2:[215,150,120,.24]});
BIOMES.espaceSaturne=bioMet(BIOMES.espace,{nm:'ORBITE · SATURNE',sunI:1.8,hemiI:.4,fillI:.3,hemiG:[.30,.27,.20],fillC:[.56,.50,.40],sunC:[1,.95,.86],sunTint:[1,.88,.72],stars:.7,
  env:[[0,'#07060c'],[.3,'#140f1e'],[.48,'#3a3040'],[.58,'#8a6a4a'],[.66,'#140f1e'],[1,'#040306']],eS1:[250,215,170,.4],eS2:[210,180,140,.24]});
{const FAIT9=new Set();for(const k of ['espaceMatin','espace','espaceSoir','espaceMars','espaceSaturne'])if(BIOMES[k]&&!FAIT9.has(BIOMES[k])){const b=BIOMES[k];FAIT9.add(b);
  if(typeof b.hemiI==='number')b.hemiI=+(b.hemiI*.5).toFixed(3);if(typeof b.fillI==='number')b.fillI=+(b.fillI*.85).toFixed(3);if(typeof b.sunI==='number')b.sunI=+(b.sunI*1.17).toFixed(3);}}
/* ===== LA DA DE L'ORBITE REJOINT LE JEU (2026-11-13, Sacha : « les niveaux dans l'espace sont devenus sombres, refais la DA qui correspond mieux au jeu ») =====
   MESURÉ (banc des maps, la caméra de course, outils : L* et chroma de l'image) : la passe « Gravity » avait neutralisé l'orbite — 55 à 75 % de noirs, chroma 11-13
   (canyon de nuit : 25 % et 40), la route à L* 2-10 au lever et à la face nuit, la caisse à contre-jour, le contre-jour rose devenu blanc, saturation 1,03.
   Le VIDE reste presque noir (Sacha, 31/10 : « trop bleu ») : c'est ce qui est DEVANT qui se rallume, selon LA BIBLE (passation/DA-CARCASH.md) — une clé chaude et un
   remplissage froid, le contre-jour ROSE qui signe la caisse, la saturation du jeu (1,25-1,35), la nuit en clair de lune bleu-violet (jamais gris), le béton lisible.
   Posé ici, APRÈS tout l'étalonnage de l'orbite (etalonnage-da, équilibre, plan de feu, Gravity) : ces valeurs sont les valeurs finales. `?daorb=0` = l'orbite d'avant. */
if(!/[?&]daorb=0\b/.test(location.search)){
  const ROSE=[1,.38,.66],DA_ORB={
    espaceMatin:{expo:1.02,sat:1.24,con:1.2,sunI:2.4,sunC:[1,.9,.74],hemiI:.48,hemiG:[.18,.26,.52],fillI:.58,fillC:[.36,.52,.95],kickI:.3,rtK:.56,rtT:[1,.99,1.06],vigK:.22,vigC:[.03,.04,.09],sh:[.008,.012,.036],
      env:[[0,'#0a0d22'],[.3,'#1a2148'],[.48,'#3a4a86'],[.58,'#c99a7a'],[.66,'#1a2148'],[1,'#07081a']]}, /* PLEIN JOUR : soleil or pâle, la Terre bleue remplit par en dessous */
    espace:{expo:1.08,sat:1.3,con:1.2,sunI:2.9,sunC:[1,.74,.48],hemiI:.38,hemiG:[.24,.2,.5],fillI:.52,fillC:[.42,.44,.95],kickI:.36,rtK:.85,rtT:[1.08,.97,1.02],vigK:.22,vigC:[.04,.03,.09],sh:[.012,.01,.04],
      env:[[0,'#0c0a22'],[.3,'#221a4a'],[.48,'#4a3a7a'],[.58,'#ffae74'],[.66,'#221a4a'],[1,'#08061a']]}, /* LEVER DE SOLEIL : la clé corail-or rasante, le violet de l'aube dans les ombres */
    espaceSoir:{expo:1.12,sat:1.32,con:1.2,sunI:1.9,sunC:[.62,.72,1],sunTint:[.62,.72,1],hemiI:.42,hemiG:[.2,.16,.44],fillI:.58,fillC:[.46,.38,1],kickI:.42,rtK:.88,rtT:[.9,.93,1.16],vigK:.2,vigC:[.03,.03,.1],sh:[.01,.01,.045],
      env:[[0,'#080a24'],[.3,'#161c4e'],[.48,'#2e3a86'],[.58,'#7a8ad8'],[.66,'#161c4e'],[1,'#05061a']]}, /* FACE NUIT : le clair de Terre bleu-violet, les villes d'or en dessous — la nuit du jeu, jamais grise */
    espaceMars:{expo:1.04,sat:1.24,con:1.2,sunI:2.5,sunC:[1,.84,.62],hemiI:.5,hemiG:[.42,.2,.16],fillI:.58,fillC:[.62,.4,.62],kickI:.3,rtK:.58,rtT:[1.06,.98,.96],vigK:.22,vigC:[.06,.03,.05],sh:[.014,.008,.022],
      env:[[0,'#120a14'],[.3,'#2a1622'],[.48,'#5a2e34'],[.58,'#ff9a64'],[.66,'#2a1622'],[1,'#0a0610']]}, /* MARS : soleil or, le rebond rouille de la planète, des ombres prune */
    espaceSaturne:{expo:1.04,sat:1.24,con:1.2,sunI:2.35,sunC:[1,.9,.68],hemiI:.5,hemiG:[.3,.24,.42],fillI:.58,fillC:[.56,.52,.82],kickI:.3,rtK:.58,rtT:[1.04,1,.98],vigK:.22,vigC:[.05,.04,.08],sh:[.012,.01,.03],
      env:[[0,'#0e0c1c'],[.3,'#241e3c'],[.48,'#4a4060'],[.58,'#ffd08a'],[.66,'#241e3c'],[1,'#08071a']]}}; /* SATURNE : la crème et l'or des anneaux, des ombres lavande */
  for(const k in DA_ORB)if(BIOMES[k])Object.assign(BIOMES[k],DA_ORB[k],{kickC:ROSE});}
/* ===== fin de LA DA DE L'ORBITE ===== */
/* ===== LA FINITION DE L'ESPACE, LES NOMBRES (2026-11-18, finition des maps : « ça manque de finition graphique » — sobre, pas d'effet en plus) =====
   (tour 2) `stars` du biome ne compte pas en orbite (le ciel le multiplie par 1 − uSpace) : les étoiles de l'orbite sont la voûte `pous` × uNeb, réglée dans geantsTick
   (orbite-geants.js : ESP_NEB sous Mars et Saturne au lieu de 1,7 ; la Terre garde 1,7). Mesuré (pixels > 160/255 dans le haut du cadre) : −10 à −45 %.
   Essayé puis RETIRÉ : les lumières de Mars et de Saturne (clé plus or, hémisphère plus bas) — au banc la route ne bouge que de 4/255 : la couleur de la dalle n'en vient pas. */
/* (2026-11-19, reprise : « les amas de satellites et de météorites ne se voient pas nettement ») LES AMAS, À L'ÉCART DE LA ROUTE : cinq LITTÉRAUX changés dans les matières
   des satellites (SAT_MAT et sa copie SAT_MAT_E) et des météorites (ROCHE_MAT), avant leur 1re compilation — le liseré du côté du soleil, la lumière bleue de la planète et l'encre
   violette de leur face sombre, un cran plus forts : la silhouette se détache du noir. Aucune instruction, aucun uniforme en plus ; ni leur place ni leur taille ne changent. */
if(ESPACE_FINI){const A9=ESP_AMAS_L.map(function(x){return x.toFixed(3);});
  for(const m of [SAT_MAT,SAT_MAT_E]){let f=orbRempl(m.fragmentShader,'*.14*smoothstep(-.2,.5,d)','*'+A9[0]+'*smoothstep(-.2,.5,d)','amas liseré sat');
    f=orbRempl(f,'*.30*(1.-met*.5)','*'+A9[1]+'*(1.-met*.5)','amas terre sat');
    m.fragmentShader=orbRempl(f,'*(1.-w)*.22;','*(1.-w)*'+A9[4]+';','amas encre sat');}
  let f=orbRempl(ROCHE_MAT.fragmentShader,'*.40*smoothstep(-.1,.4,d)','*'+A9[2]+'*smoothstep(-.1,.4,d)','amas liseré roche');
  ROCHE_MAT.fragmentShader=orbRempl(f,'*.22*(1.-max(d,0.))','*'+A9[3]+'*(1.-max(d,0.))','amas ombre roche');}
/* ===== LES ROCHES NE SONT PLUS DES TROUS (25/12/2026, deuxième passe, Sacha : « magnifique, sans bug ») =====
   VU et mesuré (Mars, 1920 × 1080) : la face d'une roche tournée vers nous et à l'ombre sortait à 0, 0, 0 — un trou noir découpé dans la planète, sans une facette. Elle reçoit la lueur du ciel (un peu plus
   par-dessus) et, sur son bord, la couleur de la planète qui est derrière elle : le relief se lit, l'ombre reste une ombre. Deux additions dans le même programme. Tous les ordinateurs, les modestes aussi ; le téléphone garde le sien. `?sans=esproche` = avant. */
const ESP_ROCHE=!TEL_NATIF&&(!ALLEGE||!!POSTE.allege)&&!/[?&]sans=([^&]*,)?esproche(,|&|$)/.test(location.search);
if(ESP_ROCHE)ROCHE_MAT.fragmentShader=orbRempl(ROCHE_MAT.fragmentShader,'col+=alb*vec3(.010,.012,.020)','col+=alb*vec3(.34,.30,.39)*(.62+.38*N.y)*(.5+.5*occ)+uPlan*pow(1.-clamp(dot(N,V),0.,1.),2.5)*.085','roche ombre');
/* ===== fin de LA FINITION DE L'ESPACE, LES NOMBRES ===== */
window.dbgBeau=function(k,o){o=o||{};
  if(o.vid!=null)skyU.uVid.value=+o.vid;if(o.pl!=null)OBEAU.kPl=+o.pl;if(o.nua!=null)OBEAU.u.uNua.value=+o.nua;
  if(k==='photo'){if(started&&!gameOver&&!paused)togglePause();
    OBEAU.q.copy(camera.quaternion);OBEAU.fov=camera.fov;
    if(o.yaw)camera.rotateOnWorldAxis(ORB.haut,+o.yaw*Math.PI/180);if(o.pitch)camera.rotateX(+o.pitch*Math.PI/180);
    if(o.planete)camera.lookAt(planetGroup.position);
    if(o.fov){camera.fov=+o.fov;camera.updateProjectionMatrix();}
    orbiteTick(skyU.uTime.value);camera.updateMatrixWorld();if(acesPass)acesPass.uniforms.uSpeed.value=0;
    if(POST_ON&&composer)composer.render();else renderer.render(scene,camera);
    const url=renderer.domElement.toDataURL('image/jpeg',.9);
    camera.quaternion.copy(OBEAU.q);camera.fov=OBEAU.fov;camera.updateProjectionMatrix();camera.updateMatrixWorld();return url;}
  return {vid:skyU.uVid.value,pl:OBEAU.kPl,nua:OBEAU.u.uNua.value,patchsRates:OBEAU.rate.slice(),vel:OBEAU.vel.toArray().map(function(v){return +v.toFixed(1);}),peint:planetGroup.userData.peint};};
/* ===== LE BORD DES PLANÈTES EST ROND (25/12/2026, deuxième passe, Sacha : « magnifique ») =====
   VU en course devant Mars et la Terre : le globe avait 44 côtés, et son bord, qui tient la moitié de l'écran, se lisait en segments droits (1 à 2 points d'écart à 1920 × 1080). 144 côtés : l'écart tombe sous
   0,2 point. Même peinture, même place, un seul objet comme avant ; 24 000 triangles de plus quand une planète est là. L'ordinateur au maximum seulement. `?sans=globerond` = avant. */
if(!ALLEGE&&!TEL_NATIF&&!/[?&]sans=([^&]*,)?globerond(,|&|$)/.test(location.search)){const m=planetGroup.userData.globe,av=m.geometry;m.geometry=new THREE.SphereGeometry(PLANET_R,144,92);av.dispose();}
