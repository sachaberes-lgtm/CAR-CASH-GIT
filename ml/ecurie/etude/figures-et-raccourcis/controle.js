#!/usr/bin/env node
/* ===== LE RECOMPTE DE LA SESSION PRINCIPALE (30/11/2026) : les chiffres cles de l'agent, recomptes sans ses scripts =====
   Rien n'est joue. Par map : les minutes passees, les raccourcis (vols poses qui gagnent 60 m de piste ou plus, ml/bot/voltige.js), les morts en
   vol ; pour les joueurs au clavier (ml/bot/etalon/), le temoin et la main machine (48 courses chacun). Le temps d'une map = la somme des pas
   entre deux echantillons de la meme route. Ne reprend ni commun.js ni q1-cartes.js de l'agent.
   usage (racine du depot) : node ml/ecurie/etude/figures-et-raccourcis/controle.js   (ecrit sorties/controle.txt) */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const RACINE=path.resolve(__dirname,'..','..','..','..');
const {partiesJoueurs}=require(path.join(RACINE,'ml','bot','mesures.js')),{volsDe}=require(path.join(RACINE,'ml','bot','voltige.js'));
const INTERDITES={grotte:1,jade:1,canyon:1};
function lot(P){
  const M={};const de=k=>M[k]=M[k]||{s:0,racc:0,vols:0,mortsVol:0};let payees=0,duree=0;
  for(const c of P){const col={};(c.cols||[]).forEach((n,i)=>col[n]=i);const E=c.ech||[],carte=r=>((c.routes||[])[r]||{}).carte||'?';
    for(let i=1;i<E.length;i++){const dt=E[i][col.t]-E[i-1][col.t];if(dt>0&&dt<1&&E[i][col.r]===E[i-1][col.r])de(carte(E[i][col.r])).s+=dt;}
    for(const v of volsDe(c)){const m=de(carte(v.r));m.vols++;if(v.mort)m.mortsVol++;else if(v.gain>=60)m.racc++;}
    for(const e of c.ev||[])if(e[1]==='figure_payee')payees+=(e[2]||1);
    duree+=(c.fin&&c.fin.t)||0;}
  return {M:M,payees:payees,duree:duree};}
function dire(nom,P){const R=lot(P),L=[];let s=0,racc=0,mv=0,sI=0,rI=0,sP=0,rP=0;
  for(const k of Object.keys(R.M).sort()){const m=R.M[k];s+=m.s;racc+=m.racc;mv+=m.mortsVol;if(INTERDITES[k]){sI+=m.s;rI+=m.racc;}else{sP+=m.s;rP+=m.racc;}
    L.push('    '+k.padEnd(8)+(m.s/60).toFixed(1).padStart(6)+' min  '+String(m.racc).padStart(4)+' raccourcis ('+(m.s?m.racc/(m.s/60):0).toFixed(1)+' /min)  '+String(m.mortsVol).padStart(3)+' morts en vol  '+m.vols+' vols');}
  return [nom+' : '+P.length+' parties, '+(R.duree/60).toFixed(1)+' min (fin.t), '+(s/60).toFixed(1)+' min comptees par map',
    '  raccourcis '+racc+' ('+(racc/(s/60)).toFixed(2)+' /min) ; maps interdites '+rI+' en '+(sI/60).toFixed(1)+' min ('+(sI?rI/(sI/60):0).toFixed(2)+' /min) ; maps permises '+rP+' en '+(sP/60).toFixed(1)+' min ('+(sP?rP/(sP/60):0).toFixed(2)+' /min)',
    '  morts en vol '+mv+' ('+(mv/(s/60)).toFixed(2)+' /min) ; figures payees '+R.payees+' ('+(R.payees/(R.duree/60)).toFixed(2)+' /min)'].concat(L);}
const D=path.join(RACINE,'ml','bot','etalon'),lus=fs.readdirSync(D).filter(x=>x.endsWith('.json')).map(x=>({nom:x,j:JSON.parse(fs.readFileSync(path.join(D,x),'utf8'))}));
const J=partiesJoueurs(lus).parties.filter(c=>{const k=(c.cols||[]).indexOf('doigt');return !(k>=0&&c.ech.some(e=>e[k]));});
const bot=d=>fs.readdirSync(d).filter(x=>x.endsWith('.json.gz')).map(x=>JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(d,x))).toString('utf8')).partie);
const H=path.join(RACINE,'ml','ecurie','etude','echelle-de-bots','handicap-essai','parties');
let L=['RECOMPTE DE LA SESSION PRINCIPALE (sans les scripts de l\'agent)'];
L=L.concat(dire('JOUEURS au clavier',J),dire('TEMOIN',bot(path.join(H,'temoin'))),dire('MAIN MACHINE',bot(path.join(H,'machine'))));
for(const p of process.argv.slice(2)){const d=path.join(__dirname,'parties',p);if(fs.existsSync(d))L=L.concat(dire('PILOTE '+p,bot(d)));}
fs.writeFileSync(path.join(__dirname,'sorties','controle.txt'),L.join('\n')+'\n');console.log(L.join('\n'));
