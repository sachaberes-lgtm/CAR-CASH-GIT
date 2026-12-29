/* ===== LE STUDIO : LES CAMERAS (6/12/2026, session studio de la video portfolio) =====
   Calcul pur, sans le jeu : a partir des POSES des voitures (relevees a chaque image de leur course, passe 1) et du PLAN, la trajectoire de
   la camera a chaque image de sortie : position, point vise, haut, champ de vision. Tout est calcule D'AVANCE pour le plan entier, puis LISSE
   sans dephasage (gaussienne aller-retour, par plan : jamais a travers une coupe) — pas d'a-coups, aucun retard de la camera sur la voiture.
   Charge dans studio.html (window.CAMERAS) et lisible par Node (module.exports) pour les essais hors navigateur.

   La COURBE DE TEMPS (plan.temps) : le temps de la course (s) en fonction du temps du film (s), par points de passage, interpolee en douceur
   (Hermite monotone : pas de retour en arriere, pas de saut de vitesse) ; « gel » = le temps de la course s'arrete (temps fige).

   Les camera (plan.plans[i].camera) — voir LISEZ-MOI.md pour chaque reglage :
     poursuite  derriere la voiture, basse, qui suit sa direction (recul, hauteur, vise, fov)
     drone      haut au-dessus, en avant ou en arriere, qui plonge ou monte (hauteur [h0,h1], recul [r0,r1], cote, vise)
     travelling au ras de la route, sur le cote, a la vitesse de la voiture (cote, hauteur, avance [a0,a1])
     orbite     autour de la voiture ou du centre du groupe (rayon, hauteur, angle [a0,a1] en degres, tours)
   Tout plan : « haut »: "caisse" = la camera prend le haut de la voiture (lisse sur « hautLissage » images, 8 par defaut).
     embarquee  posee sur la caisse (decalage dans le repere de la voiture, vise devant)
     fixe       un point fixe du monde (pris par rapport a la voiture a un instant du plan), qui la regarde passer ; « visee »: "figee"
                (+ « viseDecalage ») ou « vise »: [x,y,z] : le cadre verrouille, sans panoramique (6/12, ch5)
     montee     de la poursuite vers le ciel, droit au-dessus du groupe, jusqu'a voir toute la route (h1)
   La cible : « cible »: <rejeu> ou « groupe » (le centre des voitures visibles) ou « barycentre » (la moyenne de toutes, lissee : studio.html) ; « vise »: decalage du point vise (m, vers l'avant). */
(function(racine){
'use strict';
const V={add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],
  dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  len:a=>Math.hypot(a[0],a[1],a[2]),norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];},lerp:(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]};
const maxH=x=>x&&x.cles?Math.max(...x.cles.map(c=>c[1])):Array.isArray(x)?Math.max(...x):+x;
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t),ease5=t=>t<=0?0:t>=1?1:t*t*t*(t*(t*6-15)+10);
/* un reglage : fixe ; [debut, fin] qui glisse sur le plan ; ou [k0, k1, k2, ...] : des cles egalement espacees sur le plan, en courbe douce
   (Catmull-Rom) ; ou {cles:[[u, valeur], ...]} : des cles placees (u de 0 a 1 dans le plan) */
const val=(x,u,f)=>{
  if(x&&x.cles){const K=x.cles.slice().sort((a,b)=>a[0]-b[0]);if(u<=K[0][0])return K[0][1];if(u>=K[K.length-1][0])return K[K.length-1][1];
    let i=0;while(i<K.length-2&&u>K[i+1][0])i++;const t=(u-K[i][0])/Math.max(1e-9,K[i+1][0]-K[i][0]),p0=(K[i-1]||K[i])[1],p1=K[i][1],p2=K[i+1][1],p3=(K[i+2]||K[i+1])[1];
    return 0.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t*t*t);}
  if(!Array.isArray(x))return x;
  if(x.length<=2)return x[0]+(x[1]-x[0])*(f||ease5)(u);
  const n=x.length-1,y=u*n,i=Math.min(n-1,Math.floor(y)),t=y-i,p0=x[Math.max(0,i-1)],p1=x[i],p2=x[i+1],p3=x[Math.min(n,i+2)];
  return 0.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t*t*t);};

