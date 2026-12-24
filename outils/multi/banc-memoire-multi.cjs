/* ===== LE BANC MÉMOIRE DU SURVIVANT (2026-12-13, session OPTI MÉMOIRE MULTI : « vérifier qu'après 3 parties Survivant de suite le compte revient au même ») =====
   Trois parties SURVIVANT de suite dans la MÊME page (format iPhone 390x844, `?tel=1` = ALLEGE, Chrome sans fenêtre et muet), 7 bots NEUFS à chaque partie
   (dbgEssaiEncore, multi-ecrans.js), puis MENU ; renderer.info.memory (dbgMemoireMulti, multi-depart.js) en course (+15 s), à la fin, au menu.
     node outils/multi/banc-memoire-multi.cjs [sans=partagebots,videbots] [parties=3]
   ⚠ Sur le Mac partagé : sous le verrou (`~/cash-car/verrou-banc.sh prendre "<qui>"` … `rendre-qui "<qui>"`). */
const N=require('../nav.cjs'),SANS=process.argv[2]||'',TOURS=+(process.argv[3]||3),dort=N.dort; /* (24/12/2026) sur la boîte à outils commune : l'ancien démarrage touchait l'écran à l'aveugle et restait devant les règles du SURVIVANT */
setTimeout(()=>{console.log('DÉLAI DÉPASSÉ');process.exit(3);},11*60*1000);
(async()=>{
  const p=await N.ouvre({multi:true,w:390,h:844,dpr:3,q:'essai=1&palier=1&carte=nuages&bots=7'+(SANS?'&sans='+SANS:''),save:{bank:48500,owned:[0,1,2,3],ex:{runs:12},reglesMulti:1},avant:"try{localStorage.setItem('cashcarMultiRegles','1');}catch(e){}"}),ev=p.ev,erreurs=p.err;
  const mem="(function(){try{return window.dbgMemoireMulti?window.dbgMemoireMulti():null;}catch(e){return {err:e.message};}})()";
  const etat="(function(){try{var d=window.dbgMulti();return (d.on?'on:':'off:')+(d.phase||'');}catch(e){return '?';}})()";
  const res=[];const note=async(l)=>{const m=await ev(mem);res.push([l,m]);console.log(l,JSON.stringify(m));};
  let phase='',dernier=null;await p.pret(40000);try{dernier=await ev(mem);}catch(e){}
  res.push(['menu avant',dernier]);console.log('menu avant',JSON.stringify(dernier));
  for(let g=1;g<=TOURS;g++){
    let t1=Date.now();while(Date.now()-t1<90000){phase=await ev(etat);if(phase==='on:course')break;await dort(500);}
    if(phase!=='on:course'){console.log('partie',g,'ne part pas',phase,erreurs.slice(0,4));break;}
    try{await ev("window.dbgAuto&&window.dbgAuto(true,0,{vol:true})");}catch(e){}
    await dort(15000);await note('course '+g);
    try{await ev("window.dbgAuto(true,400)");}catch(e){}
    t1=Date.now();while(Date.now()-t1<90000){phase=await ev(etat);if(/:fin$/.test(phase))break;await dort(500);}
    await dort(3000);try{await ev("window.dbgPodium&&window.dbgPodium('passer')");}catch(e){}await dort(3000);
    await note('fin '+g+' ('+phase+')');
    if(g<TOURS){let r='';for(let k=0;k<20;k++){r=await ev("window.dbgEssaiEncore()");if(r==='ok')break;await dort(1000);}console.log('encore',r);}
  }
  await ev("window.dbgEssaiEncore('menu')");await dort(5000);await note('menu apres');
  console.log('ERREURS',JSON.stringify(erreurs.slice(0,8)));
  await p.ferme();process.exit(0);
})().catch(e=>{console.log('ÉCHEC',e.message);process.exit(1);});
