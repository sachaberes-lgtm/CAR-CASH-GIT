#!/usr/bin/env node
/* ===== L'EPREUVE DU PALIER IMPOSE (28/11/2026, etude « experts-palier-30 ») =====
   Une course de c0025 (le texte du temoin du banc, ou ml/ecurie/pilote-voltige.js avec --pilote voltige ; lus tels quels) sur une graine, avec un palier moteur IMPOSE au premier portail, ou sans rien (naturel).
   La recette de la course est celle de ml/evolution/enfant.js (ouvrir en allege, charger le texte, envelopper, optionsCourse, piloter.course,
   resultatCompact) : ce fichier REQUIERT ml/evolution et ml/bot, il n'y ecrit rien.
   CE QUE L'INSTRUMENT FAIT DANS LE JEU (par J.ev, la porte du simulateur ; le jeu n'est pas modifie) :
     · il pose une sonde de LECTURE (window.__P30 : lire, pres, courbure) ;
     · bras impose seulement : une demi-seconde avant le premier portail (ou, a defaut, a l'image ou le portail vient d'etre franchi), il appelle
       window.dbgTremble({tier:N-1}), le crochet du jeu (code/moteur/banc-tremble.js:14) qui pose engTier et coinsGot ; avec --zones Z il pose aussi
       runStats.zones=Z-1 (le portail fait +1 : la route d'apres est la zone Z) ;
     · rien d'autre n'est ecrit. La route d'apres le portail est batie par le jeu, avec le palier pose (preuve lue : DUREE_NOTE[zone].eng, ecrit par
       le jeu a la construction, code/gameplay/route-sans-haut.js:169, et la courbure mesuree sur la piste elle-meme).
   LA SECONDE CHANCE EST REFUSEE dans tous les bras : apres le chargement, le profil de la main (un objet de CE processus) recoit chance.prend=0 ;
   le texte du pilote n'est pas touche (meme empreinte). Avec --nu : ni sonde, ni journal, ni refus (la course du banc, pour le controle).
   usage (depuis la racine du depot) :
     node ml/ecurie/etude/experts-palier-30/epreuve.js --graine 6000000 --palier naturel|7|15|22|30 [--zones 5] [--tmax 420] [--nu] [--pilote banc|voltige] [--sortie sorties/x.json]
   stdout : une ligne JSON ; stderr : le bavardage du jeu. UNE course a la fois. */
'use strict';
const fs=require('fs'),path=require('path');
const RACINE=path.resolve(__dirname,'..','..','..','..');
const EVO=path.join(RACINE,'ml','evolution');
const ecrire=process.stdout.write.bind(process.stdout);
const versErr=function(){process.stderr.write(Array.prototype.map.call(arguments,String).join(' ')+'\n');};
console.log=versErr;console.info=versErr;console.warn=versErr;
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:d;},a=k=>A.indexOf('--'+k)>=0;
const GRAINE=+opt('graine',NaN),PAL=opt('palier','naturel'),NU=a('nu'),SORTIE=opt('sortie',null);
const NATUREL=PAL==='naturel',N=NATUREL?null:(+PAL|0),ZONES=opt('zones',null)==null?null:(+opt('zones')|0);
const TMAX=+opt('tmax',NATUREL?900:420),APRES=300; /* s de jeu comptees au plus apres l'entree dans la route du palier impose */
if(!(GRAINE>=6000000)||(GRAINE-6000000)%41!==0||(!NATUREL&&!(N>=1&&N<=30))||!(TMAX>0)||(NATUREL&&ZONES!=null)){
  versErr('usage : node epreuve.js --graine <6000000+41i> --palier naturel|1..30 [--zones Z] [--tmax s] [--nu] [--sortie f]');process.exit(1);}
const Gn=require(path.join(EVO,'genome'));
/* LE PILOTE : par defaut le texte du temoin du banc des genes (c0025 tel que la selection l'ecrit, ml/evolution/banc/etat/pilotes/6d76492dc893.js,
   celui des courses naturelles qui servent de reference) ; --pilote voltige = ml/ecurie/pilote-voltige.js. Les deux sont lus, jamais ecrits. */
const PILOTE=opt('pilote','banc');
const FICHIER=PILOTE==='voltige'?path.join(RACINE,'ml','ecurie','pilote-voltige.js'):path.join(EVO,'banc','etat','pilotes','6d76492dc893.js');
const texte=fs.readFileSync(FICHIER,'utf8');
const {envelopper,resultatCompact,optionsCourse}=require(path.join(EVO,'enfant'));
const {ouvrir,charger,course}=require(path.join(RACINE,'ml','bot','piloter'));

