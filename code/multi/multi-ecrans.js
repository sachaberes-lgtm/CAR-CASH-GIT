/* ===== LE MULTIJOUEUR, LES ÉCRANS (2026-12-10, Sacha : « quand tu cliques sur le bouton jouer, il y a deux modes qui s'affichent. Le mode solo il est à gauche, le mode survivant il est à droite ») =====
   Le parcours complet, branché sur multi-coeur.js par ses rappels MULTI.sur.*. (2026-12-12, session ÉCRANS) L'habillage (verre, écriture du HUD) est dans css/multi.css ;
   ici, ce qui s'AFFICHE seulement : la couleur de chaque pilote (celle de sa voiture), les places libres de la salle, la colonne de course (couperet, classement en direct), ELIMINE en grand.
     JOUER → CHOISIS TON MODE (SOLO à gauche · SURVIVANT à droite) → pseudo, CRÉER UNE SALLE ou REJOINDRE (code à 4 lettres)
           → LA SALLE (code, voitures, bots, PRÊT, LANCER pour l'hôte) → construction de la piste, décompte → LA COURSE (« EN VIE 5 / 8 »)
           → éliminé : on attend la fin · LA FIN (classement, REJOUER pour l'hôte, MENU).
   La page : page/ecrans-multi.html (#multi). Le style : css/multi.css. `?multi=0` : comme si ce morceau n'existait pas.
   LES TROIS CROCHETS dans le reste du jeu, une ligne chacun, tous sur un JOUER : interface/menu-logo.js (#playBtn, ordinateur),
   moteur/mobile-tactile.js (le JOUER du téléphone), interface/garage-cadrage.js (garJouer, le JOUER de l'atelier). Chacun demande
   `MULTI.choix(suite)` : vrai = l'écran du choix a pris la main, et SOLO rappellera `suite` (le départ d'origine, inchangé).
   Un joueur qui n'a pas fait l'auto-école ne voit pas le choix : son JOUER reste celui d'avant. */
