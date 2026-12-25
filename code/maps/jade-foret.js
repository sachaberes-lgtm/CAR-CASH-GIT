/* ===== LA FORÊT DE JADE, REPEINTE EN FIN (24/12/2026, Sacha : « les montagnes chinoises sont très mal définies, elles clignotent ») =====
   MESURÉ (outils/banc-clignote, graine 7, midi, 1080p) : les deux tiers du clignotement de Jade, et 82 % de sa force, venaient des pins et surtout des LIANES —
   des fils de 1,6 texel dans une case de 256, découpés net à alpha .45 : un à deux pixels noirs sur un ciel orange, qui sautaient d'une image à l'autre.
   Sur l'ordinateur (le téléphone garde sa planche de 1024 × 512, au bit près) :
   · une planche deux fois plus fine (2048 × 1536 : quatre pins, deux rideaux de lianes de 512 × 1024, deux touffes, les deux cristaux), peinte par TAMPONS — des bouquets
     d'aiguilles et de feuilles posés du sombre au clair, la lumière d'en haut à gauche, comme les rouleaux ;
   · en alpha PRÉMULTIPLIÉ : les bords ne tirent plus vers le noir ;
   · deux passes : le CŒUR du feuillage (opaque, il écrit la profondeur) et sa LISIÈRE (fondue, sans profondeur, après le verre des montagnes) (JADE_M.arbL, jade-2.js ; ?sans=jadelisiere = une seule passe).
   La pose, le hasard de la vallée et les nombres tirés ne bougent pas : seuls le dessin et les bords changent. ?sans=jadeforet = la planche d'avant. */
const FORET={on:!TEL_NATIF&&!/[?&](tel|mobile|allege)=1\b/.test(location.search)&&!/[?&]sans=([^&]*,)?jadeforet(,|&|$)/.test(location.search),W:POSTE.r>=2?512:256,lis:false,fini:false,it:null,tex:null,ms:0};
FORET.lis=FORET.on&&POSTE.r>=2&&!/[?&]sans=([^&]*,)?jadelisiere(,|&|$)/.test(location.search); /* la lisière fondue : MAX et ALLÉGÉ ; un poste LÉGER ou MINIMUM garde la planche neuve (deux fois moins fine), en une passe */
FORET.tete=!/[?&]sans=([^&]*,)?jadetete(,|&|$)/.test(location.search);
/* la texture naît vide (un pixel) : les programmes se compilent au menu sans elle ; elle se peint par tranches dans le bâti de la vallée (jadeBatit), puis monte au GPU aussitôt */
function foretTex(){if(FORET.tex)return FORET.tex;const v=document.createElement('canvas');v.width=v.height=1;const t=new THREE.CanvasTexture(v);t.premultiplyAlpha=true;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());t.minFilter=THREE.LinearMipmapLinearFilter;return FORET.tex=t;}
function* foretG(){if(!FORET.on||FORET.fini)return;const t=foretTex();if(!FORET.it)FORET.it=jadeForetPeintG(FORET.W);
  while(!FORET.fini){const t0=performance.now(),r=FORET.it.next();FORET.ms+=performance.now()-t0;
    if(r.done){if(r.value&&!FORET.fini){t.image=r.value;t.needsUpdate=true;FORET.fini=true;FORET.it=null;texLibere(t);try{renderer.initTexture(t);}catch(e){}}break;}
    yield;}}