/* ----- LA COURBE DE TEMPS : points {a: temps du film, course: temps de la course} ou {a, gel:true} ; rend course(a) ----- */
function courbeTemps(points,duree,ips){
  /* LA TABLE IMAGE PAR IMAGE (ch1, ch3, ch7) : {"table": [course de l'image 0, de l'image 1, …]} (s de course, une valeur par image du film),
     ou {"depart": 3.0, "vitesses": [1, 1, 0.8, …]} (la vitesse du temps a chaque image : 1 = reel, 0 = fige ; la course s'en deduit).
     Entre deux images (les sous-images du flou), droite entre les deux valeurs. La course ne recule jamais. */
  if(points&&!Array.isArray(points)&&(points.table||points.vitesses)){const I=ips||60;let T=points.table;
    if(!T){T=[+points.depart||0];for(let k=1;k<points.vitesses.length;k++)T.push(T[k-1]+Math.max(0,+points.vitesses[k-1])/I);}
    T=T.map(Number);for(let k=1;k<T.length;k++)if(!(T[k]>=T[k-1]))throw new Error('plan.temps.table : la course ne peut pas reculer (image '+k+')');
    const n=T.length-1,d0=n>0?T[1]-T[0]:1/I,d1=n>0?T[n]-T[n-1]:1/I;
    return function(a){const x=a*I;if(x<=0)return T[0]+x*d0;if(x>=n)return T[n]+(x-n)*d1;const k=Math.floor(x),t=x-k;return T[k]+(T[k+1]-T[k])*t;};}
  const P=[];for(const p of points||[]){if(p.gel){P.push({a:+p.a,c:P.length?P[P.length-1].c:0,gel:true});}else P.push({a:+p.a,c:+p.course});}
  P.sort((x,y)=>x.a-y.a);
  if(!P.length)throw new Error('plan.temps vide');
  if(P.length===1)P.push({a:duree,c:P[0].c+duree});
  for(let i=1;i<P.length;i++)if(P[i].gel)P[i].c=P[i-1].c;
  for(let i=1;i<P.length;i++)if(P[i].c<P[i-1].c)throw new Error('plan.temps : la course ne peut pas reculer ('+P[i-1].c+' puis '+P[i].c+')');
  /* pentes de Fritsch-Carlson (monotone) ; un gel ou un palier ont une pente nulle aux deux bouts */
  const n=P.length,d=[],m=new Array(n).fill(0);
  for(let i=0;i<n-1;i++)d.push((P[i+1].c-P[i].c)/Math.max(1e-9,P[i+1].a-P[i].a));
  m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=(d[i-1]*d[i]<=0)?0:(d[i-1]+d[i])/2;
  for(let i=0;i<n-1;i++){if(d[i]===0){m[i]=0;m[i+1]=0;continue;}const al=m[i]/d[i],be=m[i+1]/d[i],s=al*al+be*be;if(s>9){const t=3/Math.sqrt(s);m[i]=t*al*d[i];m[i+1]=t*be*d[i];}}
  /* un point marque « net » garde une coupure franche de vitesse (speed ramp brutal) : pente laissee a la pente du segment d'apres */
  for(let i=0;i<n;i++)if(points[i]&&points[i].net&&i<n-1){m[i]=d[i];}
  return function(a){
    if(a<=P[0].a)return P[0].c+(a-P[0].a)*(m[0]||0);
    if(a>=P[n-1].a)return P[n-1].c+(a-P[n-1].a)*(P[n-1].gel?0:m[n-1]);
    let i=0;while(i<n-2&&a>P[i+1].a)i++;
    const h=P[i+1].a-P[i].a,t=(a-P[i].a)/h,t2=t*t,t3=t2*t;
    return (2*t3-3*t2+1)*P[i].c+(t3-2*t2+t)*h*m[i]+(-2*t3+3*t2)*P[i+1].c+(t3-t2)*h*m[i+1];
  };
}

