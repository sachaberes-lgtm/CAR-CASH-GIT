#!/usr/bin/env node
/* ===== LE JUGE CALIBRE « UN JOUEUR CONTRE LUI-MEME » (28/11/2026, etude « l'echelle de bots », l'auteur des outils de l'essai du handicap) =====
   La lecon du test du tri (../tri/LISEZ-MOI.md, « Ce que l'on en fait » § 1) : un seuil de juge qui n'a pas ete calibre humain contre humain ne veut
   rien dire. Ici le seuil n'est plus un nombre ecrit d'avance : c'est W, ce que le MEME juge rend quand il compare une seance d'un joueur a une autre
   seance du meme joueur, aux memes tailles et sur les memes T premieres secondes. Un bot est bon quand le juge ne le separe pas mieux du joueur
   qu'il ne separe le joueur de lui-meme.
   LE CALCUL DU JUGE est la RECOPIE de ../tri/juger.js (fenetres, apprend, auc, juge, generateur), elle-meme la recopie de ml/bot/discerner.js :
   16 mesures par fenetre de 10 s, regression logistique a classes equilibrees, une partie entiere de cote a chaque fois, AUC sur les fenetres.
   Rien n'est change dans ce calcul ; seule la troncature tLim (« seulement les fenetres finies avant T s de partie ») s'applique AUX DEUX COTES.
   Les parties des joueurs : ml/bot/etalon (ou --etalon), comptees par partiesJoueurs (ml/bot/mesures.js) ; rangees en seances par seances.json.
   Ce que le script rend, pour chaque T (60 s decide, 120 s doit donner la meme case) :
     1. W : pour chaque partage des seances d'un joueur en deux groupes d'au moins --min parties (5), sans couper une seance, l'AUC du juge
        « groupe A (vu comme le joueur) contre groupe B ». L'AUC d'un partage ne depend pas de son sens (inverser les etiquettes inverse le modele ET
        les notes : AUC(B|A) = AUC(A|B), verifie et ecrit) ; max(W) est le seuil. Pour B1, les deux sens comptent (on garde A ou B comme « le joueur »).
        Pour situer W : le meme juge sur 200 coupes AU HASARD des parties (sans respecter les seances).
     2. B1 (absolu) pour chaque lot de bot : pour chaque partage oriente (A | B), AUC_v = mediane sur --tirages tirages du juge entre A et autant de
        courses du lot que B a de parties ; Delta = mediane des AUC_v - AUC_w ; son etendue ; combien de partages ont AUC_v <= max(W), AUC_v > AUC_w.
     3. Les temoins de l'instrument : nul (un lot contre lui-meme, coupe en deux) ; positifs (l'autre joueur traite comme un lot ; machine contre
        temoin si les deux lots sont donnes) : ils doivent depasser max(W), sinon (b) est NUL.
     4. B2 (relatif, --contre V,T) : le juge entre deux lots (V vu comme positif), son nul par 200 melanges d'etiquettes (95e centile), et la
        distance moyenne au joueur de reference (16 mesures, en ecarts-types de ses parties), V moins T, intervalle a 95 % par tirage des graines.
     5. (c) le moment : la part des parties mortes avant 66 s, intervalle de Wilson a 95 %.
   usage (depuis la racine du depot) :
     node ml/ecurie/etude/echelle-de-bots/handicap-essai/juge-calibre.js                       (lots par defaut : les 40 courses du tri, les 20 de note-voltige4)
     node …/juge-calibre.js --bot temoin=…/parties/temoin --bot fautes=…/parties/fautes --contre fautes,temoin [--T 60,120] [--tirages 200] [--min 5]
     node …/juge-calibre.js --seances        (verifie seulement la table des seances)
   Ecrit sortie-juge-calibre.txt et sorties/juge-calibre.json (ou --sortie). Aucune course, rien d'ecrit hors de ce dossier. */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const ICI=__dirname,RACINE=path.resolve(ICI,'..','..','..','..','..'),BOT_ML=path.join(RACINE,'ml','bot');
const {partiesDe,partiesJoueurs,finVraie}=require(path.join(BOT_ML,'mesures'));
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;},tous=n=>A.map((x,i)=>x==='--'+n?A[i+1]:null).filter(x=>x!=null);
const FEN=10,MIN=+opt('min',5),TIR=+opt('tirages',200),TS=String(opt('T','60,120')).split(',').map(Number),ETALONS=String(opt('etalon','ml/bot/etalon,ml/ecurie/etude/echelle-de-bots/parties-28-11')).split(',').map(d=>path.resolve(RACINE,d));
/* (relecteur, 28/11 soir) --etalon prend PLUSIEURS dossiers, separes par des virgules : par defaut ml/bot/etalon ET ../parties-28-11, ou les 6 parties
   de Sacha du 28/11 attendent la fin de la vague (les deposer dans ml/bot/etalon arreterait la vague). Avant : un seul dossier, et ces 6 parties
   n'etaient pas lues. */
