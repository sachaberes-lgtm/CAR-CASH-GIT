#!/usr/bin/env node
/* ===== LES DONNEES DES SCHEMAS ANIMES DU CHAPITRE 4 (2026-12-06, session ch4) =====
   Lit $VIDEO_LABO/ch4/donnees/donnees.json (fait par ../donnees/extraire.js, commit fige e7c4db25e) et ecrit donnees-anim.js,
   petit et commite : tout ce que les schemas affichent vient de la (aucun nombre ecrit a la main dans ch4.js).
   Usage : VIDEO_LABO=… node faire-donnees-anim.js */
'use strict';
const fs=require('fs'),path=require('path');
const LABO=process.env.VIDEO_LABO;if(!LABO)throw new Error('VIDEO_LABO manquant');
const D=JSON.parse(fs.readFileSync(path.join(LABO,'ch4','donnees','donnees.json'),'utf8'));
const TEMOIN=D.generations[0].champion.id;   /* a la generation 0, le champion est le temoin */
const r=(x,n)=>x==null?null:+(+x).toFixed(n);

/* 1. LE GENOME DU CHAMPION : 441 nombres, dans l'ordre, avec leur famille */
const c=D.genomes.champion;
const nombres=c.genes.map(g=>({c:g.cle,f:g.famille,v:g.valeur}))
  .concat(c.teteRayon.poids.map((v,i)=>({c:'WV'+i,f:'voler',v,reseau:1})))
  .concat(c.teteSol.poids.map((v,i)=>({c:'WS'+i,f:'reseau',v,reseau:1})));
/* la mutation montree (P6b) : un gene de la naissance du champion, avant -> apres (genome : champ mutes de population.json) */
const MUT='figHaut';
const mut=c.mutes.find(m=>m.cle===MUT);

/* 2. LES GRILLES : les 26 de chaque generation 1 a 8, rangees par leur vraie note, et les naissances de la suivante */
function grille(g){
  const G=D.generations[g],N=D.generations[g+1];
  const champ=G.champion&&G.champion.id;
  const tous=G.classes.map(x=>Object.assign({},x,{renvoye:false})).concat(G.renvoyesNotes.map(x=>Object.assign({},x,{renvoye:true})))
    .sort((a,b)=>b.F-a.F);
  const rang={};tous.forEach((x,i)=>rang[x.id]=i);
  return {generation:g,bots:tous.map(x=>({id:x.id.slice(0,8),F:r(x.F,2),palier:r(x.palier,1),ne:x.ne,renvoye:x.renvoye,
      nouveau:x.ne===g,temoin:x.id===TEMOIN,
      champion:x.id===champ})),
    naissances:N?N.naissances.map(n=>({id:n.id.slice(0,8),origine:n.origine,parents:n.parents.map(p=>rang[p]===undefined?-1:rang[p])})):[]};
}
const grilles=[];for(let g=1;g<=8;g++)grilles.push(grille(g));

/* 3. LA SUITE DES GENERATIONS (compteur, pose longue) : pour chaque generation, le palier estime du premier classe et du meneur, la date,
   et si son pilote de tete (le meneur, sinon le premier classe) est NOUVEAU : la pose longue ne trace qu'une fois chaque pilote
   (verdict v1 : « le meme pilote refait exactement la meme course »). */
const vus=new Set();
const suite=D.generations.map(G=>{const tete=(G.meneur||G.classes[0]).id, neuf=vus.has(tete)?0:1;vus.add(tete);
  return [G.generation,r(G.classes[0].palier,2),G.meneur?r(G.meneur.palier,2):null,G.date.slice(0,16),neuf,tete.slice(0,12)];});

/* 4. LES CINQ DE L'EVOLUTION (DECOUPAGE.md § 5) : generations 1, 10, 50, 100 et la derniere. Le pilote retenu sera LE MEILLEUR DE LA
   GENERATION SUR LA GRAINE DU TOURNAGE (le casting rejoue ses 26) ; en attendant, le pilote de tete (meneur, sinon premier classe), PROVISOIRE. */
const derniere=D.generations[D.generations.length-1];
const cinq=[1,10,50,100,derniere.generation].map(g=>{const G=D.generations[g],m=G.meneur||G.classes[0];
  return{gen:g,id:m.id.slice(0,12),palier:r(m.palier,2),n:m.n,role:G.meneur?'meneur':'premier classe',provisoire:1};});
const T=D.totaux;
const out={source:D.source.commit,familles:D.familles,nNombres:nombres.length,
  totaux:{heures:T.heures,derniere:T.derniereGeneration,generations:T.generationsFinies,courses:T.coursesJouees,jours:Math.round(T.jours),debit24h:T.debit24h_h,
    nes:T.nes,renvoyes:T.renvoyes,surLaRoute:D.regles.surLaRoute,enfants:D.regles.enfantsParGeneration,courseParBot:D.regles.grainesParGeneration},
  champion:{id:c.id,ne:c.ne,origine:c.origine},mutation:{cle:MUT,avant:mut.avant,apres:mut.apres,index:nombres.findIndex(n=>n.c===MUT)},
  nombres:nombres.map(n=>[n.f[0],r(n.v,4)]),noms:nombres.map(n=>n.c),grilles,suite,cinq};
const texte='/* fait par faire-donnees-anim.js depuis '+D.source.branche+' '+D.source.commit.slice(0,9)+' : ne pas editer */\nwindow.CH4='+JSON.stringify(out)+';\n';
fs.writeFileSync(path.join(__dirname,'donnees-anim.js'),texte);
console.log('donnees-anim.js',texte.length,'octets ;',nombres.length,'nombres ; grilles',grilles.map(g=>g.bots.length).join(','),'; suite',suite.length,
  '; mutation',MUT,mut.avant,'->',mut.apres,'; cinq',JSON.stringify(cinq));
