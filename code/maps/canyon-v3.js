/* ===== LE CANYON V3 : LE RELIEF JOUE AVEC LA ROUTE (2026-11-13, Sacha : « sois beaucoup plus créatif, ça doit beaucoup plus être intégré avec l'environnement… là c'est juste un
   couloir, la route est plate, il n'y a même pas de virage… tu peux courber la route, faire rider les murs, faire arriver dans des gorges, prendre des tunnels, arriver dans une gorge,
   prendre un tunnel, voir qu'il y a un autre chemin en dessous… faut que ça soit aussi fun à rouler qu'à voler… fais ça de manière très optimisée, en one shot, pas de bug ») =====
   Le relief du canyon était creusé AUTOUR de la route (une gorge qui la suit) : rien n'y était posé POUR elle. Désormais la génération plante des ROCHERS dans le relief (les mêmes
   données que les Mitaines : la taille fine, canal G — même roche, mêmes strates, même ombre, la collision gratuite) et des OUVRAGES cuits (la matière de l'arche) :
   · LES ROCHERS DE CORDE : à l'intérieur des virages des passages ouverts, une aiguille ou un rocher — on tourne AUTOUR de quelque chose ;
   · LE SLALOM DES AIGUILLES (`aiguilles`) : 4-5 virages enchaînés, une aiguille de 110-220 m à la corde de chacun ;
   · LA BOUCLE DE LA BUTTE (`butte`) : un balcon d'où l'on voit, 70-86 m plus bas, la route qui file dans l'axe ; la route fait le tour d'une butte (le fond de la boucle couché à 74°
     contre la paroi : on ride le mur), repasse SOUS le balcon et file dans l'axe. Le raccourci : ne pas tourner, voler tout droit et se poser sur la route d'en bas ;
   · LA PORTE DE GRÈS (`porte`) : un aileron de roche de 400 à 900 m barre le canyon, la route le traverse par un tunnel (une ou deux portes d'affilée) ;
   · LA GALERIE (`galerie`) : la route taillée dans la falaise, un toit de roche au-dessus, des piliers et des fenêtres ouvertes sur le vide ;
   · LE PONT NATUREL : la traversée passe sur une arche de grès qui plonge jusqu'à la rivière ;
   · LE DÉVERS PARTOUT, EN BOBSLEIGH : chaque virage se relève (jusqu'à ~32° dans les serrés : à 58°, plus rien n'était à plat — 24 % de la route, Sacha en veut 35-55 %) — au-delà de 28° le plan de roche des murs se pose derrière la dalle : la paroi
     extérieure du virage EST la route (Sacha, après avoir joué : « la route est tout le temps plate… ça n'exploite pas du tout les murs ») ;
   · LE SERRÉ EST LA RÈGLE : la gorge par défaut a ses parois collées (zL0 = 0 — un essai à mi-ouverte : Sacha, « c'est trop large maintenant, plus aucun challenge comme quand
     les murs étaient proches ») ; le large n'est plus qu'une révélation (le cirque de la boucle, la vallée, la corniche, le pont).
   LA RÈGLE D'OR tient par construction : à moins de ROAD_HALF + 18 m (en plan) d'un tronçon de route, un rocher reste sous le bitume (le sol d'un tunnel, le pied d'une butte),
   jamais à côté ni dessus ; les aiguilles et les rochers ne se posent que là où aucune route ne passe (cyV3Plan : libre).
   `?sans=canyonv3` = le canyon d'avant (v1541). Console : dbgCanyonV3() · dbgCanyonV3('test') (les ouvrages contre des points sûrs) · dbgCanyonV3('rel', k) (le k-ième rocher). */
/* (2026-11-13, Sacha, en cours de route : « pas de torsade trop serrée, et pas plus de 10 secondes dans une même direction ») LA RÈGLE DES DIX SECONDES, mesurée COMME LE JUGE
   COMMUN de la charte des routes (passation/CHARTE-ROUTES.md, juge-page.js) :
   · R1 : la plus longue course où la tangente 3D reste dans un cône de 30° autour de sa direction d'entrée (et le cap en plan à moins de 30°) — en secondes à la vitesse RÉELLE
     (la croisière × l'élan : 1,8 au palier 0 → 1 au palier 25). ⚠ Un S qui revient au cap (0 → 50° → 0) ne la casse PAS : depuis son milieu, la route ne s'écarte que de 25°
     (MESURÉ : 13 à 16 s « dans la même direction » dans un pipe, une gorge, des courbes). Les pièces et les liaisons V3 BALANCENT donc d'un côté de l'axe à l'autre (±35-42° : vise, zig) ;
   · R2 : la même course dans un cône de 8° (le tout droit qui ennuie) ;
   · jamais plus de `tourne` s à tourner du même côté (la boucle de la butte fait son tour en ~9 s : son rayon est borné à 1,45 × la croisière) ;
   · la VOÛTE fait le TOUR COMPLET du tube (sens dessus dessous) à VITESSE CONSTANTE : ~38°/s ressentis à tous les paliers (cyVouProfil) — au smoothstep d'avant, 75°/s au palier 0.
     (Un essai à 180° — monter au plafond par une paroi et redescendre par la même — a fait disparaître l'envers des routes : la supervision l'a relevé, Sacha veut le tour.)
   cyDix mesure le dessin de chaque essai de genCanyon ; un essai qui dépasse coûte des points (le directeur de rythme garde le meilleur). */
const CY_V3={on:!/[?&]sans=([^&]*,)?canyonv3(,|&|$)/.test(location.search),zL0:0,doux:32,douxK:3.2,rochers:.62,rochersMax:14,butMax:74,porteHc:32,porteHk:8,galHb:28,galHt:16,galP:36,tourne:9.5,t30:6.5,t30dur:8.5,t8:2.2,roulisV:40,butT:1.45,vouteV:10.4,vouteP:0,kL:2.05,phrW:85,phrR:37,phrSol:.8,phrMur:2.5,phrEnv:2.4,phrMur2:2,tubeR:70};
const CY_V3_ARD=new THREE.Color(.58,.66,.80); /* l'ARDOISE : la brume du fond tire vers elle (la charte de l'image : jamais de violet en dominante de jour — c'est un gris bleu) */
/* l'ÉLAN (route-sans-haut.js, DUREE_ELAN) : la vitesse que le joueur ressent = la croisière × 1,8 au palier 0, × 1 au palier 25 — le juge commun mesure les secondes à cette vitesse */
function cyElan(){return 1.8-.8*Math.min(1,Math.max(0,(typeof engTier==='number'?engTier:0)/25));}
/* LA TENUE comme le juge (juge-page.js, R1/R2) : la route (la ligne brisée C) rééchantillonnée tous les `pas` m, la tangente CENTRÉE sur deux pas (aux sommets, elle mêle les deux
   segments : une entrée à mi-chemin d'un virage — MESURÉ, graine 12 : 16 s au juge, 5,9 s mesurés sur les seuls segments) ; la plus longue course où la direction 3D reste dans un cône
   de `deg`° autour de celle d'entrée et le cap en plan à moins de `deg`° du sien. Rend {s (secondes à vP), at (m)} */
function cyTenue(C,vP,deg,pas){const n=C.length;if(n<3)return {s:0,at:0};pas=pas||6;const S0=new Float64Array(n);for(let i=1;i<n;i++)S0[i]=S0[i-1]+Math.hypot(C[i].x-C[i-1].x,C[i].y-C[i-1].y,C[i].z-C[i-1].z);
  const L=S0[n-1],m=Math.max(3,Math.floor(L/pas)+1),X=new Float64Array(m),Y=new Float64Array(m),Z=new Float64Array(m),S=new Float64Array(m);let k=0;
  for(let r=0;r<m;r++){const s=Math.min(L,r*pas);while(k<n-2&&S0[k+1]<s)k++;const t=Math.max(0,Math.min(1,(s-S0[k])/((S0[k+1]-S0[k])||1)));X[r]=C[k].x+(C[k+1].x-C[k].x)*t;Y[r]=C[k].y+(C[k+1].y-C[k].y)*t;Z[r]=C[k].z+(C[k+1].z-C[k].z)*t;S[r]=s;}
  const dx=new Float64Array(m),dy=new Float64Array(m),dz=new Float64Array(m),cp=new Float64Array(m),hz=new Float64Array(m);
  for(let r=0;r<m;r++){const a9=Math.max(0,r-1),b9=Math.min(m-1,r+1),ax=X[b9]-X[a9],ay=Y[b9]-Y[a9],az=Z[b9]-Z[a9],l=Math.hypot(ax,ay,az)||1;dx[r]=ax/l;dy[r]=ay/l;dz[r]=az/l;hz[r]=Math.hypot(dx[r],dz[r]);cp[r]=Math.atan2(dx[r],dz[r]);}
  const c=Math.cos(deg/57.2958),a=deg/57.2958;let best=0,at=0;
  let bs=0; /* (2026-11-13, LE TIRAGE MOINS CHER : canyon-route.js) la meilleure tenue en pas */
  const dans=(i,j)=>{if(dx[i]*dx[j]+dy[i]*dy[j]+dz[i]*dz[j]<c)return false;if(hz[i]>=.35&&hz[j]>=.35){let d=cp[j]-cp[i];while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;if(Math.abs(d)>a)return false;}return true;}; /* le point j est-il dans le cône du départ i (le test du juge, inchangé) */
  for(let i=0;i<m-1;i++){if(CY_ELAG){const k9=i+bs+1;if(k9>=m)break;if(!dans(i,k9))continue;
      /* (2026-11-14, l'optimisation du canyon : cyTenue était le premier poste du pré-bâti propre au canyon, 51 ms) pour battre la meilleure tenue, TOUS les points de i + 1 à i + bs + 1
         doivent être dans le cône : on en sonde d'abord une dizaine, en reculant depuis le bout — un départ perdant sort presque toujours avant ; le balayage complet ne se fait que
         pour un départ qui a passé la sonde. Même résultat au bit près (un départ écarté ne pouvait pas gagner), voir la passation. */
      if(bs>=16){const st=bs>>3;let ok=true;for(let j=k9-st;j>i;j-=st)if(!dans(i,j)){ok=false;break;}if(!ok)continue;}}
    let j=i+1;for(;j<m;j++)if(!dans(i,j))break;
    const d=S[j-1]-S[i];if(d>best){best=d;at=S[i];bs=j-1-i;}if(j>=m)break;}
  return {s:best/vP,at:at};}
