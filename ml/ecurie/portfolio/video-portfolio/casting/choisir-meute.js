/* (6/12/2026, casting de la video portfolio) CHOISIR UNE MEUTE : parmi les courses EXACTES d'un vivier (le .jsonl d'un lot de jouer-lot.js) sur une
   graine, garder N pilotes qui font ensemble les plus beaux moments sur la route 0 (la seule commune), sans clones.
   Methode : les pilotes « obliges » d'abord (--obliges a,b : les barreaux de l'echelle), puis, un par un, celui qui fait le plus monter la note
   du groupe (detecteur moments.js) : note = meilleure fenetre de 20 s + 0,3 x note totale + 0,5 x meilleure fenetre de 6 s - 2 x secondes de
   clones. Cette formule est un choix du casting (« les images les plus spectaculaires d'abord », Sacha, 6/12), pas une mesure.
   usage (racine du depot, VIDEO_LABO pose) :
     node ml/ecurie/portfolio/video-portfolio/casting/choisir-meute.js --lot <labo>/lots/<nom>.jsonl --labo <labo> --graine 6000740 --n 16
        [--obliges main-lente,temoin,champion-ryzen,fleche-tenue] [--sortie <scene.json>]
   La sortie (scene.json) est la liste a commiter : graine, jeu, chaque pilote (id, nom, fichier du pilote, rejeu, palier, ce qu'il fait sur la
   route 0), les moments avec leur temps (temps de l'enregistrement) et la note. */
'use strict';
const fs=require('fs'),path=require('path'),M=require('./moments');
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
const LABO=path.resolve(opt('labo','.')),G=+opt('graine'),NB=+opt('n',16),OBL=(opt('obliges','')||'').split(',').filter(Boolean);
/* --exclus a,b : des pilotes a ne pas prendre (les clones du temoin, qui roulent a moins de 2 m de lui : on ne verrait qu'une voiture) */
const EXC=(opt('exclus','')||'').split(',').filter(Boolean);
const lignes=fs.readFileSync(opt('lot'),'utf8').trim().split('\n').map(l=>JSON.parse(l)).filter(x=>x.graine===G&&x.exacte&&!x.erreur).filter(x=>!EXC.includes(x.id));
const vu=new Set(),C=[];for(const x of lignes.reverse())if(!vu.has(x.id)){vu.add(x.id);C.push(x);}
const P=C.map(x=>M.charger(path.join(LABO,x.trajectoire)));
const evaluer=idx=>{const pistes=M.poser(idx.map(i=>P[i]),{route:0,noms:idx.map(i=>C[i].id)}),mo=M.chercher(pistes,{route:0}),n=M.noter(mo,pistes);
  return {score:n.fenetre20.note+0.3*n.note+0.5*n.fenetre6.note-2*n.clones_s,note:n,moments:mo,pistes:pistes};};
let pris=OBL.map(o=>C.findIndex(c=>c.id===o)).filter(i=>i>=0);
if(pris.length<OBL.length)console.error('obliges absents du vivier exact : '+OBL.filter(o=>!C.some(c=>c.id===o)).join(', '));
while(pris.length<Math.min(NB,C.length)){let best=null;
  for(let i=0;i<C.length;i++){if(pris.includes(i))continue;const e=evaluer(pris.concat([i]));if(!best||e.score>best.e.score)best={i:i,e:e};}
  pris.push(best.i);console.error('+ '+C[best.i].id+' -> '+best.e.score.toFixed(1)+' (clones '+best.e.note.clones_s+' s)');}
const fin=evaluer(pris);
/* ce que chacun fait sur la route 0 : jusqu'ou il va, comment il en sort, ses vols, figures, raccourcis */
const fait=k=>{const p=fin.pistes[k],c=p.partie,ev=c.ev||[],mo=fin.moments.filter(m=>m.qui.includes(k));
  const rt=ev.find(e=>e[1]==='route'),mort=ev.find(e=>e[1]==='mort'&&(!rt||e[0]<rt[0]));
  return {sortie_route0:mort?{t:mort[0],comment:'mort ('+mort[2]+')'}:rt?{t:rt[0],comment:'portail vers '+rt[3]}:{t:null,comment:'toujours sur la route 0 a la fin'},
    moments:Object.entries(mo.reduce((a,m)=>(a[m.type]=(a[m.type]||0)+1,a),{})).map(([k,v])=>k+' '+v).join(', ')};};
const sortie={scene:opt('nom','meute-tout-public'),graine:G,carte:P[pris[0]].partie.routes[0].carte,meteo:P[pris[0]].partie.routes[0].meteo,
  longueur_route0_m:P[pris[0]].partie.routes[0].L,jeu:C[pris[0]].jeu,jeu_sha:C[pris[0]].jeu_sha,regime:'allege',
  regle:'seule la route 0 est commune a toutes les voitures ; les temps sont ceux de l\'enregistrement (0 = depart) ; toutes les voitures partent ensemble au temps 0',
  choix:'choisir-meute.js : obliges '+(OBL.join(', ')||'aucun')+', puis le pilote qui fait le plus monter la note du groupe',
  note:fin.note,
  pilotes:pris.map((i,k)=>Object.assign({k:k,id:C[i].id,nom:C[i].nom,pilote:C[i].pilote,main:C[i].main,rejeu:'$VIDEO_LABO/casting/'+path.relative(path.join(process.env.VIDEO_LABO||'',"casting"),LABO)+'/'+C[i].rejeu,
    controle:{exacte:C[i].exacte,empreinte:C[i].empreinte,images:C[i].images},course_jouee:{tmax_s:C[i].tmax,palier:C[i].palier,duree_s:C[i].duree_s,cause:C[i].cause}},fait(k))),
  moments:fin.moments.map(m=>Object.assign({},m,{qui:m.qui.map(k=>pris[k]===undefined?k:C[pris[k]].id),haut:m.haut!=null?C[pris[m.haut]].id:undefined,bas:m.bas!=null?C[pris[m.bas]].id:undefined}))};
if(opt('sortie',null))fs.writeFileSync(opt('sortie'),JSON.stringify(sortie,null,1));
console.log(JSON.stringify(fin.note));
for(const p of sortie.pilotes)console.log(String(p.k).padStart(2),p.id.padEnd(18),('palier '+p.course_jouee.palier).padEnd(10),String(p.sortie_route0.t).padStart(6),p.sortie_route0.comment.padEnd(24),p.moments);
