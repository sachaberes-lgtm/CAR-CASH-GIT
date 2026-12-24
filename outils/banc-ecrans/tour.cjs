/* ===== LE TOUR DES ÉCRANS (24/12/2026, Sacha : « tu regardes tous les écrans, toutes les langues ») =====
   UN seul Chrome qui enchaîne tous les écrans et toutes les fenêtres du jeu, dans chaque format et chaque langue, avec les vraies marges de l'iPhone (encoche, barre
   du bas : Emulation.setSafeAreaInsetsOverride), et relève ce qui se mesure : texte coupé, hors écran, sous l'encoche, touche < 44 px, touche recouverte, textes qui se
   chevauchent. Les textes de chaque écran sont rendus en FR et en EN pour chercher le mot resté dans l'autre langue.
     NODE_PATH=<dossier qui contient ws> node outils/banc-ecrans/tour.cjs --out <dossier> [--formats 390x844,844x390] [--langs fr,en] [--groupes menus,garage,…] [--q x=1]
   Sortie : <format>-<langue>-<écran>.jpg et rapport-<format>-<langue>.json. Son coupé (outils/nav.cjs). */
const N=require('../nav.cjs'),fs=require('fs'),path=require('path');
const A={};for(let i=2;i<process.argv.length;i+=2)A[process.argv[i].replace(/^--/,'')]=process.argv[i+1];
const OUT=path.resolve(A.out||'tour');fs.mkdirSync(OUT,{recursive:true});
const FMT=(A.formats||'390x844').split(','),LANGS=(A.langs||'fr,en').split(','),GR=A.groupes?A.groupes.split(','):null,SEUL=A.ecrans?A.ecrans.split(','):null;
const ORDI=!!A.ordi;
/* les marges sûres : encoche (iPhone 13), Dynamic Island (430 de large), rien sur les 375 × 667 */
const marges=(w,h)=>{const p=Math.min(w,h),g=Math.max(w,h);if(ORDI||g<=700)return {top:0,left:0,bottom:0,right:0};const haut=p>=430?59:47;return w>h?{top:0,left:haut,right:haut,bottom:21}:{top:haut,left:0,right:0,bottom:34};};
const SAVE={bank:48500,aura:1200,auraMax:3000,owned:[92,51],ex:{runs:12},plq:{m:'fr',x:'CC-161-RZ',ok:1},spinJ:0,shopVu:1,jour:{d:'',n:0}};
const RELEVE=`(function(I){const W=innerWidth,H=innerHeight,RAC=(function(){for(const q of ['#modale.on','#confFen','#pubR:not([hidden])','#coffreM.on','#serieW.on','#mvW.on','#m2Rev.on','#ecPermis.on','#plq.on','#prof.on','#multi .muP.on','#tPanel.on','#achatPop.on']){const e=document.querySelector(q);if(e&&e.getClientRects().length&&getComputedStyle(e).display!=='none')return e;}return document;})(),o={racine:RAC.id||'page',petit:[],hors:[],marge:[],coupe:[],couvert:[],chevauche:[],textes:[]};
 const op=new Map();const vis=e=>{for(let p=e;p&&p!==document.documentElement;p=p.parentElement){let v=op.get(p);if(v===undefined){const c=getComputedStyle(p);v=!(c.display==='none'||c.visibility==='hidden'||+c.opacity<.06);op.set(p,v);}if(!v)return false;}const b=e.getBoundingClientRect();return b.width>=2&&b.height>=2&&b.right>0&&b.bottom>0&&b.left<W&&b.top<H;};
 const nom=e=>{const f=x=>x.tagName.toLowerCase()+(x.id?'#'+x.id:'')+(typeof x.className==='string'&&x.className?'.'+x.className.trim().split(/\\s+/).slice(0,2).join('.'):'')+(x.dataset&&x.dataset.m?'[m='+x.dataset.m+']':'')+(x.dataset&&x.dataset.a?'[a='+x.dataset.a+']':'');let p=e.closest('[id]');return (p&&p!==e?'#'+p.id+' ':'')+f(e);};
 const dessus=(e,x,y)=>{const t=document.elementFromPoint(x,y);return !t||t===e||e.contains(t)||t.contains(e)?null:t;};
 /* la part visible d'un élément, une fois rognée par ses parents qui coupent */
 const rogne=e=>{let b=e.getBoundingClientRect(),r={l:b.left,t:b.top,r:b.right,b:b.bottom};for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){const c=getComputedStyle(p);if(c.overflowX!=='visible'||c.overflowY!=='visible'){const q=p.getBoundingClientRect();if(c.overflowX!=='visible'){r.l=Math.max(r.l,q.left);r.r=Math.min(r.r,q.right);}if(c.overflowY!=='visible'){r.t=Math.max(r.t,q.top);r.b=Math.min(r.b,q.bottom);}}}return r;};
 const inter=[...RAC.querySelectorAll('button,[role=button],[role=tab],[role=checkbox],[data-m],[data-a],.pbtn,input,select,.gTab,.mLigne')].filter(e=>vis(e)&&getComputedStyle(e).pointerEvents!=='none');
 for(const e of inter){const b=e.getBoundingClientRect(),r=rogne(e);if(r.r-r.l<3||r.b-r.t<3)continue;const cx=(r.l+r.r)/2,cy=(r.t+r.b)/2;if(cx<0||cy<0||cx>W||cy>H)continue;const t=dessus(e,cx,cy);
  if(t){o.couvert.push(nom(e)+' par '+nom(t));continue;}
  if((b.width<43.5||b.height<43.5)&&e.type!=='range')o.petit.push(nom(e)+' '+Math.round(b.width)+'x'+Math.round(b.height));
  if(b.left<-1||b.right>W+1||((b.top<-1||b.bottom>H+1)&&r.b-r.t>=b.height-1))o.hors.push(nom(e)+' '+[b.left,b.top,b.right,b.bottom].map(Math.round));
  if(r.l<I.left-1||r.r>W-I.right+1||r.t<I.top-1||r.b>H-I.bottom+1)o.marge.push(nom(e)+' '+[r.l,r.t,r.r,r.b].map(Math.round));}
 const T=[];for(const e of RAC===document?document.querySelectorAll('body *'):RAC.querySelectorAll('*')){if(e.closest('script,style,svg,noscript'))continue;let t='';for(const n of e.childNodes)if(n.nodeType===3)t+=n.textContent;t=t.replace(/\\s+/g,' ').trim();
  const al=e.getAttribute('aria-label')||e.getAttribute('placeholder');if(!t&&!al)continue;if(!vis(e))continue;if(al)o.textes.push('['+al+']');if(!t)continue;
  const R=document.createRange();let l=1e9,tp=1e9,ri=-1e9,bo=-1e9;for(const n of e.childNodes)if(n.nodeType===3&&n.textContent.trim()){R.selectNodeContents(n);for(const q of R.getClientRects()){l=Math.min(l,q.left);tp=Math.min(tp,q.top);ri=Math.max(ri,q.right);bo=Math.max(bo,q.bottom);}}
  if(ri<l)continue;const c=getComputedStyle(e),v=rogne(e.firstElementChild||e.childNodes.length?e:e);const k=nom(e)+' «'+t.slice(0,40)+'»';o.textes.push(t);
  /* rogné par un parent qui coupe : la part visible du texte lui-même */
  let r={l:l,t:tp,r:ri,b:bo};for(let p=e;p&&p!==document.body;p=p.parentElement){const s=getComputedStyle(p),q=p.getBoundingClientRect();if(s.overflowX!=='visible'){r.l=Math.max(r.l,q.left);r.r=Math.min(r.r,q.right);}if(s.overflowY!=='visible'){r.t=Math.max(r.t,q.top);r.b=Math.min(r.b,q.bottom);}}
  const vw=r.r-r.l,vh=r.b-r.t;if(vw<2||vh<2)continue;
  if(vw<ri-l-2)o.coupe.push(k+' largeur '+Math.round(vw)+'/'+Math.round(ri-l));
  if(l<-1||ri>W+1)o.hors.push(k+' '+[l,tp,ri,bo].map(Math.round));
  if(l<I.left-1||ri>W-I.right+1||(tp<I.top-1&&bo>0)||(bo>H-I.bottom+1&&tp<H))o.marge.push(k+' '+[l,tp,ri,bo].map(Math.round));
  if(!dessus(e,(r.l+r.r)/2,(r.t+r.b)/2)||c.pointerEvents==='none')T.push([e,r,k]);}
 for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++){const a=T[i][1],b=T[j][1];if(T[i][0].contains(T[j][0])||T[j][0].contains(T[i][0]))continue;const x=Math.min(a.r,b.r)-Math.max(a.l,b.l),y=Math.min(a.b,b.b)-Math.max(a.t,b.t);if(x>3&&y>3)o.chevauche.push(T[i][2]+' × '+T[j][2]+' '+Math.round(x)+'x'+Math.round(y));}
 for(const k in o)if(Array.isArray(o[k]))o[k]=[...new Set(o[k])];return JSON.stringify(o);})`;
