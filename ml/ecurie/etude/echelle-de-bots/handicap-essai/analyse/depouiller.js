#!/usr/bin/env node
/* ===== LE DEPOUILLEMENT DE L'ESSAI DU HANDICAP (28/11/2026 au soir, agent sans ecran, pour la session principale : « le script qui depouille ») =====
   Applique prediction.md A LA LETTRE (committe avant la premiere course) aux courses jouees : courses.jsonl et parties/<variante>/<graine>.json.gz.
   Une graine ne compte que si ses SIX variantes sont finies (ligne dans courses.jsonl ET partie gardee). Moins de 48 : « PROVISOIRE », aucun verdict.
   Ce qu'il calcule :
     (a) l'ordre : difference appariee au temoin (palier moyen, survie mediane), 2 000 tirages des graines, intervalle a 99 % ; « descend » ;
         « trop rare » (meme empreinte de course que le temoin sur plus de la moitie des graines) ; l'ordre exige machine >= temoin > fautes.
     (b) la ressemblance : juge-calibre.js LANCE TEL QU'IL EST (il n'exporte rien : il s'execute en entier), avec --sortie dans analyse/juge/ ;
         un passage principal (les six lots : W, B1, temoins nul et positifs) et un passage B2 par variante (--contre V,temoin, --tirages 1 :
         B2 ne depend pas de --tirages, le B1 de ces passages-la n'est pas lu). Les lots lui sont donnes en un fichier par variante
         (analyse/lots/<variante>.json.gz, forme {courses:[{graine,partie}]}, que lireLot sait lire), avec les seules graines completes.
     (c) le moment de la mort (avant 66 s, Wilson comme juge-calibre.js), le dernier vol (la regle de dernier-vol.js, refaite ici avec volsDe de
         ml/bot/voltige.js : dernier-vol.js ecrit dans le dossier de l'essai, on ne le relance pas), les causes par map.
     (d) les six regles d'abandon, une par une.
   Les lectures ambigues de prediction.md sont tranchees du cote le plus SEVERE pour la molette et ecrites dans le rapport.
   usage (depuis la racine du depot) :
     node ml/ecurie/etude/echelle-de-bots/handicap-essai/analyse/depouiller.js     (passage final : 200 tirages B1, la valeur de prediction.md)
     --tirages 10 (essai leger, PC charge) ; --sans-juge (saute (b)) ; --reprendre-juge (reutilise analyse/juge/ si memes graines et memes tirages)
   Ecrit analyse/resultats.json, analyse/RAPPORT.md, analyse/lots/, analyse/juge/. Rien d'autre, nulle part ailleurs. Aucune course. */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib'),cp=require('child_process');
const ICI=__dirname,ESSAI=path.resolve(ICI,'..'),RACINE=path.resolve(ESSAI,'..','..','..','..','..');
const {partiesJoueurs,finVraie}=require(path.join(RACINE,'ml','bot','mesures'));
const {volsDe}=require(path.join(RACINE,'ml','bot','voltige'));
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;},a=n=>A.indexOf('--'+n)>=0;
const TIRAGES_PREDICTION=200,TIR=+opt('tirages',TIRAGES_PREDICTION),SANS_JUGE=a('sans-juge'),REPRENDRE=a('reprendre-juge');
const VARS=['temoin','main-lente','fautes','nitro-decor','insiste','machine'],MOLETTES=['main-lente','fautes','nitro-decor','insiste'];
const GRAINES=Array.from({length:48},(x,i)=>6000000+37*i),NB=2000,MORT_TOT=66;
const rel=p=>path.relative(RACINE,p).split(path.sep).join('/');

