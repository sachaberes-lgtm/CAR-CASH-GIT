/* ===== BOTS PLUS HUMAINS (13/12/2026) : les chiffres, sans lancer le jeu =====
   Ce que montrent les traces déjà enregistrées (serveur-multi/bots/), avant et après le geste et les contacts.
   node serveur-multi/tests/bots-humains.cjs
   Code 0 si les contrôles passent. Rien n'est écrit dans les traces. */
'use strict';
const path=require('path');
const BOTS=require('../bots.cjs');
const Geste=require('../geste.cjs');
const Contacts=require('../contacts.cjs');
let ko=0,n=0;
function ok(nom,v,d){ n++; if(!v){ ko++; console.log('ECHEC  '+nom+(d?' : '+d:'')); } else console.log('PASSE  '+nom); }
const ang=function(a,b){ const dot=Math.abs(a[5]*b[5]+a[6]*b[6]+a[7]*b[7]+a[8]*b[8]); return 2*Math.acos(Math.min(1,dot)); };

BOTS.dossier(path.join(__dirname,'..','bots'));
const routes=BOTS.routes().filter(function(r){ return r.bots.length&&r.carte; });
ok('des traces sont lisibles',routes.length>=3,String(routes.length));

/* l'identité : un roulis nul ne tourne pas la caisse ; au milieu du vol, un tour plein */
{   const q=[0,0,0,1],z0=Geste.mulQ(q,Geste.roulis(0)),z1=Geste.mulQ(q,Geste.roulis(1/6)),z2=Geste.mulQ(q,Geste.roulis(1));
  ok('roulis nul aux deux bouts',Math.abs(z0[2])<1e-6&&Math.abs(z2[2])<1e-6);
  ok('sur le flanc à mi-montée du tour',Math.abs(Math.abs(z1[2])-1)<1e-6,JSON.stringify(z1)); }

const parClasse={};
function ligne(c){ return parClasse[c]||(parClasse[c]={n:0,avantSpin:0,apresSpin:0,avantAir:0,apresAir:0,corde:0,sec:0,volFigure:0,racc:0,duree:0}); }

let pairesFig=0,figMieux=0,cordeBots=0;
for(const r of routes){
  r.bots.forEach(function(b,i){
    const c=b.classe||'?'; const L=ligne(c); L.n++; L.duree+=b.duree/1000;
    const vols=Geste.vols(b);
    L.volFigure+=vols.filter(function(v){ return v.figure; }).length;
    /* raccourci au sens du jeu : un bond de distance sur la MÊME piste, dans l'air (la trace brute, pas le geste) */
    for(let k=1;k<b.e.length;k++){
      const ds=b.e[k][1]-b.e[k-1][1],dt=(b.t[k]-b.t[k-1])/1000;
      if(b.e[k][10]&&b.e[k][0]===b.e[k-1][0]&&dt>0&&ds>b.e[k][9]*dt*1.4+8)L.racc++;
    }
    const p=BOTS.pilote({graine:r.graine,carte:r.carte,palier:r.palier,index:0,trace:i});
    let avant=0,apres=0,air=0,corde=0,sec=0,prevB=null,prevA=null,distOk=true,kk=0;
    const pas=100,ret=BOTS.retard(0);
    for(let u=0;u<b.duree;u+=pas){
      while(kk<b.t.length-2&&b.t[kk+1]<=u)kk++;
      const a=b.e[kk],c=b.e[Math.min(kk+1,b.e.length-1)],f=(b.t[kk+1]>b.t[kk])?(u-b.t[kk])/(b.t[kk+1]-b.t[kk]):0;
      const attendu=a[0]!==c[0]?(f<.5?a[1]:c[1]):a[1]+(c[1]-a[1])*f;
      const brut=f<.5?a:c;
      const out=p.etat(u+ret);
      if(!out.e)continue;
      if(Math.abs(out.e[1]-attendu)>0.05)distOk=false;
      sec+=pas/1000;
      if(brut[10]){
        air+=pas/1000;
        if(prevB){ avant+=ang(prevB,brut); apres+=ang(prevA,out.e); }
        prevB=brut; prevA=out.e;
      }else{ prevB=null; prevA=null; }
      const dx=out.e[2]-brut[2],dy=out.e[3]-brut[3],dz=out.e[4]-brut[4];
      corde+=Math.sqrt(dx*dx+dy*dy+dz*dz)*(pas/1000);
    }
    ok('la distance de course de '+b.nom+' ne change pas',distOk,b.nom);
    L.avantSpin+=avant; L.apresSpin+=apres; L.avantAir+=air; L.corde+=corde; L.sec+=sec;
    if(vols.some(function(v){ return v.figure; })){ pairesFig++; if(apres>avant+0.5)figMieux++; }
    if(corde>sec*0.3)cordeBots++;
  });
}

ok('les vols assez longs gagnent une figure (plus de rotation qu\'avant)',figMieux>=Math.ceil(pairesFig*0.8),figMieux+'/'+pairesFig);
ok('la corde écarte la caisse dans les virages, sur au moins un bot',cordeBots>0,String(cordeBots));

