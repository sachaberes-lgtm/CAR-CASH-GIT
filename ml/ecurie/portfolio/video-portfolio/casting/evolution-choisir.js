/* (6/12/2026, casting de la video portfolio, chapitre 4 : « le meilleur de chaque generation sur une meme graine ; choisis une graine ou l'ecart se
   voit : les anciens tombent tot, les recents vont loin ») Pour chaque graine jouee, les pilotes du lot sont classes sur la route 0 (la seule commune) :
     · celui qui meurt sur la route 0 est derriere celui qui la finit ; entre deux morts, celui qui meurt le plus tard est devant ;
     · entre deux qui la finissent, celui qui la quitte le plus tot est devant (il va plus vite) ;
     · encore sur la route 0 a la fin de la course jouee : devant les morts, derriere ceux qui en sortent ; entre eux, le plus loin devant.
   On compare ce classement a l'ordre des generations (tau de Kendall : 1 = exactement dans l'ordre, le plus recent devant). On aime aussi que l'ecart
   se VOIE : un ancien qui meurt sur la route 0 (« tombe tot »), et l'ecart de temps entre le premier sorti et le dernier. Une seule course par pilote
   et par graine : c'est un CHOIX DE PLAN, pas une mesure (la mesure de chaque generation, c'est son ahat sur n courses, donnee a cote).
   usage : node ml/ecurie/portfolio/video-portfolio/casting/evolution-choisir.js --lot <jsonl> --labo <dossier> --ids meneur-g1,meneur-g10,...
             (dans l'ordre des generations, la plus ancienne d'abord) [--sortie f.json] */
'use strict';
const fs=require('fs'),path=require('path'),M=require('./moments');
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
const LABO=opt('labo'),IDS=opt('ids').split(',');
const lig=fs.readFileSync(opt('lot'),'utf8').trim().split('\n').map(l=>JSON.parse(l)).filter(x=>x.exacte&&!x.erreur&&IDS.includes(x.id));
const res=[];
for(const g of [...new Set(lig.map(x=>x.graine))]){
  const S=IDS.map(id=>lig.find(x=>x.id===id&&x.graine===g));if(S.some(x=>!x))continue;
  const f=S.map(x=>{const c=M.charger(path.join(LABO,x.trajectoire)).partie;const r1=c.ev.find(e=>e[1]==='route');
    const m=c.ev.find(e=>e[1]==='mort'&&(!r1||e[0]<r1[0]));const ch=c.ev.find(e=>e[1]==='seconde_chance'&&m&&e[0]>=m[0]&&e[0]<m[0]+0.5);
    const col={};c.cols.forEach((n,i)=>col[n]=i);const R0=c.ech.filter(e=>e[col.r]===0),sFin=R0.length?R0[R0.length-1][col.s]:0;
    return {id:x.id,regime:x.regime,sortie_route0_s:r1?r1[0]:null,s_route0_fin_m:Math.round(sFin),mort_route0:m?{t:m[0],cause:m[2],seconde_chance:!!ch}:null,carte:c.routes[0].carte,meteo:c.routes[0].meteo};});
  /* la cle : plus grand = devant */
  /* mort : son temps (< 100) ; encore sur la route 0 a la fin de la course jouee : 100 + la distance en km (devant les morts, derriere ceux qui en sortent) */
  const cle=p=>p.mort_route0?p.mort_route0.t:(p.sortie_route0_s!=null?1000-p.sortie_route0_s:100+p.s_route0_fin_m/1000);
  let conc=0,disc=0;for(let a=0;a<f.length;a++)for(let b=a+1;b<f.length;b++){const d=cle(f[b])-cle(f[a]);if(d>0)conc++;else if(d<0)disc++;}
  const tau=(conc-disc)/(f.length*(f.length-1)/2);
  const sorties=f.filter(p=>!p.mort_route0&&p.sortie_route0_s!=null).map(p=>p.sortie_route0_s);
  const ecart=sorties.length>1?Math.max(...sorties)-Math.min(...sorties):0;
  const ancienTombe=f.slice(0,2).some(p=>p.mort_route0);const recentTombe=f.slice(-2).some(p=>p.mort_route0);
  res.push({graine:g,carte:f[0].carte,meteo:f[0].meteo,tau:+tau.toFixed(2),ancien_tombe:ancienTombe,recent_tombe:recentTombe,ecart_sorties_s:+ecart.toFixed(1),
    note:+(tau*10+(ancienTombe?3:0)-(recentTombe?5:0)+Math.min(ecart,15)/5).toFixed(2),pilotes:f});
}
res.sort((a,b)=>b.note-a.note);
const sortie={regle:'classement sur la route 0 (mort < sortie ; mort tardive devant ; sortie precoce devant) compare a l ordre des generations (tau de Kendall) ; note = 10 tau + 3 si un des deux plus anciens meurt sur la route 0 - 5 si un des deux plus recents y meurt + ecart des sorties / 5 (15 s au plus) ; choix du casting',
  ids:IDS,regimes:[...new Set(lig.map(x=>x.regime))],graines:res};
if(opt('sortie',null))fs.writeFileSync(opt('sortie'),JSON.stringify(sortie,null,1));
console.log('regimes',sortie.regimes.join(','));
for(const r of res)console.log(r.note,r.graine,r.carte+'/'+r.meteo,'tau',r.tau,'|',r.pilotes.map(p=>p.id.replace('meneur-','')+':'+(p.mort_route0?'MORT '+p.mort_route0.t:p.sortie_route0_s!=null?p.sortie_route0_s:'roule '+p.s_route0_fin_m+' m')).join('  '));
