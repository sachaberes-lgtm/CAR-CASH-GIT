/* ⚠ PÉRIMÉ (24/12/2026) : contrôle les règles du 12/12 ; Sacha les a refaites le 15/12. Le test des règles actuelles : outils/multi/banc-depart-nitro.cjs. */
/* ===== LE TEST DU DÉPART À LA NITRO, AVEC DE VRAIS JEUX (2026-12-12 nuit, Sacha : « ça doit marcher comme Mario Kart : si j'appuie sur nitro dès le 3e feu le
   moteur doit commencer à chauffer et donner un boost, si j'appuie avant ça doit faire un faux départ » — « les figures, ça devrait être double tap » —
   « enlève les pouvoirs en mode multi, on laisse que des fruits qui donnent du nitro ») =====
   3 vrais jeux sans écran (VERSION PRINCIPALE/index.html) dans une salle, une course. Contrôlé :
     · C fait un double tap sur NITRO avant les feux : une figure (un appui seul n'en fait pas) ;
     · A tient NITRO depuis la présentation : FAUX DÉPART au 3e feu (le burnout de Mario Kart : c'est la nitro TENUE trop tôt qui cale), il reste sur place 1 s après le GO, la nitro bloquée, et repart SANS élan ;
     · B appuie au 3e feu et relâche aussitôt (par la touche du jeu, veqDoigt) : le moteur chauffe quand même, DÉPART PARFAIT, 3 s d'élan ;
     · C tape NITRO au 1er feu et relâche aussitôt : rien (12/12 nuit, 3e passe : une tape trop tôt ne coûte plus rien) ;
     · C appuie au 5e feu : la chauffe n'est pas finie, BON DÉPART ;
     · les pouvoirs sont éteints : aucun fruit-pouvoir sur la route, des fruits de nitro à leur place, autant chez tous.
     node tests/depart-nitro.cjs        (priorité basse ; sort avec 0 si tout est vert) */
'use strict';
const path=require('path'),os=require('os'),{fork}=require('child_process');
const {demarrer}=require('../serveur.cjs');
try{ os.setPriority(process.pid,os.constants.priority.PRIORITY_BELOW_NORMAL); }catch(e){}
let verts=0,total=0;
const controle=function(nom,ok,detail){ total++; if(ok)verts++; console.log('  '+(ok?'OK  ':'RATÉ')+' '+nom+(detail?' — '+detail:'')); };
const attendre=function(ms){ return new Promise(function(r){ setTimeout(r,ms); }); };

function Jeu(url,nom){
  const c={nom:nom,vus:{},attente:{},err:'',nEv:0,evs:{}};
  c.p=fork(path.join(__dirname,'client-reel.cjs'),[JSON.stringify({url:url,nom:nom,ips:30,cartes:['nuages','ville','espace'],cible:0})],{stdio:['ignore','ignore','pipe','ipc']});
  try{ os.setPriority(c.p.pid,os.constants.priority.PRIORITY_BELOW_NORMAL); }catch(e){}
  c.p.stderr.on('data',function(d){ c.err+=d; });
  c.p.on('message',function(m){
    if(m.t==='ev'){ const f=c.evs[m.n]; delete c.evs[m.n]; if(f)f(m.v); return; }
    c.vus[m.t]=m; if(c.attente[m.t]){ const f=c.attente[m.t]; delete c.attente[m.t]; f(m); } });
  c.quand=function(t,ms){ if(c.vus[t])return Promise.resolve(c.vus[t]); return new Promise(function(ok,non){ c.attente[t]=ok; setTimeout(function(){ non(new Error(nom+' : pas de « '+t+' » en '+ms+' ms')); },ms); }); };
  c.dire=function(o){ try{ c.p.send(o); }catch(e){} };
  c.ev=function(x){ const n=++c.nEv; return new Promise(function(ok,non){ c.evs[n]=ok; c.dire({c:'ev',n:n,x:x}); setTimeout(function(){ if(c.evs[n]){ delete c.evs[n]; non(new Error(nom+' : ev sans réponse : '+x)); } },20000); }); };
  c.json=async function(x){ const v=await c.ev('JSON.stringify('+x+')'); try{ return JSON.parse(v); }catch(e){ throw new Error(nom+' : '+v); } };
  return c;
}
const ETAT='(function(){ const d=dbgDepart(); return {prete:d.prete,lache:d.lache,dep:d.dep,feux:d.feux,avantGo:d.avantGo,chauffe:d.chauffe,tenu:d.tenu,elan:d.elan,figures:d.figures,etourdi:d.etourdi,bloque:d.bloque,s:d.s,vA:d.vA}; })()';