const REF=opt('ref','Sacha'),MORT_TOT=66;

/* ---------- LA RECOPIE DU JUGE (../tri/juger.js, l.39-98 au 28/11 ; lui-meme ml/bot/discerner.js) : rien n'y est change ---------- */
const NOMS=['ecart au milieu (part de la demi-route)','ecart-type de l\'ecart','ondulation (ecart-type de la vitesse laterale / vitesse au sol)','changements de cote par seconde',
  'vitesse : ecart-type / moyenne','part du temps en l\'air','decollages par 10 s','vol moyen (s)','hauteur max (m)','part du temps nitro','bascules de nitro par 10 s',
  'part du temps en drift','figures par 10 s','pieces par seconde','part du temps pres du bord (> 80 %)','acceleration laterale (ecart-type, / vitesse au sol, 1/s)'];
const V_MIN=10;
function fenetres(c,tLim){
  c=finVraie(c);
  const col={};(c.cols||[]).forEach((n,i)=>col[n]=i);const E=c.ech||[],ev=c.ev||[],g=(e,n)=>e[col[n]],F=[];
  if(E.length<FEN*10)return F;
  const rh=r=>((c.routes||[])[r]||{}).rh||28;
  const tDeb=E.length?g(E[0],'t'):0;
  for(let a=0;a+FEN*10<=E.length;a+=FEN*10){
    const W=E.slice(a,a+FEN*10),t0=g(W[0],'t'),t1=g(W[W.length-1],'t'),dur=Math.max(1e-6,(t1-t0)*W.length/Math.max(1,W.length-1));
    if(tLim!=null&&t1-tDeb>tLim)break;
    const sol=W.filter(e=>g(e,'m')===0);if(sol.length<20)continue;
    const lat=sol.map(e=>g(e,'lat')/rh(g(e,'r'))),moy=x=>x.reduce((s,v)=>s+v,0)/Math.max(1,x.length),et=x=>{const m=moy(x);return Math.sqrt(moy(x.map(v=>(v-m)*(v-m))));};
    const vl=[],al=[];let vPrec=null,sens=0,bascules=0;
    for(let i=1;i<W.length;i++){const p=W[i-1],q=W[i],dt=g(q,'t')-g(p,'t');if(g(p,'m')!==0||g(q,'m')!==0||g(p,'r')!==g(q,'r')||!(dt>0&&dt<.25)){vPrec=null;continue;}
      const v=(g(q,'lat')-g(p,'lat'))/dt,vs=Math.max(V_MIN,(g(q,'kmh')||0)/3.6);vl.push(v/vs);if(vPrec!=null)al.push((v-vPrec)/dt/vs);vPrec=v;
      const s=v>1.5?1:v<-1.5?-1:0;if(s&&sens&&s!==sens)bascules++;if(s)sens=s;}
    const kmh=W.map(e=>g(e,'kmh')),air=W.filter(e=>g(e,'m')===1||g(e,'m')===2).length/W.length;
    const evW=ev.filter(e=>e[0]>=t0&&e[0]<=t1),poses=evW.filter(e=>e[1]==='pose');
    let nit=0,bn=0;for(let i=0;i<W.length;i++){const n=g(W[i],'nit')?1:0;nit+=n;if(i&&n!==(g(W[i-1],'nit')?1:0))bn++;}
    F.push([moy(lat.map(Math.abs)),et(lat),et(vl),bascules/dur,et(kmh)/Math.max(1,moy(kmh)),air,evW.filter(e=>e[1]==='decol').length*10/dur,
      poses.length?moy(poses.map(e=>e[5])):0,poses.length?Math.max(...poses.map(e=>e[6]||0)):0,nit/W.length,bn*10/dur,
      sol.filter(e=>g(e,'drift')).length/sol.length,evW.filter(e=>e[1]==='fig').length*10/dur,evW.filter(e=>e[1]==='piece').reduce((s,e)=>s+(e[2]|0),0)/dur,
      lat.filter(v=>Math.abs(v)>.8).length/lat.length,et(al)]);}
  return F;}
