/* ===== LA MODÉRATION DU SURVIVANT (2026-12-15, Sacha : « ajoute le filtre, le signalement et le blocage quelque part, tu l'intègres bien dans l'app ; tu mets
   tous les trucs qu'ils veulent pour que ça soit parfait ») — la règle 1.2 d'Apple (le contenu des joueurs : ici le PSEUDO, seul texte qu'un joueur montre aux autres) :
   · LES RÈGLES : la 1re fois qu'on entre en ligne, une fenêtre les montre (tolérance zéro, signaler, bloquer, suivi sous 24 h, l'adresse de contact) : J'ACCEPTE ou rien.
     Accepté une fois sur l'appareil (localStorage `cashcarMultiRegles`) ; le bouton au cadenas de l'écran SURVIVANT les rouvre, avec la liste des pilotes bloqués.
   · LE FILTRE : un pseudo insultant, haineux ou sexuel est refusé avant même d'entrer (« CE PSEUDO N'EST PAS AUTORISÉ ») ; le serveur refait le même contrôle
     (serveur-multi/moderation.cjs : MÊMES LISTES, vérifiées par serveur-multi/tests/moderation.cjs) et un pseudo reçu qui ne passe pas s'affiche JOUEUR.
   · SIGNALER / BLOQUER : toucher un autre pilote (la recherche, la salle privée, le classement) ouvre SIGNALER · BLOQUER. Signaler envoie `signaler{id,raison}` au
     serveur (journal + webhook de Sacha, suivi sous 24 h) et bloque aussi. Un pilote bloqué s'appelle BLOQUE sur cet appareil, partout (`cashcarMultiBloques`,
     les pseudos réduits, 200 au plus) ; la fenêtre des règles permet de le débloquer.
   · L'EXCLUSION : le serveur répond `erreur{code:'exclu'}` à un joueur exclu (trois signalements de trois joueurs en 24 h).
   Rien n'est envoyé d'autre que le signalement lui-même. `dbgModeration()` : l'état ; `dbgModeration('regles')` rouvre les règles. */
const MODER={
  /* ⚠ LES MÊMES LISTES QUE serveur-multi/moderation.cjs (tests/moderation.cjs le vérifie) */
  MOTS:['ENCULE','SALOPE','SALAUD','PUTAIN','NIKTAMER','NIKSAMER','BATARD','CONARD','CONASE','TAPETE','GOUINE','NEGRE','BOUGNOUL','BICOT','YOUPIN',
  'NAZI','HITLER','SIEGHEIL','FUCK','SHIT','BITCH','CUNT','PUSY','WHORE','SLUT','NIGA','NIGER','NEGRO','FAGOT','RETARDED','PORN','PENIS','VAGIN','BRANLE','TEUB','COUILE',
  'MERDE','PEDOPHIL','PEDOFIL','ASHOLE','DICKHEAD','JIHAD','TERORIST','KILYOURSELF','SUICIDE','ENFOIRE','TRISOMIQUE','CHINETOQUE','SODOMI','PARTOUZE'],
  SEULS:['CON','CONE','PUTE','BITE','CUL','FDP','NTM','TG','FAG','DICK','COCK','RAPE','VIOL','SEX','SEXE','ANAL','KYS','PD','CHATE','SUCE','NEG','NIK','ISIS','NIQUE','PEDALE','MONGOLE'],
  LEET:{'0':'O','1':'I','3':'E','4':'A','5':'S','7':'T','8':'B','@':'A','$':'S','!':'I','|':'I','€':'E'},
  CONTACT:'16180contact@gmail.com',
  get MASQUE(){ return typeof LANG!=='undefined'&&LANG==='en'?'BLOCKED':'BLOQUE'; }, /* (24/12/2026) dans la langue du téléphone : les pseudos ne passent pas par le traducteur (MU_NOMS) */
  ids:new Set(),      /* les ids (de cette salle) des pilotes bloqués ou au pseudo refusé */
  idCle:new Map(),     /* id → pseudo réduit, pour débloquer le bon */
  moi:null,            /* mon id dans la salle qui s'ouvre (« bienvenue »), connu avant MULTI.moi */
  DEFAUT:{JOUEUR:1,PLAYER:1}, /* le pseudo de qui n'a rien écrit : il ne désigne personne */
  bloques:null,       /* les pseudos réduits bloqués (sur l'appareil) */
  envoyes:0
};
MODER.forme=function(s){ const L=MODER.LEET; return String(s==null?'':s).normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase().replace(/[0-9@$!|€]/g,function(c){ return L[c]||c; }); };
MODER.reduit=function(s){ return s.replace(/[^A-Z]/g,'').replace(/(.)\1+/g,'$1'); };
MODER.sale=function(p){
  if(!MODER._m){ MODER._m=MODER.MOTS.map(MODER.reduit); MODER._s=new Set(MODER.SEULS.map(MODER.reduit)); }
  const f=MODER.forme(p),tout=MODER.reduit(f);
  if(!tout)return false;
  for(const m of MODER._m)if(tout.indexOf(m)>=0)return true;
  if(MODER._s.has(tout))return true;
  for(const morceau of f.split(/[^A-Z]+/)){ const r=MODER.reduit(morceau); if(r&&MODER._s.has(r))return true; }
  return false;
};
/* ===== UN PILOTE SANS PSEUDO SE BLOQUE SEUL (24/12/2026, relecture : « bloquer un JOUEUR bloque tous les autres, et parfois soi-même ») =====
   JOUEUR (PLAYER en anglais) est le pseudo de qui n'a rien écrit, d'un pseudo refusé, et de bien des bots. Le garder sur l'appareil masquait donc tous ceux-là, dans toutes les
   salles. Il n'a plus de clé : un tel pilote se bloque par son id, pour cette salle ; une clé gardée par une version d'avant est ignorée (MODER.liste).
   `?sans=blocageid` = avant (et la mémoire des ids d'une salle à l'autre, voir MULTI.recu plus bas). */
