/* CE QUE CHAQUE ÉCRAN COÛTE QUAND ON N'Y TOUCHE PAS (24/12/2026, dernier tour sur la chauffe) : la chaleur, c'est du travail par seconde.
   [RACINE=<autre exemplaire du jeu>] node outils/banc-chaleur/ecrans.cjs [secondes=6] [écran,écran…]
   Q=<paramètres d'adresse> (carte=ville…) et GRAINE=<n> fixent le décor.
   Par écran : images 3D dessinées par seconde, processeur du fil principal (% d'une seconde, script et style compris), appels de dessin et triangles par image. Sur le Mac : sert à comparer, pas à prédire l'iPhone. */
const N=require('../nav.cjs'),SEC=+(process.argv[2]||6),VEUT=(process.argv[3]||'').split(',').filter(Boolean);
const TAPE=re=>"(function(){var L=[].filter.call(document.querySelectorAll('button,[role=button],.pbtn,.mBtn,[data-go],[data-m]'),function(e){var r=e.getBoundingClientRect();return r.width>0&&r.height>0&&"+re+".test((e.textContent||'').trim()+' '+(e.getAttribute('aria-label')||'')+' '+e.id);});if(!L.length)return 'absent';L[0].click();return (L[0].id||L[0].className||L[0].tagName)+'';})()";
const E=[['accueil',null],['missions',"/MISSIONS|SERIE/i"],['garage',"/^GARAGE|jouerGarage|gmGarage/i"],['boutique',"/^ACHAT|BOUTIQUE/i"],['reglages',"/R[EÉ]GLAGES/i"],['course','course'],['pause','pause'],['mort','mort']];
/* les vrais appels à la puce, comptés à la source (renderer.info ne garde que la dernière passe) */
const COMPTE="(function(){window.__gl=[0,0];var P=window.WebGL2RenderingContext&&WebGL2RenderingContext.prototype;if(!P)return;['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'].forEach(function(k){var f=P[k],e=/Elements/.test(k),i=/Instanced/.test(k);P[k]=function(){window.__gl[0]++;window.__gl[1]+=(e?arguments[1]:arguments[2])*(i?arguments[e?4:3]:1)/3;return f.apply(this,arguments);};});})();";
/* le même hasard des deux côtés (GRAINE=7) : même route, même décor, même météo */
const HASARD="(function(){var a="+(+(process.env.GRAINE||7))+";Math.random=function(){a=(a+0x6D2B79F5)|0;var t=Math.imul(a^(a>>>15),a|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};})();";
(async()=>{const R=[];for(const [nom,quoi] of E){if(VEUT.length&&!VEUT.includes(nom))continue;
 const p=await N.ouvre({w:390,h:844,dpr:3,q:'appareil=iPhone14,2&sans=pilauto'+(process.env.Q?'&'+process.env.Q:''),save:{bank:48500,owned:[0,1,2,3],ex:{runs:12}},avant:COMPTE+HASARD});
 try{await p.pret();await N.dort(9000);let v='';
  if(quoi==='course'||quoi==='pause'||quoi==='mort'){await p.ev("(dbgJouer(),1)");for(let i=0;i<60;i++){await N.dort(400);if(await p.ev("dbgState().s>40"))break;}await p.ev("(window.dbgAuto&&dbgAuto(true,0,{vol:true}),1)");await N.dort(5000);
   if(quoi==='pause'){await p.ev("(window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyP',key:'p',bubbles:true})),1)");await N.dort(600);if(!await p.ev("dbgState().paused")){v=await p.ev(TAPE("/PAUSE|^II$/i"));}await N.dort(2500);v+=' pause='+await p.ev("dbgState().paused");}
   if(quoi==='mort'){await p.ev("(dbgAuto(true,300),1)");for(let i=0;i<90;i++){await N.dort(400);if(await p.ev("dbgState().gameOver"))break;}await N.dort(14000);v='mort='+await p.ev("dbgState().gameOver");}}
  else if(quoi){v=await p.ev(TAPE(quoi));await N.dort(7000);}
  await p.call('Performance.enable');const m=async()=>{const r=await p.call('Performance.getMetrics'),o={};for(const x of r.metrics)o[x.name]=x.value;o.img=await p.ev("window.__imagesJeu|0");const g=await p.ev("window.__gl.slice()");o.ap=g[0];o.tr=g[1];return o;};
  const a=await m();await N.dort(SEC*1000);const b=await m(),dt=b.Timestamp-a.Timestamp;
  const l={ecran:nom,s:await p.ev("Math.round(dbgState().s)"),ips:+((b.img-a.img)/dt).toFixed(1),cpu:+(100*(b.TaskDuration-a.TaskDuration)/dt).toFixed(1),script:+(100*(b.ScriptDuration-a.ScriptDuration)/dt).toFixed(1),style:+(100*(b.RecalcStyleDuration+b.LayoutDuration-a.RecalcStyleDuration-a.LayoutDuration)/dt).toFixed(1),appels:Math.round((b.ap-a.ap)/Math.max(1,b.img-a.img)),kTri:Math.round((b.tr-a.tr)/Math.max(1,b.img-a.img)/1000),v,err:p.err.length};
  R.push(l);console.log(JSON.stringify(l));if(process.env.PHOTO)await p.photo(process.env.PHOTO+'-'+nom+'.jpg');
 }catch(e){console.log(nom,'KO',e.message);}finally{await p.ferme();}}process.exit(0);})();
