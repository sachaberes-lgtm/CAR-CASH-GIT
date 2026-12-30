/* ===== LE STUDIO, L'ÉCRAN (2026-12-30) =====
   Trois gestes : choisir un vol (en haut), choisir une caméra (à gauche, ou en rangée debout), appuyer sur REC. La vue au milieu est l'image du
   film : ce qu'on y voit est ce qu'on enregistre. Le doigt sur la vue tourne la caméra, le pincement ou la molette l'éloigne.
   L'écran naît au premier passage (rien au chargement du jeu). Il vit hors du HUD, qui se cache avec le garage. */
Object.assign(I18N,{'VOL':'FLIGHT','MOMENT':'MOMENT','DOS':'BACK','FLANC':'SIDE','FACE':'FRONT','TOUR':'ORBIT','DRONE':'DRONE','JEU':'GAME','ANGLE':'ANGLE','DISTANCE':'DISTANCE','RALENTI':'SLOW-MO','SANS RALENTI':'OFF',
  'STUDIO':'STUDIO','AUCUN VOL POUR LE MOMENT':'NO FLIGHTS YET','Fais une course : tes plus beaux vols arrivent ici, prêts à filmer.':'Play a run: your best flights show up here, ready to film.',
  'REJEU IMPOSSIBLE':'REPLAY FAILED','Ce vol ne peut pas être rejoué. Refais une course et reviens.':'This flight cannot be replayed. Play a run and come back.',
  'Retour au garage':'Back to the garage','Vol précédent':'Previous flight','Vol suivant':'Next flight','Lecture ou pause':'Play or pause','Enregistrer la vidéo':'Record the video','Format paysage':'Landscape format','Format vertical':'Vertical format','Musique du film':'Film music','Caméra':'Camera'});
I18N_FR['SANS RALENTI']='NON';
Object.assign(STU,{el:null,cadre:null,pr:null,sort:false,ouvre:false,mus:true,fw:0,fh:0});
const STU_FMT=[[16,9],[9,16]];
/* les pictogrammes des caméras : la caisse vue de dessus, l'œil où il est */
const STU_ICO=(function(){const v='<path d="M9 7h6v10H9z" fill="currentColor" opacity=".38"/><path d="M10 9h4v2h-4z" fill="currentColor"/>',S=function(d){return '<svg viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true">'+d+'</svg>';},o=function(x,y){return '<path d="M'+(x-2)+' '+(y-2)+'h4v4h-4z" fill="currentColor"/>';};
  return {dos:S(v+o(12,22)+'<path d="M12 20L7 14M12 20l5-6" stroke="currentColor" fill="none" opacity=".55"/>'),flanc:S(v+o(22,12)+'<path d="M20 12l-4-5M20 12l-4 5" stroke="currentColor" fill="none" opacity=".55"/>'),
    face:S(v+o(12,2)+'<path d="M12 4L7 9M12 4l5 5" stroke="currentColor" fill="none" opacity=".55"/>'),tour:S(v+'<path d="M12 2a10 10 0 1 0 10 10" stroke="currentColor" stroke-width="2" fill="none"/><path d="M19 9h6v6z" fill="currentColor"/>'),
    drone:S('<path d="M2 6h8M14 6h8" stroke="currentColor" stroke-width="2" fill="none"/><path d="M5 7h2v4H5zM17 7h2v4h-2z" fill="currentColor" opacity=".5"/><path d="M5 10h14v4H5z" fill="currentColor"/><path d="M10 15h4v4h-4z" fill="currentColor" opacity=".5"/>'),
    jeu:S('<path d="M3 5h18v12H3z" stroke="currentColor" stroke-width="2" fill="none"/><path d="M10 9h4v5h-4z" fill="currentColor"/><path d="M8 20h8v1H8z" fill="currentColor"/>')};})();
