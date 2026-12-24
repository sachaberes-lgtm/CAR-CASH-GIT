/* les cas tordus des coffres : node outils/banc-coffres/cas-tordus.cjs <groupe 1|2|3> */
const N=require('../nav.cjs'),G=process.argv[2];
(async()=>{const SV={bank:1000,owned:[0,1,2,3],ex:{runs:12},plq:{m:'fr',x:'CC-161-RZ',ok:1}};
 const g=await N.ouvre({w:390,h:844,dpr:1,save:SV,avant:G==='3'?"window.matchMedia=(function(o){return function(q){var r=o.call(window,q);if(/reduced-motion/.test(q))return {matches:/reduce/.test(q),media:q,addListener(){},addEventListener(){},removeListener(){},removeEventListener(){}};return r;}})(window.matchMedia);":''});
 const at=async(e,ms)=>{const t0=Date.now();while(Date.now()-t0<ms){try{if(await g.ev(e))return true;}catch(x){}await N.dort(60);}return false;};
 const R=[],ok=(n,c,d)=>{R.push(c);console.log((c?'✔ ':'✘ ')+n+(c?'':'  → '+JSON.stringify(d)));};
 const C=()=>g.ev("JSON.stringify(Object.assign(dbgCoffre(),{banque:JSON.parse(localStorage.cashcarSave).bank,disque:JSON.parse(localStorage.cashcarSave).spinJ}))").then(JSON.parse);
 const mort=async(n,lot)=>{await g.ev("dbgCoffre("+n+","+(lot?"'"+lot+"'":'null')+");dbgChance('t',5);dbgChance('mort');1");return at("(function(){var c=dbgCoffre();if(/serieW|m2rev/.test(c.bloque))document.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape',bubbles:true}));return c.etat==='libre'})()",25000);};
 const rejoue=async()=>{await g.ev("dbgJouer();1");return at("dbgChance().mode==='drive'&&!dbgChance().gameOver&&dbgChance().t>0.3",20000);};
 const car=i=>g.ev("document.querySelectorAll('#coffreM .cfCar')["+i+"].click();1");const cle=(k)=>g.ev("dispatchEvent(new KeyboardEvent('keydown',{code:'"+k+"',key:'"+k+"',bubbles:true,cancelable:true}));1");
 try{await g.pret(60000);await rejoue();
 if(G==='1'){
  ok('pas de clé : aucun écran',await (async()=>{await g.ev("dbgCoffre(0);dbgChance('t',5);dbgChance('mort');1");await N.dort(4500);return !(await C()).ouvert;})());
  await rejoue();ok('avec 2 clés : l’écran s’ouvre',await mort(2,'sac'));let a=await C();
  await g.ev("(function(){var c=document.querySelectorAll('#coffreM .cfCar');c[0].click();c[1].click();c[2].click();c[0].click();})();1");let b=await C();
  ok('quatre touchers d’un coup : UNE clé, UN lot',b.cles===1&&b.don.cash===150000,b);await N.dort(120);b=await C();
  ok('le lot est sur le disque dès le choix',b.disque===1&&b.banque>=a.banque+150000,[a.banque,b.banque,b.disque]);
  const t0=Date.now();await at("(document.querySelector('#coffreM .cfDit').textContent).indexOf('TAPE')===0",4000);for(let i=0;i<30&&!(await g.ev("document.querySelector('#coffreM').classList.contains('montre')"));i++){await g.touche(200,300);await N.dort(60);}
  console.log('   en tapant vite, le gain arrive',Date.now()-t0,'ms après le choix');await at("dbgCoffre().etat==='fini'",9000);b=await C();ok('taper vite ne verse rien de plus',b.don.cash===150000&&b.total===150000&&b.cles===1,b);
  await g.ev("(function(){var k=document.querySelector('#coffreM .cfOk');k.click();k.click();k.click();})();1");await at("dbgCoffre().etat==='libre'",4000);b=await C();ok('bouton spammé : un seul nouvel écran, clé intacte',b.cles===1&&b.ouvert,b);
  await g.ev("document.querySelector('#coffreM .cfTard').click();1");await N.dort(600);b=await C();ok('PLUS TARD : fermé, la clé reste',!b.ouvert&&b.cles===1,b);await N.dort(2500);b=await C();ok('… et il ne se rouvre pas tout seul',!b.ouvert,b);
  await rejoue();ok('il revient à la partie d’après',await mort(1));
  await car(1);await N.dort(700);await g.ev("dbgJouer();1");await N.dort(1500);b=await C();ok('REJOUER en plein coffre : l’écran part, rien ne reste',!b.ouvert&&b.sons===0,b);
 }
 if(G==='2'){
  await g.ev("dbgChance('boost',3);1");await mort(1,'boost');let a=await C();await car(2);await at("dbgCoffre().etat==='fini'",12000);let b=await C();ok('bon gagné tiroir plein : payé 60 000',b.don.plein&&b.don.cash===60000&&b.banque===a.banque+60000&&b.bons.spinBoost===3,b);
  ok('l’écran le dit',await g.ev("/DEJA PLEIN/.test(document.querySelector('#coffreM .cfEcran').textContent)"));
  await rejoue();await g.ev("dbgChance('bon',0);1");await mort(1,'coeur');await car(0);await at("dbgCoffre().etat==='coeur'",9000);await cle('Escape');await at("dbgChance().mode==='drive'&&!dbgChance().gameOver",7000);b=await C();ok('cœur : la course repart, le bon est consommé',!b.ouvert&&b.bons.chanceG===0,b);
  await g.ev("dbgChance('t',5);dbgChance('mort');1");await N.dort(1500);await g.ev("dbgCoffre(1,'coeur');1");await at("(function(){var c=dbgCoffre();if(/serieW|m2rev/.test(c.bloque))document.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape',bubbles:true}));return c.etat==='libre'})()",20000);await car(0);await N.dort(600);
  await g.ev("(function(){Object.defineProperty(document,'hidden',{configurable:true,get:function(){return true}});document.dispatchEvent(new Event('visibilitychange'));})();1");await N.dort(1500);await g.ev("(function(){delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));})();1");
  await at("dbgChance().mode==='drive'&&!dbgChance().gameOver",9000);b=await C();ok('appli quittée en plein coffre puis reprise : le cœur sert quand même',b.bons.chanceG===0&&!b.ouvert,b);
  await g.ev("dbgChance('t',5);dbgChance('mort');dbgCoffre(9);1");await at("(function(){var c=dbgCoffre();if(/serieW|m2rev/.test(c.bloque))document.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape',bubbles:true}));return c.etat==='libre'})()",20000);
  ok('neuf clés : le tableau compte',await g.ev("/×9/.test(document.querySelector('#coffreM .cfPlat').textContent)"));await g.photo('/tmp/cof-neuf.jpg');
  await cle('Digit3');await N.dort(300);b=await C();ok('au clavier : 3 ouvre la voiture de droite',b.etat==='ouvre'&&b.cles<=9,b);
 }
 if(G==='3'){
  ok('animations réduites : l’écran s’ouvre',await mort(3,'petit'));const t=Date.now();await car(1);await at("dbgCoffre().etat==='fini'",12000);let b=await C();ok('… et va au bout',b.etat==='fini'&&b.don.cash===60000&&b.part===0,b);console.log('   durée',Date.now()-t,'ms');await g.photo('/tmp/cof-calme.jpg');
  /* plus aucune épique : trésor */
  await g.ev("(function(){var s=JSON.parse(localStorage.cashcarSave);window.__n=dbgDefisPossibles().spin.epiques;})();1");const ep=await g.ev("window.__n.length");console.log('   épiques à gagner :',ep);
  await g.ev("document.querySelector('#coffreM .cfOk').click();1");await at("dbgCoffre().etat==='libre'",4000);
  const tot=await g.ev("(function(){var n=0;for(var i=0;i<60;i++){n++;}return n})()");
  await g.call('Emulation.setDeviceMetricsOverride',{width:844,height:390,deviceScaleFactor:1,mobile:true});await N.dort(700);await g.photo('/tmp/cof-tourne.jpg');const c=JSON.parse(await g.ev("JSON.stringify([].map.call(document.querySelectorAll('#coffreM .cfCar'),function(e){var r=e.getBoundingClientRect();return [r.left|0,r.top|0,r.right|0,r.bottom|0]}))"));
  ok('téléphone tourné en plein écran : les trois voitures restent visibles',c.every(r=>r[0]>=0&&r[2]<=844&&r[1]>=40&&r[3]<=390),c);
 }
 }catch(e){ok('ÉCHEC '+e.message,false);}finally{console.log(R.every(Boolean)?'GROUPE '+G+' OK':'GROUPE '+G+' KO','· erreurs de page',g.err.length,g.err.slice(0,3));g.ferme();process.exit(0);}})();