/* LA VOÛTE (la charte, R3 : 45°/s au plus au 95e centile, à la vitesse réelle ; R8 : l'envers ≤ 9,5 s) : le TOUR COMPLET à vitesse CONSTANTE — une rampe linéaire adoucie sur ses
   10 % de bout, `vouteV` s à la vitesse ressentie (vouteV × l'élan s de croisière) : 360° / (10,4 × 0,9) = 38°/s au plus, l'envers (90° → 270°) ~5 s. cyVouteT : sa durée (s de
   croisière) ; cyVouProfil(u) : la part du tour à la part u de la voûte parcourue */
/* l'abscisse s9 est-elle autour d'un tube (la voûte, le tunnel d'une phrase du mur) : ni arbre ni décor dans 90 m */
function cyDansTube(s9){const L9=CY.vou?(Array.isArray(CY.vou[0])?CY.vou:[CY.vou]):[];for(const v9 of L9)if(s9>v9[0]-90&&s9<v9[1]+90)return true;return false;}
function cyVouteT(){return CY_V3.vouteV*cyElan();}
function cyVouProfil(u){const e=.1,x=u<0?0:u>1?1:u;return x<e?x*x/(2*e*(1-e)):x>1-e?1-(1-x)*(1-x)/(2*e*(1-e)):(x-e/2)/(1-e);}
/* LE DESSIN TEL QU'ON LE ROULERA : genCanyon lisse les pentes du tracé gardé (lisserRaccords, adoucirCretes) APRÈS le choix de l'essai — la mesure se fait sur une copie lissée
   (MESURÉ : une cassure de −10 % à −25 % au milieu de la piste d'une boucle se fondait en rampe, et le juge y voyait 4 s « tout droit » dans un cône de 8°) */
function cyLisse(C){const P=C.map(function(p){return p.clone();});lisserRaccords(P);adoucirCretes(P,1);return P;}
/* le dessin d'un essai (les points de contrôle C) : R1 et R2 comme le juge (t30, t8 : secondes à la vitesse réelle) et le plus long virage d'un même côté (rayon < 5 RMIN, secondes de croisière) */
function cyDix(C,VW,RMIN){const n=C.length;if(n<4)return {t30:0,t8:0,tourne:0};const S=new Float64Array(n),H=new Float64Array(n);
  for(let i=1;i<n;i++)S[i]=S[i-1]+Math.hypot(C[i].x-C[i-1].x,C[i].z-C[i-1].z);
  for(let i=0;i<n-1;i++)H[i]=Math.atan2(C[i+1].x-C[i].x,C[i+1].z-C[i].z);H[n-1]=H[n-2];
  for(let i=1;i<n;i++){let d=H[i]-H[i-1];while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;H[i]=H[i-1]+d;}
  let tourne=0,run=0,sg0=0;const thr=1/(5*RMIN);
  for(let k=1;k<n-1;k++){const l=S[k+1]-S[k],rate=(H[k]-H[k-1])/Math.max(1,(S[k+1]-S[k-1])*.5),sg=Math.abs(rate)>=thr?(rate>0?1:-1):0;
    if(sg&&sg===sg0)run+=l;else run=sg?l:0;sg0=sg;if(run>tourne)tourne=run;}
  const vP=VW*cyElan(),a30=cyTenue(C,vP,30),a8=cyTenue(C,vP,8);
  return {t30:+a30.s.toFixed(2),t30At:Math.round(a30.at),t8:+a8.s.toFixed(2),t8At:Math.round(a8.at),tourne:+(tourne/VW).toFixed(1)};}
/* la note : la charte veut ≤ 10 s au pire et ≤ 7 s en moyenne (R1), ≤ 5 s et ≤ 3 s (R2) — chaque essai vise sous t30 (6,5 s) et t8 (2,8 s), au-delà de t30dur (8,5 s) le prix triple */
function cyDixNote(d){if(!CY_V3.on)return 0;return (d.tourne>CY_V3.tourne?(d.tourne-CY_V3.tourne)*10:0)+(d.t30>CY_V3.t30?(d.t30-CY_V3.t30)*12:0)+(d.t30>CY_V3.t30dur?(d.t30-CY_V3.t30dur)*30:0)+(d.t8>CY_V3.t8?(d.t8-CY_V3.t8)*10:0);}

/* ===== LES AIGUILLES EN POINTE (2026-12-24, passe de sortie — VU en portrait, graine 6, s 10100-11400) =====
   Une aiguille fait 11 à 24 m de rayon et la taille fine a un point tous les 12 à 16 m : son plateau à pans droits (hauteur entière jusqu'à 0,9 rayon) sortait en POTEAU rectangulaire, deux
   cases de large, planté devant les falaises. Elle monte maintenant en pointe : la cime sur un point de la grille (elle garde sa hauteur entière), puis des épaules qui descendent en pente jusqu'à deux
   rayons, sous le gabarit de la route comme avant. Mêmes places, mêmes hauteurs, mêmes sommets : rien de plus à dessiner. `?sans=cypic` = les poteaux. */
const CY_PIC=!/[?&]sans=([^&]*,)?cypic(,|&|$)/.test(location.search);
/* ===== LES PITONS (25/12/2026, Sacha : « la route, elle traverse les parois », « c'est pas sortable ») =====
   VU en roulant (graine 3 matin, s 7661 ; graine 9 soir, s 8987) : l'aiguille en pointe reste une épine — un triangle rouge, nu, qui coupe l'image de la route derrière lui. Deux points de grille de large ne
   font pas un rocher. REMÈDE : l'aiguille des slaloms devient un PITON de 26 à 33 m de rayon (quatre à cinq points : un vrai fût, le sommet plat, l'éboulis au pied, le profil de l'éperon). Son bord reste à la
   même distance de la route (la place se compte depuis le bord : `aiguille`), à la même hauteur ; s'il n'y a pas la place, rien. Les tirages du hasard ne bougent pas : tout le reste du canyon est le même.
   `?sans=cypiton` = l'avant. */
const CY_PITON=!/[?&]sans=([^&]*,)?cypiton(,|&|$)/.test(location.search);
/* ---- LE RELIEF POSÉ (dans le travailleur, après les Mitaines) ----
   Chaque rocher de `opt.rel` se lève dans la taille fine (canal G : le relief vaut le plus haut des deux). `k` : 'pil' (rond : aiguille, rocher, butte) ou 'aile' (l'aileron : un mur
   long et épais aux bouts arrondis). LA ROUTE PASSE : à moins de RH + 18 m (en plan) d'un tronçon de route, la roche reste à TH + 6 m sous le bitume (+ RH × sin(dévers) quand la dalle
   penche, + RH à l'envers) — le sol d'un tunnel, le pied d'une butte — et la case perd sa marque de roche (les corniches du relief remontent le sol de 2-3 m). Rend le nombre de cases levées.
   Recopiée dans le travailleur par sa source : n'utilise que ses arguments, cyNz et CY.yMaxM. */
