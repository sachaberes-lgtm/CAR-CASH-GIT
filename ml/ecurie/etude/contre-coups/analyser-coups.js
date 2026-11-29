#!/usr/bin/env node
/* ===== LES COMPTES DE LA QUESTION 1 : QU'EST-CE QU'UN CONTRE-COUP, ET A QUOI SERT-IL ? (29/11/2026, etude « les contre-coups ») =====
   Lit sorties/coups.json (fait par extraire-coups.js). Aucune course jouee. Ecrit sorties/q1.json et sorties/q1.txt, affiche un resume.
   Les mots :
     · un COUP compte s'il part au sol, aux paliers 4 a 15, et a un relache ;
     · son CONTRE-COUP : le coup suivant, de l'autre cote, parti moins de 0,6 s apres le relache, sans que la caisse quitte le sol ;
     · un COUP INITIAL : un coup bref (0,5 s au plus) sans autre coup fini dans les 0,6 s d'avant. Il est « contre » (suivi d'un contre-coup),
       « meme » (suivi d'un coup du meme cote a moins de 0,6 s) ou « seul » (rien a moins de 0,6 s apres le relache) ;
     · la COMPARAISON A SITUATION VOISINE : coups initiaux classes en 48 cases (paliers 4-9 / 10-15 ; |ecart a l'axe| < 0,4 demi-largeur ou
       non ; vitesse < 1,45 fois la croisiere ou non ; route droite / coup dans le sens du virage / coup contre le virage ; glisse avant le
       coup < 0,15 ou non). Difference contre - seul case par case, ponderee par le nombre de coups « contre » de chaque case ;
     · les INTERVALLES : a 95 %, par 1000 tirages des parties avec remise (generateur fixe : les chiffres se refont a l'identique).
   usage : node analyser-coups.js [--fichier sorties/coups-<nom>.json]  */
'use strict';
const fs=require('fs'),path=require('path');
const ICI=__dirname;
const A=process.argv.slice(2),opt=k=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:null;};
const X=JSON.parse(fs.readFileSync(path.resolve(ICI,opt('fichier')||'sorties/coups.json'),'utf8'));
const ECART=.6,LONG=.5;
function alea(g){let x=g>>>0||1;return()=>{x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x/4294967296;};}
function ic(parts,f,B,gr){const r=alea(gr||11),v=[];B=B||1000;for(let b=0;b<B;b++){const t=[];for(let i=0;i<parts.length;i++)t.push(parts[Math.floor(r()*parts.length)]);
  const y=f(t);if(y!=null&&isFinite(y))v.push(y);}v.sort((a,b)=>a-b);if(v.length<B/2)return null;return [v[Math.floor(v.length*.025)],v[Math.floor(v.length*.975)]];}
const r2=x=>x==null||!isFinite(x)?null:+x.toFixed(2),r3=x=>x==null||!isFinite(x)?null:+x.toFixed(3);
const pc=x=>x==null?'?':(100*x).toFixed(1);
const quant=(a,q)=>{a=a.slice().sort((x,y)=>x-y);return a.length?a[Math.min(a.length-1,Math.floor(q*a.length))]:null;};
const moy=a=>a.length?a.reduce((p,q)=>p+q,0)/a.length:null;
const dur=x=>x.fin-x.dep;
const estContre=x=>x.gapAp!=null&&x.gapAp<ECART&&x.coteAp===-x.cote&&x.solAp===1;
const estMeme=x=>x.gapAp!=null&&x.gapAp<ECART&&x.coteAp===x.cote&&x.solAp===1;
/* au sol jusqu'a 0,6 s apres le relache : un contre-coup etait encore possible (sinon un coup suivi d'un envol passerait pour « seul ») */
const resteAuSol=x=>x.tAir==null||x.tAir>dur(x)+ECART;
const initial=x=>x.compte&&dur(x)<=LONG&&!(x.gapAv!=null&&x.gapAv<ECART)&&x.trav1!=null&&resteAuSol(x);
/* variante « tous les coups » : tout coup bref reste au sol ; la case dit en plus ce qui le precede (rien / meme cote / autre cote) */
const bref=x=>x.compte&&dur(x)<=LONG&&x.trav1!=null&&resteAuSol(x);
const avantDe=x=>!(x.gapAv!=null&&x.gapAv<ECART)?0:x.coteAv===x.cote?1:2;
const classe=x=>estContre(x)?'contre':estMeme(x)?'meme':(x.gapAp==null||x.gapAp>=ECART)?'seul':'autre';
const OUT={},L=[];const dire=s=>L.push(s);

