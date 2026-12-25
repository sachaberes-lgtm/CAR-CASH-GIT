// LA BARRE DE BOOST, AVANT / APRÈS (24/12/2026, session fluidité) : la même image de la même animation, avec sans puis avec html.nbGlisse (le bout en calques, les rayures sans leur animation morte).
//   node outils/banc-fluidite/barre.cjs [--out dossier] [--file 1]     (--file 1 : la variante ?plus=nbfile, les rayures qui filent)
// Pour chaque état (boost, réserve bleue, nitro infinie) et chaque instant, toutes les animations sont arrêtées au même temps ; l'écart est rendu en niveaux sur 255, avec la photo ×3.
const fs = require('fs'), path = require('path');
const { ouvre, dormir } = require('../banc-jsimage/commun.cjs');
const A = {}; for (let i = 2; i < process.argv.length; i += 2) A[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const OUT = path.resolve(A.out || path.join(__dirname, 'mesures'));
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const { c } = await ouvre({ dirs: [path.resolve(__dirname, '..', '..', 'VERSION PRINCIPALE')], http: 9793, cdp: 9794, carte: 'ville', graine: 7, fige: true, qs: A.file ? 'plus=nbfile' : '' });
  try {
    await c.ev(`(function(){const st=document.createElement('style');st.textContent='canvas{visibility:hidden!important}body,html{background:#2a3a5a!important}#nitroBar,#nitroR,#nitroX{transition:none!important}';document.head.appendChild(st);
      window.__pose=function(cl,w1,w2,mode,t){const b=document.getElementById('nitroBar');b.classList.remove('boost','bleu','inf','plein','bas');cl.split(' ').forEach(function(x){if(x)b.classList.add(x);});
        document.getElementById('nitroR').style.width=w1+'%';document.getElementById('nitroX').style.width=w2+'%';document.documentElement.classList.toggle('nbGlisse',mode);if(${A.file ? 1 : 0})document.documentElement.classList.toggle('nbFile',mode);void b.offsetWidth;
        b.getAnimations({subtree:true}).forEach(function(a){try{a.pause();a.currentTime=t;}catch(e){}});const r=b.getBoundingClientRect();return [r.left,r.top,r.width,r.height,getComputedStyle(b).opacity,b.getAnimations({subtree:true}).map(function(a){return a.animationName||a.transitionProperty;}).join(' ')];};
      window.__vu=function(){const L=[];for(let e=document.getElementById('nitroBar');e&&e!==document.body;e=e.parentElement){const c=getComputedStyle(e);L.push((e.id||e.tagName)+':'+c.display+','+c.visibility+','+c.opacity+','+c.transform);}return L.join(' | ')+' '+document.body.className;};window.__cmp=async function(a,b){const L=await Promise.all([a,b].map(function(d){return new Promise(function(ok){const i=new Image();i.onload=function(){const k=document.createElement('canvas');k.width=i.width;k.height=i.height;const x=k.getContext('2d');x.drawImage(i,0,0);ok(x.getImageData(0,0,i.width,i.height).data);};i.src='data:image/png;base64,'+d;});}));
        let n=0,m=0,s=0,g=0;const x=L[0],y=L[1];for(let i=0;i<x.length;i+=4){const d=Math.max(Math.abs(x[i]-y[i]),Math.abs(x[i+1]-y[i+1]),Math.abs(x[i+2]-y[i+2]));if(d){n++;s+=d;}if(d>8)g++;if(d>m)m=d;}return {px:x.length/4,touches:n,plus8:g,max:m,moy:+(s/(x.length/4)).toFixed(3)};};return 1;})()`);
    await dormir(2500);await c.ev('(async function(){for(let i=0;i<90;i++){dbgStep(1,1000/60);await new Promise(function(r){setTimeout(r,20)});}return 1})()',60000);console.log(await c.ev('__vu()'));
    /* plein, à moitié, vide, en recharge (sans boost), presque à sec, réserve bleue, nitro infinie : la largeur va de 0 à 100 % ; le bout se voit surtout près des bords */
    const ETATS = [['plein', 'boost plein', 100, 0], ['moitie', 'boost', 50, 0], ['sec', 'boost bas', 4, 0], ['vide', 'boost bas', 0, 0], ['recharge', '', 50, 0], ['recharge-plein', 'plein', 100, 0], ['bleu', 'bleu', 0, 40], ['mixte', 'boost', 70, 30], ['inf', 'boost inf plein', 100, 0]];
    const T = A.court ? [0, 40, 75, 110] : [0, 40, 75, 110, 200, 290];
    for (const [nom, cl, w1, w2] of ETATS) for (const t of T) {
      const I = [];
      for (const mode of [false, true]) { const r = await c.ev(`__pose('${cl}',${w1},${w2},${mode},${t})`); await dormir(120);
        const p = await c.send('Page.captureScreenshot', { format: 'png', clip: { x: Math.max(0, r[0] - 40), y: Math.max(0, r[1] - 24), width: r[2] + 80, height: r[3] + 48, scale: 1 } });
        I.push(p.data); fs.writeFileSync(path.join(OUT, 'barre-' + nom + '-' + t + (mode ? '-apres' : '-avant') + '.png'), Buffer.from(p.data, 'base64')); if (t === 0) console.log(nom, mode ? 'après' : 'avant', JSON.stringify(r)); }
      console.log(nom, t + ' ms', JSON.stringify(await c.ev(`__cmp('${I[0]}','${I[1]}')`)));
    }
    console.log('exceptions', c.exc.length, c.exc[0] || '');
  } finally { c.fin(); }
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