function stuDom(){if(STU.el)return STU.el;const e=STU.el=document.createElement('div');e.id='studio';e.setAttribute('role','dialog');e.setAttribute('aria-label','STUDIO');
  const cur=function(k,n){return '<div class="stCur" data-c="'+k+'" role="slider" tabindex="0" aria-label="'+n+'"><span data-fr="'+n+'">'+TR(n)+'</span><div class="stRail"><i></i><b></b></div></div>';};
  e.innerHTML='<div class="stHaut"><div class="pbtn pbCarre stRet" data-st="retour" role="button" tabindex="0" aria-label="Retour au garage">'+pxi('gauche')+'</div>'+
    '<div class="stMom"><button data-st="avant" aria-label="Vol précédent">'+pxi('gauche')+'</button><div class="stNom" aria-live="polite"><b></b><small></small></div><button data-st="apres" aria-label="Vol suivant">'+pxi('droite')+'</button></div>'+
    '<div class="stOpt"><button data-fmt="0" aria-label="Format paysage"><i class="stF0"></i><span>16:9</span></button><button data-fmt="1" aria-label="Format vertical"><i class="stF1"></i><span>9:16</span></button><button data-st="mus" aria-label="Musique du film">'+pxi('musique')+'</button></div></div>'+
    '<div class="stCams" role="radiogroup" aria-label="Caméra">'+STC.map(function(c,i){return '<button class="stCam" data-cam="'+i+'" role="radio">'+STU_ICO[c.ico]+'<span data-fr="'+c.id+'">'+TR(c.id)+'</span></button>';}).join('')+'</div>'+
    '<div class="stVue"><div class="stCadre"><i></i><i></i><i></i><i></i><em></em></div></div>'+
    '<div class="stRegl">'+cur('ang','ANGLE')+cur('dist','DISTANCE')+'<div class="stRal"><span data-fr="RALENTI">'+TR('RALENTI')+'</span><div role="radiogroup" aria-label="RALENTI"><button data-ral="1" role="radio"><span data-fr="SANS RALENTI">'+TR('SANS RALENTI')+'</span></button><button data-ral=".5" role="radio">1/2</button><button data-ral=".25" role="radio">1/4</button></div></div></div>'+
    '<div class="stTemps"><button data-st="joue" aria-label="Lecture ou pause">'+pxi('pause')+'</button><div class="stLigne"><i class="stVol"></i><i class="stFait"></i><u class="stBa"></u><u class="stBz"></u><b></b></div><small class="stSec"></small></div>'+
    '<div class="pbtn pb-red stRec" data-st="rec" role="button" tabindex="0" aria-label="Enregistrer la vidéo"><i class="stPt"></i><span>REC</span><span class="stAnn" data-fr="ANNULER LE FILM">'+TR('ANNULER LE FILM')+'</span></div>';
  document.body.appendChild(e);try{applyLangDOM();}catch(x){}stuGestes(e);return e;}
const stQ=function(s){return STU.el?STU.el.querySelector(s):null;};

/* ---- LA PLACE DE LA VUE : l'image au format du film, au plus grand dans le trou du milieu ---- */
function stuPlace(){if(!STU.on||!STU.el)return;const v=stQ('.stVue').getBoundingClientRect(),F=STU_FMT[STU.fmt];STU.W=F[0];STU.H=F[1];const a=F[0]/F[1];if(v.width<8||v.height<8)return;
  let w=v.width,h=w/a;if(h>v.height){h=v.height;w=h*a;}w=Math.round(w);h=Math.round(h);const x=Math.round(v.left+(v.width-w)/2),y=Math.round(v.top+(v.height-h)/2);STU.cadre={x:x,y:y,w:w,h:h};
  const R=document.documentElement.style;R.setProperty('--stX',x+'px');R.setProperty('--stY',y+'px');R.setProperty('--stW',w+'px');R.setProperty('--stH',h+'px');stuTaille();}
/* la toile du jeu à la taille de la vue, ou à celle du film pendant l'enregistrement (la vue ne bouge pas : seul le nombre de points change) */
function stuTaille(){const c=STU.cadre;if(!STU.on||!c)return;const F=STU.fw>0,w=F?STU.fw:c.w,h=F?STU.fh:c.h,bud=ALLEGE?1.0e6:3.2e6,pr=F?1:Math.max(.5,Math.min(devicePixelRatio||1,Math.sqrt(bud/(w*h))));
  renderer.getSize(DPR_V9);if(Math.abs(renderer.getPixelRatio()-pr)>1e-4||DPR_V9.x!==w||DPR_V9.y!==h){renderer.setPixelRatio(pr);renderer.setSize(w,h,false);if(composer){composer.setPixelRatio(pr);composer.setSize(w,h);}
    const s9=renderer.domElement.style;s9.width=c.w+'px';s9.height=c.h+'px';}
  camera.aspect=w/h;camera.updateProjectionMatrix();if(PT_U)PT_U.uPxMax.value=.052*Math.min(w,h)*pr;if(acesPass&&acesPass.uniforms.uSharp)acesPass.uniforms.uSharp.value=0;}
