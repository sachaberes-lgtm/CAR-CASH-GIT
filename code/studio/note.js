/* ===== LE STUDIO, LES NOTES (2026-12-30, Sacha : « un mode studio où les gens pourront filmer leur truc ») =====
   En solo, chaque image de course laisse une ligne de CHIFFRES en mémoire : la pose de la caisse, sa vitesse, la nitro, la caméra du
   jeu. Ni image, ni envoi, ni disque : tout s'efface avec la page. Le Studio (studio/rejoue.js) rejoue ces lignes sous d'autres angles.
   · STU : l'écran ouvert (STU.on) et ce qu'il rejoue. STNO : les notes.
   · Le temps STNO.t est la somme des dt de la simulation : une pause ou un gel n'y laissent aucun trou.
   · Les lignes vivent dans STNO.NB blocs de 1024 (≈ 17 s chacun) qui se recyclent : le plus vieux bloc est réécrit, rien ne grossit.
   · Chaque route bâtie est notée (graine, palier VRAIMENT utilisé pour la bâtir, mémoire des routes, carte, météo) : c'est ce qui permet
     de la rebâtir au mètre près. Une route d'après portail se prépare d'avance, au palier du moment où elle se prépare, pas du passage.
   Éteint dans l'app (EN_APP), au multijoueur, à l'auto-école et au parc. ?sans=studio l'éteint partout. */
const STU_OK=!EN_APP&&!/[?&]sans=([^&]*,)?studio(,|&|$)/.test(location.search);
var STU={on:false,r9:null}; /* var : la taille de l'écran (applyDPR) se pose avant ce morceau, une const y ferait une erreur */
const STN_C=39,STN_L=1024;
const STNO={on:STU_OK,NB:72,bl:[],i:0,t:0,tl:-1,ml:-1,rl:-1,cp:-1,r:null,att:null,rid:0,routes:[],run:0,runs:[],ev:[],marq:[],lg:0,td:0,nv:0}; /* td : l'envol en cours · nv : les vols posés depuis la dernière visite au Studio (le chiffre du bouton) */
/* une ligne : 0 mode (0 sol, 1 vol, 2 casse) · 1 s · 2 lat · 3 vA · 4 face · 5 drapeaux · 6 glisse · 7-9 caisse · 10-13 son quaternion ·
   14-15 carrosserie x y · 16-17 carrosserie tangage, roulis · 18 boost · 19 élan · 20 km/h · 21-23 caméra · 24-27 son quaternion ·
   28 champ (celui d'un écran couché) · 29 route · 30 course · 31 volant · 32 roues · 33-34 écart à la route en vol · 35 son point · 36 caisse · 37 palier · 38 hauteur qui reste à descendre au sol */
