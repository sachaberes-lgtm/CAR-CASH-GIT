/* ===== L'USINE : LE PLATEAU (11/12/2026) — LA STRATEGIE ANTI-PLATEAU, EN TROIS CRANS =====
   Demande du 11/12 : « l'expert stagne depuis la generation 51 […] implemente une strategie anti-plateau (redemarrage partiel, injection de
   diversite, mutation adaptative) dans le logiciel cle en main ».
   L'usine ne modifie toujours aucun fichier des selections. Elle agit par les deux seules portes qu'elles offrent :
     · leur CONFIG, reecrite pour quelques generations (aucune des cles touchees n'entre dans l'epoque : aucune note n'est remise a zero) ;
     · etat/candidats/ de la selection de l'expert (des genomes deposes, pris au lancement suivant).
   QUAND UNE SELECTION NE SACRE PLUS (plateau.apres generations), un EPISODE de plateau.duree generations s'ouvre. Sans sacre, l'episode suivant
   (plateau.repos generations plus tard) monte d'un cran :
     CRAN 1  LA MUTATION ADAPTATIVE : toutes les naissances font des pas plus grands (plus de genes changes, plus loin), multiplies par « le pas ».
             Le pas s'adapte a ce que la selection en fait : si les nouveau-nes de l'episode passent leur premier renvoi a peu pres aussi
             souvent que d'habitude, les grands pas ne coutent rien et le pas grandit encore ; s'ils sont renvoyes en masse, il rapetisse.
     CRAN 2  L'INJECTION DE DIVERSITE (expert) : en plus, des pilotes venus d'ailleurs entrent comme candidats : d'anciens champions, le CENTRE
             de l'elite (la moyenne ponderee des meilleurs pilotes : le bruit de leurs genes s'y annule), des EXPLORATEURS (le champion pousse
             loin, regles eteintes rallumees) et un MIGRANT (le genome d'un autre niveau du paquet, ne dans une autre selection).
     CRAN 3  LE REDEMARRAGE PARTIEL : en plus, pendant une generation, la moitie la moins bien notee de la population est renvoyee et remplacee
             (le champion et les mieux notes restent : rien de ce qui est acquis n'est perdu).
   Un sacre remet tout a zero (cran 0, pas 1). Chaque episode est MESURE : diversite avant et apres, sort des nouveau-nes compare a celui
   d'avant l'episode, ce que sont devenus les pilotes injectes (etat/<filiere>/secousses.jsonl et bilans.jsonl, « usine tableau »).
   L'ancienne « secousse » du 10/12 (une seule forme, toujours la meme) reste lisible : un plateau sans "strategie": "paliers" se comporte comme avant.
   « usine plateau <filiere> » : le diagnostic chiffre d'une selection, relu dans ses journaux, sans rien jouer. */
'use strict';
const fs=require('fs'),path=require('path');
const U=require('./commun'),P=require('./paquet'),{Gn,Cm,RACINE}=U;
const Gr=require(path.join(RACINE,'ml','evolution','graines'));
const cl=(x,a,b)=>x<a?a:x>b?b:x,r3=x=>Math.round(x*1000)/1000;

/* ---------- LES REGLAGES (usine.json, "plateau") ---------- */
const DEFAUT={strategie:'paliers',apres:10,duree:3,repos:5,
  pas:{depart:1.5,croissance:1.5,max:3,tolerance:0.6,cohorteMin:4},
  injection:{revenants:2,centroide:1,explorateurs:2,migrants:1,elite:5,epreuvesMin:30},
  redemarrage:{part:0.5}};
function reglages(PL){
  if(!PL)return null;
  if(PL.strategie!=='paliers')return Object.assign({},PL,{strategie:'secousse'});   /* la forme du 10/12, inchangee */
  const R=U.fusion(DEFAUT,PL);
  for(const k of ['apres','duree','repos'])if(!(Number.isInteger(R[k])&&R[k]>=1))throw new Error('usine.json : plateau.'+k+' doit etre un entier >= 1');
  if(!(R.pas.depart>=1&&R.pas.croissance>1&&R.pas.max>=R.pas.depart))throw new Error('usine.json : plateau.pas demande depart >= 1, croissance > 1, max >= depart');
  if(!(R.redemarrage.part>0&&R.redemarrage.part<1))throw new Error('usine.json : plateau.redemarrage.part doit etre entre 0 et 1');
  return R;
}

/* ---------- L'HISTOIRE D'UNE SELECTION : son journal des generations (la derniere ligne de chaque generation fait foi) ---------- */
function histoire(S){
  const H=new Map();if(!S||!S.etat)return H;
  for(const l of U.lireLignes(path.join(S.etat,'generations.jsonl')))if(l&&Number.isInteger(l.generation))H.set(l.generation,l);
  return H;
}
const nesDe=L=>(L&&(L.nes||L.naissances)||[]).map(x=>x&&x.id).filter(Boolean);
/* LE SORT DES NOUVEAU-NES. Une cohorte = les pilotes nes dans la ligne g du journal ; elle est « jugee » quand la ligne g+2 existe ; un
   nouveau-ne a « passe » s'il est encore dans la population deux lignes plus loin (il a survecu a son premier renvoi possible). La meme
   lecture vaut pour les deux selections (expert : "nes" ; tout public : "naissances"). sauf : des generations a ne pas compter. */
