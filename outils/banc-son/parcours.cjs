/* TOUS LES SONS DU JEU, À LA SONDE (24/12/2026) : qui joue, qui se tait et pourquoi, ce qui reste allumé, la crête. Toujours muet pour les oreilles. Moins d'une minute chacun :
   node outils/banc-son/parcours.cjs course | menus 844x390 | coffres conso,petit,gros | multi canyon | muet (TOUT=1 : chaque bouton des menus et son son) */
const L=require('./sonde-jeu.cjs'),q=process.argv[2],extra=process.argv[3]||'';
const S={
 async course(){const p=await L.ouvre({w:844,h:390,q:'colonne=0'+(extra?'&'+extra:'')});await p.pret();await L.dort(400);await p.note('accueil');
  await p.ev("dbgJouer();1");await p.touche(422,200);for(let i=0;i<60;i++){await L.dort(300);if(await p.ev("(function(){var s=dbgState();return s.started&&s.running&&!s.gameOver})()"))break;}
  await p.ev("dbgAuto(true,0,{vol:true});1");await L.dort(7000);await p.note('course 7 s');
  await p.ev("try{dbgFren('v',100);dbgFren('entre')}catch(e){''+e}");await L.dort(3000);await p.note('frénésie');
  await p.act('#pauseB,[data-a="pause"],#btnPause');if(!await p.ev("dbgState().paused")){for(const t of ['keyDown','keyUp'])await p.call('Input.dispatchKeyEvent',{type:t,key:'Escape',code:'Escape',windowsVirtualKeyCode:27});}
  await L.dort(1500);console.log('  pause ?',await p.ev("dbgState().paused"));await p.note('PAUSE');
  await p.act('.tp.go[data-a="close"]');await L.dort(4300);console.log('  reprise ?',await p.ev("!dbgState().paused"));await p.note('reprise');
  const cache=v=>p.ev(v?"(function(){Object.defineProperty(document,'hidden',{configurable:true,get:function(){return true}});Object.defineProperty(document,'visibilityState',{configurable:true,get:function(){return 'hidden'}});document.dispatchEvent(new Event('visibilitychange',{bubbles:true}))})()":"(function(){delete document.hidden;delete document.visibilityState;document.dispatchEvent(new Event('visibilitychange',{bubbles:true}));window.dispatchEvent(new Event('pageshow'))})()");
  await cache(1);await L.dort(1500);await p.note('CACHÉE');await cache(0);await L.dort(400);await p.touche(422,200);await L.dort(600);if(await p.ev("dbgState().paused")){await p.act('.tp.go[data-a="close"]');await L.dort(4200);}await p.note('retour');
  const k=await p.ev("__S.L.length");await p.ev("dbgBoom();1");await L.dort(1200);await p.note('mort +1,2 s');await L.dort(5500);await p.note('écran de mort +6,7 s');await p.fil(k);await p.photo((process.env.OUT||require('os').tmpdir())+'/son-mort.jpg');
  await p.act('[data-m="retry"],[data-m="again"],[data-m="play"]');await L.dort(4500);await p.note('rejouée');await p.bilan();p.ferme();},
 async coffres(){const p=await L.ouvre({w:390,h:844,save:{bank:48500,owned:[0,1,2,3],ex:{runs:12},spinJ:0}});const lots=(extra||'conso,petit').split(',');
  const at=async(e,ms)=>{const t0=Date.now();while(Date.now()-t0<ms){try{if(await p.ev(e))return true;}catch(x){}await L.dort(60);}return false;};
  await p.pret();await L.dort(300);await p.touche(195,30);await p.ev("dbgJouer();1");await at("dbgChance().mode==='drive'&&!dbgChance().gameOver&&dbgChance().t>0.5",30000);
  await p.ev("window.__k=__S.L.length;dbgCle(60);1");await L.dort(2600);console.log('[clé sur la route]');await p.fil(await p.ev("__k"));
  await p.ev("dbgCoffre("+lots.length+",'"+lots[0]+"');dbgChance('t',5);dbgChance('mort');1");
  console.log('ouvert',await at("(function(){var c=dbgCoffre();if(/serieW|m2rev/.test(c.bloque))document.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape',bubbles:true}));return c.ouvert})()",25000));
  await p.ev("window.__k=__S.L.length;1");await at("dbgCoffre().etat==='libre'",5000);console.log('[arrivée]');await p.fil(await p.ev("Math.max(0,__k-4)"));
  for(let i=0;i<lots.length;i++){if(i)await p.ev("dbgCoffre(null,'"+lots[i]+"');1");await p.ev("window.__k=__S.L.length;1");
   const r=JSON.parse(await p.ev("(function(){var r=document.querySelectorAll('#coffreM .cfCar')["+((i+1)%3)+"].getBoundingClientRect();return JSON.stringify([r.left+r.width/2,r.top+r.height/2])})()"));
   await p.touche(r[0],r[1]);await L.dort(1500);for(let z=0;z<3;z++){await p.touche(r[0],r[1]);await L.dort(330);}
   await at("document.querySelector('#coffreM').classList.contains('montre')||!dbgCoffre().ouvert",6000);
   if(lots[i]==='epique'){await at("dbgCoffre().etat==='scene-prete'",9000);await p.ev("document.querySelector('#coffreM .cfGo').click();1");}
   if(lots[i]==='coeur'){await at("dbgChance().mode==='drive'&&!dbgChance().gameOver",9000);await L.dort(900);}else await at("dbgCoffre().etat==='fini'",9000);
   await L.dort(300);console.log('['+lots[i]+'] crête '+await p.ev("__S.crete(3500)"));await p.fil(await p.ev("__k"));
   if(i<lots.length-1){await p.ev("document.querySelector('#coffreM .cfOk').click();1");await at("dbgCoffre().etat==='libre'",5000);}}
  await p.note('après');await p.bilan();p.ferme();},
 async menus(){const [W,H]=(extra||'844x390').split('x').map(Number),p=await L.ouvre({w:W,h:H,q:'colonne=0',save:{bank:3000000}});await p.pret();await p.touche(W/2,20);await L.dort(1800);
  const vis="(function(){var W=innerWidth,H=innerHeight,o=[];window.__E=[];document.querySelectorAll('[data-a],[data-m],[data-k],[data-t],[role=button],[role=tab],[role=switch],button,.pbtn,input,select').forEach(function(e){if(e.closest('a[href]'))return;var r=e.getBoundingClientRect();if(r.width<8||r.height<8||r.right<=0||r.bottom<=0||r.left>=W||r.top>=H)return;var x=Math.max(1,Math.min(W-2,r.left+r.width/2)),y=Math.max(1,Math.min(H-2,r.top+r.height/2)),t=document.elementFromPoint(x,y);if(!t||!(e===t||e.contains(t)||t.contains(e)))return;if(window.__E.some(function(z){return z.contains(e)||e.contains(z)}))return;window.__E.push(e);var d=e.dataset;o.push([(e.id?'#'+e.id:'')+(d.a?'[a='+d.a+']':'')+(d.m?'[m='+d.m+']':'')+(d.k?'[k='+d.k+']':'')+(e.id||d.a||d.m||d.k?'':'.'+String(e.className).split(' ')[0]),(e.textContent||'').trim().replace(/\\s+/g,' ').slice(0,22),x,y,e.disabled||e.getAttribute('aria-disabled')==='true'?1:0])});return o})()";
  const vus={},t0=Date.now(),muets=[],doubles=[];let n=0;
  while(Date.now()-t0<52000){let E=await p.ev(vis);const f=E.filter(x=>!vus[x[0]+x[1]]&&!/m=play|m=mu|gJouer|JOUER|PLAY|VERSION|COPIER|EFFACER|REMISE/i.test(x[0]+x[1]));
   /* les sorties en dernier */const so=x=>/close|fermer|retour|back|home|✕|×|garage/i.test(x[0]+x[1])||x[1]==='';f.sort((a,b)=>so(a)-so(b));let e=f[0];
   if(!e){const r=E.find(so);if(r&&(vus['r'+r[0]]||0)<6){vus['r'+r[0]]=(vus['r'+r[0]]||0)+1;e=r;}else{for(const t of ['keyDown','keyUp'])await p.call('Input.dispatchKeyEvent',{type:t,key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await L.dort(500);if(++n>5)break;continue;}}
   vus[e[0]+e[1]]=1;const k=await p.ev("__S.L.length");await p.touche(e[2],e[3]);await L.dort(330);const S1=await p.ev("__S.L.slice("+k+").map(function(x){return x[1]+(x[2]===1?'':' ['+x[2]+']')})"),J=S1.filter(x=>!/\[/.test(x)&&x!=='ui.appui');
   const nom=e[0]+' «'+e[1]+'»'+(e[4]?' (éteint)':'');if(!J.length)muets.push(nom+' → '+S1.join(','));else if(J.length>3||new Set(J).size<J.length)doubles.push(nom+' → '+J.join(','));
   if(process.env.TOUT)console.log('   '+nom+' → '+S1.join(', '));
   if(await p.ev("(function(){try{var s=dbgState();return s.started&&!s.gameOver}catch(e){return false}})()")){console.log('  (course lancée par '+nom+')');break;}}
  console.log('boutons essayés : '+Object.keys(vus).length+' en '+Math.round((Date.now()-t0)/1000)+' s');console.log('MUETS '+muets.length+'\n   '+muets.join('\n   '));console.log('CHARGÉS '+doubles.length+'\n   '+doubles.join('\n   '));await p.photo((process.env.OUT||require('os').tmpdir())+'/son-menus.jpg');await p.bilan();p.ferme();},
 async muet(){const p=await L.ouvre({w:844,h:390,q:'colonne=0'});await p.pret();await p.ev("dbgJouer();1");await p.touche(422,20);
  for(let i=0;i<60;i++){await L.dort(300);if(await p.ev("(function(){var s=dbgState();return s.started&&s.running&&!s.gameOver})()"))break;}
  await p.ev("dbgAuto(true,0,{vol:true});1");await L.dort(3500);const esc=async()=>{for(const t of ['keyDown','keyUp'])await p.call('Input.dispatchKeyEvent',{type:t,key:'Escape',code:'Escape',windowsVirtualKeyCode:27});};
  const cr=async n=>console.log('  '+n+' : '+await p.ev("__S.crete(900)")+' · réglages '+await p.ev("(function(){var d=JSON.parse(localStorage.cashcarSave);return 'son '+d.sfx+' musique '+d.mus})()")+' · pause '+await p.ev("dbgState().paused"));
  await cr('tout allumé');
  for(const [n,s] of [['SON coupé','[data-m="snd"]'],['SON et MUSIQUE coupés','[data-m="mus"]'],['MUSIQUE seule coupée','[data-m="snd"]'],['tout rallumé','[data-m="mus"]']]){await esc();await L.dort(900);const vu=await p.ev("(function(){return [].map.call(document.querySelectorAll('[data-m]'),function(e){var r=e.getBoundingClientRect();return r.width>5?e.dataset.m:''}).filter(Boolean).join(',')})()");
    let r=await p.act('.on '+s+','+s);await L.dort(400);if(n==='SON coupé'){console.log('   boutons de la pause : '+vu);await p.photo((process.env.OUT||require('os').tmpdir())+'/son-pause.jpg');}
    await p.act('.tp.go[data-a="close"]');await L.dort(4200);await cr(n+' ('+r+')');}
  await p.bilan();p.ferme();},
 async multi(){const p=await L.ouvre({multi:true,w:844,h:390,q:'essai=1&palier=1&bots=7&carte='+(extra||'nuages'),avant:"try{localStorage.setItem('cashcarMultiRegles','1')}catch(e){}"});
  let ph='';for(let i=0;i<90;i++){try{await p.touche(422,234);}catch(e){}await L.dort(600);try{ph=await p.ev("(function(){var d=window.dbgMulti&&window.dbgMulti();return d?(d.on?'on:':'off:')+(d.phase||''):''})()");}catch(e){}if(/^on:/.test(ph))break;}
  console.log('  parti',ph);await L.dort(1000);await p.note('grille');await p.ev("window.dbgAuto&&dbgAuto(true,0,{vol:true});1");await L.dort(+(process.env.DUREE||11)*1000);await p.note('course');await p.ev("dbgBoom();1");await L.dort(1500);await p.note('éliminé');await L.dort(8000);await p.note('spectateur / fin');await p.fil();
  console.log('  sons du multi : '+JSON.stringify(await p.ev("(function(){var d=dbgMultiSon();return {recus:d.recus,err:d.err,errD:d.errD}})()")));await p.photo((process.env.OUT||require('os').tmpdir())+'/son-multi.jpg');await p.bilan();p.ferme();}
};
S[q]().then(()=>process.exit(0)).catch(e=>{console.error('banc',e.stack);process.exit(1)});
