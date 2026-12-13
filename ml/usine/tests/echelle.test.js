#!/usr/bin/env node
/* ===== LES CONTROLES DU CHOIX DES BOTS (12/12/2026) : node ml/usine/tests/echelle.test.js =====
   ml/paquet/choisir.js sur une echelle fabriquee ici (aucune course, aucun fichier lu sauf choisir.js), puis, si elle existe, sur la vraie
   echelle du paquet. Ce qui est controle : un debutant recoit des bots faibles et un fort des bots forts ; la part de bots devant le joueur
   suit la difficulte demandee ; le niveau monte quand il gagne trop et descend quand il perd trop ; un barreau "paquet" suit le titulaire. */
'use strict';
const fs=require('fs'),path=require('path');
const Ch=require(path.join(__dirname,'..','..','paquet','choisir.js'));
let passes=0,rates=0;const ok=(c,t)=>{if(c)passes++;else{rates++;console.log('  RATE : '+t);}};
/* une echelle d'essai : 6 barreaux, 32 paliers chacun autour d'un centre */
const autour=(c,e)=>Array.from({length:32},(_,i)=>Math.max(1,Math.min(30,Math.round(c+e*((i*7)%11-5)/5))));
const E={format:'paquet-echelle-1',barreaux:[[1,'a',3],[2,'b',6],[3,'c',9],[4,'d',12],[5,'e',20]].map(x=>({rang:x[0],nom:x[1],id:'id-'+x[1],pilote:'echelle/pilotes/'+x[1]+'.js',main:{type:'humain',decision:6,appui:4},mesure:{palierMoyen:x[2],paliers:autour(x[2],3)}}))
  .concat([{rang:6,nom:'robot',paquet:'expert',main:{type:'robot',decision:3,appui:2},mesure:{id:'vieux',palierMoyen:30,paliers:Array(32).fill(30)}}])};