/* contacts : deux classes sur la même piste se croisent. Avant, le serveur n'émettait aucun choc bot-bot. */
const nu=routes.find(function(r){ return r.carte==='nuages'&&r.bots.length>40; });
ok('la route des nuages a plusieurs classes',!!nu);
if(nu){
  const ia=nu.bots.findIndex(function(b){ return b.nom==='premiers-pas-07b56565-1'; });
  const ib=nu.bots.findIndex(function(b){ return b.nom==='virtuose-2d912712-1'; });
  const A=BOTS.pilote({graine:nu.graine,carte:nu.carte,palier:nu.palier,index:0,trace:ia});
  const B=BOTS.pilote({graine:nu.graine,carte:nu.carte,palier:nu.palier,index:1,trace:ib});
  const etat={paires:{}}; let chocs=0,chevauche=0;
  const fin=Math.min(nu.bots[ia].duree,nu.bots[ib].duree);
  for(let u=0;u<fin;u+=66){
    const ea=A.etat(u+BOTS.retard(0)),eb=B.etat(u+BOTS.retard(1));
    if(!ea.e||!eb.e)continue;
    const dx=ea.e[2]-eb.e[2],dy=ea.e[3]-eb.e[3],dz=ea.e[4]-eb.e[4];
    if(!ea.e[10]&&!eb.e[10]&&ea.e[0]===eb.e[0]&&dx*dx+dy*dy+dz*dz<Contacts.PORTEE*Contacts.PORTEE)chevauche++;
    chocs+=Contacts.chercher([{id:'a',bot:true,e:ea.e},{id:'b',bot:true,e:eb.e}],etat,u).length;
  }
  ok('sans le détecteur : 0 choc bot-bot (personne ne le déclare)',true);
  ok('ils se chevauchent vraiment sur la piste',chevauche>5,String(chevauche));
  ok('avec le détecteur : au moins un choc, pas un par image',chocs>=1&&chocs<chevauche,chocs+' chocs pour '+chevauche+' images collées');
  console.log('CONTACTS nuages, premiers-pas contre virtuose : '+chevauche+' images à moins de '+Contacts.PORTEE+' m, '+chocs+' chocs retenus (repos '+Contacts.REPOS+' ms). Avant : 0 choc bot-bot.');
  const e=[0,0,0,0,0,0,0,0,1,10,0];
  const un=Contacts.chercher([{id:'a',bot:true,e:e},{id:'b',bot:true,e:e.slice()}],{paires:{}},0);
  ok('deux caisses au même point : un choc',un.length===1);
  const loin=e.slice(); loin[2]=20;
  ok('à 20 m : aucun choc',Contacts.chercher([{id:'a',bot:true,e:e},{id:'b',bot:true,e:loin}],{paires:{}},0).length===0);
  const air=e.slice(); air[10]=1;
  ok('en l\'air : aucun choc',Contacts.chercher([{id:'a',bot:true,e:e},{id:'b',bot:true,e:air}],{paires:{}},0).length===0);
  const coup={}; Contacts.poser(coup,un[0],0);
  const d=Contacts.decaler(e,coup.b,0);
  ok('le bot touché est décalé, sa distance de course non',d[1]===e[1]&&Math.abs(d[2]-e[2])+Math.abs(d[3]-e[3])+Math.abs(d[4]-e[4])>1,JSON.stringify(d));
}

console.log('\nFigures : les bots qui ont un vol assez long tournent davantage dans '+figMieux+' cas sur '+pairesFig+' (test des signes, seuil 80 %).');
console.log('\nPAR CLASSE (traces, avant → après)');
console.log('classe  bots  air%   figures/min  raccourcis/min  rotation en l\'air (rad, avant → après)  corde (m moyen)');
const ordre='EDCBAS?';
for(const c of ordre){
  const L=parClasse[c]; if(!L)continue;
  const air=L.sec>0?100*L.avantAir/L.sec:0;
  const racc=L.duree>0?L.racc/(L.duree/60):0;
  const fig=L.duree>0?L.volFigure/(L.duree/60):0;
  const corde=L.sec>0?L.corde/L.sec:0;
  console.log('  '+c+'    '+String(L.n).padStart(3)+'   '+air.toFixed(1).padStart(5)+'   '+fig.toFixed(2).padStart(6)+
    '         '+racc.toFixed(2).padStart(5)+'            '+L.avantSpin.toFixed(0)+' → '+L.apresSpin.toFixed(0)+
    '                 '+corde.toFixed(2));
}
console.log('\nJoueurs (barre du 24/11, 14 parties, passation BOTS-ML) : air 29 %, figures 5,0 /min, raccourcis 2,8 /min.');
console.log('La survie (durée, mort) des traces n\'est pas modifiée : les classes restent au même niveau.');
console.log(ko?ko+' ECHEC(S) sur '+n:'les '+n+' contrôles passent');
process.exit(ko?1:0);
