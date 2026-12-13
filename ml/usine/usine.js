#!/usr/bin/env node
/* ===== L'USINE A SIMULATIONS (10/12/2026) : UN SEUL POINT D'ENTREE =====
   Mode d'emploi pour Sacha : ml/LANCER-ML.md. Sous Windows on passe par ml\usine.cmd (il choisit le bon Node).
     usine expert     lance ou reprend l'entrainement de l'expert
     usine public     lance ou reprend l'entrainement des bots tout public
     usine tableau    ou tout en est : le paquet, les filieres, les duels, les plateaux
     usine arreter    arrete proprement (tout, ou : usine arreter expert)
     usine promouvoir <filiere>   refait tout de suite l'examen du champion contre le paquet
     usine plateau <filiere>      le diagnostic chiffre d'une selection qui stagne (rien n'est joue)
     usine mesurer <filiere>      le titulaire joue le premier lot du coffre du paquet ; le chiffre entre dans sa fiche
     usine verifier   controle ml/paquet/ (--contrat : joue aussi ml/bot/verifier.js)
     usine tache <filiere>        pose le lancement automatique au demarrage de Windows (--retirer pour l'enlever)
     usine envoyer                range ml/paquet/ dans git et le pousse (jamais sur main)

   CE QUE FAIT UNE FILIERE, EN BOUCLE, SANS PERSONNE :
     1. L'EXAMEN : si la selection a un champion que le paquet n'a pas, il affronte le titulaire sur le banc (ml/usine/banc.js). Il n'entre
        dans ml/paquet/ que s'il gagne. Gagne ou perdu, c'est ecrit dans ml/paquet/historique/journal.jsonl.
     2. LE PLATEAU : trop de generations sans sacre -> la STRATEGIE EN TROIS CRANS de ml/usine/plateau.js (11/12) : des episodes de quelques
        generations, d'abord la mutation adaptative, puis l'injection de diversite, puis le redemarrage partiel. Chaque episode est mesure
        (etat/<filiere>/secousses.jsonl et bilans.jsonl). L'ancienne secousse du 10/12 reste la regle d'un plateau sans "strategie": "paliers".
     3. UN CYCLE : la selection (expert.js ou evoluer.js, jamais modifiees) joue quelques generations puis rend la main.
   Une erreur : relance 5 minutes plus tard, 20 fois de suite au plus. Un arret, une coupure, un redemarrage : la selection reprend ou elle en
   etait (c'est elle qui tient son etat), l'usine reprend son examen et sa secousse (etat/<filiere>/suivi.json).
   JAMAIS DEUX A LA FOIS : un verrou par filiere, plus celui de chaque selection. Si la selection tourne deja par un ancien lanceur
   (lancer-expert.cmd, lancer.cmd), l'usine ne la double pas : elle attend et continue d'examiner ses champions. */
'use strict';
const fs=require('fs'),path=require('path'),cp=require('child_process');
const U=require('./commun'),P=require('./paquet'),B=require('./banc'),Pl=require('./plateau'),{RACINE,ETAT,Gn,Cm}=U;
const ARGV=process.argv.slice(2),CMD=ARGV[0]&&!/^--/.test(ARGV[0])?ARGV[0]:'aide';
const opt=(k,d)=>{const i=ARGV.indexOf('--'+k);return i>=0&&ARGV[i+1]!==undefined&&!/^--/.test(ARGV[i+1])?ARGV[i+1]:d;},drapeau=k=>ARGV.indexOf('--'+k)>=0;
const EVO=path.join(RACINE,'ml','evolution'),EXPERT=path.join(RACINE,'ml','ecurie','expert');
const D=nom=>path.join(ETAT,nom);
const Fx=nom=>({verrou:path.join(D(nom),'verrou.json'),banc:path.join(D(nom),'banc.verrou.json'),arrete:path.join(D(nom),'ARRETE'),suivi:path.join(D(nom),'suivi.json'),phase:path.join(D(nom),'phase.json'),
  cycles:path.join(D(nom),'cycles.jsonl'),secousses:path.join(D(nom),'secousses.jsonl'),duels:path.join(D(nom),'duels.jsonl'),secousse:path.join(D(nom),'config-secousse.json'),erreurs:path.join(D(nom),'selection-erreurs.log'),
  bilans:path.join(D(nom),'bilans.jsonl'),presentes:path.join(D(nom),'presentes')});
const NOMS=()=>Object.keys(U.reglages().filieres);
const jour=d=>{const x=new Date(d);return isFinite(x)?U.heure(x).slice(0,11):'?';};
const configSelection=F=>F.selection.config?U.abs(F.selection.config):(F.genre==='expert'?path.join(EXPERT,'config.json'):null);

/* ---------- LIRE UNE SELECTION (sans jamais rien y ecrire) ---------- */
function lireSelection(F){
  const etat=U.abs(F.selection.etat),v=U.verrouVivant(path.join(etat,'verrou.json'));
  const pop=U.lireJson(path.join(etat,'population.json'))||U.lireJson(path.join(etat,'population.json.avant'));
  const S={etat,existe:false,enMarche:!!v,pid:v?v.pid:null};
  if(!pop||!Array.isArray(pop.vivants)||!pop.champion)return S;
  /* evoluer.js garde le numero de la generation qu'il vient de finir tant que la suivante n'a pas commence (etape « fin ») : pour l'usine,
     « ou on en est » est alors la suivante. Sans cela la toute premiere generation (0 en cours -> 0 finie) passait pour « n'a pas avance ». */
  const generation=F.genre!=='expert'&&pop.etape==='fin'?pop.generation+1:pop.generation;
  Object.assign(S,{existe:true,pop,generation,champion:pop.champion.id,depuis:pop.champion.depuis||0,
    epoque:typeof pop.epoque==='string'?pop.epoque:(pop.epoque&&pop.epoque.courses)||null,diversite:U.diversite(pop.vivants),
    nSacres:Array.isArray(pop.sacres)?pop.sacres.length:(pop.nSacres|0)});
  S.stagnation=Math.max(0,S.generation-S.depuis);
  /* le champion de la selection, s'il a un fichier (le pilote de depart n'en a pas : il n'est pas un pretendant) */
  try{
    let fj=null;
    if(F.genre==='expert'){const d=path.join(etat,'champions'),n=fs.existsSync(d)?fs.readdirSync(d).filter(f=>f.endsWith('-'+S.champion+'.json')).sort().pop():null;if(n)fj=path.join(d,n);}
    else if(pop.champion.fichier){const js=[path.join(EVO,pop.champion.fichier),path.join(etat,pop.champion.fichier),path.join(etat,'champions',path.basename(pop.champion.fichier))].find(f=>fs.existsSync(f));if(js)fj=js.replace(/\.js$/,'.json');}
    if(fj&&fs.existsSync(fj)&&fs.existsSync(fj.replace(/\.json$/,'.js'))){
      const C=JSON.parse(fs.readFileSync(fj,'utf8')),fichier=fj.replace(/\.json$/,'.js'),texte=fs.readFileSync(fichier,'utf8'),sha=Gn.shaPilote(texte);
      if(sha===(C.sha||C.shaPilote))S.candidat={id:C.id,sha,fichier,texte,C};
    }
  }catch(e){S.erreurCandidat=e.message;}
  return S;
}
/* l'epoque que expert.js calculerait maintenant (la meme formule que sa fonction epoque) : pour ne jamais ouvrir une epoque neuve par accident */
function epoqueExpert(cfg){
  const epreuve=path.join(EXPERT,path.basename(cfg.epreuve||'epreuve.js'));
  return U.sha1(JSON.stringify({fichiers:Cm.shaFichiersEpoque(),epreuve:U.shaFichier(epreuve),genome:U.shaFichier(path.join(EVO,'genome.js')),
    node:process.version,palier:cfg.palier,tmax:cfg.tmax,apres:cfg.apres,retouches:cfg.retouches||[],carte:cfg.carte||undefined,main:cfg.main||undefined})).slice(0,12);
}
const phase=(X,o)=>{try{U.ecrireJson(X.phase,Object.assign({date:new Date().toISOString(),pid:process.pid},o));}catch(e){}};