MODER.PAR_ID=!/[?&]sans=[^&]*blocageid/.test(location.search);
MODER.cle=function(p){ const k=MODER.reduit(MODER.forme(p)); return MODER.PAR_ID&&MODER.DEFAUT[k]===1?'':k; };
MODER.liste=function(){
  if(!MODER.bloques){ let L=[]; try{ L=JSON.parse(localStorage.getItem('cashcarMultiBloques')||'[]'); }catch(e){} MODER.bloques=Array.isArray(L)?L.filter(function(x){ return x&&typeof x.k==='string'&&!(MODER.PAR_ID&&MODER.DEFAUT[x.k]===1); }).slice(-200):[]; }
  return MODER.bloques;
};
MODER.garde=function(){ try{ localStorage.setItem('cashcarMultiBloques',JSON.stringify(MODER.liste().slice(-200))); }catch(e){} };
MODER.estBloque=function(p){ const k=MODER.cle(p); return !!k&&MODER.liste().some(function(x){ return x.k===k; }); };
MODER.bloquer=function(id,p){ const k=MODER.cle(p); if(id){ MODER.ids.add(id); MODER.idCle.set(id,k); } if(!k||MODER.estBloque(p))return; MODER.liste().push({k:k,n:String(p).slice(0,12)}); MODER.garde(); };
MODER.debloquer=function(k){ MODER.bloques=MODER.liste().filter(function(x){ return x.k!==k; }); MODER.garde(); MODER.idCle.forEach(function(v,id){ if(v===k){ MODER.ids.delete(id); MODER.idCle.delete(id); } }); };
/* débloquer CE pilote : par son pseudo s'il en a un, sinon lui seul (deux JOUEUR bloqués ont la même absence de clé) */
MODER.debloquerId=function(id,p){ const k=MODER.idCle.get(id)||MODER.cle(p); if(k)MODER.debloquer(k); MODER.ids.delete(id); MODER.idCle.delete(id); };
MODER.reglesOk=function(){ try{ return localStorage.getItem('cashcarMultiRegles')==='1'; }catch(e){ return false; } };

/* LES PSEUDOS REÇUS : masqués AVANT que le reste du jeu ne les lise (la salle, la grille, les étiquettes, le classement, les plaques) */
/* (24/12/2026, partie jouée au banc : un rival s'appelait « TOI », le mot que le jeu pose sur MA carte et dans les annonces : « TOI 170 M » flottait sur une autre caisse, « 4e TOI » n'était pas moi)
   un autre pilote nommé TOI, MOI, YOU ou ME s'affiche JOUEUR. `?sans=toirival` = avant */
