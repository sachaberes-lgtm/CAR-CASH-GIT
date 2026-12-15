/* ===== LA MODÉRATION DU SURVIVANT (2026-12-15, Sacha : « ajoute le filtre, le signalement et le blocage, bien intégrés dans l'app ; tout ce qu'Apple veut ») =====
   La règle 1.2 d'Apple (contenu des joueurs : ici, le PSEUDO, seul texte qu'un joueur montre aux autres — les emotes sont coupées) demande :
     1. un FILTRE de ce qui est publié      → `sale(p)` : un pseudo insultant, haineux ou sexuel est refusé par le jeu et, s'il passe quand même, remplacé ici par JOUEUR ;
     2. un moyen de SIGNALER, suivi sous 24 h → `signaler(...)` : chaque signalement est écrit dans la console (journaux de Render), dans signalements.jsonl,
        et envoyé au WEBHOOK de Sacha s'il est réglé (variable SIGNALEMENT_WEBHOOK : une adresse de webhook Discord ou Slack, reçue sur son téléphone) ;
     3. de quoi BLOQUER un joueur           → côté jeu (code/multi/multi-moderation.js : le pseudo bloqué est masqué sur l'appareil) ;
     4. d'EXCLURE un joueur abusif          → ici : deux signalements de deux joueurs différents dans la même salle = son pseudo devient JOUEUR tout de suite ;
        trois signalements de trois adresses différentes en 24 h = son adresse est exclue 24 h (en mémoire seulement, rien n'est gardé sur disque) ;
        et la liste BANNIS (variable d'environnement, pseudos séparés par des virgules) que Sacha remplit après avoir lu un signalement.
   ⚠ LA LISTE DES MOTS EST AUSSI DANS LE JEU (code/multi/multi-moderation.js, MOD.MOTS et MOD.SEULS) : tests/moderation.cjs vérifie que les deux copies sont identiques.
   On compare des formes NORMALISÉES : capitales, sans accents, chiffres et signes de « leet » remis en lettres (0→O, 1→I, 3→E, 4→A, 5→S, 7→T, 8→B, @→A, $→S),
   puis les lettres répétées réduites à une (FUUUCK → FUCK). MOTS = racines cherchées PARTOUT dans le pseudo ; SEULS = mots courts refusés seulement quand ils
   forment un mot entier du pseudo (CON refusé, CONDUCTEUR accepté). */
'use strict';
const fs=require('fs'),path=require('path'),https=require('https'),crypto=require('crypto');

const MOTS=['ENCULE','SALOPE','SALAUD','PUTAIN','NIKTAMER','NIKSAMER','BATARD','CONARD','CONASE','TAPETE','GOUINE','NEGRE','BOUGNOUL','BICOT','YOUPIN',
  'NAZI','HITLER','SIEGHEIL','FUCK','SHIT','BITCH','CUNT','PUSY','WHORE','SLUT','NIGA','NIGER','NEGRO','FAGOT','RETARDED','PORN','PENIS','VAGIN','BRANLE','TEUB','COUILE',
  'MERDE','PEDOPHIL','PEDOFIL','ASHOLE','DICKHEAD','JIHAD','TERORIST','KILYOURSELF','SUICIDE','ENFOIRE','TRISOMIQUE','CHINETOQUE','SODOMI','PARTOUZE'];
const SEULS=['CON','CONE','PUTE','BITE','CUL','FDP','NTM','TG','FAG','DICK','COCK','RAPE','VIOL','SEX','SEXE','ANAL','KYS','PD','CHATE','SUCE','NEG','NIK','ISIS','NIQUE','PEDALE','MONGOLE'];

const LEET={'0':'O','1':'I','3':'E','4':'A','5':'S','7':'T','8':'B','@':'A','$':'S','!':'I','|':'I','€':'E'};
function forme(s){ /* les capitales sans accents, les signes de leet remis en lettres ; garde les séparateurs (espaces) pour découper les mots */
  return String(s==null?'':s).normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase().replace(/[0-9@$!|€]/g,function(c){ return LEET[c]||c; });
}
function reduit(s){ return s.replace(/[^A-Z]/g,'').replace(/(.)\1+/g,'$1'); } /* les seules lettres, chaque lettre répétée une fois */
const MOTS_R=MOTS.map(reduit),SEULS_R=new Set(SEULS.map(reduit));
/* vrai si le pseudo ne doit pas être montré aux autres */
function sale(p){
  const f=forme(p),tout=reduit(f);
  if(!tout)return false;
  for(const m of MOTS_R)if(tout.indexOf(m)>=0)return true;
  if(SEULS_R.has(tout))return true;
  for(const morceau of f.split(/[^A-Z]+/)){ const r=reduit(morceau); if(r&&SEULS_R.has(r))return true; }
  return false;
}
/* le pseudo tel que les autres le verront : refusé (sale ou banni) = JOUEUR */
function pseudo(p,bannis){
  const s=String(p==null?'':p);
  if(!s||sale(s))return 'JOUEUR';
  if(bannis&&bannis.size&&bannis.has(reduit(forme(s))))return 'JOUEUR';
  return s;
}
function bannisDe(env){ return new Set(String(env||'').split(',').map(function(x){ return reduit(forme(x)); }).filter(Boolean)); }

