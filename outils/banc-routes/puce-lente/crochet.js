/* posé au menu : ce que l'œil ne voit pas parce que la puce n'a pas rendu le programme. visible = une vraie image (pas la chauffe hors écran), l'écran découvert */
const R=window.__NES={T:new Map(),X:new Map(),J:0,tS:0,tD:0,C:[],men:0};
const rb=renderer.renderBufferDirect;renderer.renderBufferDirect=function(c,sc,g,m,o,gr){R.o=o;R.m=m;return rb.call(this,c,sc,g,m,o,gr);};
const couvert=function(){const v=document.getElementById('voileSerpent');if(v&&v.classList.contains('on'))return 'serpent';const w=document.getElementById('wipe');if(w&&/\bin\b/.test(w.className))return 'volet';
  const c=document.getElementById('chuteVoile')||(typeof chuteVoileEl==='function'&&CHUTE.voileEl)||null;if(c&&+c.style.opacity>.6)return 'nuage';const g=document.getElementById('gFade');if(g&&g.classList.contains('on'))return 'voile atelier';
  const p=document.getElementById('portC');if(p&&+getComputedStyle(p).opacity>.6&&getComputedStyle(p).display!=='none')return 'image portail';const q=document.getElementById('portV');if(q&&+q.style.opacity>.6)return 'feux';return '';};
R.couvert=couvert;R.cv='?';
(function pas(){const c=couvert(),t=performance.now();if(c!==R.cv){R.cv=c;R.C.push([Math.round(t),c,started&&!gameOver?Math.round(s):-1]);if(R.C.length>400)R.C.shift();}if(started&&!gameOver){if(!R.tS)R.tS=t;if(!c&&!R.tD&&!GAR.go&&!CHUTE.go&&!garageOn)R.tD=t;}else{R.tS=0;R.tD=0;}requestAnimationFrame(pas);})();
const nomR=function(w){return w===scene?'':w===engVigScene?'[vignette moteur] ':w===engVigQuadScene?'[carte moteur] ':w===CIEL2.sc?'[ciel lisse] ':'[autre scène '+(w&&(w.name||w.type))+'] ';};
R.nom=function(o){if(!o)return '?';if(o===skyDome)return 'LE CIEL';let ch=[],w=o;while(w.parent){w=w.parent;ch.push(w===scene?'SCÈNE':(w.name||w.type)+(w.userData&&Object.keys(w.userData).length?'{'+Object.keys(w.userData).slice(0,4).join(',')+'}':''));}
  return nomR(w)+(o.name||o.type)+(o.isInstancedMesh?'×'+o.count:'')+' '+(o.geometry?o.geometry.type+(o.geometry.attributes&&o.geometry.attributes.position?' '+o.geometry.attributes.position.count:''):'')+(o.material&&o.material.color?' #'+o.material.color.getHexString():'')+(o.material&&o.material.map?' img':'')+' ⟵ '+ch.join(' ⟵ ');};
const la0=lierAttend;R.la0=la0;lierAttend=function(p){const r=la0(p);
  if(!r&&started&&!gameOver){const n=performance.now(),hors=renderer.getRenderTarget()===CHAUFFE_R.rt,vu=!hors&&!R.cv&&!PVE.ph;let e=R.T.get(p);if(!e){e={p:p,n:0,s0:s,s1:s,t0:n,t1:n,nv:0,v0:0,v1:0,q:p.name,o:new Set(),vo:new Set()};R.T.set(p,e);}
    e.n++;e.s1=s;e.t1=n;if(R.o&&e.o.size<4)e.o.add(R.nom(R.o));if(vu){e.nv++;if(!e.v0){e.v0=n;e.sv0=s;}e.v1=n;e.sv1=s;if(R.o&&e.vo.size<4)e.vo.add(R.nom(R.o));}}
  return r;};
/* la liste exacte de ce que le voile a attendu, et à quel instant */
{const l0=mprListe,R9=window.__NES;R9.A=[];mprListe=function(){const n=l0();R9.A.push([performance.now(),MPR.P.map(p=>p.id)]);return n;};}
return typeof lierAttend;