function survie(H,de,a,sauf){
  let n=0,s=0;
  for(let g=de;g<a;g++){if(sauf&&sauf(g))continue;const L=H.get(g),L2=H.get(g+2);if(!L||!L2||!Array.isArray(L2.population))continue;
    const la=new Set(L2.population.map(p=>p.id));for(const id of nesDe(L)){n++;if(la.has(id))s++;}}
  return {n,s,part:n?U.r2(s/n):null};
}

/* ---------- LA DECISION (pure : rien n'est lu ni ecrit ici) ----------
   suivi : ce que l'usine retient d'un cycle a l'autre ; vue : la selection maintenant {etat, generation, depuis, nSacres, stagnation,
   diversite, champion, cycle} ; H : son histoire. Rend {suivi, fermes:[lignes], bilans:[lignes], ouvert:bool, episode|null, K, dit:[textes]}. */
function decider(PL,suivi0,vue,H,maintenant){
  const date=maintenant||new Date().toISOString(),G=vue.generation,dit=[],fermes=[],bilans=[];
  let s=JSON.parse(JSON.stringify(suivi0||{}));
  /* le suivi vaut pour UN dossier d'etat : une autre selection, ou une generation revenue en arriere, et il repart de zero */
  if(s.etat!==vue.etat||(s.secousse&&G<s.secousse.debut)||(s.derniere&&G<s.derniere.fin)){
    if(s.secousse||s.derniere)dit.push('le suivi des plateaux repart de zero (autre selection, ou generation revenue en arriere)');s={etat:vue.etat};}
  if(!Number.isInteger(s.cran))s.cran=0;if(!(s.pas>=1))s.pas=1;if(!Number.isInteger(s.sacresVus))s.sacresVus=vue.nSacres;
  /* une secousse ouverte par l'usine du 10/12 (ni cran ni pas) : elle finit comme un episode de cran 1 */
  if(s.secousse&&!Number.isInteger(s.secousse.cran)){s.secousse.cran=1;s.secousse.pas=PL.pas.depart;s.secousse.injectes=[];s.cran=Math.max(s.cran,1);s.pas=Math.max(s.pas,PL.pas.depart);}
  const episodes=Array.isArray(s.passes)?s.passes:(s.passes=[]);   /* [{debut,fin,cran,pas}] : les episodes finis, pour les bilans et la reference */
  const dansEpisode=g=>episodes.some(e=>g>=e.debut&&g<e.fin)||(s.secousse&&g>=s.secousse.debut&&g<s.secousse.fin);
  const sacre=vue.nSacres>s.sacresVus;
  /* 1. un episode se ferme a son terme, ou des qu'un sacre tombe */
  if(s.secousse&&(G>=s.secousse.fin||sacre)){
    const e=s.secousse,l=Object.assign({},e,{finReelle:G,diversiteApres:vue.diversite,championApres:vue.champion,sacrePendant:vue.nSacres>e.sacresAvant,dateFin:date});
    fermes.push(l);episodes.push({debut:e.debut,fin:G,cran:e.cran,pas:e.pas,injectes:e.injectes||[],bilan:false});if(episodes.length>12)episodes.shift();
    s.derniere={fin:G,cran:e.cran,pas:e.pas};s.secousse=null;
    dit.push('episode de plateau fini (cran '+e.cran+', generations '+e.debut+' a '+G+') : diversite '+U.fr(e.diversiteAvant)+' -> '+U.fr(vue.diversite)+' ; '+(l.sacrePendant?'UN SACRE pendant l\'episode':'pas de sacre pendant l\'episode'));
  }
  /* 2. le bilan d'un episode fini, des que toutes ses cohortes sont jugees (deux lignes de journal apres sa derniere naissance) */
  for(const e of episodes){
    if(e.bilan||!H.has(e.fin+1))continue;
    const ep=survie(H,e.debut,e.fin),ref=survie(H,Math.max(0,e.debut-60),e.debut,dansEpisode),der=H.get(Math.max(...H.keys())),pop=new Map((der.population||[]).map(p=>[p.id,p]));
    const nes=new Set();for(let g=e.debut;g<e.fin;g++)for(const id of nesDe(H.get(g)))nes.add(id);
    const note=p=>typeof p.note==='number'?p.note:typeof p.F==='number'?p.F:null,enVie=[...nes].filter(id=>pop.has(id));
    e.bilan=true;e.survie=ep;e.reference=ref;
    bilans.push({date,debut:e.debut,fin:e.fin,cran:e.cran,pas:e.pas,luA:Math.max(...H.keys()),
      nouveauNes:{nes:ep.n,passes:ep.s,part:ep.part},reference:{nes:ref.n,passes:ref.s,part:ref.part},
      encoreLa:enVie.length,injectes:(e.injectes||[]).map(c=>Object.assign({id:c.id,type:c.type},pop.has(c.id)?{enVie:true,note:note(pop.get(c.id)),n:pop.get(c.id).n}:{enVie:false})),
      championNote:pop.has(vue.champion)?note(pop.get(vue.champion)):null,sacreDepuis:vue.depuis>=e.debut});
    dit.push('bilan de l\'episode des generations '+e.debut+' a '+e.fin+' (cran '+e.cran+', pas x'+U.fr(e.pas)+') : '+ep.s+' nouveau-ne(s) sur '+ep.n+' ont passe leur premier renvoi (d\'habitude '+ref.s+' sur '+ref.n+') ; '+
      (e.injectes||[]).filter(c=>pop.has(c.id)).length+' pilote(s) injecte(s) sur '+(e.injectes||[]).length+' encore la');
  }
  /* 3. un sacre : retour a la marche ordinaire */
  if(sacre){if(s.cran||s.pas>1)dit.push('un sacre : la strategie anti-plateau revient au cran 0, pas x1');s.cran=0;s.pas=1;s.sacresVus=vue.nSacres;s.revenus=[];}
  /* 4. un episode s'ouvre : apres « apres » generations sans sacre, puis « repos » generations apres chaque episode sans sacre */
  const repere=Math.max(vue.depuis,s.derniere?s.derniere.fin:-1e9),attente=s.cran===0?PL.apres:PL.repos;
  let ouvert=false;
  if(!s.secousse&&G-(s.cran===0?vue.depuis:repere)>=attente){
    const cran=Math.min(3,s.cran+1);let pas=PL.pas.depart,raison='premier episode de ce plateau';
    if(s.cran>=1){
      /* LA MUTATION ADAPTATIVE : le pas suit le sort des nouveau-nes du dernier episode (compare a celui d'avant tout episode) */
      const d=episodes[episodes.length-1],ep=d?survie(H,d.debut,d.fin):{n:0,s:0},ref=d?survie(H,Math.max(0,d.debut-60),d.debut,dansEpisode):{n:0,s:0};
      const tEp=(ep.s+1)/(ep.n+2),tRef=(ref.s+1)/(ref.n+2);
      if(ep.n<PL.pas.cohorteMin){pas=s.pas;raison='trop peu de nouveau-nes juges ('+ep.n+') : le pas ne change pas';}
      else if(tEp>=PL.pas.tolerance*tRef){pas=Math.min(PL.pas.max,s.pas*PL.pas.croissance);raison='les grands pas passent ('+ep.s+' sur '+ep.n+' contre '+ref.s+' sur '+ref.n+' d\'habitude) : le pas grandit';}
      else{pas=Math.max(1,s.pas/PL.pas.croissance);raison='les grands pas sont renvoyes ('+ep.s+' sur '+ep.n+' contre '+ref.s+' sur '+ref.n+' d\'habitude) : le pas rapetisse';}
    }
    pas=U.r2(pas);s.cran=cran;s.pas=pas;ouvert=true;
    s.secousse={debut:G,fin:G+PL.duree,date,cran,pas,stagnation:vue.stagnation,diversiteAvant:vue.diversite,championAvant:vue.champion,sacresAvant:vue.nSacres,raisonDuPas:raison,injectes:[]};
    dit.push('PLATEAU : '+vue.stagnation+' generations sans sacre (champion '+vue.champion+' depuis la generation '+vue.depuis+') -> episode de '+PL.duree+' generation(s), CRAN '+cran+' ('+NOMS_CRANS[cran]+'), pas x'+U.fr(pas)+' ('+raison+') ; diversite avant : '+U.fr(vue.diversite));
  }
  /* 5. combien de generations ce cycle peut jouer : jamais au-dela de la fin d'un episode, ni du moment ou le suivant doit s'ouvrir ;
        la generation du redemarrage partiel se joue seule (sa config ne vaut que pour elle) */
  let K=Math.max(1,vue.cycle|0);
  if(s.secousse){K=Math.max(1,Math.min(K,s.secousse.fin-G));if(s.secousse.cran>=3&&G===s.secousse.debut)K=1;}
  else K=Math.max(1,Math.min(K,attente-(G-(s.cran===0?vue.depuis:repere))));
  return {suivi:s,fermes,bilans,ouvert,episode:s.secousse||null,K,dit};
}
const NOMS_CRANS={1:'mutation adaptative',2:'mutation adaptative + injection de diversite',3:'mutation adaptative + injection + redemarrage partiel'};