/* ===== LES SIGNALEMENTS ===== */
function moderateur(o){
  o=o||{};
  const M={
    bannis:bannisDe(o.bannis!=null?o.bannis:process.env.BANNIS),
    fichier:o.fichier===null?null:(o.fichier||process.env.SIGNALEMENTS||path.join(__dirname,'signalements.jsonl')),
    webhook:o.webhook!=null?o.webhook:(process.env.SIGNALEMENT_WEBHOOK||''),
    dire:o.dire||function(){ console.log.apply(console,arguments); },
    parSalle:new Map(),   /* clé salle+cible → Set des signaleurs (ids) : deux = le pseudo devient JOUEUR */
    parIp:new Map(),      /* empreinte de l'adresse de la cible → [{t, de}] des 24 dernières heures : trois signaleurs différents = exclusion */
    exclus:new Map(),     /* empreinte de l'adresse → fin de l'exclusion (ms) */
    n:0
  };
  const JOUR=24*3600*1000;
  /* l'adresse n'est jamais gardée en clair : une empreinte salée, propre à ce démarrage du serveur */
  const sel=crypto.randomBytes(16);
  function emp(ip){ return crypto.createHmac('sha256',sel).update(String(ip||'?')).digest('hex').slice(0,16); }
  M.exclu=function(ip){ const k=emp(ip),f=M.exclus.get(k); if(!f)return false; if(f>Date.now())return true; M.exclus.delete(k); return false; };
  M.pseudo=function(p){ return pseudo(p,M.bannis); };
  /* un signalement : `de` et `cible` = {id, pseudo, ip, bot} ; `salle` = son code ; rend {renomme, exclu} : ce que le serveur doit faire tout de suite */
  M.signaler=function(salle,de,cible,raison){
    const t=Date.now(),r=['pseudo','triche','autre'].indexOf(raison)>=0?raison:'autre';
    M.n++;
    const ligne={quand:new Date(t).toISOString(),salle:salle,raison:r,cible:{pseudo:String(cible.pseudo||''),bot:!!cible.bot,id:cible.id},par:{pseudo:String(de.pseudo||''),id:de.id}};
    M.dire('[SIGNALEMENT] '+JSON.stringify(ligne));
    if(M.fichier){ try{ fs.appendFileSync(M.fichier,JSON.stringify(ligne)+'\n'); }catch(e){ M.dire('[SIGNALEMENT] écriture impossible : '+(e&&e.message)); } }
    if(M.webhook&&/^https:\/\//.test(M.webhook)){
      const msg='⚠ CASH CAR — signalement ('+r+') : « '+ligne.cible.pseudo+' »'+(ligne.cible.bot?' (bot)':'')+' signalé par « '+ligne.par.pseudo+' », salle '+salle+', '+ligne.quand,corps=JSON.stringify({content:msg,text:msg});
      try{ const u=new URL(M.webhook),q=https.request({hostname:u.hostname,path:u.pathname+u.search,method:'POST',headers:{'Content-Type':'application/json','Content-Length':Buffer.byteLength(corps)},timeout:8000},function(rp){ rp.resume(); });
        q.on('error',function(){}); q.on('timeout',function(){ q.destroy(); }); q.end(corps); }catch(e){}
    }
    const rep={renomme:false,exclu:false};
    if(cible.bot)return rep; /* un bot n'a pas d'adresse ni de pseudo tapé : on note, c'est tout */
    const k=salle+'|'+cible.id; let L=M.parSalle.get(k); if(!L){ L=new Set(); M.parSalle.set(k,L); if(M.parSalle.size>5000)M.parSalle.clear(); }
    L.add(de.id); if(L.size>=2)rep.renomme=true;
    const ki=emp(cible.ip); const H=(M.parIp.get(ki)||[]).filter(function(x){ return t-x.t<JOUR; }); H.push({t:t,de:emp(de.ip)}); M.parIp.set(ki,H);
    if(M.parIp.size>20000)M.parIp.clear();
    if(new Set(H.map(function(x){ return x.de; })).size>=3){ M.exclus.set(ki,t+JOUR); rep.exclu=true; M.dire('[SIGNALEMENT] exclusion de 24 h pour « '+ligne.cible.pseudo+' »'); }
    return rep;
  };
  return M;
}

module.exports={MOTS:MOTS,SEULS:SEULS,forme:forme,reduit:reduit,sale:sale,pseudo:pseudo,bannisDe:bannisDe,moderateur:moderateur};
