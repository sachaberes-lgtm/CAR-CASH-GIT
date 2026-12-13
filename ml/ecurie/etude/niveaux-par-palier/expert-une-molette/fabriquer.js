#!/usr/bin/env node
/* ===== L'EXPERT, UNE MOLETTE A LA FOIS : LES PILOTES, FABRIQUES SANS ROULER (29/11/2026, 3 h, session principale) =====
   Le pilote « machine » (le cerveau de c0025, la main sans delai) meurt 1,67 fois par minute au palier 30 (../machine/, 16 epreuves). L'autopsie
   (../../murs-des-maps-fermees/LISEZ-MOI.md) dit de quoi : des rebonds apres une pose pres du bord, des sorties depuis une ligne excentree, une
   vitesse au-dessus de ce que le plus petit virage du canyon permet. Chacune de ces causes a deja un gene dans le genome. Ici : la main machine,
   et UN gene (ou une seule idee) change a la fois, pour voir lequel fait baisser le rythme des morts au palier 30.
   Rien n'est modifie ailleurs : ce fichier REQUIERT ../../echelle-de-bots/handicap-essai/fabriquer.js et lui ajoute, en memoire seulement, les
   variantes ci-dessous ; il ecrit pilotes/<nom>.js et variantes.json ICI.
   La preuve « une seule molette » : les genes qui different du pilote machine sont exactement ceux annonces, et le profil lu par la main
   (piloter.charger, sans jeu) est celui du pilote machine ; sinon code de sortie 1.
   usage (depuis la racine du depot) : node ml/ecurie/etude/niveaux-par-palier/expert-une-molette/fabriquer.js */
'use strict';
const fs=require('fs'),path=require('path');
const RACINE=path.resolve(__dirname,'..','..','..','..','..');
const Fb=require(path.join(RACINE,'ml','ecurie','etude','echelle-de-bots','handicap-essai','fabriquer'));
const {charger}=require(path.join(RACINE,'ml','bot','piloter'));
const PROFIL_MACHINE=Fb.VARIANTES.machine.profil;
const NOUVELLES={
  'suit':          {dit:'apres une pose, la ligne suit la caisse au lieu de la ramener d\'un coup (suitOn 0 -> 1) : vise le rebond',genes:{suitOn:1}},
  'bande-10':      {dit:'sur les maps a decor, la ligne visee reste a 10 m de l\'axe au plus (bandeDecor 99 -> 10 ; la demi-largeur est de 28 m) : vise la ligne excentree',genes:{bandeDecor:10}},
  'nitro-decor-05':{dit:'sur les maps a decor, la nitro est coupee des que le volant depasse la moitie du seuil habituel (nitroDecor 1 -> 0,5) : vise la vitesse en virage',genes:{nitroDecor:0.5}},
  'nitro-decor-0': {dit:'sur les maps a decor, la nitro n\'est gardee que volant droit (nitroDecor 1 -> 0) : le meme reglage, a fond',genes:{nitroDecor:0}},
  'sans-racc':     {dit:'aucun raccourci voulu par le bord, sur aucune map (raccCartes nuages, ville, espace 1 -> 0 ; jade, grotte, canyon y sont deja) : vise les sorties voulues',
                    genes:{raccCartes_nuages:0,raccCartes_ville:0,raccCartes_espace:0}}};
for(const n of Object.keys(NOUVELLES))Fb.VARIANTES['expert-'+n]={dit:NOUVELLES[n].dit,genes:NOUVELLES[n].genes,profil:PROFIL_MACHINE,molette:{genes:Object.keys(NOUVELLES[n].genes),profil:[]}};
function fabriquer(nom){return Fb.fabriquer('expert-'+nom);}
module.exports={NOUVELLES,fabriquer};
if(require.main===module){
  const ref=Fb.fabriquer('machine'),luRef=charger('machine.js',{source:ref.texte}).profil;
  const surDisque=fs.readFileSync(path.join(RACINE,'ml','ecurie','etude','echelle-de-bots','handicap-essai','pilotes','machine.js'),'utf8');
  fs.mkdirSync(path.join(__dirname,'pilotes'),{recursive:true});
  const table=[],L=['reference : le pilote machine refabrique '+(ref.texte===surDisque?'est, octet pour octet,':'N\'EST PAS')+' celui de l\'essai du handicap (pilote '+ref.shaPilote.slice(0,12)+', genome '+ref.genome+')'];
  let faute=ref.texte===surDisque?0:1;
  for(const nom of Object.keys(NOUVELLES)){
    const V=NOUVELLES[nom],F=fabriquer(nom),C=charger(nom+'.js',{source:F.texte});
    const dP=Fb.ecartsObjets(luRef,C.profil),dG=Fb.ecartsObjets(ref.A,F.A),attendus=Object.keys(V.genes).sort().join(','),vus=dG.map(x=>x.champ).sort().join(',');
    const ok=!dP.length&&attendus===vus;if(!ok)faute++;
    L.push(nom+' : '+(ok?'NE CHANGE QUE SA MOLETTE':'ECHEC (profil '+JSON.stringify(dP)+' ; genes vus '+vus+')')+' ; genome '+F.genome+' ; pilote '+F.shaPilote.slice(0,12));
    for(const x of dG)L.push('    '+x.champ+' '+JSON.stringify(x.temoin)+' -> '+JSON.stringify(x.variante));
    const fichier='pilotes/'+nom+'.js';fs.writeFileSync(path.join(__dirname,fichier),F.texte);
    table.push({nom:nom,dit:V.dit,genes:V.genes,genome:F.genome,shaPilote:F.shaPilote,fichier:fichier,seuleMolette:ok});}
  fs.writeFileSync(path.join(__dirname,'variantes.json'),JSON.stringify({format:'expert-une-molette-1',reference:{nom:'machine',shaPilote:ref.shaPilote,genome:ref.genome},variantes:table},null,1)+'\n');
  L.push('','RESULTAT : '+(faute?faute+' ECHEC(S)':table.length+' textes ecrits dans pilotes/ ; chacun ne change que sa molette'));
  fs.writeFileSync(path.join(__dirname,'sortie-fabriquer.txt'),L.join('\n')+'\n');console.log(L.join('\n'));
  process.exit(faute?1:0);
}
