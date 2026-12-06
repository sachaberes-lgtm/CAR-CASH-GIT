/* ===== CHAPITRE 2 : ECRIRE LES PLANS DU STUDIO (6/12/2026, nuit, session ch2 de la video portfolio) =====
   Lit les CHOIX du chapitre (choix.json, a cote du decoupage : quelle course, quel instant pour chaque plan) et ecrit les plans JSON au format
   du studio (studio/LISEZ-MOI.md, branche du studio) dans chapitres/2-le-jeu/plans/ : il n'y a plus qu'a lancer
     VIDEO_LABO=<labo> node ml/ecurie/portfolio/video-portfolio/studio/tourner.js <plan.json> --labo $VIDEO_LABO/ch2/labo --sortie $VIDEO_LABO/ch2/films
   Les images du chapitre (DECOUPAGE.md) sont converties en secondes du film de chaque plan : image / 60, l'image 0 du film = la premiere image
   du plan dans le chapitre. Les coupes tombent donc sur des images entieres.
   LA SECTION C (un seul film, 1 464 -> 2 099) : la loi des temps est calculee ici, point par point (tous les 1/20 s), pour que
     · le decollage tombe a l'image 1 556 et la pose a l'image 1 953 (la reprise de la boucle) ;
     · la vitesse de la course soit 1x avant le decollage, descende a un plancher (0,3x au moins : en dessous les nuages du decor sautent, et
       jamais d'images doublees, verdict de la chef) au milieu du vol, et remonte a 1x avant la pose ;
     · si le vol reel est trop court pour 0,3x, le decollage est retarde (le plan C1 s'allonge d'autant) plutot que de ralentir davantage.
   usage : node .../outils/plans.js [choix.json]   (ecrit plans/*.json et affiche un resume) */
'use strict';
const fs=require('fs'),path=require('path');
const ICI=path.resolve(__dirname,'..'),choix=JSON.parse(fs.readFileSync(process.argv[2]||path.join(ICI,'choix.json'),'utf8'));
const SORTIE=path.join(ICI,'plans');fs.mkdirSync(SORTIE,{recursive:true});
const IPS=60,s=i=>+(i/IPS).toFixed(4);
const COMMUN={ips:IPS,sortie:{largeur:1920,hauteur:1080,rendu:[3840,2160],sousImages:5,obturateur:0.5},
  trainee:{on:false},ombres:{carte:4096,rayon:80},effetsJeu:true}; /* pas de bloc etalonnage : le studio applique l'etalonnage commun (5 h 05) */
/* une voiture seule, le jeu pur : ses effets du jeu (nitro, feu, rubans) sont gardes (effetsJeu), pas de trainee du studio en plus (trainee.on false) */
/* L'ELAN (6/12, verdict de l'essai v1, point 5 : le studio a corrige le debut sombre, plus d'avance de 0,6 s) : chaque plan est tourne avec 0,25 s
   (15 images) avant et 0,5 s (30 images) apres ce qu'il montre (la camera vise avec les poses a +-0,2 s : trouvaille de ch6). La course continue
   a la vitesse de ses bords ; le premier et le dernier plan de camera s'allongent (meme camera, rien de fige). rogner / rognerFin : les images
   d'elan, coupees au montage (outils/montage.cjs, outils/coller.cjs). */
const ELAN_AV=15,ELAN_AP=30,EAV=ELAN_AV/IPS,EAP=ELAN_AP/IPS;
function avancer(plan){
  const T=plan.temps,n=T.length,pente=(p,q)=>q.gel?0:(q.course-p.course)/Math.max(1e-9,q.a-p.a);
  const v0=pente(T[0],T[1]),v1=pente(T[n-2],T[n-1]),D=plan.duree;
  /* elanCourseMin : l'elan avant ne remonte pas plus loin (C : pas de retour sur la map d'avant) */
  const c0=Math.max(T[0].course-EAV*v0,plan.elanCourseMin!=null?plan.elanCourseMin:-1e9);delete plan.elanCourseMin;
  plan.temps=[{a:0,course:+c0.toFixed(4)}].concat(T.map(q=>Object.assign({},q,{a:+(q.a+EAV).toFixed(4)})),[{a:+(D+EAV+EAP).toFixed(4),course:+(T[n-1].course+EAP*v1).toFixed(4)}]);
  /* (6/12, 12 h 30, chef : outils du studio de 10 h) les coupes entre deux plans de camera tombent AU MILIEU de deux images, (n - 0,5)/60 :
     posees pile sur l'instant d'une image, l'image de la coupe allait au plan d'AVANT (CAMERAS.coupesPile). L'image n reste la 1re du plan suivant. */
  const DEMI=0.5/IPS,der=plan.plans.length-1;
  plan.plans=plan.plans.map((q,k)=>Object.assign({},q,{de:k===0?0:+(q.de+EAV-DEMI).toFixed(4),a:k===der?+(D+EAV+EAP).toFixed(4):+(q.a+EAV-DEMI).toFixed(4)}));
  if(plan.secousses)plan.secousses=plan.secousses.map(q=>Object.assign({},q,{a:+(q.a+EAV).toFixed(4)}));
  plan.duree=+(D+EAV+EAP).toFixed(4);plan.rogner=ELAN_AV;plan.rognerFin=ELAN_AP;return plan;}