/* ----- la sonde, evaluee DANS la fonction du jeu (elle voit ses variables) ; lire, pres et courbure ne font que lire ----- */
const SONDE=`window.__P30=(function(){
  const r1=function(x){return Math.round(x*10)/10;},r3=function(x){return Math.round(x*1000)/1000;};
  const q=function(a,p){return a.length?a[Math.min(a.length-1,Math.floor(p*a.length))]:0;};
  return {
    /* a chaque image : [zones, attente du portail, secondes avant le portail (au sol, sinon -1), mode] */
    pres:function(){const v=Math.max(20,Math.abs(vA)*SPD*vitMult());return [runStats.zones|0,PORTV.att?1:0,mode==='drive'?(L-24-s)/v:-1,mode==='drive'?0:mode==='fall'?1:2];},
    lire:function(){const z=runStats.zones|0,no=DUREE_NOTE[z]||null,E=ENGINE_TIERS[engTier]||ENGINE_TIERS[0];
      return JSON.stringify({mode:mode,zones:z,carte:LVL.cur?(LVL.cur.carte||LVL.cur.id||null):null,s:Math.round(s),L:Math.round(L),lat:r1(lat),demi:ROAD_HALF,
        eng:engTier,pieces:coinsGot,
        v:r1(mode==='fall'?Math.hypot(fallVel.x,fallVel.y,fallVel.z)*SPD:Math.abs(vA)*SPD*vitMult()),
        vMoteur:r1(CARS[0].maxKmh/3.6*lateMul()*E.push*SPD),
        nitro:r3(nitroR+nitroX),nitroPlein:E.res,nitroOn:nitroOn?1:0,
        routeEng:no?no.eng:null,routeLc:no?no.Lc:null,routeD:no?no.d:null,
        lvCourant:r3(lvPiste()),att:PORTV.att?1:0,flow:(typeof FLOW==='object'&&FLOW)?FLOW.lv|0:null,argent:Math.round(money),fini:gameOver?1:0,cause:mortCause||''});},
    /* la piste elle-meme : la courbure (rad/m) sur des fenetres de ~30 m, totale (angle entre deux tangentes) et de cote (la part du virage
       dans le plan de la dalle : la variation de la tangente projetee sur la binormale). rayon = 1 / courbure. */
    courbure:function(){const n=NP|0;if(!(n>3)||!(L>0))return 'null';const ds=L/(n-1),k=Math.max(1,Math.round(30/ds)),c=[],cl=[];
      for(let i=0;i+k<n;i+=k){const a=T[i],b=T[i+k],B0=B[i];let d=a.x*b.x+a.y*b.y+a.z*b.z;d=Math.max(-1,Math.min(1,d));
        c.push(Math.acos(d)/(k*ds));cl.push(Math.abs((b.x-a.x)*B0.x+(b.y-a.y)*B0.y+(b.z-a.z)*B0.z)/(k*ds));}
      c.sort(function(x,y){return x-y;});cl.sort(function(x,y){return x-y;});
      const R=function(x){return x>1e-6?Math.round(1/x):null;};
      return JSON.stringify({L:Math.round(L),NP:n,fenetre:r1(k*ds),n:c.length,rayonTotal:{p50:R(q(c,.5)),p90:R(q(c,.9)),p99:R(q(c,.99)),min:R(c[c.length-1])},
        rayonCote:{p50:R(q(cl,.5)),p90:R(q(cl,.9)),p99:R(q(cl,.99)),min:R(cl[cl.length-1])}});},
    /* LA SEULE ECRITURE : le crochet du jeu pour le palier, et (si demande) le compteur de portails */
    poser:function(tier,zonesAvant){const r=window.dbgTremble({tier:tier});if(zonesAvant!=null)runStats.zones=zonesAvant|0;return JSON.stringify({rendu:r,eng:engTier,pieces:coinsGot,zones:runStats.zones|0});},
    constantes:function(){return JSON.stringify({SPD:SPD,maxKmh0:CARS[0].maxKmh,nPaliers:ENGINE_TIERS.length,seuils:ENGINE_TIERS.map(function(e){return e.coins;}),
      chance:{on:CHANCE.on,tMin:CHANCE.tMin},DUREE:DUREE,testPal:{on:TEST_PAL.on,n:TEST_PAL.n},prebati:(typeof PREB==='object'&&PREB)?!!PREB.on:null,requete:String(location.search)});}
  };})();`;

const J=ouvrir({regime:'allege'});
const C=charger('evolution.js',{source:texte});
const compte=envelopper(C);
const sortie={graine:GRAINE,pilote:PILOTE,bras:NATUREL?(NU?'nu':'naturel'):('impose-'+N+(ZONES!=null?'-z'+ZONES:'')),palierImpose:N,zonesImposees:ZONES,tmax:TMAX,
  shaPilote:Gn.shaPilote(texte),chanceRefusee:false,constantes:null,imposition:null,entree:null,routes:[],journal:[],avantMort:null,mort:null,erreursSonde:[]};
