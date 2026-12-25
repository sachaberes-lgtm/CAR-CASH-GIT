/* ===== LES GRAPHIQUES DE L'INVENTAIRE, ANIMES (25/12/2026, Sacha : « je veux des animations pour ces graphiques ») =====
   Un clip par graphique, meme style que les autres : fond sombre, gris violet pour ce qui attend, l'or pour ce qui compte, une etape a la fois.
   Les chiffres viennent tous de graphiques.json (outils/donnees-graphiques.js), sans retouche ; ce qui est simplifie est dit au-dessus de chaque clip.
   usage : CLIP=<nom> node graphiques.js --donnees <dossier> --sortie <film.mp4> [--coeurs 2] ; les noms : voir CLIPS en bas. */
'use strict';
const F=require('./outils/film.js'),{cl,lisse,mel,mc,GRIS,OR,TXT,ROUGE,FOND,nor,sous,plus,vec}=F,fs=require('fs'),path=require('path');
const texte=F.texte,med=v=>{v=v.slice().sort((a,b)=>a-b);const n=v.length;return n%2?v[n>>1]:(v[n/2-1]+v[n/2])/2;},fr=(v,d=0)=>v.toFixed(d).replace('.',',');
const titre=(T,m,t,i=1)=>texte(T,m,130,104,5,TXT,.95*lisse(.1,.7,t)*i),sousT=(T,m,t,i=1)=>texte(T,m,130,166,3,GRIS,1.0*lisse(.25,.9,t)*i);
/* une barre nette, de x0 a x1, haute de 2h */
const barre=(T,x0,x1,y,h,c,i)=>{if(x1-x0>.5&&i>.003)T.quad([x0,y-h,x1,y-h,x1,y+h,x0,y+h],c.map(v=>v*i),i);};
const croix=(T,x,y,r,c,i)=>{T.seg(x-r,y-r,x+r,y+r,2.2,c,i);T.seg(x-r,y+r,x+r,y-r,2.2,c,i);};
const point=(T,x,y,r,c,i)=>{if(i>.003)T.disque(x,y,r,c,i,i);};
const grille=(T,x0,x1,ys,t,u='')=>{const a=lisse(.2,.9,t);for(const [y,m] of ys){T.seg(x0,y,x1,y,1,GRIS,.20*a);texte(T,m+u,x0-24,y-11,3,GRIS,.85*a,1);}};
/* une ligne qui se dessine jusqu'a l'abscisse xm ; rend son bout */
const courbe=(T,P,xm,e,c,i)=>{let b=P[0];for(let k=0;k+1<P.length;k++){const p=P[k],q=P[k+1];if(p[0]>xm)break;const u=q[0]>xm?(xm-p[0])/(q[0]-p[0]||1):1;b=[mel(p[0],q[0],u),mel(p[1],q[1],u)];T.seg(p[0],p[1],b[0],b[1],e,c,i);}return b;};
/* la meme chose pour un chemin quelconque, u de 0 a 1 (en longueur) */
const chemin=P=>{const L=[0];for(let k=1;k<P.length;k++)L.push(L[k-1]+Math.hypot(P[k][0]-P[k-1][0],P[k][1]-P[k-1][1]));return L;};
const tracer=(T,P,u,e,c,i,u0=0)=>{const n=(P.length-1)*u;let b=P[0];for(let k=Math.floor((P.length-1)*u0);k<n&&k+1<P.length;k++){const v=Math.min(1,n-k);b=[mel(P[k][0],P[k+1][0],v),mel(P[k][1],P[k+1][1],v)];T.seg(P[k][0],P[k][1],b[0],b[1],e,c,i);}return b;};
const CLIPS={};

/* 1. PARTIE DE ZERO. 300 generations de 24 voitures dans une copie du jeu (20 octobre) ; gris : le meilleur de chaque generation, deux essais ; or : leur mediane sur
   21 generations. A la fin : le meilleur cerveau, rejoue sur 24 voitures, ne reussit aucune figure (5799d5bb1). */
CLIPS['progres-de-zero']={duree:13,faire(O){const {a,b}=O.zero,n=a.length,X=g=>250+1450*g/n,Y=m=>880-600*m/12000,mm=a.map((_,i)=>{const v=[];for(let k=Math.max(0,i-10);k<=Math.min(n-1,i+10);k++)v.push(a[k],b[k]);return med(v);}),li=F.adoucir(mm,2);
  const A=a.map((v,i)=>[X(i),Y(v)]),B=b.map((v,i)=>[X(i),Y(v)]),M=li.map((v,i)=>[X(i),Y(v)]);
  return (T,t)=>{const g=(n-1)*lisse(.7,8.4,t),fin=lisse(9,9.8,t);grille(T,250,1700,[[Y(0),0],[Y(4000),4],[Y(8000),8],[Y(12000),12]],t);titre(T,'300 GÉNÉRATIONS',t);sousT(T,'DISTANCE PARCOURUE, EN KM',t);
    courbe(T,A,X(g),.7,GRIS,.34);courbe(T,B,X(g),.7,GRIS,.34);const q=courbe(T,M,X(g),2.4,OR,.95);point(T,q[0],q[1],8,OR,lisse(.6,.9,t));
    texte(T,'GÉNÉRATION '+Math.round(1+g*299/(n-1)),250,925,3,GRIS,lisse(.3,.9,t));texte(T,fr(F.lire(li,g)/1000,1)+' KM',Math.min(q[0]+24,1700),q[1]-64,4,OR,.95*lisse(.6,.9,t),lisse(1200,1500,q[0]));
    texte(T,'FIGURES RÉUSSIES : 0',1700,925,4,ROUGE,.95*fin,1);};}};