/* ----- LE LISSAGE sans dephasage : gaussienne (sigma en images), bords tenus (le debut et la fin du plan ne glissent pas) ----- */
function lisse(T,sigma){
  if(!(sigma>0)||T.length<3)return T.map(x=>x.slice());
  const R=Math.ceil(sigma*3),W=[];for(let k=-R;k<=R;k++)W.push(Math.exp(-k*k/(2*sigma*sigma)));
  return T.map((_,i)=>{const o=new Array(T[0].length).fill(0);let s=0;for(let k=-R;k<=R;k++){let j=i+k;
      /* bord : reflet impair (la tendance continue au lieu de s'aplatir) */
      let x;if(j<0)x=T[0].map((v,c)=>2*v-T[Math.min(T.length-1,-j)][c]);else if(j>=T.length)x=T[T.length-1].map((v,c)=>2*v-T[Math.max(0,2*(T.length-1)-j)][c]);else x=T[j];
      const w=W[k+R];s+=w;for(let c=0;c<o.length;c++)o[c]+=w*x[c];}
    return o.map(v=>v/s);});
}

/* ----- LES REPERES D'UNE VOITURE a un instant : position, avant, haut (tires de son quaternion), vitesse ----- */
function repere(pose){
  const [x,y,z,w]=pose.q;
  /* l'avant de la caisse du jeu : -Z local ? +Z ? (pose.avant le dit, releve dans le jeu) ; le haut : +Y local */
  const ax=pose.avantLocal||[0,0,1];
  const rot=v=>{const [vx,vy,vz]=v,ix=w*vx+y*vz-z*vy,iy=w*vy+z*vx-x*vz,iz=w*vz+x*vy-y*vx,iw=-x*vx-y*vy-z*vz;
    return [ix*w+iw*-x+iy*-z-iz*-y,iy*w+iw*-y+iz*-x-ix*-z,iz*w+iw*-z+ix*-y-iy*-x];};
  return {p:pose.p,avant:V.norm(rot(ax)),haut:V.norm(rot([0,1,0]))};
}

/* LE REPERE DE LA ROUTE autour de la cible : l'avant = la direction 3D de son mouvement (lissee sur 0,4 s), le haut = la verticale rendue
   perpendiculaire a cet avant (la normale d'une route en pente, sans son devers ; stable pendant les figures en vol), la droite. Sans cela, sur
   une pente de 37 degres, une camera posee « 16 m derriere, 2 m au-dessus » a l'horizontale passe SOUS la route (debug-4, 6/12).
   pl.plat = true : l'ancien repere (avant aplati, haut vertical). */
function cadre(C,pl){const R=C.rep(pl.cible),av=pl.plat?C.avantDoux(pl.cible,true):C.avantDoux(pl.cible,false);
  /* (6/12, chef et ch6) « haut »: "caisse" : le haut de la voiture (lisse) remplace la verticale, pour la position ET pour l'image */
  let up=C.hautCaisse||[0,1,0];if(!pl.plat||C.hautCaisse){const d=V.dot(up,av);const u2=V.sub(up,V.mul(av,d));if(V.len(u2)>0.2)up=V.norm(u2);}
  const dr=V.norm(V.cross(av,up));return {R:R,av:av,up:up,dr:dr};}

