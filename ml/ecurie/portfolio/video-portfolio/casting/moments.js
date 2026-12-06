/* ===== LE DETECTEUR DE MOMENTS (6/12/2026, session casting de la video portfolio : « ecris un detecteur de moments (depassements, vols a
   plusieurs, croisements en l'air, voitures qui passent les unes sous les autres, raccourcis, figures, atterrissages) qui note une graine quand
   plusieurs courses y sont superposees ») =====
   Il lit des PARTIES (format cashcar-jeurec-1 : l'enregistrement du jeu, ~9 echantillons par seconde, positions x y z, et ses evenements) jouees
   sur la MEME graine, les pose sur une meme horloge (pas de 0,1 s) et cherche ce qui se passe ENTRE les voitures.

   LA REGLE QUI COMMANDE TOUT (mesuree le 6/12 sur les parties de l'echelle, 48 graines x 7 pilotes) : sur une meme graine, SEULE LA PREMIERE ROUTE
   est commune (route 0 identique dans 288 paires sur 288 ; route 1 identique dans 0 paire sur 208). Le jeu tire tout du meme hasard, la flamme
   d'un reacteur comme la graine de la route suivante (ml/bot/piloter.js, LE REJEU) : des que deux voitures conduisent differemment, la route
   suivante n'est plus la meme. Les moments a plusieurs ne se cherchent donc que sur la route 0 (option --route).

   Ce qui est cherche (le temps est celui de l'ENREGISTREMENT : il s'arrete pendant l'ecran de la seconde chance, pas le film) :
     depassement     A passe devant B (le signe de sA - sB change et tient 1 s), les deux vivants sur la route commune, a moins de 25 m
     vol_groupe      au moins 2 voitures en l'air en meme temps, chacune a moins de 80 m d'une autre du groupe (taille, debut, fin)
     decol_ensemble  deux decollages a moins de 0,5 s et 40 m l'un de l'autre
     croisement_air  deux voitures en l'air qui passent a moins de 10 m l'une de l'autre
     dessus          A passe au-dessus de B : moins de 12 m a l'horizontale, plus de 8 m de haut entre elles, A en l'air
     raccourci       un vol pose sur la meme route qui gagne 60 m ou plus (la regle de ml/bot/mesures.js, recopiee)
     figure          une figure lancee en vol (evenement 'fig', son nom) ; figure_payee a la pose
     atterrissage    une pose apres un vol d'au moins 1,2 s ou 15 m de haut (duree, hauteur, figures du vol)
     mort            la cause (air, vide, tour, roche, paroi...)
   La note d'une graine : la somme des poids des moments (POIDS), plus la meilleure fenetre de 6 s, 10 s et 20 s (ce qu'un plan peut montrer), et la
   COMPACITE (le nombre moyen de voitures DISTINCTES — a plus de 2 m l'une de l'autre — dans le plus gros groupe a moins de 120 m le long de la route :
   une meute qui se voit dans un seul cadre). Deux voitures a moins de 2 m pendant +-1 s sont des CLONES (meme cerveau, memes gestes) : rien entre elles
   n'est un moment. Un depassement demande 2,5 m d'ecart lateral (cote a cote) ou une voiture en l'air.

   usage (racine du depot) :
     node ml/ecurie/portfolio/video-portfolio/casting/moments.js <partie.json[.gz]> ... [--route 0] [--sortie f.json] [--noms a,b,...]
   Un fichier peut etre une partie seule, un {resultat, partie, touches} (parties de l'echelle) ou un rejeu du labo ({partie} ou {course}).
   Module : charger(f), poser(parties, o), chercher(pistes, o), noter(moments, pistes) ; rien n'est ecrit sauf --sortie. */
'use strict';
const fs=require('fs'),zlib=require('zlib'),path=require('path');

const PAS=0.1;
const POIDS={depassement:2,depassement_serre:3,vol_groupe:3,decol_ensemble:3,croisement_air:6,dessus:5,raccourci:3,figure:1,figure_payee:2,atterrissage:1,mort:0.5};

