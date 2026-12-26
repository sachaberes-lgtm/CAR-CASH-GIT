/* garde-depart-test.cjs [fichier] : LE CHIEN DE GARDE DU LANCEMENT (code/page/debut-corps.html) ne compte pas le temps passé derrière.
   On joue la vraie fonction `garde` avec une horloge et des minuteurs de poche. node app-ios/outils/garde-depart-test.cjs [autre debut-corps.html] */
const fs=require('fs'),path=require('path'),vm=require('vm');
const t=fs.readFileSync(process.argv[2]||path.join(__dirname,'../../code/page/debut-corps.html'),'utf8');
const i=t.indexOf('  var garde=function(n){'),j=t.indexOf('  garde(0);',i);if(i<0||j<0)throw new Error('garde introuvable');
let ko=0;const dit=(c,x)=>{if(!c)ko++;console.log((c?'  ✓ ':'  ✗ ')+x);};
function scene(plan){ /* plan(t,monde) règle le monde ; `dort` [a,b] : la page est gelée, ses minuteurs sonnent à b */
  const m={now:0,file:[],cale:null},doc={readyState:'complete',hidden:false,getElementById:()=>null},w={__gameReady:false,__crash:x=>{if(m.cale==null)m.cale=m.now;}};
  const ctx={window:w,document:doc,Date:{now:()=>m.now},setTimeout:(f,d)=>{m.file.push({t:m.now+(d||0),f});},setInterval:()=>0,clearInterval(){},ccEn:()=>false,console};
  vm.runInNewContext(t.slice(i,j)+';garde(0);',ctx);
  for(let k=0;k<4000;k++){m.now+=50;const d=plan.dort;if(d&&m.now>d[0]&&m.now<d[1]){doc.hidden=true;continue;}if(d&&m.now>=d[1])doc.hidden=false;
    if(plan.cache)doc.hidden=m.now<plan.cache;if(plan.pret&&m.now>=plan.pret)w.__gameReady=true;
    const s=m.file.filter(x=>x.t<=m.now);m.file=m.file.filter(x=>x.t>m.now);s.forEach(x=>x.f());}
  return m.cale;}
let c=scene({dort:[3000,63000],pret:66000});dit(c==null,'quittée à 3 s, revenue à 63 s, prête à 66 s : pas d’écran « a calé »'+(c==null?'':' (posé à '+c/1000+' s)'));
c=scene({cache:20000,pret:23000});dit(c==null,'lancée app cachée jusqu’à 20 s, prête à 23 s : pas d’écran « a calé »'+(c==null?'':' (posé à '+c/1000+' s)'));
c=scene({pret:5000});dit(c==null,'lancement normal : rien');
c=scene({});dit(c!=null&&c<=8200,'le jeu ne démarre jamais, app devant : l’écran se pose toujours à 8 s ('+(c==null?'jamais':c/1000+' s')+')');
c=scene({dort:[3000,63000]});dit(c!=null&&c<=80000,'quittée, revenue, et le jeu ne démarre jamais : l’écran finit par se poser ('+(c==null?'jamais':c/1000+' s')+')');
console.log(ko?'ÉCHEC '+ko:'OK chien de garde');process.exit(ko?1:0);
