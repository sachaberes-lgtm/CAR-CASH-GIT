#!/usr/bin/env node
/* ===== L'ECHELLE DES BOTS, VERSION 1 (30/11/2026 au soir, session principale — etape D du plan, ml/ecurie/ETAPES.md) =====
   La version 0 (30/11, 14 h) affichait UN niveau par barreau : son meilleur palier sur 20 parties (la definition du plan du 24/11, PLAN.md § 3.5).
   Le controle du soir (ml/ecurie/controles/2026-11-30-controle-du-soir.md) : « les niveaux affiches sont flatteurs ». La phrase de Sacha du 28/11
   (« un niveau de bot par palier de moteur [...] c'est a dire qu'ils ne meurt pas ou presque pas a un niveau de palier moteur donner ») donne aux
   memes pilotes des niveaux deux a trois fois plus bas. Cette version montre LES DEUX, cote a cote, et remplace le « main humaine : oui » tape a la
   main par ce qui est mesure : le rythme des morts par palier, le verdict du juge, la hauteur des vols.
   Aucune course n'est jouee ici : tout est relu dans des parties deja jouees sur LES MEMES 48 graines naturelles (6 000 000 + 37 x i, i = 0 a 47,
   jusqu'a 900 s) et dans les fichiers des etudes (epreuve a palier impose, juge).
   · « tient le palier » (au naturel) : les morts par minute pendant que la voiture est a ce palier, dans les 48 courses (le compte de
     etude/echelle-de-bots/main-decomposee/vie-par-palier.js : palier a chaque instant = palierDe(somme des pieces), une mort rattrapee par la seconde
     chance compte au palier ou elle a eu lieu). Le niveau tenu = le haut de la derniere tranche, en partant du bas, ou le rythme reste a SEUIL ou
     moins. SEUIL = 0,4 : le rythme de Sacha jusqu'au palier 12 ; un repere CHOISI PAR LA SESSION, que Sacha n'a pas fixe.
   · « a l'epreuve » : le meme rythme, mesure le palier etant impose (etude/niveaux-par-palier/), quand le pilote y est passe.
   · « record » : le meilleur palier des 48 courses, et ce que vaudrait ce record sur 20 courses tirees au hasard parmi les 48 (calcul exact).
   · le juge (ml/bot/discerner.js par handicap-essai/juge-calibre.js) : il dit si le pilote se separe de SACHA mieux que Sacha de lui-meme un autre
     jour. Il ne sait pas dire « humain » : Leo, un vrai joueur, y est « trahi » lui aussi.
   usage (racine du depot) : node ml/ecurie/echelle.js        ecrit ml/ecurie/echelle.json et ml/ecurie/ECHELLE.md, affiche le tableau */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const RACINE=process.cwd(),M=require(path.join(RACINE,'ml','bot','mesures.js')),V=require(path.join(RACINE,'ml','bot','voltige.js'));
const ET=path.join('ml','ecurie','etude','echelle-de-bots'),NP=path.join('ml','ecurie','etude','niveaux-par-palier'),EC=path.join('ml','ecurie','echelle');
const SEUIL=0.4,MIN_MINUTES=5; /* une tranche de moins de MIN_MINUTES minutes de jeu est marquee « peu » : son rythme ne decide de rien */
const TR=[[1,3],[4,6],[7,9],[10,12],[13,15],[16,20],[21,25],[26,29],[30,30]];
/* les barreaux, du plus faible au plus fort.
   humaine : la main a-t-elle des delais d'un joueur (vrai) ou plus courts (faux) ? C'est un REGLAGE (ml/bot/doigts.js), pas une mesure.
   juge : le fichier du verdict contre Sacha et le nom du lot dedans ; b2 : le fichier de la comparaison au temoin.
   epreuve : ou lire les morts par minute a palier impose ('resultats' : resultats.json d'analyser.js ; 'comparaison' : comparaison.json de comparer.js). */