/* ---------- A. la part des coups suivis d'un contre-coup, et le delai ---------- */
function partContre(parts,cle){const f=P=>{let n=0,c=0;for(const p of P)for(const x of (p[cle]||[]))if(x.compte){n++;if(estContre(x))c++;}return n?c/n:null;};
  let n=0,c=0,gaps=[],onset=[],ms=0;for(const p of parts)for(const x of (p[cle]||[]))if(x.compte){n++;ms+=0;if(estContre(x)){c++;gaps.push(x.gapAp);onset.push(x.depAp-x.dep);}}
  const durs=[];for(const p of parts)for(const x of (p[cle]||[]))if(x.compte)durs.push(dur(x));
  return {coups:n,contres:c,part:r3(c/n),ic:ic(parts,f).map(r3),relache_depart:{q10:r3(quant(gaps,.1)),q25:r3(quant(gaps,.25)),med:r3(quant(gaps,.5)),q75:r3(quant(gaps,.75)),q90:r3(quant(gaps,.9))},
    depart_depart:{q10:r3(quant(onset,.1)),q25:r3(quant(onset,.25)),med:r3(quant(onset,.5)),q75:r3(quant(onset,.75)),q90:r3(quant(onset,.9)),
      sous035:r3(onset.filter(y=>y<.35).length/Math.max(1,onset.length)),sous025:r3(onset.filter(y=>y<.25).length/Math.max(1,onset.length))},
    duree_med:r3(quant(durs,.5)),duree_moy:r3(moy(durs)),
    part_depart_sous035_ic:ic(parts,P=>{let a=0,b=0;for(const p of P)for(const x of (p[cle]||[]))if(x.compte&&estContre(x)){b++;if(x.depAp-x.dep<.35)a++;}return b?a/b:null;}).map(r3)};}
OUT.A={};dire('== A. coups suivis d un contre-coup (relache -> depart < 0,6 s), au sol, paliers 4 a 15');
for(const [p,parts] of Object.entries(X.pilotes)){for(const cle of ['lus','jour']){if(cle==='jour'&&!parts[0].jour)continue;
  const o=partContre(parts,cle);OUT.A[p+'/'+cle]=o;
  dire(' '+(p+' '+(cle==='lus'?'(lu)':'(journal)')).padEnd(24)+' '+o.contres+'/'+o.coups+' = '+pc(o.part)+' % ['+pc(o.ic[0])+' ; '+pc(o.ic[1])+'] ; relache->depart med '+o.relache_depart.med
    +' s ; depart->depart med '+o.depart_depart.med+' s, < 0,35 s : '+pc(o.depart_depart.sous035)+' % ; duree med '+o.duree_med);}}

/* ---------- B. l'etalonnage de la lecture sur le volant lisse, par le journal des touches des bots ---------- */
function etalonner(parts){const r={jcoups:0,jvus:0,jvusParDuree:{},dDep:[],dFin:[],dDur:[],jpaires:0,pvues:0,lpaires:0,linventees:0,dGap:[],dOnset:[],lsansJour:0,lcoups:0};
  for(const p of parts){const J=p.jour||[],Lu=p.lus;
    /* chaque coup du journal est associe au premier coup lu du meme cote parti entre 0,05 s avant et 0,25 s apres son relache */
    const assoc=new Map(),pris=new Set();let k0=0;
    J.forEach((j,ji)=>{if(j.fin==null)return;while(k0<Lu.length&&Lu[k0].dep<j.dep-.3)k0++;
      for(let k=k0;k<Lu.length&&Lu[k].dep<=j.fin+.25;k++){const l=Lu[k];if(l.cote===j.cote&&l.dep>=j.dep-.05&&!pris.has(k)){assoc.set(ji,k);pris.add(k);break;}}});
    J.forEach((j,ji)=>{if(!j.compte)return;r.jcoups++;const b=Math.min(4,Math.floor(dur(j)/.05));const cle=['<0,05','0,05-0,10','0,10-0,15','0,15-0,20','>=0,20'][b];
      r.jvusParDuree[cle]=r.jvusParDuree[cle]||[0,0];r.jvusParDuree[cle][1]++;
      if(assoc.has(ji)){r.jvus++;r.jvusParDuree[cle][0]++;const l=Lu[assoc.get(ji)];if(l.fin!=null){r.dDep.push(l.dep-j.dep);r.dFin.push(l.fin-j.fin);r.dDur.push(dur(l)-dur(j));}}
      if(estContre(j)){r.jpaires++;const a=assoc.get(ji),b2=assoc.get(ji+1);
        if(a!=null&&b2!=null&&b2===a+1&&estContre(Lu[a])){r.pvues++;r.dGap.push(Lu[a].gapAp-j.gapAp);r.dOnset.push((Lu[a].depAp-Lu[a].dep)-(j.depAp-j.dep));}}});
    const inv=new Map();for(const [ji,k] of assoc)inv.set(k,ji);
    Lu.forEach((l,k)=>{if(!l.compte)return;r.lcoups++;if(!inv.has(k))r.lsansJour++;
      if(estContre(l)){r.lpaires++;const a=inv.get(k),b2=inv.get(k+1);if(!(a!=null&&b2!=null&&b2===a+1&&J[a]&&estContre(J[a])))r.linventees++;}});}
  const q=a=>({q10:r3(quant(a,.1)),med:r3(quant(a,.5)),q90:r3(quant(a,.9))});
  return {coups_journal:r.jcoups,vus:r.jvus,part_vus:r3(r.jvus/r.jcoups),vus_par_duree:r.jvusParDuree,coups_lus:r.lcoups,lus_sans_appui:r.lsansJour,
    ecart_depart:q(r.dDep),ecart_relache:q(r.dFin),ecart_duree:q(r.dDur),
    paires_journal:r.jpaires,paires_vues:r.pvues,part_paires_vues:r3(r.pvues/r.jpaires),paires_lues:r.lpaires,paires_inventees:r.linventees,part_inventees:r3(r.linventees/r.lpaires),
    ecart_relache_depart:q(r.dGap),ecart_depart_depart:q(r.dOnset)};}
