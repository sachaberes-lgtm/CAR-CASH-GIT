/* ===== LE SERVEUR MULTIJOUEUR DE CASH CAR (2026-12-10, Sacha : « un vrai mode multijoueur jouable : vrais joueurs + bots dans la même course ») =====
   LE MODE SURVIVANT : tout le monde roule sur la même route (une graine commune), le dernier en vie gagne.
   CE QUE FAIT LE SERVEUR : il tient les SALLES (code à 4 lettres), donne le DÉPART (graine, carte, heure commune), RELAIE l'état des
   voitures (un paquet groupé toutes les 66 ms) et ARBITRE (qui est en vie, le rang, la fin, les coupures de réseau).
   CE QU'IL NE FAIT PAS : la physique. Chaque joueur calcule sa propre voiture dans son jeu ; le serveur ne juge que ce qu'on lui déclare.
   LE PROTOCOLE (JSON, un objet par message, le type dans `t`) :
     joueur → serveur : creer{pseudo,voiture} · rejoindre{code,pseudo,voiture} · reprendre{code,jeton} · pret{v} · bot{n:+1|-1} · lancer · charge (ma piste est bâtie)
                        etat{ts,e:[piste,dist,x,y,z,qx,qy,qz,qw,v,vol]} · mort{cause} · retour · quitter · ping{c}
     serveur → joueur : bienvenue{id,jeton,salle,reprise,course} · salle{code,hote,phase,max,joueurs[]} · depart{graine,carte,ordre[]} (bâtissez la piste) · feu{t0} (l'heure du départ, quand tous ont chargé)
                        etats{ts,l:[[id,ts,...e]]} · elimine{id,rang,cause,vivants} · fin{raison,classement[]} · pong{c,s} · erreur{code}
     `choc` est réservé aux collisions arbitrées (jalon 5).
   Les phases d'une salle : attente → decompte → course → fin → (retour) attente.
   Lancer : `node serveur.cjs` (PORT=8787 par défaut ; ORIGINES=liste d'origines permises, vide = toutes). Santé : GET /sante. */
'use strict';
const http=require('http'),crypto=require('crypto'),fs=require('fs'),path=require('path');
const zlib=require('zlib');
const {WebSocketServer}=require('ws');
const BOTS=require('./bots.cjs');

const REGLAGES={
  port:process.env.PORT!=null?+process.env.PORT:8787,
  maxVoitures:8,          /* joueurs + bots dans une salle */
  minVoitures:2,          /* en dessous, LANCER est refusé */
  tickMs:66,              /* le relais groupé : 15 paquets par seconde */
  chargeMaxMs:15000,      /* après LANCER : le temps laissé à chacun pour bâtir sa piste ; passé ce délai, on part sans les retardataires */
  decompteMs:3000,        /* le décompte, une fois que tout le monde a bâti sa piste */
  repriseMs:15000,        /* une coupure de réseau a ce temps pour revenir avant l'élimination */
  coeurMs:5000,           /* battement de cœur : une prise muette deux battements de suite est fermée */
  inactifMs:20000,        /* en course, sans avancer pendant ce temps : éliminé */
  dureeMaxMs:300000,      /* une course qui ne finit pas est tranchée à la distance */
  salleVideMs:60000,      /* une salle sans personne de connecté disparaît */
  maxMsgParSec:80,maxOctets:2048,maxSalles:200,maxPrises:1000,
  jeu:process.env.JEU||path.join(__dirname,'..','VERSION PRINCIPALE'),  /* le dossier du jeu, servi par le même port (vide : non servi) */
  avecSW:false,
  chocs:process.env.CHOCS==='1', /* (jalon 5) les chocs entre voitures : COUPÉS par défaut (les caisses se traversent). CHOCS=1 les allume pour toutes les salles */
  chocReposMs:900,        /* un seul choc par paire pendant ce temps (les deux joueurs signalent le même contact) */
  chocPortee:20,          /* m : au-delà de cet écart entre les deux dernières poses connues, le choc est refusé */
  finSansHumain:true,     /* tous les humains éliminés : la course s'arrête (les bots restants classés devant, à la distance) */
  bots:process.env.BOTS||null,  /* le dossier des traces de bots (vide : serveur-multi/bots) — voir bots.cjs */
  proto:1,                /* la version du protocole (MULTI.PROTO côté jeu) : un jeu resté sur une vieille version en cache est refusé (« version ») au lieu de casser une course */
  origines:(process.env.ORIGINES||'').split(',').map(function(s){return s.trim();}).filter(Boolean),
  cartes:null,            /* la liste des cartes tirables (jalon 2) ; null = le jeu choisit d'après la graine */
  silence:false
};
const LETTRES='ABCDEFGHJKLMNPQRSTUVWXYZ'; /* sans I ni O : pas de confusion avec 1 et 0 */