/* 2. EST-CE QUE CA APPREND ? 40 courses jamais vues a l'entrainement, toujours les memes (le « coffre »), evolution du PC Ryzen. Le niveau moyen sur 30.
   Le trait monte d'un coup quand un nouveau champion est mesure. */
CLIPS['champion-contre-depart']={duree:12,faire(O){const C=O.coffre,X=g=>330+1180*g/401,Y=p=>880-600*p/12,P=[];C.forEach((c,i)=>{if(i&&C[i-1].champion!==c.champion){P.push([Math.max(X(c.g)-22,X(C[i-1].g)+1),Y(C[i-1].champion)]);}P.push([X(c.g),Y(c.champion)]);});
  return (T,t)=>{const x=mel(330,1510,lisse(1.4,8,t)),d=C[0].depart,f=C[C.length-1].champion,fin=lisse(8.4,9.2,t);grille(T,330,1510,[[Y(0),0],[Y(4),4],[Y(8),8],[Y(12),12]],t);titre(T,'EST-CE QUE ÇA APPREND ?',t);sousT(T,'NIVEAU MOYEN SUR 40 COURSES JAMAIS VUES',t);
    T.seg(330,Y(d),mel(330,1510,lisse(.6,1.4,t)),Y(d),1.8,GRIS,.95);const q=courbe(T,P,x,2.8,OR,.95);point(T,q[0],q[1],9,OR,lisse(1.2,1.5,t));
    for(let i=1;i<C.length;i++)if(C[i].champion!==C[i-1].champion)point(T,X(C[i].g),Y(C[i].champion),7,OR,lisse(0,30,x-X(C[i].g)));
    texte(T,'AU DÉPART',1540,Y(d)-11,3,GRIS,lisse(1,1.6,t));texte(T,'LE CHAMPION',1540,Y(f)-11,3,OR,fin);
    T.seg(1510+18,Y(d)-20,1510+18,mel(Y(d)-20,Y(f)+22,fin),1.6,OR,.8*fin);texte(T,'+5',1562,(Y(d)+Y(f))/2-34,8,OR,.95*lisse(8.9,9.6,t));texte(T,'NIVEAUX',1562,(Y(d)+Y(f))/2+42,3,OR,.95*lisse(8.9,9.6,t));
    texte(T,'GÉNÉRATION '+Math.round(cl((x-330)/1180,0,1)*401),330,925,3,GRIS,lisse(.3,.9,t));};}};

/* 3. LA PREMIERE MORT. Le meilleur bot des generations 1, 10, 51, 100 et 215, chacun sur les memes 12 courses : un point = une course, le trait = la mediane. */
CLIPS['premiere-mort']={duree:14,faire(O){const Y=s=>890-600*s/330,X=k=>400+290*k;
  return (T,t)=>{grille(T,250,1720,[[Y(0),0],[Y(100),100],[Y(200),200],[Y(300),300]],t);titre(T,'COMBIEN DE TEMPS AVANT LE CRASH ?',t);sousT(T,'EN SECONDES, 12 COURSES PAR BOT',t);
    O.mort.forEach((m,k)=>{const t0=1+k*2,a=lisse(t0-.5,t0,t),h=lisse(t0,t0+1.5,t),x=X(k),der=k===4,p=m.med,av=1-lisse(1.4,2,t-t0)*(der?0:1);texte(T,m.g===1?'GÉN. 1':m.g,x,925,m.g===1?3:3,TXT,.9*a,.5);
      m.t.slice().sort((q,w)=>q-w).forEach((s,j)=>{const s2=Math.min(s,340*h),x2=x+((j*7)%12-5.5)*9;point(T,x2,Y(s2),7,GRIS,.95*lisse(t0,t0+.2,t));});
      const c=mc(OR,TXT,(1-av)*(der?0:.0)),b=lisse(t0+1.4,t0+1.9,t);T.seg(x-58*b,Y(p),x+58*b,Y(p),3,c,.95*b);texte(T,Math.round(p)+' S',x+72,Y(p)-11,3,c,.95*b);});};}};

