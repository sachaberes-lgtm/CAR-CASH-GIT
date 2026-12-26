/* ===== LE MULTIJOUEUR, LES RÉCOMPENSES (2026-12-12, Sacha : « un système de classes, des pilotes de rang E, D, C, B, A, S […] l'argent que tu gagnes doit être beaucoup plus important et, en fonction de ta classe, ça doit monter […] si tu perds, ça baisse un peu ton niveau de pilote, si tu gagnes, ça gagne un peu ») =====
   Ce qu'une course SURVIVANT rapporte, en plus de ses pièces (versées par la fin de partie du jeu, comme en solo, ×2 du jour compris) :
     · LA PRIME DE PODIUM : 1er, 2e, 3e (jamais le dernier : à 2 voitures seul le 1er la touche), selon la CLASSE du pilote (PILOTE.PRIME). Versée en banque, une fois par course, hors ×2 du jour ;
     · LE NIVEAU DE PILOTE : des points gagnés ou perdus selon la place (PILOTE.POINTS, lu sur une course à 8 : une course à n voitures prend la colonne
       qui correspond à sa place). PILOTE.MONTEE points → la classe du dessus, où l'on arrive avec PILOTE.ARRIVEE points. À 0 point, une course qui en
       fait perdre fait descendre, avec PILOTE.CHUTE points dans la classe d'en dessous (atteindre 0 protège donc d'une chute immédiate). En S, les points
       continuent de monter : ce sera le classement.
     · `SAVE.d.pilote` = {c : la classe (0 = E … 5 = S), p : les points, max : la plus haute classe jamais atteinte (elle fait la LIGUE qui débloque les six
       japonaises : multi/multi-ligue.js, carStat('classe')), n : courses, v : victoires, pod : podiums}.
   Une course Survivant ne compte NI pour le record d'argent du solo, NI pour son Top 10, NI pour le record d'aura (RUNX.multi, posé par runxReset).
   Elle compte pour les missions, les exploits, l'aura totale et le ×2 du jour, comme une partie solo.
   Tout passe par les rappels MULTI.sur.elimine et MULTI.sur.fin (enveloppés ici, après multi-ecrans.js) : rien ne tourne hors d'une course à plusieurs.
   window.dbgPilote() rend l'état ; dbgPilote({c:2,p:80}) le pose (banc).
   ===== LA SÉRIE ET LE SURCLASSEMENT (2026-12-13, Sacha : « fais un système où si le joueur est très bon, trop bon pour sa ligue, il peut progresser plus vite ») =====
     Un pilote trop fort pour sa classe ne doit pas y moudre 4 ou 5 victoires avant de monter. Deux leviers, seulement en salle PUBLIQUE et sous la S :
     · LA SÉRIE (SAVE.d.pilote.s) : les victoires d'affilée, toutes classes confondues. Les points d'une victoire sont multipliés par PILOTE.SERIE
       (1re ×1, 2e ×1,5, 3e ×2, 4e ×2,5, 5e et plus ×3). Toute place autre que 1re la remet à 0. Une victoire à moins de PILOTE.SERIE_MIN voitures
       ne compte pas (ni ne casse la série) : trop facile.
     · LE SURCLASSEMENT (SAVE.d.pilote.sc) : PILOTE.SURCLASSE victoires d'affilée DANS LA MÊME CLASSE = montée immédiate, même sous 100 points,
       avec PILOTE.ARRIVEE_SURCL points dans la classe neuve (et le bouclier, comme une montée normale). sc repart de 0 à chaque changement de classe ;
       la série, elle, continue : le pilote qui gagne encore en haut garde son multiplicateur.
     · À une victoire du surclassement, le pilote passe en ZONE DE MONTÉE (PILOTE.zone) : sa 3e victoire se joue contre les plus faibles de la classe
       du dessus. Trop fort ? On vérifie.
     Effet : un pilote qui gagne tout va de E à S en ~7 victoires (au lieu de ~18) ; un pilote moyen ne voit aucune différence.
     En S, pas de multiplicateur : les points y font le classement, ils doivent rester comparables. */