OUT.B={};dire('');dire('== B. etalonnage : la lecture sur le volant lisse contre le journal des touches');
for(const p of ['temoin','main-lente','reaction-50','reaction-0','sans-coups','machine']){const o=etalonner(X.pilotes[p]);OUT.B[p]=o;
  if(p==='temoin'||p==='machine')dire(' '+p.padEnd(11)+' coups vus '+o.vus+'/'+o.coups_journal+' ; contre-coups du journal vus '+o.paires_vues+'/'+o.paires_journal+' ; inventes '+o.paires_inventees+'/'+o.paires_lues
    +' ; ecart depart (lu - vrai) med '+o.ecart_depart.med+' [q10 '+o.ecart_depart.q10+' ; q90 '+o.ecart_depart.q90+'] ; relache med '+o.ecart_relache.med+' ; depart->depart med '+o.ecart_depart_depart.med+' [q10 '+o.ecart_depart_depart.q10+' ; q90 '+o.ecart_depart_depart.q90+']');}

/* ---------- C. ce que fait la caisse, coups initiaux par classe ---------- */
function caisse(parts,cle){const o={};for(const k of ['contre','seul','meme']){const C=[];for(const p of parts)for(const x of (p[cle]||[]))if(initial(x)&&classe(x)===k)C.push(x);
  const avG=C.filter(x=>x.debG!=null);
  o[k]={n:C.length,avant:r3(moy(C.map(x=>x.avant||0))),pic:r3(moy(C.map(x=>x.pic))),tPic_med:r3(quant(C.map(x=>x.tPic).filter(y=>y!=null),.5)),
    trav1:r3(moy(C.map(x=>x.trav1))),glisse_part:r3(avG.length/Math.max(1,C.length)),glisse_duree:r3(moy(avG.map(x=>x.durG))),maxLat2:r3(moy(C.map(x=>x.maxLat2))),
    sortie2:r3(moy(C.map(x=>x.sortie2))),duree:r3(moy(C.map(dur)))};
  if(k==='contre'){o[k].apres=r3(moy(C.map(x=>x.apresSuivant).filter(y=>y!=null)));
    const G=C.filter(x=>x.debG!=null);o[k].avec_glissade=G.length;
    o[k].contre_avant_pic=r3(C.filter(x=>x.tPic!=null&&x.depAp-x.dep<x.tPic).length/Math.max(1,C.filter(x=>x.tPic!=null).length));
    o[k].contre_avant_glissade_vue=r3(G.filter(x=>x.depAp<x.dep+x.debG+.35).length/Math.max(1,G.length));
    o[k].contre_avant_debut_glissade=r3(G.filter(x=>x.depAp<x.dep+x.debG).length/Math.max(1,G.length));}}
  return o;}
