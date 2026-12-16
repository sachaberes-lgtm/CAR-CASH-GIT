/* ===== LA LOGIQUE DES BOTS DE L'APP, PAQUET SERVI PAR LE SERVEUR (2026-12-16, session maj-bots-serveur) =====
   Ce fichier n'est PAS un morceau du jeu : c'est le corps d'une fonction que l'app (code/multi/bots-maj.js) compile après avoir vérifié la signature
   du paquet et l'empreinte du fichier. Il reçoit API (contrat 1) et ne voit rien d'autre (ni fenêtre, ni réseau, ni sauvegarde) :
     API.CLASSES            ['E','D','C','B','A','S']
     API.voitures[i]        {maxKmh, retire, forme} : la table des voitures de CE jeu (forme = elle a un dessin)
     API.cosm               {peinture:[{id,r,retire}], aile:[…]} ou null : les habits de CE jeu, index 0 = celui d'usine
     API.hacher(texte)      FNV-1a 32 bits ;  API.u01(texte) = hacher/2^32
     API.donnees            donnees.json du paquet (déjà lu et vérifié)
   Il rend {voitureDeClasse(classe,alea) → index de voiture, habitBot(classe,alea) → {peinture,aile,trainee}|null}.
   Ce qu'il rend est contrôlé à chaque appel : une voiture inconnue, retirée ou sans dessin, un habit hors table = le paquet est écarté, les bots embarqués reprennent.
   N° 1 : LA COPIE EXACTE de MULTI.voitureDeClasse et MULTI.habitBot (code/multi/multi-coeur.js) — le banc vérifie l'identité, alea par alea. */
'use strict';
const D=API.donnees,H=D.habit,CL=API.CLASSES,V=API.voitures;
let parVitesse=null;
function voitureDeClasse(classe,alea){
  if(!parVitesse){ const L=[]; for(let i=0;i<V.length;i++){ const c=V[i]; if(c&&!c.retire&&c.forme&&c.maxKmh>0)L.push(i); } L.sort(function(a,b){ return V[a].maxKmh-V[b].maxKmh||a-b; }); parVitesse=L; }
  const L=parVitesse,n=L.length,k=Math.max(0,CL.indexOf(classe)),N=CL.length; if(!n)return 0;
  const kk=(k>0&&API.u01('vieille/'+(alea>>>0))<D.vieille)?k-1:k;
  const a=Math.floor(kk*n/N),b=Math.max(a+1,Math.floor((kk+1)*n/N));
  return L[a+(API.hacher('voit/'+(alea>>>0))%(b-a))];
}
function habitBot(classe,alea){
  const COSM=API.cosm; if(!COSM)return null;
  const c=H.peinture[classe]!=null?classe:'C',a=alea>>>0,u=function(k){ return API.u01('habit/'+k+'/'+a); };
  const RAR=['commun','rare','epique','legendaire'];
  const z=u('z'),m=z<.1?.15:(.55+.95*z);
  const tirer=function(cat,poidsR,cle){
    const L=COSM[cat]||[],par=[[],[],[],[]];
    for(let i=1;i<L.length;i++){ const d=L[i]; if(!d||d.retire)continue; const r=RAR.indexOf(d.r); par[r<0?1:r].push(i); }
    const P=poidsR.map(function(w,k){ return par[k].length?w*(k>=2?(.5+z):1):0; }),tot=P.reduce(function(x,y){ return x+y; },0); if(!tot)return 0;
    let x=u(cle+'r')*tot,k=0; for(;k<3;k++){ if(x<P[k])break; x-=P[k]; }
    const I=par[k],W=I.map(function(i){ return H.pop[L[i].id]||1; }),tw=W.reduce(function(x,y){ return x+y; },0);
    let y=u(cle+'i')*tw; for(let j=0;j<I.length;j++){ if(y<W[j])return I[j]; y-=W[j]; } return I[I.length-1];
  };
  const h={peinture:0,aile:0,trainee:0};
  if(u('p')<Math.min(.97,H.peinture[c]*m))h.peinture=tirer('peinture',H.rarP[c],'p');
  if(u('a')<Math.min(.95,H.aile[c]*m))h.aile=tirer('aile',H.rarA[c],'a');
  return h;
}
return {voitureDeClasse:voitureDeClasse,habitBot:habitBot};