var PILOTE={
  CLASSES:['E','D','C','B','A','S'],
  /* la prime de podium en € : [1er, 2e, 3e] par classe (E : les chiffres de Sacha) */
  PRIME:[[50000,20000,10000],[80000,32000,16000],[125000,50000,25000],[200000,80000,40000],[320000,130000,65000],[500000,200000,100000]],
  /* les points de pilote, de la 1re à la 8e place : plus la classe est haute, moins on gagne et plus on perd */
  POINTS:[[30,22,16,10,6,3,0,-2],[28,20,14,8,2,-4,-8,-12],[26,18,12,5,-2,-8,-12,-16],[24,16,11,4,-5,-11,-16,-20],[22,14,6,-2,-9,-14,-19,-24],[20,11,3,-5,-12,-18,-24,-30]],
  /* (13/12/2026, pistes SURVIVANT 64 : « un mur en B ») la classe B : +2 aux places 3 et 4 (était [24,16,9,2,…]) — sa moyenne passe de −0,1 à +0,4 par course */
  /* (13/12/2026, pistes SURVIVANT 58 : « le 8e repart toujours avec quelque chose, et le 4e ne tombe pas de 10 000 à 0 ») LA PRIME DE SURVIE : hors podium, par pilote
     éliminé AVANT moi (un 4e sur 8 en E : 4 × 1 000 €), à la mesure de la classe. Courses publiques seulement, comme la prime. */
  SURVIE:[1000,1600,2500,4000,6400,10000],
  BOUCLIER_CHUTE:2,        /* (13/12/2026, pistes SURVIVANT 63 : l'effet yo-yo) courses protégées après une DESCENTE aussi */
  SERIE_POD:3,SERIE_BONUS:5, /* (13/12/2026, pistes SURVIVANT 67) à partir du 3e podium d'affilée : +5 points de pilote */
  MONTEE:100,ARRIVEE:20,CHUTE:60,PLAFOND_S:1e6,
  ZONE:75,                 /* (12/12, Sacha) à partir de ces points : LA ZONE DE MONTÉE, on joue contre les plus faibles de la classe du dessus */
  BOUCLIER:3,              /* (12/12, Sacha : « oui, avec un bouclier ») courses protégées après une montée : on ne peut pas redescendre pendant ce temps (SAVE.d.pilote.b) */
  SERIE:[1,1.5,2,2.5,3],   /* (13/12, Sacha : « trop bon pour sa ligue ») le multiplicateur des points d'une victoire, selon la série de victoires d'affilée (SAVE.d.pilote.s) */
  SERIE_MIN:4,             /* (13/12) une victoire à moins de 4 voitures ne fait ni monter ni casser la série */
  SURCLASSE:3,             /* (13/12) victoires d'affilée dans la même classe (SAVE.d.pilote.sc) = montée immédiate : le SURCLASSEMENT */
  ARRIVEE_SURCL:40,        /* (13/12) les points avec lesquels un surclassé arrive dans la classe du dessus (une montée normale : ARRIVEE) */
  dernier:null             /* ce que la dernière course a donné (l'écran de fin le lit) */
};
PILOTE.etat=function(){
  let p=SAVE.d.pilote;
  if(!p||typeof p!=='object')p=SAVE.d.pilote={c:0,p:0,max:0,n:0,v:0,pod:0};
  return p;
};
/* ===== SALLE PRIVÉE ET PLAFOND DES PIÈCES (2026-12-12, session RÈGLES, choix provisoires notés dans la note 21 ; Sacha : « rends tout parfait toi-même, je verrai après ») =====
   · UNE SALLE PRIVÉE (créée ou rejointe par un code, entre amis) ne verse que les PIÈCES ramassées : ni prime, ni points de pilote. Sinon une salle
     de bots faibles serait une prime facile. Est PUBLIQUE la salle que le serveur marque `publique:true` (le futur matchmaking par classe) ;
     aujourd'hui toutes les salles sont privées. `?publique=1` en DEV la rend publique pour l'essai.
   · LES PIÈCES D'UNE COURSE SURVIVANT sont plafonnées à la prime du 2e de la classe du pilote (E 20 000 € … S 200 000 €) : une longue course (S : 20 min)
     ne doit pas valoir plus qu'un podium. Classe et salle sont lues au départ (runxReset : RUNX.prive, RUNX.plafond) : une montée de classe jugée
     pendant la course (à ma mort) ne relève pas le plafond de cette course-là. */
