/* ===== LE TRI DU RELEVÉ (25/12/2026, Sacha : « aucun texte coupé, superposé, hors de l'écran, ni bouton trop petit ou caché ») =====
   Sans Chrome : lit les rapport-*.json d'un dossier rempli par tour.cjs et rend UNE ligne par défaut, avec les écrans, formats et langues où il se voit ; le même défaut
   sur dix formats ne fait qu'une ligne.
     node outils/banc-ecrans/tri.cjs <dossier> [--genres coupe,deborde,chevauche] [--avant <dossier>] [--tactile 40] [--tout]
   --avant : n'écrit que ce qui est NOUVEAU par rapport à un tour plus ancien (une correction qui casse ailleurs). --tout : garde aussi les artefacts connus (ARTEFACTS). */
const fs=require('fs'),path=require('path'),D=process.argv[2],A={};for(let i=3;i<process.argv.length;i++)if(/^--/.test(process.argv[i]))A[process.argv[i].slice(2)]=/^--|^$/.test(process.argv[i+1]||'')?1:process.argv[++i];
const GENRES=['hors','sousLePli','coupe','deborde','chevauche','couvert','deuxLignes','blocs','colle','menu','marge','petit'],G=A.genres?A.genres.split(','):GENRES,TACT=+A.tactile||40;
/* vus en photo, ce ne sont pas des défauts : [genre ou *, motif, pourquoi] */
const ARTEFACTS=[];
try{for(const x of require('./tri-artefacts.cjs'))ARTEFACTS.push(x);}catch(e){}
const lis=d=>{const M=new Map();for(const f of fs.readdirSync(d).filter(f=>/^rapport-.*\.json$/.test(f))){const m=/^rapport-(\d+x\d+)-(\w\w)/.exec(f);if(!m)continue;const r=JSON.parse(fs.readFileSync(path.join(d,f),'utf8'));
  for(const ec in r)for(const g of G)for(const l of r[ec][g]||[]){
    if(g==='petit'){const q=/ (\d+)x(\d+)$/.exec(l);if(q&&+q[1]>=TACT&&+q[2]>=TACT)continue;}
    if(!A.tout&&ARTEFACTS.some(a=>(a[0]==='*'||a[0]===g)&&a[1].test(l)))continue;
    const cle=g+' | '+l.replace(/-?\d+(,-?\d+)+$/,'').replace(/ [gdhb]-?\d+/g,'').replace(/\d+x\d+$/,'').replace(/\d+\/\d+/g,'').replace(/déborde .*/,'déborde').replace(/«([^»]*)»/g,(s,t)=>'«'+t.replace(/\d+/g,'#')+'»').trim();
    if(!M.has(cle))M.set(cle,{g,n:0,ou:new Map(),ex:l});const o=M.get(cle);o.n++;const k=m[1]+' '+m[2];if(!o.ou.has(k))o.ou.set(k,[]);o.ou.get(k).push(ec);}}
  return M;};
const M=lis(D),V=A.avant?lis(A.avant):null;let n=0;
for(const g of G){const L=[...M].filter(([k,o])=>o.g===g&&!(V&&V.has(k))).sort((a,b)=>b[1].n-a[1].n);if(!L.length)continue;console.log('\n== '+g+' : '+L.length);
  for(const [k,o] of L){n++;const E=new Map();for(const [f,e] of o.ou)for(const x of e){if(!E.has(x))E.set(x,[]);E.get(x).push(f.replace(/ (\w\w)$/,'$1'));}
    console.log('  '+o.ex+'\n      '+[...E].slice(0,4).map(([e,f])=>e+' ['+f.join(' ')+']').join(' · ')+(E.size>4?' · +'+(E.size-4)+' écrans':''));}}
console.log('\n'+n+' défaut(s) à regarder');