function apprend(X,y){
  const n=X.length,d=X[0].length,mu=new Array(d).fill(0),sg=new Array(d).fill(0);
  for(const x of X)for(let j=0;j<d;j++)mu[j]+=x[j]/n;for(const x of X)for(let j=0;j<d;j++)sg[j]+=(x[j]-mu[j])*(x[j]-mu[j])/n;
  for(let j=0;j<d;j++)sg[j]=Math.sqrt(sg[j])||1;
  const Z=X.map(x=>x.map((v,j)=>(v-mu[j])/sg[j])),w=new Array(d).fill(0);let b=0;
  const pos=y.reduce((s,v)=>s+v,0),p1=n/(2*Math.max(1,pos)),p0=n/(2*Math.max(1,n-pos));
  for(let it=0;it<400;it++){const gw=new Array(d).fill(0);let gb=0;
    for(let i=0;i<n;i++){let z=b;for(let j=0;j<d;j++)z+=w[j]*Z[i][j];const e=(1/(1+Math.exp(-z))-y[i])*(y[i]?p1:p0);gb+=e;for(let j=0;j<d;j++)gw[j]+=e*Z[i][j];}
    for(let j=0;j<d;j++)w[j]-=.3*(gw[j]/n+.02*w[j]);b-=.3*gb/n;}
  return x=>{let z=b;for(let j=0;j<d;j++)z+=w[j]*(x[j]-mu[j])/sg[j];return 1/(1+Math.exp(-z));};}
function auc(S){const P=S.filter(s=>s[1]===1).map(s=>s[0]),N=S.filter(s=>s[1]===0).map(s=>s[0]);if(!P.length||!N.length)return null;
  let k=0;for(const p of P)for(const q of N)k+=p>q?1:p===q?.5:0;return k/(P.length*N.length);}
function juge(G){const S=[];
  for(let k=0;k<G.length;k++){const X=[],y=[];G.forEach((g,i)=>{if(i!==k)for(const f of g.F){X.push(f);y.push(g.y);}});
    if(!y.some(v=>v===1)||!y.some(v=>v===0))continue;const f=apprend(X,y);for(const x of G[k].F)S.push([f(x),G[k].y]);}
  return auc(S);}
function generateur(a9){return ()=>{a9|=0;a9=a9+0x6D2B79F5|0;let t=Math.imul(a9^a9>>>15,1|a9);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
/* ---------- fin de la recopie ---------- */

const r3=x=>x==null?null:+x.toFixed(3),med=V=>{const s=V.slice().sort((a,b)=>a-b),n=s.length;return n?(n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2):null;};
const qt=(V,p)=>{const s=V.slice().sort((a,b)=>a-b);return s.length?s[Math.min(s.length-1,Math.max(0,Math.floor(p*s.length)))]:null;};
function melanger(T,rnd){const t=T.slice();for(let i=t.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));const x=t[i];t[i]=t[j];t[j]=x;}return t;}
function wilson(k,n){if(!n)return [null,null];const z=1.96,p=k/n,d=1+z*z/n,c=(p+z*z/(2*n))/d,h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;return [c-h,c+h];}
const pct=x=>x==null?'?':Math.round(100*x)+' %';
function lis(f){const b=fs.readFileSync(f);return JSON.parse(/\.gz$/i.test(f)?zlib.gunzipSync(b).toString('utf8'):b.toString('utf8'));}

