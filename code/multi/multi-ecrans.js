/* ===== LE MULTIJOUEUR, LES ÉCRANS (2026-12-10, Sacha : « quand tu cliques sur le bouton jouer, il y a deux modes qui s'affichent. Le mode solo il est à gauche, le mode survivant il est à droite ») =====
   Le parcours complet, branché sur multi-coeur.js par ses rappels MULTI.sur.*.
   (2026-12-12, session UI / UX, maquette v2 : maquettes/survivant/ui-ux.html — Sacha : « après tu codes ») LE PARCOURS :
     JOUER → JOUER (SOLO à gauche · SURVIVANT à droite) → LE SURVIVANT : la carte du pilote (pseudo), la PARTIE CLASSÉE en grand, SALLE PRIVÉE en petit
       · PARTIE CLASSÉE (le mode de base) → « RECHERCHE D'UNE PARTIE » : la salle PUBLIQUE du serveur (MULTI.chercher, 12/12 : les pilotes de la classe
         arrivent un par un, humains ou bots, le départ est automatique) → « PARTIE TROUVÉE ! », la préparation de la course → LA COURSE
       · SALLE PRIVÉE (une feuille : CRÉER, ou le code d'un ami à 4 cases) → la salle (code, places, PRÊT, LANCER pour l'hôte : les places vides se
         remplissent de pilotes de la classe ; plus de « + BOT » visible)
     LA COURSE : une colonne à gauche (#muCourse) — le couperet, « n / 8 EN VIE », le classement en direct, les éliminations barrées
     → ÉLIMINÉ (#muVerdict, de belles lettres) → spectateur → LA FIN (classement, REJOUER : une nouvelle recherche en classée, l'hôte relance en salle).
   Aucun « BOT » nulle part (Sacha, 12/12 : « il faut que ça ait l'air d'être des vrais joueurs ») ; `?botsdits=1` rend l'étiquette.
   La page : page/ecrans-multi.html (#multi). Le style : css/multi.css (HUD, départ) et css/multi-ecrans.css (les écrans). `?multi=0` : comme si ce morceau n'existait pas.
   (2026-12-13, session MULTI ESTHÉTIQUE, Sacha : « le mode multi est largement en dessous du reste du jeu […] il faut que ça soit à la même hauteur ») les écrans
   suivent la grammaire de l'écran de mort v6 (des cartes, des touches, une grille) et montrent les VRAIES CAISSES : E.phHtml / E.phDemande, plus bas.
   LES TROIS CROCHETS dans le reste du jeu, une ligne chacun, tous sur un JOUER : interface/menu-logo.js (#playBtn, ordinateur),
   moteur/mobile-tactile.js (le JOUER du téléphone), interface/garage-cadrage.js (garJouer, le JOUER de l'atelier). Chacun demande
   `MULTI.choix(suite)` : vrai = l'écran du choix a pris la main, et SOLO rappellera `suite` (le départ d'origine, inchangé).
   Un joueur qui n'a pas fait l'auto-école ne voit pas le choix : son JOUER reste celui d'avant.
   Crochets de test : window.dbgMultiEcran('muRecherche'|…) ouvre un panneau ; `?classe=E..S` la classe du joueur (en attendant la session RÉCOMPENSES). */
