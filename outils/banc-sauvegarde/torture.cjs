/* ===== LA TORTURE DE LA SAUVEGARDE (25/12/2026 : « un joueur ne perd jamais sa progression ni son argent ») =====
   Le vrai jeu, sans écran (ml/reel/jeu-reel.js), et une fausse mémoire de téléphone qu'on abîme de toutes les façons :
     1. TOUT CE QUI S'ÉCRIT SE RELIT : une sauvegarde où tout est rempli repasse par SAVE.san sans rien perdre, et chaque identifiant du jeu passe ses filtres ;
     2. CHAQUE CHAMP ABÎMÉ tour à tour (absent, null, texte, négatif, infini, liste, objet…) : jamais d'erreur, jamais un nombre illisible, et les AUTRES champs ne bougent pas ;
     3. LES VIEUX FORMATS (les anciennes clés, les sauvegardes d'août à décembre) : l'argent et les voitures payées restent, ou sont remboursés ; une seule fois ;
     4. LE STOCKAGE : vide, tronqué, plein, interdit ; dans l'app, le miroir natif (Preferences) : purge, copie locale plus vieille que le miroir, miroir illisible, appli tuée entre deux.
     5. L'HORLOGE : le compte à rebours de la boutique du jour tombe à minuit chez le joueur, heure d'été comprise ; « il te manque » n'est jamais zéro.
   `node outils/banc-sauvegarde/torture.cjs` : moins d'une minute, aucun navigateur, code 0 si tout est juste. */
'use strict';
const path=require('path'),fs=require('fs'),R=path.join(__dirname,'..','..');
const e0=console.error,l0=console.log;console.error=function(){};console.log=function(){};
const J=require(R+'/ml/reel/jeu-reel.js').creer({silence:true,query:'&allege=1'}),ev=J.ev,S=J.g.sandbox;console.error=e0;console.log=l0;
let ko=0,nb=0;const T=function(nom,ok,plus){nb++;if(!ok)ko++;if(!ok||plus===true)console.log((ok?'  ok  ':'  KO  ')+nom);if(!ok&&plus!==undefined&&plus!==true)console.log('        '+(typeof plus==='string'?plus:JSON.stringify(plus)).slice(0,420));};
const titre=function(t){console.log('\n'+t);};

/* ---- la fausse mémoire : `mode` ok · plein (l'écriture refuse) · interdit (tout refuse, navigation privée) ---- */
function memoire(init){const M={d:Object.assign({},init||{}),mode:'ok',ecrits:0};
  const api={getItem:function(k){if(M.mode==='interdit')throw new Error('SecurityError');return k in M.d?M.d[k]:null;},
    setItem:function(k,v){if(M.mode!=='ok')throw new Error('QuotaExceededError');M.d[k]=String(v);M.ecrits++;},
    removeItem:function(k){if(M.mode==='interdit')throw new Error('SecurityError');delete M.d[k];}};
  M.ls=new Proxy(api,{get:function(t,k){if(k in t)return t[k];const v=t.getItem(k);return v===null?undefined:v;},set:function(t,k,v){t.setItem(k,v);return true;},
    deleteProperty:function(t,k){t.removeItem(k);return true;},has:function(t,k){return k in M.d;}});S.localStorage=M.ls;return M;}
const J2=JSON.stringify,copie=function(o){return JSON.parse(J2(o));};
const san=function(o){S.__e=J2(o===undefined?null:o);return JSON.parse(ev('JSON.stringify(SAVE.san(JSON.parse(window.__e)))'));};
const charge=function(txt){const M=memoire(txt===null?{}:{cashcarSave:txt});ev('SAVE._n=0;SAVE.repris=null;SAVE.remb=null;SAVE.load();1');return M;};
const lit=function(x){return JSON.parse(ev('JSON.stringify('+x+')'));};
/* un nombre illisible, infini, ou une fonction quelque part ? (dans le vrai objet, pas dans son JSON : NaN y deviendrait null) */
const MAL='(function(o){var L=[];(function v(x,p){if(typeof x==="number"){if(!isFinite(x))L.push(p+"="+x);}else if(typeof x==="function")L.push(p+"=fonction");else if(x&&typeof x==="object")for(var k in x)v(x[k],p+"."+k);})(o,"");return L;})';

