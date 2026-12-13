/* ===== VOIR UNE SORTIE DE L'EPREUVE (28/11/2026, etude « experts-palier-30 ») : node voir.js <fichier.json> [pas du journal] ===== */
'use strict';
const j=JSON.parse(require('fs').readFileSync(process.argv[2],'utf8')),pas=+process.argv[3]||5,R=j.resultat;
console.log(j.bras,j.graine,JSON.stringify({palier:R.palier,pieces:R.pieces,survie:R.survie_s,causes:R.causesMorts,cartes:R.cartes,chance:R.chancePrise,empreinte:R.empreinte,msMur:j.msMur,x:j.foisTempsReel}));
console.log('valide',j.valide,JSON.stringify(j.raisons),'tenu',j.tenu_s,'censure',j.censure,'erreurs',JSON.stringify(j.erreursSonde),'ms avant/apres pose',j.msAvantPose,j.msApresPose,'s avant pose',j.sAvantPose);
if(j.imposition)console.log('IMPOSITION',JSON.stringify(j.imposition));
for(const r of j.routes)console.log('ROUTE',JSON.stringify(r));
const c=e=>[e.t,e.mode,'z'+e.zones,e.carte,'s'+e.s+'/'+e.L,'lat'+e.lat,'eng'+e.eng,'pieces'+e.pieces,'v'+e.v,'vMot'+e.vMoteur,'nitro'+e.nitro+'/'+e.nitroPlein,'routeEng'+e.routeEng,'flow'+e.flow,e.cause].join(' ');
j.journal.forEach((e,i)=>{if(i%pas===0)console.log(c(e));});
if(j.avantMort){console.log('--- les 3 dernieres secondes');for(const e of j.avantMort)console.log(c(e));}
if(j.mort)console.log('MORT',c(j.mort.etat));