/* 4. L'EXPERT CONTRE LA GENERATION 215. Memes 12 courses. Tout part ensemble ; chaque trait s'arrete a la premiere mort. */
CLIPS['expert-contre-215']={duree:13,faire(O){const D=O.duel.slice().sort((a,b)=>b[0]-a[0]),X=s=>250+1430*s/600,Y=k=>270+52*k,T0=1.2,TV=7.6;
  return (T,t)=>{const s=600*cl((t-T0)/TV,0,1),fin=lisse(9,9.7,t);titre(T,"L'EXPERT CONTRE LE BOT ÉVOLUÉ",t);sousT(T,'QUI TIENT LE PLUS LONGTEMPS ? 12 COURSES',t);let n=0;
    for(let m=0;m<=600;m+=200){T.seg(X(m),240,X(m),870,1,GRIS,.18*lisse(.2,.9,t));texte(T,m+(m===600?' S':''),X(m),900,3,GRIS,.85*lisse(.2,.9,t),.5);}
    D.forEach(([e,g],k)=>{const y=Y(k),xe=X(Math.min(s,e)),xg=X(Math.min(s,g)),me=lisse(0,12,s-e),mg=lisse(0,12,s-g),gagne=e>g;if(gagne&&s>=g+4)n++;
      T.seg(X(0),y-7,xe,y-7,2.6,OR,(gagne?.9:mel(.9,.35,fin)));T.seg(X(0),y+8,xg,y+8,2.2,gagne?GRIS:mc(GRIS,TXT,fin),.95);point(T,xe,y-7,7,OR,lisse(.8,1.2,t)*(gagne?1:mel(1,.45,fin)));point(T,xg,y+8,6,mc(GRIS,TXT,gagne?0:fin),lisse(.8,1.2,t));});
    texte(T,"L'EXPERT",1680,700,4,OR,lisse(.6,1.2,t),1);texte(T,'GÉNÉRATION 215',1680,752,4,GRIS,lisse(.6,1.2,t),1);
    texte(T,"L'EXPERT GAGNE "+n+' FOIS SUR 12',1680,960,4,OR,.95*lisse(3,3.6,t),1);};}};

/* 5. CINQ CHAMPIONS. Le pilote reecrit par un modele de langage, 27 novembre : 5 versions sacrees ; leur niveau moyen sur 20 courses de controle : 4,8 puis 5,7 puis 6,8, et
   plus rien ensuite (les trois dernieres rejouent ces 20 courses a l'identique). */
CLIPS['cinq-champions']={duree:12.5,faire(O){const G=O.lignee.gen,V=id=>O.lignee.pilotes[id].validation.palier_moyen,X=g=>330+1290*g/14,Y=p=>880-600*p/8,S=[[0,V('c0025')],...G.filter(g=>g.sacre).map(g=>[g.g,V(g.sacre)])],P=[];S.forEach((s,i)=>{if(i)P.push([X(s[0])-1,Y(S[i-1][1])]);P.push([X(s[0]),Y(s[1])]);});P.push([X(14),Y(S[S.length-1][1])]);
  return (T,t)=>{const x=mel(X(0),X(14),cl((t-1)/7.4,0,1)),fin=lisse(8.9,9.6,t);grille(T,330,1620,[[Y(0),0],[Y(2),2],[Y(4),4],[Y(6),6],[Y(8),8]],t);titre(T,'5 CHAMPIONS DE SUITE',t);sousT(T,'NIVEAU MOYEN SUR 20 COURSES DE CONTRÔLE',t);
    const plat=X(7)+2;courbe(T,P,Math.min(x,plat),3,OR,.95);if(x>plat)T.seg(plat,Y(6.8),x,Y(6.8),3,mc(OR,GRIS,fin),.95);
    S.forEach((s,i)=>{const a=lisse(0,40,x-X(s[0])),util=i<=2,c=mc(OR,GRIS,util?0:fin);if(!i){point(T,X(0),Y(s[1]),8,GRIS,lisse(.6,1,t));return;}point(T,X(s[0]),Y(s[1]),11,c,a);texte(T,i,X(s[0]),Y(s[1])-58,4,c,.95*a,.5);});
    texte(T,'2 VRAIS PROGRÈS',X(3.5),960,4,OR,.95*fin,.5);texte(T,'PUIS PLUS RIEN',X(10.6),960,4,GRIS,1*lisse(9.5,10.2,t),.5);};}};

/* 6. LES NIVEAUX ATTEINTS. Un point = une course ; 20 courses par ligne ; le trait = la mediane. Joueurs : Sacha au clavier et Leo au doigt (l'etalon complet : 20 parties, l'image
   de l'inventaire n'en avait que 14). Le bot : c0003. Le bot simple : la reference ecrite a la main. */
CLIPS['niveaux-atteints']={duree:12,faire(O){const X=p=>470+1230*(p-1)/29,L=[['LES JOUEURS',O.paliers.joueurs,TXT],['LE BOT',O.paliers.pilote,OR],['UN BOT SIMPLE',O.paliers.reference,GRIS]];
  return (T,t)=>{const a=lisse(.2,.9,t);titre(T,'UN POINT PAR COURSE',t);sousT(T,'LE NIVEAU ATTEINT, DE 1 À 30',t);for(const p of [1,10,20,30]){T.seg(X(p),270,X(p),880,1,GRIS,.18*a);texte(T,p,X(p),910,3,GRIS,.85*a,.5);}
    L.forEach(([n,v,c],k)=>{const t0=1+k*2.7,y=390+205*k,vu={};texte(T,n,130,y-12,3,c,.95*lisse(t0-.4,t0+.1,t));v.forEach((p,j)=>{const m=vu[p]=(vu[p]||0)+1,q=lisse(0,.5,t-t0-j*.08),yy=y+(m%2?-1:1)*Math.floor(m/2)*24;point(T,mel(X(1),X(p),q),mel(y,yy,q),8.5,c,.85*lisse(0,.12,t-t0-j*.08));});
      const m=med(v),b=lisse(t0+2.1,t0+2.6,t);T.seg(X(m),y-82*b,X(m),y+70*b,2.6,c,.95*b);texte(T,'EN GÉNÉRAL '+fr(m,m%1?1:0),X(m)+14,y-88,3,c,.95*b);});};}};