const STN_D={NIT:1,BLEU:2,NINF:4,GAZ:8,DRIFT:16,FEVER:32,TRACE:64};
/* LA PARTIE D'ABORD : la moindre panne coupe les notes, jamais la course (elles sont prises dans la boucle, au départ et à chaque route bâtie) */
function stnKo(e){STNO.on=false;try{console.warn('studio, notes coupées',e);}catch(x){}}
function stnImage(dt,kmh){if(STNO.on&&!STU.on&&STNO.r&&!MULTI.on&&!PARK.on&&!TUTO.on&&!introD)try{stnLigne(dt,kmh);}catch(e){stnKo(e);}}
function stnLigne(dt,kmh){
  STNO.t+=dt;const m=mode==='fall'?1:mode==='boom'?2:0;
  if(m===STNO.ml&&STNO.r.id===STNO.rl&&STNO.t-STNO.tl<.0105)return; /* un écran à 120 ou 144 Hz : une image sur deux suffit au rejeu */
  const suite=STNO.i>0&&stnV(STNO.i-1,29)===STNO.r.id&&stnV(STNO.i-1,30)===STNO.run,pose=m===0&&STNO.ml===1; /* suite : même route, même course que la ligne d'avant */
  const P=stnPlace(m,pose),Z=carGroup.position,x=P.x-Z.x,y=P.y-Z.y,z=P.z-Z.z,vrai=pose&&suite&&stnChemin(P,Z);if(vrai)stnRaccord(x,y,z);
  if(m!==STNO.ml){if(m===1)STNO.td=STNO.t;else if(vrai&&STNO.t-STNO.td>1.2)STNO.nv++;}
  STNO.ml=m;STNO.rl=STNO.r.id;STNO.tl=STNO.t;
  const b=Math.floor(STNO.i/STN_L),k=STNO.i%STN_L;let B=STNO.bl[b%STNO.NB];
  if(!B)B=STNO.bl[b%STNO.NB]={b:-1,t:new Float64Array(STN_L),a:new Float32Array(STN_L*STN_C)};
  if(B.b!==b){B.b=b;if(b>=STNO.NB)stnOublie();}
  B.t[k]=STNO.t;const a=B.a,Q=carGroup.quaternion,X=carBody.position,R=carBody.rotation,C=camera.position,O=camera.quaternion;let o=k*STN_C;
  a[o++]=pose&&suite&&!vrai?2:m;a[o++]=m===1?lastNearS:s;a[o++]=lat;a[o++]=vA;a[o++]=side; /* une remise en place coupe le moment comme une casse */
  a[o++]=(nitroOn?1:0)|(nitroBlue?2:0)|(pwrNitroT>0?4:0)|(loop._wasUp?8:0)|(driftEnCours?16:0)|(fever>0?32:0)|(TRACE.r[0]?64:0);
  a[o++]=glisse9;a[o++]=P.x;a[o++]=P.y;a[o++]=P.z;a[o++]=Q.x;a[o++]=Q.y;a[o++]=Q.z;a[o++]=Q.w;
  a[o++]=X.x;a[o++]=X.y;a[o++]=R.x;a[o++]=R.z;a[o++]=boost;a[o++]=momT;a[o++]=kmh;
  a[o++]=C.x+x;a[o++]=C.y+y;a[o++]=C.z+z;a[o++]=O.x;a[o++]=O.y;a[o++]=O.z;a[o++]=O.w;a[o++]=FOV_TK===1?camera.fov:Math.atan(Math.tan(camera.fov*Math.PI/360)/FOV_TK)*360/Math.PI;
  a[o++]=STNO.r.id;a[o++]=STNO.run;a[o++]=steer;a[o++]=ROUES.v;a[o++]=curHOff;a[o++]=curLatOff;a[o++]=tryLand._bi==null?-1:tryLand._bi;a[o++]=level;a[o++]=engTier;a[o]=m===0?hopY:0;
  if(m===0&&suite&&STNO.cp>=0)stnAssiette(STNO.cp,Q);
  STNO.cp=vrai?STNO.i:-1;STNO.i++;}
/* LA PLACE DE LA CAISSE. À l'image du contact, le jeu est déjà « au sol » mais la caisse est encore là où la chute l'a menée : jusqu'à plusieurs mètres DANS la
   route quand elle tombe vite et que l'image est lente (31/12, mesuré sur de vraies parties). Il la recale à l'image suivante, puis lui fait remonter ses derniers
   60 cm en 0,15 s (levreY). En course, un clin d'œil ; au ralenti, la caisse et la caméra passaient au travers du bitume. La ligne note la place que la route donne. */
const STN_F={p:new THREE.Vector3(),t:new THREE.Vector3(),n:new THREE.Vector3(),b:new THREE.Vector3()},STN_P=new THREE.Vector3();
function stnPlace(m,pose){if(m===1&&!FX2.pivD&&fallPos.distanceToSquared(carGroup.position)<16)return fallPos; /* la tranche vient de repousser la caisse : sa place d'après le choc */
  if(!pose&&!(m===0&&levreY<0))return carGroup.position;
  frameAt(s,STN_F);const g=side<0?-1:1;if(!pose)return STN_P.copy(carGroup.position).addScaledVector(STN_F.n,-g*levreY);
  return STN_P.copy(STN_F.p).addScaledVector(STN_F.b,g*lat).addScaledVector(STN_F.n,g*((g<0?THICK:0)+hopY-BKB.enf));}
/* une vraie pose est sur le chemin de la chute (à six mètres près : le bord ramène la caisse) ; une remise en place (seconde chance) est ailleurs */
function stnChemin(P,Z){const i=STNO.i-1,X=stnV(i,7),Y=stnV(i,8),W=stnV(i,9),a=Z.x-X,b=Z.y-Y,c=Z.z-W,q=a*a+b*b+c*c,u=q>0?Math.max(0,Math.min(1,((P.x-X)*a+(P.y-Y)*b+(P.z-W)*c)/q)):0,
    x=X+a*u-P.x,y=Y+b*u-P.y,z=W+c*u-P.z,m=Math.max(30,(STNO.t-stnT(i))*700);return q<m*m&&x*x+y*y+z*z<36;}
