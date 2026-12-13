#!/usr/bin/env node
/* ===== LA RELECTURE DU JUGE CALIBRE (28/11/2026, etude « l'echelle de bots », le relecteur adverse de l'essai du handicap) =====
   Un AUTRE chemin que juge-calibre.js, pour refaire le temoin « Sacha contre lui-meme » sans lui faire confiance :
     · le juge est pris dans le TEXTE de ml/bot/discerner.js (l'original, pas la recopie : fenetres, apprend, auc, juge sont extraits et evalues) ;
       la troncature a T s est faite ICI, en coupant la partie elle-meme (echantillons et evenements de plus de T s apres le premier echantillon),
       pas par le tLim de la recopie : si les deux chemins rendent le meme W, la recopie et sa troncature sont justes ;
     · les seances sont retrouvees SANS seances.json : deux parties du meme joueur (main lue dans la colonne doigt) a plus de 15 min d'ecart
       ouvrent une nouvelle seance, et un nouvel export aussi ;
     · les joueurs sont lus dans ml/bot/etalon ET ml/ecurie/etude/echelle-de-bots/parties-28-11 (les 6 parties de Sacha du 28/11, rangees la
       pendant la vague : ml/bot n'est pas touche).
   Ce qu'il rend (sortie-relecture-juge.txt, sorties/relecture-juge.json) :
     1. les seances, versions, pas d'echantillonnage (mediane des dt), premier echantillon (t, km/h), des joueurs et d'un lot de c0025 ;
     2. a T = 60 et 120 s : W sur TOUS les partages (groupes d'au moins 5 parties, sans couper une seance), le meme juge sur des coupes au hasard,
        la sensibilite de max(W) a une partie (on en retire une, on recalcule) ; puis B1 pour c0025 (les 40 courses du tri) avec la regle de
        prediction.md, et le juge entier ;
     3. les tricheries possibles du juge : un juge a UNE mesure, la version du jeu (seance contre seance a version egale ou non), le pas.
   Aucune course ; rien n'est ecrit hors de ce dossier.
   usage : node ml/ecurie/etude/echelle-de-bots/handicap-essai/relecture-juge.js [--tirages 60] [--T 60,120] */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const ICI=__dirname,RACINE=path.resolve(ICI,'..','..','..','..','..');
const {partiesDe,partiesJoueurs,finVraie}=require(path.join(RACINE,'ml','bot','mesures'));
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
const TIR=+opt('tirages',60),TS=String(opt('T','60,120')).split(',').map(Number),MIN=5,FEN=10;
/* ---------- le juge, extrait du texte de discerner.js ---------- */
const src=fs.readFileSync(path.join(RACINE,'ml','bot','discerner.js'),'utf8');
const a0=src.indexOf('const NOMS=['),a1=src.indexOf('/* ----- les parties ----- */');
if(a0<0||a1<a0)throw new Error('discerner.js : le bloc du juge est introuvable');
const D=new Function('FEN','finVraie',src.slice(a0,a1)+';return {NOMS,fenetres,apprend,auc,juge};')(FEN,finVraie);
/* la troncature, faite ici : la partie coupee a T s apres son premier echantillon */
function couper(c,T){c=finVraie(c);if(T==null)return c;const it=c.cols.indexOf('t'),E=c.ech||[];if(!E.length)return c;const t0=E[0][it];
  return Object.assign({},c,{ech:E.filter(e=>e[it]-t0<=T+1e-9),ev:(c.ev||[]).filter(e=>e[0]-t0<=T+1e-9)});}