function cyReliefs(S,F,opt){const rel=opt.rel;if(!rel||!rel.length)return 0;
  const fc=F.c,fm=F.m,TF=F.ts,RH=opt.RH||28,TH=opt.TH||5.2,CL=RH+18,NS=S.n,hasN=!!S.ny;let nc=0;
  for(let q=0;q<rel.length;q++){const f=rel[q],R9=f.R9;
    const j0=Math.max(0,Math.floor((f.z-R9-F.z0)/TF)),j1=Math.min(F.nz-1,Math.ceil((f.z+R9-F.z0)/TF)),i0=Math.max(0,Math.floor((f.x-R9-F.x0)/TF)),i1=Math.min(F.nx-1,Math.ceil((f.x+R9-F.x0)/TF));
    if(i1<i0||j1<j0)continue;
    const cand=[],m2=(R9+CL+16)*(R9+CL+16);for(let i=0;i<NS-1;i++){const dx=S.x[i]-f.x,dz=S.z[i]-f.z;if(dx*dx+dz*dz<m2)cand.push(i);}
    for(let jz=j0;jz<=j1;jz++)for(let jx=i0;jx<=i1;jx++){const x=F.x0+jx*TF,z=F.z0+jz*TF,qx=x-f.x,qz=z-f.z;let p=0,rk=1;
      if(f.k==='aile'){const u=qx*f.ux+qz*f.uz,v=-qx*f.uz+qz*f.ux,nz=.5*(cyNz(x/90,z/90,1)-.5)+.3*(cyNz(x/33,z/33,2)-.5),du=Math.abs(u)/f.Lh,dv=Math.abs(v)/f.Th*(1+.08*nz);
        if(du>=1.1||dv>=1.2)continue;
        const hu=du<.8?1:Math.sqrt(Math.max(0,1-((du-.8)/.3)*((du-.8)/.3))),hv=dv<1?1:1-(dv-1)/.2;p=hu*hv*(1+.05*nz);rk=dv<.93&&du<.82?.3:1;}
      else{const ox=f.pic?Math.round((f.x-F.x0)/TF)*TF+F.x0-f.x:0,oz=f.pic?Math.round((f.z-F.z0)/TF)*TF+F.z0-f.z:0,an=Math.atan2(qz-oz,qx-ox);let d=Math.sqrt((qx-ox)*(qx-ox)+(qz-oz)*(qz-oz))/f.r;d*=1+.08*Math.sin(an*5+f.n)+.05*Math.sin(an*11+f.n*1.7)+.06*(cyNz(x/50,z/50,2)-.5);
        if(d>=f.dm)continue;if(f.pic){p=d<.3?1:d<1.1?1-.62*Math.pow((d-.3)/.8,.85):.38*Math.pow(Math.max(0,1-(d-1.1)/(f.dm-1.1)),1.5);rk=d<.5?f.rkT:d<1.3?1:.45;}else{p=d<.9?1:d<1.06?1-.72*(d-.9)/.16:.28*Math.pow(Math.max(0,1-(d-1.06)/(f.dm-1.06)),2);rk=d<.84?f.rkT:d<1.12?1:.45;}}
      if(p<=.002)continue;let g=f.yb+(f.yt-f.yb)*p,cl=false;
      for(let c=0;c<cand.length;c++){const i=cand[c],ax=S.x[i],az=S.z[i],dx=S.x[i+1]-ax,dz=S.z[i+1]-az,l2=dx*dx+dz*dz||1;let w=((x-ax)*dx+(z-az)*dz)/l2;w=w<0?0:w>1?1:w;
        const px=ax+dx*w-x,pz=az+dz*w-z;if(px*px+pz*pz>=CL*CL)continue;
        let sb=0;if(hasN){const ny=S.ny[i]+(S.ny[i+1]-S.ny[i])*w;sb=ny<0?1:Math.sqrt(Math.max(0,1-Math.min(1,ny*ny)));}
        const yr=S.y[i]+(S.y[i+1]-S.y[i])*w-TH-6-RH*sb;if(g>yr){g=yr;cl=true;}}
      if(g<=f.yb+.5)continue;const o=jz*F.nx+jx;if(g>fc[o*2+1]){fc[o*2+1]=g;fm[o*4+1]=cl?0:Math.round(rk*255);nc++;}}
    if(f.yt>CY.yMaxM)CY.yMaxM=f.yt;}
  return nc;}

/* ---- LE PLAN (cyBatitG, sur le fil principal) : les rochers et les ouvrages de CE canyon, tirés de la route posée (S), de ses gabarits (ZA : tous, avec leurs abscisses), de ses
   repères (sQ) et d'un hasard né de la graine — rien d'autre (le même canyon se rebâtit au bit près). Rend {rel (pour le travailleur), toits (les ouvrages cuits à la pose), lev (leurs
   disques d'ombre pour le balayage du soleil), n (le compte par sorte), ext (jusqu'où un rocher s'éloigne de la route : la taille fine doit le contenir)} ---- */
