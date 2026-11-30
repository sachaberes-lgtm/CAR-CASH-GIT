#!/usr/bin/env node
/* ===== LE LANCEUR DE L'EPREUVE CORRIGEE (28/11/2026, etude « niveaux-par-palier ») : UNE course a la fois, l'une apres l'autre =====
   usage (depuis la racine du depot) :
     node ml/ecurie/etude/niveaux-par-palier/jouer.js --lot                         LE LOT COMPLET : paliers 1 3 5 7 9 11 13 16 19 22 26 30, 16 graines
                                                                                   chacun (7000000+43i, i = 0..15), graine par graine (i dehors, palier
                                                                                   dedans : un lot coupe reste equilibre entre les paliers)
     node ml/ecurie/etude/niveaux-par-palier/jouer.js --paliers 5,13,30 --de 0 --n 4   un essai : ces paliers, les graines i = de .. de+n-1
     node ml/ecurie/etude/niveaux-par-palier/jouer.js --naturel 10 --graines 4000074,4000370   le temoin naturel (graines du banc)
     [--max K]  : au plus K courses NEUVES lancees par cet appel (les courses deja faites ne comptent pas)
     [--etiquette x] : le nom du lot ecrit dans chaque ligne (par defaut « lot », « essai » ou « temoin-naturel »)
   REPRISE : une course deja dans courses.jsonl (meme bras, meme graine) n'est jamais rejouee, quelle que soit l'etiquette.
   Sorties : courses.jsonl (une ligne resumee par course), sorties/<bras>-<graine>.json (la course entiere, journal compris),
   sorties/courses-lancees.log (le compte de chaque course lancee : c'est le compte du budget). */
'use strict';
const fs=require('fs'),path=require('path'),cp=require('child_process');
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:d;},a=k=>A.indexOf('--'+k)>=0;
/* (28/11 au soir, session principale) --pilote <fichier> --dossier <nom> : le lot d'un AUTRE pilote, range a part dans <nom>/ (courses.jsonl, sorties/) ;
   --lot-paliers 16,22,26,30 : les paliers du lot. Sans ces options, rien ne change (c0025, les 12 paliers, ce dossier). */
const PILOTE=opt('pilote',null),DOSSIER=opt('dossier',null);
if(!!PILOTE!==!!DOSSIER){console.error('--pilote et --dossier vont ensemble');process.exit(1);}
const ICI=__dirname,RACINE=path.resolve(ICI,'..','..','..','..'),BASE=DOSSIER?path.join(ICI,DOSSIER):ICI,S=path.join(BASE,'sorties'),LIGNES=path.join(BASE,'courses.jsonl');
const LOT_PALIERS=opt('lot-paliers',null)?opt('lot-paliers').split(',').map(Number):[1,3,5,7,9,11,13,16,19,22,26,30],LOT_N=16;
const graine=i=>7000000+43*i;
fs.mkdirSync(S,{recursive:true});
/* la liste des courses voulues : [{bras, palier|null, cible|null, graine}] */
let voulues=[],etiquette;
if(a('lot')){etiquette=opt('etiquette','lot');for(let i=0;i<LOT_N;i++)for(const p of LOT_PALIERS)voulues.push({palier:p,graine:graine(i)});}
else if(opt('naturel',null)){etiquette=opt('etiquette','temoin-naturel');const c=+opt('naturel')|0;for(const g of opt('graines','').split(',').filter(Boolean).map(Number))voulues.push({cible:c,graine:g});}
else if(opt('paliers',null)){etiquette=opt('etiquette','essai');const de=+opt('de',0),n=+opt('n',1);
  for(let i=de;i<de+n;i++)for(const p of opt('paliers').split(',').map(Number))voulues.push({palier:p,graine:graine(i)});}
