#!/usr/bin/env node
/* ===== L'EPREUVE AVEC TRACE (1/12/2026, etude trajectoire-dans-le-s) : la copie de ml/ecurie/expert/epreuve-carte.js + --trace <fichier> : chaque decision
   (la vue utile et l'ordre rendu) et chaque image (s, lat, cap, volant du jeu, vitesse, mode, touches) entre l'entree sur la map tenue et --traceS metres
   (3500 par defaut) sont ecrites dans ce fichier. La couche ne fait que lire. Ce fichier n'entre dans aucune epoque. Le reste suit.
   ===== L'EPREUVE DE L'EXPERT, UNE MAP TENUE (1/12/2026) : epreuve.js de ce dossier + l'option --carte <grotte|canyon|...>, qui tient la map a chaque
   portail par le crochet du jeu dbgBancCarte (la fonction tenirLaCarte de ml/evolution/enfant.js, comme etude/entree-de-la-grotte/epreuve-grotte.js).
   Une route d'une autre map apres l'entree rend l'epreuve non valide. C'est l'epreuve de la pepiniere de la mine (config-mine.json). Le reste suit.
   ===== L'EPREUVE DE L'EXPERT (30/11/2026) : la COPIE FIGEE de ml/ecurie/etude/niveaux-par-palier/epreuve.js, pour la selection de l'expert =====
   Trois differences avec l'original, et rien d'autre : le chemin de la racine (ce dossier est un cran plus haut), l'option --apres (les secondes
   comptees au plus apres l'horloge, 300 dans l'original), et --pilote est OBLIGATOIRE. Ce fichier entre dans l'epoque de la selection de l'expert
   (ml/ecurie/expert/expert.js) : le changer remet ses notes a zero. Le texte d'origine suit.
   ===== L'EPREUVE A PALIER IMPOSE, CORRIGEE (28/11/2026, etude « niveaux-par-palier ») =====
   Reprise de ml/ecurie/etude/experts-palier-30/epreuve.js (copiee, l'ancienne n'est pas touchee), avec deux corrections :
     1. L'HORLOGE NE PART QU'UNE FOIS LE PALIER INSTALLE : le premier instant ou, sur une route batie pour le palier N (la route d'apres le portail,
        ou une suivante), la caisse est AU SOL, au palier N, et roule a au moins 85 % de vPalier(N-1) : la vitesse de croisiere du palier selon le
        jeu lui-meme (code/gameplay/camera.js:296, lue dans le jeu). La vitesse comparee est celle du moteur, |vA| x SPD (sans le x2 passager du
        pouvoir de vitesse, vitMult). Avant l'horloge, c'est la MONTEE en vitesse : une mort la est comptee a part (phase « montee »), avec son delai.
     2. LE PALIER EST TENU : apres l'imposition, a chaque image, les pieces de la course sont ramenees au seuil du palier N (coinsGot) et, si le
        palier a monte pendant l'image, il est repose a N par le meme crochet du jeu (dbgTremble). Un niveau « au palier N » se mesure au palier N,
        pas a N qui monte tout seul (l'ancienne epreuve laissait monter : un palier 7 impose finissait jusqu'a 14). Chaque remise est comptee.
   La recette de la course est celle de ml/evolution/enfant.js (ouvrir en allege, charger, envelopper, optionsCourse, piloter.course, resultatCompact) :
   ce fichier REQUIERT ml/evolution et ml/bot, il n'y ecrit rien.
   CE QUE L'INSTRUMENT ECRIT DANS LE JEU (par J.ev ; le jeu n'est pas modifie) :
     · une demi-seconde avant le premier portail (ou a l'image qui suit son franchissement en vol) : window.dbgTremble({tier:N-1}) (engTier, coinsGot) ;
     · ensuite, a chaque image : coinsGot ramene au seuil du palier N s'il l'a depasse ; dbgTremble({tier:N-1}) si engTier n'est plus N-1 ;
     · rien d'autre. La route d'apres le portail est batie par le jeu avec le palier pose (preuve lue : DUREE_NOTE[zone].eng, et la courbure).
   LA SECONDE CHANCE EST REFUSEE : chance.prend=0 sur le profil de la main (objet de CE processus) ; le texte du pilote n'est pas touche.
   LE NATUREL (--palier naturel --cible C) : rien n'est ecrit dans le jeu, la seconde chance est refusee ; l'horloge part a la premiere image ou la
   caisse atteint d'elle-meme le palier C (engTier >= C-1). On lit aussi le premier instant « installe » (au sol, >= 85 % de vPalier du palier courant).
   usage (depuis la racine du depot) :
     node ml/ecurie/etude/niveaux-par-palier/epreuve.js --graine 7000000 --palier 12 [--tmax 480] [--sortie f.json]
     node ml/ecurie/etude/niveaux-par-palier/epreuve.js --graine 4000074 --palier naturel --cible 10 [--tmax 900] [--sortie f.json]
   stdout : une ligne JSON ; stderr : le bavardage du jeu. UNE course a la fois. */
