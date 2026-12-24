/* node outils/banc-coffres/parcours.cjs <nom> <w> <h> <lots,séparés> [en] [extra] : les coffres dans le vrai jeu, photos à chaque étape */
const N=require('../nav.cjs');const [nom,W,H,lots,lg,q]=process.argv.slice(2),w=+W,h=+H,L=lots.split(',');
const OUT=process.env.OUT||require('fs').mkdtempSync(require('path').join(require('os').tmpdir(),'coffres-'));console.log('photos dans',OUT);
(async()=>{const g=await N.ouvre({w,h,dpr:2,q:q||'',avant:"localStorage.setItem('ccLang','"+(lg||'fr')+"');",save:{bank:48500,owned:[0,1,2,3],ex:{runs:12},plq:{m:'fr',x:'CC-161-RZ',ok:1},spinJ:0}});
 const at=async(e,ms)=>{const t0=Date.now();while(Date.now()-t0<ms){try{if(await g.ev(e))return true;}catch(x){}await N.dort(100);}return false;};
 let k=0;const ph=async n=>{await g.photo(`${OUT}/${nom}-${String(k++).padStart(2,'0')}-${n}.jpg`);};
 try{console.log('prêt',await g.pret(60000));await N.dort(500);
  await g.ev("dbgJouer();1");console.log('course',await at("dbgChance().mode==='drive'&&!dbgChance().gameOver&&dbgChance().t>0.5",30000));
  if(process.env.CLE){await g.ev("dbgCle(60);1");for(let i=0;i<4;i++){await N.dort(250);await ph('cle'+i);}await N.dort(1500);console.log('après la clé',await g.ev("JSON.stringify(dbgCoffre())"));await ph('toast');}
  await g.ev("dbgCoffre("+L.length+",'"+L[0]+"');dbgChance('t',5);dbgChance('mort');1");
  const ok=await at("(function(){var c=dbgCoffre();if(/serieW|m2rev/.test(c.bloque))document.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape',bubbles:true}));return c.ouvert})()",25000);
  console.log('ouvert',ok,await g.ev("JSON.stringify(dbgCoffre())"));if(!ok){await ph('bloque');throw new Error('pas ouvert');}
  await N.dort(350);await ph('arrive');await at("dbgCoffre().etat==='libre'",5000);await N.dort(500);await ph('libre');
  for(let i=0;i<L.length;i++){if(i){await g.ev("dbgCoffre(null,'"+L[i]+"');1");}
   const r=JSON.parse(await g.ev("(function(){var r=document.querySelectorAll('#coffreM .cfCar')["+((i+1)%3)+"].getBoundingClientRect();return JSON.stringify([r.left+r.width/2,r.top+r.height/2])})()"));
   await g.touche(r[0],r[1]);await N.dort(700);if(!i)await ph(L[i]+'-vol');await at("dbgCoffre().etat!=='ouvre'||document.querySelector('#coffreM .cfDit').textContent.length>6",3000);await N.dort(250);if(!i)await ph(L[i]+'-force');
   await at("document.querySelector('#coffreM').classList.contains('montre')||!dbgCoffre().ouvert",6000);await N.dort(450);await ph(L[i]+'-gain');
   if(L[i]==='epique'){await at("dbgCoffre().etat==='scene-prete'",9000);await ph('epique-scene');await g.ev("document.querySelector('#coffreM .cfGo').click();1");}
   if(L[i]==='coeur'){await at("dbgChance().mode==='drive'&&!dbgChance().gameOver",9000);await N.dort(700);await ph('coeur-reprise');console.log('cœur',await g.ev("JSON.stringify([dbgChance().mode,dbgChance().gameOver,dbgCoffre()])"));break;}
   await at("dbgCoffre().etat==='fini'",9000);await N.dort(400);await ph(L[i]+'-bilan');console.log(L[i],await g.ev("JSON.stringify([dbgCoffre().R,dbgCoffre().don,dbgCoffre().cles,dbgCoffre().bons])"));
   if(i===0){await g.ev("document.querySelector('#coffreM .cfInfo').click();1");await N.dort(300);await ph('chances');await g.ev("document.querySelector('#coffreM .cfChances').click();1");}
   if(i<L.length-1){await g.ev("document.querySelector('#coffreM .cfOk').click();1");await at("dbgCoffre().etat==='libre'",5000);}
  }
  console.log('gels',JSON.stringify(await g.gels()));console.log('erreurs',g.err.slice(0,6));
 }catch(e){console.log('ÉCHEC',e.message,g.err.slice(0,5));}finally{g.ferme();process.exit(0);}
})();
