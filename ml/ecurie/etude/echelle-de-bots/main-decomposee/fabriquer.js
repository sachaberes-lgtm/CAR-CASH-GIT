#!/usr/bin/env node
/* ===== LES SIX PILOTES DE « LA MAIN DECOMPOSEE », FABRIQUES SANS ROULER (28/11/2026 au soir, session principale) =====
   L'essai du handicap a montre que c0025 avec la main « machine » monte au palier 22 en moyenne, contre 7 avec la main « clavier ».
   La main machine change 17 reglages d'un coup. Ici, UN reglage a la fois : qu'est-ce qui coute les paliers ?
   Rien n'est modifie ailleurs : ce fichier REQUIERT ../handicap-essai/fabriquer.js et lui ajoute, en memoire seulement, six variantes
   (la table VARIANTES qu'il exporte ; son fichier n'est pas touche), puis ecrit pilotes/<nom>.js et variantes.json ICI.
   La preuve « une seule molette » : les champs du profil lu par la main (piloter.charger, sans jeu) qui different du temoin doivent tous
   commencer par le prefixe annonce ; sinon code de sortie 1.
   usage (depuis la racine du depot) : node ml/ecurie/etude/echelle-de-bots/main-decomposee/fabriquer.js */
'use strict';
const fs=require('fs'),path=require('path');
const RACINE=path.resolve(__dirname,'..','..','..','..','..');
const Fb=require(path.join(__dirname,'..','handicap-essai','fabriquer'));
const {charger}=require(path.join(RACINE,'ml','bot','piloter'));
const CHANCE='chance:{prend:1,palierMin:REGLAGES.chancePalierMin}';
const profilTexte=(modele,plus)=>'const PROFIL={\n  modele:\''+modele+'\',graine:1,\n'+(plus?'  '+plus+',\n':'')+'  '+CHANCE+'\n};';
const REACTION_CLAVIER='reaction:{volant:[120,200,320],nitro:[110,180,300],manche:[150,240,380],geste:[180,260,420]}';
const NOUVELLES={
  'reaction-0':      {dit:'main clavier, mais la reaction des quatre canaux a zero (le suivi, les coups et la nitro hachee restent)',
                      profil:profilTexte('clavier','reaction:{volant:0,nitro:0,manche:0,geste:0}'),molette:['reaction.']},
  'reaction-50':     {dit:'main clavier, la reaction divisee par deux (volant 60-100-160 ms, nitro 55-90-150, manche 75-120-190, geste 90-130-210)',
                      profil:profilTexte('clavier','reaction:{volant:[60,100,160],nitro:[55,90,150],manche:[75,120,190],geste:[90,130,210]}'),molette:['reaction.']},
  'sans-suivi':      {dit:'main clavier, sans le suivi (la main ne tient plus la ligne a chaque image avec 150 ms de retard)',
                      profil:profilTexte('clavier','suivi:{actif:false,retard:0}'),molette:['suivi.']},
  'sans-coups':      {dit:'main clavier, sans les coups de volant tires (la fleche est tenue, comme la main d\'avant)',
                      profil:profilTexte('clavier','coups:{actif:false}'),molette:['coups.actif']},
  'nitro-tenue':     {dit:'main clavier, la nitro tenue au lieu d\'etre hachee au sol',
                      profil:profilTexte('clavier','nitro:{tenue:null}'),molette:['nitro.tenue']},
  'machine-reaction':{dit:'main machine, a laquelle on ajoute SEULEMENT la reaction du clavier (ni suivi, ni coups, nitro tenue)',
                      profil:profilTexte('machine',REACTION_CLAVIER),molette:['reaction.'],contre:'machine'}};
for(const n of Object.keys(NOUVELLES))Fb.VARIANTES[n]={dit:NOUVELLES[n].dit,genes:{},profil:NOUVELLES[n].profil,molette:{genes:[],profil:NOUVELLES[n].molette}};
function fabriquer(nom){return Fb.fabriquer(nom);}
module.exports={NOUVELLES,fabriquer};
if(require.main===module){
  const ref={temoin:Fb.fabriquer('temoin'),machine:Fb.fabriquer('machine')};
  const lu={temoin:charger('temoin.js',{source:ref.temoin.texte}).profil,machine:charger('machine.js',{source:ref.machine.texte}).profil};
  fs.mkdirSync(path.join(__dirname,'pilotes'),{recursive:true});
  const table=[],L=[];let faute=0;
  for(const nom of Object.keys(NOUVELLES)){
    const V=NOUVELLES[nom],contre=V.contre||'temoin',F=Fb.fabriquer(nom),C=charger(nom+'.js',{source:F.texte});
    const dP=Fb.ecartsObjets(lu[contre],C.profil),dG=Fb.ecartsObjets(ref[contre].A,F.A);
    const hors=dP.filter(x=>!V.molette.some(p=>p.endsWith('.')?x.champ.indexOf(p)===0:x.champ===p));
    const ok=!hors.length&&!dG.length&&dP.length>0;if(!ok)faute++;
    L.push(nom+' (contre '+contre+') : '+(ok?'NE CHANGE QUE SA MOLETTE':'ECHEC '+JSON.stringify(hors))+' ; genome '+F.genome+' ; pilote '+F.shaPilote.slice(0,12));
    for(const x of dP)L.push('    '+x.champ+' '+JSON.stringify(x.temoin)+' -> '+JSON.stringify(x.variante)+' (images de 1/60 s)');
    const fichier='pilotes/'+nom+'.js';fs.writeFileSync(path.join(__dirname,fichier),F.texte);
    table.push({nom:nom,dit:V.dit,contre:contre,profilEcrit:V.profil,genome:F.genome,shaPilote:F.shaPilote,fichier:fichier,ecarts:dP,seuleMolette:ok});}
  fs.writeFileSync(path.join(__dirname,'variantes.json'),JSON.stringify({format:'main-decomposee-variantes-1',
    references:{temoin:ref.temoin.shaPilote,machine:ref.machine.shaPilote},variantes:table},null,1)+'\n');
  L.push('','RESULTAT : '+(faute?faute+' ECHEC(S)':'six textes ecrits dans pilotes/ ; chacun ne change que sa molette'));
  fs.writeFileSync(path.join(__dirname,'sortie-fabriquer.txt'),L.join('\n')+'\n');console.log(L.join('\n'));
  process.exit(faute?1:0);
}