/* ---------- 1. L'EXAMEN : le champion de la selection contre le titulaire du paquet ---------- */
const resumeDuel=r=>({instrument:r.instrument,graines:r.graines,premiereGraine:r.premiereGraine,regards:r.regards,p:r.p,rapport:r.rapport,gain:r.gain,spectacle:r.spectacle,pretendant:r.pretendant,titulaire:r.titulaire,regle:r.regle});
function ficheDe(F,S,cand,res,titu){
  const A=res.pretendant,T=res.titulaire,date=new Date().toISOString(),mesures=[];
  const source='banc de l\'usine (ml/usine/banc.js) : '+res.instrument+', '+res.graines+' graines du coffre du paquet a partir de '+res.premiereGraine+' ; le duel entier est dans ml/paquet/historique/journal.jsonl';
  const m=(quoi,valeur,unite,plus)=>{if(typeof valeur==='number'&&isFinite(valeur))mesures.push(Object.assign({quoi,valeur,unite},plus||{},{source,date}));};
  let main,fabrication,palierVise=F.palierVise;
  if(F.genre==='expert'){
    m('morts par minute au palier '+F.banc.palier+(F.banc.carte?' (map '+F.banc.carte+')':', toutes les maps'),A.parMin,'mort/min',{fourchette95:A.fourchette95,epreuves:A.n,morts:A.morts,minutes:A.minutes,ouIlMeurt:A.cartes});
    m('vie moyenne au palier '+F.banc.palier,A.vieMoyenne_s,'s',{epreuves:A.n});
    if(T)m('le titulaire battu ('+titu.id+'), memes graines',T.parMin,'mort/min',{fourchette95:T.fourchette95,epreuves:T.n,morts:T.morts,minutes:T.minutes,p:res.p,rapport:res.rapport});
    main={type:'robot',decision:cand.C.main.decision,appui:cand.C.main.appui};
    fabrication={genre:'expert',config:U.rel(configSelection(F)),retouches:cand.C.retouches};
  }else{
    m('palier moyen atteint en course naturelle (ou il meurt en moyenne)',A.palierMoyen,'palier',{courses:A.n});
    m('figures payees par minute',A.figuresParMin,'/min',{courses:A.n});m('raccourcis par minute',A.raccourcisParMin,'/min',{courses:A.n});
    if(T)m('le titulaire battu ('+titu.id+'), memes graines : palier moyen',T.palierMoyen,'palier',{courses:T.n,p:res.p,ecart:res.gain});
    main={type:'humain',decision:6,appui:4};fabrication={genre:'public'};
    if(!palierVise)palierVise=Math.max(1,Math.min(30,Math.round(A.palierMoyen||1)));
  }
  return P.fiche({niveau:F.niveau,id:cand.id,palierVise,texte:cand.texte,genome:cand.C.genome,reglagesExpert:cand.C.x,main,fabrication,mesures,
    origine:cand.presente?{filiere:F.nom,selection:'pilote presente a la main (usine promouvoir --candidat) : '+cand.presente,epoque:null,generationDuSacre:null}
      :{filiere:F.nom,selection:U.rel(S.etat),epoque:S.epoque,generationDuSacre:cand.C.generation!=null?cand.C.generation:S.depuis},
    promotion:Object.assign({quoi:T?'promotion : duel gagne contre '+titu.id:'premiere fiche de ce niveau (aucun titulaire), mesuree au banc'},resumeDuel(res))});
}
/* ===== (12/12) APRES UNE PROMOTION, L'ECHELLE DES NIVEAUX SE REMESURE TOUTE SEULE =====
   Le jeu choisit ses bots d'apres ml/paquet/echelle/echelle.json. Les barreaux « paquet » suivent le titulaire, mais leur mesure date de
   l'ancien : on rejoue donc ceux qui ont change (ml/usine/echelle.js mesurer : noter.js, 32 courses ; le barreau a main de robot reste
   « suppose »). Un arret demande l'interrompt ; `ml\usine.cmd echelle mesurer` le reprend. "echelle": false dans la filiere (usine.json)
   pour ne pas le faire. Jamais dans un bac d'essai (USINE_PAQUET). */
async function remesurerEchelle(F,N,ctx){
  if(F.echelle===false||process.env.USINE_PAQUET||!fs.existsSync(path.join(P.PAQUET,'echelle','echelle.json')))return;
  ctx.dire('l\'echelle des niveaux : remesure des barreaux qui suivent « '+F.niveau+' » (jusqu\'a une heure ou deux)…');
  const r=await B.lancer([path.join(__dirname,'echelle.js'),'mesurer','--n',String(N)],{gardeMinutes:360},ctx);
  ctx.dire(r.arrete?'l\'echelle des niveaux : remesure interrompue par l\'arret ; `ml\\usine.cmd echelle mesurer` la reprendra':r.code===0?'l\'echelle des niveaux est a jour':'⚠ l\'echelle des niveaux n\'a pas pu etre remesuree (code '+r.code+') : `ml\\usine.cmd echelle mesurer` a la main');
}
async function examiner(F,ctx,force,o){
  const X=Fx(F.nom),dire=ctx.dire;
  try{
    const S=lireSelection(F),cand=(o&&o.candidat)||S.candidat;
    if(!cand||(!S.existe&&!cand.presente))return null;
    /* (relecture du 10/12, B1) une fiche abimee n'est PAS « aucun titulaire » : P.lire leve, aucun examen, rien n'est pose */
    let fiche;try{fiche=P.lire(F.niveau);}catch(e){if(!ctx.ficheDite){ctx.ficheDite=true;dire('⚠ AUCUN EXAMEN : '+e.message);}return null;}
    if(fiche&&fiche.pilote.sha===cand.sha)return null;                     /* le champion de la selection est deja le titulaire */
    const cle=B.cle(F),titu=fiche?{id:fiche.id,sha:fiche.pilote.sha,fichier:P.cheminPilote(fiche)}:null;
    /* deja juge ? (S1) seul un REFUS est definitif : un « promu » qui n'aurait pas ete pose (coupure, erreur) se rejoue, et ne coute rien,
       ses courses sont gardees ; un promu bien pose est arrete trois lignes plus haut */
    const deja=U.lireLignes(X.duels).filter(l=>l.candidat===cand.sha&&l.titulaire===(titu?titu.sha:null)&&l.cle===cle);
    if(!force&&(deja.some(l=>l.decision==='refuse')||deja.filter(l=>l.decision==='panne').length>=3))return null;
    if(F.genre==='expert'){const bm=F.banc.main,pareil=m=>!!m&&!!bm&&m.decision===bm.decision&&m.appui===bm.appui;
      if(!pareil(cand.C.main)||(fiche&&!pareil(fiche.main))){if(!ctx.mainDite){ctx.mainDite=true;dire('⚠ examen saute : la main du pretendant ou du titulaire n\'est pas celle du banc ('+JSON.stringify(bm)+')');}return null;}}
    if(!U.prendreVerrou(X.banc,{filiere:F.nom}))return null;               /* un autre examen de cette filiere est en cours */
    try{
      const N=Math.max(1,(o&&o.travailleurs)||(+opt('n-banc',0)|0)||F.banc.travailleurs||(typeof F.selection.travailleurs==='number'?F.selection.travailleurs:2));
      dire('EXAMEN : '+(cand.presente?'le pilote '+cand.id+' presente a la main ('+cand.presente+')':'le champion '+cand.id+' de la selection (generation '+S.generation+')')+(titu?' contre le titulaire '+titu.id:', aucun titulaire')+' pour le niveau « '+F.niveau+' »');
      phase(X,{phase:'contrat'});
      const c=await B.contrat({regime:F.banc.regime||'allege',travailleurs:N},ctx);
      if(!c)return {decision:'interrompu'};
      if(!c.ok){if(!c.inacheve)dire('⚠ pas de promotion : le contrat du bot ne tient pas sur cette version (ml/usine/etat/contrat-sortie.log)');return {decision:'contrat'};}
      phase(X,{phase:'duel',pretendant:cand.id,titulaire:titu&&titu.id});
      let res;
      if(titu)res=await B.duel(F,cand,titu,N,ctx);
      else{const m=await B.mesure(F,cand,N,ctx);res=m?{decision:'promu',instrument:F.genre==='expert'?'epreuve a palier impose '+F.banc.palier:'ml/bot/noter.js',cle:m.cle,graines:m.graines,premiereGraine:null,regards:1,pretendant:m,titulaire:null,regle:'aucun titulaire : mesure seule'}:{decision:'interrompu'};}
      if(res.decision==='interrompu'){dire('examen interrompu par un arret : il reprendra, les courses deja jouees sont gardees');return res;}
      const ligne=Object.assign({date:new Date().toISOString(),candidat:cand.sha,candidatId:cand.id,titulaire:titu?titu.sha:null,titulaireId:titu?titu.id:null,cle,generation:S.generation},res);
      if(res.decision==='promu'){
        /* le titulaire a-t-il change pendant le duel (une autre usine, une fusion git) ? alors ce duel ne vaut plus : rien n'est pose */
        let maintenant;try{maintenant=P.lire(F.niveau);}catch(e){dire('⚠ pas de pose : '+e.message);return {decision:'erreur'};}
        if((maintenant?maintenant.pilote.sha:null)!==(titu?titu.sha:null)){dire('⚠ pas de pose : le titulaire du paquet a change pendant le duel ; l\'examen sera refait contre le nouveau');return {decision:'erreur'};}
        /* (S1) la fiche est posee D'ABORD, le duel est note ENSUITE : une pose qui rate ne laisse pas un « promu » fantome */
        P.poser(ficheDe(F,S,cand,res,titu),cand.texte,{filiere:F.nom,quoi:'promotion',banc:resumeDuel(res)});
        U.ajouterLigne(X.duels,ligne);
        dire('★ PROMU dans ml/paquet/'+F.niveau+'.json : '+cand.id+(titu?' a la place de '+titu.id+' (garde dans ml/paquet/historique/)':''));
        await remesurerEchelle(F,N,ctx);
        if(F.envoyer&&!process.env.USINE_PAQUET)envoyer(dire);
      }else if(res.decision==='refuse'){
        U.ajouterLigne(X.duels,ligne);
        P.noter({niveau:F.niveau,filiere:F.nom,quoi:'refus',id:cand.id,titulaire:titu.id,banc:resumeDuel(res)});
        dire('refuse : '+cand.id+' ne bat pas le titulaire '+titu.id+' sur le banc ; le paquet ne change pas');
      }else{U.ajouterLigne(X.duels,ligne);dire('⚠ examen en panne ('+(res.raison||'?')+') : il sera retente au prochain cycle (3 fois au plus)');}
      return res;
    }finally{U.rendreVerrou(X.banc);}
  }catch(e){dire('⚠ examen : '+(e&&e.stack||e));return {decision:'erreur'};}
}

