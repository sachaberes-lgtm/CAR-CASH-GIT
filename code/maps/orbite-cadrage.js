/* ===== L'ORBITE CADRÉE (25/12/2026, Sacha : « les plus beaux graphismes possibles ») =====
   VU (téléphone, Mars graine 5, Saturne graine 4, douze vues de route) : huit vues sur onze sans rien d'autre que des étoiles, et pas un satellite ni une météorite qui se voie.
   CAUSE : la planète était posée une fois pour toutes à 28° du cap du DÉPART alors que la route tourne de 200 à 450° ; les amas étaient posés à côté de la route, sans regarder
   si la caméra passerait dessus (150 à 360 m de côté, 10 à 30 pixels).
   CE QUI CHANGE — les mêmes objets, les mêmes matières, au bon endroit, une fois à la pose :
   · LA PLANÈTE (planeteCap) : trente-six caps essayés contre la caméra de la route (une vue tous les ~190 m) ; on garde celui où elle est le plus souvent dans l'image et où le plus long passage sans
     elle est le plus court, avec une préférence pour la voir en arrivant. Elle reste fixe dans le monde (Sacha, 11/11) ; le soleil et la lumière gardent leur place autour d'elle.
     MESURÉ (dbgCadre sur 20 vraies routes, paliers 0 et 10), part de la route où elle se voit et plus long passage sans elle — téléphone : Terre et Mars 32 → 55 %, 39 → 22 % ; Saturne 28 → 46 %,
     50 → 30 % ; ordinateur : 43 → 64 %, 25 → 12 % ; Saturne 36 → 61 %, 36 → 17 % ; aucune des 80 poses n'y perd plus de 4 points. Avec les amas, un repère est là sur 67 à 79 % de la route au téléphone, 82 à 88 % à l'ordinateur.
   · LA TERRE (terreFace) : elle part de sa face Europe · Méditerranée · Afrique ; elle montrait souvent le seul Pacifique, un aplat bleu.
   · LES AMAS (espAmasVus) : trois à six comme avant (« quelques satellites et météorites », 18/11), mais chacun est posé DANS LE REGARD, au-dessus de la route qui vient, de préférence là
     où la planète manque ; et sa pièce maîtresse est grande (60 à 90 m, un satellite 100 à 130 m) : un repère, plus un point. Toujours à 62 m au moins de toute portion de route, en plan ; rien n'est dur.
   Ni programme, ni objet de plus ; aucun calcul par image. MESURÉ (Chrome, 32 vues au téléphone) : la vue la plus chargée passe de 149 223 à 149 832 triangles (+0,4 %) ; au plus trois appels de rendu de plus, là où un amas entre dans l'image. `?sans=orbcadre` = l'avant. `dbgCadre()` : le bilan de la route en cours. */
const ORB_CADRE=!/[?&]sans=([^&]*,)?orbcadre(,|&|$)/.test(location.search);
const OCAD={n:96,V:null,vu:new Uint8Array(96),face:null,tv:Math.tan(58/57.3),cap:0,ms:0}; /* V : par vue, l'œil (3), le regard (3), le haut (3), la droite (3) — la caméra de poursuite : 5 m derrière, 3,8 m au-dessus de la dalle, 7° vers elle, 116° de champ */
function ocadOeil(o,j,p,t,n){const V=OCAD.V;let fx=t.x-.125*n.x,fy=t.y-.125*n.y,fz=t.z-.125*n.z,l=Math.hypot(fx,fy,fz)||1;fx/=l;fy/=l;fz/=l;
  const d=n.x*fx+n.y*fy+n.z*fz;let ux=n.x-fx*d,uy=n.y-fy*d,uz=n.z-fz*d;l=Math.hypot(ux,uy,uz)||1;ux/=l;uy/=l;uz/=l;
  V[j]=p.x-5*t.x+3.8*n.x;V[j+1]=p.y-5*t.y+3.8*n.y;V[j+2]=p.z-5*t.z+3.8*n.z;V[j+3]=fx;V[j+4]=fy;V[j+5]=fz;V[j+6]=ux;V[j+7]=uy;V[j+8]=uz;V[j+9]=fy*uz-fz*uy;V[j+10]=fz*ux-fx*uz;V[j+11]=fx*uy-fy*ux;}
