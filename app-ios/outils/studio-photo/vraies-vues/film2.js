S.nbp=()=>S.js("return pickups.filter(p=>p.mesh&&p.mesh.visible!==false&&!p.nitro&&!p.pow&&p.s>s+Math.abs(vA)*.2+6&&p.s<s+Math.abs(vA)*.35+60).length");
S.cherche=async(min,max)=>{for(let k=0;k<(max||120);k++){const e=JSON.parse(await S.etat());if(e.go)return 'mort';if(e.mode==='drive'&&await S.nbp()>=min&&await S.js('return side>0'))return e.s;await S.pas(4,16,1);}return 'rien';};
S.tournee=async(nom,o)=>{const r=[],F=o.F;await S.js(`dbgAuto(1,0,{nit:${o.nit||0},vol:1});return 1`);for(let k=0;k<(o.avant||300);k+=60)await S.pas(60,16,1);
 for(let j=0;j<o.N;j++){const f=F[j%F.length];const c=await S.cherche(o.min==null?5:o.min,140);r.push(String(c));if(c==='mort')break;await S.js("dbgAuto(1,0,{nit:1,vol:1});nitroR=nitroCap();return 1");await S.pas(o.elan||10,16,1);
  r.push(await S.saut(nom+'-'+String(j).padStart(2,'0')+f.slice(0,3),{f,e:2,n:80,az:o.az||98,azM:167,imp:o.imp||21}));await S.pose();await S.js(`dbgAuto(1,0,{nit:${o.nit||0},vol:1});return 1`);await S.pas(o.entre||60,16,1);fs.writeFileSync(ST+'/tour-'+nom+'.log',r.join('\n'));}
 r.push(await S.etat());fs.writeFileSync(ST+'/tour-'+nom+'.log',r.join('\n'));return r.length;};
