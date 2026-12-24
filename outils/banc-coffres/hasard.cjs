/* 600 000 remplissages par la vraie fonction du jeu : chi² par place, par voiture, indépendance de deux coffres voisins, ordre des voitures ; puis 60 000 avec une sauvegarde très différente */
const N=require('../nav.cjs');
const lg=x=>{const c=[76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,.1208650973866179e-2,-.5395239384953e-5];let y=x,t=x+5.5;t-=(x+.5)*Math.log(t);let s=1.000000000190015;for(const k of c)s+=k/++y;return -t+Math.log(2.5066282746310005*s/x);};
const pchi=(x,k)=>{const a=k/2;x/=2;if(x<=0)return 1;if(x<a+1){let s=1/a,d=s,n=a;for(let i=0;i<500;i++){n++;d*=x/n;s+=d;if(d<s*1e-12)break;}return 1-s*Math.exp(-x+a*Math.log(x)-lg(a));}let b=x+1-a,c=1e300,d=1/b,h=d;for(let i=1;i<500;i++){const an=-i*(i-a);b+=2;d=an*d+b;d=1/(Math.abs(d)<1e-300?1e-300:d);c=b+an/c;const q=d*c;h*=q;if(Math.abs(q-1)<1e-12)break;}return h*Math.exp(-x+a*Math.log(x)-lg(a));};
const chi=(O,E)=>O.reduce((s,o,i)=>s+(o-E[i])**2/E[i],0);
(async()=>{const g=await N.ouvre({w:390,h:844,dpr:1});try{await g.pret(60000);
 const T=async(n,titre)=>{const r=JSON.parse(await g.ev("JSON.stringify(dbgCoffre.tirages("+n+"))"));console.log('\n'+titre,r.n,'remplissages = ',3*r.n,'coffres');let pire=1;
  const dit=(nom,x,k)=>{const p=pchi(x,k);pire=Math.min(pire,p);console.log('  '+nom.padEnd(26),'chi²',x.toFixed(1).padStart(6),'ddl',k,' p =',p.toFixed(3));};
  const E=r.p.map(p=>p*r.n);console.log('  '+'lot'.padEnd(8),'table'.padStart(8),['tacot','berline','bolide','gauche','milieu','droite'].map(s=>s.padStart(8)).join(''));
  r.ids.forEach((d,i)=>console.log('  '+d.padEnd(8),(100*r.p[i]).toFixed(2).padStart(7)+'%',[...r.parVoiture,...r.parPlace].map(v=>(100*v[i]/r.n).toFixed(2).padStart(7)+'%').join('')));
  ['tacot','berline','bolide'].forEach((d,i)=>dit('voiture '+d,chi(r.parVoiture[i],E),7));['gauche','milieu','droite'].forEach((d,i)=>dit('place '+d,chi(r.parPlace[i],E),7));
  const o=[],e=[];r.paires.forEach((l,a)=>l.forEach((c,b)=>{o.push(c);e.push(r.p[a]*r.p[b]*r.n);}));dit('deux coffres indépendants',chi(o,e),63);
  const K=Object.values(r.ordres);dit('ordre des voitures ('+K.length+')',chi(K,K.map(()=>r.n/6)),5);return pire;};
 const a=await T(+process.argv[2]||600000,'SAUVEGARDE NEUVE');
 await g.ev("(function(){dbgCoffre(9);dbgChance('bon',3);dbgChance('boost',3);})();1");const b=await T(200000,'SAUVEGARDE RICHE (9 clés, tiroirs pleins)');
 console.log('\nplus petite p sur 18 tests :',Math.min(a,b).toFixed(4),Math.min(a,b)>.0005?'→ RIEN D’ANORMAL':'→ ANOMALIE');}finally{g.ferme();process.exit(0);}})();
