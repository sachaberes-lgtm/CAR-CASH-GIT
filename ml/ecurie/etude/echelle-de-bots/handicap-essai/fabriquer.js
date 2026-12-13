#!/usr/bin/env node
/* ===== LES SIX PILOTES DE L'ESSAI DU HANDICAP, FABRIQUES SANS ROULER (28/11/2026, etude « l'echelle de bots », le concepteur de l'essai ; complete par l'auteur des outils) =====
   Rien n'est modifie hors de ce dossier : ce fichier REQUIERT ml/evolution/genome.js (le texte du temoin c0025, ses genes), ml/bot/doigts.js
   (normaliserProfil : ce que la main fera vraiment du profil ecrit, en images de 1/60 s) et ml/bot/piloter.js (charger : le texte charge dans le bac,
   SANS jeu ouvert, comme au depart d'une course ; c'est lui qui lit le profil qu'emportera la main). Aucune course, aucun jeu ouvert.
   Une variante = UNE chose changee : soit un gene (pose comme le banc : ecrit, repare, verifie qu'il survit), soit le PROFIL que le pilote porte
   dans son texte (la constante PROFIL de modele.js, remplacee ici dans la COPIE du texte ; doigts.js n'est pas touche).
   Ce que fait la ligne de commande (en plus de la table) :
     · verifie que le temoin fabrique est, OCTET POUR OCTET, le pilote du temoin de la vague 1 du banc (ml/evolution/banc/etat/pilotes/6d76492dc893.js),
       genome 19e3767cc346 ;
     · ecrit les six textes dans pilotes/<nom>.js et la table variantes.json (nom, ce qui change en valeurs exactes, genome, empreinte du texte) ;
     · LA PREUVE « une seule molette » : pour chaque variante, (1) les lignes du texte qui different du temoin, (2) les genes qui different
       (toutes les cles du genome), (3) les champs du profil NORMALISE (celui que la main lira, sorti de piloter.charger) qui different.
       Une variante qui change autre chose que sa molette fait echouer le script (code de sortie 1).
   usage : node ml/ecurie/etude/echelle-de-bots/handicap-essai/fabriquer.js            (ecrit pilotes/, variantes.json, sortie-fabriquer.txt)
           require('./fabriquer').fabriquer('main-lente')                              -> {nom, texte, shaPilote, genes, profil}
   Piege Git Bash : chemins relatifs depuis la racine du depot, jamais /c/… */
'use strict';
const fs=require('fs'),path=require('path');
const RACINE=path.resolve(__dirname,'..','..','..','..','..'),EVO=path.join(RACINE,'ml','evolution');
const Cm=require(path.join(EVO,'commun')),Gn=require(path.join(EVO,'genome'));
const {normaliserProfil}=require(path.join(RACINE,'ml','bot','doigts'));
const CHANCE='chance:{prend:1,palierMin:REGLAGES.chancePalierMin}';
/* le PROFIL ecrit dans le texte : `plus` s'ajoute au modele (les champs non ecrits gardent la valeur du modele, doigts.js MODELES) */
const profilTexte=(modele,plus)=>'const PROFIL={\n  modele:\''+modele+'\',graine:1,\n'+(plus?'  '+plus+',\n':'')+'  '+CHANCE+'\n};';
/* molette : ce que la variante a le DROIT de changer. genes : les cles du genome ; profil : les chemins du profil normalise (prefixes). */
const VARIANTES={
  'temoin':     {dit:'c0025 tel que la selection l\'ecrit',genes:{},profil:null,molette:{genes:[],profil:[]}},
  'main-lente': {dit:'la reaction des quatre canaux, p10-p50-p90 en ms (clavier : volant 120-200-320, nitro 110-180-300, manche 150-240-380, geste 180-260-420)',genes:{},
                 profil:profilTexte('clavier','reaction:{volant:[180,300,480],nitro:[165,270,450],manche:[225,360,570],geste:[270,390,630]}'),
                 molette:{genes:[],profil:['reaction.']}},
  'fautes':     {dit:'un coup de volant sur cinq tenu 1,5 a 2,5 fois trop longtemps (erreur.sur ; clavier : 0)',genes:{},profil:profilTexte('clavier','erreur:{sur:0.2}'),
                 molette:{genes:[],profil:['erreur.sur']}},
  'nitro-decor':{dit:'la nitro gardee plus volontiers sur les maps a decor (gene nitroDecor, 1 chez c0025, borne haute 1,5)',genes:{nitroDecor:1.5},profil:null,
                 molette:{genes:['nitroDecor'],profil:[]}},
  'insiste':    {dit:'en vol, une facon qui ne sauve pas est tenue plus longtemps avant d\'en changer (gene tenirFacon, 0,35 s chez c0025)',genes:{tenirFacon:1.2},profil:null,
                 molette:{genes:['tenirFacon'],profil:[]}},
  'machine':    {dit:'la main d\'avant : aucune reaction, ni suivi, ni coups tires, nitro tenue (modele machine) ; la seconde chance reste',genes:{},profil:profilTexte('machine',null),
                 molette:{genes:[],profil:['modele','reaction.','suivi.','coups.','nitro.','geste.','drift.']}}};
