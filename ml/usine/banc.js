/* ===== L'USINE : LE BANC DE VALIDATION (10/12/2026) =====
   Un pretendant n'entre dans ml/paquet/ que s'il BAT le titulaire ici. Trois garde-fous :
     1. LE CONTRAT : node ml/bot/verifier.js doit passer sur cette version du jeu et du bot (l'instrument est-il juste ?). Joue une fois par
        version, puis relu (etat/contrat.json).
     2. LE COFFRE DU PAQUET : des graines reservees a ce banc (usine.json, "banc.graines"), qu'aucune selection ne joue jamais. Le pretendant
        et le titulaire y jouent LES MEMES courses, dans les memes conditions.
     3. LE DUEL EN PLUSIEURS REGARDS : un lot de graines, on regarde ; si ce n'est pas tranche, un lot de plus (regardsMax au plus).
        Promu si la probabilite d'un tel ecart par hasard est <= alpha ET si le gain atteint le minimum demande ; refuse des que p > pAbandon.
   L'expert se mesure a l'epreuve a palier impose (ml/ecurie/expert/epreuve.js), en morts par minute. Le tout public se mesure par
   ml/bot/noter.js en course naturelle, en palier atteint, graine par graine.
   Chaque course jouee est gardee (etat/banc/) : un arret au milieu d'un duel ne fait rien rejouer. */
'use strict';
const fs=require('fs'),path=require('path'),cp=require('child_process');
const U=require('./commun'),{RACINE,ETAT,r2}=U;
const EXPERT=path.join(RACINE,'ml','ecurie','expert'),BOT=path.join(RACINE,'ml','bot');
/* le contrat ne depend que du code et du jeu : son resultat est range avec l'usine elle-meme, meme pendant un essai dans un bac a part */
const F_CONTRAT=path.join(__dirname,'etat','contrat.json');

function tuer(p){if(!p||p.exitCode!=null)return;
  if(process.platform==='win32'){try{cp.execFileSync('taskkill',['/PID',String(p.pid),'/T','/F'],{stdio:'ignore',windowsHide:true,timeout:20000});return;}catch(e){}}
  try{p.kill();}catch(e){}}
/* lance un processus et attend sa fin ; ctx.stop() est regarde chaque seconde : un arret demande le tue (rien n'est garde de lui) */
function lancer(args,o,ctx){
  return new Promise(fin=>{
    let out='',err='',rendu=false,arrete=false;const t0=Date.now();
    const p=cp.spawn(process.execPath,args,{cwd:o.cwd||RACINE,stdio:['ignore','pipe','pipe'],windowsHide:true});
    const rendre=(code)=>{if(rendu)return;rendu=true;clearInterval(veille);clearTimeout(garde);fin({code,out,err,arrete,mur_s:Math.round((Date.now()-t0)/1000)});};
    p.stdout.on('data',d=>{out+=d;});   /* tout est garde : la ligne de resultat d'une epreuve peut etre longue */p.stderr.on('data',d=>{err=(err+d).slice(-3000);});
    const veille=setInterval(()=>{if(ctx&&ctx.stop&&ctx.stop()){arrete=true;tuer(p);}},1000);
    const garde=setTimeout(()=>{tuer(p);setTimeout(()=>rendre(-3),30000);},(o.gardeMinutes||90)*60000);
    p.on('error',()=>rendre(-1));p.on('close',code=>rendre(code));
  });
}
/* joue des taches N a la fois ; rend false si un arret a ete demande */
async function parLots(taches,N,une,ctx){
  let i=0,stop=false;
  let erreur=null;
  await Promise.all(Array.from({length:Math.max(1,N)},async()=>{while(!stop&&i<taches.length){const t=taches[i++];if(ctx.stop&&ctx.stop()){stop=true;break;}
    try{if(await une(t)==='arret')stop=true;}catch(e){erreur=e;stop=true;}}}));   /* une erreur arrete tous les ouvriers, puis remonte */
  if(erreur)throw erreur;
  return !stop;
}

