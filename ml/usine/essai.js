#!/usr/bin/env node
/* ===== L'ESSAI DE BOUT EN BOUT DE L'USINE (10/12/2026) =====
   Toute la chaine, dans un bac a part (ml/usine/etat-essai/, hors depot) : ni le vrai paquet ni une vraie selection ne sont touches.
     node ml/usine/essai.js chaine      une petite selection de l'expert partie de zero (4 pilotes, epreuves de 90 s), pilotee par l'usine :
                                        lancement, generations, sacre, export dans un paquet d'essai, doublon refuse, arret propre, reprise,
                                        coupure brutale (processus tues), reprise, secousse de plateau
     node ml/usine/essai.js duel        le banc sur de vrais pilotes de la pepiniere du Xeon : le champion 892c70a351e4 contre le pilote de depart,
                                        dans la grotte ; un sens doit donner PROMU, l'autre REFUSE, sans rejouer une seule epreuve
     node ml/usine/essai.js plateau     (11/12) la strategie anti-plateau dans le vrai jeu : la meme petite selection, ou personne ne peut etre sacre,
                                        doit monter ses trois crans en six cycles (mutation adaptative, injection de diversite, redemarrage
                                        partiel), avec un arret et une reprise au milieu, sans nouvelle epoque et sans perdre son champion
   Chaque controle ecrit une ligne « ok » ou « ⚠ » avec ses chiffres ; le rapport est dans ml/usine/etat-essai/RAPPORT-<essai>.txt. Code 0 si tout est ok. */
'use strict';
const fs=require('fs'),path=require('path'),cp=require('child_process');
const RACINE=path.resolve(__dirname,'..','..'),BAC=path.join(__dirname,'etat-essai'),QUOI=process.argv[2]||'chaine';
const EXPERT=path.join(RACINE,'ml','ecurie','expert'),USINE=path.join(__dirname,'usine.js');
const lireJson=f=>{try{return JSON.parse(fs.readFileSync(f,'utf8'));}catch(e){return null;}};
const lignes=f=>{try{return fs.readFileSync(f,'utf8').split('\n').filter(s=>s.trim()).map(s=>{try{return JSON.parse(s);}catch(e){return {ILLISIBLE:true};}});}catch(e){return [];}};
const dormir=ms=>new Promise(r=>setTimeout(r,ms));
/* USINE_ESSAI_BAS=1 : tout l'essai (et les courses qu'il lance) tourne en priorite basse, pour ne rien voler a ce qui tourne deja sur le PC */
if(process.env.USINE_ESSAI_BAS){try{require('os').setPriority(require('os').constants.priority.PRIORITY_LOW);}catch(e){}}
const rapport=[];let fautes=0;const t00=Date.now();
const dire=t=>{const l='['+new Date().toTimeString().slice(0,8)+'] '+t;console.log(l);rapport.push(l);};
const ok=(bon,t)=>{if(!bon)fautes++;dire((bon?'  ok  ':'  ⚠   ')+t);return bon;};
function bac(nom){const d=path.join(BAC,nom);fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d,{recursive:true});
  return {d,env:Object.assign({},process.env,{USINE_ETAT:path.join(d,'usine'),USINE_PAQUET:path.join(d,'paquet'),USINE_CONFIG:path.join(d,'usine.json')})};}
const usine=(b,args)=>new Promise(fin=>{const p=cp.spawn(process.execPath,[USINE].concat(args),{cwd:RACINE,env:b.env,stdio:['ignore','pipe','pipe'],windowsHide:true});let out='';
  p.stdout.on('data',x=>{out+=x;});p.stderr.on('data',x=>{out+=x;});p.on('close',code=>fin({code,out}));fin.p=p;});
const enFond=(b,args)=>{const p=cp.spawn(process.execPath,[USINE].concat(args),{cwd:RACINE,env:b.env,stdio:'ignore',windowsHide:true});const r={p,code:undefined};p.on('close',c=>{r.code=c;});return r;};
const vivant=pid=>{try{process.kill(pid,0);return true;}catch(e){return e.code==='EPERM';}};
async function attendre(cond,max_s){const fin=Date.now()+max_s*1000;while(Date.now()<fin){if(cond())return true;await dormir(1000);}return false;}

