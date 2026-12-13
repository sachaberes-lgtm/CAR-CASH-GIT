/* essai a blanc de la mise a jour n° 2 : les 26 vivants du Ryzen (etat envoye sur evolution-ryzen), lus par le code de bots-ecurie d'aujourd'hui.
   Chaque genome v:3 doit etre accepte, devenir v:4 et GARDER SON NOM. Rien n'est ecrit dans le depot.
   usage (racine du depot) : node <ce fichier> <population.json> */
'use strict';
const fs=require('fs'),path=require('path');
const RACINE=process.cwd(),G=require(path.join(RACINE,'ml','evolution','genome.js'));
const cfg=JSON.parse(fs.readFileSync(path.join(RACINE,'ml','evolution','config.json'),'utf8'));
const pop=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
let ok=0,ko=0;const versions={};
for(const v of pop.vivants){
  const avant=v.genome.v;versions[avant]=(versions[avant]||0)+1;
  const g=JSON.parse(JSON.stringify(v.genome));
  const refus=G.valider(g,cfg),nom=G.idDe(g);
  let texte=null,erreur=null;try{texte=G.ecrirePilote(g,{cfg});}catch(e){erreur=e.message;}
  const bon=!refus&&nom===v.id&&g.v===G.VERSION&&!!texte;
  if(bon)ok++;else{ko++;console.log('ECART',v.id,'refus',refus,'nom relu',nom,'v',g.v,'pilote',erreur||'ecrit');}
  if(v.id===pop.champion.id)console.log('champion',v.id,': v:'+avant+' -> v:'+g.v+', nom relu '+nom+', pilote ecrit ('+(texte?texte.length+' caracteres':'non')+')',
    'genes v4 :',['sortieOn','rienOn','loiFidele','secoursOn','chancePalierMin'].map(k=>k+'='+g.A[k]).join(' '));}
console.log('generation',pop.generation,'· vivants',pop.vivants.length,'· versions avant',JSON.stringify(versions),'· version du code',G.VERSION);
console.log('acceptes, migres et nom garde :',ok,'sur',pop.vivants.length,'· ecarts :',ko);
console.log('temoin relu :',G.idDe(G.genomeTemoin(cfg)),'· temoin de l\'etat :',JSON.stringify(pop.temoin).slice(0,120));
