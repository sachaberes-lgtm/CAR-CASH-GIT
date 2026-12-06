/* (6/12/2026, casting) CLASSER LES GRAINES : pour chaque graine, le detecteur de moments (moments.js) sur toutes les parties deja jouees de
   plusieurs pilotes, superposees sur la route 0 (la seule commune). Rien n'est joue : on lit des parties.
   usage : node ml/ecurie/portfolio/video-portfolio/casting/classer-graines.js <pilotes.json> [--sortie f.json] [--graines a,b,..]
   pilotes.json : {"pilotes":[{"nom":"temoin","parties":"<dossier ou <graine>.json.gz est la partie>"}, ...]} */
'use strict';
const fs=require('fs'),path=require('path'),M=require('./moments');
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
const C=JSON.parse(fs.readFileSync(A[0],'utf8'));
const graines=opt('graines',null)?opt('graines').split(',').map(Number):Array.from({length:48},(_,i)=>6000000+37*i);
const lignes=[];
for(const g of graines){
  const pris=C.pilotes.map(p=>({nom:p.nom,f:path.join(p.parties,g+'.json.gz')})).filter(p=>fs.existsSync(p.f));
  if(pris.length<2)continue;
  const pistes=M.poser(pris.map(p=>M.charger(p.f)),{route:0,noms:pris.map(p=>p.nom)}),mo=M.chercher(pistes,{route:0}),n=M.noter(mo,pistes);
  const carte=pistes[0].partie.routes[0];
  lignes.push({graine:g,carte:carte.carte,meteo:carte.meteo,L:carte.L,pilotes:pris.length,note:n});
}
lignes.sort((a,b)=>b.note.fenetre20.note-a.note.fenetre20.note);
if(opt('sortie',null))fs.writeFileSync(opt('sortie'),JSON.stringify(lignes,null,1));
for(const l of lignes){const c=l.note.compte;
  console.log(l.graine,(l.carte+'/'+l.meteo).padEnd(15),String(l.L).padStart(6),'| note',String(l.note.note).padStart(6),'| 20s',String(l.note.fenetre20.note).padStart(5),'@'+l.note.fenetre20.t0,
    '| 6s',String(l.note.fenetre6.note).padStart(5),'@'+l.note.fenetre6.t0,'| compact',l.note.compacite,'| commun',l.note.duree_commune_s+'s',
    '| dep',(c.depassement||0)+(c.depassement_serre||0),'grp',c.vol_groupe||0,'crois',c.croisement_air||0,'dessus',c.dessus||0,'racc',c.raccourci||0,'fig',c.figure_payee||0);}