/* ---------- LA CONFIG D'UN EPISODE : ce qui est pose par-dessus la config de la selection ----------
   base : la config de la selection (expert : son fichier entier ; tout public : ml/evolution/config.json fusionnee avec la sienne).
   Rend SEULEMENT les cles changees. Aucune n'entre dans l'epoque (expert : palier, tmax, apres, retouches, carte, main ; tout public : le jeu,
   le bot, la note). redemarrage : vrai pour la seule generation du redemarrage partiel (cran 3, premiere generation de l'episode). */
function reglageEpisode(F,base,e,PL,G){
  const pas=e.pas,cran=e.cran,o={};
  if(F.genre==='expert'){
    const evo=Cm.lireConfig(null),mut=base.mutation||{},sig=typeof mut.sigmaMutation==='number'?mut.sigmaMutation:evo.sigmaMutation,poi=typeof mut.poissonMutations==='number'?mut.poissonMutations:evo.poissonMutations;
    o.immigres=Math.max(base.immigres|0,2);
    o.immigreGenes=Math.min(32,Math.max(1,Math.round(base.immigreGenes*pas)));
    o.immigreSigma=r3(Math.min(0.6,base.immigreSigma*pas));
    o.mutation=Object.assign({},mut,{sigmaMutation:r3(Math.min(0.5,sig*pas)),poissonMutations:U.r2(poi*pas)});
    if(Array.isArray(base.genesExpert)&&base.genesExpert.length){o.pGeneExpert=r3(Math.min(0.6,base.pGeneExpert*pas));o.sigmaGeneExpert=r3(Math.min(0.35,base.sigmaGeneExpert*pas));}
    if(cran>=3&&G===e.debut){
      /* LE REDEMARRAGE PARTIEL : la part la moins bien notee est renvoyee ; la moitie des naissances sont des immigres du champion */
      o.renvois=cl(Math.floor(base.population*PL.redemarrage.part),base.renvois,base.population-2);
      o.immigres=Math.max(o.immigres,Math.floor(o.renvois/2));
    }
  }else{
    /* la selection des bots (evoluer.js) : seulement les trois cles deja essayees sous l'usine le 10/12 */
    const lambda=Math.max(1,base.lambda|0);
    o.immigres=Math.min(lambda,cran>=3&&G===e.debut?Math.max(3,Math.ceil(lambda/2)):Math.max(base.immigres|0,cran>=2?3:2));
    o.immigreGenes=Math.min(32,Math.max(1,Math.round(base.immigreGenes*pas)));
    o.immigreSigma=r3(Math.min(0.6,base.immigreSigma*pas));
  }
  return o;
}