/* ---------- 1. LE CONTRAT ---------- */
const cleContrat=regime=>U.cleInstrument({verifier:U.shaFichier(path.join(BOT,'verifier.js')),regime});
function contratConnu(regime){const c=U.lireJson(F_CONTRAT);return c&&c.cle===cleContrat(regime||'allege')?c:null;}
async function contrat(o,ctx){
  const regime=o.regime||'allege',connu=contratConnu(regime);
  if(connu&&!o.refaire)return connu;
  /* un seul controle a la fois sur ce PC : si une autre filiere le joue deja, on attend son resultat au lieu de le jouer deux fois */
  const fv=F_CONTRAT+'.verrou';
  while(!U.prendreVerrou(fv)){if(ctx.stop&&ctx.stop())return null;await U.dormir(5000);}
  try{const c=contratConnu(regime);if(c&&!o.refaire)return c;return await jouerContrat(regime,o,ctx);}
  finally{U.rendreVerrou(fv);}
}
/* Ce que dit la sortie de verifier.js : ses controles passes (« OK ») et rates (« RATE »). UN SEUL genre d'echec ne bloque pas les promotions :
   « trop cher par vue », le budget de temps des yeux, mesure a l'horloge du PC (verifier.js le dit lui-meme : « elle depend de la charge du
   PC »). Sur un PC qui fait tourner une selection il peut depasser sans que rien ne change dans une course : le jeu avance en temps de jeu,
   pas en temps reel. Tout autre controle rate (repetabilite, bac ferme, justesse du radar, main...) bloque. */
function jugerSortie(out,code){
  const L=String(out).split('\n'),rates=L.filter(l=>/^\s*RATE\b/.test(l)).map(l=>l.trim().slice(0,300)),passes=L.filter(l=>/^\s*OK\b/.test(l)).length;
  const coutSeul=rates.length>0&&rates.every(l=>/trop cher par vue/.test(l));
  return {ok:code===0||(code===1&&coutSeul&&passes>0),passes,rates,coutSeul};
}
async function jouerContrat(regime,o,ctx){
  /* verifier.js reecrit ml/bot/results/verifier.json, un fichier du depot : on le remet tel qu'il etait (une copie du neuf est gardee ici),
     pour que le dossier de travail reste propre et qu'une fusion ne bute jamais dessus */
  const fRes=path.join(BOT,'results','verifier.json'),fAvant=path.join(path.dirname(F_CONTRAT),'contrat-verifier.avant');
  fs.mkdirSync(path.dirname(F_CONTRAT),{recursive:true});
  /* (relecture, M5) une usine tuee pendant un contrat a laisse sa copie : le fichier du depot est d'abord remis en place */
  try{if(fs.existsSync(fAvant)){fs.writeFileSync(fRes,fs.readFileSync(fAvant));fs.unlinkSync(fAvant);}}catch(e){}
  let avant=null;try{avant=fs.readFileSync(fRes);fs.writeFileSync(fAvant,avant);}catch(e){}
  try{return await jouerContrat2(regime,o,ctx);}
  finally{try{const neuf=fs.readFileSync(fRes);if(!avant||!neuf.equals(avant)){fs.writeFileSync(path.join(path.dirname(F_CONTRAT),'contrat-verifier.json'),neuf);if(avant)fs.writeFileSync(fRes,avant);}}catch(e){}
    try{fs.unlinkSync(fAvant);}catch(e){}}
}
async function jouerContrat2(regime,o,ctx){
  ctx.dire('le contrat : node ml/bot/verifier.js --regime '+regime+' (une dizaine de minutes, une fois par version du jeu et du bot)');
  const r=await lancer([path.join(BOT,'verifier.js'),'--regime',regime,'--coeurs',String(Math.min(2,o.travailleurs||2))],{cwd:BOT,gardeMinutes:120},ctx);
  if(r.arrete)return null;
  const J=jugerSortie(r.out,r.code);
  /* (relecture, M5) un contrat qui n'a pas ete joue jusqu'au bout (tue par la garde, plante avant son premier controle) n'est pas un verdict :
     rien n'est range, il sera rejoue au prochain examen */
  if(r.code<0||(r.code!==0&&!J.rates.length)){
    U.ecrireTexte(path.join(__dirname,'etat','contrat-sortie.log'),r.out+(r.err?'\n--- stderr ---\n'+r.err:''));
    ctx.dire('⚠ le contrat n\'a pas ete joue jusqu\'au bout (code '+r.code+') : pas de verdict, il sera rejoue ; le detail est dans ml/usine/etat/contrat-sortie.log');
    return {ok:false,inacheve:true,code:r.code,passes:J.passes,rates:J.rates,date:new Date().toISOString(),duree_s:r.mur_s};}
  const c={cle:cleContrat(regime),ok:J.ok,code:r.code,regime,date:new Date().toISOString(),duree_s:r.mur_s,jeu:U.shaJeu(),node:process.version,
    passes:J.passes,rates:J.rates,coutSeul:J.coutSeul};
  U.ecrireJson(F_CONTRAT,c);U.ecrireTexte(path.join(__dirname,'etat','contrat-sortie.log'),r.out+(r.err?'\n--- stderr ---\n'+r.err:''));
  ctx.dire('le contrat '+texteContrat(c)+' ('+Math.round(r.mur_s/60)+' min)');
  return c;
}
function texteContrat(c){
  if(c.ok&&!c.rates.length)return 'TIENT : '+c.passes+' controles passes, aucun rate';
  if(c.ok)return 'TIENT, a une reserve pres : '+c.passes+' controles passes, '+c.rates.length+' rate sur le seul budget de temps des yeux (l\'horloge du PC, qui depend de sa charge ; sans effet sur une course) : « '+c.rates[0].slice(0,140)+' »';
  return 'NE TIENT PAS (code '+c.code+', '+c.rates.length+' controle(s) rate(s)) : aucune promotion tant qu\'il ne passe pas ; le detail est dans ml/usine/etat/contrat-sortie.log'+(c.rates.length?' ; le premier : « '+c.rates.filter(l=>!/trop cher par vue/.test(l)).concat(c.rates)[0].slice(0,160)+' »':'');
}

