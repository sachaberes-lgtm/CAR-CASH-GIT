#!/usr/bin/env node
/* ===== LES QUATRE PILOTES DE L'ESSAI « ENTREE DE LA GROTTE », FABRIQUES SANS ROULER (29/11/2026, session principale) =====
   La question 2 a montre (cote.js, les sondes) : a 480-530 m/s, avant le premier virage de la mine, le cerveau demande un cap de 0,20 a 0,25 rad
   vers l'interieur 0,3 a 0,4 s AVANT que la route tourne (le « cap d'avance » : (lacet dans 0,4 s - lacet ici) x avanceCap, borne a capAvance) ;
   la caisse traverse ainsi la route (125 m/s de vitesse laterale pour 28 m de demi-largeur) et quitte le bord dans le S. Le cap d'avance est
   ecrit en SECONDES et borne en ANGLE : la derive qu'il produit grandit comme la vitesse.
   Les pilotes (la main machine, sans delai, inchangee ; seule la tete change) :
     avance-douce   : gene capAvance 0,25 -> 0,08 (le cap d'avance borne trois fois plus bas)
     avance-nulle   : gene avanceCap 0,25 -> 0 (aucun cap d'avance)
     cap-doux       : genes capAvance 0,25 -> 0,08 ET capLigne 0,30 -> 0,15 (les deux bornes du cap demande, en genes existants)
     cap-vitesse    : REGLE NOUVELLE, le meme texte que machine sauf la ligne du cap voulu : chaque borne de cap (capLigne, capAvance, et la borne
                      totale 0,4) est aussi bornee par VLAT / vitesse, VLAT = 50 m/s : la vitesse laterale demandee ne depasse jamais 50 m/s.
                      A 200 m/s rien ne change pour capLigne/capAvance (0,25 > borne) ; a 500 m/s le cap est borne a 0,1 rad.
   Ecrit pilotes/<nom>.js et pilotes.json ; refuse (code 1) si un pilote change autre chose que ce qui est annonce.
   usage (depuis la racine du depot) : node ml/ecurie/etude/entree-de-la-grotte/fabriquer.js */
'use strict';
const fs=require('fs'),path=require('path');
const RACINE=path.resolve(__dirname,'..','..','..','..');
const Fb=require(path.join(RACINE,'ml','ecurie','etude','echelle-de-bots','handicap-essai','fabriquer'));
const Gn=require(path.join(RACINE,'ml','evolution','genome'));
const PROFIL_MACHINE=Fb.VARIANTES.machine.profil;
const GENES={'avance-douce':{capAvance:0.08},'avance-nulle':{avanceCap:0},'cap-doux':{capAvance:0.08,capLigne:0.15}};
for(const n of Object.keys(GENES))Fb.VARIANTES['grotte-'+n]={dit:n,genes:GENES[n],profil:PROFIL_MACHINE,molette:{genes:Object.keys(GENES[n]),profil:[]}};
const ref=Fb.fabriquer('machine'),surDisque=fs.readFileSync(path.join(RACINE,'ml','ecurie','etude','echelle-de-bots','handicap-essai','pilotes','machine.js'),'utf8');
const L=[],table=[];let faute=0;
L.push('reference : machine refabrique '+(ref.texte===surDisque?'= le fichier de l essai du handicap, octet pour octet':'DIFFERENT du fichier')+' ; pilote '+ref.shaPilote.slice(0,12));
if(ref.texte!==surDisque)faute++;
const lignesDiff=(a,b)=>{const x=a.split('\n'),y=b.split('\n');const d=[];for(let i=0;i<Math.max(x.length,y.length);i++)if(x[i]!==y[i])d.push(i+1);return d;};
fs.mkdirSync(path.join(__dirname,'pilotes'),{recursive:true});
for(const n of Object.keys(GENES)){const F=Fb.fabriquer('grotte-'+n),dG=Fb.ecartsObjets(ref.A,F.A),vus=dG.map(x=>x.champ).sort().join(','),att=Object.keys(GENES[n]).sort().join(',');
  const ok=vus===att;if(!ok)faute++;
  L.push(n+' : genes changes '+dG.map(x=>x.champ+' '+JSON.stringify(x.temoin)+' -> '+JSON.stringify(x.variante)).join(' ; ')+(ok?' (ATTENDU)':' (ECHEC : attendu '+att+')')+' ; lignes du texte changees '+lignesDiff(ref.texte,F.texte).join(','));
  fs.writeFileSync(path.join(__dirname,'pilotes',n+'.js'),F.texte);table.push({nom:n,genes:GENES[n],shaPilote:F.shaPilote,fichier:'pilotes/'+n+'.js'});}
/* la regle nouvelle : une seule ligne remplacee (le cap voulu), et la borne totale du cap juste en dessous */
{const VIEUX1="  let capVoulu=cl((m.ligne-v.lat)/((zActif?R.slalomH:.9)*vit),-R.capLigne,R.capLigne)+cl((lTot-lIci)*R.avanceCap,-R.capAvance,R.capAvance);";
  const NEUF1="  /* (29/11/2026, etude « entree de la grotte ») LA VITESSE LATERALE BORNEE : chaque borne de cap est aussi bornee par 50 m/s divises par la vitesse */ "+
    "const bV=50/Math.max(1,vit);let capVoulu=cl((m.ligne-v.lat)/((zActif?R.slalomH:.9)*vit),-Math.min(R.capLigne,bV),Math.min(R.capLigne,bV))+cl((lTot-lIci)*R.avanceCap,-Math.min(R.capAvance,bV),Math.min(R.capAvance,bV));";
  const VIEUX2="  const ligne=v.lat+.9*vit*cl(zActif?capVoulu+capZ:capVoulu,-.4,.4);";
  const NEUF2="  const ligne=v.lat+.9*vit*cl(zActif?capVoulu+capZ:capVoulu,-Math.min(.4,bV),Math.min(.4,bV));";
  const n1=ref.texte.split(VIEUX1).length-1,n2=ref.texte.split(VIEUX2).length-1;
  if(n1!==1||n2!==1){faute++;L.push('cap-vitesse : ECHEC, lignes a remplacer trouvees '+n1+' et '+n2+' fois');}
  else{const T=ref.texte.replace(VIEUX1,NEUF1).replace(VIEUX2,NEUF2);fs.writeFileSync(path.join(__dirname,'pilotes','cap-vitesse.js'),T);
    L.push('cap-vitesse : regle nouvelle, lignes du texte changees '+lignesDiff(ref.texte,T).join(',')+' (le cap voulu, avec son commentaire, et la borne totale) ; pilote '+Gn.shaPilote(T).slice(0,12));
    table.push({nom:'cap-vitesse',regle:'VLAT 50 m/s',shaPilote:Gn.shaPilote(T),fichier:'pilotes/cap-vitesse.js'});}}
fs.writeFileSync(path.join(__dirname,'pilotes.json'),JSON.stringify({reference:{nom:'machine',shaPilote:ref.shaPilote},pilotes:table},null,1)+'\n');
L.push('RESULTAT : '+(faute?faute+' ECHEC(S)':table.length+' pilotes ecrits dans pilotes/'));
fs.writeFileSync(path.join(__dirname,'sorties','fabriquer.txt'),L.join('\n')+'\n');console.log(L.join('\n'));process.exit(faute?1:0);
