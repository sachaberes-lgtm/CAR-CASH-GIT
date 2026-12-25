// LE BANC AVANT / APRÈS SUR LA MÊME IMAGE (24/12/2026, session fluidité). Une course par carte, format iPhone 13 Pro (?tel=1), horloge virtuelle et hasard fixés :
// chaque cliché est redessiné dans chaque état, puis une 2e fois dans le premier (le témoin : son écart doit être nul).
//   node outils/banc-fluidite/ab.cjs --cartes ville,nuages --etats "avant:dbgGpuChaud({loin:0})|apres:dbgGpuChaud({loin:1})" [--cliches 6] [--pas 90] [--qs "sans=x"] [--photos 1] [--passes 1] [--gros 4000] [--out dossier]
// Rend par état : appels, triangles, passes, octets relus / réécrits (voir sonde-gl.js) ; et l'écart d'image avec le premier état. Des COMPTES, jamais un temps d'iPhone.
const fs = require('fs'), path = require('path');
const { ouvre, dormir } = require('../banc-jsimage/commun.cjs');
const A = {}; for (let i = 2; i < process.argv.length; i += 2) A[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const JEU = path.resolve(__dirname, '..', '..', 'VERSION PRINCIPALE');
const SONDE = fs.readFileSync(path.join(__dirname, 'sonde-gl.js'), 'utf8');
const PAGE = `(function(){
  const pn=performance.now.bind(performance);let V=pn();window.__horl=function(ms){V+=ms;};performance.now=function(){return V;};
  const hasard=Math.random;const fixe=function(){let a=12345;return function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};};
  const cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});
  window.__avance=async function(n){for(let i=0;i<n;i++){__horl(1000/60);dbgStep(1,1000/60);if(i%4===3)await new Promise(function(r){setTimeout(r,12);});}return 1;};
  const T0=document.querySelector('canvas');
  const toile=function(){let m=0,t=T0;document.querySelectorAll('canvas').forEach(function(c){if(c.width*c.height>m&&c.isConnected&&c.clientWidth>200){let g=null;try{g=c.getContext('webgl2');}catch(e){}if(g){m=c.width*c.height;t=c;}}});return t;};
  window.__image=function(){Math.random=fixe();const f=window.dbgFlushtot;try{f&&f({fige:1});if(!window.__gpuObj)dbgGpu({n:0});const uj=window.__gpuObj.acesPass&&window.__gpuObj.acesPass.uniforms.uJit;if(uj)uj.value=.25;/* la trame animée de l'ACES */__gl9Debut();dbgStep(1,1e-6);const c=__gl9Fin();const t=toile();cv.width=t.width;cv.height=t.height;cx.drawImage(t,0,0);
    return {c:c,d:cx.getImageData(0,0,cv.width,cv.height),w:cv.width,h:cv.height,u:function(){return cv.toDataURL('image/jpeg',.9);}};}finally{f&&f({fige:0});Math.random=hasard;}};
  window.__ecart=function(a,b){if(a.w!==b.w||a.h!==b.h)return {taille:[a.w,a.h,b.w,b.h]};const x=a.d.data,y=b.d.data;let n1=0,n3=0,n8=0,m=0,so=0;let bx=[1e9,1e9,-1,-1];
    for(let i=0;i<x.length;i+=4){const d=Math.max(Math.abs(x[i]-y[i]),Math.abs(x[i+1]-y[i+1]),Math.abs(x[i+2]-y[i+2]));if(!d)continue;n1++;so+=d;if(d>3)n3++;if(d>8){n8++;const p=i/4,X=p%a.w,Y=(p/a.w)|0;if(X<bx[0])bx[0]=X;if(Y<bx[1])bx[1]=Y;if(X>bx[2])bx[2]=X;if(Y>bx[3])bx[3]=Y;}if(d>m)m=d;}
    const N=a.w*a.h;return {touches:+(n1/N*100).toFixed(3),plus3:+(n3/N*100).toFixed(4),plus8:n8,max:m,moy:+(so/N).toFixed(4),ou:n8?bx:null};};
  window.__cliche=function(E,photos){const noms=Object.keys(E),I={},R={};for(const k of noms){E[k]();window.__image();I[k]=window.__image();R[k]={c:I[k].c};if(photos)R[k].u=I[k].u();}
    E[noms[0]]();window.__image();const t=window.__image();R.temoin=window.__ecart(I[noms[0]],t);for(const k of noms.slice(1))R[k].e=window.__ecart(I[noms[0]],I[k]);return R;};
})();1`;
(async () => {
  const OUT = path.resolve(A.out || path.join(__dirname, 'mesures')); fs.mkdirSync(OUT, { recursive: true });
  const E = '{' + A.etats.split('|').map(x => { const i = x.indexOf(':'); return JSON.stringify(x.slice(0, i)) + ':function(){' + x.slice(i + 1) + '}'; }).join(',') + '}';
  for (const carte of (A.cartes || 'ville').split(',')) {
    let c; const L = [];
    try {
      ({ c } = await ouvre({ dirs: [JEU], http: +(A.http || 9791), cdp: +(A.cdp || 9792), carte, meteo: A.meteo, qs: A.qs, graine: 7, fige: true, avant: SONDE }));
      await c.ev('dbgImmortel(true);dbgAuto(1,0,{vol:1,saut:.3,imp:25,nit:2});dbgCadence(60);1'); await c.ev(PAGE);
      await c.ev('__avance(' + (+(A.debut || 240)) + ')', 300000);
      await c.ev('dbgGpu({n:0}).then(function(){return 1})', 60000); if (A.prep) await c.ev(A.prep);
      for (let k = 0; k < +(A.cliches || 6); k++) {
        await c.ev('__avance(' + (+(A.pas || 90)) + ')', 300000);
        const r = await c.ev('__cliche(' + E + ',' + (A.photos ? 1 : 0) + ')', 120000); r.s = await c.ev('Math.round(dbgState().s||0)+" m "+dbgState().mode+(dbgState().nitroOn?" nitro":"")');
        for (const n in r) if (r[n] && r[n].u) { fs.writeFileSync(path.join(OUT, (A.tag || 'ab') + '-' + carte + '-' + k + '-' + n + '.jpg'), Buffer.from(r[n].u.split(',')[1], 'base64')); delete r[n].u; }
        L.push(r);
        console.log(carte, k, r.s, '· témoin', JSON.stringify(r.temoin)); for (const n in r) if (r[n] && r[n].c) console.log('   ', n.padEnd(9), 'app', r[n].c.app, 'tri', r[n].c.tri, 'passes', r[n].c.passes, 'mips', r[n].c.mips + (r[n].c.mipsT ? ' (' + r[n].c.mipsT + ')' : ''), 'relit', r[n].c.luMo + ' Mo', 'écrit', r[n].c.ecritMo + ' Mo', r[n].e ? 'écart ' + JSON.stringify(r[n].e) : '');
        if (A.passes && (k === 0 || A.passes === 'tout')) for (const n in r) if (r[n] && r[n].c) console.log('   -- ' + n + '\n      ' + r[n].c.l.join('\n      '));
      }
      if (A.gros) { const g = await c.ev('dbgGros(' + (+A.gros) + ')'); console.log('   les plus gros (visibles, hors tri du champ) : ' + g.total + ', ' + g.maillages + ' maillages\n      ' + g.gros.slice(0, 22).map(x => x.slice(0, 6).join(' · ')).join('\n      ')); }
      const N = Object.keys(L[0]).filter(n => L[0][n] && L[0][n].c); const med = (n, k) => { const x = L.map(r => r[n].c[k]).sort((a, b) => a - b); return x[x.length >> 1]; };
      console.log('== ' + carte + ' médianes : ' + N.map(n => n + ' ' + med(n, 'app') + ' app, ' + med(n, 'tri') + ' tri, relit ' + med(n, 'luMo') + ' Mo, écrit ' + med(n, 'ecritMo') + ' Mo').join(' | ') + ' · exceptions ' + c.exc.length + (c.exc[0] ? ' ' + c.exc[0].slice(0, 200) : ''));
    } catch (e) { console.log(carte, 'ÉCHEC', String(e && e.stack || e).slice(0, 500)); }
    finally { if (c) c.fin(); }
    fs.writeFileSync(path.join(OUT, (A.tag || 'ab') + '-' + carte + '.json'), JSON.stringify(L));
  }
  process.exit(0);
})();
