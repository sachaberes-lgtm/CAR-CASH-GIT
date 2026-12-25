/* ---- LA MATIÈRE : des CUBES de pierre réaliste ---- */
/* ===== LA PASSE D'EMBELLISSEMENT DE JADE (2026-10-21, Sacha : « chaque map un peu plus belle, sans que ce soit trop gourmand ») =====
   Dans la matière des cubes (le même programme, pas un de plus) : des STRATES de grès (bandes horizontales teintées), des VEINES de jade qui
   courent dans les fissures claires et s'allument la nuit, de rares fils d'OR dans la pierre (le clin d'œil CASH : le kintsugi de la montagne),
   le REBOND tiède de la mer de brume sur les flancs et les ventres (soir : pêche ; nuit : turquoise), la perspective aérienne en trois plans
   (le moyen plan bleuit et s'éclaircit avant de se fondre dans la brume). Que de l'arithmétique sur des valeurs déjà lues (fv, st, vAO) :
   aucune texture, aucun appel de dessin. JMAT par palier : 0 = la matière d'avant · 1 = strates + veines + rebond · 2 = tout (fils d'or, perspective). */
PAL.B.jadeMatiere=[0,1,2];const JMAT=PAL.b('jadeMatiere',2);
/* ===== LES FENTES ENTRE LES CUBES (2026-12-24, l'équipe Jade : « elles clignotent ») =====
   Le maillage fusionne les faces des cubes en grands rectangles : là où le coin d'un petit rectangle tombe au milieu du bord d'un grand, l'arrondi de l'écran laisse un pixel que ni l'un ni
   l'autre ne couvre. Au travers on voit le ciel (montagne opaque) ou le fond non assombri (verre) : des points clairs semés le long des arêtes, à d'autres places à chaque image.
   Chaque rectangle déborde donc d'un vingtième de pixel, dans son plan : les trois mailleurs écrivent ses coins dans le même ordre (u0v0, u1v0, u1v1, u0v1 ; u et v suivent l'axe de la
   normale), le rang du sommet dit où pousser. La passe de lumière n'y touche pas (elle s'ajoute : un recouvrement ferait un trait clair). Ni triangle ni appel de plus.
   ÉTEINT PAR DÉFAUT : écrit le 24/12, jamais essayé dans une page (ni l'effet ni la cause ne sont prouvés). `?jadefentes=1` l'allume (n = dix-millièmes de la distance). */
const JADE_FENTES=(function(){const m=/[?&]jadefentes=([\d.]+)/.exec(location.search);return m?Math.min(20,+m[1]):0;})();
const JADE_FENTES_GLSL=JADE_FENTES?['#if __VERSION__>=300&&(defined(OPAQUE)||defined(PASSE_M)||defined(PREPASS))',
  '  {int k9=gl_VertexID&3;float a9=k9==1||k9==2?1.:-1.,b9=k9>1?1.:-1.;vec3 n9=abs(normal),d9=n9.x>.5?vec3(0.,a9,b9):n9.y>.5?vec3(b9,0.,a9):vec3(a9,b9,0.);',
  '   wp.xyz+=normalize(mat3(mw)*d9)*distance(wp.xyz,cameraPosition)*'+(JADE_FENTES*1e-4).toFixed(7)+';}',
  '#endif'].join('\n'):'';
/* ===== LA BRUME DU LOINTAIN, LA NUIT ET SOUS L'ORAGE (25/12/2026, Sacha : « les montagnes de Jade sont très mal définies ») =====
   Sous l'horizon, la brume qui couvre une montagne lointaine imite la mer de nuages derrière elle (jAir, scene-ciel.js) ; elle y ajoutait un blanc FIXE (.40), réglé pour le jour. La mer, elle, blanchit
   selon la clarté de l'horizon (lu9 dans jAbime) : la nuit la brume était jusqu'à deux fois plus claire que la mer, et sous l'orage les montagnes étaient des découpes gris pâle posées dessus.
   Le même lu9 règle donc ce blanc. Le jour (matin, midi, soir) lu9 vaut 1 : on retire zéro, l'image d'avant. Le téléphone n'a pas jAir. `?sans=jadebrume` = l'avant. */
const JADE_BRUME=JADE_AIR&&!/[?&]sans=([^&]*,)?jadebrume(,|&|$)/.test(location.search);
const JADE_BRUME_GLSL=JADE_BRUME?'vec3 jAirN(vec3 d){return jAir(d)-(vec3(1.)-uJdH*1.1)*(.12*(1.-clamp(dot(uJdH,vec3(.299,.587,.114))*1.25,0.,1.))*(1.-smoothstep(-.2,-.03,d.y))*(1.-(1.-smoothstep(0.,.05,-d.y))*.35));}':JADE_AIR?'vec3 jAirN(vec3 d){return jAir(d);}':'';
const JADE_VR_VS=[
  'attribute float aM,aAO;attribute vec4 aJ;varying vec3 vW,vO,vN,vNo;varying float vM,vAO;varying vec4 vJ;',
  JADE_AIR?'#ifdef OPAQUE\nuniform vec3 uSunDir;varying vec3 vAi;\n'+JADE_AIR_GLSL+'\n'+JADE_BRUME_GLSL+'\n#endif':'',
  '#include <fog_pars_vertex>',
  'void main(){',
  '#ifdef USE_INSTANCING',
  '  mat4 mw=modelMatrix*instanceMatrix;',
  '#else',
  '  mat4 mw=modelMatrix;',
  '#endif',
  '  vec4 wp=mw*vec4(position,1.);vW=wp.xyz;vO=position;vNo=normal;vN=normalize(mat3(mw)*normal);vM=aM;vAO=aAO;vJ=aJ;',
  JADE_FENTES_GLSL,
  '  vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;',
  '#include <fog_vertex>',
  JADE_AIR?'#ifdef OPAQUE\n  vAi=jAirN(normalize(wp.xyz-cameraPosition));\n#endif':'', /* (24/12/2026) la couleur de l'air au sommet : le lointain est fait de petites faces, le calcul par pixel coûtait 20 % de l'image */
  (JADE_PLEIN?'#ifdef OPAQUE\n  if(aM>9.5&&aM<10.5)gl_Position=vec4(2.,2.,2.,1.);\n#endif':''), /* (2026-12-24, LA MONTAGNE OPAQUE EST PLEINE, jade-1.js) les faces intérieures ne passent pas dans l'opaque */
  '}'].join('\n');
/* ===== LE LOINTAIN SE FOND DANS SON CIEL (2026-12-24, l'équipe Jade : « plus belle et pas plus lourde ») =====
   Au loin la montagne opaque finissait dans LA couleur de la brume, une seule pour tout l'écran : à midi un bleu ciel (.62 .80 .86) — posé sur l'horizon crème et or, cela faisait des
   découpes de papier cyan. Le verre, lui, laisse voir le vrai ciel derrière. Le lointain prend donc la couleur de ce qu'il a derrière lui, comme la peint `jAbime` (rendu/scene-ciel.js) : à
   l'horizon 55 % de la teinte d'horizon du ciel (jdH), au-dessus et loin dessous la brume d'avant. De 500 à 2 200 m, progressif. Un mélange dans une passe qui existe déjà : aucun
   appel, aucun triangle, aucun programme de plus. `?sans=jadelointain` = l'avant. */
