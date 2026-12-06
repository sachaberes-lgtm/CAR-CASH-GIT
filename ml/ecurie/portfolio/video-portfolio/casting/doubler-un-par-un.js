/* (6/12/2026, casting de la video portfolio, chapitres 1 et 6 : « l'expert et 4 a 6 bots a main humaine sur sa graine, qu'il double un par un »)
   Tout le monde part du meme point au meme instant : l'expert, plus rapide, les passe tous dans les premieres secondes, en tas. Ici chaque bot
   recoit une AVANCE au depart (il est parti d avant l'expert) choisie pour que l'expert le rattrape a un instant voulu : T1, T2, ... espaces de
   --ecart secondes. Chaque course reste une vraie course, entiere et exacte, simplement decalee dans le temps (le studio rejoue la course du
   bot a partir de son temps « avance »). Seule la route 0 est commune : tout se passe avant que l'un ou l'autre la quitte.
   Pour un bot k et l'instant voulu T : l'expert est en s_E(T) ; le bot y passe pour la premiere fois a son temps t_k(s_E(T)) ; avance = t_k - T.
   Le bot doit etre vivant, au sol et sur la route 0 a cet endroit, l'avance entre 1 et 60 s, les deux cote a cote (3 m d'ecart lateral
   au moins) et l'expert plus rapide ; sinon T recule par quarts de seconde ; on verifie ensuite avec moments.js que le
   depassement a bien lieu (un seul, a T a 1 s pres) et qu'aucun autre bot n'est double en tas.
   usage : node ml/ecurie/portfolio/video-portfolio/casting/doubler-un-par-un.js --expert <partie> --bots <p1,p2,...> [--noms a,b,..]
             [--premier 6] [--ecart 3.5] [--sortie f.json] */
'use strict';
const fs=require('fs'),M=require('./moments');
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
const fE=opt('expert'),fB=opt('bots').split(','),noms=(opt('noms','')||'').split(',');
const T0=+opt('premier',6),ECART=+opt('ecart',3.5);
const parties=[M.charger(fE)].concat(fB.map(M.charger));
const brut=M.poser(parties,{route:0});
const E=brut[0];
/* t_k(s) : premier temps (s) ou le bot k depasse l'abscisse s sur la route 0, vivant et au sol */
const tDe=(p,s)=>{for(let i=1;i<p.cases.length;i++){const a=p.cases[i-1],b=p.cases[i];if(a&&b&&a.m===0&&b.m===0&&a.s<s&&b.s>=s)return (i-1+(s-a.s)/(b.s-a.s))*M.PAS;}return null;};
/* les bots, les plus lents d'abord (l'expert double d'abord celui qu'il rattrape le plus facilement) : ordre libre, on essaie l'ordre donne */
const av=[0];let T=T0;const plan=[];
for(let k=1;k<brut.length;k++){
  let ok=null;
  for(let essai=0;essai<40&&!ok;essai++,T+=0.25){
    const q=E.cases[Math.round(T/M.PAS)];if(!q||q.m!==0)continue;
    const tk=tDe(brut[k],q.s);if(tk==null)continue;const a=tk-T;if(a<1||a>60)continue;
    /* un vrai depassement a l'image : cote a cote (3 m au moins d'ecart lateral) et l'expert plus rapide */
    const b=brut[k].cases[Math.round(tk/M.PAS)];if(!b||Math.abs(b.lat-q.lat)<3||b.kmh>=q.kmh)continue;
    ok={T:+T.toFixed(1),avance:+a.toFixed(2),s:Math.round(q.s),ecart_lat_m:+Math.abs(b.lat-q.lat).toFixed(1),kmh:[Math.round(q.kmh),Math.round(b.kmh)]};}
  if(!ok){plan.push({k:k,nom:noms[k-1]||fB[k-1],impossible:true});av.push(0);continue;}
  av.push(ok.avance);plan.push(Object.assign({k:k,nom:noms[k-1]||fB[k-1]},ok));T=ok.T+ECART;}
const pistes=M.poser(parties,{route:0,avances:av,noms:['expert'].concat(noms)}),mo=M.chercher(pistes,{route:0});
const dep=mo.filter(m=>(m.type==='depassement'||m.type==='depassement_serre')&&m.qui[0]===0);
for(const p of plan){if(p.impossible)continue;const d=dep.filter(m=>m.qui[1]===p.k);p.verifie=d.map(m=>m.t);p.bon=d.length>=1&&Math.abs(d[0].t-p.T)<=1.5;}
const sortie={expert:fE,bots:fB,regle:'avance = le bot est parti tant de secondes avant l\'expert ; temps de la scene : 0 = depart de l\'expert',plan:plan,avances:av,
  depassements_de_l_expert:dep,note:M.noter(mo,pistes)};
if(opt('sortie',null))fs.writeFileSync(opt('sortie'),JSON.stringify(sortie,null,1));
for(const p of plan)console.log(p.nom,p.impossible?'IMPOSSIBLE':'double a '+p.T+' s (s = '+p.s+' m), avance '+p.avance+' s ; vu : '+JSON.stringify(p.verifie)+(p.bon?' OK':' A REVOIR'));
console.log('autres depassements de l\'expert :',dep.filter(m=>!plan.some(p=>p.k===m.qui[1]&&Math.abs(m.t-p.T)<=1.5)).map(m=>m.t+' sur '+m.qui[1]).join(', ')||'aucun');