const lis=f=>{const b=fs.readFileSync(f);return JSON.parse(/\.gz$/.test(f)?zlib.gunzipSync(b).toString('utf8'):b.toString('utf8'));};
function gen(a9){return ()=>{a9|=0;a9=a9+0x6D2B79F5|0;let t=Math.imul(a9^a9>>>15,1|a9);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const mel=(T,r)=>{const t=T.slice();for(let i=t.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[t[i],t[j]]=[t[j],t[i]];}return t;};
const r3=x=>x==null?null:+x.toFixed(3),med=V=>{const s=V.slice().sort((a,b)=>a-b),n=s.length;return n?(n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2):null;};
const qt=(V,p)=>{const s=V.slice().sort((a,b)=>a-b);return s.length?s[Math.min(s.length-1,Math.floor(p*s.length))]:null;};
const OUT=[],J={date:new Date().toISOString(),tirages:TIR,T:{}};const dire=l=>{OUT.push(l);console.log(l);};
/* ---------- les joueurs ---------- */
/* --sans-28-11 : les 14 parties d'avant seulement (pour retrouver les chiffres de juge-calibre.js du 28/11 a 17:35) ; la sortie va alors dans
   sortie-relecture-juge-14.txt */
const SANS=A.indexOf('--sans-28-11')>=0;
const DOSSIERS=[path.join(RACINE,'ml','bot','etalon')].concat(SANS?[]:[path.join(ICI,'..','parties-28-11')]);
const lus=[];for(const d of DOSSIERS)for(const f of fs.readdirSync(d).filter(f=>/^cashcar-parties-.*\.json$/.test(f)).sort())lus.push({nom:f,j:lis(path.join(d,f))});
const PJ=partiesJoueurs(lus);
/* le premier export ou apparait chaque partie (par son heure de debut) */
const exportDe={};for(const l of lus)for(const c of partiesDe(l.j))if(!exportDe[c.debut])exportDe[c.debut]=l.nom;
const P=PJ.parties.map(c=>{const k=c.cols.indexOf('doigt'),main=k>=0&&c.ech.some(e=>e[k])?'doigt':'clavier';return {c,main,t:Date.parse(c.debut),exp:exportDe[c.debut],ver:c.ver||'?'};}).sort((a,b)=>a.t-b.t);
const joueurDe=m=>m==='doigt'?'Leo':'Sacha';
let s=-1,dern={};for(const p of P){const j=joueurDe(p.main),d=dern[j];
  if(!d||p.t-(d.t+1000*finVraie(d.c).fin.t)>15*60e3||p.exp!==d.exp)p.seance=j+'-'+p.c.debut.slice(0,16);else p.seance=d.seance;p.joueur=j;dern[j]=p;}
/* une seance = un export (le premier ou la partie apparait) et pas plus de 15 min entre la fin d'une partie et le debut de la suivante */
const pas=c=>{const it=c.cols.indexOf('t'),E=c.ech,d=[];for(let i=1;i<E.length;i++)d.push(E[i][it]-E[i-1][it]);return med(d);};
const debut=c=>{const it=c.cols.indexOf('t'),ik=c.cols.indexOf('kmh');return [c.ech[0][it],c.ech[0][ik]];};
dire('LA RELECTURE DU JUGE — '+J.date.slice(0,16).replace('T',' ')+' (temps universel) ; juge extrait de ml/bot/discerner.js, troncature faite ici');
dire('exports lus : '+lus.map(l=>l.nom).join(', ')+' ; partiesJoueurs : '+PJ.parties.length+' parties ('+PJ.doublons+' doublons, '+PJ.recollees+' recollees, '+PJ.ecartees+' ecartees)');
const seances=[...new Set(P.map(p=>p.seance))];
for(const id of seances){const Q=P.filter(p=>p.seance===id);dire('  seance '+id+' : '+Q[0].joueur+', '+Q.length+' parties, version(s) '+[...new Set(Q.map(p=>p.ver))].join(' ')+', export(s) '+[...new Set(Q.map(p=>p.exp))].join(' ')+
  ' ; durees '+Q.map(p=>Math.round(finVraie(p.c).fin.t)).join(' ')+' s ; pas median '+Q.map(p=>pas(p.c).toFixed(4)).join(' ')+' s ; 1er echantillon (t s, km/h) '+Q.map(p=>debut(p.c).map(x=>Math.round(x*10)/10).join('/')).join(' '));}
J.seances=seances.map(id=>({id,parties:P.filter(p=>p.seance===id).length,versions:[...new Set(P.filter(p=>p.seance===id).map(p=>p.ver))]}));
/* ---------- le lot de c0025 : les 40 courses du tri ---------- */
const DT=path.join(ICI,'..','tri','parties-banc');
const BOT=fs.readdirSync(DT).filter(f=>/\.json\.gz$/.test(f)).sort().map(f=>{const j=lis(path.join(DT,f));return {c:j.partie,graine:j.resultat.graine};}).filter(x=>x.c&&x.c.fin&&finVraie(x.c).fin.t>=10);
dire('lot c0025 : '+BOT.length+' courses du tri (choisies : paliers 4 a 8) ; pas median '+r3(med(BOT.map(b=>pas(b.c))))+' s (de '+r3(Math.min(...BOT.map(b=>pas(b.c))))+' a '+r3(Math.max(...BOT.map(b=>pas(b.c))))+') ; joueurs '+r3(med(P.map(p=>pas(p.c))))+
  ' s ; 1er echantillon c0025 (t, km/h) '+BOT.slice(0,5).map(b=>debut(b.c).map(x=>Math.round(x*10)/10).join('/')).join(' ')+' ; version '+[...new Set(BOT.map(b=>b.c.ver||'?'))].join(' '));
/* ---------- les partages ---------- */
function partages(ids,taille){const n=ids.length,O=[];for(let m=1;m<(1<<n)-1;m++){const a=[],b=[];ids.forEach((s,i)=>(m>>i&1?a:b).push(s));
  const na=a.reduce((x,s)=>x+taille(s),0),nb=b.reduce((x,s)=>x+taille(s),0);if(na>=MIN&&nb>=MIN)O.push({m,a,b,na,nb});}return O;}
const t00=Date.now();
/* ---------- --pseudo : LE FAUX BOT QUI EST SACHA (la regle B1 rend-elle « indiscernable » quand le « bot » est Sacha lui-meme ?) ----------
   Pour chaque ensemble de seances de Sacha d'au moins 5 parties pris comme « lot », les AUTRES seances font « Sacha » : on y refait W (partages
   d'au moins 5 de chaque cote) et B1 avec la regle de prediction.md. C'est la calibration des seuils 0,05 et 0,15 que personne n'avait faite. */
if(A.indexOf('--pseudo')>=0){
  const OUTP=[],dp=l=>{OUTP.push(l);console.log(l);};
  dp('LE FAUX BOT QUI EST SACHA — '+new Date().toISOString().slice(0,16).replace('T',' ')+' ; juge de ml/bot/discerner.js ; '+TIR+' tirages par partage');
  for(const T of TS){dp('');dp('===== T = '+T+' s =====');
    const S=P.filter(p=>p.joueur==='Sacha').map(p=>Object.assign({},p,{F:D.fenetres(couper(p.c,T))})).filter(p=>p.F.length);
    const ids=[...new Set(S.map(p=>p.seance))],taille=id=>S.filter(p=>p.seance===id).length,n=ids.length;
    for(let m=1;m<(1<<n)-1;m++){const lot=ids.filter((s,i)=>m>>i&1),reste=ids.filter((s,i)=>!(m>>i&1));
      const L=S.filter(p=>lot.indexOf(p.seance)>=0),R=S.filter(p=>reste.indexOf(p.seance)>=0);if(L.length<5)continue;
      const O=partages(reste,id=>R.filter(p=>p.seance===id).length);if(!O.length)continue;
      for(const o of O)o.w=D.juge(R.map(p=>({y:o.a.indexOf(p.seance)>=0?1:0,F:p.F})));
      const maxW=Math.max(...O.map(o=>o.w)),rb=gen(13),par=[];
      for(const o of O){const A1=R.filter(p=>o.a.indexOf(p.seance)>=0),nb=Math.min(o.nb,L.length),V=[];const nT=L.length>nb?TIR:1;
        for(let k=0;k<nT;k++){const sb=mel(L,rb).slice(0,nb);V.push(D.juge(A1.map(p=>({y:1,F:p.F})).concat(sb.map(b=>({y:0,F:b.F})))));}par.push({v:med(V),w:o.w});}
      const De=par.map(p=>p.v-p.w),sous=par.filter(p=>p.v<=maxW).length,dessus=par.filter(p=>p.v>p.w).length,k=par.length;
      const regle=(med(De)<=.05&&sous>k/2)?'indiscernable':(med(De)>=.15&&dessus===k)?'trahi':'entre les deux';
      dp('  lot = '+lot.map(s=>s.slice(6)).join('+')+' ('+L.length+' p) ; Sacha = '+reste.length+' seances ('+R.length+' p), '+(O.length/2)+' partage(s) ; AUC_w '+O.filter(o=>o.m<((1<<reste.length)-1^o.m)).map(o=>r3(o.w)).join(' ')+
        ' ; AUC_v mediane '+r3(med(par.map(p=>p.v)))+' ; Delta '+r3(med(De))+' ; sous max(W) '+sous+'/'+k+', au-dessus de AUC_w '+dessus+'/'+k+' -> la regle dirait : '+regle);}}
  fs.writeFileSync(path.join(ICI,'sortie-relecture-pseudo.txt'),OUTP.join('\n')+'\n');process.exit(0);}
for(const T of TS){
  const JT=J.T[T]={};dire('');dire('===== T = '+T+' s =====');
  const S=P.filter(p=>p.joueur==='Sacha').map(p=>Object.assign({},p,{F:D.fenetres(couper(p.c,T))})).filter(p=>p.F.length);
  const B=BOT.map(b=>Object.assign({},b,{F:D.fenetres(couper(b.c,T))})).filter(b=>b.F.length);
  const ids=[...new Set(S.map(p=>p.seance))],taille=id=>S.filter(p=>p.seance===id).length;
  const O=partages(ids,taille);
  for(const o of O)o.w=D.juge(S.map(p=>({y:o.a.indexOf(p.seance)>=0?1:0,F:p.F})));
  const W=O.filter(o=>o.m<((1<<ids.length)-1^o.m)).map(o=>o.w);
  const ver=id=>[...new Set(S.filter(p=>p.seance===id).map(p=>p.ver))].join('+');
  dire('Sacha : '+S.length+' parties, seances '+ids.map(taille).join(' + ')+' ; '+W.length+' partages ; W = '+O.filter(o=>o.m<((1<<ids.length)-1^o.m)).map(o=>'['+o.a.map(ver).join(',')+' '+o.na+'p | '+o.nb+'p] '+r3(o.w)).join(' ; '));
  const symMax=Math.max(0,...O.map(o=>{const r=O.find(q=>q.m===((1<<ids.length)-1^o.m));return Math.abs(o.w-r.w);}));
  dire('  W : mediane '+r3(med(W))+', min '+r3(Math.min(...W))+', max '+r3(Math.max(...W))+' ; |AUC(A|B)-AUC(B|A)| au plus '+r3(symMax));
  JT.W=W.map(r3);JT.maxW=r3(Math.max(...W));JT.medW=r3(med(W));
  /* coupes au hasard de meme taille que chaque partage */
  const rnd=gen(7),H=[];const h=Math.floor(S.length/2);for(let k=0;k<200;k++){const idx=new Set(mel(S.map((x,i)=>i),rnd).slice(0,h));H.push(D.juge(S.map((p,i)=>({y:idx.has(i)?1:0,F:p.F}))));}
  dire('  200 coupes au hasard ('+h+' | '+(S.length-h)+', seances melangees) : moyenne '+r3(H.reduce((s,v)=>s+v,0)/H.length)+', q05 '+r3(qt(H,.05))+', q95 '+r3(qt(H,.95))+' ; mediane de W au-dessus de '+Math.round(100*H.filter(v=>v<med(W)).length/H.length)+' % des coupes');
  JT.hasard={moy:r3(H.reduce((s,v)=>s+v,0)/H.length),q05:r3(qt(H,.05)),q95:r3(qt(H,.95))};
  /* stabilite : max(W) et mediane de W quand on retire une partie */
  const sans=[];for(let k=0;k<S.length;k++){const S2=S.filter((x,i)=>i!==k),ids2=[...new Set(S2.map(p=>p.seance))],t2=id=>S2.filter(p=>p.seance===id).length;
    const O2=partages(ids2,t2).filter(o=>o.m<((1<<ids2.length)-1^o.m));if(!O2.length){sans.push(null);continue;}const W2=O2.map(o=>D.juge(S2.map(p=>({y:o.a.indexOf(p.seance)>=0?1:0,F:p.F}))));sans.push([Math.max(...W2),med(W2),O2.length]);}
  const ok=sans.filter(x=>x);
  dire('  stabilite (une partie retiree, '+ok.length+' fois) : max(W) de '+r3(Math.min(...ok.map(x=>x[0])))+' a '+r3(Math.max(...ok.map(x=>x[0])))+' ; mediane de W de '+r3(Math.min(...ok.map(x=>x[1])))+' a '+r3(Math.max(...ok.map(x=>x[1])))+' ; partages restants '+[...new Set(ok.map(x=>x[2]))].join('/'));
  JT.stabilite={maxW:[r3(Math.min(...ok.map(x=>x[0]))),r3(Math.max(...ok.map(x=>x[0])))],medW:[r3(Math.min(...ok.map(x=>x[1]))),r3(Math.max(...ok.map(x=>x[1])))]};
  /* B1 pour c0025, la regle de prediction.md */
  const rb=gen(11),par=[];
  for(const o of O){const A1=S.filter(p=>o.a.indexOf(p.seance)>=0),V=[];for(let k=0;k<TIR;k++){const sb=mel(B,rb).slice(0,o.nb);V.push(D.juge(A1.map(p=>({y:1,F:p.F})).concat(sb.map(b=>({y:0,F:b.F})))));}
    par.push({v:med(V),w:o.w,q05:qt(V,.05),q95:qt(V,.95)});}
  const De=par.map(p=>p.v-p.w),maxW=Math.max(...W),sous=par.filter(p=>p.v<=maxW).length,dessus=par.filter(p=>p.v>p.w).length,n=par.length;
  const verdict=W.length<5?'aucun verdict':(med(De)<=.05&&sous>n/2)?'indiscernable':(med(De)>=.15&&dessus===n)?'trahi':'entre les deux';
  dire('  B1 c0025 ('+n+' partages orientes, '+TIR+' tirages chacun) : AUC_v mediane '+r3(med(par.map(p=>p.v)))+' [de '+r3(Math.min(...par.map(p=>p.v)))+' a '+r3(Math.max(...par.map(p=>p.v)))+'] ; Delta mediane '+r3(med(De))+' [etendue '+r3(Math.min(...De))+' ; '+r3(Math.max(...De))+'] ; AUC_v <= max(W) '+sous+'/'+n+' ; AUC_v > AUC_w '+dessus+'/'+n+' -> '+verdict);
  dire('  largeur des tirages d\'un partage (q05-q95 de AUC_v), mediane '+r3(med(par.map(p=>p.q95-p.q05))));
  JT.B1={orientes:n,aucV:r3(med(par.map(p=>p.v))),delta:r3(med(De)),etendue:[r3(Math.min(...De)),r3(Math.max(...De))],sous,dessus,verdict};
  /* le juge entier, Sacha (toutes) contre c0025, et Leo contre Sacha */
  const L=P.filter(p=>p.joueur==='Leo').map(p=>Object.assign({},p,{F:D.fenetres(couper(p.c,T))})).filter(p=>p.F.length);
  JT.entier={c0025:r3(D.juge(S.map(p=>({y:1,F:p.F})).concat(B.map(b=>({y:0,F:b.F}))))),leo:r3(D.juge(S.map(p=>({y:1,F:p.F})).concat(L.map(b=>({y:0,F:b.F})))))};
  dire('  juge entier : Sacha ('+S.length+') contre c0025 ('+B.length+') '+JT.entier.c0025+' ; Sacha contre Leo ('+L.length+') '+JT.entier.leo);
  /* tricheries : le juge a UNE mesure, Sacha (toutes) contre c0025 ; et seance contre seance par mesure */
  const une=[];for(let j=0;j<D.NOMS.length;j++){const sel=F=>F.map(f=>[f[j]]);une.push([D.NOMS[j],D.juge(S.map(p=>({y:1,F:sel(p.F)})).concat(B.map(b=>({y:0,F:sel(b.F)}))))]);}
  une.sort((a,b)=>Math.abs(b[1]-.5)-Math.abs(a[1]-.5));
  dire('  juge a UNE mesure, Sacha contre c0025 (les 5 plus fortes) : '+une.slice(0,5).map(x=>x[0].split(' (')[0]+' '+r3(x[1])).join(' ; '));
  JT.uneMesure=une.map(x=>[x[0],r3(x[1])]);
  /* la version : partages a version pure contre version pure */
  dire('  la version : '+O.filter(o=>o.m<((1<<ids.length)-1^o.m)).map(o=>({A:[...new Set(o.a.map(ver))].join('+'),B:[...new Set(o.b.map(ver))].join('+'),w:o.w})).map(x=>x.A+' | '+x.B+' '+r3(x.w)).join(' ; '));
}
dire('');dire('calcul : '+Math.round((Date.now()-t00)/1000)+' s');
fs.mkdirSync(path.join(ICI,'sorties'),{recursive:true});fs.writeFileSync(path.join(ICI,'sorties','relecture-juge'+(SANS?'-14':'')+'.json'),JSON.stringify(J,null,1)+'\n');
fs.writeFileSync(path.join(ICI,'sortie-relecture-juge'+(SANS?'-14':'')+'.txt'),OUT.join('\n')+'\n');