async function chaine(){
  const b=bac('chaine'),sel=path.join(b.d,'selection'),X=path.join(b.d,'usine','expert'),pop=()=>lireJson(path.join(sel,'population.json'));
  /* une petite selection : la config generale de l'expert, en tout petit, sur des graines que rien d'autre ne joue */
  const cfg=Object.assign(lireJson(path.join(EXPERT,'config.json')),{population:4,renvois:1,grainesParGeneration:2,tmax:90,apres:40,travailleurs:2,gardeMinutes:20,coffre:{graines:2},
    sacre:{epreuvesMin:1,graines:2,regardsMax:1,alpha:0.5,pAbandon:1,rapportMax:0.95,margeNote:1,repos:0},graines:{base:7000000,pas:43,entrainement:3000000,validation:3100000,coffre:3200000}});
  fs.writeFileSync(path.join(b.d,'config-expert.json'),JSON.stringify(cfg,null,1));
  fs.writeFileSync(path.join(b.d,'usine.json'),JSON.stringify({format:'usine-1',filieres:{expert:{genre:'expert',niveau:'expert',palierVise:30,
    selection:{config:path.join(b.d,'config-expert.json'),etat:sel,travailleurs:2,cycle:1},
    banc:{epreuve:'epreuve.js',palier:30,tmax:90,apres:40,main:{decision:3,appui:2},graines:{base:7000000,pas:43,depart:2500000},parRegard:3,regardsMax:2,alpha:0.2,pAbandon:0.6,rapportMax:0.95,gardeMinutes:20,travailleurs:2},
    plateau:{apres:1,duree:1,config:{immigres:1,immigreGenes:16,immigreSigma:0.45},revenants:1}}}},null,1));
  const courses=()=>lignes(path.join(sel,'courses.jsonl')).length,cycles=()=>lignes(path.join(X,'cycles.jsonl'));
  dire('1. LANCEMENT : deux cycles d\'une generation, 2 epreuves a la fois');
  let t0=Date.now(),r=await usine(b,['expert','--cycles','2']);
  ok(r.code===0,'l\'usine rend la main avec le code '+r.code+' apres '+Math.round((Date.now()-t0)/60000)+' min');
  ok(pop()&&pop().generation===2,'la selection est a la generation '+(pop()&&pop().generation)+' (attendu 2) ; '+courses()+' epreuves jouees ; '+cycles().length+' cycles notes');
  ok(!fs.existsSync(path.join(X,'verrou.json'))&&!fs.existsSync(path.join(sel,'verrou.json')),'plus aucun verrou apres la fin');
  dire('2. DOUBLON, ARRET PROPRE');
  const f=enFond(b,['expert']);
  ok(await attendre(()=>fs.existsSync(path.join(sel,'verrou.json'))&&(lireJson(path.join(X,'phase.json'))||{}).phase==='selection',1500),'relancee en fond : la selection joue (generation '+pop().generation+')');
  r=await usine(b,['expert']);ok(r.code===2&&/tourne deja/.test(r.out),'un second lancement est refuse (code '+r.code+') : « '+r.out.trim().split('\n')[0].slice(0,70)+'… »');
  await dormir(45000);const c1=courses(),g1=pop().generation;t0=Date.now();
  r=await usine(b,['arreter','expert']);const dt=Math.round((Date.now()-t0)/1000);
  await attendre(()=>f.code!==undefined,60);
  ok(f.code===0,'arret demande en pleine generation : l\'usine sort avec le code '+f.code+' en '+dt+' s');
  ok(!fs.existsSync(path.join(X,'verrou.json'))&&!fs.existsSync(path.join(sel,'verrou.json')),'les deux verrous sont rendus');
  ok(/arrete proprement/.test(fs.readFileSync(path.join(X,'usine.log'),'utf8').trim().split('\n').pop()),'le journal finit par « arrete proprement »');
  r=await usine(b,['expert','--auto']);ok(r.code===0&&/Arret voulu/.test(r.out),'apres un arret voulu, le lancement automatique (--auto) ne relance rien');
  dire('3. REPRISE apres l\'arret');
  const c2=courses();r=await usine(b,['expert','--cycles','1']);
  ok(r.code===0&&pop().generation===g1+1,'reprise : generation '+g1+' -> '+pop().generation+' (attendu '+(g1+1)+'), code '+r.code);
  {const L=lignes(path.join(sel,'courses.jsonl')),vus=new Set(),e=pop().epoque;let doubles=0;for(const l of L){if(l.panne||l.epoque!==e)continue;const k=l.sha+'|'+l.graine;if(vus.has(k))doubles++;vus.add(k);}
    ok(doubles===0,'aucune epreuve jouee deux fois ('+L.length+' lignes, '+(courses()-c2)+' jouees a la reprise, '+(c2-c1)+' finies pendant l\'arret)');}
  dire('4. COUPURE BRUTALE : les processus sont tues en pleine generation');
  const f2=enFond(b,['expert']);
  await attendre(()=>fs.existsSync(path.join(sel,'verrou.json'))&&(lireJson(path.join(X,'phase.json'))||{}).phase==='selection',1500);await dormir(40000);
  const g2=pop().generation,pidSel=(lireJson(path.join(sel,'verrou.json'))||{}).pid;
  try{cp.execFileSync('taskkill',['/PID',String(f2.p.pid),'/T','/F'],{stdio:'ignore'});}catch(e){try{f2.p.kill('SIGKILL');}catch(x){}}
  await attendre(()=>!vivant(pidSel),30);
  ok(fs.existsSync(path.join(X,'verrou.json'))&&!vivant(pidSel),'tues (usine et selection) : les verrous restent sur le disque, sans proprietaire');
  ok(!!pop()&&lignes(path.join(sel,'courses.jsonl')).filter(l=>l.ILLISIBLE).length<=1,'population.json se relit ; au plus une ligne coupee dans courses.jsonl');
  r=await usine(b,['tableau']);ok(/ARRETEE SANS PREVENIR/.test(r.out),'le tableau dit « ARRETEE SANS PREVENIR »');
  r=await usine(b,['expert','--cycles','1']);
  ok(r.code===0&&pop().generation===g2+1,'reprise apres coupure : generation '+g2+' -> '+pop().generation+' (attendu '+(g2+1)+'), code '+r.code);
  ok(lignes(path.join(sel,'generations.jsonl')).filter(l=>l.ILLISIBLE).length===0&&lignes(path.join(X,'cycles.jsonl')).filter(l=>l.ILLISIBLE).length===0,'aucun journal abime');
  dire('5. PLATEAU, EXPORT, PAQUET');
  const sec=lignes(path.join(X,'secousses.jsonl')),suivi=lireJson(path.join(X,'suivi.json'))||{},nSec=sec.length+(suivi.secousse?1:0);
  ok(nSec>=1,nSec+' secousse(s) ouverte(s) ; '+sec.map(s=>'generations '+s.debut+' a '+s.finReelle+' : diversite '+s.diversiteAvant+' -> '+s.diversiteApres+(s.sacrePendant?' (sacre pendant)':'')).join(' ; '));
  const duels=lignes(path.join(X,'duels.jsonl')),H=lignes(path.join(b.d,'paquet','historique','journal.jsonl')),fiche=lireJson(path.join(b.d,'paquet','expert.json')),P0=pop();
  dire('     sacres de la petite selection : '+(P0.sacres||[]).map(s=>'gen. '+s.generation+' '+s.id).join(', ')+' ; champion '+P0.champion.id);
  dire('     examens : '+duels.map(d=>d.candidatId+' contre '+(d.titulaireId||'personne')+' -> '+d.decision+(d.p!=null?' (p '+d.p+', rapport '+d.rapport+', '+d.graines+' graines)':'')).join(' ; '));
  if((P0.sacres||[]).length){ok(!!fiche,'un champion sacre a ete exporte dans le paquet d\'essai : '+(fiche&&fiche.id)+' ; historique : '+H.map(h=>h.quoi+' '+h.id).join(', '));
    r=await usine(b,['verifier']);ok(r.code===0,'usine verifier sur le paquet d\'essai : code '+r.code+' — '+r.out.trim().split('\n').pop());}
  else dire('     (aucun sacre dans cette petite selection : pas d\'export a controler ici ; voir l\'essai « duel »)');
  r=await usine(b,['tableau']);dire('LE TABLEAU A LA FIN :\n'+r.out);
}