'use strict';
const fs=require('fs'),path=require('path');
const RACINE=path.resolve(__dirname,'..','..','..','..');
const EVO=path.join(RACINE,'ml','evolution');
const ecrire=process.stdout.write.bind(process.stdout);
const versErr=function(){process.stderr.write(Array.prototype.map.call(arguments,String).join(' ')+'\n');};
console.log=versErr;console.info=versErr;console.warn=versErr;
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:d;};
const GRAINE=+opt('graine',NaN),PAL=opt('palier','naturel'),SORTIE=opt('sortie',null);
const NATUREL=PAL==='naturel',N=NATUREL?null:(+PAL|0),CIBLE=NATUREL?(+opt('cible',10)|0):null;
const TMAX=+opt('tmax',NATUREL?900:480),APRES=+opt('apres',300),SEUIL=.85; /* APRES : s comptees au plus apres l'horloge ; SEUIL : part de vPalier qui « installe » */
const graineNeuve=g=>g>=7000000&&(g-7000000)%43===0;
if(!(GRAINE>0)||(!NATUREL&&!(N>=1&&N<=30))||(!NATUREL&&!graineNeuve(GRAINE))||(NATUREL&&!(CIBLE>=2&&CIBLE<=30))||!(TMAX>0)){
  versErr('usage : node epreuve.js --graine <7000000+43i> --palier 1..30 | --graine <g> --palier naturel --cible C ; [--tmax s] [--sortie f]');process.exit(1);}
const Gn=require(path.join(EVO,'genome'));
/* LE PILOTE : c0025 tel que le banc des genes le joue (ml/evolution/banc/etat/pilotes/6d76492dc893.js), lu, jamais ecrit. */
/* (28/11 au soir, session principale) --pilote <fichier depuis la racine> : un autre pilote (la main « machine » de l'essai du handicap) ; sans l'option, rien ne change. */
if(!opt('pilote',null)||!(APRES>0)){versErr('epreuve de l expert : --pilote <fichier> obligatoire, --apres > 0');process.exit(1);}
const FICHIER=path.resolve(RACINE,opt('pilote'));
const texte=fs.readFileSync(FICHIER,'utf8');
const {envelopper,resultatCompact,optionsCourse}=require(path.join(EVO,'enfant'));
const {ouvrir,charger,course}=require(path.join(RACINE,'ml','bot','piloter'));
/* (1/12, troisieme pari) --robot D,A : LA MAIN DE ROBOT. Les limites d'une main (ml/bot/doigts.js, HUMAIN : une decision toutes les 6 images, une touche
   tenue ou relachee 4 images au moins) sont lues a chaque image par piloter.js et doigts.js dans l'objet HUMAIN qu'ils partagent : on le change ICI,
   dans ce processus seulement. Aucun fichier de ml/bot n'est touche ; sans l'option, rien ne change. */
const ROBOT=opt('robot',null);
if(ROBOT){const H9=require(path.join(RACINE,'ml','bot','doigts')).HUMAIN,q9=ROBOT.split(',').map(Number);
  if(!(q9[0]>=1&&q9[0]<=6&&q9[1]>=1&&q9[1]<=4)){versErr('--robot D,A : D de 1 a 6, A de 1 a 4');process.exit(1);}
  H9.decision=q9[0]|0;H9.appui=q9[1]|0;H9.repos=q9[1]|0;}