function cyV3Plan(S,ZA,sQ,K,seed){
  const out={rel:[],toits:[],lev:[],n:{},ext:0};if(!CY_V3.on||!S||!(S.n>8))return out;
  const RH=ROAD_HALF,TH=THICK,CL=RH+18,NS=S.n,DS=S.ds,K4=Math.pow(K,.4),r=mulberry32((seed^0x3C4E9A11)>>>0);
  const ix=s9=>Math.max(0,Math.min(NS-1,Math.round(s9/DS))),compte=k=>{out.n[k]=(out.n[k]||0)+1;};
  /* la place : aucun tronçon de route à moins de `rad` (en plan) dont le bitume passe sous `top` + 14 m — sauf l'intervalle [sa, sb] (le tunnel de l'aileron lui-même) */
  const libre=(x,z,rad,top,sa,sb)=>{const R2=rad*rad;for(let j=0;j<NS;j++){const s9=j*DS;if(sa!=null&&s9>=sa&&s9<=sb)continue;const dx=S.x[j]-x,dz=S.z[j]-z;if(dx*dx+dz*dz<R2&&top>S.y[j]-TH-14)return false;}return true;};
  const fond=i=>{let m=1e9;for(let j=Math.max(0,i-14);j<=Math.min(NS-1,i+14);j++)if(S.F[j]<m)m=S.F[j];return m;};
  const ext=(x,z,R9)=>{let d=1e18;for(let j=0;j<NS;j+=2){const dx=S.x[j]-x,dz=S.z[j]-z,e=dx*dx+dz*dz;if(e<d)d=e;}const e9=Math.sqrt(d)+R9;if(e9>out.ext)out.ext=e9;};
  const pose=(f,nom,s9)=>{f.s=Math.round(s9);f.nom=nom;out.rel.push(f);compte(nom);ext(f.x,f.z,f.R9);};
  /* une aiguille (ou un rocher) à l'intérieur d'un virage : n = la direction du centre du virage ; elle recule de 22 m en 22 m (trois fois) tant qu'une route est trop près */
  const aiguille=(i,nx,nz,rN,ht,nom)=>{const pt=CY_PITON&&nom==='aiguille';if(pt)rN=26*K4+(rN-14*K4)*.7;const top=S.y[i]+ht,yb=fond(i)-40;
    for(let e=0;e<3;e++){const d=CL+rN*1.35+6+e*22+(e?0:r()*10),x=S.x[i]+nx*d,z=S.z[i]+nz*d;
      if(libre(x,z,CL+rN*1.45,top)){const pic=CY_PIC&&!pt&&nom==='aiguille'?1:0;pose({k:'pil',pic:pic,x:x,z:z,r:rN,yb:yb,yt:top,dm:pic?2:1.7,R9:rN*(pic?2.2:1.75)+4+pic*12,n:r()*6.28,rkT:nom==='rocher'?.2:.35},nom,i*DS);return true;}}
    return false;};
  const dirIn=(ia,ib)=>{let nx=S.tx[ib]-S.tx[ia],nz=S.tz[ib]-S.tz[ia];const nl=Math.hypot(nx,nz);if(nl<.05)return null;return [nx/nl,nz/nl];};
  // 1) LES ZONES DES PIÈCES : pas de rocher de corde dedans (elles ont leurs ouvrages, ou leurs parois sont déjà collées)
  const occ=new Uint8Array(NS),marque=(a,b,pad)=>{if(a==null||b==null||!isFinite(a)||!isFinite(b))return;for(let i=ix(a-(pad||0));i<=ix(b+(pad||0));i++)occ[i]=1;};
  for(const z of ZA)if(/^(fente|serre|tonneau|porte|galerie|boucle|aiguille|pont|phrase|tube)$/.test(z.t))marque(z.a,z.b,70);
  marque(0,sQ.breche1!=null?sQ.breche1+120:600);marque(sQ.etroit0,sQ.etroit1,120);marque(sQ.mine0,sQ.mine1,80);marque(sQ.mur0,sQ.mur2,80);marque(sQ.arche0,sQ.arche1,80);
  marque(sQ.amphi0!=null?sQ.amphi0-170:null,sQ.amphi1!=null?sQ.amphi1+260:null,0);marque(sQ.finale0!=null?sQ.finale0-120:L-900,L,0);
  for(const k in sQ){const m=/^(rac[A-H])0$/.exec(k);if(m)marque(sQ[m[1]+'0']-80,sQ[m[1]+'3']+300,0);}
  // 2) LE SLALOM DES AIGUILLES : une grande aiguille à la corde de chaque virage de la pièce
  for(const z of ZA){if(z.t!=='aiguille')continue;const ia=ix(z.a),ib=ix(z.b),im=ix((z.a+z.b)/2),n9=dirIn(ia,ib);if(!n9)continue;
    if(!aiguille(im,n9[0],n9[1],(14+r()*10)*K4,(110+r()*110)*K4,'aiguille'))compte('aiguilleKO');}
  // 3) LA BOUCLE DE LA BUTTE : la butte au centre de la boucle (son pied sous la route qui en fait le tour : la route semble taillée dans son flanc)
  for(const z of ZA){if(z.t!=='boucle')continue;const gf=z.v==='gouffre',a=gf?sQ.gf0:sQ.bt0,b=gf?sQ.gf1:sQ.bt1;if(a==null||b==null||b-a<300){compte(gf?'gouffreKO':'butteKO');continue;}
    let cx=0,cz=0,n=0;for(let i=ix(a);i<=ix(b);i++){cx+=S.x[i];cz+=S.z[i];n++;}cx/=n;cz/=n;let Rl=0;for(let i=ix(a);i<=ix(b);i++)Rl+=Math.hypot(S.x[i]-cx,S.z[i]-cz);Rl/=n;
    const Rb=Rl-CL-10;if(Rb<30){compte(gf?'gouffreKO':'butteKO');continue;}const i0=ix(a),yb=Math.min(fond(i0),fond(ix((a+b)/2)))-60;
    if(!gf){const top=S.y[i0]+(150+r()*80)*K4;pose({k:'pil',x:cx,z:cz,r:Rb,yb:yb,yt:top,dm:1.4,R9:Rb*1.42+4,n:r()*6.28,rkT:.22},'butte',a);continue;}
    /* LE GOUFFRE : pas de butte — un puits profond au milieu du tour, trois aiguilles dressées au fond (leur cime reste 25 m sous la route la plus basse du tour) */
    let ylo=1e9;for(let i=ix(a);i<=ix(b);i++)if(S.y[i]<ylo)ylo=S.y[i];compte('gouffre');
    for(let q=0;q<3;q++){const an=r()*6.28,dd=Rb*(.15+r()*.55),x=cx+Math.cos(an)*dd,z9=cz+Math.sin(an)*dd,rN=(10+r()*8)*K4,top=ylo-25-r()*40;if(top<yb+30)continue;
      if(libre(x,z9,CL+rN*1.45,top))pose({k:'pil',pic:CY_PIC?1:0,x:x,z:z9,r:rN,yb:yb,yt:top,dm:CY_PIC?2:1.7,R9:rN*(CY_PIC?2.2:1.75)+(CY_PIC?16:4),n:r()*6.28,rkT:.35},'aiguille du gouffre',a);}}
  // 3 bis) L'ÉPERON DU TROMBONE : un piton au centre du second demi-tour (le serré : la route en fait le tour ; aucune autre route ne passe dans ce cercle)
  for(const k in sQ){const m=/^(rac[A-H])r$/.exec(k);if(!m)continue;const a=sQ[k],b=sQ[m[1]+'2'];if(a==null||b==null)continue;const ia=ix(a),ib=ix(b),cx=(S.x[ia]+S.x[ib])/2,cz=(S.z[ia]+S.z[ib])/2,
      Rd=Math.hypot(S.x[ib]-S.x[ia],S.z[ib]-S.z[ia])/2,Re=Rd-CL-10;if(Re<24){compte('eperonKO');continue;}
    pose({k:'pil',x:cx,z:cz,r:Re,yb:fond(ia)-60,yt:S.y[ia]+(90+r()*70)*K4,dm:1.4,R9:Re*1.42+4,n:r()*6.28,rkT:.25},'éperon',a);}
  // 4) LES PORTES DE GRÈS : l'aileron (en travers de la route, centré sur elle) et le BOUCHON qui ferme sa fente au-dessus du tunnel
  for(const z of ZA){if(z.t!=='porte')continue;const a=z.a,b=z.b,m=(a+b)/2,im=ix(m),tx=S.tx[im],tz=S.tz[im],ux=tz,uz=-tx,Th=Math.max(20,(b-a)/2-8),yt=S.y[im]+(190+r()*90)*K4,yb=fond(im)-90;
    let Lh=(340+r()*120)*K4;
    const ok=Lh9=>{for(let j=0;j<NS;j++){const s9=j*DS;if(s9>=a-260&&s9<=b+260)continue; /* l'approche et la sortie de CETTE porte (droites, en travers de l'aileron) : la fente les épargne — MESURÉ : à ±40 m la porte ne se posait jamais */const qx=S.x[j]-S.x[im],qz=S.z[j]-S.z[im],u=Math.abs(qx*ux+qz*uz),v=Math.abs(-qx*uz+qz*ux);
      if(u<Lh9*1.12+CL&&v<Th*1.25+CL&&S.y[j]<yt+TH+14)return false;}return true;};
    while(Lh>200*K4&&!ok(Lh))Lh-=40;if(!ok(Lh)){compte('porteKO');continue;}
    pose({k:'aile',x:S.x[im],z:S.z[im],ux:ux,uz:uz,Lh:Lh,Th:Th,yb:yb,yt:yt,R9:Math.hypot(Lh*1.12,Th*1.25)+12},'porte',m);
    const s0=m-Th+1.5,s1=m+Th-1.5;out.toits.push({t:'bouchon',s0:s0,s1:s1,hc:CY_V3.porteHc,hk:CY_V3.porteHk,W:CL+8,yt:yt-1,ombre:.18});
    for(let s9=s0;s9<=s1+.1;s9+=8){const i=ix(s9);out.lev.push([S.x[i],S.z[i],CL+18,yt]);}}
  // 4 bis) LE BOUCHON DE LA PHRASE DU MUR : la roche qui FERME la gorge au-dessus du tunnel (le tube de la phrase y est percé, la gorge le serre de ses parois) — de la bouche à la sortie
  for(const z of ZA){if(z.t!=='tube')continue;const s0=z.a,s1=z.b;if(s1-s0<80){compte('tunnelKO');continue;}let ym=-1e9;for(let i=ix(s0);i<=ix(s1);i++)if(S.y[i]>ym)ym=S.y[i];
    const yt=ym+(160+r()*90)*K4;out.toits.push({t:'bouchon',tube:1,s0:s0,s1:s1,hc:CY_V3.tubeR+2,hk:10,W:CY_V3.tubeR+24,yt:yt,ombre:.2});compte('tunnel');
    for(let s9=s0;s9<=s1+.1;s9+=10){const i=ix(s9);out.lev.push([S.x[i],S.z[i],CY_V3.tubeR+30,yt]);}}
  // 5) LA GALERIE : le toit (accroché à la falaise, côté -sg) et ses piliers (côté du vide)
  for(const z of ZA){if(z.t!=='galerie')continue;const cs=-(z.sg||1),s0=z.a+18,s1=z.b-18;if(s1-s0<120){compte('galerieKO');continue;}
    out.toits.push({t:'galerie',s0:s0,s1:s1,cs:cs,hb:CY_V3.galHb,ht:CY_V3.galHt,P:CY_V3.galP*Math.pow(K,.3),ombre:.5});compte('galerie');
    for(let s9=s0;s9<=s1+.1;s9+=10){const i=ix(s9),lc=cs*12;out.lev.push([S.x[i]+S.tz[i]*lc,S.z[i]-S.tx[i]*lc,46,S.y[i]+CY_V3.galHb+CY_V3.galHt]);}}
  // 6) LE PONT NATUREL : une arche de grès sous la traversée, du lit de la rivière jusque sous le bitume (la clé suit la route ; les culées plongent)
  for(const z of ZA){if(z.t!=='pont')continue;const a=z.a,b=z.b,m=(a+b)/2,im=ix(m),tx=S.tx[im],tz=S.tz[im],Ua=(b-a)/2+46,T=(26+r()*8)*K4,W=2*(RH+9);
    const yF=Math.min(fond(ix(a)),fond(im),fond(ix(b)))-30,P=[],NK=36;let bon=true;
    for(let k=0;k<=NK&&bon;k++){const u=-Ua+2*Ua*k/NK,e=Math.abs(u)/Ua,ab=1+1.4*e*e*e,x=S.x[im]+tx*u,z9=S.z[im]+tz*u,yr=S.y[ix(Math.max(0,Math.min(L,m+u)))]-TH-2-T*.5;
      let y=e<=.36?yr:yr-(yr-yF)*Math.pow((e-.36)/.64,1.7);
      for(let j=0;j<NS;j++){const dx=S.x[j]-x,dz=S.z[j]-z9,rr=W*.5*ab+RH+6;if(dx*dx+dz*dz>rr*rr)continue;const lim=S.y[j]-TH-3-T*.5*ab;if(y>lim){if(e>.5&&y-lim>15){bon=false;break;}y=lim;}}
      P.push({x:x,y:y,z:z9,u:u});}
    if(!bon){compte('pontKO');continue;}
    let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of P){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);z0=Math.min(z0,p.z);z1=Math.max(z1,p.z);}const mg=W+20;
    out.toits.push({t:'pont',P:P,ux:tx,uz:tz,lx:tz,lz:-tx,W:W,T:T,Ua:Ua,cx:S.x[im],cz:S.z[im],bb:[x0-mg,x1+mg,z0-mg,z1+mg],s0:a,s1:b});compte('pont');
    for(let k=0;k<P.length;k+=2)out.lev.push([P[k].x,P[k].z,W*.5,P[k].y+T*.5]);}
  // 7) LES ROCHERS DE CORDE : à l'intérieur des virages des passages ouverts (hors pièces), une aiguille (62 %) ou un rocher — 14 au plus, à 260 m l'un de l'autre au moins
  {const hd=new Float32Array(NS);let pv=Math.atan2(S.tx[0],S.tz[0]);hd[0]=pv;for(let i=1;i<NS;i++){const h=Math.atan2(S.tx[i],S.tz[i]);let d=h-pv;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;hd[i]=hd[i-1]+d;pv=h;}
   const W=Math.max(6,Math.round(110/DS)),dH=i=>hd[Math.min(NS-1,i+W)]-hd[Math.max(0,i-W)];let last=-1e9,n=0;
   for(let i=W;i<NS-W&&n<CY_V3.rochersMax;i++){const d=Math.abs(dH(i));if(d<.5||occ[i])continue;if(d<Math.abs(dH(i-1))||d<Math.abs(dH(i+1)))continue;
     if(i*DS-last<260||S.zL[i]<.3||S.zS[i]>.3)continue;
     if(r()>CY_V3.rochers){last=i*DS;continue;}
     const n9=dirIn(Math.max(0,i-W),Math.min(NS-1,i+W));if(!n9)continue;const big=r()<.62,rN=(big?11+r()*12:20+r()*16)*K4,ht=(big?70+r()*120:24+r()*40)*K4;
     if(aiguille(i,n9[0],n9[1],rN,ht,big?'aiguille':'rocher')){n++;last=i*DS;}}}
  // les boîtes des ouvrages (le rejet rapide de la collision)
  for(const T of out.toits){if(T.bb)continue;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=ix(T.s0-20);i<=ix(T.s1+20);i++){x0=Math.min(x0,S.x[i]);x1=Math.max(x1,S.x[i]);z0=Math.min(z0,S.z[i]);z1=Math.max(z1,S.z[i]);}
    const mg=T.t==='bouchon'?T.W+20:RH+60;T.bb=[x0-mg,x1+mg,z0-mg,z1+mg];}
  return out;}

