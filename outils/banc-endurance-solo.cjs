/* L'ENDURANCE EN SOLO (24/12/2026) : des parties à la suite dans la même page, la mémoire doit revenir au même niveau.
   node outils/banc-endurance-solo.cjs [parties=8] [secondes=12]      → une ligne par partie : géométries, textures, programmes, tas JS (Mo, après ramassage), images > 70 ms */
const N=require('./nav.cjs'),P=+(process.argv[2]||8),SEC=+(process.argv[3]||12);
const MEM="(function(){var r=(window.dbgMemoireMulti?dbgMemoireMulti():{});return JSON.stringify([r.geometries,r.textures,r.programmes,r.enScene]);})()";
(async()=>{const p=await N.ouvre({w:390,h:844,dpr:2,attente:true,q:'',save:{bank:48500,owned:[0,1,2,3],ex:{runs:12}}});
 const tas=async()=>{await p.call('HeapProfiler.collectGarbage');const r=await p.call('Runtime.getHeapUsage');return Math.round(r.usedSize/1048576);};
 try{await p.pret();await N.dort(3000);console.log('menu     ',await p.ev(MEM),'tas',await tas(),'Mo');await p.gels();
  for(let g=1;g<=P;g++){await p.ev(g===1?"(dbgJouer(),1)":"(function(){var b=document.getElementById('btnRejouer')||[].filter.call(document.querySelectorAll('.pbtn,button,[role=button]'),function(e){return /^\\s*(REJOUER|PLAY AGAIN)/.test(e.textContent)&&e.getBoundingClientRect().height>0;})[0];if(b)b.click();else dbgJouer();return 1;})()");
   const t0=Date.now();let ok=false;while(Date.now()-t0<30000){await N.dort(400);if(await p.ev("!!(dbgState().started&&!dbgState().gameOver&&dbgState().s>30)")){ok=true;break;}}
   if(!ok){console.log('partie',g,'ne part pas',await p.ev("JSON.stringify(dbgState()).slice(0,300)"));break;}
   try{await p.ev("(window.dbgAuto&&dbgAuto(true,0,{vol:true}),1)");}catch(e){}
   await N.dort(SEC*1000);const c=await p.ev("dbgRoute().carte||(dbgPrebati&&dbgPrebati().carte)||''").catch(()=>''),m=await p.ev(MEM),s=await p.ev("Math.round(dbgState().s)");
   await p.ev("(function(){try{mortCause='test';}catch(e){}if(window.dbgMeurs)dbgMeurs();return 1;})()");
   await p.ev("(window.dbgAuto&&dbgAuto(true,400),1)").catch(()=>0);
   const t1=Date.now();while(Date.now()-t1<40000){await N.dort(400);if(await p.ev("!!dbgState().gameOver"))break;}
   await N.dort(4000);const ge=await p.gels();console.log('partie',String(g).padStart(2),m,'tas',await tas(),'Mo · s',s,c,'· images longues',ge.length,'pires',ge.sort((a,b)=>b-a).slice(0,4).join(' '));}
  console.log('ERREURS',JSON.stringify(p.err.slice(0,6)));
 }finally{await p.ferme();}process.exit(0);})().catch(e=>{console.log('KO',e.message);process.exit(1);});
