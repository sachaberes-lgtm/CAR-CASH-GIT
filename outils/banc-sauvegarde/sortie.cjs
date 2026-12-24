/* LA SAUVEGARDE AVANT UNE SORTIE (24/12/2026) : dans le vrai jeu, muet, téléphone émulé (outils/nav.cjs).
   1. chaque mission récupérable : réussie deux fois, récupérée cinq fois, page rechargée → une seule récompense ;
   2. EFFACER MA PROGRESSION, par le vrai bouton : après le rechargement, tout est vierge ;
   3. une sauvegarde abîmée (texte tronqué, null, nombres fous) : le jeu démarre, sans erreur, et la banque est un nombre.
   node outils/banc-sauvegarde/sortie.cjs   → SAUVEGARDE OK / KO. Remplace efface.cjs et missions-recompense.cjs (missions et chemins d'octobre). */
const N=require('../nav.cjs');let ko=0;const dit=(ok,quoi,d)=>{if(!ok)ko++;console.log((ok?'  OK  ':'  KO  ')+quoi+(d?' — '+d:''));};
(async()=>{
  let p=await N.ouvre({w:844,h:390});
  try{await p.pret();
    const lire=async()=>JSON.parse(await p.ev(`(()=>{SAVE_=JSON.parse(localStorage.cashcarSave);return JSON.stringify({bank:SAVE_.bank,owned:SAVE_.owned.length,own:SAVE_.shop.own.length,ok:SAVE_.m2.ok,pr:SAVE_.m2.pr});})()`));
    const L=JSON.parse(await p.ev(`JSON.stringify(dbgMissions().filter(m=>m.auGarage!==false&&!m.reussie).map(m=>({id:m.id,f:m.famille,r:m.recompense})))`));
    const genre=m=>Object.keys(m.r||{}).join('+')||typeof m.r,vus={},choix=[];for(const m of L){const g=genre(m);if((vus[g]=(vus[g]||0)+1)<=2)choix.push(m);}
    console.log('  '+L.length+' missions, essai de '+choix.length+' : '+choix.map(m=>m.id+' ('+genre(m)+')').join(', '));
    for(const m of choix){const a=await lire();
      await p.ev(`dbgMissions('gagne','${m.id}');dbgMissions('gagne','${m.id}');1`);
      const un=await p.ev(`(()=>{dbgMissions('prend','${m.id}');return 1;})()`);await N.dort(150);const b=await lire();
      await p.ev(`(()=>{for(let i=0;i<4;i++)dbgMissions('prend','${m.id}');return 1;})()`);await N.dort(150);const c=await lire();
      const n=(L,x)=>L.filter(y=>y===x).length;
      dit(n(c.ok,m.id)===1&&n(c.pr,m.id)===1&&c.bank===b.bank&&c.owned===b.owned&&c.own===b.own,m.id+' ('+genre(m)+') : une seule récompense','banque '+a.bank+' → '+c.bank+', caisses '+a.owned+' → '+c.owned+', habillages '+a.own+' → '+c.own);}
    const av=await lire();await p.call('Page.reload');await p.pret();const ap=await lire();
    dit(ap.bank===av.bank&&ap.owned===av.owned&&ap.own===av.own&&ap.pr.length===av.pr.length,'après rechargement : rien de perdu, rien de versé en double','banque '+av.bank+' → '+ap.bank);
    /* 2 */
    await p.ev(`document.querySelector('[data-m="set"]').click()`);await N.dort(900);
    await p.ev(`document.querySelector('#mSet [data-m="wipe"]').click()`);await N.dort(1500);
    dit(await p.ev(`document.querySelector('#modale').classList.contains('on')`),'EFFACER demande une confirmation');
    await p.ev(`document.querySelector('#modale .pb-red').click()`);await N.dort(2500);await p.pret();const v=await lire();
    dit(!(v.bank>0)&&v.owned<=1&&v.pr.length===0&&v.own===0,'EFFACER MA PROGRESSION : vierge après rechargement','banque '+v.bank+', caisses '+v.owned+', missions '+v.pr.length);
    dit(!p.err.length,'aucune erreur',p.err.slice(0,2).join(' / '));
  }finally{p.ferme();}
  /* 3 */
  for(const [nom,s] of [['texte tronqué','{"v":2,"bank":12'],['null','null'],['nombres fous','{"v":2,"bank":"NaN","owned":[0,999,-4,"x"],"equipped":9999,"shop":null,"m2":{"ok":7},"best":-1e999}'],['tableau','[]']]){
    p=await N.ouvre({w:844,h:390,avant:`try{if(!sessionStorage.ab){sessionStorage.ab=1;localStorage.setItem('cashcarSave',${JSON.stringify(s)});}}catch(e){}`});
    try{const ok=await p.pret(40000);const b=await p.ev(`(()=>{let d={};try{d=JSON.parse(localStorage.cashcarSave)||{};}catch(e){}return JSON.stringify({b:typeof d.bank+' '+d.bank,txt:/NaN|undefined|Infinity/.test(document.body.innerText)});})()`);
      dit(ok&&!p.err.length&&!/"txt":true/.test(b),'sauvegarde abîmée ('+nom+') : le jeu démarre',b+(p.err[0]?' '+p.err[0]:''));
    }finally{p.ferme();}}
  console.log(ko?'SAUVEGARDE KO ('+ko+')':'SAUVEGARDE OK');process.exit(ko?1:0);
})().catch(e=>{console.error('échec du banc : '+e.message);process.exit(1);});