async function duel(){
  /* deux vrais pilotes de la pepiniere de la mine : son champion, et son pilote de depart (celui du coffre) */
  const src=path.join(EXPERT,'etat-xeon-mine'),id='892c70a351e4',P=require('./paquet'),U=require('./commun');
  const popV=lireJson(path.join(src,'population.json')),nom=fs.readdirSync(path.join(src,'champions')).filter(f=>f.endsWith('-'+id+'.json'))[0];
  const C=lireJson(path.join(src,'champions',nom)),texteC=fs.readFileSync(path.join(src,'champions',nom.replace(/\.json$/,'.js')),'utf8');
  const cfgMine=lireJson(path.join(EXPERT,'config-mine.json')),ref=popV.reference;
  const texteD=fs.readFileSync(path.join(src,'pilotes',lignes(path.join(src,'coffre.jsonl')).filter(l=>l.generation===0).pop().sha.slice(0,12)+'.js'),'utf8'),shaD=U.Gn.shaPilote(texteD);
  const D={id:ref.id,sha:shaD,generation:0,genome:ref.genome,x:C.x,main:C.main,retouches:C.retouches};
  const banc={epreuve:'epreuve-carte.js',carte:'grotte',palier:30,tmax:480,apres:420,main:{decision:3,appui:2},graines:{base:7000000,pas:43,depart:2600000},parRegard:6,regardsMax:2,alpha:0.05,pAbandon:0.6,rapportMax:0.95,gardeMinutes:60,travailleurs:2};
  const monter=(nomBac,cand,texteCand,titu,texteTitu,bancEtat)=>{
    const b=bac(nomBac),sel=path.join(b.d,'selection');fs.mkdirSync(path.join(sel,'champions'),{recursive:true});
    fs.writeFileSync(path.join(sel,'population.json'),JSON.stringify({format:'expert-1',epoque:popV.epoque,generation:popV.generation,champion:{id:cand.id,depuis:cand.generation},vivants:popV.vivants.slice(0,4)}));
    fs.writeFileSync(path.join(sel,'champions','g0000-'+cand.id+'.json'),JSON.stringify(cand));fs.writeFileSync(path.join(sel,'champions','g0000-'+cand.id+'.js'),texteCand);
    fs.writeFileSync(path.join(b.d,'usine.json'),JSON.stringify({format:'usine-1',filieres:{expert:{genre:'expert',niveau:'expert',palierVise:30,selection:{config:path.join(EXPERT,'config-mine.json'),etat:sel,travailleurs:2,cycle:1},banc}}},null,1));
    /* le titulaire, pose a la main dans le paquet d'essai */
    process.env.USINE_PAQUET=b.env.USINE_PAQUET;
    const Pq=(delete require.cache[require.resolve('./paquet')],delete require.cache[require.resolve('./commun')],require('./paquet'));
    Pq.poser(Pq.fiche({niveau:'expert',id:titu.id,palierVise:30,texte:texteTitu,genome:titu.genome,reglagesExpert:titu.x,main:{type:'robot',decision:3,appui:2},fabrication:{genre:'expert',config:'ml/ecurie/expert/config-mine.json',retouches:titu.retouches},
      mesures:[{quoi:'titulaire de l\'essai',valeur:0,unite:'-',source:'ml/usine/essai.js'}]}),texteTitu,{quoi:'essai'});
    if(bancEtat){fs.mkdirSync(path.join(b.d,'usine','banc'),{recursive:true});fs.copyFileSync(bancEtat,path.join(b.d,'usine','banc','expert.jsonl'));}
    return b;};
  dire('A. LE CHAMPION '+id+' CONTRE LE PILOTE DE DEPART '+D.id+' (titulaire) : dans la grotte, palier 30, 6 graines par regard, 2 a la fois');
  let b=monter('duel-promu',C,texteC,D,texteD,null),t0=Date.now(),r=await usine(b,['promouvoir','expert']);
  const d1=lignes(path.join(b.d,'usine','expert','duels.jsonl')).pop()||{},f1=lireJson(path.join(b.d,'paquet','expert.json'));
  dire(r.out.trim().split('\n').filter(s=>/duel|PROMU|refuse|contrat|banc/.test(s)).map(s=>'     '+s).join('\n'));
  ok(d1.decision==='promu'&&f1.id===id,'decision « '+d1.decision+' » en '+Math.round((Date.now()-t0)/60000)+' min : pretendant '+JSON.stringify(d1.pretendant&&{morts:d1.pretendant.morts,minutes:d1.pretendant.minutes,parMin:d1.pretendant.parMin})+', titulaire '+JSON.stringify(d1.titulaire&&{morts:d1.titulaire.morts,minutes:d1.titulaire.minutes,parMin:d1.titulaire.parMin})+', p '+d1.p+', rapport '+d1.rapport+' ; le paquet d\'essai porte '+f1.id);
  const H=lignes(path.join(b.d,'paquet','historique','journal.jsonl')),arch=fs.existsSync(path.join(b.d,'paquet','historique','expert'))?fs.readdirSync(path.join(b.d,'paquet','historique','expert')):[];
  ok(H.some(h=>h.quoi==='promotion'&&h.id===id&&h.ancien===D.id)&&arch.length===1,'historique : une ligne « promotion » ('+id+' a la place de '+D.id+') et l\'ancienne fiche gardee ('+arch.join(', ')+')');
  r=await usine(b,['verifier']);ok(r.code===0,'usine verifier sur ce paquet : code '+r.code);
  r=await usine(b,['promouvoir','expert']);ok(/deja le titulaire/.test(r.out),'relance : « '+r.out.trim().split('\n').pop().slice(0,80)+' »');
  dire('B. LE SENS INVERSE : le pilote de depart contre le champion (titulaire), memes graines : rien ne doit etre rejoue');
  b=monter('duel-refuse',D,texteD,C,texteC,path.join(BAC,'duel-promu','usine','banc','expert.jsonl'));t0=Date.now();r=await usine(b,['promouvoir','expert']);
  const d2=lignes(path.join(b.d,'usine','expert','duels.jsonl')).pop()||{},f2=lireJson(path.join(b.d,'paquet','expert.json')),H2=lignes(path.join(b.d,'paquet','historique','journal.jsonl'));
  ok(d2.decision==='refuse'&&f2.id===id,'decision « '+d2.decision+' » en '+Math.round((Date.now()-t0)/1000)+' s (p '+d2.p+', rapport '+d2.rapport+') ; le paquet garde '+f2.id);
  ok(!/a jouer/.test(r.out),'aucune epreuve rejouee : tout vient des courses gardees du premier duel');
  ok(H2.some(h=>h.quoi==='refus'&&h.id===D.id),'historique : une ligne « refus » pour '+D.id);
}
/* LE SACRE EXPORTE TOUT SEUL : la meme petite selection, mais avec un sacre volontairement facile (tout pretendant qui fait au moins aussi bien
   sur 3 graines est couronne), pour voir l'usine faire seule, entre deux cycles : champion sacre -> examen -> fiche dans le paquet d'essai,
   puis sacre suivant -> duel contre ce titulaire -> promotion ou refus, tout ecrit dans l'historique. */