const RE_PROFIL=/const PROFIL=\{\n[\s\S]*?\n\};/g;
const BANC_TEMOIN=path.join(EVO,'banc','etat','pilotes','6d76492dc893.js'),GENOME_TEMOIN='19e3767cc346',SHA_TEMOIN='6d76492dc893f368c66e53324314b209f8c13d9b';
function fabriquer(nom){
  const V=VARIANTES[nom];if(!V)throw new Error('variante inconnue : '+nom);
  const cfg=Cm.lireConfig(null),cfgT=Object.assign({},cfg,{temoin:'c0025'});
  const T=Gn.genomeTemoin(cfgT),g=JSON.parse(JSON.stringify(T));
  for(const k of Object.keys(V.genes)){if(!Gn.BORNES.some(b=>b.cle===k))throw new Error('gene inconnu : '+k);g.A[k]=V.genes[k];}
  Gn.reparer(g,cfgT);
  for(const k of Object.keys(V.genes))if(Math.abs(g.A[k]-V.genes[k])>1e-9)throw new Error(k+' ne survit pas a reparer : '+g.A[k]);
  const d=Gn.valider(g,cfgT);if(d)throw new Error('genome non conforme : '+d);
  let texte=Gn.ecrirePilote(g,{cfg:cfgT});
  const n=(texte.match(RE_PROFIL)||[]).length;if(n!==1)throw new Error('PROFIL : '+n+' bloc(s) trouve(s) dans le texte, il en faut un seul');
  if(V.profil)texte=texte.replace(RE_PROFIL,V.profil);
  /* le profil tel que la main le lira : le bloc PROFIL du texte, evalue avec le palier de seconde chance du genome */
  const bloc=texte.match(RE_PROFIL)[0].replace(/\/\*[\s\S]*?\*\//g,'');
  const brut=new Function('REGLAGES',bloc+'return PROFIL;')({chancePalierMin:g.A.chancePalierMin});
  return {nom:nom,dit:V.dit,genes:V.genes,genome:Gn.idDe(g),A:g.A,texte:texte,shaPilote:Gn.shaPilote(texte),brut:brut,profil:normaliserProfil(brut)};
}
/* le diff de deux textes, ligne par ligne (plus longue sous-suite commune) : rend les lignes retirees (-) et ajoutees (+), avec leur numero */
function diffLignes(a,b){
  const A=a.split('\n'),B=b.split('\n');let i0=0;while(i0<A.length&&i0<B.length&&A[i0]===B[i0])i0++;
  let fa=A.length,fb=B.length;while(fa>i0&&fb>i0&&A[fa-1]===B[fb-1]){fa--;fb--;}
  const X=A.slice(i0,fa),Y=B.slice(i0,fb),L=[];for(let i=0;i<=X.length;i++)L.push(new Int32Array(Y.length+1));
  for(let i=X.length-1;i>=0;i--)for(let j=Y.length-1;j>=0;j--)L[i][j]=X[i]===Y[j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
  const D=[];let i=0,j=0;
  while(i<X.length||j<Y.length){if(i<X.length&&j<Y.length&&X[i]===Y[j]){i++;j++;}
    else if(j<Y.length&&(i>=X.length||L[i][j+1]>=L[i+1][j])){D.push(['+',i0+j+1,Y[j]]);j++;}else{D.push(['-',i0+i+1,X[i]]);i++;}}
  return D;}
/* les feuilles d'un objet, a plat : {'reaction.volant': [...], ...} */
function aPlat(o,p,R){R=R||{};p=p||'';if(o!==null&&typeof o==='object'&&!Array.isArray(o)){for(const k of Object.keys(o))aPlat(o[k],p+(p?'.':'')+k,R);}else R[p]=o;return R;}
function ecartsObjets(a,b){const A=aPlat(a),B=aPlat(b),K=[...new Set(Object.keys(A).concat(Object.keys(B)))].sort();
  return K.filter(k=>JSON.stringify(A[k])!==JSON.stringify(B[k])).map(k=>({champ:k,temoin:A[k],variante:B[k]}));}
module.exports={VARIANTES,fabriquer,diffLignes,ecartsObjets,GENOME_TEMOIN,SHA_TEMOIN};
if(require.main===module){
  const {charger}=require(path.join(RACINE,'ml','bot','piloter'));
  const ms=q=>'['+[q[1],q[2],q[3]].map(x=>Math.round(x/.06)).join(' · ')+'] ms ('+[q[1],q[2],q[3]].join(' · ')+' images)';
  const L=['variante | genome | pilote (sha12) | ce qui change | ce que la main lit'];
  const T=fabriquer('temoin');let faute=0;
  /* 0. le temoin fabrique = le pilote du temoin de la vague 1, octet pour octet */
  const banc=fs.readFileSync(BANC_TEMOIN,'utf8');
  const memeTexte=banc===T.texte,okId=T.genome===GENOME_TEMOIN&&T.shaPilote===SHA_TEMOIN&&Gn.shaPilote(banc)===SHA_TEMOIN;
  if(!memeTexte||!okId)faute++;
  const P0=['LE TEMOIN : genome '+T.genome+' (attendu '+GENOME_TEMOIN+'), texte '+T.shaPilote+' (attendu '+SHA_TEMOIN+')',
    '  texte fabrique = ml/evolution/banc/etat/pilotes/6d76492dc893.js (le pilote du temoin de la vague 1), octet pour octet : '+(memeTexte?'OUI ('+banc.length+' caracteres)':'NON'),''];
  const CT=charger('temoin.js',{source:T.texte});
  fs.mkdirSync(path.join(__dirname,'pilotes'),{recursive:true});
  const table=[],preuve=['LA PREUVE « UNE SEULE MOLETTE » (chaque variante contre le temoin) :'];
  for(const nom of Object.keys(VARIANTES)){
    const F=fabriquer(nom),P=F.profil,R=P.reaction,E=P.erreur,V=VARIANTES[nom];
    L.push([nom,F.genome,F.shaPilote.slice(0,12),F.dit+(Object.keys(F.genes).length?' '+JSON.stringify(F.genes):''),
      'modele '+P.modele+' ; reaction volant '+ms(R.volant)+', nitro '+ms(R.nitro)+', manche '+ms(R.manche)+', geste '+ms(R.geste)+' ; suivi '+(P.suivi.actif?P.suivi.retard+' images':'non')+
      ' ; coups '+(P.coups.actif?ms(P.coups.duree):'non')+' ; nitro tenue '+(P.nitro.tenue?ms(P.nitro.tenue):'non hachee')+
      ' ; erreurs manque '+E.manque+', retard '+E.retard+', sur '+E.sur+' x['+E.surK.join(' ; ')+'], bruit '+E.bruit+', parasite '+E.parasite+
      ' ; seconde chance '+P.chance.prend+' des le palier '+P.chance.palierMin+(nom!=='temoin'&&F.texte===T.texte?' ; TEXTE = TEMOIN (la variante ne change rien)':'')].join(' | '));
    /* le texte charge dans le bac, comme au depart d'une course (aucun jeu) : le profil qu'emportera la main */
    const C=charger(nom+'.js',{source:F.texte});
    const dT=diffLignes(T.texte,F.texte),dG=ecartsObjets(T.A,F.A),dP=ecartsObjets(CT.profil,C.profil);
    const horsG=dG.filter(x=>V.molette.genes.indexOf(x.champ)<0),horsP=dP.filter(x=>!V.molette.profil.some(p=>p.endsWith('.')?x.champ.indexOf(p)===0:x.champ===p));
    /* les lignes du texte qui changent : la balise du genome (son id) et la ligne REGLAGES pour un gene ; le bloc PROFIL pour la main */
    const lignesHors=dT.filter(x=>!(/@GENOME@ debut/.test(x[2])||/^const REGLAGES=/.test(x[2])||/^(const PROFIL=\{|  modele:|  reaction:|  erreur:|  chance:|\};)/.test(x[2])));
    const vide=nom!=='temoin'&&!dG.length&&!dP.length;
    const ok=!horsG.length&&!horsP.length&&!lignesHors.length&&!vide;if(!ok)faute++;
    preuve.push('','  '+nom+' : '+(nom==='temoin'?'(la reference)':ok?'NE CHANGE QUE SA MOLETTE':'ECHEC : '+JSON.stringify({horsG,horsP,lignesHors,vide})));
    if(nom!=='temoin'){
      preuve.push('    genes qui different ('+dG.length+' sur '+Object.keys(T.A).length+') : '+(dG.length?dG.map(x=>x.champ+' '+x.temoin+' -> '+x.variante).join(' ; '):'aucun'));
      preuve.push('    champs du profil lu par la main qui different ('+dP.length+' sur '+Object.keys(aPlat(CT.profil)).length+') : '+(dP.length?dP.map(x=>x.champ+' '+JSON.stringify(x.temoin)+' -> '+JSON.stringify(x.variante)).join(' ; '):'aucun'));
      preuve.push('    lignes du texte qui different ('+dT.length+') :');
      for(const x of dT)preuve.push('      '+x[0]+' l.'+x[1]+' '+(x[2].length>150?x[2].slice(0,150)+'…':x[2]));
      if(dG.length)preuve.push('    (la ligne REGLAGES change en entier : c\'est une seule ligne ; seul(s) le(s) gene(s) ci-dessus y different, verifie cle par cle)');}
    const fichier='pilotes/'+nom+'.js';fs.writeFileSync(path.join(__dirname,fichier),F.texte);
    table.push({nom:nom,dit:F.dit,genes:F.genes,profilEcrit:V.profil,genome:F.genome,shaPilote:F.shaPilote,fichier:fichier,profilSha:C.profilSha,
      ecarts:{genes:dG,profil:dP,lignes:dT.length},seuleMolette:nom==='temoin'?null:ok});}
  /* ce que tenirFacon touche chez c0025 : les autres regles qui le lisent sont eteintes (volMieux, rienOn, fuirVite) */
  preuve.push('','  portee de tenirFacon chez c0025 : volMieux '+T.A.volMieux+', rienOn '+T.A.rienOn+', fuirVite '+T.A.fuirVite+
    ' (0 = eteintes) : le gene ne joue que dans la condition de changement de facon en vol (ml/evolution/modele.js, la ligne « if(pourMieux||((!sauve(mien)… »),'+
    ' ou la clause « mort annoncee dans moins de 1 s » ((+mien.t||0)<1) passe outre.');
  preuve.push('  portee de nitroDecor : le seuil de volant au-dela duquel la nitro est coupee, x nitroDecor, sur les maps a decor seulement (modele.js, « const k=decor?R.nitroDecor:… »).');
  const r=x=>((x%37)+37)%37,G=Cm.lireConfig(null).graines;
  const pris={entrainement:r(G.entrainement.depart),suite:r(G.entrainement.suite.depart),validation:r(G.validation.depart),repli:r(G.validation.repli.depart),coffre:r(G.coffre.depart),
    'banc v2 (vague 1)':r(4000000),'banc d etude':r(3000000),'mesures du 27/11':r(930000)};
  L.push('','graines proposees : 6 000 000 + 37 x i, i = 0..47 (6000000 a '+(6000000+37*47)+') ; reste modulo 37 = '+r(6000000)+' ; restes des plages prises : '+JSON.stringify(pris));
  fs.writeFileSync(path.join(__dirname,'variantes.json'),JSON.stringify({format:'handicap-variantes-1',date:new Date().toISOString(),
    temoin:{genome:T.genome,shaPilote:T.shaPilote,identiqueAuBanc:memeTexte,source:'ml/evolution/banc/etat/pilotes/6d76492dc893.js'},variantes:table},null,1)+'\n');
  const tout=P0.concat(L,[''],preuve,['','RESULTAT : '+(faute?faute+' ECHEC(S)':'les six textes sont ecrits dans pilotes/ ; chaque variante ne change que sa molette')]);
  fs.writeFileSync(path.join(__dirname,'sortie-fabriquer.txt'),tout.join('\n')+'\n');console.log(tout.join('\n'));
  process.exit(faute?1:0);
}