function propre(p){ return String(p==null?'':p).replace(/[\u0000-\u001f\u007f<>&"'`\\]/g,'').trim().slice(0,12)||'JOUEUR'; }
function entier(v,a,b){ v=Math.floor(+v); return v>=a&&v<=b?v:a; }

function demarrer(options){
  const R=Object.assign({},REGLAGES,options||{});
  if(R.bots)BOTS.dossier(R.bots);
  if(R.jeu){ R.jeu=path.resolve(String(R.jeu)); if(!fs.existsSync(path.join(R.jeu,'index.html')))R.jeu=''; }
  const salles=new Map();
  const stats={recus:0,envoyes:0,refuses:0,chocs:0,chocsRefuses:0,depuis:Date.now()};
  const dire=R.silence?function(){}:function(){ console.log.apply(console,[new Date().toISOString().slice(11,19)].concat([].slice.call(arguments))); };

  /* ----- envoyer ----- */
  function envoyer(ws,o){ if(ws&&ws.readyState===1){ ws.send(JSON.stringify(o)); stats.envoyes++; } }
  function diffuser(S,o){ const txt=JSON.stringify(o); S.joueurs.forEach(function(j){ if(j.ws&&j.ws.readyState===1){ j.ws.send(txt); stats.envoyes++; } }); }
  function vue(S){
    return {t:'salle',code:S.code,hote:S.hote,phase:S.phase,max:R.maxVoitures,joueurs:Array.from(S.joueurs.values()).map(function(j){
      return {id:j.id,pseudo:j.pseudo,voiture:j.voiture,pret:j.pret,bot:j.bot,vivant:j.vivant,connecte:j.connecte,rang:j.rang}; })};
  }
  function maj(S){ diffuser(S,vue(S)); }
  function vivants(S){ let n=0; S.joueurs.forEach(function(j){ if(j.vivant)n++; }); return n; }
  function humainsVivants(S){ let n=0; S.joueurs.forEach(function(j){ if(!j.bot&&j.vivant)n++; }); return n; }
  function humainsConnectes(S){ let n=0; S.joueurs.forEach(function(j){ if(!j.bot&&j.connecte)n++; }); return n; }

  /* ----- les salles ----- */
  function codeNeuf(){
    for(let essai=0;essai<50;essai++){
      let c=''; for(let i=0;i<4;i++)c+=LETTRES[crypto.randomInt(LETTRES.length)];
      if(!salles.has(c))return c;
    }
    return null;
  }
  function nouveauJoueur(S,ws,m,bot){
    const id=(bot?'b':'j')+(++S.seq);
    const j={id:id,pseudo:bot?'BOT':propre(m.pseudo),voiture:bot?0:entier(m.voiture,0,999),pret:!!bot,bot:!!bot,vivant:true,connecte:true,
             ws:bot?null:ws,jeton:bot?null:crypto.randomBytes(12).toString('hex'),e:null,ts:0,neuf:false,prog:0,progA:0,rang:0,cause:null,coupeA:0,pilote:null};
    S.joueurs.set(id,j);
    if(!bot){ ws.j=j; ws.S=S; }
    return j;
  }
  function nommerBots(S){ let n=0; S.joueurs.forEach(function(j){ if(j.bot)j.pseudo='BOT '+(++n); }); }
  function choisirHote(S){
    const h=S.joueurs.get(S.hote);
    if(h&&!h.bot&&h.connecte)return;
    for(const j of S.joueurs.values()){ if(!j.bot&&j.connecte){ S.hote=j.id; dire(S.code,'hôte →',j.pseudo); return; } }
  }
  function fermerSalle(S,pourquoi){ clearTimeout(S.minuterie); salles.delete(S.code); dire(S.code,'salle fermée',pourquoi); }
  function bienvenue(ws,S,j,reprise){
    const m={t:'bienvenue',id:j.id,jeton:j.jeton,salle:vue(S),reprise:!!reprise,maintenant:Date.now()};
    if(S.phase==='chargement'||S.phase==='decompte'||S.phase==='course')m.course={graine:S.graine,carte:S.carte,t0:S.t0,ordre:S.ordre};
    envoyer(ws,m);
  }

  function creer(ws,m){
    if(ws.j)return envoyer(ws,{t:'erreur',code:'deja_en_salle'});
    if(m.v!==R.proto)return envoyer(ws,{t:'erreur',code:'version'});
    if(salles.size>=R.maxSalles)return envoyer(ws,{t:'erreur',code:'serveur_plein'});
    const code=codeNeuf(); if(!code)return envoyer(ws,{t:'erreur',code:'serveur_plein'});
    const S={code:code,hote:null,phase:'attente',joueurs:new Map(),seq:0,graine:0,carte:null,t0:0,ordre:[],nDepart:0,minuterie:null,videA:0,creeA:Date.now()};
    salles.set(code,S);
    const j=nouveauJoueur(S,ws,m,false); S.hote=j.id;
    dire(code,'salle créée par',j.pseudo);
    bienvenue(ws,S,j,false);
  }
  function rejoindre(ws,m){
    if(ws.j)return envoyer(ws,{t:'erreur',code:'deja_en_salle'});
    if(m.v!==R.proto)return envoyer(ws,{t:'erreur',code:'version'});
    const S=salles.get(String(m.code||'').toUpperCase().slice(0,4));
    if(!S)return envoyer(ws,{t:'erreur',code:'salle_inconnue'});
    if(S.phase!=='attente')return envoyer(ws,{t:'erreur',code:'en_course'});
    if(S.joueurs.size>=R.maxVoitures)return envoyer(ws,{t:'erreur',code:'salle_pleine'});
    const j=nouveauJoueur(S,ws,m,false);
    choisirHote(S);
    dire(S.code,'entre',j.pseudo,'('+S.joueurs.size+')');
    bienvenue(ws,S,j,false); maj(S);
  }
  function reprendre(ws,m){
    if(ws.j)return envoyer(ws,{t:'erreur',code:'deja_en_salle'});
    const S=salles.get(String(m.code||'').toUpperCase().slice(0,4));
    if(!S)return envoyer(ws,{t:'erreur',code:'salle_inconnue'});
    let j=null; const jeton=String(m.jeton||'');
    S.joueurs.forEach(function(x){ if(!x.bot&&x.jeton&&x.jeton===jeton)j=x; });
    if(!j)return envoyer(ws,{t:'erreur',code:'jeton_refuse'});
    if(j.ws&&j.ws!==ws){ const vieux=j.ws; vieux.j=null; vieux.S=null; try{vieux.close(4000,'remplace');}catch(e){} }
    j.ws=ws; j.connecte=true; j.coupeA=0; ws.j=j; ws.S=S;
    choisirHote(S);
    dire(S.code,'revient',j.pseudo);
    bienvenue(ws,S,j,true); maj(S);
  }
  function sortir(S,j){ /* le joueur quitte pour de bon */
    if(S.phase==='course'||S.phase==='decompte'||S.phase==='chargement'){ if(S.phase==='course')eliminer(S,j,'abandon'); else j.vivant=false; j.connecte=false; j.coupeA=Infinity; }
    else S.joueurs.delete(j.id);
    if(j.ws){ j.ws.j=null; j.ws.S=null; j.ws=null; }
    if(!salles.has(S.code))return;
    choisirHote(S); maj(S); verifierCharge(S);
  }
  function coupe(ws){ /* la prise s'est fermée sans prévenir : le joueur a repriseMs pour revenir */
    const j=ws.j,S=ws.S; if(!j||!S||j.ws!==ws)return;
    j.ws=null; j.connecte=false; j.coupeA=Date.now();
    dire(S.code,'coupure',j.pseudo);
    choisirHote(S); maj(S); verifierCharge(S);
  }

  /* ----- la course ----- */
  function lancer(S){
    S.joueurs.forEach(function(j,id){ if(!j.bot&&!j.connecte)S.joueurs.delete(id); });
    if(S.joueurs.size<R.minVoitures)return 'pas_assez';
    let nBots=0; S.joueurs.forEach(function(j){ if(j.bot)nBots++; });
    const p=BOTS.plan({graine:crypto.randomInt(1,2147483647),carte:R.cartes?R.cartes[crypto.randomInt(R.cartes.length)]:null,nBots:nBots,cartes:R.cartes});
    S.graine=p.graine; S.carte=p.carte; S.t0=0; S.phase='chargement'; S.nDepart=S.joueurs.size; S.chocs={};
    S.ordre=Array.from(S.joueurs.keys()); let ib=0;
    S.joueurs.forEach(function(j){
      j.vivant=true; j.rang=0; j.cause=null; j.e=null; j.neuf=false; j.prog=0; j.progA=0; j.charge=!!j.bot;
      j.pilote=j.bot?BOTS.pilote({graine:S.graine,carte:S.carte,index:ib++,plan:p}):null;
    });
    dire(S.code,'chargement — graine',S.graine,'—',S.nDepart,'voitures dont',nBots,'bots'+(nBots?' ('+p.source+')':''));
    diffuser(S,{t:'depart',graine:S.graine,carte:S.carte,t0:0,ordre:S.ordre,chocs:!!R.chocs}); maj(S);
    clearTimeout(S.minuterie);
    S.minuterie=setTimeout(function(){ feu(S); },R.chargeMaxMs);
    return null;
  }
  /* LA BARRIÈRE DE CHARGEMENT : bâtir une piste prend de 1 à plusieurs secondes selon l'appareil. L'heure du départ n'est donc fixée
     qu'une fois que chaque joueur connecté a dit « charge » (ou après chargeMaxMs) : personne ne part pendant qu'un autre construit. */
  function verifierCharge(S){
    if(S.phase!=='chargement')return;
    let tous=true; S.joueurs.forEach(function(j){ if(!j.bot&&j.connecte&&!j.charge)tous=false; });
    if(tous)feu(S);
  }
  function feu(S){
    if(S.phase!=='chargement'||!salles.has(S.code))return;
    S.t0=Date.now()+R.decompteMs; S.phase='decompte';
    S.joueurs.forEach(function(j){ j.progA=S.t0; });
    dire(S.code,'départ dans',R.decompteMs,'ms');
    diffuser(S,{t:'feu',t0:S.t0}); maj(S);
    clearTimeout(S.minuterie);
    S.minuterie=setTimeout(function(){ if(S.phase==='decompte'){ S.phase='course'; maj(S); } },R.decompteMs);
  }
  function eliminer(S,j,cause){
    if(S.phase!=='course'||!j.vivant)return;
    j.vivant=false; j.rang=vivants(S)+1; j.cause=cause;
    diffuser(S,{t:'elimine',id:j.id,rang:j.rang,cause:cause,vivants:vivants(S)});
    dire(S.code,'éliminé',j.pseudo,'('+cause+') rang',j.rang);
    const v=vivants(S);
    if(v===0||(S.nDepart>=2&&v<=1))finir(S,'survivant');
    /* plus un seul humain en vie : personne ne regarde les bots finir. La course s'arrête ; les bots restants sont classés devant, à la distance
       (VU À L'ÉCRAN, 10/12 : classés par l'heure de mort de leur enregistrement, le 1er affichait moins de mètres que le 2e). */
    else if(R.finSansHumain&&humainsVivants(S)===0)finir(S,'bots_seuls');
  }
  function finir(S,raison){
    if(S.phase!=='course')return;
    Array.from(S.joueurs.values()).filter(function(j){return j.vivant;}).sort(function(a,b){return b.prog-a.prog;}).forEach(function(j,i){ j.rang=i+1; });
    S.phase='fin';
    const cl=Array.from(S.joueurs.values()).filter(function(j){return j.rang>0;}).sort(function(a,b){return a.rang-b.rang;})
      .map(function(j){ return {id:j.id,pseudo:j.pseudo,bot:j.bot,rang:j.rang,dist:Math.max(0,Math.round(j.prog)),cause:j.cause}; });
    dire(S.code,'fin ('+raison+') :',cl.map(function(c){return c.rang+'.'+c.pseudo;}).join(' '));
    diffuser(S,{t:'fin',raison:raison,classement:cl}); maj(S);
  }
  function retour(S){
    S.phase='attente'; clearTimeout(S.minuterie);
    S.joueurs.forEach(function(j,id){
      if(!j.bot&&!j.connecte){ S.joueurs.delete(id); return; }
      j.vivant=true; j.rang=0; j.cause=null; j.e=null; j.neuf=false; j.pret=!!j.bot; j.pilote=null;
    });
    choisirHote(S); maj(S);
  }

  /* ----- le battement du serveur : relais groupé, bots, coupures, inactifs, salles vides ----- */
  function tick(){
    const t=Date.now();
    salles.forEach(function(S){
      if(S.phase==='course'){
        const tc=t-S.t0;
        S.joueurs.forEach(function(j){ /* les bots roulent ici */
          if(!j.bot||!j.vivant||!j.pilote)return;
          const r=j.pilote.etat(tc);
          if(r.mort){ eliminer(S,j,r.mort); return; }
          j.e=r.e; j.ts=t; j.neuf=true; if(r.e[1]>j.prog){ j.prog=r.e[1]; j.progA=t; }
        });
        if(S.phase!=='course')return;
        const l=[];
        S.joueurs.forEach(function(j){ if(j.neuf&&j.vivant&&j.e){ l.push([j.id,j.ts].concat(j.e)); j.neuf=false; } });
        if(l.length)diffuser(S,{t:'etats',ts:t,l:l});
        Array.from(S.joueurs.values()).forEach(function(j){
          if(!j.vivant||S.phase!=='course')return;
          if(!j.bot&&!j.connecte&&t-j.coupeA>R.repriseMs)eliminer(S,j,'deconnexion');
          else if(tc>R.inactifMs&&t-j.progA>R.inactifMs)eliminer(S,j,'inactif');
        });
        if(S.phase==='course'&&tc>R.dureeMaxMs)finir(S,'temps');
      }else{
        let change=false;
        S.joueurs.forEach(function(j,id){ if(!j.bot&&!j.connecte&&t-j.coupeA>R.repriseMs&&S.phase!=='decompte'&&S.phase!=='chargement'){ S.joueurs.delete(id); change=true; } });
        if(change){ choisirHote(S); maj(S); }
      }
      if(humainsConnectes(S)===0){ if(!S.videA)S.videA=t; else if(t-S.videA>R.salleVideMs)fermerSalle(S,'vide'); }
      else S.videA=0;
    });
  }

  /* ----- un message d'un joueur ----- */
  function recu(ws,brut){
    const t=Date.now();
    if(t-ws.fenetreA>=1000){ ws.fenetreA=t; ws.fenetreN=0; }
    if(++ws.fenetreN>R.maxMsgParSec){ stats.refuses++; return; }
    let m; try{ m=JSON.parse(brut); }catch(e){ stats.refuses++; return; }
    if(!m||typeof m!=='object'||typeof m.t!=='string'){ stats.refuses++; return; }
    stats.recus++;
    const j=ws.j,S=ws.S;
    switch(m.t){
      case 'ping': return envoyer(ws,{t:'pong',c:m.c,s:t});
      case 'creer': return creer(ws,m);
      case 'rejoindre': return rejoindre(ws,m);
      case 'reprendre': return reprendre(ws,m);
    }
    if(!j||!S)return envoyer(ws,{t:'erreur',code:'hors_salle'});
    switch(m.t){
      case 'etat': { /* e[0] = le numéro de piste, e[1] = la distance parcourue (m) ; le reste (pose de la caisse) est relayé tel quel */
        if(S.phase!=='course'||!j.vivant||!Array.isArray(m.e)||m.e.length<2||m.e.length>16)return;
        for(let i=0;i<m.e.length;i++){ if(typeof m.e[i]!=='number'||!isFinite(m.e[i]))return; }
        j.e=m.e; j.ts=(typeof m.ts==='number'&&isFinite(m.ts))?m.ts:t; j.neuf=true;
        if(m.e[1]>j.prog){ j.prog=m.e[1]; j.progA=t; }
        return;
      }
      case 'choc': { /* (jalon 5) un joueur dit avoir touché `avec`. Retenu si : les chocs sont allumés, les deux roulent encore, même piste, proches, et pas
                        déjà un choc entre ces deux-là à l'instant (les DEUX signalent le même contact : un seul est gardé). Renvoyé aux deux ;
                        un bot ne dévie pas (sa course est enregistrée) : le joueur seul le reçoit. */
        if(!R.chocs||S.phase!=='course'||!j.vivant||!j.e||j.e.length<5)return;
        const k=S.joueurs.get(String(m.avec));
        if(!k||k===j||!k.vivant||!k.e||k.e.length<5){ stats.chocsRefuses++; return; }
        const dx=j.e[2]-k.e[2],dy=j.e[3]-k.e[3],dz=j.e[4]-k.e[4];
        if(j.e[0]!==k.e[0]||dx*dx+dy*dy+dz*dz>R.chocPortee*R.chocPortee){ stats.chocsRefuses++; return; }
        const cle=j.id<k.id?j.id+'|'+k.id:k.id+'|'+j.id;
        if(S.chocs[cle]&&t-S.chocs[cle]<R.chocReposMs){ stats.chocsRefuses++; return; }
        S.chocs[cle]=t; stats.chocs++;
        const c={t:'choc',a:j.id,b:k.id,cote:m.cote<0?-1:1,long:Math.max(-9,Math.min(9,+m.long||0))};
        envoyer(j.ws,c); if(!k.bot)envoyer(k.ws,c);
        return;
      }
      case 'mort': return eliminer(S,j,propre(m.cause||'chute'));
      case 'charge': if(S.phase==='chargement'){ j.charge=true; verifierCharge(S); } return;
      case 'pret': if(S.phase==='attente'){ j.pret=!!m.v; maj(S); } return;
      case 'bot': {
        if(S.hote!==j.id||S.phase!=='attente')return envoyer(ws,{t:'erreur',code:'refuse'});
        if(m.n>0){ if(S.joueurs.size>=R.maxVoitures)return envoyer(ws,{t:'erreur',code:'salle_pleine'}); nouveauJoueur(S,null,{},true); }
        else{ let dernier=null; S.joueurs.forEach(function(x){ if(x.bot)dernier=x; }); if(dernier)S.joueurs.delete(dernier.id); }
        nommerBots(S); return maj(S);
      }
      case 'lancer': {
        if(S.hote!==j.id||S.phase!=='attente')return envoyer(ws,{t:'erreur',code:'refuse'});
        const refus=lancer(S); if(refus)envoyer(ws,{t:'erreur',code:refus});
        return;
      }
      case 'retour': if(S.hote===j.id&&S.phase==='fin')retour(S); else envoyer(ws,{t:'erreur',code:'refuse'}); return;
      case 'quitter': return sortir(S,j);
    }
  }

  /* ----- LE JEU SERVI PAR LE MÊME PORT (R.jeu : le dossier VERSION PRINCIPALE) : une seule adresse pour la page et pour la salle, donc un seul
     tunnel, et le jeu trouve son serveur tout seul (MULTI.adresse). sw.js n'est PAS servi : pas de cache de service worker entre deux essais. ----- */
  const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.ico':'image/x-icon','.mp3':'audio/mpeg','.ogg':'audio/ogg','.wav':'audio/wav','.m4a':'audio/mp4','.mp4':'video/mp4','.webm':'video/webm','.woff':'font/woff','.woff2':'font/woff2','.ttf':'font/ttf','.wasm':'application/wasm','.glb':'model/gltf-binary','.bin':'application/octet-stream','.txt':'text/plain; charset=utf-8'};
  const COMPRESSIBLE={'.html':1,'.js':1,'.css':1,'.json':1,'.webmanifest':1,'.svg':1,'.txt':1},GZ=new Map();
  function compresse(fichier,etiq,suite){
    const g=GZ.get(fichier);
    if(g&&g.etiq===etiq){ if(g.buf)return suite(g.buf); g.file.push(suite); return; }
    const e={etiq:etiq,buf:null,file:[suite]}; GZ.set(fichier,e);
    const rate=function(){ if(GZ.get(fichier)===e)GZ.delete(fichier); const F=e.file; e.file=[]; F.forEach(function(x){ x(null); }); };
    fs.readFile(fichier,function(err,d){ if(err)return rate();
      zlib.gzip(d,{level:6},function(err2,z){ if(err2)return rate(); e.buf=z; const F=e.file; e.file=[]; F.forEach(function(x){ x(z); }); }); });
  }
  function servirJeu(req,res){
    if(!R.jeu||(req.method!=='GET'&&req.method!=='HEAD')){ res.writeHead(404); return res.end(); }
    let chemin; try{ chemin=decodeURIComponent(String(req.url).split('?')[0]); }catch(e){ res.writeHead(400); return res.end(); }
    if(chemin.charAt(chemin.length-1)==='/')chemin+='index.html';
    const fichier=path.normalize(path.join(R.jeu,chemin));
    if(fichier.indexOf(R.jeu+path.sep)!==0||(!R.avecSW&&path.basename(fichier)==='sw.js')){ res.writeHead(404); return res.end(); }
    fs.stat(fichier,function(err,st){
      if(err||!st.isFile()){ res.writeHead(404); return res.end(); }
      const tete={'Content-Type':TYPES[path.extname(fichier).toLowerCase()]||'application/octet-stream','Content-Length':st.size,'Cache-Control':'no-cache'};
      const plage=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range||''); /* les sons et les films demandent des plages (Safari) */
      if(plage&&(plage[1]||plage[2])){
        let a=plage[1]?+plage[1]:Math.max(0,st.size-(+plage[2])),b=plage[1]&&plage[2]?Math.min(+plage[2],st.size-1):st.size-1;
        if(a>b||a>=st.size){ res.writeHead(416,{'Content-Range':'bytes */'+st.size}); return res.end(); }
        tete['Content-Range']='bytes '+a+'-'+b+'/'+st.size; tete['Content-Length']=b-a+1; tete['Accept-Ranges']='bytes';
        res.writeHead(206,tete); if(req.method==='HEAD')return res.end(); return fs.createReadStream(fichier,{start:a,end:b}).pipe(res);
      }
      /* (jalon 6, le tunnel) le fichier n'a pas changé depuis la dernière visite : rien n'est renvoyé */
      const etiq='W/"'+st.size+'-'+Math.round(st.mtimeMs)+'"'; tete['ETag']=etiq;
      if(req.headers['if-none-match']===etiq){ res.writeHead(304,{'ETag':etiq,'Cache-Control':'no-cache'}); return res.end(); }
      const entier=function(){ tete['Accept-Ranges']='bytes'; res.writeHead(200,tete); if(req.method==='HEAD')return res.end(); fs.createReadStream(fichier).pipe(res); };
      /* le texte part compressé (index.html : 13,5 Mo → ~3 Mo), compressé une fois puis gardé en mémoire tant que le fichier ne change pas */
      if(COMPRESSIBLE[path.extname(fichier).toLowerCase()]&&st.size>1024&&st.size<64*1024*1024&&/\bgzip\b/.test(String(req.headers['accept-encoding']||''))){
        return compresse(fichier,etiq,function(buf){
          if(!buf)return entier();
          tete['Content-Encoding']='gzip'; tete['Vary']='Accept-Encoding'; tete['Content-Length']=buf.length;
          res.writeHead(200,tete); if(req.method==='HEAD')return res.end(); res.end(buf);
        });
      }
      entier();
    });
  }

  /* ----- les prises ----- */
  const serveur=http.createServer(function(req,res){
    if(req.url==='/sante'){
      let n=0; salles.forEach(function(S){ n+=S.joueurs.size; });
      res.writeHead(200,{'Content-Type':'application/json','Access-Control-Allow-Origin':'*','Cache-Control':'no-store'});
      return res.end(JSON.stringify({ok:true,salles:salles.size,voitures:n,prises:wss.clients.size,depuisS:Math.round((Date.now()-stats.depuis)/1000),recus:stats.recus,envoyes:stats.envoyes,refuses:stats.refuses}));
    }
    servirJeu(req,res);
  });
  const wss=new WebSocketServer({server:serveur,maxPayload:R.maxOctets});
  wss.on('connection',function(ws,req){
    if(R.origines.length&&R.origines.indexOf(req.headers.origin)<0){ ws.close(1008,'origine'); return; }
    if(wss.clients.size>R.maxPrises){ ws.close(1013,'plein'); return; }
    ws.j=null; ws.S=null; ws.coeur=true; ws.fenetreA=Date.now(); ws.fenetreN=0;
    ws.on('pong',function(){ ws.coeur=true; });
    ws.on('message',function(d,binaire){ if(!binaire)try{ recu(ws,d.toString()); }catch(e){ dire('ERREUR',e&&e.stack||e); } });
    ws.on('close',function(){ coupe(ws); });
    ws.on('error',function(){});
  });
  /* LA CADENCE DU RELAIS NE DÉPEND PAS DE L'HORLOGE DE WINDOWS. MESURÉ (tests/charge.cjs, 10/12) : sans programme qui affine l'horloge du système
     (un navigateur ouvert le fait), un setInterval de 66 ms bat toutes les 78 ms (5 × 15,6) : 12,8 paquets/s au lieu de 15. On bat donc plus
     souvent et on relaie quand l'heure est venue : la moyenne reste à 1000/tickMs quel que soit le grain de l'horloge. */
  let tickA=Date.now()+R.tickMs;
  const horlogeTick=setInterval(function(){ const n=Date.now(); if(n+4<tickA)return; tickA=Math.max(tickA+R.tickMs,n+R.tickMs/2); tick(); },Math.max(4,Math.floor(R.tickMs/5)));
  const horlogeCoeur=setInterval(function(){
    wss.clients.forEach(function(ws){ if(!ws.coeur){ ws.terminate(); return; } ws.coeur=false; try{ws.ping();}catch(e){} });
  },R.coeurMs);

  function fermer(){
    clearInterval(horlogeTick); clearInterval(horlogeCoeur);
    salles.forEach(function(S){ clearTimeout(S.minuterie); }); salles.clear();
    wss.clients.forEach(function(ws){ try{ws.terminate();}catch(e){} });
    return new Promise(function(ok){ wss.close(function(){ serveur.close(function(){ ok(); }); }); });
  }
  return new Promise(function(ok,ko){
    serveur.once('error',ko);
    serveur.listen(R.port,function(){ ok({port:serveur.address().port,fermer:fermer,salles:salles,stats:stats,reglages:R}); });
  });
}

module.exports={demarrer:demarrer,REGLAGES:REGLAGES};
if(require.main===module){
  demarrer().then(function(s){
    console.log('CASH CAR multijoueur : à l\'écoute sur le port '+s.port+' (santé : /sante)'+(s.reglages.jeu?' — le jeu : http://localhost:'+s.port+'/':''));
    /* les bots : ce qui est chargé, et si les traces datent d'une autre version du jeu que celle servie (une trace ne vaut que sur SA piste) */
    const L=BOTS.routes(); let v=null; try{ v=(fs.readFileSync(path.join(s.reglages.jeu,'sw.js'),'utf8').match(/cashcar-v\d+/)||[null])[0]; }catch(e){}
    if(!L.length)console.log('  bots : aucune trace dans '+BOTS.dossier()+' — ils rouleront tout droit, hors de la route (outils/multi/enregistrer-bot.cjs en fabrique)');
    else{
      console.log('  bots : '+L.length+' route(s) enregistrée(s), '+L.reduce(function(n,r){ return n+r.bots.length; },0)+' courses — '+L.map(function(r){ return r.carte+' ('+r.bots.length+')'; }).join(', '));
      const vieux=L.filter(function(r){ return v&&r.jeu&&r.jeu!==v; });
      if(vieux.length)console.log('  ⚠ bots : '+vieux.length+' route(s) enregistrée(s) sur '+vieux[0].jeu+', le jeu servi est '+v+' — si les pistes ont changé depuis, les bots sortiront de la route : `node tests/bots-traces.cjs` le dit');
    }
  })
    .catch(function(e){ console.error('CASH CAR multijoueur : démarrage impossible —',e.message); process.exit(1); });
}