/* LE RACCORD : ce que le jeu recale d'un coup à la pose se répartit sur le dernier tiers de seconde du vol, où ça ne se voit plus.
   · la place : posée tout au bord, la caisse est ramenée sur la route (deux mètres de côté, une marche à monter). Celle qui a percé la route garde sa
     descente franche jusqu'au contact
   · l'assiette : remise à plat d'une image à l'autre, un demi-tour entier quand elle se pose sous la route. Elle se lit à l'image d'après la pose. La caisse
     tourne autour de son milieu : autour de ses roues (son point d'attache), le toit passerait dans le bitume */
const STN_R=.34,STN_Q=[new THREE.Quaternion(),new THREE.Quaternion(),new THREE.Quaternion()],STN_M=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()];
function stnPoids(k,t){const u=1-(t-stnT(k))/STN_R;return stnV(k,0)===1&&stnV(k,29)===STNO.r.id&&u>0?u*u*(3-2*u):0;}
function stnBloc(k){return STNO.bl[Math.floor(k/STN_L)%STNO.NB].a;}
function stnAssiette(c,Q){const d=stnDebut(),D=STN_Q[0],P=STN_Q[1],q=(c%STN_L)*STN_C+10,A=stnBloc(c),hc=(CARS[level].h||1.3)*.5,M0=STN_M[0],M1=STN_M[1],M2=STN_M[2];
  if(c>d){const e=c-1;D.set(stnV(e,10),stnV(e,11),stnV(e,12),stnV(e,13));M0.set(0,hc,0).applyQuaternion(Q).sub(M1.set(0,hc,0).applyQuaternion(D));D.invert().premultiply(Q);
    for(let k=e;k>=d;k--){const w=stnPoids(k,stnT(c));if(!w)break;const B=stnBloc(k),o=(k%STN_L)*STN_C+7;
      P.set(B[o+3],B[o+4],B[o+5],B[o+6]);M1.set(0,hc,0).applyQuaternion(P);P.premultiply(STN_Q[2].set(0,0,0,1).slerp(D,w));M1.sub(M2.set(0,hc,0).applyQuaternion(P)).addScaledVector(M0,w);
      B[o]+=M1.x;B[o+1]+=M1.y;B[o+2]+=M1.z;B[o+3]=P.x;B[o+4]=P.y;B[o+5]=P.z;B[o+6]=P.w;}}
  A[q]=Q.x;A[q+1]=Q.y;A[q+2]=Q.z;A[q+3]=Q.w;}
function stnRaccord(x,y,z){const i=STNO.i-1,d=stnDebut();if(i<d||stnV(i,0)!==1)return;const n=STN_F.n,g=side<0?-1:1,h=g>0?stnV(i,33):-THICK-stnV(i,33),v=x*n.x+y*n.y+z*n.z;
  if(h>0&&v*g>0){x-=n.x*v;y-=n.y*v;z-=n.z*v;}
  for(let k=i;k>=d;k--){const w=stnPoids(k,STNO.t);if(!w)break;const A=stnBloc(k),q=(k%STN_L)*STN_C;
    A[q+7]+=x*w;A[q+8]+=y*w;A[q+9]+=z*w;A[q+21]+=x*w;A[q+22]+=y*w;A[q+23]+=z*w;}}
/* un bloc se recycle : les prises, les marques et les routes d'avant la plus vieille ligne partent avec lui */
function stnOublie(){const t0=stnT(stnDebut());let n=0;while(n<STNO.ev.length&&STNO.ev[n][0]<t0)n++;if(n)STNO.ev.splice(0,n);
  n=0;while(n<STNO.marq.length&&STNO.marq[n]<t0)n++;if(n)STNO.marq.splice(0,n);
  const r0=stnV(stnDebut(),29);while(STNO.routes.length>1&&STNO.routes[0].id<r0&&STNO.routes[0]!==STNO.r)STNO.routes.shift();}