/* 7. UNE SEULE COURSE NE SUFFIT PAS. Le meilleur et le moins bon des pilotes d'essai (sur 24 courses chacun, les memes) : le moins bon fait aussi bien ou mieux 7 fois sur 24. */
CLIPS['une-course-ne-suffit-pas']={duree:13,faire(O){const P=O.bruit.paires,X=k=>210+62*k,Y=p=>860-560*p/19;
  return (T,t)=>{const k9=(t-1.2)/.27,fin=lisse(8.4,9.2,t);let n=0;titre(T,'LE MEILLEUR CONTRE LE MOINS BON',t);sousT(T,'NIVEAU ATTEINT SUR LES 24 MÊMES COURSES',t);T.seg(180,Y(0),1690,Y(0),1,GRIS,.3*lisse(.2,.9,t));
    P.forEach(([b,h],k)=>{const a=lisse(0,1.6,k9-k),s=b>=h;if(a<=0)return;if(s&&a>.6)n++;const x=X(k),y1=mel(Y(0),Y(b),a),y2=mel(Y(0),Y(h),a),d=s?1:mel(1,.4,fin);T.seg(x,y1,x,y2,s?2.4:1.6,s?ROUGE:GRIS,(s?.8:.45)*a*d);if(b===h){point(T,x-7,y1,8,GRIS,a);point(T,x+7,y2,8,OR,a);}else{point(T,x,y1,8,GRIS,a*Math.max(d,.6));point(T,x,y2,8,OR,a*d);}if(s&&b===h)T.anneau(x,y1,24,1.4,ROUGE,.85*lisse(.6,1,a));if(s)croix(T,x,Y(0)+22,7,ROUGE,.9*lisse(.6,1,a));});
    point(T,1700-F.larg('LE MEILLEUR',3)-26,254,8,OR,lisse(.6,1.1,t));texte(T,'LE MEILLEUR',1700,243,3,OR,lisse(.6,1.1,t),1);point(T,1700-F.larg('LE MOINS BON',3)-26,294,8,GRIS,lisse(.6,1.1,t));texte(T,'LE MOINS BON',1700,283,3,GRIS,lisse(.6,1.1,t),1);
    texte(T,'LE MOINS BON FAIT AUSSI BIEN OU MIEUX : '+n+' FOIS SUR 24',180,945,3,mc(TXT,ROUGE,fin),.95*lisse(1.6,2.2,t));};}};

/* 8. RESSEMBLER OU GAGNER. Cinq versions du pilote (25 au 27 novembre) : a gauche = conduit plus comme un joueur (ecart mesure sur 15 gestes, 0 = comme eux), en haut = va plus loin
   (niveau median). La version 1 a ete mesuree sur 20 autres courses que les suivantes. */
CLIPS['ressembler-ou-gagner']={duree:13,faire(){const V=[[3.07,11],[2.54,9.5],[2.02,7],[2.00,8.5],[1.67,7.5]],X=e=>300+1300*e/3.4,Y=p=>880-590*p/12,P=V.map(v=>[X(v[0]),Y(v[1])]);
  return (T,t)=>{const a=lisse(.2,.9,t),fin=lisse(10,10.7,t);titre(T,'CONDUIRE COMME NOUS, OU ALLER LOIN ?',t);T.seg(300,Y(0),1640,Y(0),1.2,GRIS,.5*a);T.seg(300,Y(0),300,Y(12.2),1.2,GRIS,.5*a);T.seg(300,Y(12.2),290,Y(12.2)+16,1.2,GRIS,.5*a);T.seg(300,Y(12.2),310,Y(12.2)+16,1.2,GRIS,.5*a);
    texte(T,'VA PLUS LOIN',330,Y(12.2)-6,3,GRIS,a);texte(T,'← CONDUIT COMME UN HUMAIN',300,920,3,GRIS,a);
    const u=(t-2)/1.75;for(let k=0;k<4;k++){const q=lisse(0,1,u-k);if(q>0)T.seg(P[k][0],P[k][1],mel(P[k][0],P[k+1][0],q),mel(P[k][1],P[k+1][1],q),2.4,OR,.7);}
    P.forEach((p,k)=>{const b=k?lisse(.85,1.1,u-k+1):lisse(1,1.5,t),der=k===4;T.disque(p[0],p[1],24,mc(FOND,OR,(der||!k)?.95:.3),b,b);T.anneau(p[0],p[1],24,1.6,OR,.95*b);texte(T,k+1,p[0]+2,p[1]-11,3,(der||!k)?FOND:OR,b,.5);});
    texte(T,'NIVEAU 11',P[0][0],P[0][1]-72,3,TXT,.95*lisse(1.2,1.8,t),.5);texte(T,'NIVEAU 7,5',P[4][0]-44,P[4][1]-11,3,TXT,.95*lisse(9.1,9.7,t),1);
    texte(T,'PLUS HUMAIN, MAIS IL VA MOINS LOIN',1640,985,4,OR,.95*fin,1);};}};