/* UN PILOTE PRESENTE A LA MAIN (usine promouvoir <filiere> --candidat fichier.json) : un genome {v, A, WV, WS} (expert : avec ses reglages "x"), ou
   un fichier de champions/ d'une selection. Il passe LE MEME duel que le champion d'une selection ; son texte est fabrique ici comme la
   selection le ferait (meme identifiant, meme empreinte). Rien n'entre dans le paquet sans ce duel. */
function candidatPresente(F,fichier){
  const src=path.resolve(fichier),j0=U.lireJson(src);if(!j0)throw new Error('candidat illisible : '+fichier);
  const j=j0.genome||j0;if(!j||!j.A||!j.WV||!j.WS)throw new Error('ce fichier ne porte pas un genome {v, A, WV, WS} : '+fichier);
  const X=Fx(F.nom),copie=()=>Gn.migrer({v:j.v,A:Object.assign({},j.A),WV:Array.from(j.WV),WS:Array.from(j.WS)});let texte,C;
  if(F.genre==='expert'){
    const cfg=U.lireJson(configSelection(F));if(!cfg)throw new Error('config de la selection illisible : '+configSelection(F));
    const GX=cfg.genesExpert||[],g=Gn.reparer(copie(),Object.assign({},Cm.lireConfig(null),{temoin:'c0025'},cfg.mutation||{})),x=Pl.xRange(j0.x||j.x,GX);
    texte=P.texteExpert(g,x,cfg);C={id:Pl.idExpert(g,x,GX),sha:Gn.shaPilote(texte),generation:null,genome:g,x,main:cfg.main||null,retouches:P.idRetouches(cfg)};
  }else{const g=Gn.reparer(copie(),Cm.lireConfig(null));texte=P.textePublic(g);C={id:Gn.idDe(g),shaPilote:Gn.shaPilote(texte),generation:null,genome:g};}
  const sha=Gn.shaPilote(texte),f=path.join(X.presentes,sha.slice(0,12)+'.js');U.ecrireTexte(f,texte);
  return {id:C.id,sha,fichier:f,texte,C,presente:U.rel(src)};
}

/* ---------- MESURER LE TITULAIRE : il joue le premier lot du coffre du paquet, et le chiffre entre dans sa fiche ----------
   Utile apres une pose par consigne (aucun duel n'a ete joue), et pour que le prochain pretendant trouve les courses du titulaire deja faites. */
async function mesurer(F,ctx){
  const X=Fx(F.nom);
  if(!U.prendreVerrou(X.banc,{filiere:F.nom})){ctx.dire('un examen de cette filiere est en cours : reessayer plus tard');return null;}
  try{
    /* (relecture, M14) la fiche est lue SOUS le verrou du banc, et relue juste avant d'etre reposee */
    let fiche;try{fiche=P.lire(F.niveau);}catch(e){ctx.dire('⚠ '+e.message);return null;}
    if(!fiche){ctx.dire('le paquet n\'a pas de fiche « '+F.niveau+' »');return null;}
    const N=Math.max(1,(+opt('n-banc',0)|0)||F.banc.travailleurs||(typeof F.selection.travailleurs==='number'?F.selection.travailleurs:2));
    const c=await B.contrat({regime:F.banc.regime||'allege',travailleurs:N},ctx);if(!c)return null;
    if(!c.ok){ctx.dire('⚠ le contrat du bot ne tient pas : pas de mesure');return null;}
    const m=await B.mesure(F,{id:fiche.id,sha:fiche.pilote.sha,fichier:P.cheminPilote(fiche)},N,ctx);if(!m)return null;
    const date=new Date().toISOString(),expert=F.genre==='expert';
    const instrument=expert?'epreuve a palier impose '+F.banc.palier+(F.banc.carte?', map '+F.banc.carte:', toutes les maps')+', main de robot '+F.banc.main.decision+','+F.banc.main.appui:'ml/bot/noter.js, course naturelle, regime '+F.banc.regime+', '+F.banc.tmax+' s au plus';
    const source='banc de l\'usine (ml/usine/banc.js, usine mesurer) : '+instrument+', les '+m.graines+' premieres graines du coffre du paquet';
    const neuves=expert?[{quoi:'morts par minute au palier '+F.banc.palier+(F.banc.carte?' (map '+F.banc.carte+')':', toutes les maps')+' (coffre du paquet)',valeur:m.parMin,unite:'mort/min',fourchette95:m.fourchette95,epreuves:m.n,morts:m.morts,minutes:m.minutes,vieMoyenne_s:m.vieMoyenne_s,ouIlMeurt:m.cartes,source,date}]
      :[{quoi:'palier moyen atteint en course naturelle (coffre du paquet)',valeur:m.palierMoyen,unite:'palier',courses:m.n,figuresPayeesParMin:m.figuresParMin,raccourcisParMin:m.raccourcisParMin,source,date}];
    if(typeof neuves[0].valeur!=='number'){ctx.dire('⚠ la mesure n\'a pas donne de chiffre ('+JSON.stringify(m)+')');return m;}
    const garde=fiche.mesures.filter(x=>!(x.source===source));
    {let la=null;try{la=P.lire(F.niveau);}catch(e){}
      if(!la||la.pilote.sha!==fiche.pilote.sha||la.date!==fiche.date){ctx.dire('⚠ la fiche du paquet a change pendant la mesure : rien n\'est ecrit (relancer : les courses sont gardees)');return null;}}
    P.poser(Object.assign({},fiche,{mesures:garde.concat(neuves)}),P.textePilote(fiche),{date,filiere:F.nom,quoi:'mesure au banc',banc:m});
    ctx.dire('mesure ajoutee a ml/paquet/'+F.niveau+'.json : '+U.fr(neuves[0].valeur)+' '+neuves[0].unite+' ('+(expert?m.n+' epreuves, '+m.morts+' morts en '+U.fr(m.minutes)+' min ; ou il meurt : '+JSON.stringify(m.cartes):m.n+' courses')+')');
    return m;
  }finally{U.rendreVerrou(X.banc);}
}

/* ---------- 2. LE PLATEAU : quand la selection ne sacre plus, une secousse mesuree ---------- */
/* d'anciens champions de l'expert reviennent comme candidats (le mecanisme prevu par expert.js : etat/candidats/, pris au lancement suivant) */
function deposer(S,nom,contenu){const d=path.join(S.etat,'candidats'),f=path.join(d,nom+'.json');
  if(fs.existsSync(f)||fs.existsSync(f+'.pris')||fs.existsSync(f+'.refuse'))return false;U.ecrireJson(f,contenu);return true;}
