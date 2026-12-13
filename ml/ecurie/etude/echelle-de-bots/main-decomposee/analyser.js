#!/usr/bin/env node
/* ===== LE DEPOUILLEMENT DE « LA MAIN DECOMPOSEE » (28/11/2026, vers minuit, session principale) =====
   Ecrit pendant que l'essai du handicap finissait, AVANT la premiere course de cet essai. Il applique prediction.md a la lettre :
     · la difference appariee (memes graines) du palier moyen et de la survie mediane de chaque pilote avec son pilote de comparaison
       (le temoin, ou la main machine pour machine-reaction), intervalle a 99 % par 2 000 tirages des graines ;
     · « compte » : l'intervalle sur le palier ne contient pas zero ET la difference vaut au moins 1,5 palier (en valeur absolue) ;
     · les trois phrases sur la reaction (« fait l'essentiel », « ne fait presque rien », « compte, sans tout expliquer ») ;
     · l'ordre des doses de reaction (0, 50 %, 100 % = temoin, 150 % = main-lente) : les moyennes doivent descendre a chaque dose ET le test de
       tendance de Page doit passer au seuil de 1 % (lecture severe : les deux). Le test est fait par permutation dans chaque graine
       (20 000 tirages), parce que les paliers sont des entiers et que les ex aequo sont nombreux : l'approximation normale serait fausse ;
     · les paris du § 5, estimation contre fourchette.
   Le temoin, la main machine et main-lente ne sont pas rejoues : leurs courses sont lues dans ../handicap-essai/courses.jsonl.
   Si des graines manquent : « PROVISOIRE », et seules les graines ou TOUS les pilotes ont fini sont lues.
   usage (depuis la racine du depot) : node ml/ecurie/etude/echelle-de-bots/main-decomposee/analyser.js
   sortie : analyse/resultats.json et analyse/RAPPORT.md */
