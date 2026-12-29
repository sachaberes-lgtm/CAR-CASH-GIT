#!/usr/bin/env node
/* ===== LES DEUX TERMES (13/12/2026) : node ml/ecurie/expert/tests/recompense.test.js =====
   Le bonus, puis une vraie boucle de expert.js sur l'epreuve simulee (quelques generations) : la note de morts
   reste, le flow et l'argent s'y retranchent, et le double de morts n'est pas rachete. */
'use strict';
const fs=require('fs'),path=require('path'),os=require('os'),cp=require('child_process');
const EXP=path.resolve(__dirname,'..'),RACINE=path.resolve(EXP,'..','..','..');
const Termes=require(path.join(RACINE,'ml','evolution','termes'));
const R={poidsFlow:0.025,poidsArgent:0.025,plafond:0.04,flowPlein:4,argentPlein:20000};
let passes=0,rates=0;const ok=(c,t)=>{if(c)passes++;else{rates++;console.log('  RATE : '+t);}};
ok(Termes.bonusDe(null,null,R)===0,'sans mesure, bonus 0');
ok(Termes.bonusDe(4,20000,null)===0,'sans la cle, bonus 0');
ok(Math.abs(Termes.bonusDe(4,20000,R)-0.04)<1e-12,'le plein des deux termes vaut le plafond 0,04');
ok(Termes.bonusDe(0,0,R)===0,'flow 0 et argent 0 : bonus 0');
const mort=0.37,pire=mort*2,max=Termes.bonusDe(4,20000,R);
ok(pire-max>mort,'deux fois plus de morts ('+(pire-max).toFixed(3)+') reste pire que '+mort+' meme avec le bonus max');
ok(mort-Termes.bonusDe(4,0,R)<mort,'a morts egales, plus de flow baisse la note');
ok(mort-Termes.bonusDe(0,20000,R)<mort,'a morts egales, plus d\'argent baisse la note');

const BAC=fs.mkdtempSync(path.join(os.tmpdir(),'cashcar-recompense-'));
const cfg=JSON.parse(fs.readFileSync(path.join(EXP,'config.json'),'utf8'));
delete cfg.souche;delete cfg.noteHorsValidation;cfg.phases={B:30,C:60};delete cfg.sacre.memoire;delete cfg.sacre.dossier;delete cfg.veterans;
cfg.population=8;cfg.renvois=2;cfg.epreuve='epreuve-simulee.js';cfg.simulation={paysage:'riche',graine:3,graineBruit:3};
const fc=path.join(BAC,'config.json');fs.writeFileSync(fc,JSON.stringify(cfg));
const etat=path.join(BAC,'etat');
const r=cp.spawnSync(process.execPath,[path.join(EXP,'expert.js'),'lancer','--etat',etat,'--config',fc,'--generations','3','--avec-la-selection','--n','4'],{cwd:RACINE,encoding:'utf8',windowsHide:true});
ok(r.status===0,'expert.js sort en code 0 ('+r.status+')');
const lignes=fs.readFileSync(path.join(etat,'courses.jsonl'),'utf8').split('\n').filter(Boolean).map(s=>JSON.parse(s));
ok(lignes.some(l=>typeof l.flow==='number'&&typeof l.argentMin==='number'&&typeof l.vraiFlow==='number'),'des epreuves portent le flow, l\'argent et le vrai flow');
const G=fs.readFileSync(path.join(etat,'generations.jsonl'),'utf8').split('\n').filter(Boolean).map(s=>JSON.parse(s));
ok(G.length===3,'3 generations');
const ch=G[G.length-1].champion;
ok(typeof ch.noteMort==='number'&&typeof ch.note==='number'&&ch.note<=ch.noteMort+0.001,'la note classee est la note de morts, ou elle moins le bonus ('+ch.note+' contre '+ch.noteMort+')');
if(ch.bonus)ok(Math.abs(ch.note-(Math.round((ch.noteMort-ch.bonus)*100)/100))<=0.02,'note = note de morts − bonus');
else ok(Math.abs(ch.note-ch.noteMort)<=0.02,'sans bonus mesure, note = note de morts');
try{fs.rmSync(BAC,{recursive:true,force:true});}catch(e){}
console.log(passes+' controle(s) passe(s), '+rates+' rate(s)');process.exit(rates?1:0);