function revenants(F,S,n,dire){
  const d=path.join(S.etat,'champions');if(!n||!fs.existsSync(d))return [];
  const vivants=new Set(S.vivants?S.vivants.map(v=>v.id):S.pop.vivants.map(v=>v.id)),R=[];
  for(const f of fs.readdirSync(d).filter(x=>/\.json$/.test(x)).sort().reverse()){if(R.length>=n)break;
    const C=U.lireJson(path.join(d,f));if(!C||!C.genome||vivants.has(C.id))continue;
    if(deposer(S,'revenant-'+C.id+'-g'+S.generation,{genome:C.genome,x:C.x,retouches:C.retouches}))R.push(C.id);}
  if(R.length)dire('secousse : '+R.length+' ancien(s) champion(s) revien(nen)t dans la population ('+R.join(', ')+')');
  return R;
}
/* le titulaire du paquet entre dans la selection de l'expert s'il n'y est pas (un autre PC a pu le trouver) : meme mecanisme */
function semer(F,S,dire){
  if(F.genre!=='expert'||!S.existe)return;
  let fiche=null;try{fiche=P.lire(F.niveau);}catch(e){return;}
  const cfg=U.lireJson(configSelection(F));
  if(!fiche||!fiche.fabrication||fiche.fabrication.genre!=='expert'||!cfg||fiche.fabrication.retouches!==P.idRetouches(cfg))return;
  if(S.pop.vivants.some(v=>v.id===fiche.id))return;
  if(deposer(S,'paquet-'+fiche.id,{genome:fiche.genome,x:fiche.reglagesExpert,retouches:fiche.fabrication.retouches}))dire('le titulaire du paquet ('+fiche.id+') entre comme candidat dans la selection');
}
/* LA STRATEGIE EN TROIS CRANS (11/12, ml/usine/plateau.js) : mutation adaptative, injection de diversite, redemarrage partiel. La decision est
   prise par Pl.decider (pure) ; ici, seulement les ecritures, dans un ordre qui supporte une coupure a n'importe quel endroit : les candidats
   portent un nom fixe (rien n'est depose deux fois), une ligne de journal n'est pas ecrite deux fois, le suivi est ecrit en dernier. */
function preparerPaliers(F,S,dire,X,PL){
  let K=Math.max(1,F.selection.cycle|0),config=configSelection(F);
  if(!S.existe)return {K:Math.min(K,PL.apres),enSecousse:false,config};       /* une selection toute neuve : jamais plus loin que son premier plateau possible */
  const G=S.generation,H=Pl.histoire(S);
  const d=Pl.decider(PL,U.lireJson(X.suivi,{}),{etat:F.selection.etat,generation:G,depuis:S.depuis,nSacres:S.nSacres,stagnation:S.stagnation,diversite:S.diversite,champion:S.champion,cycle:K},H);
  for(const t of d.dit)dire(t);
  const s=d.suivi,e=d.episode;
  if(e){
    const f=X.secousse;let reglage;
    if(F.genre==='expert'){const base=U.lireJson(config);if(!base)throw new Error('config de la selection illisible : '+config);
      reglage=Pl.reglageEpisode(F,base,e,PL,G);U.ecrireJson(f,Object.assign({},base,reglage));
      /* L'INJECTION : a la premiere generation d'un episode de cran 2 ou 3, des pilotes venus d'ailleurs entrent comme candidats */
      if(e.cran>=2&&G===e.debut){
        const C=Pl.fabriquer(F,S,base,e,PL,H,s.revenus||[]),vus=new Set((e.injectes||(e.injectes=[])).map(c=>c.id)),neufs=[];
        for(const c of C){const pose=deposer(S,c.nom,c.contenu);
          if(!vus.has(c.id)){vus.add(c.id);e.injectes.push({id:c.id,type:c.type,source:c.source||undefined});}
          if(pose)neufs.push(c);
          if(c.type==='revenant')s.revenus=(s.revenus||[]).concat(c.id);if(c.type==='migrant')s.revenus=(s.revenus||[]).concat('migrant:'+c.source);}
        s.revenus=Array.from(new Set(s.revenus||[]));
        if(neufs.length)dire('injection de diversite : '+neufs.length+' pilote(s) entrent comme candidats ('+neufs.map(c=>c.type+' '+c.id+(c.source?' (genome de '+c.source+')':'')).join(', ')+')');
      }
    }else{reglage=Pl.reglageEpisode(F,Cm.lireConfig(config||null),e,PL,G);U.ecrireJson(f,U.fusion(config?U.lireJson(config,{}):{format:'evolution-config-1'},reglage));}
    if(JSON.stringify(e.reglage)!==JSON.stringify(reglage)){e.reglage=reglage;
      dire('config de l\'episode (cran '+e.cran+', pas x'+U.fr(e.pas)+(reglage.renvois!=null?', REDEMARRAGE PARTIEL de cette generation':'')+') : '+JSON.stringify(reglage));}
    config=f;
  }
  const deja=(f,l)=>U.lireLignes(f).some(x=>x.debut===l.debut&&x.fin===l.fin&&x.finReelle===l.finReelle);
  for(const l of d.fermes)if(!deja(X.secousses,l))U.ajouterLigne(X.secousses,l);
  for(const l of d.bilans)if(!deja(X.bilans,l))U.ajouterLigne(X.bilans,l);
  U.ecrireJson(X.suivi,s);
  return {K:d.K,enSecousse:!!e,config,cran:e?e.cran:0,pas:e?e.pas:1};
}
function preparerCycle(F,S,dire){
  const X=Fx(F.nom),PL=F.plateau||null,G=S.existe?S.generation:0;
  {const R=Pl.reglages(PL);if(R&&R.strategie==='paliers')return preparerPaliers(F,S,dire,X,R);}
  let suivi=U.lireJson(X.suivi,{});
  /* (relecture, M1) le suivi vaut pour UN dossier d'etat : une autre selection, ou une generation revenue en arriere, et il repart de zero
     (sinon une secousse ouverte pour une autre selection resterait ouverte tres longtemps) */
  if(suivi.etat!==F.selection.etat||(suivi.secousse&&G<suivi.secousse.debut)||(suivi.derniere&&G<suivi.derniere.fin)){
    if(suivi.secousse||suivi.derniere)dire('le suivi des plateaux repart de zero (autre selection, ou generation revenue en arriere)');suivi={etat:F.selection.etat};}
  let K=Math.max(1,F.selection.cycle|0),enSecousse=false,config=configSelection(F);
  if(PL&&S.existe){
    if(suivi.secousse&&G>=suivi.secousse.fin){
      /* (M13) « un sacre pendant » se lit au compteur de sacres de la selection, pas a la date du champion (un champion dechu la change aussi) */
      const l=Object.assign({},suivi.secousse,{finReelle:G,diversiteApres:S.diversite,championApres:S.champion,sacrePendant:S.nSacres>suivi.secousse.sacresAvant,dateFin:new Date().toISOString()});
      U.ajouterLigne(X.secousses,l);suivi.derniere={fin:G};suivi.secousse=null;
      dire('secousse finie (generations '+l.debut+' a '+G+') : diversite '+U.fr(l.diversiteAvant)+' -> '+U.fr(l.diversiteApres)+' ; '+(l.sacrePendant?'un sacre pendant la secousse':'pas de sacre pendant la secousse'));
    }
    const repere=Math.max(S.depuis,suivi.derniere?suivi.derniere.fin:-1e9);
    if(!suivi.secousse&&G-repere>=PL.apres){
      suivi.secousse={debut:G,fin:G+PL.duree,date:new Date().toISOString(),stagnation:S.stagnation,diversiteAvant:S.diversite,championAvant:S.champion,sacresAvant:S.nSacres,reglage:PL.config};
      dire('PLATEAU : '+S.stagnation+' generations sans sacre (champion '+S.champion+' depuis la generation '+S.depuis+') -> secousse de '+PL.duree+' generation(s) : '+JSON.stringify(PL.config)+' ; diversite avant : '+U.fr(S.diversite));
      if(F.genre==='expert')suivi.secousse.revenants=revenants(F,S,PL.revenants|0,dire);
    }
    if(suivi.secousse){enSecousse=true;K=Math.max(1,Math.min(K,suivi.secousse.fin-G));
      const f=X.secousse;
      if(F.genre==='expert')U.ecrireJson(f,Object.assign({},U.lireJson(config),PL.config));
      else U.ecrireJson(f,U.fusion(config?U.lireJson(config,{}):{format:'evolution-config-1'},PL.config));
      config=f;}
    else K=Math.max(1,Math.min(K,PL.apres-(G-repere)));                    /* ne pas depasser le moment ou la secousse doit s'ouvrir */
    U.ecrireJson(X.suivi,suivi);
  }
  return {K,enSecousse,config};
}