/* ----- la sonde, evaluee DANS la fonction du jeu (elle voit ses variables) ; seules poser et tenir ecrivent ----- */
const SONDE=`window.__NP=(function(){
  const r1=function(x){return Math.round(x*10)/10;},r3=function(x){return Math.round(x*1000)/1000;};
  const q=function(a,p){return a.length?a[Math.min(a.length-1,Math.floor(p*a.length))]:0;};
  return {
    /* a chaque image : [zones, attente du portail, s avant le portail (au sol, sinon -1), mode (0 sol, 1 vol, 2 mort), engTier, vitesse du moteur |vA| x SPD] */
    pres:function(){const v=Math.max(20,Math.abs(vA)*SPD*vitMult());return [runStats.zones|0,PORTV.att?1:0,mode==='drive'?(L-24-s)/v:-1,mode==='drive'?0:mode==='fall'?1:2,engTier|0,Math.abs(vA)*SPD];},
    lire:function(){const z=runStats.zones|0,no=DUREE_NOTE[z]||null,E=ENGINE_TIERS[engTier]||ENGINE_TIERS[0];
      return JSON.stringify({mode:mode,zones:z,carte:LVL.cur?(LVL.cur.carte||LVL.cur.id||null):null,s:Math.round(s),L:Math.round(L),lat:r1(lat),
        eng:engTier,pieces:coinsGot,
        v:r1(mode==='fall'?Math.hypot(fallVel.x,fallVel.y,fallVel.z)*SPD:Math.abs(vA)*SPD*vitMult()),vSol:r1(Math.abs(vA)*SPD),vitMult:r3(vitMult()),
        vMoteur:r1(CARS[0].maxKmh/3.6*lateMul()*E.push*SPD),vPalier:r1(vPalier()),elan:r3(elanReel()),
        nitro:r3(nitroR+nitroX),nitroPlein:E.res,nitroOn:nitroOn?1:0,momT:r3(momT),
        routeEng:no?no.eng:null,routeLc:no?no.Lc:null,routeD:no?no.d:null,
        lvCourant:r3(lvPiste()),att:PORTV.att?1:0,flow:(typeof FLOW==='object'&&FLOW)?FLOW.lv|0:null,fini:gameOver?1:0,cause:mortCause||''});},
    courbure:function(){const n=NP|0;if(!(n>3)||!(L>0))return 'null';const ds=L/(n-1),k=Math.max(1,Math.round(30/ds)),c=[],cl=[];
      for(let i=0;i+k<n;i+=k){const a=T[i],b=T[i+k],B0=B[i];let d=a.x*b.x+a.y*b.y+a.z*b.z;d=Math.max(-1,Math.min(1,d));
        c.push(Math.acos(d)/(k*ds));cl.push(Math.abs((b.x-a.x)*B0.x+(b.y-a.y)*B0.y+(b.z-a.z)*B0.z)/(k*ds));}
      c.sort(function(x,y){return x-y;});cl.sort(function(x,y){return x-y;});
      const R=function(x){return x>1e-6?Math.round(1/x):null;};
      return JSON.stringify({L:Math.round(L),NP:n,fenetre:r1(k*ds),n:c.length,rayonTotal:{p50:R(q(c,.5)),p90:R(q(c,.9)),min:R(c[c.length-1])},
        rayonCote:{p50:R(q(cl,.5)),p90:R(q(cl,.9)),min:R(cl[cl.length-1])}});},
    /* ECRITURE 1 : le crochet du jeu pour le palier */
    poser:function(tier){const r=window.dbgTremble({tier:tier});return JSON.stringify({rendu:r,eng:engTier,pieces:coinsGot,zones:runStats.zones|0});},
    /* ECRITURE 2 : tenir le palier ; rend 0 (rien), 1 (pieces ramenees au seuil), 2 (palier repose : il avait bouge pendant l'image) */
    tenir:function(tier){let k=0;if((engTier|0)!==tier){window.dbgTremble({tier:tier});k=2;}else{const c=ENGINE_TIERS[tier].coins|0;if(coinsGot>c){coinsGot=c;k=1;}}return k;},
    constantes:function(){const vp=[];for(let t=0;t<ENGINE_TIERS.length;t++)vp.push(r1(vPalier(t)));
      return JSON.stringify({SPD:SPD,maxKmh0:CARS[0].maxKmh,nPaliers:ENGINE_TIERS.length,seuils:ENGINE_TIERS.map(function(e){return e.coins;}),vPalier:vp,
      chance:{on:CHANCE.on},DUREE:DUREE,testPal:{on:TEST_PAL.on,n:TEST_PAL.n},prebati:(typeof PREB==='object'&&PREB)?!!PREB.on:null,requete:String(location.search)});}
  };})();`;

