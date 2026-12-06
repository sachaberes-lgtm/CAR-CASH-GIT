/* (6/12/2026, casting de la video portfolio, demande de ch3 : « une voiture seule et 12 fantomes sur la meme graine » pour les plans A1-A2)
   La voiture seule : un passage de --duree secondes sur la route 0, CALME pendant A1 (au sol, pas de decollage ; elle peut sauter en A2). Les fantomes : les autres
   courses du lot sur la meme graine qui restent a moins de --rayon metres d'elle (distance 3D : abscisse, ecart lateral, hauteur) pendant au
   moins 90 % du passage. On garde les passages qui ont au moins --n fantomes, et on note ce qui se passe dans la seconde partie (A2, de --a2 a
   la fin) : un depassement de la voiture seule, un decollage d'un fantome. Les clones du temoin (fautes, insiste, nitro-decor) sont exclus.
   usage : node ml/ecurie/portfolio/video-portfolio/casting/seule-et-fantomes.js --lot <jsonl> --labo <dossier> --graine 6000740
             [--duree 11] [--rayon 30] [--n 12] [--a2 5.85] [--exclus a,b] [--sortie f.json] */
'use strict';
const fs=require('fs'),path=require('path'),M=require('./moments');
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
const G=+opt('graine'),D=+opt('duree',11),R=+opt('rayon',30),N=+opt('n',12),A2=+opt('a2',5.85),LABO=opt('labo');
const PART=+opt("part",0.9),EXC=(opt('exclus','fautes,insiste,nitro-decor,g215-155b8184')).split(',');
const lig=fs.readFileSync(opt('lot'),'utf8').trim().split('\n').map(l=>JSON.parse(l)).filter(x=>x.graine===G&&x.exacte&&!EXC.includes(x.id));
const pi=M.poser(lig.map(x=>M.charger(path.join(LABO,x.trajectoire))),{route:0,noms:lig.map(x=>x.id)});
const mo=M.chercher(pi,{route:0}),K=Math.round(D/M.PAS),res=[];
const dist=(p,q)=>Math.hypot(p.s-q.s,p.lat-q.lat,p.h-q.h);
for(let a=0;a<pi.length;a++){const C=pi[a].cases;
  for(let i0=Math.round(+opt("debut",0.5)/M.PAS);i0+K<C.length;i0+=5){
    /* au sol pendant A1 (ch3 : « pas de decollage pendant A1 ») ; en A2 elle peut sauter */
    let calme=true;for(let i=i0;i<i0+K;i++){if(!C[i]){calme=false;break;}if(i<i0+Math.round(A2/M.PAS)&&C[i].m!==0){calme=false;break;}}if(!calme)continue;
    const f=[],part={};for(let b=0;b<pi.length;b++){if(b===a)continue;let n=0;for(let i=i0;i<i0+K;i++){const q=pi[b].cases[i];if(q&&dist(C[i],q)<R)n++;}if(n>=PART*K){f.push(b);part[b]=n/K;}}
    if(f.length<N)continue;
    const t0=i0*M.PAS,t1=t0+D,ta=t0+A2;
    const dep=mo.filter(m=>/^depassement/.test(m.type)&&m.t>=ta&&m.t<t1&&m.qui.includes(lig[a].id)&&f.some(b=>m.qui.includes(lig[b].id)));
    const dec=mo.filter(m=>(m.type==='decol_ensemble'||m.type==='vol_groupe')&&m.t>=ta&&m.t<t1);
    const decF=f.filter(b=>{for(let i=Math.round(ta/M.PAS);i<i0+K;i++){const q=pi[b].cases[i],p=pi[b].cases[i-1];if(q&&p&&p.m===0&&q.m>0)return true;}return false;});
    f.sort((x,y)=>part[y]-part[x]);
    res.push({seule:lig[a].id,t0:+t0.toFixed(1),t1:+t1.toFixed(1),fantomes:f.map(b=>lig[b].id),les_n_plus_proches:f.slice(0,N).map(b=>({id:lig[b].id,part_du_temps_a_moins_du_rayon:+part[b].toFixed(2)})),n:f.length,
      a2:{depassements:dep.map(m=>m.type+' '+m.qui.join('/')+' @'+m.t),fantomes_qui_decollent:decF.map(b=>lig[b].id),groupes:dec.length},
      note:f.length+2*Math.min(dep.length,2)+1.5*Math.min(decF.length,2)});}}
res.sort((x,y)=>y.note-x.note);
/* un passage par voiture seule, les meilleurs */
const vus=new Set(),best=res.filter(r=>!vus.has(r.seule)&&vus.add(r.seule)).slice(0,8);
const sortie={scene:'seule-et-fantomes',graine:G,regle:'passage de '+D+' s, voiture seule au sol pendant A1 (les '+A2+' premieres s) ; fantome = a moins de '+R+' m (3D) pendant 90 % du passage ; A2 = de +'+A2+' s a la fin ; clones exclus : '+EXC.join(', '),
  passages:best,trajectoires:Object.fromEntries(lig.map(x=>[x.id,x.rejeu]))};
if(opt('sortie',null))fs.writeFileSync(opt('sortie'),JSON.stringify(sortie,null,1));
console.log(res.length+' passages ; meilleurs :');for(const r of best)console.log(r.note,r.seule,r.t0+'-'+r.t1+' s',r.n+' fantomes','| A2 :',r.a2.depassements.length+' dep.',r.a2.fantomes_qui_decollent.length+' decollent');
