#!/usr/bin/env node
/* ===== L'ESSAI « BRAQUER D'APRES LA ROUTE QUI VIENT » (1/12/2026, session principale) — le pari est dans prediction.md =====
   Fabrique des pilotes = le texte du pilote d'elite (handicap-essai/pilotes/machine.js) + la retouche « approche d'un virage serre » de
   ml/ecurie/expert/config-mine.json, a laquelle s'ajoute ICI le volant anticipe (REGLE_VOLANT), avec les reglages de chaque variante ; puis les joue
   a l'epreuve « palier 30, grotte tenue » (./epreuve-trace.js = la copie de expert/epreuve-carte.js), TROIS a la fois, et compte.
   Rien n'est modifie ailleurs. Une epreuve deja jouee (fichier present) n'est pas rejouee.
   usage (depuis la racine du depot) :
     node ml/ecurie/etude/trajectoire-dans-le-s/essai.js fabriquer
     node ml/ecurie/etude/trajectoire-dans-le-s/essai.js jouer --variantes a,b --de 0 --n 8 [--trace 1]
     node ml/ecurie/etude/trajectoire-dans-le-s/essai.js compter [--contre champion] */
'use strict';
const fs=require('fs'),path=require('path'),cp=require('child_process');
const ICI=__dirname,RACINE=path.resolve(ICI,'..','..','..','..');
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:d;},CMD=A[0]||'compter';
const MACHINE=path.join(RACINE,'ml','ecurie','etude','echelle-de-bots','handicap-essai','pilotes','machine.js');
const CFG=JSON.parse(fs.readFileSync(path.join(RACINE,'ml','ecurie','expert','config-mine.json'),'utf8'));
/* LE VOLANT ANTICIPE : insere dans la retouche juste avant le calcul du frein. A9(q) = l'angle de la route a q metres devant (v.route, en ligne
   droite entre ses points) ; k9 = la courbure moyenne autour de la distance parcourue en volantAvance secondes ; le volant = la loi de la main
   (doigts.js, traduire) avec cette courbure a la place du lacet de la route sous les roues, et sans l'avance de cap du pilote. */
const REGLE_VOLANT=
"      if({{volantAvance}}>0&&typeof o9.ligne==='number'){\n"+
"        const A9=q=>{let d0=0,a0=0;for(const p of (Array.isArray(v.route)?v.route:[])){if(!p)continue;if(q<=p.d)return a0+(p.virage-a0)*(q-d0)/Math.max(1,p.d-d0);d0=p.d;a0=p.virage;}return a0;};\n"+
"        const D9=v.vitesse*{{volantAvance}},h9=Math.max(15,v.vitesse*.05),b9=Math.max(0,D9-h9),k9=(A9(D9+h9)-A9(b9))/(D9+h9-b9);\n"+
"        let c8=cl((m.ligne+e9-v.lat)/(.9*vit),-R.capLigne,R.capLigne);if(v.lat>max)c8=Math.min(c8,-.05);else if(v.lat<-max)c8=Math.max(c8,.05);\n"+
"        o9.volant=cl((.93*k9*v.vitesse+(c8-(+v.cap||0))*3)/lmax,-1,1);delete o9.ligne;\n"+
"      }\n";
/* LA DISCIPLINE DE VITESSE (second pari, prediction-2.md) : sur les maps a decor, vitMax = le plafond de vitesse en parts de la croisiere du palier
   (2,75 x v.palier.vmax, la formule de vPalier du jeu) : au-dessus la nitro est levee, 0,15 plus haut le frein est tenu ; orbeFuite = ne plus viser
   l'orbe de vitesse (ORBE_APRES, dans aRamasser) et decaler la ligne quand elle passe a moins de orbeFuite metres d'un orbe de vitesse proche. */