/* ----- UNE CAMERA BRUTE (avant lissage) pour une image : C = contexte {pose(cible, tCourse), groupe(tCourse), u (0..1 dans le plan), aPlan (s dans le plan), plan} ----- */
const CAMS={
  poursuite(C,pl){const {R,av,up,dr}=cadre(C,pl),u=C.u;
    const rec=val(pl.recul!=null?pl.recul:9,u),h=val(pl.hauteur!=null?pl.hauteur:2.2,u),cote=val(pl.cote||0,u),vise=val(pl.vise!=null?pl.vise:6,u);
    return {pos:V.add(V.add(V.add(R.p,V.mul(av,-rec)),V.mul(up,h)),V.mul(dr,cote)),vis:V.add(V.add(R.p,V.mul(av,vise)),V.mul(up,pl.viseHaut!=null?pl.viseHaut:0.8)),fov:val(pl.fov||58,u)};},
  drone(C,pl){const {R,av,up,dr}=cadre(C,pl),u=C.u;
    const h=val(pl.hauteur!=null?pl.hauteur:[60,25],u),rec=val(pl.recul!=null?pl.recul:[-30,10],u),cote=val(pl.cote||0,u),vise=val(pl.vise!=null?pl.vise:15,u);
    return {pos:V.add(V.add(V.add(R.p,V.mul(av,-rec)),V.mul(up,h)),V.mul(dr,cote)),vis:V.add(R.p,V.mul(av,vise)),fov:val(pl.fov||55,u)};},
  travelling(C,pl){const {R,av,up,dr}=cadre(C,pl),u=C.u;
    const cote=val(pl.cote!=null?pl.cote:9,u),h=val(pl.hauteur!=null?pl.hauteur:0.7,u),avance=val(pl.avance!=null?pl.avance:[-4,4],u);
    return {pos:V.add(V.add(V.add(R.p,V.mul(dr,cote)),V.mul(up,h)),V.mul(av,avance)),vis:V.add(V.add(R.p,V.mul(av,pl.vise!=null?pl.vise:1)),V.mul(up,0.6)),fov:val(pl.fov||40,u)};},
  orbite(C,pl){const {R,av,up,dr}=cadre(C,pl),u=C.u;
    const a0=(pl.angle?pl.angle[0]:0),a1=pl.angle?pl.angle[1]:a0+360*(pl.tours!=null?pl.tours:0.5);
    const a=(a0+(a1-a0)*(pl.lineaire?u:ease(u)))*Math.PI/180,ray=val(pl.rayon!=null?pl.rayon:11,u),h=val(pl.hauteur!=null?pl.hauteur:2.5,u);
    /* l'angle 0 = derriere la voiture ; il tourne dans le sens des aiguilles vu du ciel */
    const dir=V.add(V.mul(av,-Math.cos(a)),V.mul(dr,Math.sin(a)));
    return {pos:V.add(V.add(R.p,V.mul(dir,ray)),V.mul(up,h)),vis:V.add(R.p,V.mul(up,pl.viseHaut!=null?pl.viseHaut:0.6)),fov:val(pl.fov||50,u)};},
  embarquee(C,pl){const P=C.pose(pl.cible),R=repere(P),u=C.u,dr=V.norm(V.cross(R.avant,R.haut));const o=pl.decalage||[0,1.25,-0.3];
    const pos=V.add(V.add(V.add(R.p,V.mul(dr,o[0])),V.mul(R.haut,o[1])),V.mul(R.avant,o[2]));
    return {pos:pos,vis:V.add(pos,V.add(V.mul(R.avant,30),V.mul(R.haut,pl.viseHaut!=null?pl.viseHaut:-1.5))),haut:R.haut,fov:val(pl.fov||70,u),dur:true};},
  fixe(C,pl){/* le point fixe : pris une fois, a l'instant « pris » (0..1 du plan, 0,5 par defaut), par rapport a la cible a cet instant */
    if(!pl.__point){const R0=C.repA(pl.cible,pl.pris!=null?pl.pris:0.5),av=R0.avant,up=[0,1,0],dr=V.norm(V.cross(av,up)),o=pl.decalage||[8,1.2,0];
      pl.__point=V.add(V.add(V.add(R0.p,V.mul(dr,o[0])),V.mul(up,o[1])),V.mul(av,o[2]));
      /* (6/12 10 h 20, ch5 : « cadre verrouille, sans panoramique ») la visee figee : « vise »: [x, y, z] absolu dans le monde, ou
         « visee »: "figee" = le point vise pris UNE fois, au meme instant « pris », la cible + « viseDecalage » [cote, haut, avant] dans le
         meme repere que « decalage » ([0, 0.6, 0] par defaut). Sans l'un ni l'autre : la visee suit la voiture, comme avant. */
      if(Array.isArray(pl.vise)&&pl.vise.length===3)pl.__vise=pl.vise.map(Number);
      else if(pl.visee==='figee'){const q=pl.viseDecalage||[0,0.6,0];pl.__vise=V.add(V.add(V.add(R0.p,V.mul(dr,q[0])),V.mul(up,q[1])),V.mul(av,q[2]));}}
    if(pl.__vise)return {pos:pl.__point,vis:pl.__vise,fov:val(pl.fov||35,C.u)};
    const R=C.rep(pl.cible);return {pos:pl.__point,vis:V.add(R.p,[0,0.6,0]),fov:val(pl.fov||35,C.u)};},
  montee(C,pl){const R=C.rep(pl.cible),av=C.avantDoux(pl.cible,true),up=[0,1,0],u=C.u,k=ease5(u);
    /* hauteur : [h0, h1] = la montee classique (lente puis rapide) ; ou un reglage anime ({cles}, [k0..kn]) suivi tel quel (ch4 : monter puis
       redescendre). recul et devant : nombre ou reglage anime. */
    const H9=pl.hauteur,cl=Array.isArray(H9)&&H9.length===2,h=cl?H9[0]+(H9[1]-H9[0])*k*k:H9?val(H9,u):3+897*k*k;
    const kv=cl||!H9?k:Math.max(0,Math.min(1,(h-(H9.cles?H9.cles[0][1]:H9[0]))/Math.max(1,Math.abs(maxH(H9)-(H9.cles?H9.cles[0][1]:H9[0])))));
    const rec=val(pl.recul!=null?pl.recul:10,u)*(1-kv),dv=val(pl.devant!=null?pl.devant:250,u);
    const pos=V.add(V.add(R.p,V.mul(av,-rec)),V.mul(up,h));
    /* la visee glisse de la voiture vers un point au loin sur la route (devant), pour reveler la route */
    const vis=V.lerp(V.add(R.p,V.mul(av,6)),V.add(R.p,V.mul(av,dv*kv)),kv);
    return {pos:pos,vis:vis,fov:val(pl.fov||[55,65],u)};},
  /* LA CAMERA ATTACHEE (29/12, studio vertical) : par image du film, un decalage deja calcule par rapport a la position exacte de la voiture
     (plan.table = [[position3, visee3, haut3, fov], ...], table[0] = l'image « image0 »). Rien n'est lisse apres : la voiture ne sort jamais. */
  attachee(C,pl){const R=C.rep(pl.cible),k=Math.round((pl.de+C.u*(pl.a-pl.de))*60)-pl.image0,T=pl.table[Math.max(0,Math.min(pl.table.length-1,k))];
    return {pos:V.add(R.p,T.slice(0,3)),vis:V.add(R.p,T.slice(3,6)),haut:T.slice(6,9),fov:T[9],dur:true};},
  /* LE FOUET (whip pan, ~6 images) : de la camera de la fin du plan d'avant a celle du debut du plan d'apres, la visee tourne tres vite (le flou
     de mouvement fait le reste). Calcule apres les autres plans (il a besoin de ses voisins) : ici une place seulement. */
  fouet(C,pl){const R=C.rep(pl.cible);return {pos:R.p,vis:V.add(R.p,[0,0,1]),fov:50,fouet:true};},
};

