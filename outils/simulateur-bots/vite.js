/* ===== VITE (30/12/2026) : le meme jeu, sans fabriquer les images =====
   Le simulateur ne montre rien : ce qui ne sert qu'a dessiner est retire, ce qui sert aux chocs est garde (et calcule plus vite, au bit pres).
   REGLE : meme graine = meme course, a l'empreinte pres (outils/controle-vite.js compare avec le moteur d'origine sur chaque decor). Une piece qui
   changerait la course n'entre pas ici. Rien n'est ecrit dans moteur/ : tout est pose en memoire, apres le chargement. */
'use strict';
const PIECES = {
  /* le bruit de la roche : la case de l'echantillon d'avant est souvent la meme, ses 8 coins sont gardes (memes nombres) */
  bruit: `(function(){const T=1<<13,M=T-1,I=new Int32Array(T*4),C=new Float64Array(T*8),P=new Uint8Array(T),h=grtH3;
    grtN3=function(x,y,z,s){const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),fx=x-i,fy=y-j,fz=z-k,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),w=fz*fz*(3-2*fz);
      const q=(Math.imul(i,73856093)^Math.imul(j,19349663)^Math.imul(k,83492791)^Math.imul(s,2654435))&M,n=q*4,o=q*8;
      if(!P[q]||I[n]!==i||I[n+1]!==j||I[n+2]!==k||I[n+3]!==s){P[q]=1;I[n]=i;I[n+1]=j;I[n+2]=k;I[n+3]=s;
        C[o]=h(i,j,k,s);C[o+1]=h(i+1,j,k,s);C[o+2]=h(i,j+1,k,s);C[o+3]=h(i+1,j+1,k,s);C[o+4]=h(i,j,k+1,s);C[o+5]=h(i+1,j,k+1,s);C[o+6]=h(i,j+1,k+1,s);C[o+7]=h(i+1,j+1,k+1,s);}
      const a=C[o],b=C[o+1],c=C[o+2],d=C[o+3],e=C[o+4],f=C[o+5],g=C[o+6],l=C[o+7];
      return (a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v)*(1-w)+(e+(f-e)*u+(g-e)*v+(e-f-g+l)*u*v)*w;};})()`,
  /* le reflet du ciel sur la carrosserie : 6 images peintes point par point */
  reflet: `(function(){envCielCalc=function(stops,s1,s2,sunHalo,sd,T,ECL,S){const O=[];for(let f=0;f<6;f++)O.push(new Uint8ClampedArray(S*S*4));return O;};})()`,
  /* (essaye et refuse : le vent a l'ecran, ventDessine — il pioche dans le hasard du jeu, la course changeait) */
  /* la peinture de la route (les traits, les marquages) */
  peinture: `(function(){arPeint=function*(){};})()`,
  /* le maillage visible de la grotte : les chocs lisent les cases creusees (GROTTE.V), jamais lui */
  roche: `(function(){grtTronconG=function*(c){const V=GROTTE.V,d=V.cle[c],ci=d%V.CX,cj=((d/V.CX)|0)%V.CY,ck=(d/(V.CX*V.CY))|0,C=16*V.B,g=new THREE.Group();g.position.set(V.ox+ci*C,V.oy+cj*C,V.oz+ck*C);g.matrixAutoUpdate=false;g.updateMatrix();
    g.userData.c=new THREE.Vector3(g.position.x+C/2,g.position.y+C/2,g.position.z+C/2);GROTTE.root.add(g);GROTTE.grp.push(g);};})()`,
  /* les cubes fins des pics de jade, vus de pres seulement */
  cubes: `(function(){finTravail=function(){};})()`
};
/* pose les pieces ; rend la liste de celles qui n'ont pas pu l'etre */
function poser(J, sans) {
  /* sans : 'a,b' = retirer ces pieces ; 'tout' = le moteur d'origine ; '+a,b' = seulement ces pieces (pour les controles) */
  const seul = String(sans || '')[0] === '+', S = new Set(String(sans || '').replace(/^\+/, '').split(',')), rate = [];
  for (const k in PIECES) { if (seul ? !S.has(k) : S.has(k) || S.has('tout')) continue; try { J.ev(PIECES[k]); } catch (e) { rate.push(k + ' : ' + e.message); } }
  return rate;
}
module.exports = { poser, PIECES };