/* sur ordinateur l'étalonnage final est un filtre CSS posé sur la toile : le film ne l'aurait pas. Au Studio il passe dans le shader, vue et film
   ont les mêmes couleurs */
function stuGrade(on){if(GRADE_ACES||!acesPass)return;const fin='gl_FragColor=vec4(c,1.0);}}';
  if(on&&!STU.mG){const m=acesPass.material,f=m.fragmentShader;if(f.split(fin).length!==2)return;STU.m0=m;
    STU.mG=new THREE.ShaderMaterial({defines:m.defines,uniforms:acesPass.uniforms,vertexShader:m.vertexShader,fragmentShader:f.replace(fin,'c=clamp(max(mix(vec3(dot(c,vec3(.213,.715,.072))),c,1.12),0.)*1.0185-.02425,0.,1.);'+fin),glslVersion:m.glslVersion});
    STU.mG.depthTest=m.depthTest;STU.mG.depthWrite=m.depthWrite;STU.mG.blending=m.blending;STU.mG.toneMapped=m.toneMapped;}
  if(STU.mG){acesPass.material=on?STU.mG:STU.m0;document.documentElement.classList.toggle('stuGr',!!on);}}

/* ---- CE QUE L'ÉCRAN DIT ---- */
function stuVirg(x,n){const t=x.toFixed(n);return LANG==='fr'?t.replace('.',','):t;}
function stuAffiche(){const e=STU.el,M=STU.M;if(!e)return;const on=function(s,f){e.querySelectorAll(s).forEach(function(b){const o=f(b);b.classList.toggle('on',o);if(b.getAttribute('role')==='radio')b.setAttribute('aria-checked',o?'true':'false');});};
  if(M){stQ('.stNom').classList.toggle('court',!!M.marque&&!(M.vol>0));stQ('.stNom b').innerHTML=(M.marque?pxi('etoile'):'')+'<span>'+TR(M.vol>0?'VOL':'MOMENT')+'</span>'+(STU.L.indexOf(M)+1)+'/'+STU.L.length;
    stQ('.stNom small').innerHTML=stuVirg(M.vol>0?M.vol:M.z-M.a,1)+' S'+(M.kmh?'<span> · '+M.kmh+' KM/H</span>':'');}
  e.querySelectorAll('.stMom button').forEach(function(b){b.disabled=STU.L.length<2;});
  on('.stCam',function(b){return +b.dataset.cam===STU.cam;});on('[data-fmt]',function(b){return +b.dataset.fmt===STU.fmt;});on('[data-ral]',function(b){return +b.dataset.ral===STU.ral;});on('[data-st="mus"]',function(){return STU.mus;});
  e.classList.toggle('sansRegl',!!STC[STU.cam].jeu);
  stuCurseurs();stuBornes();stuLecture();}
function stuCurseurs(){const p=function(k,u,t){const c=stQ('.stCur[data-c="'+k+'"]');if(!c)return;c.style.setProperty('--u',u.toFixed(4));c.setAttribute('aria-valuenow',t);};p('ang',(STU.ang+180)/360,Math.round(STU.ang));p('dist',Math.log(STU.dist/.55)/Math.log(3/.55),Math.round(STU.dist*100));}
function stuBornes(){const M=STU.M,e=stQ('.stLigne');if(!M||!e)return;const u=function(t){return Math.max(0,Math.min(1,(t-M.a)/(M.z-M.a))).toFixed(4);};
  e.style.setProperty('--a',u(STU.a));e.style.setProperty('--z',u(STU.z));e.style.setProperty('--d',u(M.r0));e.style.setProperty('--f',u(M.r1));STU.durA=stuDuree(STU.a,STU.z);STU.tete=null;stuTete();}
function stuTete(){const M=STU.M,e=STU.el;if(!M||!e||!STU.on)return;const u=Math.max(0,(STU.T-M.a)/(M.z-M.a)).toFixed(4);if(u===STU.tete)return;STU.tete=u;(STU.elL||(STU.elL=stQ('.stLigne'))).style.setProperty('--t',u);
  const s9=stuVirg(STU.durA||0,1)+' S';if(s9!==STU.sec){STU.sec=s9;stQ('.stSec').textContent=s9;}}