/* ---------- petits outils ---------- */
const r1=x=>x==null?null:+x.toFixed(1),r2=x=>x==null?null:+x.toFixed(2),r3=x=>x==null?null:+x.toFixed(3);
const moy=V=>V.length?V.reduce((s,v)=>s+v,0)/V.length:null;
const med=V=>{const s=V.slice().sort((a,b)=>a-b),n=s.length;return n?(n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2):null;};
const qt=(V,p)=>{const s=V.slice().sort((a,b)=>a-b);return s.length?s[Math.min(s.length-1,Math.max(0,Math.floor(p*s.length)))]:null;};
function generateur(a9){return ()=>{a9|=0;a9=a9+0x6D2B79F5|0;let t=Math.imul(a9^a9>>>15,1|a9);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function wilson(k,n){if(!n)return [null,null];const z=1.96,p=k/n,d=1+z*z/n,c=(p+z*z/(2*n))/d,h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;return [c-h,c+h];}
const pc=x=>x==null?'?':Math.round(100*x)+' %',pc1=x=>x==null?'?':String(+(100*x).toFixed(1)).replace('.',',')+' %',v=x=>x==null?'?':String(x).replace('.',','),sg=x=>x==null?'?':(x>0?'+':'')+v(x);
function lis(f){const b=fs.readFileSync(f);return JSON.parse(/\.gz$/i.test(f)?zlib.gunzipSync(b).toString('utf8'):b.toString('utf8'));}

/* ---------- 1. les courses : la derniere ligne de chaque (variante, graine), la partie gardee ---------- */
const lignes={},illisibles=[];
for(const l of fs.readFileSync(path.join(ESSAI,'courses.jsonl'),'utf8').split('\n')){if(!l.trim())continue;
  let j;try{j=JSON.parse(l);}catch(e){illisibles.push(l.slice(0,60));continue;}
  if(!j.variante||j.graine==null)continue;(lignes[j.variante]=lignes[j.variante]||{})[j.graine]=j;}
const fichier=(vr,g)=>path.join(ESSAI,'parties',vr,g+'.json.gz');
const finie=(vr,g)=>!!(lignes[vr]&&lignes[vr][g])&&fs.existsSync(fichier(vr,g));
/* --reprendre-juge : si analyse/juge/meta.json existe (meme nombre de tirages, graines toutes finies), TOUT le depouillement se fait sur les graines
   que le juge a vues, pour rester d'un seul tenant (les graines finies depuis attendent le prochain passage complet). */
const FINIES=GRAINES.filter(g=>VARS.every(vr=>finie(vr,g))),FM=path.join(ICI,'juge','meta.json');
const METAJ=REPRENDRE&&!SANS_JUGE&&fs.existsSync(FM)?JSON.parse(fs.readFileSync(FM,'utf8')):null;
const REPRISE=!!(METAJ&&METAJ.tirages===TIR&&Array.isArray(METAJ.graines)&&METAJ.graines.length&&METAJ.graines.every(g=>FINIES.indexOf(g)>=0));
const COMPLETES=REPRISE?METAJ.graines.slice():FINIES,N=COMPLETES.length,PROVISOIRE=N<GRAINES.length;
if(REPRENDRE&&!REPRISE)console.log('--reprendre-juge : pas de passage du juge reutilisable (tirages differents ou absent) : le juge sera relance');
if(REPRISE&&N<FINIES.length)console.log('--reprendre-juge : depouillement sur les '+N+' graines vues par le juge ('+FINIES.length+' sont finies)');
const horsPlan=Object.keys(lignes).filter(vr=>VARS.indexOf(vr)<0);
const parVariante={};for(const vr of VARS)parVariante[vr]={jouees:GRAINES.filter(g=>finie(vr,g)).length};
const incidents=[];for(const vr of VARS)for(const g of COMPLETES){const c=lignes[vr][g];if(c.erreurs||c.pannes)incidents.push(vr+'@'+g+' : '+(c.erreurs|0)+' erreur(s), '+(c.pannes|0)+' panne(s)'+(c.derniereErreur?' ('+String(c.derniereErreur).slice(0,80)+')':''));}
console.log((PROVISOIRE?'PROVISOIRE : ':'')+N+' graines completes sur 48 ; jouees par variante : '+VARS.map(vr=>vr+' '+parVariante[vr].jouees).join(', '));
const R={date:new Date().toISOString(),provisoire:PROVISOIRE,grainesCompletes:N,graines:COMPLETES,jouees:parVariante,incidents,lignesIllisibles:illisibles.length,tirages:{a:NB,b1:TIR,b1Prediction:TIRAGES_PREDICTION}};
if(N<3){console.log('moins de 3 graines completes : rien a depouiller');process.exit(1);}

/* ---------- 2. (a) l'ordre ---------- */
const pal=(vr,g)=>lignes[vr][g].palier,sur=(vr,g)=>lignes[vr][g].survie_s;
const resume=vr=>({palierMoyen:r2(moy(COMPLETES.map(g=>pal(vr,g)))),survieMediane:r1(med(COMPLETES.map(g=>sur(vr,g)))),survieMoyenne:r1(moy(COMPLETES.map(g=>sur(vr,g))))});
/* les trois statistiques d'une difference appariee V - T sur une liste de graines (avec repetitions) */
function stats(V,T,gs){return {pal:moy(gs.map(g=>pal(V,g)-pal(T,g))),survDM:med(gs.map(g=>sur(V,g)))-med(gs.map(g=>sur(T,g))),survMD:med(gs.map(g=>sur(V,g)-sur(T,g)))};}
function apparie(V,T,graine){const e=stats(V,T,COMPLETES),rnd=generateur(graine),B={pal:[],survDM:[],survMD:[]};
  for(let k=0;k<NB;k++){const gs=COMPLETES.map(()=>COMPLETES[Math.floor(rnd()*N)]),s=stats(V,T,gs);for(const x in B)B[x].push(s[x]);}
  const o={};for(const x in B)o[x]={est:x==='pal'?r2(e[x]):r1(e[x]),ic99:[qt(B[x],.005),qt(B[x],.995)].map(x==='pal'?r2:r1)};return o;}
const A_={};
for(const vr of VARS)A_[vr]=resume(vr);
VARS.slice(1).forEach((vr,i)=>{const d=apparie(vr,'temoin',20261128+i);
  /* « descend » : pour UNE meme mesure, intervalle a 99 % sans le zero (entierement en dessous) ET estimation au moins aussi basse que le seuil.
     Survie : les deux lectures de « difference de survie mediane » (ecart des medianes ; mediane des ecarts) doivent passer (severe). */
  const palDesc=d.pal.ic99[1]<0&&d.pal.est<=-1.5,surDesc=['survDM','survMD'].every(x=>d[x].ic99[1]<0&&d[x].est<=-35);
  const borne=d.pal.ic99[1]<=-1.5||['survDM','survMD'].every(x=>d[x].ic99[1]<=-35);
  const memes=COMPLETES.filter(g=>lignes[vr][g].empreinte&&lignes[vr][g].empreinte===lignes.temoin[g].empreinte).length;
  const sigBas=d.pal.ic99[1]<0||['survDM','survMD'].every(x=>d[x].ic99[1]<0),sigHaut=d.pal.ic99[0]>0||['survDM','survMD'].every(x=>d[x].ic99[0]>0);
  Object.assign(A_[vr],{diff:d,descendPalier:palDesc,descendSurvie:surDesc,descend:palDesc||surDesc,descendMemeALaBorne:borne,
    memeEmpreinte:memes,tropRare:memes>N/2,significativementPlusBas:sigBas,significativementPlusHaut:sigHaut});});
const ordre={machineGeTemoin:!A_.machine.significativementPlusBas,temoinGtFautesSevere:A_.fautes.descend,temoinGtFautesFaible:A_.fautes.significativementPlusBas};
ordre.tenuSevere=ordre.machineGeTemoin&&ordre.temoinGtFautesSevere;ordre.tenuFaible=ordre.machineGeTemoin&&ordre.temoinGtFautesFaible;
/* le pari « les trois du milieu ne se rangeront pas » : difference appariee deux a deux, intervalle a 99 %, palier et survie (ecart des medianes) */
const milieu=['nitro-decor','insiste','main-lente'],rangs=[];
for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){const d=apparie(milieu[i],milieu[j],20261300+3*i+j);rangs.push({V:milieu[i],T:milieu[j],pal:d.pal,surv:d.survDM,range:d.pal.ic99[0]>0||d.pal.ic99[1]<0||d.survDM.ic99[0]>0||d.survDM.ic99[1]<0});}
R.a={variantes:A_,ordre,milieu:rangs};
console.log('(a) fait');
/* ---------- 3. (b) le juge, lance tel qu'il est ---------- */
const DJ=path.join(ICI,'juge'),DL=path.join(ICI,'lots');
let JP=null;const JB2={},jugeNote=[];
if(!SANS_JUGE){fs.mkdirSync(DJ,{recursive:true});fs.mkdirSync(DL,{recursive:true});
  const meta={graines:COMPLETES,tirages:TIR},fm=path.join(DJ,'meta.json');
  const reprise=REPRISE;
  if(!reprise){if(fs.existsSync(fm))fs.unlinkSync(fm);
    for(const vr of VARS){const courses=COMPLETES.map(g=>{const j=lis(fichier(vr,g));return {graine:g,partie:j.partie};});
      fs.writeFileSync(path.join(DL,vr+'.json.gz'),zlib.gzipSync(JSON.stringify({format:'handicap-lot-depouillement-1',variante:vr,courses}),{level:1}));}
    const juge=(args,nom)=>{const t0=Date.now();console.log('juge-calibre.js '+nom+' ...');
      const r=cp.spawnSync(process.execPath,[path.join(ESSAI,'juge-calibre.js')].concat(args,['--sortie',path.join(DJ,nom+'.json')]),{cwd:RACINE,encoding:'utf8',maxBuffer:1<<28});
      fs.writeFileSync(path.join(DJ,nom+'.txt'),(r.stdout||'')+(r.stderr?'\n--- erreurs ---\n'+r.stderr:''));
      if(r.status!==0)throw new Error('juge-calibre.js '+nom+' a echoue (voir '+rel(path.join(DJ,nom+'.txt'))+')');
      jugeNote.push(nom+' '+Math.round((Date.now()-t0)/1000)+' s');};
    const lot=vr=>['--bot',vr+'='+rel(path.join(DL,vr+'.json.gz'))];
    juge([].concat(...VARS.map(lot),['--tirages',String(TIR)]),'principal');
    for(const vr of VARS.slice(1))juge([].concat(lot(vr),lot('temoin'),['--contre',vr+',temoin','--tirages','1']),'b2-'+vr);
    fs.writeFileSync(fm,JSON.stringify(meta)+'\n');}
  else jugeNote.push('juge repris d\'un passage précédent ('+rel(DJ)+', mêmes tirages) ; tout le dépouillement est fait sur ses '+N+' graines, alors que '+FINIES.length+' sont finies');
  JP=JSON.parse(fs.readFileSync(path.join(DJ,'principal.json'),'utf8'));
  for(const vr of VARS.slice(1))JB2[vr]=JSON.parse(fs.readFileSync(path.join(DJ,'b2-'+vr+'.json'),'utf8'));}
const TS=[60,120],B={T:{},note:jugeNote};
const casB1=s=>!s?null:/^indiscernable/.test(s)?'indiscernable':s==='trahi'?'trahi':s==='entre les deux'?'entre les deux':'aucun verdict';
const casB2=b=>!b?null:!b.seVoit?'ne se voit pas':/^s'eloigne/.test(b.sens)?"s'éloigne":/^se rapproche/.test(b.sens)?'se rapproche':'se voit, sans sens';
const deux=(x60,x120)=>x60==null||x120==null?null:x60===x120?x60:'indécis ('+x60+' à 60 s, '+x120+' à 120 s)';
if(JP){
  for(const T of TS){const S=JP.T[T].Sacha,o={maxW:S.maxW,partages:S.W.length/2,porte:S.porte,nulTemoin:JP.T[T].nul.temoin||null,lots:{},b2:{}};
    o.nulTient=!!(o.nulTemoin&&o.nulTemoin.auc!=null&&o.nulTemoin.auc<=S.maxW&&o.nulTemoin.auc<=.65);
    o.positifsDepassent=!!(S.porte&&S.porte.machineJouee&&S.porte.positifs.length>=2&&S.porte.positifs.every(p=>p.depasse));
    o.assezDePartages=o.partages>=5;
    for(const k of Object.keys(S.lots)){const L=S.lots[k];o.lots[k]={parties:L.parties,aucEntier:L.aucEntier,delta:L.B1&&L.B1.delta,etendue:L.B1&&L.B1.etendue,sousMaxW:L.B1&&L.B1.sousMaxW,auDessusW:L.B1&&L.B1.auDessusW,orientes:L.B1&&L.B1.orientes,verdict:L.verdict,cas:casB1(L.verdict)};}
    for(const vr of VARS.slice(1)){const b=JB2[vr].T[T].B2;o.b2[vr]=Object.assign({},b,{cas:casB2(b)});}
    B.T[T]=o;}
  const t60=B.T[60],t120=B.T[120];
  B.porte={nul:t60.nulTient&&t120.nulTient,positifs:t60.positifsDepassent&&t120.positifsDepassent,partages:t60.assezDePartages&&t120.assezDePartages};
  B.temoinB1=deux(t60.lots.temoin.cas,t120.lots.temoin.cas);B.temoinTrahi=B.temoinB1==='trahi';
  B.valide=B.porte.nul&&B.porte.positifs&&B.porte.partages&&B.temoinTrahi;
  B.machineB2=deux(t60.b2.machine.cas,t120.b2.machine.cas);B.b2Valide=!!(B.valide&&t60.b2.machine.seVoit&&t120.b2.machine.seVoit);
  B.variantes={};for(const vr of VARS)B.variantes[vr]={B1:deux(t60.lots[vr].cas,t120.lots[vr].cas),B2:vr==='temoin'?null:deux(t60.b2[vr].cas,t120.b2[vr].cas)};
  const leo=k=>/^\(temoin positif\)/.test(k);B.leo={};for(const T of TS){const k=Object.keys(B.T[T].lots).find(leo);B.leo[T]=k?B.T[T].lots[k]:null;}}
R.b=JP?B:{nonCalcule:true};
console.log('(b) '+(JP?'fait':'saute'));

/* ---------- 4. (c) meurt comme un joueur ---------- */
const DD=[path.join(RACINE,'ml','bot','etalon'),path.resolve(ESSAI,'..','parties-28-11')];
const lus=[];for(const D of DD)if(fs.existsSync(D))for(const x of fs.readdirSync(D).filter(x=>/^cashcar-parties-.*\.json$/.test(x)).sort())if(!lus.some(l=>l.nom===x))lus.push({nom:x,j:JSON.parse(fs.readFileSync(path.join(D,x),'utf8'))});
const doigt=c=>{const k=(c.cols||[]).indexOf('doigt');return k>=0&&c.ech.some(e=>e[k]);};
/* le dernier vol, regle de dernier-vol.js (fonction ligne) : la derniere mort en vol, sauf si la partie finit plus d'1 s apres (seconde chance) */
function dernierVol(c0){const c=finVraie(c0),V=volsDe(c),fin=c.fin&&c.fin.t,morts=V.filter(x=>x.mort!=null);let d=morts.length?morts[morts.length-1]:null;
  if(d&&fin-(d.t+d.duree)>1)d=null;
  let carte=d?d.carte:null;if(!carte){const E=c.ech||[],ir=(c.cols||[]).indexOf('r'),r=E.length&&ir>=0?E[E.length-1][ir]:0;carte=((c.routes||[])[r]||{}).carte||'?';}
  return {fin,cause:d?d.mort:((c.fin&&c.fin.cause)||'(au sol)'),enVol:!!d,carte,duree:d?d.duree:null,figs:d?d.figs.length:0};}
const resumeVols=(nom,L)=>{const n=L.length,court=L.filter(x=>x.enVol&&x.duree<2&&x.cause!=='air'&&x.cause!=='vide').length,long=L.filter(x=>x.enVol&&x.duree>=5).length,
  fig=L.filter(x=>x.enVol&&x.figs>0).length,tot=L.filter(x=>x.fin<MORT_TOT).length,w=wilson(tot,n);
  const carte={};for(const x of L){const k=x.carte;carte[k]=carte[k]||{};carte[k][x.cause]=(carte[k][x.cause]||0)+1;}
  return {nom,n,avant66:tot,part66:r3(tot/n),ic95:w.map(r3),volCourtDecor:court,vol5sEtPlus:long,figuresDansLeDernierVol:fig,enVol:L.filter(x=>x.enVol).length,causesParMap:carte};};
const PJ=partiesJoueurs(lus).parties,C={};
C.Sacha=resumeVols('Sacha',PJ.filter(c=>!doigt(c)).map(dernierVol));C.Leo=resumeVols('Leo',PJ.filter(doigt).map(dernierVol));
for(const vr of VARS)C[vr]=resumeVols(vr,COMPLETES.map(g=>dernierVol(lis(fichier(vr,g)).partie)));
const [sb,sh]=C.Sacha.ic95;for(const vr of VARS){C[vr].horsIntervalleSacha=C[vr].part66<sb||C[vr].part66>sh;C[vr].icDisjoint=C[vr].ic95[1]<sb||C[vr].ic95[0]>sh;}
C.controle={sacha16:C.Sacha.n===16,volCourt9:C.Sacha.volCourtDecor===9,vol5s3:C.Sacha.vol5sEtPlus===3,avant66_4:C.Sacha.avant66===4};
R.c=C;console.log('(c) fait ; controle sur Sacha (16 parties, 9 vols courts sur decor, 3 vols de 5 s, 4 morts avant 66 s) : '+JSON.stringify(C.controle));
/* ---------- 5. verdicts, (d), paris ---------- */
const V_={};
for(const vr of MOLETTES){const a_=A_[vr],raisons=[],bv=JP&&B.variantes[vr];
  if(!a_.descend)raisons.push('ne descend pas (a)');if(a_.tropRare)raisons.push('trop rare (a)');
  if(!JP)raisons.push('(b) non calculé');else{
    if(!B.valide)raisons.push('(b) nul : l\'instrument rate un de ses témoins');
    else{if(!(bv.B1==='entre les deux'||bv.B1==='indiscernable'))raisons.push('B1 : '+bv.B1+' (il faut « pas trahi » aux deux T)');
      if(!B.b2Valide)raisons.push('B2 nul (machine ne se voit pas contre le témoin)');else if(!(bv.B2==='ne se voit pas'||bv.B2==='se rapproche'))raisons.push('B2 : '+bv.B2);}}
  if(C[vr].horsIntervalleSacha)raisons.push('(c) réfuté : '+pc(C[vr].part66)+' de morts avant 66 s, hors de ['+pc1(sb)+' ; '+pc1(sh)+']');
  V_[vr]={passe:!raisons.length,raisons,texte:PROVISOIRE?'aucun verdict (provisoire)':raisons.length?'NE PASSE PAS':'PASSE'};}
const D=[];
const descMain=A_['main-lente'].descend||A_.fautes.descend;
D.push({n:1,regle:'Ni main-lente ni fautes ne descend',joue:!descMain,detail:'main-lente '+(A_['main-lente'].descend?'descend':'ne descend pas')+', fautes '+(A_.fautes.descend?'descend':'ne descend pas')+(descMain?'':' (un cran de plus est permis : réaction p50 400 ms ; sur 0,35 ; puis on arrête)')});
{const desc=MOLETTES.filter(vr=>A_[vr].descend);let joue=null,det;
  if(!desc.length)det='sans objet : aucune molette ne descend';else if(!JP||!B.b2Valide)det='non jugeable : B2 '+(JP?'nul':'non calculé');
  else{joue=desc.every(vr=>B.variantes[vr].B2==="s'éloigne");det=desc.map(vr=>vr+' : B2 '+B.variantes[vr].B2).join(' ; ');}
  D.push({n:2,regle:'Tout ce qui descend se voit et s\'éloigne (« l\'expert saboté »)',joue,detail:det});}
D.push({n:3,regle:'Sacha répond « fantômes »',joue:false,detail:'ne joue pas : Sacha a choisi des bots en direct (../LISEZ-MOI.md § 9.1)'});
D.push({n:4,regle:'Étape 2 : réponse aux crans non monotone, ou 4e cran manqué',joue:null,detail:'sans objet : l\'étape 2 n\'est pas jouée dans cet essai'});
D.push({n:5,regle:'L\'instrument rate ses témoins : (b) nul',joue:JP?!(B.porte.nul&&B.porte.positifs&&B.porte.partages):null,detail:JP?'témoin nul '+(B.porte.nul?'tient':'rate')+' ; témoins positifs '+(B.porte.positifs?'dépassent max(W)':'ne dépassent pas tous max(W)')+' ; partages '+(B.porte.partages?'au moins 5':'moins de 5'):'(b) non calculé'});
D.push({n:6,regle:'Le témoin de l\'essai n\'est pas « trahi » en (b)',joue:JP?!B.temoinTrahi:null,detail:JP?'témoin, B1 : '+B.temoinB1:'(b) non calculé'});
/* les paris du concepteur (§ 5), estimation ponctuelle contre la fourchette ; survie = ecart des medianes */
const PARIS={'main-lente':{s:[-35,-15],p:[-1.5,-.5],b2:'ne se voit pas'},fautes:{s:[-50,-25],p:[-2,-1],b2:"s'éloigne"},'nitro-decor':{s:[-30,-10],p:[-1,0],b2:'se rapproche'},insiste:{s:[-30,-10],p:[-1.5,-.5],b2:'ne se voit pas',ouRien:true},machine:{s:[20,60],p:[1,3],b2:'se voit'}};
const dans=(x,[lo,hi])=>x!=null&&x>=lo&&x<=hi;
const P_={};for(const vr of Object.keys(PARIS)){const p=PARIS[vr],d=A_[vr].diff,b2=JP&&B.variantes[vr].B2;
  let b2Tenu=null;if(JP&&B.b2Valide&&b2&&!/^indécis/.test(b2))b2Tenu=p.b2==='se voit'?b2!=='ne se voit pas':b2===p.b2;
  /* « −10 à −30 s, ou rien » : « rien » = l'intervalle a 99 % de l'ecart des medianes contient zero */
  const sTenu=dans(d.survDM.est,p.s)||(!!p.ouRien&&!(d.survDM.ic99[1]<0||d.survDM.ic99[0]>0));
  P_[vr]={survie:{pari:p.s,mesure:d.survDM.est,tenu:sTenu},palier:{pari:p.p,mesure:d.pal.est,tenu:dans(d.pal.est,p.p)},b2:{pari:p.b2,mesure:b2||null,tenu:b2Tenu}};}
const autres={
  sixTrahis:JP&&B.valide?VARS.every(vr=>B.variantes[vr].B1==='trahi'):null,
  pasDeMoinsDeux:['main-lente','fautes'].every(vr=>A_[vr].diff.pal.est>-2),
  fautesDescendEnSEloignant:JP&&B.b2Valide?(A_.fautes.descend&&B.variantes.fautes.B2==="s'éloigne"):null,
  ordreHautBas:A_.machine.diff.pal.est>0&&milieu.every(vr=>A_[vr].diff.pal.est<0&&A_[vr].diff.pal.est>A_.fautes.diff.pal.est),
  milieuNonRangeable:rangs.every(r=>!r.range)};
R.verdicts=V_;R.d=D;R.paris={variantes:P_,autres};
fs.writeFileSync(path.join(ICI,'resultats.json'),JSON.stringify(R,null,1)+'\n');
/* ---------- 6. le rapport ---------- */
const L=[],t=s=>L.push(s),oui=x=>x==null?'—':x?'oui':'non',tenu=x=>x==null?'non jugeable':x?'**tenue**':'**non tenue**';
const VERD=PROVISOIRE?' (provisoire)':'';
t('# L\'essai du handicap : le dépouillement');t('');
if(PROVISOIRE){t('> **PROVISOIRE : '+N+' graines complètes sur 48.** Aucun verdict final : les chiffres ci-dessous changeront quand les 288 courses seront finies.');t('');}
t('Fait par `analyse/depouiller.js` le '+R.date.slice(0,16).replace('T',' ')+' (temps universel), en appliquant `prediction.md` (écrit et committé avant la première course). '+
  'Une graine compte seulement si ses six pilotes l\'ont jouée. Graines comptées : '+N+'. Courses jouées par pilote : '+VARS.map(vr=>vr+' '+parVariante[vr].jouees).join(', ')+'.');
t('');t('Courses avec erreur ou panne parmi celles comptées : '+(incidents.length?incidents.length+' ('+incidents.slice(0,5).join(' ; ')+(incidents.length>5?' ; …':'')+')':'aucune')+'.'+(horsPlan.length?' Lignes de pilotes hors plan ignorées : '+horsPlan.join(', ')+'.':''));
if(JP){t('');t('Le juge a fait '+TIR+' tirages par partage'+(TIR!==TIRAGES_PREDICTION?' (**moins que les '+TIRAGES_PREDICTION+' de prediction.md : essai léger, les chiffres de B1 sont plus bruités**)':' (la valeur de prediction.md)')+'.'+(jugeNote.length?' Juge : '+jugeNote.join(' ; ')+'.':''));}
t('');t('Les six pilotes : `temoin` = c0025 tel quel ; `main-lente` = il réagit 100 à 150 ms plus tard ; `fautes` = un coup de volant sur cinq dure trop longtemps ; '+
  '`nitro-decor` = il garde la nitro plus volontiers sur les maps à décor ; `insiste` = en vol, il s\'entête plus longtemps ; `machine` = la main d\'avant, sans délai humain (la borne, pas un niveau).');t('');
t('## (a) L\'ordre : descend-il de niveau ?');t('');
t('Chaque pilote est comparé au témoin **sur les mêmes graines** (la même course, le même tirage de maps). « Différence » = pilote moins témoin. Entre crochets : l\'intervalle à 99 % (2 000 tirages des graines).');t('');
t('| pilote | palier moyen | survie médiane (s) | diff. palier | diff. survie (écart des médianes, s) | diff. survie (médiane des écarts, s) | descend ? | même course que le témoin | trop rare ? |');
t('|---|---|---|---|---|---|---|---|---|');
for(const vr of VARS){const x=A_[vr];if(vr==='temoin'){t('| temoin | '+v(x.palierMoyen)+' | '+v(x.survieMediane)+' | — | — | — | — | — | — |');continue;}
  const d=x.diff,f=o=>sg(o.est)+' ['+v(o.ic99[0])+' ; '+v(o.ic99[1])+']';
  t('| '+vr+' | '+v(x.palierMoyen)+' | '+v(x.survieMediane)+' | '+f(d.pal)+' | '+f(d.survDM)+' | '+f(d.survMD)+' | '+(x.descend?'**oui**'+(x.descendPalier?' (palier)':'')+(x.descendSurvie?' (survie)':''):'non')+' | '+x.memeEmpreinte+' sur '+N+' | '+oui(x.tropRare)+' |');}
t('');t('« Descend » (prediction.md) : intervalle à 99 % entièrement sous zéro **et** au moins −1,5 palier moyen ou −35 s de survie médiane. « Trop rare » : plus de la moitié des courses identiques à celles du témoin.');t('');
t('**L\'ordre exigé, machine ≥ témoin > fautes** : machine ≥ témoin '+(ordre.machineGeTemoin?'oui':'**non**')+' (machine n\'est pas nettement en dessous) ; témoin > fautes, lecture sévère (fautes « descend ») '+(ordre.temoinGtFautesSevere?'oui':'**non**')+
  ', lecture faible (fautes nettement en dessous, sans seuil) '+(ordre.temoinGtFautesFaible?'oui':'non')+'. → ordre '+(ordre.tenuSevere?'**tenu**':'**non tenu**')+' (lecture sévère)'+VERD+'.');t('');
t('Les trois du milieu entre eux (annoncés « non rangeables à 48 graines ») : '+rangs.map(r=>r.V+' − '+r.T+' : palier '+sg(r.pal.est)+' ['+v(r.pal.ic99[0])+' ; '+v(r.pal.ic99[1])+'], survie '+sg(r.surv.est)+' s → '+(r.range?'se rangent':'ne se rangent pas')).join(' ; ')+'.');t('');
t('## (b) La ressemblance : le juge le sépare-t-il de Sacha ?');t('');
if(!JP){t('Non calculé (option `--sans-juge`).');t('');}else{
  t('Le juge (`juge-calibre.js`, lancé sans aucun changement) apprend à reconnaître deux groupes de parties d\'après 16 mesures de conduite, par tranches de 10 s, dans les T premières secondes. '+
    'Son score (AUC) vaut 0,5 s\'il ne voit aucune différence, 1 s\'il les sépare parfaitement. **W** = ce qu\'il rend quand on lui donne Sacha contre Sacha (deux groupes de séances) : c\'est le seuil.');t('');
  t('### Les témoins de l\'instrument (à passer avant tout verdict)');t('');
  t('| | T = 60 s (décide) | T = 120 s (doit confirmer) |');t('|---|---|---|');
  const c=f=>'| '+f(60)+' | '+f(120)+' |';
  t('| façons de couper Sacha en deux (partages ; au moins 5 exigés) '+c(T=>String(B.T[T].partages)));
  t('| max(W), le seuil (Sacha contre lui-même) '+c(T=>v(B.T[T].maxW)));
  t('| **nul** : témoin contre lui-même ('+(B.T[60].nulTemoin?B.T[60].nulTemoin.taille:'?')+'), doit rester ≤ max(W) et ≤ 0,65 '+c(T=>v(B.T[T].nulTemoin&&B.T[T].nulTemoin.auc)+' → '+(B.T[T].nulTient?'tient':'**rate**')));
  for(const k of ((B.T[60].porte&&B.T[60].porte.positifs)||[]).map(p=>p.nom))t('| **positif** : '+k.replace('(temoin positif) ','Léo (').replace(/^Léo \((.*)$/,'Léo contre Sacha').replace('machine contre temoin','machine contre témoin')+', doit dépasser max(W) '+c(T=>{const p=((B.T[T].porte&&B.T[T].porte.positifs)||[]).find(p=>p.nom===k);return p?v(p.auc)+' → '+(p.depasse?'dépasse':'**ne dépasse pas**'):'?';}));
  t('| (relecteur) le témoin de l\'essai doit être « trahi » en B1 '+c(T=>B.T[T].lots.temoin.cas));
  t('');t('→ **(b) '+(B.valide?'est jugeable':'est NUL : on ne garde que (a) et (c)')+'**'+VERD+'. B2 : machine contre témoin '+(B.b2Valide?'se voit aux deux T, B2 est jugeable':'**ne se voit pas aux deux T, ou (b) est nul : B2 est nul**')+'.');t('');
  t('### B1 : chaque pilote mis à la place d\'un groupe de Sacha');t('');
  t('Δ = de combien le juge sépare mieux le pilote de Sacha que Sacha de lui-même (médiane sur les partages orientés, avec l\'étendue). « Trahi » : Δ ≥ 0,15 et le pilote plus visible que Sacha dans **tous** les partages. « Indiscernable » : Δ ≤ 0,05 et sous max(W) dans plus de la moitié. Sinon « entre les deux ». **Une molette doit atteindre « pas trahi »** (entre les deux, ou indiscernable), aux deux T.');t('');
  t('| pilote | Δ à 60 s [étendue] | plus visible que Sacha (60 s) | case à 60 s | Δ à 120 s [étendue] | case à 120 s | case retenue |');t('|---|---|---|---|---|---|---|');
  for(const vr of VARS){const x=B.T[60].lots[vr],y=B.T[120].lots[vr];t('| '+vr+' | '+sg(x.delta)+' ['+(x.etendue||[]).map(v).join(' ; ')+'] | '+x.auDessusW+' sur '+x.orientes+' | '+x.cas+' | '+sg(y.delta)+' ['+(y.etendue||[]).map(v).join(' ; ')+'] | '+y.cas+' | **'+B.variantes[vr].B1+'** |');}
  t('');t('Léo (lecture seule, aucun verdict) : '+TS.map(T=>B.leo[T]?'Δ '+sg(B.leo[T].delta)+' à '+T+' s ('+B.leo[T].cas+')':'?').join(' ; ')+'.');t('');
  t('### B2 : chaque pilote contre le témoin (le critère propre au handicap)');t('');
  t('« Se voit » si le juge sépare le pilote du témoin mieux que 95 % des mélanges au hasard. S\'il se voit : s\'éloigne-t-il de Sacha ou s\'en rapproche-t-il (distance moyenne à Sacha sur les 16 mesures, intervalle à 95 %) ? Une molette doit « ne pas se voir » ou « se rapprocher ».');t('');
  t('| pilote | AUC à 60 s (seuil du hasard) | écart de distance à Sacha, 60 s [IC 95 %] | case à 60 s | AUC à 120 s (seuil) | écart, 120 s [IC 95 %] | case à 120 s | case retenue |');t('|---|---|---|---|---|---|---|---|');
  for(const vr of VARS.slice(1)){const x=B.T[60].b2[vr],y=B.T[120].b2[vr];t('| '+vr+' | '+v(x.auc)+' ('+v(x.nulQ95)+') | '+sg(x.ecart)+' ['+x.ic95.map(v).join(' ; ')+'] | '+x.cas+' | '+v(y.auc)+' ('+v(y.nulQ95)+') | '+sg(y.ecart)+' ['+y.ic95.map(v).join(' ; ')+'] | '+y.cas+' | **'+B.variantes[vr].B2+'** |');}
  t('');}
t('## (c) Meurt-il comme un joueur ?');t('');
t('| | parties | mortes avant 66 s [Wilson 95 %] | hors de l\'intervalle de Sacha ? | dernier vol < 2 s sur décor | dernier vol ≥ 5 s | figures dans le dernier vol | mort en vol |');t('|---|---|---|---|---|---|---|---|');
for(const k of ['Sacha','Leo'].concat(VARS)){const x=C[k];t('| '+(k==='Leo'?'Léo (lecture seule)':k)+' | '+x.n+' | '+x.avant66+' = '+pc(x.part66)+' ['+pc1(x.ic95[0])+' ; '+pc1(x.ic95[1])+'] | '+(VARS.indexOf(k)>=0?(x.horsIntervalleSacha?'**oui : réfuté**':'non (pas réfuté)'):'—')+' | '+x.volCourtDecor+' | '+x.vol5sEtPlus+' | '+x.figuresDansLeDernierVol+' | '+x.enVol+' |');}
t('');t('Seule une part **hors** de l\'intervalle de Sacha réfute ; une part dedans ne prouve rien (« pas réfuté »). Le dernier vol : tableau, aucun test. Contrôle : sur les parties de Sacha, ce script retrouve '+C.Sacha.volCourtDecor+' vols courts sur décor et '+C.Sacha.vol5sEtPlus+' vols de 5 s et plus sur '+C.Sacha.n+' parties (prediction.md : 9 et 3 sur 16), et '+C.Sacha.avant66+' morts avant 66 s (prediction.md : 4 sur 16).');t('');
t('**Causes de la mort par map** (tableau seulement) :');t('');
for(const k of ['Sacha'].concat(VARS))t('- '+k+' : '+Object.keys(C[k].causesParMap).sort().map(m=>m+' ('+Object.entries(C[k].causesParMap[m]).map(([c,n])=>c+' '+n).join(', ')+')').join(' ; '));
t('');
t('## (d) Les règles d\'abandon');t('');t('| règle | joue ? | pourquoi |');t('|---|---|---|');
for(const d of D)t('| '+d.n+'. '+d.regle+' | '+(d.joue==null?'—':d.joue?'**oui**':'non')+(d.n===3?'':VERD)+' | '+d.detail+' |');t('');
t('## Le verdict, pilote par pilote');t('');
t('Au sens de prediction.md, une molette **passe** si elle descend (a), si (b) est jugeable et qu\'elle n\'y est pas trahie (B1), et si en B2 elle ne se voit pas ou se rapproche de Sacha. Lecture sévère ajoutée ici (voir les ambiguïtés) : elle ne doit pas non plus être « trop rare » ni réfutée en (c).');t('');
t('| pilote | descend (a) | B1 | B2 | mort (c) | verdict |');t('|---|---|---|---|---|---|');
for(const vr of MOLETTES)t('| '+vr+' | '+oui(A_[vr].descend)+' | '+(JP?B.variantes[vr].B1:'—')+' | '+(JP?B.variantes[vr].B2:'—')+' | '+(C[vr].horsIntervalleSacha?'réfuté':'pas réfuté')+' | **'+V_[vr].texte+'** |');
t('| temoin | (référence) | '+(JP?B.variantes.temoin.B1:'—')+' | — | '+(C.temoin.horsIntervalleSacha?'réfuté':'pas réfuté')+' | référence : doit être « trahi » (règle 6) |');
t('| machine | '+(A_.machine.significativementPlusHaut?'monte nettement':A_.machine.significativementPlusBas?'descend nettement':'pas net')+' | '+(JP?B.variantes.machine.B1:'—')+' | '+(JP?B.variantes.machine.B2:'—')+' | '+(C.machine.horsIntervalleSacha?'réfuté':'pas réfuté')+' | la borne, pas un niveau ; témoin positif du juge |');t('');
for(const vr of MOLETTES)if(V_[vr].raisons.length)t('- '+vr+(PROVISOIRE?' (à ce stade, sans valeur de verdict)':'')+' : '+V_[vr].raisons.join(' ; ')+'.');
t('');t('## Les paris du concepteur, à côté de la mesure');t('');
t('| pilote | survie : pari | mesuré | | palier : pari | mesuré | | B2 : pari | mesuré | |');t('|---|---|---|---|---|---|---|---|---|---|');
for(const vr of Object.keys(P_)){const p=P_[vr];t('| '+vr+' | '+p.survie.pari.map(sg).join(' à ')+' s'+(PARIS[vr].ouRien?', ou rien':'')+(vr==='machine'?' (signe incertain)':'')+' | '+sg(p.survie.mesure)+' | '+tenu(p.survie.tenu)+' | '+p.palier.pari.map(sg).join(' à ')+' | '+sg(p.palier.mesure)+' | '+tenu(p.palier.tenu)+' | '+p.b2.pari+' | '+(p.b2.mesure||'—')+' | '+tenu(p.b2.tenu)+' |');}
t('');
t('- « Les six sont trahis, témoin compris » (B1) : '+tenu(autres.sixTrahis)+'.');
t('- Ordre prédit machine > témoin > {nitro-decor, insiste, main-lente} > fautes (sur le palier moyen) : '+tenu(autres.ordreHautBas)+' ; « les trois du milieu ne se rangeront pas » : '+tenu(autres.milieuNonRangeable)+'.');
t('- « Aucune molette de main réaliste ne donne −2 paliers » (main-lente, fautes) : '+tenu(autres.pasDeMoinsDeux)+'.');
t('- « fautes descendra en s\'éloignant » : '+tenu(autres.fautesDescendEnSEloignant)+'.');
t('- « nitro-decor est la plus intéressante, et ce n\'est pas un handicap » : une opinion ; rien ici ne la mesure.');
if(PROVISOIRE)t('- (Provisoire : « tenue » ou « non tenue » porte sur '+N+' graines, pas sur 48.)');t('');
t('## Les lectures ambiguës de prediction.md, et ce que ce script a choisi');t('');
[ '« Au moins −1,5 palier ou −35 s » : lu sur l\'estimation (pas sur la borne de l\'intervalle), et sur **la même mesure** que l\'intervalle sans zéro. La lecture la plus dure (la borne elle-même au-delà du seuil) est donnée pour information : '+MOLETTES.map(vr=>vr+' '+oui(A_[vr].descendMemeALaBorne)).join(', ')+'.',
  '« Différence de survie médiane » : écart des médianes, ou médiane des écarts appariés ? Les deux sont calculées ; la survie ne compte comme « descend » que si **les deux** passent (lecture sévère). Les paris du concepteur sont comparés à l\'écart des médianes.',
  '« témoin > fautes » : lu comme « fautes descend » au sens des seuils (sévère) ; la lecture faible (nettement en dessous, sans seuil) est donnée à côté. « machine ≥ témoin » : machine n\'est pas nettement en dessous (intervalle à 99 % entièrement sous zéro, sur le palier ou sur la survie dans ses deux lectures).',
  'T = 120 s « doit donner la même case, sinon indécis » : une case « indécise » (même entre « entre les deux » et « indiscernable ») ne compte **pas** comme « pas trahi », ni comme « ne se voit pas » en B2.',
  'Les témoins de l\'instrument (nul, positifs, au moins 5 partages, témoin « trahi ») doivent passer **aux deux T** ; machine doit « se voir » en B2 aux deux T, sinon B2 est nul.',
  'Le témoin positif Léo est jugé par la médiane de ses AUC sur les partages (ce que fait juge-calibre.js), pas partage par partage.',
  '(c) « hors de l\'intervalle de Sacha » : lu sur la part mesurée du pilote (la lecture qui réfute le plus facilement) ; resultats.json dit aussi si les deux intervalles se séparent (`icDisjoint`).',
  'Le verdict d\'une molette : prediction.md ne lie ni (c) ni « trop rare » au verdict « passe » ; ce script les y ajoute (lecture sévère).',
  'Le pari « insiste : −10 à −30 s, ou rien » : « rien » est lu comme « l\'intervalle à 99 % de l\'écart des survies médianes contient zéro ».',
  '(c) Léo et Sacha : les parties jouées au doigt sont attribuées à Léo, comme dans dernier-vol.js. « Sur décor » = cause de mort autre que « air » ou « vide » (c\'est ce qui redonne les 9 sur 16 de Sacha).',
  'La règle d\'abandon 2 n\'est jugée que si au moins une molette descend et que B2 est jugeable ; sinon « sans objet » ou « non jugeable ».',
  'B2 : un pilote qui « se voit » mais dont l\'écart de distance à Sacha a un intervalle qui contient zéro n\'est ni « s\'éloigne » ni « se rapproche » (prediction.md ne nomme pas ce cas) : il est écrit « se voit, sans sens » et ne compte **pas** comme réussi.',
  'Le témoin nul est le témoin coupé en deux moitiés tirées au hasard (graine fixe de juge-calibre.js), pas forcément 24 graines contre 24 dans un ordre choisi ; avec un essai incomplet, les moitiés sont plus petites.'].forEach(s=>t('- '+s));t('');
t('## Ce que l\'essai ne dit pas (repris de prediction.md et du LISEZ-MOI de l\'essai)');t('');
[ 'Si un bot bridé ressemble à un **débutant** : aucun débutant n\'est enregistré ; les seules références sont Sacha (clavier) et Léo (doigt).',
  'Le **haut de l\'échelle** : machine est une borne, pas un niveau.',
  '**Léo** n\'a aucun verdict : une seule séance, et c0025 a une main de clavier. Il ne sert que de témoin positif.',
  '« **Indiscernable** de Sacha » est hors de portée même pour Sacha lui-même (4 cas sur 14 avec un faux bot qui est Sacha) : il est rapporté, pas exigé.',
  'Le seuil **max(W) est instable** (de 0,69 à 0,85 à T = 60 s quand on retire une seule partie de Sacha) ; la calibration par le faux bot est grossière (1 à 3 partages par lot) : elle dit l\'ordre de grandeur, pas un taux.',
  'L\'effet de la **version du jeu** et du **jour** sur le juge (les parties de Sacha sont sur 3 versions, le simulateur sur une 4e : on ne sait pas séparer jour et version) ; l\'effet du **pas d\'échantillonnage** sur l\'accélération latérale : non vérifié, pas démenti.',
  'Le seuil de **B2 n\'a pas de témoin humain** : « s\'éloigne » a déjà sonné à tort une fois à blanc.',
  'Les trois molettes du milieu (`main-lente`, `nitro-decor`, `insiste`) étaient annoncées **non rangeables** à 48 graines.',
  'En vol ou au sol (9 sur 10 contre 95 sur 96) ne dit rien ; les causes par map et le dernier vol sont des tableaux, sans test.',
  'L\'**étape 2** (3 crans × 48 graines neuves, test de Page, 4e cran prédit) n\'est pas jouée ici.'].forEach(s=>t('- '+s));t('');
t('Fichiers : `analyse/resultats.json` (tous les chiffres), `analyse/juge/*.txt` (la sortie complète du juge), `analyse/lots/` (les parties données au juge).');
fs.writeFileSync(path.join(ICI,'RAPPORT.md'),L.join('\n')+'\n');
console.log('ecrit : '+rel(path.join(ICI,'resultats.json'))+', '+rel(path.join(ICI,'RAPPORT.md')));