/* 9. LA FRISE DU PROJET. A l'echelle : un jour = la meme longueur partout. D'abord deux mois et demi, puis on se rapproche de la derniere semaine de novembre. */
CLIPS['frise-du-projet']={duree:15,faire(){const J=(m,d)=>(Date.UTC(2026,m-1,d)-Date.UTC(2026,8,1))/864e5,E=[[J(9,7),'7 SEPT.','SÉLECTION','COPIE DU JEU'],[J(10,20),'20 OCT.','SÉLECTION','VRAI JEU'],[J(11,22),'22 NOV.','UN CERVEAU','LISIBLE'],[J(11,24),'24 NOV.','JOUER COMME','UN HUMAIN'],[J(11,25),'25 NOV.','DES AGENTS','PAYÉS'],[J(11,26),'26 NOV.','RÉGLÉ','À LA MAIN'],[J(11,27),'27 NOV.','ÉVOLUTION','DU PILOTE']];
  return (T,t)=>{const z=lisse(6.4,8.4,t),A=mel(J(9,1),J(11,21.4),z),B=mel(J(12,1),J(11,28.05),z),X=j=>170+1580*(j-A)/(B-A),y=600,fr9=lisse(.5,5.6,t),jm=mel(J(9,1),J(11,27),fr9);
    texte(T,'DEUX ESSAIS EN DEUX MOIS',130,104,5,TXT,.95*lisse(.1,.7,t)*(1-lisse(6.2,6.8,t)));texte(T,'PUIS CINQ IDÉES EN SIX JOURS',130,104,5,TXT,.95*lisse(7,7.7,t));
    T.seg(Math.max(60,X(J(9,1))),y,Math.min(1860,X(jm)),y,2.4,GRIS,.8);
    [[9,'SEPTEMBRE'],[10,'OCTOBRE'],[11,'NOVEMBRE']].forEach(([m,n])=>{const x=X(J(m,1));if(x>40)T.seg(x,y-14,x,y+14,1.2,GRIS,.6*lisse(.2,.8,t));texte(T,n,x+4,y+34,3,GRIS,.8*lisse(.2,.8,t)*(1-lisse(6.3,6.8,t)));});
    if(z>.5)for(let d=22;d<=27;d++)T.seg(X(J(11,d)),y-10,X(J(11,d)),y+10,1.2,GRIS,.6*lisse(.7,1,z));
    E.forEach((e,k)=>{const x=X(e[0]),a=lisse(e[0]-.6,e[0]+.6,jm);if(x<40||a<=0)return;const c=OR,gros=k<2?1:z,h=k%2?1:-1,m=k<2?lisse(e[0],e[0]+7,jm)*(1-lisse(6.3,6.8,t)):lisse(8.4+(k-2)*.75,9+(k-2)*.75,t);point(T,x,y,mel(7,13,gros),c,a);
      const y2=h<0?y-190:y+110;if(m>0){T.seg(x,y+h*22,x,h<0?y-64:y+94,1.4,OR,.6*m);texte(T,e[1],x,y2,3,OR,.95*m,.5);texte(T,e[2],x,y2+38,3,TXT,.95*m,.5);texte(T,e[3],x,y2+72,3,TXT,.95*m,.5);}});};}};

/* 10. OU EST PARTI L'ARGENT. Le journal complet des depenses (128 lignes, 25 novembre au 10 decembre) : 154,00 €. L'image de l'inventaire s'arretait au 25 novembre (36,92 €).
   Montants estimes par l'outil, 1 € compte pour 1 $ ; les 20 postes du journal sont regroupes en 9. */
CLIPS['argent']={duree:13,faire(O){const D=O.depensesBrut,s=(...k)=>k.reduce((a,x)=>a+D[x],0),L=[['ESSAIS DE VARIANTES',s('K-haiku','K-sonnet','K-opus','K-fable','C2')],['MURS ET GROTTES',s('murs','grotte')],['LES BOTS EXPERTS',s('experts')],['LA MAIN, LES VOLS',s('main','contre-coups','figures-et-raccourcis','vols-annonces')],['LES NIVEAUX',s('niveaux','handicap')],['LE PREMIER PILOTE',s('C')],['LES TEXTES ET IMAGES',s('recit')],['LES FINITIONS',s('B')],['LE RESTE',s('outil','C bis','traces','usine')]],tot=L.reduce((a,l)=>a+l[1],0);if(Math.abs(tot-154)>.02)throw new Error('total '+tot);
  return (T,t)=>{let som=0;titre(T,"OÙ EST PARTI L'ARGENT ?",t);L.forEach(([n,v],k)=>{const t0=1+k*.85,h=lisse(t0,t0+.85,t),y=250+72*k,x0=760;som+=v*h;texte(T,n,x0-34,y-11,3,mc(GRIS,TXT,h),lisse(.3,.9,t),1);if(h>0){barre(T,x0,x0+24*v*h+1,y,19,OR,.9*Math.min(1,h*4));texte(T,Math.round(v*h)+' €',x0+24*v*h+34,y-11,3,TXT,.9*h);}});
    texte(T,Math.round(som)+' €',1740,880,12,OR,.95*lisse(1,1.5,t),1);texte(T,'EN TOUT',1740,990,3,GRIS,lisse(1,1.5,t),1);};}};