/* ---------- 2. L'EXPERT : l'epreuve a palier impose ---------- */
const epreuveDe=B=>path.join(EXPERT,path.basename(B.epreuve||'epreuve.js'));
const cleExpert=B=>U.cleInstrument({epreuve:U.shaFichier(epreuveDe(B)),palier:B.palier,tmax:B.tmax,apres:B.apres,main:B.main||null,carte:B.carte||null});
/* ce qu'une epreuve dit : la meme lecture que ml/ecurie/expert/expert.js (lecture) : l'exposition au palier et la mort ; ne comptent pas une
   epreuve que l'instrument refuse, une panne, ni une course finie en vie sans que le palier ait ete installe */
function lecture(j,B){
  const R=j.resultat||{},o={raisons:j.raisons||[],morte:!!j.morte,cause:j.cause||null,carte:j.mort&&j.mort.etat?j.mort.etat.carte:null,tFin:j.tFin,jeu_sha:R.jeu_sha||null};
  const I=j.imposition,E=j.entree,H=j.horloge;
  if(!I){o.type=j.morte?'avantPortail':'sansPortail';o.expo_s=0;o.mort=j.morte?1:0;o.compte=!!j.morte&&!B.carte;}
  else if(!E){o.type='transition';o.expo_s=Math.max(0,j.tFin-I.t);o.mort=j.morte?1:0;o.compte=!!j.morte&&!B.carte;}
  else{const montee=(H?H.t:j.tFin)-E.t,brut=H?j.tFin-H.t:0,tenue=Math.min(B.apres,brut);
    o.type=H?'tenue':'montee';o.expo_s=Math.max(0,montee)+Math.max(0,tenue);o.mort=j.morte&&!(H&&brut>B.apres)?1:0;
    o.compte=(!!H||!!j.morte)&&o.raisons.every(r=>/montee jamais finie|morte avant le premier portail/.test(r));}
  if(o.raisons.some(r=>/sonde|seconde chance|autre palier|autre map|non batie|descendu/.test(r)))o.compte=false;
  if(R.pannes>0||R.cause==='panne')o.compte=false;
  o.expo_s=r2(o.expo_s);return o;
}
async function uneEpreuve(B,pilote,graine,ctx){
  const args=[epreuveDe(B),'--graine',String(graine),'--palier',String(B.palier),'--pilote',pilote.fichier,'--tmax',String(B.tmax),'--apres',String(B.apres)]
    .concat(B.carte?['--carte',B.carte]:[]).concat(B.main?['--robot',B.main.decision+','+B.main.appui]:[]);
  const r=await lancer(args,{gardeMinutes:B.gardeMinutes||90},ctx);
  if(r.arrete)return null;
  let j=null;try{j=JSON.parse(r.out.trim().split('\n').pop());}catch(e){}
  const base={sha:pilote.sha,graine,date:new Date().toISOString(),mur_s:r.mur_s};
  if(!j||r.code!==0||!j.resultat||!j.resultat.jeu_sha)return Object.assign(base,{panne:true,erreur:('code '+r.code+' '+r.err).slice(-300)});
  /* (relecture, M8) le jeu a ete reassemble pendant le lot : cette epreuve ne se range pas sous la cle calculee au debut */
  if(B.jeuDuLot&&j.resultat.jeu_sha!==B.jeuDuLot)return Object.assign(base,{panne:true,erreur:'le jeu a change pendant le lot ('+j.resultat.jeu_sha+' au lieu de '+B.jeuDuLot+')'});
  if(B.carte&&!(j.carteTenue&&j.carteTenue.carte===B.carte&&j.carteTenue.crochet===1))return Object.assign(base,{panne:true,erreur:'la map « '+B.carte+' » n\'est pas tenue'});
  if(B.main&&j.robot!==B.main.decision+','+B.main.appui)return Object.assign(base,{panne:true,erreur:'la main de robot n\'a pas ete posee par l\'epreuve'});
  return Object.assign(base,lecture(j,B));
}
function compte(lignes){
  let n=0,morts=0,s=0,pannes=0;const cartes={};
  for(const l of lignes){if(!l)continue;if(l.panne){pannes++;continue;}if(!l.compte)continue;n++;morts+=l.mort;s+=l.expo_s;
    if(l.mort){const c=l.type==='avantPortail'?'(avant le portail)':(l.carte||'?');cartes[c]=(cartes[c]||0)+1;}}
  const minutes=s/60;return {n,morts,minutes:r2(minutes),parMin:minutes>0?r2(morts/minutes):null,fourchette95:U.byar(morts,minutes),vieMoyenne_s:n?r2(s/n):null,cartes,pannes};
}
/* joue, pour ces pilotes, les graines qui manquent ; rend {lignes(pilote, graines)} ou null si un arret a ete demande */
async function mesurerExpert(F,pilotes,graines,N,ctx){
  const B=Object.assign({},F.banc,{jeuDuLot:U.shaJeu()}),cle=cleExpert(F.banc),f=path.join(ETAT,'banc',F.nom+'.jsonl'),idx=new Map();
  for(const l of U.lireLignes(f))if(l.cle===cle&&!l.panne)idx.set(l.sha+'|'+l.graine,l);
  const taches=[];for(const g of graines)for(const p of pilotes)if(!idx.has(p.sha+'|'+g))taches.push({p,g});
  if(taches.length)ctx.dire('banc : '+taches.length+' epreuve(s) a jouer, '+N+' a la fois ('+(graines.length*pilotes.length-taches.length)+' deja jouee(s))');
  const fini=await parLots(taches,N,async t=>{
    for(let essai=0;essai<2;essai++){const l=await uneEpreuve(B,t.p,t.g,ctx);if(!l)return 'arret';
      if(!l.panne){l.cle=cle;U.ajouterLigne(f,l);idx.set(l.sha+'|'+l.graine,l);return;}
      ctx.dire('⚠ banc : epreuve en panne (graine '+t.g+', '+t.p.sha.slice(0,12)+', essai '+(essai+1)+') : '+l.erreur);}
  },ctx);
  if(!fini)return null;
  return {cle,de:(p,G)=>G.map(g=>idx.get(p.sha+'|'+g)||null)};
}
const grainesExpert=(B,de,a)=>{const L=[];for(let k=de;k<a;k++)L.push(B.graines.base+B.graines.pas*(B.graines.depart+k));return L;};
async function duelExpert(F,cand,titu,N,ctx){
  const B=F.banc;
  for(let regard=0;;regard++){
    const G=grainesExpert(B,0,(regard+1)*B.parRegard),M=await mesurerExpert(F,[cand,titu],G,N,ctx);
    if(!M)return {decision:'interrompu'};
    const LA=M.de(cand,G),LB=M.de(titu,G),manque=LA.concat(LB).filter(l=>!l).length;
    if(manque>0.2*2*G.length)return {decision:'panne',raison:manque+' epreuve(s) sur '+2*G.length+' sans resultat'};
    const A=compte(LA),C=compte(LB),p=U.pMoins(A.morts,A.minutes,C.morts,C.minutes),rapport=C.parMin>0&&A.parMin!=null?r2(A.parMin/C.parMin):null;
    let decision=null;
    if(p<=B.alpha&&rapport!=null&&rapport<=B.rapportMax)decision='promu';
    else if(regard+1>=B.regardsMax||p>B.pAbandon)decision='refuse';
    ctx.dire('duel, regard '+(regard+1)+' sur '+G.length+' graines : pretendant '+A.morts+' morts en '+U.fr(A.minutes)+' min ('+U.fr(A.parMin)+'/min), titulaire '+C.morts+' en '+U.fr(C.minutes)+' min ('+U.fr(C.parMin)+'/min), p '+U.fr(+p.toFixed(4))+', rapport '+U.fr(rapport)+' -> '+(decision||'un regard de plus'));
    if(decision)return {decision,instrument:'epreuve a palier impose '+B.palier+(B.carte?', map '+B.carte:', toutes les maps')+(B.main?', main de robot '+B.main.decision+','+B.main.appui:''),cle:M.cle,
      graines:G.length,premiereGraine:G[0],regards:regard+1,p:+p.toFixed(5),rapport,pretendant:A,titulaire:C,
      regle:'promu si p <= '+B.alpha+' et rapport <= '+B.rapportMax+' ; refuse si p > '+B.pAbandon+' ou apres '+B.regardsMax+' regards'};
  }
}

