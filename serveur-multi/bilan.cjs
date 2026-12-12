/* ===== LE BILAN D'UNE RÉPÉTITION (jalon 6, 2026-12-11, Sacha : « une répétition avec un téléphone et un PC dans la même course, avec une checklist de test ») =====
   Relit le journal que le serveur écrit à la fin de chaque course (journal/AAAA-MM-JJ.jsonl) et dit, course par course et joueur par joueur,
   ce qui a été MESURÉ et si c'est bon.
     node bilan.cjs                  le journal le plus récent, ses 5 dernières courses
     node bilan.cjs 2026-12-12       celui d'un jour            ·  node bilan.cjs chemin/fichier.jsonl
     --tout                          toutes les courses du fichier
   Sort avec 0 si tous les contrôles des courses montrées sont verts.
   CE QUE LE SERVEUR MESURE DE CHAQUE JOUEUR (serveur.cjs, « le journal de répétition ») :
     poses/s      ses positions reçues par seconde (le jeu en envoie 15) ;
     trou max     le plus long silence entre deux de ses positions ;
     retard       l'heure de réception moins l'heure écrite dans la pose (que le jeu cale sur l'horloge du serveur) : le trajet joueur → serveur ;
     aller-retour le temps d'un « ping » de la prise, serveur → joueur → serveur, une fois par seconde ;
     piste        le temps entre LANCER et « ma piste est bâtie » ;
     coupures     les fois où sa prise s'est fermée pendant la course.
   LES SEUILS viennent des réglages du jeu (code/multi/multi-coeur.js) : chacun montre les autres 120 ms en retard (RETARD), prolonge leur trajectoire
   250 ms de plus sans nouvelle (EXTRA), les efface après 2 s (PERIME). Une position met « retard de A + attente du relais (33 ms en moyenne) + la moitié de
   l'aller-retour de B » pour aller de A à l'écran de B : sous 120 ms l'autre roule lisse, sous 370 ms sa trajectoire est prolongée, au-delà il saccade.
   Ils sont PROVISOIRES : à resserrer après la 1re vraie répétition. */
'use strict';
const fs=require('fs'),path=require('path');
const SEUILS={posesParS:13,trouMaxMs:1000,allerRetourMed:150,allerRetourP95:300,retardP95:250,chargeMs:10000,lisseMs:120,prolongeMs:370,relaisMs:33};