function stuLecture(){const b=stQ('[data-st="joue"] .pxi');if(b)b.className='pxi pxi-'+(STU.joue?'pause':'lecture');}

/* ---- LES CHOIX ---- */
function stuCam(i){if(i===STU.cam||!STC[i])return;STU.cam=i;STU.ang=0;STU.haut=0;STU.dist=1;STU.camT=null;stuAffiche();}
function stuFormat(k){if(k===STU.fmt)return;STU.fmt=k;STU.camT=null;stuPlace();stuAffiche();}
function stuRal(v){if(v===STU.ral)return;STU.ral=v;stuVa(STU.T>=STU.a&&STU.T<STU.z?STU.T:STU.a);stuAffiche();}
function stuChoisit(d){const n=STU.L.length;if(n<2||STU.bati||ecranWipe._on)return;const i=(STU.L.indexOf(STU.M)+d+n)%n,M=STU.L[i];
  if(STU.route===M.r){stuCharge(M).then(function(){stuAffiche();});return;}
  ecranWipe(function(){return stuCharge(M).then(function(ok){if(!ok&&STU.on)return stuSuivantBon(M);});},stuAffiche);}
/* un moment dont la route ne revient pas à l'identique sort de la liste : on passe au suivant */
function stuSuivantBon(M){const i=STU.L.indexOf(M);if(i>=0)STU.L.splice(i,1);STU.L.forEach(function(m,k){m.n=k+1;});if(!STU.L.length)return Promise.resolve(false);const N=STU.L[Math.min(i,STU.L.length-1)];return stuCharge(N).then(function(ok){return ok||(STU.on?stuSuivantBon(N):false);});}

/* ---- ENTRER, SORTIR ---- */
function stuOuvre(){if(!STU_OK||STU.on||STU.ouvre||ecranWipe._on||MULTI.on||(started&&!gameOver))return false;
  const L=stuMoments();if(!L.length){modale({titre:'AUCUN VOL POUR LE MOMENT',texte:'Fais une course : tes plus beaux vols arrivent ici, prêts à filmer.',boutons:[{l:'JOUER',ic:'droite',cls:'pb-gold',v:1},{l:'RETOUR',ic:'gauche',v:0}]}).then(function(r){if(r.v){const b=$('gJouer');if(b)b.click();}});return false;}
  STU.ouvre=true;let bon=false;STNO.nv=0;stuAirPret();
  ecranWipe(function(){STU.av=stuRange();MENUV.retour=false;/* la vitrine du menu lâche la caisse */closeGarage(true);overlay.style.display='none';if(pigGroup)pigGroup.visible=false;stuDom();
      STU.on=true;STU.L=L;STU.M=null;STU.route=null;STU.cle='';STU.joue=true;STU.ral=1;STU.cam=0;STU.ang=0;STU.haut=0;STU.dist=1;STU.poses=0;STU.fmt=innerWidth<innerHeight?1:0;STU.tj=performance.now()/1000;
      document.documentElement.classList.add('stuOn');STU.el.classList.add('on');stuGrade(true);stuPlace();
      return stuCharge(L[0]).then(function(ok){return ok||stuSuivantBon(L[0]);}).then(function(ok){bon=ok;if(ok)stuAffiche();});},
    function(){STU.ouvre=false;if(!bon){stuFerme(true);}});
  return true;}
function stuFerme(rate){if(!STU.on||STU.sort||STU.film||STU.direct)return;STU.sort=true;try{stfFerme();}catch(e){}STU.joue=false;stuAir();
  const va=function(){ecranWipe(function(){const o=STU.av;stuRemet(o);STU.on=false;STU.av=null;STU.M=null;STU.route=null;STU.pr=null;STU.base=null;STU.camT=null;STU.L=[];STU.el.classList.remove('on','filme','fini');document.documentElement.classList.remove('stuOn');stuGrade(false);
      renderer.domElement.style.width=renderer.domElement.style.height='';camera.up.set(0,1,0);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();fovFit(true);curDPR=curDPR||1;applyDPR();
      last=performance.now();loop._pn=0;loop._qlT=0;try{CAD.der=0;HC.der=0;FPS.der=0;}catch(e){}
      try{rebuildMenuScene();}catch(e){console.warn('studio, retour',e);}openGarage();
      if(JSON.stringify(SAVE.d)!==o.sauve)STU.sauveChange=(STU.sauveChange||0)+1;},
    function(){STU.sort=false;if(rate)modale({titre:'REJEU IMPOSSIBLE',texte:'Ce vol ne peut pas être rejoué. Refais une course et reviens.',boutons:[{l:'OK',ic:'coche',v:0}]});});};
  if(ecranWipe._on)setTimeout(function(){STU.sort=false;stuFerme(rate);},200);else va();}

