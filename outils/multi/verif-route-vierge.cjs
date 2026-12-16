/* ===== LA MÉMOIRE DU SOLO RESSORT INTACTE D'UNE COURSE À PLUSIEURS (16/12/2026, Sacha : « les bots s'envolent tous dans l'espace ») =====
   Le test gardé de la correction « la même route pour tous » (multi/multi-coeur.js : MULTI.routeVierge au départ d'une course à plusieurs, MULTI.routeRend
   à MULTI.arreter ; gameplay/route-uniques.js : RU.muet). Sans navigateur ni serveur : le vrai jeu sans écran (ml/reel), piloté comme
   outils/multi/mesure-traces-route.cjs (MULTI.horsLigne par le crochet __mjHL, dbgSaut à chaque portail).
   Le jeu sans écran n'a pas de localStorage (sim-env-reel.js : getItem rend null) : on lui en pose un vrai, en mémoire, rempli du sac d'un appareil qui
   a déjà joué (outils/multi/sac-appareil.json) — c'est ce qui donne un sens au point (b).
   Cinq points, ✔ ou ✘ :
     (a) le sac de l'appareil posé et une partie solo d'espace jouée, rmSig() relevée avant une course à plusieurs (graine 530303, espace, palier 1)
         est IDENTIQUE après MULTI.arreter() ;
     (b) localStorage `cashcarRU` est identique avant et après cette course (deux portails passés) ;
     (c) pendant la course, la piste de la zone 0 a la signature du fichier serveur-multi/bots/espace-530303.json (piste.sha) ;
     (d) après la course, une nouvelle partie solo d'espace bâtit une route et le sac du solo continue de se remplir (RU.H.espace.n augmente) ;
     (e) avec ?sans=routevierge (le jeu d'avant la correction), le point (c) devient faux : la preuve que l'interrupteur marche.
     node outils/multi/verif-route-vierge.cjs [--fichier=espace-530303.json] [--portails=2]          (sort avec 0 si les cinq points sont ✔)
   Ne corrige rien : un ✘ imprime ce qui a été vu (valeurs, mémoires qui diffèrent, ordre des appels). */
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const RACINE=path.resolve(__dirname,'..','..');
const opt={};for(const a of process.argv.slice(2)){const m=/^--([a-zA-Z0-9]+)=(.*)$/.exec(a);if(m)opt[m[1]]=m[2];}
const FICHIER=opt.fichier||'espace-530303.json',PORTAILS=Math.max(1,+(opt.portails||2)|0);
const {creer}=require(path.join(RACINE,'ml','reel','jeu-reel.js'));
const D=JSON.parse(fs.readFileSync(path.join(RACINE,'serveur-multi','bots',FICHIER),'utf8'));
const SAC=fs.readFileSync(path.join(__dirname,'sac-appareil.json'),'utf8');JSON.parse(SAC);
const SHA_FICHIER=String(D.piste&&D.piste.sha||'').slice(0,12);
const court=function(s){return s==null?'null':crypto.createHash('sha1').update(String(s)).digest('hex').slice(0,8)+' ('+String(s).length+' car.)';};
const journal=[];const note=function(m){journal.push(m);};

/* ----- un jeu sans écran, préparé comme mesure-traces-route.cjs, avec un localStorage en mémoire ----- */
const preparer=function(query){
  const J=creer({silence:true,query:'&allege=1'+(query||'')});
  J.ev('COTON_OUV.file.length=0;cotonTranche=function(){};1'); /* les nuages ne se calculent pas sans écran (serveur-multi/tests/client-reel.cjs) */
  try{Object.defineProperty(J.g.sandbox,'__introCouvre',{get:function(){return false;},set:function(){},configurable:true});}catch(e){}
  J.ev('(function(){ const r0=resetGame; resetGame=function(){ const h=window.__mjHL; if(h)MULTI.horsLigne(h.graine,h.carte,h.palier); const x=r0.apply(this,arguments); if(h)MULTI.moteur(); return x; }; return 1; })()');
  const LS=new Map(),ecritures=[];
  J.g.sandbox.localStorage={getItem:function(k){return LS.has(String(k))?LS.get(String(k)):null;},setItem:function(k,v){k=String(k);LS.set(k,String(v));if(k==='cashcarRU')ecritures.push(J.etape);},removeItem:function(k){LS.delete(String(k));}};
  J.LS=LS;J.ecritures=ecritures;J.etape='départ';
  /* l'appareil qui a déjà joué : son sac, dans le jeu ET dans son localStorage */
  LS.set('cashcarRU',SAC);
  J.ev('RU.H='+SAC+';RU.lu=1;RU.P.clear();1');
  return J;
};
const empreinte=function(J){const K=J.g.sandbox.__TRK(),h=crypto.createHash('sha1');h.update(K.NP+'|'+Math.round(K.L*100)+'|');
  for(let i=0;i<K.NP;i+=5){const p=K.pts[i];h.update(Math.round(p.x*100)+','+Math.round(p.y*100)+','+Math.round(p.z*100)+';');}return h.digest('hex').slice(0,12);};
