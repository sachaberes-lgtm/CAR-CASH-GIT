


























(function(G){
'use strict';
const S={ac:null,dest:null,bus:{},buf:{},off:{},voix:{},der:{},dern:{},ton:0,ok:false,grp:{},m:null,nDec:0,nTot:0,dec:false,
  att:{},use:{},enFile:{},tard:0,perdus:0,evinces:0,demande:null};
const TRIM=-10,FEN=.11,RECUL=-9;
const BUS={
  ui: {db:-5, rev:.05},
  rec:{db: 0, rev:.20},
  fx: {db:+1, rev:.07},
  amb:{db:-4, rev:.30}
};





const POLY_TOUJOURS=/[?&]sans=[^&]*polycourse/.test(String((G.location&&G.location.search)||'')); 
const DENS={off:/[?&]densite=0\b/.test(String((G.location&&G.location.search)||'')),tau:.8,seuil:2,pas:1.3,max:7,base:-2,sh:1.6,shMax:9,n:0,t:0};
function dbL(x){return Math.pow(10,x/20);}
function hasard(a){a>>>=0;return function(){a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}


function salleIR(ac){
  const sr=ac.sampleRate,T=1.25,n=Math.round(sr*T),b=ac.createBuffer(2,n,sr),R=hasard(1618),LN=6.907755;
  for(let c=0;c<2;c++){const d=b.getChannelData(c);let lp=0;
    for(let i=0;i<n;i++){const t=i/sr,dec=Math.exp(-LN*t/1.1),k=Math.min(.95,.25+t*1.4);
      lp+=(R()*2-1-lp)*(1-k);d[i]=lp*dec*(t<.004?t/.004:1);}
    for(const [ms,g] of [[7,.5],[13,.36],[19,.28],[29,.2]]){const i=Math.round(ms/1000*sr)+(c?37:0);if(i<n)d[i]+=g*(c?.9:1);}
  }
  return b;
}





function b64ab(s){const bin=atob(s),n=bin.length,u=new Uint8Array(n);for(let i=0;i<n;i++)u[i]=bin.charCodeAt(i);return u.buffer;}
function charge(){
  if(S.dec)return;const B=G.CCSON_BANQUE;if(!B)return;S.dec=true;S.m=B.m;



  const OC=G.OfflineAudioContext||G.webkitOfflineAudioContext;let ctx=null;
  for(const r of [B.sr||32000,44100]){try{ctx=OC?new OC(1,1,r):null;}catch(e){ctx=null;}if(ctx)break;}


  const SKIP0=(function(){try{return document.documentElement.dataset.palier==='0'&&!/[?&]sonsplein=1/.test(location.search);}catch(e){return false;}})()?{foret:1,banquise:1,ailes:1}:null;
  const saute=function(k){return !!SKIP0&&k!=='__etalon'&&!!SKIP0[(B.m[k.split('#')[0]]||{}).fam];};
  const cles=Object.keys(B.d).filter(function(k){return k!=='__etalon'&&!saute(k);}).sort(function(a,b){const ia=a.split('#')[0],ib=b.split('#')[0];return ((B.m[ib]&&B.m[ib].pre)|0)-((B.m[ia]&&B.m[ia].pre)|0);});









  const DEMANDE=!/[?&](sons|audio)=tout\b/.test(location.search)&&!/[?&]memoire=ancien\b/.test(location.search),TARD=120,VIE=60000; 
  S.gardes=S.gardes||{}; 
  const garde=function(k){const f=B.m[k.split('#')[0]]||{};return !!f.pre||/^ui\./.test(k)||!!S.gardes[k];};
  const fond=DEMANDE?cles.filter(garde):cles,file=[];
  S.nTot=cles.length;let i=0,enCours=0,etalon=B.d.__etalon?0:2;
  const tete=B.tete||.03;






  const ATT_ST=!/[?&]sans=[^&]*attaquestereo/.test(String((G.location&&G.location.search)||''));
  const entier=function(ab){
    const u=new Uint8Array(ab,0,Math.min(ab.byteLength,900));
    for(let i=4;i<u.length-12;i++){const X=u[i]===88&&u[i+1]===105&&u[i+2]===110&&u[i+3]===103,I=u[i]===73&&u[i+1]===110&&u[i+2]===102&&u[i+3]===111;
      if(X||I)return u[i+7]&1?((u[i+8]<<24)+(u[i+9]<<16)+(u[i+10]<<8)+u[i+11])*1152:0;}
    return 0;};
  const rogne=function(buf,n){return n>0?buf.duration*(B.sr||32000)<n-64:null;};
  const attaque=function(buf,n){
    if(S.t0!=null){const r=ATT_ST?rogne(buf,n):null;if(r===null||S.etR==null||r===S.etR)return S.t0;S.recales=(S.recales|0)+1;return r?Math.max(0,tete-.0015):S.t0+.018;}
    const d=buf.getChannelData(0),sr=buf.sampleRate,lim=Math.min(d.length,Math.round((tete+.08)*sr));let k=0;
    while(k<lim&&Math.abs(d[k])<2e-4)k++;
    return k>=lim?tete:Math.max(0,(k-Math.round(.0015*sr))/sr);
  };
  const decode=function(c,b64,ok){let fait=false,nE=0;const une=function(x){if(!fait){fait=true;ok(x,nE);}};
    try{const ab=b64ab(b64);nE=entier(ab); const p=c.decodeAudioData(ab,une,function(){une(null);});if(p&&p.catch)p.catch(function(){une(null);});}catch(e){une(null);}};
  const suivant=function(){
    const c=ctx||S.ac;if(!c)return;
    if(etalon<2){if(etalon===1)return;etalon=1;
      decode(c,B.d.__etalon,function(buf,nE){
        if(buf){const d=buf.getChannelData(0);let k=0,m=0;for(let j=0;j<Math.min(d.length,Math.round(.12*buf.sampleRate));j++){const a=Math.abs(d[j]);if(a>m){m=a;k=j;}}
          if(m>.05){S.t0=Math.max(0,(k-Math.round(.0015*buf.sampleRate))/buf.sampleRate);S.etR=rogne(buf,nE);}}
        B.d.__etalon=null;etalon=2;suivant();});
      return;}
    while(enCours<4&&(file.length||i<fond.length)){
      const cle=file.length?file.shift():fond[i++],b64=B.d[cle];if(!b64||S.buf[cle]){delete S.enFile[cle];continue;}
      enCours++;
      decode(c,b64,function(buf,nE){enCours--;delete S.enFile[cle];
        if(buf){S.buf[cle]=buf;S.off[cle]=(B.m[cle.split('#')[0]]||{}).pcm?Math.max(0,tete-.0015):attaque(buf,nE);S.nDec++;S.use[cle]=performance.now();if(S.amF&&!S.amT&&S.amF[cle.split('#')[0]]===0)amorceSuite();}
        if(!DEMANDE||garde(cle))B.d[cle]=null;
        const a=S.att[cle];if(a){delete S.att[cle];const ret9=Math.round(performance.now()-a.t);S.tardIds=S.tardIds||{};S.tardIds[a.id]=Math.max(S.tardIds[a.id]|0,ret9); const du9=(a.o&&a.o.t>0?a.o.t*1000:0);if(buf&&ret9<TARD+du9){S.tard++;try{play(a.id,du9?Object.assign({},a.o,{t:Math.max(0,du9-ret9)/1000}):a.o);}catch(e){}}else S.perdus++;} 
        suivant();});
    }
  };
  S.demande=function(cle){if(!DEMANDE||S.buf[cle]||S.enFile[cle]||!B.d[cle])return false;S.enFile[cle]=1;file.push(cle);suivant();return true;};



  const PRESSE=!/[?&]sans=[^&]*sonpresse/.test(location.search);
  S.presse=function(cle){if(S.demande(cle))return true;if(!PRESSE||!S.enFile[cle])return false;const k=file.indexOf(cle);if(k>0){file.splice(k,1);file.unshift(cle);}return true;};



  S.chauffe=function(ids,fixe){let n9=0;try{for(const id of ids||[]){const f=B.m[id];if(!f)continue;const bases=f.bases&&f.bases.length?f.bases:[0],nv=Math.max(1,f.v|0);
    for(let v=0;v<nv;v++)for(const b of bases){const cle=id+'#'+v+'#'+b;if(fixe)S.gardes[cle]=1;if(S.buf[cle]){S.use[cle]=performance.now();continue;}if(S.demande(cle))n9++;else if(!fixe&&DEMANDE&&B.d[cle]==null)(S.voulus||(S.voulus={}))[cle]=1;}}}catch(e){}return n9;};  
  const evince=function(vie,seul){
    const now=performance.now(),n=S.ac?S.ac.currentTime:0;
    for(const cle in S.buf){if(!B.d[cle]||garde(cle)||now-(S.use[cle]||0)<vie||(seul&&!seul[cle]))continue;
      const L=S.voix[cle.split('#')[0]];let vive=false;if(L)for(const x of L)if(x.fin>n){vive=true;break;}if(vive)continue;
      delete S.buf[cle];delete S.off[cle];S.nDec--;S.evinces++;if(L)L.length=0;} 
    for(const g9 in S.grp)if(n-S.grp[g9].t>1)S.grp[g9].voix.length=0;};
  if(DEMANDE)setInterval(function(){if(S.enCourse)return;evince(VIE);},10000);





  S.paquet={};S.t0Course=0;
  S.finCourse=function(){S.enCourse=false;if(!DEMANDE)return;const lu={};for(const cle in S.use)if(S.use[cle]>=S.t0Course&&!garde(cle)&&S.buf[cle])lu[cle]=1;
    for(const cle in lu)S.paquet[cle]=1;
    clearTimeout(S.tLib);S.tLib=setTimeout(function(){evince(4000,lu);},4000); };
  S.debutCourse=function(){S.t0Course=performance.now();S.enCourse=true;if(!DEMANDE)return;clearTimeout(S.tLib);for(const cle in S.paquet)if(!S.buf[cle]&&B.d[cle])S.demande(cle);};
  S.relance=suivant;suivant();


  S.ajoute=function(d){for(const k in d){if(B.d[k]!=null||!d[k]||saute(k))continue;B.d[k]=d[k];cles.push(k);if(!DEMANDE||garde(k))fond.push(k);else if(S.voulus&&S.voulus[k]){delete S.voulus[k];S.demande(k);}}S.nTot=cles.length;suivant();};
  if(B.partiel)suite();
}
function suite(){
  const go=function(n){const sc=document.querySelector('script[src*="sons-banque.js"]');if(!sc)return;
    const e=document.createElement('script');e.async=true;e.src=sc.getAttribute('src').replace('sons-banque.js','sons-banque-2.js');
    e.onload=function(){const B2=G.CCSON_BANQUE_2;if(B2&&B2.d&&S.ajoute){S.ajoute(B2.d);G.CCSON_BANQUE_2=null;}};
    e.onerror=function(){e.remove();if(n<3)setTimeout(function(){go(n+1);},4000*(n+1));};
    document.head.appendChild(e);};
  const lance=function(){if(typeof requestIdleCallback==='function')requestIdleCallback(function(){go(0);},{timeout:3000});else setTimeout(function(){go(0);},500);};




  const q9=String((G.location&&G.location.search)||'');
  const app9=(function(){try{return /[?&]banquetard=1\b/.test(q9)||!!(G.Capacitor&&typeof G.Capacitor.isNativePlatform==='function'&&G.Capacitor.isNativePlatform());}catch(e){return false;}})();
  if(app9&&!/[?&]sans=[^&]*banquetard/.test(q9)){
    const BANQUE_DELAI=3000;let parti=false,F=null;const tot=function(){if(parti)return;parti=true;S.banqueTard=Math.round(performance.now());
      if(F&&!F.err){const t9=performance.now(),fin9=function(){if(F.err){go(0);return;}
          if(!F.t&&performance.now()-t9>BANQUE_DELAI){F.err='délai';F.tDelai=Math.round(performance.now());go(0);return;} 
          if(S.filmTranche(performance.now()+4))setTimeout(fin9,30);};fin9();return;} 
      go(0);};





    S.filmDebut=function(){if(parti||F||typeof fetch!=='function')return false;const sc=document.querySelector('script[src*="sons-banque.js"]');if(!sc)return false;
      const f9=F={t:null,re:null,err:false,fini:false,n:0,tr:0,ms:0,pire:0,t0:Math.round(performance.now()),tLu:0,tFin:0};S.banqueFilm=f9;
      try{fetch(sc.getAttribute('src').replace('sons-banque.js','sons-banque-2.js')).then(function(r){if(!r.ok)throw new Error('http '+r.status);return r.text();})
        .then(function(t){if(f9.err)return;if(t.indexOf('CCSON_BANQUE_2')<0)throw new Error('format');f9.t=t;f9.re=/"([^"\\]+)":"([^"\\]*)"/g;f9.tLu=Math.round(performance.now());},function(e){f9.err=String(e&&e.message||e)||true;});}catch(e){f9.err=true;}
      return true;};
    S.filmTranche=function(lim){ 
      const f9=F;if(!f9||f9.err||f9.fini)return false;if(!f9.t)return true;
      const a=performance.now(),d={};let n=0,bout=false;
      while(performance.now()<lim){const m=f9.re.exec(f9.t);if(!m){bout=true;break;}d[m[1]]=m[2];n++;} 
      if(n){f9.n+=n;try{S.ajoute(d);}catch(e){}}
      if(bout){f9.fini=true;f9.t=null;f9.re=null;f9.tFin=Math.round(performance.now());parti=true;if(!S.banqueTard)S.banqueTard=f9.tFin;}
      const d9=performance.now()-a;f9.tr++;f9.ms+=d9;if(d9>f9.pire)f9.pire=d9;
      return !f9.fini;};
    const dc=S.debutCourse;S.debutCourse=function(){tot();return dc.apply(this,arguments);};
    document.addEventListener('cc:revele',function(){setTimeout(tot,1200);addEventListener('pointerdown',tot,{once:true,capture:true});},{once:true}); 
    const filet=function(){setTimeout(tot,45000);};
    if(document.readyState==='complete')filet();else addEventListener('load',filet);
    return;}
  if(document.readyState==='complete')lance();else addEventListener('load',lance);
}
function init(ac,dest){
  if(S.ok)return;
  try{
    S.ac=ac;S.dest=dest||ac.destination;

    const pre=ac.createDelay(.1);pre.delayTime.value=.014;
    const hp=ac.createBiquadFilter();hp.type='highpass';hp.frequency.value=280;
    const cv=ac.createConvolver();cv.normalize=true;cv.buffer=salleIR(ac);
    const ret=ac.createGain();ret.gain.value=.55;
    pre.connect(hp);hp.connect(cv);cv.connect(ret);S.salRet=ret;S.salOn=false;


    setInterval(function(){if(!S.salOn||!S.ac)return;const n=S.ac.currentTime;let fin=S.coupe||0; for(const k in S.voix)for(const x of S.voix[k])if(x.fin>fin)fin=x.fin;
      if(n>fin+1.4){try{S.salRet.disconnect(S.dest);}catch(e){}S.salOn=false;}},500);
    for(const k in BUS){const g=ac.createGain();g.gain.value=dbL(BUS[k].db);
      if(k==='rec'&&!DENS.off){const sh=ac.createBiquadFilter();sh.type='highshelf';sh.frequency.value=3200;sh.gain.value=DENS.base;g.connect(sh);sh.connect(S.dest);S.shelf=sh;}else g.connect(S.dest); 
      const s=ac.createGain();s.gain.value=BUS[k].rev;g.connect(s);s.connect(pre);S.bus[k]=g;(S.env||(S.env={}))[k]=s;}
    S.ok=true;
  }catch(e){S.ok=false;}
  charge();if(S.relance)S.relance();
}



function baseDe(f,st){const B=f.bases;if(!B)return 0;let b=B[0];for(const x of B)if(x<=st+.5)b=x;return b;}




function chef(f,t0){
  const g=f.grp;if(!g)return 0;
  let G1=S.grp[g];if(!G1||t0-G1.t>FEN){G1=S.grp[g]={t:t0,prio:-1,voix:[]};}
  const p=f.prio||0;
  if(p<G1.prio){if(f.cede)return null;return RECUL;}
  if(p>G1.prio){const n=Math.max(t0,S.ac.currentTime);
    for(const y of G1.voix){if(!(y.fin>n))continue;
      try{if(y.cede)y.stop(.01);else y.g.gain.setTargetAtTime(y.g0*dbL(RECUL),n,.012);}catch(e){}}
    G1.prio=p;G1.voix=[];}
  G1.t=Math.max(G1.t,t0);return 0;
}


function play(id,o){
  if(!S.ok||!S.m)return null;const f=S.m[id];if(!f)return null;o=o||{};
  const ac=S.ac,now=ac.currentTime,t0=now+(o.t||0);
  if(f.cd>0&&!o.force&&S.der[id]!=null&&Math.abs(t0-S.der[id])<f.cd)return null;
  const st=(o.st||0)+(f.key?S.ton:0),base=baseDe(f,st);

  let v=0;if(o.var!=null)v=Math.max(0,Math.min(f.v-1,o.var|0));else if(f.v>1){v=Math.floor(Math.random()*f.v);if(v===S.dern[id])v=(v+1)%f.v;}
  let cle=id+'#'+v+'#'+base,ab=S.buf[cle];
  if(!ab){const voulu=cle;for(let k=0;k<f.v&&!ab;k++){cle=id+'#'+k+'#'+base;ab=S.buf[cle];}
    if(!ab){if(S.presse&&S.presse(voulu)&&!o.loop)S.att[voulu]={id:id,o:o,t:performance.now()};return null;}} 






  const PP=(S.enCourse||POLY_TOUJOURS)?G.__ccPoly:null;if(PP&&PP.on&&!o.loop&&!o.force&&(ab.duration-(S.off[cle]||0))<PP.min){PP.ign=(PP.ign|0)+1;return null;}
  S.use[cle]=performance.now();S.dern[id]=v;
  const dbC=chef(f,t0);if(dbC===null)return null;






  {const ch9=G.__ccSonCharge|0,PLAF=ch9>=2?8:ch9===1?11:16;let nv=0,vic=null;
    for(const k in S.voix)for(const x of S.voix[k]){if(!(x.fin>now)||x.fin===1e9||x.bus==='ui'||x.t0>now+.02)continue;nv++;if(!vic||x.fin<vic.fin)vic=x;}
    if(nv>=PLAF&&vic){S.plaf=(S.plaf|0)+1;vic.stop(.005);}}

  const L=S.voix[id]||(S.voix[id]=[]);for(let i=L.length-1;i>=0;i--)if(L[i].fin<now)L.splice(i,1);
  const mx9=(PP&&PP.on&&!o.loop)?Math.max(1,Math.round(f.max*PP.k)):f.max;
  while(L.length>=mx9){if(mx9<f.max)PP.cou=(PP.cou|0)+1;const x=L.shift(),tt=Math.max(now,t0);x.fin=0;S.coupe=Math.max(S.coupe||0,tt+.05);try{x.g.gain.cancelScheduledValues(tt);x.g.gain.setTargetAtTime(0,tt,.005);x.s.stop(tt+.05);}catch(e){}}
  try{
    const s=ac.createBufferSource();s.buffer=ab;
    let rate=Math.pow(2,(st-base)/12)*(o.rate||1)*(1+(Math.random()*2-1)*f.rj);
    if(!(rate>=.125))rate=1;else if(rate>16)rate=16; 
    s.playbackRate.value=rate;
    const off=S.off[cle]||0;
    let dep=off;
    if(o.loop){

      s.loop=true;const B0=G.CCSON_BANQUE;dep=(S.t0!=null?off+.0015:(B0&&B0.tete)||.03); 
      s.loopStart=dep;s.loopEnd=f.lg?Math.min(ab.duration,dep+f.lg):ab.duration;}
    let dD=0;
    if(S.shelf&&!o.loop&&(o.bus||f.bus)==='rec'&&(o.t||0)<.12){ 
      DENS.n=DENS.n*Math.exp(-Math.max(0,now-DENS.t)/DENS.tau)+1;DENS.t=now;
      if(ab.duration<1)dD=-Math.min(DENS.max,DENS.pas*Math.max(0,DENS.n-DENS.seuil));
      try{const sg=S.shelf.gain;sg.cancelScheduledValues(now);sg.setTargetAtTime(DENS.base-Math.min(DENS.shMax,DENS.sh*Math.max(0,DENS.n-1)),now,.04);sg.setTargetAtTime(DENS.base,now+.35,.45);}catch(e){}}
    const g0=dbL(TRIM+f.db+(o.vol||0)+dbC+dD+(Math.random()*2-1)*f.vj);
    const g=ac.createGain();g.gain.value=g0;
    let tete=g;
    if(o.pan&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,o.pan));g.connect(p);tete=p;}
    s.connect(g);tete.connect(S.bus[o.bus||f.bus]||S.bus.rec);
    s.start(t0,dep);S.der[id]=t0;
    if(!S.salOn&&S.salRet&&!(G.__ccSonCharge|0)){try{S.salRet.connect(S.dest);}catch(e){}S.salOn=true;} 
    const x={s:s,g:g,g0:g0,t0:t0,bus:o.bus||f.bus,cede:!!f.cede,fin:o.loop?1e9:t0+(ab.duration-dep)/rate,
      stop:function(tc){try{const n=ac.currentTime;g.gain.cancelScheduledValues(n);g.gain.setTargetAtTime(0,n,tc||.03);s.stop(n+(tc||.03)*6);S.coupe=Math.max(S.coupe||0,n+(tc||.03)*6);}catch(e){}x.fin=0;},
      gain:function(db,tc){try{g.gain.setTargetAtTime(dbL(TRIM+f.db+db),ac.currentTime,tc||.05);}catch(e){}},
      rate:function(r,tc){try{r=+r;if(!(r>=.125))r=1;else if(r>16)r=16;s.playbackRate.setTargetAtTime(r,ac.currentTime,tc||.05);}catch(e){}}};
    if(S.amF&&!S.amT)for(const k9 in S.amF)if(!S.amF[k9]){if(amPeut())amorceSuite();break;} 
    L.push(x);if(f.grp&&S.grp[f.grp]){const V=S.grp[f.grp].voix;V.push(x);if(V.length>32)V.shift();}
    return x;
  }catch(e){return null;}
}
function ton(n){S.ton=+n||0;}




function stopJeu(){if(!S.ac)return;const n=S.ac.currentTime;for(const k in S.voix)for(const x of S.voix[k]){if(x.bus==='ui'||x.fin===1e9||!(x.fin>n))continue;x.stop(.02);}}
function annuleFutur(apres){if(!S.ac)return;const n=S.ac.currentTime+(apres||0);for(const k in S.voix)for(const x of S.voix[k])if(x.t0>n&&x.fin>0){try{x.s.stop();}catch(e){}x.fin=0;}}
function stop(id){const now=S.ac?S.ac.currentTime:0;S.coupe=Math.max(S.coupe||0,now+.08);for(const k in S.voix){if(id&&k!==id)continue;for(const x of S.voix[k]){try{x.g.gain.setTargetAtTime(0,now,.01);x.s.stop(now+.08);}catch(e){}}S.voix[k]=[];}}
function liste(){const o={},M=S.m||(G.CCSON_BANQUE&&G.CCSON_BANQUE.m)||{};for(const id in M){const f=M[id];(o[f.fam]||(o[f.fam]=[])).push({id:id,dit:f.dit});}return o;}










function amPeut(){if(!S.amOk)return !S.enCourse;try{return !!S.amOk();}catch(e){return false;}}
function amorce(ids,ok){try{if(typeof ok==='function')S.amOk=ok;for(const id of ids||[]){if(!S.amF)S.amF={};if(S.amF[id]==null)S.amF[id]=0;}amorceSuite();}catch(e){}}
function amorceSuite(){if(S.amT||!S.amF)return;S.amT=setTimeout(function(){S.amT=0;try{amorceUn();}catch(e){}},120);}
function amorceUn(){const ac=S.ac;if(!S.ok||!ac||ac.state!=='running')return; 
  if(!amPeut()){S.amNon=(S.amNon|0)+1;return;} 
  for(const id in S.amF){if(S.amF[id])continue;const f=S.m&&S.m[id];if(!f){S.amF[id]=2;continue;}
    const cle=id+'#0#'+((f.bases&&f.bases[0])||0),ab=S.buf[cle];if(!ab){if(S.demande)S.demande(cle);continue;} 
    const n=ac.currentTime,src=ac.createBufferSource(),g=ac.createGain();src.buffer=ab;g.gain.value=0;src.connect(g);g.connect(S.bus[f.bus]||S.bus.rec||S.dest);
    src.start(n,S.off[cle]||0);src.stop(n+.03);S.use[cle]=performance.now();S.amF[id]=1;S.amN=(S.amN|0)+1;amorceSuite();return;}} 
G.CCSON={charge:charge,init:init,play:play,amorce:amorce,chauffe:function(ids,fixe){try{return S.chauffe?S.chauffe(ids,fixe):0;}catch(e){return 0;}},ton:ton,stop:stop,liste:liste,annuleFutur:annuleFutur,stopJeu:stopJeu,
  bus:function(k){return S.bus[k]||null;},
  salle:function(k,v){try{const s=S.env&&S.env[k];if(s&&v>=0&&v<=1)s.gain.setTargetAtTime(v,S.ac.currentTime,.15);}catch(e){}}, 
  existe:function(id){return !!(S.m&&S.m[id]);},
  filmDebut:function(){try{return S.filmDebut?S.filmDebut():false;}catch(e){return false;}},filmTranche:function(lim){try{return S.filmTranche?S.filmTranche(lim):false;}catch(e){return false;}}, 
  finCourse:function(){if(S.finCourse)S.finCourse();},enCourse:function(){S.enCourse=true;},horsCourse:function(){S.enCourse=false;},debutCourse:function(){if(S.debutCourse)S.debutCourse();},
  densite:function(){return {actif:!!S.shelf,n:+DENS.n.toFixed(2),plateau:S.shelf?+S.shelf.gain.value.toFixed(1):null};}, 
  etat:function(){let oct=0,n=0;for(const k in S.buf){const b=S.buf[k];if(b){n++;oct+=b.length*b.numberOfChannels*4;}}
    return{amorces:S.amN|0,amorcesRefusees:S.amNon|0,ok:S.ok,ton:S.ton,decodes:S.nDec,total:S.nTot,salle:!!S.salOn,residents:n,mo:Math.round(oct/104857.6)/10,tardifs:S.tard,perdus:S.perdus,tardIds:S.tardIds||{},plafonnes:S.plaf|0,evinces:S.evinces,enAttente:Object.keys(S.att).length,banqueTard:S.banqueTard|0,banqueFilm:S.banqueFilm?{debut:S.banqueFilm.t0,lu:S.banqueFilm.tLu,fin:S.banqueFilm.tFin,sons:S.banqueFilm.n,tranches:S.banqueFilm.tr,ms:Math.round(S.banqueFilm.ms),pire:Math.round(S.banqueFilm.pire*10)/10,err:S.banqueFilm.err,delai:S.banqueFilm.tDelai||0}:null};},

  attaques:function(){const v=Object.keys(S.off).map(function(k){return Math.round(S.off[k]*1000);}).sort(function(a,b){return a-b;});
    return {etalon:S.t0==null?null:Math.round(S.t0*10000)/10,etalonRogne:S.etR==null?null:S.etR,recales:S.recales|0,n:v.length,min:v[0],med:v[v.length>>1],max:v[v.length-1],hors:Object.keys(S.off).filter(function(k){return S.off[k]<.02||S.off[k]>.07;})};}};



try{if(!G.CC_COLONNE){if(typeof requestIdleCallback==='function')requestIdleCallback(charge,{timeout:1500});else setTimeout(charge,300);}}catch(e){}
})(typeof window!=='undefined'?window:globalThis);