'use strict';
const fs=require('fs'),path=require('path');
const ICI=__dirname,HAND=path.join(ICI,'..','handicap-essai');
const TABLE=JSON.parse(fs.readFileSync(path.join(ICI,'variantes.json'),'utf8'));
const NOUVEAUX=TABLE.variantes.map(v=>v.nom),ANCIENS=['temoin','machine','main-lente'],TOUS=ANCIENS.concat(NOUVEAUX);
const CONTRE={'reaction-0':'temoin','reaction-50':'temoin','sans-suivi':'temoin','sans-coups':'temoin','nitro-tenue':'temoin','machine-reaction':'machine'};
const PARIS={'reaction-0':[3,8],'reaction-50':[1,4],'sans-suivi':[-1,2],'sans-coups':[0,3],'nitro-tenue':[-1,1],'machine-reaction':[-14,-8]};
const DOSES=['reaction-0','reaction-50','temoin','main-lente']; /* de la plus petite reaction a la plus grande : le palier doit DESCENDRE */
const GRAINES=Array.from({length:48},(x,i)=>6000000+37*i),NB=2000,PERM=20000,SEUIL=1.5;
const r1=x=>+x.toFixed(1),r2=x=>+x.toFixed(2),moy=a=>a.reduce((s,x)=>s+x,0)/a.length;
const med=a=>{const b=a.slice().sort((x,y)=>x-y),n=b.length;return n%2?b[(n-1)/2]:(b[n/2-1]+b[n/2])/2;};
const qt=(a,p)=>{const b=a.slice().sort((x,y)=>x-y),h=(b.length-1)*p,i=Math.floor(h);return b[i]+(h-i)*((b[Math.min(i+1,b.length-1)])-b[i]);};
function generateur(s){let a=s>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
function lire(f,noms){const L={};for(const n of noms)L[n]={};if(!fs.existsSync(f))return L;
  for(const l of fs.readFileSync(f,'utf8').split('\n')){if(!l.trim())continue;let j;try{j=JSON.parse(l);}catch(e){continue;}
    if(j.echec||!L[j.variante]||!(j.palier>=1))continue;L[j.variante][j.graine]=j;}return L;}
const lignes=Object.assign(lire(path.join(HAND,'courses.jsonl'),ANCIENS),lire(path.join(ICI,'courses.jsonl'),NOUVEAUX));
const jouees={};for(const n of TOUS)jouees[n]=GRAINES.filter(g=>lignes[n][g]).length;
const COMPLETES=GRAINES.filter(g=>TOUS.every(n=>lignes[n][g])),N=COMPLETES.length,PROVISOIRE=N<GRAINES.length;
if(N<3){console.log('moins de 3 graines completes ('+JSON.stringify(jouees)+') : rien a depouiller');process.exit(1);}
const pal=(v,g)=>lignes[v][g].palier,sur=(v,g)=>lignes[v][g].survie_s;
const resume=v=>({palierMoyen:r2(moy(COMPLETES.map(g=>pal(v,g)))),palierMedian:med(COMPLETES.map(g=>pal(v,g))),survieMediane_s:r1(med(COMPLETES.map(g=>sur(v,g)))),
  palier30:COMPLETES.filter(g=>pal(v,g)>=30).length});
function stats(V,T,gs){return {pal:moy(gs.map(g=>pal(V,g)-pal(T,g))),surv:med(gs.map(g=>sur(V,g)))-med(gs.map(g=>sur(T,g)))};}
function apparie(V,T,graine){const e=stats(V,T,COMPLETES),rnd=generateur(graine),B={pal:[],surv:[]};
  for(let k=0;k<NB;k++){const gs=COMPLETES.map(()=>COMPLETES[Math.floor(rnd()*N)]),s=stats(V,T,gs);B.pal.push(s.pal);B.surv.push(s.surv);}
  return {pal:{est:r2(e.pal),ic99:[r2(qt(B.pal,.005)),r2(qt(B.pal,.995))]},surv:{est:r1(e.surv),ic99:[r1(qt(B.surv,.005)),r1(qt(B.surv,.995))]}};}
const R={date:new Date().toISOString(),provisoire:PROVISOIRE,grainesCompletes:N,graines:COMPLETES,jouees,tirages:NB,pilotes:{}};
for(const v of TOUS)R.pilotes[v]=resume(v);
/* ---------- 1. chaque pilote contre son pilote de comparaison ---------- */
R.reference=apparie('machine','temoin',20261200);                       /* machine - temoin, sur les memes graines */
NOUVEAUX.forEach((v,i)=>{const T=CONTRE[v],d=apparie(v,T,20261201+i),horsZero=d.pal.ic99[0]>0||d.pal.ic99[1]<0;
  const memes=COMPLETES.filter(g=>lignes[v][g].empreinte&&lignes[v][g].empreinte===lignes[T][g].empreinte).length;
  Object.assign(R.pilotes[v],{contre:T,diff:d,compte:horsZero&&Math.abs(d.pal.est)>=SEUIL,horsZero,memeCourse:memes,
    pari:PARIS[v],pariTenu:d.pal.est>=PARIS[v][0]&&d.pal.est<=PARIS[v][1]});});
/* ---------- 2. les trois phrases sur la reaction ---------- */
const ecart=R.reference.pal.est,dR0=R.pilotes['reaction-0'].diff.pal.est,dMR=-R.pilotes['machine-reaction'].diff.pal.est; /* dMR = machine - machine-reaction */
const essentiel=dR0>=ecart/2&&dMR>=ecart/2,presqueRien=dR0<SEUIL&&dMR<SEUIL;
const plusGrand=NOUVEAUX.filter(v=>CONTRE[v]==='temoin').sort((a,b)=>Math.abs(R.pilotes[b].diff.pal.est)-Math.abs(R.pilotes[a].diff.pal.est))[0];
R.reaction={machineMoinsTemoin:ecart,moitie:r2(ecart/2),reaction0MoinsTemoin:dR0,machineMoinsMachineReaction:r2(dMR),
  i:dR0>=ecart/2,ii:dMR>=ecart/2,phrase:essentiel?'la réaction fait l\'essentiel':presqueRien?'la réaction ne fait presque rien':'la réaction compte, sans tout expliquer',
  plusGrandReglageSeul:plusGrand,sommeDesCinq:r2(NOUVEAUX.filter(v=>CONTRE[v]==='temoin').reduce((s,v)=>s+R.pilotes[v].diff.pal.est,0))};
/* ---------- 3. l'ordre des doses (Page, par permutation dans chaque graine) ---------- */
function rangs(vals){ /* rangs moyens, 1 = le plus petit palier */
  const o=vals.map((x,i)=>[x,i]).sort((a,b)=>a[0]-b[0]),r=new Array(vals.length);
  for(let i=0;i<o.length;){let j=i;while(j+1<o.length&&o[j+1][0]===o[i][0])j++;for(let k=i;k<=j;k++)r[o[k][1]]=(i+j)/2+1;i=j+1;}return r;}
const K=DOSES.length,poids=DOSES.map((x,j)=>K-j); /* la dose 0 doit avoir le plus grand rang (poids 4), main-lente le plus petit (poids 1) */
const blocs=COMPLETES.map(g=>rangs(DOSES.map(v=>pal(v,g))));
const Lde=bl=>bl.reduce((s,r)=>s+r.reduce((t,x,j)=>t+x*poids[j],0),0);
const Lobs=Lde(blocs),rndP=generateur(20261250);let auMoins=0;
for(let k=0;k<PERM;k++){let L=0;for(const r of blocs){const p=r.slice();for(let i=K-1;i>0;i--){const j=Math.floor(rndP()*(i+1)),t=p[i];p[i]=p[j];p[j]=t;}for(let j=0;j<K;j++)L+=p[j]*poids[j];}if(L>=Lobs-1e-9)auMoins++;}
const moyDoses=DOSES.map(v=>R.pilotes[v].palierMoyen),descend=moyDoses.every((x,i)=>i===0||x<moyDoses[i-1]),pPage=(auMoins+1)/(PERM+1);
R.doses={ordre:DOSES,palierMoyen:moyDoses,descendAChaqueDose:descend,L:r1(Lobs),Lattendu:r1(N*K*(K+1)*(K+1)/4),permutations:PERM,p:+pPage.toPrecision(2),pageAuSeuil1pc:pPage<.01,
  tenu:descend&&pPage<.01};
fs.mkdirSync(path.join(ICI,'analyse'),{recursive:true});
fs.writeFileSync(path.join(ICI,'analyse','resultats.json'),JSON.stringify(R,null,1)+'\n');
/* ---------- 4. le rapport ---------- */
const fr=x=>String(x).replace('.',',').replace('-','−'),sg=x=>(x>0?'+ ':x<0?'− ':'')+String(Math.abs(x)).replace('.',','),ic=a=>'['+fr(a[0])+' ; '+fr(a[1])+']';
const T=[],t=l=>T.push(l);
t('# La main décomposée : le dépouillement');t('');
t(PROVISOIRE?'**PROVISOIRE : '+N+' graines complètes sur '+GRAINES.length+'.** Aucun verdict n\'est rendu tant que l\'essai n\'est pas fini ; les lignes ci-dessous disent où en sont les chiffres.'
  :'Les '+GRAINES.length+' graines sont complètes : les règles de `prediction.md` s\'appliquent.');t('');
t('Écrit par `analyser.js` (aucun chiffre tapé à la main), le '+R.date.slice(0,16).replace('T',' à ')+' UTC. Courses jouées : '+TOUS.map(v=>v+' '+jouees[v]).join(', ')+'.');t('');
t('## 1. Les pilotes, sur les mêmes graines');t('');
t('| pilote | palier moyen | palier médian | survie médiane | courses au palier 30 |');t('|---|---|---|---|---|');
for(const v of ['machine','reaction-0','reaction-50','temoin','main-lente','sans-suivi','sans-coups','nitro-tenue','machine-reaction']){const p=R.pilotes[v];
  t('| `'+v+'` | '+fr(p.palierMoyen)+' | '+fr(p.palierMedian)+' | '+fr(p.survieMediane_s)+' s | '+p.palier30+' sur '+N+' |');}
t('');t('Repère : machine − témoin = **'+sg(ecart)+' paliers** '+ic(R.reference.pal.ic99)+' sur ces graines.');t('');
t('## 2. Un seul réglage changé à la fois');t('');
t('« Différence » = le pilote moins son pilote de comparaison, mêmes graines ; entre crochets l\'intervalle à 99 % ('+NB+' tirages des graines). « Compte » = l\'intervalle ne contient pas zéro et la différence vaut au moins 1,5 palier.');t('');
t('| pilote | comparé à | différence de palier | différence de survie médiane | compte ? | mon pari | pari tenu ? | courses identiques |');t('|---|---|---|---|---|---|---|---|');
for(const v of NOUVEAUX){const p=R.pilotes[v];
  t('| `'+v+'` | '+p.contre+' | '+sg(p.diff.pal.est)+' '+ic(p.diff.pal.ic99)+' | '+sg(p.diff.surv.est)+' s '+ic(p.diff.surv.ic99)+' | '+(p.compte?'**oui**':'non')+' | '+sg(p.pari[0])+' à '+sg(p.pari[1])+' | '+(p.pariTenu?'oui':'**non**')+' | '+p.memeCourse+' sur '+N+' |');}
t('');
t('## 3. La réaction');t('');
t('- (i) `reaction-0` − témoin = '+sg(dR0)+' ; la moitié de machine − témoin = '+fr(R.reaction.moitie)+' : '+(R.reaction.i?'atteinte':'pas atteinte')+'.');
t('- (ii) machine − `machine-reaction` = '+sg(R.reaction.machineMoinsMachineReaction)+' : '+(R.reaction.ii?'atteinte':'pas atteinte')+'.');
t('- '+(PROVISOIRE?'Lecture provisoire':'**Lecture**')+' : « '+R.reaction.phrase+' »'+(essentiel||presqueRien?'.':' ; le réglage seul dont la différence est la plus grande : `'+plusGrand+'` ('+sg(R.pilotes[plusGrand].diff.pal.est)+').'));
t('- La somme des cinq effets isolés (contre le témoin) : '+sg(R.reaction.sommeDesCinq)+' paliers, pour '+sg(ecart)+' avec la main machine entière (l\'addition n\'était pas exigée).');t('');
t('## 4. L\'ordre des doses de réaction');t('');
t('| dose | '+DOSES.map(v=>'`'+v+'`').join(' | ')+' |');t('|---|'+DOSES.map(()=>'---').join('|')+'|');
t('| réaction au volant | 0 ms | 100 ms | 200 ms | 300 ms |');
t('| palier moyen | '+moyDoses.map(fr).join(' | ')+' |');t('');
t('- Le palier moyen descend à chaque dose : '+(descend?'oui':'**non**')+'.');
t('- Test de tendance de Page, par permutation dans chaque graine ('+PERM+' tirages) : L = '+fr(R.doses.L)+' (attendu sans effet : '+fr(R.doses.Lattendu)+'), p = '+fr(R.doses.p)+' ; seuil 1 % : '+(R.doses.pageAuSeuil1pc?'passé':'**pas passé**')+'.');
t('- '+(PROVISOIRE?'Lecture provisoire':'**Lecture**')+' (les deux sont exigés) : '+(R.doses.tenu?'l\'ordre est tenu, la réaction se comporte comme une molette de niveau **sur ce cerveau**.':'l\'ordre n\'est pas tenu : la réaction n\'est pas une molette de niveau.'));t('');
t('## 5. Ce que ce rapport ne dit pas');t('');
t('- Aucun de ces pilotes n\'est candidat pour les bots qui doivent avoir l\'air humain quand sa main est plus rapide qu\'un joueur (règle de Sacha du 25/11) : `reaction-0` et `reaction-50` sont des sondes.');
t('- Le juge n\'a pas été lancé : rien sur la ressemblance.');
t('- Un seul cerveau (c0025), réglé avec la main clavier : un autre cerveau pourrait répondre autrement.');
fs.writeFileSync(path.join(ICI,'analyse','RAPPORT.md'),T.join('\n')+'\n');
console.log((PROVISOIRE?'PROVISOIRE ':'')+N+' graines completes ; machine - temoin '+ecart+' ; '+NOUVEAUX.map(v=>v+' '+R.pilotes[v].diff.pal.est+(R.pilotes[v].compte?'*':'')).join(', ')+' ; reaction : '+R.reaction.phrase+' ; doses '+moyDoses.join(' > ')+' p='+R.doses.p);
