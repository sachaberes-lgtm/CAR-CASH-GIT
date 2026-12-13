#!/usr/bin/env node
/* ===== QUESTION 2b et 2c, SANS RIEN JOUER : LA VITESSE D'ARRIVEE ET L'ECART A L'AXE DANS LE S DE LA MINE (29/11/2026, session principale) =====
   1. Les epreuves a palier impose (six pilotes, palier 30 et 22) : pour chaque visite de la grotte, la vitesse au sol a l'entree sur la route
      (routes[].vSol, lue par l'epreuve) et, dans les lectures du journal (toutes les 2 s) avant 1 600 m, la vitesse et la nitro. Issue : morte
      dans le S (1 500 a 2 400 m), morte ailleurs, traversee.
   2. Les parties naturelles du pilote machine (un echantillon toutes les 0,11 s) : chaque grotte batie au palier 21 ou plus ; sur 1 000 a 2 600 m,
      la vitesse (rapport a la croisiere du palier), la part du temps nitro allumee, et la suite des ecarts a l'axe aux sommets (lat, en m ; la
      route a 28 m de demi-largeur) : si le pilote corrige trop, ces sommets alternent de signe et grandissent.
   usage (depuis ce dossier) : node arrivee.js    sorties : sorties/arrivee.txt, sorties/arrivee.json */
'use strict';
const fs=require('fs'),path=require('path');
const K=require('./commun'),C9=require(path.join(K.ETUDE,'murs-des-maps-fermees','commun'));
const L=[],say=s=>{L.push(s);console.log(s);},out={epreuves:[],naturel:[]};
const SIX=['machine'].concat(K.VARIANTES);
const S0=1500,S1=2400;
for(const N of [30,22]){const E=K.epreuves(SIX,[N]),V=[];
  for(const e of E)for(const v of e.visites){if(v.carte!=='grotte')continue;
    const issue=v.fin==='morte'?(v.sMort>=S0&&v.sMort<=S1?'morte-S':'morte-ailleurs'):v.fin;
    const av=v.lectures.filter(x=>x.mode==='drive'&&x.s<1600);
    V.push({pilote:e.pilote,graine:e.graine,palier:N,issue,vEntree:v.entree?v.entree.v:null,vPalier:av.length?av[0].vPalier:null,
      vAvant1600:av.length?Math.max(...av.map(x=>x.vSol)):null,nitroAvant1600:av.length?av.filter(x=>x.nitroOn).length+'/'+av.length:null});}
  out.epreuves.push(...V);
  say('\nEPREUVES palier '+N+' (six pilotes) : visites de la grotte');
  for(const is of ['morte-S','morte-ailleurs','traversee','coupee']){const W=V.filter(x=>x.issue===is);if(!W.length)continue;const ve=W.map(x=>x.vEntree).filter(x=>x!=null);
    const nit=W.filter(x=>x.nitroAvant1600).map(x=>x.nitroAvant1600.split('/').map(Number)).reduce((a,b)=>[a[0]+b[0],a[1]+b[1]],[0,0]);
    say('  '+is+' : '+W.length+' visites ; vitesse a l entree mediane '+K.med(ve)+' m/s (1er-3e quart '+K.quart(ve,.25)+'-'+K.quart(ve,.75)+') ; lectures avant 1 600 m nitro allumee '+nit[0]+' sur '+nit[1]);}
  for(const x of V.filter(x=>x.issue==='traversee'))say('    traversee : '+x.pilote+' graine '+x.graine+' vEntree '+x.vEntree+' ; v max lue avant 1 600 m '+x.vAvant1600+' ; nitro '+x.nitroAvant1600);}

say('\nPARTIES NATURELLES DU PILOTE MACHINE : grottes baties au palier 21 ou plus ; tronçon '+1000+' a 2 600 m');
say('graine/route | palier | issue | v/croisiere a 1 000 m, 1 500 m, max 1 500-2 400 | nitro 1 000-1 600 m | sommets de |lat| (m, signe) de 1 000 m a la fin du troncon');
for(const g of C9.partiesDe('machine')){const c=g.partie,pal=C9.palierAuTemps(c),ci=n=>c.cols.indexOf(n),iR=ci('r'),iS=ci('s'),iL=ci('lat'),iK=ci('kmh'),iN=ci('nit'),iM=ci('m');
  c.routes.forEach((r,ri)=>{if(r.carte!=='grotte')return;const E=c.ech.filter(e=>e[iR]===ri);if(!E.length)return;const N=pal(E[0][0]);if(N<21)return;
    const vc=C9.vCroisiere(N),T=E.filter(e=>e[iS]>=1000&&e[iS]<=2600);
    const morts=c.ev.filter(e=>e[1]==='mort'&&e[0]>=E[0][0]&&e[0]<=E[E.length-1][0]+0.5);
    const mS=morts.find(m=>{const dec=c.ev.filter(e=>e[1]==='decol'&&e[0]<=m[0]&&e[0]>=m[0]-3).pop();const s=dec?dec[3]:m[3];return s>=S0&&s<=S1;});
    const issue=mS?'morte-S':(T.length&&T[T.length-1][iS]>=2500?'passe':'morte-avant');
    const vAt=s0=>{const e=T.find(e=>e[iS]>=s0);return e?+(e[iK]/3.6/vc).toFixed(2):null;};
    const Tm=T.filter(e=>e[iS]>=S0&&e[iS]<=S1),vmax=Tm.length?+(Math.max(...Tm.map(e=>e[iK]))/3.6/vc).toFixed(2):null;
    const Tn=T.filter(e=>e[iS]<1600),nit=Tn.filter(e=>e[iN]).length+'/'+Tn.length;
    /* les sommets de lat : un sommet = un extremum local au sol, au-dela de 3 m de l'axe */
    const G=T.filter(e=>e[iM]===0),som=[];
    for(let k=1;k+1<G.length;k++){const a=G[k-1][iL],b=G[k][iL],d=G[k+1][iL];if(Math.abs(b)>3&&((b>=a&&b>d)||(b<=a&&b<d)))som.push([Math.round(G[k][iS]),Math.round(b)]);}
    const o={graine:g.graine,route:ri,palier:N,issue,v1000:vAt(1000),v1500:vAt(1500),vmaxS:vmax,nitro:nit,sommets:som};out.naturel.push(o);
    say(g.graine+'/'+ri+' | '+N+' | '+issue+' | '+o.v1000+', '+o.v1500+', '+vmax+' | '+nit+' | '+som.map(x=>x[0]+':'+x[1]).join(' '));});}
fs.writeFileSync(path.join(__dirname,'sorties','arrivee.json'),JSON.stringify(out,null,1)+'\n');
fs.writeFileSync(path.join(__dirname,'sorties','arrivee.txt'),L.join('\n')+'\n');
