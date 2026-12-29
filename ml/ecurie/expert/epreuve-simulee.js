/* ===== L'EPREUVE SIMULEE : le banc d'essai de la SELECTION, pas du pilote (12/12/2026) =====
   Elle ne lance pas le jeu. Elle sert a une seule chose : faire tourner la VRAIE boucle de expert.js (notes, sacre, renvois, naissances,
   reprise) des milliers de generations en quelques minutes, dans un monde ou l'on CONNAIT le vrai rythme de mort de chaque pilote. On peut
   alors mesurer ce qu'aucune nuit de vraies epreuves ne montre : apres N jours de calcul, de combien le VRAI rythme du champion a-t-il
   baisse, et combien de sacres etaient des faux. Mode d'emploi : banc-selection.js.

   LE MONDE (config "simulation" : {paysage, graine, depart, fond, genes, ecart, graineBruit}) :
     · `genes` reglages reels, tires une fois par `graine` parmi ceux que le pilote lit, comptent ; les autres ne changent rien (comme en vrai :
       la plupart des mutations ne font rien de mesurable) ;
     · chacun a une valeur ideale, a `ecart` x son etendue (en ecart type) de la valeur du pilote de depart ;
     · rythme (morts/min) = fond x exp(a x somme des carres des distances a l'ideal, en parts d'etendue) ; `a` est cale pour que le pilote de
       depart meure `depart` fois par minute. Le meilleur pilote possible meurt `fond` fois par minute ;
     · une graine est plus ou moins dure (x 0,8 a x 1,25) : comme en vrai, elle explique peu ;
     · la mort tombe selon une loi exponentielle, a partir de l'entree sur la route du palier ; tiree de (pilote, graine) : la meme epreuve
       rejouee redonne le meme resultat, comme dans le vrai jeu.
   Elle rend la meme ligne que epreuve.js (ce que expert.js en lit), plus `vrai` : le vrai rythme du pilote. */
'use strict';
const path=require('path'),crypto=require('crypto');
const EVO=path.join(__dirname,'..','..','evolution'),Gn=require(path.join(EVO,'genome')),Gr=require(path.join(EVO,'graines')),Cm=require(path.join(EVO,'commun'));
const PAYSAGES={
  /* beaucoup de petits gains a prendre (le pilote de depart peut mourir deux fois moins) : le regime ou une selection doit avancer */
  riche:{depart:0.41,fond:0.20,genes:24,ecart:0.12},
  /* presque plus rien a prendre (10 %) : le regime ou une selection ne doit pas RECULER par de faux sacres */
  pauvre:{depart:0.41,fond:0.37,genes:24,ecart:0.12}
};
const h32=t=>crypto.createHash('sha1').update(t).digest().readUInt32LE(0);
const MONDES=new Map();
function monde(S){
  const P=Object.assign({},PAYSAGES[S.paysage||'riche']||{},S),k=JSON.stringify([P.depart,P.fond,P.genes,P.ecart,P.graine||1]);
  let M=MONDES.get(k);if(M)return M;
  const cfg=Object.assign({},Cm.lireConfig(null),{temoin:'c0025'}),T=Gn.genomeTemoin(cfg),rng=Gr.mulberry32((P.graine||1)>>>0);
  const urne=Gn.CONTINUS.filter(c=>typeof T.A[c]==='number'),B={};for(const b of Gn.BORNES)B[b.cle]=b;
  const genes=[];let somme=0;
  for(let i=0;i<P.genes&&urne.length;i++){
    const cle=urne.splice(rng.entier(urne.length),1)[0],b=B[cle],e=b.max-b.min;
    let ideal=T.A[cle]+rng.normal()*P.ecart*e;if(ideal>b.max)ideal=2*b.max-ideal;else if(ideal<b.min)ideal=2*b.min-ideal;ideal=Math.min(b.max,Math.max(b.min,ideal));
    genes.push({cle,ideal,etendue:e});somme+=Math.pow((T.A[cle]-ideal)/e,2);}
  M={P,genes,a:somme>0?Math.log(P.depart/P.fond)/somme:0};MONDES.set(k,M);return M;
}
/* le vrai rythme d'un genome dans ce monde, en morts par minute */
function rythme(genome,S){const M=monde(S||{});let s=0;for(const g of M.genes){const v=genome.A[g.cle];s+=Math.pow(((typeof v==='number'?v:g.ideal)-g.ideal)/g.etendue,2);}return M.P.fond*Math.exp(M.a*s);}
/* (13/12) quatre axes qui ne sont PAS les genes de la mort : flow, argent, figures, raccourcis.
   Le pilote de depart vaut un quart du plein (il y a quelque chose a prendre). Seuls flow et argent entrent dans la note,
   et seulement si la config porte "recompense". Figures et raccourcis sont rendus pour mesurer qu'on ne les paie pas ici. */
