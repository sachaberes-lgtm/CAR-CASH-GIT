#!/usr/bin/env node
/* ===== LE CHAMPION DU RYZEN, REFABRIQUE ICI SANS ROULER (29/11/2026, session principale) =====
   La selection du Ryzen a sacre le genome f2eca54ee99c a sa generation 23 (dernier envoi avant que sa connexion a Internet coupe, le 28/11 a
   20 h : coffre + 1,48 palier sur 40 courses, contre le temoin c0025). Le Ryzen est encore au format de genome 3 ; ce depot est au format 4.
   Ce fichier lit population-ryzen-28-11-20h.json (la copie de `git show origin/evolution-ryzen:ml/evolution/etat/population.json`), migre le
   genome (genome.js : migrer, reparer, valider) et ecrit le texte du pilote (ecrirePilote), avec la main clavier comme la selection.
   LE CONTROLE : le temoin du Ryzen (19e3767cc346), migre de la meme facon, doit rendre OCTET POUR OCTET le pilote du temoin d'ici
   (ml/evolution/banc/etat/pilotes/6d76492dc893.js). Sinon rien n'est ecrit (code 1).
   usage (depuis la racine du depot) : node ml/ecurie/etude/niveaux-par-palier/champion-ryzen/fabriquer.js */
'use strict';
const fs=require('fs'),path=require('path');
const RACINE=path.resolve(__dirname,'..','..','..','..','..'),EVO=path.join(RACINE,'ml','evolution');
const Cm=require(path.join(EVO,'commun')),Gn=require(path.join(EVO,'genome'));
const P=JSON.parse(fs.readFileSync(path.join(__dirname,'population-ryzen-28-11-20h.json'),'utf8'));
const cfg=Object.assign({},Cm.lireConfig(null),{temoin:'c0025'});
function refaire(id){const x=P.vivants.find(v=>v.id.indexOf(id)===0);if(!x)throw new Error('genome absent de la population : '+id);
  let g=JSON.parse(JSON.stringify(x.genome));const r=Gn.migrer(g,cfg);g=(r&&r.genome)||(r&&r.A?r:g);Gn.reparer(g,cfg);
  const d=Gn.valider(g,cfg);if(d)throw new Error(id+' : genome non conforme apres migration : '+d);return {g,texte:Gn.ecrirePilote(g,{cfg})};}
const L=['population du Ryzen : generation '+P.generation+', format de genome '+[...new Set(P.vivants.map(x=>x.genome.v))].join(',')+' ; format d\'ici : '+Gn.VERSION];
const t=refaire('19e3767cc346'),ici=fs.readFileSync(path.join(EVO,'banc','etat','pilotes','6d76492dc893.js'),'utf8');
const ok=t.texte===ici;L.push('controle : le temoin du Ryzen migre '+(ok?'est, octet pour octet, le temoin d\'ici':'N\'EST PAS le temoin d\'ici')+' (pilote '+Gn.shaPilote(t.texte).slice(0,12)+')');
if(ok){const c=refaire('f2eca54ee99c'),T=Gn.genomeTemoin(cfg),dif=Object.keys(T.A).filter(k=>JSON.stringify(T.A[k])!==JSON.stringify(c.g.A[k]));
  fs.mkdirSync(path.join(__dirname,'pilotes'),{recursive:true});fs.writeFileSync(path.join(__dirname,'pilotes','f2eca54ee99c.js'),c.texte);
  fs.writeFileSync(path.join(__dirname,'pilotes','f2eca54ee99c.genome.json'),JSON.stringify(c.g,null,1)+'\n');
  L.push('champion f2eca54ee99c : genome '+Gn.idDe(c.g)+', pilote '+Gn.shaPilote(c.texte).slice(0,12)+' ; '+dif.length+' genes different du temoin ; reseaux '+(JSON.stringify(T.WV)===JSON.stringify(c.g.WV)&&JSON.stringify(T.WS)===JSON.stringify(c.g.WS)?'identiques a ceux du temoin':'differents'));
  for(const k of dif)L.push('    '+k+' '+JSON.stringify(T.A[k])+' -> '+JSON.stringify(c.g.A[k]));}
fs.writeFileSync(path.join(__dirname,'sortie-fabriquer.txt'),L.join('\n')+'\n');console.log(L.slice(0,3).join('\n'));process.exit(ok?0:1);
