#!/usr/bin/env node
/* ===== LE PREMIER REMPLISSAGE DU PAQUET (10/12/2026) =====
   Consigne de Sacha, 10/12 : « Remplis-le tout de suite avec les meilleurs champions actuels (l'expert 892c70a351e4 et le champion tout
   public a87c5c961f95 depuis origin/evolution-ryzen) pour que le jeu sur le Ryzen puisse les charger immediatement. »
   Ce script garde la trace exacte de ce qui a ete pose et d'ou viennent les chiffres. Il lit :
     · l'expert : ml/ecurie/expert/etat-xeon-mine/ (la pepiniere de la mine du Xeon, hors depot) ;
     · le tout public : la branche origin/evolution-ryzen (git show, rien n'est extrait dans le dossier de travail).
   Ces deux fiches entrent PAR CONSIGNE, sans duel : il n'y avait pas de titulaire a battre. Les suivantes passent par le banc (usine.js).
   usage (une fois, sur le Xeon, apres git fetch origin evolution-ryzen) : node ml/usine/remplir-2026-12-10.js */
'use strict';
const fs=require('fs'),path=require('path'),cp=require('child_process');
const U=require('./commun'),P=require('./paquet'),{RACINE,Gn}=U;
const git=a=>cp.execFileSync('git',a,{cwd:RACINE,encoding:'utf8',maxBuffer:64*1024*1024});
const lignesDe=t=>t.split('\n').filter(s=>s.trim()).map(s=>{try{return JSON.parse(s);}catch(e){return null;}}).filter(Boolean);
const consigne={quoi:'installation par consigne',raison:'premier remplissage demande par Sacha le 10/12/2026 ; aucun titulaire a battre',banc:null};

/* ---------- L'EXPERT ---------- */
{
  const E=path.join(RACINE,'ml','ecurie','expert'),etat=path.join(E,'etat-xeon-mine'),id='892c70a351e4';
  const nom=fs.readdirSync(path.join(etat,'champions')).filter(f=>f.endsWith('-'+id+'.json'))[0];
  const C=JSON.parse(fs.readFileSync(path.join(etat,'champions',nom),'utf8')),texte=fs.readFileSync(path.join(etat,'champions',nom.replace(/\.json$/,'.js')),'utf8');
  const cfg=JSON.parse(fs.readFileSync(path.join(E,'config-mine.json'),'utf8'));
  if(Gn.shaPilote(texte)!==C.sha)throw new Error('expert : le texte du champion n\'a pas l\'empreinte de sa fiche');
  if(P.idRetouches(cfg)!==C.retouches)throw new Error('expert : config-mine.json n\'a plus les retouches du champion');
  /* ses chiffres, lus dans les journaux de la pepiniere (la derniere ligne de chaque generation fait foi) */
  const gens=U.lireLignes(path.join(etat,'generations.jsonl')),G=gens[gens.length-1],ch=G.champion;
  if(ch.id!==id)throw new Error('expert : le champion de la pepiniere n\'est plus '+id);
  const coffre=U.lireLignes(path.join(etat,'coffre.jsonl')),co=coffre.filter(l=>l.id===id).pop(),depart=coffre.filter(l=>l.generation===0).pop(),avant=coffre.filter(l=>l.id==='821876a13d8c').pop();
  const sacre=U.lireLignes(path.join(etat,'validations.jsonl')).filter(l=>l.pretendant===id&&l.decision==='sacre').pop();
  const ic=U.byar(ch.morts,ch.minutes),icC=U.byar(co.morts,co.minutes),src='ml/ecurie/expert/etat-xeon-mine/';
  const mesures=[
    {quoi:'morts par minute au palier 30, dans la grotte seulement (toutes ses epreuves d\'entrainement et de validation)',valeur:ch.parMin,unite:'mort/min',fourchette95:ic,epreuves:ch.n,morts:ch.morts,minutes:ch.minutes,
      source:src+'generations.jsonl, generation '+G.generation,date:G.date},
    {quoi:'vie moyenne au palier 30 dans la grotte',valeur:U.r2(ch.minutes*60/ch.n),unite:'s',epreuves:ch.n,source:src+'generations.jsonl, generation '+G.generation,date:G.date},
    {quoi:'coffre de la pepiniere (16 grottes jamais utilisees pour choisir), morts par minute',valeur:co.parMin,unite:'mort/min',fourchette95:icC,epreuves:co.n,morts:co.morts,minutes:co.minutes,
      source:src+'coffre.jsonl',date:co.date,
      aLire:'sur ce meme coffre le pilote de depart fait '+depart.parMin+' et le champion d\'avant (821876a13d8c) '+avant.parMin+' : avec '+co.n+' epreuves l\'ecart entre les deux derniers champions n\'est pas tranche'},
    {quoi:'sacre contre le champion d\'avant, sur des graines jamais vues : rapport des morts par minute',valeur:sacre.rapport,unite:'rapport',p:sacre.p,graines:sacre.graines,
      source:src+'validations.jsonl, generation '+sacre.generation,date:sacre.date}
  ];
  const f=P.fiche({niveau:'expert',id,palierVise:30,texte,genome:C.genome,reglagesExpert:C.x,
    main:{type:'robot',decision:C.main.decision,appui:C.main.appui,aLire:'une decision toutes les 3 images (20 par seconde), une touche tenue ou relachee 2 images au moins'},
    fabrication:{genre:'expert',config:'ml/ecurie/expert/config-mine.json',retouches:C.retouches},
    mesures,
    origine:{filiere:'expert',selection:'pepiniere de la mine (toutes les routes apres le premier portail sont des grottes), sur le Xeon',epoque:G.epoque,generationDuSacre:C.generation,
      limite:'selectionne dans la grotte seulement ; jamais mesure sur toutes les maps a l\'epreuve generale au moment de la pose'},
    promotion:consigne});
  const r=P.poser(f,texte,Object.assign({filiere:'expert'},consigne));
  console.log('expert      : '+id+' pose ('+(r.ancien?'a la place de '+r.ancien:'premiere fiche')+') — '+U.fr(ch.parMin)+' mort/min dans la grotte ('+ch.n+' epreuves), coffre '+U.fr(co.parMin));
}

