/* ===== LE TEST DES TROIS SECONDES DU PORTAIL (2026-12-13, Sacha : « comme ça, il n'y a pas de jaloux ») : node tests/portail-bots.cjs =====
   Hors ligne, sans serveur ni jeu. Un joueur reste 3 s pile sous le voile aux trois feux à chaque portail (MULTI.PF.DUREE, code/multi/multi-portail.js) ;
   un bot doit rester figé le même temps (bots.cjs, tenirPortails). Sur TOUTES les traces de serveur-multi/bots/, à tous les paliers :
     1. le fichier brut ne s'arrête jamais au portail (la mesure de départ : 0 s) et n'est pas modifié par la lecture ;
     2. le pilote strict (BOTS.pilote) : à chaque changement de zone, la pose reste la même 3,0 s (± 0,1 s), et la suite de la course est exactement celle du
        fichier, 3 000 ms plus tard par portail passé ;
     3. le pilote à relais (BOTS.course, celui du serveur) : pareil, à des cadences de 0,97 à 1,03 et sous des chocs (secoue) — ni un style ni un choc ne
        raccourcit ou n'allonge les 3 s ; un bot qui change de trace en route ne s'arrête pas une seconde fois, ni ailleurs qu'à un portail. */
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const BOTS=require('../bots.cjs');
const ATTENDU=3000,TOL=100,PAS=20; /* ms ; PAS : l'horloge du test, plus fine que le battement du serveur (66 ms) pour mesurer le pilote lui-même */
let verts=0,total=0; const controle=function(nom,ok,d){ total++; if(ok)verts++; console.log('  '+(ok?'OK  ':'RATÉ')+' '+nom+(d?' — '+d:'')); };
const sha=function(f){ return crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex'); };
const stat=function(L){ const a=L.slice().sort(function(x,y){ return x-y; }); return a.length?{n:a.length,min:a[0],med:a[a.length>>1],max:a[a.length-1]}:{n:0,min:0,med:0,max:0}; };
const memePlace=function(a,b){ return a[2]===b[2]&&a[3]===b[3]&&a[4]===b[4]; };

/* ----- 1. les fichiers bruts : combien de temps figé après le changement de zone ? ----- */
const D=BOTS.dossier(),noms=fs.readdirSync(D).filter(function(n){ return /\.json$/i.test(n); }).sort(),avant={},bruts={};
const figeBrut=[]; let portailsBruts=0;
for(const n of noms){
  avant[n]=sha(path.join(D,n));
  const d=JSON.parse(fs.readFileSync(path.join(D,n),'utf8')); bruts[n]=d;
  for(const b of d.bots)for(let i=1;i<b.e.length;i++){
    if(b.e[i][0]===b.e[i-1][0])continue; portailsBruts++;
    let k=i; while(k<b.e.length-1&&Math.hypot(b.e[k+1][2]-b.e[k][2],b.e[k+1][3]-b.e[k][3],b.e[k+1][4]-b.e[k][4])<.3)k++;
    figeBrut.push(b.t[k]-b.t[i]);
  }
}
const sB=stat(figeBrut);
console.log('LES FICHIERS : '+noms.length+' routes, '+portailsBruts+' passages de portail ; figé dans l\'enregistrement : '+sB.min+' à '+sB.max+' ms (médiane '+sB.med+')');

/* un pilote suivi à l'horloge du test : rend les arrêts vus {zone, duree, portail} — portail : l'arrêt commence-t-il par un changement de zone ? */
function suivre(etat,finMs,chaqueTic){
  const arrets=[]; let prec=null,cour=null,zones=0,mort=null;
  for(let tc=0;tc<=finMs;tc+=PAS){
    if(chaqueTic)chaqueTic(tc);
    const x=etat(tc); if(x.mort){ mort=tc; break; }
    const e=x.e;
    if(prec){
      const change=e[0]!==prec.e[0]; if(change)zones++;
      if(cour&&!memePlace(e,cour.e)){ cour.duree=tc-cour.t0; arrets.push(cour); cour=null; }
      if(!cour&&(change||(memePlace(e,prec.e)&&tc>prec.t0lance)))cour={e:e,t0:change?tc:tc-PAS,portail:change,zone:e[0]};
    }
    prec={e:e,t0lance:prec?prec.t0lance:0};
  }
  if(cour)cour.coupe=true; /* mort (ou fin du suivi) pendant l'arrêt : sa durée ne se juge pas */
  return {arrets:arrets,zones:zones,mort:mort,enCours:cour};
}

const routes=BOTS.routes();
/* ----- 2. le pilote strict : 3 s à chaque portail, la suite du fichier décalée de 3 000 ms par portail ----- */
{
  const durees=[]; let nPortails=0,nZones=0,ecartMax=0,nCompares=0,horsPortail=0,traces=0,dureeFausse=0;
  for(const r of routes){
    const brut=bruts[r.fichier];
    r.bots.forEach(function(b,ib){
      traces++;
      const p=BOTS.pilote({graine:r.graine,carte:r.carte,palier:r.palier,index:0,trace:ib,retard:0});
      const S=suivre(p.etat,b.duree+1000);
      nZones+=S.zones;
      for(const a of S.arrets){ if(a.portail){ nPortails++; durees.push(a.duree); } else if(a.duree>ATTENDU-TOL-1000&&a.duree<ATTENDU+TOL+1000)horsPortail++; }
      /* la suite de la course : le relevé k du fichier se retrouve à t[k] + 3 000 × (portails passés avant lui) */
      const o=brut.bots.find(function(x){ return String(x.nom||'bot')===b.nom&&x.e.length+b.portails.length===b.e.length; });
      if(!o)return;
      if(b.duree!==o.duree+ATTENDU*b.portails.length)dureeFausse++;
      let passes=0;
      for(let k=0;k<o.e.length;k+=7){
        /* les portails passés avant le relevé k : ceux dont l'arrivée (dans le fichier) est à k ou avant */
        while(passes<b.portails.length&&b.portails[passes].arr-ATTENDU*passes<=o.t[k])passes++;
        const x=p.etat(o.t[k]+ATTENDU*passes); if(x.mort)continue;
        if(passes&&o.t[k]===b.portails[passes-1].arr-ATTENDU*(passes-1))continue; /* le relevé d'arrivée lui-même : la fin du palier, jugée plus haut */
        if(x.e[0]!==o.e[k][0])continue; /* le relevé « périmé » du fichier (zone tournée, coordonnées de l'ancienne piste) : rendu à l'ancienne zone */
        /* la position seulement : la distance e[1] des vieilles courses est refaite à la lecture (redresser, le bond du portail) */
        nCompares++; const dd=Math.hypot(x.e[2]-o.e[k][2],x.e[3]-o.e[k][3],x.e[4]-o.e[k][4]); if(dd>ecartMax)ecartMax=dd;
      }
    });
  }
  const s=stat(durees);
  console.log('LE PILOTE STRICT : '+traces+' courses, '+nPortails+' portails');
  controle('les fichiers ne s\'arrêtent pas au portail (la mesure de départ)',sB.n>0&&sB.max<500,sB.n+' passages, figé au plus '+sB.max+' ms');
  controle('chaque changement de zone ouvre un arrêt',nPortails>0&&nPortails===nZones,nPortails+' arrêts pour '+nZones+' changements de zone');
  controle('figé 3,0 s (± 0,1 s) à chaque portail',s.n>0&&s.min>=ATTENDU-TOL&&s.max<=ATTENDU+TOL,'de '+s.min+' à '+s.max+' ms (médiane '+s.med+')');
  controle('la durée de la course : celle du fichier + 3 000 ms par portail',dureeFausse===0,dureeFausse+' courses fausses');
  controle('la suite de la course est celle du fichier, 3 000 ms plus tard par portail',nCompares>1000&&ecartMax<.02,nCompares+' relevés comparés, écart max '+ecartMax.toFixed(3)+' m');
  controle('aucun arrêt de ~3 s ailleurs qu\'à un portail',horsPortail===0,horsPortail+' arrêts');
}

/* ----- 3. le pilote à relais (celui du serveur) : cadences, chocs, changements de trace ----- */
{
  const durees=[],parCadence={lent:[],juste:[],vif:[]}; let nZones=0,nPortails=0,nRelais=0,nChocs=0,horsPortail=0,courses=0,doubles=0;
  let graine=20261213; const alea=function(){ graine=(Math.imul(graine,1664525)+1013904223)>>>0; return graine/4294967296; };
  for(const r of routes){
    const classes=Array.from(new Set(r.bots.map(function(b){ return b.classe; }))).filter(Boolean);
    for(const cl of (classes.length?classes:[null])){
      for(let essai=0;essai<3;essai++){
        courses++;
        const C=BOTS.course({graine:r.graine,carte:r.carte,palier:r.palier,classe:cl});
        const L=cl?BOTS.deClasse(r,cl):r.bots.map(function(_,i){ return i; }),P=[];
        for(let i=0;i<7;i++){ const cad=[.97,1,1.03][i%3]; const p=C.pilote({id:'b'+i,trace:L[(i+essai*3)%L.length],retard:300+i*300,cadence:cad,chuteA:Infinity}); p._cad=cad; P.push(p); }
        /* tous les pilotes d'une course avancent ensemble (un relais regarde où sont les autres) */
        const S=P.map(function(){ return {prec:null,cour:null,zones:0,arrets:[]}; });
        for(let tc=0;tc<=900000;tc+=PAS){
          let vivants=0;
          P.forEach(function(p,i){
            if(p.mort)return;
            if(alea()<.0006){ p.secoue(tc,alea()<.5?1000:550,alea()<.5?.6:.82); nChocs++; } /* un choc toutes les ~30 s, comme serveur.cjs */
            const x=p.etat(tc); if(x.mort){ if(S[i].cour)S[i].cour=null; return; }
            vivants++; const e=x.e,s=S[i];
            if(s.prec&&tc>p.retard+PAS){
              const change=e[0]!==s.prec[0]; if(change)s.zones++;
              if(s.cour&&!memePlace(e,s.cour.e)){ s.cour.duree=tc-s.cour.t0; s.arrets.push(s.cour); s.cour=null; }
              if(!s.cour&&(change||memePlace(e,s.prec)))s.cour={e:e,t0:change?tc:tc-PAS,portail:change,cad:p._cad};
            }
            s.prec=e;
          });
          if(!vivants)break;
        }
        P.forEach(function(p,i){
          nRelais+=p.nRelais; nZones+=S[i].zones; let np=0;
          for(const a of S[i].arrets){
            if(a.portail){ np++; nPortails++; durees.push(a.duree); parCadence[a.cad<1?'lent':a.cad>1?'vif':'juste'].push(a.duree); }
            else if(a.duree>1000)horsPortail++;
          }
          if(np>S[i].zones)doubles++;
        });
      }
    }
  }
  const s=stat(durees);
  console.log('LE PILOTE À RELAIS : '+courses+' courses de 7 bots, '+nPortails+' portails, '+nRelais+' changements de trace, '+nChocs+' chocs');
  controle('chaque changement de zone ouvre un arrêt',nPortails>0&&nPortails>=nZones-courses,nPortails+' arrêts pour '+nZones+' changements de zone (un bot mort pendant l\'arrêt ne compte pas)');
  controle('figé 3,0 s (± 0,1 s) à chaque portail',s.n>0&&s.min>=ATTENDU-TOL&&s.max<=ATTENDU+TOL,'de '+s.min+' à '+s.max+' ms (médiane '+s.med+')');
  for(const k of ['lent','juste','vif']){ const q=stat(parCadence[k]); controle('  cadence '+(k==='lent'?'×0,97':k==='vif'?'×1,03':'×1')+' : les mêmes 3 s',q.n>0&&q.min>=ATTENDU-TOL&&q.max<=ATTENDU+TOL,q.n+' portails, de '+q.min+' à '+q.max+' ms'); }
  controle('des changements de trace ont eu lieu (le relais tourne toujours)',nRelais>courses,nRelais+' relais');
  controle('aucun arrêt de plus d\'une seconde ailleurs qu\'à un portail (pas de second arrêt après un relais)',horsPortail===0&&doubles===0,horsPortail+' arrêts, '+doubles+' bots arrêtés plus souvent que de portails');
}

/* ----- les fichiers n'ont pas bougé ----- */
controle('les fichiers de traces ne sont pas modifiés',noms.every(function(n){ return sha(path.join(D,n))===avant[n]; }),noms.length+' fichiers');
console.log(verts===total?'TOUT VERT : '+verts+'/'+total:'RATÉ : '+verts+'/'+total); process.exit(verts===total?0:1);