OUT.C={};dire('');dire('== C. coups initiaux : glisse avant / plus forte / duree ; contre-coup avant le plus fort ?');
for(const [p,cle] of [['sacha','lus'],['temoin','lus'],['temoin','jour'],['machine','jour']]){const o=caisse(X.pilotes[p],cle);OUT.C[p+'/'+cle]=o;
  for(const k of ['contre','seul']){const q=o[k];dire(' '+(p+'/'+cle+' '+k).padEnd(20)+' n '+q.n+' avant '+q.avant+' pic '+q.pic+' (a '+q.tPic_med+' s) travers 1 s '+pc(q.trav1)+' % glissade '+pc(q.glisse_part)+' % ('+q.glisse_duree+' s) ecart max '+q.maxLat2+' sortie 2 s '+pc(q.sortie2)+' %'
    +(k==='contre'?' ; apres contre '+q.apres+' ; contre avant le pic '+pc(q.contre_avant_pic)+' %, avant glissade+0,35 s '+pc(q.contre_avant_glissade_vue)+' % (sur '+q.avec_glissade+')':''));}}

/* ---------- D. la comparaison qui departage : contre contre seul, a situation voisine ---------- */
const caseDe=x=>[x.pal<=9?0:1,Math.abs(x.lat)<.4?0:1,x.vr<1.45?0:1,(x.ka==null||Math.abs(x.ka)<.08)?0:(x.cote*x.ka>0?1:2),(x.avant||0)<.15?0:1].join('');
const MES={trav1:x=>x.trav1,maxLat2:x=>x.maxLat2,sortie2:x=>x.sortie2,glisse_duree:x=>x.durG,pic:x=>x.pic};
let TOUS=false;   /* vrai : la variante « tous les coups brefs », la case dit aussi ce qui precede */
function apparie(P,cle,m){const S={};for(const p of P)for(const x of (p[cle]||[]))if(TOUS?bref(x):initial(x)){const k=classe(x);if(k!=='contre'&&k!=='seul')continue;const c=caseDe(x)+(TOUS?avantDe(x):'');
  const s=S[c]=S[c]||{contre:[0,0],seul:[0,0]};s[k][0]++;s[k][1]+=MES[m](x)||0;}
  let w=0,d=0,a=0,b=0;for(const s of Object.values(S)){if(!s.contre[0]||!s.seul[0])continue;const mc=s.contre[1]/s.contre[0],ms=s.seul[1]/s.seul[0];w+=s.contre[0];d+=s.contre[0]*(mc-ms);a+=s.contre[0]*mc;b+=s.contre[0]*ms;}
  return w?{contre:a/w,seul:b/w,diff:d/w,n:w}:null;}
for(const variante of ['initiaux','tous']){TOUS=variante==='tous';const CLE=TOUS?'D_tous':'D';
OUT[CLE]={};dire('');dire('== '+CLE+'. coups contres contre coups seuls ('+(TOUS?'tous les coups brefs restes au sol':'coups initiaux restes au sol')+'), a situation voisine : contre / seul = difference [95 %]');
for(const [p,cle] of [['sacha','lus'],['temoin','lus'],['temoin','jour'],['main-lente','lus'],['reaction-0','lus'],['machine','jour']]){const P=X.pilotes[p],o={};
  let n=0,nc=0;for(const pp of P)for(const x of (pp[cle]||[]))if(TOUS?bref(x):initial(x)){const k=classe(x);if(k==='contre')nc++;if(k==='contre'||k==='seul')n++;}
  for(const m of Object.keys(MES)){const r=apparie(P,cle,m);const i=ic(P,Q=>{const y=apparie(Q,cle,m);return y&&y.diff;},1000,m.length*7+3);
    o[m]={contre:r3(r.contre),seul:r3(r.seul),diff:r3(r.diff),ic:i&&i.map(r3),apparies:r.n};}
  o.coups=n;o.contres=nc;OUT[CLE][p+'/'+cle]=o;
  if(['sacha/lus','temoin/lus','temoin/jour','machine/jour'].includes(p+'/'+cle))dire(' '+(p+'/'+cle).padEnd(15)+' ('+nc+' contres apparies '+o.trav1.apparies+', '+(n-nc)+' seuls) '+Object.entries(o).filter(([k])=>MES[k]).map(([k,v])=>k+' '+v.contre+' / '+v.seul+' = '+v.diff+' ['+(v.ic||[]).join(' ; ')+']').join(' ; '));}}