const ecrire=(nom,plan)=>{plan=avancer(plan);const f=path.join(SORTIE,nom+'.json');fs.writeFileSync(f,JSON.stringify(Object.assign({nom:'ch2-'+nom},COMMUN,plan,choix.reglages||{}),null,1));return f;};
const res=[];
/* controle : la course hote doit vivre pendant tout le plan (studio : « elle doit vivre pendant tout le plan »). La lecture de la course
   (lire.js --json, dans le labo du chapitre : $VIDEO_LABO/ch2/labo/lecture-<rejeu>.json) donne sa fin.
   Une seconde chance dans le plan est refusee aussi (la caisse rebatie ne suit plus que sa pose d'ensemble, et l'ecran du jeu s'arrete). */
const lect=rj=>{try{return JSON.parse(fs.readFileSync(path.join(process.env.VIDEO_LABO,'ch2','labo','lecture-'+rj+'.json'),'utf8'));}catch(e){return null;}};
const verifier=(nom,rj,t0,t1)=>{const L=lect(rj);if(!L)return null;const f=L.fin.t,ch=(L.pertes||[]).map(e=>e[0]).filter(t=>t>=t0-0.5&&t<=t1+0.5);
  if(t0<0||t1>f-0.1)console.error('ATTENTION '+nom+' : la course '+rj+' finit a '+f+' s, le plan montre '+t0.toFixed(2)+' -> '+t1.toFixed(2)+' s');
  if(ch.length)console.error('ATTENTION '+nom+' : seconde chance a '+ch.join(', ')+' s dans le plan');
  return t0>=0&&t1<=f-0.1&&!ch.length;};

