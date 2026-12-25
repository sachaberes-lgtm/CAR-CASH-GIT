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
const marges=(w,h)=>{const p=Math.min(w,h),g=Math.max(w,h);if(ORDI||g<=700)return {top:0,left:0,bottom:0,right:0};if(p>=700)return {top:24,left:0,bottom:20,right:0}; /* (25/12/2026) tablette */if(p===360)return w>h?{top:0,left:28,right:0,bottom:16}:{top:28,left:0,right:0,bottom:16}; /* Android */const haut=p>=430?59:47;return w>h?{top:0,left:haut,right:haut,bottom:21}:{top:haut,left:0,right:0,bottom:34};};
const SAVE={bank:48500,aura:1200,auraMax:3000,owned:[92,51],ex:{runs:12},plq:{m:'fr',x:'CC-161-RZ',ok:1},spinJ:0,shopVu:1,jour:{d:'',n:0}};
const RELEVE=require('./releve.cjs');
(async()=>{
  const [w0,h0]=FMT[0].split('x').map(Number);
  const g=await N.ouvre({w:w0,h:h0,dpr:ORDI?1:2,multi:true,ordi:ORDI,save:SAVE,delai:ORDI?90000:40000,q:(A.q||'')}),{ev,call}=g;let bilan={};
  let base0=null;const base=async u=>base0||(base0=u);
  const at=async(e,ms)=>{const t0=Date.now();while(Date.now()-t0<(ms||10000)){try{if(await ev(e))return true;}catch(x){}await N.dort(120);}return false;};
  try{for(const f of FMT)for(const lg of LANGS){
    const [w,h]=f.split('x').map(Number),I=marges(w,h),cle=f+'-'+lg,rap={};let n0=g.err.length;
    await call('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:ORDI?1:2,mobile:!ORDI,screenWidth:w,screenHeight:h});
    try{await call('Emulation.setSafeAreaInsetsOverride',{insets:{top:I.top,topMax:I.top,left:I.left,leftMax:I.left,bottom:I.bottom,bottomMax:I.bottom,right:I.right,rightMax:I.right}});}catch(e){console.log('marges non simulées',e.message);}
    const charge=async(lang,sansQ)=>{for(let essai=0;essai<3;essai++)try{
      const u=await base(base0||await g.evH('location.href'));
      /* une page sans jeu (/sante) entre les deux : sinon le jeu qu'on quitte réécrit sa sauvegarde après l'effacement, et la visite suivante hérite de ses gains */
      await call('Page.navigate',{url:new URL('/sante',u).href});await N.dort(500);
      await ev("localStorage.clear();localStorage.setItem('ccLang','"+(lang||lg)+"');localStorage.setItem('cashcarMultiRegles','1');sessionStorage.clear();1");
      await call('Page.navigate',{url:sansQ?u.replace(sansQ,''):u});await N.dort(1500);
      const t0=Date.now();while(Date.now()-t0<(ORDI?150000:70000)){let ok=false;try{ok=await ev("!!window.__imagesJeu&&!document.getElementById('splash')&&!window.__introPause&&document.getElementById('overlay').getAttribute('data-ecran')==='home'");}catch(e){}if(ok)return true;let D9=[w,h];if(ORDI)try{D9=JSON.parse(await ev('JSON.stringify([innerWidth,innerHeight])'));}catch(e){} /* (25/12/2026) en ordinateur le jeu vit dans son cadre : le milieu du CADRE — en 1920 de large le clic tombait hors de l'écran et l'intro attendait pour toujours */await touche(D9[0]/2,D9[1]*.45);await N.dort(350);}
      }catch(e){console.log(cle,'page rechargée :',e.message);}return false;};
    const touche=async(x,y)=>{if(ORDI){const K=JSON.parse(await g.evH("(function(){var f=document.getElementById('colonne');if(!f)return '[0,0,1]';var b=f.getBoundingClientRect();return JSON.stringify([b.left,b.top,b.width/((f.contentWindow&&f.contentWindow.innerWidth)||b.width)])})()"));x=K[0]+x*K[2];y=K[1]+y*K[2];for(const t of ['mouseMoved','mousePressed','mouseReleased'])await call('Input.dispatchMouseEvent',{type:t,x,y,button:t==='mouseMoved'?'none':'left',clickCount:t==='mouseMoved'?0:1});}else await g.touche(x,y);};
    const tap=async(sel,ms,fx,fy)=>{const r=JSON.parse(await ev(`(function(){for(const e of document.querySelectorAll(${JSON.stringify(sel)})){const b=e.getBoundingClientRect();if(b.width<2||b.height<2)continue;return JSON.stringify([b.left+b.width*${fx||.5},b.top+b.height*${fy||.5}]);}return 'null'})()`));if(!r){console.log(cle,'introuvable',sel);return false;}await touche(r[0],r[1]);await N.dort(ms||1200);return true;};
    const prend=async(nom,opt)=>{opt=opt||{};if(SEUL&&!SEUL.some(x=>nom.indexOf(x)===0))return;try{await g.photo(path.join(OUT,cle+'-'+nom+'.jpg'));const r=JSON.parse(await ev(RELEVE+'('+JSON.stringify(I)+')'));r.erreurs=g.err.slice(n0);n0=g.err.length;rap[nom]=r;fs.writeFileSync(path.join(OUT,'rapport-'+cle+(GR?'-'+GR[0]:'')+'.json'),JSON.stringify(rap,null,1));}catch(e){console.log(cle,nom,'ÉCHEC',e.message.slice(0,120));rap[nom]={echec:e.message};}};
    const js=async(e,ms)=>{try{await ev('(function(){'+e+'})();1');}catch(x){console.log(cle,'js',e.slice(0,60),x.message.slice(0,140));}await N.dort(ms==null?900:ms);};
    const defile=(sel,y)=>js(`var r=document.querySelector(${JSON.stringify(sel)}),n=0;const P=[];for(let q=r.parentElement;q;q=q.parentElement)P.push(q);for(const e of [r].concat([...r.querySelectorAll('*')],P))if(e.scrollHeight>e.clientHeight+8&&/auto|scroll/.test(getComputedStyle(e).overflowY)){e.scrollTop=${y};n++;}if(!n)console.log('rien ne défile')`,500);
    const ferme=()=>js("for(const b of [...document.querySelectorAll('#modale.on .modB .pbtn')].slice(-1))b.click()",500);
    const accueil=async()=>{await js("window.__mGo&&__mGo('home')",1000);};
    const B={ev,js,tap,prend,at,defile,ferme,accueil,touche,charge,call,w,h,I,lg,dort:N.dort,g,ORDI,cle,portrait:h>w};
    const G=require(A.plan?path.resolve(A.plan):'./tour-ecrans.cjs'); /* --plan <fichier> : d'autres groupes que le tour complet */
    for(const nom of Object.keys(G)){if(GR&&!GR.includes(nom))continue;const t0=Date.now();if(!(await charge())){console.log(cle,nom,'PAS PRÊT');continue;}await N.dort(700);
      try{await G[nom](B);}catch(e){console.log(cle,'groupe',nom,'ÉCHEC',e.message.slice(0,200));}
      console.log(cle,nom,Math.round((Date.now()-t0)/1000)+'s');
      fs.writeFileSync(path.join(OUT,'rapport-'+cle+(GR?'-'+GR[0]:'')+'.json'),JSON.stringify(rap,null,1));} /* le relevé s'écrit à chaque groupe : un arrêt au bout du temps ne perd que le groupe en cours */
    bilan[cle]=Object.keys(rap).length;
    const er=[...new Set(Object.values(rap).flatMap(r=>r.erreurs||[]))];if(er.length)console.log(cle,'ERREURS',er.slice(0,8));
  }}catch(e){console.log('ÉCHEC',e.message);}finally{console.log(JSON.stringify(bilan));g.ferme();process.exit(0);}
})();