const BARREAUX=[
  {nom:'main-lente',dossier:path.join(ET,'handicap-essai','parties','main-lente'),pilote:path.join(ET,'handicap-essai','pilotes','main-lente.js'),
    dit:'le cerveau du temoin, une main plus lente que celle d\'un joueur',delais:'plus lents qu\'un joueur (reaction x 1,5)',humaine:true,
    juge:{fichier:path.join(ET,'handicap-essai','analyse','juge','principal.json'),lot:'main-lente'},b2:path.join(ET,'handicap-essai','analyse','juge','b2-main-lente.json')},
  {nom:'temoin',dossier:path.join(ET,'handicap-essai','parties','temoin'),pilote:path.join(ET,'handicap-essai','pilotes','temoin.js'),
    dit:'le bot officiel (c0025)',delais:'ceux d\'un joueur au clavier',humaine:true,
    juge:{fichier:path.join(ET,'handicap-essai','analyse','juge','principal.json'),lot:'temoin'},
    epreuve:{type:'resultats',fichier:path.join(NP,'resultats.json')}},
  {nom:'champion-ryzen',dossier:path.join(EC,'parties','champion-ryzen'),pilote:path.join(EC,'pilotes','champion-ryzen.js'),
    dit:'le champion de la selection du Ryzen (f2eca54ee99c)',delais:'ceux d\'un joueur au clavier',humaine:true,
    juge:{fichier:path.join(EC,'juge','b2-champion-ryzen.json'),lot:'champion-ryzen'},b2:path.join(EC,'juge','b2-champion-ryzen.json'),
    epreuve:{type:'comparaison',fichier:path.join(NP,'champion-ryzen','comparaison.json'),cle:'champion'}},
  {nom:'sans-coups',dossier:path.join(ET,'main-decomposee','parties','sans-coups'),pilote:path.join(ET,'main-decomposee','pilotes','sans-coups.js'),
    dit:'le temoin, la fleche tenue au lieu de petits coups',delais:'ceux d\'un joueur, fleche tenue',humaine:true,
    juge:{fichier:path.join(ET,'main-decomposee','analyse','juge','b2-sans-coups.json'),lot:'sans-coups'},b2:path.join(ET,'main-decomposee','analyse','juge','b2-sans-coups.json')},
  {nom:'reaction-50',dossier:path.join(ET,'main-decomposee','parties','reaction-50'),pilote:path.join(ET,'main-decomposee','pilotes','reaction-50.js'),
    dit:'le temoin, temps de reaction divise par deux (100 ms au volant)',delais:'deux fois plus vifs qu\'un joueur',humaine:false,
    juge:{fichier:path.join(ET,'main-decomposee','analyse','juge','b2-reaction-50.json'),lot:'reaction-50'},b2:path.join(ET,'main-decomposee','analyse','juge','b2-reaction-50.json')},
  {nom:'reaction-0',dossier:path.join(ET,'main-decomposee','parties','reaction-0'),pilote:path.join(ET,'main-decomposee','pilotes','reaction-0.js'),
    dit:'le temoin, aucun temps de reaction',delais:'aucun temps de reaction',humaine:false,
    juge:{fichier:path.join(ET,'main-decomposee','analyse','juge','b2-reaction-0.json'),lot:'reaction-0'},b2:path.join(ET,'main-decomposee','analyse','juge','b2-reaction-0.json')},
  {nom:'machine',dossier:path.join(ET,'handicap-essai','parties','machine'),pilote:path.join(ET,'handicap-essai','pilotes','machine.js'),
    dit:'le pilote d\'elite : la main de machine',delais:'aucun delai (c\'est l\'expert)',humaine:false,
    juge:{fichier:path.join(ET,'handicap-essai','analyse','juge','principal.json'),lot:'machine'},b2:path.join(ET,'handicap-essai','analyse','juge','b2-machine.json'),
    epreuve:{type:'resultats',fichier:path.join(NP,'machine','resultats.json')}}];
