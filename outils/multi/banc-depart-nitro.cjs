/* LE DÉPART À LA NITRO, RÈGLES DU 15/12/2026 (Sacha : « à partir du 3e feu, si tu maintiens appuyé, bon départ ; avant le 3e feu, mauvais départ »), dans le vrai jeu.
   node outils/multi/banc-depart-nitro.cjs        → 5 départs : au 3e feu tenue = parfait · au 5e tenue = bon · avant les feux tenue = mauvais · au 3e relâchée = normal · rien = normal
   (remplace serveur-multi/tests/depart-nitro.cjs, qui contrôle les règles du 12/12, retirées) */
const N=require('../nav.cjs');
const CAS=[['tenue dès le 3e feu',3,null,/parfait/],['tenue dès le 5e feu',5,null,/bon/],['tenue avant les feux',0,null,/mauvais/],['3e feu puis relâchée au 4e',3,4,/normal/],['rien',null,null,/normal/]]; /* le feu où j'appuie, le feu où je lâche */
const un=async([nom,bas,haut,veut])=>{const p=await N.ouvre({multi:true,q:'essai=1&bots=7&palier=1&carte=nuages',save:{bank:48500,owned:[0,1,2,3],ex:{runs:12},reglesMulti:1},avant:"try{localStorage.setItem('cashcarMultiRegles','1');}catch(e){}"});
 try{await p.pret(40000);
  /* les gestes se jouent DANS la page, au numéro du feu allumé */
  await p.ev("(function(){window.__d={};var bas="+bas+",haut="+haut+",a=0,b=0;var i=setInterval(function(){var q;try{q=dbgDepart();}catch(e){return;}if(!q||!q.actif||q.avantGo==null)return;if(bas!=null&&!a&&q.prete&&!q.lache&&q.feux>=bas){a=1;dbgDepartNitro();}if(haut!=null&&a&&!b&&q.feux>=haut){b=1;dbgDepartNitro(false);}if(q.lache){window.__d.dep=q.dep;window.__d.elan=q.elan;clearInterval(i);setTimeout(function(){var z=dbgDepart();window.__d.v1=z.vA;window.__d.s1=z.s;},1700);}},8);return 1;})()");
  const t0=Date.now();let d={};while(Date.now()-t0<60000){await N.dort(300);d=JSON.parse(await p.ev("JSON.stringify(window.__d)"));if(d.v1!=null)break;}
  const ok=veut.test(String(d.dep));console.log((ok?'  OK   ':'  RATÉ ')+nom.padEnd(24)+' → '+d.dep+' · élan '+d.elan+' s · 1,7 s après le vert : vitesse '+d.v1+', '+Math.round(d.s1||0)+' m'+(p.err.length?' · erreurs '+p.err.slice(0,2).join(' / '):''));return ok;
 }finally{await p.ferme();}};
(async()=>{let v=0;for(const c of CAS)if(await un(c))v++;console.log('RÉSULTAT : '+v+'/'+CAS.length);process.exit(v===CAS.length?0:1);})().catch(e=>{console.log('KO',e.message);process.exit(1);});