const JADE_LOIN_C=!/[?&]sans=([^&]*,)?jadelointain(,|&|$)/.test(location.search);
const JADE_LOIN_GLSL='{float y9=(vW.y-cameraPosition.y)/max(length(vW-cameraPosition),1.);cf9=mix(fogColor,uCielH,.55*smoothstep(500.,2200.,fogDepth)*(1.-smoothstep(0.,.14,y9))*(1.-smoothstep(.12,.45,-y9)));}';
const JADE_VR_FS=[
  'uniform vec3 uSunDir,uSunC,uSky,uGnd,uFillD,uFillC,uMist,uGhost,uCielH,uCielZ,uRocT,uVerT;uniform float uMerY,uBump,uTime,uEcart,uSous;',
  '#ifdef OPAQUE_B1','uniform vec4 uB1;','#endif',
  'varying vec3 vW,vO,vN,vNo;varying float vM,vAO;varying vec4 vJ;',
  '#include <fog_pars_fragment>',
  'float rh(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}',
  'float rn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
  '  return mix(mix(mix(rh(i),rh(i+vec3(1,0,0)),f.x),mix(rh(i+vec3(0,1,0)),rh(i+vec3(1,1,0)),f.x),f.y),',
  '             mix(mix(rh(i+vec3(0,0,1)),rh(i+vec3(1,0,1)),f.x),mix(rh(i+vec3(0,1,1)),rh(i+vec3(1,1,1)),f.x),f.y),f.z);}',
  JADE_ONDE,'uniform float uEauT;',JADE_EAU_GLSL,JADE_AIR?'#ifdef OPAQUE\nvarying vec3 vAi;\n#endif':'',
  JADE_GRAIN?'uniform highp sampler3D tB9;float rt(vec3 p){vec3 i=floor(p),f=p-i;return texture(tB9,(i+f*f*(3.-2.*f)+.5)*.015625).r;}\n#ifdef OPAQUE\n#define rn rt\n#endif':'#define rt rn', /* LE GRAIN DE LA ROCHE EN TEXTURE (jade-1.js) */
  'void main(){',
  JADE_AIR?'':'  float wl9=vW.y-(uMerY+jMerH(floor(vW.xz/JMS))*JMS);if(uSous<.5?wl9<0.:wl9>0.)discard;',     // (2026-10-13) l objectif SOUS l eau : le pied immergé, plus rien au-dessus (la peau de l eau le cache)     // (v17) SOUS L EAU, plus rien : la mer du ciel prend la place
  '#ifdef PREPASS',
  '  gl_FragColor=vec4(1.);return;',                                                // la profondeur de la face la plus proche (rien à peindre)
  '#endif',
  '  vec3 an=abs(vNo);vec2 uv=an.x>.5?vO.zy:(an.y>.5?vO.xz:vO.xy),f=fract(uv);',   // la face du cube (en cubes)
  '  vec3 vox=floor(vO-vNo*.5+.001),Ng=normalize(vN),p=vW+vJ.x*137.;',
  '  float hC=rh(vox+vJ.x*31.);',                                                   // CHAQUE PETIT CUBE sa nuance (légère : une mosaïque, pas un carrelage)
  // les champs de la roche réaliste (monde, continus d un bloc à l autre) : coulées, rugosité, fissures nettes
  '  float st=rn(vec3(p.x*.24,p.y*.022,p.z*.24)),rg=rn(p*.11)*.5+rn(p*.27)*.3+rn(p*.65)*.2;',
  '  float fv=pow(1.-abs(2.*rn(vec3(p.x*.13,p.y*.028,p.z*.13)+19.)-1.),13.);',
  '  float h=st*.35+rg*.4-fv*.4;',                                                  // (v7) plus de JOINT dessiné entre les blocs : c était le carrelage de Minecraft
  '  float pxs=length(fwidth(vW)),dF=1.-smoothstep(1.,6.,pxs);',
  '  vec3 dpx=dFdx(vW),dpy=dFdy(vW);float dhx=dFdx(h),dhy=dFdy(h);',              // ⚠ dérivées hors de toute branche
  '  vec3 r1=cross(dpy,Ng),r2=cross(Ng,dpx);float de=dot(dpx,r1);',
  '  vec3 N=normalize(abs(de)*Ng-sign(de)*(dhx*r1+dhy*r2)*uBump*dF);',
  '  int m=int(vM+.5);vec3 alb;float ve=0.,au=0.;',
  '  vec3 roc=mix('+('vec3(.45,.55,.51),vec3(.33,.41,.39)')+',rt(p*.011+3.));roc=mix(roc,vec3(.56,.51,.44),smoothstep(.62,.9,rt(vec3(vJ.x*9.,p.y*.03,1.)))*.4);',
  '  roc*=mix(.45,1.,smoothstep(.1,.6,st))*(.93+.14*hC)*uRocT;',
  '  float hv=smoothstep(uMerY-20.,uMerY+380.,vW.y);',
  '  if(m==1||m==2){alb=roc*mix(.94,'+('.88+.14*rg')+',dF)*(1.-fv*.42*dF);',
  '    if(m==2)alb=mix(alb,vec3(.52,.37,.27)*(.85+.3*rg),.6);',
  '    alb=mix(alb,vec3(.74,.74,.64),step(.935,rt(p*.85))*dF*.4);',               // le lichen
  '    float mo=max(step(.5,Ng.y)*smoothstep(.3,.62,rt(p*.13)),smoothstep(.6,.78,rt(p*.05+11.)*.7+(1.-st)*.3)*hv*(1.-smoothstep(.4,.95,vAO))*.8)*vJ.y;',
  '    alb=mix(alb,mix(vec3(.09,.16,.07),vec3(.22,.32,.12),rt(p*.4))*uVerT,mo);',      // la mousse
  (JMAT>=1?[
  '    float sb=smoothstep(.15,.85,.5+.5*sin(p.y*.11+st*4.5+vJ.x*6.));alb=mix(alb,roc*vec3(1.55,1.18,.78),sb*.30*(1.-mo));', // (embellie) les STRATES : des bancs de grès chaud entre les bancs de roche verte
  '    float vj=smoothstep(.52,.8,st)*(1.-mo);ve=fv*vj*dF;alb=mix(alb,vec3(.16,.74,.52),ve*.8);'].join('\n'):''),               // (embellie) les VEINES de jade, dans les fissures des bandes claires
  (JMAT>=2?'    au=fv*step(.8,rh(floor(p*.016)+11.))*dF*(1.-mo);alb=mix(alb,vec3(.96,.72,.28),au*.9);':''),                       // (embellie) de RARES fils d or (une région sur cinq, cases de 60 m)
  '  }',
  '  else if(m==3){vec3 g=mix(vec3(.11,.24,.06),vec3(.25,.40,.10),rt(p*.35))*(.82+.32*rg)*uVerT,r9=roc*mix(.94,.82+.3*rg,dF);', // l HERBE : sur le dessus seulement, en PLAQUES de mousse sur la pierre (la frange sur les côtés et la dalle verte unie, c était le bloc d herbe de Minecraft)
  '    alb=Ng.y>.5?mix(r9,g,smoothstep(.38,.62,rt(p*.09+5.)*.7+rt(p*.5)*.3)):r9;}',
  '  else if(m==4)alb=mix(vec3(.07,.14,.06),vec3(.19,.30,.11),rt(p*.6))*(.7+.45*rt(p*1.9))*uVerT;', // les FEUILLES
  '  else if(m==5)alb=vec3(.27,.20,.15)*(.85+.3*rg);',
  '  else if(m==6)alb=vec3(.55,.13,.09);else if(m==7)alb=vec3(.16,.19,.19);else if(m==8)alb=vec3(.86,.66,.30);else if(m==10)alb=roc*.75;else alb=vec3(.62,.60,.55)*(.9+.2*rg);',
  '  vec3 V=normalize(cameraPosition-vW);',
  '  float cav=mix(.3,1.,vAO)*mix(.6,1.,smoothstep(.05,.5,h)),dif=max((dot(N,uSunDir)+.12)/1.12,0.);',
  '  vec3 col=alb*(mix(uGnd,uSky,N.y*.5+.5)*cav*.85+uSky*.7*(1.-dif)*mix(.4,1.,cav)+uSunC*dif*mix(.5,1.,cav)*.85+uFillC*max(dot(N,-uFillD),0.)*cav);', // (v7) le soleil un cran plus doux : les grandes faces au soleil sortaient crème · (2026-11-05, Sacha : « la face avant de la grande arche est noire ») LE JOUR DANS L'OMBRE : `uSky*.7*(1−dif)` — une face qui tourne le dos au soleil (l'axe de la vallée change de côté à chaque piste) ne recevait que l'ambiant × albédo ~.25 × (op·.6) ≈ 5 % : noir. Elle reçoit maintenant la lumière du ciel, qui s'éteint là où le soleil frappe (mesuré sur l'arche de la Porte, f = 0, .35, .7, 1,1 : .7 = l'ombre lisible, le côté éclairé garde son relief)
  (JMAT>=1?[
  '  {float dk9=1.-smoothstep(.35,1.1,dot(uSunC,vec3(.333)));',                                                                        // (embellie) 0 le jour · 1 la nuit
  '   col+=alb*uMist*vec3(1.05,.84,.72)*(smoothstep(.1,-.7,N.y)*.34+(1.-abs(N.y))*.10)*cav*(1.-smoothstep(120.,900.,vW.y-uMerY));', // le REBOND de la mer de brume : tiède sous les ventres et sur les flancs
  JADE_AIR?'   col+=alb*mix(vec3(.15,.22,.33),vec3(.36,.48,.66),N.y*.5+.5)*dk9*cav;':'', /* (24/12/2026) la lueur du ciel la nuit et sous l'orage : les montagnes étaient des ombres chinoises toutes noires, la roche ne se lisait plus */
  '   col+=vec3(.10,.62,.44)*ve*(.07+.85*dk9);}'].join('\n'):''),                                                                   // les veines de jade s allument avec la nuit
  (JMAT>=2?[
  '  col+=vec3(1.,.74,.32)*au*(.10+.95*pow(max(dot(reflect(-V,N),uSunDir),0.),12.));',                                                   // l or accroche le soleil
  '#ifdef USE_FOG',
  '  {float ap9=smoothstep(450.,2000.,fogDepth);col=mix(col,col*vec3(.84,.95,1.13)+vec3(.012,.026,.05),ap9*.55);}', // la PERSPECTIVE AÉRIENNE : le moyen plan bleuit et s éclaircit avant de se fondre dans la brume
  '#endif'].join('\n'):''),
  // LE VERRE DE JADE (v6, Léo : « je parlais de la transparence des CUBES qui font la montagne ; c est trop clair là ») : chaque bloc est une
  // brique de jade teinté — on voit au travers les blocs de derrière, l autre face de la montagne et ses plans intérieurs (matière 10), assombris
  // et verdis ; les arêtes des cubes absorbent plus (on lit les blocs). Une lueur discrète au contre-jour et dans les joints, rien de plus.
  /* (25/12/2026) nv borné à 1 : vu pile de face, le produit de deux vecteurs normés passe un cheveu au-dessus, et une base négative à la puissance 2,5 n'existe pas (NaN mesuré sur Metal) */
  '  float nv=min(abs(dot(Ng,V)),1.),rim=pow(1.-nv,2.5),tr=pow(max(dot(-V,uSunDir),0.),3.)*(1.-max(dot(Ng,uSunDir),0.));',
  '  vec3 ir9=mix(vec3(1.,.58,.90),vec3(.50,.95,1.),.5+.5*sin(nv*8.+vW.y*.012+vJ.x*6.));col+=ir9*(rim*.13+tr*.16)*vJ.y;',     // (v17) FÉERIQUE : le bord du verre s irise (rose ↔ turquoise selon l angle)
  '  float hm=((1.-smoothstep(0.,130.,vW.y-uMerY))*.38);col=mix(col,uMist,hm*hm*(3.-2.*hm));',
  '  float fo=0.;',
  '#ifdef USE_FOG',
  '  fo=smoothstep(fogNear,fogFar,fogDepth);',
  '#endif',
  JADE_AIR?'  float fe9=0.;':'  float sg9=pow(max(0.,sin(uEauT*1.7+dot(vW.xz,vec2(.023,.019))+vJ.x*23.)),3.),fe9=1.-smoothstep(0.,5.+14.*sg9,wl9+4.*rh(floor(vW*.5)));',  // (v17) LA VAGUE QUI FRAPPE : l écume au ras de l eau, qui monte par à-coups
  JADE_AIR?'':'  fe9*=step(.22-.18*sg9,rh(floor(vW*.85)+floor(uEauT*5.)));col=mix(col,vec3(.98,.97,1.)*(uSunC*.5+uSky*.65),fe9*.95);',
  '  float opB=m==4?.9:m==3?.88:m==2?.76:m==10?.13:m>=5?.95:.72,op=opB*(1.-fo);op=mix(op,0.,hm*.85);op=max(op,fe9*.92*(1.-fo));', // l OPACITÉ du bloc (la brume l efface au loin)
  '#ifdef VITRAIL',                                                                // (v10) LES ÉCAILLES : opaques, écartées (la lumière du cœur passe par les joints)
  '  if(m==10)discard;float dd=length(vW-cameraPosition),e9=min(min(f.x,1.-f.x),min(f.y,1.-f.y)),jw=(1.-uEcart)*.5*(1.-smoothstep(70.,160.,dd));',
  '  float on=(vW.y-onde(vJ.x))/16.;on=exp(-on*on);vec3 gl=vec3(.50,.95,.78);', /* (25/12/2026) un carré, plus une puissance : la base est négative sous l'onde, et GLSL n'y promet rien (NaN possible sur des puces Android) */
  'col=mix(col,mix(uCielH,uCielZ,.5),pow(1.-nv,3.)*.35);',                     // le verre par-dessus : le ciel en rasant
  '#ifdef JOINT_LUM',
  '  col=mix(col,col*vec3(.72,.98,.90),.65);col=mix(col,gl*(.30+1.1*on),smoothstep(jw+.012,jw*.4,e9)*dF*dF*.45*(1.-smoothstep(40.,110.,dd)));',              // l arche, le pont : rien derrière, le joint EST la lumière
  '#else',
  '  if(e9<jw)discard;',                                                             // le joint : on voit le cœur
  '  {float fd=smoothstep(170.,125.,dd);if(fd<1.&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>fd)discard;}', // l apparition, en fondu tramé
  '#endif',
  '  col+=gl*smoothstep(.10,0.,e9-jw)*(.10+1.4*on)*dF;',                             // les arêtes s allument au passage de l onde
  '#ifdef USE_FOG','  col=mix(col,fogColor,fo);','#endif','  gl_FragColor=vec4(col,1.);',
  '#elif defined(OPAQUE)',                                                          // (v17) LE LOIN, en une passe : le verre deviné (le fond pris dans la brume)
  '  float oq=max(mix(opB,0.,hm*.85),fe9*.92);vec3 Tq=vec3(1.-oq)*mix(vec3(1.),vec3(.52,.78,.64),oq),bq=uMist;',
  '#ifdef USE_FOG',JADE_AIR?'  vec3 ai9=vAi;bq=ai9;':'  vec3 cf9=fogColor;'+(JADE_LOIN_C?JADE_LOIN_GLSL:'')+'bq=cf9;','#endif', /* (24/12/2026) la brume a la couleur du ciel DERRIÈRE la montagne (L'AIR DE JADE, scene-ciel.js) */
  '#ifdef OPAQUE_B1',                                                               // (2026-11-14) LA BANDE 1 OPAQUE DU TÉLÉPHONE : le verre en une passe, réglé sur le verre (voir JADE_B1U)
  '  Tq*=mix(vec3(1.),mix(vec3(1.),Tq,.8),uB1.x)*uB1.z;col*=uB1.y;',
  '#endif',
  '  vec3 cq=col*oq*.6+bq*Tq;',
  '#ifdef USE_FOG',JADE_AIR?'  cq=mix(cq,ai9,fo);':'  cq=mix(cq,cf9,fo);','#endif',
  '  gl_FragColor=vec4(cq,1.);',
  '#elif defined(PASSE_M)',
  '  vec3 Tr=vec3(1.-op)*mix(vec3(1.),vec3(.52,.78,.64),op);', // ce qu on voit À TRAVERS : assombri, verdi
  '  if(!gl_FrontFacing&&m!=10)Tr=mix(vec3(1.),Tr,.8);',
  '  gl_FragColor=vec4(Tr,1.);',
  '#else',
  '  gl_FragColor=vec4(col*op*.6,1.);',                                                 // la LUMIÈRE de la face la plus proche (une seule : la profondeur l a gardée)
  '#endif',
  '}'].join('\n');
