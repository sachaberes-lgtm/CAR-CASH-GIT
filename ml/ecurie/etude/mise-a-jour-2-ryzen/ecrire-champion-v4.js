/* ecrit le texte du champion du Ryzen tel que le code d'aujourd'hui le fabriquera apres la migration en v:4 (pour le comparer, en course, a son
   texte d'avant). usage (racine du depot) : node <ce fichier> <population.json> <sortie.js> */
'use strict';
const fs=require('fs'),path=require('path');
const RACINE=process.cwd(),G=require(path.join(RACINE,'ml','evolution','genome.js'));
const cfg=JSON.parse(fs.readFileSync(path.join(RACINE,'ml','evolution','config.json'),'utf8'));
const pop=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const v=pop.vivants.find(x=>x.id===pop.champion.id);if(!v)throw new Error('champion absent des vivants');
const g=JSON.parse(JSON.stringify(v.genome));const refus=G.valider(g,cfg);if(refus)throw new Error(refus);
const t=G.ecrirePilote(g,{cfg});fs.writeFileSync(process.argv[3],t);
console.log('ecrit',process.argv[3],t.length,'caracteres · sha du pilote neuf',G.shaPilote(t).slice(0,12),'· sha du pilote d\'avant',String(v.shaPilote).slice(0,12));
