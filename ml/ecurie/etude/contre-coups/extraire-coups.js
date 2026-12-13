#!/usr/bin/env node
/* ===== LES COUPS DE VOLANT, UN PAR UN, ET CE QUE FAIT LA CAISSE APRES (29/11/2026, etude « les contre-coups ») =====
   Aucune course jouee. Lit les parties de Sacha (16, au clavier) et des bots (48 chacun) par ../delai-de-la-main/commun-delai.js, et
   range dans sorties/coups.json, partie par partie :
     · les COUPS LUS sur le volant lisse (colonne steer) : un coup = une suite d'echantillons au sol ou |steer| > 0,3 d'un meme cote,
       comme ../delai-de-la-main/extraire.js ; le depart et le relache sont interpoles la ou le volant lisse passe 0,3 ;
     · pour les bots, les COUPS DU JOURNAL DES TOUCHES (les vrais appuis, 60 images par seconde) : un coup = une suite d'images ou
       (gauche appuyee) - (droite appuyee) garde un meme signe non nul ; gauche = volant positif (verifie : correlation 0,95) ;
     · pour chaque coup : son cote, son depart et son relache (s), s'il compte (depart au sol, paliers 4 a 15), la situation au depart
       (ecart a l'axe, vitesse / croisiere du palier, courbure de la route, glisse de cote avant le coup), et ce que fait la caisse apres
       (temps en travers dans la seconde, plus forte glisse et son instant, duree de la glissade, plus grand ecart dans les 2 s, sortie par
       le bord dans les 2 s) ;
     · le temps au sol et le temps EN TRAVERS (|d lat / dt| > 0,35 x la vitesse, meme compte que ../delai-de-la-main/naturel/analyser-naturel.js),
       partages selon le coup qui precede (regle au-dessus du partage, plus bas).
   Les comptes se font dans analyser-coups.js.
   usage (depuis la racine du depot) : node ml/ecurie/etude/contre-coups/extraire-coups.js
     ou, pour les parties d'un pilote de ce dossier : ... extraire-coups.js --dossier parties/<nom> --nom <nom>  (ecrit sorties/coups-<nom>.json) */
'use strict';
const fs=require('fs'),path=require('path');
const D=require('../delai-de-la-main/commun-delai'),C=D.C;
const ICI=__dirname;
const DEMI=28;                 /* demi-largeur de la route (m), comme extraire.js */
const SEUIL=.3,ECART=.6,LONG=.5,FEN=1;   /* volant lu : seuil ; contre-coup : relache -> depart < 0,6 s ; coup tenu : > 0,5 s ; fenetre : 1 s */
const PIL_ECH=['main-lente','temoin','reaction-50','reaction-0','sans-coups','sans-suivi','machine'];
const NAT=path.join(C.RACINE,'ml','ecurie','etude','delai-de-la-main','naturel','parties');
function partiesDossier(dir){return fs.readdirSync(dir).filter(f=>/\.json\.gz$/.test(f)).sort().map(f=>{const j=C.lire(path.join(dir,f));return {partie:j.partie,touches:j.touches,graine:+f.split('.')[0]};});}
function partiesAvecTouches(p){
  if(p==='sacha')return C.partiesSacha().map(q=>({partie:q.partie,touches:null,graine:'s'+q.graine}));
  if(D.DOSSIERS[p])return partiesDossier(path.join(C.RACINE,'ml','ecurie','etude','echelle-de-bots',D.DOSSIERS[p]));
  return partiesDossier(path.join(NAT,p));}
const r3=x=>x==null||!isFinite(x)?null:+x.toFixed(3);