/* ===== 1. TOUT CE QUI S'ÉCRIT SE RELIT ===== */
titre('1. TOUT CE QUI S\'ÉCRIT SE RELIT');
const JADIS=Date.now()-40*864e5;
const riche=lit(`(function(){
  var d=SAVE.san(null),V=[];for(var i=0;i<CARS.length;i++)if(!carRetiree(i)&&CAR_UNLOCK[i])V.push(i);
  Object.assign(d,{best:123456,bestCar:91,equipped:V[3],sfx:true,vox:false,mus:true,vib:false,facile:1,gaucher:1,volInv:1,cmd:'fleches',figG:'glisse',bank:7654321.25,bankMax:9999999,bankMaxVu:8888888,
    aura:54321,auraMax:43210,auraH:{s:54321,n:77},owned:V,frenRec:61.5,figRec:4.25,pseudo:'SACHA',tuto:1,permis:1,bienv:1,shopVu:1,ast:1023,spinJ:9,chanceG:3,spinBoost:3,figS:0,figT0:1,
    vu:${JADIS},tctl:'pad',serieCar:V[4],sand:false,carrSel:{id:'ville',i:3},cousin:0});
  d.vol={mus:.31,sfx:.42,vox:.53};d.carr={nuages:5,ville:4,espace:3,paris:2};d.leaders=[];for(i=0;i<10;i++)d.leaders.push({n:'P'+i,s:9000-i*100});
  d.ex=Object.assign(d.ex,{eng:27,tricks:4321,gaps:321,bumps:210,zones:19,chain:22,kmh:2100,surv:7,runs:345,pubs:12,classe:5,floor:0});
  Object.keys(SF_CARTES).forEach(function(k){d.ex.morts[k]={bord:12,mur:3};d.ex.temps[k]=1234.5;});
  d.mis={n:12,ok:[1,0,1],best:[12,34,56],f:1,w:[1,2,3],pop:1};
  d.shop.own=[];['peinture','aile','trainee'].forEach(function(c){COSM[c].forEach(function(h){d.shop.own.push(c+':'+h.id);});});d.shop.eq={peinture:'cash',aile:'phenix',trainee:'nitro'};
  d.figs=COSM.figure.map(function(f){return f.id;});d.figEq=['toupie','rodeo'];d.figEq3=['salto','rodeo','toupie'];d.combos={MPS:12,TTT:3};
  d.jour={d:'2026-12-24',n:12};d.cad={t:${JADIS}};d.dj={d:'2026-12-24',k:'fig',v:6,b:3,ok:1,y:'kmh'};d.bq={j:20446,l:bqTire(20446)};
  d.plq={m:'fr',x:'CC-161-RZ',ok:1};d.prof={ne:${JADIS},tA:98765,dMax:812.3};
  d.pilote=Object.assign(d.pilote,{c:4,p:321,max:5,n:88,v:22,pod:44,b:2,g:123456,dp:3,sp:4,s:5,sc:1,smx:9,mp:[1,2,3,4,5,6],jp:'2026-12-24',ec:0,dj:{j:'2026-12-24',l:[{k:'podium',v:1,n:3,ok:false,pa:true}]}});
  var m=d.m2;m.v=1;m.vc=1;m.vr=1;m.ok=M2.map(function(x){return x.id;});m.pr=m.ok.slice(0,40);m.mq=m.ok.slice(0,10);m.nv=m.ok.slice(40);m.fl=M2.filter(function(x){return x.k==='flag';}).map(function(x){return x.id;});
  m.ok.forEach(function(k,i){m.vu[k]=i+1;});m.r={fig:12,airP:13.5,parf:25,frenN:1,frenT:61.2,kmh:2100,vie:801.5,tours:12,vol:46.1,lac:21.2,rejoue:15,prof:401};
  Object.assign(m.c,{morts:222,gagne:12345678.9,jours:31,jd:'2026-12-24',cartes:Object.keys(SF_CARTES),cartesP:Object.keys(SF_CARTES),rejoue:3,pu:251,figs:1001,nitS:4001.5,nmaxS:201.5,airS:2001.5,kmTot:20001.5,verglasKm:201.5,
    pg:COSM.peinture.map(function(p){return p.id;}),pgv:1,musP10:['bleu-12','pal-asphalte','avant:bleu-8154'],met:{},sc:{tri_voitures:1,nuages_passes:11}});
  Object.keys(SF_CARTES).forEach(function(k){m.c.met[k]=Object.keys(SF_CARTES[k].m||{});});
  COSM.peinture.forEach(function(p){if(p.def&&/^sc:/.test(p.def.k))m.c.sc[p.def.k.slice(3)]=p.def.v+.5;});
  return d;})()`);