/* LE VERRE SANS DÉSORDRE (v6) — trois passes, aucun tri :
   1. l'ABSORPTION (renderOrder 2) : TOUTES les couches (faces avant, de dos, plans intérieurs, montagnes derrière) multiplient le fond par ce
      qu'elles laissent passer — assombri, verdi, l'arête plus sombre : on voit les cubes qui font la montagne, en ombres dans le verre ;
   2. la PROFONDEUR de la face avant la plus proche (renderOrder 2.5, sans couleur) ;
   3. la LUMIÈRE (renderOrder 3) : seule cette face-là ajoute sa lumière (la profondeur a écarté les autres) — rien ne s'additionne en lueur.
   Pour une couche c'est l'exact « fond × (1 − α) + bloc × α ». La brume de three n'est pas appliquée telle quelle : c'est l'OPACITÉ qui
   s'éteint au loin (le fond reprend sa place). La brume, les cascades, les rayons passent après : derrière une montagne, la profondeur les cache. */
/* ===== L'ORDRE DU VERRE (2026-12-24, contrôle du feuillage fondu) =====
   Le verre passait aux rangs 2, 2,5 et 3, au milieu des effets qui n'écrivent pas la profondeur : le halo de la nitro (rang 2), les traînées (3 à 4), les étincelles. Une montagne de
   verre dessinée APRÈS une flamme placée devant elle multipliait la flamme (l'absorption laisse passer moins d'un dixième) puis ajoutait sa lumière par-dessus. Le verre et le feuillage
   passent maintenant les premiers des transparents (sous le rang 1) : tout ce qui est devant se pose dessus, ce qui est derrière est caché par leur profondeur. Rien de plus à dessiner.
   [absorption, profondeur, lumière, feuillage]. `?sans=jadeordre` = les rangs d'avant. */
const JADE_RO=/[?&]sans=([^&]*,)?jadeordre(,|&|$)/.test(location.search)?[2,2.5,3,3.5]:[.5,.6,.7,.8];
function jadeVRMat(k){if(k==='V'||k==='VM'){const m=new THREE.ShaderMaterial({uniforms:Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),JADE_U,{uBump:JADE_BUMP,uEcart:JADE_VIT_U.uEcart,uCielH:JADE_VIT_U.uCielH,uCielZ:JADE_VIT_U.uCielZ}),defines:k==='V'?{VITRAIL:''}:{VITRAIL:'',JOINT_LUM:''},
    vertexShader:JADE_VR_VS,fragmentShader:JADE_VR_FS,fog:true,extensions:{derivatives:true},side:THREE.FrontSide});m.dispose=function(){};return m;} // (v10) les ÉCAILLES du vitrail : opaques, une passe
  const m=new THREE.ShaderMaterial({uniforms:Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),JADE_U,{uBump:JADE_BUMP,uEcart:JADE_VIT_U.uEcart,uCielH:JADE_VIT_U.uCielH,uCielZ:JADE_VIT_U.uCielZ},k==='O1'?{uB1:JADE_B1U}:{}),defines:k==='O'?{OPAQUE:''}:k==='O1'?{OPAQUE:'',OPAQUE_B1:''}:k==='M'?{PASSE_M:''}:k==='P'?{PREPASS:''}:{},
    vertexShader:JADE_VR_VS,fragmentShader:JADE_VR_FS,fog:true,extensions:{derivatives:true},transparent:k!=='O'&&k!=='O1',depthWrite:k==='P'||k==='O'||k==='O1',colorWrite:k!=='P',side:k==='M'?THREE.DoubleSide:THREE.FrontSide,
    blending:k==='M'?THREE.MultiplyBlending:k==='A'?THREE.AdditiveBlending:THREE.NormalBlending});
  if(k==='A'){m.polygonOffset=true;m.polygonOffsetFactor=-1;m.polygonOffsetUnits=-1;}m.dispose=function(){};return m;}
const JADE_BUMP={value:6};
/* (2026-11-14, optimiseur) LA BANDE 1 OPAQUE DU TÉLÉPHONE (JADE_B1O, jade-3.js) réglée sur le VERRE : x = la face de dos que le verre traverse aussi (l'absorption
   en trois passes multiplie le fond par la face avant ET la face arrière : l'opaque n'en comptait qu'une, d'où le « laiteux »), y = la lumière de la face, z = le fond.
   Mesuré par dbgJadeB1('ecart') (même image, verre puis opaque). */
const JADE_B1U={value:new THREE.Vector4(1,.85,.8,0)}; /* réglé au banc (tél., midi/soir/nuit, 3 vallées, 5 abscisses chacune) : écart absolu moyen au verre 20-35 → 3-8 sur 255, luminance à ±3 % (l'opaque d'avant : +30 à +60 %) */
const JADE_M={vrO:null,vrO1:null,vrOM:null,vr:null,vrM:null,vrX:null,vrXM:null,vrP:null,vrPM:null,col:null,arb:null,arbL:null,arbB:null,vit:null,vitM:null,peau:null,coeur:null};
function jadeMats(){if(!JADE_M.vr){JADE_M.vr=jadeVRMat('A');JADE_M.vrO=jadeVRMat('O');JADE_M.vrO1=jadeVRMat('O1');JADE_M.vrOM=jadeVRMat('O');JADE_M.vrM=jadeVRMat('A');JADE_M.vrX=jadeVRMat('M');JADE_M.vrXM=jadeVRMat('M');JADE_M.vrP=jadeVRMat('P');JADE_M.vrPM=jadeVRMat('P'); // vr : en instances · vrM : un maillage seul (la muraille, l'arche) — un programme chacun
    JADE_M.col=new THREE.ShaderMaterial({uniforms:Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),JADE_U),vertexShader:JADE_COL_VS,fragmentShader:JADE_COL_FS,fog:true});JADE_M.col.dispose=function(){};
    if(FORET.on)JADE_M.arb=new THREE.ShaderMaterial({uniforms:Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),JADE_U,{uTex:{value:FORET.on?foretTex():jadeArbresTex()}}),defines:FORET.on?(FORET.lis?{FORET:'',COEUR:''}:{FORET:''}):{},extensions:{derivatives:FORET.on},vertexShader:JADE_ARB_VS,fragmentShader:JADE_ARB_FS,fog:true,side:THREE.DoubleSide}); /* la forêt repeinte de l'ordinateur (jade-foret.js) */
    else JADE_M.arb=new THREE.ShaderMaterial({uniforms:Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),JADE_U,{uTex:{value:jadeArbresTex()},uPl:{value:new THREE.Vector2(1024*JADE_FEUIL_S,512*JADE_FEUIL_S)},uPin:{value:new THREE.Vector2(JADE_LOD.pin*.84,JADE_LOD.pin)}}),vertexShader:JADE_ARB_VS,fragmentShader:JADE_ARB_FS,fog:true,side:THREE.DoubleSide,defines:JADE_FEUIL===2?{FONDU:'',UNE:''}:JADE_FEUIL?{FONDU:''}:{},extensions:{derivatives:true},transparent:JADE_FEUIL===2});
    JADE_M.arb.dispose=function(){};
    if(FORET.lis){JADE_M.arbL=new THREE.ShaderMaterial({uniforms:JADE_M.arb.uniforms,defines:{FORET:'',LISIERE:''},extensions:{derivatives:true},vertexShader:JADE_ARB_VS,fragmentShader:JADE_ARB_FS,fog:true,side:THREE.DoubleSide,transparent:true,depthWrite:false});JADE_M.arbL.dispose=function(){};} /* (24/12/2026) la LISIÈRE du feuillage : voir jade-foret.js */
    if(JADE_FEUIL===1){JADE_M.arbB=new THREE.ShaderMaterial({uniforms:JADE_M.arb.uniforms,vertexShader:JADE_ARB_VS,fragmentShader:JADE_ARB_FS,fog:true,side:THREE.DoubleSide,defines:{FONDU:'',BORD:''},extensions:{derivatives:true},transparent:true,depthWrite:false});JADE_M.arbB.dispose=function(){};}}
  return JADE_M;}
/* LES GABARITS : bâtis une fois par session — dix montagnes, trois rochers flottants (à la suite : `JADE_NTPL` les sépare), les temples */
/* LES GABARITS TAILLÉS AU MENU (2026-10-14, session OPTIMISATION — passation perf n° 2 : « JOUER ~1,0-1,3 s : 1 280 ms de JavaScript dans le
   fn() du volet »). MESURÉ (profil, PC, palier 0) : le volet du JOUER figeait 641 ms, dont 389 ms pour jadeGabarits — les gabarits de la jade,
   taillés « une fois par session, sous le voile » quel que soit le niveau tiré. Ce sont déjà des générateurs à échéance (voxPilierG, voir LES
   TRANCHES) : au MENU, une fois la chauffe finie (CHAUFFE_R.fait), hors volet et hors lâcher, jadeGabFond en taille quelques ms par image
   (gabFondMs). Un JOUER qui arrive avant la fin les finit d'un trait (jadeGabarits) là où elles en sont : les mêmes gabarits au bit près (le
   hasard de chacune est sa graine, une tranche ne fait que suspendre). `ms` = le travail cumulé. dbgGabarits() : l'état. */
