const r=[];for(const L of ['fr','en']){await S.charge({c:'jade',m:'matin',g:7,car:97,l:L,q:'fps=0'});await S.js("dbgAuto(1,0,{nit:0,vol:1});return 1");
for(let k=0;k<600;k++){const e=JSON.parse(await S.etat());if(e.s>=(L==='fr'?376:376))break;await S.pas(e.s<330?6:1,e.s<330?16:8,1);}
await S.js("dbgAuto(1,0,{nit:1,vol:1});nitroR=nitroCap();return 1");await S.pas(10,16,1);
r.push(await S.saut('z8'+L,{f:'helico',e:1,n:34,az:98,azM:162,elM:33,imp:21}),S.w);fs.writeFileSync(ST+'/r8.log',r.join('\n'));}
return r;
