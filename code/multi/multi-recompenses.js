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
  POINTS:[[30,22,16,10,6,3,0,-2],[28,20,14,8,2,-4,-8,-12],[26,18,12,5,-2,-8,-12,-16],[24,16,9,2,-5,-11,-16,-20],[22,14,6,-2,-9,-14,-19,-24],[20,11,3,-5,-12,-18,-24,-30]],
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
  const P=PILOTE.etat(),c0=P.c|0,p0=P.p|0,prime=PILOTE.prime(c0,rang,n),base=PILOTE.points(c0,rang,n);
  /* (13/12) LA SÉRIE : une victoire à SERIE_MIN voitures ou plus l'allonge, toute autre place la casse, une victoire à trop peu la laisse telle quelle */
  const compte=(n|0)>=PILOTE.SERIE_MIN,s0=P.s|0,sc0=P.sc|0;
  if(rang===1){ if(compte){ P.s=s0+1; P.sc=sc0+1; } } else { P.s=0; P.sc=0; }
  P.smx=Math.max(P.smx|0,P.s|0); /* la plus longue série jamais faite */
  const mult=(rang===1&&compte&&c0<5&&base>0)?PILOTE.mult(P.s):1,d=Math.round(base*mult);
  let c=c0,p=p0+d,saut=0,protege=false,surclasse=false; const b0=P.b|0;
  if(b0>0)P.b=b0-1; /* une course protégée de moins */
  if(p>=PILOTE.MONTEE&&c<5){ c++; p=PILOTE.ARRIVEE+(p-PILOTE.MONTEE); saut=1; P.b=PILOTE.BOUCLIER; }
  else if(c<5&&rang===1&&compte&&(P.sc|0)>=PILOTE.SURCLASSE){ c++; p=PILOTE.ARRIVEE_SURCL; saut=1; surclasse=true; P.b=PILOTE.BOUCLIER; } /* (13/12) TROP FORT POUR LA CLASSE : on monte sans attendre les 100 points */
  else if(p<0&&c>0&&p0<=0&&b0>0){ p=0; protege=true; } /* le bouclier a tenu : pas de descente */
  else if(p<0&&c>0&&p0<=0){ c--; p=PILOTE.CHUTE; saut=-1; }
  else if(p<0)p=0;
  if(c===5)p=Math.min(PILOTE.PLAFOND_S,p); else p=Math.min(PILOTE.MONTEE-1,p);
  if(c!==c0)P.sc=0; /* (13/12) classe neuve : le compte du surclassement repart (la série, elle, continue) */
  P.c=c; P.p=p; P.max=Math.max(P.max|0,c); P.n=(P.n|0)+1; if(rang===1)P.v=(P.v|0)+1; if(rang<=3)P.pod=(P.pod|0)+1;
  if(prime>0){ SAVE.d.bank=Math.min(1e30,bank()+prime); try{ gagneAjoute(prime); bankMaxMaj(); }catch(e){} }
  let neuves=[]; try{ neuves=carScan(); }catch(e){} /* une classe neuve peut ouvrir une voiture-trophée */
  PILOTE.dernier={rang:rang,n:n,prime:prime,d:d,base:base,mult:mult,serie:P.s|0,surclasse:surclasse,bord:PILOTE.auBord(),c0:c0,p0:p0,c:c,p:p,saut:saut,bouclier:P.b|0,protege:protege,zone0:c0<5&&p0>=PILOTE.ZONE,zone:PILOTE.zone(),neuves:neuves,prive:false,plafond:RUNX.plafond,t:Date.now()}; /* les pièces : l'écran de fin les lit après la fin de partie (commitExploits._vire), qui peut tomber après ce jugement */
  SAVE.flush();
  MULTI.appel('recompense',PILOTE.dernier);
  return PILOTE.dernier;
};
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
PILOTE.suspens=function(){ try{ if(!PILOTE.enCourse()||RUNX.prive)return; SAVE.d.piloteEnCours={n:PILOTE.nVoit(),r:PILOTE.rangEstime(),t:Date.now()}; SAVE.flush(); }catch(e){} };
PILOTE.jugerPerdue=function(){ try{ if(PILOTE.enCourse()&&!RUNX.prive)PILOTE.juger(PILOTE.rangEstime(),PILOTE.nVoit()); }catch(e){ console.warn('PILOTE perdue',e); } };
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
      if(r&&r.d<0)try{ toast('SURVIVANT : course quittée en route, '+r.d+' pts de pilote',true); }catch(e){}
    }catch(e){ console.warn('PILOTE suspens',e); }
  },4000);
})();
window.dbgPilote=function(o){
  const P=PILOTE.etat();
  if(o&&typeof o==='object'){ if(o.c!=null)P.c=Math.max(0,Math.min(5,o.c|0)); if(o.p!=null)P.p=Math.max(0,o.p|0); if(o.b!=null)P.b=Math.max(0,o.b|0); if(o.s!=null)P.s=Math.max(0,o.s|0); if(o.sc!=null)P.sc=Math.max(0,o.sc|0); P.max=Math.max(P.max|0,P.c); SAVE.flush(); }
  if(DEV&&o&&o.argent>0&&RUNX.multi&&started&&!gameOver)money=START_CASH+(+o.argent); /* banc : une course Survivant riche, pour voir le plafond */
  return {classe:PILOTE.nom(P.c),points:P.p,bouclier:P.b|0,serie:P.s|0,serieClasse:P.sc|0,serieRecord:P.smx|0,auBord:PILOTE.auBord(),zone:PILOTE.zone(),max:PILOTE.nom(P.max),courses:P.n|0,victoires:P.v|0,podiums:P.pod|0,prive:!!RUNX.prive,plafond:RUNX.plafond,dernier:PILOTE.dernier,vire:commitExploits._vire,brut:commitExploits._brut};
};