async function sacreEssai(){
  const b=bac('sacre'),sel=path.join(b.d,'selection'),X=path.join(b.d,'usine','expert'),pop=()=>lireJson(path.join(sel,'population.json'));
  const cfg=Object.assign(lireJson(path.join(EXPERT,'config.json')),{population:4,renvois:1,grainesParGeneration:2,tmax:90,apres:40,travailleurs:2,gardeMinutes:20,coffre:{graines:2},
    sacre:{epreuvesMin:1,graines:3,regardsMax:1,alpha:1,pAbandon:1,rapportMax:10,margeNote:5,repos:0},graines:{base:7000000,pas:43,entrainement:3300000,validation:3400000,coffre:3500000}});
  fs.writeFileSync(path.join(b.d,'config-expert.json'),JSON.stringify(cfg,null,1));
  fs.writeFileSync(path.join(b.d,'usine.json'),JSON.stringify({format:'usine-1',filieres:{expert:{genre:'expert',niveau:'expert',palierVise:30,
    selection:{config:path.join(b.d,'config-expert.json'),etat:sel,travailleurs:2,cycle:1},
    banc:{epreuve:'epreuve.js',palier:30,tmax:90,apres:40,main:{decision:3,appui:2},graines:{base:7000000,pas:43,depart:2500000},parRegard:3,regardsMax:2,alpha:0.3,pAbandon:0.7,rapportMax:0.95,gardeMinutes:20,travailleurs:2}}}},null,1));
  dire('TROIS CYCLES d\'une generation, sacre facile : l\'usine doit exporter seule');
  const t0=Date.now(),r=await usine(b,['expert','--cycles','3']);
  const P0=pop()||{},duels=lignes(path.join(X,'duels.jsonl')),H=lignes(path.join(b.d,'paquet','historique','journal.jsonl')),fiche=lireJson(path.join(b.d,'paquet','expert.json'));
  ok(r.code===0&&P0.generation===3,'code '+r.code+' en '+Math.round((Date.now()-t0)/60000)+' min ; generation '+P0.generation+' ; sacres : '+((P0.sacres||[]).map(s=>'gen. '+s.generation+' '+s.id).join(', ')||'aucun'));
  ok((P0.sacres||[]).length>=1,'au moins un sacre dans la petite selection');
  ok(!!fiche&&(P0.sacres||[]).some(s=>s.id===fiche.id),'le paquet d\'essai porte un champion sacre par la selection : '+(fiche&&fiche.id)+' (pose le '+(fiche&&fiche.date)+')');
  dire('     examens : '+(duels.map(d=>d.candidatId+' contre '+(d.titulaireId||'personne')+' -> '+d.decision+(d.p!=null?' (p '+d.p+', rapport '+d.rapport+', '+d.graines+' graines)':' ('+d.graines+' graines, '+JSON.stringify(d.pretendant&&{morts:d.pretendant.morts,minutes:d.pretendant.minutes})+')')).join(' ; ')||'aucun'));
  dire('     historique du paquet d\'essai : '+(H.map(h=>h.quoi+' '+h.id+(h.ancien?' (a la place de '+h.ancien+')':'')).join(' ; ')||'vide'));
  ok(H.length>=1&&H.length===duels.filter(d=>/promu|refuse/.test(d.decision)).length,'une ligne d\'historique par examen juge ('+H.length+')');
  if(fiche){const v=await usine(b,['verifier']);ok(v.code===0,'usine verifier sur le paquet d\'essai : code '+v.code+' — '+v.out.trim().split('\n').pop());
    ok(fiche.mesures.length>=1&&fiche.mesures.every(m=>typeof m.valeur==='number'&&m.source),'la fiche porte '+fiche.mesures.length+' mesure(s) chiffree(s) et sourcee(s) : '+fiche.mesures.map(m=>m.valeur+' '+m.unite).join(', '));}
  const journal=fs.readFileSync(path.join(X,'usine.log'),'utf8').split('\n').filter(s=>/EXAMEN|PROMU|refuse :|duel,|banc :|contrat/.test(s)).map(s=>'     '+s.slice(0,260));
  dire('     le journal de l\'usine :\n'+journal.join('\n'));
}
/* LE TOUT PUBLIC : (1) la selection des bots en tout petit (ml/evolution/config-essai.json) pilotee par l'usine : cycles, arret, reprise ;
   (2) le banc par ml/bot/noter.js sur de vrais pilotes : le champion du Ryzen (celui du paquet) contre le temoin c0025, dans les deux sens. */