const graines=[];for(let i=0;i<48;i++)graines.push(6000000+37*i);
const r2=x=>x==null?null:Math.round(x*100)/100,r1=x=>x==null?null:Math.round(x*10)/10;
const tri=a=>a.slice().sort((x,y)=>x-y);
const quant=(a,p)=>{const s=tri(a);if(!s.length)return null;const k=(s.length-1)*p,b=Math.floor(k),h=Math.ceil(k);return s[b]+(s[h]-s[b])*(k-b);};
const lire=f=>JSON.parse(fs.readFileSync(path.join(RACINE,f),'utf8'));
const fr=x=>x==null?'—':String(x).replace('.',',');

/* ----- le rythme des morts par palier, dans des parties (bots ou joueurs) : le compte de vie-par-palier.js ----- */
function vieParPalier(parties){
  const temps={},morts={};
  for(const c of parties){
    const ev=c.ev.slice().sort((a,b)=>a[0]-b[0]),T=c.fin.t;
    const iC=ev.findIndex(e=>e[1]==='seconde_chance');
    let depart2=null;if(iC>=0)depart2=c.fin.pieces-ev.slice(iC).filter(e=>e[1]==='piece').reduce((a,e)=>a+e[2],0);
    let pieces=0,t0=0,pal=1;
    const avance=t=>{temps[pal]=(temps[pal]||0)+Math.max(0,Math.min(T,t)-t0);t0=Math.min(T,t);};
    for(const e of ev){
      if(e[0]>T+1e-6)break;
      if(e[1]==='piece'){avance(e[0]);pieces+=e[2];pal=M.palierDe(pieces);}
      else if(e[1]==='seconde_chance'){avance(e[0]);pieces=depart2;pal=M.palierDe(pieces);}
      else if(e[1]==='mort'){avance(e[0]);morts[pal]=(morts[pal]||0)+1;}
    }
    avance(T);
  }
  const tranches=TR.map(([a,b])=>{let s=0,d=0;for(let k=a;k<=b;k++){s+=temps[k]||0;d+=morts[k]||0;}
    const min=s/60;return {tranche:a===b?String(a):a+'-'+b,haut:b,minutes:r1(min),morts:d,parMin:min>0?r2(d/min):null,peu:min<MIN_MINUTES};});
  /* le niveau tenu : le haut de la derniere tranche, en partant du bas, a SEUIL ou moins ; on s'arrete au premier depassement ou a la premiere
     tranche trop courte pour dire quelque chose */
  let tenu=0;for(const t of tranches){if(t.parMin==null||t.peu||t.parMin>SEUIL)break;tenu=t.haut;}
  return {tranches,tenu};
}
/* ----- l'epreuve a palier impose : les paliers passes, et le plus haut tenu en partant du plus bas JOUE ----- */
function epreuve(E){
  if(!E)return null;
  const j=lire(E.fichier);let P=[];
  if(E.type==='resultats')for(const k of Object.keys(j.bras)){const m=/^impose-(\d+)$/.exec(k);if(!m||!j.bras[k].tenue)continue;
    const t=j.bras[k].tenue;P.push({palier:+m[1],parMin:t.mortsParMinute.parMin,epreuves:t.courses});}
  else for(const p of j.paliers){const c=p[E.cle];P.push({palier:p.palier,parMin:c.parMin,epreuves:c.tenues});}
  P.sort((a,b)=>a.palier-b.palier);
  let tenu=null;for(const p of P){if(p.parMin==null||p.parMin>SEUIL)break;tenu=p.palier;}
  const suivant=P.find(p=>p.palier>(tenu||0));
  return {source:E.fichier.split(path.sep).join('/'),paliers:P,tenu:tenu,plusBasJoue:P.length?P[0].palier:null,premierRate:suivant?{palier:suivant.palier,parMin:suivant.parMin}:null};
}
/* ----- le juge ----- */
function juge(B){
  if(!B.juge||!fs.existsSync(path.join(RACINE,B.juge.fichier)))return null;
  const j=lire(B.juge.fichier),out={source:B.juge.fichier.split(path.sep).join('/'),tirages:j.tirages};
  for(const T of ['60','120']){const b=j.T[T].Sacha.lots[B.juge.lot];if(!b)return null;
    out['T'+T]={auc:b.aucEntier,verdict:b.verdict,delta:b.B1&&b.B1.delta,leo:(j.T[T].Sacha.lots['(temoin positif) Leo']||{}).verdict||null};}
  if(B.b2&&fs.existsSync(path.join(RACINE,B.b2))){const k=lire(B.b2);out.contreTemoin={};
    for(const T of ['60','120']){const x=k.T[T].B2;if(x&&x.V===B.juge.lot)out.contreTemoin['T'+T]={auc:x.auc,seVoit:x.seVoit,sens:x.sens};}}
  return out;
}
/* ----- le record sur 20 courses tirees au hasard parmi n : la loi exacte du maximum (P(max <= v) = C(k,20) / C(n,20), k = courses a v ou moins) ----- */
function recordSur20(pal){
  const n=pal.length,K=20;if(n<K)return null;
  const lc=(a,b)=>{if(b>a)return -Infinity;let s=0;for(let i=0;i<b;i++)s+=Math.log(a-i)-Math.log(i+1);return s;};
  const tot=lc(n,K),vals=[...new Set(pal)].sort((a,b)=>a-b);
  const cum=vals.map(v=>({v,p:Math.exp(lc(pal.filter(x=>x<=v).length,K)-tot)}));
  const q=p=>cum.find(c=>c.p>=p-1e-12).v;
  return {q05:q(.05),mediane:q(.5),q95:q(.95)};
}
function resumer(parties,ms,extra){
  const min=ms.reduce((s,m)=>s+m.duree_s,0)/60,som=k=>ms.reduce((s,m)=>s+(m[k]||0),0),pal=ms.map(m=>m.palier);
  const fins={};for(const m of ms)fins[m.cause]=(fins[m.cause]||0)+1;
  const H=[],vols=[];for(const c of parties)for(const v of V.volsDe(c)){vols.push(v);if(v.tPose!=null&&v.hMax!=null)H.push(v.hMax);}
  const figs=vols.reduce((s,v)=>s+((v.figs&&v.figs.length)?1:0),0);
  const R={parties:ms.length,minutes:r1(min),
    palier:{mediane:quant(pal,.5),q1:quant(pal,.25),q3:quant(pal,.75),moyenne:r2(pal.reduce((a,b)=>a+b,0)/pal.length),min:Math.min(...pal),max:Math.max(...pal),tous:pal},
    survie_mediane_s:r1(quant(ms.map(m=>m.duree_s),.5)),
    par_minute:{figures_en_l_air:r2(som('figures_lancees')/min),raccourcis:r2(som('raccourcis')/min),bumps:r2(som('bumps')/min),vols:r2(som('vols')/min)},
    air_pct:r1(100*som('air_s')/(min*60)),hauteur_vol_pose_mediane_m:H.length?Math.round(quant(H,.5)):null,vols_avec_figure_pct:vols.length?r1(100*figs/vols.length):null,
    finies_avant_30s:ms.filter(m=>m.duree_s<30).length,finies_avant_66s:ms.filter(m=>m.duree_s<66).length,
    fins:Object.entries(fins).sort((a,b)=>b[1]-a[1]).map(e=>e[0]+' '+e[1]).join(', ')};
  R.vie=vieParPalier(parties);
  return Object.assign(R,extra||{});
}
const sortie={format:'echelle-1',date:'2026-11-30',graines:'6000000 + 37 x i, i = 0 a 47, courses naturelles jusqu\'a 900 s',
  seuil:{mortsParMinute:SEUIL,dit:'le rythme de Sacha jusqu\'au palier 12 ; choisi par la session, pas fixe par Sacha'},tranches:TR.map(t=>t[0]===t[1]?String(t[0]):t[0]+'-'+t[1]),
  barreaux:[],joueurs:{}};
