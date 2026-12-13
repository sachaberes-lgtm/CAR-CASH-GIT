/* ===== LE MULTIJOUEUR, LES BLASONS DE CLASSE (2026-12-12, Sacha : « l'hexagone, il est pas en pixels », « stylé », une progression « comme dans Clash of Clans ») =====
   UN BLASON EN PIXELS PAR CLASSE, de plus en plus riche : E bronze (l'écu nu) · D argent (le cimier, les rivets) · C or (la couronne, le rubis) ·
   B diamant (bleu glacé, à facettes, des cristaux, un éclat qui passe) · A obsidienne (noir violet, les cornes, le liseré qui bat) · S la flamme (animée).
   Dessiné point par point sur une grille de 21 x 24 (un canevas par classe, 4 images côte à côte), posé en image de fond `image-rendering:pixelated`.
   UNE SEULE FONCTION, partout où une classe s'affiche (entrée, recherche, salle privée, classement) :
     MULTI.blason(classe,taille) rend le HTML d'un blason ; `taille` = le côté d'un point en px (1 = 21 x 24 px ; 2 par défaut ; 5 = le grand de l'entrée).
   Le style qui va avec (.muBl) est dans css/multi.css ; les images sont posées ici, dans <style id="muBlasons">. `window.dbgBlasons()` les montre toutes. */
