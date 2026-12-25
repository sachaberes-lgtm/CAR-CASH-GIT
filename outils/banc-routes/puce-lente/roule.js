/* en temps réel (horloge rendue) : la caisse posée à de= m, pilote automatique sur la route, pendant n s ; rend les abscisses relevées toutes les 200 ms, les trous d'images et ce que l'œil n'a pas vu */
const V=window.__VT;if(V&&V.on)V.rend();if(paused)togglePause();const R=__NES;try{dbgImmortel(true);}catch(e){}
DBG_AUTO.on=true;DBG_AUTO.lat=0;DBG_AUTO.vol=false;DBG_AUTO.nit=0;s=+(A.de||8200);lat=0;psi=0;prevTvalid=false;mode='drive';
R.T.clear();const t0=performance.now(),P=[],D=[];let der=t0,ok=1;(function f(t){const n=performance.now();D.push(n-der);der=n;if(ok)requestAnimationFrame(f);})();
if(+A.film&&window.__filmNow)window.__filmNow();
while(performance.now()-t0<1000*(+(A.n||12))){await new Promise(r=>setTimeout(r,200));P.push(Math.round(s));}
ok=0;D.sort((a,b)=>a-b);const L9=[...R.T.values()].filter(e=>e.nv).sort((a,b)=>a.v0-b.v0);
return JSON.stringify({de:P[0],a:P[P.length-1],mort:gameOver,images:D.length,med:Math.round(D[D.length>>1]),p95:Math.round(D[(D.length*.95)|0]),max:Math.round(D[D.length-1]),kmh:Math.round(vA*3.6)})+'\n--- PAS VU ('+L9.length+')\n'+L9.map(e=>'t+'+Math.round(e.v0-t0)+' · '+Math.round(e.sv0)+'→'+Math.round(e.sv1)+' m · '+Math.round(e.v1-e.v0)+' ms · '+(e.p.name||'').replace('Material','')+'#'+e.p.id+' · '+[...e.vo].join(' ; ')).join('\n').slice(0,3000);