/* ----- LE PLAN ENTIER : une camera par image de sortie (et ses sous-images), lissee par plan ----- */
function calculer(plan,outils){
  const IPS=plan.ips||60,duree=plan.duree,NI=Math.round(duree*IPS),course=courbeTemps(plan.temps,duree,IPS);
  const plans=(plan.plans||[]).slice().sort((x,y)=>x.de-y.de);
  if(!plans.length)throw new Error('plan.plans vide');
  const brut=[],quel=[];
  /* « haut »: "caisse" (ou le nom d'un rejeu) par plan (6/12, chef, verdict meute v3 ; ch6, la caisse au plafond de la grotte) : la camera
     prend pour haut celui de la voiture, lisse sur « hautLissage » images du film (8 par defaut, gaussienne, jamais a travers une coupe). Le
     monde bascule a l'ecran, la caisse reste a l'endroit ; les reglages du plan (hauteur, cote…) se comptent dans ce repere. */
  const HC=new Array(NI+1).fill(null);
  plans.forEach((pl,k)=>{if(!pl.haut)return;const F=[];for(let f=0;f<=NI;f++){const a=f/IPS;if(a>=pl.de&&(a<pl.a||(k===plans.length-1&&f===NI)))F.push(f);}
    if(!F.length)return;const qui=pl.haut==='caisse'?pl.cible:pl.haut;
    const B=F.map(f=>{const a=f/IPS,u=Math.max(0,Math.min(1,(a-pl.de)/Math.max(1e-6,pl.a-pl.de)));const R=outils.contexte(course(a),u,pl).rep(qui);return R.haut||[0,1,0];});
    const N=pl.hautLissage!=null?pl.hautLissage:8,sg=Math.max(0.5,N/2);
    F.forEach((f,j)=>{const s=[0,0,0];for(let i=Math.max(0,j-Math.ceil(2*sg));i<=Math.min(F.length-1,j+Math.ceil(2*sg));i++){const w=Math.exp(-(i-j)*(i-j)/(2*sg*sg));s[0]+=w*B[i][0];s[1]+=w*B[i][1];s[2]+=w*B[i][2];}
      HC[f]=V.len(s)>1e-6?V.norm(s):B[j];});});
  for(let f=0;f<=NI;f++){const a=f/IPS;let k=plans.findIndex(p=>a>=p.de&&a<p.a);if(k<0)k=a<plans[0].de?0:plans.length-1;const pl=plans[k];
    const u=Math.max(0,Math.min(1,(a-pl.de)/Math.max(1e-6,pl.a-pl.de))),tc=course(a);
    const C=outils.contexte(tc,u,pl);if(HC[f])C.hautCaisse=HC[f];const fn=CAMS[pl.camera];if(!fn)throw new Error('camera inconnue : '+pl.camera);
    const c=fn(C,pl);if(HC[f]&&!c.haut)c.haut=HC[f];brut.push([].concat(c.pos,c.vis,c.haut||[0,1,0],[c.fov,val(pl.roulis||0,u)]));quel.push({k:k,tc:tc,dur:!!c.dur||!!c.fouet,fouet:!!c.fouet});}
  /* les fouets : entre la derniere image du plan d'avant et la premiere du plan d'apres ; la direction de visee tourne (slerp), la position glisse */
  for(let f=0;f<brut.length;f++){if(!quel[f].fouet)continue;let f0=f;while(f0>0&&quel[f0].fouet)f0--;let f1=f;while(f1<brut.length-1&&quel[f1].fouet)f1++;
    const A=brut[f0],B=brut[f1];if(quel[f0].fouet||quel[f1].fouet)throw new Error('un fouet doit etre entre deux plans');
    const u=(f-f0)/(f1-f0),e=u*u*(3-2*u);
    const pa=A.slice(0,3),pb=B.slice(0,3),da=V.sub(A.slice(3,6),pa),db=V.sub(B.slice(3,6),pb),la=V.len(da),lb=V.len(db),na=V.norm(da),nb=V.norm(db);
    const om=Math.acos(Math.max(-1,Math.min(1,V.dot(na,nb))));let d;
    if(om<1e-4)d=na;else{const s0=Math.sin((1-e)*om)/Math.sin(om),s1=Math.sin(e*om)/Math.sin(om);d=V.norm(V.add(V.mul(na,s0),V.mul(nb,s1)));}
    const p=V.lerp(pa,pb,e);brut[f]=[].concat(p,V.add(p,V.mul(d,la+(lb-la)*e)),V.norm(V.lerp(A.slice(6,9),B.slice(6,9),e)),[A[9]+(B[9]-A[9])*e,A[10]+(B[10]-A[10])*e]);}
  /* lissage par plan (jamais a travers une coupe) ; une camera embarquee reste collee a la caisse (pas lissee, sauf « lissage » demande) */
  const out=new Array(brut.length);
  for(let k=0;k<plans.length;k++){const I=[];for(let f=0;f<brut.length;f++)if(quel[f].k===k)I.push(f);if(!I.length)continue;
    const pl=plans[k],sg=pl.lissage!=null?pl.lissage:(quel[I[0]].dur?0:(plan.lissage!=null?plan.lissage:9));
    const L9=lisse(I.map(f=>brut[f]),sg*IPS/60);I.forEach((f,j)=>{out[f]=L9[j];});}
  /* LES SECOUSSES (apres le lissage) : plan.secousses = [{a: s du film, duree: 0.1, amplitude: 0.12 m, roulis: 1.2 degres}] — un choc amorti,
     deterministe (le meme a chaque rendu), applique a la position et au roulis. Ex. : l'atterrissage, 6 images. */
  for(const sc of (plan.secousses||[])){const d=sc.duree||0.1,A=sc.amplitude!=null?sc.amplitude:0.12,Rz=sc.roulis!=null?sc.roulis:1.2;
    for(let f=0;f<out.length;f++){const t=f/IPS-sc.a;if(t<0||t>d*2.5)continue;const env=Math.exp(-t/d*2.2)*Math.min(1,t*IPS/1.5);
      const n1=Math.sin(t*2*Math.PI*17.3+1.1),n2=Math.sin(t*2*Math.PI*23.9+.4),n3=Math.sin(t*2*Math.PI*13.1+2.7);
      out[f]=out[f].slice();out[f][0]+=A*env*n1;out[f][1]+=A*env*n2;out[f][2]+=A*env*n3*.6;out[f][10]+=Rz*env*n3;}}
  /* fondu de camera entre deux plans (« fondu »: secondes) : mélange des deux poses au lieu d'une coupe franche */
  return {ips:IPS,images:NI,course:course,cam:out,quel:quel,plans:plans};
}