function centiles(a){
  if(!a||!a.length)return null;
  const b=a.slice().sort(function(x,y){ return x-y; }),c=function(p){ return Math.round(b[Math.min(b.length-1,Math.floor(p*b.length))]); };
  return {n:b.length,med:c(.5),p95:c(.95),max:Math.round(b[b.length-1])};
}
/* l'appareil, résumé (rien de personnel n'est gardé : ni l'adresse, ni la chaîne entière du navigateur) */
function appareil(ua){
  ua=String(ua||''); if(ua.indexOf('Mozilla/')<0)return 'programme'; /* un test, un jeu sans écran : pas un navigateur */
  const os=/iPhone|iPod/.test(ua)?'iPhone':/iPad/.test(ua)?'iPad':/Android/.test(ua)?'Android':/Windows/.test(ua)?'Windows':/Mac OS X|Macintosh/.test(ua)?'Mac':/Linux|X11/.test(ua)?'Linux':'?';
  const nav=/Edg(e|A|iOS)?\//.test(ua)?'Edge':/SamsungBrowser/.test(ua)?'Samsung':/FxiOS|Firefox\//.test(ua)?'Firefox':/CriOS|Chrome\//.test(ua)?'Chrome':/Safari\//.test(ua)?'Safari':'?';
  const genre=/iPhone|iPod|Mobile/.test(ua)?'téléphone':/iPad|Android/.test(ua)?'tablette':'ordinateur';
  return genre+' '+os+' '+nav;
}
const fr=function(x,n){ return (x==null||!isFinite(x))?'?':x.toFixed(n==null?0:n).replace('.',','); };
function ligne(o){
  const R=o.retard,A=o.allerRetour;
  return o.pseudo+' ('+o.appareil+', '+o.voie+') : '+fr(o.posesParS,1)+' poses/s sur '+fr(o.rouleS,1)+' s · trou max '+fr(o.trouMaxMs)+' ms'
    +' · retard '+(R?fr(R.med)+' ms (p95 '+fr(R.p95)+')':'?')+' · aller-retour '+(A?fr(A.med)+' ms (p95 '+fr(A.p95)+', '+A.n+' mesures)':'non mesuré')
    +' · piste bâtie en '+(o.chargeMs!=null?fr(o.chargeMs/1000,1)+' s':'?')+' · '+o.coupures+' coupure'+(o.coupures>1?'s':'')+(o.reprises?' ('+o.reprises+' reprise'+(o.reprises>1?'s':'')+')':'')
    +' · '+(o.rang?o.rang+(o.rang===1?'er':'e'):'?')+(o.cause?' ('+o.cause+')':'');
}
/* les contrôles d'un joueur : [{nom, ok, detail}] ; un contrôle sans donnée n'est pas rendu */
function juger(o){
  const L=[],R=o.retard,A=o.allerRetour;
  if(o.rouleS>=5)L.push({nom:'ses positions arrivent à '+SEUILS.posesParS+' par seconde ou plus',ok:o.posesParS>=SEUILS.posesParS,detail:fr(o.posesParS,1)+' /s'});
  if(o.rouleS>=5)L.push({nom:'aucun silence de plus de '+SEUILS.trouMaxMs+' ms',ok:o.trouMaxMs<SEUILS.trouMaxMs,detail:'plus long : '+fr(o.trouMaxMs)+' ms'+(o.trous?' · '+o.trous+' de plus de 500 ms':'')});
  if(A&&A.n>=5)L.push({nom:'aller-retour médian sous '+SEUILS.allerRetourMed+' ms, 95 % sous '+SEUILS.allerRetourP95+' ms',ok:A.med<SEUILS.allerRetourMed&&A.p95<SEUILS.allerRetourP95,detail:fr(A.med)+' / '+fr(A.p95)+' ms (max '+fr(A.max)+', '+A.n+' mesures)'});
  if(R&&R.n>=30)L.push({nom:'95 % de ses positions arrivent en moins de '+SEUILS.retardP95+' ms',ok:R.p95<SEUILS.retardP95,detail:'médiane '+fr(R.med)+' ms, p95 '+fr(R.p95)+' ms'});
  if(o.chargeMs!=null)L.push({nom:'sa piste est bâtie en moins de '+(SEUILS.chargeMs/1000)+' s',ok:o.chargeMs<SEUILS.chargeMs,detail:fr(o.chargeMs/1000,1)+' s'});
  L.push({nom:'aucune coupure pendant la course',ok:o.coupures===0,detail:o.coupures+' coupure(s)'+(o.reprises?', '+o.reprises+' reprise(s)':'')});
  return L;
}
/* de A à l'écran de B : retard de A + l'attente du relais + la moitié de l'aller-retour de B */
function trajet(a,b){ return (a.retard&&b.allerRetour)?Math.round(a.retard.med+SEUILS.relaisMs+b.allerRetour.med/2):null; }

module.exports={SEUILS:SEUILS,centiles:centiles,appareil:appareil,ligne:ligne,juger:juger,trajet:trajet};

