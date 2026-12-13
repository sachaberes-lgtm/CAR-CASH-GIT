/* ou en sont les bots, face aux joueurs, sur ce que Sacha demande le 30/11 (figures en l'air, raccourcis) ? lecture seule, rien n'est joue.
   usage (depuis la racine du depot) : node ml/ecurie/etude/figures-et-raccourcis/face-aux-joueurs.js > ml/ecurie/etude/figures-et-raccourcis/sorties/face-aux-joueurs.txt */
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const R=require(path.resolve('ml/bot/ressemblance.js'));
const {partiesJoueurs}=require(path.resolve('ml/bot/mesures.js'));
const PIL={temoin:'ml/ecurie/etude/echelle-de-bots/handicap-essai/parties/temoin','copie-15':'ml/ecurie/etude/contre-coups/parties/copie-15',
  machine:'ml/ecurie/etude/echelle-de-bots/handicap-essai/parties/machine','sans-coups':'ml/ecurie/etude/echelle-de-bots/main-decomposee/parties/sans-coups'};
const CLES=['figures','raccourcis','air','vols','volDuree','volHaut','nitro','dessous','ondulation','vitesse'];
/* les figures PAYEES par minute d'un lot de parties (somme des evenements figure_payee / duree) */
function payees(P){let n=0,s=0;for(const c of P){const d=(c.fin&&c.fin.t)||0;if(d<60)continue;s+=d;for(const e of c.ev||[]){if(e&&(e.k==='figure_payee'||e[1]==='figure_payee'||e.type==='figure_payee'))n+=(e.n||e[2]||1);}}return s?{parMin:+(n/(s/60)).toFixed(2),minutes:+(s/60).toFixed(1)}:null;}
/* les joueurs */
const D='ml/bot/etalon',lus=fs.readdirSync(D).filter(x=>x.endsWith('.json')).map(x=>({nom:x,j:JSON.parse(fs.readFileSync(path.join(D,x),'utf8'))}));
/* les joueurs au clavier seulement, comme la reference */
const PJ=partiesJoueurs(lus).parties.filter(c=>{const k=(c.cols||[]).indexOf('doigt');return !(k>=0&&c.ech.some(e=>e[k]));});const ref=R.reference(R.joueurs('clavier'));
console.log('JOUEURS (clavier) : '+R.joueurs('clavier').length+' parties de plus de 60 s');
for(const k of CLES)if(ref[k])console.log('  '+k.padEnd(12)+' '+ref[k].m.toFixed(3)+' +- '+ref[k].s.toFixed(3));
console.log('  un evenement des joueurs : '+JSON.stringify((PJ[0].ev||[]).find(e=>JSON.stringify(e).indexOf('figure_payee')>=0)||null));
console.log('  figures payees : '+JSON.stringify(payees(PJ)));
for(const nom in PIL){const d=PIL[nom],P=fs.readdirSync(d).filter(x=>x.endsWith('.json.gz')).map(x=>JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(d,x))).toString('utf8')).partie);
  const E=R.ecart(P,{humains:'clavier'});const m={};for(const x of E.mesures)m[x.cle]=x;
  console.log('\n'+nom+' : '+P.length+' courses, '+E.parties+' de plus de 60 s, ecart classique '+E.ecart+' ; figures payees '+JSON.stringify(payees(P)));
  for(const k of CLES)if(m[k])console.log('  '+k.padEnd(12)+' bot '+String(m[k].bot).padStart(8)+'  joueurs '+String(m[k].joueurs).padStart(8)+'  z '+(m[k].z>=0?'+':'')+m[k].z.toFixed(2));}