/* ---------- 3. LE TOUT PUBLIC : ml/bot/noter.js, en course naturelle ---------- */
const clePublic=B=>U.cleInstrument({noter:U.shaFichier(path.join(BOT,'noter.js')),regime:B.regime,tmax:B.tmax});
async function noterLot(F,pilote,regard,N,ctx){
  const B=F.banc,cle=clePublic(B),depart=B.graines.depart+37*B.parRegard*regard;   /* noter.js espace ses graines de 37 */
  const sortie=path.join(ETAT,'banc',F.nom,cle+'-'+pilote.sha.slice(0,12)+'-r'+regard+'.json'),shaTexte=U.sha1(fs.readFileSync(pilote.fichier,'utf8'));
  const bon=v=>v&&v.sha_cerveau===shaTexte&&v.graines&&v.graines.n===B.parRegard&&v.graines.depart===depart&&v.tmax===B.tmax&&v.regime===B.regime&&v.jeu_sha===U.shaJeu()&&v.echecs===0;
  for(let essai=0;essai<2;essai++){
    const v=U.lireJson(sortie);if(bon(v))return {cle,courses:v.courses};
    fs.mkdirSync(path.dirname(sortie),{recursive:true});
    ctx.dire('banc : noter.js, '+B.parRegard+' graines depuis '+depart+', '+pilote.sha.slice(0,12)+', '+N+' a la fois');
    const r=await lancer([path.join(BOT,'noter.js'),pilote.fichier,'--graines',String(B.parRegard),'--depart',String(depart),'--tmax',String(B.tmax),'--regime',B.regime,'--coeurs',String(N),'--sortie',sortie,'--force'],
      {cwd:BOT,gardeMinutes:B.gardeMinutes||600},ctx);
    if(r.arrete)return null;
    if(r.code!==0)ctx.dire('⚠ banc : noter.js a fini avec le code '+r.code+' : '+(r.out+r.err).trim().split('\n').pop().slice(0,200));
  }
  return {cle,courses:null};
}
function comptePublic(C){
  const ok=C.filter(c=>c&&!c.ecartee),m=k=>ok.length?ok.reduce((a,c)=>a+(+c[k]||0),0)/ok.length:null,min=ok.reduce((a,c)=>a+(+c.duree_s||0),0)/60;
  return {n:ok.length,palierMoyen:r2(m('palier')),dureeMoyenne_s:r2(m('duree_s')),figuresParMin:min>0?r2(ok.reduce((a,c)=>a+(+c.figures_payees||0),0)/min):null,
    raccourcisParMin:min>0?r2(ok.reduce((a,c)=>a+(+c.raccourcis||0),0)/min):null,ecartees:C.length-ok.length};
}
async function duelPublic(F,cand,titu,N,ctx){
  const B=F.banc,CA=[],CB=[];let cle=null;
  for(let regard=0;;regard++){
    for(const [p,L] of [[cand,CA],[titu,CB]]){const r=await noterLot(F,p,regard,N,ctx);if(!r)return {decision:'interrompu'};
      if(!r.courses)return {decision:'panne',raison:'noter.js n\'a pas rendu toutes ses courses (regard '+(regard+1)+')'};cle=r.cle;for(const c of r.courses)L.push(c);}
    /* graine par graine : seules les graines que les deux ont jouees pour de bon */
    const parG=new Map();for(const c of CB)if(c&&!c.ecartee)parG.set(c.graine,c);
    const ecarts=[];for(const c of CA)if(c&&!c.ecartee&&parG.has(c.graine))ecarts.push(c.palier-parG.get(c.graine).palier);
    const A=comptePublic(CA),C=comptePublic(CB),gain=ecarts.length?r2(ecarts.reduce((a,b)=>a+b,0)/ecarts.length):null,p=U.pSignes(ecarts);
    const spectacle=x=>(x.figuresParMin||0)+(x.raccourcisParMin||0),garde=spectacle(C)>0?r2(spectacle(A)/spectacle(C)):1;
    let decision=null;
    if(gain!=null&&p<=B.alpha&&gain>=B.gainMin&&garde>=B.gardeSpectacle)decision='promu';
    else if(regard+1>=B.regardsMax||p>B.pAbandon||(p<=B.alpha&&garde<B.gardeSpectacle))decision='refuse';
    ctx.dire('duel, regard '+(regard+1)+' sur '+ecarts.length+' graines : pretendant palier '+U.fr(A.palierMoyen)+', titulaire '+U.fr(C.palierMoyen)+', ecart '+U.fr(gain)+' palier, p '+U.fr(+p.toFixed(4))+', spectacle x'+U.fr(garde)+' -> '+(decision||'un regard de plus'));
    if(decision)return {decision,instrument:'ml/bot/noter.js, course naturelle, regime '+B.regime+', '+B.tmax+' s au plus',cle,graines:ecarts.length,premiereGraine:B.graines.depart,regards:regard+1,
      p:+p.toFixed(5),gain,spectacle:garde,pretendant:A,titulaire:C,
      regle:'promu si p <= '+B.alpha+', ecart >= '+B.gainMin+' palier et figures + raccourcis par minute >= '+B.gardeSpectacle+' fois ceux du titulaire ; refuse si p > '+B.pAbandon+' ou apres '+B.regardsMax+' regards'};
  }
}

const cle=F=>F.genre==='expert'?cleExpert(F.banc):clePublic(F.banc);
const duel=(F,cand,titu,N,ctx)=>F.genre==='expert'?duelExpert(F,cand,titu,N,ctx):duelPublic(F,cand,titu,N,ctx);
/* la mesure d'un seul pilote sur le premier lot du coffre (quand le paquet n'a pas encore de titulaire a battre) */
async function mesure(F,pilote,N,ctx){
  if(F.genre==='expert'){const G=grainesExpert(F.banc,0,F.banc.parRegard),M=await mesurerExpert(F,[pilote],G,N,ctx);return M?Object.assign({graines:G.length,cle:M.cle},compte(M.de(pilote,G))):null;}
  const r=await noterLot(F,pilote,0,N,ctx);return r&&r.courses?Object.assign({graines:F.banc.parRegard,cle:r.cle},comptePublic(r.courses)):null;
}
module.exports={lancer,contrat,contratConnu,jugerSortie,texteContrat,cle,duel,mesure,compte,comptePublic,lecture,grainesExpert,F_CONTRAT};