PAL.B.gabFondMs=[5,6,8];
const GAB_FOND={it:null,ms:0,n:0,fini:false,sync:0};
function* jadeGabaritsG(){
  if(JADE_FORMES){if(GABF.it){const it=GABF.it;GABF.it=null;yield* it;}return jadeGeosBase();} /* (2026-11-14, LES FORMES, jade-formes.js) le catalogue se taille gabarit par gabarit : la palette d'une vallée dans jadeBatit (jadeGabPalG), tout le reste au menu (jadeGabFondFormes) — ici, seulement ce que le fond a laissé en cours */
  const p=[];
  for(let k=0;k<JADE_TPL.length;k++){const q=JADE_TPL[k];p.push(yield* voxPilierG(q[0]/VX,Math.round(q[1]/VX),q[2],0x51A0+k*131));}
  for(let v=0;v<3;v++)p.push(yield* voxPilierG((6.5+v*2.2)/VX,Math.round((20+v*7.5)/VX),v%3,0xCA11+v*71)); // les ROCHERS qui flottent (6,5-11 m, 20-35 m)
  if(JADE_V3)for(let k=0;k<JADE_ILE.length;k++){const q=JADE_ILE[k];p.push(yield* voxPilierG(q[0]/VX,Math.max(4,Math.round(q[1]/VX)),q[2],0x11E0+k*97));} /* (2026-11-13, LA DESCENTE ALLÉLUIA) les ÎLES et les MASSIFS (JADE_ILE, à partir de JADE_ILE0) */
  if(performance.now()>JF.lim)yield;
  for(const T9 of p)T9.geo=T9.geo.map(jadeGeoCompacte); /* (2026-11-14) les tampons en entiers (jadeGeoCompacte) : la même image, le tiers de la mémoire — `?sans=jadecompact` */
  return {p:p,pag:jadeTempleGeo(5),pav:jadeTempleGeo(1),arbreQ:new THREE.PlaneGeometry(1,1),ms:0};}
function jadeGabarits(){if(JADE.geos)return JADE.geos;
  const t0=performance.now(),it=GAB_FOND.it||jadeGabaritsG(),l0=JF.lim;GAB_FOND.it=null;GAB_FOND.fini=true;JF.lim=Infinity;
  try{const g=jadeFini(it);GAB_FOND.sync=performance.now()-t0;GAB_FOND.ms+=GAB_FOND.sync;g.ms=Math.round(GAB_FOND.ms);JADE.geos=g;}finally{JF.lim=l0;}
  return JADE.geos;}
function jadeGabFond(){ // une tranche par image, au menu (voir LES GABARITS TAILLÉS AU MENU)
  if(JADE.geos||GAB_FOND.fini||(started&&!gameOver)||!CHAUFFE_R.fait||ecranWipe._on||(typeof GAR!=='undefined'&&GAR.go)||(PREB.W&&PREB.dep&&!PREB.fait))return; // (2026-10-24, passe perf) le départ d'avance d'une autre map passe d'abord : MESURÉ (×4, MOYEN), il ne commençait qu'à ~65 s du chargement, après les gabarits
  if(JADE_FORMES){jadeGabFondFormes();return;} /* (2026-11-14, LES FORMES) le catalogue, un gabarit après l'autre */
  const t=performance.now(),l0=JF.lim;if(!GAB_FOND.it)GAB_FOND.it=jadeGabaritsG();JF.lim=t+PAL.b('gabFondMs',6);chauffeGrace(); // (la qualité auto ne lit pas une tranche comme une faiblesse)
  let r;try{r=GAB_FOND.it.next();}catch(e){GAB_FOND.it=null;GAB_FOND.fini=true;console.warn('gabarits',e);return;}finally{JF.lim=l0;GAB_FOND.ms+=performance.now()-t;GAB_FOND.n++;}
  if(r.done){GAB_FOND.it=null;GAB_FOND.fini=true;r.value.ms=Math.round(GAB_FOND.ms);JADE.geos=r.value;}}
window.dbgGabarits=function(){return {pret:!!JADE.geos,tranches:GAB_FOND.n,msTravail:Math.round(GAB_FOND.ms),msFinSurPlace:Math.round(GAB_FOND.sync),enCours:!!GAB_FOND.it};}; // (banc)
function jadeTplDe(r){let bi=0,bd=1e9;for(let k=0;k<JADE_NTPL;k++){const d=Math.abs(JADE_TPL[k][0]-r);if(d<bd){bd=d;bi=k;}}return bi;}
/* ---- LA MATIÈRE DES TEMPLES (couleur par sommet, lumière du niveau, brume) ---- */
const JADE_COL_VS=['attribute vec3 aCol;attribute vec4 aJ;varying vec3 vW,vN,vC;','#include <fog_pars_vertex>','void main(){',
  '#ifdef USE_INSTANCING','  mat4 mw=modelMatrix*instanceMatrix;','#else','  mat4 mw=modelMatrix;','#endif',
  '  vec4 wp=mw*vec4(position,1.);vW=wp.xyz;vN=normalize(mat3(mw)*normal);vC=aCol;vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;','#include <fog_vertex>','}'].join('\n');
const JADE_COL_FS=['uniform vec3 uSunDir,uSunC,uSky,uGnd,uMist;uniform float uMerY;varying vec3 vW,vN,vC;','#include <fog_pars_fragment>','void main(){',
  '  vec3 N=normalize(vN);float dif=max((dot(N,uSunDir)+.15)/1.15,0.);vec3 col=vC*(mix(uGnd,uSky,N.y*.5+.5)+uSunC*dif);',
  '  float hm=((1.-smoothstep(0.,130.,vW.y-uMerY))*.38);col=mix(col,uMist,hm);gl_FragColor=vec4(col,1.);','#include <fog_fragment>','}'].join('\n');
/* ---- LA FORÊT PEINTE : une planche de 8 dessins (4 × 2) — cinq pins du Huangshan (tronc tordu, plateaux d'aiguilles en nuages), trois
   touffes de feuillus. Chaque dessin : des centaines de touches (ombre dessous, lumière dessus), un alpha franc. ---- */
/* ===== LE FEUILLAGE FONDU (2026-12-24, Sacha : « les montagnes chinoises sont très mal définies, elles clignotent ») =====
   MESURÉ (outils/banc-jade/clignote.cjs, la caméra avance de 0,4 m par image) : 28 pixels sur mille clignotaient à chaque image, et la carte thermique était rouge sur les LIANES et
   les PINS : un dessin de 256 px découpé net (`if(t.a<.45)discard`), sans bord adouci. Au loin un brin fait moins d'un pixel : il passait le seuil une image, pas la suivante.
   Deux passes : le CŒUR (couverture ≥ .96), opaque, écrit la profondeur comme avant ; le BORD, fondu à sa vraie couverture, dessiné après le verre (renderOrder 3.5) sans écrire la
   profondeur — un bord posé devant une montagne laisse donc voir la montagne. La couverture vient de la taille du pixel sur la planche (uPl) : près, un bord d'un pixel ; loin, l'alpha
   moyen du mip. La planche est prémultipliée (plus de liseré noir), deux fois plus fine, avec de vraies petites feuilles. Les arbres s'éteignent en fondu avant leur limite (JADE_LOD.pin)
   au lieu de disparaître par quartiers. Un appel de dessin de plus pour les arbres, un pour les cristaux. `?feuil=0` : avant · `?feuil=1` : l'essayer sur téléphone (ALLEGE garde l'ancien). */
/* (25/12/2026, Jade au réglage MAXIMUM : « très mal définies, elles clignotent ») UNE SEULE FORÊT. Deux feuillages refaits le même jour (celui-ci au Mac, jade-foret.js sur l'ordinateur) se sont
   retrouvés allumés ENSEMBLE au réglage maximum : la passe du BORD d'ici lisait la planche de l'autre avec son vieux découpage (4 × 2 cases au lieu de 4 × 3). De gros paquets vert fluo et des
   cristaux posés à la place des lianes, par-dessus tout, sans profondeur : le lissage temporel les déplaçait comme le ciel et ils clignotaient. Un PC allégé ne la dessinait pas.
   Quand la forêt de l'ordinateur est là, elle est seule. `?sans=jadeseule` = l'avant. */