/* ---- LES OUVRAGES (à la pose, dans CY.grp : la matière du relief, ses strates, son ombre) ---- */
function cyV3Fr(s9,o){const S=CY.S,n=S.n,f=Math.max(0,Math.min(n-1.001,s9/S.ds)),i=Math.floor(f),u=f-i,j=Math.min(n-1,i+1);
  o.x=S.x[i]+(S.x[j]-S.x[i])*u;o.y=S.y[i]+(S.y[j]-S.y[i])*u;o.z=S.z[i]+(S.z[j]-S.z[i])*u;let tx=S.tx[i]+(S.tx[j]-S.tx[i])*u,tz=S.tz[i]+(S.tz[j]-S.tz[i])*u;const tl=Math.hypot(tx,tz)||1;o.tx=tx/tl;o.tz=tz/tl;return o;}
/* ===== LES PLAFONDS À L'ENDROIT (24/12/2026, Sacha : « il y a toujours des grisonnements ») =====
   VU en photo (graine 6, la nuit, 9 100 m) : le plafond de la GALERIE était pâle et taché de gris-vert, comme un camouflage. La matière est à double face, mais elle éclaire selon la normale :
   le bouchon des portes avait toutes ses faces à l'envers, et la galerie une fois sur deux (selon le côté de la falaise). Leur plafond, normale vers le HAUT, prenait la lumière du ciel et
   le MAQUIS des replats. Chaque face regarde maintenant dehors, depuis le milieu de son bloc. Même géométrie, mêmes triangles. `?sans=cyenvers` = avant. */
const CY_ENVERS=!/[?&]sans=([^&]*,)?cyenvers(,|&|$)/.test(location.search);
/* ===== LA FALAISE ENTIÈRE (25/12/2026, Sacha : « il y a une mauvaise connexion entre le tunnel et le reste des parois ») =====
   VU (graines 3 et 9, de 700 à 300 m avant le tunnel) et MESURÉ : la gorge se ferme en travers 10 à 30 m DEVANT la bouche, et la fente où passe le tube monte jusqu'au plateau, 1 000 m plus haut. Le bouchon
   n'en fermait que les 160 à 250 premiers mètres, et en retrait : un panneau aux bords droits, une marche pâle sur son côté, et au-dessus l'autre bout de la gorge, coupé net par la fente.
   CORRIGÉ : la bouche avance jusqu'au nu de la falaise (le tube s'allonge d'autant ; sa collision et sa lumière suivent), et un RIDEAU DE ROCHE ferme la fente jusqu'au plateau. Il prolonge la falaise, mesurée
   des deux côtés à une dizaine de hauteurs, la déborde de 3 m, puis y rentre DROIT (70 m de fond en 14 m de large : CY_RIDD, CY_RIDO). VU au premier essai, où il s'y enfonçait en pente douce (15°) : de 500 à
   300 m, le téléphone ne sait plus lequel des deux est devant (2 à 4 m de grain dans la profondeur) et le raccord se dentelait en peigne, qui bougeait en avançant. À angle droit, la rencontre est un trait net,
   et les colonnes qui plongent gardent la lumière de la face : il ne se voit pas. La même matière que le bouchon qu'il remplace (~1 500 triangles par bouche contre ~6 000), et le plein soleil des parois
   (une normale de longueur 2 : voir CY_MVS). `?sans=cyfalaise` = l'avant. */
const CY_FALAISE=!/[?&]sans=([^&]*,)?cyfalaise(,|&|$)/.test(location.search),CY_FALD=[4,12,22,34,48,64,84],CY_RIDD=[4,12,22,28,31,36,42],CY_RIDO=[3,3,3,3,-12,-40,-70];
function cyFalaise(iv,e){if(iv.fal&&iv.fal[e])return iv.fal[e];iv.fal=iv.fal||[];const o=cyV3Fr(iv[e],{}),sg=e?1:-1,rx=o.tz,rz=-o.tx,H=(u,f)=>cyHauteur(o.x+o.tx*sg*f+rx*u,o.z+o.tz*sg*f+rz*u)-o.y; /* u : en travers de la route ; f : vers le dehors, depuis la bouche */
  let yr=1e9;for(const c of [-1,1]){let m=-1e9;for(let u=110;u<=290;u+=20)m=Math.max(m,H(c*u,-10));yr=Math.min(yr,m);} /* le plateau : le plus bas des deux bords */
  const R9={o:o,sg:sg,rx:rx,rz:rz,yr:yr,F:0,K:null};iv.fal[e]=R9;if(!(yr>140))return R9;
  const Y=[0,60,120,190,280];for(const q of [.42,.55,.68,.8,.9,.97])if(yr*q>Y[Y.length-1]+40)Y.push(yr*q);while(Y[Y.length-1]>yr-20)Y.pop();
  const K=Y.map(y=>{const r={y:y,w:[0,0],f:[null,null],F:0};let tous=[];
    for(const q of [0,1]){const c=q?1:-1;let u=44;while(u<240&&H(c*u,-8)<y)u+=4;r.w[q]=u; /* la paroi de la fente, derrière l'angle */
      const f=CY_FALD.map(d=>{const v=c*(u+d);if(H(v,60)>=y)return NaN;let a=57;while(a>-8&&H(v,a)<y)a-=3;return a;}),b=f.filter(v=>v===v);
      if(b.length>=5){for(let i=0;i<7;i++)if(!(f[i]===f[i]))f[i]=b[b.length-1];r.f[q]=f.map((v,i)=>(f[Math.max(0,i-1)]+v+f[Math.min(6,i+1)])/3);tous=tous.concat(f.slice(0,5));}} /* une falaise en travers ; sinon la paroi file vers celui qui arrive : un angle rentrant */
    tous.sort((a,b)=>a-b);r.F=tous.length?Math.max(0,Math.min(45,tous[Math.floor(tous.length*.8)]+3)):0;return r;});
  for(let k=1;k<K.length;k++)K[k].F=Math.min(K[k].F,K[k-1].F+4); /* elle penche en arrière, comme les parois : jamais de surplomb franc */
  R9.K=K;R9.F=Math.round(Math.max(K[0].F,K[1].F,K[2].F));return R9;}
/* l'intervalle du tube, avancé au nu de la falaise à ses deux bouts */
function cyAvance(iv){if(!CY_FALAISE||!CY_V3.on||!CY_VOUROC||!CY_TEX||!CY.Z||!(iv[1]-iv[0]>60))return iv;try{const a=cyFalaise(iv,0),b=cyFalaise(iv,1);return [Math.max(4,iv[0]-a.F),Math.min(L-4,iv[1]+b.F)];}catch(e){console.warn('canyon : falaise',e);return iv;}}
/* le rideau d'une bouche, ajouté à P (positions) et I (triangles). Colonnes : 8 de chaque côté (de l'angle jusque dans la roche), 7 entre les deux */
function cyRideau(A9,P,I,T){const K=A9.K,o=A9.o,sg=A9.sg,bas=u=>T?T.hc-.4+T.hk*Math.max(0,1-u*u/(T.W*T.W)):66,y0=bas(1e9),m9=Math.max(3,Math.ceil((A9.yr-y0)/27)),n=T?m9+1:m9,NC=23,b0=P.length/3;let C0=null; /* T : une PORTE (sans tube) ; son rideau part de l'arc du plafond */
  const rang=j=>!T?Math.min(j,n)/n:j<1?0:j<2?6/(A9.yr-y0):Math.min(1,(j-1)/m9);
  const cote=(r,q)=>{const c=q?1:-1,w=r.w[q],f=r.f[q],T=[];if(f){T.push([c*(w-6),r.F]);for(let i=0;i<7;i++){const d=CY_RIDD[i];let k9=0;while(k9<5&&CY_FALD[k9+1]<d)k9++;const t9=(d-CY_FALD[k9])/(CY_FALD[k9+1]-CY_FALD[k9]);T.push([c*(w+d),f[k9]+(f[k9+1]-f[k9])*t9+CY_RIDO[i]]);}T[1][1]=(T[0][1]+T[2][1])*.5;}
    else{const H=(u,f9)=>cyHauteur(o.x+o.tx*sg*f9+A9.rx*u,o.z+o.tz*sg*f9+A9.rz*u)-o.y;let u=12;while(u<w&&H(c*u,r.F)<r.y)u+=4;T.push([c*(u-6),r.F]);for(let i=1;i<8;i++)T.push([c*(u+5*i),r.F-i]);} /* la paroi qui file : le rideau y entre droit */
    return T;};
  const G=K.map(r=>[cote(r,0),cote(r,1)]);
  const pose=(u,y,f)=>P.push(o.x+o.tx*sg*f+A9.rx*u,o.y+y,o.z+o.tz*sg*f+A9.rz*u);
  for(let j=0;j<=n+1;j++){const q9=rang(j),y=y0+(A9.yr-y0)*q9,z9=T?Math.min(1,(y-y0)/60):1;let k=0;while(k<K.length-2&&K[k+1].y<y)k++;const v=Math.max(0,(y-K[k].y)/(K[k+1].y-K[k].y)),L9=[];
    for(const q of [0,1])L9.push(G[k][q].map((a,i)=>{const b=G[k+1][q][i];return [a[0]+(b[0]-a[0])*v,a[1]+(b[1]-a[1])*v];}));
    const g=L9[0],d=L9[1],C=g.slice().reverse();for(let i=1;i<=7;i++){const t=i/8,u=g[0][0]+(d[0][0]-g[0][0])*t,h9=cyNz((o.x+u)/310+sg*.3,(o.z+y)/260,2)-.5;C.push([u,g[0][1]+(d[0][1]-g[0][1])*t+7*z9*h9*Math.sin(Math.PI*t)]);}for(const a of d)C.push(a);if(!j)C0=C;
    C.forEach((a,i)=>{const cr=j>=n?10*(cyNz((o.x+a[0])/190,(o.z+a[0])/190,3)-.5)-4:0,b9=T&&!j&&(i<7||i>15)?1:0,y9=T?bas(a[0])+(A9.yr-bas(a[0]))*q9+2.5*b9:y;pose(a[0],y9+cr,j>n?(T?-(T.s1-T.s0)/2-1:a[1]-46):a[1]-15*b9);});} /* la crête ondule comme le bord du plateau, et part en arrière (une porte : jusqu'au milieu de l'aileron) ; le bas d'une porte, de part et d'autre de l'ouverture, rentre dans la roche, au-dessus du plafond */
  for(let j=0;j<=n;j++)for(let i=0;i<NC-1;i++){const a=b0+j*NC+i,b=a+1,c=a+NC,d=c+1;if(sg<0)I.push(a,c,b,b,c,d);else I.push(a,b,c,b,d,c);}
  return [b0,n+2,NC,C0];}