MULTI.choix=null;
(function(){
  const R=document.getElementById('multi');
  if(!R||/[?&]multi=0/.test(location.search))return;
  const E=MULTI.E={ouvert:null,suite:null,solo:false,salle:null,sortis:[],mort:false,parti:false,total:0,vivants:0,minuterie:0,delai:0,filT:0,attente:false,
    classee:false,rech:null,lancerPlein:false,verdictA:0,hudCle:'',fil:null};
  const el=function(id){ return document.getElementById(id); };
  if(ALLEGE&&!/[?&]sans=[^&]*mulegere/.test(location.search))document.documentElement.classList.add('muLeger'); /* (2026-12-13, multi au téléphone) le HUD du Survivant léger à peindre : voir css/multi.css (html.muLeger) */
  const texte=function(n,s){ s=s==null?'':MT(String(s)); const f9=n.firstChild,c9=n.childNodes; if(c9&&c9.length<=1&&(!f9||f9.nodeType===3)&&n.textContent===s)return; n.textContent=s; }; /* (13/12, DEBUG MULTI 2) rien n'est réécrit si le texte n'a pas changé (le HUD repasse 4 fois par seconde) */
  const q=function(n){ const r=new RegExp('[?&]'+n+'=([^&]*)').exec(location.search); return r?decodeURIComponent(r[1]):null; };
  E.botsDits=/[?&]botsdits=1\b/.test(location.search);
  /* (2026-12-12 nuit, Sacha : « enlève les salons privés ») plus de SALLE PRIVÉE pour le joueur. Le code reste ; `?prive=1` en DEV rend le bouton (les tests passent par CRÉER → LANCER). */
  E.priveVu=!!DEV&&q('prive')==='1';
  const PANNEAUX=['muChoix','muEntree','muRecherche','muSalle','muCharge','muFin','muPerdu','muAband','muSpect'];
  /* les causes de mort du jeu (mortCause) et celles du serveur ; une cause inconnue s'affiche telle quelle */
  const CAUSES={chute:'chute',air:'chute',vide:'dans le vide',sol:'au sol',paroi:'paroi',facade:'façade',tour:'tour',pic:'pic',glace:'glace',police:'police',arret:'à l\'arrêt',
    /* les morts propres aux cartes (les mêmes clés que la table de l'écran de fin du jeu, moteur/mobile-tactile.js) : un bot enregistré peut mourir de toutes */
    eau:'à l\'eau',lave:'lave',roche:'roche',satellite:'satellite',canyon:'canyon',sable:'sable',oasis:'oasis',obelisque:'obélisque',pyramide:'pyramide',riviere:'rivière',seine:'Seine',arbre:'arbre',poudreuse:'poudreuse',sousbois:'sous-bois',
    couperet:'explosé',deconnexion:'déconnecté',inactif:'inactif',abandon:'abandon',test:'test'};
  /* (2026-12-13, MULTI ESTHÉTIQUE, VU au banc : « EXPLOS£ » au classement) la police n'a pas de capitales accentuées : une cause écrite en capitales passe par sansAcc */
  const CAUSE_MAJ=function(c){ let t=String(CAUSES[c]||c||''); try{ t=sansAcc(t); }catch(e){} return t.toUpperCase(); };
  const ERREURS={salle_inconnue:'Cette salle n\'existe pas.',salle_pleine:'Cette salle est pleine.',en_course:'La course est déjà partie : attends la suivante.',
    version:EN_APP?'Ta version du jeu est trop ancienne : mets l\'app à jour.':'Ta version du jeu est trop ancienne : recharge la page.', /* (26/12/2026, bugs iOS) dans l'app, il n'y a pas de page à recharger */
    pas_assez:'Il faut au moins 2 voitures.',
    refuse:'Seul l\'hôte peut faire ça.',serveur_plein:'Le serveur est plein. Réessaie dans un instant.',ecole:'Termine l\'auto-école avant de jouer en ligne.',deja_en_salle:'Tu es déjà dans une salle.'};

  /* ----- LES CLASSES (les couleurs de la maquette RÉCOMPENSES ; le couperet = la table du serveur, serveur-multi/serveur.cjs R.classes, en secondes) ----- */
  /* (2026-12-12 nuit) les teintes sont celles des BLASONS (multi-classes.js : bronze, argent, or, diamant, obsidienne, flamme) */
  const COUL_CLASSE={E:'#d08a4e',D:'#c9d3e6',C:'#ffd75e',B:'#7fe3ff',A:'#a45cff',S:'#ff7a2e'},ORD_CLASSE=['E','D','C','B','A','S'];
  const COUPERET={E:[60,30],D:[60,35],C:[60,40],B:[90,45],A:[90,47],S:[100,50]}; /* (13/12/2026, pistes SURVIVANT 11/B7) A et S recalées sur ce que les traces des bots couvrent : la même table que REGLAGES.classes du serveur */
  /* le blason d'une classe (multi-classes.js, chargé après ce morceau : lu à l'appel) */
  const blason=function(c,t){ try{ return MULTI.blason(c,t); }catch(e){ return ''; } };
  /* la classe du joueur : `?classe=` (les essais), sinon celle du pilote (multi-recompenses.js : PILOTE). (12/12 nuit, Sacha : « on doit pas pouvoir choisir sa classe,
     ça doit être un rang qu'on gagne ») plus de choix provisoire : la classe se gagne en course, rien d'autre ne la change */
  E.classeVraie=function(){ try{ const p=PILOTE.nom(PILOTE.etat().c); if(COUL_CLASSE[p])return p; }catch(e){} return 'E'; };
  E.classe=function(){
    const c=DEV?q('classe'):null; if(c&&COUL_CLASSE[c])return c; /* (13/12, Sacha : « tu dois pas pouvoir choisir ta classe ») `?classe=` : les bancs seulement (DEV), jamais chez un joueur */
    return E.classeVraie();
  };
  /* la classe d'un pilote de la salle : la sienne si le serveur la donne, sinon celle de la salle */
  E.classeDe=function(id){
    if(MULTI.moi&&id===MULTI.moi.id)return E.classe(); /* moi : ma classe, même dans un match de montée (la salle est alors de la classe du dessus) */
    const m=E.salle,j=m&&m.joueurs&&m.joueurs.find(function(x){ return x.id===id; });
    return (j&&COUL_CLASSE[j.classe])?j.classe:(m&&COUL_CLASSE[m.classe])?m.classe:E.classe();
  };
  const mmss=function(s){ s=Math.max(0,Math.ceil(s)); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); };
  /* TOUT ce qui dépend de la classe sur l'écran d'entrée, redessiné d'un coup : le blason du pilote, « CLASSE x », ses points, la progression, le couperet */
  /* (12/12, Sacha) LA PLAQUE DU PILOTE : le pseudo tel qu'il sera peint sur la caisse (plqNet : 9 signes, ce que la police sait dessiner), sur la plaque de son pays */
  E.plaqueTxt=function(){ let p=''; try{ p=plqNet(el('muPseudo').value); }catch(e){} return p||MT('JOUEUR'); };
  E.plaque=function(){ try{ plqApercu(el('muPlq'),plqModOk(plqEtat().m),E.plaqueTxt()); }catch(e){} };
  E.poseClasse=function(){
    E.plaque(); try{ apresPolice(E.plaque); }catch(e){}
    const c=E.classe(),cp=COUPERET[c],k=ORD_CLASSE.indexOf(c);
    el('muEntree').style.setProperty('--cl',COUL_CLASSE[c]);
    el('muPilB').innerHTML=blason(c,4);
    R.querySelectorAll('[data-classe-txt]').forEach(function(n){ n.textContent='CLASSE '+c; });
    texte(el('muPts'),'');
    E.jaugeFixe(); E.stats(); E.defis();
    /* (13/12/2026, B8) une course publique quittée en pleine course (appli fermée) a été jugée au lancement : on le dit une fois */
    /* (13/12, DEBUG MULTI 3) le mot est dit à l'ouverture de l'entrée (ACTIONS.muSurv, E.absentDit) : ici, il était consommé dans un champ caché puis effacé */
    el('muPriveOuvre').hidden=!E.priveVu; E.enLignePose();
    el('muProg').innerHTML=ORD_CLASSE.map(function(x,i){
      return '<button type="button" class="muCran'+(i===k?' muSel':i<k?' muPasse':' muEteint')+'" data-cl="'+x+'" aria-label="Classe '+x+' : ses gains et sa durée" aria-pressed="false">'+blason(x,i===k?3:2)+'</button>';
    }).join('');
    E.voirClasse(c);
  };
  /* (13/12/2026, pistes SURVIVANT 61 : « les compteurs sont enregistrés mais jamais affichés ») courses, victoires, podiums, meilleure place dans ma classe */
  E.stats=function(){
    const S=el('muStats'); if(!S)return; let P=null; try{ P=PILOTE.etat(); }catch(e){}
    if(!P||!(P.n>0)){ S.innerHTML=''; return; }
    S.innerHTML='<span><b>'+(P.n|0)+'</b> COURSE'+((P.n|0)>1?'S':'')+'</span><span><b>'+(P.v|0)+'</b> VICTOIRE'+((P.v|0)>1?'S':'')+'</span><span><b>'+(P.pod|0)+'</b> PODIUM'+((P.pod|0)>1?'S':'')+'</span>'; /* (2026-12-13, session JOUABILITÉ, Sacha : « tu enlèves des informations ») la « meilleure place de la classe » est partie : trois compteurs sur une ligne */
  };
  /* (13/12/2026, pistes SURVIVANT 65) LES DÉFIS DU JOUR (PILOTE.defisDuJour, multi-recompenses.js) : trois pastilles, la coche quand c'est fait, le prix une fois */
  E.defis=function(){
    const B=el('muDefis'); if(!B)return; let D=null,prix=0; try{ D=PILOTE.defisDuJour(); prix=PILOTE.defiPrix(); }catch(e){}
    const M=el('muDefMini'); if(M)M.hidden=!D;
    if(!D){ B.innerHTML=''; return; }
    if(M){ const f=D.l.filter(function(d){ return d.ok; }).length;
      M.innerHTML='<small>DEFIS</small><span class="muPips">'+D.l.map(function(d){ return '<i'+(d.ok?' class="muOk"':'')+'></i>'; }).join('')+'</span>';
      M.classList.toggle('muTout',f>0&&f===D.l.length); M.setAttribute('aria-label','Défis du jour : '+f+' sur '+D.l.length); }
    B.innerHTML='<small>DEFIS DU JOUR · '+euros(prix)+' CHACUN</small>'+D.l.map(function(d){ const t=(PILOTE.DEFIS[d.k]||{}).t||d.k;
      return '<span class="muDefi'+(d.ok?' muFait':'')+'">'+(d.ok?pix('coche','#5ee37a',2):'<i>'+(d.v|0)+'/'+(d.n|0)+'</i>')+esc(t)+'</span>'; }).join('');
  };
  /* ===== LA VOITURE DE CHAQUE CLASSE (2026-12-13, Sacha : « il faut qu'on ait un aperçu des voitures déblocables à chaque changement de classe ») =====
     Chaque classe ouvre une japonaise (voitures/cars.js : la fiche porte `classe:'E'…'S'`, deblocage.js k:'classe'). Sa photo (carPhoto, le studio du garage)
     dans la fiche de la classe touchée, et en grand sous le blason à la montée (#muMonte). Hors course seulement : carPhoto ne photographie pas pendant une partie. */
  E.voitureDe=function(c){ try{ for(let i=0;i<CARS.length;i++)if(CARS[i]&&CARS[i].classe===c&&!CARS[i].retire)return i; }catch(e){} return -1; };
  /* le nom d'une caisse, en capitales sans accent (la police n'en a pas) */
  E.nomV=function(i){ const c=CARS[i]||CARS[0]||{}; let n=c.name||''; try{ n=TR(n); }catch(e){} try{ n=sansAcc(n); }catch(e){} return String(n).toUpperCase(); };
  /* la couleur d'une caisse (sa silhouette de repli), éclaircie si trop sombre */
  E.couleurCar=function(i){ try{ const f=CARS[i]; if(f&&f.color!=null)return E.clair(f.color>>>0); }catch(e){} return '#8f84c8'; };
  /* (13/12) la voiture que la classe ouvre, en grand sous le blason de la montée (#muMonte) */
  E.voitureHtml=function(c,cls,mot){
    const i=E.voitureDe(c); if(i<0)return '';
    let a=false; try{ a=carOwned(i); }catch(e){}
    return '<span class="'+cls+'">'+E.phHtml(i,E.couleurCar(i))+'<b>'+E.nomV(i)+'</b><i>'+(mot||(a?'DEBLOQUEE':'A GAGNER EN CLASSE '+c))+'</i></span>';
  };
  /* la photo d'une japonaise de classe, demandée même hors des écrans d'avant (la montée se joue sur l'écran de fin, la course finie) */
  E.voiturePhoto=function(boite,c){ const i=E.voitureDe(c); if(i>=0)E.phDemande(i,true); };
  /* (12/12 nuit, Sacha) TOUCHER UNE LETTRE = LIRE SA FICHE, jamais la choisir : la classe vue est cerclée, la sienne garde le repère dessous.
     (13/12, Sacha : « tu dois pas pouvoir choisir ta classe au début, tu dois juste pouvoir regarder les récompenses ») le titre le dit : VOIR LES RÉCOMPENSES */
  E.voirClasse=function(c){
    if(!COUL_CLASSE[c])return;
    const k=ORD_CLASSE.indexOf(c),cp=COUPERET[c];
    R.querySelectorAll('#muProg .muCran').forEach(function(b){ const v=b.dataset.cl===c; b.classList.toggle('muVue',v); b.setAttribute('aria-pressed',String(v)); });
    { const K=R.querySelector('#muEntree .muClasses'); if(K)K.style.setProperty('--vu',COUL_CLASSE[c]); }
    /* (12/12, Sacha : « quand on clique sur les classes avec les lettres, on doit voir combien on gagne pour chaque premier prix et la durée des courses »)
       LA FICHE DE LA CLASSE touchée : la prime du 1er (PILOTE.PRIME) et la durée la plus longue d'une course à 8 (premier + 6 × pas : 7 explosions au plus) */
    try{ const pr=PILOTE.PRIME[k][0],ds=cp[0]+6*cp[1],mn=Math.floor(ds/60),sc=ds%60;
      /* (2026-12-13, MULTI ESTHÉTIQUE) LA RÉCOMPENSE : la photo de la japonaise que la classe ouvre (dans un halo de sa couleur), son nom, débloquée ou à gagner,
         le 1er prix en or, la durée la plus longue ; plus de « 1ER PRIX x » collé au nom de la voiture (ils se chevauchaient couché) */
      const vi=E.voitureDe(c); let a=false; try{ a=vi>=0&&carOwned(vi); }catch(e){}
      el('muFiche').innerHTML=(vi>=0?'<span class="muRecPh">'+E.phHtml(vi,E.couleurCar(vi))+'</span>':'')+'<span class="muRecTx">'+
        (vi>=0?'<span class="muRecN">'+E.nomV(vi)+'</span><span class="muRecE'+(a?' muOk':'')+'">'+(a?'DEJA DANS TON GARAGE':'A GAGNER EN CLASSE '+c)+'</span>':'<span class="muRecN">CLASSE '+c+'</span>')+
        '<span class="muRecP"><span class="muFi"><small>1ER PRIX</small><b class="muFiOr">€ '+String(pr).replace(/\B(?=(\d{3})+$)/g,' ')+'</b></span>'+
        '<span class="muFi"><small>COURSE</small><b>'+mn+' MIN'+(sc?' '+sc:'')+'</b><i>MAX</i></span></span></span>';
      if(vi>=0)E.phDemande(vi);
    }catch(e){ el('muFiche').innerHTML=''; }
    /* (13/12/2026, pistes SURVIVANT 62) en zone de montée, ma classe annonce le MATCH DE MONTÉE avant JOUER ; (21) la table des points par place de la classe vue */
    let zn=false; try{ zn=c===E.classeVraie()&&PILOTE.zone(); }catch(e){}
    const up=ORD_CLASSE[Math.min(5,k+1)];
    /* (2026-12-13, session JOUABILITÉ) la table des huit valeurs (« +28 +20 +14 +8 +2 −4 −8 −12 ») ne se lisait pas : une phrase — jusqu'à quelle place on GAGNE des points */
    let pts=''; try{ const T9=PILOTE.POINTS[k],np=T9.filter(function(v){ return v>0; }).length; pts=np>0?'TOP '+np+' : TU GAGNES DES POINTS':''; }catch(e){}
    el('muCoupInfo').innerHTML=(zn?'<span class="muMonteI">MATCH DE MONTEE : CLASSE '+up+' · SA PRIME SI TU FINIS SUR LE PODIUM</span>':'8 PILOTES · TOUTES LES <em>'+mmss(cp[1])+'</em> LE DERNIER EXPLOSE · SURVIS')+
      (pts?'<span class="muPtsT">'+pts+'</span>':'');
  };

  /* ===== LA JAUGE DE CLASSE (2026-12-12 nuit, Sacha : « à chaque partie, il faut qu'il y ait la jauge qui avance ou qui recule de manière stylée, avec du vert ou du
     rouge en fonction de si tu as gagné ou perdu, avec une sorte de curseur qui te montre jusqu'où tu es pour arriver à la classe suivante ») =====
     Entre le blason de ta classe (à gauche) et celui de la suivante (à droite) : un rail en pixels, rempli à la teinte de la classe, un curseur, la ZONE DE MONTÉE
     teintée à partir de PILOTE.ZONE. Toujours le VRAI pilote (PILOTE.etat(), multi-recompenses.js), jamais la classe d'essai.
       · E.jaugeFixe() : celle de l'écran d'entrée (#muJgE), avec le bouclier (courses protégées) et « ZONE DE MONTEE » ;
       · E.jaugeFin()  : celle du classement (#muJgFin), jouée UNE fois par course d'après PILOTE.dernier — de p0 à p en ~1,2 s, le gain en VERT (« +22 »), la perte
         en ROUGE (« −8 ») ; une montée remplit le rail, flash, le blason neuf arrive en grand (#muMonte), puis le rail repart dans la classe neuve ; une descente
         le vide et rend le blason du dessous, sobrement ; « BOUCLIER » quand il a évité la descente ; la prime en or. En S : les points seuls.
     window.dbgJauge({c0:0,p0:60,c:0,p:82,d:22,saut:0,prime:20000}) la joue sans courir. */
  const P_MONTEE=function(){ try{ return PILOTE.MONTEE||100; }catch(e){ return 100; } },P_ZONE=function(){ try{ return PILOTE.ZONE||75; }catch(e){ return 75; } };
  const euros=function(n){ return '€ '+String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,' '); }; /* (25/12/2026) le symbole DEVANT, comme partout ailleurs dans le jeu (« € 1 500 ») ; l'anglais (€1,500) se fait dans multi-langue.js, qui lit CETTE forme */
  E.jaugePose=function(H,o){
    if(!H.firstChild)H.innerHTML='<span class="muJgG"></span><div class="muJgM"><div class="muJgH"><b class="muJgP"></b><span class="muJgD"></span></div>'+
      '<div class="muJgR"><i class="muJgF"></i><i class="muJgV"></i><i class="muJgZ"></i><i class="muJgC"></i></div><span class="muJgI"></span></div><span class="muJgDr"></span>';
    const s=function(k){ return H.querySelector('.'+k); },M=P_MONTEE(),c=Math.max(0,Math.min(5,o.c|0)),S=c>=5,cl=ORD_CLASSE[c];
    H.classList.toggle('muJgS',S); H.style.setProperty('--cl',COUL_CLASSE[cl]); H.style.setProperty('--zn',(P_ZONE()/M*100)+'%');
    if(H.dataset.c!==cl){ H.dataset.c=cl; s('muJgG').innerHTML=blason(cl,2); s('muJgDr').innerHTML=S?'':blason(ORD_CLASSE[c+1],2); }
    const pc=function(v){ return Math.max(0,Math.min(100,v/M*100)); },v=o.p,v0=o.p0==null?v:o.p0,a=Math.min(v,v0),b=Math.max(v,v0);
    s('muJgF').style.width=pc(a)+'%';
    const V=s('muJgV'); V.style.left=pc(a)+'%'; V.style.width=(pc(b)-pc(a))+'%'; V.className='muJgV'+(v>v0?' muPlus':v<v0?' muMoins':'');
    s('muJgC').style.left=pc(v)+'%';
    texte(s('muJgP'),S?Math.round(v)+' PTS':Math.round(v)+' / '+M);
    const D=s('muJgD'); let d=Math.round(o.d||0); if(d<0&&v<=0&&v0<=0)d=0; /* (25/12/2026) déjà à 0 point : rien n'est perdu, « −2 » était faux */ texte(D,d?((d>0?'+':'−')+Math.abs(d)):''); D.className='muJgD'+(d>0?' muPlus':d<0?' muMoins':'');
    const I=s('muJgI'); if(I._h!==(o.info||'')){ I._h=o.info||''; I.innerHTML=I._h; }
  };
  const bouclierHtml=function(n,t){ return '<span class="muJgB">'+pix('bouclier','#7fe3ff',2)+(t||('× '+n))+'</span>'; };
  /* (13/12, Sacha : « trop bon pour sa ligue ») LA SÉRIE (multi-recompenses.js : PILOTE.SERIE, PILOTE.SURCLASSE) : « SERIE 3 · POINTS ×2 » en flamme,
     et « 1 VICTOIRE = MONTEE DIRECTE » quand le pilote est au bord du surclassement */
  const xf=function(m){ return '×'+String(m).replace('.',','); };
  const serieHtml=function(n,m){ return n>=2?'<span class="muJgSe">SERIE '+n+(m>1?' · POINTS '+xf(m):'')+'</span>':''; };
  const bordHtml=function(){ return '<span class="muJgSe">1 VICTOIRE = MONTEE DIRECTE</span>'; };
  E.jaugeFixe=function(){
    const H=el('muJgE'); let P={c:0,p:0,b:0},zone=false;
    let se='';
    try{ const e=PILOTE.etat(); P={c:e.c|0,p:Math.max(0,e.p|0),b:e.b|0}; zone=PILOTE.zone();
      if(P.c<5){ const s=e.s|0; se=(s>=1?'<span class="muJgSe">SERIE '+s+' · PROCHAINE VICTOIRE '+xf(PILOTE.mult(s+1))+'</span>':'')+(PILOTE.auBord()?bordHtml():''); } }catch(e){}
    /* (13/12/2026, pistes SURVIVANT 57) ce qu'il manque pour la ZONE DE MONTÉE, et le danger de descente à 0 point (au-dessus de E, sans bouclier) */
    const manque=P.c<5&&!zone?Math.max(0,P_ZONE()-P.p):0,danger=P.c>0&&P.p<=0&&!(P.b>0);
    E.jaugePose(H,{c:P.c,p:P.p,info:(P.b>0?bouclierHtml(P.b):'')+(zone?'<span class="muJgZt">ZONE DE MONTEE</span>':'')+se+(danger?'<span class="muJgRg">DANGER : DESCENTE</span>':manque?'<span class="muJgEn">ENCORE '+manque+' PTS → ZONE DE MONTEE</span>':'')});
  };
  /* (2026-12-13 nuit) deja : les gains du podium (multi-podium-gains.js) ont déjà compté ces points et fêté la montée — la jauge est posée à sa valeur, sans bruit */
  E.jaugeJoue=function(H,d,deja){
    const M=P_MONTEE(),calme=deja===true||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)||document.documentElement.getAttribute('data-reduced-motion')==='1';
    const fin=(d.prime>0?'<span class="muJgOr">+'+euros(d.prime)+'</span>':'')+serieHtml(d.serie|0,d.mult||1)+
      (d.saut===1?'<span class="muJgZt">'+(d.surclasse?'SURCLASSE ! ':'')+'CLASSE '+ORD_CLASSE[d.c]+' !</span>'+(d.bouclier>0?bouclierHtml(d.bouclier):''):d.saut===-1?'<span class="muJgRg">RETOUR EN CLASSE '+ORD_CLASSE[d.c]+'</span>':
       d.protege?bouclierHtml(0,'BOUCLIER : DESCENTE EVITEE'):((d.bouclier>0?bouclierHtml(d.bouclier):'')+(d.zone||(d.c<5&&d.p>=P_ZONE())?'<span class="muJgZt">ZONE DE MONTEE</span>':
       /* (13/12/2026, pistes SURVIVANT 57) après la course aussi : ce qu'il manque pour la zone, ou le danger de descente */
       (d.c>0&&d.p<=0&&!(d.bouclier>0))?'<span class="muJgRg">DANGER : DESCENTE</span>':(d.c<5?'<span class="muJgEn">ENCORE '+Math.max(0,P_ZONE()-d.p)+' PTS → ZONE DE MONTEE</span>':''))+(d.bord?bordHtml():'')));
    /* les étapes : {c : la classe du rail, de, a : les points, ms, d : le chiffre à côté, avant : ce qui se passe en y entrant} */
    const et=d.saut===1?[{c:d.c0,de:d.p0,a:M,ms:800,d:d.d},{c:d.c,de:0,a:d.p,ms:700,d:d.d,avant:function(){ E.monteeAnnonce(H,d.c,d.surclasse); },attente:1500}]:
      d.saut===-1?[{c:d.c0,de:d.p0,a:0,ms:900,d:d.d},{c:d.c,de:d.p,a:d.p,ms:0,d:0,attente:500}]:[{c:d.c0,de:d.p0,a:d.p,ms:1200,d:d.d}];
    clearInterval(E.jgA); clearTimeout(E.jgB);
    const derniere=function(){ const x=et[et.length-1]; E.jaugePose(H,{c:x.c,p:x.a,p0:d.saut?x.a:d.p0,d:d.d,info:fin}); };
    if(calme){ derniere(); return; }
    E.jaugePose(H,{c:et[0].c,p:et[0].de,info:''});
    const joue=function(k){
      const x=et[k]; if(!x){ derniere(); return; }
      if(x.avant)x.avant();
      E.jgB=setTimeout(function(){
        const t0=Date.now();
        E.jgA=setInterval(function(){
          const u=x.ms?Math.min(1,(Date.now()-t0)/x.ms):1,v=x.de+(x.a-x.de)*(1-(1-u)*(1-u));
          E.jaugePose(H,{c:x.c,p:v,p0:x.de,d:x.d*(et.length>1?1:u),info:''});
          if(u>=1){ clearInterval(E.jgA); joue(k+1); }
        },40);
      },x.attente||0);
    };
    E.jgB=setTimeout(function(){ joue(0); },600);
  };
  /* la montée : flash sur la jauge, le blason de la classe neuve en grand au milieu de l'écran */
  E.monteeAnnonce=function(H,c,surcl){
    const cl=ORD_CLASSE[c],Mo=el('muMonte');
    H.classList.remove('muFlash'); void H.offsetWidth; H.classList.add('muFlash');
    Mo.style.setProperty('--cl',COUL_CLASSE[cl]); el('muMonteB').innerHTML=blason(cl,6); texte(el('muMonteT'),(surcl?'TROP FORT ! ':'')+'CLASSE '+cl+' !'); /* (13/12) le SURCLASSEMENT : montée avant les 100 points */
    /* (13/12, Sacha) la voiture que cette classe ouvre, sous le blason */
    const V=el('muMonteV'); if(V){ V.innerHTML=E.voitureHtml(cl,'muMoV','NOUVELLE VOITURE A DEBLOQUER !'); E.voiturePhoto(V,cl); }
    Mo.classList.remove('on'); void Mo.offsetWidth; Mo.classList.add('on');
    clearTimeout(E.jgM); E.jgM=setTimeout(function(){ Mo.classList.remove('on'); },V&&V.innerHTML?3200:1900);
  };
  E.jaugeFin=function(){
    const H=el('muJgFin'); let d=null; try{ d=PILOTE.dernier; }catch(e){}
    if(!d||d.prive||!E.jgT0||d.t<E.jgT0){ H.hidden=true; return; } /* pas de jugement pour CETTE course (salle privée : ni prime ni points) */
    H.hidden=false;
    if(E.jgVu===d.t)return; /* déjà jouée (ou en train) : le classement se redessine sans la relancer */
    E.jgVu=d.t; let vu=false; try{ vu=!!(MULTI.PODIUM&&MULTI.PODIUM.gainsVus===d.t); }catch(e){}
    E.jaugeJoue(H,d,vu);
  };
  window.dbgJauge=function(d){
    d=Object.assign({rang:1,n:8,prime:0,d:0,c0:0,p0:0,c:0,p:0,saut:0,bouclier:0,protege:false,zone:false,serie:0,mult:1,surclasse:false,bord:false},d||{});
    const H=el('muJgFin'); H.hidden=false; if(E.ouvert!=='muFin')E.montre('muFin'); E.jaugeJoue(H,d); return d;
  };

  /* ----- LES PILOTES : une couleur chacun (moi en rose), dans l'ordre d'arrivée de la salle ----- */
  /* (13/12/2026, pistes SURVIVANT 6 / B5 : « la colonne et les étiquettes ne correspondent pas ») LA COULEUR D'UN PILOTE = CELLE DE SA VOITURE, comme son étiquette
     et son point au-dessus de la caisse (multi-depart.js : userData.couleur). Une caisse trop sombre pour la colonne est éclaircie. La palette d'arrivée ne sert plus
     que de secours (un pilote dont on ne connaît pas encore la voiture). */
  const COULEURS=['#00eaff','#ffd75e','#5ee37a','#ff8d2e','#b58cff','#ff4a64','#4a68f0','#f4f0ff'];
  E.clair=function(c){
    const r=(c>>16)&255,g=(c>>8)&255,b=c&255,l=(.2126*r+.7152*g+.0722*b)/255;
    const k=l<.42?(.42-l)/.58+.25:0,f=function(x){ return Math.round(x+(255-x)*Math.min(.8,k)); };
    return '#'+((f(r)<<16)|(f(g)<<8)|f(b)).toString(16).padStart(6,'0');
  };
  E.couleurVoiture=function(id){
    try{ const A=MULTI.autres[id]; if(!A)return null;
      if(A.maille&&A.maille.userData&&A.maille.userData.couleur!=null)return E.clair(A.maille.userData.couleur>>>0);
      if(A.bot&&MULTI.D&&MULTI.D.couleur)return E.clair(MULTI.D.couleur(id)>>>0); /* (13/12) la couleur de sa peinture (son habit) */
      const v=A.bot&&MULTI.D&&MULTI.D.voitureBot?MULTI.D.voitureBot(id):A.voiture,f=CARS[v]; if(f&&f.color!=null)return E.clair(f.color>>>0);
    }catch(e){} return null;
  };
  E.couleur=function(id){
    const moi=MULTI.moi&&MULTI.moi.id; if(id===moi)return '#ff3ec8';
    const cv=E.couleurVoiture(id); if(cv)return cv;
    const m=E.salle; let k=0;
    if(m)for(const j of m.joueurs){ if(j.id===moi)continue; if(j.id===id)return COULEURS[k%COULEURS.length]; k++; }
    return '#ffffff';
  };
  const esc=function(s){ return String(s).replace(/[&<>"']/g,function(c){ return '&#'+c.charCodeAt(0)+';'; }); };
  const ecp=function(t,c){ return '<span class="muEcp" style="--tc:'+c+'">'+esc(t)+'</span>'; };

  /* ----- LES ICÔNES PIXEL et les petits dessins (les mêmes que la maquette) ----- */
  const ICO={bombe:['...11','..1..','.111.','11111','11111','.111.'],G:['..1','.11','111','.11','..1'],D:['1..','11.','111','11.','1..'],
    PartageI:['..1..','.111.','1.1.1','..1..','1...1','11111'],Dos:['..1..','.1...','11111','.1...','..1..'],Cle:['.11.','1..1','.11.','..1.','..11','..1.','..11'],
    couronne:['1.1.1','11111','11111'],coche:['....1','...11','1.11.','111..','.1...'],bouclier:['11111','11111','11111','.111.','..1..'],
    haut:['..1..','.111.','11111'],bas:['11111','.111.','..1..'],coupe:['1...1','.1.1.','..1..','.1.1.','1...1']};
  ICO.Bombe=ICO.bombe;
  const pix=function(nom,c,t){
    const g=ICO[nom],h=g.length,w=g[0].length; t=t||3; let r='';
    g.forEach(function(l,y){ for(let x=0;x<w;x++)if(l[x]==='1')r+='<rect x="'+x+'" y="'+y+'" width="1.02" height="1.02"/>'; });
    return '<svg width="'+w*t+'" height="'+h*t+'" viewBox="0 0 '+w+' '+h+'" fill="'+(c||'currentColor')+'" shape-rendering="crispEdges" aria-hidden="true">'+r+'</svg>';
  };
  const profil=function(c){
    return '<svg viewBox="0 0 64 24" shape-rendering="crispEdges" aria-hidden="true"><rect x="4" y="10" width="56" height="8" fill="'+c+'"/><rect x="16" y="4" width="26" height="7" fill="'+c+'"/>'+
      '<rect x="20" y="6" width="9" height="5" fill="#141d3a"/><rect x="31" y="6" width="9" height="5" fill="#141d3a"/><rect x="4" y="10" width="56" height="2" fill="#fff" opacity=".35"/>'+
      '<rect x="56" y="12" width="4" height="3" fill="#ffd75e"/><rect x="4" y="12" width="3" height="3" fill="#ff4a64"/>'+
      '<rect x="10" y="16" width="10" height="8" fill="#07050f"/><rect x="44" y="16" width="10" height="8" fill="#07050f"/></svg>';
  };
  const dos=function(x,y,s,c){
    const w=120*s,h=56*s,X=x-w/2,Y=y-h,r=function(a,b,cc,d,f,o){ return '<rect x="'+a+'" y="'+b+'" width="'+cc+'" height="'+d+'" fill="'+f+'"'+(o?' opacity="'+o+'"':'')+'/>'; };
    return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+w*.6+'" ry="'+h*.14+'" fill="#000" opacity=".35"/>'+
      r(X+w*.04,Y+h*.62,w*.2,h*.38,'#07050f')+r(X+w*.76,Y+h*.62,w*.2,h*.38,'#07050f')+r(X,Y+h*.34,w,h*.44,c)+r(X+w*.18,Y,w*.64,h*.38,c)+
      r(X+w*.24,Y+h*.07,w*.52,h*.25,'#141d3a')+r(X+w*.05,Y+h*.46,w*.2,h*.1,'#ff4a64')+r(X+w*.75,Y+h*.46,w*.2,h*.1,'#ff4a64')+r(X,Y+h*.34,w,h*.05,'#fff','.35');
  };
  const routeSvg=function(bord,cars){
    return '<svg viewBox="0 0 120 120" aria-hidden="true"><polygon points="56,20 64,20 110,120 10,120" fill="#22305c"/><line x1="60" y1="20" x2="60" y2="120" stroke="#ffd75e" stroke-width="2" stroke-dasharray="6 6"/>'+
      '<polyline points="56,20 10,120" stroke="'+bord+'" stroke-width="2" fill="none"/><polyline points="64,20 110,120" stroke="'+bord+'" stroke-width="2" fill="none"/>'+cars+'</svg>';
  };
  (function(){
    let cars=''; [[-.5,.12,'#00eaff'],[.45,.25,'#ffd75e'],[-.4,.45,'#5ee37a'],[.35,.66,'#ff8d2e'],[0,.88,'#ff3ec8']].forEach(function(a){ const y=24+94*a[1],d=4+46*a[1]; cars+=dos(60+a[0]*d,y,.06+.36*a[1],a[2]); });
    R.querySelectorAll('i.muIco').forEach(function(n){
      const k=['Bombe','G','D','PartageI','Dos','Cle'].find(function(x){ return n.classList.contains('mu'+x); });
      if(k)n.innerHTML=pix(k,k==='Bombe'?'#ffd75e':'#fff',k==='Bombe'?3:(k==='Cle'||k==='PartageI')?2:3);
    });
  })();

  /* ===== LES VRAIES CAISSES (2026-12-13, session MULTI ESTHÉTIQUE : « faut que ça soit à la hauteur du reste du jeu ») =====
     Partout où le multi dessinait une silhouette, la PHOTO DU GARAGE (carPhoto, interface/photos-films.js : la caisse au studio, gardée dans PHOTO.cache et la
     base de l'appareil). E.phHtml(i, couleur) : la photo si elle est déjà prise, sinon la silhouette pixel à la couleur de la caisse ; E.phDemande(i) la fait
     prendre — UNE à la fois, 60 ms entre deux (une photo coûte 100 à 140 ms d'image sur ordinateur) — puis la pose dans toutes les cases qui l'attendent.
     JAMAIS PENDANT UNE COURSE : seulement sur les écrans d'avant (JOUER, l'entrée, la recherche tant que la partie n'est pas trouvée, la salle) ; la fin et la
     montée prennent ce qui est déjà en cache (sauf la japonaise de la montée, demandée exprès : `force`). */
  const PH={file:[],en:false,t:0};
  /* ===== LES PHOTOS ATTENDENT LE REPOS DE LA PUCE (2026-12-14, demarrage-iphone-fable, lot 6 — audit P9 : « Survivant, l'ouverture : 10 à 32 s figées ; coupable : les photos des voitures des bots ») =====
     Depuis le lot 1 une photo ne fige plus (elle est reprise quand ses programmes sont prêts), mais chacune bâtit deux caisses, lance ses programmes en tête du guichet et fait taire
     la compilation le temps de lire ses pixels — pendant que le joueur entre en salle et que la puce doit préparer la course. Désormais, au téléphone, une photo du Survivant n'est prise
     que si le guichet n'a plus rien à faire (ni en file, ni en vol) : sinon la case garde la SILHOUETTE (E.phHtml), la file attend, et la photo vient quand la puce est libre — au plus tard
     à l'écran de fin, après la course. Les photos déjà prises (PHOTO.cache, et la base de l'appareil d'un lancement à l'autre) s'affichent tout de suite, comme avant.
     Pas fait : des images toutes faites livrées avec le jeu (une par caisse et par habit) — voir passation/RESULTATS-FABLE.md. `?sans=photorepos` : comme avant. */
  const PH_REPOS=GUI.on&&!/[?&]sans=[^&]*photorepos/.test(location.search);
  /* ===== PAS DE PHOTO NEUVE À L'ÉCRAN DE FIN, AU TÉLÉPHONE (2026-12-16, dernière session, lot K : « au retour au menu après le Survivant, le jeu gèle 2,4 s ») =====
     MESURÉ sur l'iPhone 13 Pro (v1773, passation/MESURES-IPHONE-V1772-V1773-NUIT.md ; v1767 constat 4) : les photos des bots repoussées « au plus tard à l'écran de fin »
     (lot 6, plus haut) y tombent — carPhoto → photoDev → readRenderTargetPixels, dont le checkFramebufferStatus (three) attend que la puce ait fini : 1 261 ms en UN appel
     (1 165, 828, 460 ms en v1767), pourtant guichet au repos (rien à compiler, readPixels juste après : 30 ms) — vraisemblablement le premier dessin de chaque caisse neuve dans la pellicule
     (non prouvé : le banc ne simule pas ce coût) ; le préparer plus tôt déplacerait ce gel, ne l'ôterait pas. Au téléphone (ALLEGE), l'écran de fin ne prend donc plus de photo NEUVE : les caisses déjà
     photographiées (PHOTO.cache, la base de l'appareil) s'affichent comme avant, les autres gardent leur SILHOUETTE ; elles seront prises à un écran d'avant (JOUER, l'entrée,
     la salle), au repos de la puce, comme le reste. La japonaise de la montée (`force`) est toujours prise. Ordinateur : rien ne change. `?sans=photofin` : comme avant. */
  const PH_FIN_TEL=PH_REPOS&&ALLEGE&&/[?&]avec=[^&]*photofin/.test(location.search); /* (16/12 après-midi, v1779, Sacha : « des voitures 2D de merde ») LE LOT K EST ÉTEINT PAR DÉFAUT : l'écran de fin reprend ses photos ; `?avec=photofin` = les silhouettes */
  /* ===== LA PHOTO DANS SON HABIT (2026-12-13, session Ryzen bots-photos-habit, tâche 14 : « sur les photos de la recherche et du classement, les bots sont en
     peinture d'usine ; en course ils portent leur habit ») =====
     Une case photo porte une CLÉ : l'index de la caisse (la photo d'usine, comme avant) ou, pour un bot habillé, 'hb<caisse>_<peinture>_<aile>' (carPhoto, 5e
     argument : la caisse bâtie dans cet habit, rangée sous cette clé). E.habitJ(j) / E.habitId(id) : l'habit d'un pilote de la salle (MULTI.habitDe ; à la fin, quand
     MULTI.autres est vidé et que le bot n'a plus sa classe, celle de la salle avec son alea). `?sans=photohabit` : les photos d'usine, comme avant. */
  const PH_HABIT=!/[?&]sans=[^&]*\bphotohabit\b/.test(location.search);
  const PH_H={};
  E.habitJ=function(j){
    if(!PH_HABIT||!j||!j.bot)return null;
    try{ const h=MULTI.habitDe(j.id); if(h)return h; const c=j.classe||(E.salle&&E.salle.classe); if(c&&j.alea!=null)return MULTI.habitBot(c,j.alea>>>0); }catch(e){}
    return null;
  };
  E.habitId=function(id){
    const m=E.salle,j=m&&m.joueurs&&m.joueurs.find(function(x){ return x.id===id; }); if(j)return E.habitJ(j);
    if(!PH_HABIT)return null; try{ const A=MULTI.autres&&MULTI.autres[id]; if(A&&A.bot)return MULTI.habitDe(id); }catch(e){}
    return null;
  };
  E.phCle=function(i,h){
    if(i==null||i<0)return i;
    if(!h||!(h.peinture||h.aile))return i|0;
    const k='hb'+(i|0)+'_'+(h.peinture|0)+'_'+(h.aile|0); PH_H[k]={i:i|0,h:{peinture:h.peinture|0,aile:h.aile|0}}; return k;
  };
  E.phCache=function(k){ try{ return (typeof PHOTO!=='undefined'&&PHOTO.cache&&PHOTO.cache[k])||null; }catch(e){ return null; } };
  /* (24/12/2026, grande optimisation) LA PHOTO LIVRÉE DE LA CAISSE (photos-livrees.js) prend la place de la silhouette, tout de suite et sans rien demander à la puce ; la photo dans
     son HABIT la remplace si elle est prise. À l'écran de fin, au téléphone, on ne photographie donc plus rien (1,26 s de gel mesurée sur l'iPhone). */
  E.phUsine=function(k){ try{ const i=typeof k==='string'?(PH_H[k]?PH_H[k].i:-1):k; return i>=0?(E.phCache(i)||photoLivree(i)||null):null; }catch(e){ return null; } };
  /* LA GRILLE DU DÉPART (multi-depart.js, D.charge) appelle E.phHtml(v, couleur, 'mdPh') sans dire QUI : sans habit donné (h absent) et sans photo d'usine prise,
     la caisse v reprend l'habit de son pilote s'il n'y a qu'UN bot de la salle dans cette caisse (et que je ne la conduis pas). ⚠ Le vrai remède est dans
     multi-depart.js (passer MULTI.E.habitId(id) en 4e argument) : ce fichier est tenu par une autre session, on n'y touche pas. */
  E.habitSeul=function(i){
    try{ const m=E.salle,J=m&&m.joueurs||[],moi=MULTI.moi&&MULTI.moi.id; let k=null,n=0;
      for(const j of J){ if(E.voitureJ(j)!==i)continue; if(!j.bot||j.id===moi)return null; const h=E.habitJ(j),c=E.phCle(i,h); if(n&&c!==k)return null; k=c; n++; }
      return n&&typeof k==='string'?PH_H[k].h:null; }catch(e){ return null; }
  };
  E.phHtml=function(i,c,cls,h){
    if(h===undefined&&PH_HABIT&&i!=null&&i>=0&&!E.phCache(i|0))h=E.habitSeul(i|0);
    const ok=i!=null&&i>=0,k=ok?E.phCle(i,h):(i|0),v=ok?E.phCache(k):null,u=v||(ok?E.phUsine(k):null);
    return '<span class="muPh'+(cls?' '+cls:'')+'"'+(u&&!v&&typeof k==='string'?' data-usine="1"':'')+' data-ph="'+esc(String(k))+'">'+(u?'<img alt="" src="'+esc(u)+'">':'<span class="muSil">'+profil(c||'#8f84c8')+'</span>')+'</span>';
  };
  E.phPose=function(k,u){
    if(!u)return;
    R.querySelectorAll('.muPh[data-ph="'+String(k)+'"]').forEach(function(n){ if(n.querySelector('img')&&!n.dataset.usine)return; n.innerHTML='<img alt="" src="'+esc(u)+'">'; n.classList.add('muPhNeuf'); n.removeAttribute('data-usine'); });
  };
  E.phPermis=function(){
    /* l'écran de fin : une fois la course finie pour de bon et l'entrée jouée (E.finPhT), les caisses du classement qui manquent encore */
    if(E.ouvert==='muFin'){ if(PH_FIN_TEL||(ALLEGE&&PHLIV.on))return false; /* (lot K) au téléphone : la silhouette, pas de photo neuve ici */ try{ if(started&&!gameOver)return false; }catch(e){} return Date.now()>=(E.finPhT||0); }
    if(MULTI.on)return false;
    try{ if(started&&!gameOver)return false; }catch(e){}
    if(E.ouvert==='muRecherche')return !(E.rech&&E.rech.trouve);
    return E.ouvert==='muChoix'||E.ouvert==='muEntree'||E.ouvert==='muSalle';
  };
  /* k : un index de CARS, ou la clé d'un habit (E.phCle) ; le data-ph d'une case s'y passe tel quel */
  E.phDemande=function(k,force){
    if(k==null)return; if(typeof k==='string'&&/^-?\d+$/.test(k))k=+k;
    const H=typeof k==='string'?PH_H[k]:null,i=H?H.i:k; if(i==null||i<0)return; try{ if(!CARS[i])return; }catch(e){ return; }
    const u=E.phCache(k); if(u){ E.phPose(k,u); return; }
    if(!H&&photoLivree(i)){ carPhoto(i,function(u9){ if(u9)E.phPose(k,u9); }); return; } /* (24/12) livrée : un fichier à lire, pas de file */
    if(typeof carPhoto!=='function')return;
    if(PH.file.indexOf(k)<0)PH.file.push(k);
    if(force)PH.force=k;
    if(!PH.en)E.phTour();
  };
  E.phTour=function(){
    if(!PH.file.length){ PH.en=false; return; }
    const k=PH.file[0];
    if(!(E.phPermis()||PH.force===k)){ PH.en=false; PH.file.length=0; return; } /* plus d'écran d'avant : on ne photographie plus (la file repartira à la prochaine demande) */
    if(PH_REPOS&&PH.force!==k&&!guichetRepos()){ PH.en=true; clearTimeout(PH.tR); PH.tR=setTimeout(E.phTour,600); return; } /* (lot 6) la puce travaille : la silhouette reste, la file attend */
    PH.en=true; PH.file.shift();
    const H=typeof k==='string'?PH_H[k]:null;
    let fini=false; const suite=function(u){ if(fini){ if(u)E.phPose(k,u); return; } /* (2026-12-14, LE GUICHET DE LA PUCE) une photo reprise après le délai (ses programmes n'étaient pas prêts) est posée quand elle arrive */ fini=true; clearTimeout(PH.t); if(PH.force===k)PH.force=null; if(u)E.phPose(k,u); setTimeout(E.phTour,60); };
    PH.t=setTimeout(function(){ suite(null); },2500); /* une photo qui ne répond pas ne bloque pas les suivantes */
    setTimeout(function(){ try{ const r=H?carPhoto(H.i,suite,null,null,H.h):carPhoto(k,suite); if(r)suite(r); }catch(e){ suite(null); } },30);
  };
  window.dbgMuPhotos=function(){ return {file:PH.file.slice(),en:PH.en,permis:E.phPermis(),cache:Object.keys((typeof PHOTO!=='undefined'&&PHOTO.cache)||{}).length}; };
  /* la caisse d'un pilote : celle que le serveur donne (un bot de classe porte la sienne), sinon celle que multi-depart.js lui prête ; comme la grille du départ */
  /* (13/12, DEBUG MULTI 3) à la « fin », MULTI.arreter() a déjà vidé MULTI.autres : les bots du classement (sans classe, avec leur alea) retombaient sur une
     caisse au hasard, pas celle de la course. Leur caisse est retrouvée par l'alea (MULTI._voitAlea, posé par relireSalle), comme au podium. */
  E.voitureJ=function(j){ try{ let v=j.voiture;
    if(j.bot){ const mv=(MULTI._voitAlea&&j.alea!=null)?MULTI._voitAlea[j.alea>>>0]:null;
      v=j.classe?MULTI.voitureDeClasse(j.classe,j.alea>>>0):mv!=null?mv:(MULTI.D&&MULTI.D.voitureBot?MULTI.D.voitureBot(j.id):j.voiture); }
    return CARS[v]?v:0; }catch(e){ return 0; } };
  E.voitureId=function(id){
    const m=E.salle,j=m&&m.joueurs&&m.joueurs.find(function(x){ return x.id===id; }); if(j)return E.voitureJ(j);
    try{ const A=MULTI.autres&&MULTI.autres[id]; if(A)return A.bot&&MULTI.D?MULTI.D.voitureBot(id):(CARS[A.voiture]?A.voiture:0); }catch(e){}
    try{ if(MULTI.moi&&id===MULTI.moi.id)return equippedCar(); }catch(e){}
    return -1;
  };
  /* LES DEUX VITRINES DE JOUER : SOLO = ta caisse ; SURVIVANT = trois japonaises de classe en file (la tienne devant), la bombe sur la dernière */
  E.scenes=function(){
    let v=0; try{ v=equippedCar(); }catch(e){}
    const S=el('muSoloSc'); if(S&&S.dataset.v!==String(v)){ S.dataset.v=String(v); S.innerHTML='<span class="muSocle"></span>'+E.phHtml(v,E.couleurCar(v)); }
    texte(el('muSoloNom'),E.nomV(v));
    const k=Math.max(0,ORD_CLASSE.indexOf(E.classeVraie())),L=[k];
    for(let d=1;L.length<3&&d<6;d++){ if(k+d<6)L.push(k+d); if(L.length<3&&k-d>=0)L.push(k-d); }
    const vs=L.map(function(x){ return E.voitureDe(ORD_CLASSE[x]); }).filter(function(x){ return x>=0; });
    const T=el('muSurvSc'),cle=vs.join(',');
    if(T&&T.dataset.v!==cle){ T.dataset.v=cle; T.innerHTML='<span class="muSocle"></span>'+vs.map(function(x,n){ return E.phHtml(x,E.couleurCar(x),'muT'+(n+1)); }).join('')+(vs.length>2?'<span class="muBombeT">'+pix('bombe','#ffd75e',3)+'</span>':''); }
    E.phDemande(v); vs.forEach(function(x){ E.phDemande(x); });
  };

  /* ----- un seul panneau à la fois ; la colonne de course quand on roule ----- */
  E.rafraichir=function(){
    const roule=!!(MULTI.on&&E.parti);
    el('muCourse').classList.toggle('on',roule&&((!E.ouvert&&!E.mort&&!gameOver&&mode!=='boom')||E.ouvert==='muSpect')); /* pas par-dessus l'écran de mort du solo */
    if(!roule)el('muVign').classList.remove('on');
    R.hidden=!(E.ouvert||MULTI.on||el('muVerdict').classList.contains('on'));
    document.body.classList.toggle('muSansMort',!!(MULTI.on||E.attendFin)); /* (24/12/2026) css/multi.css : l'écran de mort du SOLO ne paraît plus entre l'explosion et l'écran du Survivant (0,1 à 1,5 s à chaque élimination), ni pendant une coupure */
    document.body.classList.toggle('muEnCourse',!!MULTI.on); /* css/multi.css : en course à plusieurs, la pause ne propose plus RECOMMENCER, l'aura laisse sa place */
  };
  E.montre=function(id){
    /* (2026-12-13, MULTI ESTHÉTIQUE) un panneau qui S'OUVRE porte .muEntre 1,6 s : ce qui s'y redessine ensuite (le classement pendant l'attente) ne rejoue pas son entrée */
    if(id&&id!==E.ouvert){ E.ouvT=Date.now(); try{ uiGarde(350); }catch(e){} /* (13/12, DEBUG MULTI 3) le 2e toucher d'un double toucher ne tombe pas sur le panneau qui arrive (JOUER sous SURVIVANT, ANNULER sous REJOUER) */
      const P0=el(id); try{ P0.scrollTop=0; }catch(e){} P0.classList.add('muEntre'); clearTimeout(E.entreT); E.entreT=setTimeout(function(){ P0.classList.remove('muEntre'); },1600); }
    el('muEntree').classList.remove('muDefOuv');
    E.ouvert=id||null; for(const p of PANNEAUX)el(p).classList.toggle('on',p===id); document.body.classList.toggle('muAttend',id==='muCharge'); /* (24/12/2026) css/multi.css : ni l'accueil ni les boutons de course ne se voient derrière « CONSTRUCTION DE LA PISTE » */
    if(id!=='muEntree')E.feuille(false);
    if(id&&id!=='muCharge')E.verdict(null);
    if(id!=='muRecherche')E.rechStop();
    E.veille(id==='muRecherche'||id==='muSalle'||id==='muCharge');
    E.rafraichir();
  };
  /* (26/12/2026, bugs iOS) L'ÉCRAN DU TÉLÉPHONE NE S'ÉTEINT PLUS PENDANT L'ATTENTE : le verrou de veille n'est pris qu'en course (wakeAsk, moteur/init.js). Serveur endormi (jusqu'à 95 s) :
     sans toucher, l'iPhone se verrouillait au bout de 30 s, l'app passait derrière et la place partait 15 s après. Rendu en quittant l'attente, et au bout de 5 minutes de toute façon. */
  E.veille=function(on){
    clearTimeout(E.veilleT); if(!on&&!E.veilleOn)return; E.veilleOn=on;
    try{ if(on){ wakeAsk(); E.veilleT=setTimeout(function(){ E.veille(false); },300000); } else if(!MULTI.on&&!(started&&!gameOver))wakeLache(); }catch(e){}
  };
  E.moi=function(){ const id=MULTI.moi&&MULTI.moi.id,m=E.salle; return (id&&m&&m.joueurs.find(function(j){ return j.id===id; }))||null; };
  E.nom=function(id){ const m=E.salle,j=m&&m.joueurs.find(function(x){ return x.id===id; }); if(j)return E.pn(j); const A=MULTI.autres[id]; return (A&&A.pseudo)||'?'; };
  /* (2026-12-12) un bot porte un vrai pseudo (multi-depart.js : D.nommer / D.nom), jamais « BOT » */
  E.pn=function(j){ return j.bot&&MULTI.D?MULTI.D.nom(j.id,j.pseudo):j.pseudo; };
  E.nomme=function(m){ try{ if(MULTI.D&&m&&m.joueurs)MULTI.D.nommer(m.joueurs); }catch(e){} };
  E.rang=function(n){ return n+(n===1?'er':'e'); };
  /* le retour à l'accueil n'existe qu'une fois la partie soldée ; pendant l'explosion (elle dure ~2 s) on attend qu'elle le soit */
  E.versMenu=function(n){
    if(!started||MULTI.on||E.ouvert)return;
    /* comme la maison de l'écran de mort (mobile-tactile.js) : sous le volet, retour à l'accueil puis l'écran titre */
    if(gameOver&&!ecranWipe._on){ try{ ecranWipe(function(){ try{ accueilRetour(); }catch(e){ console.warn('MULTI menu',e); } try{ if(window.__mGo)window.__mGo('home'); }catch(e){} }); }catch(e){ console.warn('MULTI menu',e); } }
    else if((gameOver||mode==='boom')&&(n|0)<12)setTimeout(function(){ E.versMenu((n|0)+1); },400);
  };
  E.sortir=function(){ E.spectStop(); clearInterval(E.minuterie); E.rechStop(); E.classee=false; MULTI.quitter(); if(MULTI.on)MULTI.arreter(); E.salle=null; E.parti=false; E.verdict(null); E.montre(null); E.versMenu(); };

  /* ----- JOUER : le choix du mode ----- */
  /* ===== LE MODE N'EST PROPOSÉ QUE LÀ OÙ UN SERVEUR DE SALLES RÉPOND (2026-12-12 soir, la fusion sur main — Sacha : « fuse-le avec main ») =====
     Sur la page publique (Vercel) et dans l'app, il n'y a pas encore de serveur pour tout le monde (MULTI.ADRESSE est vide : multi-coeur.js) : un joueur
     qui choisirait SURVIVANT tomberait sur « serveur injoignable ». Tant que l'adresse fixe n'est pas réglée, son JOUER reste donc celui d'avant, sans le
     choix. Le mode s'ouvre quand même : là où la page vient du serveur de salles lui-même (ce PC, le tunnel), et partout avec `?survivant=1`, `?essai=1`
     ou `?serveur=wss://…`. LE JOUR DU LANCEMENT : mettre l'adresse dans MULTI.ADRESSE, et le choix apparaît chez tous. */
  /* (2026-12-12 soir) L'ADRESSE EST RÉGLÉE, MAIS LE SERVEUR EST UN PC : éteint, en panne d'Internet ou serveur fermé, il ne répond plus. La page publique lui
     demande donc sa santé (GET /sante, 5 s au plus) à l'arrivée puis toutes les minutes hors course : s'il répond, le choix SOLO / SURVIVANT est proposé ;
     sinon JOUER reste celui d'avant, sans rien dire. `?sonde=0` (banc) : comme s'il ne répondait pas. */
  E.sonde={ok:false,a:0,enCours:false,n:0,vu:0,rateA:0};
  /* (24/12/2026, grande optimisation) LE CHOIX NE DISPARAÎT PLUS PENDANT QUE LE SERVEUR SE RÉVEILLE : endormi, il met une minute à répondre, et JOUER lançait le solo sans rien dire. Un appareil
     qui l'a déjà vu debout (dans les 7 jours) propose le mode tout de suite ; l'écran d'entrée dit « LE SERVEUR SE REVEILLE... » et redemande tout seul. Sans réponse pendant 90 s, ou hors
     ligne : le JOUER d'avant. `?sans=sondeconnue` : comme avant. */
  const SONDE_K='cashcarMultiVu',SONDE_C=!/[?&]sans=[^&]*sondeconnue/.test(location.search); try{ E.sonde.vu=+localStorage.getItem(SONDE_K)||0; }catch(e){}
  E.sonder=function(){
    if(!MULTI.ADRESSE||E.sonde.enCours||MULTI.on||q('sonde')==='0')return;
    const u=MULTI.ADRESSE.replace(/^ws/,'http').replace(/\/+$/,'')+'/sante'; E.sonde.enCours=true; E.sonde.n++;
    let fini=false; const rend=function(ok){ if(fini)return; fini=true; E.sonde.enCours=false; E.sonde.ok=!!ok; E.sonde.a=Date.now(); if(ok){ E.sonde.rateA=0; if(E.sonde.a-E.sonde.vu>3600000){ E.sonde.vu=E.sonde.a; try{ localStorage.setItem(SONDE_K,String(E.sonde.a)); }catch(e){} } } else if(!E.sonde.rateA)E.sonde.rateA=E.sonde.a; };
    try{
      const C=typeof AbortController==='function'?new AbortController():null;
      setTimeout(function(){ rend(false); try{ if(C)C.abort(); }catch(e){} },5000);
      fetch(u,{cache:'no-store',signal:C?C.signal:undefined}).then(function(r){ return r.json(); }).then(function(j){ rend(j&&j.ok); }).catch(function(){ rend(false); });
    }catch(e){ rend(false); }
  };
  E.propose=function(){
    if(q('public')==='1')return false; /* banc : voir, sur ce PC, ce que voit un joueur de la page publique sans serveur (pas de choix, le JOUER d'avant) */
    if(q('serveur')||q('survivant')||q('essai'))return true;
    if(!MULTI.pagePublique())return true; /* la page vient du serveur de salles lui-même (ce PC, un tunnel) */
    if(!MULTI.ADRESSE)return false;
    if(Date.now()-E.sonde.a>(E.sonde.ok?60000:12000))E.sonder();
    return E.sonde.ok||(SONDE_C&&navigator.onLine!==false&&Date.now()-E.sonde.vu<604800000&&(!E.sonde.rateA||Date.now()-E.sonde.rateA<90000));
  };
  /* (2026-12-12 soir) chez un hébergeur gratuit le serveur S'ENDORT après 15 minutes sans visite et met une minute à se réveiller : la 1re demande le réveille ;
     tant qu'il ne répond pas on redemande toutes les 12 s (le choix apparaît dès qu'il est debout), ensuite une fois par minute (ce qui le tient éveillé
     tant qu'un joueur est au menu) */
  /* (25/12/2026, relecture avant l'examen d'Apple) LE CHOIX MANQUAIT AU 1er JOUER APRÈS L'AUTO-ÉCOLE : `started` devient vrai au premier départ et le reste à l'accueil (MENUV.retour), donc plus
     aucune demande ne partait de toute la session ; un joueur neuf, serveur endormi, n'avait que le solo. On demande maintenant : à l'accueil, avant comme après une partie ; et, tant que le
     serveur n'a pas répondu, pendant l'auto-école et sur l'écran de fin (une petite demande toutes les 12 s), pour que le choix soit prêt au retour. Jamais pendant une vraie course. */
  E.sondeRepos=function(){ return !started||MENUV.retour||((TUTO.on||gameOver)&&!E.sonde.ok); };
  if(MULTI.pagePublique()&&MULTI.ADRESSE){ setTimeout(E.sonder,E.sonde.vu?600:2500); document.addEventListener('visibilitychange',function(){ if(!document.hidden&&!MULTI.on&&E.sondeRepos()&&Date.now()-E.sonde.a>15000){ E.sonde.rateA=0; E.sonder(); } }); setInterval(function(){ if(!document.hidden&&!MULTI.on&&E.sondeRepos()&&Date.now()-E.sonde.a>(E.sonde.ok?55000:11000))E.sonder(); },4000); }
  window.dbgSonde=function(){ return {public:MULTI.pagePublique(),adresse:MULTI.ADRESSE,ok:E.sonde.ok,age:E.sonde.a?Date.now()-E.sonde.a:null,n:E.sonde.n,propose:E.propose()}; };
  MULTI.choix=function(suite){
    if(E.solo){ E.solo=false; return false; }
    if(E.ouvert)return true;
    if(!E.propose())return false;
    /* une partie finie dont on n'est pas revenu à l'accueil (`started` sans `MENUV.retour`) : on repasse par l'atelier pour REJOUER — on ne redemande pas
       le mode à chaque relance, le choix se fait depuis l'accueil */
    if(MULTI.on||(started&&!MENUV.retour)||TUTO.on||PARK.on||!SAVE.d.tuto)return false;
    E.suite=suite; E.poseClasse(); E.montre('muChoix'); E.scenes();
    /* (13/12/2026, pistes SURVIVANT 51) la pastille EN LIGNE de la tuile SURVIVANT porte le nombre de pilotes en ligne, s'il est connu (salle.enLigne de la dernière recherche) */
    E.enLignePose();
    return true;
  };

  /* « ● 1 234 EN LIGNE » : sur la vitrine SURVIVANT (EN LIGNE tant qu'on ne sait pas), et à l'entrée (seulement quand on sait) */
  E.enLignePose=function(){
    try{ const n=E.enLigne>0?milliers(E.enLigne):''; const a=R.querySelector('#muSurv .muEnLigne'); if(a)texte(a,n?n+' EN LIGNE':'EN LIGNE');
      const b=R.querySelector('.muEnLigneE'); if(b){ b.hidden=!n; if(n)texte(b,n+' EN LIGNE'); } }catch(e){}
  };
  /* ----- LE SURVIVANT : pseudo, partie classée, salle privée ----- */
  E.pseudo=function(){
    /* (25/12/2026, pseudos bizarres au banc) 12 signes au plus SANS couper un émoji en deux (« ABCDEFGHIJK » + un demi-émoji partait chez les autres), et sans les signes invisibles qui retournent le
       texte de celui qui le lit (U+202E…) */
    let p=''; for(const c of String(el('muPseudo').value||'').replace(/[\u0000-\u001f\u200e\u200f\u202a-\u202e\u2066-\u2069]+/g,' ').replace(/\s+/g,' ').trim().toUpperCase()){ if(p.length+c.length>12)break; p+=c; }
    p=p.replace(/[\s\u200d]+$/,'')||'JOUEUR';
    MULTI.plaque=E.plaqueTxt(); try{ plqRepeint(); }catch(e){} /* la plaque de la caisse porte le pseudo pendant la course à plusieurs (plaque.js : plqRepeint) */
    try{ localStorage.setItem('cashcarMultiPseudo',p); }catch(e){}
    return p;
  };
  E.errZone=function(){ return !el('muFeuille').hidden?el('muErrF'):el('muErr1'); };
  /* (25/12/2026) PENDANT LE RÉVEIL DU SERVEUR : à côté d'ANNULER, « JOUER EN SOLO » (un seul toucher au lieu de trois), et une ligne qui dit combien de temps. Le bouton n'existe que là : il part à la
     première réponse du serveur ou dès que l'écran change. */
  E.REVEIL=!/[?&]sans=[^&]*reveil/.test(location.search);
  E.reveil=function(v,lente){
    let b=el('muReveilSolo'); if(!v){ if(b&&!b.hidden){ b.hidden=true; b.style.display='none'; texte(el('muRechQ'),''); } return; } /* .pbtn impose son display : `hidden` seul le laissait à l'écran (vu dans Chrome) */
    if(!b){ const a=el('muAnnuler'); if(!a||!a.parentNode)return; b=document.createElement('button'); b.id='muReveilSolo'; b.className='pbtn mBack'; b.style.marginLeft='12px'; texte(b,'JOUER EN SOLO'); a.parentNode.appendChild(b); }
    b.hidden=false; b.style.display=''; clearTimeout(E.rechQT); texte(el('muRechQ'),lente?'On continue d\'essayer...':'Encore une minute au plus.');
  };
  /* entrer dans une salle : `code` = rejoindre celle d'un ami ; sinon en créer une (classée ou privée, selon E.classee) */
  E.entrer=function(code){
    const p=E.pseudo(),z=E.errZone();
    if(E.ouvert!=='muRecherche')texte(z,'Connexion...'); E.attente=true; /* (24/12) sous l'écran de recherche, ce mot restait écrit en rouge à l'entrée après ANNULER */
    if('ontouchstart' in window){ try{ goImmersive(); }catch(e){} }
    /* (24/12/2026, grande optimisation) LE SERVEUR QUI DORT : l'hébergeur met jusqu'à une minute à le réveiller ; au bout de 7 s le jeu accusait la connexion du joueur. Une partie
       classée le dit (« LE SERVEUR SE REVEILLE... ») et redemande toutes les 6 s pendant une minute, avant de renoncer.
       (25/12/2026, « que voit le joueur pendant le réveil ? », joué au banc à 5, 30 et 70 s) · 70 s : le jeu renonçait à 67 s, juste avant la réponse → il attend 95 s, comme la sonde du menu ;
       · une prise en train de s'ouvrir n'est plus jetée toutes les 6 s (un réseau lent n'entrait jamais) ; · le serveur a répondu à la sonde il y a moins de 2 min : c'est le réseau qui est
       lent, pas lui qui dort, et on le dit ; · JOUER EN SOLO est proposé pendant l'attente (E.reveil). `?sans=reveil` = avant. */
    const RV=E.REVEIL,reveilA=Date.now(),demande=function(){ if(code)MULTI.rejoindre(code,p); else if(E.classee)MULTI.chercher(p,E.classe()); else MULTI.creer(p,E.classe()); },echec=function(){ /* creer : la salle prend la classe de son hôte, son couperet en dépend */
      if(!E.attente||MULTI.moi)return;
      const net=typeof navigator==='undefined'||navigator.onLine!==false,publ=!code&&E.classee&&E.ouvert==='muRecherche',priv=RV&&!publ&&E.ouvert==='muEntree'; /* priv : créer ou rejoindre une salle d'amis renonçait à 7 s */
      if(net&&(publ||priv)&&MULTI.pagePublique()&&MULTI.ADRESSE&&Date.now()-reveilA<(RV?95000:62000)){
        const lente=RV&&E.sonde.ok&&Date.now()-E.sonde.a<120000,w=MULTI.lien;
        if(priv)texte(E.errZone(),lente?'Connexion lente, on continue...':'Le serveur se réveille, une minute au plus...');
        else{ texte(el('muRechS'),lente?'CONNEXION LENTE...':'LE SERVEUR SE REVEILLE...'); if(RV)E.reveil(true,lente); }
        if(!(RV&&w&&(w.readyState===0||(w.readyState===1&&Date.now()-MULTI._ouvertA<6000)))){ MULTI.quitter(); demande(); } E.delai=setTimeout(echec,6000); return; }
      E.attente=false; MULTI.quitter(); const t=net?'Le serveur ne répond pas. Réessaie dans un instant.':'Pas de connexion internet. Vérifie ton réseau et réessaie.';
      if(E.ouvert==='muRecherche'){ E.classee=false; E.montre('muEntree'); } texte(E.errZone(),t);
    };
    clearTimeout(E.delai); E.delai=setTimeout(echec,7000);
    if(MULTI.moi)MULTI.quitter(); /* jamais deux salles à la fois (le serveur répondrait deja_en_salle) */
    demande();
  };
  E.feuille=function(v){
    const f=el('muFeuille'); if(f.hidden===!v)return; f.hidden=!v;
    if(!v&&E.REVEIL&&E.attente&&!MULTI.moi&&!E.classee){ E.attente=false; clearTimeout(E.delai); MULTI.quitter(); } /* (25/12/2026) feuille refermée pendant le réveil du serveur : on n'entre plus dans la salle une minute après */
    if(v){ texte(el('muErrF'),''); el('muCode').value=''; E.code4(); }
  };
  E.code4=function(){
    const v=el('muCode').value,s=el('muFeuille').querySelectorAll('.muCode4 span');
    s.forEach(function(n,i){ n.textContent=v[i]||''; n.classList.toggle('muCur',i===Math.min(v.length,3)&&document.activeElement===el('muCode')); });
    el('muRejoindre').classList.toggle('off',v.length!==4);
  };

  /* ----- LA RECHERCHE D'UNE PARTIE (classée) : la salle PUBLIQUE de la classe (serveur-multi/LISEZ-MOI.md). Le serveur renvoie `salle` à chaque arrivée
     (humain ou bot) avec `departDans` ; le départ est automatique. Ni + BOT ni LANCER ni code ici : le serveur les refuse. ----- */
  E.jouerClasse=function(){
    E.classee=true; E.lancerPlein=false; E.salle=null;
    E.rech={t0:Date.now(),vus:{},trouve:false,prepaT:0,prepa:0}; E.prepa(0,'PREPARATION DE LA COURSE...'); /* (24/12) la barre de la partie d'avant restait pleine, puis reculait */
    texte(el('muErr1'),''); E.poseClasse(); E.dessineRecherche(); E.montre('muRecherche'); E.rechQ('');
    /* (13/12/2026, pistes SURVIVANT 49) le temps écoulé « 0:07 » : il ne promet rien (pas de compte à rebours), il fait vrai ; figé à la partie trouvée */
    const X9=E.rech; texte(el('muRechTps'),'0:00'); X9.tpsT=setInterval(function(){ if(E.rech!==X9||X9.trouve){ clearInterval(X9.tpsT); return; } texte(el('muRechTps'),mmss(Math.floor((Date.now()-X9.t0)/1000))); },500);
    E.entrer(null);
  };
  E.rechStop=function(){
    E.reveil(false);
    const X=E.rech; if(!X)return;
    clearInterval(X.prepaT); clearInterval(X.tpsT); E.rech=null;
  };
  /* (2026-12-12 nuit, Sacha : « la partie se lance dans tant de secondes alors que les joueurs n'ont pas fini de se connecter, c'est pas logique »)
     AUCUN compte à rebours ici : « n / 8 » et 8 cases qui s'allument une à une ; le `departDans` du serveur n'est plus affiché. */
  E.dessineRecherche=function(){
    const X=E.rech,m=E.salle,moi=MULTI.moi&&MULTI.moi.id,max=(m&&m.max)||8,L=el('muPlaces'),J=m?m.joueurs:[],cl=(m&&COUL_CLASSE[m.classe])?m.classe:E.classe(),ok=!!(X&&X.trouve);
    E.nomme(m);
    el('muRecherche').classList.toggle('muTrouve',ok); el('muRecherche').style.setProperty('--cl',COUL_CLASSE[cl]);
    /* (13/12/2026, pistes SURVIVANT B9 : « partir pendant la PRÉPARATION ne coûte rien ») la partie trouvée, ANNULER disparaît : on est dans la course */
    el('muAnnuler').hidden=ok;
    let cases=''; const P=[];
    for(let i=0;i<max;i++){
      const j=J[i]; cases+='<i'+(j?' class="on"':'')+'></i>';
      if(!j){ P.push({h:E.place(null,i)}); continue; }
      const neuf=!!(X&&!X.vus[j.id]); if(X)X.vus[j.id]=1;
      /* (13/12/2026, pistes SURVIVANT 20 / 50) « REVANCHE ! » pour un pilote qui m'a déjà battu ; le ping de chacun quand le serveur le donne (salle.joueurs[].ping) */
      const nm=E.pn(j),pg=+j.ping>0?Math.round(+j.ping):0;
      P.push({h:E.place(j,i,{rev:j.id!==moi&&!!E.rivalDe(nm),ping:pg}),neuf:neuf});
    }
    E.poserPlaces(L,P); el('muCases').innerHTML=cases;
    if(el('muRechB').dataset.cl!==cl){ el('muRechB').dataset.cl=cl; el('muRechB').innerHTML=blason(cl,3); }
    el('muRechN').innerHTML=J.length+'<small> / '+max+'</small>';
    /* (12/12) en zone de montée, le serveur range le joueur chez les pilotes de la classe du dessus : la salle le dit (salle.classe) */
    const monte=!!m&&ORD_CLASSE.indexOf(cl)>ORD_CLASSE.indexOf(E.classe());
    texte(el('muRechS'),monte?'MATCH DE MONTEE · CLASSE '+cl:ok?'CLASSE '+cl+' · TOUT LE MONDE EST LA':m?'CLASSE '+cl+' · PARTIE CLASSEE':'CONNEXION...');
    el('muRechS').classList.toggle('muMonteS',monte);
    el('muRechT').style.setProperty('--tc',ok?'#5ee37a':'#fff'); texte(el('muRechT'),ok?'PARTIE TROUVEE !':'RECHERCHE DE PILOTES...');
  };
  /* ===== UNE PLACE (2026-12-13, MULTI ESTHÉTIQUE : la recherche était un tableur) : la carte d'un pilote — sa caisse en photo dans un halo de sa couleur,
     son numéro, son pseudo, son blason, son ping ; MOI en rose avec TOI ; une place vide cherche (trois points qui avancent). La recherche et la salle privée. ===== */
  E.place=function(j,i,o){
    o=o||{};
    if(!j)return '<div class="muPl muVide'+(o.libre?' muLibre':'')+'" style="--j:'+i+'"><span class="muPlNo">'+(i+1)+'</span><span class="muPts3"><i></i><i></i><i></i></span><small>'+(o.libre?'PLACE LIBRE':'RECHERCHE')+'</small></div>';
    const moi=MULTI.moi&&MULTI.moi.id,m=j.id===moi,v=E.voitureJ(j),pg=o.ping|0;
    return '<div class="muPl'+(m?' muMoi':'')+(m||o.rev||o.etat?' muCoin':'')+'"'+(m?'':' data-mid="'+esc(j.id)+'"')+' style="--c:'+E.couleur(j.id)+';--j:'+i+'"><span class="muPlNo">'+(i+1)+'</span>'+(o.hote?'<span class="muHote">'+pix('couronne','#ffd75e',2)+'</span>':'')+
      E.phHtml(v,E.couleurCar(v),null,m?null:E.habitJ(j))+(m?'<span class="muToi">TOI</span>':o.rev?'<span class="muRev">REVANCHE !</span>':(o.etat||''))+
      '<span class="muPlNom"><span class="muPlP">'+esc(E.pn(j))+(j.bot&&E.botsDits?' (BOT)':'')+'</span>'+
      /* (2026-12-13, SURVIVANT FINITIONS TÉL, Sacha : « c'est très cafouillon, beaucoup d'informations à l'écran, essaie de simplifier ») le ping ne s'écrit plus que quand il gêne (150 ms et plus, en rouge) */
      (pg>=150?'<span class="muPing" style="--pc:#ff4a64">'+pg+' MS</span>':'')+blason(E.classeDe(j.id),1)+'</span></div>';
  };
  /* les places se reposent UNE à UNE (seule celle qui change est refaite) : une arrivée claque sans que les autres cartes rejouent leur entrée ni perdent leur photo */
  E.poserPlaces=function(L,P){
    while(L.children.length>P.length)L.removeChild(L.lastChild);
    P.forEach(function(x,i){
      const n=L.children[i]; if(n&&n._h===x.h)return;
      const t=document.createElement('div'); t.innerHTML=x.h; const nn=t.firstChild; nn._h=x.h;
      if(x.neuf)nn.classList.add('muArrive');
      if(n)L.replaceChild(nn,n); else L.appendChild(nn);
      const ph=nn.querySelector('.muPh'); if(ph&&(!ph.querySelector('img')||(ph.dataset.usine&&!ALLEGE)))E.phDemande(ph.dataset.ph); /* (24/12/2026) la photo livrée est déjà là : au téléphone on s'en contente (chaque photo d'habit figeait la recherche), l'ordinateur prend encore celle de l'habit */
    });
  };
  /* la salle publique a changé (une arrivée, un départ) : la liste ; pleine = « PARTIE TROUVÉE ! » */
  E.rechSuite=function(){
    const X=E.rech,m=E.salle; if(!X||!m)return; E.reveil(false);
    /* (13/12/2026, pistes SURVIVANT 24) un pilote qui disparaît de la liste pendant la recherche : « X A QUITTÉ » (le serveur fait parfois partir un pilote) */
    const moi9=MULTI.moi&&MULTI.moi.id,ici={}; for(const j of m.joueurs)ici[j.id]=1;
    if(X.noms&&!X.trouve)for(const id in X.noms){ if(!ici[id]&&id!==moi9){ E.rechQ(X.noms[id]+' A QUITTE'); break; } }
    X.noms={}; for(const j of m.joueurs)if(j.id!==moi9)X.noms[j.id]=E.pn(j);
    E.enLigne=+m.enLigne>=20?Math.round(+m.enLigne):0; /* (24/12/2026) le vrai nombre d'humains connectés ; sous 20, la pastille dit seulement EN LIGNE */
    if(!X.trouve&&m.joueurs.length>=m.max){ X.trouve=true; E.conseil(); }
    E.dessineRecherche();
  };
  /* (13/12/2026, pistes SURVIVANT 51 / 24) la ligne sous la liste : « N PILOTES EN LIGNE » (salle.enLigne), remplacée 2,6 s par un départ */
  const milliers=function(n){ return String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,' '); };
  E.rechQ=function(t){
    const Q=el('muRechQ'); if(!Q)return; clearTimeout(E.rechQT);
    if(t){ Q.innerHTML='<span class="muQuitte">'+esc(t)+'</span>'; E.rechQT=setTimeout(function(){ E.rechQ(''); },2600); return; }
    Q.textContent=E.enLigne>0?milliers(E.enLigne)+' PILOTES EN LIGNE':'';
  };
  /* (13/12/2026, pistes SURVIVANT 20) LES RIVAUX : les pseudos qui ont fini devant moi en partie classée (40 au plus, les plus récents), gardés sur l'appareil */
  E.rivaux=function(){ try{ const o=JSON.parse(localStorage.getItem('cashcarMultiRivaux')||'{}'); return o&&typeof o==='object'?o:{}; }catch(e){ return {}; } };
  E.sansNom=function(k){ return !k||k==='?'||k==='JOUEUR'||k==='PLAYER'||(typeof MODER==='object'&&k===MODER.MASQUE); }; /* (26/12/2026, bugs iOS) le pseudo par défaut et le masque d'un bloqué ne désignent personne : « REVANCHE ! » s'affichait sur des inconnus */
  E.rivalDe=function(nom){ const k=String(nom||'').toUpperCase(); if(E.sansNom(k))return null; if(!E._riv)E._riv=E.rivaux(); return E._riv[k]||null; };
  E.rivalNote=function(cl,moi){
    const mien=(cl||[]).find(function(c){ return c.id===moi; }); if(!mien||mien.rang<=1)return;
    const R=E.rivaux(),t=Date.now();
    for(const c of cl){ if(c.id===moi||!(c.rang<mien.rang))continue; const k=String(c.bot&&MULTI.D?MULTI.D.nom(c.id,c.pseudo):(c.pseudo||E.nom(c.id))).toUpperCase(); if(E.sansNom(k))continue; R[k]={t:t,n:((R[k]&&R[k].n)|0)+1}; }
    const ks=Object.keys(R).sort(function(a,b){ return R[b].t-R[a].t; }); for(const k of ks.slice(40))delete R[k];
    try{ localStorage.setItem('cashcarMultiRivaux',JSON.stringify(R)); }catch(e){}
    E._riv=R;
  };
  E.conseil=function(){
    const clJ=(E.salle&&COUL_CLASSE[E.salle.classe])?E.salle.classe:E.classe(),cp=COUPERET[clJ],L=[ /* (13/12/2026, pistes SURVIVANT B10) le couperet de la classe où je JOUE : en match de montée, celle du dessus */
      '<b>LE COUPERET</b> · toutes les '+mmss(cp[1])+', le dernier explose. Ne traîne jamais en queue !',
      '<b>LE BELIER</b> · nitro tenue, fonce dans un pilote pour le pousser hors de la route.',
      '<b>LES RACCOURCIS</b> · couper dans le vide fait gagner des places… si tu te poses.'];
    el('muConseilT').innerHTML=L[Math.floor(Math.random()*L.length)];
  };
  E.prepa=function(v,t){
    const X=E.rech; if(t)texte(el('muPrepaT'),t);
    el('muPrepaB').style.width=Math.round(v*100)+'%';
    if(X){ X.prepa=v; }
  };

  /* ----- LA SALLE PRIVÉE ----- */
  E.dessineSalle=function(){
    const m=E.salle,moi=MULTI.moi&&MULTI.moi.id,L=el('muJoueurs'),hote=m.hote===moi,j0=E.moi();
    texte(el('muCodeAff'),m.code); E.nomme(m);
    const clS=COUL_CLASSE[m.classe]?m.classe:E.classe(); el('muSalle').style.setProperty('--cl',COUL_CLASSE[clS]);
    if(el('muSalleB').dataset.cl!==clS){ el('muSalleB').dataset.cl=clS; el('muSalleB').innerHTML=blason(clS,3); }
    const P=[];
    for(let i=0;i<m.max;i++){
      const j=m.joueurs[i];
      if(!j){ P.push({h:E.place(null,i,{libre:true})}); continue; }
      const pret=j.pret||j.bot||j.id===m.hote;
      P.push({h:E.place(j,i,{hote:j.id===m.hote,etat:'<span class="muEtat'+(pret?' muOk':'')+'">'+(pret?'PRET':'...')+'</span>'})});
    }
    E.poserPlaces(L,P);
    el('muPret').style.display=hote?'none':''; el('muLancer').style.display=hote?'':'none';
    el('muLancer').classList.toggle('off',!!E.lancerPlein);
    el('muPret').classList.toggle('muActif',!!(j0&&j0.pret)); texte(el('muPret'),j0&&j0.pret?'PRET (ANNULER)':'JE SUIS PRET');
    texte(el('muInfo'),hote?(m.joueurs.length<m.max?'Les places vides se rempliront de pilotes de ta classe.':''):('C\'est '+E.nom(m.hote)+' qui lance la course.'));
  };
  /* LANCER : les places vides se remplissent de pilotes de la classe, puis la course part (le serveur ajoute un pilote par demande) */
  E.lancerSalle=function(){
    const m=E.salle; if(!m||E.lancerPlein)return;
    const manque=m.max-m.joueurs.length;
    if(manque<=0){ MULTI.lancer(); return; }
    E.lancerPlein=true; for(let i=0;i<manque;i++)MULTI.bot(1);
    E.dessineSalle();
    clearTimeout(E.lancerT); E.lancerT=setTimeout(function(){ if(E.lancerPlein&&MULTI.moi&&!MULTI.on){ E.lancerPlein=false; MULTI.lancer(); } },2500);
  };
  E.partage=function(){
    const m=E.salle; if(!m)return;
    const t=MT('Viens jouer à CASH CAR avec moi : salle '+m.code);
    try{ if(navigator.share){ navigator.share({text:t}).catch(function(){}); return; } }catch(e){}
    try{ navigator.clipboard.writeText(m.code).then(function(){ texte(el('muInfo'),'Code copié !'); },function(){}); }catch(e){}
  };

  /* ----- LA COURSE ----- */
  /* (2026-12-12) LE COUPERET de la classe : les secondes avant la prochaine explosion (null : pas de couperet, ou la course n'est pas partie) */
  E.coupS=function(){
    const c=MULTI.course&&MULTI.course.couperet; if(!c||!MULTI.course.t0||E.vivants<2)return null;
    const tc=MULTI.heure()-MULTI.course.t0; if(tc<0)return null;
    /* (13/12/2026, intégration des pistes SURVIVANT, piste 40) le serveur repousse le couperet de 5 s après une mort naturelle et dit l'heure du suivant
       dans « elimine.prochain » (ms de course) : on se cale dessus, puis on compte de « pas » en « pas » à partir de lui */
    const P=MULTI.course._prochain;
    if(P!=null){ if(tc<P)return (P-tc)/1000; const n=Math.floor((tc-P)/c.pas)+1; return Math.max(0,(P+n*c.pas-tc)/1000); }
    const k=tc<c.premier?0:Math.floor((tc-c.premier)/c.pas)+1;
    return Math.max(0,(c.premier+k*c.pas-tc)/1000);
  };
  /* LA COLONNE : le couperet, qui est en vie, dans l'ordre (le dernier porte la bombe), les éliminations qui glissent */
  /* (2026-12-12 nuit) LA COLONNE SE CALE SOUS LES JAUGES DU JEU : on mesure ce qui est visible en haut à gauche (la nitro, le flow, la frénésie…) au lieu de
     deviner une hauteur — elle passait dessus selon l'écran. */
  const JAUGES=['nitroWrap','flowHud','airHud','chainHud','caseHud','survHud','cpBar','styleBar'];
  E.calerHud=function(){
    let bas=E.hudBas||0,gauche=E.hudGauche||1e9; /* on garde le plus bas vu pendant la course : une jauge qui va et vient (le vol) ne fait pas sauter la colonne */
    for(const id of JAUGES){
      const n=el(id); if(!n)continue; const r=n.getBoundingClientRect(); if(r.width<8||r.height<3||r.left>innerWidth*.5||r.top>innerHeight*.4)continue;
      const c=getComputedStyle(n); if(c.display==='none'||c.visibility==='hidden'||+c.opacity<.05)continue;
      bas=Math.max(bas,r.bottom); gauche=Math.min(gauche,r.left);
    }
    E.hudBas=bas; E.hudGauche=gauche;
    /* (2026-12-12, session TÉLÉPHONE) posées sur #multi, plus sur la colonne seule : l'étiquette SPECTATEUR se cale à la même hauteur (css/multi.css) */
    /* (13/12, session DEBUG MULTI 2) écrit seulement quand ça bouge : poser --muY/--muX sur #multi restylait tout l'écran 4 fois par seconde */
    const k9=bas>0?Math.round(bas+12)+'|'+Math.round(Math.max(8,gauche)):'';
    if(k9===E.hudCaleCle)return; E.hudCaleCle=k9;
    if(bas>0){ R.style.setProperty('--muY',Math.round(bas+12)+'px'); R.style.setProperty('--muX',Math.round(Math.max(8,gauche))+'px'); }
    else{ R.style.removeProperty('--muY'); R.style.removeProperty('--muX'); }
  };
  /* (2026-12-12, session TÉLÉPHONE, MESURÉ : au téléphone la carte du pouvoir s'écrivait SOUS la colonne) le bord droit et le bas de la colonne, pour que la carte
     du pouvoir (#mpAnn, hors de #multi : d'où <html>) se range à côté (couché) ou dessous (debout) — css/multi.css. Rien n'est écrit tant que rien ne bouge. */
  E.calerCarte=function(){
    const r=el('muCourse').getBoundingClientRect(); if(r.width<8)return;
    const k=Math.round(r.right)+'|'+Math.round(r.bottom); if(k===E.colCle)return; E.colCle=k;
    const S=document.documentElement.style; S.setProperty('--muColD',Math.round(r.right)+'px'); S.setProperty('--muColB',Math.round(r.bottom)+'px');
  };
  /* l'explosion du couperet en cours : 0 avant la 1re, puis 1, 2… (une annonce « une fois par explosion » se range sur ce numéro) */
  E.coupK=function(){ const c=MULTI.course&&MULTI.course.couperet; if(!c||!MULTI.course.t0)return -1; const tc=MULTI.heure()-MULTI.course.t0; if(tc<0)return -1;
    /* (26/12/2026, bugs iOS) le même répit que E.coupS : sans lui, le numéro changeait 5 s au plus avant l'explosion repoussée (deux nitros de survie et deux « TU ES DERNIER ! » pour la même) */
    const P=MULTI.course._prochain; if(P!=null){ const k9=Math.max(0,Math.round((P-c.premier)/c.pas)); return tc<P?k9:k9+Math.floor((tc-P)/c.pas)+1; }
    return tc<c.premier?0:Math.floor((tc-c.premier)/c.pas)+1; };
  E.hud=function(){
    if(!(MULTI.on&&E.parti))return;
    { const n0=performance.now(); if(n0-(E._calA||0)>1000){ E._calA=n0; E.calerHud(); } } /* (2026-12-13, optimisation multi mobile) une fois par seconde au lieu de quatre : 8 lectures de boîte et de style (mise en page forcée) ; elle ne garde que le plus bas vu */
    const moi=MULTI.moi&&MULTI.moi.id,l=[];
    for(const id in MULTI.autres){ const A=MULTI.autres[id]; if(A.vivant)l.push({id:id,d:MULTI.distDe(A)}); }
    if(!E.mort&&moi)l.push({id:moi,d:(MULTI._base||0)+(MULTI._sMax||0)});
    l.sort(function(a,b){ return b.d-a.d; });
    const r=E.coupS(),dg=r!=null&&r<10,der=l.length>1?l[l.length-1].id:null,moiDer=der===moi&&!E.mort,k=E.coupK();
    const iMoi=E.mort?-1:l.findIndex(function(x){ return x.id===moi; }),avDer=iMoi>=0&&l.length>2&&iMoi===l.length-2;
    el('muTete').classList.toggle('muDanger',dg);
    const C=el('muCoup'),tc9=dg?'#ff4a64':'#ffd75e'; if(C._tc!==tc9){ C._tc=tc9; C.style.setProperty('--tc',tc9); } texte(C,r==null?'':mmss(r)); /* (13/12, DEBUG MULTI 2) les styles ne sont réécrits que s'ils changent */
    { const ic9=el('muTete').querySelector('.muIco'),d9=r==null?'none':''; if(ic9&&ic9._d!==d9){ ic9._d=d9; ic9.style.display=d9; } }
    /* (13/12/2026, pistes SURVIVANT 33) à deux en vie : « DUEL » et l'écart entre les deux, à la place de « n / 8 EN VIE » */
    const duel=l.length===2&&E.total>2;
    { const V9=el('muVie'),tv9=duel?'#ffd75e':'#c9bdf0'; if(V9._tc!==tv9){ V9._tc=tv9; V9.style.setProperty('--tc',tv9); } texte(V9,E.horsLigne?'CONNEXION...':duel?'DUEL · '+Math.round(Math.abs(l[0].d-l[1].d))+' M':iMoi>=0&&l.length>1?'/ '+l.length+' EN VIE':E.vivants+' / '+E.total+' EN VIE'); V9.classList.toggle('muHorsL',!!E.horsLigne); }
    /* (2026-12-13, session JOUABILITÉ) MA PLACE dans la tête, toujours : le classement est caché hors du danger (décision du soir), on ne savait plus où l'on était.
       « 3e / 7 EN VIE » : l'or en tête, le rouge quand je porte la bombe. Éliminé (spectateur) : « 6 / 8 EN VIE » comme avant. Le lien coupé : « CONNEXION... ». */
    { const Rg=el('muRang'); if(Rg){ const tr=iMoi>=0&&!duel&&l.length>1&&!E.horsLigne?E.rang(iMoi+1):'',cr=moiDer?'#ff4a64':iMoi===0?'#ffd75e':'#ffffff'; if(Rg._tc!==cr){ Rg._tc=cr; Rg.style.setProperty('--tc',cr); } texte(Rg,tr); } }
    const n=Date.now(),recents=E.sortis.filter(function(s){ return n-s.t<6000; }).slice(-3);
    /* ===== LE CLASSEMENT, CACHÉ HORS DU DANGER (2026-12-13, session SURVIVANT FINITIONS TÉL, Sacha : « le leaderboard, là, il est beaucoup trop gros. Faut qu'il
       s'affiche en transparent seulement quand il y a un joueur qui est sur le point de se faire exploser ») =====
       La tête (la bombe, le compte à rebours, « n / 8 EN VIE » ou le DUEL) et le fil restent ; les lignes n'apparaissent, plus petites et transparentes
       (css/multi.css, #muCourse.muListe), que dans les 10 dernières secondes avant une explosion (dg : le seuil du compte à rebours rouge) et 2,5 s après,
       le temps de voir barré le nom de celui qui a sauté. En spectateur aussi : la même règle. */
    if(dg)E.listeFin=n+2500;
    { const v9=n<(E.listeFin||0),C9=el('muCourse'); if(C9._l!==v9){ C9._l=v9; C9.classList.toggle('muListe',v9); } }
    const pfx=E.placeFx&&E.placeFx.fin>n?E.placeFx.sens:0;
    const coupe=l.filter(function(x){ const A=MULTI.autres[x.id]; return A&&A.connecte===false; }).map(function(x){ return x.id; }).join(',');
    const cle=l.map(function(x){ return x.id; }).join(',')+'|'+der+'|'+dg+'|'+recents.map(function(s){ return s.id; }).join(',')+'|'+pfx+'|'+coupe;
    if(cle!==E.hudCle){
      E.hudCle=cle;
      let h='';
      l.forEach(function(x,i){ const c=E.couleur(x.id),d=x.id===der&&dg,m=x.id===moi,A=MULTI.autres[x.id],cp=!!(A&&A.connecte===false);
        h+='<div class="muLig'+(m?' muMoi':'')+(d?' muDer':'')+(m&&pfx>0?' muMonte':'')+(m&&pfx<0?' muDescend':'')+(cp?' muCoupe':'')+'" style="--c:'+c+'"><span class="muR">'+ecp(String(i+1),'#ffd75e')+'</span><span class="muC"></span><span class="muN">'+ecp(E.nom(x.id),d?'#ff4a64':m?'#ff3ec8':'#fff')+'</span>'+
          (cp?'<span class="muLienX">'+pix('coupe','#ff8a9c',2)+'</span>':'')+(m?'<span class="muEc" id="muEcart"></span>':'')+'<span class="muM" data-m="'+esc(x.id)+'"></span>'+
          (x.id===der?pix('bombe',dg?'#ff4a64':'#ffd75e',2):'')+'</div>'; });
      recents.forEach(function(s){
        h+='<div class="muLig muSort" style="--c:'+E.couleur(s.id)+';animation-delay:-'+((n-s.t)/1000).toFixed(2)+'s"><span class="muR"></span><span class="muC"></span><span class="muN">'+ecp(E.nom(s.id),'#8a7fb8')+'</span></div>'; });
      el('muLignes').innerHTML=h;
    }
    /* (12/12 nuit, Sacha : « rajoute un compteur de mètres à côté des pseudos des joueurs ») la distance de chacun, réécrite à chaque passage (4 fois par seconde)
       sans rebâtir la colonne : seules les lignes changent de place quand l'ordre change */
    const dm={}; l.forEach(function(x){ dm[x.id]=x.d; });
    el('muLignes').querySelectorAll('.muM').forEach(function(s){ const v=dm[s.dataset.m]; const t=v==null?'':Math.max(0,Math.round(v))+' M'; if(s.textContent!==t)s.textContent=t; });
    /* (13/12/2026, pistes SURVIVANT 8 : « l'écart à la bombe sur ma ligne ») devant le dernier : +42 M (rouge sous 50 m, or sous 150 m) ; dernier : ce qu'il me manque
       pour passer l'avant-dernier (−12 M, rouge) */
    const Ec=el('muEcart');
    if(Ec&&iMoi>=0&&l.length>1&&r!=null){
      const me=l[iMoi].d,g=moiDer?Math.round(me-l[l.length-2].d):Math.round(me-l[l.length-1].d),t=(g>=0?'+':'')+g+' M',c=moiDer||g<50?'#ff4a64':g<150?'#ffd75e':'#5ee37a';
      if(Ec.textContent!==t){ Ec.textContent=t; Ec.style.color=c; }
    }else if(Ec&&Ec.textContent)Ec.textContent='';
    /* toi en dernier, le couperet proche : le bord de l'écran bat en rouge ; l'avant-dernier bat aussi, plus doucement (8) */
    const V=el('muVign'); V.classList.toggle('on',(moiDer||avDer)&&dg); V.classList.toggle('muDoux',avDer&&dg&&!moiDer);
    /* (27 / B6) « TU ES DERNIER ! » une fois par explosion, plus toutes les 250 ms par-dessus le fil */
    if(moiDer&&dg&&E.derDit!==k){ E.derDit=k; E.annonce('TU ES DERNIER !',2600,'#ff4a64'); }
    /* (7) « TU N'ES PLUS DERNIER ! » quand je quitte la bombe, couperet en marche */
    /* (13/12/2026, intégration : VU au banc, « TU ES DERNIER / TU N'ES PLUS DERNIER » clignotait au coude à coude) on ne le dit qu'avec 6 m d'avance sur le nouveau dernier, et une fois toutes les 5 s */
    /* (2026-12-13, SURVIVANT FINITIONS TÉL, Sacha : « c'est très cafouillon, beaucoup d'informations à l'écran, essaie de simplifier ») seulement quand la bombe approche (12 s et moins) : au départ, la tête de course change de main dix fois et l'annonce tombait pour rien */
    const fen9=r!=null&&r<=12;
    if(E.etaitDer&&fen9&&!moiDer&&!E.mort&&iMoi>=l.length-4&&l.length>1&&l[iMoi].d-l[l.length-1].d>=6&&n-(E.plusDerA||0)>5000){ E.plusDerA=n; E.annonce('TU N\'ES PLUS DERNIER !',2000,'#5ee37a'); MULTI.appel('plusDernier',null); }
    if(moiDer&&fen9)E.etaitDer=true; else if(!fen9||(!moiDer&&n-(E.plusDerA||0)<=5000))E.etaitDer=false; /* on reste « dernier » tant que l'annonce n'a pas pu être faite */
    /* (7, 32) une place gagnée ou perdue : flèche, couleur, petit son (multi-sons.js : 'place') ; un rival devant qui tombe compte aussi */
    if(iMoi>=0&&!E.mort){
      /* un saut de plus de 3 places (la grille qui se lance, une réapparition, un recalage réseau) n'est pas annoncé ; une annonce toutes les 1,5 s au plus */
      if(E.iMoi!=null&&iMoi!==E.iMoi&&Math.abs(E.iMoi-iMoi)<=3&&n-(E.placeA||0)>3000&&MULTI.course&&MULTI.course.t0&&MULTI.heure()-MULTI.course.t0>8000){ /* (intégration, VU au banc) 3 s entre deux annonces, et rien pendant le départ groupé */ const g=E.iMoi-iMoi; E.placeA=n; E.placeFx={sens:g>0?1:-1,fin:n+900};
        /* (2026-12-13, SURVIVANT FINITIONS TÉL, Sacha : « c'est très cafouillon, beaucoup d'informations à l'écran, essaie de simplifier ») plus de « +1 PLACE · 3e » au fil : le petit son reste */ MULTI.appel('place',g); E.hudCle=''; }
      E.iMoi=iMoi;
    }
    /* (43) la NITRO DE SURVIE : je porte la bombe à 15 s ou moins, une fois par explosion (multi-coeur.js) */
    if(moiDer&&r!=null&&r<=15&&E.nitroK!==k){ E.nitroK=k; if(MULTI.nitroSurvie&&MULTI.nitroSurvie())E.annonce('NITRO DE SURVIE !',1800,'#5ee6ff'); }
    /* (33) le DUEL FINAL (2 en vie), puis la dernière explosion, celle qui désigne le survivant (intégration, VU au banc : elle s'annonçait à 3 en vie, une explosion trop tôt) */
    /* (2026-12-13, SURVIVANT FINITIONS TÉL, Sacha : « c'est très cafouillon, beaucoup d'informations à l'écran, essaie de simplifier ») « DERNIERE EXPLOSION ! » retirée : DUEL FINAL (en grand) et « DUEL » dans la tête le disent déjà */
    if(duel&&!E.duelDit){ E.duelDit=true; E.grand('DUEL FINAL','#ffd75e'); MULTI.appel('duel',l.map(function(x){ return x.id; })); }
    /* (36) celui qui me colle : une flèche en bas de l'écran, son nom et l'écart, sous 30 m */
    E.derriere(l,iMoi);
    { const n1=performance.now(),k1=E.hudCle+'|'+(E.listeFin>n?1:0); if(k1!==E._carteK||n1-(E._carteA||0)>1000){ E._carteK=k1; E._carteA=n1; E.calerCarte(); } } /* (2026-12-13, multi au téléphone) la boîte de la colonne (une mise en page forcée, hors de la boucle) relue quand la colonne change, sinon une fois par seconde — plus 4 fois ; OPTIMISATION MULTI 3 l'avait aussi bornée à 1×/s */
  };
  E.derriere=function(l,iMoi){
    if(!E.POURSUIVANT){ const D0=el('muDerr'); if(D0&&D0._t){ D0._t=''; D0.innerHTML=''; D0.classList.remove('on'); } return; } /* (2026-12-13, SURVIVANT FINITIONS TÉL, Sacha : « c'est très cafouillon, beaucoup d'informations à l'écran, essaie de simplifier ») « ▼ NOM · 26 M » sous ma caisse retiré (E.POURSUIVANT=true le remet) */
    let D=el('muDerr'); if(!D){ D=document.createElement('div'); D.id='muDerr'; D.className='muDerr'; R.appendChild(D); }
    let t='',c='#fff';
    if(iMoi>=0&&iMoi<l.length-1&&!E.mort){ const x=l[iMoi+1],g=l[iMoi].d-x.d; if(g>=0&&g<30){ c=E.couleur(x.id); t=pix('bas',c,2)+ecp(E.nom(x.id)+' · '+Math.max(1,Math.round(g))+' M',c); } }
    if(D._t!==t){ D._t=t; D.innerHTML=t; D.classList.toggle('on',!!t); }
  };
  /* (33) une grande annonce au milieu (DUEL FINAL) : les lettres du HUD en grand, qui claquent puis s'en vont */
  E.grand=function(t,c){
    let G=el('muGrand'); if(!G){ G=document.createElement('div'); G.id='muGrand'; G.className='muGrand'; R.appendChild(G); }
    G.innerHTML=ecp(t,c||'#fff'); G.classList.remove('on'); void G.offsetWidth; G.classList.add('on');
    clearTimeout(E.grandT); E.grandT=setTimeout(function(){ G.classList.remove('on'); },2200);
  };
  E.vie=function(){ E.hud(); if(E.ouvert==='muSpect')E.spectTexte(); E.rafraichir(); };
  E.decompte=function(){
    const r=(MULTI.on&&MULTI.course&&MULTI.course.t0)?MULTI.course.t0-MULTI.heure():0;
    if(r<=0){ clearInterval(E.minuterie); E.parti=true; E.hudCle=''; if(E.ouvert==='muCharge')E.montre(null); E.vie(); E.minuterie=setInterval(function(){ if(MULTI.on)E.vie(); else clearInterval(E.minuterie); },250); return; }
    texte(el('muCompte'),String(Math.ceil(r/1000)));
  };
  /* (13/12/2026, pistes SURVIVANT 29 : « fil des annonces sur 2 ou 3 lignes empilées, couleur par cause ») chaque annonce a sa ligne et sa couleur (rose par défaut),
     les plus vieilles s'en vont d'elles-mêmes ; la même phrase ne s'empile pas deux fois. ico : une icône pixel devant (haut, bas, bombe…) */
  E.filL=[];
  E.annonce=function(t,ms,c,ico){
    const n=Date.now(); E.filL=E.filL.filter(function(x){ return x.fin>n&&x.t!==t; });
    E.filL.push({t:t,c:c||'#ff8a9c',ico:ico||null,fin:n+(ms||2500)}); while(E.filL.length>3)E.filL.shift();
    E.filDessine();
  };
  E.filDessine=function(){
    const f=el('muFil'),n=Date.now(); E.filL=E.filL.filter(function(x){ return x.fin>n; });
    f.innerHTML=E.filL.map(function(x){ return '<div class="muFilL">'+(x.ico&&ICO[x.ico]?pix(x.ico,x.c,2):'')+ecp(x.t,x.c)+'</div>'; }).join('');
    f.classList.toggle('on',E.filL.length>0); clearTimeout(E.filT);
    if(E.filL.length){ let p=1e9; for(const x of E.filL)p=Math.min(p,x.fin-n); E.filT=setTimeout(E.filDessine,Math.max(60,p)); }
  };

  /* ----- ÉLIMINÉ : de belles lettres, ta place en or, la cause en petit ----- */
  E.verdict=function(m){
    const V=el('muVerdict');
    document.body.classList.toggle('muVerdictOn',!!m); /* css/multi.css : le message du jeu (« CHAÎNE PERDUE ») tombait au même endroit qu'ÉLIMINÉ, il se tait */
    if(!m){ V.classList.remove('on'); return; }
    const c=m.cause;
    texte(el('muVPlace'),m.rang?E.rang(m.rang):''); texte(el('muVSur'),m.rang&&E.total>1?'SUR '+E.total:'');
    /* (31) sorti par quelqu'un (un choc moins de 3 s avant) : son nom, à sa couleur */
    const parN=m.par&&m.par!==(MULTI.moi&&MULTI.moi.id)?E.nom(m.par):'';
    texte(el('muVCause'),parN&&c!=='couperet'&&c!=='abandon'?'SORTI PAR '+parN:c==='couperet'?'LE COUPERET T\'A EU':(c==='vide'||c==='chute'||c==='air')?'DANS LE VIDE':c==='abandon'?'ABANDON':CAUSE_MAJ(c));
    el('muVCause').style.color=parN&&c!=='couperet'&&c!=='abandon'?E.couleur(m.par):'';
    V.classList.remove('on'); void V.offsetWidth; V.classList.add('on'); /* l'animation repart */
    E.verdictA=Date.now(); E.rafraichir();
  };

  /* ----- la fin : en attente (éliminé, la course continue) puis le classement ----- */
  E.ligne=function(c,moi,vainqueur){
    const p=c.bot&&MULTI.D?MULTI.D.nom(c.id,c.pseudo):(c.pseudo||E.nom(c.id)),ca=vainqueur?(E.finRaison==='survivant'?'SURVIVANT':'EN TETE'):(CAUSES[c.cause]||c.cause||'');
    /* (13/12/2026, pistes SURVIVANT B3 : « le 1er est écrit SURVIVANT alors qu'il n'a survécu à rien ») SURVIVANT seulement quand la course a vraiment fini par élimination
       (fin.raison === 'survivant' : un seul pilote encore en vie) ; coupée parce que plus aucun humain ne roulait, le 1er est seulement EN TÊTE */
    /* (2026-12-12 nuit, VU : « SAC… » — le pseudo était coupé par l'étiquette ABANDON) le pseudo a sa ligne entière ; la cause et la distance passent dessous, en petit */
    /* (2026-12-13, MULTI ESTHÉTIQUE) une ligne serrée : le rang à la couleur du podium, la caisse (sa photo si elle a été prise à la recherche), le pseudo, comment il a
       fini à droite, son blason ; la cause en capitales passe par sansAcc (« EXPLOS£ ») */
    let caM=''; if(ca){ try{ caM=sansAcc(ca); }catch(e){ caM=ca; } caM=caM.toUpperCase(); }
    /* la distance est en .muDi : sur un écran étroit elle s'efface, la cause reste */
    const di=(c.dist!=null&&!vainqueur)?c.dist+' M':'',sous=caM?esc(caM)+(di?'<span class="muDi"> · '+di+'</span>':''):di;
    const v=E.voitureId(c.id),r=c.rang|0;
    return '<div class="muLg'+(r>=1&&r<=3?' muR'+r:'')+(c.id===moi?' muMoi':'')+(vainqueur?' muGagne':'')+'"'+(c.id===moi?'':' data-mid="'+esc(c.id)+'"')+' style="--j:'+Math.max(0,r-1)+'"><span class="muNo">'+E.rang(c.rang)+'</span>'+
      E.phHtml(v,v>=0?E.couleurCar(v):E.couleur(c.id),'muCar',c.id===moi?null:E.habitId(c.id))+'<span class="muN">'+esc(p)+(c.bot&&E.botsDits?' (BOT)':'')+'</span>'+(sous?'<span class="muSous">'+sous+'</span>':'')+blason(E.classeDe(c.id),1)+'</div>';
  };
  E.humains=function(){ for(const k in MULTI.autres){ const A=MULTI.autres[k]; if(A.vivant&&!A.bot)return true; } return false; }; /* (24/12) reste-t-il un autre humain en course ? */
  E.boutonRejouer=function(){
    const b=el('muRejouer'),hote=!!(E.salle&&MULTI.moi&&E.salle.hote===MULTI.moi.id),ok=E.classee||hote;
    const suite=MULTI.on&&E.classee&&E.humains();
    b.style.display=MULTI.on&&!suite?'none':''; b.classList.toggle('off',!ok); b.classList.toggle('pb-gold',ok); texte(b,suite?'NOUVELLE PARTIE':ok?'REJOUER':E.nom(E.salle&&E.salle.hote)+' RELANCE...');
  };
  /* (13/12/2026, pistes SURVIVANT 56-59, 62, 65-67) CE QUE LA COURSE A RAPPORTÉ, sous la jauge : les pièces (et le plafond), la prime de survie, le ×2 du 1er podium
     du jour, la prime de la classe du dessus, la série de podiums, les défis remplis. Toujours la course qu'on vient de jouer (PILOTE.dernier posé après E.jgT0). */
  E.gains=function(n){
    const G=el('muGains'); if(!G)return; let d=null; try{ d=PILOTE.dernier; }catch(e){}
    /* les pièces sont versées à la fin de la partie du jeu (commitExploits, dans endGame) : tant que la caisse explose encore, on repasse */
    clearTimeout(E.gainsT); if(started&&!gameOver&&(n|0)<15)E.gainsT=setTimeout(function(){ if(E.ouvert==='muFin')E.gains((n|0)+1); },400);
    const L=[],vire=typeof commitExploits==='function'&&typeof commitExploits._vire==='number'?commitExploits._vire:null,brut=typeof commitExploits==='function'?commitExploits._brut:null;
    if(vire!=null&&E.jgT0&&(!started||gameOver))L.push('<span class="muG">PIECES <b>+'+euros(Math.max(0,vire))+'</b>'+(typeof brut==='number'&&brut>vire+.5?' <em>PLAFOND ATTEINT</em>':'')+'</span>');
    if(d&&!d.prive&&E.jgT0&&d.t>=E.jgT0){
      if(d.x2)L.push('<span class="muG muOr">1ER PODIUM DU JOUR : PRIME ×2</span>');
      if(d.prime>0&&d.cS>d.c0)L.push('<span class="muG muOr">PRIME DE LA CLASSE '+ORD_CLASSE[d.cS]+'</span>');
      if(d.survie>0)L.push('<span class="muG">PRIME DE SURVIE <b>+'+euros(d.survie)+'</b></span>');
      if(d.bonus>0)L.push('<span class="muG muOr">'+d.seriePod+' PODIUMS D\'AFFILEE : +'+d.bonus+' PTS</span>');
      for(const x of d.defis||[])L.push('<span class="muG muVert">DEFI REUSSI : '+esc(x.t)+' <b style="white-space:nowrap">+'+euros(x.r)+'</b></span>');
    }
    G.innerHTML=L.join('');
  };
  E.titreFin=function(t,c){ const T=el('muFinT'); T.style.setProperty('--tc',c||'#fff'); texte(T,String(t==null?'':t).replace(/ ([!?])/g,'\u00a0$1')); }; /* (2026-12-13) l'espace insécable : « VICTOIRE ! » se coupait avant le « ! » (ordinateur) */
  /* (2026-12-13, MULTI ESTHÉTIQUE) LA CARTE RÉSULTAT : ta place en grand (l'or au 1er, l'argent, le bronze ; rouge quand on attend, éliminé), « / 8 », le titre et
     une phrase qui dit COMMENT (plus « Tu finis 3e sur 8 » : la place est écrite en grand juste à côté) */
  const COUL_RANG={1:'#ffd75e',2:'#dfe6f5',3:'#e09a5e'};
  E.phFin=function(){
    if(E.ouvert!=='muFin')return;
    R.querySelectorAll('#muClassement .muPh').forEach(function(n){ if(!n.querySelector('img')||n.dataset.usine)E.phDemande(n.dataset.ph); });
  };
  E.finPose=function(o){
    E.finPhT=Date.now()+1200; clearTimeout(E.finPhTo); E.finPhTo=setTimeout(E.phFin,1250);
    const r=o.rang|0,n=o.n|0,pc=o.pc||COUL_RANG[r]||'#ffffff';
    el('muRes').style.setProperty('--pc',pc);
    el('muFinPl').innerHTML=r?esc(E.rang(r))+(n>1?'<small> / '+n+'</small>':''):'';
    E.titreFin(o.titre,o.tc||pc); texte(el('muFinS'),o.phrase||'');
    const c=E.classe(); el('muResCl').innerHTML=blason(c,1)+'CLASSE '+c;
    texte(el('muClN'),o.n>1?o.n+' PILOTES':'');
    /* ma caisse en vitrine : celle de la course (la grille du départ), sinon celle du garage */
    let v=-1; try{ v=MULTI.moi?E.voitureId(MULTI.moi.id):-1; if(v<0)v=equippedCar(); }catch(e){ v=0; }
    const sc=el('muResSc'); if(sc&&sc.dataset.v!==String(v)){ sc.dataset.v=String(v); sc.innerHTML=E.phHtml(v,E.couleurCar(v))+'<span class="muSocle"></span>'; }
    if(sc&&!sc.querySelector('img'))E.phDemande(v);
  };
  /* comment ma course a fini, en une phrase */
  E.finPhrase=function(mien,n){
    if(!mien)return '';
    if(mien.rang===1)return E.finRaison==='survivant'?'Dernier en vie : la course est à toi.':'En tête quand la course s\'est arrêtée.';
    if(mien.rang===4&&n>=5)return 'À une place du podium !';
    const c=mien.cause; if(!c)return '';
    if(c==='couperet')return 'Le couperet t\'a eu.';
    if(c==='abandon')return 'Abandon.';
    if(c==='vide'||c==='chute'||c==='air')return 'Tombé dans le vide.';
    /* (2026-12-13, session SURVIVANT FINITIONS TÉL, VU au banc : « éliminé : tour. ») les obstacles des cartes dits en une phrase ; les autres causes comme avant */
    const OBST={tour:'Contre une tour.',facade:'Contre une façade.',paroi:'Contre la paroi.',pic:'Sur un pic.',sol:'Écrasé au sol.',police:'La police t\'a eu.',arret:'Resté à l\'arrêt.',
      eau:'À l\'eau.',lave:'Dans la lave.',roche:'Contre la roche.',arbre:'Contre un arbre.',glace:'Sur la glace.',inactif:'Resté sans bouger.',deconnexion:'Connexion perdue.'};
    if(OBST[c])return OBST[c];
    return 'Éliminé : '+(CAUSES[c]||c)+'.';
  };
  E.attenteFin=function(){
    const moi=MULTI.moi&&MULTI.moi.id,mien=E.sortis.find(function(s){ return s.id===moi; });
    /* (13/12/2026, pistes SURVIVANT B4) en partie classée la course s'arrête peu après ma mort (le serveur laisse 5 s de spectateur) : plus de « la course continue » faux */
    E.finPose({rang:mien?mien.rang:0,n:E.total,titre:'ELIMINE',tc:'#ff4a64',pc:'#ff4a64',phrase:E.humains()?'La course continue : '+E.vivants+' en vie.':'Résultats dans un instant...'}); /* (24/12) la fin rapide (5 s) ne part que s'il ne reste aucun humain : sinon on le dit, et NOUVELLE PARTIE est là tout de suite */
    el('muClassement').innerHTML=E.sortis.slice().sort(function(a,b){ return a.rang-b.rang; }).map(function(s){ return E.ligne(s,moi,false); }).join('');
    E.boutonRejouer(); E.montre('muFin'); E.jaugeFin(); E.gains();
  };
  /* le verdict se joue en entier avant qu'un écran le recouvre */
  E.apresVerdict=function(f){ const w=E.verdictA?Math.max(0,E.verdictA+1800-Date.now()):0; if(w)setTimeout(f,w); else f(); };

  /* ----- ce que dit le cœur ----- */
  MULTI.sur.salle=function(m){
    E.salle=m; E.attente=false; clearTimeout(E.delai);
    if(m.phase==='attente'&&!MULTI.on){
      if(E.classee||m.publique){ /* une salle publique ne montre jamais l'écran de la salle privée */
        if(E.ouvert==='muRecherche')E.rechSuite();
        else if(E.ouvert==='muFin')E.boutonRejouer();
        return;
      }
      if(E.ouvert!=='muSalle'){ texte(el('muErr2'),''); E.lancerPlein=false; }
      if(E.lancerPlein&&m.joueurs.length>=m.max&&MULTI.moi&&m.hote===MULTI.moi.id){ E.lancerPlein=false; clearTimeout(E.lancerT); MULTI.lancer(); }
      E.dessineSalle(); E.montre('muSalle');
    }
    else if(E.ouvert==='muFin'&&!MULTI.on)E.boutonRejouer();
  };
  MULTI.sur.chargement=function(m){
    try{ if(MULTI.podiumFermer)MULTI.podiumFermer(); }catch(e){} /* (13/12) une nouvelle course part : le podium de la précédente se referme, sans son écran de fin */
    clearInterval(E.minuterie); clearTimeout(E.mortT); E.finVue=false; E.attendFin=false;
    /* (24/12) la fenêtre SIGNALER ou RÈGLES ouverte pendant la recherche restait par-dessus la grille et la course */
    try{ const md=document.getElementById('modale'); if(document.documentElement.classList.contains('muModale')&&md&&md.classList.contains('on')){ const b=md.querySelectorAll('.modB .pbtn'); if(b.length)b[b.length-1].click(); } }catch(e){}
    E.mort=false; E.parti=false; E.sortis=[]; E.iMoi=null; E.etaitDer=false; E.derDit=-2; E.nitroK=-2; E.derniereK=-2; E.duelDit=false; E.placeFx=null; E.filL=[]; try{ E.filDessine(); }catch(e){} E.total=m.ordre.length; E.vivants=E.total; E.hudCle=''; E.hudBas=0; E.hudGauche=0; E.jgT0=Date.now(); el('muMonte').classList.remove('on'); E.lancerPlein=false; E.verdictA=0; E.plusDerA=0;
    texte(el('muCompte'),'');
    try{ if(MULTI.D)MULTI.D.charge(m); }catch(e){ console.warn('MULTI grille',e); } /* (2026-12-12) la grille des pilotes de l'écran de chargement, les noms des bots (multi-depart.js) */
    if(E.classee&&E.rech){
      /* la partie trouvée : la piste se bâtit sous « PRÉPARATION DE LA COURSE » (l'image peut geler quelques secondes, la barre reprend après) */
      const X=E.rech; X.trouve=true; X.dep=0; E.dessineRecherche(); if(!el('muConseilT').innerHTML)E.conseil();
      E.prepa(.12,'PREPARATION DE LA COURSE...');
      clearInterval(X.prepaT); X.prepaT=setInterval(function(){ if(E.rech!==X)return; E.prepa(Math.min(.9,X.prepa+.06)); },300);
      return;
    }
    texte(el('muChargeT'),'CONSTRUCTION DE LA PISTE...'); E.montre('muCharge');
  };
  MULTI.sur.depart=function(){
    if(E.ouvert==='muRecherche'){ E.prepa(.96,'DERNIERS REGLAGES...'); return; } /* (24/12) c'est souvent MON téléphone qu'on attend */
    texte(el('muChargeT'),'EN ATTENTE DES AUTRES...'); E.rafraichir();
  };
  MULTI.sur.presente=function(){ if(E.ouvert==='muCharge'||E.ouvert==='muRecherche')E.montre(null); }; /* (2026-12-12) ma piste tourne : la présentation de la grille prend l'écran (multi-depart.js) */
  /* (12/12) la recherche d'une partie publique est rendue (MULTI.annuler) : retour à l'écran du SURVIVANT */
  MULTI.sur.annule=function(){ E.attente=false; clearTimeout(E.delai); E.salle=null; if(E.ouvert==='muRecherche'){ E.classee=false; E.montre('muEntree'); } };
  MULTI.sur.feu=function(){
    if(E.ouvert==='muRecherche'){ E.prepa(1); E.montre('muCharge'); }
    texte(el('muChargeT'),'DEPART DANS'); clearInterval(E.minuterie); E.minuterie=setInterval(E.decompte,100); E.decompte();
  };
  /* ===== MOURIR SANS RÉSEAU (24/12/2026, grande optimisation) =====
     L'écran du Survivant attend « elimine » du serveur ; lien coupé, il n'arrivait pas, et c'est l'écran de mort du SOLO qui s'ouvrait (12 à 50 s), avec un REJOUER qui lançait une partie
     solo par-dessus la course. Maintenant : l'écran ÉLIMINÉ du Survivant, qui dit qu'on se reconnecte ; pareil si le serveur tarde plus de 5 s sans que le lien soit tombé. */
  MULTI.sur.mort=(function(av){ return function(c){ if(typeof av==='function')try{ av(c); }catch(e){}
    clearTimeout(E.mortT); const t0=Date.now(),w=function(){ if(!MULTI.on||E.mort||E.ouvert==='muFin')return;
      const coupe=MULTI.etatLien!=='ouvert'; if(gameOver&&(coupe||Date.now()-t0>5000)){ E.attenteFin(); if(coupe)texte(el('muFinS'),'Connexion perdue, on te reconnecte...'); return; } E.mortT=setTimeout(w,300); };
    E.mortT=setTimeout(w,1900); }; })(MULTI.sur.mort);
  MULTI.sur.elimine=function(m){
    const moi=MULTI.moi&&MULTI.moi.id;
    E.vivants=m.vivants; E.sortis.push({id:m.id,rang:m.rang,cause:m.cause,t:Date.now()});
    if(m.id===moi){
      E.mort=true; if(E.ouvert==='muAband')E.montre(null);
      el('muVign').classList.remove('on'); E.verdict(m);
      setTimeout(function(){ if(MULTI.on&&E.mort)E.spectateur(0); },1500);
    }
    else{
      /* (29, 31) la ligne du fil dit comment : EXPLOSE (rouge), SORTI PAR X (or), TOMBE (gris), ABANDON / COUPE (violet) */
      const nm=E.nom(m.id),c=m.cause,par=m.par?(m.par===moi?'TOI':E.nom(m.par)):'';
      /* (2026-12-13, SURVIVANT FINITIONS TÉL, Sacha : « c'est très cafouillon, beaucoup d'informations à l'écran, essaie de simplifier ») au fil, seulement l'EXPLOSION (la règle du mode) et celui que TU as sorti ; les chutes, abandons et départs des autres ne s'écrivent plus
         (« n / 8 EN VIE » baisse, et dans la fenêtre du danger le classement montre son nom barré) */
      if(c==='couperet')E.annonce(nm+' EXPLOSE',2800,'#ff4a64','bombe');
      else if(m.par&&m.par===moi)E.annonce(nm+' SORTI PAR TOI',2800,'#ffd75e');
      if(E.ouvert==='muFin'&&MULTI.on)E.attenteFin();
    }
    E.vie();
  };
  MULTI.sur.fin=function(m){
    E.finRaison=(m&&m.raison)||'';
    try{ if(E.classee||(E.salle&&E.salle.publique))E.rivalNote(m.classement,MULTI.moi&&MULTI.moi.id); }catch(e){} /* (13/12/2026, piste 20) qui m'a battu */ /* (13/12/2026, pistes SURVIVANT B3) 'survivant' : un seul en vie à la fin ; sinon la course a été coupée (bots_seuls, temps) */
    clearInterval(E.minuterie); E.spectStop(); el('muVign').classList.remove('on');
    /* (24/12/2026) la course est jugée : un lien perdu ensuite (téléphone verrouillé sur le résultat, réseau) n'efface plus le classement ; ma place est lue maintenant, pas après le podium */
    const moiF=MULTI.moi&&MULTI.moi.id; E.finVue=true; E.attendFin=true; clearTimeout(E.attendT); E.attendT=setTimeout(function(){ E.attendFin=false; E.rafraichir(); },45000); clearTimeout(E.mortT); E.rafraichir();
    E.apresVerdict(function(){ (MULTI.podiumPuis||function(m9,f9){ f9(); })(m,function(){ /* (12/12 nuit) le PODIUM d'abord (multi-podium.js), puis ce classement */
      /* (13/12, session DEBUG MULTI) pendant la cérémonie, l'hôte a pu revenir en salle (REJOUER) voire relancer : ce classement-ci ne recouvre alors ni
         la salle, ni le chargement, ni la course qui roule */
      E.attendFin=false; clearTimeout(E.attendT);
      if(MULTI.on||E.ouvert==='muSalle'||E.ouvert==='muCharge'||E.ouvert==='muRecherche'){ E.rafraichir(); return; }
      const moi=moiF,cl=m.classement,mien=cl.find(function(c){ return c.id===moi; });
      /* (13/12/2026, pistes SURVIVANT 59) le 4e : « À UNE PLACE DU PODIUM » ; (MULTI ESTHÉTIQUE) le 2e et le 3e : PODIUM ! */
      const rg=mien?mien.rang:0;
      const pod9=rg===1||(rg===2&&cl.length>=3)||(rg===3&&cl.length>=4); /* (13/12, DEBUG MULTI 3) le dernier n'est pas « PODIUM ! » (2e sur 2, 3e sur 3) : la même règle que multi-podium.js */
      E.finPose({rang:rg,n:cl.length,titre:rg===1?'VICTOIRE !':pod9?'PODIUM !':'COURSE TERMINEE',tc:pod9?null:'#ffffff',phrase:E.finPhrase(mien,cl.length)});
      el('muClassement').innerHTML=cl.map(function(c){ return E.ligne(c,moi,c.rang===1); }).join('');
      E.boutonRejouer(); E.montre('muFin'); E.jaugeFin(); E.gains();
    }); });
  };
  MULTI.sur.erreur=function(c){
    const t=ERREURS[c]||('Erreur : '+c);
    E.attente=false; clearTimeout(E.delai);
    if(E.ouvert==='muSalle'){ E.lancerPlein=false; texte(el('muErr2'),t); if(E.salle)E.dessineSalle(); return; }
    if(E.ouvert==='muRecherche'||E.ouvert==='muCharge'){ clearInterval(E.minuterie); E.classee=false; MULTI.quitter(); E.montre('muEntree'); }
    texte(E.errZone(),t);
  };
  /* (24/12/2026, serveur coupé au banc) AU TÉLÉPHONE LE MESSAGE NE SE VOYAIT PAS : `#msg` y est masqué (l'écran nu, css/socle-2-menu.css) et le fil du bas se tait. Les sept rivaux, la bombe et la place
     disparaissaient d'un coup, sans un mot. Une plaque du Survivant le dit 4,5 s, en haut au centre ; elle part d'elle-même si la partie finit. `?sans=ditsolo` = avant.
     ⚠ Son nom est `muSoloDit` : `muSolo` est le bouton SOLO du choix de mode (page/ecrans-multi.html), la 1re version écrivait dedans et l'effaçait */
  E.DIT_SOLO=!/[?&]sans=[^&]*ditsolo/.test(location.search);
  E.ditSolo=function(){
    try{ if(!E.DIT_SOLO||!document.body.classList.contains('touch'))return false;
      let d=document.getElementById('muSoloDit'); if(!d){ d=document.createElement('div'); d.id='muSoloDit'; d.setAttribute('role','status');
        d.style.cssText='position:fixed;left:50%;top:24%;transform:translateX(-50%);z-index:60;box-sizing:border-box;width:max-content;max-width:86vw;padding:8px 13px;background:rgba(12,9,25,.8);box-shadow:inset 3px 0 0 #ff4a64;color:#ffd0d6;font:10px/1.6 var(--pix,ui-monospace,monospace);text-align:center;pointer-events:none'; document.body.appendChild(d); }
      d.textContent=MT('CONNEXION PERDUE · TU CONTINUES EN SOLO'); d.style.display='block'; const fin=Date.now()+4500; clearInterval(E.soloT);
      E.soloT=setInterval(function(){ if(Date.now()<fin&&started&&!gameOver&&!MULTI.on)return; clearInterval(E.soloT); d.style.display='none'; },200);
      return true;
    }catch(e){ return false; }
  };
  MULTI.sur.perdu=function(c){
    /* (24/12/2026, grande optimisation) LE RÉSULTAT RESTE À L'ÉCRAN : la course est finie et jugée, la salle peut se fermer ; REJOUER cherche une nouvelle partie */
    if(E.finVue&&!MULTI.on&&!(started&&!gameOver)&&(E.attendFin||E.ouvert==='muFin'||(MULTI.PODIUM&&MULTI.PODIUM.on))){ clearInterval(E.minuterie); E.attente=false; E.salle=null; if(E.ouvert==='muFin')E.boutonRejouer(); return; }
    /* une recherche dont la place a été rendue (l'app en arrière-plan plus de 15 s) : le serveur va bien, on cherche une autre partie */
    /* (25/12/2026) partie trouvée ou pas : la course perdue ne s'était pas lancée ici, rien à juger. MULTI.course vidée : une piste en train de se bâtir pour elle s'arrête (perdu9, multi-coeur.js) */
    if(E.ouvert==='muRecherche'&&c!=='injoignable'&&(!(E.rech&&E.rech.trouve)||!/[?&]sans=[^&]*troptard/.test(location.search))&&!(started&&!gameOver)){ MULTI.course=null; E.salle=null; E.jouerClasse(); return; }
    E.attendFin=false; clearTimeout(E.mortT);
    try{ E.spectStop(); }catch(e){} /* (13/12, DEBUG MULTI 3) perdu en regardant la course : l'écran de mort du solo revient (avant : caché, et réaffiché à tort à la fin d'une course suivante) */
    clearInterval(E.minuterie); clearTimeout(E.delai); E.attente=false; E.parti=false; E.salle=null; E.classee=false;
    /* ===== LA COURSE CONTINUE SANS VOILE (2026-12-13, audit B2 : « le panneau muPerdu bloque les doigts pendant que la course continue ») =====
       Le panneau plein écran avalait gestes et touches pendant que la caisse roulait : on tombait sans pouvoir tourner. En course, un simple message,
       et le gaz automatique du Survivant reste jusqu'à la fin de CETTE partie (rendu par resetGame / endGame : MULTI.gazRend). */
    if(started&&!gameOver){
      E.montre(null);
      if(!E.ditSolo())try{ showMsg('CONNEXION PERDUE — TU CONTINUES EN SOLO'); }catch(e){}
      if(!AUTO_GAS&&MULTI._gazFin==null){ MULTI._gazFin=AUTO_GAS; AUTO_GAS=true; }
      return;
    }
    texte(el('muPerduS'),c&&c!=='injoignable'?'Tu es parti trop longtemps : ta place est perdue.':'Le serveur ne répond plus.');
    E.montre('muPerdu');
  };
  Object.assign(I18N,{'CONNEXION PERDUE — TU CONTINUES EN SOLO':'CONNECTION LOST — YOU CARRY ON SOLO'});

  /* ----- (2026-12-12) PAS DE PAUSE : « ABANDONNER ? », la course continue derrière ----- */
  MULTI.sur.abandon=function(){ if(!E.ouvert&&!E.mort)E.montre('muAband'); };
  /* ----- (2026-12-12) ÉLIMINÉ, ON REGARDE LA COURSE (multi-coeur.js : MULTI.camSpect) ----- */
  const SPECT_ON=/[?&]avec=[^&]*spectateur/.test(location.search); /* (16/12, v1780) le mode spectateur est éteint (voir plus bas) */
  E.spectateur=function(n){
    if(!MULTI.on||!E.mort)return;
    if(!gameOver){ if((n|0)<75)setTimeout(function(){ E.spectateur((n|0)+1); },400); return; } /* l'explosion d'abord */
    /* (16/12, v1780, Sacha : « désactive complètement le mode spectateur ») éliminé : plus de caméra qui suit les autres ; après l'explosion et le verdict,
       l'écran de fin (E.attenteFin), comme quand il ne reste personne à suivre. `?avec=spectateur` le rallume (essais). */
    if(!SPECT_ON||!MULTI.suivables().length){ E.apresVerdict(E.attenteFin); return; }
    E.overlayAvant=overlay.style.display; overlay.style.display='none'; /* l'écran de mort du solo se range : on voit la course */
    MULTI.spectDebut(); E.spectTexte(); E.montre('muSpect');
  };
  E.spectStop=function(){
    if(!MULTI.spect&&E.overlayAvant==null)return;
    MULTI.spectFin(); if(E.overlayAvant!=null){ overlay.style.display=E.overlayAvant||'flex'; E.overlayAvant=null; }
  };
  E.spectTexte=function(){
    const moi=MULTI.moi&&MULTI.moi.id,mien=E.sortis.find(function(s){ return s.id===moi; }),l=MULTI.suivables();
    const S=MULTI.spect,i=S?l.findIndex(function(A){ return A.id===S.id; }):-1,A=i<0?null:l[i];
    { const h9=mien?'TA PLACE : <span style="color:#ffd75e">'+E.rang(mien.rang)+'</span> SUR '+E.total:'EN VIE : '+E.vivants+' / '+E.total; if(E._spectS!==h9){ E._spectS=h9; el('muSpectS').innerHTML=h9; } } /* (2026-12-13, optimisation multi mobile) seulement quand il change ; (13/12, MULTI ESTHÉTIQUE) « TA PLACE » est dans l'étiquette du haut, au fond opaque : lisible sur le ciel clair sans la plaque de main (sa classe .muPl est celle des cartes de pilotes) */
    const N=el('muSpectNom'),cS=A?E.couleur(A.id):'#00eaff'; if(N._c!==cS){ N._c=cS; N.parentNode.style.setProperty('--tc',cS); } texte(N,A?E.nom(A.id)+' · '+E.rang(i+1):'...');
    const loin=!!(A&&!A.vu),Lo=el('muLoin');
    if(Lo.hidden===loin)Lo.hidden=!loin;
    /* (13/12/2026, pistes SURVIVANT 48 : « une vue classement animée au lieu de l'image figée ») trop loin pour être vu : le classement en direct, les mètres de chacun */
    if(loin){ const h=ecp(E.nom(A.id)+(i===0?' EST TROP LOIN DEVANT':' EST HORS DE VUE'),'#fff') /* (13/12, SURVIVANT FINITIONS TÉL, VU au banc : « INVITE EST TROP LOIN DEVANT » pour le 7e) « devant » pour le premier seulement */+'<div class="muLoinCl">'+l.slice(0,4).map(function(X,j){ return '<div>'+ecp((j+1)+'. '+E.nom(X.id)+' · '+Math.max(0,Math.round(MULTI.distDe(X)))+' M',E.couleur(X.id))+'</div>'; }).join('')+'</div>'+ecp('LA COURSE CONTINUE','#c9bdf0');
      if(Lo._h!==h){ Lo._h=h; Lo.innerHTML=h; } }
    const Nv=el('muSpectNouv'); if(Nv)Nv.hidden=!E.classee;
  };
  /* ===== LE SPECTATEUR PEUT REPARTIR (13/12/2026, pistes SURVIVANT 46 : « un bouton NOUVELLE PARTIE visible tout de suite en spectateur ») =====
     En partie classée, sans attendre la fin : quitter la course (ma place est déjà jugée) et chercher la suivante, comme REJOUER. Le bouton est posé ici
     (pas dans ecrans-multi.html, au lot des écrans) juste avant QUITTER. */
  (function(){ try{ const Q=el('muSpectQuit'); if(!Q||el('muSpectNouv'))return; const b=document.createElement('button'); b.className='pbtn wide pb-gold'; b.id='muSpectNouv'; b.textContent='NOUVELLE PARTIE'; b.hidden=true; Q.parentNode.insertBefore(b,Q); }catch(e){} })();
  /* ===== CE QUI ARRIVE EN COURSE, DANS LE FIL (13/12/2026, pistes SURVIVANT 30, 45, 42, 23) ===== */
  E.bandeauChoc=function(d){
    if(!E.FIL_CHOCS)return; /* (2026-12-13, SURVIVANT FINITIONS TÉL, Sacha : « c'est très cafouillon, beaucoup d'informations à l'écran, essaie de simplifier ») les chocs ne s'écrivent plus (on les sent : secousse, son) ; E.FIL_CHOCS=true les remet */
    if(!d||!d.avec||E.mort||!MULTI.on)return; const n=Date.now(); if(n-(E.chocA||0)<1500&&E.chocAvec===d.avec)return; E.chocA=n; E.chocAvec=d.avec;
    const nm=E.nom(d.avec),c=E.couleur(d.avec);
    const t=d.genre==='belier'?(d.role==='frappe'?'COUP DE BELIER SUR '+nm:nm+' T\'A ENVOYE VOLER'):d.role==='frappee'?nm+' T\'A PERCUTE':d.role==='frappe'?'TU AS PERCUTE '+nm:'COUP D\'EPAULE · '+nm;
    E.annonce(t,1800,c);
  };
  MULTI.sur.choc=(function(av){ return function(d){ if(typeof av==='function')try{ av(d); }catch(e){} try{ E.bandeauChoc(d); }catch(e){} }; })(MULTI.sur.choc);
  MULTI.sur.chanceMu=function(){ E.annonce('SECONDE CHANCE !',2400,'#5ee6ff'); };
  MULTI.sur.aspiration=function(id){ /* (2026-12-13, SURVIVANT FINITIONS TÉL, Sacha : « c'est très cafouillon, beaucoup d'informations à l'écran, essaie de simplifier ») « ASPIRATION · NOM » ne s'écrit plus */ };
  /* (2026-12-13, session JOUABILITÉ ; VERIF-MULTI-MOBILE : « rien à l'écran pendant une coupure réseau ») MON lien coupé en course : la tête du HUD le dit
     (« CONNEXION... », violet, qui clignote) tant que la reprise n'a pas abouti, et le fil annonce la coupure puis le retour. */
  MULTI.sur.lien=function(e){ if(!(MULTI.on&&E.parti)||E.ouvert==='muFin'){ E.horsLigne=false;
      /* (24/12/2026) UNE COUPURE HORS COURSE SE DIT AUSSI : en recherche, sur la grille ou devant « ÉLIMINÉ », tout semblait figé pendant 12 à 50 s */
      if(!MULTI.moi)return; const cp=e==='coupe';
      if(E.ouvert==='muRecherche'){ if(cp){ if(E.rech&&E.rech.trouve)texte(el('muPrepaT'),'ON TE RECONNECTE...'); else texte(el('muRechS'),'ON TE RECONNECTE...'); } }
      else if(E.ouvert==='muFin'&&MULTI.on){ if(cp)texte(el('muFinS'),'Connexion perdue, on te reconnecte...'); else if(e==='ouvert')E.attenteFin(); }
      else if(MULTI.on&&!E.ouvert&&MULTI.D&&MULTI.D.sous)try{ if(cp){ MULTI.D.sous('CONNEXION...',0); E._dSous=true; } else if(e==='ouvert'&&E._dSous){ E._dSous=false; MULTI.D.sous('',0); } }catch(x){}
      return; }
    if(e==='coupe'&&!E.horsLigne){ E.horsLigne=true; E.annonce('CONNEXION PERDUE · ON TE RECONNECTE',4000,'#b58cff'); E.hud(); }
    else if(e==='ouvert'&&E.horsLigne){ E.horsLigne=false; E.annonce('CONNEXION RETABLIE',1800,'#5ee37a'); E.hud(); } };
  MULTI.sur.lienPilote=function(m){ if(!m||!MULTI.on)return; const A=MULTI.autres[m.id]; if(!A||!A.vivant)return; E.hudCle=''; /* (2026-12-13, SURVIVANT FINITIONS TÉL, Sacha : « c'est très cafouillon, beaucoup d'informations à l'écran, essaie de simplifier ») plus de « CONNEXION PERDUE / EST REVENU » au fil : l'icône de lien coupé reste sur sa ligne du classement */ };
  E.spectPas=function(s){ MULTI.spectSuivre(s); el('muLoin').hidden=true; E.spectTexte(); };

  /* ===== L'ESSAI EN UN CLIC (2026-12-12, Sacha : « une page avec un bouton pour voir palier 1, palier 2, palier 3 et voir comment ça se lance à chaque fois ») =====
     `?palier=N` (1 à 30) et `?carte=nuages` règlent ce que l'hôte demande en lançant. Avec `?essai=1` (les liens de la page d'essai du serveur, /essai) :
     dès que l'accueil est là (l'intro passée), le jeu crée une salle au pseudo ESSAI, y met `?bots=` bots (7 par défaut : la salle pleine) et lance. */
  (function(){
    const p=+q('palier'); if(p>=1)MULTI.palierSalle=Math.min(ENGINE_TIERS.length,Math.floor(p));
    const c=q('carte'); if(c&&/^[a-z]{2,20}$/.test(c))MULTI.carteSalle=c;
    /* ===== L'ENTRÉE DIRECTE (2026-12-12, Sacha : « on arrive directement sur le mode survivant, j'ai la flemme de passer par le tutoriel ») =====
       `?survivant=1` : dès que le menu est là, l'écran SURVIVANT (pseudo, CRÉER, REJOINDRE) s'ouvre seul. Le pseudo retenu est remis ; rien n'est créé ni lancé à ta place. */
    if(q('survivant')&&!q('essai')){
      const D=E.direct={vu:0,fait:false};
      const guetD=setInterval(function(){
        D.bloque=(window.__intro!=null||window.__introCouvre===true)?'intro':E.ouvert?'panneau '+E.ouvert:MULTI.on?'course':started?'partie':(TUTO.on||PARK.on||!SAVE.d.tuto)?'ecole':(PLQ&&PLQ.on)?'plaque':(BIENV&&BIENV.on)?'bienvenue':'';
        if(D.bloque)return;
        if(!D.vu){ D.vu=Date.now(); return; } if(Date.now()-D.vu<800)return;
        D.fait=true; clearInterval(guetD); ACTIONS.muSurv();
      },300);
    }
    if(!q('essai'))return;
    const nb=q('bots')==null?7:Math.max(0,Math.min(7,+q('bots')|0));
    const X=E.essai={bots:nb,entre:false,lance:false};
    const guet=setInterval(function(){
      if(X.entre){ clearInterval(guet); return; }
      /* (window.__intro : 'attente' puis 'joue' pendant l'intro, null une fois le menu ouvert — moteur/intro-161.js. L'accueil compte comme l'atelier : garageOn n'est pas un obstacle.) */
      X.bloque=(window.__intro!=null||window.__introCouvre===true)?'intro':E.ouvert?'panneau '+E.ouvert:MULTI.on?'course':started?'partie':(TUTO.on||PARK.on||!SAVE.d.tuto)?'ecole':(PLQ&&PLQ.on)?'plaque':(BIENV&&BIENV.on)?'bienvenue':'';
      if(X.bloque)return;
      if(!X.vuA){ X.vuA=Date.now(); return; } if(Date.now()-X.vuA<1500)return; /* le temps que le menu se pose */
      X.entre=true; clearInterval(guet);
      el('muPseudo').value='ESSAI'; texte(el('muErr1'),''); E.classee=false; E.poseClasse(); E.montre('muEntree'); E.entrer(null);
    },400);
    const salle0=MULTI.sur.salle;
    /* (2026-12-13, session OPTI MÉMOIRE MULTI) le banc enchaîne les parties dans la même page : la partie finie, dbgEssaiEncore() (l'hôte) remet la salle en
       attente, y remplace les bots par des neufs (autres voitures, autres habits, comme une nouvelle recherche) et relance ; dbgEssaiEncore('menu') = MENU */
    window.dbgEssaiEncore=function(q){ if(q==='menu'){ E.sortir(); return 'menu'; } if(!MULTI.moi||!E.salle||E.salle.hote!==MULTI.moi.id)return 'pas hote'; X.lance=false; X.neufs=true; MULTI.retour(); return 'ok'; };
    MULTI.sur.salle=function(m){
      salle0(m);
      if(X.entre&&!X.lance&&m.phase==='attente'&&MULTI.moi&&m.hote===MULTI.moi.id){
        X.lance=true;
        if(X.neufs){ X.neufs=false; for(let i=0;i<8;i++)MULTI.bot(0); }
        for(let i=0;i<X.bots;i++)MULTI.bot(1);
        setTimeout(function(){ if(MULTI.moi&&!MULTI.on)MULTI.lancer(); },700);
      }
    };
  })();

  /* ----- les boutons (un seul écouteur) ----- */
  const ACTIONS={
    muSolo:function(){ /* (24/12) venu du JOUER du garage puis d'une course à plusieurs : la suite gardée (garJouer) ne pouvait plus partir, on restait sur l'écran de mort */
      if(started&&gameOver&&!MENUV.retour&&!garageOn){ let ok9=false; try{ ok9=sfPlayOk(); }catch(e){} if(ok9){ E.suite=null; E.montre(null); goImmersive(); classiqueJouer(); return; } }
      const f=E.suite; E.suite=null; E.montre(null); E.solo=true; try{ if(f)f(); }finally{ E.solo=false; } },
    muSurv:function(){ let p=''; try{ p=localStorage.getItem('cashcarMultiPseudo')||''; }catch(e){} if(!el('muPseudo').value)el('muPseudo').value=p; texte(el('muErr1'),''); E.poseClasse(); E.absentDit(); E.montre('muEntree'); },
    /* (13/12, DEBUG MULTI 3) après une course (soldée : started && gameOver, pas revenu à l'accueil), RETOUR rend l'accueil, pas l'écran de mort de la course */
    muChoixRetour:function(){ E.suite=null; E.montre(null); if(started&&gameOver&&!MENUV.retour)E.versMenu(); },
    muEntreeRetour:function(){ E.attente=false; clearTimeout(E.delai); E.classee=false; MULTI.quitter(); E.montre('muChoix'); },
    muJouerClasse:function(){ E.jouerClasse(); },
    muDefMini:function(){ const P=el('muEntree'),o=!P.classList.contains('muDefOuv'); P.classList.toggle('muDefOuv',o); el('muDefMini').setAttribute('aria-expanded',o?'true':'false'); },
    muPriveOuvre:function(){ if(E.priveVu)E.feuille(true); },
    muFeuilleX:function(){ E.feuille(false); },
    muAnnuler:function(){ if(MULTI.on||(E.rech&&E.rech.trouve))return; /* (13/12, session DEBUG MULTI) PARTIE TROUVÉE : la piste se bâtit déjà, ANNULER (caché) n'est plus possible — Échap y passait et laissait MULTI.on vrai, la course figée */
      E.rechStop(); E.attente=false; clearTimeout(E.delai); E.classee=false; if(MULTI.etatLien==='ouvert'&&MULTI.moi&&E.salle&&E.salle.publique)MULTI.annuler(); else MULTI.quitter(); /* (24/12) lien coupé : rien à attendre du serveur, « CONNEXION PERDUE » surgissait 12 s plus tard */ E.salle=null; E.montre('muEntree'); }, /* la place est rendue au serveur (réponse : MULTI.sur.annule) */
    muReveilSolo:function(){ ACTIONS.muAnnuler(); ACTIONS.muSolo(); }, /* (25/12/2026) voir E.reveil */
    muCreer:function(){ E.classee=false; E.entrer(null); },
    muRejoindre:function(){ const c=String(el('muCode').value||'').toUpperCase().replace(/[^A-Z]/g,''); if(c.length!==4){ texte(el('muErrF'),'Le code fait 4 lettres.'); return; } E.classee=false; E.entrer(c); },
    muPartage:function(){ E.partage(); },
    muPret:function(){ const j=E.moi(); MULTI.pret(!(j&&j.pret)); },
    muLancer:function(){ texte(el('muErr2'),''); E.lancerSalle(); },
    muQuitter:function(){ E.sortir(); },
    muRejouer:function(){
      if(E.classee){ /* une nouvelle recherche, comme dans un vrai jeu en ligne */ try{ m2Rejoue(); }catch(e){} /* (13/12/2026, piste 68) la mission « rejoue N fois de suite » compte aussi les courses Survivant */ MULTI.quitter(); E.salle=null; E.jouerClasse(); return; }
      if(E.salle&&MULTI.moi&&E.salle.hote===MULTI.moi.id)MULTI.retour();
    },
    muMenu:function(){ E.sortir(); },
    muPerduOk:function(){ E.montre(null); if(gameOver)E.versMenu(); },
    muAbandNon:function(){ E.montre(null); },
    muAbandOui:function(){ E.montre(null); /* (12/12) abandonner = une vraie mort : la caisse explose, le serveur l'apprend (cause « abandon »), puis ÉLIMINÉ et le spectateur comme pour toute mort. MULTI.solder() fermait la partie sans rien dire au serveur et ouvrait la machine de fin du solo. */ try{ if(MULTI.on&&started&&!gameOver&&mode!=='boom'){ paused=false; if(!/[?&]sans=[^&]*abandonnet/.test(location.search)){ MULTI._chanceMu=true; CHANCE.inv=0; } /* (24/12/2026) en vol avant la 1re explosion, la seconde chance de la 1re minute (ou son bouclier d'une seconde) prenait l'abandon pour une chute et rattrapait la caisse : on roulait toujours */ explode('abandon'); } }catch(e){ MULTI.solder(); } },
    muSpectG:function(){ E.spectPas(-1); },
    muSpectD:function(){ E.spectPas(1); },
    muSpectQuit:function(){ E.spectStop(); E.sortir(); },
    muSpectNouv:function(){ E.spectStop(); if(E.classee){ MULTI.quitter(); E.salle=null; E.jouerClasse(); } else E.sortir(); } /* (46) */
  };
  E.actions=ACTIONS; /* (bancs : serveur-multi/tests/imprevus.cjs) toucher un bouton sans page */
  R.addEventListener('click',function(e){
    const t=e.target,b=t&&t.closest?t.closest('button'):null;
    e.stopPropagation();
    if(t&&t.id==='muFeuille'){ E.feuille(false); return; } /* un toucher hors de la feuille la referme */
    if(!(b&&b.id==='muDefMini')&&el('muEntree').classList.contains('muDefOuv')){ el('muEntree').classList.remove('muDefOuv'); el('muDefMini').setAttribute('aria-expanded','false'); } /* la carte des défis se referme au moindre autre toucher */
    const k=t&&t.closest?t.closest('[data-cl]'):null; if(k&&k.tagName==='BUTTON'){ E.voirClasse(k.dataset.cl); return; } /* un blason de la progression : sa fiche (gains, durée), la classe ne change pas */
    if(b&&!b.disabled&&!b.classList.contains('off')&&ACTIONS[b.id])ACTIONS[b.id]();
  });
  /* en course à plusieurs, RECOMMENCER (feuille de pause) ramènerait la voiture au départ sans l'éliminer : masqué par le style, et refusé ici au cas où */
  document.addEventListener('click',function(e){ if(MULTI.on&&e.target&&e.target.closest&&e.target.closest('#tPanel [data-a="reset"]')){ e.stopImmediatePropagation(); e.preventDefault(); } },true);
  const champ=el('muCode');
  champ.addEventListener('input',function(){ this.value=String(this.value).toUpperCase().replace(/[^A-Z]/g,'').slice(0,4); texte(el('muErrF'),''); E.code4(); });
  champ.addEventListener('focus',E.code4); champ.addEventListener('blur',E.code4);
  /* un panneau ouvert garde pour lui les gestes et les touches : dessous, le menu et le jeu n'entendent rien (sinon Entrée relançait un solo) */
  for(const t of ['pointerdown','pointerup','mousedown','mouseup','touchstart','touchmove','touchend','wheel','dblclick','contextmenu'])R.addEventListener(t,function(e){ e.stopPropagation(); },{passive:true});
  try{ el('muPseudo').addEventListener('input',E.plaque); }catch(e){}
  /* (13/12, DEBUG MULTI 3) « une course publique quittée en pleine course (appli fermée) a été jugée au lancement » : dit une fois, à l'ouverture de l'entrée */
  E.absentDit=function(){ try{ const a=PILOTE.absentVu; if(a){ PILOTE.absentVu=null; texte(el('muErr1'),'Course quittée en cours : comptée '+E.rang(a.r||a.n)+' ('+(a.d>=0?'+':'−')+Math.abs(a.d)+' pts).'); } }catch(e){} };
  for(const t of ['keydown','keyup','keypress'])window.addEventListener(t,function(e){
    if(!E.ouvert)return;
    /* (13/12, DEBUG MULTI 3) les RELÂCHEMENTS passent : avant, une touche tenue à l'ouverture d'ABANDONNER ? et lâchée dessous restait enfoncée pour le jeu
       (la caisse braquait seule, la nitro tenait) après CONTINUER */
    /* (25/12/2026, équipe ordinateur) LE CHOIX SOLO / SURVIVANT AU CLAVIER : ENTRÉE sur l'accueil l'ouvre, puis ni ENTRÉE ni les flèches n'y faisaient rien ; il fallait tabuler, et le contour ne se voyait pas.
       Au relâcher d'ENTRÉE, le choix se pose sur SOLO, cerclé : ENTRÉE encore = en course ; ← → passe d'un mode à l'autre. Au relâcher, pas à l'ouverture : une ENTRÉE tenue ne lance rien. `?sans=choixclav` = avant */
    const clav=E.ouvert==='muChoix'&&!/[?&]sans=[^&]*choixclav/.test(location.search);
    if(t==='keyup'){ if(clav&&e.key==='Enter'&&!R.contains(document.activeElement))el('muSolo').focus(); return; }
    e.stopImmediatePropagation();
    if(t!=='keydown')return;
    const id=e.target&&e.target.id;
    if(e.key==='Enter'&&id==='muCode'){ e.preventDefault(); ACTIONS.muRejoindre(); }
    else if(e.key==='Enter'&&id==='muPseudo'){ e.preventDefault(); e.target.blur(); }
    else if(e.key==='Escape'){
      if(!el('muFeuille').hidden)E.feuille(false);
      else if(E.ouvert==='muChoix')ACTIONS.muChoixRetour(); else if(E.ouvert==='muEntree')ACTIONS.muEntreeRetour();
      else if(E.ouvert==='muRecherche')ACTIONS.muAnnuler(); else if(E.ouvert==='muAband')ACTIONS.muAbandNon();
      else if(E.ouvert==='muPerdu')el('muPerduOk').click(); else if(E.ouvert==='muFin'&&!e.repeat&&Date.now()-(E.ouvT||0)>500)el('muMenu').click(); /* (2026-12-13) ÉCHAP = l'accueil depuis la fin, OK sur « connexion perdue » */
    }
    else if(clav&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){ e.preventDefault(); el(e.key==='ArrowLeft'?'muSolo':'muSurv').focus(); }
    else if(E.ouvert==='muSpect'&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){ e.preventDefault(); E.spectPas(e.key==='ArrowLeft'?-1:1); }
    /* (2026-12-13, session JOUABILITÉ, l'ordinateur) ENTRÉE = la touche d'or de l'écran (JOUER, REJOUER, CONTINUER, OK) ; jamais ESPACE (c'est le NITRO : on le
       martèle encore quand la fin arrive), jamais une touche tenue, jamais dans la demi-seconde où l'écran s'ouvre. */
    else if(e.key==='Enter'&&!e.repeat&&Date.now()-(E.ouvT||0)>500){
      const B={muEntree:'muJouerClasse',muFin:'muRejouer',muAband:'muAbandNon',muPerdu:'muPerduOk'}[E.ouvert],b=B&&el(B);
      if(b&&(E.ouvert!=='muEntree'||el('muFeuille').hidden)&&!b.hidden&&!b.disabled&&!b.classList.contains('off')&&b.offsetParent!==null){ e.preventDefault(); b.click(); }
    }
  },true);
  /* (2026-12-12, session TÉLÉPHONE) LE CLAVIER DU TÉLÉPHONE : MESURÉ, le champ du pseudo et la plaque restent au-dessus du clavier debout comme couché (ils sont en
     haut de l'écran) ; mais iOS laisse parfois la page remontée une fois le clavier rangé (JOUER coupé en bas) : on la remet en place, comme gameplay/boost-depart.js. */
  for(const id of ['muPseudo','muCode'])try{ el(id).addEventListener('blur',function(){ setTimeout(function(){ try{ window.scrollTo(0,0); }catch(e){} },60); }); }catch(e){}
  /* (13/12/2026, pistes SURVIVANT, lot ÉCRANS) LE CROCHET DES ÉCRANS D'AVANT ET D'APRÈS : dbgMuEcrans() l'état ; dbgMuEcrans('recherche',{joueurs:[…],enLigne,classe}) dessine
     une recherche avec une fausse salle (ping, blason, REVANCHE) ; dbgMuEcrans('quitte') fait partir le dernier arrivé ; dbgMuEcrans('fin',{rang,n,raison,dernier}) l'écran de fin
     avec ses gains (PILOTE.dernier remplacé) ; dbgMuEcrans('rival','PSEUDO') le note comme m'ayant battu. */
  window.dbgMuEcrans=function(k,o){
    o=o||{};
    if(k==='recherche'){
      const moi=MULTI.moi&&MULTI.moi.id||'jMOI'; if(!MULTI.moi)MULTI.moi={id:moi};
      const J=o.joueurs||[{id:moi,pseudo:'TOI'},{id:'b1',pseudo:'THEFALCON',ping:38,classe:'D'},{id:'b2',pseudo:'XX_LEA_XX',ping:112,classe:'C'},{id:'b3',pseudo:'GREG-PRO',ping:176,classe:'D'}];
      E.classee=true; E.rech=E.rech||{t0:Date.now()-7000,vus:{},trouve:false,prepaT:0,prepa:0}; E.salle={code:'ESSA',classe:o.classe||'D',publique:true,phase:'attente',max:8,joueurs:J,enLigne:o.enLigne||1234};
      E.montre('muRecherche'); E.rechSuite(); E.rechQ(''); return {ouvert:E.ouvert,lignes:el('muPlaces').querySelectorAll('.muPl:not(.muVide)').length,revanche:el('muPlaces').querySelectorAll('.muRev').length,ping:el('muPlaces').querySelectorAll('.muPing').length,q:el('muRechQ').textContent,annulerCache:el('muAnnuler').hidden};
    }
    if(k==='quitte'){ const m=E.salle; if(!m)return null; m.joueurs=m.joueurs.slice(0,-1); E.rechSuite(); return el('muRechQ').textContent; }
    if(k==='trouve'){ const m=E.salle; if(!m)return null; while(m.joueurs.length<8)m.joueurs.push({id:'b'+(9+m.joueurs.length),pseudo:'PILOTE'+m.joueurs.length,ping:60}); E.rechSuite(); return {trouve:!!(E.rech&&E.rech.trouve),annulerCache:el('muAnnuler').hidden}; }
    if(k==='rival'){ E.rivalNote([{id:'x',pseudo:String(o||'THEFALCON'),rang:1},{id:'moi',pseudo:'TOI',rang:2}],'moi'); return E.rivaux(); }
    if(k==='fin'){
      const n=o.n||8,rang=o.rang||4,moi='jMOI'; MULTI.moi=MULTI.moi||{id:moi};
      const cl=[]; for(let r=1;r<=n;r++)cl.push(r===rang?{id:MULTI.moi.id,pseudo:'TOI',rang:r,cause:'couperet',dist:900}:{id:'b'+r,pseudo:'PILOTE'+r,rang:r,cause:r===1?null:'chute',dist:2000-r*100});
      E.jgT0=Date.now()-60000; if(o.dernier)try{ PILOTE.dernier=Object.assign({rang:rang,n:n,prime:0,d:0,c0:1,p0:40,c:1,p:44,saut:0,t:Date.now(),defis:[]},o.dernier); }catch(e){}
      E.finRaison=o.raison||'bots_seuls';
      E.finPose({rang:rang,n:n,titre:rang===1?'VICTOIRE !':rang===2||rang===3?'PODIUM !':'COURSE TERMINEE',tc:rang>=1&&rang<=3?null:'#ffffff',phrase:E.finPhrase(cl.find(function(c){ return c.id===MULTI.moi.id; }),n)});
      el('muClassement').innerHTML=cl.map(function(c){ return E.ligne(c,MULTI.moi.id,c.rang===1); }).join('');
      E.montre('muFin'); E.jaugeFin(); E.gains();
      return {titre:el('muFinT').textContent,sous:el('muFinS').textContent,gains:el('muGains').textContent,premier:(el('muClassement').querySelector('.muGagne small')||{}).textContent||''};
    }
    return {ouvert:E.ouvert,finRaison:E.finRaison||'',enLigne:E.enLigne||0,classee:E.classee,rech:E.rech?{trouve:!!E.rech.trouve,tps:el('muRechTps').textContent}:null,
      stats:el('muStats').textContent,defis:el('muDefis').textContent,info:el('muCoupInfo').textContent,jauge:el('muJgE').textContent,err:el('muErr1').textContent,gains:el('muGains').textContent,nCourses:MULTI.nCourses|0};
  };
  /* le crochet de test : ouvrir un panneau tel quel (sans serveur) pour le regarder */
  window.dbgMultiEcran=function(id){
    E.poseClasse();
    if(id==='verdict'){ E.montre(null); E.verdict({rang:5,cause:'couperet'}); return 'verdict'; } /* ÉLIMINÉ, 5e, le couperet */
    E.montre(id||null); if(id==='muChoix')E.scenes(); return E.ouvert;
  };
})();