/* une partie, quel que soit l'emballage */
function charger(f){
  let b=fs.readFileSync(f);if(/\.gz$/.test(f))b=zlib.gunzipSync(b);
  const o=JSON.parse(b.toString('utf8'));
  const p=o.format==='cashcar-jeurec-1'?o:o.partie&&o.partie.format?o.partie:o.course&&o.course.partie?o.course.partie:null;
  if(!p)throw new Error(f+' : pas de partie cashcar-jeurec-1 dedans');
  return {fichier:f,partie:p,resultat:o.resultat||null};
}

/* POSER : chaque partie sur la grille commune (0, PAS, 2 PAS, ...). Une case vaut null si la voiture n'est pas sur la route demandee, morte,
   ou si deux echantillons voisins sont a plus de 0,35 s (trou, seconde chance). Entre deux echantillons, on interpole. */
function poser(parties,o){
  o=o||{};const route=o.route==null?0:o.route;
  return parties.map((P,k)=>{
    const c=P.partie,col={};c.cols.forEach((n,i)=>col[n]=i);const E=c.ech,g=(e,n)=>e[col[n]];
    /* o.avances[k] (s) : cette voiture est partie AVANT le temps 0 de la scene ; a la case i de la scene, elle est a son temps i*PAS + avance */
    const av=o.avances&&o.avances[k]||0;
    const tFin=E.length?g(E[E.length-1],'t')-av:0,N=Math.max(0,Math.floor(tFin/PAS)+1),cases=new Array(N).fill(null);
    let j=0;
    for(let i=0;i<N;i++){const t=i*PAS+av;
      while(j+1<E.length&&g(E[j+1],'t')<=t)j++;
      const a=E[j],b=E[j+1];if(!a||g(a,'t')>t+1e-9)continue;
      const ok=e=>e&&(route==='toutes'||g(e,'r')===route)&&g(e,'m')!==3;
      if(!ok(a))continue;
      let u=0,bb=a;
      if(b&&ok(b)&&g(b,'r')===g(a,'r')&&g(b,'t')-g(a,'t')<=0.35){bb=b;u=(t-g(a,'t'))/Math.max(1e-6,g(b,'t')-g(a,'t'));}
      else if(t-g(a,'t')>0.15)continue;
      const L=n=>g(a,n)+(g(bb,n)-g(a,n))*u;
      cases[i]={x:L('x'),y:L('y'),z:L('z'),s:L('s'),lat:L('lat'),h:L('h'),kmh:L('kmh'),m:g(u<0.5?a:bb,'m'),r:g(a,'r'),nit:g(a,'nit'),dessous:g(a,'dessous')};
    }
    const b=c.bot||{};
    return {k:k,av:av,nom:o.noms&&o.noms[k]||b.nom||path.basename(P.fichier),fichier:P.fichier,graine:b.graine,partie:c,cases:cases,col:col,
      resultat:P.resultat,fin:c.fin||{}};
  });
}

const enAir=q=>q&&(q.m===1||q.m===2);
const vivant=q=>q&&q.m!==3;
const d3=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const dH=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const r2=x=>Math.round(x*100)/100,r1=x=>Math.round(x*10)/10;

/* les vols d'une partie, avec leur gain de raccourci (ml/bot/mesures.js, LES RACCOURCIS, recopie : pose sur la meme route seulement) */
function vols(c,col){
  const E=c.ech,ev=c.ev||[],g=(e,n)=>e[col[n]],V=[];let d=null;
  for(const e of ev){
    if(e[1]==='decol')d={e:e,portail:null};
    else if(e[1]==='route'&&d&&d.portail==null)d.portail=e[0];
    else if(e[1]==='pose'&&d){V.push({t:d.e[0],origine:d.e[2],s0:d.e[3],kmh0:d.e[5],duree:e[5],hMax:e[6],figs:e[7],s1:e[2],tPose:e[0],portail:d.portail});d=null;}
    else if(e[1]==='mort'&&d){V.push({t:d.e[0],origine:d.e[2],s0:d.e[3],duree:e[0]-d.e[0],mort:e[2]});d=null;}}
  const ici=(t,r)=>{let b=null,bd=1e9;for(const e of E){if(r!=null&&g(e,'r')!==r)continue;const q=Math.abs(g(e,'t')-t);if(q<bd){bd=q;b=e;}else if(g(e,'t')>t+.3)break;}return bd<=.3?b:null;};
  for(const v of V){if(v.mort||v.tPose==null||v.portail!=null)continue;const a=ici(v.t),b=ici(v.tPose);if(!a||!b||g(a,'r')!==g(b,'r'))continue;
    v.route=g(a,'r');v.gain=Math.round((v.s1-v.s0)-Math.hypot(g(b,'x')-g(a,'x'),g(b,'y')-g(a,'y'),g(b,'z')-g(a,'z')));}
  return V;
}
/* la route ou se trouve la voiture a l'instant t (l'echantillon le plus proche) */
function routeA(c,col,t){const E=c.ech;let b=null,bd=1e9;for(const e of E){const q=Math.abs(e[col.t]-t);if(q<bd){bd=q;b=e;}else if(e[col.t]>t+.5)break;}return b?b[col.r]:null;}