/* ---------- SECTION C ---------- */
if(choix.C){
  const c=choix.C,I0=1464,IF=2099,dur=(IF-I0+1)/IPS;
  let aDec=s(1556-I0);const aPose=s(1953-I0),D=c.pose-c.decol,PLANCHER=0.3;
  /* debit : rampe 1 -> p (r1 s du film), palier p, rampe p -> 1 (r2) ; on cherche p pour que l'integrale = D. Rampes longues d'abord
     (1,07 et 1,65 s) ; si p tombe sous le plancher, on les raccourcit (jusqu'a 0,5 et 0,8 s : la descente tient alors entre le decollage et
     la coupe de C2) avant de retarder le decollage */
  let p,r1,r2,plateau;
  /* (6/12, 12 h 40) c.debut : le temps de course de la 1re image de C. La course 6000481 change de map a 239,2 s (CRYPTO CITY, route 5 : la
     voiture saute a l'origine du monde) ; partir a 239,19 s mettait le saut sur la 1re image, et la camera lissee traversait 2 km. Avant le
     decollage, la course passe alors a k0 = (decol - debut) / aDec (0,94x : invisible), puis la rampe part de k0. */
  const k0=c.debut!=null?(c.decol-c.debut)/aDec:1;
  for(const k of [1,0.8,0.6,0.469]){r1=+(1.067*k).toFixed(3);r2=+(1.65*k).toFixed(3);r2=Math.max(r2,0.8);plateau=aPose-aDec-r1-r2;p=(D-r1*k0/2-r2/2)/((r1+r2)/2+plateau);if(p>=PLANCHER)break;}
  if(p<PLANCHER){p=PLANCHER;const vol=(D-(r1+r2)/2*(1+p))/p+r1+r2;aDec=+(aPose-vol).toFixed(4);plateau=vol-r1-r2;}
  if(p>1){p=1;aDec=+(aPose-D).toFixed(4);} /* vol plus long que la fenetre : pas de ralenti, decollage avance (jamais d'accelere) */
  const debit=a=>a<aDec?k0:a<aDec+r1?k0+(p-k0)*(a-aDec)/r1:a<aPose-r2?p:a<aPose?p+(1-p)*(a-(aPose-r2))/r2:1;
  const pts=[];let t=c.debut!=null?c.debut:c.decol-aDec,a=0;const pas=1/20;pts.push({a:0,course:+t.toFixed(4)});
  while(a<dur-1e-9){const b=Math.min(dur,a+pas);const n=8;for(let k=0;k<n;k++){const u=a+(k+.5)*(b-a)/n;t+=debit(u)*(b-a)/n;}a=b;pts.push({a:+a.toFixed(4),course:+t.toFixed(4)});}
  /* controle : la pose tombe bien a aPose */
  const tA=x=>{for(let i=1;i<pts.length;i++)if(pts[i].a>=x){const q=pts[i-1],r=pts[i];return q.course+(r.course-q.course)*(x-q.a)/(r.a-q.a);}return pts[pts.length-1].course;};
  const ecartPose=+(tA(aPose)-c.pose).toFixed(3);
  const cible=c.rejeu,C2=s(1586-I0),C3=s(1831-I0),C4=s(1953-I0);
  const C1a=Math.min(C2,aDec);
  const plan={duree:+dur.toFixed(4),voitures:[{rejeu:cible}],hote:cible,temps:pts,elanCourseMin:c.elanCourseMin,
    plans:[
      /* (12 h 40, precadre sur les poses de la camera seule) C1 : a 7 m derriere une caisse qui avance de 7 puis 13 m par image, la camera
         lissee la depassait au decollage (49 images hors champ) ; C2 : 39 images hors champ en vrille ; C3 : 40 images de suite au bord haut et
         vue de dessus ; C4 : la camera fixe la perdait (15 px a 250 m). Reglages dans plans/C.json, verifies par precadre.cjs. */
      ...(choix.C.cameras||[
      {camera:'poursuite',recul:[7,8.5],hauteur:[1.1,1.6],vise:10,fov:[78,72]},
      {camera:'travelling',cote:[11,9],hauteur:[-1.8,-1.2],avance:[-3,3],vise:1,fov:46},
      {camera:'drone',hauteur:[48,30],recul:[-6,8],cote:[14,8],vise:20,fov:58},
      {camera:'fixe',pris:0.02,decalage:[7,0.9,9],fov:40}]).map((q,k)=>Object.assign({de:[0,C2,C3,C4][k],a:[C2,C3,C4,+dur.toFixed(4)][k],cible:cible},q))],
    secousses:[{a:C4,duree:0.1,amplitude:0.15,roulis:1.5}],
    note:'ch2 section C (images 1464-2099 du chapitre) : '+(c.pourquoi||'')+' ; decollage course '+c.decol+' s -> film '+aDec+' s (image '+(I0+Math.round(aDec*IPS))+'), pose '+c.pose+' s -> film '+aPose+' s (image 1953), ralenti plancher '+p.toFixed(2)+'x'};
  res.push({plan:'C',fichier:ecrire('C',plan),courseOk:verifier('C',cible,pts[0].course,pts[pts.length-1].course),course:[pts[0].course,pts[pts.length-1].course],decollageImage:I0+Math.round(aDec*IPS),ralenti:+p.toFixed(3),rampes:[r1,r2],ecartPose_s:ecartPose,C1_s:C1a});
}

/* ---------- SECTION B : PALIER 01 -> 30, 13 extraits d'une seule course (DECOUPAGE.md, section B) ----------
   Chaque extrait est un film a part (le temps de course saute entre deux extraits : le studio ne le fait pas dans un film). Le +1 du compteur
   tombe sur l'image de seuil de l'extrait (incFrame) : le temps de course de cette image = l'heure ou la piece de seuil est prise (lire.js).
   Le champ de vision s'ouvre de 55 a 85 degres sur l'ensemble de la section. Les cameras tournent sur trois angles de poursuite. */
const BB=[[976,1036,1,2,1007],[1037,1097,4,5,1068],[1098,1158,8,9,1129],[1159,1219,12,13,1190],[1220,1250,15,16,1236],[1251,1280,18,19,1266],
  [1281,1311,21,22,1297],[1312,1341,23,24,1327],[1342,1372,25,26,1358],[1373,1402,26,27,1388],[1403,1418,27,28,1411],[1419,1433,28,29,1426],[1434,1463,29,30,1449]];