function ocadVues(){const N=OCAD.n;if(!OCAD.V)OCAD.V=new Float64Array((N+1)*12); /* la dernière case : la vue d'un candidat */
  for(let k=0;k<N;k++){const i=Math.max(0,Math.min(NP-1,Math.round((250+(L-700)*k/(N-1))/L*(NP-1))));ocadOeil(0,k*12,pts[i],T[i],Nn[i]);}}
function ocadAspect(){return Math.max(.45,Math.min(1.8,camera.aspect||1));}
function planeteCadre(az0){ /* az0 : le cap d'avant (le premier essayé : à égalité, rien ne change) */
  const c=LVL.cur,a9=c&&c.astre;if(!(L>1500)||!Nn||!Nn.length)return az0;const t0=performance.now();ocadVues();
  const N=OCAD.n,V=OCAD.V,tv=OCAD.tv,asp=ocadAspect(),sat=!!a9&&a9.typ===2,sy=a9&&a9.site!=null?a9.site:-.70,sh=Math.sqrt(1-sy*sy),G9=sat?.45:.28,k9=sat?2:1; /* les anneaux : deux fois le globe */
  const GX=[-.7,0,.7],GY=[.22,.5,.78],Q=new Float64Array(N*27),C=new Float64Array(N);
  for(let k=0;k<N;k++){const j=k*12,u=k/(N-1);let q=k*27;C[k]=Math.cos(Math.min(1.5,Math.asin(Math.min(.999,((c&&c.planete)||1.35)*(1+G9*u*u*(3-2*u))*PLANET_R/PLANET_D))*k9)); /* elle grossit jusqu'au portail (geantsPlaneteK) */
    for(let y=0;y<3;y++)for(let x=0;x<3;x++){const X=GX[x]*tv*asp,Y=GY[y]*tv,l=1/Math.sqrt(1+X*X+Y*Y);for(let e=0;e<3;e++)Q[q++]=(V[j+3+e]+X*V[j+9+e]+Y*V[j+6+e])*l;}}
  let bv=-1e9,bz=az0; /* une vue sur deux (~190 m) suffit au choix ; les trois premières (~500 m) : l'arrivée, où elle doit être là */
  for(let e=0;e<36;e++){const az=az0+e*Math.PI/18,ax=Math.sin(az)*sh,az9=Math.cos(az)*sh;let pr=0,tot=0,tr=0,g=0,vu=0;
    for(let k=0;k<N;k+=2){let m=0;for(let q=k*27,f=q+27;q<f;q+=3)if(Q[q]*ax+Q[q+1]*sy+Q[q+2]*az9>C[k])m++;
      if(m){pr++;g=0;if(k<6)vu++;}else if(++g>tr)tr=g;tot+=Math.min(m,4)/4;}
    const v=(pr+.5*tot-.6*tr)*2/N+(vu?.3:0);if(v>bv+1e-9){bv=v;bz=az;}}
  const vue9=function(az){const ax=Math.sin(az)*sh,az9=Math.cos(az)*sh;let p=0,g=0,tr=0;for(let k=0;k<N;k++){OCAD.vu[k]=0;for(let q=k*27,f=q+27;q<f;q+=3)if(Q[q]*ax+Q[q+1]*sy+Q[q+2]*az9>C[k]){OCAD.vu[k]=1;break;}if(OCAD.vu[k]){p++;g=0;}else if(++g>tr)tr=g;}return [+(p/N).toFixed(2),+(tr/N).toFixed(2),OCAD.vu[0]|OCAD.vu[2]|OCAD.vu[4]];};
  OCAD.av=vue9(az0);OCAD.ap=vue9(bz); /* les vues où la planète est là : les amas vont ailleurs */
  OCAD.face=null;OCAD.cap=bz-az0;OCAD.ms=performance.now()-t0;return bz;}
function terreFace(t){ /* (planeteTourne) LA TERRE MONTRE SES CONTINENTS : elle tourne comme avant, mais part de la face Europe · Méditerranée · Afrique, la plus riche en côtes (sa rotation suivait l'horloge du jeu : une fois sur trois, on ne voyait que le Pacifique, un aplat bleu) — l'angle est choisi une fois par route */
  if(OCAD.face==null)OCAD.face=(LVL.az||0)+1.04-t*.014;return OCAD.face;}
