#!/usr/bin/env node
/* ===== ml/usine/essai-niveaux.js : LE SYSTEME DE NIVEAUX JOUE EN BOUCLE FERMEE (12/12/2026) =====
   Sans aucune course : des joueurs simules, de tres faible a tres fort, enchainent des parties contre les bots que `ml/paquet/choisir.js`
   leur donne. A chaque partie : choisir -> le palier de chaque bot est tire dans SES 32 courses mesurees (echelle.json) -> le palier du
   joueur est tire autour de son vrai niveau -> sa place -> apresCourse. On regarde si le joueur finit bien au milieu du peloton (la cible),
   en combien de parties, et quels barreaux il rencontre.

     node ml/usine/essai-niveaux.js                    (la vraie echelle du paquet, 60 parties, 7 bots, 200 joueurs par niveau)
     node ml/usine/essai-niveaux.js --difficulte difficile --bots 5 --parties 40

   C'est un essai du CHOIX, pas des bots : il suppose que le joueur meurt a un palier tire autour de son niveau (ecart de 35 %, celui des
   bots mesures) et qu'on classe au palier atteint. */
'use strict';
const fs=require('fs'),path=require('path');
const Ch=require('../paquet/choisir.js');
const PAQUET=path.join(__dirname,'..','paquet');

function alea(graine){let s=(graine>>>0)||1;return function(){s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
function gauss(r){let u=0,v=0;while(u===0)u=r();v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}

/* un joueur de vrai niveau `niveau` joue `parties` parties ; rend, par partie, la part des bots finis devant lui et les barreaux croises */
function jouer(echelle,index,niveau,o){
  const r=alea(o.graine),B=new Map(Ch.barreaux(echelle).map(b=>[b.nom,b]));
  let etat=Ch.etatNeuf();const devant=[],noms=[],estime=[];
  for(let p=0;p<o.parties;p++){
    const bots=Ch.choisir(echelle,index,etat,o.bots,{difficulte:o.difficulte,graine:Math.floor(r()*1e9)});
    const moi=Math.max(1,Math.min(30,Math.round(niveau*Math.exp(o.ecart*gauss(r)-o.ecart*o.ecart/2))));
    let d=0;
    for(const b of bots){const T=B.get(b.nom).mesure.paliers,pb=T[Math.floor(r()*T.length)];if(pb>moi)d+=1;else if(pb===moi)d+=r()<0.5?1:0;noms.push(b.nom);}
    devant.push(d/bots.length);
    etat=Ch.apresCourse(etat,{palier:moi,place:1+d,bots:bots.length,difficulte:o.difficulte});
    estime.push(Ch.niveauJoueur(etat));
  }
  return {devant,noms,estime};
}

/* le bilan sur `joueurs` joueurs de meme niveau : part des bots devant, au debut (5 premieres parties) et une fois installe (la seconde moitie) */
function bilan(echelle,index,niveau,o){
  const moy=T=>T.reduce((a,b)=>a+b,0)/Math.max(1,T.length);
  const debut=[],installe=[],premier=[],dernier=[],usage=new Map(),est=[];
  for(let j=0;j<o.joueurs;j++){
    const R=jouer(echelle,index,niveau,Object.assign({},o,{graine:o.graine*1000+j*7+Math.round(niveau*10)}));
    const fin=R.devant.slice(Math.floor(o.parties/2));
    debut.push(moy(R.devant.slice(0,5)));installe.push(moy(fin));
    premier.push(fin.filter(x=>x===0).length/fin.length);dernier.push(fin.filter(x=>x===1).length/fin.length);
    est.push(R.estime[R.estime.length-1]);
    for(const n of R.noms.slice(Math.floor(R.noms.length/2)))usage.set(n,(usage.get(n)||0)+1);
  }
  const tot=[...usage.values()].reduce((a,b)=>a+b,0);
  return {niveau,debut:moy(debut),installe:moy(installe),premier:moy(premier),dernier:moy(dernier),estime:moy(est),
    barreaux:[...usage.entries()].sort((a,b)=>b[1]-a[1]).map(([n,c])=>({nom:n,part:c/tot}))};
}

function essai(echelle,index,o){
  o=Object.assign({parties:60,bots:7,joueurs:200,ecart:0.35,graine:1,difficulte:'normal',niveaux:[2,4,6,8,10,12,15,18,22,26,30]},o||{});
  return {reglages:o,cible:Ch.REGLAGES.cibles[o.difficulte]||0.5,lignes:o.niveaux.map(n=>bilan(echelle,index,n,o))};
}

function texte(R){
  const f=(x,d)=>x.toFixed(d==null?2:d).replace('.',','),pc=x=>String(Math.round(x*100)).padStart(3)+' %';
  const L=['LE SYSTEME DE NIVEAUX EN BOUCLE FERMEE : '+R.reglages.joueurs+' joueurs simules par niveau, '+R.reglages.parties+' parties, '+R.reglages.bots+' bots, difficulte '+R.reglages.difficulte,
    '  cible : '+pc(R.cible).trim()+' des bots finissent devant le joueur. « installe » = la seconde moitie des parties.',
    '  vrai niveau | bots devant, 5 premieres parties | installe | parties ou il gagne | ou il finit dernier | niveau estime | barreaux croises (installe)'];
  for(const l of R.lignes)L.push('  palier '+String(l.niveau).padStart(2)+'   | '+pc(l.debut)+'                          | '+pc(l.installe)+'    | '+pc(l.premier)+'               | '+pc(l.dernier)+'               | '+f(l.estime,1).padStart(5)+'         | '+
    l.barreaux.filter(b=>b.part>=0.05).map(b=>b.nom+' '+Math.round(b.part*100)+' %').join(', '));
  return L.join('\n');
}

if(require.main===module){
  const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0&&A[i+1]!==undefined?A[i+1]:d;};
  const dossier=path.resolve(opt('paquet',PAQUET));
  const echelle=JSON.parse(fs.readFileSync(path.join(dossier,'echelle','echelle.json'),'utf8')),index=JSON.parse(fs.readFileSync(path.join(dossier,'index.json'),'utf8'));
  const o={parties:+opt('parties',60),bots:+opt('bots',7),joueurs:+opt('joueurs',200),difficulte:opt('difficulte','normal'),graine:+opt('graine',1)};
  const R=essai(echelle,index,o);
  console.log(texte(R));
  if(A.includes('--json'))console.log(JSON.stringify(R));
}
module.exports={essai,bilan,jouer,texte};