const JADE_FEUIL=(function(){const u=location.search,m=/[?&]feuil=([012])\b/.exec(u);if(FORET.on&&!/[?&]sans=([^&]*,)?jadeseule(,|&|$)/.test(u))return 0;return m?+m[1]:/[?&]sans=([^&]*,)?jadefeuil(,|&|$)/.test(u)?0:ALLEGE?0:1;})(),JADE_FEUIL_S=JADE_FEUIL&&!ALLEGE?2:1,JADE_FEUIL_T={ms:0};
function jadeArbresTex(){const t9f=performance.now(),W=256,cv=document.createElement('canvas');cv.width=W*4*JADE_FEUIL_S;cv.height=W*2*JADE_FEUIL_S;const c=cv.getContext('2d'),rg=mulberry32(0xA7B3),rf=mulberry32(0xFE11);c.scale(JADE_FEUIL_S,JADE_FEUIL_S);
  let sorte=0; /* 0 aiguilles · 1 feuilles · 2 lianes */
  const touche=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();
    if(JADE_FEUIL_S<2){c.arc(x,y,r,0,6.2832);c.fill();return;}
    /* une boule devient un petit bouquet : un cœur plus petit, puis des feuilles (ou des aiguilles) chacune à sa nuance — `rf` est un hasard à part, le dessin d'avant ne bouge pas */
    c.arc(x,y,r*(sorte===0?.62:.72),0,6.2832);c.fill();const q=/(\d+),(\d+),(\d+)/.exec(col),n=sorte===0?6:4;
    for(let k=0;k<n;k++){const a=sorte===0?-1.5708+(rf()-.5)*2.7:sorte===2?1.5708+(rf()-.5)*2.4:rf()*6.2832,L=r*(sorte===0?.95+rf()*.5:.62+rf()*.34),e=.74+rf()*.62,px=x+Math.cos(a)*r*.62,py=y+Math.sin(a)*r*.62;
      c.fillStyle='rgb('+Math.min(255,Math.round(q[1]*e))+','+Math.min(255,Math.round(q[2]*e))+','+Math.min(255,Math.round(q[3]*e))+')';c.beginPath();c.ellipse(px,py,L,L*(sorte===0?.17:.42),a,0,6.2832);c.fill();}};
  const vert=(l,k)=>{const a=[[18,34,18],[27,48,25],[40,66,32],[56,84,40],[74,100,48]][Math.min(4,Math.max(0,l))];const v=k||1;return 'rgb('+Math.round(a[0]*v)+','+Math.round(a[1]*v)+','+Math.round(a[2]*v)+')';};
  for(let n=0;n<8;n++){sorte=n>=6?2:n<4?0:1;const ox=(n%4)*W,oy=Math.floor(n/4)*W;c.save();c.translate(ox,oy);c.beginPath();c.rect(0,0,W,W);c.clip();
    if(n>=6){ // LA LIANE (peinte « à l'envers » : posée la tête en bas, elle pend sous la montagne)
      for(let k=0;k<14;k++){let x=20+rg()*(W-40),y=W;const L=90+rg()*150,dx=(rg()-.5)*.5;c.strokeStyle=vert(1,.7);c.lineWidth=1.6;c.beginPath();c.moveTo(x,y);
        for(let q=0;q<L;q+=6){x+=dx*3+(rg()-.5)*2;y-=6;c.lineTo(x,y);}c.stroke();
        for(let q=0;q<L;q+=3){const yy=W-q,xx=x-(L-q)*dx*.5;touche(xx+(rg()-.5)*10,yy,1.5+rg()*2.8*(1-q/L*.6),vert(q<L*.3?2:1,.75+rg()*.4));}}
    }else if(n<4){ // LE PIN : un tronc qui se tord, des branches presque horizontales, des plateaux d'aiguilles
      let x=W/2+(rg()-.5)*20,y=W-2;const pts=[[x,y]],dx=(rg()-.5)*2.2;
      for(let k=0;k<9;k++){x+=dx*6+(rg()-.5)*10;y-=24+rg()*5;pts.push([x,y]);}
      c.strokeStyle='#2b2018';c.lineCap='round';for(let k=0;k<pts.length-1;k++){c.lineWidth=9-k*.8;c.beginPath();c.moveTo(pts[k][0],pts[k][1]);c.lineTo(pts[k+1][0],pts[k+1][1]);c.stroke();}
      const np=3+((rg()*3)|0);
      for(let k=0;k<np;k++){const b=pts[Math.min(pts.length-1,3+Math.round(k*(pts.length-4)/np))],sg=rg()<.5?-1:1,L=30+rg()*60*(k===0?1.4:1),cx=b[0]+sg*L*.6,cy=b[1]-6-rg()*8;
        c.lineWidth=4;c.beginPath();c.moveTo(b[0],b[1]);c.quadraticCurveTo((b[0]+cx)/2,b[1]+4,cx,cy+4);c.stroke();
        const rx=26+rg()*(k===0?54:36),ry=9+rg()*9;
        for(let q=0;q<170;q++){const a=rg()*6.2832,rr=Math.sqrt(rg()),tx=cx+Math.cos(a)*rx*rr,ty=cy+Math.sin(a)*ry*rr;const hi=(cy-ty)/ry;
          touche(tx,ty+3,2.6+rg()*3.2,vert(hi>.25?3:hi>-.3?2:1,.8+rg()*.35));}
        for(let q=0;q<40;q++){const a=rg()*3.1416+3.1416,rr=Math.sqrt(rg()),tx=cx+Math.cos(a)*rx*rr*.9,ty=cy+Math.sin(a)*ry*rr*.8;touche(tx,ty,1.8+rg()*2,vert(4,.85+rg()*.3));}}
      // la couronne : un dernier plateau au sommet
      const t=pts[pts.length-1];for(let q=0;q<120;q++){const a=rg()*6.2832,rr=Math.sqrt(rg()),tx=t[0]+Math.cos(a)*30*rr,ty=t[1]+Math.sin(a)*14*rr;touche(tx,ty,2.4+rg()*3,vert((t[1]-ty)/14>.2?3:2,.8+rg()*.35));}
    }else{ // LA TOUFFE : un nuage de feuillage, l'ombre dessous, le soleil dessus
      const cx=W/2,cy=W*.62;for(let q=0;q<900;q++){const a=rg()*6.2832,rr=Math.sqrt(rg()),tx=cx+Math.cos(a)*100*rr,ty=cy+Math.sin(a)*82*rr*(Math.sin(a)>0?.85:1.1);if(ty>W-4)continue;
        const hi=(cy-ty)/82;touche(tx,ty,3+rg()*4.5,vert(hi>.35?4:hi>0?3:hi>-.4?2:1,.75+rg()*.4));}}
    if(n===5||n===7){c.clearRect(0,0,W,W);jadeCristalPeint(c,W,n===7?1:0);} // (2026-10-21, embellie) les cases 5 et 7 (la 2e touffe, la 2e liane : mêmes dessins que 4 et 6, le sommet les y renvoie) portent les CRISTAUX DE JADE — le pinceau d'avant a tiré ses nombres comme avant : les autres cases n'ont pas bougé
    c.restore();}
  const t=new THREE.CanvasTexture(cv);if(JADE_FEUIL)t.premultiplyAlpha=true;JADE_FEUIL_T.ms=Math.round(performance.now()-t9f);t.anisotropy=Math.min(PAL.imgOn('i')?4:8,renderer.capabilities.getMaxAnisotropy());t.minFilter=THREE.LinearMipmapLinearFilter;return texLibere(t);} // (2026-10-14, passe perf mobile) la planche 1024 × 512, peinte une fois : 2 Mo rendus après l'envoi (paliers 0-1)
const JADE_ARB_VS=['attribute vec4 aJ;uniform float uTime;varying vec2 vUv,vL;varying vec3 vW;varying float vCr;','#include <fog_pars_vertex>',
  'void main(){vec3 c=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;',
  '  vec3 R=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0])+vec3(1e-4,0.,0.)),U=normalize(vec3(0.,1.,0.)+vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1])*.35);', // face à la caméra (un peu penché vers elle d en haut)
  '  float k=aJ.z,cr=step(7.5,k);k=cr>.5?(k<8.5?5.:7.):(abs(k-5.)<.5?4.:(abs(k-7.)<.5?6.:k));vCr=cr;', // (embellie) cases 8-9 = les cristaux (dessinés dans 5 et 7) ; 5 et 7 pour les arbres = 4 et 6
  '  float y=position.y+.5,sw=sin(uTime*.8+aJ.w*40.)*y*y*.04*aJ.y*(1.-cr);',
  '  vec3 wp=c+R*(position.x*aJ.x+sw)+U*y*aJ.y;vW=wp;',
  '#ifdef FORET', /* (24/12/2026) la planche neuve (4 × 3 cases) : deux dessins de touffe et de liane, un exemplaire sur deux en miroir — tirés du hasard de l'instance (aJ.w) */
  '  float v9=step(.5,fract(aJ.w*7.13)),mi=cr>.5||fract(aJ.w*13.7)<.5?1.:-1.;vec2 o9=vec2(k*.25,0.),s9=vec2(.25,1./3.);',
  '  if(cr>.5)o9=vec2(k<5.5?.5:.75,2./3.);else if(k>5.5){o9=vec2(v9*.25,1./3.);s9.y=2./3.;}else if(k>3.5)o9=vec2(.5+v9*.25,1./3.);',
  '  vUv=o9+mix(vec2(.006,.004),vec2(.994,.998),vec2(position.x*mi+.5,1.-y))*s9;vUv.y=1.-vUv.y;vL=vec2(y,aJ.w);',
  '#else',
  '  vUv=(vec2(mod(k,4.),floor(k/4.))+vec2(position.x+.5,1.-y))*vec2(.25,.5);vUv.y=1.-vUv.y;vL=vec2(y,aJ.w);',
  '#endif',
  '  vec4 mvPosition=viewMatrix*vec4(wp,1.);gl_Position=projectionMatrix*mvPosition;','#include <fog_vertex>','}'].join('\n');
const JADE_ARB_FS=FORET.on?['uniform sampler2D uTex;uniform vec3 uSunC,uSky,uGnd,uMist,uSunDir;uniform float uMerY,uTime;varying vec2 vUv,vL;varying vec3 vW;varying float vCr;','#include <fog_pars_fragment>',JADE_AIR_GLSL,JADE_BRUME_GLSL,
  'void main(){vec4 t=texture2D(uTex,vUv);',
  '#ifdef FORET', /* (24/12/2026) LA COUVERTURE du pixel : de près le bord de la feuille est resserré sur un pixel, de loin l'alpha des mips EST la couverture ; cœur opaque au-delà de .8, lisière fondue en deçà */
  '  vec2 dx9=dFdx(vUv)*vec2('+(FORET.W*4)+'.,'+(FORET.W*3)+'.),dy9=dFdy(vUv)*vec2('+(FORET.W*4)+'.,'+(FORET.W*3)+'.);float ro9=sqrt(max(dot(dx9,dx9),dot(dy9,dy9))),a9=clamp((t.a-.5)/clamp(ro9,.2,1.)+.5,0.,1.);',
  '  a9=clamp(a9*(1.+.3*smoothstep(1.,5.,ro9)),0.,1.);t.rgb/=max(t.a,.02);',
  '#ifdef LISIERE','  if(a9<.02||a9>=.8||vW.y<uMerY+1.)discard;',
  '#elif defined(COEUR)','  if(a9<.8||vW.y<uMerY+1.)discard;',
  '#else','  if(a9<.5||vW.y<uMerY+1.)discard;','#endif',
  '#else',
  '  if(t.a<.45||vW.y<uMerY+1.)discard;',
  '#endif',
  '  if(vCr>.5){float fd9=1.-smoothstep(900.,1250.,length(vW-cameraPosition));if(fd9<1.&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>fd9)discard;}', // (2026-11-05) les cristaux apparaissent en fondu tramé (voir la pose, jade-3.js)
  '#ifdef FORET', /* (24/12/2026) moins fluo ; chaque plante sa nuance, du vert bleuté au vert doré */
  '  t.rgb=mix(mix(t.rgb,vec3(dot(t.rgb,vec3(.3,.59,.11))),.24)*mix(vec3(.84,.92,.98),vec3(1.12,1.,.80),vL.y),t.rgb,vCr);',
  '#endif',
  '  vec3 col=mix(t.rgb,vec3(dot(t.rgb,vec3(.3,.59,.11))),.15)*(.8+.25*vL.y)*(mix(uGnd,uSky,.35+.5*vL.x)*.9+uSunC*(.35+.4*vL.x));',
  '  col+=t.rgb*vCr*(.20+.60*(1.-smoothstep(.35,1.1,dot(uSunC,vec3(.333)))))*(.82+.18*sin(uTime*1.7+vL.y*50.));'+(JADE_AIR?'col+=t.rgb*vec3(.20,.29,.38)*(.4+.6*vL.y)*(1.-smoothstep(.35,1.1,dot(uSunC,vec3(.333))));':''), // (embellie) les CRISTAUX luisent (un peu le jour, franchement la nuit) et scintillent chacun à son rythme
  '  float hm=((1.-smoothstep(0.,130.,vW.y-uMerY))*.38);col=mix(col,uMist,hm);gl_FragColor=vec4(col,1.);',JADE_AIR?'#ifdef USE_FOG\n  gl_FragColor.rgb=mix(gl_FragColor.rgb,jAirN(normalize(vW-cameraPosition)),smoothstep(fogNear,fogFar,fogDepth));\n#endif':'#include <fog_fragment>',
  '#ifdef LISIERE','  gl_FragColor.a=a9;','#endif','}'].join('\n')
 :['uniform sampler2D uTex;uniform vec2 uPl,uPin;uniform vec3 uSunC,uSky,uGnd,uMist,uSunDir;uniform float uMerY,uTime;varying vec2 vUv,vL;varying vec3 vW;varying float vCr;','#include <fog_pars_fragment>',
  'void main(){vec4 t=texture2D(uTex,vUv);float al=1.;',
  '#ifdef FONDU',                                                                    // (2026-12-24, LE FEUILLAGE FONDU) la couverture du pixel, puis la passe garde sa part
  '  {float px=.5*dot(fwidth(vUv),uPl),dn=clamp(px*.9,.12,1.),d9=length(vW-cameraPosition);al=clamp((t.a-.5)/dn+.5,0.,1.)*(vCr>.5?1.-smoothstep(900.,1250.,d9):1.-smoothstep(uPin.x,uPin.y,d9));}',
  '  if(vW.y<uMerY+1.)discard;',
  '  #ifdef UNE','  if(al<.03)discard;','  #elif defined(BORD)','  if(al<.012||al>=.96)discard;','  #else','  if(al<.96)discard;al=1.;','  #endif',
  '  t.rgb/=max(t.a,.04);',
  '#else',
  '  if(t.a<.45||vW.y<uMerY+1.)discard;',
  '  if(vCr>.5){float fd9=1.-smoothstep(900.,1250.,length(vW-cameraPosition));if(fd9<1.&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>fd9)discard;}', // (2026-11-05) les cristaux apparaissent en fondu tramé (voir la pose, jade-3.js)
  '#endif',
  '  vec3 col=mix(t.rgb,vec3(dot(t.rgb,vec3(.3,.59,.11))),.15)*(.8+.25*vL.y)*(mix(uGnd,uSky,.35+.5*vL.x)*.9+uSunC*(.35+.4*vL.x));',
  '  col+=t.rgb*vCr*(.20+.60*(1.-smoothstep(.35,1.1,dot(uSunC,vec3(.333)))))*(.82+.18*sin(uTime*1.7+vL.y*50.));', // (embellie) les CRISTAUX luisent (un peu le jour, franchement la nuit) et scintillent chacun à son rythme
  '  float hm=((1.-smoothstep(0.,130.,vW.y-uMerY))*.38);col=mix(col,uMist,hm);gl_FragColor=vec4(col,al);','#include <fog_fragment>','}'].join('\n');
