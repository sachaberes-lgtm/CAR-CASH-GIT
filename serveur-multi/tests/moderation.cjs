/* ===== LE TEST DE LA MODÉRATION (2026-12-15, règle 1.2 d'Apple) =====
   `node tests/moderation.cjs` : les listes de mots du serveur et du jeu sont les mêmes ; le filtre refuse ce qu'il faut sans gêner les pseudos ordinaires ;
   un pseudo sale devient JOUEUR ; deux signalements dans une salle renomment le pilote pour tous ; trois adresses en 24 h l'excluent 24 h ; un exclu
   ne rentre plus. Sort avec 0 si tout est vert. */
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const WebSocket=require('ws');
const MOD=require('../moderation.cjs');
const {demarrer}=require('../serveur.cjs');
let verts=0,total=0;
const controle=function(nom,ok,detail){ total++; if(ok)verts++; console.log('  '+(ok?'OK  ':'RATÉ')+' '+nom+(detail?' — '+detail:'')); };
const attendre=function(ms){ return new Promise(function(r){ setTimeout(r,ms); }); };

/* 1. les deux copies des listes */
const src=fs.readFileSync(path.join(__dirname,'..','..','code','multi','multi-moderation.js'),'utf8');
const tire=function(nom){ const m=new RegExp(nom+':(\\[[^\\]]*\\])').exec(src); return m?vm.runInNewContext(m[1]):null; };
const jM=tire('MOTS'),jS=tire('SEULS');
controle('MOTS : la même liste dans le jeu et sur le serveur',JSON.stringify(jM)===JSON.stringify(MOD.MOTS),jM?jM.length+' / '+MOD.MOTS.length:'introuvable');
controle('SEULS : la même liste dans le jeu et sur le serveur',JSON.stringify(jS)===JSON.stringify(MOD.SEULS),jS?jS.length+' / '+MOD.SEULS.length:'introuvable');

/* 2. le filtre */
const propres=['LEO','UNIQUE','TECHNIQUE','PANIQUE','CONDUCTEUR','SACHA161','EN RETARD','PEDALEUR','BOSS','LA FUSEE','JOUEUR','DRAPEAU','SCONE','NIGHTRIDER','VIOLETTE','CULTURE','TURBO'];
const sales=['C0NNARD','FUUUCK','SAL0PE','PUTE','LE CON','N1QUE TA','NTM','PD','fdp','H1TLER','ENCULÉ','B1TE','KYS','sex','P.U.T.A.I.N'];
const fp=propres.filter(MOD.sale),rates=sales.filter(function(p){ return !MOD.sale(p); });
controle('le filtre laisse passer les pseudos ordinaires',!fp.length,fp.join(', '));
controle('le filtre refuse les insultes, même déguisées',!rates.length,rates.join(', '));

/* 3. le modérateur seul : renommer à deux, exclure à trois adresses */
{
  const lignes=[],M=MOD.moderateur({fichier:null,webhook:'',bannis:'MECHANT',dire:function(t){ lignes.push(t); }});
  controle('BANNIS : un pseudo banni devient JOUEUR',M.pseudo('Méchant')==='JOUEUR'&&M.pseudo('GENTIL')==='GENTIL');
  const cible={id:'j1',pseudo:'TOTO',ip:'1.1.1.1'};
  const r1=M.signaler('ABCD',{id:'j2',pseudo:'A',ip:'2.2.2.2'},cible,'pseudo');
  const r2=M.signaler('ABCD',{id:'j3',pseudo:'B',ip:'3.3.3.3'},cible,'pseudo');
  controle('un seul signalement ne renomme pas ; deux le font',!r1.renomme&&r2.renomme);
  controle('deux adresses n\'excluent pas',!r2.exclu&&!M.exclu('1.1.1.1'));
  const r3=M.signaler('EFGH',{id:'j9',pseudo:'C',ip:'4.4.4.4'},Object.assign({},cible,{id:'j7'}),'autre');
  controle('trois adresses en 24 h excluent 24 h',r3.exclu&&M.exclu('1.1.1.1')&&!M.exclu('2.2.2.2'));
  controle('chaque signalement est écrit dans le journal',lignes.filter(function(l){ return l.indexOf('[SIGNALEMENT] {')===0; }).length===3);
  controle('un bot signalé est noté, sans suite',!M.signaler('ABCD',{id:'j2',ip:'2.2.2.2'},{id:'b1',pseudo:'XX',bot:true},'triche').renomme);
}

/* 4. le vrai serveur */
(async function(){
  const S=await demarrer({port:0,silence:true,journal:null,signalements:null,webhook:'',coeurMs:30000});
  const url='ws://127.0.0.1:'+S.port;
  const client=function(){ return new Promise(function(ok,ko){ const w=new WebSocket(url); const c={w:w,msgs:[]};
    w.on('message',function(d){ try{ c.msgs.push(JSON.parse(d.toString())); }catch(e){} }); w.on('open',function(){ ok(c); }); w.on('error',ko); }); };
  const dire=function(c,o){ c.w.send(JSON.stringify(Object.assign({v:1},o))); };
  const dernier=function(c,t){ for(let i=c.msgs.length-1;i>=0;i--)if(c.msgs[i].t===t)return c.msgs[i]; return null; };
  try{
    const A=await client(),B=await client(),C=await client();
    dire(A,{t:'creer',pseudo:'SALOPE',voiture:0}); await attendre(300);
    const bA=dernier(A,'bienvenue'); const code=bA&&bA.salle&&bA.salle.code;
    controle('un pseudo sale arrive JOUEUR chez tout le monde',!!bA&&bA.salle.joueurs.some(function(j){ return j.id===bA.id&&j.pseudo==='JOUEUR'; }));
    dire(B,{t:'rejoindre',code:code,pseudo:'TOTO',voiture:0}); dire(C,{t:'rejoindre',code:code,pseudo:'TITI',voiture:0}); await attendre(300);
    const idB=dernier(B,'bienvenue').id;
    dire(A,{t:'signaler',id:idB,raison:'pseudo'}); await attendre(200);
    controle('le signaleur reçoit « signale »',!!dernier(A,'signale'));
    const s1=dernier(C,'salle'); controle('après un signalement, TOTO reste TOTO',!!s1&&s1.joueurs.some(function(j){ return j.id===idB&&j.pseudo==='TOTO'; }));
    dire(C,{t:'signaler',id:idB,raison:'pseudo'}); await attendre(300);
    const s2=dernier(A,'salle'); controle('après deux signalements, TOTO devient JOUEUR pour tous',!!s2&&s2.joueurs.some(function(j){ return j.id===idB&&j.pseudo==='JOUEUR'; }));
    dire(A,{t:'signaler',id:'zz',raison:'pseudo'}); await attendre(100);
    controle('signaler un inconnu ne casse rien',A.w.readyState===1);
    [A,B,C].forEach(function(c){ try{ c.w.close(); }catch(e){} });
  }catch(e){ controle('le scénario du serveur',false,e.message); }
  await S.fermer();
  console.log((verts===total?'TOUT VERT':'⚠ '+(total-verts)+' RATÉ(S)')+' : '+verts+' / '+total);
  process.exit(verts===total?0:1);
})();
