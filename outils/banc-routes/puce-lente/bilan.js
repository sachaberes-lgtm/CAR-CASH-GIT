/* le bilan : combien de temps l'écran est resté couvert, et ce que l'œil n'a pas vu ensuite */
const R=__NES;if(+A.att)await new Promise(r=>setTimeout(r,1000*A.att));
const T0=+A.t0||R.tS||0,L=[...R.T.values()].filter(e=>e.nv&&e.v0>=T0-50).sort((a,b)=>a.v0-b.v0);
const r={map:LVL.cur&&(LVL.cur.carte||LVL.cur.id)+' '+LVL.cur.meteo,s:Math.round(s),L:Math.round(L),mort:gameOver,depart:DEPART_ATT,jouer_a_decouvert:R.tD&&R.J?Math.round(R.tD-R.J):null,parti_a_decouvert:R.tD&&R.tS?Math.round(R.tD-R.tS):null,monde:dbgMonde().l.slice(-2),plaf:dbgMonde().plafonds,progs:(renderer.info.programs||[]).length,puce:window.__PUCE?__PUCE.n:null};
r.L=Math.round(window.dbgPortailEtat?dbgPortailEtat().L:0);
return JSON.stringify(r)+'\nécran : '+R.C.slice(-14).map(c=>Math.round(c[0]-T0)+':'+(c[1]||'découvert')+(c[2]>=0?'@'+c[2]+'m':'')).join(' · ')+'\n'+guichetCompte()+'\n--- PAS VU ('+L.length+')\n'+L.map(e=>'t+'+Math.round(e.v0-(R.tD||T0))+' · '+Math.round(e.sv0)+'→'+Math.round(e.sv1)+' m · '+Math.round(e.v1-e.v0)+' ms · '+e.nv+' · '+(e.p.name||'')+'#'+e.p.id+' ('+((GUI.E.get(e.p.program)||{}).q)+') · '+[...e.vo].join(' ; ')).join('\n');