PILOTE.publique=function(){ return !!(MULTI.salle&&MULTI.salle.publique===true)||(DEV&&/[?&]publique=1\b/.test(location.search)); };
PILOTE.plafond=function(c){ return PILOTE.PRIME[Math.max(0,Math.min(5,c|0))][1]; };
PILOTE.zone=function(){ const P=PILOTE.etat(); return (P.c|0)<5&&((P.p|0)>=PILOTE.ZONE||PILOTE.auBord()); };
/* (13/12) à UNE victoire du surclassement : la prochaine victoire (publique, sous la S) fait monter tout de suite */
PILOTE.auBord=function(){ const P=PILOTE.etat(); return (P.c|0)<5&&(P.sc|0)>=PILOTE.SURCLASSE-1; };
/* (13/12) le multiplicateur de la n-ième victoire d'affilée (n ≥ 1) */
PILOTE.mult=function(n){ const L=PILOTE.SERIE; return L[Math.max(0,Math.min(L.length-1,(n|0)-1))]; };
/* ===== LE CODE DE CLASSE (16/12/2026, v1780, Sacha : « rajoute-moi un code de triche qui me permet de changer de classe pour tester les classes D, B, A, c'est tout ») =====
   RÉGLAGES › ENTRER UN CODE › « classe d », « classe b » ou « classe a » : le pilote passe dans cette classe, à 0 point, sans bouclier ni surclassement en cours.
   La plus haute classe jamais atteinte (SAVE.d.pilote.max, qui fait la ligue des japonaises) NE bouge PAS : le code ne débloque aucune voiture.
   Rend 'D', 'B' ou 'A' si le code est reconnu, sinon ''. */
function codeClasse(t){ const k=String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
  const m=/^classe([dba])$/.exec(k); if(!m)return ''; const c=PILOTE.CLASSES.indexOf(m[1].toUpperCase()); if(c<0)return '';
  const P=PILOTE.etat(); P.c=c; P.p=0; P.sc=0; P.b=0; try{ SAVE.mark(); }catch(e){} return PILOTE.CLASSES[c]; }