/* ---- LES TEMPLES : la PAGODE (octogonale, cinq étages, avant-toits relevés) et le PAVILLON (un toit, huit colonnes) ---- */
function jadeTempleGeo(etages){const P=[],C=[],add=(g,col)=>{const h=g.index?g.toNonIndexed():g,a=h.attributes.position.array;for(let i=0;i<a.length;i++)P.push(a[i]);for(let i=0;i<a.length/3;i++)C.push(col[0],col[1],col[2]);};
  const bois=[.32,.12,.08],mur=[.70,.66,.58],tuile=[.17,.19,.19],pierre=[.55,.53,.49],or=[.86,.66,.30];
  const lathe=(prof,col)=>add(new THREE.LatheGeometry(prof.map(function(q){return new THREE.Vector2(q[0],q[1]);}),8),col);
  lathe([[0,0],[7.5,0],[7.5,1.6],[0,1.6]],pierre);
  let y=1.6,r=5;
  for(let k=0;k<etages;k++){const h=k===0?6:4.2;
    lathe([[0,y],[r,y],[r,y+h],[0,y+h]],k%2?bois:mur);
    const e=r*1.55,ys=y+h;lathe([[0,ys+2.4],[r*.62,ys+2.2],[r*1.05,ys+1.3],[e*.92,ys+.35],[e,ys+.75],[e*.98,ys+.55],[r*.5,ys-.3],[0,ys-.3]],tuile); // l'avant-toit RELEVÉ
    y=ys+1.6;r*=.84;}
  lathe([[0,y],[.45,y],[.25,y+5],[0,y+6.2]],or);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aCol',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();g.computeBoundingSphere();return g;}
/* LES CASCADES : un ruban qui fait face à la caméra (autour de la verticale), qui s'écarte un peu de la paroi en tombant ; l'eau défile
   (des filets blancs qui coulent), s'élargit et se défait en brume vers le bas. Toutes dans UN maillage. */
const JADE_CHUTE_M=(function(){const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:true,side:THREE.DoubleSide,
  uniforms:Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),{uTime:JADE_U.uTime,uMist:JADE_U.uMist,uSunC:JADE_U.uSunC}),
  vertexShader:['attribute vec3 aTop;attribute vec4 aW;attribute vec2 aO;varying vec2 vP;varying vec4 vWw;','#include <fog_pars_vertex>',
    'void main(){float t=position.x,sd=position.y;vec3 out3=vec3(aO.x,0.,aO.y);',
    '  vec3 c=aTop+out3*(aW.x*.4+t*t*aW.y*.07)-vec3(0.,1.,0.)*t*aW.y;',
    '  vec3 tc=cameraPosition-c;tc.y=0.;vec3 R=normalize(vec3(tc.z,0.,-tc.x)+vec3(1e-4,0.,0.));',
    '  vec3 wp=c+R*sd*aW.x*(.5+t*1.4);vP=vec2(t,sd);vWw=aW;',
    '  vec4 mvPosition=viewMatrix*vec4(wp,1.);gl_Position=projectionMatrix*mvPosition;','#include <fog_vertex>','}'].join('\n'),
  fragmentShader:['uniform float uTime;uniform vec3 uMist,uSunC;varying vec2 vP;varying vec4 vWw;','#include <fog_pars_fragment>',
    'float ch(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'float cn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ch(i),ch(i+vec2(1,0)),f.x),mix(ch(i+vec2(0,1)),ch(i+vec2(1,1)),f.x),f.y);}',
    'void main(){float t=vP.x,x=vP.y;',
    '  float L=vWw.y,fl=cn(vec2(x*7.+vWw.z*13.,t*L*.035-uTime*1.6))*.6+cn(vec2(x*17.,t*L*.08-uTime*2.7))*.4;', // les filets qui coulent
    '  float e=1.-smoothstep(.25,.5,abs(x));float a=e*(.35+.65*fl)*smoothstep(0.,.04,t)*(1.-smoothstep(.45,1.,t));',
    '  a*=mix(.95,.55,t);vec3 col=mix(vec3(.93,.96,.98),uMist,t*.7)+uSunC*.04;',
    '  gl_FragColor=vec4(col,a*.9);','#include <fog_fragment>','}'].join('\n')});m.dispose=function(){};return m;})();
function jadeChutes(L9){ // L9 : [x, y, z, ox, oz, largeur, longueur, graine]
  const n=L9.length,S=24,P=[],T9=[],W=[],O=[],I=[];
  for(let k=0;k<n;k++){const q=L9[k],b=P.length/3;for(let i=0;i<=S;i++)for(const sd of [-.5,.5]){P.push(i/S,sd,0);T9.push(q[0],q[1],q[2]);O.push(q[3],q[4]);W.push(q[5],q[6],q[7],0);}
    for(let i=0;i<S;i++){const a=b+i*2;I.push(a,a+1,a+2,a+1,a+3,a+2);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aTop',new THREE.Float32BufferAttribute(T9,3));
  g.setAttribute('aO',new THREE.Float32BufferAttribute(O,2));g.setAttribute('aW',new THREE.Float32BufferAttribute(W,4));g.setIndex(I);
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e7);return g;}
/* LA BRUME QUI FLOTTE : des nappes en billboard (face caméra), un bruit doux dans le shader, un dessus éclairé, un ventre lavande ;
   elles s'effacent près de l'objectif (pas de voile plein écran quand on les traverse) et au loin dans la brume de three. */
const JADE_BRUME_M=(function(){const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:true,
  uniforms:Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),{uTime:JADE_U.uTime,uSunC:JADE_U.uSunC,uMist:JADE_U.uMist,uSky:JADE_U.uSky,uOp:{value:1}}),
  vertexShader:['attribute vec4 aB;varying vec2 vU;varying vec4 vB;varying float vNear;','#include <fog_pars_vertex>',
    'void main(){vec3 c=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;',
    '  vec3 R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),U=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);',
    '  vec3 wp=c+R*position.x*aB.x+U*position.y*aB.y;vU=position.xy;vB=aB;',
    '  vec4 mvPosition=viewMatrix*vec4(wp,1.);vNear=-mvPosition.z;gl_Position=projectionMatrix*mvPosition;','#include <fog_vertex>','}'].join('\n'),
  fragmentShader:['uniform float uTime,uOp;uniform vec3 uSunC,uMist,uSky;varying vec2 vU;varying vec4 vB;varying float vNear;','#include <fog_pars_fragment>',
    'float bh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}',
    'float bn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(bh(i),bh(i+vec2(1,0)),f.x),mix(bh(i+vec2(0,1)),bh(i+vec2(1,1)),f.x),f.y);}',
    'void main(){vec2 q=vU*2.;float r=length(q*vec2(1.,1.15));',
    '  vec2 p=vU*vec2(3.2,2.)+vB.z*17.+vec2(uTime*.02,0.);float n=bn(p)*.55+bn(p*2.1+3.)*.3+bn(p*4.3-5.)*.15;',
    '  float a=smoothstep(1.,.15,r+(n-.5)*.9)*vB.w*uOp;a*=smoothstep(25.,140.,vNear);if(a<.004)discard;',
    '  vec3 col=mix(uMist*vec3(.86,.88,.95),uMist*1.06+uSunC*.05,smoothstep(-.6,.5,vU.y+n*.4-.2));',
    '  gl_FragColor=vec4(col,a);','#include <fog_fragment>','}'].join('\n')});
  m.dispose=function(){};return m;})();
/* ---- LA CONSTRUCTION ---- */
/* (2026-11-14, optimiseur, 2e passe) LE DÉTAIL PROCHE PLUS LOIN, sur l'ordinateur : les familles regroupées (jade-3.js) ont rendu des appels de dessin et laissé
   ~1,7 M triangles sous origin/main — réinvestis ici : les cubes de 1,75 m en verre jusqu'à 280 m au lieu de 220 (le saut de cubes recule, dans plus de brume).
   Le téléphone (ALLEGE) garde 220 m. `?jader0=220` : la limite d'avant. */