function espAmasVus(r,libreH,kExt){ /* les lieux des amas : [{x, y, z, s, rad (la pièce maîtresse), ext (son enveloppe), e (vers l'œil)}] — kExt : enveloppe / rayon (satellite 1,3 ; roche 1,7) */
  const out=[];if(!(L>1200)||NP<3)return out;ocadVues();const N=OCAD.n,V=OCAD.V,vu=OCAD.vu,tv=OCAD.tv,asp=Math.min(1,ocadAspect()),J=N*12,W=new Float32Array(N),B=new Float32Array(N);
  const n=Math.max(3,Math.min(6,Math.round(L/1700+r()-.5)));
  for(let k=0;k<n;k++){let bs=.6,b=null;
    for(let e=0;e<48;e++){const s9=650+(L-1100)*r(),x9=(r()*1.3-.65)*tv*Math.min(asp,.6),y9=(.26+r()*.44)*tv,d9=230+r()*230,rad=(kExt<1.5?50:30)+r()*14,ext=rad*kExt; /* le satellite est tout en longueur : deux ailes minces */
      let pres=false;for(const o of out)if(Math.abs(o.s-s9)<620){pres=true;break;}if(pres)continue;
      frameAt(s9,F);ocadOeil(0,J,F.p,F.t,F.n);const x=V[J]+(V[J+3]+x9*V[J+9]+y9*V[J+6])*d9,y=V[J+1]+(V[J+4]+x9*V[J+10]+y9*V[J+7])*d9,z=V[J+2]+(V[J+5]+x9*V[J+11]+y9*V[J+8])*d9;
      if(!libreH(x,z,ext+ROAD_HALF+ESP_AMAS.dLib))continue;
      const cl=ORB.sunOk?.4+.3*(1-(V[J+3]*ORB.sun.x+V[J+4]*ORB.sun.y+V[J+5]*ORB.sun.z)):1; /* sa face éclairée vers l'œil : à contre-jour il ne serait qu'une ombre noire */
      let sc=0;for(let q=0;q<N;q++){const j=q*12,dx=x-V[j],dy=y-V[j+1],dz=z-V[j+2],zz=dx*V[j+3]+dy*V[j+4]+dz*V[j+5];W[q]=0;if(zz<ext*1.3||zz>1500)continue;
        const X=(dx*V[j+9]+dy*V[j+10]+dz*V[j+11])/(zz*tv*asp),Y=(dx*V[j+6]+dy*V[j+7]+dz*V[j+8])/(zz*tv);if(X<-.88||X>.88||Y<.14||Y>.86)continue; /* dans l'image, au-dessus de la route, sous les jauges */
        W[q]=Math.min(1,rad/(zz*tv)/.10);sc+=W[q]*(vu[q]?.3:1)*cl;}
      if(sc>bs){bs=sc;b={x:x,y:y,z:z,s:Math.round(s9),rad:rad,ext:ext,e:[-V[J+3],-V[J+4],-V[J+5]]};B.set(W);}}
    if(!b)continue;out.push(b);for(let q=0;q<N;q++)if(B[q]>.35)vu[q]=1;}
  return out;}
function espAmasTourne(C){ /* le grand satellite tourne vers le soleil ET vers l'œil le DOS BLANC de ses ailes et l'isolant d'or de sa coque (posé au hasard il était de profil, ou montrait ses cellules bleu nuit : du noir sur du noir) — rend sa rotation ; son axe propre est la normale de ses ailes */
  const S=ORB.sunOk?ORB.sun:ORB.haut,v=ORB.t1.set(S.x+C.e[0],S.y+C.e[1]+.35,S.z+C.e[2]);if(v.lengthSq()<.05)v.set(C.e[0],C.e[1],C.e[2]);v.normalize();C.ax=[v.x,v.y,v.z];
  return new THREE.Quaternion().setFromUnitVectors(ORB.haut,v.negate());}
window.dbgCadre=function(){ /* planete, planeteAv : [part de la route où elle se voit, plus long passage sans elle, vue à l'arrivée (0/1)] au cap choisi, au cap d'avant */ const N=OCAD.n;let v=0,g=0,t=0;for(let k=0;k<N;k++){if(OCAD.vu[k]){v++;g=0;}else if(++g>t)t=g;}return {on:ORB_CADRE,capDeg:Math.round(OCAD.cap*57.3),planeteAv:OCAD.av,planete:OCAD.ap,habite:+(v/N).toFixed(2),plusLongVide:+(t/N).toFixed(2),ms:+OCAD.ms.toFixed(2),amas:ORB.amas};}; /* (dev) la part de la route où la planète ou un amas se voit, d'après la caméra calculée */
/* ===== fin de L'ORBITE CADRÉE ===== */