for(const B of BARREAUX){
  const parties=[],ms=[],parGraine={};let chances=0;
  for(const g of graines){const f=path.join(RACINE,B.dossier,g+'.json.gz');if(!fs.existsSync(f))continue;
    const d=JSON.parse(zlib.gunzipSync(fs.readFileSync(f)).toString('utf8')),m=M.mesures(d.partie);
    m.palier=d.resultat.palier;   /* le palier de la course est celui du resultat (le sommet des pieces) */
    if(d.resultat.chancePrise)chances++;
    parties.push(d.partie);ms.push(m);parGraine[g]=m.palier;}
  if(!ms.length){console.log(B.nom+' : aucune course (pas encore jouee)');continue;}
  if(ms.length!==48)console.log('⚠ '+B.nom+' : '+ms.length+' courses sur 48');
  const lot=(a,b)=>{const p=graines.slice(a,b).map(g=>parGraine[g]).filter(x=>x!=null);return p.length===b-a?Math.max(...p):null;};
  const R=resumer(parties,ms,{secondes_chances:chances});
  R.record={sur48:R.palier.max,lots:{'i 0-19':lot(0,20),'i 20-39':lot(20,40),'i 40-47':lot(40,48)},sur20auHasard:recordSur20(R.palier.tous),
    coursesAuRecordDesLots:R.palier.tous.filter(x=>x>=Math.min(lot(0,20),lot(20,40))).length};
  R.epreuve=epreuve(B.epreuve);R.juge=juge(B);
  sortie.barreaux.push(Object.assign({nom:B.nom,dit:B.dit,delais_de_la_main:B.delais,main_aux_delais_humains:B.humaine,pilote:B.pilote.split(path.sep).join('/')},R));}