/* ---------- LES PILOTES INJECTES (expert) ---------- */
/* l'identifiant qu'expert.js donnera au pilote (la meme formule que son idDe) et ses reglages d'expert ranges comme lui (xRepare) */
function xRange(x,GX){const r={};for(const b of GX){const v=x&&typeof x[b.cle]==='number'&&isFinite(x[b.cle])?x[b.cle]:b.depart;r[b.cle]=r3(cl(v,b.min,b.max));}return r;}
function idExpert(g,x,GX){return GX.length?U.sha1(Gn.idDe(g)+'|'+JSON.stringify(xRange(x,GX))).slice(0,12):Gn.idDe(g);}
const copier=g=>({v:g.v,A:Object.assign({},g.A),WV:Array.from(g.WV),WS:Array.from(g.WS)});
const phaseDe=(cfg,G)=>{const Z=cfg.phases||{};return Z.C!=null&&G>=Z.C?'C':Z.B!=null&&G>=Z.B?'B':'A';};
/* LE CENTRE DE L'ELITE : la moyenne ponderee (poids log du rang, comme les strategies d'evolution) des meilleurs pilotes vivants qui ont assez
   joue. Reels : moyenne ; entiers : moyenne arrondie ; drapeaux et choix : la valeur qui pese le plus (a egalite, celle du premier) ; les
   deux petits reseaux : ceux du premier. Reglages d'expert : moyenne ; une regle eteinte chez la majorite reste eteinte. */
function centre(elite,GX){
  const mu=elite.length,w=elite.map((_,i)=>Math.log(mu+0.5)-Math.log(i+1)),W=w.reduce((a,b)=>a+b,0);for(let i=0;i<mu;i++)w[i]/=W;
  const g=copier(elite[0].genome);
  for(const b of Gn.BORNES){
    if(b.fige)continue;
    if(b.type==='reel'||b.type==='entier'){let s=0;for(let i=0;i<mu;i++)s+=w[i]*elite[i].genome.A[b.cle];g.A[b.cle]=b.type==='entier'?Math.round(s):s;}
    else{const poids=new Map();for(let i=0;i<mu;i++){const v=elite[i].genome.A[b.cle];poids.set(v,(poids.get(v)||0)+w[i]);}
      let best=elite[0].genome.A[b.cle];for(const [v,p] of poids)if(p>poids.get(best)+1e-12)best=v;g.A[b.cle]=best;}}
  const x={};
  for(const b of GX){
    const V=elite.map(e=>xRange(e.x,GX)[b.cle]);
    if(b.eteint!=null){let pe=0;for(let i=0;i<mu;i++)if(V[i]===b.eteint)pe+=w[i];
      if(pe>=0.5){x[b.cle]=b.eteint;continue;}
      let s=0,q=0;for(let i=0;i<mu;i++)if(V[i]!==b.eteint){s+=w[i]*V[i];q+=w[i];}x[b.cle]=s/q;continue;}
    let s=0;for(let i=0;i<mu;i++)s+=w[i]*V[i];x[b.cle]=s;}
  return {genome:g,x};
}
/* un grand pas dans les reglages d'expert : chaque reglage bouge avec la probabilite p, de sigma x son etendue (reflexion aux bornes) ; une
   regle eteinte se rallume quatre fois moins souvent, a une valeur tiree dans toute son etendue */
