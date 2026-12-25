/* ===== LES COFFRES, UN MILLION DE TIRAGES CONTRE LA PAGE « TES CHANCES » (25/12/2026) =====
   Le vrai jeu sans écran : coffreRemplit() remplit, coffreChances() écrit la page ; chaque pourcentage LU SUR LA PAGE (français et anglais) est comparé à ce qui sort.
   Trois joueurs : neuf · toutes les épiques déjà à lui (la voiture devient un TRÉSOR, la page le dit) · tiroirs pleins (le bon est payé en argent, la page le dit).
   Puis 60 000 lots VERSÉS par coffreDonne : ce qui entre au compte est au centime ce que la page annonce.
   `node outils/banc-coffres/million.cjs [tirages]` : aucun navigateur, code 0 si tout est juste. */
'use strict';
const R=require('path').join(__dirname,'..','..'),e0=console.error;console.error=function(){};
const ev=require(R+'/ml/reel/jeu-reel.js').creer({silence:true,query:'&allege=1'}).ev;console.error=e0;
const N=+process.argv[2]||1e6;let ko=0;const T=function(n,ok,d){if(!ok)ko++;console.log((ok?'  ok  ':'  KO  ')+n+(ok||d===undefined?'':' '+JSON.stringify(d)));};
ev(`globalThis.__page=function(fr){var g=LANG;LANG=fr?'fr':'en';var c=COFFRE.chEl,e=COFFRE.etat;COFFRE.etat='libre';COFFRE.chEl={classList:{contains:function(){return false;},toggle:function(){}},innerHTML:''};
  try{coffreChances(true);return COFFRE.chEl.innerHTML;}finally{COFFRE.chEl=c;COFFRE.etat=e;LANG=g;}};
 globalThis.__tire=function(n){var o={},i,j;for(i=0;i<n;i++){var c=coffreRemplit().contenu;for(j=0;j<3;j++)o[c[j].id]=(o[c[j].id]||0)+1;}return JSON.stringify(o);};
 globalThis.__neuf=function(){SAVE.d=SAVE.san(null);SAVE.d.bank=1000;};1`);
const lis=function(fr){return ev('__page('+fr+')').split('<li>').slice(1).map(function(x){const b=/<b>([\d.,]+) ?%<\/b>/.exec(x),i=/<i>(.*?)<\/i>/.exec(x),n=/<span>(.*?)(<i>|<\/span>)/.exec(x);return {nom:n[1],sous:i?i[1]:'',p:+b[1].replace(',','.')};});};
const ids=JSON.parse(ev('JSON.stringify(COFFRE.lots.concat(COFFRE.conso).map(function(l){return l.id;}))'));
const tour=function(titre,prep){ev('__neuf();'+prep+';1');console.log('\n'+titre);
  const P=lis(true),A=lis(false),o=JSON.parse(ev('__tire('+Math.ceil(N/3)+')')),n=ids.reduce(function(s,k){return s+(o[k]||0);},0);
  P.forEach(function(l,i){const p=100*(o[ids[i]]||0)/n,et=100*Math.sqrt(l.p/100*(1-l.p/100)/n);T((l.nom+(l.sous?' ('+l.sous+')':'')).padEnd(52)+' page '+String(l.p).padStart(5)+' % · sorti '+p.toFixed(3)+' %',Math.abs(p-l.p)<=4.5*et+1e-9&&A[i].p===l.p,[A[i].p,et]);});
  T('la page fait 100 %',Math.abs(P.reduce(function(s,l){return s+l.p;},0)-100)<1e-6);return P;};
const EPIQ='SAVE.d.owned=CARS.map(function(c,i){return i;}).filter(function(i){return spinEpiqueOk(i);})';
let P=tour('UN JOUEUR NEUF, '+N+' coffres','');T('la voiture épique est annoncée',P.some(function(l){return /VOITURE/.test(l.nom);}));
P=tour('TOUTES LES ÉPIQUES DÉJÀ À LUI',EPIQ);T('la page ne promet plus de voiture, elle dit le trésor',!P.some(function(l){return /VOITURE/.test(l.nom);})&&P.some(function(l){return /TRESOR/.test(l.nom)&&/500/.test(l.sous);}),P);
P=tour('TIROIRS PLEINS (3 et 3)','SAVE.d.chanceG=3;SAVE.d.spinBoost=3');T('la page dit que les deux bons seront payés en argent',P.filter(function(l){return /DEJA PLEIN.*60/.test(l.sous);}).length===2,P);
console.log('\n60 000 LOTS VERSÉS');
const V=JSON.parse(ev(`(function(){var L=COFFRE.lots.concat(COFFRE.conso),mal=[],S0=SAVE.flush;SAVE.flush=function(){};try{for(var t=0;t<60000;t++){if(t%50===0){__neuf();if(t%100===0){${EPIQ};}SAVE.d.chanceG=t%4;SAVE.d.spinBoost=(t>>2)%4;SAVE.d.spinJ=(t>>4)%9;}
  var l=coffreTire(),v=coffreVue(l),pl=coffrePlein(l),b=bank(),n=SAVE.d.owned.length,j=SAVE.d.spinJ,bo=l.bon?SAVE.d[l.bon]:0,r=coffreDonne(l),att=pl?COFFRE.pleinCash:v.voiture?0:(v.cash||0);
  if(bank()-b!==att||SAVE.d.owned.length-n!==(v.voiture?1:0)||SAVE.d.spinJ-j!==(l.cle?1:0)&&j<9||l.bon&&SAVE.d[l.bon]-bo!==(pl?0:1)||r.plein!==pl)mal.push([l.id,bank()-b,att,j,bo]);if(SAVE.d.spinJ>8)SAVE.d.spinJ=8;}}finally{SAVE.flush=S0;}return JSON.stringify(mal.slice(0,5));})()`));
T('chaque lot verse exactement ce que la page annonce, une seule fois',!V.length,V);
console.log('\n'+(ko?'COFFRES KO — '+ko+' défaut(s)':'COFFRES OK'));process.exit(ko?1:0);