/* les joueurs de l'etalon, mesures par le meme code */
{const E=path.join(RACINE,'ml','bot','etalon');
  const QUI={sacha:['cashcar-parties-2026-11-23-1950.json','cashcar-parties-2026-11-23-2020.json','cashcar-parties-2026-11-24-1213.json','cashcar-parties-2026-11-28-1715.json','cashcar-parties-2026-11-28-1731.json'],
    leo:['cashcar-parties-2026-11-24-11-05.json']};   /* la meme liste que ml/bot/etalon.js (JOUEURS) */
  for(const q of Object.keys(QUI)){const lus=QUI[q].map(n=>({nom:n,j:JSON.parse(fs.readFileSync(path.join(E,n),'utf8'))}));
    const P=M.partiesJoueurs(lus).parties,ms=P.map(c=>M.mesures(c));
    sortie.joueurs[q]=resumer(P,ms,{secondes_chances:ms.reduce((s,m)=>s+(m.chances||0),0)});sortie.joueurs[q].record={sur48:sortie.joueurs[q].palier.max};}}
/* ce que l'echelle couvre : le plus haut niveau tenu par une main aux delais humains */
const humains=sortie.barreaux.filter(b=>b.main_aux_delais_humains),tenuHumain=Math.max(0,...humains.map(b=>b.vie.tenu));
const tenuTout=Math.max(0,...sortie.barreaux.map(b=>b.vie.tenu));
sortie.couverture={mainHumaine:{tenuJusqua:tenuHumain,par:humains.filter(b=>b.vie.tenu===tenuHumain).map(b=>b.nom)},toutesMains:{tenuJusqua:tenuTout}};
fs.writeFileSync(path.join(RACINE,'ml','ecurie','echelle.json'),JSON.stringify(sortie,null,1)+'\n');

