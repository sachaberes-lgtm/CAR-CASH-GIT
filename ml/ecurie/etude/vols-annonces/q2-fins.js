#!/usr/bin/env node
/* ===== QUESTION 2 : QU'EST-CE QUI TUE LE PILOTE « RACC-INTERDITES » ? (30/11/2026, agent de la session principale) =====
   Tous les vols des 12 courses, ranges : raccourci engage (et vole), vol SUBI moins de 3 s apres un engagement abandonne (la caisse avait ete
   menee au bord), autre vol subi ou retour ; morts par classe et par map. Meme compte pour le temoin suivi sur les memes graines.
   usage (racine du depot) : node ml/ecurie/etude/vols-annonces/q2-fins.js   (ecrit sorties/q2-fins.txt) */
'use strict';
const fs=require('fs'),path=require('path');
const {lire,pc,RACINE}=require('./commun-vols.js');
const {volsDe}=require(path.join(RACINE,'ml','bot','voltige.js'));
const D=path.join(__dirname,'parties','racc-interdites'),T=path.join(RACINE,'ml','ecurie','etude','figures-et-raccourcis','parties','suivi-temoin');
const graines=fs.readdirSync(D).filter(x=>x.endsWith('.json.gz'));const L=[];
for(const [nom,dir] of [['racc-interdites',D],['temoin (memes graines)',T]]){const C={};let fins={};
  for(const x of graines){const j=lire(path.join(dir,x)),V=volsDe(j.partie),K=Object.keys(j.resultat.declenchements||{});
    const dec=[],eng=[];for(const k of K){const q=k.split('|');if(q[0]==='D')dec.push({t:+q[1],voulu:q[2]==='1',t0:q[3]});else if(q[0]==='V')eng.push({t0:q[2]});}
    const volsVoulus=new Set();for(const d of dec)if(d.voulu){const v=V.find(v=>Math.abs(v.t-d.t)<.6);if(v)volsVoulus.add(v);}
    const abandons=eng.filter(e=>!dec.some(d=>d.voulu&&d.t0===e.t0)).map(e=>+e.t0);
    for(const v of V){const carte=v.carte||'?',INT=carte==='grotte'||carte==='jade'||carte==='canyon'?'interdites':'permises';
      const cl=volsVoulus.has(v)?'voulu (raccourci ou retour du dessous)':abandons.some(a=>v.t-a>=0&&v.t-a<3)?'subi apres un abandon':'subi';
      const k=INT+' · '+cl;C[k]=C[k]||{n:0,m:0,causes:{}};C[k].n++;if(v.mort){C[k].m++;C[k].causes[v.mort]=(C[k].causes[v.mort]||0)+1;}}}
  L.push('== '+nom+' : '+graines.length+' courses');
  for(const k of Object.keys(C).sort())L.push('   '+k+' : vols '+C[k].n+' ; morts '+pc(C[k].m,C[k].n)+' '+JSON.stringify(C[k].causes));}
const txt=L.join('\n')+'\n';fs.writeFileSync(path.join(__dirname,'sorties','q2-fins.txt'),txt);console.log(txt);