/* ---- LES GESTES ---- */
function stuGestes(e){
  const stop=function(ev){ev.stopPropagation();};for(const n of ['touchstart','touchend','pointerdown','pointermove','pointerup','click','wheel','keydown'])e.addEventListener(n,stop);
  e.addEventListener('touchmove',function(ev){ev.stopPropagation();if(ev.cancelable)ev.preventDefault();},{passive:false});
  e.addEventListener('click',function(ev){const b=ev.target.closest('button,[data-st]');if(!b||b.disabled)return;const k=b.dataset;if(STU.film||STU.direct){if(k.st==='rec'){uiClic('retour');STF.stop=true;}return;}
    if(k.cam!=null){uiClic('onglet');stuCam(+k.cam);}else if(k.fmt!=null){uiClic('onglet');stuFormat(+k.fmt);}else if(k.ral!=null){uiClic('onglet');stuRal(+k.ral);}
    else if(k.st==='retour'){uiClic('retour');stuFerme();}else if(k.st==='avant'||k.st==='apres'){uiClic(k.st==='avant'?'precedent':'suivant');stuChoisit(k.st==='avant'?-1:1);}
    else if(k.st==='joue'){uiClic('');STU.airKo=0;STU.joue=!STU.joue;stuLecture();}else if(k.st==='mus'){STU.airKo=0;STU.mus=!STU.mus;uiClic(STU.mus?'on':'off');stuAffiche();}
    else if(k.st==='rec'){uiClic('');stuFilme();}});
  /* la ligne de temps : le doigt promène la tête, ou une borne s'il l'attrape */
  const lg=e.querySelector('.stLigne');let dl=null;
  const uL=function(ev){const r=lg.getBoundingClientRect();return Math.max(0,Math.min(1,(ev.clientX-r.left)/r.width));},poseL=function(ev){const M=STU.M;if(!M||!dl)return;const T=M.a+uL(ev)*(M.z-M.a),mn=Math.min(1,(M.z-M.a)*.5);
    if(dl.k==='a'){STU.a=Math.max(M.a,Math.min(STU.z-mn,T));stuVa(STU.a);stuBornes();}else if(dl.k==='z'){STU.z=Math.min(M.z,Math.max(STU.a+mn,T));stuVa(STU.z);stuBornes();}else stuVa(T);stuTete();};
  lg.addEventListener('pointerdown',function(ev){if(STU.film||STU.direct||!STU.M||dl)return;const M=STU.M,r=lg.getBoundingClientRect(),x=ev.clientX-r.left,xa=(STU.a-M.a)/(M.z-M.a)*r.width,xz=(STU.z-M.a)/(M.z-M.a)*r.width,p=ev.pointerType==='touch'?18:11;
    dl={id:ev.pointerId,j:STU.joue,k:Math.abs(x-xa)<p&&(x<xa+4||x<r.width*.5)&&Math.abs(x-xa)<=Math.abs(x-xz)?'a':Math.abs(x-xz)<p?'z':'t'};STU.joue=false;try{lg.setPointerCapture(ev.pointerId);}catch(x9){}poseL(ev);hap(5);});
  lg.addEventListener('pointermove',function(ev){if(dl&&ev.pointerId===dl.id)poseL(ev);});
  const finL=function(ev){if(!dl||ev.pointerId!==dl.id)return;STU.joue=dl.j;if(dl.k==='z')stuVa(Math.max(STU.a,STU.z-1));dl=null;};lg.addEventListener('pointerup',finL);lg.addEventListener('pointercancel',finL);
  /* les curseurs */
  const val={ang:function(u){let v=u*360-180;if(Math.abs(v)<7)v=0;STU.ang=v;},dist:function(u){let v=.55*Math.pow(3/.55,u);if(Math.abs(v-1)<.045)v=1;STU.dist=v;}};
  e.querySelectorAll('.stCur').forEach(function(c){const k=c.dataset.c,ra=c.querySelector('.stRail');let id=null;const f=function(ev){const r=ra.getBoundingClientRect();val[k](Math.max(0,Math.min(1,(ev.clientX-r.left)/r.width)));stuCurseurs();};
    c.addEventListener('pointerdown',function(ev){if(STU.film||STU.direct||id!=null||STC[STU.cam].jeu)return;id=ev.pointerId;try{c.setPointerCapture(id);}catch(x){}f(ev);});c.addEventListener('pointermove',function(ev){if(ev.pointerId===id)f(ev);});
    const l=function(ev){if(ev.pointerId===id)id=null;};c.addEventListener('pointerup',l);c.addEventListener('pointercancel',l);
    c.addEventListener('dblclick',function(){if(k==='ang'){STU.ang=0;STU.haut=0;}else STU.dist=1;stuCurseurs();});});
  /* la vue : un doigt tourne, deux doigts (ou la molette) éloignent */
  const vu=e.querySelector('.stCadre'),D=new Map();let pi=0;
  vu.addEventListener('pointerdown',function(ev){if(STU.film||STU.direct||STC[STU.cam].jeu)return;D.set(ev.pointerId,[ev.clientX,ev.clientY]);try{vu.setPointerCapture(ev.pointerId);}catch(x){}pi=0;});
  vu.addEventListener('pointermove',function(ev){const p=D.get(ev.pointerId);if(!p)return;const dx=ev.clientX-p[0],dy=ev.clientY-p[1];p[0]=ev.clientX;p[1]=ev.clientY;
    if(D.size===2){const q=[...D.values()],d=Math.hypot(q[0][0]-q[1][0],q[0][1]-q[1][1]);if(pi>0&&d>10)STU.dist=Math.max(.55,Math.min(3,STU.dist*pi/d));pi=d;stuCurseurs();return;}
    STU.ang=((STU.ang-dx/STU.cadre.w*200+540)%360+360)%360-180;STU.haut=Math.max(-12,Math.min(62,STU.haut+dy/STU.cadre.h*80));stuCurseurs();});
  const finV=function(ev){D.delete(ev.pointerId);pi=0;};vu.addEventListener('pointerup',finV);vu.addEventListener('pointercancel',finV);
  vu.addEventListener('wheel',function(ev){ev.preventDefault();if(STU.film||STU.direct||STC[STU.cam].jeu)return;STU.dist=Math.max(.55,Math.min(3,STU.dist*Math.exp(ev.deltaY*.0012)));stuCurseurs();},{passive:false});}
