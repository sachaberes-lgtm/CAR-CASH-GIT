#!/usr/bin/env node
/* ===== LE BANC D'ESSAI DE LA SELECTION (12/12/2026) =====
   « Mesure avant et apres chaque changement de comportement » : pour un changement de la BOUCLE de selection (regle du sacre, qui joue quoi,
   combien de naissances), une nuit de vraies epreuves ne montre rien (diagnostic du 11/12 : il faut 169 morts par pilote pour voir 20 %).
   Ce banc fait donc tourner la VRAIE boucle (expert.js, sans une ligne changee : notes, sacre, renvois, naissances, reprise) sur l'epreuve
   simulee (epreuve-simulee.js), ou le vrai rythme de chaque pilote est connu, pendant l'equivalent de plusieurs jours de Xeon, et compare des
   variantes de config A BUDGET DE CALCUL EGAL. Ce qu'il dit : le vrai rythme du champion au fil des jours, les sacres vrais et faux.
   Ce qu'il ne dit pas : si le vrai jeu ressemble au monde simule (combien de petits gains restent a prendre, personne ne le sait). Il compare
   des boucles entre elles, dans deux mondes opposes (« riche » : beaucoup de petits gains ; « pauvre » : presque plus rien).

   LE COUT d'une epreuve, en secondes de travailleur : 35 + 1,15 x ses secondes au palier (cale le 12/12 sur les 13 premieres epreuves de la
   selection generale du Xeon : 1 667 s prevues pour 1 609 mesurees). Les heures de Xeon = le cout / (3 600 x travailleurs efficaces) :
   3 pour « avant » (3 epreuves a la fois), 4 pour les autres (6 a la fois, chacune 1,5 fois plus lente : mesure du 12/12).

   usage : node ml/ecurie/expert/banc-selection.js [--variantes avant,dossier,veterans,large] [--paysages riche,pauvre] [--graines 1,2,3]
           [--jours 10] [--a-la-fois 4] [--sortie <dossier>]
   Tout est ecrit dans --sortie (par defaut ml/usine/etat/banc-selection, hors git) ; le resume s'affiche et va dans RAPPORT.txt. */