const JADE_R0=(function(){const m=typeof location!=='undefined'&&/[?&]jader0=(\d+)/.exec(location.search);return m?+m[1]:ALLEGE?220:280;})();
const JADE_LOD=(function(){const k=TEL_NATIF?.8:1;return {r0:JADE_R0*k,r1:750*k,pin:900*k,pav:1300*k,d1:1500*k};})(); // les distances (m) : cubes de 1,75 → 3,5 → 7 m, arbres, temples, cubes de 14 m
/* (2026-10-14, passe perf mobile) LE VERRE EN TROIS PASSES, PAR PALIER — MESURÉ (iPhone 7 émulé) : la bande 220-750 m (cubes de 3,5 m) passe
   TROIS fois par la puce (absorption, profondeur, lumière : 3 × 48 000 triangles). Les trois passes sont solidaires (la lumière est ADDITIVE
   et n'écrit pas la profondeur : seule, elle ferait une lueur sans corps) — on n'en cache donc aucune ; on rapproche la frontière où la
   montagne passe au verre « deviné » en UNE passe opaque (cubes de 7 m, le mécanisme de la v17). Palier 2 : 750 m, comme avant. */
PAL.B.jadeVerreR1=[400,600,750];JADE_LOD.r1=PAL.b('jadeVerreR1',750)*(TEL_NATIF?.8:1);
function jadeBande(d){const L9=JADE_LOD;return d<L9.r0?0:d<L9.r1?1:d<L9.pin?2:d<L9.pav?3:d<L9.d1?4:5;}
function jadeMatPilier(q,k){ // la matrice d'une montagne (gabarit q[5], quart de tour q[6]) à son niveau de détail k (0 à 3)
  const T9=JADE.geos.p[q[5]],e=1<<(k|0),sc=q.sc||1; /* sc (2026-11-14, optimiseur) : l'échelle d'une île jumelle (jadeFormeChoix().echelle) — absente partout ailleurs : la même matrice au bit près */
  if(q.inv)return new THREE.Matrix4().makeTranslation(q[0],q[4],q[1]).multiply(new THREE.Matrix4().makeRotationX(Math.PI)).multiply(new THREE.Matrix4().makeRotationY(q[6]*Math.PI/2)).multiply(new THREE.Matrix4().makeScale(VX*e*sc,VX*e*sc,VX*e*sc)).multiply(new THREE.Matrix4().makeTranslation(-T9.M/e,0,-T9.M/e)); /* (2026-11-12, L'ENDROIT ET L'ENVERS) la montagne RENVERSÉE (q.inv) : un demi-tour autour de x — sa pointe en q[4], sa couronne en q[3], la tête en bas (une rotation, pas un miroir : les faces gardent leur sens) */
  return new THREE.Matrix4().makeTranslation(q[0],q[3],q[1]).multiply(new THREE.Matrix4().makeRotationY(q[6]*Math.PI/2)).multiply(new THREE.Matrix4().makeScale(VX*e*sc,VX*e*sc,VX*e*sc)).multiply(new THREE.Matrix4().makeTranslation(-T9.M/e,0,-T9.M/e));}
function jadeVueGeo(g){const c=new THREE.BufferGeometry();for(const k in g.attributes)if(k!=='aJ')c.setAttribute(k,g.attributes[k]);if(g.index)c.setIndex(g.index);c.boundingSphere=g.boundingSphere;return c;} // une géométrie qui PARTAGE les tampons d'un gabarit (son aJ à elle)
function jadeQuart(r,ox,oz){const c=Math.round(Math.cos(r*Math.PI/2)),s=Math.round(Math.sin(r*Math.PI/2));return [ox*c+oz*s,-ox*s+oz*c];} // un vecteur du gabarit tourné comme l'instance
/* (2026-10-13, passe perf « le JOUER qui gèle ») LA CARTE GARDÉE. MESURÉ : la graine du niveau est FIXE (NIV_JADE.graine) et pourtant la
   carte était jetée puis rebâtie à l'identique à chaque JOUER — et DEUX fois à partir du 2e (rebuildMenuScene sous le volet, puis resetGame
   au lâcher : deux newTrack). Désormais la carte qu'on quitte n'est plus jetée : elle est RANGÉE hors de la scène (JADE_GARDE, une seule), et
   le prochain buildJade de la MÊME vallée (même graine, même ruban au bit près : `jadeCle`) la reprend telle quelle en quelques ms
   (jadeReprend : l'effondrement défait comme au redémarrage du niveau, les familles et les cubes fins à retrier, monuments et pièces du bord
   comme neufs). Une autre vallée (la balade, ?graine=) jette l'ancienne ; une course sur un autre niveau (portail, carrière, CRYPTOCITY)
   aussi : hors du menu, jamais deux cartes. Rangée, elle rend à la carte graphique ce qu'elle seule y tenait (jadeRendGPU : la même mémoire
   GPU au menu qu'avant ; three renvoie ses tableaux au prochain rendu). Le menu garde SON ciel : la carte rangée n'est plus dans la scène. */
const JADE_GARDE={m:null,reprises:0,ms:0};
const JADE_CH=['root','fam','col','porte','pont','brume','monu','merY','eauY','quart','n9','nuages','nuTri','eauPil','eauT','depart','n','msPorte','msPont','tPorte','cle','dz','deco','audit','cascR','av'],
  FIN_CH=['fam','cap','vit','stamp','was','gen','mats','dans'],NUVOX_CH=['L','ims','S','sig'],JCH_CH=['L','fixe','splash','sp']; // TOUT ce qu'une carte écrit hors d'elle-même (voir jadeBatit)
function jadeEtatLit(){const m={J:{},F:{},N:{},C:{}};for(const k of JADE_CH)m.J[k]=JADE[k];for(const k of FIN_CH)m.F[k]=FIN[k];for(const k of NUVOX_CH)m.N[k]=NUVOX[k];for(const k of JCH_CH)m.C[k]=JCH[k];return m;}
function jadeEtatEcrit(m){for(const k of JADE_CH)JADE[k]=m.J[k];for(const k of FIN_CH)FIN[k]=m.F[k];for(const k of NUVOX_CH)NUVOX[k]=m.N[k];for(const k of JCH_CH)JCH[k]=m.C[k];}
function jadeEtatVide(){ // plus de carte en place (les valeurs que buildJade posait avant de bâtir)
  NUVOX.L=null;NUVOX.ims=[];JADE.fam=[];FIN.fam=[];FIN.near.length=0;FIN.sig=0;FIN.mats=new Map();FIN.dans=new Set();JADE.col=null;JADE.porte=null;JADE.pont=null;JADE.brume=null;JADE.sig=0;JADE.root=null;JADE.monu=[];JADE.cle=null;JADE.quart=null;JADE.dz=null;JADE.deco=null;JADE.av=null;JCH.L=[];JCH.splash=null;JCH.sp=[];}
function* jadeJetteG(m){ /* (2026-11-17, lot portv) jadeJette en tranches (au passage étalé, la jade qu'on quitte est libérée APRÈS, quelques ms par image : pveApres) — les mêmes libérations */
  for(const o of m.J.monu||[])if(o.loIt){try{o.loIt.return();}catch(e){}o.loIt=null;}
  let n9=0;for(const F of m.J.fam.concat(m.F.fam.filter(Boolean))){F.im.dispose();if(F.imL)F.imL.dispose();if(F.im2&&F.im2!==F.im){F.im2.dispose();F.im3.dispose();}const g9=F.im.geometry;for(const k in g9.attributes)if(k!=='aJ')g9.deleteAttribute(k);g9.setIndex(null);g9.dispose();if((++n9&3)===0)yield;}
  if(m.J.root){const L9=[];m.J.root.traverse(function(o){L9.push(o);});n9=0;
    for(const o of L9){if(o.userData.jeter&&o.geometry)o.geometry.dispose();
      else if(o.userData.vue&&o.geometry){const g9=o.geometry;for(const k in g9.attributes)if(k!=='aJ')g9.deleteAttribute(k);g9.setIndex(null);g9.dispose();}
      if(o.isInstancedMesh)o.dispose();if((++n9&31)===0)yield;}}}
function jadeJette(m){ // libère une carte : ses familles (tampons d'instances, sans toucher aux gabarits partagés), ses maillages à elle, les tampons de ses instances
  for(const o of m.J.monu||[])if(o.loIt){try{o.loIt.return();}catch(e){}o.loIt=null;} // (2026-10-14, passe perf mobile) le monument de loin en cours : la file fermée (VOXM rendu), rien n'est ajouté à la carte jetée
  for(const F of m.J.fam.concat(m.F.fam.filter(Boolean))){F.im.dispose();if(F.imL)F.imL.dispose();if(F.im2&&F.im2!==F.im){F.im2.dispose();F.im3.dispose();}const g9=F.im.geometry;for(const k in g9.attributes)if(k!=='aJ')g9.deleteAttribute(k);g9.setIndex(null);g9.dispose();}
  if(m.J.root)m.J.root.traverse(function(o){if(o.userData.jeter&&o.geometry)o.geometry.dispose();
    else if(o.userData.vue&&o.geometry){const g9=o.geometry;for(const k in g9.attributes)if(k!=='aJ')g9.deleteAttribute(k);g9.setIndex(null);g9.dispose();} /* (2026-11-17) une vue sur un gabarit (les pierres des verbes) : son aJ seul, comme les familles */
    if(o.isInstancedMesh)o.dispose();});}
function jadeRendGPU(m){m.J.root.traverse(function(o){if(o.userData.jeter&&o.geometry)o.geometry.dispose();if(o.isInstancedMesh)o.dispose();});} // (ses tableaux restent : three les renverra)
function jadeRange(){ // la carte en place quitte la scène, rangée telle quelle — l'ancienne carte rangée est libérée
  const m=jadeEtatLit();if(JADE.root.parent)JADE.root.parent.remove(JADE.root);
  if(JADE_GARDE.m){jadeJette(JADE_GARDE.m);JADE_GARDE.m=null;}
  if(m.J.cle){jadeRendGPU(m);JADE_GARDE.m=m;}else jadeJette(m);} // (une carte bâtie à moitié — une exception en route — n'est pas gardée)