function analyserPartie(q){
  const c=q.partie,col={};c.cols.forEach((k,i)=>col[k]=i);const E=c.ech,N=E.length,g=(i,k)=>E[i][col[k]],pal=C.palierAuTemps(c);
  c.routes.forEach(R=>R&&R.P&&D.prepareRoute(R));
  const T=E.map(e=>e[col.t]);
  const iAu=t=>{let lo=0,hi=N-1;if(t<T[0])return -1;while(lo<hi){const m=(lo+hi+1)>>1;if(T[m]<=t)lo=m;else hi=m-1;}return lo;};
  /* l'echantillon i est « au sol » s'il l'est avec le precedent, sur la meme route, a moins de 0,5 s */
  const sol=new Uint8Array(N),PAL=new Int16Array(N),gl=new Float64Array(N),trav=new Uint8Array(N),dtA=new Float64Array(N);
  for(let i=0;i<N;i++)PAL[i]=pal(T[i]);
  for(let i=1;i<N;i++){const dt=T[i]-T[i-1];if(dt<=0||dt>.5||g(i,'m')!==0||g(i-1,'m')!==0||g(i,'r')!==g(i-1,'r'))continue;
    sol[i]=1;dtA[i]=dt;const v=Math.max(1,g(i,'kmh')/3.6);gl[i]=Math.abs(g(i,'lat')-g(i-1,'lat'))/dt/v;if(gl[i]>.35)trav[i]=1;}
  const bords=c.ev.filter(e=>e[1]==='decol'&&e[2]==='bord').map(e=>e[0]);
  /* --- les coups lus sur le volant lisse --- */
  const lus=[];let cur=null;
  for(let i=1;i<N;i++){
    if(!sol[i]){cur=null;continue;}
    const s0=g(i-1,'steer'),s1=g(i,'steer'),cote=s1>SEUIL?1:s1<-SEUIL?-1:0;
    const croise=cs=>{const x0=cs*s0,x1=cs*s1;if(x1===x0)return T[i];return T[i-1]+(SEUIL-x0)/(x1-x0)*(T[i]-T[i-1]);};
    if(cur&&cur.cote!==cote){cur.fin=croise(cur.cote);lus.push(cur);cur=null;}
    if(cote&&!cur){const dep=(cote*s0>SEUIL)?T[i-1]:croise(cote);cur={cote,dep,fin:null};}
  }
  /* un coup coupe par un envol (cur remis a zero sans relache) est perdu ; celui de la fin de partie est garde sans relache, et ne compte pas */
  if(cur)lus.push(cur);
  /* --- les coups du journal des touches --- */
  let jour=null;
  if(q.touches&&q.touches.length){jour=[];const Tc=q.touches.slice().sort((a,b)=>a[0]-b[0]);let G=0,Dr=0,k=0,etat=0,dep=0;
    const fmax=Tc[Tc.length-1][0]+1;
    for(let f=Tc[0][0];f<=fmax;f++){while(k<Tc.length&&Tc[k][0]<=f){const x=Tc[k];if(x[1]==='G')G=x[2];else if(x[1]==='D')Dr=x[2];k++;}
      const s=(G?1:0)-(Dr?1:0);if(s!==etat){if(etat)jour.push({cote:etat,dep:dep/60,fin:f/60});if(s)dep=f;etat=s;}}
    if(etat)jour.push({cote:etat,dep:dep/60,fin:null});}
  /* --- la situation au depart et ce que fait la caisse apres --- */
  function decrire(K){
    for(let k=0;k<K.length;k++){const x=K[k],i=iAu(x.dep);x.compte=0;
      const ok=i>=1&&sol[i]&&PAL[i]>=4&&PAL[i]<=15&&x.fin!=null;
      const pr=K[k-1],su=K[k+1];
      x.gapAv=pr&&pr.fin!=null?x.dep-pr.fin:null;x.coteAv=pr?pr.cote:0;
      x.gapAp=su&&x.fin!=null?su.dep-x.fin:null;x.coteAp=su?su.cote:0;x.depAp=su?su.dep:null;x.finAp=su?su.fin:null;
      if(!ok)continue;
      /* le coup suivant est-il parti sans que la caisse quitte le sol ? */
      if(su){const j=iAu(su.dep);let solTout=j>=i;for(let u=i+1;u<=j&&solTout;u++)if(!sol[u])solTout=false;x.solAp=solTout?1:0;}
      x.compte=1;
      const R=c.routes[g(i,'r')],s=g(i,'s'),v=g(i,'kmh')/3.6,ka=R&&R._cap?D.kappa(R,s):null;
      x.pal=PAL[i];x.lat=r3(g(i,'lat')/DEMI);x.vr=r3(v/C.vCroisiere(PAL[i]));x.ka=r3(ka);
      /* glisse de cote avant le coup : moyenne sur les 0,3 s d'avant */
      let a=0,n=0;for(let u=i;u>=1&&T[u]>=x.dep-.3;u--)if(sol[u]){a+=gl[u];n++;}x.avant=n?r3(a/n):null;
      /* dans la seconde apres le depart : temps en travers (part du temps au sol), plus forte glisse et son instant, duree de la glissade ;
         dans les 2 s : plus grand ecart a l'axe au sol */
      let ts=0,tt=0,pk=0,tpk=null,deb=null,finG=null,enCours=false,ml=0,parti=false;
      for(let u=i+1;u<N&&T[u]<=x.dep+2;u++){
        if(!sol[u]){parti=true;continue;}
        ml=Math.max(ml,Math.abs(g(u,'lat'))/DEMI);
        if(T[u]>x.dep+FEN||parti)continue;
        ts+=dtA[u];if(trav[u])tt+=dtA[u];if(gl[u]>pk){pk=gl[u];tpk=T[u]-x.dep;}
        if(trav[u]&&deb==null){deb=T[u]-x.dep;enCours=true;}else if(enCours&&!trav[u]){finG=T[u]-x.dep;enCours=false;}}
      if(enCours)finG=FEN;
      x.solFen=r3(ts);x.trav1=ts>0?r3(tt/ts):null;x.pic=r3(pk);x.tPic=r3(tpk);x.debG=r3(deb);x.durG=deb!=null?r3(finG-deb):0;x.maxLat2=r3(ml);
      x.sortie2=bords.some(b=>b>=x.dep&&b<=x.dep+2)?1:0;
      /* tAir : quand la caisse quitte le sol apres le depart (s, rien si elle y reste 2 s) ; sert a ne comparer que des coups ou un
         contre-coup etait encore possible (la caisse au sol jusqu'a 0,6 s apres le relache) */
      x.tAir=null;for(let u=i+1;u<N&&T[u]<=x.dep+2;u++)if(!sol[u]){x.tAir=r3(T[u]-x.dep);break;}
      /* apres le coup suivant : glisse moyenne dans les 0,3 s qui suivent son relache */
      if(su&&su.fin!=null){let b=0,m=0;for(let u=iAu(su.fin)+1;u<N&&T[u]<=su.fin+.3;u++)if(sol[u]){b+=gl[u];m++;}x.apresSuivant=m?r3(b/m):null;}
    }}
  decrire(lus);if(jour)decrire(jour);
  /* --- le partage du temps au sol (paliers 4 a 15) et du temps en travers selon le coup qui precede (coups lus) ---
     le dernier coup parti au plus 1 s avant l'echantillon (ou encore en cours) ; « tenu » s'il dure plus de 0,5 s ;
     sinon « contre » s'il fait partie d'une paire coup / contre-coup (suivant ou precedent de l'autre cote a moins de 0,6 s) ;
     sinon « meme » (suivant ou precedent du meme cote a moins de 0,6 s) ; sinon « seul » ; aucun coup : « aucun ». */
  const part={};for(const k of ['aucun','seul','contre','meme','tenu'])part[k]=[0,0];
  let kk=-1;
  for(let i=1;i<N;i++){while(kk+1<lus.length&&lus[kk+1].dep<=T[i])kk++;
    if(!sol[i]||PAL[i]<4||PAL[i]>15)continue;
    const x=kk>=0?lus[kk]:null;let cl='aucun';
    if(x&&(T[i]-x.dep<=FEN||x.fin==null||x.fin>=T[i])){
      const dur=(x.fin==null||x.fin>T[i]?T[i]:x.fin)-x.dep;
      const opp=(x.gapAp!=null&&x.gapAp<ECART&&x.coteAp===-x.cote)||(x.gapAv!=null&&x.gapAv<ECART&&x.coteAv===-x.cote);
      const meme=(x.gapAp!=null&&x.gapAp<ECART&&x.coteAp===x.cote)||(x.gapAv!=null&&x.gapAv<ECART&&x.coteAv===x.cote);
      cl=dur>LONG?'tenu':opp?'contre':meme?'meme':'seul';}
    part[cl][0]+=dtA[i];if(trav[i])part[cl][1]+=dtA[i];}
  for(const k in part)part[k]=part[k].map(r3);
  const garde=K=>K&&K.map(x=>{const o={};for(const [k,v] of Object.entries(x))o[k]=typeof v==='number'?r3(v):v;return o;});
  return {graine:q.graine,lus:garde(lus),jour:garde(jour),part};
}
const A=process.argv.slice(2),opt=k=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:null;};
const SORTIE=path.join(ICI,'sorties',opt('nom')?'coups-'+opt('nom')+'.json':'coups.json');
const out={regles:{SEUIL,ECART,LONG,FEN,DEMI},pilotes:{}};
const liste=opt('dossier')?[[opt('nom'),partiesDossier(path.resolve(ICI,opt('dossier')))]]:['sacha',...PIL_ECH,'prevoit-20','prevoit-40'].map(p=>[p,null]);
for(const [p,pp] of liste){const PP=pp||partiesAvecTouches(p);out.pilotes[p]=PP.map(analyserPartie);console.error(p,PP.length,'parties');}
fs.writeFileSync(SORTIE,JSON.stringify(out));
console.error('ecrit',path.relative(C.RACINE,SORTIE),(fs.statSync(SORTIE).size/1e6).toFixed(1),'Mo');