function xLoin(x0,GX,rng,p,sigma){
  const x=xRange(x0,GX);
  for(const b of GX){const e=b.eteint!=null&&x[b.cle]===b.eteint,et=b.max-b.min;
    if(rng.suivant()<p*(e?.25:1)){let v=e?b.min+rng.suivant()*et:x[b.cle]+rng.normal()*sigma*et;
      if(v>b.max)v=2*b.max-v;else if(v<b.min)v=2*b.min-v;
      if(b.eteint!=null&&!e&&Math.abs(v-b.eteint)<.1*et)v=b.eteint;x[b.cle]=v;}}
  return xRange(x,GX);
}
/* Fabrique les candidats d'un episode. Rien n'est ecrit ici. Rend [{nom, type, id, contenu:{genome,x,retouches}}], toujours les memes pour
   le meme etat (le hasard vient du champion, de la generation et du cran) : une reprise apres coupure ne depose rien deux fois. */
function fabriquer(F,S,cfg,e,PL,H,deja){
  if(F.genre!=='expert'||!S.existe)return [];
  const I=PL.injection,GX=cfg.genesExpert||[],cfgG=Object.assign({},Cm.lireConfig(null),{temoin:'c0025'},cfg.mutation||{}),idR=P.idRetouches(cfg);
  const V=S.pop.vivants,ch=V.find(v=>v.id===S.champion),G=e.debut,rng=Gr.rngDe('usine-plateau|'+S.champion+'|'+G+'|'+e.cran),L=[];
  const vus=new Set(V.map(v=>v.id)),dejaVu=new Set(deja||[]);
  const ajouter=(type,g0,x0)=>{
    const g=Gn.reparer(copier(g0),cfgG);if(Gn.valider(g,cfgG))return false;
    const x=xRange(x0,GX),id=idExpert(g,x,GX);if(vus.has(id))return false;
    vus.add(id);L.push({nom:'plateau-g'+G+'-'+type+'-'+id,type,id,contenu:{genome:g,x:GX.length?x:undefined,retouches:idR}});return true;};
  if(!ch)return L;
  /* 1. d'anciens champions (les plus recents d'abord), qui ne sont plus dans la population et ne sont pas deja revenus dans ce plateau */
  {const d=path.join(S.etat,'champions');let n=0;
    if(I.revenants>0&&fs.existsSync(d))for(const f of fs.readdirSync(d).filter(x=>/\.json$/.test(x)).sort().reverse()){if(n>=I.revenants)break;
      const C=U.lireJson(path.join(d,f));if(!C||!C.genome||C.sansRetouches||dejaVu.has(C.id))continue;
      if(C.retouches&&C.retouches!==idR)continue;
      try{if(ajouter('revenant',C.genome,C.x))n++;}catch(x){}}}
  /* 2. le centre de l'elite : les mieux notes de la derniere generation finie, parmi ceux qui ont assez joue ; le champion en fait toujours partie */
  if(I.centroide>0&&H&&H.size){
    const der=H.get(Math.max(...H.keys())),notes=new Map((der.population||[]).filter(p=>typeof p.note==='number'&&isFinite(p.note)).map(p=>[p.id,p]));
    const elite=V.filter(v=>!v.sansRetouches&&notes.has(v.id)&&(v.id===ch.id||notes.get(v.id).n>=I.epreuvesMin)).sort((a,b)=>notes.get(a.id).note-notes.get(b.id).note).slice(0,Math.max(2,I.elite));
    if(elite.length&&!elite.some(v=>v.id===ch.id)&&notes.has(ch.id)&&!ch.sansRetouches)elite[elite.length-1]=ch;
    if(elite.length>=2){try{const c=centre(elite,GX);ajouter('centre',c.genome,c.x);}catch(x){}}}   /* deux pilotes au moins : sinon ce n'est pas un centre */
  /* 3. les explorateurs : le champion pousse loin (plus de genes, plus loin que les immigres de l'episode), reglages d'expert compris */
  {const genes=Math.min(40,Math.max(2,Math.round(cfg.immigreGenes*e.pas*1.5))),sigma=Math.min(0.6,cfg.immigreSigma*e.pas),pX=Math.min(0.75,(cfg.pGeneExpert||0.2)*e.pas*1.5),sX=Math.min(0.35,(cfg.sigmaGeneExpert||0.1)*e.pas*1.5);
    for(let k=0,essais=0;k<(I.explorateurs|0)&&essais<20;essais++){
      const g=Gn.muter(ch.genome,rng,{phase:phaseDe(cfg,G),cfg:cfgG,genes,sigma}).genome;
      if(ajouter('explorateur',g,GX.length?xLoin(ch.x,GX,rng,pX,sX):undefined))k++;}}
  /* 4. un migrant : le genome d'un AUTRE niveau du paquet (ne dans une autre selection, sur d'autres courses), avec les reglages d'expert du
        champion ; seulement si modele.js est encore celui de sa fiche (sinon ses genes ne veulent plus dire la meme chose) */
  if(I.migrants>0){let n=0;
    for(const niv of P.niveaux()){if(n>=I.migrants)break;if(niv===F.niveau)continue;
      let f=null;try{f=P.lire(niv);}catch(x){continue;}
      if(!f||!f.genome||!f.modele||f.modele.sha1!==U.empreinteModele()||dejaVu.has('migrant:'+f.id))continue;
      try{if(ajouter('migrant',Gn.migrer?Gn.migrer(copier(f.genome)):f.genome,ch.x)){L[L.length-1].source=f.id;n++;}}catch(x){}}}
  return L;
}