/* ---------- 3. UN CYCLE DE LA SELECTION ---------- */
function lancerSelection(F,mode,X){
  const N=F.selection.travailleurs,etat=U.abs(F.selection.etat);let args;
  if(F.genre==='expert'){args=[path.join(EXPERT,'expert.js'),'lancer','--etat',etat,'--config',mode.config,'--generations',String(mode.K),'--avec-la-selection'];if(typeof N==='number')args.push('--n',String(N));}
  else{args=[path.join(EVO,'evoluer.js'),'--arret-apres',String(mode.K)];if(path.resolve(etat)!==path.join(EVO,'etat'))args.push('--etat',etat);if(mode.config)args.push('--config',mode.config);if(typeof N==='number')args.push('--travailleurs',String(N));}
  return new Promise(fin=>{
    const t0=Date.now();let err=null,sortie=null;try{fs.mkdirSync(D(F.nom),{recursive:true});err=fs.openSync(X.erreurs,'a');}catch(e){}
    /* LE JOURNAL DE LA SELECTION. expert.js ecrit lui-meme son sortie.log (sa console ne sert a rien). evoluer.js, lui, ecrit sur sa console :
       sous lancer.cmd « la console EST sortie.log ». L'usine fait donc comme lancer.cmd : console et erreurs ajoutees a <etat>/sortie.log. */
    if(F.genre!=='expert'){try{fs.mkdirSync(etat,{recursive:true});sortie=fs.openSync(path.join(etat,'sortie.log'),'a');}catch(e){}}
    const p=cp.spawn(process.execPath,args,{cwd:RACINE,stdio:['ignore',sortie==null?'ignore':sortie,sortie!=null?sortie:(err==null?'ignore':err)],windowsHide:true});
    if(sortie!=null){try{fs.closeSync(sortie);}catch(e){}}                      /* l'enfant garde sa propre poignee */
    phase(X,{phase:'selection',pidSelection:p.pid,generations:mode.K,secousse:mode.enSecousse});
    let rendu=false;const rendre=code=>{if(rendu)return;rendu=true;try{if(err!=null)fs.closeSync(err);}catch(e){}fin({code,duree_s:Math.round((Date.now()-t0)/1000)});};
    p.on('error',()=>rendre(-1));p.on('close',code=>rendre(code));
  });
}
function demanderArret(nom){
  const F=U.filiere(nom),X=Fx(nom),etat=U.abs(F.selection.etat);
  fs.mkdirSync(D(nom),{recursive:true});if(!fs.existsSync(X.arrete))fs.writeFileSync(X.arrete,new Date().toISOString()+'\n');
  if(fs.existsSync(etat)){
    try{fs.writeFileSync(path.join(etat,'ARRETE'),'');}catch(e){}                 /* l'ancien lancement automatique ne la relancera pas non plus */
    if(U.verrouVivant(path.join(etat,'verrou.json'))&&!fs.existsSync(path.join(etat,'STOP'))){try{fs.writeFileSync(path.join(etat,'STOP'),'');}catch(e){}}
  }
}
async function superviser(nom){
  U.filiere(nom);                                                               /* leve si la filiere n'existe pas */
  const X=Fx(nom),dire=U.journal(nom);
  if(drapeau('auto')&&fs.existsSync(X.arrete)){console.log('Arret voulu (usine arreter) : le lancement automatique ne relance rien. Pour reprendre : usine '+nom);process.exit(0);}
  if(!U.prendreVerrou(X.verrou,{filiere:nom})){console.log('La filiere « '+nom+' » tourne deja sur ce PC : rien n\'est lance. (usine tableau pour la suivre, usine arreter '+nom+' pour l\'arreter)');process.exit(2);}
  const stop=()=>fs.existsSync(X.arrete),ctx={dire,stop};
  let cycles=0,erreurs=0,code=0,attenteDite=false,fini=false,blocage=null;
  const sortir=c=>{phase(X,blocage?{phase:'bloquee',raison:blocage}:{phase:'arret',code:c,voulu:stop()});U.rendreVerrou(X.verrou);process.exit(c);};
  process.on('uncaughtException',e=>{dire('ERREUR de l\'usine : '+(e&&e.stack||e));sortir(1);});
  process.on('unhandledRejection',e=>{dire('ERREUR de l\'usine : '+(e&&e.stack||e));sortir(1);});
  try{
    /* (relecture, M1) les options ne sont retenues qu'UNE FOIS LE VERROU PRIS : tapees pendant que l'usine tourne, elles ne changent rien */
    const choix={};
    if(opt('etat'))choix.etat=U.rel(path.resolve(opt('etat')));
    if(opt('config'))choix.config=U.rel(path.resolve(opt('config')));
    if(opt('n'))choix.travailleurs=opt('n')==='auto'?'auto':Math.max(1,+opt('n')|0);
    if(opt('cycle'))choix.cycle=Math.max(1,+opt('cycle')|0);
    if(Object.keys(choix).length)U.retenir(nom,choix);                          /* ce PC s'en souvient : la prochaine fois, « usine <filiere> » suffit */
    if(drapeau('envoyer')||drapeau('sans-envoi'))U.retenirFiliere(nom,{envoyer:drapeau('envoyer')});
    try{fs.unlinkSync(X.arrete);}catch(e){}
    const MAXC=opt('cycles')?Math.max(1,+opt('cycles')|0):Infinity;
    /* (S6) --nouvelle-epoque ne vaut que pour le PREMIER lancement de la selection, pas pour les semaines qui suivent */
    let epoqueAcceptee=drapeau('nouvelle-epoque');
    process.on('SIGINT',()=>{try{demanderArret(nom);}catch(e){}});
    /* (M3) stop() est regarde toutes les 2 s ; la condition « tant » (qui interroge Windows) toutes les 30 s seulement */
    const attendre=async(ms,tant)=>{const fin=Date.now()+ms;let vu=Date.now();while(Date.now()<fin&&!stop()){if(tant&&Date.now()-vu>=30000){vu=Date.now();if(!tant())break;}await U.dormir(2000);}};
    const finJournal=S=>{try{return fs.readFileSync(path.join(S.etat,'sortie.log'),'utf8').trim().split('\n').pop().slice(0,220);}catch(e){return '?';}};
    {const F=U.filiere(nom);dire('===== usine '+nom+' : selection '+F.selection.etat+(F.selection.config?', config '+F.selection.config:'')+', '+F.selection.travailleurs+' a la fois, cycles de '+F.selection.cycle+' generation(s), '+process.version+' =====');}
    P.refaireIndex();
    while(!stop()&&cycles<MAXC&&!fini){
      /* (S4) rien ne doit tuer l'usine sans une ligne dans son journal : une erreur dans un tour (usine.json mal ecrit pendant une fusion,
         fichier tenu par l'antivirus, disque plein) est ecrite, comptee, et le tour est refait 5 minutes plus tard, 20 fois de suite au plus */
      try{
        const F=U.filiere(nom),S=lireSelection(F);
        const arretAncien=depuis=>{try{return fs.statSync(path.join(S.etat,'ARRETE')).mtimeMs>=depuis;}catch(e){return false;}};
        /* la selection tourne deja (ancien lanceur, ou orpheline d'une usine tuee) : on ne la double pas, on attend, et on examine quand meme */
        if(S.enMarche){
          if(!attenteDite){attenteDite=true;dire('la selection tourne deja hors de cette usine (pid '+S.pid+') : je ne la double pas. J\'examine ses champions (une course a la fois) et j\'attends qu\'elle s\'arrete pour la reprendre (sans secousse d\'ici la).');}
          phase(X,{phase:'attente',pidSelection:S.pid});
          const tAttente=Date.now();
          await examiner(F,ctx,false,{travailleurs:1});                          /* (M11) elle occupe deja le processeur */
          await attendre(10*60000,()=>!!U.verrouVivant(path.join(S.etat,'verrou.json')));
          /* elle vient de s'arreter par son ancien arreter.cmd (fichier ARRETE neuf) : c'est un arret voulu, l'usine ne la relance pas */
          if(!stop()&&!U.verrouVivant(path.join(S.etat,'verrou.json'))&&arretAncien(tAttente-600000)){dire('la selection a ete arretee par son ancien arreter.cmd : l\'usine s\'arrete aussi (usine '+nom+' pour reprendre)');demanderArret(nom);}
          continue;
        }
        attenteDite=false;
        if(F.genre==='expert'&&S.existe&&!epoqueAcceptee){
          const cfg=U.lireJson(configSelection(F)),e=cfg?epoqueExpert(cfg):null,sj=U.shaJeu(),js=S.pop.jeu_sha;
          if(!cfg||e!==String(S.epoque).split('-j')[0]||(js&&sj&&js!==sj)){
            dire('⚠ BLOQUEE : le jeu, un fichier du bot, l\'epreuve, la config ou Node ('+process.version+') a change depuis l\'epoque '+S.epoque+' de cette selection. La relancer ouvrirait une epoque neuve : toutes ses epreuves seraient a rejouer. '+
              'Si c\'est voulu : usine '+nom+' --nouvelle-epoque. Sinon, remettre les fichiers ou le Node d\'avant.');
            blocage='nouvelle epoque a confirmer (usine '+nom+' --nouvelle-epoque)';code=2;fini=true;continue;}
        }
        await examiner(F,ctx);if(stop())continue;
        if(S.existe)semer(F,S,dire);
        const mode=preparerCycle(F,S,dire),G0=S.existe?S.generation:0;
        dire('cycle : '+mode.K+' generation(s) a partir de la generation '+G0+(mode.enSecousse?(mode.cran?' — EPISODE DE PLATEAU, cran '+mode.cran+', pas x'+U.fr(mode.pas):' — EN SECOUSSE'):'')+(S.existe?' ; champion '+S.champion+', '+S.stagnation+' generation(s) sans sacre, diversite '+U.fr(S.diversite):' ; premiere generation'));
        const t0cycle=Date.now(),r=await lancerSelection(F,mode,X),S2=lireSelection(F);
        epoqueAcceptee=false;
        U.ajouterLigne(X.cycles,{date:new Date().toISOString(),de:G0,a:S2.existe?S2.generation:null,code:r.code,duree_s:r.duree_s,secousse:mode.enSecousse,champion:S2.champion||null,depuis:S2.existe?S2.depuis:null,
          stagnation:S2.existe?S2.stagnation:null,diversite:S2.existe?S2.diversite:null});
        /* (M4) l'ancien arreter.cmd utilise pendant le cycle (son fichier ARRETE est neuf) : un arret voulu, que la generation ait avance ou non */
        if(r.code===0&&!stop()&&arretAncien(t0cycle)){dire('la selection a ete arretee par son ancien arreter.cmd : l\'usine s\'arrete aussi (usine '+nom+' pour reprendre)');demanderArret(nom);continue;}
        if(r.code===0&&(!S2.existe||S2.generation>G0||stop())){erreurs=0;cycles++;continue;}
        if(r.code===3){dire('la selection demande une relance : le jeu ou un fichier du bot a change en route');continue;}   /* le tour suivant passe par la garde d'epoque */
        if(r.code===2&&lireSelection(F).enMarche)continue;                       /* quelqu'un l'a lancee entre-temps : on passe en attente */
        erreurs++;
        if(erreurs>=20){dire('⚠ 20 essais rates de suite : j\'abandonne. Lire la fin de '+U.rel(path.join(S.etat,'sortie.log'))+' et '+U.rel(X.erreurs));code=1;fini=true;continue;}
        /* (S3) le code 2 est souvent passager (boucle.js tourne, une inscription du labo, un verrou en veille) : c'est une erreur ordinaire */
        if(r.code===0){dire('⚠ la selection a rendu la main sans avancer d\'une generation (essai '+erreurs+' sur 20) : je relance dans 1 minute');await attendre(60000);}
        else{dire('⚠ '+(r.code===2?'la selection refuse de partir pour l\'instant (code 2)':'la selection s\'est arretee sur une erreur (code '+r.code+')')+', essai '+erreurs+' sur 20 : je relance dans 5 minutes. Sa derniere ligne : « '+finJournal(S)+' »');await attendre(5*60000);}
      }catch(e){
        erreurs++;dire('ERREUR dans un tour de l\'usine (essai '+erreurs+' sur 20) : '+(e&&e.stack||e));
        if(erreurs>=20){code=1;fini=true;}else await attendre(5*60000);
      }
    }
    if(!stop()&&code===0)await examiner(U.filiere(nom),ctx);                    /* le champion du dernier cycle, quand on s'arrete sur --cycles */
    dire(stop()?'arrete proprement : rien n\'est perdu, « usine '+nom+' » reprendra ou on en etait':code?'arrete sur un probleme (code '+code+')'+(blocage?' : '+blocage:''):'fini : '+cycles+' cycle(s) demande(s)');
    sortir(code);
  }catch(e){dire('ERREUR de l\'usine : '+(e&&e.stack||e));sortir(1);}
}