async function publicEssai(){
  const U=require('./commun'),EVO=path.join(RACINE,'ml','evolution'),PART=process.argv[3]||'tout';
  if(PART!=='duel'){
    const b=bac('public-chaine'),sel=path.join(b.d,'selection'),X=path.join(b.d,'usine','public'),pop=()=>lireJson(path.join(sel,'population.json'));
    /* evoluer.js garde le numero de la generation finie tant que la suivante n'a pas commence (etape « fin ») */
    const gen=()=>{const p=pop();return p?(p.etape==='fin'?p.generation+1:p.generation):null;};
    fs.writeFileSync(path.join(b.d,'usine.json'),JSON.stringify({format:'usine-1',filieres:{public:{genre:'public',niveau:'tout-public',
      selection:{config:path.join(EVO,'config-essai.json'),etat:sel,travailleurs:2,cycle:1},
      banc:{regime:'allege',tmax:120,graines:{depart:6007104,pas:37},parRegard:3,regardsMax:1,alpha:0.3,pAbandon:0.6,gainMin:0.5,gardeSpectacle:0.8,travailleurs:2},
      plateau:{apres:1,duree:1,config:{immigres:2,immigreGenes:16,immigreSigma:0.45}}}}},null,1));
    dire('1. LA SELECTION DES BOTS EN PETIT, PAR L\'USINE : deux cycles d\'une generation, 2 courses a la fois');
    let t0=Date.now(),r=await usine(b,['public','--cycles','2']);
    ok(r.code===0&&gen()===2&&lignes(path.join(X,'cycles.jsonl')).length===2,'code '+r.code+' en '+Math.round((Date.now()-t0)/60000)+' min ; '+gen()+' generations finies (attendu 2) ; cycles : '+lignes(path.join(X,'cycles.jsonl')).map(c=>c.de+'->'+c.a+(c.secousse?' (secousse)':'')+' code '+c.code).join(', '));
    if(r.code!==0)dire('     fin du journal : '+(fs.existsSync(path.join(sel,'sortie.log'))?fs.readFileSync(path.join(sel,'sortie.log'),'utf8').trim().split('\n').slice(-4).join(' | ').slice(0,600):r.out.slice(-400)));
    const f=enFond(b,['public']);
    ok(await attendre(()=>fs.existsSync(path.join(sel,'verrou.json'))&&(lireJson(path.join(X,'phase.json'))||{}).phase==='selection',1500),'relancee en fond : la selection joue');
    await dormir(40000);t0=Date.now();
    await usine(b,['arreter','public']);await attendre(()=>f.code!==undefined,60);
    ok(f.code===0&&!fs.existsSync(path.join(X,'verrou.json'))&&!U.verrouVivant(path.join(sel,'verrou.json')),'arret propre en '+Math.round((Date.now()-t0)/1000)+' s : code '+f.code+', verrous rendus');
    const g1=gen();r=await usine(b,['public','--cycles','1']);
    ok(r.code===0&&gen()===g1+1,'reprise : '+g1+' -> '+gen()+' generations finies (attendu '+(g1+1)+'), code '+r.code);
    ok(fs.existsSync(path.join(sel,'sortie.log'))&&fs.statSync(path.join(sel,'sortie.log')).size>0,'le journal de la selection est bien garde dans son sortie.log ('+fs.readFileSync(path.join(sel,'sortie.log'),'utf8').split(/\n/).length+' lignes)');
    const sec=lignes(path.join(X,'secousses.jsonl')),suivi=lireJson(path.join(X,'suivi.json'))||{};
    ok(sec.length+(suivi.secousse?1:0)>=1,'secousse(s) : '+sec.map(s=>'generations '+s.debut+' a '+s.finReelle+', diversite '+s.diversiteAvant+' -> '+s.diversiteApres).join(' ; ')+(suivi.secousse?' ; une en cours':''));
    dire('     examens : '+(lignes(path.join(X,'duels.jsonl')).map(d=>d.candidatId+' contre '+(d.titulaireId||'personne')+' -> '+d.decision).join(' ; ')||'aucun (pas de champion sacre dans cette petite selection)'));
  }
  if(PART!=='chaine'){
    const B='origin/evolution-ryzen',git=a=>cp.execFileSync('git',a,{cwd:RACINE,encoding:'utf8',maxBuffer:64*1024*1024});
    const popR=JSON.parse(git(['show',B+':ml/evolution/etat/population.json'])),fich=popR.champion.fichier,texteC=git(['show',B+':ml/evolution/'+fich]),C=JSON.parse(git(['show',B+':ml/evolution/'+fich.replace(/\.js$/,'.json')]));
    const cfg=U.Cm.lireConfig(null),gT=U.Gn.genomeTemoin(cfg),texteT=U.Gn.ecrirePilote(gT,{cfg}),T={id:U.Gn.idDe(gT),shaPilote:U.Gn.shaPilote(texteT),genome:gT,generation:0};
    const banc={regime:'allege',tmax:900,graines:{depart:6007104,pas:37},parRegard:8,regardsMax:2,alpha:0.05,pAbandon:0.6,gainMin:0.5,gardeSpectacle:0.5,travailleurs:2};
    const monter=(nomBac,cand,texteCand,titu,texteTitu,copie)=>{
      const b=bac(nomBac),sel=path.join(b.d,'selection');fs.mkdirSync(path.join(sel,'champions'),{recursive:true});
      fs.writeFileSync(path.join(sel,'population.json'),JSON.stringify({generation:popR.generation,champion:{id:cand.id,depuis:cand.generation,fichier:'champions/g-'+cand.id+'.js'},vivants:popR.vivants.slice(0,4)}));
      fs.writeFileSync(path.join(sel,'champions','g-'+cand.id+'.json'),JSON.stringify(cand));fs.writeFileSync(path.join(sel,'champions','g-'+cand.id+'.js'),texteCand);
      fs.writeFileSync(path.join(b.d,'usine.json'),JSON.stringify({format:'usine-1',filieres:{public:{genre:'public',niveau:'tout-public',selection:{config:null,etat:sel,travailleurs:2,cycle:1},banc}}},null,1));
      process.env.USINE_PAQUET=b.env.USINE_PAQUET;
      const Pq=(delete require.cache[require.resolve('./paquet')],delete require.cache[require.resolve('./commun')],require('./paquet'));
      Pq.poser(Pq.fiche({niveau:'tout-public',id:titu.id,palierVise:7,texte:texteTitu,genome:titu.genome,main:{type:'humain',decision:6,appui:4},fabrication:{genre:'public'},
        mesures:[{quoi:'titulaire de l\'essai',valeur:0,unite:'-',source:'ml/usine/essai.js'}]}),texteTitu,{quoi:'essai'});
      if(copie){fs.mkdirSync(path.join(b.d,'usine','banc'),{recursive:true});fs.cpSync(copie,path.join(b.d,'usine','banc','public'),{recursive:true});}
      return b;};
    dire('2. LE BANC DU TOUT PUBLIC (ml/bot/noter.js) : le champion du Ryzen '+C.id+' contre le temoin '+T.id+' (titulaire), 8 graines par regard, 900 s au plus, 2 a la fois');
    let b=monter('public-promu',C,texteC,T,texteT,null),t0=Date.now(),r=await usine(b,['promouvoir','public']);
    const d1=lignes(path.join(b.d,'usine','public','duels.jsonl')).pop()||{},f1=lireJson(path.join(b.d,'paquet','tout-public.json'));
    dire(r.out.trim().split('\n').filter(s=>/duel|PROMU|refuse|panne|⚠/.test(s)).map(s=>'     '+s).join('\n'));
    ok(d1.decision==='promu'&&f1.id===C.id,'decision « '+d1.decision+' » en '+Math.round((Date.now()-t0)/60000)+' min : pretendant '+JSON.stringify(d1.pretendant)+', titulaire '+JSON.stringify(d1.titulaire)+', ecart '+d1.gain+' palier, p '+d1.p+' ; le paquet d\'essai porte '+f1.id+' (palier vise '+f1.palierVise+')');
    r=await usine(b,['verifier']);ok(r.code===0,'usine verifier sur ce paquet : code '+r.code);
    dire('3. LE SENS INVERSE : le temoin contre le champion (titulaire), memes graines');
    b=monter('public-refuse',T,texteT,C,texteC,path.join(BAC,'public-promu','usine','banc','public'));t0=Date.now();r=await usine(b,['promouvoir','public']);
    const d2=lignes(path.join(b.d,'usine','public','duels.jsonl')).pop()||{},f2=lireJson(path.join(b.d,'paquet','tout-public.json'));
    ok(d2.decision==='refuse'&&f2.id===C.id,'decision « '+d2.decision+' » en '+Math.round((Date.now()-t0)/1000)+' s (ecart '+d2.gain+' palier, p '+d2.p+') ; le paquet garde '+f2.id);
    ok(!/noter\.js, \d+ graines/.test(r.out),'aucune course rejouee : tout vient des notes gardees du premier duel');
  }
}
/* LA STRATEGIE ANTI-PLATEAU (11/12, ml/usine/plateau.js) dans le vrai jeu. La petite selection ne peut sacrer personne (il faudrait 99 epreuves
   pour pretendre) : elle stagne des sa premiere generation. Le plateau est regle au plus court (episode d'une generation, une generation de
   repos) : cycle 2 = cran 1, cycle 4 = cran 2, cycle 6 = cran 3. Un autre niveau est pose dans le paquet d'essai (une copie de la fiche du tout
   public) pour que le migrant existe. L'usine est arretee apres le cycle 4 et relancee : rien ne doit etre fait deux fois. */