const I={bots:[{niveau:'expert',id:'neuf',pilote:'pilotes/expert-neuf.js'}]};
const moy=(B,k)=>B.reduce((s,b)=>s+b[k],0)/B.length;
/* 1. l'etat du joueur */
let e=Ch.etatNeuf();
ok(Ch.niveauJoueur(e)===5,'un joueur neuf est place au palier 5');
ok(Ch.niveauJoueur(12.5)===12.5,'un nombre est pris tel quel');
for(const p of [14,15,16,15,14,16,15,15])e=Ch.apresCourse(e,{palier:p});
ok(Math.abs(Ch.niveauJoueur(e)-13)<0.01,'8 courses autour de 15 : niveau 13 (tire vers 5 par deux courses fictives) : '+Ch.niveauJoueur(e));
for(let i=0;i<20;i++)e=Ch.apresCourse(e,{palier:15});
ok(e.paliers.length===8&&e.courses===28,'l\'etat ne garde que les 8 dernieres courses');
ok(JSON.stringify(Ch.apresCourse({n:'importe quoi'},{palier:7}).paliers)==='[7]','un etat illisible repart de neuf sans lever');
/* 2. le choix suit le niveau */
const faible=Ch.choisir(E,I,3,7),moyen=Ch.choisir(E,I,9,7),fort=Ch.choisir(E,I,20,7);
ok(faible.length===7&&moyen.length===7&&fort.length===7,'7 bots demandes, 7 rendus');
ok(moy(faible,'palierMoyen')<moy(moyen,'palierMoyen')&&moy(moyen,'palierMoyen')<moy(fort,'palierMoyen'),'plus le joueur est fort, plus les bots le sont ('+[faible,moyen,fort].map(b=>moy(b,'palierMoyen').toFixed(1)).join(' < ')+')');
for(const [nom,B] of [['faible',faible],['moyen',moyen],['fort',fort]])ok(Math.abs(moy(B,'chance')-0.5)<0.15,nom+' : en moyenne un bot sur deux devant lui ('+moy(B,'chance').toFixed(2)+')');
ok(new Set(moyen.map(b=>b.nom)).size>=3,'le choix melange au moins 3 barreaux ('+moyen.map(b=>b.nom).sort().join('')+')');
ok(JSON.stringify(Ch.choisir(E,I,9,7,{graine:4}))===JSON.stringify(Ch.choisir(E,I,9,7,{graine:4})),'meme joueur, meme graine : memes bots');
/* 3. la difficulte */
const f=moy(Ch.choisir(E,I,9,7,{difficulte:'facile'}),'chance'),d=moy(Ch.choisir(E,I,9,7,{difficulte:'difficile'}),'chance');
ok(f<moy(moyen,'chance')&&moy(moyen,'chance')<d,'facile < normal < difficile ('+f.toFixed(2)+' < '+moy(moyen,'chance').toFixed(2)+' < '+d.toFixed(2)+')');
ok(Ch.choisir(E,I,9,7,{sansRobot:true}).every(b=>b.main.type!=='robot'),'sansRobot : aucun bot a main de robot');
ok(Ch.choisir(E,I,9,0).length===0,'0 bot demande : liste vide');
/* 4. le decalage : il gagne trop -> plus dur ; il perd trop -> plus facile ; borne */
let g=Ch.etatNeuf();for(let i=0;i<3;i++)g=Ch.apresCourse(g,{palier:9,place:1,bots:7});
ok(g.decalage===1.5,'trois victoires : +1,5 palier ('+g.decalage+')');
let p=Ch.etatNeuf();for(let i=0;i<30;i++)p=Ch.apresCourse(p,{palier:9,place:8,bots:7});
ok(p.decalage===-Ch.REGLAGES.decalageMax,'trente dernieres places : le decalage s\'arrete a -'+Ch.REGLAGES.decalageMax);
let m=Ch.etatNeuf();m=Ch.apresCourse(m,{palier:9,place:4,bots:7});ok(m.decalage===0,'au milieu du classement : rien ne bouge');
ok(Ch.niveauJoueur(g)>Ch.niveauJoueur(p),'le gagnant est note plus haut que le perdant');
/* 5. un barreau "paquet" suit le titulaire */
const r=Ch.resoudre(E.barreaux[5],I);
ok(r.id==='neuf'&&r.pilote==='pilotes/expert-neuf.js'&&r.main.type==='robot','le barreau « paquet » prend le pilote du titulaire de index.json');
ok(r.aJour===false,'… et dit que sa mesure date d\'un autre pilote');
let leve=false;try{Ch.resoudre({nom:'x',paquet:'absent'},I);}catch(x){leve=true;}ok(leve,'un niveau absent de index.json leve une erreur claire');
leve=false;try{Ch.choisir({format:'autre'},I,5,3);}catch(x){leve=true;}ok(leve,'une echelle d\'un autre format est refusee');
/* 6. la vraie echelle du paquet, si elle est mesuree */
try{const P=path.join(__dirname,'..','..','paquet'),V=JSON.parse(fs.readFileSync(path.join(P,'echelle','echelle.json'),'utf8')),X=JSON.parse(fs.readFileSync(path.join(P,'index.json'),'utf8'));
  if(Ch.barreaux(V).length){for(const L of [3,8,12,20]){const B=Ch.choisir(V,X,L,7);ok(B.length===7&&B.every(b=>fs.existsSync(path.join(P,...b.pilote.split('/')))),'vraie echelle, joueur de palier '+L+' : 7 bots dont le pilote existe ('+B.map(b=>b.nom).sort().join(', ')+')');}
    ok(moy(Ch.choisir(V,X,4,7),'palierMoyen')<moy(Ch.choisir(V,X,20,7),'palierMoyen'),'vraie echelle : des bots plus forts pour un joueur plus fort');}
}catch(x){if(x.code!=='ENOENT')ok(false,'vraie echelle : '+x.message);}
console.log(passes+' controle(s) passe(s), '+rates+' rate(s)');process.exit(rates?1:0);