function cyRideauGeo(T){if(!CY_FALAISE)return null;let iv=null;if(!T.tube){if(CY_PORTE&&T.s1-T.s0>30)iv=T.iv9=T.iv9||[T.s0,T.s1];}else if(CY.vou){const L9=Array.isArray(CY.vou[0])?CY.vou:[CY.vou];iv=L9.find(v=>Math.abs(v[0]-T.s0)<1&&Math.abs(v[1]-T.s1)<1);}if(!iv)return null;
  const a=cyFalaise(iv,0),b=cyFalaise(iv,1);if(!a.K||!b.K)return null;T.yc=Math.min(a.yr+a.o.y,b.yr+b.o.y);T.av=[a.F,b.F];const P=[],I=[],t9=T.tube?null:T,R9=[cyRideau(a,P,I,t9),cyRideau(b,P,I,t9)],np=P.length/3;if(t9)cyPlafond(T,[a,b],R9,P,I);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
  {const N=g.attributes.normal.array;for(const r of R9)for(let j=0;j<r[1];j++){const b9=(r[0]+j*r[2])*3;for(let i=0;i<4;i++)for(let k=0;k<3;k++){N[b9+i*3+k]=N[b9+12+k];N[b9+(22-i)*3+k]=N[b9+54+k];}
    if(t9)for(const r of R9)for(let j=0;j<2;j++)for(let i=0;i<23;i++)if(i<7||i>15)for(let k=0;k<3;k++)N[(r[0]+j*r[2]+i)*3+k]=N[(r[0]+2*r[2]+i)*3+k];}} /* les colonnes qui plongent gardent la lumière de la face : pas de trait au raccord */
  cyParoi(g,np);g.computeBoundingSphere();return g;}
/* ===== LA PORTE AUSSI (25/12/2026, le même défaut que le tunnel, en plus petit) ===== VU (graine 8, matin, s 1950 à 2150) : le bouchon d'une porte de grès était un panneau plat, tout droit : 7 m devant l'aileron en haut
   d'un côté, 9 m derrière de l'autre ; des bords verticaux et des bandes décalées. CORRIGÉ : le même rideau que le tunnel, descendu jusqu'à l'arc du plafond, et le plafond va d'un rideau à l'autre.
   `?sans=cyporte` = l'avant. */
const CY_PORTE=!/[?&]sans=([^&]*,)?cyporte(,|&|$)/.test(location.search);
function cyPlafond(T,A,R9,P,I){const NA=12,o={},b0=P.length/3,n=Math.max(2,Math.ceil((T.s1-T.s0)/8));let nr=0;
  const bout=(A9,C)=>{for(let a=0;a<=NA;a++){const u=Math.max(C[7][0]-1,Math.min(C[15][0]+1,(-1+2*a/NA)*T.W)),e=u/T.W;let k=7;while(k<14&&C[k+1][0]<u)k++;const v=Math.max(0,Math.min(1,(u-C[k][0])/(C[k+1][0]-C[k][0]))),f=Math.max(.5,C[k][1]+(C[k+1][1]-C[k][1])*v-.3);
    P.push(A9.o.x+A9.o.tx*A9.sg*f+A9.rx*u,A9.o.y+T.hc+T.hk*(1-e*e),A9.o.z+A9.o.tz*A9.sg*f+A9.rz*u);}nr++;};
  bout(A[0],R9[0][3]);for(let k=0;k<=n;k++){cyV3Fr(T.s0+(T.s1-T.s0)*k/n,o);for(let a=0;a<=NA;a++){const e=-1+2*a/NA;P.push(o.x+o.tz*e*T.W,o.y+T.hc+T.hk*(1-e*e),o.z-o.tx*e*T.W);}nr++;}bout(A[1],R9[1][3]);
  for(let k=0;k<nr-1;k++)for(let q=0;q<NA;q++){const a=b0+k*(NA+1)+q,b=a+1,c=a+NA+1,d=c+1;if(CY_ENVERS)I.push(a,b,c,b,d,c);else I.push(a,c,b,b,c,d);}}
/* une normale de longueur 2 = une PAROI : elle prend le soleil comme le relief (voir CY_MVS) */
function cyParoi(g,np){const N=g.attributes.normal;if(CY_FALAISE&&N)for(let i=0,n=np?np*3:N.array.length;i<n;i++)N.array[i]*=2;return g;}
/* le BOUCHON d'une porte : la fente de l'aileron fermée au-dessus du tunnel — un plafond voûté (hc au bord, hc + hk au milieu), deux flancs pris dans la roche (±W), un dessus au sommet de l'aileron */
function cyBouchonGeo(T){const n=Math.max(2,Math.ceil((T.s1-T.s0)/6)),NA=12,R=NA+3,P=[],I=[],o={},ce=[];
  for(let k=0;k<=n;k++){cyV3Fr(T.s0+(T.s1-T.s0)*k/n,o);const rx=o.tz,rz=-o.tx,pt=(lat,y)=>{P.push(o.x+rx*lat,y,o.z+rz*lat);};
    pt(-T.W,T.yt);for(let a=0;a<=NA;a++){const e=-1+2*a/NA;pt(e*T.W,o.y+T.hc+T.hk*(1-e*e));}pt(T.W,T.yt);}
  for(let k=0;k<n;k++)for(let q=0;q<R;q++){const a=k*R+q,b=k*R+(q+1)%R,c=a+R,d=b+R;if(CY_ENVERS)I.push(a,b,c,b,d,c);else I.push(a,c,b,b,c,d);}
  for(const k of [0,n]){const ci=P.length/3;cyV3Fr(T.s0+(T.s1-T.s0)*k/n,o);P.push(o.x,(T.yt+o.y+T.hc+T.hk)*.5,o.z);for(let q=0;q<R;q++)if(CY_ENVERS&&!k)I.push(ci,k*R+(q+1)%R,k*R+q);else I.push(ci,k*R+q,k*R+(q+1)%R);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);const g2=g.toNonIndexed();g.dispose();g2.computeVertexNormals();g2.computeBoundingSphere();return g2;}