/* ---------- les joueurs, rangés en seances ---------- */
function lireJoueurs(){
  const T=JSON.parse(fs.readFileSync(path.join(ICI,'seances.json'),'utf8')),pb=[];
  const chemins=[];for(const d of ETALONS)if(fs.existsSync(d))for(const f of fs.readdirSync(d).filter(f=>/^cashcar-parties-.*\.json$/i.test(f)).sort())if(!chemins.some(c=>path.basename(c)===f))chemins.push(path.join(d,f));
  const noms=chemins.map(c=>path.basename(c));
  for(const f of noms)if(!T.fichiers[f])pb.push('a qui est '+f+' ? (l\'ajouter a « fichiers » et a une seance de seances.json)');
  const lus=chemins.map(c=>({nom:path.basename(c),j:lis(c)})),debutsDe={};
  for(const l of lus)debutsDe[l.nom]=new Set(partiesDe(l.j).filter(c=>!c.tuto&&!c.bot).map(c=>c.debut));
  const S=T.seances.map(s=>{let d=s.debut?Date.parse(s.debut):null,f=s.fin?Date.parse(s.fin):null;
    if(d==null||f==null){const P=[];for(const n of s.fichiers)for(const l of lus.filter(l=>l.nom===n))for(const c of partiesDe(l.j))if(!c.tuto&&!c.bot&&c.fin)P.push(c);
      if(P.length){if(d==null)d=Math.min(...P.map(c=>Date.parse(c.debut)))-1000;if(f==null)f=Math.max(...P.map(c=>Date.parse(c.debut)+1000*c.fin.t))+1000;}}
    for(const n of s.fichiers){if(!T.fichiers[n])pb.push('seance '+s.id+' : fichier '+n+' absent de « fichiers »');else if(T.fichiers[n].joueur!==s.joueur)pb.push('seance '+s.id+' : '+n+' est a '+T.fichiers[n].joueur);}
    return Object.assign({},s,{d,f});});
  const PJ=partiesJoueurs(lus),P=[];
  for(const c of PJ.parties){const t=Date.parse(c.debut),ici=S.filter(s=>s.d!=null&&t>=s.d&&t<=s.f);
    const k=(c.cols||[]).indexOf('doigt'),main=k>=0&&(c.ech||[]).some(e=>e[k])?'doigt':'clavier';
    if(ici.length!==1){pb.push('la partie de '+c.debut+' tombe dans '+ici.length+' seance(s)');continue;}
    const s=ici[0];
    if(!s.fichiers.some(n=>debutsDe[n]&&debutsDe[n].has(c.debut)))pb.push('la partie de '+c.debut+' (seance '+s.id+') n\'est dans aucun des fichiers de sa seance');
    if(s.appareil!==main)pb.push('la partie de '+c.debut+' : seance '+s.id+' dit '+s.appareil+', l\'enregistreur a vu '+main);
    P.push({c,joueur:s.joueur,seance:s.id,main,ver:c.ver||'?'});}
  return {P,S,pb,PJ,lus:noms};
}
/* ---------- les lots de bot ---------- */
function lireLot(chemin){
  const p=path.resolve(RACINE,chemin),fichiers=!fs.existsSync(p)?[]:fs.statSync(p).isDirectory()?fs.readdirSync(p).filter(f=>/\.json(\.gz)?$/i.test(f)&&!/\.tmp$/.test(f)).sort().map(f=>path.join(p,f)):[p];
  const L=[];
  for(const f of fichiers){const j=lis(f);
    if(j&&j.partie&&j.partie.ech)L.push({c:j.partie,graine:j.resultat&&j.resultat.graine!=null?j.resultat.graine:+path.basename(f).split('.')[0],f:path.basename(f)});
    else if(j&&Array.isArray(j.parties))j.parties.forEach((x,i)=>{const c=x.partie||x;if(c&&c.ech)L.push({c,graine:x.graine!=null?x.graine:null,f:path.basename(f)+'#'+i});});
    else if(j&&Array.isArray(j.courses))j.courses.forEach((x,i)=>{if(x.partie&&x.partie.ech)L.push({c:x.partie,graine:x.graine!=null?x.graine:null,f:path.basename(f)+'#'+i});});}
  return L.filter(x=>x.c.fin&&finVraie(x.c).fin.t>=10);
}
const LOTS=tous('bot').map(s=>{const i=s.indexOf('=');return {nom:s.slice(0,i),chemin:s.slice(i+1)};});
if(!LOTS.length)LOTS.push({nom:'c0025-tri40',chemin:'ml/ecurie/etude/echelle-de-bots/tri/parties-banc'},{nom:'c0025-voltige4',chemin:'ml/ecurie/agents/tmp-voltige/note-voltige4-t900.json'});

/* les partages d'un joueur : sous-ensembles de seances, les deux cotes >= MIN parties ; rend les partages ORIENTES (A, B) */
function partages(seances,taille,min){const n=seances.length,O=[];
  for(let m=1;m<(1<<n)-1;m++){const a=[],b=[];seances.forEach((s,i)=>(m>>i&1?a:b).push(s));
    const na=a.reduce((x,s)=>x+taille(s),0),nb=b.reduce((x,s)=>x+taille(s),0);if(na>=min&&nb>=min)O.push({m,a,b,na,nb});}
  return O;}
function compterPartages(tailles,min){const s=tailles.map((t,i)=>i);return partages(s,i=>tailles[i],min).length/2;}