/* 11. UNE COURSE VUE DE DESSUS. Une vraie course du premier pilote (c0003, 159,6 s) : trois cartes l'une apres l'autre ; or : au sol, blanc : en vol. Chaque carte a sa propre echelle. */
CLIPS['course-vue-de-dessus']={duree:16,faire(O,dir){const R=O.course.routes,E=O.course.ech,NOM={espace:"L'ESPACE",nuages:'LES NUAGES',ville:'LA VILLE'},C=R.map((r,k)=>{const e=E.filter(x=>x[1]===k),Q=r.P.concat(e.map(x=>[x[2],x[3],x[4]])),mi=[0,2].map(i=>Math.min(...Q.map(p=>p[i]))),ma=[0,2].map(i=>Math.max(...Q.map(p=>p[i]))),kk=Math.min(1500/(ma[0]-mi[0]),700/(ma[1]-mi[1])),X=p=>[960+(p[0]-(mi[0]+ma[0])/2)*kk,600+(p[2]-(mi[1]+ma[1])/2)*kk];
      return {n:NOM[r.id]||r.id,P:r.P.map(X),e:e.map(x=>({t:x[0],q:X([x[2],x[3],x[4]]),v:x[6]>=1,k:x[5]})),l:2*r.rh*kk};}),D=[[.6,5.4],[6,10.8],[11.2,14.6]];
  return (T,t)=>{C.forEach((c,k)=>{const [a,b]=D[k],i=lisse(a-.6,a,t)*(k<2?1-lisse(b+.05,b+.55,t):1);if(i<=0)return;const u=cl((t-a)/(b-a),0,1),n=(c.e.length-1)*u,f=n|0;texte(T,c.n,130,104,5,TXT,.95*i);
      for(let j=0;j+1<c.P.length;j++)T.seg(c.P[j][0],c.P[j][1],c.P[j+1][0],c.P[j+1][1],Math.max(3,c.l*.5),GRIS,.22*i);
      let q=c.e[0].q;for(let j=0;j<=f&&j+1<c.e.length;j++){const w=j===f?n-f:1,p=c.e[j].q,r=c.e[j+1].q;q=[mel(p[0],r[0],w),mel(p[1],r[1],w)];T.seg(p[0],p[1],q[0],q[1],2.2,c.e[j].v?TXT:OR,.9*i);}
      const e=c.e[Math.min(f,c.e.length-1)],mort=k===2?lisse(b,b+.3,t):0;point(T,q[0],q[1],10,e.v?TXT:OR,i*(1-mort));if(mort)croix(T,q[0],q[1],14,ROUGE,.95*mort);
      texte(T,Math.round(e.t)+' S',130,166,4,GRIS,i);texte(T,'AU SOL',1790,108,3,OR,.95*i,1);texte(T,'EN VOL',1790,146,3,TXT,.95*i,1);});};}};

/* 12. LE RADAR. Un vrai depart en vol du premier pilote (ville, 151 s) : les dix fins de vol que ses « yeux » ont calculees a cet instant ; 8 tapent un batiment, 2 reviennent sur la route.
   Puis le vol vraiment joue, au ralenti (1/2). Les batiments ne sont pas dessines (croix = choc). La voiture est dessinee 3 fois plus grande. */
CLIPS['radar']={duree:15,faire(O,dir){const Z=O.radar,q=Z.route.pts,Ro={NP:q.length,L:q[q.length-1][0]-q[0][0],rh:Z.route.demi,pts:q.map(p=>[p[1],p[2],p[3]]),B:q.map(p=>[p[4],p[5],p[6]]),N:[]};
  for(let i=0;i<q.length;i++){const a=Ro.pts[Math.max(0,i-1)],b=Ro.pts[Math.min(q.length-1,i+1)],n=nor(vec(nor(sous(b,a)),Ro.B[i]));Ro.N.push(n[1]*q[i][7]<0?n.map(x=>-x):n);}
  const M=new F.Monde(Ro),tri=a=>{const o=[];for(let i=0;i+2<a.length;i+=3)o.push([a[i],a[i+1],a[i+2]]);return o;},V=tri(Z.vrai),d=Z.depart.slice(0,3),fin=V[V.length-1],R=Z.rayons.map(r=>({...r,p:[d,...tri(r.p)]})),caisse=F.voiture(dir,2600);
  const u=nor([fin[0]-d[0],0,fin[2]-d[2]]),g=[-u[2],0,u[0]],mil=d.map((v,k)=>(v+fin[k])/2);let oe=plus(plus(plus(d,u,-150),[0,1,0],150),g,process.env.COTE?+process.env.COTE:60),vi=plus(mil,[0,1,0],-20);M.camera(oe,vi,[0,1,0],1250,960,560);
  let s0=0,m=1e9;q.forEach((p,i)=>{const e=Math.hypot(p[1]-d[0],p[2]-d[1],p[3]-d[2]);if(e<m){m=e;s0=i*M.seg;}});const ordre=[...R].sort((a,b)=>(a.issue==='pose')-(b.issue==='pose')),px=p=>M.prc(p);
  const X3=[0,1,2].map(k=>F.adoucir(V.map(p=>p[k]),1.5));
  return (T,t)=>{F.fond(T,0);M.route(T,s0,{der:120,dev:900,port:700});const f1=lisse(8.2,8.9,t),vol=cl((t-9)/4.6,0,1)*(V.length-1);titre(T,'10 FAÇONS DE FINIR LE VOL',t,1-lisse(0,.45,f1));titre(T,'IL CHOISIT CELLE QUI REVIENT SUR LA ROUTE',1,lisse(.55,1,f1));
    ordre.forEach((r,k)=>{const t0=1.6+k*.55,a=lisse(t0,t0+.9,t),ok=r.issue==='pose',P=r.p.map(px);if(a<=0)return;const i=ok?mel(.95,.35,f1):mel(.75,.16,f1),b=tracer(T,P,a,ok?2.4:1.8,ok?OR:GRIS,i);if(a>=1){const z=lisse(t0+.9,t0+1.2,t);if(ok)T.anneau(b[0],b[1],14,2,OR,.95*z*mel(1,.4,f1));else croix(T,b[0],b[1],8,ROUGE,.9*z*mel(1,.2,f1));}});
    texte(T,'CHOC',130,960,3,ROUGE,.95*lisse(2.4,3,t)*(1-f1));texte(T,'RETOUR SUR LA ROUTE',130,1000,3,OR,.95*lisse(6.4,7,t)*(1-f1));
    const p=X3.map(L=>F.lire(L,vol)),p2=X3.map(L=>F.lire(L,Math.min(V.length-1,vol+3))),p0=X3.map(L=>F.lire(L,Math.max(0,vol-3))),av=nor(sous(p2,p0)),dr=nor(vec([0,1,0],av)),h=vec(av,dr),K=3;if(vol>0)tracer(T,V.map(px),vol/(V.length-1),2.8,OR,.95);
    M.auto(T,caisse,[...dr.map(x=>x*K),0,...h.map(x=>x*K),0,...av.map(x=>x*K),0,...p,1],{ombre:0,gain:1.6,lum:nor([-.3,1,-.2])});};}};