'use strict';
const fs=require('fs'),path=require('path'),cp=require('child_process');
const ICI=__dirname,RACINE=path.resolve(ICI,'..','..','..'),Sim=require('./epreuve-simulee');
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:d;};
const liste=(k,d)=>String(opt(k,d)).split(',').map(s=>s.trim()).filter(Boolean);
const SORTIE=path.resolve(opt('sortie',path.join(RACINE,'ml','usine','etat','banc-selection'))),JOURS=+opt('jours',10),K=Math.max(1,+opt('a-la-fois',4)|0);
/* LES VARIANTES : ce qui change par rapport a config.json. « avant » = la boucle d'avant le 12/12, ecrite en toutes lettres. */
const SACRE_AVANT={epreuvesMin:24,graines:16,regardsMax:3,alpha:0.05,pAbandon:0.6,rapportMax:0.95,margeNote:0.97,repos:3};
const SACRE_DOSSIER=Object.assign({},SACRE_AVANT,{regardsMax:6,alpha:0.015,dossier:{minutes:200}});
const VARIANTES={
  avant:{dit:'la boucle d\'avant le 12/12 (sacre en paire, 3 regards, alpha 0,05 ; tous jouent 8 graines ; 3 a la fois)',neff:3,cfg:{population:16,renvois:4,sacre:SACRE_AVANT,veterans:null}},
  dossier:{dit:'le sacre au dossier (6 regards, alpha 0,015), 6 a la fois',neff:4,cfg:{population:16,renvois:4,sacre:SACRE_DOSSIER,veterans:null}},
  veterans:{dit:'le sacre au dossier + les veterans (48 epreuves) ne jouent que 2 graines, 6 a la fois',neff:4,cfg:{population:16,renvois:4,sacre:SACRE_DOSSIER,veterans:{epreuves:48,graines:2}}},
  large:{dit:'comme « veterans », avec 20 pilotes et 8 naissances par generation',neff:4,cfg:{population:20,renvois:8,sacre:SACRE_DOSSIER,veterans:{epreuves:48,graines:2}}},
  centre:{dit:'comme « large », et 2 des 8 naissances sont le centre (la moyenne) des 8 mieux notes',neff:4,cfg:{population:20,renvois:8,sacre:SACRE_DOSSIER,veterans:{epreuves:48,graines:2},centres:2,centreElite:8}},
  centreSeul:{dit:'la boucle d\'avant (16 pilotes, 4 naissances, sacre en paire) + 1 centre par generation, 3 a la fois',neff:3,cfg:{population:16,renvois:4,sacre:SACRE_AVANT,veterans:null,centres:1,centreElite:8}}
};
const COUT=l=>35+1.15*(l.expo_s||0);
const lire=f=>{try{return fs.readFileSync(f,'utf8').split('\n').filter(Boolean).map(s=>{try{return JSON.parse(s);}catch(e){return null;}}).filter(Boolean);}catch(e){return [];}};
const r3=x=>Math.round(x*1000)/1000,fr=x=>String(x).replace('.',',');
function config(V,paysage,graine){
  const c=JSON.parse(fs.readFileSync(path.join(ICI,'config.json'),'utf8'));
  for(const k of Object.keys(V.cfg)){if(V.cfg[k]===null)delete c[k];else c[k]=V.cfg[k];}
  c.epreuve='epreuve-simulee.js';c.simulation={paysage,graine,graineBruit:graine};c.graineMaitre=30113011+graine;
  return c;
}
/* une course du banc : relance expert.js par tranches de 2 generations jusqu'au budget ; rend le depouillement */
function course(nomV,paysage,graine){
  return new Promise(fin=>{
    const V=VARIANTES[nomV],D=path.join(SORTIE,nomV+'-'+paysage+'-'+graine),etat=path.join(D,'etat'),fc=path.join(D,'config.json');
    fs.rmSync(D,{recursive:true,force:true});fs.mkdirSync(etat,{recursive:true});
    /* la config vit a cote de expert.js le temps de la course ? Non : expert.js prend l'epreuve par son nom dans SON dossier, la config peut etre ailleurs */
    fs.writeFileSync(fc,JSON.stringify(config(V,paysage,graine),null,1));
    const budget=JOURS*24*3600*V.neff;
    const cout=()=>lire(path.join(etat,'courses.jsonl')).reduce((s,l)=>s+(l.panne?0:COUT(l)),0);
    let tours=0;
    const tour=()=>{
      if(cout()>=budget||tours++>4000)return fin(depouiller(nomV,paysage,graine,etat,V));
      const p=cp.spawn(process.execPath,[path.join(ICI,'expert.js'),'lancer','--etat',etat,'--config',fc,'--generations','2','--avec-la-selection','--n','4'],{cwd:RACINE,stdio:'ignore',windowsHide:true});
      p.on('close',code=>{if(code!==0)return fin({variante:nomV,paysage,graine,erreur:'expert.js est sorti en code '+code+' (voir '+path.join(etat,'sortie.log')+')'});tour();});
    };
    tour();
  });
}
function depouiller(nomV,paysage,graine,etat,V){
  const C=lire(path.join(etat,'courses.jsonl')).filter(l=>!l.panne),G=lire(path.join(etat,'generations.jsonl')),VA=lire(path.join(etat,'validations.jsonl'));
  const vrai=new Map();for(const l of C)if(typeof l.vrai==='number')vrai.set(l.id,l.vrai);
  /* le cout cumule a la fin de chaque generation, et le vrai rythme du champion a ce moment-la */
  const parGen=new Map();for(const l of C)parGen.set(l.gen,(parGen.get(l.gen)||0)+COUT(l));
  const der=new Map();for(const g of G)der.set(g.generation,g);
  const fil=[];let cum=0;for(const g of [...der.keys()].sort((a,b)=>a-b)){cum+=parGen.get(g)||0;fil.push({generation:g,jours:cum/(3600*V.neff)/24,rythme:vrai.get(der.get(g).champion.id)});}
  const aJour=j=>{let r=fil.length?fil[0].rythme:null;for(const p of fil){if(p.jours<=j)r=p.rythme;else break;}return r;};
  /* les tentatives de sacre, rangees par VRAI rapport pretendant / champion */
  const cases=[['meurt 20 % moins ou mieux',0,0.8],['5 a 20 % moins',0.8,0.95],['egal (a 5 % pres)',0.95,1.05],['pire',1.05,Infinity]].map(c=>({dit:c[0],min:c[1],max:c[2],tentatives:0,sacres:0}));
  let epV=0;for(const v of VA){const q=vrai.get(v.pretendant)/vrai.get(v.champion);const c=cases.find(c=>q>=c.min&&q<c.max);if(c){c.tentatives++;if(v.decision==='sacre')c.sacres++;}}
  for(const l of C)if(l.usage==='validation')epV++;
  const nes=new Set();for(const g of der.values())for(const n of (g.nes||[]))nes.add(n.id);
  const ent=C.filter(l=>l.usage==='entrainement').length;
  return {variante:nomV,paysage,graine,generations:fil.length,epreuves:C.length,partValidation:r3(epV/Math.max(1,C.length)),nes:nes.size,
    sacres:VA.filter(v=>v.decision==='sacre').length,tentatives:VA.length,cases,depart:fil.length?r3(fil[0].rythme):null,
    rythme:{j2:r3(aJour(2)),j5:r3(aJour(5)),j10:r3(aJour(10)),fin:r3(fil.length?fil[fil.length-1].rythme:NaN)},jours:r3(fil.length?fil[fil.length-1].jours:0),entrainement:ent};
}
(async()=>{
  const VV=liste('variantes','avant,dossier,veterans,large'),PP=liste('paysages','riche,pauvre'),GG=liste('graines','1,2,3').map(Number);
  for(const v of VV)if(!VARIANTES[v]){console.log('variante inconnue « '+v+' » ; il y a : '+Object.keys(VARIANTES).join(', '));process.exit(2);}
  fs.mkdirSync(SORTIE,{recursive:true});
  const T=[];for(const p of PP)for(const v of VV)for(const g of GG)T.push([v,p,g]);
  const R=[];let k=0;const t0=Date.now();
  await Promise.all(Array.from({length:Math.min(K,T.length)},async()=>{while(k<T.length){const t=T[k++];const r=await course(t[0],t[1],t[2]);R.push(r);
    process.stderr.write('  '+R.length+'/'+T.length+' '+t.join(' ')+(r.erreur?' : ERREUR '+r.erreur:' : '+r.generations+' generations, champion '+fr(r.rythme.fin)+' mort/min')+'\n');}}));
  fs.writeFileSync(path.join(SORTIE,'resultats.json'),JSON.stringify({date:new Date().toISOString(),jours:JOURS,variantes:VARIANTES,resultats:R},null,1));
  const L=[],moy=(X,f)=>{const Y=X.map(f).filter(x=>typeof x==='number'&&isFinite(x));return Y.length?Y.reduce((a,b)=>a+b,0)/Y.length:NaN;};
  L.push('LE BANC D\'ESSAI DE LA SELECTION — '+new Date().toLocaleString('fr-FR')+' — '+JOURS+' jours de Xeon par course, '+GG.length+' tirage(s) par case, '+Math.round((Date.now()-t0)/1000)+' s de calcul');
  L.push('La vraie boucle de expert.js sur l\'epreuve simulee : le VRAI rythme de mort du champion (morts/min ; plus bas = mieux), a budget de calcul egal.');
  for(const p of PP){
    const P=Sim.PAYSAGES[p];L.push('','MONDE « '+p+' » : le pilote de depart meurt '+fr(P.depart)+' fois par minute, le meilleur possible '+fr(P.fond));
    for(const v of VV){const X=R.filter(r=>r.variante===v&&r.paysage===p&&!r.erreur);if(!X.length){L.push('  '+v.padEnd(9)+' : aucune course lisible');continue;}
      const c=i=>{const t=X.reduce((s,r)=>s+r.cases[i].tentatives,0),n=X.reduce((s,r)=>s+r.cases[i].sacres,0);return n+'/'+t;};
      L.push('  '+v.padEnd(9)+' : jour 2 '+fr(r3(moy(X,r=>r.rythme.j2)))+' ; jour 5 '+fr(r3(moy(X,r=>r.rythme.j5)))+' ; jour '+JOURS+' '+fr(r3(moy(X,r=>r.rythme.fin)))+
        ' ('+X.map(r=>fr(r.rythme.fin)).join(' / ')+') ; '+Math.round(moy(X,r=>r.generations))+' generations, '+Math.round(moy(X,r=>r.nes))+' pilotes nes, '+Math.round(100*moy(X,r=>r.partValidation))+' % du calcul en sacres');
      L.push('  '+' '.repeat(9)+'   sacres / tentatives selon le VRAI niveau du pretendant : 20 % mieux ou plus '+c(0)+' ; 5 a 20 % mieux '+c(1)+' ; egal '+c(2)+' ; pire '+c(3));}
  }
  L.push('','Les variantes :');for(const v of VV)L.push('  '+v.padEnd(9)+' : '+VARIANTES[v].dit);
  const t=L.join('\n')+'\n';fs.writeFileSync(path.join(SORTIE,'RAPPORT.txt'),t);process.stdout.write(t);
})();