const SORT=[],J={date:new Date().toISOString(),fenetre_s:FEN,min:MIN,tirages:TIR,ref:REF,T:{}};
const dire=l=>{SORT.push(l);console.log(l);};
const JO=lireJoueurs();
dire('LE JUGE CALIBRE « UN JOUEUR CONTRE LUI-MEME » — '+J.date.slice(0,16).replace('T',' ')+' (temps universel)');
dire('joueurs : '+JO.lus.length+' exports dans '+ETALONS.map(d=>path.relative(RACINE,d).split(path.sep).join('/')).join(' + ')+' ; partiesJoueurs : '+JO.PJ.lues+' morceaux lus, '+JO.PJ.doublons+' doublons, '+JO.PJ.recollees+' recollees, '+JO.PJ.ecartees+' ecartees -> '+JO.P.length+' parties');
for(const s of JO.S){const p=JO.P.filter(x=>x.seance===s.id);dire('  seance '+s.id.padEnd(26)+' '+s.joueur.padEnd(6)+' '+s.appareil.padEnd(8)+' '+p.length+' parties, version(s) '+[...new Set(p.map(x=>x.ver))].join(' ')+' ; durees '+p.map(x=>Math.round(finVraie(x.c).fin.t)).join(' ')+' s');}
if(JO.pb.length){dire('LA TABLE DES SEANCES NE TIENT PAS : '+JO.pb.join(' ; '));process.exit(1);}
dire('  table des seances : chaque partie tombe dans une seance, du bon joueur, avec la main que l\'enregistreur a vue.');
J.seances=JO.S.map(s=>({id:s.id,joueur:s.joueur,appareil:s.appareil,parties:JO.P.filter(x=>x.seance===s.id).length}));
if(A.indexOf('--seances')>=0)process.exit(0);
const parties0=JO.P;
const lots=LOTS.map(l=>Object.assign({},l,{P:lireLot(l.chemin)}));
for(const l of lots)dire('lot '+l.nom+' : '+l.P.length+' parties ('+l.chemin+')'+(l.P.length?' ; graines '+(l.P.every(x=>x.graine!=null)?'connues':'inconnues (pas d\'appariement)'):''));
/* l'avenir : combien de partages apres les seances annoncees (Sacha 3 + 3, Leo 3 + 3) */
{const tS=JO.S.filter(s=>s.joueur==='Sacha').map(s=>JO.P.filter(x=>x.seance===s.id).length),tL=JO.S.filter(s=>s.joueur==='Leo').map(s=>JO.P.filter(x=>x.seance===s.id).length);
  dire('partages (groupes d\'au moins '+MIN+' parties, sans couper une seance) : Sacha aujourd\'hui ('+tS.join(', ')+') '+compterPartages(tS,MIN)+' ; avec 2 seances de 3 de plus ('+tS.concat([3,3]).join(', ')+') '+compterPartages(tS.concat([3,3]),MIN)+
    ' ; Leo aujourd\'hui ('+tL.join(', ')+') '+compterPartages(tL,MIN)+' ; avec 2 seances de 3 de plus ('+tL.concat([3,3]).join(', ')+') '+compterPartages(tL.concat([3,3]),MIN)+' (compte sur les parties entieres ; a T donne, une partie sans fenetre ne compte pas)');}

