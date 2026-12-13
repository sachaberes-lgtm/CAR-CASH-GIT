#!/usr/bin/env node
/* ===== EXTRAIRE, PARTIE PAR PARTIE ET PALIER PAR PALIER, CE QUE FAIT LA MAIN AU SOL (29/11/2026, etude « le delai de la main ») =====
   Aucune course jouee. Pour Sacha (16 parties au clavier) et les pilotes de l'echelle (48 parties chacun), range dans sorties/extrait.json,
   pour chaque partie et chaque tranche de paliers, des SOMMES (pour qu'un tirage des parties redonne un intervalle) :
     · temps roule, temps au sol, morts ;
     · l'AVANCE : pour des decalages L de -1 a +1 s, les sommes qui donnent la correlation entre le volant a l'instant t et la courbure de la
       route a l'endroit ou sera la caisse L secondes plus tard (s + v.L). L > 0 : le volant suit une route encore devant ;
     · les VIRAGES (regle au-dessus de virages()) : l'instant ou le volant part dans le sens du
       virage (le volant lisse passe 0,3) par rapport a l'instant ou la caisse arrive au debut du virage, le centre de gravite du volant
       donne dans ce sens sur -1,5 a +1,5 s, la place et la vitesse dans la seconde d'avant ;
     · le PLACEMENT et la VITESSE au sol (|ecart a l'axe|, part au-dela de 0,7 demi-largeur, vitesse / croisiere du palier, nitro, drift) ;
     · le DOSAGE (coups de volant |volant lisse| > 0,3, leur duree, les coups qui changent de cote, les changements de sens du deplacement
       lateral comme mainDe de ml/bot/mesures.js, le temps en travers comme analyser-essai.js des murs) ;
     · le RATTRAPAGE (sorties par le bord, celles suivies d'une mort avant la pose suivante, poses suivies d'une mort dans les 1,5 s) ;
     · l'EXPOSITION (les memes comptes par map).
   usage : node extraire.js  (environ une minute) */
'use strict';
const fs=require('fs'),path=require('path');const D=require('./commun-delai');const C=D.C;
const PILOTES=['sacha','main-lente','temoin','reaction-50','reaction-0','sans-coups','machine'];
const LAGS=[];for(let i=-20;i<=20;i++)LAGS.push(+(i*.05).toFixed(2));
const K1=.2,K0=.08;
/* un debut de virage : la courbure passe K1 (rayon < 290 m) dans un sens, y reste 30 m, alors qu'elle etait sous K0 (rayon > 700 m) ou de
   l'autre sens moins de 50 m plus tot (les routes tournent presque tout le temps : un debut de virage est surtout un changement de sens) */
function virages(R){if(R._vir)return R._vir;const L=R.P.length*R.pas,out=[];const calme={1:-1e9,'-1':-1e9};let dernier=-1e9;
  for(let s=25;s<L-40;s+=5){const k=D.kappa(R,s);if(k==null)continue;
    for(const sg of [1,-1])if(k*sg<K0)calme[sg]=s;
    const sg=Math.sign(k);
    if(Math.abs(k)>=K1&&s-calme[sg]<=50&&calme[sg]>dernier){let ok=true,pk=0;for(let u=s;u<=s+30;u+=5){const q=D.kappa(R,u);if(q==null||q*sg<K1*.8){ok=false;break;}pk=Math.max(pk,Math.abs(q));}
      if(ok){out.push({s0:s,sig:sg,pk});dernier=s;}}}
  return R._vir=out;}
const nouveau=()=>({t:0,sol:0,morts:0,lag:LAGS.map(()=>[0,0,0,0,0,0]),latAbs:0,lat07:0,vr:0,nit:0,drift:0,coups:0,coupsDur:0,inv:0,basc:0,trav:0,travSol:0,
  bords:0,bordsMort:0,poses:0,mortsPose:0,vir:[],cartes:{}});