const attendPiste=function(J,zone){let n=0,der='',stable=0;
  while(n<4000){J.image();n++;const K=J.g.sandbox.__TRK();if(!(K.NP>0)||(J.ev('runStats.zones')|0)!==zone)continue;const e=K.NP+'|'+K.L;if(e===der){if(++stable>=6)break;}else{der=e;stable=0;}}
  return n;};
const nEspace=function(J){return J.ev('(RU.H&&RU.H.espace)?RU.H.espace.n:null');};
const nEspaceLS=function(J){try{const o=JSON.parse(J.LS.get('cashcarRU'));return o&&o.espace?o.espace.n:null;}catch(e){return 'illisible';}};
const soloEspace=function(J,etape){J.etape=etape;J.g.sandbox.__mjHL=null;J.lacher();
  J.ev('if(MULTI.on)MULTI.arreter();SF.force={carte:"espace",meteo:null,teinte:null};SF.prochain=null;SF.prochainDer=null;SF.tirage=[];SF.der=null;SF.neuf=false;1');
  J.ev('(resetGame(),1)');J.ev('last=performance.now()');const n=attendPiste(J,0);for(let i=0;i<20;i++)J.image();J.ev('SF.force=null;1');
  return {images:n,carte:String(J.ev('LVL.cur?LVL.cur.carte:"?"')),NP:J.g.sandbox.__TRK().NP|0};};
const courseMulti=function(J,etape,portails){J.etape=etape;
  J.g.sandbox.__mjHL={graine:D.graine,carte:D.carte,palier:D.palier||1};J.lacher();J.ev('(resetGame(),1)');J.ev('last=performance.now()');attendPiste(J,0);
  const R={carte0:String(J.ev('LVL.cur?LVL.cur.carte:"?"')),sha0:empreinte(J),muet:J.ev('!!RU.muet'),nPendant:[nEspace(J)],plan:J.ev('JSON.stringify(MULTI.tirage.map(function(x){return x.carte;}))'),zones:[0]};
  for(let z=1;z<=portails;z++){const r=J.ev('window.dbgSaut()');if(typeof r==='string'&&/pas de course/.test(r)){J.ev('gameOver=false;started=true;1');J.ev('window.dbgSaut()');}attendPiste(J,z);
    R.zones.push((J.ev('runStats.zones')|0)+':'+String(J.ev('LVL.cur?LVL.cur.carte:"?"')));R.nPendant.push(nEspace(J));}
  R.lsPendant=J.LS.get('cashcarRU');
  return R;};

const t00=Date.now();
console.log('LA MÉMOIRE DU SOLO RESSORT INTACTE — jeu '+((fs.readFileSync(path.join(RACINE,'VERSION PRINCIPALE','sw.js'),'utf8').match(/cashcar-v\d+/)||['?'])[0])+' — course '+FICHIER+' (graine '+D.graine+', '+D.carte+', palier '+(D.palier||1)+', piste du fichier '+SHA_FICHIER+')');
const RES={};