MODER.TOI_NET=!/[?&]sans=[^&]*toirival/.test(location.search);
MODER.masqueJ=function(j){
  if(!j||typeof j!=='object'||typeof j.pseudo!=='string')return;
  if(LANG==='en'&&j.pseudo==='JOUEUR')j.pseudo='PLAYER'; /* (24/12/2026) le pseudo de qui n'a rien écrit, dans la langue du téléphone qui l'affiche */
  if(j.id===(MODER.PAR_ID&&MODER.moi?MODER.moi:MULTI.moi&&MULTI.moi.id))return;
  if(MODER.ids.has(j.id)||MODER.estBloque(j.pseudo)){ MODER.ids.add(j.id); if(!MODER.idCle.has(j.id))MODER.idCle.set(j.id,MODER.cle(j.pseudo)); j.vraiPseudo=j.pseudo; j.pseudo=MODER.MASQUE; return; }
  if(MODER.sale(j.pseudo)||(MODER.TOI_NET&&/^\s*(TOI|MOI|YOU|ME)\s*$/i.test(j.pseudo))){ j.pseudo=MT('JOUEUR'); }
};
MODER.masque=function(m){
  const L=[m.joueurs,m.classement,m.ordre,m.salle&&m.salle.joueurs];
  for(const l of L)if(Array.isArray(l))for(const j of l)MODER.masqueJ(j);
};
{ const recu0=MULTI.recu;
  MULTI.recu=function(m){
    try{ if(m&&m.t==='signale')return;
      /* (24/12/2026) UNE AUTRE SALLE : le serveur y renumérote les pilotes (j1, j2, j3…). Les ids bloqués ici masquaient ensuite un innocent dans chaque salle : ils s'oublient,
         sauf à la reprise de la même salle après une coupure. Et « bienvenue » dit qui je suis : MULTI.moi, posé après, ferait masquer ma propre place. */
      if(m&&m.t==='bienvenue'&&MODER.PAR_ID){ if(!(m.reprise&&MULTI.moi&&m.salle&&MULTI.moi.code===m.salle.code)){ MODER.ids.clear(); MODER.idCle.clear(); } MODER.moi=m.id||null; }
      MODER.masque(m); }catch(e){}
    return recu0.apply(this,arguments);
  }; }
/* le nom qu'on lit d'un pilote (les bots ont un nom tiré par multi-depart.js) : bloqué = BLOQUE */
if(MULTI.D&&typeof MULTI.D.nom==='function'){ const nom0=MULTI.D.nom; MULTI.D.nom=function(id){ return MODER.ids.has(id)?MODER.MASQUE:nom0.apply(this,arguments); }; }
{ const E=MULTI.E;
  if(E){
    const pn0=E.pn; E.pn=function(j){ return j&&MODER.ids.has(j.id)?MODER.MASQUE:pn0.apply(this,arguments); };
    /* LA PORTE D'ENTRÉE : le pseudo passe le filtre, les règles sont acceptées — puis seulement la partie classée ou la salle */
    const erreur=function(t){ const z=E.errZone&&E.errZone(); if(z)z.textContent=t; };
    const porte=function(suite){
      const champ=document.getElementById('muPseudo'),p=String(champ&&champ.value||'');
      if(MODER.sale(p)){ erreur('Ce pseudo n\'est pas autorisé. Choisis-en un autre.'); try{ hap(10); }catch(e){} if(champ){ champ.value=''; try{ champ.dispatchEvent(new Event('input')); }catch(e){} } return; }
      erreur('');
      if(MODER.reglesOk())return suite();
      MODER.regles(true).then(function(ok){ if(ok)suite(); });
    };
    const jc0=E.jouerClasse; E.jouerClasse=function(){ const a=arguments,me=this; porte(function(){ jc0.apply(me,a); }); };
    const en0=E.entrer; E.entrer=function(){ const a=arguments,me=this; porte(function(){ en0.apply(me,a); }); };
    /* l'erreur « exclu » du serveur */
    const err0=MULTI.sur&&MULTI.sur.erreur;
    if(err0)MULTI.sur.erreur=function(c){
      if(c==='exclu'){ try{ E.attente=false; clearTimeout(E.delai); if(E.rechStop)E.rechStop(); E.classee=false; MULTI.quitter(); E.salle=null; E.montre('muEntree'); }catch(e){}
        erreur('Tu as été exclu du mode en ligne pour 24 h après plusieurs signalements.'); return; }
      return err0.apply(this,arguments);
    };
  }
}