(async function(){
  const S=await demarrer({port:0,chocs:false,cartes:['nuages'],coeurMs:30000,chargeMaxMs:90000,silence:true,classes:{E:{premier:900000,pas:900000}}});
  const url='ws://127.0.0.1:'+S.port,A=Jeu(url,'A'),B=Jeu(url,'B'),C=Jeu(url,'C'),TOUS=[A,B,C];
  let fini=true;
  try{
    await Promise.all(TOUS.map(function(x){ return x.quand('charge',300000); }));
    A.dire({c:'creer'}); const sa=await A.quand('salle',20000);
    B.dire({c:'rejoindre',code:sa.code}); C.dire({c:'rejoindre',code:sa.code}); await Promise.all([B.quand('salle',20000),C.quand('salle',20000)]);
    await attendre(500); for(const x of TOUS)x.dire({c:'pret'}); await attendre(500);
    A.dire({c:'lancer'});

    /* la présentation : un appui seul, puis un double tap, chez C */
    let e; for(let i=0;i<900;i++){ e=await C.json(ETAT); if(e.prete||e.lache)break; await attendre(100); }
    await C.ev('(function(){ MULTI.D.nitro(true); MULTI.D.nitro(false); return 1; })()'); await attendre(700);
    const f1=(await C.json(ETAT)).figures;
    await C.ev('(function(){ MULTI.D.nitro(true); MULTI.D.nitro(false); setTimeout(function(){ MULTI.D.nitro(true); MULTI.D.nitro(false); },130); return 1; })()'); await attendre(500);
    const eC=await C.json(ETAT);
    controle('avant les feux : un appui seul ne fait rien, un double tap fait une figure',f1===0&&eC.figures===1&&eC.dep==='', 'après un appui : '+f1+' figure · après un double tap : '+eC.figures+' · départ « '+eC.dep+' »');

    /* A tient NITRO dès maintenant, bien avant les feux */
    await A.ev('(MULTI.D.nitro(true),1)');
    /* les feux : A tient toujours, B au 3e (par la touche du jeu, un simple appui), C au 5e */
    const fait={}; let cTape=null,eA0=null,chB=0,chC=0,avantB=null,avantC=null,eA1=null,nB3=null;
    for(let i=0;i<1500;i++){
      const [a,b,c]=await Promise.all(TOUS.map(function(x){ return x.json(ETAT); }));
      if(a.lache&&b.lache&&c.lache)break;
      if(!fait.A&&a.dep==='mauvais'){ fait.A=a.feux; eA1=a; }
      if(!fait.C1&&c.feux>=1&&c.feux<3&&!c.lache){ fait.C1=c.feux; await C.ev('(MULTI.D.nitro(true),MULTI.D.nitro(false),1)'); await attendre(300); cTape=await C.json(ETAT); }
      if(!fait.B&&b.feux>=3&&!b.lache){ fait.B=b.feux; avantB=b.avantGo; await B.ev('(veqDoigt(true),veqDoigt(false),1)'); nB3=await B.json(ETAT); }
      if(!fait.C&&c.feux>=5&&!c.lache){ fait.C=c.feux; avantC=c.avantGo; await C.ev('(MULTI.D.nitro(true),1)'); }
      chB=Math.max(chB,b.chauffe||0); chC=Math.max(chC,c.chauffe||0);
      await attendre(60);
    }
    await Promise.all(TOUS.map(function(x){ return x.quand('libere',60000); }));
    await attendre(250);
    const [a1,b1,c1]=await Promise.all(TOUS.map(function(x){ return x.json(ETAT); }));
    controle('A tient NITRO depuis avant les feux : FAUX DÉPART au 3e feu (burnout)',fait.A===3&&eA1&&eA1.dep==='mauvais','au feu '+fait.A+' · départ « '+(eA1&&eA1.dep)+' »');
    controle('C tape NITRO au 1er feu puis relâche : pas de faux départ',fait.C1>=1&&fait.C1<3&&cTape&&cTape.dep===''&&c1.dep!=='mauvais','tape au feu '+fait.C1+' · aussitôt « '+(cTape&&cTape.dep)+' » · au GO « '+c1.dep+' »');
    controle('A reste sur place après le GO, étourdi, la nitro bloquée',a1.dep==='mauvais'&&a1.etourdi&&a1.bloque&&Math.abs(a1.vA)<1,'étourdi '+a1.etourdi+' · bloquée '+a1.bloque+' · vitesse '+a1.vA);
    controle('B appuie au 3e feu par la touche NITRO du jeu, puis relâche : le moteur chauffe quand même',fait.B===3&&nB3&&!nB3.tenu&&chB>.5,'appui au feu '+fait.B+' ('+avantB+' ms avant le GO) · tenu '+(nB3&&nB3.tenu)+' · chauffe vue jusqu\'à '+chB);
    controle('B : DÉPART PARFAIT, 3 s d\'élan',b1.dep==='parfait'&&b1.vA>a1.vA+10&&b1.elan>2.3,'départ « '+b1.dep+' » · vitesse '+b1.vA+' (A : '+a1.vA+') · élan '+b1.elan+' s');
    controle('C appuie au 5e feu : la chauffe n\'est pas finie, BON DÉPART, un élan plus court',fait.C===5&&c1.dep==='bon'&&chC<.9&&c1.elan>0&&c1.elan<b1.elan-.5,'appui au feu '+fait.C+' ('+avantC+' ms avant le GO) · départ « '+c1.dep+' » · chauffe '+chC+' · élan '+c1.elan+' s');
    await attendre(1500);
    const a2=await A.json(ETAT);
    const [b2,c2]=await Promise.all([B.json(ETAT),C.json(ETAT)]);
    controle('A repart après 1 s d\'étourdissement, SANS élan',!a2.etourdi&&a2.s>a1.s+1&&a2.elan===0,'étourdi '+a2.etourdi+' · '+a1.s+' m → '+a2.s+' m · élan '+a2.elan+' s');
    controle('1,75 s après le GO : B (parfait) est devant C (bon), lui-même devant A (faux départ)',b2.s-b1.s>c2.s-c1.s+3&&c2.s-c1.s>a2.s-a1.s+3,'avance depuis le GO : B '+(b2.s-b1.s).toFixed(1)+' m · C '+(c2.s-c1.s).toFixed(1)+' m · A '+(a2.s-a1.s).toFixed(1)+' m');

    /* les pouvoirs éteints */
    const FR='{actifs:MULTI.P.actifs(),pouvoirs:pickups.filter(function(p){ return p.pow; }).length,nitro:MULTI.P.mes.nitro||0,semes:MULTI.P.mes.semes,fruits:pickups.filter(function(p){ return p.nitro&&p.face===1; }).length}';
    const [pa,pb,pc]=await Promise.all(TOUS.map(function(x){ return x.json(FR); }));
    controle('les pouvoirs sont éteints : aucun fruit-pouvoir sur la route, chez personne',!pa.actifs&&!pb.actifs&&!pc.actifs&&pa.pouvoirs+pb.pouvoirs+pc.pouvoirs===0&&pa.semes+pb.semes+pc.semes===0,'fruits-pouvoirs : '+pa.pouvoirs+' / '+pb.pouvoirs+' / '+pc.pouvoirs);
    controle('à leur place, des fruits de nitro, autant chez tous',pa.nitro>0&&pa.nitro===pb.nitro&&pb.nitro===pc.nitro,'fruits posés à la place des rangées : '+pa.nitro+' / '+pb.nitro+' / '+pc.nitro+' · fruits de nitro sur la route : '+pa.fruits);
  }catch(e){ console.log('  ERREUR : '+e.message); fini=false; }
  for(const x of TOUS){ x.dire({c:'fin'}); if(x.err.trim())console.log('  [stderr '+x.nom+'] '+x.err.trim().split('\n').filter(function(l){ return !/^\s+at /.test(l); }).slice(0,8).join(' | ')); }
  await attendre(400); try{ for(const x of TOUS)x.p.kill(); }catch(e){}
  await S.fermer();
  console.log('RÉSULTAT : '+verts+'/'+total+' contrôles verts'+(fini?'':' (test interrompu)'));
  process.exit(verts===total&&fini?0:1);
})();