/* ---------- E. d'ou vient le temps en travers ---------- */
const CAT=['aucun','seul','contre','meme','tenu'];
function partage(P){const s={sol:0,trav:0};for(const k of CAT)s[k]=[0,0];for(const p of P)for(const k of CAT){s[k][0]+=p.part[k][0];s[k][1]+=p.part[k][1];s.sol+=p.part[k][0];s.trav+=p.part[k][1];}return s;}
OUT.E={};dire('');dire('== E. le temps en travers partage selon le coup qui precede : part du sol en travers venue de chaque cas (expo = part du temps au sol)');
for(const p of Object.keys(X.pilotes)){const P=X.pilotes[p],s=partage(P),o={travers:r3(s.trav/s.sol),ic:ic(P,Q=>{const y=partage(Q);return y.trav/y.sol;}).map(r3)};
  for(const k of CAT)o[k]={contribution:r3(s[k][1]/s.sol),expo:r3(s[k][0]/s.sol),taux:r3(s[k][1]/Math.max(1e-9,s[k][0])),
    ic:ic(P,Q=>{const y=partage(Q);return y[k][1]/y.sol;},1000,k.length+5).map(r3)};
  OUT.E[p]=o;if(['sacha','temoin','sans-coups','machine'].includes(p))dire(' '+p.padEnd(11)+' travers '+pc(o.travers)+' % ['+pc(o.ic[0])+' ; '+pc(o.ic[1])+'] = '+CAT.map(k=>k+' '+pc(o[k].contribution)+' (expo '+pc(o[k].expo)+', taux '+pc(o[k].taux)+')').join(' + '));}
/* ---------- F. l'echange des melanges : le travers de Sacha avec les taux du temoin (et l'inverse) ----------
   Si Sacha passait son temps au sol comme il le fait (part de chaque cas) mais glissait dans chaque cas comme le temoin, combien de travers ?
   Grand : son melange (beaucoup de contre-coups) n'y est pour rien, ce sont les taux. Intervalle : tirage des parties de Sacha ET du temoin. */
if(X.pilotes.sacha&&X.pilotes.temoin){const S=X.pilotes.sacha,T=X.pilotes.temoin;
  const melange=(PS,PT)=>{const a=partage(PS),b=partage(PT);let x=0,y=0;for(const k of CAT){x+=a[k][0]/a.sol*(b[k][1]/Math.max(1e-9,b[k][0]));y+=b[k][0]/b.sol*(a[k][1]/Math.max(1e-9,a[k][0]));}return [x,y];};
  const m=melange(S,T),r=alea(99),v1=[],v2=[];
  for(let b=0;b<1000;b++){const a=S.map(()=>S[Math.floor(r()*S.length)]),c=T.map(()=>T[Math.floor(r()*T.length)]);const q=melange(a,c);v1.push(q[0]);v2.push(q[1]);}
  v1.sort((p,q)=>p-q);v2.sort((p,q)=>p-q);
  OUT.F={sacha_melange_taux_temoin:r3(m[0]),ic1:[r3(v1[25]),r3(v1[974])],temoin_melange_taux_sacha:r3(m[1]),ic2:[r3(v2[25]),r3(v2[974])]};
  /* la glisse avant le coup, coups contres moins coups seuls (tous les coups brefs restes au sol, sans appariement) : une reaction a une
     glissade deja la donnerait positive */
  const avantDiff=(P,cle)=>{let a=0,na=0,b=0,nb=0;for(const p of P)for(const x of (p[cle]||[]))if(bref(x)){const k=classe(x);if(k==='contre'){a+=x.avant||0;na++;}else if(k==='seul'){b+=x.avant||0;nb++;}}return na&&nb?a/na-b/nb:null;};
  OUT.F.avant={};for(const [p,cle] of [['sacha','lus'],['temoin','lus'],['temoin','jour']]){const P=X.pilotes[p];OUT.F.avant[p+'/'+cle]={diff:r3(avantDiff(P,cle)),ic:ic(P,Q=>avantDiff(Q,cle),1000,5).map(r3)};}
  dire('');dire('== F. Sacha avec les taux du temoin : '+pc(m[0])+' % ['+pc(v1[25])+' ; '+pc(v1[974])+'] ; le temoin avec les taux de Sacha : '+pc(m[1])+' % ['+pc(v2[25])+' ; '+pc(v2[974])+']');
  dire('   glisse avant le coup, contres - seuls : '+Object.entries(OUT.F.avant).map(([k,v])=>k+' '+v.diff+' ['+v.ic.join(' ; ')+']').join(' ; '));}
fs.writeFileSync(path.join(ICI,'sorties',opt('fichier')?'q1-'+path.basename(opt('fichier'),'.json')+'.json':'q1.json'),JSON.stringify(OUT,null,1)+'\n');
fs.writeFileSync(path.join(ICI,'sorties',opt('fichier')?'q1-'+path.basename(opt('fichier'),'.json')+'.txt':'q1.txt'),L.join('\n')+'\n');
console.log(L.slice(0,40).map(l=>l.slice(0,400)).join('\n'));