/* le clavier : tout s'arrête ici tant que le Studio est ouvert */
if(STU_OK)addEventListener('keydown',function(ev){if(!STU.on)return;if(document.querySelector('#modale.on'))return;const c=ev.code;if(ev.metaKey||ev.ctrlKey||ev.altKey)return;ev.stopImmediatePropagation();if(c==='Tab')return;
  const a=document.activeElement,ds=a&&STU.el&&STU.el.contains(a);if((c==='Enter'||c==='Space')&&ds&&a.matches('button,[role="button"]')){ev.preventDefault();if(!ev.repeat)a.click();return;}
  if(stuFilmTouche(ev))return;if(ecranWipe._on)return;
  const d=c==='ArrowLeft'?-1:c==='ArrowRight'?1:0,h=c==='ArrowUp'?1:c==='ArrowDown'?-1:0;if(d||h||c==='Space')ev.preventDefault();
  if(ds&&a.classList.contains('stCur')&&(d||h)){const v=d||h;if(a.dataset.c==='ang')STU.ang=Math.max(-180,Math.min(180,STU.ang+v*5));else STU.dist=Math.max(.55,Math.min(3,STU.dist*(1+v*.06)));stuCurseurs();return;}
  if(ev.repeat&&!d)return;if(c==='Escape'){uiClic('retour');stuFerme();}else if(c==='Space'){STU.joue=!STU.joue;stuLecture();}else if(d){STU.joue=false;stuLecture();stuVa(STU.T+d/15);}else if(h)stuChoisit(-h);
  else if(/^Digit[1-6]$/.test(c))stuCam(+c[5]-1);},true);