PILOTE.nom=function(c){ return PILOTE.CLASSES[Math.max(0,Math.min(5,c|0))]; };
PILOTE.points=function(c,rang,n){
  const L=PILOTE.POINTS[Math.max(0,Math.min(5,c|0))];
  if((n|0)<=1)return L[0];
  return L[Math.max(0,Math.min(7,Math.round(((rang|0)-1)*7/((n|0)-1))))];
};
/* la prime : les 3 premiers, mais JAMAIS le dernier (à 2 voitures, seul le 1er ; à 3, les deux premiers) */
PILOTE.prime=function(c,rang,n){ return (rang>=1&&rang<=3&&rang<Math.max(2,n|0))?PILOTE.PRIME[Math.max(0,Math.min(5,c|0))][rang-1]:0; };
/* LA COURSE EST JUGÉE : ma place (définitive) sur n voitures. Une seule fois par course (MULTI.course._jugee). */
PILOTE.juger=function(rang,n){
  const crs=MULTI.course; if(!crs||crs._jugee||!(rang>=1))return null; crs._jugee=true;
  if(SAVE.d.piloteEnCours){ delete SAVE.d.piloteEnCours; SAVE.mark(); } /* (13/12, DEBUG MULTI 2) jugée : plus en suspens (voir « LA PLACE PERDUE COMPTE ») */
  if(RUNX.prive){ const P0=PILOTE.etat(); /* SALLE PRIVÉE : les pièces seulement, le niveau de pilote ne bouge pas */
    PILOTE.dernier={rang:rang,n:n,prime:0,d:0,c0:P0.c|0,p0:P0.p|0,c:P0.c|0,p:P0.p|0,saut:0,neuves:[],prive:true,plafond:RUNX.plafond,t:Date.now()};
    MULTI.appel('recompense',PILOTE.dernier); return PILOTE.dernier; }
  const P=PILOTE.etat(),c0=P.c|0,p0=P.p|0,base=PILOTE.points(c0,rang,n);
  /* (13/12/2026, pistes SURVIVANT 62) LE MATCH DE MONTÉE paie la prime de la classe où l'on a couru (celle du dessus) ; les points restent ceux de MA classe */
  const cS=PILOTE.classeSalle(c0),jour=PILOTE.jour();
  let prime=PILOTE.prime(cS,rang,n),survie=0,x2=false,bonus=0;
  if(!prime&&rang>3)survie=PILOTE.survie(cS,rang,n);
  if(prime>0&&P.jp!==jour){ prime*=2; x2=true; P.jp=jour; } /* (13/12/2026, pistes SURVIVANT 66) le 1er podium du jour : prime × 2 */
  P.sp=rang<=3&&rang<Math.max(2,n|0)?(P.sp|0)+1:0;          /* (13/12/2026, pistes SURVIVANT 67) les podiums d'affilée (à côté de la série de VICTOIRES ci-dessous) */
  if(P.sp>=PILOTE.SERIE_POD)bonus=PILOTE.SERIE_BONUS;
  /* (13/12) LA SÉRIE : une victoire à SERIE_MIN voitures ou plus l'allonge, toute autre place la casse, une victoire à trop peu la laisse telle quelle */
  const compte=(n|0)>=PILOTE.SERIE_MIN,s0=P.s|0,sc0=P.sc|0;
  if(rang===1){ if(compte){ P.s=s0+1; P.sc=sc0+1; } } else { P.s=0; P.sc=0; }
  P.smx=Math.max(P.smx|0,P.s|0); /* la plus longue série jamais faite */
  const mult=(rang===1&&compte&&c0<5&&base>0)?PILOTE.mult(P.s):1,d=Math.round(base*mult)+bonus;
  let c=c0,p=p0+d,saut=0,protege=false,surclasse=false; const b0=P.b|0;
  if(b0>0)P.b=b0-1; /* une course protégée de moins */
  if(p>=PILOTE.MONTEE&&c<5){ c++; p=PILOTE.ARRIVEE+(p-PILOTE.MONTEE); saut=1; P.b=PILOTE.BOUCLIER; }
  else if(c<5&&rang===1&&compte&&(P.sc|0)>=PILOTE.SURCLASSE){ c++; p=PILOTE.ARRIVEE_SURCL; saut=1; surclasse=true; P.b=PILOTE.BOUCLIER; } /* (13/12) TROP FORT POUR LA CLASSE : on monte sans attendre les 100 points */
  else if(p<0&&c>0&&p0<=0&&b0>0){ p=0; protege=true; } /* le bouclier a tenu : pas de descente */
  else if(p<0&&c>0&&p0<=0){ c--; p=PILOTE.CHUTE; saut=-1; P.b=PILOTE.BOUCLIER_CHUTE; } /* (13/12/2026, 63) une descente protège aussi */
  else if(p<0)p=0;
  if(c===5)p=Math.min(PILOTE.PLAFOND_S,p); else p=Math.min(PILOTE.MONTEE-1,p);
  if(c!==c0)P.sc=0; /* (13/12) classe neuve : le compte du surclassement repart (la série, elle, continue) */
  P.c=c; P.p=p; P.max=Math.max(P.max|0,c); P.n=(P.n|0)+1; if(rang===1)P.v=(P.v|0)+1; if(rang<=3)P.pod=(P.pod|0)+1;
  if(!Array.isArray(P.mp))P.mp=[0,0,0,0,0,0]; if(!(P.mp[c0]>0)||rang<P.mp[c0])P.mp[c0]=rang; /* (13/12/2026, pistes SURVIVANT 61) la meilleure place par classe */
  P.ec=0; /* (13/12/2026, B8) la course est jugée : le drapeau « course en cours » tombe */
  const defis=PILOTE.defisCourse(rang,n); /* (13/12/2026, pistes SURVIVANT 65) les défis du jour que cette course a remplis */
  const verse=prime+survie+defis.reduce(function(a,x){ return a+x.r; },0);
  if(verse>0){ SAVE.d.bank=Math.min(1e30,bank()+verse); try{ gagneAjoute(verse); bankMaxMaj(); }catch(e){} }
  let neuves=[]; try{ neuves=carScan(); }catch(e){} /* une classe neuve peut ouvrir une voiture-trophée */
  PILOTE.dernier={rang:rang,n:n,prime:prime,d:d,base:base,mult:mult,serie:P.s|0,surclasse:surclasse,bord:PILOTE.auBord(),c0:c0,p0:p0,c:c,p:p,saut:saut,bouclier:P.b|0,protege:protege,zone0:c0<5&&p0>=PILOTE.ZONE,zone:PILOTE.zone(),neuves:neuves,prive:false,plafond:RUNX.plafond,t:Date.now(),
    survie:survie,x2:x2,seriePod:P.sp|0,bonus:bonus,cS:cS,defis:defis,depart:PILOTE.depDernier||''}; /* les pièces : l'écran de fin les lit après la fin de partie (commitExploits._vire), qui peut tomber après ce jugement */
  SAVE.flush();
  MULTI.appel('recompense',PILOTE.dernier);
  return PILOTE.dernier;
};
/* ===== LES PISTES SURVIVANT : PRIMES, DÉFIS, COURSE ABANDONNÉE (13/12/2026, Sacha : « fais tout ce que tu as trouvé là ») =====
   · PILOTE.classeSalle(c0) : la classe où la course s'est jouée (salle.classe ; en match de montée, celle du dessus), jamais en dessous de la mienne ;
   · PILOTE.survie(c,rang,n) : la prime de survie hors podium (piste 58) ;
   · LES DÉFIS DU JOUR (piste 65) : trois défis tirés de la date (les mêmes toute la journée), chacun payé une fois la prime du 3e de ma classe.
     Seules les courses PUBLIQUES les font avancer. SAVE.d.pilote.dj = {j : le jour, l : [{k, v : fait, n : à faire, ok : rempli, pa : payé}]} ;
   · LA COURSE ABANDONNÉE (B8) : couper le réseau en course (MULTI.sur.perdu) juge à la dernière place encore en vie ; fermer l'appli en course laisse le drapeau
     SAVE.d.pilote.ec, jugé au prochain lancement à la dernière place ;
   · le message « chercher » emporte la graine du pilote (ses rivaux récurrents, piste 20) et `court` dès la 2e course de la session (piste 12). */