if(choix.B){const rj=choix.B.rejeu,Lb=lect(rj);if(!Lb)console.error('ATTENTION B : pas de lecture de '+rj);
  else{const tP=q=>{const x=Lb.paliers.find(z=>z.p===q);return x?x.t:null;};
    const ANG=[{camera:'poursuite',recul:8,hauteur:1.6,vise:8},{camera:'poursuite',recul:6,hauteur:3.2,cote:2.5,vise:10},{camera:'poursuite',recul:10,hauteur:0.9,cote:-1.5,vise:6}];
    BB.forEach(([a,b,p0,p1,inc],k)=>{const t1=tP(p1);if(t1==null){console.error('ATTENTION B : palier '+p1+' jamais atteint');return;}
      const dur=+((b-a+1)/IPS).toFixed(4),t0=+(t1-(inc-a)/IPS).toFixed(3),f0=55+30*(a-976)/(1463-976),f1=55+30*(b+1-976)/(1463-976);
      const nom='B'+String(k+1).padStart(2,'0');
      res.push({plan:nom,courseOk:verifier(nom,rj,t0,t0+dur),course:[t0,+(t0+dur).toFixed(3)],palier:p0+'->'+p1,fichier:ecrire(nom,{duree:dur,voitures:[{rejeu:rj}],hote:rj,
        temps:[{a:0,course:t0},{a:dur,course:+(t0+dur).toFixed(4)}],plans:[Object.assign({de:0,a:dur,cible:rj},ANG[k%3],{fov:[+f0.toFixed(1),+f1.toFixed(1)]})],
        note:'ch2 '+nom+' (images '+a+'-'+b+') : palier '+p0+' -> '+p1+' a l\'image '+inc+' (piece de seuil a '+t1+' s de course)'})});});}}

/* ---------- SECTION A : un film par map ---------- */
const A=[['A1',0,213],['A2',214,365],['A3',366,518],['A4',519,670],['A5',671,823],['A6',824,975]];
const CAM={ /* la camera de chaque plan (DECOUPAGE.md, section A), cible = la voiture */
  A1:c=>[{de:0,a:null,camera:'poursuite',recul:[5,9],hauteur:[1.4,2.2],vise:8,fov:[70,60]}],
  A2:c=>[{de:0,a:null,camera:'poursuite',recul:9,hauteur:[3.5,0.8],vise:10,cote:{cles:[[0,0],[0.75,0],[1,1.5]]},fov:62}],
  /* (6/12, 12 h 40) controles du studio de 10 h (precadre.cjs sur les poses de la camera seule) : A3 debordait par le haut 20 images de suite et
     se voyait de dessous en vrille -> « haut »: "caisse" (la caisse reste a l'endroit, le monde bascule), 13 m, lissage 3 (a la pose, la caisse
     tombait au bord du cadre le temps que la camera lissee la rattrape) : bord 2 images, aucune croix, 333 px au moins */
  A3:c=>[{de:0,a:null,camera:'travelling',cote:13,hauteur:[1,1.2],avance:[-3,2],vise:1,fov:48,lissage:3,haut:'caisse'}],
  /* A4 : la camera fixe ne voyait qu'un point (4 a 40 px, la caisse a 800 m) sauf 5 images au passage : a cette vitesse on ne tient pas une
     caisse fixe-et-proche. Travelling au ras de la route, de cote, qui la double puis se fait doubler (avance 4 -> -2) : 447 px au moins, aucun bord */
  A4:c=>[{de:0,a:null,camera:'travelling',cote:11,hauteur:[0.4,0.9],avance:[4,-2],vise:2,fov:50,lissage:3,haut:'caisse'}],
  A5:c=>[{de:0,a:null,camera:'poursuite',hauteur:[2.5,5],recul:[8,14],vise:12,fov:[58,64]}], /* (6/12, essai v2) la grue `montee` sortait du canyon et finissait dans la paroi : une grue douce derriere la voiture */ /* (12 h 40) visee 25 m et grue a 9 m : la caisse sortait par le bas 18 images ; visee 12 m, grue a 5 m : aucun bord, 150 px au moins */
  A6:c=>[{de:0,a:null,camera:'travelling',cote:[27,22],hauteur:[20,13],avance:[-20,10],vise:4,fov:48}]}; /* (12 h 40) un peu plus pres : 124 -> 150 px au moins */
for(const [id,i0,i1] of A){const c=(choix.A||{})[id];if(!c)continue;
  const dur=+((i1-i0+1)/IPS).toFixed(4),t0=+(c.moment-(c.momentDansLePlan!=null?c.momentDansLePlan:dur/2)).toFixed(3);
  const plans=CAM[id](c).map(q=>Object.assign({cible:c.rejeu},q,{a:dur},c.camera||{}));
  res.push({plan:id,courseOk:verifier(id,c.rejeu,t0,t0+dur),course:[t0,+(t0+dur).toFixed(3)],fichier:ecrire(id,{duree:dur,voitures:[{rejeu:c.rejeu}],hote:c.rejeu,temps:[{a:0,course:t0},{a:dur,course:+(t0+dur).toFixed(4)}],plans:plans,
    note:'ch2 '+id+' (images '+i0+'-'+i1+') : '+(c.pourquoi||'')})});}
console.log(JSON.stringify(res,null,1));