function style(genome,S){
  const M=monde(S||{});
  if(!M.style){
    const pris=new Set(M.genes.map(g=>g.cle)),cfg=Object.assign({},Cm.lireConfig(null),{temoin:'c0025'}),T=Gn.genomeTemoin(cfg),B={};
    for(const b of Gn.BORNES)B[b.cle]=b;
    const urne=Gn.CONTINUS.filter(c=>!pris.has(c)&&typeof T.A[c]==='number'),rng=Gr.mulberry32(((M.P.graine||1)+91)>>>0);
    const prendre=n=>{const genes=[];let somme=0;
      for(let i=0;i<n&&urne.length;i++){const cle=urne.splice(rng.entier(urne.length),1)[0],b=B[cle],e=b.max-b.min;
        let ideal=T.A[cle]+rng.normal()*0.35*e;if(ideal>b.max)ideal=2*b.max-ideal;else if(ideal<b.min)ideal=2*b.min-ideal;ideal=Math.min(b.max,Math.max(b.min,ideal));
        genes.push({cle,ideal,etendue:e});somme+=Math.pow((T.A[cle]-ideal)/e,2);}
      return {genes,a:somme>0?Math.log(4)/somme:0};};
    M.style={flow:prendre(6),argent:prendre(6),figures:prendre(6),raccourcis:prendre(6)};
  }
  const axe=(ax,plein)=>{let s=0;for(const g of ax.genes){const v=genome.A[g.cle];s+=Math.pow(((typeof v==='number'?v:g.ideal)-g.ideal)/g.etendue,2);}return plein*Math.exp(-(ax.a||0)*s);};
  const st=M.style;return {flow:axe(st.flow,4),argent:axe(st.argent,20000),figures:axe(st.figures,5),raccourcis:axe(st.raccourcis,3)};
}
function simuler(o,S){
  S=S||{};const r=rythme(o.genome,S),dur=0.8+0.45*(h32('graine|'+o.graine+'|'+(S.graine||1))/4294967296);
  const u=(h32('mort|'+o.sha+'|'+o.graine+'|'+(S.graineBruit||1))+0.5)/4294967296,vie=-Math.log(1-u)/(r*dur)*60;   /* secondes depuis l'entree */
  const tI=40,tE=45,tH=50,apres=o.apres,tmax=o.tmax||600;
  const fin=Math.min(tE+vie,tH+apres+0.5,tmax),morte=tE+vie<=Math.min(tH+apres,tmax),H=fin>=tH?{t:tH}:null;
  const st=style(o.genome,S),wob=k=>(h32(k+'|'+o.sha+'|'+o.graine+'|'+(S.graineBruit||1))/4294967296);
  const flowObs=Math.max(0,Math.min(4,st.flow*(0.85+0.3*wob('flow')))),argObs=Math.max(0,st.argent*(0.85+0.3*wob('arg')));
  const tFin=Math.round(fin*100)/100;
  const journal=H?[{t:tH,mode:'drive',vSol:120,flow:Math.round(flowObs*100)/100,argent:0},{t:tFin,mode:'drive',vSol:120,flow:Math.round(flowObs*100)/100,argent:Math.round(argObs*tFin/60)}]:[];
  return {valide:true,raisons:[],phaseFin:'drive',morte,cause:morte?'simulee':null,tenu_s:H?Math.round((fin-tH)*100)/100:null,censure:!morte,
    robot:o.main?o.main.decision+','+o.main.appui:null,mort:morte?{etat:{carte:'simulee',s:Math.round(fin*400)}}:null,tFin:tFin,msMur:0,
    imposition:{t:tI},entree:{t:tE},horloge:H,journal:journal,vSeuil:null,carteTenue:o.carte?{carte:o.carte,crochet:1}:null,
    resultat:{jeu_sha:'simulation',simulateur:'epreuve-simulee',pannes:0,cause:morte?'simulee':'temps'},vrai:Math.round(r*10000)/10000,
    vraiFlow:Math.round(st.flow*1000)/1000,vraiArgent:Math.round(st.argent),vraiFigures:Math.round(st.figures*1000)/1000,vraiRaccourcis:Math.round(st.raccourcis*1000)/1000};
}
module.exports={simuler,rythme,style,monde,PAYSAGES};