PILOTE.classeSalle=function(c0){ try{ const k=PILOTE.CLASSES.indexOf(MULTI.salle&&MULTI.salle.classe); if(k>c0)return k; }catch(e){} return c0|0; };
PILOTE.survie=function(c,rang,n){ if(!(rang>3)||!(n>rang))return 0; return (n-rang)*PILOTE.SURVIE[Math.max(0,Math.min(5,c|0))]; };
PILOTE.jour=function(){ const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
PILOTE.DEFIS={
  parfait:{t:'UN DEPART PARFAIT',n:1},
  podium:{t:'FINIS SUR LE PODIUM',n:1},
  victoire:{t:'GAGNE UNE COURSE',n:1},
  survie:{t:'SURVIS A 4 ELIMINATIONS',n:1},
  courses:{t:'JOUE 3 COURSES',n:3},
  moitie:{t:'2 FOIS DANS LA 1RE MOITIE',n:2},
  parfaits:{t:'2 DEPARTS PARFAITS',n:2}
};
PILOTE.defisDuJour=function(){
  const P=PILOTE.etat(),j=PILOTE.jour();
  if(P.dj&&P.dj.j===j&&Array.isArray(P.dj.l)&&P.dj.l.length===3)return P.dj;
  /* le tirage vient de la date : trois défis différents, toujours une course « facile » (courses ou moitié) parmi eux */
  let h=2166136261; for(const ch of j){ h^=ch.charCodeAt(0); h=Math.imul(h,16777619); }
  const r=function(){ h^=h<<13; h^=h>>>17; h^=h<<5; return (h>>>0)/4294967296; };
  const faciles=['courses','moitie'],durs=['parfait','podium','victoire','survie','parfaits'],l=[];
  l.push(faciles[Math.floor(r()*faciles.length)]);
  while(l.length<3){ const k=durs[Math.floor(r()*durs.length)]; if(l.indexOf(k)<0&&!(k==='parfaits'&&l.indexOf('parfait')>=0)&&!(k==='parfait'&&l.indexOf('parfaits')>=0))l.push(k); }
  P.dj={j:j,l:l.map(function(k){ return {k:k,v:0,n:PILOTE.DEFIS[k].n,ok:false,pa:false}; })};
  return P.dj;
};
PILOTE.defiPrix=function(){ return PILOTE.PRIME[Math.max(0,Math.min(5,PILOTE.etat().c|0))][2]; };
/* un pas sur un défi (k) ; rend la liste des défis que ce pas vient de remplir */
PILOTE.defiPas=function(k,x){
  const D=PILOTE.defisDuJour(),faits=[];
  for(const d of D.l){ if(d.k!==k||d.ok)continue; d.v=Math.min(d.n,(d.v|0)+(x||1)); if(d.v>=d.n){ d.ok=true; faits.push(d); } }
  return faits;
};
/* LE DÉPART (multi-depart.js, D.lacher, chez moi en course publique) : 'parfait', 'bon', 'normal', 'mauvais' — la série des départs parfaits (piste 55) et les défis */
PILOTE.depDernier='';
PILOTE.depart=function(dep){
  PILOTE.depDernier=dep||'';
  const P=PILOTE.etat(); P.dp=dep==='parfait'?(P.dp|0)+1:0;
  if(RUNX.prive||!PILOTE.publique())return P.dp|0;
  if(dep==='parfait'){ PILOTE.defiPas('parfait'); PILOTE.defiPas('parfaits'); }
  return P.dp|0;
};
/* une course jugée : les défis qu'elle remplit, et leur prix (versé par PILOTE.juger avec la prime) */
PILOTE.defisCourse=function(rang,n){
  PILOTE.defiPas('courses');
  if(rang<=3&&rang<Math.max(2,n))PILOTE.defiPas('podium');
  if(rang===1&&n>1)PILOTE.defiPas('victoire');
  if(n-rang>=4)PILOTE.defiPas('survie');
  if(rang<=Math.ceil(n/2)&&n>1)PILOTE.defiPas('moitie');
  const D=PILOTE.defisDuJour(),prix=PILOTE.defiPrix(),payes=[];
  for(const d of D.l){ if(d.ok&&!d.pa){ d.pa=true; payes.push({k:d.k,t:PILOTE.DEFIS[d.k].t,r:prix}); } }
  return payes;
};
/* B8 : la course publique en cours, posée au GO, retirée au jugement.
   (26/12/2026, bugs iOS) Elle était posée à l'annonce du départ (« feu »), 12 s AVANT le GO : l'appli tuée sur la grille (un appel, la mémoire…) coûtait une dernière place
   au lancement suivant, pour une course jamais partie. Elle l'est maintenant par PILOTE.suspens (plus bas), une fois la course partie. */
PILOTE.courseEnCours=function(){
  try{ if(!MULTI.on||RUNX.prive||!PILOTE.publique())return; const P=PILOTE.etat(),n=(MULTI.course&&MULTI.course.ordre&&MULTI.course.ordre.length)||8;
    P.ec={t:Date.now(),n:Math.max(2,Math.min(8,n)),c:P.c|0}; }catch(e){} /* écrit par PILOTE.suspens, d'un bloc avec la place gardée */
};
/* la course perdue sans être jugée (appli fermée en course) : la dernière place, ses points seulement (ni prime ni pièces) */
PILOTE.jugerAbsent=function(){
  const P=PILOTE.etat(),ec=P.ec; if(!ec||typeof ec!=='object')return null;
  P.ec=0; if(Date.now()-(+ec.t||0)>7*86400000){ delete SAVE.d.piloteEnCours; SAVE.flush(); return null; } /* trop vieux : on oublie */
  /* (13/12, DEBUG MULTI 3) la place gardée par « LA PLACE PERDUE COMPTE » (le dernier des vivants au moment où l'appli est tuée) plutôt que la dernière ;
     elle est consommée ici, une seule fois : le jugement de 4 s plus bas ne trouve plus rien (avant : les deux auraient compté) */
  const pe9=SAVE.d.piloteEnCours; let r9=ec.n; if(pe9&&typeof pe9==='object'&&pe9.r>0)r9=Math.max(1,Math.min(ec.n,pe9.r|0)); delete SAVE.d.piloteEnCours;
  const c0=P.c|0,p0=P.p|0,d=PILOTE.points(c0,r9,ec.n); let c=c0,p=p0+d; const b0=P.b|0;
  if(b0>0)P.b=b0-1;
  if(p<0&&c>0&&p0<=0&&b0>0)p=0; else if(p<0&&c>0&&p0<=0){ c--; p=PILOTE.CHUTE; P.b=PILOTE.BOUCLIER_CHUTE; } else if(p<0)p=0;
  P.c=c; P.p=Math.min(c===5?PILOTE.PLAFOND_S:PILOTE.MONTEE-1,p); P.n=(P.n|0)+1; P.sp=0; P.s=0; P.sc=0; /* (26/12/2026) les séries repartent, comme dans PILOTE.juger */ SAVE.flush();
  return {c0:c0,p0:p0,c:c,p:P.p,d:d,n:ec.n,r:r9};
};
setTimeout(function(){ try{ if(!MULTI.on){ const r=PILOTE.jugerAbsent(); if(r)PILOTE.absentVu=r; } }catch(e){ console.warn('PILOTE absent',e); } },0);
(function(){
  const dire0=MULTI.dire;
  MULTI.nCourses=0; /* les courses parties dans cette session (le feu reçu) */
  MULTI.dire=function(o){
    if(o&&o.t==='chercher'){ try{ const P=PILOTE.etat(); if(!(P.g>0)){ P.g=1+Math.floor(Math.random()*2147483646); SAVE.flush(); } o.graine=P.g; o.court=MULTI.nCourses>0; }catch(e){} }
    return dire0.apply(this,arguments);
  };
  const feu0=MULTI.sur.feu;
  MULTI.sur.feu=function(m){ MULTI.nCourses++; if(typeof feu0==='function')return feu0(m); };
  const perdu0=MULTI.sur.perdu;
  MULTI.sur.perdu=function(m){
    /* B8 : le lien est perdu EN COURSE (pas mort, pas jugé) : la dernière place encore en vie, comme un abandon */
    try{ const crs=MULTI.course,E9=MULTI.E;
      if(crs&&!crs._jugee&&E9&&E9.parti&&!E9.mort&&!RUNX.prive&&PILOTE.publique()){ const n=(crs.ordre&&crs.ordre.length)||E9.total||8; PILOTE.juger(Math.max(1,Math.min(n,E9.vivants||n)),n); } }catch(e){ console.warn('PILOTE perdu',e); }
    try{ const crs=MULTI.course; if(!crs||!crs._jugee){ const P=PILOTE.etat(); if(P.ec){ P.ec=0; SAVE.flush(); } } }catch(e){} /* perdu avant le GO : rien à juger */
    if(typeof perdu0==='function')return perdu0(m);
  };
  /* quitter une salle sans avoir été jugé (avant le GO) : le drapeau tombe ; en pleine course, la dernière place encore en vie */
  const quitter0=MULTI.quitter;
  MULTI.quitter=function(){
    try{ const crs=MULTI.course,E9=MULTI.E,P=PILOTE.etat();
      if(crs&&!crs._jugee&&MULTI.on&&E9&&E9.parti&&!E9.mort&&!RUNX.prive&&PILOTE.publique()){ const n=(crs.ordre&&crs.ordre.length)||E9.total||8; PILOTE.juger(Math.max(1,Math.min(n,E9.vivants||n)),n); }
      else if(P.ec&&!(crs&&crs._jugee)){ P.ec=0; SAVE.flush(); } }catch(e){}
    return quitter0.apply(this,arguments);
  };
})();
/* les rappels du cœur : ma mort (ma place est définitive) et la fin (le survivant, et qui n'a pas encore été jugé) */
(function(){
  const e0=MULTI.sur.elimine,f0=MULTI.sur.fin;
  MULTI.sur.elimine=function(m){
    try{ if(MULTI.moi&&m&&m.id===MULTI.moi.id)PILOTE.juger(m.rang,(MULTI.course&&MULTI.course.ordre&&MULTI.course.ordre.length)||m.rang); }catch(e){ console.warn('PILOTE elimine',e); }
    if(typeof e0==='function')return e0(m);
  };
  MULTI.sur.fin=function(m){
    try{ const moi=MULTI.moi&&MULTI.moi.id,cl=(m&&m.classement)||[],c=cl.find(function(x){ return x.id===moi; }); if(c)PILOTE.juger(c.rang,cl.length); }catch(e){ console.warn('PILOTE fin',e); }
    if(typeof f0==='function')return f0(m);
  };
})();
/* ===== LA PLACE PERDUE COMPTE (13/12, session DEBUG MULTI 2 — « fermer l'appli ou couper le réseau 12 s évite PILOTE.juger ») =====
   Une course PUBLIQUE partie (son heure de départ passée) et pas encore jugée est « en suspens » : SAVE.d.piloteEnCours = {n : voitures, r : ma place
   estimée, t}. Elle est jugée comme une élimination, à la place que le serveur m'aurait donnée (le dernier des vivants : 1 + les autres encore en vie), quand :
     · le serveur est perdu en pleine course (MULTI.sur.perdu : 8 essais sans réponse, jeton refusé) — la partie continue en solo, mais la place compte ;
     · je quitte la salle sans être mort (MULTI.quitter en course) ;
     · l'appli a été fermée ou tuée en pleine course : au chargement suivant, la course en suspens est jugée à la place gardée (r, mise à jour à chaque
       élimination d'un autre), avec un mot à l'écran.
   Une salle privée ne compte pas (RUNX.prive) ; quitter pendant le chargement ou le décompte non plus (la course n'est pas partie). */
PILOTE.enCourse=function(){ const c=MULTI.course; return !!(c&&!c._jugee&&c.publique===true&&c.t0>0&&MULTI.heure()>=c.t0); };
PILOTE.nVoit=function(){ return (MULTI.course&&MULTI.course.ordre&&MULTI.course.ordre.length)||1; };
PILOTE.rangEstime=function(){ let v=1; for(const id in MULTI.autres){ if(MULTI.autres[id].vivant)v++; } return Math.max(1,Math.min(PILOTE.nVoit(),v)); };
PILOTE.suspens=function(){ try{ if(!MULTI.on||!MULTI.moi||!PILOTE.enCourse()||RUNX.prive)return; /* (13/12, DEBUG MULTI 3) le lien perdu pendant le décompte : plus de course à garder en suspens */ SAVE.d.piloteEnCours={n:PILOTE.nVoit(),r:PILOTE.rangEstime(),t:Date.now()}; PILOTE.courseEnCours(); SAVE.flush(); }catch(e){} };
/* (13/12, DEBUG MULTI 3) UNE COURSE PERDUE PAR LE RÉSEAU COMPTAIT COMME UNE VICTOIRE : « perdu » (8 essais sans réponse, jeton refusé, salle fermée) arrive APRÈS
   MULTI.arreter(), qui vide MULTI.autres : rangEstime() rendait 1, et PILOTE.juger(1,n) donnait les points, la prime et la série du 1er (reproductible en mode
   avion). La place est maintenant figée à l'entrée d'arreter, tant que les autres sont encore là. */
PILOTE._rangFige=0;
PILOTE.jugerPerdue=function(){ try{ if(PILOTE.enCourse()&&!RUNX.prive)PILOTE.juger(!MULTI.on&&PILOTE._rangFige>0?PILOTE._rangFige:PILOTE.rangEstime(),PILOTE.nVoit()); }catch(e){ console.warn('PILOTE perdue',e); } };
(function(){ const a0=MULTI.arreter; MULTI.arreter=function(){ try{ PILOTE._rangFige=MULTI.on?PILOTE.rangEstime():PILOTE._rangFige; }catch(e){} return a0.apply(this,arguments); }; })();
(function(){
  const f0=MULTI.sur.feu,e0=MULTI.sur.elimine,p0=MULTI.sur.perdu,q0=MULTI.quitter;
  MULTI.sur.feu=function(m){ if(m&&m.t0>0)setTimeout(PILOTE.suspens,Math.max(0,m.t0-MULTI.heure())+300); if(typeof f0==='function')return f0(m); };
  MULTI.sur.elimine=function(m){ if(typeof e0==='function')e0(m);
    try{ const o=SAVE.d.piloteEnCours; if(o&&m&&MULTI.moi&&m.id!==MULTI.moi.id){ o.r=PILOTE.rangEstime(); SAVE.mark(); } }catch(e){} };
  MULTI.sur.perdu=function(c){ PILOTE.jugerPerdue(); if(typeof p0==='function')return p0(c); };
  MULTI.quitter=function(){ if(MULTI.on&&!MULTI._mortDite)PILOTE.jugerPerdue(); return q0.apply(this,arguments); };
  /* au chargement : une course restée en suspens (l'appli fermée en pleine course) */
  setTimeout(function(){
    try{ const o=SAVE.d.piloteEnCours; if(!o||MULTI.on||typeof o!=='object')return; delete SAVE.d.piloteEnCours;
      const c9=MULTI.course; MULTI.course={publique:true};
      let r=null; try{ r=PILOTE.juger(Math.max(1,o.r|0||o.n|0),Math.max(1,o.n|0)); }finally{ MULTI.course=c9; }
      if(r&&r.d<0)try{ toast(MT('SURVIVANT : course quittée en route, '+r.d+' pts de pilote'),true); }catch(e){}
    }catch(e){ console.warn('PILOTE suspens',e); }
  },4000);
})();
window.dbgPilote=function(o){
  const P=PILOTE.etat();
  if(o&&typeof o==='object'){ if(o.ec)P.ec={t:Date.now()-60000,n:8,c:P.c|0}; if(o.dj===0)P.dj=null; /* (13/12/2026) banc : une course « en cours » à juger, des défis neufs */ if(o.c!=null)P.c=Math.max(0,Math.min(5,o.c|0)); if(o.p!=null)P.p=Math.max(0,o.p|0); if(o.b!=null)P.b=Math.max(0,o.b|0); if(o.s!=null)P.s=Math.max(0,o.s|0); if(o.sc!=null)P.sc=Math.max(0,o.sc|0); P.max=Math.max(P.max|0,P.c); SAVE.flush(); }
  if(o&&o.juger>0){ const R0=RUNX.prive,C0=MULTI.course; RUNX.prive=false; MULTI.course={classe:'',_banc:1}; try{ PILOTE.juger(o.juger|0,o.n||8); }finally{ RUNX.prive=R0; MULTI.course=C0; } } /* (13/12/2026) banc : dbgPilote({juger:2}) juge une 2e place sur 8 en partie publique */
  if(DEV&&o&&o.argent>0&&RUNX.multi&&started&&!gameOver)money=START_CASH+(+o.argent); /* banc : une course Survivant riche, pour voir le plafond */
  return {graine:P.g|0,serieDep:P.dp|0,seriePod:P.sp|0,jourPod:P.jp||'',meilleures:P.mp,enCours:P.ec||0,defis:(function(){ try{ return PILOTE.defisDuJour(); }catch(e){ return null; } })(),
    classe:PILOTE.nom(P.c),points:P.p,bouclier:P.b|0,serie:P.s|0,serieClasse:P.sc|0,serieRecord:P.smx|0,auBord:PILOTE.auBord(),zone:PILOTE.zone(),max:PILOTE.nom(P.max),courses:P.n|0,victoires:P.v|0,podiums:P.pod|0,prive:!!RUNX.prive,plafond:RUNX.plafond,dernier:PILOTE.dernier,vire:commitExploits._vire,brut:commitExploits._brut};
};
