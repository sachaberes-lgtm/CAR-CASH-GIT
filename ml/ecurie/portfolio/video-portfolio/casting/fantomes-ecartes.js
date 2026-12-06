/* (6/12/2026, casting de la video portfolio, demande de ch3 « des fantomes ECARTES pour A1-A2 ») Les g215 de seule-et-fantomes.js restent a moins
   de 2 m de la voiture seule : a l'ecran, un tas de caisses. Ici, pour chaque graine (toutes les courses en regime max des lots donnes, un pilote
   une seule fois) et chaque voiture seule candidate, une FENETRE de --duree secondes sur la route 0 ou :
     · la voiture seule reste au sol ;
     · chaque fantome reste, a CHAQUE case (0,1 s), entre --proche (5 m) et --loin (30 m) d'elle (distance 3D : abscisse, ecart lateral, hauteur) ;
     · deux fantomes ne sont JAMAIS a moins de --entre (4,5 m) l'un de l'autre, ni pendant la fenetre.
   Le plus grand groupe de fantomes qui tient (clique maximale du graphe « jamais a moins de 4,5 m »), au moins --min (6). Les instants deja pris
   par ch1 et ch3 sont interdits (--interdit graine:t0-t1,...). Note (choix du casting) : nombre de fantomes, puis la plus petite distance entre deux.
   --decaler S (secondes) : chaque fantome peut partir AVANT ou APRES la voiture seule (de -S a +S, par pas de 0,5 s) : c'est une course de fantomes
   mise en scene (comme l'expert contre la meute), a dire a l'ecran ; sans --decaler, tout le monde part au meme instant.
   usage : node ml/ecurie/portfolio/video-portfolio/casting/fantomes-ecartes.js --lots a.jsonl,b.jsonl --labo <dossier> [--duree 5] [--min 6]
             [--proche 5] [--loin 30] [--entre 4.5] [--interdit 6000740:6.4-12.4,6001147:6.8-15] [--exclus a,b] [--sortie f.json] */
'use strict';
const fs=require('fs'),path=require('path'),M=require('./moments');
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
const LABO=opt('labo'),D=+opt('duree',5),MIN=+opt('min',6),PRO=+opt('proche',5),LOIN=+opt('loin',30),ENTRE=+opt('entre',4.5);
const DEC=Math.round(+opt('decaler',0)/M.PAS);
const EXC=(opt('exclus','')||'').split(',').filter(Boolean);
const INT=(opt('interdit','6000740:6.4-12.4,6001147:6.8-15')||'').split(',').filter(Boolean).map(x=>{const [g,t]=x.split(':');const [a,b]=t.split('-').map(Number);return {g:+g,a,b};});
const vus=new Map();
for(const f of opt('lots').split(','))for(const l of fs.readFileSync(f,'utf8').trim().split('\n')){const x=JSON.parse(l);
  if(!x.exacte||x.erreur||x.regime!=='max'||EXC.includes(x.id))continue;const k=x.graine+'|'+x.id;if(!vus.has(k))vus.set(k,x);}
const parG={};for(const x of vus.values())(parG[x.graine]=parG[x.graine]||[]).push(x);
const d3=(p,q)=>Math.hypot(p.s-q.s,p.lat-q.lat,p.h-q.h),K=Math.round(D/M.PAS),res=[];
/* clique maximale (n <= 30 : recherche avec coupe) */
function clique(V,ok){let best=[];(function go(R,P){if(R.length+P.length<=best.length)return;if(!P.length){if(R.length>best.length)best=R.slice();return;}
  for(let i=0;i<P.length;i++){if(R.length+P.length-i<=best.length)return;const v=P[i];go(R.concat([v]),P.slice(i+1).filter(u=>ok(v,u)));}})([],V);return best;}