/* ---------- ARRETER ---------- */
async function arreter(noms){
  const enVie=n=>{const F=U.filiere(n);return !!(U.verrouVivant(Fx(n).verrou)||U.verrouVivant(path.join(U.abs(F.selection.etat),'verrou.json')));};
  for(const n of noms)demanderArret(n);
  if(!noms.some(enVie)){console.log('Rien ne tournait ('+noms.join(', ')+'). L\'arret est note : le lancement automatique ne relancera rien.');return;}
  console.log('Arret demande ('+noms.join(', ')+'). Les courses en cours finissent ou sont abandonnees ; rien n\'est perdu. Tu peux fermer cette fenetre : l\'arret se fera quand meme.');
  if(drapeau('sans-attendre'))return;
  const fin=Date.now()+45*60000;
  while(Date.now()<fin&&noms.some(enVie)){await U.dormir(3000);for(const n of noms)if(enVie(n))demanderArret(n);}
  for(const n of noms)console.log('  '+n+' : '+(enVie(n)?'tourne encore (une course longue ?) : relancer « usine arreter » plus tard':'arrete'));
}

/* ---------- LE TABLEAU ---------- */
function tableau(){
  const L=[],R=U.reglages();
  L.push('L\'USINE — lu le '+U.heure()+' — Node '+process.version+', jeu '+U.shaJeu());
  L.push('');L.push('LE PAQUET ('+U.rel(P.PAQUET)+') : ce que le jeu lit');
  const lireSur=n=>{try{return P.lire(n);}catch(e){return null;}};
  for(const n of P.niveaux()){let f=null;try{f=P.lire(n);}catch(e){L.push('  ⚠ '+e.message);continue;}if(!f)continue;const m=f.mesures[0];
    L.push('  '+n.padEnd(12)+' '+String(f.id).padEnd(13)+' palier '+String(f.palierVise).padStart(2)+'  main '+f.main.type.padEnd(7)+' pose le '+jour(f.date)+'  '+U.fr(m.valeur)+' '+m.unite+' ('+String(m.quoi).slice(0,70)+')');}
  const V=P.verifier();L.push('  controle : '+(V.ok?'tout est bon':'⚠ des problemes -> usine verifier'));
  const H=P.historique(),promos=H.filter(h=>h.quoi==='promotion'),refus=H.filter(h=>h.quoi==='refus');
  L.push('  historique : '+H.length+' ligne(s), '+promos.length+' promotion(s), '+refus.length+' refus'+(H.length?' ; derniere : '+jour(H[H.length-1].date)+' '+H[H.length-1].quoi+' '+H[H.length-1].id+' ('+H[H.length-1].niveau+')':''));
  const c=B.contratConnu('allege');
  L.push('LE CONTRAT (ml/bot/verifier.js) : '+(c?(c.ok?'':'⚠ ')+B.texteContrat(c)+' — joue le '+jour(c.date)+' en '+Math.round(c.duree_s/60)+' min sur cette version':'pas encore joue sur cette version du jeu et du bot (il le sera avant la premiere promotion)'));
  for(const nom of Object.keys(R.filieres)){
    const F=Object.assign({nom},R.filieres[nom]),X=Fx(nom),S=lireSelection(F),v=U.verrouVivant(X.verrou),ph=U.lireJson(X.phase,{}),suivi=U.lireJson(X.suivi,{});
    let etat;
    if(v)etat='EN MARCHE (usine pid '+v.pid+', lancee le '+jour(v.date)+') — '+({selection:'la selection joue'+(ph.secousse?' (EPISODE DE PLATEAU)':''),duel:'duel au banc : '+ph.pretendant+' contre '+ph.titulaire,contrat:'controle du contrat (verifier.js)',attente:'attend la selection lancee hors de l\'usine'}[ph.phase]||ph.phase||'?');
    else if(S.enMarche)etat='la selection tourne HORS de l\'usine (pid '+S.pid+', ancien lanceur) : ni promotion ni secousse tant que « usine '+nom+' » n\'est pas lancee';
    else if(ph.phase==='bloquee')etat='⚠ BLOQUEE : '+ph.raison;
    else if(fs.existsSync(X.arrete))etat='A L\'ARRET (voulu). Pour reprendre : usine '+nom;
    else if(ph.phase&&ph.phase!=='arret')etat='⚠ ARRETEE SANS PREVENIR (coupure, fenetre fermee). Pour reprendre : usine '+nom;
    else etat=ph.phase==='arret'&&ph.code?'⚠ ARRETEE SUR UN PROBLEME (code '+ph.code+') : lire '+U.rel(path.join(D(nom),'usine.log')):'pas lancee';
    L.push('');L.push('FILIERE '+nom.toUpperCase()+' (niveau « '+F.niveau+' ») : '+etat);
    L.push('  selection : '+F.selection.etat+(F.selection.config?', config '+F.selection.config:'')+', '+F.selection.travailleurs+' a la fois, cycles de '+F.selection.cycle+' generation(s)');
    if(!S.existe){L.push('  jamais lancee ici (aucun etat lisible)');continue;}
    L.push('  generation '+S.generation+' ; champion '+S.champion+' depuis la generation '+S.depuis+' ('+S.stagnation+' sans sacre) ; '+S.pop.vivants.length+' pilotes, diversite '+U.fr(S.diversite));
    const PL=Pl.reglages(F.plateau),sec=U.lireLignes(X.secousses);
    if(PL&&PL.strategie==='paliers'){
      const cran=suivi.cran|0,prochain=(cran===0?S.depuis+PL.apres:Math.max(S.depuis,suivi.derniere?suivi.derniere.fin:-1e9)+PL.repos),e=suivi.secousse;
      L.push('  plateau : strategie en trois crans (mutation adaptative, injection de diversite, redemarrage partiel) — cran '+cran+', pas x'+U.fr(suivi.pas||1)+' ; '+
        (e?'EPISODE EN COURS, generations '+e.debut+' a '+e.fin+' (cran '+e.cran+' : '+Pl.NOMS_CRANS[e.cran]+' ; diversite avant : '+U.fr(e.diversiteAvant)+(e.injectes&&e.injectes.length?' ; '+e.injectes.length+' pilote(s) injecte(s)':'')+')'
          :prochain<=S.generation?'LE PLATEAU EST ATTEINT : un episode de cran '+Math.min(3,cran+1)+' s\'ouvrira au prochain cycle de l\'usine sur cette selection'
          :'prochain episode a la generation '+prochain+' s\'il n\'y a pas de sacre d\'ici la')+' ; '+sec.length+' episode(s) fini(s)');
      for(const s of sec.slice(-3))L.push('    generations '+s.debut+' a '+s.finReelle+(s.cran?' (cran '+s.cran+', pas x'+U.fr(s.pas)+')':'')+' : diversite '+U.fr(s.diversiteAvant)+' -> '+U.fr(s.diversiteApres)+' ; '+(s.sacrePendant?'un sacre pendant':'pas de sacre pendant')+(S.depuis>=s.debut?' ; champion actuel sacre depuis (generation '+S.depuis+')':''));
      for(const b of U.lireLignes(X.bilans).slice(-2))L.push('    bilan des generations '+b.debut+' a '+b.fin+' : '+b.nouveauNes.passes+' nouveau-ne(s) sur '+b.nouveauNes.nes+' ont passe leur premier renvoi (d\'habitude '+b.reference.passes+' sur '+b.reference.nes+') ; '+
        b.injectes.filter(c=>c.enVie).length+' injecte(s) sur '+b.injectes.length+' encore la'+(b.sacreDepuis?' ; un sacre depuis':''));
    }else if(PL){const repere=Math.max(S.depuis,suivi.derniere?suivi.derniere.fin:-1e9);
      L.push('  plateau : '+(suivi.secousse?'SECOUSSE EN COURS, generations '+suivi.secousse.debut+' a '+suivi.secousse.fin+' (diversite avant : '+U.fr(suivi.secousse.diversiteAvant)+')':'prochaine secousse a la generation '+(repere+PL.apres)+' s\'il n\'y a pas de sacre d\'ici la')+' ; '+sec.length+' secousse(s) finie(s)');
      for(const s of sec.slice(-3))L.push('    generations '+s.debut+' a '+s.finReelle+' : diversite '+U.fr(s.diversiteAvant)+' -> '+U.fr(s.diversiteApres)+' ; '+(s.sacrePendant?'un sacre pendant':'pas de sacre pendant')+(S.depuis>=s.debut?' ; champion actuel sacre depuis (generation '+S.depuis+')':''));}
    const duels=U.lireLignes(X.duels),d=duels[duels.length-1],fiche=lireSur(F.niveau);
    L.push('  examens : '+duels.length+(d?' ; dernier le '+jour(d.date)+' : '+d.candidatId+' contre '+(d.titulaireId||'personne')+' -> '+d.decision.toUpperCase()+(d.p!=null?' (p '+U.fr(d.p)+(d.rapport!=null?', rapport '+U.fr(d.rapport):'')+(d.gain!=null?', ecart '+U.fr(d.gain)+' palier':'')+', '+d.graines+' graines)':''):''));
    if(S.candidat&&fiche&&S.candidat.sha!==fiche.pilote.sha&&!duels.some(l=>l.candidat===S.candidat.sha&&l.titulaire===fiche.pilote.sha&&/promu|refuse/.test(l.decision)))L.push('  a examiner : le champion '+S.candidat.id+' de la selection n\'a pas encore affronte le titulaire '+fiche.id);
    try{const t=fs.readFileSync(path.join(S.etat,'resume.txt'),'utf8').split('\n').filter(s=>/^(LE CHAMPION|  le champion|LES DERNIERES|EPREUVES|Debit|Champion|Meneur|Coffre|Validation|Alertes)/.test(s)).slice(0,7);
      if(t.length){L.push('  le resume de la selection ('+U.rel(path.join(S.etat,'resume.txt'))+') :');for(const s of t)L.push('    '+s.trim().slice(0,230));}}catch(e){}
  }
  const t=L.join('\n')+'\n';try{U.ecrireTexte(path.join(ETAT,'tableau.txt'),t);}catch(e){}
  process.stdout.write(t);
}