/* ===== LES FENÊTRES (la fenêtre du jeu, modale(), passée AU-DESSUS des écrans du multi le temps de la question) ===== */
Object.assign(I18N,{'LES REGLES DU MODE EN LIGNE':'ONLINE RULES',"J'ACCEPTE":'I AGREE','ANNULER':'CANCEL','FERMER':'CLOSE','SIGNALER':'REPORT','BLOQUER':'BLOCK','DEBLOQUER':'UNBLOCK',
  'PSEUDO INSULTANT':'OFFENSIVE NAME','TRICHE':'CHEATING','AUTRE':'OTHER','POURQUOI LE SIGNALER ?':'WHY REPORT THIS DRIVER?','SIGNALEMENT ENVOYE':'REPORT SENT','PILOTES BLOQUES':'BLOCKED DRIVERS',
  'Que veux-tu faire ?':'What do you want to do?',
  'Merci. Le signalement est arrivé : il est examiné sous 24 h, et ce pilote est bloqué sur ton téléphone.':'Thank you. Your report was received: it is reviewed within 24 hours, and this driver is now blocked on your phone.',
  'Ce pilote ne s\'affichera plus que sous le nom BLOQUE sur ton téléphone.':'This driver will only be shown as BLOCKED on your phone.',
  'La partie est fermée : le signalement n\'a pas pu partir. Ce pilote est bloqué sur ton téléphone.':'The race is closed: the report could not be sent. This driver is blocked on your phone.',
  'Aucun pilote bloqué.':'No blocked drivers.'});