const T00=Date.now();for(const T of TS){
  const JT=J.T[T]={};dire('');dire('==================== T = '+T+' s : seulement les fenetres de 10 s finies avant '+T+' s de partie, des deux cotes ====================');
  const PH=parties0.map(x=>Object.assign({},x,{F:fenetres(x.c,T)})).filter(x=>x.F.length);
  const LT=lots.map(l=>Object.assign({},l,{G:l.P.map(x=>Object.assign({},x,{F:fenetres(x.c,T)})).filter(x=>x.F.length)}));
  /* (c) le moment de la mort : part des parties mortes avant 66 s (parties entieres, pas tronquees) */
  const moment=(nom,L)=>{const n=L.length,k=L.filter(c=>finVraie(c).fin.t<MORT_TOT).length,w=wilson(k,n);return {nom,k,n,part:n?r3(k/n):null,ic95:w.map(r3)};};
  if(T===TS[0]){dire('(c) LE MOMENT : part des parties mortes avant '+MORT_TOT+' s (intervalle de Wilson a 95 %)');
    const M=[];for(const j of [...new Set(parties0.map(x=>x.joueur))])M.push(moment(j,parties0.filter(x=>x.joueur===j).map(x=>x.c)));
    for(const l of lots)M.push(moment(l.nom,l.P.map(x=>x.c)));
    for(const m of M)dire('  '+m.nom.padEnd(16)+' '+m.k+' sur '+m.n+' = '+pct(m.part)+' ['+pct(m.ic95[0])+' ; '+pct(m.ic95[1])+']');
    J.moment=M;
    dire('  (le lot c0025-tri40 est CHOISI : 40 courses finies aux paliers 4 a 8 ; sa part de morts tot n\'est pas celle de c0025)');}
  for(const joueur of [...new Set(PH.map(x=>x.joueur))]){
    const PJo=PH.filter(x=>x.joueur===joueur),seancesJ=[...new Set(PJo.map(x=>x.seance))],taille=s=>PJo.filter(x=>x.seance===s).length;
    const R=JT[joueur]={parties:PJo.length,fenetres:PJo.reduce((s,x)=>s+x.F.length,0),seances:seancesJ.map(s=>({id:s,parties:taille(s)}))};
    dire('');dire('--- '+joueur+' : '+PJo.length+' parties avec au moins une fenetre ('+R.fenetres+' fenetres), seances '+seancesJ.map(s=>taille(s)).join(' + ')+' ---');
    /* 1. W */
    const O=partages(seancesJ,taille,MIN),W=[];
    for(const o of O){const G=PJo.map(x=>({y:o.a.indexOf(x.seance)>=0?1:0,F:x.F}));o.w=juge(G);W.push(o.w);}
    const sym=O.map(o=>{const r=O.find(p=>p.m===((1<<seancesJ.length)-1^o.m));return r?Math.abs(o.w-r.w):null;}).filter(x=>x!=null);
    R.W=O.map(o=>({A:o.a,B:o.b,nA:o.na,nB:o.nb,auc:r3(o.w)}));R.maxW=r3(W.length?Math.max(...W):null);
    dire('W (seance contre seance) : '+(O.length/2)+' partage(s), '+O.length+' oriente(s)'+(O.length?' ; AUC '+O.map(o=>'['+o.a.length+' seance(s), '+o.na+' p | '+o.nb+' p] '+r3(o.w)).join(' ; ')+' ; max(W) = '+R.maxW+
      ' ; |AUC(A|B) - AUC(B|A)| au plus '+r3(sym.length?Math.max(...sym):0):' : AUCUN partage, pas de seuil pour ce joueur'));
    /* pour situer W : des coupes au hasard des parties, sans respecter les seances */
    {const rnd=generateur(20261128),V=[];const h=Math.floor(PJo.length/2);
      if(h>=MIN)for(let k=0;k<200;k++){const idx=melanger(PJo.map((x,i)=>i),rnd),un=new Set(idx.slice(0,h));const a=juge(PJo.map((x,i)=>({y:un.has(i)?1:0,F:x.F})));if(a!=null)V.push(a);}
      R.hasard={coupes:V.length,taille:h+' | '+(PJo.length-h),moyenne:r3(V.length?V.reduce((s,v)=>s+v,0)/V.length:null),q05:r3(qt(V,.05)),q95:r3(qt(V,.95)),max:r3(V.length?Math.max(...V):null)};
      if(!V.length)dire('pour situer W : pas de coupe au hasard (moins de '+MIN+' parties par moitie)');else dire('pour situer W : '+V.length+' coupes au hasard ('+R.hasard.taille+', seances melangees) : moyenne '+R.hasard.moyenne+', q05 '+R.hasard.q05+', q95 '+R.hasard.q95+', max '+R.hasard.max+
        (O.length?' ; la coupe par seance (max '+R.maxW+') est au-dessus de '+pct(V.filter(v=>v<Math.max(...W)).length/Math.max(1,V.length))+' des coupes au hasard':''));}
    /* 2. B1 pour chaque lot (et l'autre joueur comme temoin positif) */
    const autres=[...new Set(PH.map(x=>x.joueur))].filter(j=>j!==joueur).map(j=>({nom:'(temoin positif) '+j,G:PH.filter(x=>x.joueur===j),positif:true}));
    R.lots={};
    for(const L of autres.concat(LT.map(l=>({nom:l.nom,G:l.G})))){
      const Lr=R.lots[L.nom]={parties:L.G.length,fenetres:L.G.reduce((s,x)=>s+x.F.length,0)};
      /* le juge entier : toutes les parties du joueur contre tout le lot (comme le test du tri) */
      Lr.aucEntier=r3(juge(PJo.map(x=>({y:1,F:x.F})).concat(L.G.map(x=>({y:0,F:x.F})))));
      if(!O.length){dire('  '+L.nom.padEnd(26)+' : '+L.G.length+' parties ; juge entier ('+PJo.length+' contre '+L.G.length+') AUC '+Lr.aucEntier+' ; B1 impossible (aucun partage)');continue;}
      const rnd=generateur(20261129),parP=[];
      for(const o of O){const A1=PJo.filter(x=>o.a.indexOf(x.seance)>=0),nb=Math.min(o.nb,L.G.length),V=[];
        const nT=L.G.length>nb?TIR:1;
        for(let k=0;k<nT;k++){const s=melanger(L.G,rnd).slice(0,nb);const a=juge(A1.map(x=>({y:1,F:x.F})).concat(s.map(x=>({y:0,F:x.F}))));if(a!=null)V.push(a);}
        parP.push({A:o.a,nA:o.na,nB:o.nb,nLot:nb,aucW:r3(o.w),aucV:r3(med(V)),q05:r3(qt(V,.05)),q95:r3(qt(V,.95)),delta:r3(med(V)-o.w),tirages:V.length});}
      const D=parP.map(p=>p.delta),nLeMax=parP.filter(p=>p.aucV<=R.maxW).length,nAuDessus=parP.filter(p=>p.aucV>p.aucW).length,nO=parP.length;
      Lr.B1={partages:parP,delta:r3(med(D)),etendue:[r3(Math.min(...D)),r3(Math.max(...D))],sousMaxW:nLeMax,auDessusW:nAuDessus,orientes:nO};
      const assez=O.length/2>=5;
      Lr.verdict=!assez?'aucun verdict ('+(O.length/2)+' partage(s) ; il en faut au moins 5)':
        (Lr.B1.delta<=.05&&nLeMax>nO/2)?'indiscernable de '+joueur+' pour ce juge':(Lr.B1.delta>=.15&&nAuDessus===nO)?'trahi':'entre les deux';
      dire('  '+L.nom.padEnd(26)+' : '+L.G.length+' parties ; juge entier AUC '+Lr.aucEntier+' ; B1 : '+parP.map(p=>'[A '+p.nA+' p contre '+p.nLot+' du lot] AUC_v '+p.aucV+' (tirages q05-q95 '+p.q05+'-'+p.q95+') vs AUC_w '+p.aucW).join(' ; ')+
        ' ; Delta '+Lr.B1.delta+' [etendue '+Lr.B1.etendue.join(' ; ')+'] ; AUC_v <= max(W) dans '+nLeMax+'/'+nO+', AUC_v > AUC_w dans '+nAuDessus+'/'+nO+' -> '+Lr.verdict+(parP.some(p=>p.nLot<p.nB)?' ⚠ le lot a moins de parties que B : toutes prises':''));}
    /* 3. la porte de l'instrument : les temoins positifs doivent depasser max(W) */
    if(O.length){const pos=Object.keys(R.lots).filter(k=>/^\(temoin positif\)/.test(k)).map(k=>({nom:k,v:med(R.lots[k].B1.partages.map(p=>p.aucV))}));
      const m=LT.find(l=>l.nom==='machine'),t=LT.find(l=>l.nom==='temoin');
      /* (relecteur, 28/11 soir) machine contre temoin AUX TAILLES DES PARTAGES : avant, 48 contre 48 face a un max(W) de groupes de 5 a 11 ; le juge
         « une partie de cote » est biaise vers le bas sur les petits groupes (coupes au hasard : 0,46 a 0,47 de moyenne), la porte etait donc plus facile
         a passer pour machine que pour un vrai temoin. Ici : pour chaque partage oriente, nA courses de machine contre nB du temoin, tirees au hasard. */
      if(m&&t&&m.G.length&&t.G.length){const rm=generateur(20261202),V=[];
        for(const o of O)for(let k=0;k<Math.max(1,Math.round(TIR/10));k++){const a=melanger(m.G,rm).slice(0,o.na),b=melanger(t.G,rm).slice(0,o.nb);const x=juge(a.map(x=>({y:1,F:x.F})).concat(b.map(x=>({y:0,F:x.F}))));if(x!=null)V.push(x);}
        pos.push({nom:'machine contre temoin (aux tailles des partages)',v:med(V)});}
      R.porte={positifs:pos.map(p=>({nom:p.nom,auc:r3(p.v),depasse:p.v>R.maxW})),machineJouee:!!(m&&t),ouverte:pos.length>0&&pos.every(p=>p.v>R.maxW)&&!!(m&&t)};
      dire('porte de l\'instrument (max(W) = '+R.maxW+') : '+pos.map(p=>p.nom+' '+r3(p.v)+(p.v>R.maxW?' > max(W)':' <= max(W) : AVEUGLE')).join(' ; ')+(m&&t?'':' ; machine contre temoin : pas encore joue')+
        ' -> '+(R.porte.ouverte?'l\'instrument voit':'(b) NE PEUT PAS ETRE JUGE (porte fermee)'));}
  }
  /* 3 bis. le temoin nul : chaque lot contre lui-meme, coupe en deux au hasard (graine fixe) */
  JT.nul={};
  for(const l of LT)if(l.G.length>=6){const rnd=generateur(20261130),s=melanger(l.G,rnd),h=Math.floor(s.length/2);
    const a=juge(s.slice(0,h).map(x=>({y:1,F:x.F})).concat(s.slice(h).map(x=>({y:0,F:x.F}))));JT.nul[l.nom]={taille:h+' | '+(s.length-h),auc:r3(a)};
    dire('temoin nul : '+l.nom+' contre lui-meme ('+h+' | '+(s.length-h)+') AUC '+r3(a)+' (attendu vers 0,5)');}
  /* 4. B2 (relatif) */
  const C=opt('contre',null);
  if(C){const [nv,nt]=C.split(','),V=LT.find(l=>l.nom===nv),Tt=LT.find(l=>l.nom===nt),ref=PH.filter(x=>x.joueur===REF);
    if(!V||!Tt)dire('B2 : lots inconnus '+C);
    else{const G=V.G.map(x=>({y:1,F:x.F})).concat(Tt.G.map(x=>({y:0,F:x.F}))),a=juge(G),rnd=generateur(20261131),nul=[];
      for(let k=0;k<200;k++){const ys=melanger(G.map(g=>g.y),rnd);const b=juge(G.map((g,i)=>({y:ys[i],F:g.F})));if(b!=null)nul.push(b);}
      const q95=qt(nul,.95);
      /* la distance au joueur de reference, mesure par mesure, en ecarts-types de ses parties */
      const parPartie=x=>NOMS.map((n,j)=>x.F.reduce((s,f)=>s+f[j],0)/x.F.length);
      const RH=ref.map(parPartie),mu=NOMS.map((n,j)=>RH.reduce((s,v)=>s+v[j],0)/RH.length),sd=NOMS.map((n,j)=>Math.sqrt(RH.reduce((s,v)=>s+(v[j]-mu[j])**2,0)/RH.length)||1e-9);
      const dist=L=>{const M=NOMS.map((n,j)=>L.reduce((s,v)=>s+v[j],0)/L.length);return M.reduce((s,m,j)=>s+Math.abs(m-mu[j])/sd[j],0)/NOMS.length;};
      const PV=V.G.map(x=>({g:x.graine,v:parPartie(x)})),PT=Tt.G.map(x=>({g:x.graine,v:parPartie(x)}));
      const communes=PV.filter(p=>p.g!=null&&PT.some(q=>q.g===p.g)).map(p=>p.g),apparie=communes.length>=Math.min(PV.length,PT.length)*.8;
      const d0=dist(PV.map(p=>p.v))-dist(PT.map(p=>p.v)),B=[],rb=generateur(20261201);
      for(let k=0;k<2000;k++){
        if(apparie){const gs=communes.map(()=>communes[Math.floor(rb()*communes.length)]);B.push(dist(gs.map(g=>PV.find(p=>p.g===g).v))-dist(gs.map(g=>PT.find(p=>p.g===g).v)));}
        else B.push(dist(PV.map(()=>PV[Math.floor(rb()*PV.length)].v))-dist(PT.map(()=>PT[Math.floor(rb()*PT.length)].v)));}
      const ic=[qt(B,.025),qt(B,.975)];
      JT.B2={V:nv,T:nt,auc:r3(a),nulQ95:r3(q95),seVoit:a>q95,distanceV:r3(dist(PV.map(p=>p.v))),distanceT:r3(dist(PT.map(p=>p.v))),ecart:r3(d0),ic95:ic.map(r3),apparie,
        sens:ic[0]>0?'s\'eloigne de '+REF:ic[1]<0?'se rapproche de '+REF:'ni l\'un ni l\'autre (l\'intervalle contient 0)'};
      dire('B2 : '+nv+' ('+V.G.length+') contre '+nt+' ('+Tt.G.length+') : AUC '+r3(a)+' ; nul (200 melanges) q95 '+r3(q95)+' -> '+(a>q95?'se voit':'ne se voit pas')+
        ' ; distance moyenne a '+REF+' (16 mesures, en ecarts-types de ses '+ref.length+' parties) '+JT.B2.distanceV+' contre '+JT.B2.distanceT+', ecart '+JT.B2.ecart+' [IC 95 % '+JT.B2.ic95.join(' ; ')+', '+(apparie?'tirage des graines appariees':'lots non apparies, tirage de chaque lot')+'] -> '+JT.B2.sens);}}
}
dire('');dire('calcul : '+Math.round((Date.now()-T00)/1000)+' s');
const sortie=opt('sortie',path.join(ICI,'sorties','juge-calibre.json'));
fs.mkdirSync(path.dirname(path.resolve(sortie)),{recursive:true});fs.writeFileSync(sortie,JSON.stringify(J,null,1)+'\n');
if(!opt('sortie',null))fs.writeFileSync(path.join(ICI,'sortie-juge-calibre.txt'),SORT.join('\n')+'\n');
dire('ecrit : '+path.relative(RACINE,path.resolve(sortie)).split(path.sep).join('/'));
