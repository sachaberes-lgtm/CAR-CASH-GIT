#!/usr/bin/env node
/* ===== LES CONTROLES DE LA BOUCLE DE SELECTION (12/12/2026) : node ml/ecurie/expert/tests/selection.test.js =====
   La vraie boucle de expert.js sur l'epreuve simulee (aucune course du jeu), dans un dossier temporaire. Quelques secondes.
   Ce qui est controle : sans les nouvelles cles rien ne change (tout le monde joue tout, le champion rejoue a chaque sacre) ; avec
   "sacre.dossier" le pretendant joue seul des que le dossier pese assez ; avec "veterans" un ancien ne joue que ses graines ; une selection
   coupee et reprise donne le meme etat qu'une selection d'une traite. */
'use strict';
const fs=require('fs'),path=require('path'),os=require('os'),cp=require('child_process');
const EXP=path.resolve(__dirname,'..'),RACINE=path.resolve(EXP,'..','..','..');
let passes=0,rates=0;const ok=(c,t)=>{if(c)passes++;else{rates++;console.log('  RATE : '+t);}};
const lire=f=>{try{return fs.readFileSync(f,'utf8').split('\n').filter(Boolean).map(s=>JSON.parse(s));}catch(e){return [];}};
const BAC=fs.mkdtempSync(path.join(os.tmpdir(),'cashcar-selection-'));
function config(nom,plus){
  const c=JSON.parse(fs.readFileSync(path.join(EXP,'config.json'),'utf8'));delete c.veterans;delete c.recompense;delete c.souche;delete c.noteHorsValidation;c.phases={B:30,C:60};c.sacre=Object.assign({},c.sacre);delete c.sacre.dossier;delete c.sacre.memoire;
  for(const k of Object.keys(plus||{}))c[k]=plus[k];
  c.epreuve='epreuve-simulee.js';c.simulation={paysage:'riche',graine:7,graineBruit:7};
  const f=path.join(BAC,nom+'.json');fs.writeFileSync(f,JSON.stringify(c));return f;
}
function lancer(etat,cfg,gens){const r=cp.spawnSync(process.execPath,[path.join(EXP,'expert.js'),'lancer','--etat',etat,'--config',cfg,'--generations',String(gens),'--avec-la-selection','--n','4'],{cwd:RACINE,encoding:'utf8',windowsHide:true});return r.status;}
const etatDe=n=>path.join(BAC,n);
/* pour que des tentatives de sacre tombent en peu de generations : un pretendant des 8 epreuves, meme a peine mieux note, sans repos */
const SACRE=Object.assign({},JSON.parse(fs.readFileSync(path.join(EXP,'config.json'),'utf8')).sacre,{epreuvesMin:8,margeNote:1.2,repos:0});delete SACRE.memoire;
try{
  /* 1. la boucle d'avant : aucune des nouvelles cles */
  {const e=etatDe('avant'),c=config('avant',{sacre:Object.assign({},SACRE,{dossier:undefined,regardsMax:3,alpha:0.05})});
    ok(lancer(e,c,12)===0,'avant : expert.js sort en code 0');
    const C=lire(path.join(e,'courses.jsonl')),G=lire(path.join(e,'generations.jsonl')),V=lire(path.join(e,'validations.jsonl'));
    ok(G.length===12,'avant : 12 generations ecrites ('+G.length+')');
    const parGen=new Map();for(const l of C)if(l.usage==='entrainement'){const k=l.gen;parGen.set(k,(parGen.get(k)||0)+1);}
    ok([...parGen.values()].every(n=>n>=16*8),'avant : chaque generation fait jouer ses 8 graines a tous les pilotes');
    ok(V.length>0&&V.every(v=>v.dossier===undefined),'avant : aucune tentative de sacre ne parle de dossier ('+V.length+' tentatives)');
    for(const v of V.slice(0,5)){const g=new Set(C.filter(l=>l.usage==='validation'&&l.id===v.pretendant).map(l=>l.graine));const ch=C.filter(l=>l.usage==='validation'&&l.id===v.champion&&g.has(l.graine)).length;ok(ch>0,'avant : le champion rejoue les graines du pretendant '+v.pretendant);}
    ok(C.every(l=>typeof l.vrai==='number'),'l\'epreuve simulee donne le vrai rythme de chaque pilote');}
  /* 2. le sacre au dossier et les veterans */
  const plus={sacre:Object.assign({},SACRE,{dossier:{minutes:60},regardsMax:6,alpha:0.015}),veterans:{epreuves:24,graines:2}};
  {const e=etatDe('apres'),c=config('apres',plus);
    ok(lancer(e,c,14)===0,'apres : expert.js sort en code 0');
    const C=lire(path.join(e,'courses.jsonl')),G=lire(path.join(e,'generations.jsonl')),V=lire(path.join(e,'validations.jsonl')),J=fs.readFileSync(path.join(e,'sortie.log'),'utf8');
    ok(G.length===14,'apres : 14 generations ecrites ('+G.length+')');
    ok(V.length>0&&V.every(v=>v.dossier&&typeof v.dossier.minutes==='number'),'apres : chaque tentative porte le dossier du champion ('+V.length+' tentatives)');
    const seuls=V.filter(v=>v.dossier.seul);ok(seuls.length>0,'apres : des tentatives ou le pretendant joue seul ('+seuls.length+')');
    ok(V.every(v=>v.dossier.seul===(v.dossier.minutes>=60)||v.regards>1),'apres : « seul » des que le dossier pese 60 min');
    for(const v of seuls.filter(v=>v.regards===1).slice(0,5)){const g=new Set(C.filter(l=>l.usage==='validation'&&l.id===v.pretendant&&l.gen===v.generation).map(l=>l.graine));
      ok(C.filter(l=>l.usage==='validation'&&l.id===v.champion&&l.gen===v.generation&&g.has(l.graine)).length===0,'apres : le champion ne rejoue pas les graines de '+v.pretendant+' (generation '+v.generation+')');
      ok(v.dB===v.dossier.morts&&Math.abs(v.minB-v.dossier.minutes)<0.02,'apres : le champion est juge sur son dossier seul');}
    ok(/veteran\(s\)/.test(J),'apres : le journal dit combien de veterans ne jouent que 2 graines');
    /* un veteran : 24 epreuves comptees avant la generation -> 2 epreuves d'entrainement dans cette generation, le champion toujours 8 */
    const avantG=(sha,g)=>C.filter(l=>l.sha===sha&&l.compte&&l.gen<g&&(l.usage==='entrainement'||l.usage==='validation')).length;
    let vus=0,faux=0;for(const g of G){const ids=new Map();for(const l of C)if(l.usage==='entrainement'&&l.gen===g.generation)ids.set(l.sha,(ids.get(l.sha)||0)+1);
      const chGen=C.find(l=>l.id===(g.generation?G[G.indexOf(g)-1]:g).champion.id);
      for(const [sha,n] of ids){const vet=avantG(sha,g.generation)>=24,estCh=chGen&&chGen.sha===sha;if(vet&&!estCh){vus++;if(n!==2)faux++;}else if(n!==8)faux++;}}
    ok(vus>0&&faux===0,'apres : un veteran joue 2 graines, tous les autres 8 ('+vus+' passages de veterans, '+faux+' ecart(s))');
    ok(C.length<16*8*14+V.reduce((s,v)=>s+2*v.graines,0),'apres : moins d\'epreuves qu\'avant pour le meme nombre de generations');}
  /* 3. coupee et reprise = d'une traite */
  {const a=etatDe('traite'),b=etatDe('reprise'),c=config('reprise',plus);
    ok(lancer(a,c,8)===0&&lancer(b,c,3)===0&&lancer(b,c,2)===0&&lancer(b,c,3)===0,'reprise : les quatre lancements sortent en code 0');
    const pa=JSON.parse(fs.readFileSync(path.join(a,'population.json'),'utf8')),pb=JSON.parse(fs.readFileSync(path.join(b,'population.json'),'utf8'));
    ok(pa.generation===8&&pb.generation===8,'reprise : les deux sont a la generation 8');
    ok(pa.champion.id===pb.champion.id&&JSON.stringify(pa.vivants.map(v=>v.id))===JSON.stringify(pb.vivants.map(v=>v.id)),'reprise : meme champion et memes pilotes qu\'une selection d\'une traite');
    const k=f=>lire(path.join(f,'courses.jsonl')).map(l=>l.sha+'|'+l.graine+'|'+l.usage).sort().join('\n');ok(k(a)===k(b),'reprise : exactement les memes epreuves jouees');}
}finally{try{fs.rmSync(BAC,{recursive:true,force:true});}catch(e){}}
console.log(passes+' controle(s) passe(s), '+rates+' rate(s)');process.exit(rates?1:0);