/* ---------- LE LANCEMENT AUTOMATIQUE (Windows) : a l'ouverture de session, et un filet toutes les heures ----------
   Les memes taches que celles de la selection des bots (ml/evolution/node-fixe.js, tacheXml) : sans limite de duree (une tache posee par
   « schtasks /sc » est tuee par Windows au bout de 72 heures), sans fenetre (cache.vbs), une seule a la fois. « --auto » ne relance rien apres
   un « usine arreter », et le verrou de la filiere rend le filet de chaque heure sans effet tant qu'elle tourne. */
function tache(nom){
  U.filiere(nom);if(process.platform!=='win32'){console.log('Windows seulement.');process.exit(2);}
  const noms=['CashCarUsine-'+nom,'CashCarUsine-'+nom+'-relance'],sch=a=>cp.execFileSync('schtasks',a,{encoding:'utf8',windowsHide:true});
  if(drapeau('retirer')){for(const n of noms){try{sch(['/delete','/tn',n,'/f']);console.log('retiree : '+n);}catch(e){console.log('pas trouvee : '+n);}}return;}
  const {tacheXml}=require(path.join(EVO,'node-fixe')),util=(process.env.USERDOMAIN?process.env.USERDOMAIN+'\\':'')+(process.env.USERNAME||'');
  const wscript=path.join(process.env.SystemRoot||'C:\\Windows','System32','wscript.exe'),d=path.join(ETAT,'taches');fs.mkdirSync(d,{recursive:true});
  const args='"'+path.join(EVO,'cache.vbs')+'" "'+path.join(RACINE,'ml','usine.cmd')+'" '+nom+' --auto';
  noms.forEach((n,i)=>{
    const xml=tacheXml({nom:n,logon:i===0,utilisateur:util,debut:new Date().toISOString().slice(0,10)+'T00:07:00',description:'CASH CAR : la filiere '+nom+' de l\'usine a simulations ('+(i?'filet de chaque heure':'ouverture de session')+')',
      commande:wscript,arguments:args,dossier:RACINE}),fx=path.join(d,n+'.xml');
    fs.writeFileSync(fx,Buffer.concat([Buffer.from([0xFF,0xFE]),Buffer.from(xml,'utf16le')]));
    sch(['/create','/tn',n,'/xml',fx,'/f']);console.log('posee : '+n);});
  console.log('La filiere '+nom+' repartira seule apres un redemarrage du PC (sauf apres un « usine arreter »). Pour l\'enlever : usine tache '+nom+' --retirer');
}

/* ---------- ENVOYER LE PAQUET : un commit de ml/paquet/ seul, pousse sur la branche de ce dossier (jamais main) ---------- */
function envoyer(dire){
  /* (relecture, S7) jamais d'attente sans fin : 2 minutes au plus par commande git, et git ne demande jamais un mot de passe dans une fenetre
     cachee (GIT_TERMINAL_PROMPT=0). Un envoi rate ne perd rien : le paquet reste sur ce PC et l'envoi sera retente a la promotion suivante. */
  const git=a=>cp.execFileSync('git',a,{cwd:RACINE,encoding:'utf8',windowsHide:true,timeout:120000,stdio:['ignore','pipe','pipe'],env:Object.assign({},process.env,{GIT_TERMINAL_PROMPT:'0'})}).trim();
  try{
    const branche=git(['rev-parse','--abbrev-ref','HEAD']);
    if(/^(main|master|HEAD)$/.test(branche)){dire('envoi refuse : ce dossier est sur « '+branche+' » ; le paquet ne se pousse que depuis une branche de travail');return false;}
    git(['add','--','ml/paquet']);
    let rien=false;try{git(['diff','--cached','--quiet','--','ml/paquet']);rien=true;}catch(e){}
    if(!rien){const H=P.historique(),h=H[H.length-1]||{};
      git(['commit','-q','-m','ML paquet : '+(h.quoi||'mise a jour')+' '+(h.id||'')+' ('+(h.niveau||'?')+')'+(h.ancien?' a la place de '+h.ancien:''),'--','ml/paquet']);}
    git(['push','-q','origin','HEAD:'+branche]);
    dire(rien?'paquet deja a jour dans git ; branche '+branche+' poussee':'paquet envoye : commit sur '+branche+', pousse sur origin');return true;
  }catch(e){const t=String(e&&(e.stderr||e.message)||e).trim();
    dire('⚠ envoi du paquet rate (il reste sur ce PC, rien n\'est perdu) : '+t.split('\n').pop().slice(0,200)+
      (/rejected|non-fast-forward|fetch first/.test(t)?' — un autre PC a pousse sur cette branche : faire « git pull » a la main dans ce dossier, puis « usine envoyer »':/ETIMEDOUT|timed out/i.test(t)?' — git n\'a pas repondu en 2 minutes (reseau, ou connexion a GitHub a refaire a la main)':''));
    return false;}
}

