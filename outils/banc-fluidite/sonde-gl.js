/* LA SONDE DES PASSES (24/12/2026, session fluidité) — posée AVANT le jeu. Compte, image par image, ce que la puce d'un téléphone doit faire : appels, triangles, et chaque PASSE
   (une cible de rendu, du changement de cible au suivant). Une puce à tuiles (Apple) RELIT en mémoire toute couche qu'on n'efface pas au début d'une passe, et RÉÉCRIT à la fin toute
   couche qu'on n'invalide pas : `lu` et `ecrit` sont ces octets (théoriques : Chrome sur le Mac ne dit rien du temps de l'iPhone). */
(function(){
  const P=window.WebGL2RenderingContext&&WebGL2RenderingContext.prototype;if(!P)return;
  const S=window.__gl9={on:false,app:0,tri:0,passes:[],p:null,gm:0};
  const OCT={0x8058:4,0x8C43:4,0x881A:8,0x8C3A:4,0x8814:16,0x8229:1,0x822B:2,0x822D:2,0x822F:4,0x8051:3,0x8056:2,0x8D62:2,0x81A5:2,0x81A6:4,0x8CAC:4,0x88F0:4,0x8CAD:8,0x1908:4,0x1907:3,0x8059:4};
  const T=new WeakMap(),R=new WeakMap(),F=new WeakMap();let tex=null,rb=null,fb=null,nF=0,actif=0;const lie={};
  const o=n=>P[n];
  const w=(n,f)=>{const g=P[n];if(!g)return;P[n]=function(){const r=g.apply(this,arguments);try{f.call(this,arguments,r);}catch(e){S.err=String(e);}return r;};};
  w('activeTexture',a=>{actif=a[0];});
  w('bindTexture',a=>{lie[actif+':'+a[0]]=a[1];tex=a[1];});
  const cur=t=>lie[actif+':'+(t>=0x8515&&t<=0x851A?0x8513:t)];
  w('texStorage2D',a=>{const t=cur(a[0]);if(t)T.set(t,{f:a[2],w:a[3],h:a[4],n:a[1]});});
  w('texImage2D',a=>{if(a[1]===0&&a.length>=8){const t=cur(a[0]);if(t)T.set(t,{f:a[2],w:a[3],h:a[4],n:1});}});
  w('bindRenderbuffer',a=>{rb=a[1];});
  w('renderbufferStorage',a=>{if(rb)R.set(rb,{f:a[1],w:a[2],h:a[3],s:1});});
  w('renderbufferStorageMultisample',a=>{if(rb)R.set(rb,{f:a[2],w:a[3],h:a[4],s:Math.max(1,a[1])});});
  const at=f=>{let x=F.get(f);if(!x){x={id:++nF,c:null,d:null};F.set(f,x);}return x;};
  w('framebufferTexture2D',a=>{if(!fb)return;const x=at(fb),v=a[3]?{t:a[3],niv:a[4]}:null;if(a[1]===0x8CE0)x.c=v;else if(a[1]===0x8D00||a[1]===0x821A)x.d=v;});
  w('framebufferRenderbuffer',a=>{if(!fb)return;const x=at(fb),v=a[3]?{r:a[3]}:null;if(a[1]===0x8CE0)x.c=v;else if(a[1]===0x8D00||a[1]===0x821A)x.d=v;});
  const det=v=>{if(!v)return null;const i=v.t?T.get(v.t):R.get(v.r);if(!i)return {w:0,h:0,o:0,s:1};const k=v.niv||0;return {w:Math.max(1,i.w>>k),h:Math.max(1,i.h>>k),o:OCT[i.f]||4,s:i.s||1};};
  const ferme=()=>{const p=S.p;S.p=null;if(!p||(!p.app&&!p.ec&&!p.ed))return;
    const oc=p.c?p.c.w*p.c.h*p.c.o*p.c.s:0,od=p.d?p.d.w*p.d.h*p.d.o*p.d.s:0;
    p.lu=(p.lc?oc:0)+(p.ld?od:0);p.ecrit=(p.ic?0:oc)+(p.id?0:od);S.passes.push(p);};
  const ouvre=gl=>{if(S.p&&S.p.fb!==fb)ferme(); /* une passe ne se ferme qu'au premier travail dans une AUTRE cible : revenir à la même sans rien dessiner entre-temps la continue */if(S.p||!S.on)return S.p;const x=fb?at(fb):null;const c=x?det(x.c):{w:gl.drawingBufferWidth,h:gl.drawingBufferHeight,o:4,s:1},a=gl.getContextAttributes();
    const d=x?det(x.d):(a.depth||a.stencil)?{w:c.w,h:c.h,o:4,s:1}:null;return S.p={fb:fb,cible:x?'fb'+x.id:'toile',c,d,app:0,tri:0,ec:0,ed:0,lc:0,ld:0,ic:0,id:0};};
  w('bindFramebuffer',a=>{if(a[0]===0x8CA8)return;fb=a[1];});
  w('clear',function(a){if(!S.on)return;const p=ouvre(this);if(p.app)return;if(this.isEnabled(this.SCISSOR_TEST))return;const m=this.getParameter(this.COLOR_WRITEMASK);if(a[0]&0x4000&&m[0]&&m[3])p.ec=1;if(a[0]&0x100&&this.getParameter(this.DEPTH_WRITEMASK))p.ed=1;});
  w('invalidateFramebuffer',function(a){if(!S.on)return;const p=ouvre(this),L=Array.from(a[1]),c=L.some(x=>x===0x8CE0||x===0x1800),d=L.some(x=>x===0x8D00||x===0x821A||x===0x1801);
    if(p.app){if(c)p.ic=1;if(d)p.id=1;}else{if(c)p.ec=1;if(d)p.ed=1;}}); /* avant le premier dessin : la couche ne se relit pas */
  const TRI=(m,n)=>m===4?n/3:(m===5||m===6)?Math.max(0,n-2):0;
  const dess=(gl,m,n,k)=>{if(!S.on)return;const p=ouvre(gl);if(!p.app){p.lc=p.ec?0:1;p.ld=p.d&&!p.ed?1:0;}p.app++;const t=TRI(m,n)*k;p.tri+=t;S.app++;S.tri+=t;};
  w('drawElements',function(a){dess(this,a[0],a[1],1);});w('drawArrays',function(a){dess(this,a[0],a[2],1);});
  w('drawElementsInstanced',function(a){dess(this,a[0],a[1],a[4]);});w('drawArraysInstanced',function(a){dess(this,a[0],a[2],a[3]);});w('drawRangeElements',function(a){dess(this,a[0],a[3],1);});
  w('generateMipmap',a=>{if(!S.on)return;S.gm++;const t=T.get(cur(a[0]));S.gmT=t?t.w+'x'+t.h+' '+(OCT[t.f]||4)+'o':'?';});
  w('blitFramebuffer',function(a){if(S.on)S.blit=(S.blit||0)+1;});
  window.__gl9Debut=function(){S.app=0;S.tri=0;S.gm=0;S.gmT=undefined;S.blit=0;S.passes=[];S.p=null;S.on=true;};
  window.__gl9Fin=function(){ferme();S.on=false;const t={app:S.app,tri:Math.round(S.tri),passes:S.passes.length,mips:S.gm,mipsT:S.gmT,blit:S.blit,luMo:0,ecritMo:0,l:[]};
    for(const p of S.passes){t.luMo+=p.lu/1048576;t.ecritMo+=p.ecrit/1048576;t.l.push(p.cible+' '+(p.c?p.c.w+'x'+p.c.h+'·'+p.c.o+'o'+(p.c.s>1?'×'+p.c.s:''):'-')+(p.d?' +prof':'')+' app '+p.app+' tri '+Math.round(p.tri)+(p.lc?' RELIT-couleur':'')+(p.ld?' RELIT-prof':'')+(p.ic?' jette-couleur':'')+(p.d?(p.id?' jette-prof':' garde-prof'):''));}
    t.luMo=+t.luMo.toFixed(2);t.ecritMo=+t.ecritMo.toFixed(2);return t;};
})();
