/* rassemble les generations d'evolution-24.js en un petit fichier pour le clip : distances et parents seulement. usage : node donnees-selection.js <dossier evolution> <sortie.json> */
'use strict';const fs=require('fs'),path=require('path'),D=process.argv[2];const G=fs.readdirSync(D).filter(f=>/^gen\d+\.json$/.test(f)).sort().map(f=>{const j=JSON.parse(fs.readFileSync(path.join(D,f),'utf8'));return {g:j.gen,d:j.dist,p:j.parents,v:j.mort.map(m=>m?0:1),tmax:j.tmax};});
fs.writeFileSync(process.argv[3],JSON.stringify(G));console.log(G.length+' generations');