const J=ouvrir({regime:'allege'});
const CARTE=opt('carte',null);
if(CARTE)(function tenirLaCarte(J,carte){const l0=J.lancer;J.lancer=function(graine,o){const etat=l0.call(J,graine,o);
  try{J.carteTenue=J.ev('(function(){const c=(LVL&&LVL.cur)||{};return dbgBancCarte('+JSON.stringify(carte)+',c.meteo||null);})()');}catch(e){J.carteTenue=0;}
  return etat;};})(J,CARTE);
const C=charger('evolution.js',{source:texte});
const compte=envelopper(C);
const TRACE=opt('trace',null),TRACE_S=+opt('traceS',3500),DEC=[],IMG=[];let derOrdre=null;
if(TRACE){const n3=x=>typeof x==='number'?Math.round(x*1000)/1000:x;const d1=C.decide;C.decide=function(vue){const ordre=d1.call(C,vue);
  try{derOrdre=ordre;if(CARTE&&vue.carte===CARTE&&vue.mode==='sol'&&vue.s<TRACE_S)DEC.push({t:n3(vue.t),s:n3(vue.s),lat:n3(vue.lat),cap:n3(vue.cap),v:n3(vue.vitesse),volant:n3(vue.volant),
    lacetRoute:n3(vue.lacetRoute),lacetMax:n3(vue.lacetMax),demi:vue.demi,drift:vue.drift?1:0,glisse:vue.glisse?1:0,route:(vue.route||[]).map(p=>[p.d,n3(p.virage)]),
    virage:vue.virage?{d:vue.virage.d,sens:vue.virage.sens,rayon:vue.virage.rayon,angle:vue.virage.angle,vSure:vue.virage.vSure}:null,
    ordre:ordre?{ligne:n3(ordre.ligne),volant:n3(ordre.volant),nitro:ordre.nitro?1:0,manche:ordre.manche||0}:null});}catch(x){}
  return ordre;};}
const sortie={graine:GRAINE,bras:NATUREL?('naturel-'+CIBLE):('impose-'+N),palierImpose:N,cible:CIBLE,tmax:TMAX,seuil:SEUIL,
  shaPilote:Gn.shaPilote(texte),chanceRefusee:false,constantes:null,vSeuil:null,imposition:null,entree:null,horloge:null,installe:null,routes:[],
  tenue:{piecesRamenees:0,palierRepose:0,palierMinApres:null,palierMaxApres:null},journal:[],avantMort:null,mort:null,erreursSonde:[]};