/* 13. LA MAIN. 20 secondes de vraies touches, au meme rythme (2 fois plus vite que la realite) : le bot et Sacha au clavier. Pour Sacha, touches deduites du volant et de la nitro enregistres. */
CLIPS['la-main']={duree:13,faire(O){const X=x=>420+1300*(x-150)/410,B=O.mainBrut.map(r=>({a:X(r[0]),b:X(r[0]+r[2]),l:[123,144,165].includes(r[1])?[0,[123,144,165].indexOf(r[1])]:[1,[310,331,352].indexOf(r[1])]})),Y=(p,l)=>330+p*340+l*66;
  return (T,t)=>{const x=mel(420,1720,cl((t-1)/10,0,1)),a=lisse(.2,.9,t);titre(T,'QUI APPUIE COMMENT ?',t);sousT(T,'20 SECONDES DE COURSE',t);['LE BOT','UN JOUEUR'].forEach((n,p)=>{texte(T,n,130,Y(p,0)-68,4,p?TXT:OR,.95*a);['GAUCHE','DROITE','NITRO'].forEach((m,l)=>{texte(T,m,386,Y(p,l)-11,3,GRIS,a,1);T.seg(420,Y(p,l),1720,Y(p,l),1,GRIS,.22*a);});});
    for(const r of B){if(r.a>x)continue;const c=r.l[0]?TXT:OR,on=x<r.b+8&&x<1719;barre(T,r.a,Math.max(r.a+2,Math.min(r.b,x)),Y(...r.l),21,c,on?.95:.62);}
    T.seg(x,Y(0,0)-34,x,Y(1,2)+34,1.6,TXT,.7*a*(1-lisse(11.2,11.8,t)));};}};

/* 14. LA JUSTESSE DU RADAR. 57 predictions en vol (main de machine) : l'ecart entre l'endroit annonce et l'endroit ou la voiture se pose vraiment, a l'echelle de la voiture.
   Une ligne par prediction ; la moitie tombe a moins de 20 cm. Les rares ecarts plus grands que l'image restent au bord. */
CLIPS['justesse-du-radar']={duree:12,faire(O,dir){const P=O.justesse[0].map(p=>p[1]),K=70,V=F.vignette(F.voiture(dir),4.4*K,[-1,.16,0],{gain:1.5,lum:[-.3,1,-.6]}),n=P.length;
  return (T,t)=>{titre(T,'IL ANNONCE OÙ IL VA SE POSER',t);const a=lisse(.4,1,t),xc=960,fin=lisse(8.6,9.3,t);T.seg(xc,250,xc,mel(250,930,a),2,TXT,.8*a);texte(T,'ANNONCÉ',xc,210,3,TXT,.95*a,.5);
    P.forEach((d,k)=>{const t0=1.6+k*.115,b=lisse(t0,t0+.35,t),y=280+k*9.2,x=xc-cl(d,-11.6,11.6)*K;if(b>0){T.seg(xc,y,x,y,1.1,OR,.45*b);point(T,x,mel(y-26,y,b),5,OR,.95*b);}});
    F.poser(T,V,xc,1000,a);T.seg(xc-K*.2,945,xc+K*.2,945,3,OR,.95*fin);texte(T,'1 FOIS SUR 2 :',1240,820,4,OR,.95*fin);texte(T,'20 CM OU MOINS',1240,866,4,OR,.95*fin);};}};

