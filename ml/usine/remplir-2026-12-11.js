#!/usr/bin/env node
/* ===== LE PAQUET REPUBLIE AVEC LE NOUVEAU CHAMPION TOUT PUBLIC (11/12/2026) =====
   Ordre du 11/12 (tableau de bord des sessions, accord de Sacha) : « republier ml/paquet/ avec le tout public 81d95bc8ff16 (Ryzen) et
   l'expert 892c70a351e4 ». L'expert ne change pas (il est deja le titulaire). Le tout public 81d95bc8ff16 a ete sacre par la selection du
   Ryzen a la generation 319 contre a87c5c961f95, le titulaire du paquet ; ce PC n'a pas l'etat du Ryzen : le genome et le pilote sont lus
   sur la branche origin/evolution-ryzen (git show, rien n'est extrait dans le dossier de travail).
   Cette fiche entre PAR CONSIGNE, comme le 10/12 : le duel du banc de l'usine n'a pas ete joue avant la pose. Sa mesure sur le coffre du
   paquet se fait ensuite (usine mesurer public) et s'ajoute a la fiche. L'ancienne fiche est gardee dans ml/paquet/historique/tout-public/.
   usage (une fois, apres git fetch origin evolution-ryzen) : node ml/usine/remplir-2026-12-11.js */
'use strict';
const cp=require('child_process');
const U=require('./commun'),P=require('./paquet'),{RACINE,Gn}=U;
const git=a=>cp.execFileSync('git',a,{cwd:RACINE,encoding:'utf8',maxBuffer:256*1024*1024});
const lignesDe=t=>t.split('\n').filter(s=>s.trim()).map(s=>{try{return JSON.parse(s);}catch(e){return null;}}).filter(Boolean);
const B='origin/evolution-ryzen',D='ml/evolution/',id='81d95bc8ff16',ancienId='a87c5c961f95';
const consigne={quoi:'installation par consigne',raison:'ordre du 11/12/2026 (tableau de bord des sessions, accord de Sacha) : le champion tout public du Ryzen '+id+', sacre a la generation 319 contre '+ancienId+', remplace '+ancienId+' ; le duel du banc de l\'usine n\'a pas ete joue avant la pose',banc:null};