MODER.texteRegles=function(){
  const EN=typeof LANG!=='undefined'&&LANG==='en';
  return EN?'Play fair. Tolerance is zero for offensive, hateful, sexual or targeted names, and for abuse of other players.\n\n'+
    '• Tap a driver (search, room, ranking) to REPORT or BLOCK them.\n• Every report is reviewed within 24 hours: offending names are removed and abusive players are banned from online play.\n'+
    '• Names are filtered automatically.\n• Empty spots are filled with computer drivers.\n\nContact: '+MODER.CONTACT
  :'Joue fair-play. Tolérance zéro pour les pseudos insultants, haineux, sexuels ou qui visent quelqu\'un, et pour le harcèlement des autres joueurs.\n\n'+
    '• Touche un pilote (recherche, salle, classement) pour le SIGNALER ou le BLOQUER.\n• Chaque signalement est examiné sous 24 h : le pseudo fautif est retiré et le joueur abusif est exclu du mode en ligne.\n'+
    '• Les pseudos sont filtrés automatiquement.\n• L\'ordinateur prend les places vides.\n\nContact : '+MODER.CONTACT;
};
/* modale() rend {v,texte,coche} : on ne garde que v */
MODER.fenetre=function(o){
  const H=document.documentElement; H.classList.add('muModale');
  return modale(o).then(function(r){ H.classList.remove('muModale'); return r&&typeof r==='object'?r.v:r; },function(e){ H.classList.remove('muModale'); throw e; });
};
/* les règles ; `demande` = la 1re entrée (J'ACCEPTE / ANNULER) ; sinon la consultation (avec les pilotes bloqués) */
MODER.regles=function(demande){
  if(demande)return MODER.fenetre({titre:'LES REGLES DU MODE EN LIGNE',texte:MODER.texteRegles(),boutons:[{l:"J'ACCEPTE",v:1,cls:'pb-gold'},{l:'ANNULER',v:0}]}).then(function(v){
    if(v===1){ try{ localStorage.setItem('cashcarMultiRegles','1'); }catch(e){} return true; } return false; });
  const L=MODER.liste(),B=[];
  if(L.length)B.push({l:'PILOTES BLOQUES',sous:L.length+'',v:'liste'});
  B.push({l:'FERMER',v:0});
  return MODER.fenetre({titre:'LES REGLES DU MODE EN LIGNE',texte:MODER.texteRegles(),boutons:B}).then(function(v){ if(v==='liste')return MODER.listeBloques(); });
};
MODER.listeBloques=function(){
  const L=MODER.liste().slice(-6).reverse(),B=L.map(function(x){ return {l:'DEBLOQUER',sous:x.n,v:x.k}; });
  B.push({l:'FERMER',v:0});
  return MODER.fenetre({titre:'PILOTES BLOQUES',texte:L.length?'':'Aucun pilote bloqué.',boutons:B}).then(function(v){ if(typeof v==='string'&&v){ MODER.debloquer(v); MODER.redessine(); return MODER.listeBloques(); } });
};
/* (24/12/2026) la salle, le classement et les autres caisses suivent aussi : un nom arrivé masqué restait BLOQUE après DÉBLOQUER, jusqu'au message suivant du serveur */
MODER.renomme=function(){
  const E=MULTI.E,D=MULTI.D,vrais={};
  for(const l of [E&&E.salle&&E.salle.joueurs,MULTI.salle&&MULTI.salle.joueurs,MULTI.classement])if(Array.isArray(l))for(const j of l){ if(!j)continue;
    if(MODER.ids.has(j.id)){ if(j.vraiPseudo==null){ j.vraiPseudo=j.pseudo; j.pseudo=MODER.MASQUE; } }
    else if(j.vraiPseudo!=null){ j.pseudo=vrais[j.id]=j.vraiPseudo; delete j.vraiPseudo; } }
  for(const id in MULTI.autres){ if(vrais[id]!=null)MULTI.autres[id].pseudo=vrais[id]; else if(MODER.ids.has(id))MULTI.autres[id].pseudo=MODER.MASQUE; }
  if(D&&D.noms)for(const id in vrais)if(D.noms[id])D.noms[id]=String(vrais[id]).toUpperCase();
  return vrais;
};
MODER.redessine=function(){
  const vrais=MODER.renomme();
  /* les noms déjà écrits (la recherche, la salle, le classement de fin) changent sur place : BLOQUE pour un pilote bloqué, son nom quand on le débloque */
  document.querySelectorAll('#multi [data-mid]').forEach(function(c){
    const id=c.getAttribute('data-mid'),n=c.querySelector('.muPlP,.muN'); if(!n)return;
    if(vrais[id]!=null)n.dataset.nom=vrais[id]; else if(!n.dataset.nom)n.dataset.nom=n.textContent;
    n.textContent=MODER.ids.has(id)?MODER.MASQUE:n.dataset.nom;
  });
};
/* toucher un pilote : SIGNALER · BLOQUER */
MODER.pilote=function(id){
  const E=MULTI.E,j=(E&&E.salle&&E.salle.joueurs||[]).find(function(x){ return x.id===id; })||(MULTI.classement||[]).find(function(x){ return x.id===id; })||(MULTI.autres&&MULTI.autres[id])||{}, /* (24/12) le classement garde les noms quand la salle s'est fermée */
    p=j.vraiPseudo||(MULTI.autres&&MULTI.autres[id]&&MULTI.autres[id].pseudo)||j.pseudo||'?',vu=E&&E.pn?E.pn(Object.assign({id:id},j)):p,bloque=MODER.ids.has(id);
  MODER.fenetre({titre:vu,texte:'Que veux-tu faire ?',boutons:[{l:'SIGNALER',v:'sig',cls:'pb-red'},{l:bloque?'DEBLOQUER':'BLOQUER',v:'blo'},{l:'ANNULER',v:0}]}).then(function(v){
    if(v==='blo'){ if(bloque){ MODER.debloquerId(id,p); } else { MODER.bloquer(id,p); MODER.fenetre({titre:'BLOQUER',texte:'Ce pilote ne s\'affichera plus que sous le nom BLOQUE sur ton téléphone.',boutons:[{l:'FERMER',v:0}]}); } MODER.redessine(); return; }
    if(v!=='sig')return;
    return MODER.fenetre({titre:'POURQUOI LE SIGNALER ?',boutons:[{l:'PSEUDO INSULTANT',v:'pseudo'},{l:'TRICHE',v:'triche'},{l:'AUTRE',v:'autre'},{l:'ANNULER',v:0}]}).then(function(r){
      if(!r)return;
      /* (24/12/2026) le lien fermé (la salle finie, le réseau perdu) : le signalement attendait dans la file et partait en tête de la partie SUIVANTE, sur un autre pilote */
      const joint=MULTI.etatLien==='ouvert'&&!!MULTI.moi;
      if(joint)try{ MULTI.dire({t:'signaler',id:id,raison:r}); MODER.envoyes++; }catch(e){}
      MODER.bloquer(id,p); MODER.redessine();
      if(!joint)return MODER.fenetre({titre:'BLOQUER',texte:'La partie est fermée : le signalement n\'a pas pu partir. Ce pilote est bloqué sur ton téléphone.',boutons:[{l:'FERMER',v:0}]});
      return MODER.fenetre({titre:'SIGNALEMENT ENVOYE',texte:'Merci. Le signalement est arrivé : il est examiné sous 24 h, et ce pilote est bloqué sur ton téléphone.',boutons:[{l:'FERMER',v:0}]});
    });
  });
};
document.addEventListener('click',function(e){
  const t=e.target; if(!t||!t.closest||!t.closest('#multi'))return;
  if(t.closest('#muRegles')){ e.stopPropagation(); try{ uiClic(''); }catch(_){} MODER.regles(false); return; }
  const c=t.closest('[data-mid]'); if(c){ e.stopPropagation(); try{ uiClic(''); }catch(_){} MODER.pilote(c.getAttribute('data-mid')); }
},true);
window.dbgModeration=function(a){
  if(a==='regles')return MODER.regles(false);
  if(typeof a==='string'&&a.indexOf('pseudo:')===0)return MODER.sale(a.slice(7));
  return {regles:MODER.reglesOk(),bloques:MODER.liste().map(function(x){ return x.n; }),ids:Array.from(MODER.ids),signalements:MODER.envoyes};
};