/* la GALERIE : le toit (de la falaise à 13 m au-delà du bord, son bord extérieur plus mince), le seuil sous le bord de la dalle, les piliers tous les P m côté vide */
function cyGalerieGeo(T){const P=[],I=[],o={},RH=ROAD_HALF,TH=THICK,cs=T.cs,n=Math.max(2,Math.ceil((T.s1-T.s0)/6)),Li=cs*(RH+34),Lo=-cs*(RH+13),Ls=-cs*(RH-4),hb=T.hb,ht=T.ht;
  const at=(lat,up)=>[o.x+o.tz*lat,o.y+up,o.z-o.tx*lat],quad=(a,b,c,d,m)=>{const q=P.length/3;if(CY_ENVERS&&m){const u0=b[0]-a[0],u1=b[1]-a[1],u2=b[2]-a[2],v0=c[0]-a[0],v1=c[1]-a[1],v2=c[2]-a[2];if((u1*v2-u2*v1)*((a[0]+c[0])*.5-m[0])+(u2*v0-u0*v2)*((a[1]+c[1])*.5-m[1])+(u0*v1-u1*v0)*((a[2]+c[2])*.5-m[2])<0){const t=b;b=d;d=t;}}P.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2],d[0],d[1],d[2]);I.push(q,q+1,q+2,q,q+2,q+3);};
  const mil=(...L)=>{const m=[0,0,0];for(const p of L)for(let i=0;i<3;i++)m[i]+=p[i]/L.length;return m;}; /* le milieu d'un bloc : ses faces regardent dehors */
  let pr=null;
  for(let k=0;k<=n;k++){cyV3Fr(T.s0+(T.s1-T.s0)*k/n,o);const c={ib:at(Li,hb+3),ob:at(Lo,hb),ot:at(Lo,hb+ht*.7),it:at(Li,hb+ht+8),si:at(Ls,-TH-.5),so:at(Lo,-TH-.5),sb:at(Lo,-TH-9),sib:at(Ls,-TH-9)};
    if(pr){const mt=mil(pr.ib,pr.ob,pr.ot,pr.it,c.ib,c.ob,c.ot,c.it),ms=mil(pr.si,pr.so,pr.sb,pr.sib,c.si,c.so,c.sb,c.sib);quad(pr.ib,pr.ob,c.ob,c.ib,mt);quad(pr.ob,pr.ot,c.ot,c.ob,mt);quad(pr.ot,pr.it,c.it,c.ot,mt);quad(pr.si,pr.so,c.so,c.si,ms);quad(pr.so,pr.sb,c.sb,c.so,ms);quad(pr.sb,pr.sib,c.sib,c.sb,ms);}
    pr=c;
    if(k===0||k===n){const f=k?-3:3,dd=p=>[p[0]+o.tx*f,p[1],p[2]+o.tz*f];quad(c.ib,c.ob,c.ot,c.it,dd(mil(c.ib,c.ob,c.ot,c.it)));quad(c.si,c.so,c.sb,c.sib,dd(mil(c.si,c.so,c.sb,c.sib)));}}
  for(let k=0;;k++){const sp=T.s0+T.P*(k+.5);if(sp>T.s1-T.P*.4)break;cyV3Fr(sp,o);const ax=o.tx,az=o.tz,bx=o.tz,bz=-o.tx,y0=o.y-TH-9,y1=o.y+hb+1,
      v=(al,lat,y)=>[o.x+ax*al+bx*lat,y,o.z+az*al+bz*lat],a0=-cs*(RH+3),a1=-cs*(RH+12),w=5.5;
    const c000=v(-w,a0,y0),c100=v(w,a0,y0),c010=v(-w,a1,y0),c110=v(w,a1,y0),c001=v(-w,a0,y1),c101=v(w,a0,y1),c011=v(-w,a1,y1),c111=v(w,a1,y1);
    const mp=mil(c000,c100,c010,c110,c001,c101,c011,c111);quad(c000,c100,c101,c001,mp);quad(c010,c110,c111,c011,mp);quad(c000,c010,c011,c001,mp);quad(c100,c110,c111,c101,mp);quad(c000,c100,c110,c010,mp);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);const g2=g.toNonIndexed();g.dispose();g2.computeVertexNormals();g2.computeBoundingSphere();return g2;}
