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
const STN_C=38,STN_L=1024;
const STNO={on:STU_OK,NB:72,bl:[],i:0,t:0,tl:-1,ml:-1,rl:-1,r:null,att:null,rid:0,routes:[],run:0,runs:[],ev:[],marq:[],lg:0,td:0,nv:0}; /* td : l'envol en cours · nv : les vols posés depuis la dernière visite au Studio (le chiffre du bouton) */
/* une ligne : 0 mode (0 sol, 1 vol, 2 casse) · 1 s · 2 lat · 3 vA · 4 face · 5 drapeaux · 6 glisse · 7-9 caisse · 10-13 son quaternion ·
   14-15 carrosserie x y · 16-17 carrosserie tangage, roulis · 18 boost · 19 élan · 20 km/h · 21-23 caméra · 24-27 son quaternion ·
   28 champ (celui d'un écran couché) · 29 route · 30 course · 31 volant · 32 roues · 33-34 écart à la route en vol · 35 son point · 36 caisse · 37 palier */
const STN_D={NIT:1,BLEU:2,NINF:4,GAZ:8,DRIFT:16,FEVER:32,TRACE:64};
/* LA PARTIE D'ABORD : la moindre panne coupe les notes, jamais la course (elles sont prises dans la boucle, au départ et à chaque route bâtie) */
function stnKo(e){STNO.on=false;try{console.warn('studio, notes coupées',e);}catch(x){}}
function stnImage(dt,kmh){if(STNO.on&&!STU.on&&STNO.r&&!MULTI.on&&!PARK.on&&!TUTO.on&&!introD)try{stnLigne(dt,kmh);}catch(e){stnKo(e);}}
function stnLigne(dt,kmh){
  STNO.t+=dt;const m=mode==='fall'?1:mode==='boom'?2:0;
  if(m===STNO.ml&&STNO.r.id===STNO.rl&&STNO.t-STNO.tl<.0105)return; /* un écran à 120 ou 144 Hz : une image sur deux suffit au rejeu */
  if(m!==STNO.ml){if(m===1)STNO.td=STNO.t;else if(m===0&&STNO.ml===1&&STNO.t-STNO.td>1.2)STNO.nv++;}
  STNO.ml=m;STNO.rl=STNO.r.id;STNO.tl=STNO.t;
  const b=Math.floor(STNO.i/STN_L),k=STNO.i%STN_L;let B=STNO.bl[b%STNO.NB];
  if(!B)B=STNO.bl[b%STNO.NB]={b:-1,t:new Float64Array(STN_L),a:new Float32Array(STN_L*STN_C)};
  if(B.b!==b){B.b=b;if(b>=STNO.NB)stnOublie();}
  B.t[k]=STNO.t;const a=B.a,P=carGroup.position,Q=carGroup.quaternion,X=carBody.position,R=carBody.rotation,C=camera.position,O=camera.quaternion;let o=k*STN_C;
  a[o++]=m;a[o++]=m===1?lastNearS:s;a[o++]=lat;a[o++]=vA;a[o++]=side;
  a[o++]=(nitroOn?1:0)|(nitroBlue?2:0)|(pwrNitroT>0?4:0)|(loop._wasUp?8:0)|(driftEnCours?16:0)|(fever>0?32:0)|(TRACE.r[0]?64:0);
  a[o++]=glisse9;a[o++]=P.x;a[o++]=P.y;a[o++]=P.z;a[o++]=Q.x;a[o++]=Q.y;a[o++]=Q.z;a[o++]=Q.w;
  a[o++]=X.x;a[o++]=X.y;a[o++]=R.x;a[o++]=R.z;a[o++]=boost;a[o++]=momT;a[o++]=kmh;
  a[o++]=C.x;a[o++]=C.y;a[o++]=C.z;a[o++]=O.x;a[o++]=O.y;a[o++]=O.z;a[o++]=O.w;a[o++]=FOV_TK===1?camera.fov:Math.atan(Math.tan(camera.fov*Math.PI/360)/FOV_TK)*360/Math.PI;
  a[o++]=STNO.r.id;a[o++]=STNO.run;a[o++]=steer;a[o++]=ROUES.v;a[o++]=curHOff;a[o++]=curLatOff;a[o++]=tryLand._bi==null?-1:tryLand._bi;a[o++]=level;a[o]=engTier;
  STNO.i++;}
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