for(const [g,S] of Object.entries(parG)){
  if(S.length<MIN+1)continue;
  const pi=M.poser(S.map(x=>M.charger(path.join(LABO,x.trajectoire))),{route:0,noms:S.map(x=>x.id)});
  const interdit=t0=>INT.some(z=>z.g===+g&&t0<z.b&&t0+D>z.a);
  for(let a=0;a<pi.length;a++){const C=pi[a].cases;let pris=-1e9;
    for(let i0=5;i0+K<C.length;i0+=5){
      if(interdit(i0*M.PAS))continue;
      let sol=true;for(let i=i0;i<i0+K;i++)if(!C[i]||C[i].m!==0){sol=false;break;}if(!sol)continue;
      const cand=[];const dm={},dec={};
      for(let b=0;b<pi.length;b++){if(b===a)continue;
        for(let tau=-DEC;tau<=DEC;tau+=5){let mn=1e9,mx=0,ok=true;
          for(let i=i0;i<i0+K;i++){const q=pi[b].cases[i+tau];if(!q){ok=false;break;}const d=d3(C[i],q);if(d<PRO||d>LOIN){ok=false;break;}mn=Math.min(mn,d);mx=Math.max(mx,d);}
          if(ok){const v=b*10000+(tau+5000);cand.push(v);dm[v]=[mn,mx];dec[v]=tau;}}}
      if(cand.length<MIN)continue;
      const B=v=>Math.floor(v/10000),T=v=>v%10000-5000;
      const paire={};const pm=(x,y)=>{const k=x<y?x+','+y:y+','+x;if(paire[k]==null){let m=1e9;for(let i=i0;i<i0+K;i++)m=Math.min(m,d3(pi[B(x)].cases[i+T(x)],pi[B(y)].cases[i+T(y)]));paire[k]=m;}return paire[k];};
      if(new Set(cand.map(B)).size<MIN)continue;
      const Q=clique(cand,(x,y)=>B(x)!==B(y)&&pm(x,y)>ENTRE);if(Q.length<MIN)continue;
      let mp=1e9;for(let x=0;x<Q.length;x++)for(let y=x+1;y<Q.length;y++)mp=Math.min(mp,pm(Q[x],Q[y]));
      /* deux fenetres de la meme voiture seule a moins de D secondes : on ne garde que la meilleure (plus bas) */
      const r={graine:+g,carte:pi[0].partie.routes[0].carte,meteo:pi[0].partie.routes[0].meteo,seule:S[a].id,t0:+(i0*M.PAS).toFixed(1),t1:+((i0+K)*M.PAS).toFixed(1),
        n:Q.length,ecart_min_entre_fantomes_m:+mp.toFixed(1),
        fantomes:Q.map(v=>{const b=B(v);let air=0;for(let i=i0;i<i0+K;i++)if(pi[b].cases[i+T(v)].m>0)air++;return {id:S[b].id,avance_s:+(T(v)*M.PAS).toFixed(1),dist_min_m:+dm[v][0].toFixed(1),dist_max_m:+dm[v][1].toFixed(1),en_l_air_s:+(air*M.PAS).toFixed(1)};}),
        note:+(Q.length+Math.min(mp,15)/15).toFixed(2)};
      const prev=res.length&&res[res.length-1];
      if(prev&&prev.graine===r.graine&&prev.seule===r.seule&&r.t0-prev.t0<D){if(r.note>prev.note)res[res.length-1]=r;}else res.push(r);
      pris=i0;}}
}
res.sort((x,y)=>y.note-x.note);
const sortie={scene:'fantomes-ecartes',decalage_max_s:DEC*M.PAS,demande:'ch3-pour-casting-fantomes-ecartes.md',regime:'max',duree_s:D,
  regle:'voiture seule au sol ; chaque fantome entre '+PRO+' et '+LOIN+' m d elle a chaque case de 0,1 s ; aucune paire de fantomes a moins de '+ENTRE+' m ; instants interdits : '+INT.map(z=>z.g+' '+z.a+'-'+z.b+' s').join(', ')+' ; note = nombre de fantomes + ecart minimal entre deux / 15 (choix du casting)',
  graines_lues:Object.fromEntries(Object.entries(parG).map(([g,S])=>[g,S.length])),candidats:res.slice(0,40)};
if(opt('sortie',null))fs.writeFileSync(opt('sortie'),JSON.stringify(sortie,null,1));
console.log('graines lues',JSON.stringify(sortie.graines_lues),';',res.length,'fenetres');
for(const r of res.slice(0,15))console.log(r.note,r.graine,r.carte+'/'+r.meteo,r.seule,r.t0+'-'+r.t1+' s',r.n,'fantomes, ecart min',r.ecart_min_entre_fantomes_m,'m |',r.fantomes.map(f=>f.id+(f.avance_s?' ('+f.avance_s+' s)':'')+' '+f.dist_min_m+'-'+f.dist_max_m).join(', '));