const relu=san(riche);
const ecarts=[];(function v(a,b,p){if(a&&typeof a==='object'){for(const k in a)v(a[k],b==null?undefined:b[k],p?p+'.'+k:k);}else if(J2(a)!==J2(b))ecarts.push(p+' : '+J2(a)+' → '+J2(b));})(riche,relu,'');
T('une sauvegarde pleine ('+J2(riche).length+' caractères) se relit sans rien perdre',!ecarts.length,ecarts.slice(0,8));
T('relire deux fois donne la même chose',J2(san(relu))===J2(relu));
{ /* chaque identifiant du jeu, contre les filtres de san() */
  const ids=lit(`(function(){var o={hab:[],fig:COSM.figure.map(function(f){return f.id;}),mis:M2.map(function(m){return m.id;}),carte:Object.keys(SF_CARTES),temps:[],unite:[]};['peinture','aile','trainee'].forEach(function(c){COSM[c].forEach(function(h){o.hab.push(c+':'+h.id);});});
    for(var k in SF_CARTES)for(var t in SF_CARTES[k].m||{})if(o.temps.indexOf(t)<0)o.temps.push(t);return o;})()`);
  T('tous les habillages passent le filtre ('+ids.hab.length+')',ids.hab.every(x=>/^(peinture|aile|trainee):[a-zA-Z]{2,12}$/.test(x)),ids.hab.filter(x=>!/^(peinture|aile|trainee):[a-zA-Z]{2,12}$/.test(x)));
  T('toutes les figures, missions, cartes et tous les temps passent le filtre',ids.fig.every(x=>/^[a-z0-9_]{2,24}$/.test(x))&&ids.mis.concat(ids.carte,ids.temps).every(x=>/^[a-z0-9]{2,12}$/.test(x)),ids);}
{ /* les champs que le code écrit dans SAVE.d existent-ils après une relecture ? */
  const src=fs.readFileSync(R+'/VERSION PRINCIPALE/index.html','utf8'),vus=new Set([...src.matchAll(/SAVE\.d\.([a-zA-Z0-9_]+)\s*(?:=[^=]|\+=|\+\+|\|\|=)/g)].map(m=>m[1]));
  const f=new Set(Object.keys(relu).concat(['enCours','piloteEnCours','cousinTout','tutoProv'])),abs=[...vus].filter(k=>!f.has(k));
  T('chaque champ écrit par le jeu ('+vus.size+') est relu par san()',!abs.length,abs);}