/* ---------- LE TOUT PUBLIC ---------- */
{
  const B='origin/evolution-ryzen',D='ml/evolution/',id='a87c5c961f95';
  const commit=git(['log','-1','--format=%h %cI',B]).trim();
  const pop=JSON.parse(git(['show',B+':'+D+'etat/population.json']));
  if(pop.champion.id!==id)throw new Error('tout public : le champion du Ryzen n\'est plus '+id+' (c\'est '+pop.champion.id+')');
  const v=pop.vivants.find(x=>x.id===id),texte=git(['show',B+':'+D+pop.champion.fichier]),C=JSON.parse(git(['show',B+':'+D+pop.champion.fichier.replace(/\.js$/,'.json')]));
  if(Gn.shaPilote(texte)!==v.shaPilote)throw new Error('tout public : le texte du champion n\'a pas l\'empreinte de la population');
  const G=lignesDe(git(['show',B+':'+D+'etat/generations.jsonl'])).pop(),ch=G.champion,co=lignesDe(git(['show',B+':'+D+'etat/coffre.jsonl'])).pop();
  if(ch.id!==id||co.champion.id!==id)throw new Error('tout public : les journaux ne parlent pas de '+id);
  const src=B+' ('+commit.split(' ')[0]+') : '+D+'etat/';
  const mesures=[
    {quoi:'palier moyen atteint en course naturelle (ou il meurt en moyenne ; ce n\'est PAS « tient le palier »)',valeur:U.r2(ch.a),unite:'palier',courses:ch.n,source:src+'generations.jsonl, generation '+G.generation,date:G.date},
    {quoi:'note de la selection F = palier + 1,5 x figures en l\'air/min + 1,5 x raccourcis/min (plafonnes)',valeur:U.r2(ch.F),unite:'F',erreurType:U.r2(ch.se_F),courses:ch.n,source:src+'generations.jsonl, generation '+G.generation,date:G.date},
    {quoi:'figures en l\'air par minute',valeur:U.r2(ch.figures),unite:'/min',courses:ch.n,source:src+'generations.jsonl, generation '+G.generation,date:G.date},
    {quoi:'raccourcis par minute',valeur:U.r2(ch.raccourcis),unite:'/min',courses:ch.n,source:src+'generations.jsonl, generation '+G.generation,date:G.date},
    {quoi:'coffre de la selection (40 graines jamais utilisees pour choisir) : palier moyen',valeur:co.champion.palierMoyen,unite:'palier',courses:co.champion.n,
      source:src+'coffre.jsonl, generation '+co.generation,date:co.date,aLire:'le temoin (le bot officiel c0025) y fait '+co.temoin.palierMoyen+' : ecart +'+co.diff.palier+' palier'},
    {quoi:'sacre contre le champion d\'avant ('+C.precedent+'), sur des graines jamais vues : ecart de note F',valeur:U.r2(C.validation.dF),unite:'F',erreurType:U.r2(C.validation.se_dF),graines:C.validation.graines.length,
      source:B+' : '+D+pop.champion.fichier.replace(/\.js$/,'.json'),date:C.date}
  ];
  const f=P.fiche({niveau:'tout-public',id,palierVise:Math.round(ch.a),texte,genome:v.genome,
    main:{type:'humain',decision:6,appui:4,aLire:'les limites d\'une main (ml/bot/doigts.js, HUMAIN) et le profil ecrit dans le pilote : rien a regler'},
    fabrication:{genre:'public'},
    mesures,
    origine:{filiere:'public',selection:'la selection des bots (ml/evolution), sur le Ryzen',epoque:G.epoque,generationDuSacre:pop.champion.depuis,commit:commit,
      limite:'un seul niveau tout public existe aujourd\'hui ; a main humaine, aucun bot mesure ne tient un palier au-dessus de 6 (ml/ecurie/ECHELLE.md)'},
    promotion:consigne});
  const r=P.poser(f,texte,Object.assign({filiere:'public'},consigne));
  console.log('tout-public : '+id+' pose ('+(r.ancien?'a la place de '+r.ancien:'premiere fiche')+') — palier moyen '+U.fr(U.r2(ch.a))+' ('+ch.n+' courses), coffre '+U.fr(co.champion.palierMoyen));
}
const V=P.verifier();console.log('\nLE PAQUET ('+U.rel(P.PAQUET)+') :\n'+V.lignes.join('\n')+'\n'+(V.ok?'tout est bon':'⚠ DES PROBLEMES'));
process.exit(V.ok?0:1);