function jadeOublie(){if(JADE_GARDE.m){jadeJette(JADE_GARDE.m);JADE_GARDE.m=null;}}
function jadeCle(seed){ // l'identité d'une vallée : la graine et le ruban tel que buildTrack l'a posé (au bit près), la largeur, les réglages qui changent la carte
  const f=new Float64Array(1),u=new Uint32Array(f.buffer);let h=0x811c9dc5;const mx=x=>{f[0]=x;h=Math.imul(h^u[0],16777619);h=Math.imul(h^u[1],16777619);};
  mx(seed);mx(NP);mx(L);mx(ROAD_HALF);mx(VX);mx(VXG);mx(FIN.on?1:0);mx(0);mx(JADE_NUVOX?1:0);mx(TEL_NATIF?1:0);
  if(JADE_PBT){const F9=new Float64Array(12),U9=new Uint32Array(F9.buffer); /* (lot JADEPREBATI) les douze nombres d'un point posés d'un coup, puis leurs 24 mots dans le même ordre que mx (mot bas, mot haut) : la même empreinte, sans un appel par nombre (froid, ×1,6 plus vite) */
    for(let i=0;i<NP;i++){const p=pts[i],t=T[i],b=B[i],n=Nn[i];F9[0]=p.x;F9[1]=p.y;F9[2]=p.z;F9[3]=t.x;F9[4]=t.y;F9[5]=t.z;F9[6]=b.x;F9[7]=b.y;F9[8]=b.z;F9[9]=n.x;F9[10]=n.y;F9[11]=n.z;
      for(let k=0;k<24;k++)h=Math.imul(h^U9[k],16777619);}}
  else for(let i=0;i<NP;i++){const p=pts[i],t=T[i],b=B[i],n=Nn[i];mx(p.x);mx(p.y);mx(p.z);mx(t.x);mx(t.y);mx(t.z);mx(b.x);mx(b.y);mx(b.z);mx(n.x);mx(n.y);mx(n.z);}
  const Q=JADE.Q||{};for(const k of Object.keys(Q).sort()){mx(k.length);mx(Q[k].p.x);mx(Q[k].p.y);mx(Q[k].p.z);mx(Q[k].phi);}
  return seed+':'+NP+':'+(h>>>0).toString(36);}
/* (2026-11-17, lot portv) LA CLÉ EN TRANCHES : jadeCle, le même hachage au mot près (mêmes nombres, même ordre), qui rend la main tous les 256 points quand l'échéance de la
   tranche (JF.lim) est passée — prebJade la mène par yield* (au banc ×10 : 44-56 ms d'un bloc avant). jadeClePre la calcule juste avant buildJade, au passage étalé,
   sur l'état même que buildJade va lire (rien ne bouge entre les deux : la boucle est gelée) ; buildJade la prend (JADE_CLEP) au lieu de la recalculer d'un bloc. */
const JADE_CLEP={seed:null,cle:null};
function* jadeCleG(seed){
  const f=new Float64Array(1),u=new Uint32Array(f.buffer);let h=0x811c9dc5;const mx=x=>{f[0]=x;h=Math.imul(h^u[0],16777619);h=Math.imul(h^u[1],16777619);};
  mx(seed);mx(NP);mx(L);mx(ROAD_HALF);mx(VX);mx(VXG);mx(FIN.on?1:0);mx(0);mx(JADE_NUVOX?1:0);mx(TEL_NATIF?1:0);
  if(JADE_PBT){const F9=new Float64Array(12),U9=new Uint32Array(F9.buffer);
    for(let i=0;i<NP;i++){if((i&255)===255&&performance.now()>JF.lim)yield;const p=pts[i],t=T[i],b=B[i],n=Nn[i];F9[0]=p.x;F9[1]=p.y;F9[2]=p.z;F9[3]=t.x;F9[4]=t.y;F9[5]=t.z;F9[6]=b.x;F9[7]=b.y;F9[8]=b.z;F9[9]=n.x;F9[10]=n.y;F9[11]=n.z;
      for(let k=0;k<24;k++)h=Math.imul(h^U9[k],16777619);}}
  else for(let i=0;i<NP;i++){if((i&255)===255&&performance.now()>JF.lim)yield;const p=pts[i],t=T[i],b=B[i],n=Nn[i];mx(p.x);mx(p.y);mx(p.z);mx(t.x);mx(t.y);mx(t.z);mx(b.x);mx(b.y);mx(b.z);mx(n.x);mx(n.y);mx(n.z);}
  const Q=JADE.Q||{};for(const k of Object.keys(Q).sort()){mx(k.length);mx(Q[k].p.x);mx(Q[k].p.y);mx(Q[k].p.z);mx(Q[k].phi);}
  return seed+':'+NP+':'+(h>>>0).toString(36);}
function* jadeClePre(seed){JADE_CLEP.cle=null;if(PARK.on||!LVL.cur||LVL.cur.piste!=='jade'||!(NP>1))return; /* les conditions où buildJade calcule sa clé */
  const c=yield* jadeCleG(seed);JADE_CLEP.seed=seed;JADE_CLEP.cle=c;}
function jadeClePrise(seed){const c=JADE_CLEP.cle,ok=c&&JADE_CLEP.seed===seed;JADE_CLEP.cle=null;return ok?c:null;}
window.dbgJadeCleG=function(sd){sd=sd==null?7:sd;const a=jadeCle(sd);const l0=JF.lim;JF.lim=-1;let n=0,r;try{const g=jadeCleG(sd);while(!(r=g.next()).done)n++;}finally{JF.lim=l0;}return {cle:a,cleG:r.value,egales:a===r.value,pauses:n};}; /* (banc) la clé d'un trait et en tranches (une pause tous les 256 points) */
function jadePose(ok){ // la carte bâtie entre dans la scène (avant : dès le début de buildJade — l'ordre n'y change rien), l'eau à son niveau, le style de la route
  scene.add(JADE.root);trackMeshes.push(JADE.root);JADE_U.uMerY.value=JADE.eauY;skyU.uJMerY.value=JADE.eauY;
  {const Z=JADE.dz;JADE_U.uRocT.value.fromArray(Z?Z.roc:[1,1,1]);JADE_U.uVerT.value.fromArray(Z?Z.ver:[1,1,1]);} /* (2026-10-20, LE DÉCOR AU HASARD) la teinte de CETTE vallée — posée à l'entrée en scène (bâtie d'avance, elle ne déteint pas sur celle d'en place) */
  if(ok)try{jadeRoute();}catch(e){console.warn('route',e);}}
function jadeReprend(){const t0=performance.now(),m=JADE_GARDE.m;JADE_GARDE.m=null;
  jadeEtatEcrit(m);
  // ce que la partie d'avant a touché revient comme au sortir de buildJade
  jadeChuteRaz(); // les montagnes tombées remises debout, rendues aux chocs, l'écume vidée (le redémarrage du niveau, jadeRedemarre)
  for(const F of JADE.fam){F.sig=undefined;F.sale=false;F.im.count=0;if(F.im2){F.im2.count=0;F.im3.count=0;}if(F.imL)F.imL.count=0;if(F.imB)F.imB.count=0;if(F.dst)F.dst.clear();} // jadeTri récrit tout (JADE.sig = 0)
  for(const FF of FIN.fam)if(FF){FF.sig=undefined;FF.im.count=FF.im2.count=FF.im3.count=0;FF.im.visible=FF.im2.visible=FF.im3.visible=false;}
  FIN.near.length=0;FIN.sig=0;FIN.sale=false;FIN.mats=new Map();FIN.dans=new Set();if(FIN.stamp){FIN.stamp.fill(0);FIN.was.fill(0);}FIN.gen=0;
  NUVOX.sig=0;for(const im of NUVOX.ims||[]){im.count=0;im.visible=false;}for(const n of NUVOX.L||[])n.v=0;
  for(const e of JADE.eauPil||[])e.t=0;JADE.eauT=0;JADE.sale=false;
  for(const o of JADE.monu||[]){o.loin=false;o.habV=null;/* (2026-11-11) jadeTick repose l'habit et les passes */o.g.visible=true;if(o.L){o.L[0].material=JADE_M.vrM;o.L[0].renderOrder=JADE_RO[2];o.L[1].visible=o.L[2].visible=true;if(o.lo){o.lo.visible=false;o.L[0].visible=true;}}}
  for(const M9 of [JADE.porte,JADE.pont]){if(!M9||!M9.mF)continue;M9.pres=false;M9.habFait=false;for(const x of M9.mF)x.visible=false;for(const x of M9.mL)x.visible=true;}
  if(FIN.on&&JADE.geos&&FIN.cap)for(let t=0;t<JADE.geos.p.length;t++)if(JADE.geos.p[t]&&JADE.geos.p[t].fin&&!FIN.fam[t])finFamille(t); // (les gabarits fins finis depuis : leur famille, comme une carte neuve)
  jadePose(true);
  JADE_GARDE.reprises++;JADE_GARDE.ms=Math.round(performance.now()-t0);}
function buildJade(seed){
  JADE.t0=0;JADE.fini=false; // (2026-10-12, passe qualité) le chrono d'ARRIVÉE repart à chaque piste (après REJOUER il comptait les essais d'avant, menus compris)
  try{JADE_ESPRITS.visible=false;}catch(e){} // …et les lucioles s'éteignent : jadeTick ne tourne plus hors de la map, elles restaient figées dans le niveau suivant
  const part9=(typeof PORTV_ON!=="undefined"&&PORTV_ON)&&PVE.dedans&&started&&!gameOver&&(PARK.on||!LVL.cur||LVL.cur.piste!=='jade'||!(NP>1)); /* (lot portv) on QUITTE la jade au passage étalé : elle sortira de la scène tout de suite, mais sera libérée après le passage (rangée puis jetée aussitôt, comme avant : ici, jetée plus tard) */
  if(JADE.root){if(part9){const m9=jadeEtatLit(),g9=JADE_GARDE.m;if(JADE.root.parent)JADE.root.parent.remove(JADE.root);JADE_GARDE.m=null;if(g9)pveApres(function(){return jadeJetteG(g9);});pveApres(function(){return jadeJetteG(m9);});}else jadeRange();} // (2026-10-13) la carte en place n'est plus jetée : rangée (voir LA CARTE GARDÉE)
  jadeEtatVide();
  try{coinSymbole((JADE_JEU||(LVL.cur&&LVL.cur.sansFin))&&LVL.cur&&LVL.cur.piste==='jade'&&!PARK.on?'Y':LVL.cur&&LVL.cur.crypto&&!PARK.on?'B':'E');}catch(e){} // (2026-10-12) les pièces du SOLEIL DE JADE frappées du ¥
  if(PARK.on||!LVL.cur||LVL.cur.piste!=='jade'||!(NP>1)){if(started&&!gameOver){if(part9){const g9=JADE_GARDE.m;JADE_GARDE.m=null;if(g9)pveApres(function(){return jadeJetteG(g9);});}else jadeOublie();}return;} // une course sur un autre niveau : la carte rangée est libérée (au menu, elle attend le prochain JOUER)
  const cle=jadeClePrise(seed)||jadeCle(seed); /* (lot portv) la clé calculée en tranches juste avant (jadeClePre), sinon d'un trait */
  if(JADE_GARDE.m&&JADE_GARDE.m.J.cle===cle){jadeReprend();return;} // LA MÊME VALLÉE : reprise telle quelle
  jadeOublie(); // une autre vallée : l'ancienne carte est libérée avant de bâtir
  let ok=false;
  try{jadeFini(jadeBatit(seed,cle));ok=true;}
  finally{if(JADE.root)jadePose(ok);}
}