/* ===== 2. CHAQUE CHAMP ABÎMÉ ===== */
titre('2. CHAQUE CHAMP ABÎMÉ TOUR À TOUR');
{const POISON=[['absent',undefined],['null',null],['texte','abc'],['texte vide',''],['négatif',-5],['négatif énorme',-1e300],['infini','@INF'],['énorme',1e308],['décimal',2.7],['vrai',true],['liste',[]],['liste de rien',[null,null]],['objet',{}],['texte __proto__','__proto__'],['long','x'.repeat(5000)]];
  const chemins=[];(function v(o,p){for(const k in o){const q=p.concat(k);chemins.push(q);if(o[k]&&typeof o[k]==='object'&&q.length<4)v(Array.isArray(o[k])?o[k].slice(0,1):/^m2\.(vu|c\.met)|^ex\.(morts|temps)/.test(q.join('.'))?Object.fromEntries(Object.entries(o[k]).slice(0,2)):o[k],q);}})(riche,[]);
  let essais=0;const err={},mal={},touche={},neg={};
  /* ce qu'un champ abîmé a le droit d'entraîner avec lui (une règle écrite dans san) */
  const LIES={owned:['bank','bankMax','bankMaxVu'], /* 2,7 s'arrondit à 3 : une voiture retirée, donc remboursée */ gamme:['owned','bank','bankMax','ex','equipped','bestCar'],eco:['best','leaders'],bank:['bankMax','bankMaxVu'],bankMax:['bankMaxVu'],ex:['auraH','carr','tuto','figS','figs'],q:['qChoisi'],qChoisi:['q'],figs:['figT0','figS'],figS:['figs'],volHv:['volH']};
  const TXT=J2(riche),PAS=ev('(function(t){var a=SAVE.san(JSON.parse(t));return {m:'+MAL+'(a),a:a};})'),REL={};for(const k in relu)REL[k]=J2(relu[k]); /* une seule compilation : la boucle reste courte sur un Mac chargé */
  for(const c of chemins)for(const [nom,val] of POISON){essais++;const o=JSON.parse(TXT);let x=o;for(let i=0;i<c.length-1;i++)x=x[c[i]];const d=c[c.length-1];if(val===undefined)delete x[d];else x[d]=val;
    let t=J2(o);if(val==='@INF')t=t.replace('"@INF"','1e999');const cle=c.join('.')+' ← '+nom;
    let r;try{r=PAS(t);}catch(e){err[cle]=String(e.message);continue;}
    if(r.m.length)mal[cle]=r.m;const a=r.a;
    for(const k of ['bank','best','aura','auraMax','bankMax','spinJ','chanceG','spinBoost','frenRec'])if(!(a[k]>=0))neg[cle]=k+'='+a[k];
    const lies=(LIES[c[0]]||[]).concat(c[0]);for(const k in relu){if(lies.indexOf(k)>=0)continue;if(J2(a[k])!==REL[k])(touche[cle]=touche[cle]||[]).push(k);}}
  T(essais+' sauvegardes abîmées ('+chemins.length+' champs × '+POISON.length+') : aucune erreur',!Object.keys(err).length,err);
  T('aucun nombre illisible ou infini',!Object.keys(mal).length,mal);T('aucun solde ni compteur négatif',!Object.keys(neg).length,neg);
  T('un champ abîmé n\'emporte jamais un AUTRE champ',!Object.keys(touche).length,Object.keys(touche).length+' cas : '+J2(touche));}

/* ===== 3. LES VIEUX FORMATS ===== des sauvegardes telles que les écrivaient les versions d'alors (leur def() rempli), figées ici */
titre('3. LES VIEUX FORMATS');
{const M=memoire({rrBest5:'4200',rrLeaders5:'[{"n":"LEO","s":4200}]',rrBestCar5:'7',rrSfx5:'0'});ev('SAVE._n=0;SAVE.load();1');const d=lit('SAVE.d');
  T('les toutes premières clés (rrBest5…) : record et Top 10 repris, effets coupés comme avant',d.best>0&&d.leaders.length===1&&d.leaders[0].n==='LEO'&&d.sfx===false&&!!M.d.cashcarSave,d);}