if(require.main===module){
  const args=process.argv.slice(2),tout=args.indexOf('--tout')>=0,quoi=args.filter(function(x){ return x.indexOf('--')!==0; })[0];
  const DOSSIER=path.join(__dirname,'journal');
  let fichier=null;
  if(quoi&&fs.existsSync(quoi)&&fs.statSync(quoi).isFile())fichier=path.resolve(quoi);
  else if(quoi)fichier=path.join(DOSSIER,quoi.replace(/\.jsonl$/,'')+'.jsonl');
  else{ let L=[]; try{ L=fs.readdirSync(DOSSIER).filter(function(n){ return /^\d{4}-\d\d-\d\d\.jsonl$/.test(n); }).sort(); }catch(e){} if(L.length)fichier=path.join(DOSSIER,L[L.length-1]); }
  if(!fichier||!fs.existsSync(fichier)){ console.log('Aucun journal'+(fichier?' : '+fichier:' dans '+DOSSIER)+'. Le serveur l\'écrit à la fin de chaque course (LANCER-SERVEUR.cmd).'); process.exit(2); }
  const lignes=fs.readFileSync(fichier,'utf8').split(/\r?\n/).filter(Boolean).map(function(l){ try{ return JSON.parse(l); }catch(e){ return null; } }).filter(Boolean);
  /* une course = sa ligne « course » et les lignes « joueur » de la même salle et du même numéro, écrites juste après ;
     les coupures et reprises se rangent avec la course de LEUR salle qui les suit ; celles d'une salle sans course finie sont dites à part, à la fin */
  const courses=[],enAttente={};
  for(const o of lignes){
    if(o.quoi==='course'){ courses.push({c:o,joueurs:[],coupures:enAttente[o.salle]||[]}); delete enAttente[o.salle]; }
    else if(o.quoi==='joueur'){ const C=courses[courses.length-1]; if(C&&C.c.salle===o.salle&&C.c.course===o.course)C.joueurs.push(o); }
    else if(o.quoi==='coupure'||o.quoi==='reprise')(enAttente[o.salle]=enAttente[o.salle]||[]).push(o);
  }
  const heure=function(iso){ const d=new Date(iso); return isNaN(d)?'?':String(d.getHours()).padStart(2,'0')+'h'+String(d.getMinutes()).padStart(2,'0'); };
  console.log('BILAN DE RÉPÉTITION — '+path.basename(fichier)+' : '+courses.length+' course(s), '+lignes.filter(function(o){ return o.quoi==='entre'; }).length+' entrée(s) en salle');
  if(!courses.length){ console.log('  Aucune course terminée dans ce journal.'); process.exit(2); }
  let verts=0,total=0;
  const montrees=tout?courses:courses.slice(-5);
  if(montrees.length<courses.length)console.log('  (les '+montrees.length+' dernières ; --tout pour toutes)');
  for(const C of montrees){
    const c=C.c;
    console.log('\n'+heure(c.a)+' · salle '+c.salle+', course '+c.course+' · '+c.carte+' (graine '+c.graine+') · '+fr(c.dureeS,1)+' s · '+c.voitures+' voitures dont '+c.bots+' bot(s) · fin : '+c.raison+(c.chocs?' · chocs ALLUMÉS':''));
    console.log('  classement : '+c.classement);
    for(const j of C.joueurs){
      console.log('  '+ligne(j));
      for(const k of juger(j)){ total++; if(k.ok)verts++; console.log('    '+(k.ok?'OK  ':'RATÉ')+' '+k.nom+' — '+k.detail); }
    }
    for(const a of C.joueurs)for(const b of C.joueurs){ if(a===b)continue; const t=trajet(a,b); if(t==null)continue;
      total++; const ok=t<SEUILS.prolongeMs; if(ok)verts++;
      console.log('    '+(ok?'OK  ':'RATÉ')+' '+a.pseudo+' vu par '+b.pseudo+' : '+t+' ms de trajet — '+(t<SEUILS.lisseMs?'lisse (sous '+SEUILS.lisseMs+' ms)':t<SEUILS.prolongeMs?'trajectoire prolongée par moments (sous '+SEUILS.prolongeMs+' ms)':'saccades attendues')); }
    for(const e of C.coupures)console.log('    '+heure(e.a)+' '+e.quoi+' de '+e.pseudo+' ('+e.phase+')'+(e.apresMs!=null?' après '+e.apresMs+' ms':''));
  }
  const horsCourse=Object.keys(enAttente).reduce(function(L,k){ return L.concat(enAttente[k]); },[]);
  if(horsCourse.length){ console.log('\nHors course (salle d\'attente, ou course pas finie) :'); for(const e of horsCourse)console.log('    '+heure(e.a)+' salle '+e.salle+' · '+e.quoi+' de '+e.pseudo+' ('+e.phase+')'+(e.apresMs!=null?' après '+e.apresMs+' ms':'')); }
  const longue=montrees.reduce(function(m,C){ return Math.max(m,C.c.dureeS||0); },0);
  console.log('\nRÉSULTAT : '+verts+'/'+total+' contrôles verts · plus longue course : '+fr(longue,0)+' s'+(longue<240?' (la répétition demande une course d\'au moins 4 min et 10 min de jeu sans coupure)':''));
  process.exit(verts===total?0:1);
}