async function plateauEssai(){
  const b=bac('plateau'),sel=path.join(b.d,'selection'),X=path.join(b.d,'usine','expert'),pop=()=>lireJson(path.join(sel,'population.json'));
  const base=Object.assign(lireJson(path.join(EXPERT,'config.json')),{population:4,renvois:1,grainesParGeneration:2,tmax:90,apres:40,travailleurs:2,gardeMinutes:20,coffre:{graines:2},
    sacre:{epreuvesMin:99,graines:2,regardsMax:1,alpha:0.5,pAbandon:1,rapportMax:0.95,margeNote:1,repos:0},graines:{base:7000000,pas:43,entrainement:3600000,validation:3700000,coffre:3800000}});
  const fc=path.join(b.d,'config-expert.json'),texteCfg=JSON.stringify(base,null,1);fs.writeFileSync(fc,texteCfg);
  fs.writeFileSync(path.join(b.d,'usine.json'),JSON.stringify({format:'usine-1',filieres:{expert:{genre:'expert',niveau:'expert',palierVise:30,
    selection:{config:fc,etat:sel,travailleurs:2,cycle:3},
    banc:{epreuve:'epreuve.js',palier:30,tmax:90,apres:40,main:{decision:3,appui:2},graines:{base:7000000,pas:43,depart:2500000},parRegard:3,regardsMax:2,alpha:0.2,pAbandon:0.6,rapportMax:0.95,gardeMinutes:20,travailleurs:2},
    plateau:{strategie:'paliers',apres:1,duree:1,repos:1,pas:{depart:1.5,croissance:1.5,max:3,tolerance:0.6,cohorteMin:1},injection:{revenants:1,centroide:1,explorateurs:1,migrants:1,elite:3,epreuvesMin:2},redemarrage:{part:0.5}}}}},null,1));
  /* un autre niveau dans le paquet d'essai : la fiche du tout public du vrai paquet, copiee (le vrai paquet est seulement lu) */
  {const vrai=path.join(RACINE,'ml','paquet'),f=lireJson(path.join(vrai,'tout-public.json'));
    if(f&&f.pilote&&f.pilote.fichier){fs.mkdirSync(path.join(b.d,'paquet','pilotes'),{recursive:true});fs.copyFileSync(path.join(vrai,'tout-public.json'),path.join(b.d,'paquet','tout-public.json'));
      fs.copyFileSync(path.join(vrai,f.pilote.fichier),path.join(b.d,'paquet',f.pilote.fichier));dire('     (paquet d\'essai : le tout public '+f.id+' y est copie, pour le migrant)');}
    else dire('     (pas de fiche tout public dans le vrai paquet : l\'essai se fera sans migrant)');}
  const gens=()=>lignes(path.join(sel,'generations.jsonl')),L=g=>gens().filter(l=>l.generation===g).pop()||{},suivi=()=>lireJson(path.join(X,'suivi.json'))||{};
  const sec=()=>lignes(path.join(X,'secousses.jsonl')),cand=()=>fs.existsSync(path.join(sel,'candidats'))?fs.readdirSync(path.join(sel,'candidats')):[];
  const journal=re=>fs.readFileSync(path.join(X,'usine.log'),'utf8').split('\n').filter(s=>re.test(s)).map(s=>'       '+s.slice(0,330)).join('\n');
  dire('1. QUATRE CYCLES : generation 0, puis cran 1 (mutation adaptative), une generation calme, puis cran 2 (injection de diversite)');
  let t0=Date.now(),r=await usine(b,['expert','--cycles','4']);
  ok(r.code===0&&pop()&&pop().generation===4,'code '+r.code+' en '+Math.round((Date.now()-t0)/60000)+' min ; generation '+(pop()&&pop().generation)+' (attendu 4 : le cycle de 3 generations demande a ete raccourci a 1 par la strategie)');
  const ch0=L(0).champion&&L(0).champion.id,s1=sec(),e2=suivi().secousse||{},inj=e2.injectes||[],C1=cand();
  ok(s1.length===1&&s1[0].cran===1&&s1[0].debut===1&&s1[0].finReelle===2&&s1[0].pas===1.5,'cran 1 : un episode ferme, generations '+(s1[0]&&s1[0].debut)+' a '+(s1[0]&&s1[0].finReelle)+', pas x'+(s1[0]&&s1[0].pas)+', diversite '+(s1[0]&&s1[0].diversiteAvant)+' -> '+(s1[0]&&s1[0].diversiteApres));
  ok(/"sigmaMutation":0\.225/.test(journal(/config de l'episode \(cran 1/)),'cran 1 : la config de l\'episode porte les pas agrandis\n'+journal(/config de l'episode \(cran 1/));
  ok(e2.cran===2&&e2.debut===3&&inj.length>=2,'cran 2 : episode ouvert a la generation 3, pas x'+e2.pas+' ('+e2.raisonDuPas+') ; '+inj.length+' pilote(s) injecte(s) : '+inj.map(c=>c.type+' '+c.id).join(', '));
  ok(inj.some(c=>c.type==='centre')&&inj.some(c=>c.type==='explorateur'),'cran 2 : un centre de l\'elite et un explorateur au moins'+(inj.some(c=>c.type==='migrant')?', et un migrant ('+inj.find(c=>c.type==='migrant').source+')':' (pas de migrant)'));
  ok(C1.length===inj.length&&C1.every(f=>/\.json\.pris$/.test(f)),'la selection a PRIS chaque candidat depose ('+C1.join(', ')+')');
  const p3=(L(3).population||[]).map(x=>x.id);
  ok(inj.every(c=>p3.includes(c.id))&&p3.length===4+inj.length,'generation 3 : les '+inj.length+' pilotes injectes ont joue avec les 4 autres ('+p3.length+' pilotes notes)');
  ok((L(3).renvoyes||[]).length===1+inj.length&&pop().vivants.length===4,'generation 3 : '+(L(3).renvoyes||[]).length+' renvois (1 + '+inj.length+' injectes) : la population revient a '+pop().vivants.length+' pilotes ; injectes encore la : '+(inj.filter(c=>pop().vivants.some(v=>v.id===c.id)).map(c=>c.type).join(', ')||'aucun'));
  ok(fs.readFileSync(fc,'utf8')===texteCfg,'la config de la selection n\'a pas ete touchee (l\'episode vit dans usine/expert/config-secousse.json)');
  dire('2. ARRET, REPRISE : deux cycles de plus, une generation calme puis cran 3 (redemarrage partiel)');
  t0=Date.now();r=await usine(b,['expert','--cycles','2']);
  ok(r.code===0&&pop().generation===6,'code '+r.code+' en '+Math.round((Date.now()-t0)/60000)+' min ; generation '+pop().generation+' (attendu 6)');
  const s2=sec(),e3=suivi().secousse||{},inj3=e3.injectes||[],l5=L(5);
  ok(s2.length===2&&s2[1].cran===2&&s2[1].debut===3&&s2[1].finReelle===4&&s2.filter(x=>x.debut===1).length===1,'apres la reprise : deux episodes fermes, aucun en double (cran '+s2.map(x=>x.cran).join(', ')+') ; cran 2 : diversite '+(s2[1]&&s2[1].diversiteAvant)+' -> '+(s2[1]&&s2[1].diversiteApres));
  ok(e3.cran===3&&e3.debut===5,'cran 3 : episode ouvert a la generation 5, pas x'+e3.pas+' ('+e3.raisonDuPas+')');
  ok(/REDEMARRAGE PARTIEL/.test(journal(/config de l'episode \(cran 3/))&&/"renvois":2/.test(journal(/config de l'episode \(cran 3/)),'cran 3 : la config de cette generation demande 2 renvois sur 4 (au lieu de 1)\n'+journal(/config de l'episode \(cran 3/));
  ok((l5.renvoyes||[]).length===2+inj3.length&&(l5.nes||[]).length===2&&pop().vivants.length===4,'generation 5 : '+(l5.renvoyes||[]).length+' renvois (2 du redemarrage + '+inj3.length+' injectes), '+(l5.nes||[]).length+' naissances ('+(l5.nes||[]).map(x=>x.origine).join(', ')+') ; population : '+pop().vivants.length);
  ok(!inj3.some(c=>c.type==='migrant'),'cran 3 : le migrant deja venu au cran 2 n\'est pas depose une seconde fois ('+(inj3.map(c=>c.type).join(', ')||'aucun injecte')+')');
  ok(!!ch0&&pop().champion.id===ch0&&pop().vivants.some(v=>v.id===ch0),'le champion ('+ch0+') est toujours le champion et toujours dans la population');
  {const C=lignes(path.join(sel,'courses.jsonl')).filter(l=>!l.ILLISIBLE),ep=new Set(C.map(l=>l.epoque)),vus=new Set();let doubles=0;for(const l of C){if(l.panne)continue;const k=l.sha+'|'+l.graine;if(vus.has(k))doubles++;vus.add(k);}
    ok(ep.size===1&&doubles===0,'une seule epoque du debut a la fin ('+[...ep].join(', ')+') : aucune note remise a zero ; '+C.length+' epreuves, aucune jouee deux fois');}
  const cy=lignes(path.join(X,'cycles.jsonl'));
  ok(cy.length===6&&cy.map(c=>c.secousse?1:0).join('')==='010101'&&cy.every(c=>c.a===c.de+1),'six cycles d\'une generation ; en episode : '+cy.map(c=>c.de+(c.secousse?'*':'')).join(' '));
  const bil=lignes(path.join(X,'bilans.jsonl'));
  ok(bil.length>=1&&bil[0].debut===1,'bilan(s) d\'episode : '+bil.map(x=>'generations '+x.debut+' a '+x.fin+' (cran '+x.cran+') : '+x.nouveauNes.passes+' nouveau-ne(s) sur '+x.nouveauNes.nes+' ont passe leur premier renvoi (reference : '+x.reference.passes+' sur '+x.reference.nes+')').join(' ; '));
  r=await usine(b,['plateau','expert']);ok(r.code===0&&/LA STRATEGIE ANTI-PLATEAU/.test(r.out)&&/cran 3/.test(r.out),'« usine plateau expert » ecrit le diagnostic (code '+r.code+')');
  dire(r.out.split('\n').filter(s=>s.trim()).map(s=>'     '+s.slice(0,300)).join('\n'));
  r=await usine(b,['tableau']);ok(/cran 3/.test(r.out),'le tableau dit ou en est la strategie');dire('LE TABLEAU A LA FIN :\n'+r.out);
  dire('     le journal de l\'usine (plateau) :\n'+journal(/PLATEAU|episode|injection|bilan/));
}
(async()=>{
  if(QUOI==='plateau'){fs.mkdirSync(BAC,{recursive:true});dire('ESSAI « plateau » — '+new Date().toLocaleString('fr-FR')+' — Node '+process.version);await plateauEssai();
    dire((fautes?'⚠ '+fautes+' CONTROLE(S) RATE(S)':'TOUS LES CONTROLES PASSENT')+' — '+Math.round((Date.now()-t00)/60000)+' min');fs.writeFileSync(path.join(BAC,'RAPPORT-plateau.txt'),rapport.join('\n')+'\n');process.exit(fautes?1:0);}
  if(QUOI==='public'){fs.mkdirSync(BAC,{recursive:true});dire('ESSAI « public » — '+new Date().toLocaleString('fr-FR')+' — Node '+process.version);await publicEssai();
    dire((fautes?'⚠ '+fautes+' CONTROLE(S) RATE(S)':'TOUS LES CONTROLES PASSENT')+' — '+Math.round((Date.now()-t00)/60000)+' min');fs.writeFileSync(path.join(BAC,'RAPPORT-public'+(process.argv[3]?'-'+process.argv[3]:'')+'.txt'),rapport.join('\n')+'\n');process.exit(fautes?1:0);}
  fs.mkdirSync(BAC,{recursive:true});dire('ESSAI « '+QUOI+' » — '+new Date().toLocaleString('fr-FR')+' — Node '+process.version);
  if(QUOI==='chaine')await chaine();else if(QUOI==='duel')await duel();else if(QUOI==='sacre')await sacreEssai();else{console.log('node ml/usine/essai.js chaine|sacre|duel|public|plateau');process.exit(2);}
  dire((fautes?'⚠ '+fautes+' CONTROLE(S) RATE(S)':'TOUS LES CONTROLES PASSENT')+' — '+Math.round((Date.now()-t00)/60000)+' min');
  fs.writeFileSync(path.join(BAC,'RAPPORT-'+QUOI+'.txt'),rapport.join('\n')+'\n');process.exit(fautes?1:0);
})().catch(e=>{dire('ERREUR DE L\'ESSAI : '+(e&&e.stack||e));try{fs.writeFileSync(path.join(BAC,'RAPPORT-'+QUOI+'.txt'),rapport.join('\n')+'\n');}catch(x){}process.exit(1);});