MULTI.choix=null;
(function(){
  const R=document.getElementById('multi');
  if(!R||/[?&]multi=0/.test(location.search))return;
  const E=MULTI.E={ouvert:null,suite:null,solo:false,salle:null,sortis:[],mort:false,parti:false,total:0,vivants:0,minuterie:0,delai:0,filT:0,attente:false};
  const el=function(id){ return document.getElementById(id); };
  const texte=function(n,s){ n.textContent=s; };
  E.botsDits=/[?&]botsdits=1\b/.test(location.search);
  const PANNEAUX=['muChoix','muEntree','muSalle','muCharge','muFin','muPerdu','muAband','muSpect'];
  /* les causes de mort du jeu (mortCause) et celles du serveur ; une cause inconnue s'affiche telle quelle */
  const CAUSES={chute:'chute',air:'chute',vide:'dans le vide',sol:'au sol',paroi:'paroi',facade:'façade',tour:'tour',pic:'pic',glace:'glace',police:'police',arret:'à l\'arrêt',
    /* les morts propres aux cartes (les mêmes clés que la table de l'écran de fin du jeu, moteur/mobile-tactile.js) : un bot enregistré peut mourir de toutes */
    eau:'à l\'eau',lave:'lave',roche:'roche',satellite:'satellite',canyon:'canyon',sable:'sable',oasis:'oasis',obelisque:'obélisque',pyramide:'pyramide',riviere:'rivière',seine:'Seine',arbre:'arbre',poudreuse:'poudreuse',sousbois:'sous-bois',
    couperet:'couperet',deconnexion:'déconnecté',inactif:'inactif',abandon:'abandon',test:'test'};
  const ERREURS={salle_inconnue:'Cette salle n\'existe pas.',salle_pleine:'Cette salle est pleine.',en_course:'La course est déjà partie : attends la suivante.',
    version:'Ta version du jeu est trop ancienne : recharge la page.',pas_assez:'Il faut au moins 2 voitures : invite un ami ou ajoute un bot.',
    refuse:'Seul l\'hôte peut faire ça.',serveur_plein:'Le serveur est plein. Réessaie dans un instant.',ecole:'Termine l\'auto-école avant de jouer en ligne.',deja_en_salle:'Tu es déjà dans une salle.'};

  /* ----- un seul panneau à la fois ; la pastille de course quand on roule ----- */
  E.rafraichir=function(){
    el('muCourse').classList.toggle('on',!!(MULTI.on&&E.parti&&((!E.ouvert&&!E.mort&&!gameOver&&mode!=='boom')||E.ouvert==='muSpect'))); /* la colonne reste à gauche quand on regarde la course ; mort et pas encore spectateur, elle ne passe pas sur l'écran de mort du solo */
    if(!MULTI.on||E.ouvert)R.classList.remove('muPeril');
    document.body.classList.toggle('muCouvre',!!(E.ouvert&&el(E.ouvert).classList.contains('muNuit'))); /* css/multi.css : l'accueil ne transparaît pas sous un panneau de nuit */
    R.hidden=!(E.ouvert||MULTI.on);
    document.body.classList.toggle('muEnCourse',!!MULTI.on); /* css/multi.css : en course à plusieurs, la pause ne propose plus RECOMMENCER */
  };
  E.montre=function(id){ E.ouvert=id||null; for(const p of PANNEAUX)el(p).classList.toggle('on',p===id); E.rafraichir(); };
  E.moi=function(){ const id=MULTI.moi&&MULTI.moi.id,m=E.salle; return (id&&m&&m.joueurs.find(function(j){ return j.id===id; }))||null; };
  E.nom=function(id){ const m=E.salle,j=m&&m.joueurs.find(function(x){ return x.id===id; }); return j?(j.bot&&MULTI.D?MULTI.D.nom(id,j.pseudo):j.pseudo):'?'; }; /* (2026-12-12) un bot porte un vrai pseudo (multi-depart.js : D.nommer), BOT en étiquette */
  E.cellule=function(li,cls,t){ const s=document.createElement('span'); s.className=cls; s.textContent=t; li.appendChild(s); return s; };
  E.rang=function(n){ return n+(n===1?'er':'e'); };
  /* (12/12, session ÉCRANS) la couleur d'un pilote = celle de sa voiture (comme la grille de départ et les étiquettes : multi-depart.js) ; '' si on ne sait pas */
  E.couleur=function(id){
    try{ const m=E.salle,j=m&&m.joueurs.find(function(x){ return x.id===id; }); if(!j)return '';
      const v=(j.bot&&MULTI.D)?MULTI.D.voitureBot(id):j.voiture,c=(CARS[v]||CARS[0]||{}).color;
      return c!=null?'#'+('000000'+(c>>>0).toString(16)).slice(-6):''; }catch(e){ return ''; }
  };
  E.teinte=function(li,id){ const c=E.couleur(id); if(c)li.style.setProperty('--c',c); };
  E.maj=function(t){ return String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase(); }; /* la police pixel en capitales : sans accents, comme le reste du jeu */
  const PX=function(w,h,d,k){ return '<svg class="muPx" width="'+w*k+'" height="'+h*k+'" viewBox="0 0 '+w+' '+h+'" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="'+d+'"/></svg>'; };
  const COURONNE=PX(5,3,'M0 0h1v1H0zM2 0h1v1H2zM4 0h1v1H4zM0 1h5v2H0z',2), BOMBE=PX(5,6,'M3 0h2v1H3zM2 1h1v1H2zM1 2h3v1H1zM0 3h5v2H0zM1 5h3v1H1z',2);
  /* le retour à l'accueil n'existe qu'une fois la partie soldée ; pendant l'explosion (elle dure ~2 s) on attend qu'elle le soit */
  E.versMenu=function(n){
    if(!started||MULTI.on||E.ouvert)return;
    /* comme la maison de l'écran de mort (mobile-tactile.js) : sous le volet, retour à l'accueil puis l'écran titre */
    if(gameOver&&!ecranWipe._on){ try{ ecranWipe(function(){ try{ accueilRetour(); }catch(e){ console.warn('MULTI menu',e); } try{ if(window.__mGo)window.__mGo('home'); }catch(e){} }); }catch(e){ console.warn('MULTI menu',e); } }
    else if((gameOver||mode==='boom')&&(n|0)<12)setTimeout(function(){ E.versMenu((n|0)+1); },400);
  };
  E.sortir=function(){ E.spectStop(); clearInterval(E.minuterie); MULTI.quitter(); if(MULTI.on)MULTI.arreter(); E.salle=null; E.parti=false; E.montre(null); E.versMenu(); };

  /* ----- JOUER : le choix du mode ----- */
  MULTI.choix=function(suite){
    if(E.solo){ E.solo=false; return false; }
    if(E.ouvert)return true;
    /* une partie finie dont on n'est pas revenu à l'accueil (`started` sans `MENUV.retour`) : on repasse par l'atelier pour REJOUER — on ne redemande pas
       le mode à chaque relance, le choix se fait depuis l'accueil */
    if(MULTI.on||(started&&!MENUV.retour)||TUTO.on||PARK.on||!SAVE.d.tuto)return false;
    E.suite=suite; E.montre('muChoix'); return true;
  };

  /* ----- l'entrée : pseudo, créer ou rejoindre ----- */
  E.pseudo=function(){
    const p=String(el('muPseudo').value||'').replace(/\s+/g,' ').trim().slice(0,12).toUpperCase()||'JOUEUR';
    try{ localStorage.setItem('cashcarMultiPseudo',p); }catch(e){}
    return p;
  };
  E.entrer=function(code){
    const p=E.pseudo();
    texte(el('muErr1'),'Connexion…'); E.attente=true;
    if('ontouchstart' in window){ try{ goImmersive(); }catch(e){} }
    clearTimeout(E.delai); E.delai=setTimeout(function(){ if(E.attente&&!MULTI.moi){ E.attente=false; MULTI.quitter(); texte(el('muErr1'),'Serveur injoignable. Vérifie ta connexion et réessaie.'); } },7000);
    if(code)MULTI.rejoindre(code,p); else MULTI.creer(p,PILOTE.nom(PILOTE.etat().c)); /* (12/12, RÉCOMPENSES) la salle prend la classe de son hôte : son couperet en dépend */
  };

  /* ----- la salle ----- */
  E.dessineSalle=function(){
    const m=E.salle,moi=MULTI.moi&&MULTI.moi.id,L=el('muJoueurs'),hote=m.hote===moi,j0=E.moi();
    texte(el('muCodeAff'),m.code); L.textContent=''; try{ if(MULTI.D)MULTI.D.nommer(m.joueurs); }catch(e){}
    m.joueurs.forEach(function(j,i){
      const li=document.createElement('li'); if(j.id===moi)li.className='muMoi'; E.teinte(li,j.id);
      E.cellule(li,'muN',String(i+1)); E.cellule(li,'muNom',(j.bot?E.nom(j.id):j.pseudo));
      if(j.id===m.hote){ const c=E.cellule(li,'muCour',''); c.innerHTML=COURONNE; c.title='HOTE'; }
      /* (12/12, Sacha : « il faut que ça ait l'air d'être des vrais joueurs ») un bot s'affiche comme un joueur prêt ; `?botsdits=1` rend l'étiquette BOT */
      if(j.bot&&E.botsDits)E.cellule(li,'muTag','BOT'); else E.cellule(li,'muTag'+((j.pret||j.bot)?' muOk':''),(j.pret||j.bot)?'PRET':'…');
      L.appendChild(li);
    });
    for(let i=m.joueurs.length;i<m.max;i++){ const li=document.createElement('li'); li.className='muVide'; li.textContent='PLACE LIBRE'; L.appendChild(li); }
    el('muHote').style.display=hote?'':'none'; el('muLancer').style.display=hote?'':'none';
    el('muLancer').disabled=m.joueurs.length<2;
    el('muBotPlus').disabled=m.joueurs.length>=m.max; el('muBotMoins').disabled=!m.joueurs.some(function(j){ return j.bot; });
    el('muPret').classList.toggle('muActif',!!(j0&&j0.pret)); texte(el('muPret'),j0&&j0.pret?'PRET (ANNULER)':'JE SUIS PRET');
    texte(el('muInfo'),m.joueurs.length+' / '+m.max+' voitures · '+(hote&&MULTI.palierSalle>1?'palier '+MULTI.palierSalle+' · ':'')+(hote?'donne ce code à tes amis, ajoute des bots, puis lance la course.':'c\'est l\'hôte qui lance la course.'));
  };

  /* ----- la course ----- */
  /* (2026-12-12) LE COUPERET de la classe : le compte à rebours de la prochaine explosion, à côté de « en vie » */
  E.couperetS=function(){ /* les secondes avant la prochaine explosion ; -1 : pas de couperet en vue */
    const c=MULTI.course&&MULTI.course.couperet; if(!c||!MULTI.course.t0||E.vivants<2)return -1;
    const tc=MULTI.heure()-MULTI.course.t0; if(tc<0)return -1;
    const k=tc<c.premier?0:Math.floor((tc-c.premier)/c.pas)+1;
    return Math.max(0,Math.ceil((c.premier+k*c.pas-tc)/1000));
  };
  E.chrono=function(r){ return Math.floor(r/60)+':'+String(r%60).padStart(2,'0'); };
  E.couperet=function(){ const r=E.couperetS(); return r<0?'':' · COUPERET '+E.chrono(r); };
  /* (12/12, session ÉCRANS) LA COLONNE DE COURSE : la bombe et le chrono du couperet, « EN VIE n / N », puis les vivants dans l'ordre (les autres : MULTI.distDe ; moi : ma pose).
     Le dernier porte la bombe ; à moins de 10 s il clignote en rouge, et si c'est moi le bord de l'écran bat. La liste n'est redessinée que si l'ordre change. */
  E.rangsHUD=function(danger){
    const L=el('muRangs'),moi=MULTI.moi&&MULTI.moi.id; let l=[];
    try{ l=MULTI.suivables().map(function(A){ return {id:A.id,d:MULTI.distDe(A)}; }); }catch(e){}
    if(moi&&!E.mort)l.push({id:moi,d:(MULTI._base||0)+(MULTI._sMax||0)});
    l.sort(function(a,b){ return b.d-a.d; });
    const der=l.length>1?l[l.length-1].id:null;
    R.classList.toggle('muPeril',!!(danger&&der&&der===moi&&!E.ouvert));
    const sig=l.map(function(x){ return x.id; }).join(',');
    if(sig===E.rangsSig)return; E.rangsSig=sig; L.textContent='';
    l.forEach(function(x,i){
      const li=document.createElement('li'); li.className=(x.id===moi?'muMoi':'')+(x.id===der?' muDer':''); E.teinte(li,x.id);
      E.cellule(li,'muR',String(i+1)); E.cellule(li,'muPip',''); E.cellule(li,'muNomR',E.maj(E.nom(x.id)));
      if(x.id===der){ const b=E.cellule(li,'muBo',''); b.innerHTML=BOMBE; }
      L.appendChild(li);
    });
  };
  E.vie=function(){
    const r=E.couperetS(),danger=r>=0&&r<=10;
    texte(el('muVie'),'EN VIE '+E.vivants+' / '+E.total); texte(el('muCoup'),r<0?'':E.chrono(r));
    el('muCourse').classList.toggle('muDanger',danger);
    try{ E.rangsHUD(danger); }catch(e){}
    if(E.ouvert==='muSpect')E.spectTexte(); E.rafraichir();
  };
  E.decompte=function(){
    const r=(MULTI.on&&MULTI.course&&MULTI.course.t0)?MULTI.course.t0-MULTI.heure():0;
    if(r<=0){ clearInterval(E.minuterie); E.parti=true; if(E.ouvert==='muCharge')E.montre(null); E.vie(); E.minuterie=setInterval(function(){ if(MULTI.on)E.vie(); else clearInterval(E.minuterie); },250); return; }
    texte(el('muCompte'),String(Math.ceil(r/1000)));
  };
  /* (12/12, session ÉCRANS) ELIMINE en belles lettres au moment où JE sors : la place en or, la cause en petit ; il s'efface seul (le spectateur ou le classement prend la suite) */
  E.verdict=function(m){
    if(gameOver)return; /* l'écran PERDU du solo est déjà là (le serveur a confirmé tard, VU après un abandon) : on n'écrit pas par-dessus */
    const V=el('muVerdict'),c=m.cause==='couperet'?'LE COUPERET T\'A EU':m.cause?E.maj(CAUSES[m.cause]||m.cause):'';
    texte(V.children[0],'ELIMINE'); texte(V.children[1],m.rang?E.rang(m.rang):''); texte(V.children[2],c);
    V.classList.remove('on'); void V.offsetWidth; V.classList.add('on'); E.verdictA=Date.now();
    clearTimeout(E.verdictT); E.verdictT=setTimeout(function(){ V.classList.remove('on'); },2600);
  };
  E.annonce=function(t){ const f=el('muFil'); texte(f,t); f.classList.add('on'); clearTimeout(E.filT); E.filT=setTimeout(function(){ f.classList.remove('on'); },2500); };

  /* ----- la fin : en attente (éliminé, la course continue) puis le classement ----- */
  E.ligne=function(L,c,moi,vainqueur){
    const li=document.createElement('li'); li.className=(c.id===moi?'muMoi':'')+(c.rang===1?' muUn':''); E.teinte(li,c.id);
    E.cellule(li,'muN',E.rang(c.rang)); E.cellule(li,'muPip',''); E.cellule(li,'muNom',c.bot&&MULTI.D?MULTI.D.nom(c.id,c.pseudo):(c.pseudo||E.nom(c.id)));
    if(c.bot&&E.botsDits)E.cellule(li,'muTag','BOT');
    if(c.dist!=null)E.cellule(li,'muTag',c.dist+' m');
    if(vainqueur)E.cellule(li,'muTag muOrT','SURVIVANT'); else if(c.cause)E.cellule(li,'muTag muCa',CAUSES[c.cause]||c.cause);
    L.appendChild(li);
  };
  E.boutonRejouer=function(){
    const b=el('muRejouer'),hote=!!(E.salle&&MULTI.moi&&E.salle.hote===MULTI.moi.id);
    b.style.display=MULTI.on?'none':''; b.disabled=!hote; texte(b,hote?'REJOUER':'L\'HOTE RELANCE…');
  };
  E.attenteFin=function(){
    const moi=MULTI.moi&&MULTI.moi.id,L=el('muClassement'),mien=E.sortis.find(function(s){ return s.id===moi; });
    texte(el('muFinT'),'ELIMINE'); el('muFin').dataset.e='elimine'; el('muFin').classList.remove('muTard');
    texte(el('muFinS'),(mien?'Tu finis '+E.rang(mien.rang)+' sur '+E.total+'. ':'')+'La course continue : '+E.vivants+' en vie.');
    L.textContent=''; E.sortis.slice().sort(function(a,b){ return a.rang-b.rang; }).forEach(function(s){ E.ligne(L,s,moi,false); });
    E.boutonRejouer(); E.montre('muFin');
  };

  /* ----- ce que dit le cœur ----- */
  MULTI.sur.salle=function(m){
    E.salle=m; E.attente=false; clearTimeout(E.delai);
    if(m.phase==='attente'&&!MULTI.on){ if(E.ouvert!=='muSalle')texte(el('muErr2'),''); E.dessineSalle(); E.montre('muSalle'); }
    else if(E.ouvert==='muFin'&&!MULTI.on)E.boutonRejouer();
  };
  MULTI.sur.chargement=function(m){
    clearInterval(E.minuterie); E.mort=false; E.parti=false; E.sortis=[]; E.total=m.ordre.length; E.vivants=E.total;
    E.rangsSig=null; E.verdictA=0; el('muRangs').textContent=''; texte(el('muCoup'),''); el('muVerdict').classList.remove('on');
    texte(el('muChargeT'),'CONSTRUCTION DE LA PISTE…'); texte(el('muCompte'),''); E.montre('muCharge');
    try{ if(MULTI.D)MULTI.D.charge(m); }catch(e){ console.warn('MULTI grille',e); } /* (2026-12-12) la grille des pilotes sur l'écran de chargement (multi-depart.js) */
  };
  MULTI.sur.depart=function(){ texte(el('muChargeT'),'EN ATTENTE DES AUTRES…'); E.rafraichir(); };
  MULTI.sur.presente=function(){ if(E.ouvert==='muCharge')E.montre(null); }; /* (2026-12-12) ma piste tourne : la présentation de la grille prend l'écran (multi-depart.js) */
  MULTI.sur.feu=function(){ texte(el('muChargeT'),'DEPART DANS'); clearInterval(E.minuterie); E.minuterie=setInterval(E.decompte,100); E.decompte(); };
  MULTI.sur.elimine=function(m){
    const moi=MULTI.moi&&MULTI.moi.id;
    E.vivants=m.vivants; E.sortis.push({id:m.id,rang:m.rang,cause:m.cause});
    if(m.id===moi){ E.mort=true; if(E.ouvert==='muAband')E.montre(null); try{ E.verdict(m); }catch(e){} setTimeout(function(){ if(MULTI.on&&E.mort)E.spectateur(0); },1500); }
    else{ E.annonce(E.maj(E.nom(m.id))+' ELIMINE'); if(E.ouvert==='muFin'&&MULTI.on)E.attenteFin(); }
    E.vie();
  };
  MULTI.sur.fin=function(m){
    clearInterval(E.minuterie); E.spectStop();
    const moi=MULTI.moi&&MULTI.moi.id,cl=m.classement,mien=cl.find(function(c){ return c.id===moi; }),L=el('muClassement');
    texte(el('muFinT'),mien&&mien.rang===1?'VICTOIRE !':'COURSE TERMINEE'); el('muFin').dataset.e=mien&&mien.rang===1?'victoire':'fin';
    /* (12/12, session ÉCRANS) la course finie à l'instant où je sors (plus d'humain en vie) : ELIMINE a le temps de claquer, le classement fond dessous 1,7 s après (css : .muTard) */
    const tard=!!(E.verdictA&&Date.now()-E.verdictA<1700&&el('muVerdict').classList.contains('on')); el('muFin').classList.toggle('muTard',tard); if(!tard)el('muVerdict').classList.remove('on');
    texte(el('muFinS'),mien?'Tu finis '+E.rang(mien.rang)+' sur '+cl.length+'.':'');
    L.textContent=''; cl.forEach(function(c){ E.ligne(L,c,moi,c.rang===1); });
    E.boutonRejouer(); E.montre('muFin');
  };
  MULTI.sur.erreur=function(c){
    const t=ERREURS[c]||('Erreur : '+c);
    E.attente=false; clearTimeout(E.delai);
    if(E.ouvert==='muSalle')texte(el('muErr2'),t);
    else{ texte(el('muErr1'),t); if(E.ouvert==='muCharge'){ clearInterval(E.minuterie); E.montre('muEntree'); } }
  };
  MULTI.sur.perdu=function(){
    clearInterval(E.minuterie); clearTimeout(E.delai); E.attente=false; E.parti=false; E.salle=null;
    texte(el('muPerduS'),(started&&!gameOver)?'La salle n\'est plus joignable. Ta partie continue en solo.':'La salle n\'est plus joignable.');
    E.montre('muPerdu');
  };

  /* ----- (2026-12-12) PAS DE PAUSE : « ABANDONNER ? », la course continue derrière ----- */
  MULTI.sur.abandon=function(){ if(!E.ouvert&&!E.mort)E.montre('muAband'); };
  /* ----- (2026-12-12) ÉLIMINÉ, ON REGARDE LA COURSE (multi-coeur.js : MULTI.camSpect) ----- */
  E.spectateur=function(n){
    if(!MULTI.on||!E.mort)return;
    if(!gameOver){ if((n|0)<75)setTimeout(function(){ E.spectateur((n|0)+1); },400); return; } /* l'explosion d'abord (12/12, VU : après un abandon, la SERIE DE CONNEXION du solo retarde la fin de partie de plus de 5 s et on restait sans spectateur : on patiente 30 s) */
    if(!MULTI.suivables().length){ E.attenteFin(); return; }
    E.overlayAvant=overlay.style.display; overlay.style.display='none'; /* l'écran de mort du solo se range : on voit la course */
    MULTI.spectDebut(); E.spectTexte(); E.montre('muSpect');
  };
  E.spectStop=function(){
    if(!MULTI.spect&&E.overlayAvant==null)return;
    MULTI.spectFin(); if(E.overlayAvant!=null){ overlay.style.display=E.overlayAvant||'flex'; E.overlayAvant=null; }
  };
  E.spectTexte=function(){
    const moi=MULTI.moi&&MULTI.moi.id,mien=E.sortis.find(function(s){ return s.id===moi; }),l=MULTI.suivables();
    const S=MULTI.spect,i=S?l.findIndex(function(A){ return A.id===S.id; }):-1;
    /* (12/12, session ÉCRANS) « EN VIE » et le couperet se lisent dans la colonne de gauche, restée à l'écran : ici, qui on regarde et sa propre place */
    const S2=el('muSpectS'); S2.textContent=''; if(mien){ S2.appendChild(document.createTextNode('TA PLACE : ')); const b=document.createElement('b'); b.textContent=E.rang(mien.rang); S2.appendChild(b); S2.appendChild(document.createTextNode(' SUR '+E.total)); }
    texte(el('muSpectNom'),i<0?'SPECTATEUR':E.maj(l[i].pseudo||E.nom(l[i].id))+' · '+E.rang(i+1));
    el('muSpectNom').previousElementSibling.classList.toggle('muSans',i<0);
  };
  E.spectPas=function(s){ MULTI.spectSuivre(s); E.spectTexte(); };
  /* ===== L'ESSAI EN UN CLIC (2026-12-12, Sacha : « une page avec un bouton pour voir palier 1, palier 2, palier 3 et voir comment ça se lance à chaque fois ») =====
     `?palier=N` (1 à 30) et `?carte=nuages` règlent ce que l'hôte demande en lançant. Avec `?essai=1` (les liens de la page d'essai du serveur, /essai) :
     dès que l'accueil est là (l'intro passée), le jeu crée une salle au pseudo ESSAI, y met `?bots=` bots (7 par défaut : la salle pleine) et lance. */
  (function(){
    const q=function(n){ const r=new RegExp('[?&]'+n+'=([^&]*)').exec(location.search); return r?decodeURIComponent(r[1]):null; };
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
      el('muPseudo').value='ESSAI'; texte(el('muErr1'),''); E.montre('muEntree'); E.entrer(null);
    },400);
    const salle0=MULTI.sur.salle;
    MULTI.sur.salle=function(m){
      salle0(m);
      if(X.entre&&!X.lance&&m.phase==='attente'&&MULTI.moi&&m.hote===MULTI.moi.id){
        X.lance=true;
        for(let i=0;i<X.bots;i++)MULTI.bot(1);
        setTimeout(function(){ if(MULTI.moi&&!MULTI.on)MULTI.lancer(); },700);
      }
    };
  })();

  /* ----- les boutons (un seul écouteur) ----- */
  const ACTIONS={
    muSolo:function(){ const f=E.suite; E.suite=null; E.montre(null); E.solo=true; try{ if(f)f(); }finally{ E.solo=false; } },
    muSurv:function(){ let p=''; try{ p=localStorage.getItem('cashcarMultiPseudo')||''; }catch(e){} if(!el('muPseudo').value)el('muPseudo').value=p; texte(el('muErr1'),''); E.montre('muEntree'); },
    muChoixRetour:function(){ E.suite=null; E.montre(null); },
    muEntreeRetour:function(){ E.attente=false; clearTimeout(E.delai); MULTI.quitter(); E.montre('muChoix'); },
    muCreer:function(){ E.entrer(null); },
    muRejoindre:function(){ const c=String(el('muCode').value||'').toUpperCase().replace(/[^A-Z]/g,''); if(c.length!==4){ texte(el('muErr1'),'Le code fait 4 lettres.'); return; } E.entrer(c); },
    muBotPlus:function(){ MULTI.bot(1); },
    muBotMoins:function(){ MULTI.bot(-1); },
    muPret:function(){ const j=E.moi(); MULTI.pret(!(j&&j.pret)); },
    muLancer:function(){ texte(el('muErr2'),''); MULTI.lancer(); },
    muQuitter:function(){ E.sortir(); },
    muRejouer:function(){ MULTI.retour(); },
    muMenu:function(){ E.sortir(); },
    muPerduOk:function(){ E.montre(null); if(gameOver)E.versMenu(); },
    muAbandNon:function(){ E.montre(null); },
    muAbandOui:function(){ E.montre(null); MULTI.solder(); },
    muSpectG:function(){ E.spectPas(-1); },
    muSpectD:function(){ E.spectPas(1); },
    muSpectQuit:function(){ E.spectStop(); E.sortir(); }
  };
  R.addEventListener('click',function(e){
    const b=e.target&&e.target.closest?e.target.closest('button'):null;
    e.stopPropagation();
    if(b&&!b.disabled&&ACTIONS[b.id])ACTIONS[b.id]();
  });
  /* en course à plusieurs, RECOMMENCER (feuille de pause) ramènerait la voiture au départ sans l'éliminer : masqué par le style, et refusé ici au cas où */
  document.addEventListener('click',function(e){ if(MULTI.on&&e.target&&e.target.closest&&e.target.closest('#tPanel [data-a="reset"]')){ e.stopImmediatePropagation(); e.preventDefault(); } },true);
  el('muCode').addEventListener('input',function(){ this.value=String(this.value).toUpperCase().replace(/[^A-Z]/g,'').slice(0,4); });
  /* un panneau ouvert garde pour lui les gestes et les touches : dessous, le menu et le jeu n'entendent rien (sinon Entrée relançait un solo) */
  for(const t of ['pointerdown','pointerup','mousedown','mouseup','touchstart','touchmove','touchend','wheel','dblclick','contextmenu'])R.addEventListener(t,function(e){ e.stopPropagation(); },{passive:true});
  for(const t of ['keydown','keyup','keypress'])window.addEventListener(t,function(e){
    if(!E.ouvert)return;
    e.stopImmediatePropagation();
    if(t!=='keydown')return;
    const id=e.target&&e.target.id;
    if(e.key==='Enter'&&id==='muCode'){ e.preventDefault(); ACTIONS.muRejoindre(); }
    else if(e.key==='Enter'&&id==='muPseudo'){ e.preventDefault(); e.target.blur(); }
    else if(e.key==='Escape'){ if(E.ouvert==='muChoix')ACTIONS.muChoixRetour(); else if(E.ouvert==='muEntree')ACTIONS.muEntreeRetour(); else if(E.ouvert==='muAband')ACTIONS.muAbandNon(); }
    else if(E.ouvert==='muSpect'&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){ e.preventDefault(); E.spectPas(e.key==='ArrowLeft'?-1:1); }
  },true);
})();