/* le PONT NATUREL : un tube de grès à section arrondie le long de sa courbe (dans le plan vertical de la route), plus épais aux culées */
function cyPontGeo(T){const P=T.P,NR=16,pos=[],idx=[],rg=mulberry32(0xB0A7E5);
  for(let k=0;k<P.length;k++){const p=P[k],q=P[Math.min(P.length-1,k+1)],o=P[Math.max(0,k-1)];let tu=q.u-o.u,ty=q.y-o.y;const tl=Math.hypot(tu,ty)||1;tu/=tl;ty/=tl;
    const nu=-ty,ny=tu,e=Math.abs(p.u)/T.Ua,ab=1+1.4*e*e*e;
    for(let j=0;j<NR;j++){const an=j/NR*Math.PI*2,c=Math.cos(an),sn=Math.sin(an),sq=Math.pow(Math.abs(c),.55)*Math.sign(c),sq2=Math.pow(Math.abs(sn),.55)*Math.sign(sn),
        w=T.W*.5*ab*(1+.08*(rg()-.5)),t=T.T*.5*ab*(1+.10*(rg()-.5)),uu=p.u+nu*t*sq2,yy=p.y+ny*t*sq2,la=w*sq;
      pos.push(T.cx+T.ux*uu+T.lx*la,yy,T.cz+T.uz*uu+T.lz*la);}}
  for(let k=0;k<P.length-1;k++)for(let j=0;j<NR;j++){const a=k*NR+j,b=k*NR+(j+1)%NR,c=a+NR,d=b+NR;idx.push(a,b,c,b,d,c);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();return g;}
function cyToits(){CY.toitsN=0;const L9=CY.toits;if(!L9||!L9.length||!CY.grp||!CY.S)return;const M9=cyMonuMats();
  for(const T of L9){let g=null;try{g=T.t==='bouchon'?cyRideauGeo(T)||cyBouchonGeo(T):T.t==='galerie'?cyGalerieGeo(T):T.t==='pont'?cyPontGeo(T):null;}catch(e){console.warn('canyon : ouvrage',T.t,e);}
    if(!g)continue;const m=new THREE.Mesh(T.t==='pont'?g:cyPlein(g),T.t==='pont'?M9.a:M9.b);m.name='ouvrage '+T.t;m.userData.jeter=1;if(T.t!=='pont')m.userData.abri=[T.s0,T.s1];m.matrixAutoUpdate=false;m.updateMatrix();CY.grp.add(m);CY.toitsN++;}}
/* EN VOL : la roche des ouvrages tue (canyonHeurt, cinq points de la caisse) — un rejet par boîte, puis le repère de la route au plus près */
const CY_V3O={},CY_AV0=[0,0];
function cyToitHeurt(p){const L9=CY.toits;if(!L9||!L9.length||!CY.S)return false;const S=CY.S,RH=ROAD_HALF,TH=THICK;
  for(let q=0;q<L9.length;q++){const T=L9[q];if(T.bb&&(p.x<T.bb[0]||p.x>T.bb[1]||p.z<T.bb[2]||p.z>T.bb[3]))continue;
    if(T.t==='pont'){const dx=p.x-T.cx,dz=p.z-T.cz,u=dx*T.ux+dz*T.uz,la=dx*T.lx+dz*T.lz;if(Math.abs(u)>T.Ua)continue;
      const f=(u+T.Ua)/(2*T.Ua)*(T.P.length-1),k=Math.max(0,Math.min(T.P.length-2,Math.floor(f))),w=f-k,yc=T.P[k].y+(T.P[k+1].y-T.P[k].y)*w,e=Math.abs(u/T.Ua),ab=1+1.4*e*e*e;
      if(Math.abs(la)<T.W*.5*ab+1&&Math.abs(p.y-yc)<T.T*.5*ab+1)return true;continue;}
    const i0=Math.max(0,Math.floor((T.s0-14)/S.ds)),i1=Math.min(S.n-1,Math.ceil((T.s1+14)/S.ds));let bi=-1,bd=1e18;
    for(let i=i0;i<=i1;i++){const dx=p.x-S.x[i],dz=p.z-S.z[i],d=dx*dx+dz*dz;if(d<bd){bd=d;bi=i;}}
    if(bi<0)continue;const o=cyV3Fr(bi*S.ds,CY_V3O),s9=bi*S.ds+(p.x-o.x)*o.tx+(p.z-o.z)*o.tz;cyV3Fr(s9,o);const lat=(p.x-o.x)*o.tz-(p.z-o.z)*o.tx,up=p.y-o.y;
    if(T.t==='bouchon'){const v9=T.av&&!T.tube?T.av:CY_AV0;if(s9<T.s0-1-v9[0]||s9>T.s1+1+v9[1]||Math.abs(lat)>T.W)continue;const e=lat/T.W;if(up>T.hc+T.hk*(1-e*e)-1.6&&p.y<(T.yc||T.yt)+2)return true;continue;}
    if(T.t==='galerie'){if(s9<T.s0-1||s9>T.s1+1)continue;const lc=lat*T.cs; /* + : vers la falaise */
      if(up>T.hb-1.4&&up<T.hb+T.ht+10&&lc>-(RH+14)&&lc<RH+40)return true;                                    // le toit
      if(lc<-(RH-5)&&lc>-(RH+14)&&up>-TH-10&&up<-TH+.5)return true;                                           // le seuil (sous le bord de la dalle)
      if(lc<-(RH+2)&&lc>-(RH+13)&&up>-TH-10&&up<T.hb+2){const k=Math.round((s9-T.s0)/T.P-.5),sp=T.s0+T.P*(k+.5);if(k>=0&&sp<=T.s1-T.P*.4&&Math.abs(s9-sp)<6.6)return true;} // un pilier
      continue;}}
  return false;}
/* la lumière sous les ouvrages : 1 dehors, `ombre` dedans (fondu sur 24 m aux deux bouches) */
/* ===== LA PLUIE NE TOMBE PLUS DANS LE TUNNEL (25/12/2026) ===== VU (graine 12, pluie, s 9113 à 9932) : les gouttes tombaient à travers le toit du tunnel, sur toute sa longueur. La pluie sait s'éteindre sous les
   toits de la ville (villeAbri, continuite.js) ; elle demande maintenant aussi au canyon : 1 quand l'œil (16 m derrière la caisse) est dans le tube, sous la galerie ou dans le tunnel d'arrivée. `?sans=cysec` = l'avant. */
const CY_SEC=!/[?&]sans=([^&]*,)?cysec(,|&|$)/.test(location.search);
function cySec(){if(!CY_SEC||!CY.on)return 0;const q=s-16;if(CY.vouT)for(const V of CY.vouT)if(q>V.s0+6&&q<V.s1-6)return 1;
  if(CY.toits)for(const T of CY.toits)if(T.t==='galerie'&&q>T.s0+6&&q<T.s1-6)return 1;return CY.tunT&&q>CY.tunT.s0+6?1:0;}
function cyToitOmbre(s9){const L9=CY.toits;if(!L9||!L9.length)return 1;let k=1;for(const T of L9){const a9=T.s0-(T.av?T.av[0]:0),b9=T.s1+(T.av?T.av[1]:0);if(T.ombre==null||s9<a9||s9>b9)continue;const d=Math.min(s9-a9,b9-s9),f=Math.min(1,d/24);k=Math.min(k,1-(1-T.ombre)*f);}return k;}
/* ===== LA PHRASE DU MUR (2026-11-13, Sacha, après avoir joué : « aucune torsade, ça n'exploite pas du tout les murs, à l'endroit, à l'envers » ; la supervision : « le canyon se ride
   par ses murs ») — sur CHAQUE route : un plat au fond de la gorge serrée → la dalle MONTE sur la paroi (85° : le plan de roche des murs se pose derrière elle, le vide dessous) →
   elle entre dans le TUNNEL percé sous le bouchon de roche qui ferme la gorge et y passe TÊTE EN BAS → elle ressort sur l'AUTRE paroi (`traversee`) ou sur la MÊME (`arche` :
   le demi-tour sous l'arche) → elle redescend au fond. Le roulis tourne à vitesse CONSTANTE (rampes linéaires adoucies sur 15 % : ≤ ~44°/s ressentis, la charte R3) ; les tenues
   sont des temps de jeu. L'envers dure ~7 s (la charte R13 : ≥ 6 % de chaque route), le tunnel ne couvre que la partie au-delà de la verticale.
   cyPhraseCles(v) : les clés [durée (s, à la vitesse ressentie), angle visé (°)] depuis 0° ; cyPhraseAngle : l'angle à x m du début ; cyPhraseBank : le roulis de la route. */
function cyPhraseCles(v){const W=CY_V3.phrW,R=CY_V3.phrR/1.18,r=d=>Math.abs(d)/R; /* une rampe : l'angle / la vitesse moyenne (le pic vaut 1,18 × la moyenne) */
  const K=[[CY_V3.phrSol,0],[r(W),W],[CY_V3.phrMur,W],[r(180-W),180],[CY_V3.phrEnv,180]];
  if(v==='arche')K.push([r(180-W),W],[CY_V3.phrMur2,W],[r(W),0],[CY_V3.phrSol,0]);else K.push([r(180-W),360-W],[CY_V3.phrMur2,360-W],[r(W),360],[CY_V3.phrSol,360]);
  return K;}
function cyPhraseAngle(K,vP,x){let t0=0,a0=0;for(const k of K){const L9=k[0]*vP;if(x<=t0+L9){const u=L9>0?(x-t0)/L9:1,e=.15,f=u<e?u*u/(2*e*(1-e)):u>1-e?1-(1-u)*(1-u)/(2*e*(1-e)):(u-e/2)/(1-e);return a0+(k[1]-a0)*f;}t0+=L9;a0=k[1];}return a0;}
function cyPhraseBank(C,i0,i1,sg,v,vP){const n=C.length,sc=new Float32Array(n),N=[],B9=new Float32Array(n),K=cyPhraseCles(v);for(let i=1;i<n;i++)sc[i]=sc[i-1]+Math.hypot(C[i].x-C[i-1].x,C[i].z-C[i-1].z);
  for(let i=0;i<n;i++){const a9=C[Math.max(0,i-1)],c9=C[Math.min(n-1,i+1)],tl=Math.hypot(c9.x-a9.x,c9.z-a9.z)||1,tx=(c9.x-a9.x)/tl,tz=(c9.z-a9.z)/tl,d=i<=i0?0:cyPhraseAngle(K,vP,sc[i]-sc[i0]),b=sg*d/57.2958;B9[i]=b;
    N.push(new THREE.Vector3(-tz*Math.sin(b),Math.cos(b),tx*Math.sin(b)));}
  return {N:N,b:B9,maxDeg:180,mur:0,de:Math.round(sc[i0]),a:Math.round(sc[i1]),W:0,kref:0};}
/* le DÉVERS PARTOUT : la courbure de la route, lissée comme celle des murs, pliée par un tanh — `doux`° au plus pour un virage serré (rayon ~2 RMIN), la moitié pour un grand */
function cyDouxBank(C,VW){const n=C.length,sc=new Float32Array(n),kap=new Float32Array(n),hh=new Float32Array(n),b=new Float32Array(n),RM=CY.rmin||1.08*(40+.3*VW),mx=CY_V3.doux*Math.PI/180;
  for(let i=1;i<n;i++)sc[i]=sc[i-1]+Math.hypot(C[i].x-C[i-1].x,C[i].z-C[i-1].z);
  for(let i=0;i<n;i++){const a9=C[Math.max(0,i-1)],b9=C[Math.min(n-1,i+1)];hh[i]=Math.hypot(b9.x-a9.x,b9.z-a9.z)/2||1;}
  for(let i=1;i<n-1;i++){const ax=C[i].x-C[i-1].x,az=C[i].z-C[i-1].z,bx=C[i+1].x-C[i].x,bz=C[i+1].z-C[i].z,la=Math.hypot(ax,az)||1,lb=Math.hypot(bx,bz)||1;
    kap[i]=Math.asin(Math.max(-1,Math.min(1,(ax*bz-az*bx)/(la*lb))))/((la+lb)/2);}
  const W9=Math.max(60,1.2*RM),kl=cyMurLisse(cyMurLisse(kap,sc,hh,W9),sc,hh,W9); /* la fenêtre du lissage suit le RAYON des courbes (à 3,8 × 0,35 × la croisière : 453 m au palier 20, les S s'y annulaient — 12-16 s « à plat ») */
  for(let i=0;i<n;i++)b[i]=mx*Math.tanh(kl[i]*(CY_V3.douxK||1.9)*RM);return b;} /* douxK : le gain — à 1,9, les grandes courbes restaient sous 15° (« à plat » : 10-13 s d'affilée) */
/* ---- LA CONSOLE ---- */
window.dbgCanyonV3=function(k,a){
  if(!CY.on)return 'pas de canyon';const T9=CY.toits||[],R9=CY.rel||[];
  if(k==='test'){ /* chaque ouvrage contre des points dont on connaît la réponse : dedans (la route, la fenêtre) → libre ; la roche (plafond, pilier, arche) → dure */
    const res=[],o={},pt=(s9,lat,up)=>{cyV3Fr(s9,o);return {x:o.x+o.tz*lat,y:o.y+up,z:o.z-o.tx*lat};},RH=ROAD_HALF,TH=THICK;let faux=0;
    const ok=(nom,p,att)=>{const v=cyToitHeurt(p);if(v!==att)faux++;res.push([nom,v===att?'ok':'FAUX']);};
    for(const T of T9){const m=(T.s0+T.s1)/2;
      if(T.t==='bouchon'){ok('bouchon route',pt(m,0,3),false);ok('bouchon bord',pt(m,RH-1,4),false);ok('bouchon plafond',pt(m,0,T.hc+T.hk+3),true);ok('bouchon plafond bord',pt(m,RH,T.hc+T.hk+2),true);ok('bouchon avant',pt(T.s0-30,0,T.hc+T.hk+3),false);}
      if(T.t==='galerie'){const sp=T.s0+T.P*.5;ok('galerie route',pt(m,0,3),false);ok('galerie toit',pt(m,0,T.hb+3),true);ok('galerie pilier',pt(sp,-T.cs*(RH+7),6),true);
        ok('galerie fenêtre',pt(sp+T.P*.5,-T.cs*(RH+7),6),false);ok('galerie seuil',pt(m,-T.cs*(RH+6),-TH-4),true);}
      if(T.t==='pont'){const p=T.P[Math.floor(T.P.length/2)];ok('pont arche',{x:p.x,y:p.y,z:p.z},true);ok('pont route',pt(m,0,3),false);ok('pont à côté',{x:p.x+T.lx*(T.W+30),y:p.y,z:p.z+T.lz*(T.W+30)},false);}}
    return {faux:faux,n:res.length,res:res};}
  if(k==='rel'){const f=R9[a|0];if(!f)return null;return Object.assign({},f,{sol:Math.round(cyHauteur(f.x,f.z))});}
  if(k==='car'){const p=carGroup.position;return {x:+p.x.toFixed(1),y:+p.y.toFixed(1),z:+p.z.toFixed(1),mode:mode,s:Math.round(s),sol:+cyHauteur(p.x,p.z).toFixed(1)};} /* (banc) la caisse : où elle est, au-dessus de quoi */
  return {n:CY.v3n||{},rel:R9.length,ouvrages:T9.map(function(T){return {t:T.t,s0:Math.round(T.s0),s1:Math.round(T.s1)};}),maillages:CY.toitsN|0,
    rochers:R9.map(function(f){return [f.nom,f.s,Math.round(f.r||f.Lh),Math.round(f.yt-(CY.S?CY.S.y[Math.max(0,Math.min(CY.S.n-1,Math.round(f.s/CY.S.ds)))]:0))];})};};