function stnDebut(){return Math.max(0,(Math.floor((STNO.i-1)/STN_L)-STNO.NB+1)*STN_L);} /* la plus vieille ligne encore là */
function stnT(i){return STNO.bl[Math.floor(i/STN_L)%STNO.NB].t[i%STN_L];}
function stnV(i,c){return STNO.bl[Math.floor(i/STN_L)%STNO.NB].a[(i%STN_L)*STN_C+c];}
/* la dernière ligne à t ou avant (STNO.lg : la recherche repart de la précédente, le rejeu avance pas à pas) */
function stnCherche(t){let a=stnDebut(),b=STNO.i-1;const g=STNO.lg;
  if(g>=a&&g<b&&stnT(g)<=t){if(stnT(g+1)>t)return g;if(g+2<=b&&stnT(g+2)>t)return STNO.lg=g+1;a=g;}
  while(a<b){const m=(a+b+1)>>1;if(stnT(m)<=t)a=m;else b=m-1;}return STNO.lg=a;}
/* LA ROUTE : notée au moment où elle se bâtit (engTier est alors le palier de SA construction), posée quand la caisse y arrive */
function stnRouteNote(sd){if(STNO.on&&!STU.on)try{stnAttend(sd);}catch(e){stnKo(e);}}
function stnAttend(sd){const p=!!PREB.prend,zn=Math.max(0,(runStats.zones|0)-(LVL.tutoZ|0)),t=SF.tirage[zn];
  STNO.att={id:++STNO.rid,sd:sd,eng:engTier,mem:p?PREB.mem:rmPrend(),z:runStats.zones|0,tz:LVL.tutoZ|0,st:p?(PREB.dep?!!PREB.ctx:true):!!started,t:t?{carte:t.carte,meteo:t.meteo,teinte:t.teinte}:null,n:LVL.n};}
function stnRouteVa(){const r=STNO.att;STNO.att=null;if(r)try{stnArrive(r);}catch(e){stnKo(e);}}
function stnArrive(r){r.engP=engTier;r.bio=BIO.name;r.sig=stnSig();r.nom=LVL.cur?(LVL.cur.carte||LVL.cur.id):'';r.meteo=LVL.cur?(LVL.cur.meteo||''):'';
  STNO.r=r;STNO.routes.push(r);if(STNO.routes.length>60&&STNO.i===0)STNO.routes.shift();}
function stnSig(){const o=[NP,Math.round(L*100)/100];for(const u of [0,.13,.29,.5,.71,.88,1]){const p=pts[Math.round(u*(NP-1))];if(p)o.push(+p.x.toFixed(2),+p.y.toFixed(2),+p.z.toFixed(2));}return o;}
/* LA COURSE : la caisse et son habillage au départ (pour la rejouer même si le garage a changé depuis) */
function stnHabit(){const o={};for(const c of ['peinture','aile','trainee']){let i=0;try{i=Math.max(0,COSM[c].indexOf(cosm(c)));}catch(e){}o[c]=i;}return o;}
function stnCourse(){if(STNO.on&&!STU.on)try{STNO.run++;STNO.runs.push({id:STNO.run,car:level,hab:stnHabit(),t:STNO.t});if(STNO.runs.length>80)STNO.runs.shift();}catch(e){stnKo(e);}}
function stnPrise(p){if(STNO.on&&!STU.on&&STNO.r&&!MULTI.on)STNO.ev.push([STNO.t,p.s,p.lat,p.face]);} /* rien ici ne peut manquer */
/* MARQUER : le joueur garde l'instant (bouton de la pause, touche M) — le moment choisi passe en tête au Studio */
function stnMarque(){if(!STNO.on||STU.on||!STNO.i||!started||gameOver||MULTI.on||PARK.on||TUTO.on)return false;
  const n=STNO.marq.length;if(n&&STNO.t-STNO.marq[n-1]<.8)return true;STNO.marq.push(STNO.t);return true;}
window.dbgNotes=function(){return {on:STNO.on,lignes:STNO.i,debut:STNO.i?stnDebut():0,t:+STNO.t.toFixed(2),blocs:STNO.bl.length,ko:Math.round(STNO.bl.length*STN_L*(STN_C*4+8)/1024),routes:STNO.routes.map(function(r){return [r.id,r.nom,r.meteo,r.eng,r.z];}),courses:STNO.runs.length,prises:STNO.ev.length,marques:STNO.marq.length};};