const nomI=function(n){return lit('CARS.findIndex(function(c){return c&&c.name==='+J2(n)+';})');};
{ /* août 2026 : quinze caisses, sans champ gamme : tout est remboursé au prix d'alors */
  const aout={v:2,best:90000,leaders:[{n:'SACHA',s:90000}],bestCar:4,equipped:4,sfx:true,vox:true,mus:true,fruits:[],vol:{mus:.62,sfx:1,vox:1},ex:{eng:9,tricks:120,runs:60,floor:0},mis:{n:2,ok:[0,0,0]},bank:12345,aura:800,owned:[1,2,3],auraMax:300};
  let d=san(aout);T('août (sans gamme) : 3 voitures rendues au prix payé, la banque intacte',d.bank===12345+5e3+25e3+120e3&&!d.owned.length&&d.aura===800&&d.ex.runs===60,[d.bank,d.owned]);
  const d2=san(d);T('… et une seule fois',d2.bank===d.bank,[d.bank,d2.bank]);}
{ /* fin septembre : gamme 2 puis 3, l'argent d'avant la vague 3 */
  const sept={v:2,gamme:2,best:200000,leaders:[{n:'A',s:200000}],bestCar:3,equipped:1,ex:{eng:12,runs:90,floor:3},bank:500000,aura:1200,owned:[1],auraMax:500,shop:{own:['peinture:cash'],eq:{peinture:'cash',aile:'panneaux',trainee:'nitro'}}};
  const d=san(sept);T('fin septembre (gamme 2, avant la vague 3) : banque, voiture et peinture gardées ; le record passe à la nouvelle échelle une fois',d.bank===500000&&d.owned.join()==='1'&&d.shop.eq.peinture==='cash'&&d.best>0&&d.best<200000&&san(d).best===d.best,[d.bank,d.owned,d.best]);}
{ /* toute voiture RETIRÉE qui s'est vendue est remboursée une fois, et qui roulait avec repart avec une voiture valable */
  const R9=lit('CARS.map(function(c,i){return [i,c.name,!!c.retire,carUnlockP(i)];}).filter(function(x){return x[2];})'.replace('carUnlockP(i)',"(function(u){u=u&&u.k==='mis'?u.av:u;return (u&&u.p)||0;})(CAR_UNLOCK[i])"));const pb=[];
  for(const [i,n,,p] of R9){const d=san({v:2,gamme:3,eco:3,bank:1000,owned:[i],equipped:i,ex:{runs:9}}),e=san(d);const attendu=n==='LA SILENCIEUSE'?90000:p;
    if(d.owned.length||d.equipped!==0||d.bank!==1000+attendu||e.bank!==d.bank)pb.push([n,d.bank-1000,attendu,d.equipped,e.bank-d.bank]);}
  T('les '+R9.length+' voitures retirées : remboursées au prix payé, une seule fois, jamais au volant',!pb.length,pb);}
{const d=san({v:2,gamme:3,eco:3,bank:50,owned:[9999,-1,'x',null,1e9,1,1,1],equipped:9999,bestCar:9999,ex:{runs:3}});
  T('index hors de la table : jetés, sans doublon, la voiture équipée existe',d.owned.every(i=>i>=0&&i<lit('CARS.length'))&&d.owned.filter(i=>i===1).length===1&&d.equipped<lit('CARS.length'),[d.owned,d.equipped]);
  S.__e=J2(d);T('… et le jeu roule avec une voiture débloquée',ev('(function(){SAVE.d=JSON.parse(window.__e);var e=equippedCar();return e>=0&&e<CARS.length&&!carRetiree(e)&&carUnlocked(e);})()'));}

/* ===== 4. LE STOCKAGE ===== */
titre('4. LE STOCKAGE');
const POCHE={v:2,gamme:3,eco:3,bank:777000,best:5000,owned:[1],aura:900,ex:{runs:100}};
for(const [nom,txt] of [['absente',null],['vide',''],['« null »','null'],['un nombre','42'],['un texte','"x"'],['une liste','[]'],['tronquée',J2(POCHE).slice(0,40)],['du bruit','\u0000\uffff{{{']]){let e9='';let M;try{M=charge(txt);}catch(e){e9=e.message;}
  const d=lit('SAVE.d');T('sauvegarde '+nom+' : le jeu part à neuf, proprement',!e9&&d.bank===0&&d.ex.runs===0&&JSON.parse(M.d.cashcarSave).bank===0&&(nom!=='tronquée'||M.d.cashcarSave_corrompue===txt),[e9,d.bank]);}
{const M=charge(J2(POCHE));T('sauvegarde saine : relue',lit('SAVE.d.bank')===777000);
  M.mode='plein';let e9='';try{ev('SAVE.d.bank+=1000;SAVE.mark();SAVE.flush();1');}catch(e){e9=e.message;}T('stockage PLEIN : aucune erreur, le jeu sait qu\'il reste à écrire',!e9&&lit('SAVE.dirty')===true,[e9,lit('SAVE.dirty')]);
  M.mode='ok';ev('SAVE.flush();1');T('… et dès qu\'il y a de la place, tout est écrit',JSON.parse(M.d.cashcarSave).bank===778000);}
{const M=memoire({});M.mode='interdit';let e9='';try{ev('SAVE._n=0;SAVE.load();SAVE.d.bank=5;SAVE.mark();SAVE.flush();1');}catch(e){e9=e.message;}T('stockage INTERDIT (navigation privée) : le jeu se joue, sans erreur',!e9&&lit('SAVE.d.bank')===5,e9);}

