/* ===== LA GROTTE N'A PLUS BESOIN D'ÊTRE ENTIÈRE POUR PARTIR (26/12/2026, Sacha : « le lancement du jeu, l'écran de démarrage, et quand on lance une partie en mode solo, c'était trop lent ») =====
   MESURÉ (banc « chrono », page de l'app, à chaud, joueur pressé) : le menu s'ouvrait en 4,1 à 4,9 s pour toutes les maps, sauf la grotte : 7,5 à 7,9 s ; et un REJOUER qui tombait sur elle prenait 2,9 s au lieu
   de 0,5. Le fil du jeu n'y était pour rien : il ATTENDAIT l'ouvrier, qui taille les ~400 tronçons de la grotte entière (~1,7 s), jusqu'au portail, à cinq kilomètres du départ.
   Désormais, dans l'app :
   · les tronçons que le départ peut montrer passent devant : les 1 100 premiers mètres de route (la règle de toujours d'une grotte bâtie d'un trait), et tous ceux qui se trouvent, à vol d'oiseau, à portée de
     vue des premiers mètres (la brume de la mine s'arrête à 740 m au plus), même si la route n'y passe que bien plus loin ;
   · les premiers posés, le menu peut s'ouvrir ; les seconds aussi, JOUER, REJOUER et RECOMMENCER peuvent partir (prebAssez) ; l'ouvrier finit le reste pendant la fin du film, le menu, le piqué, au pire pendant
     les premières secondes de course ;
   · en course, un tronçon que l'ouvrier est en train de tailler n'est plus retaillé sur le fil du jeu (8 à 20 ms d'un coup) : il vient à l'image suivante. Si l'ouvrier se tait 1,5 s, on fait comme avant.
   La roche est la même au bit près, la collision aussi (elle lit la grille, déjà entière). L'app seulement ; `?sans=vitegrotte` : comme avant. `dbgGrotteTot()`. */
const GRT_TOT={vue:760,route:250,n:0,pres:0,total:0,loin:0,patiente:0,tard:0};
function grtProches(V,R,ord){ /* range `ord` : d'abord les 1 100 premiers mètres, puis ce qui est à portée de vue du départ, puis le reste (chaque groupe garde l'ordre de la route) ; rend le nombre des deux premiers (0 : comme avant) */
  if(!VITE.grotte||!(R.n>1))return 0;
  const C=16*V.B,D=GRT_TOT.vue+C*.8661,D2=D*D,Q=[],a=[],b=[],c9=[]; /* ,8661 : du centre d'un tronçon à son coin */
  for(let q=R.i0|0,s9=-1e9;q<R.n&&R.S[q]<=GRT_TOT.route;q++)if(R.S[q]-s9>=30){s9=R.S[q];Q.push(q);}
  if(!Q.length)return 0;
  for(const c of ord){if(R.S[Math.min(R.n-1,V.chS[c])]<=1100){a.push(c);continue;}
    const d=V.cle[c],x=V.ox+(d%V.CX+.5)*C,y=V.oy+(((d/V.CX)|0)%V.CY+.5)*C,z=V.oz+(((d/(V.CX*V.CY))|0)+.5)*C;let vu=false;
    for(const q of Q){const dx=x-R.X[q],dy=y-R.Y[q],dz=z-R.Z[q];if(dx*dx+dy*dy+dz*dz<D2){vu=true;break;}}
    (vu?b:c9).push(c);}
  let i=0;for(const l of [a,b,c9])for(const c of l)ord[i++]=c;
  GRT_TOT.n++;GRT_TOT.pres=a.length;GRT_TOT.loin=b.length;GRT_TOT.total=ord.length;GROTTE.pres0=a.length;return a.length+b.length;}
function grtPatiente(J){ /* (grwMailleDe) vrai : ce tronçon lointain est chez l'ouvrier, qui travaille ; on le prendra plus tard */
  if(!VITE.grotte||!(GROTTE.pres>0)||GROTTE.fi<GROTTE.pres||J.annule||!GRW.w)return false;
  if(performance.now()-(J.der||0)>1500){GRT_TOT.tard++;return false;}
  GRT_TOT.patiente++;return true;}
function prebAssez(menu){ /* vrai : du départ préparé d'avance, il ne manque plus que des tronçons que le départ ne montre pas. `menu` : pour OUVRIR LE MENU, les 1 100 premiers mètres suffisent (la course est encore à trois secondes au moins : le toucher, le piqué) ; pour PARTIR, tout ce qui est à portée de vue */
  if(!VITE.grotte)return false;
  try{const W=PREB.W;if(!W||!PREB.dep||PREB.fait||W.piste!=='grotte')return false;const G=W.mods&&W.mods[0]&&W.mods[0][1];return !!G&&!!G.file&&G.pres>0&&G.fi>=(menu?G.pres0:G.pres);}catch(e){return false;}}
window.dbgGrotteTot=function(){return Object.assign({on:VITE.grotte,assez:prebAssez(),faits:GROTTE.fi,file:GROTTE.file?GROTTE.file.length:0,pret:!!GROTTE.pret},GRT_TOT);};