const titulaire=P.lire('tout-public');
if(titulaire&&titulaire.id===id){console.log('tout-public : '+id+' est deja le titulaire du paquet, rien a faire');}
else{
  if(titulaire&&titulaire.id!==ancienId)throw new Error('tout public : le titulaire du paquet n\'est pas '+ancienId+' (c\'est '+titulaire.id+') : je ne pose rien par-dessus');
  const commit=git(['log','-1','--format=%h %cI',B]).trim();
  const pop=JSON.parse(git(['show',B+':'+D+'etat/population.json']));
  if(pop.champion.id!==id)throw new Error('tout public : le champion du Ryzen n\'est plus '+id+' (c\'est '+pop.champion.id+')');
  const v=pop.vivants.find(x=>x.id===id);if(!v)throw new Error('tout public : '+id+' n\'est pas dans la population publiee');
  const texte=git(['show',B+':'+D+pop.champion.fichier]),C=JSON.parse(git(['show',B+':'+D+pop.champion.fichier.replace(/\.js$/,'.json')]));
  if(Gn.shaPilote(texte)!==v.shaPilote||C.shaPilote!==v.shaPilote||C.id!==id)throw new Error('tout public : le texte du champion n\'a pas l\'empreinte de la population');
  if(Gn.idDe(v.genome)!==id)throw new Error('tout public : le genome publie n\'a pas l\'identifiant '+id);
  /* le genome redonne-t-il ce pilote ici, avec le modele.js de ce dossier ? (le paquet le controle aussi, apres la pose) */
  if(Gn.shaPilote(P.textePublic(v.genome))!==v.shaPilote)throw new Error('tout public : sur ce PC le genome ne redonne pas le pilote publie (modele.js different ?)');
  if(C.precedent!==ancienId)throw new Error('tout public : ce champion n\'a pas ete sacre contre '+ancienId+' (precedent : '+C.precedent+')');
  const gens=lignesDe(git(['show',B+':'+D+'etat/generations.jsonl'])),G=gens[gens.length-1],ch=G.champion;
  const co=lignesDe(git(['show',B+':'+D+'etat/coffre.jsonl'])).filter(l=>l.champion&&l.champion.id===id).pop();
  if(ch.id!==id||!co)throw new Error('tout public : les journaux publies ne parlent pas de '+id);
  const src=B+' ('+commit.split(' ')[0]+') : '+D+'etat/',srcG=src+'generations.jsonl, generation '+G.generation;
  const mesures=[
    {quoi:'palier moyen atteint en course naturelle (ou il meurt en moyenne ; ce n\'est PAS « tient le palier »)',valeur:U.r2(ch.a),unite:'palier',courses:ch.n,source:srcG,date:G.date},
    {quoi:'note de la selection F = palier + 1,5 x figures en l\'air/min + 1,5 x raccourcis/min (plafonnes)',valeur:U.r2(ch.F),unite:'F',erreurType:U.r2(ch.se_F),courses:ch.n,source:srcG,date:G.date},
    {quoi:'figures en l\'air par minute',valeur:U.r2(ch.figures),unite:'/min',courses:ch.n,source:srcG,date:G.date},
    {quoi:'raccourcis par minute',valeur:U.r2(ch.raccourcis),unite:'/min',courses:ch.n,source:srcG,date:G.date},
    {quoi:'coffre de la selection (40 graines jamais utilisees pour choisir) : palier moyen',valeur:co.champion.palierMoyen,unite:'palier',courses:co.champion.n,
      source:src+'coffre.jsonl, generation '+co.generation,date:co.date,
      aLire:'le temoin (le bot officiel c0025) y fait '+co.temoin.palierMoyen+' : ecart +'+co.diff.palier+' palier ; le titulaire d\'avant ('+ancienId+') y faisait '+
        ((titulaire&&(titulaire.mesures.find(m=>/^coffre de la selection/.test(m.quoi))||{}).valeur)||'?')+' (mesure a une autre generation, memes graines)'}
  ];
  const V=C.validation||pop.derniereValidation||null;
  if(V&&typeof V.dF==='number')mesures.push({quoi:'sacre contre le champion d\'avant ('+C.precedent+'), sur des graines jamais vues : ecart de note F',valeur:U.r2(V.dF),unite:'F',erreurType:U.r2(V.se_dF),
    graines:Array.isArray(V.graines)?V.graines.length:V.graines,
    aLire:typeof V.dPalier==='number'?'sur ces memes graines, ecart de palier moyen : +'+U.r2(V.dPalier)+' +- '+U.r2(V.se_dPalier)+' ; mesure par la selection du Ryzen, pas par le banc de l\'usine':undefined,source:B+' : '+D+pop.champion.fichier.replace(/\.js$/,'.json'),date:C.date});
  const f=P.fiche({niveau:'tout-public',id,palierVise:Math.round(ch.a),texte,genome:v.genome,
    main:{type:'humain',decision:6,appui:4,aLire:'les limites d\'une main (ml/bot/doigts.js, HUMAIN) et le profil ecrit dans le pilote : rien a regler'},
    fabrication:{genre:'public'},
    mesures,
    origine:{filiere:'public',selection:'la selection des bots (ml/evolution), sur le Ryzen',epoque:C.epoque,generationDuSacre:C.generation,commit:commit,
      limite:'un seul niveau tout public existe aujourd\'hui ; ses chiffres viennent de la selection du Ryzen ('+ch.n+' courses depuis son sacre) ; a main humaine, aucun bot mesure ne tient un palier au-dessus de 6 (ml/ecurie/ECHELLE.md)'},
    promotion:consigne});
  const r=P.poser(f,texte,Object.assign({filiere:'public'},consigne));
  console.log('tout-public : '+id+' pose ('+(r.ancien?'a la place de '+r.ancien:'premiere fiche')+') — palier moyen '+U.fr(U.r2(ch.a))+' ('+ch.n+' courses), coffre de la selection '+U.fr(co.champion.palierMoyen)+
    (V&&typeof V.dF==='number'?', sacre dF +'+U.fr(U.r2(V.dF))+' +- '+U.fr(U.r2(V.se_dF)):''));
}
const expert=P.lire('expert');
console.log('expert      : '+(expert?expert.id+' (inchange)':'⚠ ABSENT'));
const V=P.verifier();console.log('\nLE PAQUET ('+U.rel(P.PAQUET)+') :\n'+V.lignes.join('\n')+'\n'+(V.ok?'tout est bon':'⚠ DES PROBLEMES'));
process.exit(V.ok&&expert&&expert.id==='892c70a351e4'?0:1);