/* ---------- LE DIAGNOSTIC (usine plateau <filiere>) : tout est relu dans les journaux de la selection, rien n'est joue ---------- */
/* le test exact et la regle du sacre de l'expert, rejoues sur des vies tirees au hasard (loi exponentielle au rythme du champion, coupee a
   « apres » secondes) : combien de fois un pretendant qui meurt q fois le rythme du champion est-il sacre ? */
function puissanceSacre(S9,rythme,apres_s,q,N){
  let etat=20261211>>>0;const alea=()=>{etat=(etat+0x6D2B79F5)>>>0;let t=etat;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
  const T=apres_s/60,vie=r=>{const x=-Math.log(1-alea())/r;return x>T?{d:0,t:T}:{d:1,t:x};};
  /* (12/12) LE SACRE AU DOSSIER (config sacre.dossier) : le champion est juge sur ce qu'il a deja joue depuis son sacre (ici 300 min, ce qu'il
     a apres une douzaine de generations) et le pretendant joue seul : chaque regard coute moitie moins */
  const DS=S9.dossier?Math.max(+S9.dossier.minutes||0,300):0;
  let sacres=0,ep=0;
  for(let k=0;k<N;k++){let dA=0,tA=0,dB=0,tB=0;
    if(DS)while(tB<DS){const b=vie(rythme);dB+=b.d;tB+=b.t;}
    for(let r=0;r<S9.regardsMax;r++){for(let i=0;i<S9.graines;i++){const a=vie(rythme*q);dA+=a.d;tA+=a.t;if(!DS){const b=vie(rythme);dB+=b.d;tB+=b.t;}}ep+=(DS?1:2)*S9.graines;
      const p=U.pMoins(dA,tA,dB,tB),rap=dB>0&&tA>0?(dA/tA)/(dB/tB):null;
      if(p<=S9.alpha&&rap!=null&&rap<=S9.rapportMax){sacres++;break;}if(p>S9.pAbandon)break;}}
  return {part:sacres/N,epreuves:Math.round(ep/N)};
}
function diagnostic(F,S,PL,suivi){
  const L=[],fr=U.fr,r2=U.r2;
  if(!S.existe)return ['aucun etat lisible pour cette selection ('+U.rel(S.etat)+')'];
  const H=histoire(S),gens=[...H.keys()].sort((a,b)=>a-b),der=gens.length?H.get(gens[gens.length-1]):null;
  L.push('LE PLATEAU DE LA FILIERE « '+F.nom+' » — '+U.rel(S.etat)+' — lu le '+U.heure()+', sans rien jouer');
  L.push('generation '+S.generation+' ; champion '+S.champion+' depuis la generation '+S.depuis+' : '+S.stagnation+' generation(s) sans sacre ; '+S.nSacres+' sacre(s) en tout ; '+S.pop.vivants.length+' pilotes');
  /* la diversite et l'age */
  const ch=S.pop.vivants.find(v=>v.id===S.champion),autres=S.pop.vivants.filter(v=>v.id!==S.champion);
  L.push('','1. LA POPULATION');
  L.push('  diversite (distance moyenne entre deux genomes) : '+fr(S.diversite)+(ch&&autres.length?' ; distance moyenne au champion : '+fr(U.r4(autres.reduce((a,v)=>a+Gn.distance(v.genome,ch.genome),0)/autres.length)):''));
  L.push('  generations de naissance : '+S.pop.vivants.map(v=>v.ne).sort((a,b)=>a-b).join(' ')+' ; origines : '+Object.entries(S.pop.vivants.reduce((o,v)=>{o[v.origine]=(o[v.origine]||0)+1;return o;},{})).map(e=>e[1]+' '+e[0]).join(', '));
  /* le sort des nouveau-nes */
  if(gens.length>3){
    L.push('','2. LES NOUVEAU-NES (ont-ils passe leur premier renvoi ?)');
    const parO={};for(const g of gens){const l=H.get(g),l2=H.get(g+2);if(!l2||!Array.isArray(l2.population))continue;const la=new Set(l2.population.map(p=>p.id));
      for(const n of (l.nes||l.naissances||[])){const o=parO[n.origine||'?']=parO[n.origine||'?']||{n:0,s:0};o.n++;if(la.has(n.id))o.s++;}}
    L.push('  par origine : '+Object.entries(parO).map(e=>e[0]+' '+e[1].s+' sur '+e[1].n+' ('+Math.round(100*e[1].s/Math.max(1,e[1].n))+' %)').join(' ; '));
    const fin=gens[gens.length-1],tr=[];for(let a=gens[0];a<=fin;a+=15){const x=survie(H,a,Math.min(fin+1,a+15));if(x.n)tr.push('gen. '+a+' a '+Math.min(fin,a+14)+' : '+x.s+' sur '+x.n);}
    L.push('  par periode : '+tr.join(' ; '));
  }
  if(F.genre==='expert'){
    const cfg=U.lireJson(F.selection.config?U.abs(F.selection.config):path.join(RACINE,'ml','ecurie','expert','config.json'))||{};
    const C=U.lireLignes(path.join(S.etat,'courses.jsonl')).filter(l=>l&&l.epoque===S.pop.epoque&&!l.panne&&l.compte&&l.usage!=='coffre');
    const Hg=new Map();let D=0,T=0;for(const l of C){let h=Hg.get(l.graine);if(!h)Hg.set(l.graine,h={d:0,t:0});h.d+=l.mort;h.t+=l.expo_s/60;D+=l.mort;T+=l.expo_s/60;}
    const r0=T>0?D/T:null,Sx=new Map();
    for(const l of C){let s=Sx.get(l.id);if(!s)Sx.set(l.id,s={id:l.id,n:0,d:0,t:0,att:0,g0:l.gen,g1:l.gen,par:new Map()});const h=Hg.get(l.graine);
      s.n++;s.d+=l.mort;s.t+=l.expo_s/60;s.att+=(h.t>0?h.d/h.t:r0)*l.expo_s/60;s.g0=Math.min(s.g0,l.gen);s.g1=Math.max(s.g1,l.gen);s.par.set(l.graine,l);}
    L.push('','3. LE VRAI RYTHME DE CHAQUE CHAMPION (toutes ses epreuves d\'entrainement et de validation de l\'epoque ; '+C.length+' epreuves, moyenne de tous les pilotes '+fr(r2(r0))+' mort/min)');
    const champs=[S.pop.reference&&S.pop.reference.id].concat((S.pop.sacres||[]).map(x=>x.id)).filter(Boolean);
    for(const id of champs){const s=Sx.get(id);if(!s||!(s.t>0))continue;const ic=U.byar(s.d,s.t),sac=(S.pop.sacres||[]).find(x=>x.id===id);
      L.push('  '+id+(sac?' (sacre a la generation '+sac.generation+', rapport '+fr(sac.rapport)+' ce jour-la)':' (le pilote de depart)')+' : '+fr(r2(s.d/s.t))+' mort/min ('+fr(ic[0])+' a '+fr(ic[1])+') sur '+s.n+' epreuves, generations '+s.g0+' a '+s.g1);}
    const sc=Sx.get(S.champion);
    if(sc){
      /* les champions entre eux, sur les graines qu'ils ont jouees tous les deux */
      const duel=(a,b)=>{let dA=0,tA=0,dB=0,tB=0,n=0,memes=0;for(const [g,l] of a.par){const m=b.par.get(g);if(!m)continue;n++;dA+=l.mort;tA+=l.expo_s/60;dB+=m.mort;tB+=m.expo_s/60;if(Math.abs(l.expo_s-m.expo_s)<0.5)memes++;}
        return {n,dA,tA,dB,tB,memes,rap:tA>0&&tB>0&&dB>0?(dA/tA)/(dB/tB):null,p:U.pMoins(dA,tA,dB,tB)};};
      for(const id of champs.slice(0,-1).reverse()){const s=Sx.get(id);if(!s)continue;const d=duel(sc,s);if(d.n<24)continue;
        L.push('  le champion contre '+id+', sur leurs '+d.n+' graines communes : '+d.dA+' morts en '+fr(r2(d.tA))+' min contre '+d.dB+' en '+fr(r2(d.tB))+' : rapport '+fr(r2(d.rap))+' (p '+fr(+d.p.toFixed(3))+') ; meme course a la demi-seconde sur '+d.memes+' graines');}
      L.push('','4. QUI FAIT MIEUX QUE LE CHAMPION, sur les graines jouees par les deux (48 au moins) ? Lecture prudente : ces graines ont aussi servi a renvoyer les moins bons, les survivants y sont flattes.');
      const viv=new Set(S.pop.vivants.map(v=>v.id)),Dl=[];
      for(const s of Sx.values()){if(s===sc)continue;const d=duel(s,sc);if(d.n>=48)Dl.push(Object.assign({id:s.id},d));}
      Dl.sort((a,b)=>a.p-b.p);
      for(const d of Dl.slice(0,5))L.push('  '+d.id+(viv.has(d.id)?' (vivant)':' (renvoye)')+' : '+d.n+' graines, '+fr(r2(d.dA/d.tA))+' contre '+fr(r2(d.dB/d.tB))+' mort/min, rapport '+fr(r2(d.rap))+', p '+fr(+d.p.toFixed(4)));
      const seuil=0.05/Math.max(1,Dl.length);
      L.push('  '+Dl.length+' pilote(s) compare(s) ; '+Dl.filter(d=>d.p<=seuil).length+' sous le seuil corrige du nombre de comparaisons (p <= '+fr(+seuil.toFixed(4))+')');
      /* la graine pese-t-elle ? */
      {let sw=0,nw=0;const tous=[];for(const l of C){tous.push(Math.log(Math.max(1,l.expo_s)));}
        const parG=new Map();for(const l of C){let a=parG.get(l.graine);if(!a)parG.set(l.graine,a=[]);a.push(Math.log(Math.max(1,l.expo_s)));}
        for(const a of parG.values()){if(a.length<8)continue;const m=a.reduce((p,c)=>p+c,0)/a.length;for(const v of a)sw+=(v-m)*(v-m);nw+=a.length-1;}
        const M=tous.reduce((p,c)=>p+c,0)/Math.max(1,tous.length),tot=tous.reduce((p,c)=>p+(c-M)*(c-M),0)/Math.max(1,tous.length-1);
        if(nw>0&&tot>0)L.push('','5. LE BRUIT DE L\'EPREUVE : la graine explique '+Math.round(100*Math.max(0,1-(sw/nw)/tot))+' % des ecarts de duree de vie ; le reste change d\'une course a l\'autre. Une mort = une mesure : il en faut environ '+
          Math.round(2*Math.pow(2.05/Math.log(1/0.8),2))+' par pilote pour avoir une chance sur deux de voir (p 0,02) un pilote qui meurt 20 % moins, '+Math.round(2*Math.pow(2.05/Math.log(1/0.7),2))+' pour 30 % moins.');}
      if(cfg.sacre&&sc.t>0){
        L.push('','6. CE QUE LA REGLE DU SACRE PEUT VOIR ('+cfg.sacre.graines+' graines par regard, '+cfg.sacre.regardsMax+' regards, p <= '+fr(cfg.sacre.alpha)+(cfg.sacre.dossier?', au dossier du champion':'')+' ; 4 000 sacres tires au hasard au rythme du champion)');
        const T9=[];for(const q of [1,0.8,0.7,0.5]){const x=puissanceSacre(cfg.sacre,sc.d/sc.t,cfg.apres,q,4000);T9.push((q===1?'un pilote EGAL au champion':'un pilote qui meurt '+Math.round(100*(1-q))+' % moins')+' : sacre '+fr(Math.round(1000*x.part)/10)+' % des fois');}
        L.push('  '+T9.join(' ; '));
        const V=U.lireLignes(path.join(S.etat,'validations.jsonl')).filter(x=>x.epoque===S.pop.epoque);
        L.push('  tentatives de sacre de l\'epoque : '+V.length+', dont '+V.filter(x=>x.decision==='sacre').length+' sacre(s) ; depuis le dernier sacre : '+V.filter(x=>x.generation>S.depuis).length+' rejet(s)');
      }
    }
  }
  /* la strategie : ou elle en est, ce qu'elle ferait maintenant */
  L.push('','LA STRATEGIE ANTI-PLATEAU');
  if(!PL){L.push('  aucune ("plateau" absent de usine.json pour cette filiere)');return L;}
  if(PL.strategie!=='paliers'){L.push('  l\'ancienne secousse du 10/12 : apres '+PL.apres+' generations sans sacre, '+PL.duree+' generation(s) avec '+JSON.stringify(PL.config));return L;}
  L.push('  reglages : un episode de '+PL.duree+' generation(s) apres '+PL.apres+' sans sacre, puis tous les '+PL.repos+' ; pas de depart x'+fr(PL.pas.depart)+', x'+fr(PL.pas.croissance)+' a chaque cran si les nouveau-nes passent, x'+fr(PL.pas.max)+' au plus');
  const d=decider(PL,suivi||{},{etat:F.selection.etat,generation:S.generation,depuis:S.depuis,nSacres:S.nSacres,stagnation:S.stagnation,diversite:S.diversite,champion:S.champion,cycle:F.selection.cycle},H);
  L.push('  ou elle en est : cran '+((suivi&&suivi.cran)||0)+', pas x'+fr((suivi&&suivi.pas)||1)+(suivi&&suivi.secousse?' ; episode en cours (generations '+suivi.secousse.debut+' a '+suivi.secousse.fin+')':''));
  if(d.episode){const e=d.episode;
    L.push('  '+(d.ouvert?'au prochain cycle elle OUVRIRAIT':'elle poursuit')+' un episode : cran '+e.cran+' ('+NOMS_CRANS[e.cran]+'), pas x'+fr(e.pas)+', generations '+e.debut+' a '+e.fin);
    try{const base=F.genre==='expert'?U.lireJson(F.selection.config?U.abs(F.selection.config):path.join(RACINE,'ml','ecurie','expert','config.json')):Cm.lireConfig(F.selection.config?U.abs(F.selection.config):null);
      L.push('  config posee par-dessus celle de la selection : '+JSON.stringify(reglageEpisode(F,base,e,PL,S.generation)));
      if(F.genre==='expert'&&e.cran>=2){const K=fabriquer(F,S,base,e,PL,H,(suivi&&suivi.revenus)||[]);
        L.push('  pilotes qu\'elle injecterait ('+K.length+') : '+(K.map(c=>c.type+' '+c.id+(c.source?' (genome de '+c.source+')':'')+(ch?' a '+fr(U.r4(Gn.distance(c.contenu.genome,ch.genome)))+' du champion':'')).join(' ; ')||'aucun'));}
    }catch(x){L.push('  ⚠ '+x.message);}
  }else L.push('  rien a faire maintenant : prochain episode a la generation '+(Math.max(S.depuis,d.suivi.derniere?d.suivi.derniere.fin:-1e9)+(d.suivi.cran===0?PL.apres:PL.repos))+' s\'il n\'y a pas de sacre d\'ici la');
  return L;
}

module.exports={DEFAUT,NOMS_CRANS,reglages,histoire,survie,decider,reglageEpisode,fabriquer,centre,xLoin,xRange,idExpert,puissanceSacre,diagnostic};
