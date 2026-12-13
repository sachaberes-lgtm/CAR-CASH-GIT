/* ===== LE TEST DES CHOCS AVEC DE VRAIS JEUX (jalon 5) =====
   2 vrais jeux sans écran dans une salle dont les chocs sont allumés. Ils partent de deux cases de la grille, tirées au sort (aucun choc au départ),
   prennent chacun leur ligne du côté de sa case (−2,2 m et +2,2 m en travers), puis reviennent tous deux au milieu : ils se touchent.
   Mesuré : aucun choc au départ superposé · des chocs après le rapprochement · chaque choc retenu arrive aux DEUX · ils sont poussés en sens
   opposés, chacun à l'écart de l'autre (sa place en travers 0,5 s après) · un seul choc par contact (les deux le signalent, le serveur en garde un).
     node tests/chocs-reels.cjs [--duree 14]       (priorité basse ; sort avec 0 si tout est vert) */
'use strict';
const path=require('path'),os=require('os'),{fork}=require('child_process');
const {demarrer}=require('../serveur.cjs');
const arg=function(n,d){ const i=process.argv.indexOf('--'+n); return i>0?process.argv[i+1]:d; };
const DUREE=Math.max(8,+arg('duree',14)|0);
try{ os.setPriority(process.pid,os.constants.priority.PRIORITY_BELOW_NORMAL); }catch(e){}
let verts=0,total=0;
const controle=function(nom,ok,detail){ total++; if(ok)verts++; console.log('  '+(ok?'OK  ':'RATÉ')+' '+nom+(detail?' — '+detail:'')); };
const attendre=function(ms){ return new Promise(function(r){ setTimeout(r,ms); }); };

function Jeu(url,nom){
  const c={nom:nom,vus:{},attente:{},err:''};
  c.p=fork(path.join(__dirname,'client-reel.cjs'),[JSON.stringify({url:url,nom:nom,ips:30,cartes:['nuages','ville','espace'],cible:0})],{stdio:['ignore','ignore','pipe','ipc']});
  try{ os.setPriority(c.p.pid,os.constants.priority.PRIORITY_BELOW_NORMAL); }catch(e){}
  c.p.stderr.on('data',function(d){ c.err+=d; });
  c.p.on('message',function(m){ c.vus[m.t]=m; if(c.attente[m.t]){ const f=c.attente[m.t]; delete c.attente[m.t]; f(m); } });
  c.quand=function(t,ms){ if(c.vus[t])return Promise.resolve(c.vus[t]); return new Promise(function(ok,non){ c.attente[t]=ok; setTimeout(function(){ non(new Error(nom+' : pas de « '+t+' » en '+ms+' ms')); },ms); }); };
  c.dire=function(o){ try{ c.p.send(o); }catch(e){} };
  return c;
}