/* ----- le document ----- */
const L=[],S=sortie.joueurs.sacha,Le=sortie.joueurs.leo;
const med=R=>fr(R.palier.mediane)+' ('+fr(R.palier.q1)+' – '+fr(R.palier.q3)+')';
L.push('# L\'échelle des bots, version 1 (30/11/2026 au soir)','');
L.push('Fabriquée par `node ml/ecurie/echelle.js`, sans jouer : '+sortie.barreaux.length+' pilotes, les mêmes 48 courses pour tous. Les chiffres sont dans `ml/ecurie/echelle.json`.');
L.push('Elle remplace la version 0 du 30/11 à 14 h, dont le contrôle du soir a dit : « les niveaux affichés sont flatteurs ».','');
L.push('## En trois lignes','');
L.push('1. **Avec une main aux délais humains, il existe des bots qui tiennent les paliers 1 à '+tenuHumain+'. Rien de '+(tenuHumain+1)+' à 30.**');
L.push('2. Avec une main plus rapide qu\'un joueur (que la règle « pas de réflexes surhumains » écarte), on tient jusqu\'au palier '+tenuTout+'. Rien ne tient le palier 30 : l\'expert y vit 36 secondes.');
L.push('3. **Aucun barreau n\'a de preuve qu\'il a l\'air humain** : le juge les reconnaît tous, ils volent à '+Math.min(...sortie.barreaux.map(b=>b.hauteur_vol_pose_mediane_m))+' à '+Math.max(...sortie.barreaux.map(b=>b.hauteur_vol_pose_mediane_m))+' m de haut (Sacha '+S.hauteur_vol_pose_mediane_m+' m) et font '+fr(r1(S.par_minute.figures_en_l_air/Math.max(...sortie.barreaux.map(b=>b.par_minute.figures_en_l_air))))+' à '+fr(r1(S.par_minute.figures_en_l_air/Math.min(...sortie.barreaux.map(b=>b.par_minute.figures_en_l_air))))+' fois moins de figures en l\'air que lui.','');
L.push('## 1. Les niveaux : deux définitions, côte à côte','');
L.push('- **Tient le palier** : la phrase de Sacha du 28/11, « ils ne meurt pas ou presque pas a un niveau de palier moteur donner ». Mesure : les morts par minute pendant');
L.push('  que la voiture est à ce palier. Barre : '+fr(SEUIL)+' mort par minute au plus, le rythme de Sacha jusqu\'au palier 12. **Cette barre est un choix de la session, pas de Sacha.**');
L.push('- **Record** : le meilleur palier atteint (le plan du 24/11). Il vaut environ deux fois le palier tenu, et il bouge de 4 à 5 niveaux selon les 20 parties tirées.','');
L.push('| barreau | ce que c\'est | délais de la main (réglés, pas mesurés) | **tient le palier** (48 courses) | à l\'épreuve à palier imposé | record sur 48 | record sur 20 parties (9 tirages sur 10) | palier médian (quarts) |');
L.push('|---|---|---|---|---|---|---|---|');
const ep=e=>!e?'jamais passée':(e.tenu==null?'aucun (dès le palier '+e.plusBasJoue+')':'**'+e.tenu+'**'+(e.plusBasJoue>1&&e.tenu===e.plusBasJoue?' (pas mesuré plus bas)':''))+(e.premierRate?' ; '+fr(e.premierRate.parMin)+' au palier '+e.premierRate.palier:'');
const tenu=b=>b.vie.tenu?'**'+b.vie.tenu+'**':'**aucun**';
for(const b of sortie.barreaux)L.push('| '+['`'+b.nom+'`',b.dit,b.delais_de_la_main,tenu(b),ep(b.epreuve),b.record.sur48,b.record.sur20auHasard.q05+' à '+b.record.sur20auHasard.q95,med(b)].join(' | ')+' |');
L.push('| '+['**Sacha**','ses '+S.parties+' parties au clavier','une vraie main','**'+S.vie.tenu+'**','—','28','—',med(S)].join(' | ')+' |');
L.push('| '+['**Léo**','ses '+Le.parties+' parties au doigt','une vraie main',Le.vie.tenu?String(Le.vie.tenu):'trop peu de parties','—',Le.record.sur48,'—',med(Le)].join(' | ')+' |');
L.push('','## 2. Les morts par minute, palier par palier','');
L.push('En gras : '+fr(SEUIL)+' ou moins. Entre crochets : morts / minutes de jeu à ces paliers. « peu » : moins de '+MIN_MINUTES+' minutes de jeu, le chiffre ne dit rien.','');
L.push('| | '+sortie.tranches.map(t=>'paliers '+t).join(' | ')+' |');L.push('|---|'+sortie.tranches.map(()=>'---').join('|')+'|');
const cellule=t=>t.parMin==null?'':(t.peu?fr(t.parMin)+' (peu)':(t.parMin<=SEUIL?'**'+fr(t.parMin)+'**':fr(t.parMin)))+' ['+t.morts+'/'+fr(t.minutes)+']';
for(const b of sortie.barreaux)L.push('| `'+b.nom+'` | '+b.vie.tranches.map(cellule).join(' | ')+' |');
L.push('| **Sacha** | '+S.vie.tranches.map(cellule).join(' | ')+' |');
L.push('| **Léo** | '+Le.vie.tranches.map(cellule).join(' | ')+' |');
L.push('','Limite : chaque case tient à quelques morts ; elle est connue à un facteur 1,5 à 2. L\'épreuve à palier imposé est plus sévère aux paliers 5 à 9.');
L.push('','## 3. A-t-il l\'air humain ?','');
L.push('Le juge dit si le pilote se sépare de **Sacha** mieux que Sacha de lui-même un autre jour (0,50 = il ne voit rien, 1 = il ne se trompe jamais).');
L.push('Il ne sait pas dire « humain » : Léo, un vrai joueur, y est « trahi » lui aussi. Il reste la seule mesure du dépôt.','');
L.push('| | le juge contre Sacha (60 s / 120 s) | verdict (60 s / 120 s) | face au témoin | hauteur d\'un vol posé | figures en l\'air / min | raccourcis / min | vols / min | en l\'air | bumps / min | finies avant 30 s | secondes chances | fins |');
L.push('|---|---|---|---|---|---|---|---|---|---|---|---|---|');
const jg=j=>!j?['jamais jugé','—','—']:[fr(j.T60.auc)+' / '+fr(j.T120.auc)+(j.tirages===1?' (1 tirage)':''),j.T60.verdict+' / '+j.T120.verdict,
  j.contreTemoin&&j.contreTemoin.T120?(j.contreTemoin.T120.seVoit||j.contreTemoin.T60.seVoit?'se voit'+(/eloigne/.test(j.contreTemoin.T120.sens)?', s\'éloigne de Sacha':''):'ne se voit pas'):'—'];