MULTI.CL_COUL={E:'#d08a4e',D:'#c9d3e6',C:'#ffd75e',B:'#7fe3ff',A:'#a45cff',S:'#ff7a2e'};
MULTI.blason=function(c,t){ c=MULTI.CL_COUL[c]?c:'E'; return '<i class="muBl muBl'+c+'" style="--bt:'+(+t||2)+'" role="img" aria-label="Classe '+c+'"></i>'; };
(function(){
  const W=21,H=24,N=4;
  /* [encre, ombre, corps, clair, éclat, lettre, ombre de la lettre] */
  const PAL={
    E:['#2b1408','#7a4320','#b06a36','#d99560','#f3c79a','#2b1408','#e7b184'],
    D:['#1d2233','#6d7892','#a4afc6','#d5dcec','#ffffff','#1d2233','#eef2fb'],
    C:['#3d2400','#b3730c','#f0b422','#ffdc62','#fff7c4','#4a2a00','#ffeb9a'],
    B:['#082a4d','#2a86c9','#58c4f2','#a8ecff','#ffffff','#06284a','#d6f6ff'],
    A:['#6b35c9','#120a1f','#241338','#3a1f5c','#a45cff','#d9b8ff','#07040d'], /* le bord est violet : un écu noir ne se lirait pas sur le fond de nuit */
    S:['#4a0700','#b81a00','#ff5a1f','#ffb02e','#fff3a0','#ffffff','#7a1000']};
  const GLYPHE={E:['11111','10000','10000','11110','10000','10000','11111'],D:['11110','10001','10001','10001','10001','10001','11110'],
    C:['01111','10000','10000','10000','10000','10000','01111'],B:['11110','10001','10001','11110','10001','10001','11110'],
    A:['01110','10001','10001','11111','10001','10001','10001'],S:['01111','10000','10000','01110','00001','00001','11110']};
  /* l'écu : 15 de large (colonnes 3 à 17), 16 de haut ; neuf rangs pleins puis la pointe */
  const X0=3,LARG=15,HAUT=16;
  const retrait=function(r){ return r<9?0:r-8; };
  const dessine=function(cl,f){
    const P=PAL[cl],g=[]; for(let y=0;y<H;y++)g.push(new Array(W).fill(null));
    const y0=(cl==='E'||cl==='D')?4:6; /* les écus sans ornement haut remontent : ils restent au milieu de leur case */
    const p=function(x,y,c){ if(x>=0&&x<W&&y>=0&&y<H)g[y][x]=c; };
    const dans=function(x,r){ if(r<0||r>=HAUT)return false; const k=retrait(r); return x>=X0+k&&x<X0+LARG-k; };
    /* --- ce qui passe DERRIÈRE l'écu --- */
    if(cl==='S'){ /* la flamme : des langues qui montent, jaunes au pied, rouges à la pointe ; elles lèchent aussi les flancs */
      for(let x=1;x<=19;x++){
        let h=2+((x*7+f*5)%5)+(((x+f)&1)?1:0); if(x<3||x>17)h=Math.min(h,2+((x+f)&1)); h=Math.min(h,6);
        for(let k=0;k<h;k++){ const y=y0-k,t=k/h; p(x,y,t>.62?'#ff3b1f':t>.3?'#ff8d2e':'#ffe35e'); }
      }
      for(let r=0;r<10;r++){ const a=((r*3+f*2)%4); if(a<2){ p(2,y0+r,a?'#ff8d2e':'#ff3b1f'); p(18,y0+((r+2)%10),a?'#ff8d2e':'#ff3b1f'); } if(a===0){ p(1,y0+r,'#ff3b1f'); p(19,y0+((r+5)%10),'#ff3b1f'); } }
      p((4+f*5)%19+1,0,'#ffe35e'); p((11+f*7)%19+1,1,'#ff8d2e'); /* les étincelles */
    }
    if(cl==='A'){ /* les cornes d'obsidienne, deux épines aux flancs */
      const C=[[4,5],[3,5],[3,4],[2,4],[2,3],[1,3],[2,2],[1,2],[1,1],[0,1],[0,0]];
      for(const q of C){ const cc=(q[0]+q[1])%3===0?(f?P[4]:'#7a3fd0'):P[2]; p(q[0],q[1]+y0-6,cc); p(W-1-q[0],q[1]+y0-6,cc); }
      for(const q of [[2,9],[1,10],[2,10],[2,11]]){ p(q[0],q[1],P[2]); p(W-1-q[0],q[1],P[2]); } p(1,10,f>1?P[4]:'#7a3fd0'); p(19,10,f>1?P[4]:'#7a3fd0');
    }
    if(cl==='B'){ /* les cristaux : trois pointes de glace au-dessus, deux éclats aux flancs */
      for(const q of [[10,0,6],[6,2,4],[14,2,4]])for(let k=0;k<q[2];k++){ p(q[0],q[1]+k,k?P[3]:P[4]); if(k>0)p(q[0]-1,q[1]+k,P[2]); if(k>1)p(q[0]+1,q[1]+k,P[1]); }
      for(const q of [[1,9],[2,8],[2,9],[2,10]]){ p(q[0],q[1],P[3]); p(W-1-q[0],q[1],P[2]); }
    }
    if(cl==='C'){ /* la couronne : trois pointes, le bandeau, un rubis */
      for(const x of [6,10,14]){ p(x,1,P[4]); p(x,2,P[3]); for(const d of [-1,0,1])p(x+d,3,d<1?P[3]:P[2]); }
      for(let x=5;x<=15;x++){ p(x,4,x<12?P[3]:P[2]); p(x,5,P[1]); } p(10,4,'#ff3b4e'); p(6,4,'#fff7c4'); p(14,4,'#fff7c4');
    }
    if(cl==='D'){ for(let x=6;x<=14;x++){ p(x,y0-2,x<11?P[3]:P[2]); p(x,y0-1,P[1]); } p(10,y0-3,P[4]); p(9,y0-3,P[3]); p(11,y0-3,P[2]); } /* le cimier */
    /* --- l'écu --- */
    for(let r=0;r<HAUT;r++)for(let x=X0;x<X0+LARG;x++){
      if(!dans(x,r))continue;
      const bord=!dans(x-1,r)||!dans(x+1,r)||!dans(x,r-1)||!dans(x,r+1);
      let c;
      if(bord)c=P[0];
      else if(cl==='B'){ /* les facettes : quatre pans autour du cœur, les arêtes blanches */
        const dx=x-10,dy=r-7; c=dx<0&&dy<0?P[3]:dx>=0&&dy<0?P[2]:dx<0?P[2]:P[1];
        if(Math.abs(dx)===Math.abs(dy)&&Math.abs(dx)>3)c=P[4]; if(dx===0&&dy<-4)c=P[4];
        if(f&&x+r===6+f*7)c=P[4]; /* l'éclat qui traverse */
      }
      else if(cl==='A'){ c=(r<2||x<X0+2)?P[3]:(x>X0+LARG-4||r>10)?P[1]:P[2]; if(!dans(x-2,r)||!dans(x,r-2)||!dans(x+2,r)||!dans(x,r+2))c=[ '#5a2ea0',P[4],'#c48bff',P[4] ][f]; } /* le liseré violet qui bat */
      else{
        c=P[2];
        if(r===1||x===X0+1||(!dans(x-2,r)&&r<9))c=P[3];
        if(x>=X0+LARG-3||!dans(x+2,r)||!dans(x,r+2))c=P[1];
        if(r===1&&x<X0+5)c=P[4];
        if(cl!=='E'&&(x+r===9||x+r===10)&&r>1)c=cl==='S'?P[3]:P[4]; /* le reflet en travers : à partir de l'argent */
        if(cl==='S'&&r>9)c=P[1];
      }
      p(x,y0+r,c);
    }
    if(cl==='D'||cl==='C'){ p(X0+2,y0+2,P[0]); p(X0+LARG-3,y0+2,P[0]); } /* les rivets */
    /* --- la lettre : 5 x 7, son ombre un point plus bas --- */
    const G=GLYPHE[cl];
    for(let pass=0;pass<2;pass++)for(let j=0;j<7;j++)for(let i=0;i<5;i++)if(G[j][i]==='1')p(8+i,y0+2+j+(pass?0:1),pass?P[5]:P[6]);
    return g;
  };
  /* (2026-12-13, optimisation multi mobile) LES BLASONS À LA DEMANDE : 6 toiles, 24 dessins point par point, 6 PNG encodés et un <style> se faisaient AU LANCEMENT du jeu,
     même sans jamais ouvrir le Survivant ; ils se font au 1er MULTI.blason (le 1er écran du mode qui en montre un). Même image. */
  let poses=false;
  const poser=function(){ if(poses)return; poses=true;
  let css='';
  try{
    for(const cl in PAL){
      const cv=document.createElement('canvas'); if(typeof cv.toDataURL!=='function')break; /* le jeu sans écran des tests n'a pas de vrai canvas */ cv.width=W*N; cv.height=H; const x=cv.getContext('2d');
      for(let f=0;f<N;f++){ const g=dessine(cl,(cl==='B'||cl==='A'||cl==='S')?f:0); for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(g[j][i]){ x.fillStyle=g[j][i]; x.fillRect(f*W+i,j,1,1); } }
      css+='#multi .muBl'+cl+'{background-image:url('+cv.toDataURL()+')}';
    }
    const s=document.createElement('style'); s.id='muBlasons'; s.textContent=css; document.head.appendChild(s);
  }catch(e){ console.warn('MULTI blasons',e); }
  };
  const blason0=MULTI.blason; MULTI.blason=function(c,t){ poser(); return blason0(c,t); };
  window.dbgBlasons=function(t){ return ['E','D','C','B','A','S'].map(function(c){ return MULTI.blason(c,t||4); }).join(''); };
})();