/* 15. LE PREMIER SIMULATEUR. La piste 31415 vue de dessus et les 7 bots du tout debut, rejoues avec l'outil d'origine (ml/sim/track.js) : ils suivent la route, aucun ne saute. */
CLIPS['premier-simulateur']={duree:13,faire(O,dir){const S=JSON.parse(fs.readFileSync(path.join(dir,'simulateur.json'),'utf8')),tr=S.track,mi=[0,2].map(i=>Math.min(...tr.map(p=>p[i]))),ma=[0,2].map(i=>Math.max(...tr.map(p=>p[i]))),cote=(ma[1]-mi[1])>(ma[0]-mi[0]),kk=Math.min(1560/((cote?ma[1]-mi[1]:ma[0]-mi[0])),720/((cote?ma[0]-mi[0]:ma[1]-mi[1]))),X=p=>{const a=p[0]-(mi[0]+ma[0])/2,b=p[2]-(mi[1]+ma[1])/2;return cote?[960-b*kk,600+a*kk]:[960+a*kk,600+b*kk];},P=tr.map(X),B=S.bots.map(b=>b.traj.map(X)),n=Math.max(...B.map(b=>b.length));
  return (T,t)=>{titre(T,'LE TOUT PREMIER SIMULATEUR',t);sousT(T,'7 BOTS QUI SUIVENT LA ROUTE',t);tracer(T,P,lisse(.3,2.6,t),3,GRIS,.45);const u=cl((t-2.6)/9.2,0,1)*(n-1);B.forEach((b,k)=>{const f=Math.min(u,b.length-1.001),i=f|0,q=[0,1].map(z=>mel(b[i][z],b[Math.min(i+1,b.length-1)][z],f-i));for(let j=Math.max(0,i-60);j<i;j++)T.seg(b[j][0],b[j][1],b[j+1][0],b[j+1][1],1.6,OR,.55*(1-(i-j)/60));point(T,q[0],q[1],7,OR,lisse(2.2,2.8,t));});};}};

/* 16. L'ARBRE DES CERVEAUX. Les 112 cerveaux du labo (24 au 27 novembre), dans l'ordre ; chaque trait relie un essai a celui dont il est tire. Tres peu font mieux : en or, la lignee du dernier champion. */
CLIPS['arbre-des-cerveaux']={duree:13,faire(O){const C=O.cerveaux,col=[],K={};C.forEach(c=>{const k=c.etape+'/'+c.g;if(!(k in K)){K[k]=col.length;col.push([]);}c.k=K[k];col[c.k].push(c);});const id=Object.fromEntries(C.map(c=>[c.id,c])),lig=new Set();for(let c=id.c0101;c;c=id[c.p&&c.p[0]])lig.add(c.id);
  const X=k=>170+1580*k/(col.length-1);col.forEach((L,k)=>{const o=L.filter(c=>!lig.has(c.id)),z=L.find(c=>lig.has(c.id));L.forEach(c=>{c.x=X(k);});const pas=66;if(z){z.y=580;o.forEach((c,j)=>{c.y=580+(j%2?-1:1)*(Math.floor(j/2)+1)*pas;});}else o.forEach((c,j)=>{c.y=580+(j-(o.length-1)/2)*pas;});});
  const lg=[...lig].map(i=>id[i]).reverse();
  return (T,t)=>{const x=mel(100,1800,lisse(.4,8,t)),av=lisse(8.4,10.8,t),fin=lisse(8.2,9,t);let n=0;for(const c of C){const a=lisse(0,60,x-c.x+30);if(a>.5)n++;if(a<=0)continue;const p=id[c.p&&c.p[0]];if(p){let b=null;for(let k=0;k<=12;k++){const u=k/12*a,xx=mel(p.x,c.x,u),yy=mel(p.y,c.y,lisse(0,1,u));if(b)T.seg(b[0],b[1],xx,yy,1.1,GRIS,.42*mel(1,.6,fin));b=[xx,yy];}}point(T,c.x,c.y,9,GRIS,a*mel(.95,.55,fin));}
    titre(T,'CHAQUE POINT, UN CERVEAU',t);texte(T,n+' ESSAIS',130,166,4,GRIS,lisse(.4,1,t));
    const xo=mel(lg[0].x-20,lg[lg.length-1].x,av);lg.forEach((c,k)=>{const b=lisse(-20,10,xo-c.x)*lisse(8.4,8.7,t);if(k&&xo>lg[k-1].x)T.seg(lg[k-1].x,lg[k-1].y,Math.min(xo,c.x),mel(lg[k-1].y,c.y,cl((xo-lg[k-1].x)/(c.x-lg[k-1].x),0,1)),2.6,OR,.95);point(T,c.x,c.y,13,OR,b);});texte(T,'LE CHAMPION',lg[lg.length-1].x,290,3,OR,.95*lisse(10.8,11.4,t),.5);};}};

const NOM=process.env.CLIP||'progres-de-zero',K9=CLIPS[NOM];if(!K9){console.error('clips : '+Object.keys(CLIPS).join(' '));process.exit(1);}
F.lancer(__filename,K9.duree,dir=>{const O=JSON.parse(fs.readFileSync(path.join(dir,'graphiques.json'),'utf8')),d=K9.faire(O,dir);return (T,t)=>{F.fond(T,.4);d(T,t);return F.finir(T,t);};});