const AIDE=['L\'USINE A SIMULATIONS (mode d\'emploi : ml/LANCER-ML.md)','',
  '  usine expert              lance ou reprend l\'entrainement de l\'expert',
  '  usine public              lance ou reprend l\'entrainement des bots tout public',
  '  usine tableau             ou tout en est',
  '  usine arreter [filiere]   arrete proprement (tout, ou une seule filiere)',
  '  usine promouvoir <filiere> [--force]   examine tout de suite le champion contre le paquet (--candidat fichier.json : un pilote presente a la main)',
  '  usine plateau <filiere>   le diagnostic chiffre d\'une selection qui stagne, et ce que la strategie anti-plateau ferait maintenant',
  '  usine mesurer <filiere>   fait jouer au titulaire du paquet le premier lot du coffre et ajoute le chiffre a sa fiche',
  '  usine verifier [--contrat] [--reparer] controle ml/paquet/ (--contrat : joue aussi ml/bot/verifier.js, une dizaine de minutes)',
  '  usine tache <filiere> [--retirer]      le lancement automatique au demarrage de Windows',
  '  usine envoyer             range ml/paquet/ dans git et le pousse sur la branche de ce dossier (jamais main)','',
  'Options de « expert » et « public » (retenues par ce PC pour les fois suivantes) :',
  '  --n N        combien de courses a la fois        --cycle K    generations par cycle',
  '  --etat D     le dossier d\'etat de la selection   --config F   sa config',
  '  --envoyer    apres chaque promotion, envoyer le paquet tout seul (--sans-envoi pour arreter de le faire)',
  'Et, pour une fois : --auto (ne lance rien apres un « usine arreter »), --cycles M (s\'arrete apres M cycles), --nouvelle-epoque, --n-banc N.'].join('\n');
(async()=>{
  if(CMD==='tableau')return tableau();
  if(CMD==='arreter'){const n=ARGV[1]&&!/^--/.test(ARGV[1])?[ARGV[1]]:NOMS();n.forEach(U.filiere);return arreter(n);}
  if(CMD==='promouvoir'){const nom=ARGV[1];if(!nom||/^--/.test(nom)){console.log('usine promouvoir <'+NOMS().join('|')+'>');process.exit(2);}
    const F=U.filiere(nom),X=Fx(nom),S=lireSelection(F);let fiche=null;try{fiche=P.lire(F.niveau);}catch(e){console.log('⚠ '+e.message);process.exit(1);}
    const presente=opt('candidat')?candidatPresente(F,opt('candidat')):null,aExaminer=presente||S.candidat;
    if(!presente&&(!S.existe||!S.candidat)){console.log('La selection « '+nom+' » n\'a pas de champion sacre a examiner'+(S.erreurCandidat?' ('+S.erreurCandidat+')':'')+'. (Pour presenter un pilote a la main : --candidat fichier.json)');return;}
    if(fiche&&fiche.pilote.sha===aExaminer.sha){console.log((presente?'Ce pilote':'Le champion de la selection')+' ('+aExaminer.id+') est deja le titulaire du paquet.');return;}
    process.on('SIGINT',()=>{try{fs.writeFileSync(path.join(D(nom),'ARRET-EXAMEN'),'');}catch(e){}});try{fs.unlinkSync(path.join(D(nom),'ARRET-EXAMEN'));}catch(e){}
    const r=await examiner(F,{dire:U.journal(nom),stop:()=>fs.existsSync(path.join(D(nom),'ARRET-EXAMEN'))},drapeau('force'),presente?{candidat:presente}:undefined);
    if(!r)console.log('Rien a faire : ce duel a deja ete juge (--force pour le rejouer ; les courses gardees ne sont pas rejouees), ou un autre examen est en cours.');
    try{fs.unlinkSync(path.join(D(nom),'ARRET-EXAMEN'));}catch(e){}
    if(!U.verrouVivant(X.verrou))phase(X,{phase:'arret',code:0,voulu:fs.existsSync(X.arrete)});   /* (M12) hors d'une usine en marche, le tableau ne doit pas rester sur « duel » */
    process.exit(r&&/panne|erreur|contrat/.test(r.decision)?1:0);}
  if(CMD==='verifier'){
    if(drapeau('reparer'))P.refaireIndex();
    const V=P.verifier();console.log('LE PAQUET ('+U.rel(P.PAQUET)+') :\n'+V.lignes.join('\n')+'\n'+(V.ok?'tout est bon':'⚠ DES PROBLEMES'));let ok=V.ok;
    /* (12/12) l'echelle des niveaux (ml/paquet/echelle), quand elle existe : ses pilotes, ses mesures, choisir.js */
    if(fs.existsSync(path.join(P.PAQUET,'echelle','echelle.json'))){const E=require('./echelle').verifier();console.log('L\'ECHELLE DES NIVEAUX ('+U.rel(path.join(P.PAQUET,'echelle'))+') :\n'+E.lignes.join('\n')+'\n'+(E.ok?'tout est bon':'⚠ DES PROBLEMES'));ok=ok&&E.ok;}
    if(drapeau('contrat')){const c=await B.contrat({regime:opt('regime','allege'),refaire:drapeau('force'),travailleurs:2},{dire:t=>console.log(t),stop:()=>false});
      if(c)console.log('LE CONTRAT : '+(c.ok?'':'⚠ ')+B.texteContrat(c)+' (joue le '+jour(c.date)+', '+Math.round(c.duree_s/60)+' min)');ok=ok&&!!(c&&c.ok);}
    process.exit(ok?0:1);}
  if(CMD==='mesurer'){const nom=ARGV[1];if(!nom||/^--/.test(nom)){console.log('usine mesurer <'+NOMS().join('|')+'>');process.exit(2);}
    const f=path.join(D(nom),'ARRET-EXAMEN');process.on('SIGINT',()=>{try{fs.writeFileSync(f,'');}catch(e){}});try{fs.unlinkSync(f);}catch(e){}
    const m=await mesurer(U.filiere(nom),{dire:U.journal(nom),stop:()=>fs.existsSync(f)});try{fs.unlinkSync(f);}catch(e){}process.exit(m?0:1);}
  if(CMD==='envoyer'){process.exit(envoyer(x=>console.log(x))?0:1);}
  /* (12/12) usine echelle [tableau|verifier|mesurer ...] : l'echelle des niveaux de bots (ml/usine/echelle.js) */
  if(CMD==='echelle'){const r=require('child_process').spawnSync(process.execPath,[path.join(__dirname,'echelle.js')].concat(ARGV.slice(1)),{stdio:'inherit'});process.exit(r.status==null?1:r.status);}
  if(CMD==='plateau'){const nom=ARGV[1];if(!nom||/^--/.test(nom)){console.log('usine plateau <'+NOMS().join('|')+'>');process.exit(2);}
    const F=U.filiere(nom),t=Pl.diagnostic(F,lireSelection(F),Pl.reglages(F.plateau),U.lireJson(Fx(nom).suivi,{})).join('\n')+'\n';
    try{U.ecrireTexte(path.join(D(nom),'plateau.txt'),t);}catch(e){}
    process.stdout.write(t);return;}
  if(CMD==='tache'){if(!ARGV[1]||/^--/.test(ARGV[1])){console.log('usine tache <'+NOMS().join('|')+'> [--retirer]');process.exit(2);}return tache(ARGV[1]);}
  if(CMD!=='aide'&&NOMS().indexOf(CMD)>=0)return superviser(CMD);
  console.log(AIDE+(CMD==='aide'?'':'\n\ncommande inconnue « '+CMD+' »'));process.exit(CMD==='aide'?0:2);
})().catch(e=>{console.error('ERREUR : '+(e&&e.stack||e));process.exit(1);});