const DEBUT="  {const g9=v.virage,o9=regarde?{ligne:ligne,nitro:m.nitro,regarder:'sorties'}:{ligne:ligne,nitro:m.nitro};\n";
const REGLE_DISCIPLINE=
"    if(DECOR[v.carte]){\n"+
"      const q9=v.palier&&v.palier.vmax>0?v.vitesse/(2.75*v.palier.vmax):0;\n"+
"      if(q9>{{vitMax}}){o9.nitro=false;if(q9>{{vitMax}}+.15&&Math.abs(+v.volant||0)<.2&&!v.drift)o9.manche=1;}\n"+
"      if({{orbeFuite}}>0&&typeof o9.ligne==='number'&&!lache){const z9=(Array.isArray(v.orbes)?v.orbes:[]).find(o=>o&&o.pouvoir==='vitesse'&&o.d<Math.max(60,v.vitesse*1.2)&&Math.abs(cote(o)-m.ligne)<{{orbeFuite}});\n"+
"        if(z9){const c7=cote(z9),f7=cl(c7+(m.ligne>=c7?1:-1)*{{orbeFuite}},-max,max)-m.ligne;if(f7){const c6=cl((o9.ligne-v.lat+f7)/(.9*vit),-.4,.4);o9.ligne=v.lat+.9*vit*c6;}}}\n"+
"    }\n";
const ORBE_AVANT="  const orbe=O.find(o=>o.d<220&&prend(o.d,cote(o)));",ORBE_APRES="  const orbe=O.find(o=>!({{orbeFuite}}>0&&DECOR[v.carte]&&o.pouvoir==='vitesse')&&o.d<220&&prend(o.d,cote(o)));";
const AVANT="      const trop9=v.vitesse>{{apresK}}*vS2;\n";
const W9_AVANT="const w9=cl(((+v.lacetRoute||0)+(cl((o9.ligne-v.lat)/(.9*vit),-.4,.4)-(+v.cap||0))*3)/lmax,-1,1);";
const W9_APRES="const w9=typeof o9.volant==='number'?o9.volant:cl(((+v.lacetRoute||0)+(cl((o9.ligne-v.lat)/(.9*vit),-.4,.4)-(+v.cap||0))*3)/lmax,-1,1);";
function retouche(){
  const R=CFG.retouches[0];let t=R.remplace;
  /* depuis le 1/12 a 13 h 30, config-mine.json porte la retouche composee (et corrigee apres relecture) : on la rend telle quelle. Les pilotes de
     pilotes/ deja joues ne sont pas refabriques ; ceux qu'on fabriquerait aujourd'hui porteraient les regles corrigees. */
  if(t.indexOf('{{volantAvance}}')>=0)return {cherche:R.cherche,remplace:t};
  for(const [a,b] of [[DEBUT,DEBUT+REGLE_DISCIPLINE],[AVANT,REGLE_VOLANT+AVANT],[W9_AVANT,W9_APRES]]){if(t.split(a).length!==2)throw new Error('la retouche de config-mine.json a change : « '+a.slice(0,50)+' » introuvable');t=t.replace(a,()=>b);}
  return {cherche:R.cherche,remplace:t};
}
const DEPART={};for(const g of CFG.genesExpert)DEPART[g.cle]=g.depart;DEPART.volantAvance=0;DEPART.vitMax=9;DEPART.orbeFuite=0;
const CHAMPION={ligneAvant:-8,ligneDans:-8};   /* le champion de la pepiniere au 1/12 a 11 h : « frein 0,6 exterieur tenu » */
const VARIANTES={
  'champion':   {x:CHAMPION},
  'sans-avance':{x:CHAMPION,genes:[["avanceCap:0.25,capAvance:0.25","avanceCap:0,capAvance:0"]]},
  'anticipe-12':{x:Object.assign({},CHAMPION,{volantAvance:.12})},
  'anticipe-20':{x:Object.assign({},CHAMPION,{volantAvance:.2})},
  'sans-orbe':    {x:Object.assign({},CHAMPION,{orbeFuite:7})},
  'plafond-13':   {x:Object.assign({},CHAMPION,{vitMax:1.3})},
  'discipline-13':{x:Object.assign({},CHAMPION,{orbeFuite:7,vitMax:1.3})},
  'discipline-11':{x:Object.assign({},CHAMPION,{orbeFuite:7,vitMax:1.1})},
  /* troisieme pari (prediction-3.md) : le texte du champion, inchange, avec une main de robot (--robot D,A de epreuve-trace.js) */
  'robot-3':{x:CHAMPION,pilote:'champion',robot:'3,2'},
  'robot-1':{x:CHAMPION,pilote:'champion',robot:'1,1'}};