const oc=optionsCourse({tmax:TMAX});
let finSonde=null;
if(!NU){
  /* la seconde chance refusee : le profil normalise par charger() est un objet de l'hote */
  if(C.profil&&C.profil.chance){C.profil.chance.prend=0;sortie.chanceRefusee=true;}
  J.ev(SONDE);
  sortie.constantes=JSON.parse(J.ev('__P30.constantes()'));
  const P=J.g.sandbox.__P30,lire=()=>JSON.parse(P.lire());
  const t=fr=>+(fr/60).toFixed(2);
  let phase=NATUREL?'naturel':'avant',zDer=0,enAttente=false,murPose=null;const mur0=Date.now(),anneau=[];
  oc.image=function(J9,fr){
    try{
      const p=P.pres(),z=p[0],dt=p[2];
      /* 1. l'imposition : une demi-seconde avant le premier portail, ou a l'image qui suit son franchissement */
      if(phase==='avant'&&((z===0&&dt>=0&&dt<=.5)||z>=1)){
        const avant=lire(),tardif=z>=1;
        const rendu=JSON.parse(P.poser(N-1,ZONES!=null?(ZONES-1+(tardif?1:0)):null));
        sortie.imposition={image:fr,t:t(fr),tardif:tardif,avant:avant,rendu:rendu,apres:lire()};
        phase='pose';murPose=Date.now();sortie.msAvantPose=murPose-mur0;sortie.sAvantPose=t(fr);
        zDer=tardif?(ZONES!=null?ZONES-1:z-1):(ZONES!=null?ZONES-1:0);
      }
      /* 2. l'entree dans une route neuve : le compteur de portails a monte et le portail n'attend plus */
      const p2=P.pres(),zc=p2[0],md=p2[3];
      if(zc>zDer)enAttente=true;
      if(enAttente&&!p2[1]&&md!==2){
        enAttente=false;zDer=zc;
        const e=lire(),r={image:fr,t:t(fr),zones:e.zones,carte:e.carte,routeEng:e.routeEng,routeLc:e.routeLc,routeD:e.routeD,L:e.L,eng:e.eng,v:e.v,courbure:JSON.parse(P.courbure())};
        sortie.routes.push(r);
        if(phase==='pose'){phase='epreuve';sortie.entree=Object.assign({etat:e},r);}
      }
      /* 3. le journal : toutes les 2 s ; et un anneau des 3 dernieres secondes (toutes les 10 images) pour la mort */
      if(fr%10===0){const e=lire();e.t=t(fr);anneau.push(e);if(anneau.length>18)anneau.shift();if(fr%120===0)sortie.journal.push(e);}
      /* 4. la mort : la premiere image en explosion */
      if(md===2&&!sortie.mort){const e=lire();e.t=t(fr);sortie.mort={image:fr,t:t(fr),etat:e};sortie.avantMort=anneau.slice();}
    }catch(x){if(sortie.erreursSonde.length<5)sortie.erreursSonde.push('image '+fr+' : '+String(x&&x.message||x));}
  };
  finSonde=function(){sortie.msApresPose=murPose?Date.now()-murPose:null;};
}
const t0=Date.now();
const r=course(J,C,GRAINE,oc);
if(finSonde)finSonde();
const res=resultatCompact(r,J,C,GRAINE,compte);
sortie.msMur=Date.now()-t0;sortie.images=r.bilan.images;sortie.foisTempsReel=r.bilan.foisTempsReel;
sortie.resultat=res;
/* ----- le verdict de l'instrument sur CETTE course ----- */
if(!NU){
  const morte=(res.causesMorts||[]).length>0,tFin=sortie.mort?sortie.mort.t:+(r.bilan.images/60).toFixed(2);
  sortie.morte=morte;sortie.tFin=tFin;
  if(!NATUREL){
    const E=sortie.entree,raisons=[];
    if(!sortie.imposition)raisons.push('jamais imposee (morte ou coupee avant le premier portail)');
    else if(!E)raisons.push('imposee, mais aucune route neuve n\'a ete atteinte');
    else{
      if(E.routeEng!==N-1)raisons.push('la route d\'apres n\'a pas ete batie au palier impose (DUREE_NOTE.eng='+E.routeEng+')');
      if(ZONES!=null&&E.zones!==ZONES)raisons.push('la zone de la route n\'est pas celle demandee ('+E.zones+')');
      if(sortie.journal.some(e=>e.t>=E.t&&e.eng<N-1))raisons.push('le palier est redescendu sous le palier impose');
    }
    if((res.causesMorts||[]).length>1||res.chancePrise)raisons.push('une seconde chance a ete prise');
    if(sortie.erreursSonde.length)raisons.push('la sonde a leve des erreurs');
    sortie.valide=raisons.length===0;sortie.raisons=raisons;
    if(E){const brut=tFin-E.t;sortie.tenu_s=+Math.min(APRES,brut).toFixed(2);sortie.censure=!morte||brut>APRES;sortie.tenuBrut_s=+brut.toFixed(2);}
  }
}
const ligne=JSON.stringify(sortie);
if(SORTIE){fs.mkdirSync(path.dirname(path.resolve(SORTIE)),{recursive:true});const tmp=SORTIE+'.tmp';fs.writeFileSync(tmp,ligne+'\n');fs.renameSync(tmp,SORTIE);}
ecrire(ligne+'\n');
process.exit(0);