window.dbgForet=function(){return {on:FORET.on,lisiere:FORET.lis,case:FORET.W,peinte:FORET.fini,ms:Math.round(FORET.ms)};}; /* (banc) */
function* jadeForetPeintG(W){
  const cv=document.createElement('canvas');cv.width=W*4;cv.height=W*3;const c=cv.getContext('2d'),rg=mulberry32(0xF0E7),K=W/512,PI2=6.2832;
  /* la palette : de l'ombre bleutée au vert tendre de la lumière (valeurs lues telles quelles par le shader, comme la planche d'avant) */
  const P=[[13,24,22],[22,38,30],[36,56,36],[56,78,42],[82,104,52],[118,134,72],[150,158,98]];
  const col=function(l,k){l=Math.max(0,Math.min(5.999,l));const i=l|0,f=l-i,a=P[i],b=P[i+1],v=k||1;return 'rgb('+Math.round((a[0]+(b[0]-a[0])*f)*v)+','+Math.round((a[1]+(b[1]-a[1])*f)*v)+','+Math.round((a[2]+(b[2]-a[2])*f)*v)+')';};
  /* LES TAMPONS : 7 clartés × 4 dessins, en cases de 64 — les aiguilles (rangs 0-3) et les feuilles (rangs 4-7) */
  const S=64,tp=document.createElement('canvas');tp.width=S*7;tp.height=S*8;const t=tp.getContext('2d');t.lineCap='round';
  for(let l=0;l<7;l++)for(let v=0;v<4;v++){
    t.save();t.translate(l*S+S/2,v*S+S*.74); /* un bouquet d'aiguilles : des brins en éventail, plus clairs au bout */
    for(let q=0;q<17;q++){const a=-1.5708+(q/16-.5)*2.9+(rg()-.5)*.25,r=(17+rg()*12)*(1-.28*Math.abs(q/16-.5)),lv=l-.7+rg()*1.1;
      t.strokeStyle=col(lv);t.lineWidth=2.5+rg()*1.5;t.beginPath();t.moveTo((rg()-.5)*9,(rg()-.5)*4);t.lineTo(Math.cos(a)*r,Math.sin(a)*r*.86);t.stroke();}
    t.restore();
    t.save();t.translate(l*S+S/2,(v+4)*S+S/2); /* un bouquet de feuilles : sept feuilles en pointe, une nervure de lumière sur les hautes */
    for(let q=0;q<8;q++){const a=rg()*PI2,r=5+rg()*13,x=Math.cos(a)*r,y=Math.sin(a)*r*.9,d=1.5708+(rg()-.5)*1.5+(x>0?-.35:.35),L=11+rg()*8,w=L*(.30+rg()*.10),lv=l-.6+rg()*1.2-(y/40);
      t.save();t.translate(x,y);t.rotate(d);t.fillStyle=col(lv);t.beginPath();t.moveTo(-L*.55,0);t.quadraticCurveTo(-L*.1,-w,L*.55,0);t.quadraticCurveTo(-L*.1,w,-L*.55,0);t.fill();
      if(lv>2.4){t.strokeStyle=col(lv+1.1);t.lineWidth=1;t.beginPath();t.moveTo(-L*.35,0);t.lineTo(L*.38,0);t.stroke();}t.restore();}
    t.restore();
    if(performance.now()>JF.lim)yield;}
  /* un tampon posé : genre 0 aiguilles · 1 feuilles ; l la clarté ; s la taille ; a l'angle ; ey l'écrasement vertical (les lianes sont étirées ensuite) */
  const pose=function(g,l,x,y,s,a,ey){const li=Math.max(0,Math.min(6,Math.round(l))),v=(rg()*4)|0,m=rg()<.5?-1:1,ca=Math.cos(a||0),sa=Math.sin(a||0),e=s/S,f=ey||1;
    c.setTransform(ca*e*m*K,sa*e*m*f*K,-sa*e*K,ca*e*f*K,ox+x*K,oy+y*K);c.drawImage(tp,li*S,(v+g*4)*S,S,S,-S/2,g?-S/2:-S*.74,S,S);};
  let ox=0,oy=0;const ouvre=function(x,y,h){ox=x*W;oy=y*W;c.save();c.setTransform(1,0,0,1,0,0);c.beginPath();c.rect(ox+2,oy+2,W-4,(h||1)*W-(y+(h||1)>=3?0:4));c.clip();},ferme=function(){c.setTransform(1,0,0,1,0,0);c.restore();};
  /* ---- LES QUATRE PINS du Huangshan : un tronc qui se tord, des plateaux d'aiguilles couchés comme des nuages ---- */
  for(let n=0;n<4;n++){ouvre(n,0);
    let x=256+(rg()-.5)*30,y=508;const pen=(n%2?1:-1)*(5+rg()*9),pts=[[x,y]],nb=11;
    for(let k=0;k<nb;k++){x+=pen*(1-k/nb*.7)+(rg()-.5)*22;y-=33+rg()*5;pts.push([x,y]);}
    const haut=pts[pts.length-1];
    const tronc=function(off,l0,lw,al){c.setTransform(K,0,0,K,ox,oy);c.lineCap='round';c.lineJoin='round';c.strokeStyle=l0;c.globalAlpha=al;for(let k=0;k<pts.length-1;k++){c.lineWidth=Math.max(1.2,(17-k*1.25)*lw);c.beginPath();c.moveTo(pts[k][0]+off*(1-k/nb*.6),pts[k][1]);c.lineTo(pts[k+1][0]+off*(1-(k+1)/nb*.6),pts[k+1][1]);c.stroke();}c.globalAlpha=1;};
    tronc(0,'#1f1712',1,1);tronc(-2.2,'#4a3526',.62,1);tronc(-4,'#8a6546',.24,.9); /* l'écorce : l'ombre, le corps, l'arête au soleil */
    /* les plateaux, du fond vers l'avant : chacun sa branche, son dessous d'ombre, son dos de lumière */
    const np=5+((rg()*2)|0),PL=[];for(let k=0;k<np;k++){const f=k/(np-1),b=pts[Math.round(3+f*(pts.length-5))],sg=(k+n)%2?1:-1,L=(58+rg()*46)*(1.15-.55*f);PL.push([b,b[0]+sg*L,b[1]-12-rg()*12,(74+rg()*34)*(1.12-.48*f),(19+rg()*8)*(1.1-.25*f)]);}
    PL.push([haut,haut[0]+(rg()-.5)*16,haut[1]+2,58+rg()*20,24+rg()*6]);
    for(const q of PL){const b=q[0],cx=q[1],cy=q[2],rx=q[3],ry=q[4];
      c.setTransform(K,0,0,K,ox,oy);c.lineCap='round';c.strokeStyle='#2a1e16';c.lineWidth=6;c.beginPath();c.moveTo(b[0],b[1]);c.quadraticCurveTo((b[0]+cx)/2,b[1]+7,cx,cy+8);c.stroke();c.strokeStyle='#6b4d36';c.lineWidth=2;c.beginPath();c.moveTo(b[0],b[1]-1.5);c.quadraticCurveTo((b[0]+cx)/2,b[1]+5,cx,cy+6);c.stroke();
      const N=Math.round(rx*1.05);for(let i=0;i<N;i++){const v=i/N,u=rg()*2-1,d=Math.sqrt(Math.max(0,1-u*u));
        const px=cx+u*rx*(1-.08*v),py=cy+ry*.62-v*ry*(.35+1.45*d),l=.7+4.3*v-Math.max(0,u)*.9-(1-d)*.4+(rg()-.5)*1.1;pose(0,l,px,py,27+rg()*13,u*.55+(rg()-.5)*.5);}
      if(performance.now()>JF.lim)yield;}
    ferme();}
  /* ---- LES DEUX TOUFFES : un dôme de feuillage aux bords rompus, l'ombre au pied, le soleil sur l'épaule gauche ---- */
  for(let n=0;n<2;n++){ouvre(2+n,1);
    const BO=[];for(let k=0;k<7+n;k++){const f=k/(6+n)-.5;BO.push([256+f*300+(rg()-.5)*30,508-(70+rg()*60)*(1.25-Math.abs(f)*1.5)-34,88-Math.abs(f)*40+rg()*30]);}
    BO.sort(function(a,b){return a[1]-b[1];});
    c.setTransform(K,0,0,K,ox,oy);c.fillStyle=col(.7);for(const b of BO){c.beginPath();c.ellipse(b[0],b[1]+8,b[2]*.80,b[2]*.66,0,0,PI2);c.fill();} /* le corps, plein : on ne voit pas le ciel à travers */
    c.beginPath();c.moveTo(40,508);c.quadraticCurveTo(90,400,256,388);c.quadraticCurveTo(422,400,472,508);c.closePath();c.fill();
    for(const b of BO){const N=Math.round(b[2]*1.35);for(let i=0;i<N;i++){const v=i/N,a=rg()*PI2,r=Math.sqrt(rg()),ux=Math.cos(a)*r,uy=Math.sin(a)*r;
        const px=b[0]+ux*b[2],py=b[1]+uy*b[2]*.82;if(py>492)continue;const l=2.1-uy*2.1-ux*.7+v*1.0-(py>440?(py-440)*.02:0)+(rg()-.5)*1;pose(1,l,px,py,46+rg()*20,(rg()-.5)*1.2);}
      if(performance.now()>JF.lim)yield;}
    for(let i=0;i<46;i++)pose(1,.5+rg()*1.3,36+i/46*440+(rg()-.5)*14,494-rg()*26,44+rg()*14,(rg()-.5)*.8); /* le pied, au ras de la roche */
    ferme();}
  /* ---- LES DEUX RIDEAUX DE LIANES (512 × 1024, peints la tête en bas : le haut de la liane au BAS de la case) : une frange touffue sous la roche, puis des guirlandes
     de feuilles qui s'effilent, larges à l'attache et fines au bout, quelques fils entre elles — des masses, plus des traits d'un pixel ---- */
  for(let n=0;n<2;n++){ouvre(n,1,2);const H=1024;
    const NG=10,G=[];for(let k=0;k<NG;k++){const f=(k+.5)/NG;G.push({x:52+f*408+(rg()-.5)*30,L:H*(.34+.60*Math.pow(rg(),.75))*(1-.45*Math.pow(Math.abs(f*2-1),2.2)),w:24+rg()*17,b:(rg()-.5)*54,p:rg()*PI2,z:rg()});}
    G.sort(function(a,b){return a.z-b.z;});
    const axe=function(g,u){return g.x+Math.sin(u*2.6+g.p)*g.b*u-Math.sin(g.p)*g.b*u*.3;},larg=function(g,u){return g.w*(1.3-u*1.12)*(.84+.16*Math.sin(u*g.L*.045+g.p));};
    for(const g of G){
      /* le corps de la guirlande, plein et sombre : entre deux feuilles on voit la liane, pas le ciel */
      c.setTransform(K,0,0,K,ox,oy);c.fillStyle=col(.5+g.z*.9);c.beginPath();for(let i=0;i<=24;i++){const u=i/24,x=axe(g,u)-larg(g,u)*.72;if(i)c.lineTo(x,H-u*g.L);else c.moveTo(x,H);}for(let i=24;i>=0;i--){const u=i/24;c.lineTo(axe(g,u)+larg(g,u)*.72,H-u*g.L);}c.closePath();c.fill();
      const N=Math.round(g.L/6.2);
      for(let i=0;i<N;i++){const u=i/N,yy=u*g.L,o=(rg()*2-1)*(.75+.25*rg()),w=larg(g,u);
        const l=.9+g.z*1.7+u*1.0-o*.95+(rg()-.5)*1.0;pose(1,l,axe(g,u)+o*w*.86,H-yy-6,(50-21*u)+rg()*10,(rg()-.5)*.6,1.3);}
      if(performance.now()>JF.lim)yield;}
    {const fr=[];for(let k=0;k<=16;k++)fr.push(96*(1-.5*Math.pow(Math.abs(k/8-1),2.6))*(.55+.75*rg())); /* la frange : une masse de feuillage sous la roche */
     c.setTransform(K,0,0,K,ox,oy);c.fillStyle=col(.6);c.beginPath();c.moveTo(26,H);for(let k=0;k<=16;k++)c.lineTo(26+k/16*460,H-fr[k]*.9);c.lineTo(486,H);c.closePath();c.fill();
     for(let i=0;i<230;i++){const v=i/230,x=26+rg()*460,q=(x-26)/460*16,e=fr[Math.min(16,q|0)],yy=(1-v)*e*(.25+.85*rg());pose(1,.5+1.5*(yy/110)+v*1.5+(rg()-.5)*1.1,x,H-yy-8,44+rg()*16,(rg()-.5)*.9,1.2);}}
    /* LA TÊTE DE LA LIANE (25/12/2026, Jade au maximum) : posée contre une paroi, et non sous un surplomb, on voyait son haut coupé net, un rectangle sombre. Le haut est mordu en arrondi, par petites
       bouchées de feuille ; le milieu garde presque toute sa hauteur (sous la roche, rien ne change). Un hasard à part : le reste de la planche ne bouge pas. ?sans=jadetete = l'avant. */
    if(FORET.tete){const rt=mulberry32(0x7E7E+n);c.globalCompositeOperation='destination-out';c.fillStyle='#000';c.setTransform(K,0,0,K,ox,oy);
      const d9=function(x){return 9+150*Math.pow(Math.abs(x-256)/250,3.2);};c.beginPath();c.moveTo(-4,H+4);for(let x=-4;x<=516;x+=7)c.lineTo(x,H-d9(x)-rt()*17);c.lineTo(516,H+4);c.closePath();c.fill();
      for(let i=0;i<70;i++){const x=rt()*512,a=(x>256?-1:1)*(.35+rt()*.8);c.beginPath();c.ellipse(x,H-d9(x)-rt()*12,9+rt()*13,3+rt()*3.5,a,0,PI2);c.fill();}
      c.globalCompositeOperation='source-over';}
    ferme();if(performance.now()>JF.lim)yield;}
  /* ---- LES CRISTAUX (jade-embellie.js) : les mêmes, deux fois plus fins ---- */
  for(let v=0;v<2;v++){c.save();c.setTransform(1,0,0,1,(2+v)*W,2*W);c.beginPath();c.rect(2,2,W-4,W-2);c.clip();jadeCristalPeint(c,W,v);c.restore();}
  return cv;}
