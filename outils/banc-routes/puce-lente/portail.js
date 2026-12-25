/* en temps réel : la partie roule `av` s, la map suivante est imposée, la caisse posée à d m du portail ; on relève avec crochet.js ce que l'œil n'a pas vu après la sortie, pendant n s */
const R=__NES,dort=ms=>new Promise(r=>setTimeout(r,ms)),V=window.__VT;if(V&&V.on)V.rend();if(paused)togglePause();
const de=LVL.cur&&(LVL.cur.carte||LVL.cur.id)+' '+(LVL.cur.meteo||'');dbgClassique(A.map||'canyon',A.met||'soir');if(+A.lib)GUI.tTouche=-1e9;
await dort(1000*(+(A.av||5)));const g0=guichetCompte(),pl=dbgPrelie();dbgAuto(1,0,{nit:0});dbgPortail(+(A.d||700));
const z0=runStats.zones|0,t0=performance.now();let tE=0,tO=0;const nC=R.C.length;
while(performance.now()-t0<90000){await dort(8);if(!tE&&(PORTV.att||PVE.ph||(runStats.zones|0)>z0)){tE=performance.now();R.T.clear();}if(tE&&!PVE.ph&&!PORTV.att&&!PVE.tient&&(runStats.zones|0)>z0&&!R.cv){tO=performance.now();break;}if(gameOver)break;}
if(+A.film&&window.__filmNow)window.__filmNow();
await dort(1000*(+(A.n||8)));
const L=[...R.T.values()].filter(e=>e.nv&&e.v0>=tE).sort((a,b)=>a.v0-b.v0);
return JSON.stringify({de:de,vers:LVL.cur&&(LVL.cur.carte||LVL.cur.id)+' '+LVL.cur.meteo,mort:gameOver,ecranCouvert_ms:tO&&tE?Math.round(tO-tE):null,monde:dbgMonde().l.slice(-1)[0]})+'\nécran : '+R.C.slice(nC).map(c=>Math.round(c[0]-tE)+':'+(c[1]||'découvert')+(c[2]>=0?'@'+c[2]+'m':'')).join(' · ')+'\nprélie : '+JSON.stringify(pl).slice(0,160)+'\navant : '+g0.slice(0,150)+'\n--- PAS VU ('+L.length+')\n'+L.map(e=>'t+'+Math.round(e.v0-tO)+' · '+Math.round(e.sv0)+'→'+Math.round(e.sv1)+' m · '+Math.round(e.v1-e.v0)+' ms · '+(e.p.name||'').replace('Material','')+'#'+e.p.id+' ('+((GUI.E.get(e.p.program)||{}).q)+') · '+[...e.vo].join(' ; ')).join('\n');