function fabriquer(){
  const base=fs.readFileSync(MACHINE,'utf8'),R=retouche();
  if(base.split(R.cherche).length!==2)throw new Error('la ligne de fin de conduite au sol n\'est pas presente une fois dans machine.js');
  fs.mkdirSync(path.join(ICI,'pilotes'),{recursive:true});
  for(const n of Object.keys(VARIANTES)){const V=VARIANTES[n],X=Object.assign({},DEPART,V.x);if(V.pilote)continue;   /* une variante de main : le texte d'un autre pilote */
    const neuf=R.remplace.replace(/\{\{(\w+)\}\}/g,(m,c)=>{if(!(c in X))throw new Error('reglage inconnu '+c);return String(X[c]);});
    let t=base.replace(R.cherche,()=>neuf);
    if(t.split(ORBE_AVANT).length!==2)throw new Error('aRamasser a change : la ligne de l\'orbe est introuvable');
    t=t.replace(ORBE_AVANT,()=>ORBE_APRES.replace(/\{\{(\w+)\}\}/g,(m,c)=>String(X[c])));
    for(const [a,b] of V.genes||[]){if(t.split(a).length!==2)throw new Error(n+' : « '+a+' » introuvable une fois');t=t.replace(a,b);}
    new Function(t.replace(/^#!.*\n/,''));
    const f9=path.join(ICI,'pilotes',n+'.js');if(fs.existsSync(f9)){console.log(n+' : deja fabrique (garde tel quel)');continue;}
    fs.writeFileSync(f9,t);console.log(n+' : '+JSON.stringify(V.x)+(V.genes?' + genes '+JSON.stringify(V.genes.map(g=>g[1])):'')+' ; '+t.length+' caracteres');}
}
const graine=i=>7000000+43*i,dossier=n=>path.join(ICI,'sorties',n);
function lire(n,g){try{return JSON.parse(fs.readFileSync(path.join(dossier(n),g+'.json'),'utf8'));}catch(e){return null;}}
/* ce qu'une epreuve dit : le temps au palier depuis l'entree sur la grotte (300 s au plus apres l'horloge), la mort, la premiere mine */
function bilan(j){if(!j||!j.imposition||!j.entree)return null;
  const H=j.horloge,montee=(H?H.t:j.tFin)-j.entree.t,brut=H?j.tFin-H.t:0,expo=Math.max(0,montee)+Math.min(300,Math.max(0,brut));
  const routes=(j.routes||[]).filter(r=>r.t>=j.entree.t).length,s=j.mort&&j.mort.etat?j.mort.etat.s:null;
  const J9=(j.journal||[]).filter(x=>H&&x.t>=H.t&&x.mode==='drive'&&typeof x.vSol==='number');
  return {valide:!!j.valide,expo:expo,mort:j.morte&&!(H&&brut>300)?1:0,passe:!j.morte||routes>=2||(s!=null&&s>3000),s:s,cause:j.cause,routes:routes,
    vMoy:J9.length?J9.reduce((a,x)=>a+x.vSol,0)/J9.length:null};}
function pMoins(dA,tA,dB,tB){const D=dA+dB;if(D===0||!(tA>0)||!(tB>0))return 1;const q=tA/(tA+tB);let p=0,lc=0;
  for(let x=0;x<=dA;x++){if(x>0)lc+=Math.log(D-x+1)-Math.log(x);p+=Math.exp(lc+x*Math.log(q)+(D-x)*Math.log(1-q));}return Math.min(1,p);}
function somme(n,a,b){const L=[];for(let i=a;i<b;i++){const x=bilan(lire(n,graine(i)));if(x&&x.valide)L.push(Object.assign({i:i},x));}
  const d=L.reduce((s,x)=>s+x.mort,0),t=L.reduce((s,x)=>s+x.expo,0)/60,V=L.filter(x=>x.vMoy!=null);
  return {L,n:L.length,morts:d,min:t,parMin:t>0?d/t:null,passe:L.filter(x=>x.passe).length,vMoy:V.length?V.reduce((s,x)=>s+x.vMoy,0)/V.length:null};}
function compter(noms,contre){
  const f=x=>x==null?'?':x.toFixed(2).replace('.',',');
  for(const n of noms){const T=somme(n,0,16);if(!T.n){console.log(n+' : rien de joue');continue;}
    const A1=somme(n,0,8),A2=somme(n,8,16);
    let ligne=n.padEnd(12)+' '+T.n+' epreuves ; '+T.morts+' morts en '+f(T.min)+' min = '+f(T.parMin)+' mort/min (vie '+(T.morts?Math.round(T.min*60/T.morts):'?')+' s) ; i 0-7 : '+f(A1.parMin)+' ; i 8-15 : '+f(A2.parMin)+
      ' ; 1res mines passees '+T.passe+' sur '+T.n+' ; vitesse '+(T.vMoy?Math.round(T.vMoy):'?')+' m/s';
    if(contre&&n!==contre){const pairs=T.L.filter(x=>lire(contre,graine(x.i))),C=somme(contre,0,16),CL=C.L.filter(x=>T.L.some(y=>y.i===x.i));
      const dC=CL.reduce((s,x)=>s+x.mort,0),tC=CL.reduce((s,x)=>s+x.expo,0)/60,TL=T.L.filter(x=>CL.some(y=>y.i===x.i)),dT=TL.reduce((s,x)=>s+x.mort,0),tT=TL.reduce((s,x)=>s+x.expo,0)/60;
      if(tC>0&&tT>0)ligne+='\n             contre '+contre+' sur les '+TL.length+' memes graines : '+f(dT/tT)+' contre '+f(dC/tC)+' mort/min, rapport '+f((dT/tT)/(dC/tC))+' ; p (moins de morts) = '+pMoins(dT,tT,dC,tC).toFixed(4)+' ; p (plus de morts) = '+pMoins(dC,tC,dT,tT).toFixed(4);}
    console.log(ligne);
    console.log('             '+T.L.map(x=>x.i+':'+Math.round(x.expo)+'s'+(x.mort?'@'+x.s+(x.routes>1?'(r'+x.routes+')':''):'(vie)')).join(' '));}
}
/* retouche : rend en JSON les deux retouches composees (avec leurs {{reglages}}), pour ml/ecurie/expert/config*.json */
if(CMD==='retouche'){process.stdout.write(JSON.stringify({virage:retouche(),orbe:{cherche:ORBE_AVANT,remplace:ORBE_APRES}}));}
else if(CMD==='fabriquer')fabriquer();
else if(CMD==='compter')compter(Object.keys(VARIANTES),opt('contre','champion'));
else if(CMD==='jouer'){
  const noms=opt('variantes','').split(',').filter(Boolean),DE=+opt('de',0),NB=+opt('n',8),TR=!!opt('trace',null);
  const fichierDe=n=>path.join(ICI,'pilotes',((VARIANTES[n]||{}).pilote||n)+'.js');
  for(const n of noms)if(!fs.existsSync(fichierDe(n)))throw new Error('pilote absent : '+n+' (node essai.js fabriquer)');
  const file=[];for(let i=DE;i<DE+NB;i++)for(const n of noms)if(!lire(n,graine(i)))file.push({n,g:graine(i)});
  console.log(new Date().toISOString()+' '+file.length+' epreuve(s) a jouer, 3 a la fois');
  let en=0;
  const suivant=()=>{
    while(en<3&&file.length){const t=file.shift();en++;fs.mkdirSync(dossier(t.n),{recursive:true});
      const err=fs.openSync(path.join(dossier(t.n),'err-'+t.g+'.txt'),'w');
      const args=[path.join(ICI,'epreuve-trace.js'),'--graine',String(t.g),'--palier','30','--carte','grotte','--pilote',fichierDe(t.n),'--tmax','360','--apres','300','--sortie',path.join(dossier(t.n),t.g+'.json')];
      if((VARIANTES[t.n]||{}).robot)args.push('--robot',VARIANTES[t.n].robot);
      if(TR)args.push('--trace',path.join(ICI,'traces',t.n+'-'+t.g+'.json'));
      const p=cp.spawn(process.execPath,args,{cwd:RACINE,stdio:['ignore','ignore',err]});
      p.on('exit',code=>{fs.closeSync(err);en--;const b=bilan(lire(t.n,t.g));
        console.log(new Date().toISOString()+' '+t.n+'@'+t.g+' : '+(b?Math.round(b.expo)+' s au palier, '+(b.mort?b.cause+' a s='+b.s+' (route '+b.routes+')':'en vie')+(b.valide?'':' [NON VALIDE]'):(lire(t.n,t.g)?'morte avant la grotte (transition), non comptee':'ECHEC code '+code)));suivant();});}
    if(!en&&!file.length){console.log(new Date().toISOString()+' fini');compter(noms,'champion');}};
  suivant();
}else{console.log('commande inconnue : fabriquer, jouer ou compter');process.exit(2);}