/* ---- l'app : localStorage + le miroir natif, avec le VRAI bloc de démarrage (code/sauvegarde.js) ---- */
const DEP=(function(){const t=fs.readFileSync(R+'/code/sauvegarde.js','utf8'),a=t.indexOf('{const l9=(function(){try{const x=JSON.parse(localStorage[SAVE.K]'),b=t.indexOf('\nSAVE.load();\n',a);if(a<0||b<0)throw new Error('bloc de démarrage introuvable');return t.slice(a,b)+'\nSAVE.load();1';})();
const repos=function(){return new Promise(function(r){setTimeout(r,12);});};
/* un téléphone : ls (localStorage), pref (Preferences). lance() = ouvrir l'appli ; suit les rechargements demandés, 5 au plus */
async function lance(tel,o){o=o||{};let n=0;for(;;){const M=memoire(tel.ls);M.d=tel.ls;M.mode=tel.mode||'ok';let rech=false;tel.M=M;
    S.Capacitor={Plugins:{Preferences:{get:function(){return o.lecture==='refuse'?Promise.reject(new Error('non')):o.lecture==='muette'?new Promise(function(){}):Promise.resolve({value:'cashcarSave' in tel.pref?tel.pref.cashcarSave:null});},
      set:function(x){tel.pref[x.key]=x.value;return Promise.resolve();}}}};
    S.location.reload=function(){rech=true;};ev('SAVE._n=0;SAVE._ecrit=null;SAVE.dirty=false;SAVE.d=SAVE.san(null);1');ev(DEP);if(o.tue)return n;await repos();if(!rech)return n;if(++n>5)return n;}}