function chercher(pistes,o){
  o=o||{};const route=o.route==null?0:o.route,M=[],N=Math.max(...pistes.map(p=>p.cases.length));
  const at=(p,i)=>p.cases[i]||null;
  /* --- les moments d'une seule voiture (sur la route commune) --- */
  for(const p of pistes){
    const c=p.partie,col=p.col,av=p.av||0,surR=t=>t>=av&&(route==='toutes'||routeA(c,col,t)===route),T=t=>r2(t-av);
    for(const v of vols(c,col)){
      if(!surR(v.t))continue;
      if(v.gain!=null&&v.gain>=60)M.push({type:'raccourci',t:T(v.t),t1:T(v.tPose),qui:[p.k],gain_m:v.gain,duree_s:v.duree});
      if(!v.mort&&(v.duree>=1.2||v.hMax>=15))M.push({type:'atterrissage',t:T(v.tPose),t0:T(v.t),qui:[p.k],duree_s:v.duree,haut_m:v.hMax,figures:v.figs});
    }
    for(const e of c.ev||[]){if(!surR(e[0]))continue;
      if(e[1]==='fig')M.push({type:'figure',t:T(e[0]),qui:[p.k],nom:e[2]});
      else if(e[1]==='figure_payee')M.push({type:'figure_payee',t:T(e[0]),qui:[p.k],n:e[2]});
      else if(e[1]==='mort')M.push({type:'mort',t:T(e[0]),qui:[p.k],cause:e[2]});}
  }
  /* --- decollages ensemble --- */
  const D=[];for(const p of pistes)for(const e of p.partie.ev||[])if(e[1]==='decol'){const ts=e[0]-(p.av||0),q=ts>=0?at(p,Math.round(ts/PAS)):null;if(q)D.push({k:p.k,t:ts,q:q});}
  D.sort((a,b)=>a.t-b.t);
  for(let i=0;i<D.length;i++)for(let j=i+1;j<D.length&&D[j].t-D[i].t<=0.5;j++)if(D[i].k!==D[j].k&&d3(D[i].q,D[j].q)<40&&d3(D[i].q,D[j].q)>=3)
    M.push({type:'decol_ensemble',t:r2(D[i].t),qui:[D[i].k,D[j].k],ecart_m:r1(d3(D[i].q,D[j].q))});
  /* --- les paires, case par case --- */
  const K=pistes.length,signe={},dernier={};
  const enCours={};          /* croisement / dessus : on garde le minimum d'un episode */
  for(let i=0;i<N;i++){const t=i*PAS;
    for(let a=0;a<K;a++){const qa=at(pistes[a],i);if(!vivant(qa))continue;
      for(let b=a+1;b<K;b++){const qb=at(pistes[b],i);if(!vivant(qb))continue;const key=a+','+b,d=d3(qa,qb);
        /* depassement : le signe de sa - sb change et tient 1 s */
        /* deux voitures a moins de 2 m l'une de l'autre a -1 s, maintenant et a +1 s : des CLONES (le meme cerveau, les memes gestes) ; a l'ecran
           c'est une seule voiture, rien entre elles n'est un moment */
        const pres=j=>{const x=at(pistes[a],j),y=at(pistes[b],j);return !x||!y||d3(x,y)<2;};
        const clone=d<2&&pres(i-10)&&pres(i+10);
        const sg=Math.sign(qa.s-qb.s);
        if(clone){signe[key]=sg||signe[key];continue;}
        if(sg!==0){if(signe[key]&&sg!==signe[key]&&d<25&&(Math.abs(qa.lat-qb.lat)>=2.5||enAir(qa)||enAir(qb))){
            const i2=i+Math.round(1/PAS),qa2=at(pistes[a],i2),qb2=at(pistes[b],i2);
            if(qa2&&qb2&&Math.sign(qa2.s-qb2.s)===sg&&(!dernier[key]||t-dernier[key]>2)){
              const dev=sg>0?a:b,der=sg>0?b:a;dernier[key]=t;
              M.push({type:d<8?'depassement_serre':'depassement',t:r2(t),qui:[dev,der],ecart_m:r1(d),ecart_lat_m:r1(Math.abs(qa.lat-qb.lat)),
                en_air:[enAir(qa)?a:null,enAir(qb)?b:null].filter(x=>x!=null),kmh:[Math.round(qa.kmh),Math.round(qb.kmh)]});}}
          signe[key]=sg;}
        /* croisement en l'air et passage dessus : un episode = des cases consecutives qui remplissent la condition ; on garde le plus serre */
        const loin=j=>{const x=at(pistes[a],j),y=at(pistes[b],j);return x&&y&&d3(x,y)>15;};
        const croise=enAir(qa)&&enAir(qb)&&d<10&&d>=2&&(loin(i-15)||loin(i+15));
        const hab=dH(qa,qb),dy=qa.y-qb.y,dessus=hab<12&&Math.abs(dy)>8&&(dy>0?enAir(qa):enAir(qb));
        for(const [typ,vrai,val,extra] of [['croisement_air',croise,d,()=>({ecart_m:r1(d)})],['dessus',dessus,hab,()=>({haut:dy>0?a:b,bas:dy>0?b:a,haut_m:r1(Math.abs(dy)),ecart_h_m:r1(hab)})]]){
          const kk=typ+key;
          if(vrai){if(!enCours[kk]||val<enCours[kk].val)enCours[kk]=Object.assign({val:val,t:t,t0:enCours[kk]?enCours[kk].t0:t},extra());enCours[kk].t1=t;}
          else if(enCours[kk]){const e=enCours[kk];M.push(Object.assign({type:typ,qui:[a,b]},e,{t:r2(e.t),t0:r2(e.t0),t1:r2(e.t1),val:undefined}));delete enCours[kk];}
        }
      }}
    /* vols groupes : composantes connexes des voitures en l'air a moins de 80 m */
    const air=[];for(let a=0;a<K;a++){const q=at(pistes[a],i);if(enAir(q))air.push({a:a,q:q});}
    const grp=[],vu=new Set();
    for(const x of air){if(vu.has(x.a))continue;const G=[x];vu.add(x.a);for(let u=0;u<G.length;u++)for(const y of air)if(!vu.has(y.a)&&d3(G[u].q,y.q)<80){vu.add(y.a);G.push(y);}
      if(G.length>=2)grp.push(G.map(g=>g.a).sort((p,q)=>p-q));}
    for(const G of grp){const ouvert=M.find(m=>m.type==='vol_groupe'&&m._ouvert&&m.qui.some(k=>G.includes(k)));
      if(ouvert){ouvert.t1=r2(t);for(const k of G)if(!ouvert.qui.includes(k))ouvert.qui.push(k);ouvert.n_max=Math.max(ouvert.n_max,G.length);ouvert._vu=i;}
      else M.push({type:'vol_groupe',t:r2(t),t1:r2(t),qui:G.slice(),n_max:G.length,_ouvert:true,_vu:i});}
    for(const m of M)if(m._ouvert&&m._vu<i)delete m._ouvert;
  }
  for(const kk in enCours){const e=enCours[kk],typ=kk.startsWith('dessus')?'dessus':'croisement_air',ab=kk.slice(typ.length).split(',').map(Number);
    M.push(Object.assign({type:typ,qui:ab},e,{t:r2(e.t),t0:r2(e.t0),t1:r2(e.t1),val:undefined}));}
  for(const m of M){delete m._ouvert;delete m._vu;delete m.val;if(m.type==='vol_groupe'){m.qui.sort((a,b)=>a-b);m.duree_s=r1(m.t1-m.t);}}
  /* un vol groupe de moins de 0,3 s n'est pas un moment */
  return M.filter(m=>!(m.type==='vol_groupe'&&m.duree_s<0.3)).sort((a,b)=>a.t-b.t);
}