/* la camera entre deux images (sous-images du flou de mouvement) : interpolation cubique (Catmull-Rom) */
function entre(R,f,k){const A=R.cam,n=A.length-1,g=j=>A[Math.max(0,Math.min(n,j))];
  /* k = le plan de l'image de sortie : une sous-image qui deborderait sur le plan d'avant (l'image d'une coupe) garde la camera du plan k
     (sinon l'image de la coupe melange les deux plans : une double exposition, essai-meute-v1 a 3,00 s) */
  if(k!=null){let i0=Math.max(0,Math.min(n,Math.floor(f)));if(R.quel[i0].k!==k){let j=Math.max(0,Math.min(n,Math.ceil(f)));while(j<n&&R.quel[j].k!==k)j++;if(R.quel[j].k===k)return g(j);}}
  const i=Math.floor(f),t=f-i;
  if(t===0||i>=n)return g(i);
  /* une coupe entre i et i+1 : pas d'interpolation a travers */
  if(R.quel[Math.min(n,i+1)].k!==R.quel[i].k)return g(i);
  /* les voisins d'au-dela d'une coupe ne comptent pas : prolonges en droite dans le plan */
  const kk=R.quel[i].k,p1=g(i),p2=g(i+1),p0=(i>0&&R.quel[i-1].k===kk)?g(i-1):p1.map((v,c)=>2*v-p2[c]),p3=(i+2<=n&&R.quel[i+2].k===kk)?g(i+2):p2.map((v,c)=>2*v-p1[c]);
  return p1.map((v,c)=>0.5*((2*p1[c])+(-p0[c]+p2[c])*t+(2*p0[c]-5*p1[c]+4*p2[c]-p3[c])*t*t+(-p0[c]+3*p1[c]-3*p2[c]+p3[c])*t*t*t));}