(async function(){
  const S=await demarrer({port:0,chocs:true,cartes:['nuages'],coeurMs:30000,chargeMaxMs:90000,silence:true});
  const url='ws://127.0.0.1:'+S.port,A=Jeu(url,'GAUCHE'),B=Jeu(url,'DROITE');
  let fini=true;
  try{
    await Promise.all([A.quand('charge',240000),B.quand('charge',240000)]);
    A.dire({c:'creer'}); const sa=await A.quand('salle',20000);
    B.dire({c:'rejoindre',code:sa.code}); await B.quand('salle',20000);
    await attendre(500); A.dire({c:'pret'}); B.dire({c:'pret'}); await attendre(500);
    A.dire({c:'lancer'});
    await Promise.all([A.quand('libere',180000),B.quand('libere',180000)]);
    /* 2 s au même endroit, sur la même ligne */
    await attendre(2000);
    delete A.vus.bilan; delete B.vus.bilan; A.dire({c:'bilan'}); B.dire({c:'bilan'});
    const a0=await A.quand('bilan',20000),b0=await B.quand('bilan',20000);
    controle('les chocs sont allumés chez les deux',a0.chocsOn===true&&b0.chocsOn===true);
    controle('départ au même endroit : aucun choc tant qu\'ils ne se sont pas écartés',a0.chocs.length===0&&b0.chocs.length===0&&a0.chocsDits===0&&b0.chocsDits===0,'signalés '+a0.chocsDits+' + '+b0.chocsDits);
    /* (13/12/2026, test-chocs-reels) LA GRILLE : depuis multi-jouabilite, ils ne partent plus au même endroit mais de deux cases de la grille (±4,5 m en travers),
       dans un ordre TIRÉ AU SORT par le serveur (serveur.cjs, S.ordre mélangé). Quand GAUCHE tirait la case de droite, il traversait la route vers −2,2 m pendant
       que DROITE allait à +2,2 m : ils se croisaient et se touchaient VRAIMENT (MESURÉ : GAUCHE fini à +2,89 m, DROITE à −2,53 m, 2 chocs). Chacun prend donc
       la ligne du côté de SA case : k = −1 si GAUCHE est à gauche de DROITE, +1 sinon. Aucun faux choc au portail : il n'est pas franchi pendant ce test. */
    const k=a0.lat<=b0.lat?-1:1;
    console.log('  cases de départ : GAUCHE '+a0.lat.toFixed(2)+' m · DROITE '+b0.lat.toFixed(2)+' m'+(k>0?' (inversées : chacun garde son côté)':''));
    /* chacun sa ligne, puis tous deux au milieu */
    A.dire({c:'ligne',v:2.2*k}); B.dire({c:'ligne',v:-2.2*k}); await attendre(3500);
    delete A.vus.bilan; delete B.vus.bilan; A.dire({c:'bilan'}); B.dire({c:'bilan'});
    const a1=await A.quand('bilan',20000),b1=await B.quand('bilan',20000);
    await attendre(2500);
    delete A.vus.bilan; delete B.vus.bilan; A.dire({c:'bilan'}); B.dire({c:'bilan'});
    const a15=await A.quand('bilan',20000),b15=await B.quand('bilan',20000),n1=a15.chocs.length;
    controle('chacun sur sa ligne, écartés de plus de 2,9 m : aucun choc',a15.chocs.length===a1.chocs.length&&b15.chocs.length===b1.chocs.length&&Math.abs(a1.lat-b1.lat)>2.9&&Math.abs(a15.lat-b15.lat)>2.9,'en travers : '+a15.lat.toFixed(2)+' m et '+b15.lat.toFixed(2)+' m · chocs avant '+a1.chocs.length);
    A.dire({c:'ligne',v:.3*k}); B.dire({c:'ligne',v:-.3*k}); await attendre(Math.max(4,DUREE-8)*1000);
    /* (2026-12-12) on les écarte avant de compter : aucun choc en route entre le bilan des jeux et le compte du serveur */
    A.dire({c:'ligne',v:2.6*k}); B.dire({c:'ligne',v:-2.6*k}); await attendre(2500);
    delete A.vus.bilan; delete B.vus.bilan; A.dire({c:'bilan'}); B.dire({c:'bilan'}); await attendre(700);
    const a2=await A.quand('bilan',20000),b2=await B.quand('bilan',20000);
    const na=a2.chocs.length,nb=b2.chocs.length,st=S.stats;
    console.log('  chocs : retenus par le serveur '+(st.chocs|0)+' · refusés '+(st.chocsRefuses|0)+' · reçus GAUCHE '+na+' / DROITE '+nb+' · signalés GAUCHE '+a2.chocsDits+' / DROITE '+b2.chocsDits);
    controle('en revenant au milieu ils se touchent',na>n1&&nb>n1,'chocs depuis le rapprochement : '+(na-n1));
    controle('chaque choc retenu arrive aux deux',na===nb&&na===(st.chocs|0));
    /* (2026-12-12) un contact peut n'être signalé que par un des deux (l'autre le voit déjà repoussé) : on vérifie qu'aucun contact ne donne DEUX chocs (1 s de protection entre deux) */
    const ecarts=a2.chocs.slice(1).map(function(c,i){ return c.a-a2.chocs[i].a; }),ecMin=ecarts.length?Math.min.apply(null,ecarts):1e9;
    controle('un seul choc par contact (les doublons sont refusés par le serveur)',a2.chocsDits+b2.chocsDits>=(st.chocs|0)&&ecMin>=900,'signalés '+(a2.chocsDits+b2.chocsDits)+' · retenus '+(st.chocs|0)+' · plus court écart entre deux chocs '+(ecarts.length?Math.round(ecMin)+' ms':'—'));
    const pa=a2.chocs[n1],pb=b2.chocs[n1];
    if(pa&&pb){
      controle('ils sont poussés en sens opposés',pa.signe===-pb.signe&&pa.signe!==0,'GAUCHE '+pa.signe+' · DROITE '+pb.signe);
      const da=pa.lat1-pa.lat0,db=pb.lat1-pb.lat0;
      controle('chacun est déplacé du côté de sa poussée (place en travers 0,5 s après le choc)',pa.lat1!=null&&pb.lat1!=null&&da*pa.signe>.25&&db*pb.signe>.25,'GAUCHE '+pa.lat0.toFixed(2)+' → '+(pa.lat1==null?'?':pa.lat1.toFixed(2))+' m · DROITE '+pb.lat0.toFixed(2)+' → '+(pb.lat1==null?'?':pb.lat1.toFixed(2))+' m');
    }else{ controle('ils sont poussés en sens opposés',false,'pas de choc à lire'); controle('chacun s\'écarte de l\'autre',false); }
    controle('aucune panne dans les deux jeux',!A.vus.panne&&!B.vus.panne,(A.vus.panne||B.vus.panne)?String((A.vus.panne||B.vus.panne).m||'').slice(0,160):'');
  }catch(e){ fini=false; console.log('  INTERROMPU : '+e.message+' '+(A.err+B.err).slice(-300)); }
  A.dire({c:'fin'}); B.dire({c:'fin'}); await attendre(500);
  try{ A.p.kill(); B.p.kill(); }catch(e){}
  await S.fermer();
  console.log('RÉSULTAT : '+verts+'/'+total+' contrôles verts'+(fini?'':' (essai interrompu)'));
  process.exit(verts===total&&fini?0:1);
})();