/* ===== le jeu corrigé : (a) (b) (c) (d) ===== */
{
  const J=preparer('');
  const s1=soloEspace(J,'solo 1');
  note('solo d\'espace n°1 : carte '+s1.carte+', '+s1.NP+' points, '+s1.images+' images ; RU.H.espace.n='+nEspace(J)+' ; cashcarRU écrit '+J.ecritures.filter(function(e){return e==='solo 1';}).length+' fois');
  const sigAvant=J.ev('rmSig()'),lsAvant=J.LS.get('cashcarRU'),nAvant=nEspace(J);
  note('AVANT la course à plusieurs : rmSig '+court(sigAvant.join('|'))+' ; cashcarRU '+court(lsAvant)+' ; RU.H.espace.n='+nAvant+' ; RU.muet='+J.ev('!!RU.muet'));
  const C=courseMulti(J,'course',PORTAILS);
  note('PENDANT la course : plan '+C.plan+' ; zones passées '+C.zones.join(' → ')+' ; piste de la zone 0 '+C.sha0+' (fichier '+SHA_FICHIER+') ; RU.muet='+C.muet+' ; RU.H.espace.n zone après zone '+C.nPendant.join(' → ')+' ; cashcarRU écrit '+J.ecritures.filter(function(e){return e==='course';}).length+' fois, '+court(C.lsPendant));
  J.etape='arrêt';J.ev('MULTI.arreter();1');J.g.sandbox.__mjHL=null;
  const sigApres=J.ev('rmSig()'),lsApres=J.LS.get('cashcarRU');
  for(let i=0;i<30;i++)J.image();
  const sigApres30=J.ev('rmSig()');
  note('APRÈS MULTI.arreter() : rmSig '+court(sigApres.join('|'))+' (30 images plus tard : '+court(sigApres30.join('|'))+') ; cashcarRU '+court(lsApres)+' ; RU.H.espace.n='+nEspace(J)+' ; RU.muet='+J.ev('!!RU.muet'));
  const ecartA=J.ev('rmEcart('+JSON.stringify(sigAvant)+','+JSON.stringify(sigApres)+')'),ecartA30=J.ev('rmEcart('+JSON.stringify(sigAvant)+','+JSON.stringify(sigApres30)+')');
  RES.a={ok:sigAvant.join('|')===sigApres.join('|')&&sigAvant.join('|')===sigApres30.join('|'),detail:'rmSig avant '+court(sigAvant.join('|'))+', après arreter '+court(sigApres.join('|'))+', 30 images plus tard '+court(sigApres30.join('|'))+((ecartA.length||ecartA30.length)?' — diffèrent : '+JSON.stringify(ecartA)+' / '+JSON.stringify(ecartA30):'')};
  RES.b={ok:lsAvant!=null&&lsAvant===lsApres&&lsAvant===C.lsPendant,detail:'cashcarRU avant '+court(lsAvant)+', pendant (zone '+PORTAILS+') '+court(C.lsPendant)+', après '+court(lsApres)+' ; écritures pendant la course : '+J.ecritures.filter(function(e){return e==='course';}).length};
  RES.c={ok:C.sha0===SHA_FICHIER,detail:'zone 0 '+C.carte0+', piste '+C.sha0+' '+(C.sha0===SHA_FICHIER?'=':'≠')+' celle du fichier '+SHA_FICHIER};
  const lsN0=nEspaceLS(J),s2=soloEspace(J,'solo 2'),nApres=nEspace(J),lsN1=nEspaceLS(J);
  note('solo d\'espace n°2 (après la course) : carte '+s2.carte+', '+s2.NP+' points, '+s2.images+' images ; RU.H.espace.n '+nAvant+' → '+nApres+' ; dans cashcarRU '+lsN0+' → '+lsN1+' ; RU.muet='+J.ev('!!RU.muet'));
  RES.d={ok:s2.NP>0&&s2.carte==='espace'&&nApres>nAvant&&lsN1>lsN0,detail:'route bâtie : '+s2.carte+', '+s2.NP+' points ; RU.H.espace.n '+nAvant+' → '+nApres+' ; cashcarRU espace.n '+lsN0+' → '+lsN1};
  note('ordre des écritures de cashcarRU : '+JSON.stringify(J.ecritures));
}

/* ===== le jeu d'avant, par son interrupteur : (e) ===== */
{
  const J=preparer('&sans=routevierge');
  soloEspace(J,'solo 1');
  const C=courseMulti(J,'course',0);
  J.ev('MULTI.arreter();1');
  note('?sans=routevierge : solo d\'espace puis la course : piste de la zone 0 '+C.sha0+' ; RU.muet='+C.muet+' ; cashcarRU écrit pendant la course '+J.ecritures.filter(function(e){return e==='course';}).length+' fois');
  RES.e={ok:C.sha0!==SHA_FICHIER,detail:'avec ?sans=routevierge, zone 0 '+C.carte0+', piste '+C.sha0+' '+(C.sha0===SHA_FICHIER?'= celle du fichier (l\'interrupteur ne rend PAS l\'avant)':'≠ celle du fichier '+SHA_FICHIER+' (comme avant la correction)')};
}

console.log('\nCE QUI S\'EST PASSÉ, DANS L\'ORDRE');for(const l of journal)console.log('  · '+l);
console.log('\nLES CINQ POINTS');
const LIB={a:'rmSig() du solo identique avant la course et après MULTI.arreter()',b:'localStorage cashcarRU identique avant et après la course ('+PORTAILS+' portails)',c:'pendant la course, la piste de la zone 0 = celle du fichier',d:'après la course, le solo d\'espace bâtit sa route et son sac se remplit',e:'avec ?sans=routevierge, la piste de la zone 0 ≠ celle du fichier'};
let verts=0;for(const k of ['a','b','c','d','e']){const r=RES[k];if(r.ok)verts++;console.log('  '+(r.ok?'✔':'✘')+' ('+k+') '+LIB[k]+' — '+r.detail);}
console.log('\nRÉSULTAT : '+verts+'/5 ('+Math.round((Date.now()-t00)/1000)+' s)');
process.exit(verts===5?0:1);