function poidsDe(m){let w=POIDS[m.type]||0;if(m.type==='vol_groupe')w*=Math.max(1,m.n_max-1);return w;}
function noter(M,pistes,o){
  o=o||{};const N=Math.max(...pistes.map(p=>p.cases.length)),total=M.reduce((a,m)=>a+poidsDe(m),0);
  const fen=L=>{let best={t0:0,note:0};for(let t0=0;t0<N*PAS;t0+=0.5){const s=M.filter(m=>m.t>=t0&&m.t<t0+L).reduce((a,m)=>a+poidsDe(m),0);if(s>best.note)best={t0:r1(t0),t1:r1(t0+L),note:s};}return best;};
  /* la compacite : a chaque case, le plus gros groupe de voitures vivantes sur la route commune a moins de 120 m le long de la route */
  let somme=0,cases=0,present=0;
  for(let i=0;i<N;i++){const Q=pistes.map(p=>p.cases[i]).filter(vivant),U=[];for(const q of Q)if(!U.some(u=>d3(u,q)<2))U.push(q);
    const S=U.map(q=>q.s).sort((a,b)=>a-b);if(!S.length)continue;cases++;present+=S.length;
    let m=1,j=0;for(let k=0;k<S.length;k++){while(S[k]-S[j]>120)j++;m=Math.max(m,k-j+1);}somme+=m;}
  /* les clones : le temps (en s) ou deux voitures vivantes sont a moins de 2 m l'une de l'autre (a l'ecran : une seule voiture), somme sur les paires,
     hors des 3 premieres secondes (toutes partent du meme point) */
  let clones=0;const K=pistes.length;
  for(let i=Math.round(3/PAS);i<N;i++)for(let a=0;a<K;a++){const qa=pistes[a].cases[i];if(!vivant(qa))continue;
    for(let b=a+1;b<K;b++){const qb=pistes[b].cases[i];if(vivant(qb)&&d3(qa,qb)<2)clones+=PAS;}}
  const compte={};for(const m of M)compte[m.type]=(compte[m.type]||0)+1;
  return {note:r1(total),fenetre6:fen(6),fenetre10:fen(10),fenetre20:fen(20),compacite:r2(cases?somme/cases:0),presents_moyen:r2(cases?present/cases:0),
    duree_commune_s:r1(cases*PAS),clones_s:r1(clones),compte:compte};
}

module.exports={charger,poser,chercher,noter,vols,POIDS,PAS};

if(require.main===module){
  const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
  const fichiers=A.filter((a,i)=>!a.startsWith('--')&&!(i>0&&A[i-1].startsWith('--')));
  const rt=opt('route','0'),route=rt==='toutes'?'toutes':+rt,noms=opt('noms',null);
  const P=fichiers.map(charger),pistes=poser(P,{route:route,noms:noms?noms.split(','):null}),M=chercher(pistes,{route:route}),note=noter(M,pistes);
  const sortie={graine:pistes[0].graine,route:route,courses:pistes.map(p=>({k:p.k,nom:p.nom,fichier:p.fichier})),note:note,moments:M};
  if(opt('sortie',null))fs.writeFileSync(opt('sortie'),JSON.stringify(sortie,null,1));
  console.log(JSON.stringify(note));
  for(const m of M.filter(m=>m.type!=='figure'&&m.type!=='mort'&&m.type!=='atterrissage'))console.log(m.t,m.type,m.qui.map(k=>pistes[k].nom).join(' / '),JSON.stringify(Object.assign({},m,{type:undefined,t:undefined,qui:undefined})));
}