const out={pilotes:{},lags:LAGS,regle_virage:{K1,K0}};
for(const p of PILOTES){const PP=D.parties(p);out.pilotes[p]=[];
  for(const c of PP){const col={};c.cols.forEach((k,i)=>col[k]=i);const E=c.ech,g=(e,k)=>e[col[k]],pal=C.palierAuTemps(c),A={};
    c.routes.forEach(R=>R&&R.P&&D.prepareRoute(R));
    const acc=n=>{const k=D.tranche(n);return A[k]=A[k]||nouveau();};
    const carteDe=e=>((c.routes[g(e,'r')]||{}).carte||'?').replace('crypto','ville');
    const parCarte=(o,cr)=>o.cartes[cr]=o.cartes[cr]||{t:0,sol:0,morts:0,bords:0,bordsMort:0};
    const T=E.map(e=>g(e,'t'));
    const iAu=t=>{let lo=0,hi=E.length-1;while(lo<hi){const m=(lo+hi+1)>>1;if(T[m]<=t)lo=m;else hi=m-1;}return lo;};
    let coup=null,dernierCote=0,finDernier=-9,sens=0;
    for(let i=1;i<E.length;i++){const a=E[i-1],e=E[i],dt=T[i]-T[i-1];if(dt<=0||dt>.5){coup=null;continue;}
      const n=pal(T[i]),o=acc(n),cr=carteDe(e),oc=parCarte(o,cr);o.t+=dt;oc.t+=dt;
      const sol=g(e,'m')===0&&g(a,'m')===0&&g(a,'r')===g(e,'r');
      if(!sol){coup=null;sens=0;continue;}
      const R=c.routes[g(e,'r')],s=g(e,'s'),v=g(e,'kmh')/3.6,st=g(e,'steer'),lat=g(e,'lat');
      o.sol+=dt;oc.sol+=dt;o.latAbs+=Math.abs(lat)/28*dt;if(Math.abs(lat)/28>.7)o.lat07+=dt;o.vr+=v/C.vCroisiere(n)*dt;
      if(g(e,'nit'))o.nit+=dt;if(g(e,'drift'))o.drift+=dt;
      /* les coups de volant lus sur le volant lisse */
      const cote=st>.3?1:st<-.3?-1:0;
      if(cote){if(coup&&coup.cote===cote)coup.d+=dt;else{coup={cote,d:dt};o.coups++;if(dernierCote&&cote!==dernierCote&&T[i]-finDernier<.6)o.inv++;}}
      else if(coup){o.coupsDur+=coup.d;dernierCote=coup.cote;finDernier=T[i];coup=null;}
      /* changements de sens du deplacement lateral (comme mainDe) et temps en travers (comme analyser-essai.js) */
      const vl=(lat-g(a,'lat'))/dt,sg=vl>1.5?1:vl<-1.5?-1:0;if(sg&&sens&&sg!==sens)o.basc++;if(sg)sens=sg;
      if(dt>=.05&&dt<=.2&&v>=30){const cap=Math.abs(vl)/v;if(cap<=1.5){o.travSol+=dt;if(cap>.35)o.trav+=dt;}}
      /* l'avance : correlation volant / courbure plus loin */
      if(R&&R._cap&&v>20&&!D.envers(R,s))LAGS.forEach((L,j)=>{const k=D.kappa(R,s+v*L);if(k==null)return;const q=o.lag[j];q[0]++;q[1]+=st;q[2]+=k;q[3]+=st*st;q[4]+=k*k;q[5]+=st*k;});
      /* un debut de virage franchi entre a et e */
      if(R&&R._cap)for(const V of virages(R)){if(!(g(a,'s')<V.s0&&s>=V.s0))continue;
        const t0=T[i-1]+(V.s0-g(a,'s'))/(s-g(a,'s'))*dt,j0=iAu(t0-1.5),j1=iAu(t0+1.5);
        let ok=true;for(let j=iAu(t0-1);j<=i;j++)if(g(E[j],'m')!==0||g(E[j],'r')!==g(e,'r'))ok=false;if(!ok||j0===0)continue;
        let bord=null,deja=V.sig*g(E[j0],'steer')>.3,m=0,mt=0;
        for(let j=j0+1;j<=j1&&j<E.length;j++){const x=V.sig*g(E[j],'steer'),x0=V.sig*g(E[j-1],'steer');
          if(bord==null&&x>.3&&x0<=.3&&T[j]>=t0-1.5)bord=T[j-1]+(.3-x0)/(x-x0)*(T[j]-T[j-1])-t0;
          if(x>0){m+=x;mt+=x*(T[j]-t0);}}
        let ins=0,l7=0,vr=0,ni=0,dr=0,nb=0;for(let j=iAu(t0-1);j<=i;j++){const f=E[j];const la=g(f,'lat')/28;ins+=-V.sig*la;if(Math.abs(la)>.7)l7++;vr+=g(f,'kmh')/3.6/C.vCroisiere(n);if(g(f,'nit'))ni++;if(g(f,'drift'))dr++;nb++;}
        const jm2=iAu(t0-2),dv=(g(e,'kmh')-g(E[jm2],'kmh'))/Math.max(1,g(E[jm2],'kmh'));
        o.vir.push([bord==null?null:+bord.toFixed(3),m>0?+(mt/m).toFixed(3):null,deja?1:0,+(ins/nb).toFixed(3),+(l7/nb).toFixed(2),+(vr/nb).toFixed(3),+(ni/nb).toFixed(2),+(dr/nb).toFixed(2),+dv.toFixed(3),+V.pk.toFixed(3)]);}
    }
    /* les evenements : sorties par le bord, poses, morts */
    const ev=c.ev.slice().sort((x,y)=>x[0]-y[0]);
    for(let q=0;q<ev.length;q++){const x=ev[q],e=E[iAu(x[0])],n=pal(x[0]),o=acc(n),oc=parCarte(o,carteDe(e));
      if(x[1]==='mort'){o.morts++;oc.morts++;}
      else if(x[1]==='decol'&&x[2]==='bord'){o.bords++;oc.bords++;let mort=false;
        for(let r=q+1;r<ev.length;r++){if(ev[r][1]==='pose'||ev[r][0]>x[0]+8)break;if(ev[r][1]==='mort'){mort=true;break;}}
        if(mort){o.bordsMort++;oc.bordsMort++;}}
      else if(x[1]==='pose'){o.poses++;for(let r=q+1;r<ev.length;r++){if(ev[r][0]>x[0]+1.5||ev[r][1]==='decol')break;if(ev[r][1]==='mort'){o.mortsPose++;break;}}}}
    out.pilotes[p].push(A);}
  console.error(p,PP.length,'parties');}
fs.writeFileSync(path.join(__dirname,'sorties','extrait.json'),JSON.stringify(out));