const joue=function(tel,plus,runs){ev('SAVE.d.bank+='+plus+';SAVE.d.ex.runs+='+(runs===undefined?1:runs)+';SAVE.mark();SAVE.flush();1');};
const banque=function(){return lit('SAVE.d.bank');};
(async function(){
  const P=J2(san(POCHE));let t,n;
  t={ls:{cashcarSave:P},pref:{cashcarSave:P}};n=await lance(t);joue(t,1000);await repos();T('app, lancement normal : pas de rechargement, les deux copies suivent',n===0&&JSON.parse(t.ls.cashcarSave).bank===778000&&JSON.parse(t.pref.cashcarSave).bank===778000);
  t={ls:{},pref:{cashcarSave:P}};n=await lance(t);T('app, localStorage purgé : le miroir rend tout en un rechargement',n===1&&banque()===777000,[n,banque()]);
  t={ls:{cashcarSave:P.slice(0,50)},pref:{cashcarSave:P}};n=await lance(t);T('app, copie locale tronquée : le miroir rend tout',n===1&&banque()===777000,[n,banque()]);
  t={ls:{},pref:{cashcarSave:P.slice(0,50)}};n=await lance(t);T('app, miroir illisible et rien d\'autre : à neuf, sans boucle',n===0&&banque()===0,[n,banque()]);
  t={ls:{},pref:{cashcarSave:P}};await lance(t,{tue:1});n=await lance(t);T('app tuée avant la réponse du miroir : rien n\'est perdu au lancement suivant',banque()===777000,banque());
  t={ls:{},pref:{cashcarSave:P}};await lance(t,{lecture:'refuse'});joue(t,50);await repos();T('app, miroir qui refuse la lecture : on ne l\'écrase pas',JSON.parse(t.pref.cashcarSave).bank===777000);n=await lance(t);T('… et au lancement suivant c\'est le plus riche des deux qui revient',banque()===777000,banque());
  t={ls:{},pref:{cashcarSave:P}};await lance(t,{lecture:'muette'});joue(t,50);await repos();n=await lance(t);T('… pareil si la lecture ne répond jamais',banque()===777000,banque());
  t={ls:{},pref:{cashcarSave:P}};await lance(t,{lecture:'muette'});ev('SAVE.d=SAVE.san(null);SAVE.natif=2;1');await repos();n=await lance(t);T('app, TOUT EFFACER pendant la lecture : reste effacé',banque()===0,banque());
  t={ls:{cashcarSave:P},pref:{cashcarSave:P}};await lance(t);t.M.mode='plein';joue(t,1000,3);await repos();t.mode='ok';n=await lance(t);T('app, localStorage plein : la partie jouée revient du miroir au lancement suivant',banque()===778000,[n,banque()]);
  delete S.Capacitor;

  /* ===== L'ACHAT : à l'euro près, deux touchers, l'appli tuée à n'importe quel moment ===== */
  titre('L\'ACHAT');
  {const ACH=[['voiture',"CARS.findIndex(function(c){return c.name==='LE TAXI JAUNE';})",'CAR_UNLOCK[i].p','carBuy(i)','carOwned(i)','(d.owned||[]).indexOf(i)>=0'],
     ['aile',"COSM.aile.findIndex(function(d){return d.id==='pigeon';})",'COSM.aile[i].p',"shopBuy('aile',i)","shopOwned('aile','pigeon')","d.shop.own.indexOf('aile:pigeon')>=0"],
     ['figure',"COSM.figure.findIndex(function(d){return d.id==='toupie';})",'COSM.figure[i].p',"shopBuy('figure',i)","shopOwned('figure','toupie')","d.figs.indexOf('toupie')>=0"]];
   for(const [nom,idx,prix,geste,aMoi,ecrit] of ACH){const i=ev(idx),p=ev('(function(i){return '+prix+';})('+i+')'),G='(function(i){return '+geste+';})('+i+')',A='(function(i){return !!('+aMoi+');})('+i+')';
     const M=memoire({}),ecrits=[];const w0=M.ls;S.localStorage=new Proxy(w0,{get:function(t9,k){const v=t9[k];return v;},set:function(t9,k,v){t9[k]=v;if(k==='cashcarSave')ecrits.push(String(v));return true;}});
     const pose=function(b){ev('SAVE._n=0;SAVE.d=SAVE.san(null);m2Etat();SAVE.d.bank='+b+';1');ecrits.length=0;};
     pose(p-.01);const r1=ev('('+G+').ok');T(nom+' : un centime de moins que le prix, refusé, rien ne bouge',r1===false&&banque()===p-.01&&!ev(A),[r1,banque()]);
     pose(p);const r2=ev('('+G+').ok'),b2=banque(),r3=ev('('+G+').ok');T(nom+' : à l\'euro près, acheté ; le second toucher ne paie rien',r2===true&&b2===0&&r3===false&&banque()===0&&ev(A)===true,[r2,b2,r3,banque()]);
     const etats=ecrits.map(function(t9){S.__w=t9;return ev('(function(i){var d=JSON.parse(window.__w);return [d.bank,'+ecrit+'];})('+i+')');});T(nom+' : tuée à n\'importe quel moment, la sauvegarde a l\'argent OU l\'objet, jamais ni l\'un ni l\'autre, jamais les deux ('+etats.length+' écriture)',etats.length>0&&etats.every(function(x){return (x[0]===p&&!x[1])||(x[0]===0&&x[1]);}),etats);}}

  /* ===== 5. L'HORLOGE ET LES CHIFFRES AFFICHÉS ===== */
  titre('5. L\'HORLOGE ET LES CHIFFRES AFFICHÉS');memoire({});const DS=S.Date,TZ0=process.env.TZ;let ici=0;
  S.Date=class extends Date{constructor(){if(arguments.length)super(...arguments);else super(ici);}static now(){return ici;}};
  try{for(const tz of ['Europe/Paris','America/New_York','America/Santiago','Australia/Lord_Howe','Asia/Kolkata']){process.env.TZ=tz;const faux=[];let nb5=0;
    for(let t5=Date.UTC(2026,0,1,0,37);t5<Date.UTC(2027,0,1);t5+=3*36e5+7e5){ici=t5;const r=ev('bqReste()').split(':').map(Number),j=ev('bqJour()');ici=t5+(r[0]*3600+r[1]*60+r[2])*1000-1000;const av=ev('bqJour()');ici+=2000;const ap=ev('bqJour()');nb5++;if(av!==j||ap!==j+1)faux.push(new Date(t5).toString().slice(0,24)+' dit '+r.join(':'));}
    T('boutique du jour, '+tz+' : '+nb5+' instants de l\'année, le compte à rebours tombe juste',!faux.length,faux.length+' faux : '+faux.slice(0,3).join(' · '));}}finally{S.Date=DS;if(TZ0===undefined)delete process.env.TZ;else process.env.TZ=TZ0;}
  {const tx=ev('(function(){var i=CARS.findIndex(function(c){return c.name==="LE TAXI JAUNE";});SAVE.d=SAVE.san(null);SAVE.d.bank=CAR_UNLOCK[i].p-.4;return carUnlockText(i);})()');T('à 40 centimes du prix, il manque 1, pas 0',/1\)$/.test(tx),tx);}
  console.log('\n'+(ko?'TORTURE KO — '+ko+' défaut(s) sur '+nb+' contrôles':'TORTURE OK — '+nb+' contrôles'));process.exit(ko?1:0);})();
