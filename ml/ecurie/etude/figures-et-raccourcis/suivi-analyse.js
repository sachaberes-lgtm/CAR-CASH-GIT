#!/usr/bin/env node
/* ===== LES VOLS VOULUS : CE QUE LE BOT ANNONCE ET CE QUI ARRIVE (30/11/2026, session principale) =====
   Lit les courses des pilotes suivis (fabriquer-suivi.js) : parties/suivi-<nom>/<graine>.json.gz. Pour chaque engagement note par le cerveau
   (V|R = raccourci, V|E = sortie de la regle « ennui » ou « flow »), retrouve la premiere decision en vol qui le suit (D|t|1|t0), puis le vol de
   la partie (ml/bot/voltige.js) qui decolle a cet instant : sa duree vraie, son gain vrai, pose ou mort.
   CONTROLE : un pilote suivi doit rendre la meme course que son original (empreintes du jeu et des touches) ; les courses differentes sont
   comptees et ecartees.
   usage (racine du depot) : node ml/ecurie/etude/figures-et-raccourcis/suivi-analyse.js [temoin ennui flow]   (ecrit sorties/suivi.txt, suivi.json) */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const RACINE=path.resolve(__dirname,'..','..','..','..');
const {volsDe}=require(path.join(RACINE,'ml','bot','voltige.js'));
const ORIG={temoin:path.join(RACINE,'ml','ecurie','etude','echelle-de-bots','handicap-essai','parties','temoin'),ennui:path.join(__dirname,'parties','ennui'),flow:path.join(__dirname,'parties','flow')};
const lire=f=>JSON.parse(zlib.gunzipSync(fs.readFileSync(f)).toString('utf8'));
const med=A=>{A=A.filter(x=>x!=null&&x===x).slice().sort((a,b)=>a-b);const n=A.length;return n?(n%2?A[(n-1)/2]:(A[n/2-1]+A[n/2])/2):null;};
const r2=x=>x==null?null:+x.toFixed(2);
/* l'intervalle de Wilson a 95 % d'une part k sur n */
function wilson(k,n){if(!n)return null;const z=1.96,p=k/n,d=1+z*z/n,c=(p+z*z/(2*n))/d,h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;return [Math.max(0,c-h),Math.min(1,c+h)];}
const pc=(k,n)=>{const w=wilson(k,n);return k+' sur '+n+(n?' ('+Math.round(100*k/n)+' %, '+Math.round(100*w[0])+'–'+Math.round(100*w[1])+')':'');};
/* --neuves : les graines 6 001 776 et plus (i = 48 a 95) ; sans : les 48 premieres. Un pilote ne suivi (voltige-3) se lit dans parties/<nom>. */
/* --neuves2 : le troisieme lot, les graines 6 003 552 et plus (i = 96 a 143). */
const ARGS=process.argv.slice(2),LOT=ARGS.indexOf('--neuves2')>=0?2:ARGS.indexOf('--neuves')>=0?1:0,NEUVES=LOT>0,choisis=ARGS.filter(x=>x.indexOf('--')!==0);
const lotDe=x=>{const g=parseInt(x,10);return g<6001776?0:g<6003552?1:2;};
const noms=choisis.length?choisis:['temoin','ennui','flow'],L=[],J={},BASE=(choisis.length||NEUVES)?'suivi-'+noms.join('-')+(LOT===2?'-neuves2':LOT===1?'-neuves':''):'suivi';
for(const nom of noms){let d=path.join(__dirname,'parties','suivi-'+nom);if(!fs.existsSync(d))d=path.join(__dirname,'parties',nom);if(!fs.existsSync(d))continue;
  let courses=0,memes=0,autres=0,minutes=0;const E=[],subis={n:0,morts:0},classes={};
  for(const x of fs.readdirSync(d).filter(x=>x.endsWith('.json.gz')&&lotDe(x)===LOT)){const j=lire(path.join(d,x));courses++;
    const o=ORIG[nom]?path.join(ORIG[nom],x):null;if(o&&fs.existsSync(o)){const r=lire(o).resultat;if(r.empreinte!==j.resultat.empreinte||r.empreinteTouches!==j.resultat.empreinteTouches){autres++;continue;}memes++;}
    minutes+=((j.partie.fin&&j.partie.fin.t)||0)/60;
    const V=volsDe(j.partie),K=Object.keys(j.resultat.declenchements||{}),dec=[],eng=[];
    for(const k of K){const p=k.split('|');
      if(p[0]==='D')dec.push({t:+p[1],voulu:p[2]==='1',t0:p[3]});
      else if(p[0]==='V')eng.push({type:p[1],t0:p[2],attente:+p[3],vol:+p[4],gain:+p[5],facon:p[6],carte:p[7],graine:j.resultat.graine});}
    const volA=t=>{let b=null,bd=.6;for(const v of V){const dd=Math.abs(v.t-t);if(dd<bd){bd=dd;b=v;}}return b;};
    for(const e of eng){const dd=dec.find(q=>q.voulu&&q.t0===e.t0);e.decolle=!!dd;if(dd){const v=volA(dd.t);e.trouve=!!v;
        if(v){e.duree=v.duree;e.gainVrai=v.mort?null:v.gain;e.mort=v.mort||null;e.figs=(v.figs||[]).length;e.hMax=v.hMax;e.origine=v.origine;}}
      E.push(e);}
    for(const q of dec)if(!q.voulu){const v=volA(q.t);if(v){subis.n++;if(v.mort)subis.morts++;}}
    /* TOUS les vols de la partie, ranges une fois chacun : raccourci engage, sortie de la regle, autre vol voulu (le retour de sous la route),
       vol subi, ou vol sans aucune decision en vol (fini avant la premiere decision) */
    const cl=new Map();
    for(const e of eng){const dd=dec.find(q=>q.voulu&&q.t0===e.t0);if(dd){const v=volA(dd.t);if(v)cl.set(v,e.type==='R'?'raccourci engage':'sortie de la regle');}}
    for(const q of dec){const v=volA(q.t);if(v&&!cl.has(v))cl.set(v,q.voulu?'autre vol voulu (retour de sous la route)':'vol subi');}
    for(const v of V){const k=cl.get(v)||'vol sans decision en vol';const c=classes[k]=classes[k]||{n:0,morts:0};c.n++;if(v.mort)c.morts++;}}
  J[nom]={courses:courses,memes:memes,differentes:autres,minutes:r2(minutes),subis:subis,engagements:E};
  L.push('== '+(ORIG[nom]?'suivi-':'')+nom+(NEUVES?' (graines neuves)':'')+' : '+courses+' courses, '+memes+' identiques a l\'original, '+autres+' differentes (ecartees) ; '+minutes.toFixed(1)+' min');
  L.push('   vols SUBIS (premiere decision en vol sans engagement) : morts '+pc(subis.morts,subis.n));
  L.push('   TOUS LES VOLS, ranges une fois chacun : '+Object.keys(classes).sort().map(k=>k+' : morts '+pc(classes[k].morts,classes[k].n)).join(' ; '));J[nom].classes=classes;
  for(const type of ['R','E']){const T=E.filter(e=>e.type===type);if(!T.length)continue;
    const titre=type==='R'?'RACCOURCIS engages':'SORTIES VOULUES de la regle';
    for(const [quoi,F] of [['toutes maps',T]].concat([...new Set(T.map(e=>e.carte))].sort().map(c=>[c,T.filter(e=>e.carte===c)]))){
      const vole=F.filter(e=>e.decolle&&e.trouve),poses=vole.filter(e=>!e.mort),morts=vole.filter(e=>e.mort),causes={};for(const e of morts)causes[e.mort]=(causes[e.mort]||0)+1;
      L.push('   '+titre+' · '+quoi+' : '+F.length+' ('+(F.length/minutes).toFixed(2)+' /min) ; abandonnes avant le decollage '+F.filter(e=>!e.decolle).length+' ; voles '+vole.length+(F.filter(e=>e.decolle&&!e.trouve).length?' ; vol introuvable '+F.filter(e=>e.decolle&&!e.trouve).length:''));
      if(!vole.length)continue;
      L.push('      morts '+pc(morts.length,vole.length)+' '+JSON.stringify(causes)+' ; poses '+poses.length);
      L.push('      duree annoncee mediane '+r2(med(vole.map(e=>e.vol)))+' s ; duree vraie mediane '+r2(med(vole.map(e=>e.duree)))+' s (poses : '+r2(med(poses.map(e=>e.duree)))+' s ; morts : '+r2(med(morts.map(e=>e.duree)))+' s) ; vols d\'1 s de plus qu\'annonce '+pc(vole.filter(e=>e.duree>e.vol+1).length,vole.length)+' ; d\'1 s de moins '+pc(vole.filter(e=>e.duree<e.vol-1).length,vole.length));
      L.push('      gain annonce median '+r2(med(vole.map(e=>e.gain)))+' m ; gain vrai median des poses '+r2(med(poses.map(e=>e.gainVrai)))+' m ; poses qui gagnent 60 m ou plus '+pc(poses.filter(e=>e.gainVrai>=60).length,poses.length)+' ; figures par vol pose '+r2(poses.length?poses.reduce((a,e)=>a+e.figs,0)/poses.length:null));}}
  L.push('');}
fs.writeFileSync(path.join(__dirname,'sorties',BASE+'.txt'),L.join('\n')+'\n');fs.writeFileSync(path.join(__dirname,'sorties',BASE+'.json'),JSON.stringify(J)+'\n');console.log(L.join('\n'));
