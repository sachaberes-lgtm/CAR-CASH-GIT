/* LES RIVALES BÂTIES UNE PAR UNE (24/12/2026, grande optimisation) : le départ étalé (D.avantPiste) rend-il la même course que d'un bloc ?
   node outils/multi/banc-rivales-etalees.cjs            → deux courses, même graine de salle si possible : signature de la route, rivales dans la scène, ma caisse, le pire blocage
   node outils/multi/banc-rivales-etalees.cjs annule     → je quitte (dbgMultiAnnule) pendant que les rivales se bâtissent : ma caisse doit revenir, visible, et le menu répondre */
const N=require('../nav.cjs'),annule=process.argv[2]==='annule';
const LIT="(function(){var D=dbgScene(),R=dbgRoute(),h=2166136261>>>0,n=0,q=D.scene.children;for(var i=0;i<R.pts.length;i+=7){var p=R.pts[i];h=Math.imul(h^Math.round(p.x*50),16777619)>>>0;h=Math.imul(h^Math.round(p.y*50),16777619)>>>0;h=Math.imul(h^Math.round(p.z*50),16777619)>>>0;}"
 +"var r=[];q.forEach(function(o){if(o.userData&&o.userData.cleVraie!=null)r.push(o.userData.cleVraie);});var m=0;D.car.traverse(function(o){if(o.isMesh)m++;});var M=dbgMulti();"
 +"return JSON.stringify({graine:M.graine,route:h,pts:R.pts.length,rivales:r.length,modeles:Array.from(new Set(r)).length,maCaisse:D.car.visible,mailles:m,forme:D.car.userData.shape,blocs:window.__blocs});})()";
async function une(q,cdp){const p=await N.ouvre({multi:true,q:'essai=1&bots=7&palier=6&carte=nuages'+(q?'&'+q:''),save:{bank:48500,owned:[0,1,2,3],ex:{runs:12},reglesMulti:1}});
 try{await p.pret();await p.ev("(function(){localStorage.setItem('cashcarMultiRegles','1');window.__blocs=[];try{new PerformanceObserver(function(l){l.getEntries().forEach(function(e){window.__blocs.push(Math.round(e.duration));});}).observe({entryTypes:['longtask']});}catch(e){}return 1;})()");
  if(annule){await p.ev("(function(){window.__av=dbgScene().car.userData.shape;var t=setInterval(function(){if(!dbgScene().car.visible){clearInterval(t);window.__vu=1;MULTI_Q();}},4);window.MULTI_Q=function(){window.__bouton=dbgMultiAnnule();};return 1;})()");}
  const t0=Date.now();let e=null;while(Date.now()-t0<60000){try{e=JSON.parse(await p.ev(LIT));}catch(x){e=null;}
   if(annule){const v=await p.ev("JSON.stringify([window.__vu||0,window.__bouton||''])");if(JSON.parse(v)[0]){await N.dort(1500);return {vu:v,apres:JSON.parse(await p.ev(LIT)),avant:await p.ev("window.__av"),err:p.erreurs?p.erreurs.length:null};}}
   else if(e&&e.rivales>=7){await N.dort(1500);return JSON.parse(await p.ev(LIT));}
   await N.dort(150);}
  return {rate:true,e:e};
 }finally{await p.ferme();}}
(async()=>{if(annule){console.log(JSON.stringify(await une('')));process.exit(0);}
 const a=await une('');console.log('étalé  ',JSON.stringify(a));const b=await une('sans=rivalesetalees');console.log('d’un bloc',JSON.stringify(b));process.exit(0);})().catch(e=>{console.log('KO',e.message);process.exit(1);});