const lg=(n,R,j)=>'| '+[n].concat(j,[R.hauteur_vol_pose_mediane_m+' m',fr(R.par_minute.figures_en_l_air),fr(R.par_minute.raccourcis),fr(R.par_minute.vols),fr(R.air_pct)+' %',fr(R.par_minute.bumps),
  R.finies_avant_30s+' sur '+R.parties,R.secondes_chances+' sur '+R.parties,R.fins]).join(' | ')+' |';
for(const b of sortie.barreaux)L.push(lg('`'+b.nom+'`',b,jg(b.juge)));
L.push(lg('**Sacha**',S,['—','—','—']));
L.push(lg('**Léo**',Le,['0,98 / 0,95','trahi / trahi','—']));
L.push('','## 4. Ce que cette échelle ne dit pas','');
L.push('- **La frénésie** : ni les parties des bots ni celles des joueurs ne l\'enregistrent.');
L.push('- **Un débutant** : aucune partie de débutant n\'existe ; on ne sait pas comment il meurt.');
L.push('- **Les niveaux '+(tenuHumain+1)+' à 30 avec une main humaine** : aucun pilote. C\'est le travail en cours.');
L.push('- **Le juge** de `champion-ryzen`, `sans-coups`, `reaction-50` et `reaction-0` n\'a qu\'un tirage par partage : à refaire à 200 avant de s\'y fier.');
fs.writeFileSync(path.join(RACINE,'ml','ecurie','ECHELLE.md'),L.join('\n')+'\n');
for(const l of L)console.log(l.slice(0,400));