/* LES COUPES POSEES PILE SUR UNE IMAGE (6/12, chef ; trouve par ch1) : une coupe a moins de 1/1000 s du temps d'une image (0,666667 = 40/60)
   donne cette image au plan d'avant ou d'apres selon l'arrondi : une image de l'ancienne camera apres la coupe (secousse d'une image).
   Rend [{coupe, image, s, recoit, plans}] : la coupe, l'image, son temps, le plan (indice et camera) qui la recoit vraiment. Coupes sures :
   au milieu de deux images. */
function coupesPile(plan){const IPS=plan.ips||60,P=(plan.plans||[]).slice().sort((x,y)=>x.de-y.de),R=[];
  for(let k=1;k<P.length;k++){const t=+P[k].de,f=Math.round(t*IPS);if(Math.abs(t-f/IPS)>=0.001)continue;const a=f/IPS;
    let j=P.findIndex(p=>a>=p.de&&a<p.a);if(j<0)j=a<P[0].de?0:P.length-1;
    R.push({coupe:t,image:f,s:+a.toFixed(4),recoit:j,camera:P[j].camera,attendu:k,juste:j===k});}
  return R;}

const API={V:V,courbeTemps:courbeTemps,lisse:lisse,repere:repere,CAMS:CAMS,calculer:calculer,entre:entre,ease:ease,ease5:ease5,coupesPile:coupesPile};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else racine.CAMERAS=API;
})(typeof window!=='undefined'?window:this);
