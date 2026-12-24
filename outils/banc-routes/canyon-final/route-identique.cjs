/* LA ROUTE EST-ELLE IDENTIQUE AU BIT PRÈS ? (sans navigateur : le vrai jeu dans ml/reel) — pour chaque graine, la piste du canyon relevée tous les 4 m (position, tangente, normale, côté : les octets des
   nombres, sans arrondi), sa longueur, ses tubes, ses toits et son tunnel d'arrivée ; une empreinte pour l'index.html du disque, une pour celui d'un ancien commit ; elles doivent être égales.
     node outils/banc-routes/canyon-final/route-identique.cjs [--ancien=4e4ab2df6~1] [--graines=1-12] [--q=poste=max] [--meteo=matin]          (sort avec 0 si tout est égal) */
'use strict';
const fs=require('fs'),path=require('path'),cp=require('child_process'),crypto=require('crypto'),R=path.resolve(__dirname,'..','..','..');
const A={};for(const a of process.argv.slice(2)){const m=/^--([a-z]+)=(.*)$/.exec(a);if(m)A[m[1]]=m[2];}
const ANC=A.ancien||'4e4ab2df6~1',G=(A.graines||'1-12').split('-').map(Number),Q=A.q||'poste=max',ME=A.meteo||'matin';
if(!process.env.ROUTE_COTE){const t0=Date.now(),un=c=>new Promise(r=>{let o='';const p=cp.spawn(process.execPath,[__filename,...process.argv.slice(2)],{env:Object.assign({},process.env,{ROUTE_COTE:c}),cwd:R});p.stdout.on('data',d=>o+=d);p.stderr.on('data',d=>o+=d);p.on('close',()=>r(o));});
  Promise.all([un('ancien'),un('nouveau')]).then(([a,n])=>{const L=o=>o.split(/\r?\n/).filter(l=>/^g\d/.test(l)),x=L(a),y=L(n);let ok=x.length>0&&x.length===y.length;if(!ok)console.log('ANCIEN :',a.slice(-900),'\nNOUVEAU :',n.slice(-900));
    x.forEach((l,i)=>{const e=l===y[i];if(!e)ok=false;console.log((e?'✔ ':'✘ ')+l+(e?'':'   ≠   '+y[i]));});console.log((ok?'ROUTES IDENTIQUES AU BIT PRÈS':'DIFFÉRENCE')+' ('+ANC+' contre le disque, '+Math.round((Date.now()-t0)/1000)+' s)');process.exit(ok?0:1);});return;}
if(process.env.ROUTE_COTE==='ancien'){const V=cp.execFileSync('git',['show',ANC+':VERSION PRINCIPALE/index.html'],{cwd:R,maxBuffer:1<<28}).toString('utf8'),l0=fs.readFileSync;
  fs.readFileSync=function(f,o){return typeof f==='string'&&/VERSION PRINCIPALE[\\/]index\.html$/.test(f)?(o?V:Buffer.from(V)):l0.apply(fs,arguments);};}
const {creer}=require(path.join(R,'ml','reel','jeu-reel.js')),J=creer({silence:true,query:'&'+Q});
J.ev('COTON_OUV.file.length=0;cotonTranche=function(){};1');
for(let g=G[0];g<=(G[1]||G[0]);g++){let r;try{r=J.ev(`(function(){const t=dbgTrace({graine:${g},carte:'canyon',meteo:'${ME}',pas:900});if(!t||!t.graineOk)return 'graine refusée';const F={p:new THREE.Vector3(),t:new THREE.Vector3(),n:new THREE.Vector3(),b:new THREE.Vector3()},o=[L];
   for(let s=0;s<=L;s+=4){frameAt(s,F);o.push(F.p.x,F.p.y,F.p.z,F.t.x,F.t.y,F.t.z,F.n.x,F.n.y,F.n.z,F.b.x,F.b.y,F.b.z);}
   const c=[(CY.vouT||[]).map(v=>[v.s0,v.s1]),(CY.toits||[]).map(v=>[v.t,v.s0,v.s1]),CY.tunT?CY.tunT.s0:0];return JSON.stringify([Array.from(new Uint8Array(new Float64Array(o).buffer)).join(','),c,o.length]);})()`);}catch(e){r='ERREUR '+String(e&&e.message).slice(0,160);}
  const j=r[0]==='['?JSON.parse(r):null;console.log('g'+g+' '+(j?crypto.createHash('sha1').update(j[0]).digest('hex').slice(0,16)+' · '+j[2]+' nombres · '+JSON.stringify(j[1]).slice(0,150):r));}
process.exit(0);