const oc=optionsCourse({tmax:TMAX});
if(C.profil&&C.profil.chance){C.profil.chance.prend=0;sortie.chanceRefusee=true;}
J.ev(SONDE);
sortie.constantes=JSON.parse(J.ev('__NP.constantes()'));
const VP=sortie.constantes.vPalier;
if(!NATUREL)sortie.vSeuil=+(SEUIL*VP[N-1]).toFixed(1);
const P=J.g.sandbox.__NP,lire=()=>JSON.parse(P.lire());
const t=fr=>+(fr/60).toFixed(2);
let phase=NATUREL?'naturel':'avant',zDer=0,enAttente=false,murPose=null;const mur0=Date.now(),anneau=[];
const noter=function(eng){const T0=sortie.tenue;T0.palierMinApres=T0.palierMinApres==null?eng+1:Math.min(T0.palierMinApres,eng+1);T0.palierMaxApres=T0.palierMaxApres==null?eng+1:Math.max(T0.palierMaxApres,eng+1);};
oc.image=function(J9,fr){
  if(TRACE&&phase!=='avant'){try{const q=JSON.parse(J.ev('JSON.stringify([mode,Math.round(s*10)/10,Math.round(lat*100)/100,Math.round(psi*1000)/1000,Math.round(steer*100)/100,Math.round(Math.abs(vA)*SPD*vitMult()*10)/10,LVL&&LVL.cur?(LVL.cur.carte||LVL.cur.id):null])'));
    if(q[6]===CARTE&&q[1]<TRACE_S)IMG.push([fr].concat(q.slice(0,6)).concat([J.keys.ArrowLeft?1:0,J.keys.ArrowRight?1:0,J.keys.ArrowDown?1:0,J.keys.Space?1:0]));}catch(x){}}
  try{
    let p=P.pres();const z=p[0],dt=p[2];
    /* 1. l'imposition (bras impose) */
    if(phase==='avant'&&((z===0&&dt>=0&&dt<=.5)||z>=1)){
      const avant=lire(),tardif=z>=1;
      const rendu=JSON.parse(P.poser(N-1));
      sortie.imposition={image:fr,t:t(fr),tardif:tardif,avant:avant,rendu:rendu,apres:lire()};
      phase='pose';murPose=Date.now();sortie.sAvantPose=t(fr);sortie.msAvantPose=murPose-mur0;
      zDer=tardif?z-1:0;
    }
    /* 2. tenir le palier (bras impose, apres l'imposition) ; le palier note est celui que l'image a vecu, AVANT la remise */
    else if(phase==='pose'||phase==='epreuve'||phase==='tenue'){
      const T0=sortie.tenue;
      if(phase!=='pose')noter(p[4]);
      const k=P.tenir(N-1);if(k===1)T0.piecesRamenees++;else if(k===2){T0.palierRepose++;if(T0.palierRepose<=20)(T0.reposes=T0.reposes||[]).push({image:fr,t:t(fr),eng:p[4]});}
      if(k)p=P.pres();
    }
    /* 3. l'entree dans une route neuve */
    const zc=p[0],md=p[3];
    if(zc>zDer)enAttente=true;
    if(enAttente&&!p[1]&&md!==2){
      const e=lire();
      /* (map tenue, 1/12, relecture) ZONE FANTOME : le portail est passe en vol, la caisse tombe encore au-dessus de la map de depart et la route
         d'apres n'est pas batie. Ce n'est pas une route : on reste en attente de la suivante (avant, 1 epreuve sur 6 etait refusee pour cela). */
      if(CARTE&&e.mode==='fall'&&e.routeEng==null&&e.carte!==CARTE){sortie.zonesFantomes=(sortie.zonesFantomes|0)+1;}
      else{enAttente=false;zDer=zc;
        const r={image:fr,t:t(fr),zones:e.zones,carte:e.carte,routeEng:e.routeEng,routeLc:e.routeLc,routeD:e.routeD,L:e.L,eng:e.eng,v:e.v,vSol:e.vSol,courbure:JSON.parse(P.courbure())};
        sortie.routes.push(r);
        if(phase==='pose'){phase='epreuve';sortie.entree=Object.assign({etat:e},r);}}
    }
    /* 4. l'horloge */
    if(phase==='epreuve'&&md===0&&p[4]===N-1&&p[5]>=sortie.vSeuil){
      const e=lire();sortie.horloge={image:fr,t:t(fr),depuisEntree_s:+(t(fr)-sortie.entree.t).toFixed(2),depuisImposition_s:+(t(fr)-sortie.imposition.t).toFixed(2),etat:e};phase='tenue';}
    if(NATUREL){
      if(!sortie.horloge&&p[4]>=CIBLE-1){const e=lire();sortie.horloge={image:fr,t:t(fr),etat:e};}
      if(sortie.horloge&&!sortie.installe&&md===0&&p[5]>=SEUIL*VP[p[4]]){const e=lire();sortie.installe={image:fr,t:t(fr),apresHorloge_s:+(t(fr)-sortie.horloge.t).toFixed(2),etat:e};}
      if(sortie.horloge)noter(p[4]);
    }
    /* 5. le journal : toutes les 2 s ; un anneau des 3 dernieres secondes (toutes les 10 images) */
    if(fr%10===0){const e=lire();e.t=t(fr);anneau.push(e);if(anneau.length>18)anneau.shift();if(fr%120===0)sortie.journal.push(e);}
    /* 6. la mort : la premiere image en explosion */
    if(md===2&&!sortie.mort){const e=lire();e.t=t(fr);sortie.mort={image:fr,t:t(fr),phase:phase,etat:e};sortie.avantMort=anneau.slice();}
  }catch(x){if(sortie.erreursSonde.length<5)sortie.erreursSonde.push('image '+fr+' : '+String(x&&x.message||x));}
};
const t0=Date.now();
const r=course(J,C,GRAINE,oc);
const res=resultatCompact(r,J,C,GRAINE,compte);
sortie.msMur=Date.now()-t0;sortie.images=r.bilan.images;sortie.foisTempsReel=r.bilan.foisTempsReel;sortie.msApresPose=murPose?Date.now()-murPose:null;
sortie.resultat=res;
/* ----- le verdict de l'instrument sur CETTE course ----- */
const morte=(res.causesMorts||[]).length>0,tFin=sortie.mort?sortie.mort.t:+(r.bilan.images/60).toFixed(2);
sortie.morte=morte;sortie.tFin=tFin;sortie.cause=morte?(res.causesMorts||[])[0]:null;
const H=sortie.horloge,raisons=[];
/* la phase de la fin : avantImposition | transition (entre l'imposition et la route neuve) | montee (route neuve, horloge pas encore partie) | tenue | (naturel) avantCible */
if(NATUREL)sortie.phaseFin=H?'tenue':'avantCible';
else sortie.phaseFin=!sortie.imposition?'avantImposition':!sortie.entree?'transition':!H?'montee':'tenue';
if(!NATUREL){
  const E=sortie.entree;
  if(sortie.imposition&&E){
    if(E.routeEng!==N-1)raisons.push('route d apres non batie au palier impose (DUREE_NOTE.eng='+E.routeEng+')');
    const autres=sortie.routes.filter(x=>x.t>=E.t&&x.routeEng!==N-1);
    if(autres.length)raisons.push(autres.length+' route(s) batie(s) a un autre palier');
    if(sortie.tenue.palierMinApres!=null&&sortie.tenue.palierMinApres<N)raisons.push('palier descendu sous N');
    sortie.montee={depuisImposition_s:+((H?H.t:tFin)-sortie.imposition.t).toFixed(2),depuisEntree_s:+((H?H.t:tFin)-E.t).toFixed(2),finie:!!H,vSolEntree:E.vSol};
  }
  if(!sortie.imposition)raisons.push('morte avant le premier portail : pas d epreuve');
  if(sortie.imposition&&!E&&!morte)raisons.push('imposee, mais aucune route neuve atteinte avant la fin du temps');
  if(E&&!H&&!morte)raisons.push('montee jamais finie avant la fin du temps');
}
if((res.causesMorts||[]).length>1||res.chancePrise)raisons.push('une seconde chance a ete prise');
if(sortie.erreursSonde.length)raisons.push('la sonde a leve des erreurs');
sortie.carteTenue=CARTE?{carte:CARTE,crochet:J.carteTenue}:null;sortie.robot=ROBOT||null;
if(CARTE&&sortie.routes.some(x=>x.t>=(sortie.entree?sortie.entree.t:0)&&x.carte!==CARTE))raisons.push('une route d une autre map que '+CARTE);
sortie.valide=raisons.length===0;sortie.raisons=raisons;
if(H){const brut=tFin-H.t;sortie.tenu_s=+Math.min(APRES,brut).toFixed(2);sortie.censure=!morte||brut>APRES;sortie.tenuBrut_s=+brut.toFixed(2);sortie.coupeeAvant300=!morte&&brut<APRES;}
if(TRACE){fs.mkdirSync(path.dirname(path.resolve(TRACE)),{recursive:true});fs.writeFileSync(TRACE,JSON.stringify({graine:GRAINE,pilote:FICHIER.split(path.sep).slice(-1)[0],mort:sortie.mort?{t:sortie.mort.t,s:sortie.mort.etat.s,cause:sortie.mort.etat.cause,carte:sortie.mort.etat.carte}:null,
  colonnesImages:['image','mode','s','lat','cap','volantJeu','vitesse','G','D','B','N'],decisions:DEC,images:IMG})+'\n');}
const ligne=JSON.stringify(sortie);
if(SORTIE){fs.mkdirSync(path.dirname(path.resolve(SORTIE)),{recursive:true});const tmp=SORTIE+'.tmp';fs.writeFileSync(tmp,ligne+'\n');fs.renameSync(tmp,SORTIE);}
ecrire(ligne+'\n');
process.exit(0);
