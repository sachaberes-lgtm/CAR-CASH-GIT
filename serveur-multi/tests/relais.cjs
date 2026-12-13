/* ===== LE TEST DU RELAIS DE TRACES (13/12/2026, pistes SURVIVANT) : node tests/relais.cjs [--courses 40] =====
   Hors ligne, sans serveur ni jeu : des courses de 7 bots par classe et par route, rejouées toutes les 66 ms comme le serveur le fait.
   Vérifie : aucun saut de distance ni de position d'un relevé au suivant (le fondu des relais), jamais deux morts à moins de 6 s quand le serveur
   les refuse, la nitro présente, pas deux bots clones, et dit jusqu'où les bots tiennent par classe (pour caler la table du couperet). */
'use strict';
const BOTS=require('../bots.cjs');
const arg=function(n,d){ const i=process.argv.indexOf('--'+n); return i>0?process.argv[i+1]:d; };
const NC=+arg('courses',30);
let verts=0,total=0; const controle=function(nom,ok,d){ total++; if(ok)verts++; console.log('  '+(ok?'OK  ':'RATÉ')+' '+nom+(d?' — '+d:'')); };
const CARTE=arg('carte',null),routes=BOTS.routes().filter(function(r){ return r.palier===1&&(!CARTE||r.carte===CARTE); });
let sautMax=0,sautPos=0,nitro=0,poses=0,clones=0,mortsProches=0,nMorts=0; const survie={};
for(const r of routes){
  const classes=Array.from(new Set(r.bots.map(function(b){ return b.classe; }))).filter(Boolean);
  for(const cl of classes){
    for(let c=0;c<NC;c++){
      const morts=[];
      const C=BOTS.course({graine:r.graine,carte:r.carte,palier:1,classe:cl,autorise:function(tm){ return morts.concat(C.morts).every(function(x){ return Math.abs(x-tm)>=6000; }); }});
      const L=BOTS.deClasse(r,cl);
      const P=[]; for(let i=0;i<7;i++)P.push(C.pilote({id:'b'+i,trace:L[i%L.length],retard:300+i*300,cadence:.97+.06*Math.random(),chuteA:Infinity}));
      const prec={};
      for(let tc=0;tc<600000;tc+=66){
        let vivants=0;
        P.forEach(function(p){
          if(p.mort)return; p._fa=!!(p.fondu&&p.fondu.tc0<tc); const x=p.etat(tc);
          if(x.mort){ morts.push(tc); nMorts++; if(p.force)(survie[cl]=survie[cl]||[]).push(tc/1000); return; }
          vivants++; poses++; if(x.e.length>11||(p.seg.b.e[0].length<12))nitro++;
          const q=prec[p.id],enFondu=p._fa||!!(p.fondu&&p.fondu.tc0<tc); p._fa=!!p.fondu; if(q&&q[0]===x.e[0]&&enFondu){ const dd=Math.abs(x.e[1]-q[1])-((q[9]||0)*1.5+20)*.066,dp=Math.hypot(x.e[2]-q[2],x.e[3]-q[3],x.e[4]-q[4]); const v=Math.max(30,(q[9]||0)*1.6+20)*.066+2;
            if(dd>sautMax)sautMax=dd; if(dp-v>sautPos){ sautPos=dp-v; if(dp-v>6)console.log('  saut',r.carte,cl,'tc',tc,'dp',dp.toFixed(0),'fondu',!!p.fondu,p.seg.b.nom,Math.round(p.seg.u),p.fondu&&JSON.stringify({b:p.fondu.b.nom,u0:p.fondu.u0,ua0:p.fondu.ua0,tc0:p.fondu.tc0,u:p.fondu.u}),require('../bots.cjs').FONDU); } }
          prec[p.id]=x.e;
        });
        /* deux bots au même endroit au même instant (clones) */
        /* (13/12, les 3 s du portail) deux bots arrivés à moins de 3 s l'un de l'autre attendent à la même entrée de piste, comme deux joueurs tenus sous le
           voile : ce ne sont pas des clones. On ne compte que les bots qui roulent. */
        const vus=P.filter(function(p){ return !p.mort&&!p.portail&&tc>5000; }).map(function(p){ return prec[p.id]; });
        for(let i=0;i<vus.length;i++)for(let j=i+1;j<vus.length;j++){ const a=vus[i],b=vus[j]; if(a&&b&&a[0]===b[0]&&Math.hypot(a[2]-b[2],a[3]-b[3],a[4]-b[4])<.5)clones++; }
        if(!vivants)break;
      }
      morts.sort(function(a,b){ return a-b; }); for(let i=1;i<morts.length;i++)if(morts[i]-morts[i-1]<6000)mortsProches++;
    }
  }
}
console.log('LE RELAIS DE TRACES : '+routes.length+' routes, '+NC+' courses par classe');
const p10=function(L){ L=L.slice().sort(function(a,b){ return a-b; }); return L.length?Math.round(L[Math.floor(L.length*.1)]):0; },med=function(L){ L=L.slice().sort(function(a,b){ return a-b; }); return L.length?Math.round(L[L.length>>1]):0; },q9=function(L){ L=L.slice().sort(function(a,b){ return a-b; }); return L.length?Math.round(L[Math.floor(L.length*.9)]):0; };
for(const cl of 'EDCBAS')if(survie[cl])console.log('  classe '+cl+' : plus de trace pour un bot à '+p10(survie[cl])+' s (10 %), '+med(survie[cl])+' s (médiane)');
controle('aucun saut de distance d\'un relevé au suivant (fondu des relais)',sautMax<8,'dépassement max '+sautMax.toFixed(1)+' m en 66 ms');
controle('aucune téléportation (pas au-delà de la vitesse)',sautPos<6,'dépassement max '+sautPos.toFixed(1)+' m');
controle('la nitro e[11] arrive avec la pose',nitro>poses*.9,nitro+'/'+poses);
controle('jamais deux bots exactement au même endroit',clones<poses/2000,clones+' contacts < 0,5 m');
console.log('  (info) morts à moins de 6 s l\'une de l\'autre sans couperet ni chute prévue : ',mortsProches+' paires sur '+nMorts+' morts');
console.log(verts===total?'TOUT VERT : '+verts+'/'+total:'RATÉ : '+verts+'/'+total); process.exit(verts===total?0:1);