else{console.error('usage : jouer.js --lot | --paliers 5,13,30 --de 0 --n 4 | --naturel 10 --graines g1,g2 ; [--max K]');process.exit(1);}
const MAX=+opt('max',1e9);
const brasDe=v=>v.cible!=null?'naturel-'+v.cible:'impose-'+v.palier;
const faites=new Set();
if(fs.existsSync(LIGNES))for(const l of fs.readFileSync(LIGNES,'utf8').split('\n'))if(l.trim()){try{const j=JSON.parse(l);faites.add(j.bras+'|'+j.graine);}catch(e){}}
const note=t=>{const l=new Date().toISOString()+' '+t;console.log(l);fs.appendFileSync(path.join(S,'courses-lancees.log'),l+'\n');};
const r1=x=>x==null?null:+(+x).toFixed(2);
/* la ligne resumee d'une course (tout ce que analyser.js lit ; le detail reste dans sorties/) */
function resume(j,v,f){
  const R=j.resultat||{},E=j.entree,H=j.horloge;
  return {etiquette:etiquette,bras:j.bras,palier:j.palierImpose,cible:j.cible,graine:j.graine,valide:j.valide,raisons:j.raisons,phaseFin:j.phaseFin,
    morte:j.morte,cause:j.cause,tFin_s:j.tFin,
    imposeeA_s:j.imposition?j.imposition.t:null,tardif:j.imposition?j.imposition.tardif:null,palierAvant:j.imposition?j.imposition.avant.eng+1:null,vSolAvant:j.imposition?j.imposition.avant.vSol:null,
    entreeA_s:E?E.t:null,carteEntree:E?E.carte:null,routeEntreeBatieAuPalier:E&&E.routeEng!=null?E.routeEng+1:null,vSolEntree:E?E.vSol:null,rayonCoteP90_m:E&&E.courbure?E.courbure.rayonCote.p90:null,
    vSeuil:j.vSeuil,montee:j.montee||null,
    horlogeA_s:H?H.t:null,horlogeApresEntree_s:H&&H.depuisEntree_s!=null?H.depuisEntree_s:null,horlogeCarte:H?H.etat.carte:null,horlogeVSol:H?H.etat.vSol:null,
    installe:j.installe?{t:j.installe.t,apresHorloge_s:j.installe.apresHorloge_s}:null,
    tenu_s:j.tenu_s==null?null:j.tenu_s,censure:j.censure==null?null:j.censure,coupeeAvant300:j.coupeeAvant300||false,
    tenue:j.tenue,palierFinal:R.palier,pieces:R.pieces,survie_s:R.survie_s,cartes:R.cartes,empreinte:R.empreinte,empreinteVues:R.empreinteVues,empreinteTouches:R.empreinteTouches,
    routesVues:j.routes.length,routesBatiesAuxPaliers:j.routes.map(x=>x.routeEng==null?null:x.routeEng+1),
    calcul_s:Math.round(j.msMur/1000),images:j.images,sortie:path.relative(BASE,f).split(path.sep).join('/')};
}
let neuves=0,total=0;
for(const v of voulues){
  const bras=brasDe(v),cle=bras+'|'+v.graine;
  if(faites.has(cle))continue;
  if(neuves>=MAX){note('ARRET : --max '+MAX+' courses neuves atteint');break;}
  const f=path.join(S,bras+'-'+v.graine+'.json');
  const args=[path.join(ICI,'epreuve.js'),'--graine',String(v.graine)].concat(v.cible!=null?['--palier','naturel','--cible',String(v.cible)]:['--palier',String(v.palier)],['--sortie',f],PILOTE?['--pilote',PILOTE]:[]);
  /* UNE GRAINE MORTE AVANT LE PREMIER PORTAIL l'est dans tous les bras imposes : avant l'imposition rien n'est ecrit dans le jeu, la course est la
     meme (verifie : memes empreintes, voir LISEZ-MOI). Sa ligne est deduite de la course deja jouee, sans la rejouer (« deduite » : elle le dit). */
  if(!fs.existsSync(f)&&v.palier!=null){
    const deja=fs.readdirSync(S).filter(x=>x.startsWith('impose-')&&x.endsWith('-'+v.graine+'.json')).map(x=>JSON.parse(fs.readFileSync(path.join(S,x),'utf8'))).find(x=>x.phaseFin==='avantImposition');
    if(deja){const j=Object.assign({},deja,{bras:bras,palierImpose:v.palier,vSeuil:null,deduiteDe:deja.bras});const L0=resume(j,v,path.join(S,deja.bras+'-'+v.graine+'.json'));L0.deduiteDe=deja.bras;
      fs.appendFileSync(LIGNES,JSON.stringify(L0)+'\n');faites.add(cle);total++;note('DEDUITE '+bras+' graine '+v.graine+' : morte avant le premier portail dans '+deja.bras+' (non rejouee)');continue;}
  }
  if(!fs.existsSync(f)){
    const err=fs.openSync(path.join(S,'err-'+bras+'-'+v.graine+'.txt'),'w');
    note('DEPART '+bras+' graine '+v.graine+' ('+etiquette+')');neuves++;
    const r=cp.spawnSync(process.execPath,args,{cwd:RACINE,stdio:['ignore','ignore',err]});
    fs.closeSync(err);
    if(r.status!==0||!fs.existsSync(f)){note('ECHEC '+bras+' graine '+v.graine+' (code '+r.status+')');continue;}
  }
  const j=JSON.parse(fs.readFileSync(f,'utf8'));
  fs.appendFileSync(LIGNES,JSON.stringify(resume(j,v,f))+'\n');faites.add(cle);total++;
  note('FIN '+bras+' graine '+v.graine+' valide '+j.valide+' phase '+j.phaseFin+' tenu '+j.tenu_s+(j.censure?' (coupee)':'')+' cause '+j.cause+
    (j.montee?' montee '+j.montee.depuisEntree_s+' s':'')+' calcul '+Math.round(j.msMur/1000)+' s'+(j.raisons&&j.raisons.length?' | '+j.raisons.join(' ; '):''));
}
note('FINI ('+etiquette+') : '+total+' courses ecrites dans courses.jsonl, dont '+neuves+' lancees par cet appel');
