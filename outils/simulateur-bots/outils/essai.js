/* essai.js <pilote> <regime> <graine> <secondes> <carte|-> <sans: pieces retirees, ou tout, ou -> [voiture] : une course, son temps de calcul, son empreinte */
const ML=require('../moteur')+'/ml',{ouvrir,charger,course}=require(ML+'/bot/piloter'),V=require('../vite');
const [f,reg,g,t,carte,sans,voit]=process.argv.slice(2),t0=Date.now(),cpu=()=>{const c=process.cpuUsage();return (c.user+c.system)/1e6;};
const l=console.log;console.log=console.error=console.warn=()=>{};
const J=ouvrir({regime:reg}),rate=V.poser(J,sans),C=charger(f),c1=cpu();
const r=course(J,C,+g,{tmax:+t,carte:carte==='-'?null:carte,voiture:voit?+voit:null});console.log=l;const b=r.bilan;
console.log(JSON.stringify({carte,sans,rate:rate.length?rate:undefined,charge:+c1.toFixed(1),course:+(cpu()-c1).toFixed(1),mur:Math.round((Date.now()-t0)/1000),emp:b.empreinte,vues:b.empreinteVues,s:b.duree_s,cause:b.cause,cartes:b.cartes.join(','),fig:b.figures_payees,vols:b.vols,err:b.erreurs}));process.exit(0);
