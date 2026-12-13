#!/usr/bin/env node
/* ===== ml/ecurie/echelle/fabriquer-mains.js : LE MEME CERVEAU AVEC UNE MAIN PLUS OU MOINS VIVE (12/12/2026) =====
   (Sacha, 12/12 : « ca n'a pas l'air progressif, on passe de 11 a expert… B couvre 15-20, A 20-25, S 25 a 30 », sans la main de robot.)
   Le niveau d'un bot tient autant a sa MAIN qu'a son cerveau : le meme cerveau passe du palier 7 (main « clavier ») au palier 22 (main
   « machine ») dans l'etude des handicaps. Entre les deux, on regle la main : c'est le bouton qui donne les barreaux intermediaires.
   Aucun fichier de ml/bot n'est touche : seule la ligne `modele:…` du PROFIL du pilote est recrite (doigts.js accepte ces champs).

     node ml/ecurie/echelle/fabriquer-mains.js <pilote.js> <recette> [<recette> …] [--nom <prefixe>]
   ecrit ml/ecurie/echelle/pilotes/<prefixe>-<recette>.js. Les recettes :
     machine      la main « machine » (aucun delai), aux limites d'une main humaine (une decision toutes les 6 images)
     mK           machine + un temps de reaction de K centiemes de celui du clavier   (m50 = la moitie, m100 = celui du clavier, m200…)
     cK           clavier (coups de fleche, retard du suivi) avec reaction et retard a K centiemes   (c100 = le clavier, c0, c50, c250…) */
'use strict';
const fs=require('fs'),path=require('path');
const BASE={volant:[120,200,320],nitro:[110,180,300],manche:[150,240,380],geste:[180,260,420]},SUIVI=150;
function reaction(k){
  if(k===0)return 'reaction:{volant:0,nitro:0,manche:0,geste:0}';
  return 'reaction:{'+Object.keys(BASE).map(c=>c+':['+BASE[c].map(v=>Math.min(1000,Math.round(v*k))).join(',')+']').join(',')+'}';
}
function ligne(recette){
  let m;
  if(recette==='machine')return "modele:'machine',graine:1,";
  if((m=/^m(\d+)$/.exec(recette)))return "modele:'machine',graine:1,"+reaction(+m[1]/100)+',';
  if((m=/^c(\d+)$/.exec(recette)))return "modele:'clavier',graine:1,"+reaction(+m[1]/100)+',suivi:{actif:true,retard:'+Math.min(500,Math.round(SUIVI*(+m[1])/100))+'},';
  throw new Error('recette inconnue « '+recette+' » (machine, mK ou cK)');
}
function fabriquer(texte,recette){
  const re=/modele:'(?:machine|clavier|doigt)',graine:1,(?:\s*reaction:\{[^}]*\},)?(?:\s*suivi:\{[^}]*\},)?/;
  if(texte.split(re).length!==2)throw new Error('la ligne « modele:…,graine:1, » du PROFIL est introuvable ou en double');
  return texte.replace(re,ligne(recette));
}
if(require.main===module){
  const A=process.argv.slice(2),i=A.indexOf('--nom'),nom=i>=0?A.splice(i,2)[1]:null;
  if(A.length<2){console.log('usage : node ml/ecurie/echelle/fabriquer-mains.js <pilote.js> <recette> [<recette> …] [--nom <prefixe>]');process.exit(2);}
  const texte=fs.readFileSync(A[0],'utf8'),prefixe=nom||path.basename(A[0],'.js').replace(/-[0-9a-f]{8,}$/,'');
  for(const r of A.slice(1)){const f=path.join(__dirname,'pilotes',prefixe+'-'+r+'.js');fs.writeFileSync(f,fabriquer(texte,r));console.log(path.relative(process.cwd(),f)+' : '+ligne(r));}
}
module.exports={fabriquer,ligne};