(async()=>{
  const [w0,h0]=FMT[0].split('x').map(Number);
  const g=await N.ouvre({w:w0,h:h0,dpr:ORDI?1:2,multi:true,ordi:ORDI,save:SAVE,q:A.q||''}),{ev,call}=g;let bilan={};
  let base0=null;const base=async u=>base0||(base0=u);
  const at=async(e,ms)=>{const t0=Date.now();while(Date.now()-t0<(ms||10000)){try{if(await ev(e))return true;}catch(x){}await N.dort(120);}return false;};
  try{for(const f of FMT)for(const lg of LANGS){
    const [w,h]=f.split('x').map(Number),I=marges(w,h),cle=f+'-'+lg,rap={};let n0=g.err.length;
    await call('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:ORDI?1:2,mobile:!ORDI,screenWidth:w,screenHeight:h});
    try{await call('Emulation.setSafeAreaInsetsOverride',{insets:{top:I.top,topMax:I.top,left:I.left,leftMax:I.left,bottom:I.bottom,bottomMax:I.bottom,right:I.right,rightMax:I.right}});}catch(e){console.log('marges non simulées',e.message);}
    const charge=async(lang,sansQ)=>{await ev("localStorage.clear();localStorage.setItem('ccLang','"+(lang||lg)+"');localStorage.setItem('cashcarMultiRegles','1');sessionStorage.clear();1");{const u=await ev('location.href');await call('Page.navigate',{url:sansQ?u.replace(sansQ,''):(await base(u))});}await N.dort(1500);
      const t0=Date.now();while(Date.now()-t0<60000){let ok=false;try{ok=await ev("!!window.__imagesJeu&&!document.getElementById('splash')&&!window.__introPause&&document.getElementById('overlay').getAttribute('data-ecran')==='home'");}catch(e){}if(ok)return true;await touche(w/2,h*.45);await N.dort(350);}return false;};
    const touche=async(x,y)=>{if(ORDI){for(const t of ['mouseMoved','mousePressed','mouseReleased'])await call('Input.dispatchMouseEvent',{type:t,x,y,button:t==='mouseMoved'?'none':'left',clickCount:t==='mouseMoved'?0:1});}else await g.touche(x,y);};
    const tap=async(sel,ms,fx,fy)=>{const r=JSON.parse(await ev(`(function(){for(const e of document.querySelectorAll(${JSON.stringify(sel)})){const b=e.getBoundingClientRect();if(b.width<2||b.height<2)continue;return JSON.stringify([b.left+b.width*${fx||.5},b.top+b.height*${fy||.5}]);}return 'null'})()`));if(!r){console.log(cle,'introuvable',sel);return false;}await touche(r[0],r[1]);await N.dort(ms||1200);return true;};
    const prend=async(nom,opt)=>{opt=opt||{};if(SEUL&&!SEUL.some(x=>nom.indexOf(x)===0))return;try{await g.photo(path.join(OUT,cle+'-'+nom+'.jpg'));const r=JSON.parse(await ev(RELEVE+'('+JSON.stringify(I)+')'));r.erreurs=g.err.slice(n0);n0=g.err.length;rap[nom]=r;}catch(e){console.log(cle,nom,'ÉCHEC',e.message.slice(0,120));rap[nom]={echec:e.message};}};
    const js=async(e,ms)=>{try{await ev('(function(){'+e+'})();1');}catch(x){console.log(cle,'js',e.slice(0,60),x.message.slice(0,140));}await N.dort(ms==null?900:ms);};
    const defile=(sel,y)=>js(`var r=document.querySelector(${JSON.stringify(sel)}),n=0;const P=[];for(let q=r.parentElement;q;q=q.parentElement)P.push(q);for(const e of [r].concat([...r.querySelectorAll('*')],P))if(e.scrollHeight>e.clientHeight+8&&/auto|scroll/.test(getComputedStyle(e).overflowY)){e.scrollTop=${y};n++;}if(!n)console.log('rien ne défile')`,500);
    const ferme=()=>js("for(const b of [...document.querySelectorAll('#modale.on .modB .pbtn')].slice(-1))b.click()",500);
    const accueil=async()=>{await js("window.__mGo&&__mGo('home')",1000);};
    const B={ev,js,tap,prend,at,defile,ferme,accueil,touche,charge,call,w,h,I,lg,dort:N.dort,g,ORDI,cle,portrait:h>w};
    const G=require('./tour-ecrans.cjs');
    for(const nom of Object.keys(G)){if(GR&&!GR.includes(nom))continue;const t0=Date.now();if(!(await charge())){console.log(cle,nom,'PAS PRÊT');continue;}await N.dort(700);
      try{await G[nom](B);}catch(e){console.log(cle,'groupe',nom,'ÉCHEC',e.message.slice(0,200));}
      console.log(cle,nom,Math.round((Date.now()-t0)/1000)+'s');}
    fs.writeFileSync(path.join(OUT,'rapport-'+cle+'.json'),JSON.stringify(rap,null,1));bilan[cle]=Object.keys(rap).length;
    const er=[...new Set(Object.values(rap).flatMap(r=>r.erreurs||[]))];if(er.length)console.log(cle,'ERREURS',er.slice(0,8));
  }}catch(e){console.log('ÉCHEC',e.message);}finally{console.log(JSON.stringify(bilan));g.ferme();process.exit(0);}
})();
