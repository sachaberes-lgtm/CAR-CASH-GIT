#!/usr/bin/env node
/* ===== REJOUER UNE EPREUVE EN GARDANT LA TRACE (12/12/2026, etude « morts-en-ville ») =====
   Ce fichier ne contient AUCUNE epreuve : il lit le texte de ml/ecurie/expert/epreuve.js et le joue TEL QUEL (meme dossier, memes options),
   avec deux ajouts qui ne font que LIRE :
     1. autour de decide : chaque vue donnee au cerveau et l'ordre qu'il rend sont notes (une ligne courte par decision, et le texte entier
        des --anneau dernieres decisions) ;
     2. a la fin : tout est ecrit dans le fichier --trace, a cote de la sortie de l'epreuve.
   Rien n'est ecrit dans le jeu, rien n'est change dans la vue ni dans l'ordre : la course est celle de epreuve.js, image pour image
   (controle : meme image de mort que le banc de l'usine sur les graines rejouees, voir LISEZ-MOI.md).
   Si le texte de epreuve.js change et qu'un des deux points d'accroche n'y est plus une fois et une seule, tout s'arrete.
   usage (depuis la racine du depot) :
     node ml/ecurie/etude/morts-en-ville/rejouer.js --graine <g> --palier 30 --pilote <fichier> --tmax 600 --apres 520 --robot 3,2 --trace <f.json> [--anneau 400] [--epreuve epreuve-carte.js --carte ville] */
'use strict';
const fs=require('fs'),path=require('path'),Module=require('module');
/* --epreuve epreuve-carte.js : l'epreuve a map tenue (elle prend alors --carte) ; les deux textes portent les memes points d'accroche */
const A0=process.argv.slice(2),E0=A0.indexOf('--epreuve')>=0?A0[A0.indexOf('--epreuve')+1]:'epreuve.js';
if(E0!=='epreuve.js'&&E0!=='epreuve-carte.js'){process.stderr.write('rejouer.js : --epreuve epreuve.js | epreuve-carte.js\n');process.exit(1);}
const EPREUVE=path.resolve(__dirname,'..','..','expert',E0);
let t=fs.readFileSync(EPREUVE,'utf8').replace(/^#![^\n]*\n/,'\n');
const une=(cherche,remplace,nom)=>{const k=t.split(cherche).length-1;if(k!==1){process.stderr.write('rejouer.js : « '+nom+' » apparait '+k+' fois dans epreuve.js, il en faut une\n');process.exit(1);}t=t.replace(cherche,()=>remplace);};
/* 1. la trace, posee APRES la main de robot (elle remet vue.t exact avant d'appeler le cerveau) : on note ce que le cerveau a vraiment vu */
une("const sortie={graine:GRAINE,",
`const TRACE9=opt('trace',null),TR9={fil:[],anneau:[],engages:[],N:+opt('anneau',400)};
if(TRACE9){const d8=C.decide;C.decide=function(vue){const o=d8.call(C,vue);
  try{const vg=vue.virage,tn=vue.tenue,f=vue.vol,p=f&&f.proche,n1=x=>typeof x==='number'?Math.round(x*100)/100:null;
    /* [image, vol?, carte, s, lat, cap, vitesse, nitro demandee, manche demande, s avant le bord (si la route lache), cote du bord,
       virage : d, sens x rayon, vSure ; en vol : lat et haut par rapport a la route la plus proche ; volant ou ligne de l'ordre ; dessous ; volant en cours ; couloir ici] */
    TR9.fil.push([vue.image,vue.mode==='vol'?1:0,vue.carte,Math.round(vue.s||0),n1(vue.lat),n1(vue.cap),n1(vue.vitesse),o&&o.nitro?1:0,o&&o.manche||0,
      tn&&tn.tient===false?n1(tn.t):null,tn&&tn.tient===false?tn.cote:null,vg?vg.d:null,vg?vg.sens*vg.rayon:null,vg?vg.vSure:null,p?n1(p.lat):null,p?n1(p.haut):null,
      o&&typeof o.volant==='number'?n1(o.volant):null,o&&typeof o.ligne==='number'?n1(o.ligne):null,vue.dessous?1:0,n1(vue.volant),vue.mur&&vue.mur.ici?1:0]);
    TR9.anneau.push(JSON.stringify({vue:vue,ordre:o}));if(TR9.anneau.length>TR9.N)TR9.anneau.shift();
    /* les raccourcis ENGAGES de toute la course (un ordre « volant » plein avec « ensuite », au sol) : ce que les deux sorties promettaient a cette vue */
    if(vue.mode!=='vol'&&o&&typeof o.volant==='number'&&Math.abs(o.volant)===1&&o.ensuite){
      const court=X=>X?(Array.isArray(X.rayons)?{t:X.t,rayons:X.rayons.map(r=>r?{m:r.m,issue:r.issue,cause:r.cause,t:r.t,gain:r.gain,axe:r.axe,cible:r.cible,lat:r.lat,dessous:r.dessous?1:0}:null)}:{issue:X.issue,t:X.t}):null;
      const S9=vue.sorties||null;
      TR9.engages.push({image:vue.image,carte:vue.carte,s:Math.round(vue.s||0),cote:o.volant,lat:n1(vue.lat),cap:n1(vue.cap),vitesse:n1(vue.vitesse),dessous:vue.dessous?1:0,
        gauche:court(S9&&S9.gauche),droite:court(S9&&S9.droite)});}
    }catch(e){}
  return o;};}
const sortie={graine:GRAINE,`,'la declaration de sortie');
/* 2. l'ecriture, juste avant la fin */
une("ecrire(ligne+'\\n');\nprocess.exit(0);",
`if(TRACE9){fs.mkdirSync(path.dirname(path.resolve(TRACE9)),{recursive:true});
  fs.writeFileSync(TRACE9,JSON.stringify({graine:GRAINE,pilote:opt('pilote'),shaPilote:sortie.shaPilote,morte:sortie.morte,cause:sortie.cause,tFin:sortie.tFin,phaseFin:sortie.phaseFin,
    mort:sortie.mort,avantMort:sortie.avantMort,horloge:sortie.horloge?{t:sortie.horloge.t}:null,routes:sortie.routes.map(r=>({t:r.t,carte:r.carte,L:r.L,zones:r.zones})),
    fil:TR9.fil,engages:TR9.engages,anneau:TR9.anneau.map(x=>JSON.parse(x))})+'\\n');}
ecrire(ligne+'\\n');
process.exit(0);`,'la fin de l epreuve');
const m=new Module(EPREUVE,module);m.filename=EPREUVE;m.paths=Module._nodeModulePaths(path.dirname(EPREUVE));
m._compile(t,EPREUVE);
