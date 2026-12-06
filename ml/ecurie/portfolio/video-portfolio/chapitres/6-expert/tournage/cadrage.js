#!/usr/bin/env node
/* ===== CHAPITRE 6 : LES DEUX VOITURES SONT-ELLES DANS LE CADRE AU DEPASSEMENT ? (6/12/2026, session ch6 ; verdict essai v1 : « les deux voitures
   dans le cadre, chacune a plus de 120 px de large, +-0,3 s autour de l'instant du depassement : verifie-le avec images.json ») =====
   images.json du studio ne donne que deux points par voiture ; ce script projette la BOITE de chaque caisse (fiche CARS : l x w x h, le cap tire
   de deux poses voisines, le haut de la caisse) par la camera du studio (camera.json : position, visee, haut, fov vertical, roulis), en
   1920 x 1080, et donne la largeur a l'ecran (px) et la part de la boite dans le cadre, image par image.
   usage : node cadrage.js <dossier du film ou de --camera-seule> --plan <plan.json> --paire expert-g6000481,nitro-tenue-g6000481@22.47 [--paire …]
           [--l 4.0 --w 1.9 --h 0.75] [--marge 0.3] [--min 120] [--toujours expert-g6000481 [--min-toujours 120]]
   --toujours (verdict v2 : « le heros doit rester grand : 120 px au moins sur TOUT le plan ») : cette voiture, a CHAQUE image du film, a la
   meme regle (largeur et 80 % dans le cadre) ; le rapport donne les tranches ou elle est trop petite.
   --auto <hote> : les paires sont trouvees dans camera.json (l'instant ou la voiture <hote> passe chaque autre voiture : signe de l'ecart le long de
   son avant, poses de deux images voisines du meme plan) ; plus besoin des instants a la main (les trajectoires sans ecran trainent jusqu'a 0,25 s).
   --toujours compte aussi le TOIT (verdict partie 1 v1) : le haut de la caisse projete doit pencher de moins de --toit 60 degres sur le haut de l'ecran ;
   --boites <sortie.json> ecrit la boite a l'ecran de cette voiture a chaque image ([x0,y0,x1,y1,toit]) pour que le montage place l'habillage hors de la caisse.
   --garder <fichier.json> ({garder:[[de,a),…]] en images du film) : seules ces images comptent (les elans des cameras ne sont pas montres).
   L'instant d'une paire est en temps de course de l'HOTE (celui du plan) ; rend 0 si toutes les paires passent, 1 sinon. */
'use strict';
const fs=require('fs'),path=require('path');
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:d;};
const DOS=A[0],PLAN=JSON.parse(fs.readFileSync(opt('plan'),'utf8'));
const L=+opt('l',4.0),Wd=+opt('w',1.9),Hd=+opt('h',0.75),MARGE=+opt('marge',0.3),MIN=+opt('min',120),W=1920,H=1080;
const CAM=JSON.parse(fs.readFileSync(path.join(DOS,'camera.json'),'utf8'));
const ids=CAM.voitures.map(v=>v.rejeu),N=CAM.cam.length;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const nor=a=>{const n=Math.hypot(...a)||1;return mul(a,1/n);};
/* la camera de l'image i : repere (droite, haut, arriere) comme three.js lookAt, puis le roulis autour de l'axe de visee */
function camera(i){const c=CAM.cam[i],p=c.slice(0,3),v=c.slice(3,6),up=c.slice(6,9),fov=c[9],rl=(c[10]||0)*Math.PI/180;
  const z=nor(sub(p,v));let x=nor(cr(up,z)),y=cr(z,x);
  if(rl){const cs=Math.cos(rl),sn=Math.sin(rl),x2=add(mul(x,cs),mul(y,sn)),y2=add(mul(y,cs),mul(x,-sn));x=x2;y=y2;}
  return {p,x,y,z,f:(H/2)/Math.tan(fov*Math.PI/360)};}
const proj=(C,q)=>{const d=sub(q,C.p),zc=-dot(d,C.z);if(zc<=0.05)return null;return [W/2+dot(d,C.x)/zc*C.f,H/2-dot(d,C.y)/zc*C.f];};
/* la boite de la voiture k a l'image i : centre = pose (le bas de la caisse), avant = d'une pose a la suivante, haut = celui de la caisse */
function boite(i,k){const P=CAM.voitures[k].poses,a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],c=P[i];if(!c||!c[6])return null;
  const o=c.slice(0,3),up=nor(c.slice(3,6));let av=sub(b.slice(0,3),a.slice(0,3));
  /* temps arrete (gel) : deux poses voisines identiques, le cap se prend sur la derniere pose qui bougeait */
  for(let j=i-2;Math.hypot(...av)<1e-3&&j>=0;j--)av=sub(c.slice(0,3),P[j].slice(0,3));
  for(let j=i+2;Math.hypot(...av)<1e-3&&j<P.length;j++)av=sub(P[j].slice(0,3),c.slice(0,3));   /* temps fige au depart : le cap de la suite */av=nor(sub(av,mul(up,dot(av,up))));const cote=cr(av,up);
  const pts=[];for(const sl of [-.5,.5])for(const sw of [-.5,.5])for(const sh of [0,1])pts.push(add(add(add(o,mul(av,sl*L)),mul(cote,sw*Wd)),mul(up,sh*Hd)));return pts;}
function mesure(i,k){const C=camera(i),B=boite(i,k);if(!B)return {larg:0,dedans:0};const q=B.map(b=>proj(C,b));if(q.some(x=>!x))return {larg:0,dedans:0};
  const xs=q.map(v=>v[0]),ys=q.map(v=>v[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  const ix=Math.max(0,Math.min(x1,W)-Math.max(x0,0)),iy=Math.max(0,Math.min(y1,H)-Math.max(y0,0)),aire=(x1-x0)*(y1-y0)||1;
  /* verdict partie 1 v1, point 1 : « toit vers le haut de l'ecran, a +-60 degres » : l'angle a l'ecran entre le haut de la caisse projete et le haut de l'image */
  const P=CAM.voitures[k].poses[i],o=P.slice(0,3),b0=proj(C,o),b1=proj(C,add(o,nor(P.slice(3,6))));
  const toit=b0&&b1?Math.round(Math.atan2(b1[0]-b0[0],-(b1[1]-b0[1]))*180/Math.PI):180;
  return {larg:Math.round(ix),dedans:+((ix*iy)/aire).toFixed(2),x:Math.round((x0+x1)/2),y:Math.round((y0+y1)/2),toit,boite:[Math.round(x0),Math.round(y0),Math.round(x1),Math.round(y1)]};}
const tc=CAM.quel.map(q=>q.tc);
const GARDE=opt('garder',null)?JSON.parse(fs.readFileSync(opt('garder'),'utf8')).garder:[[0,N]],montre=i=>GARDE.some(([a,b])=>i>=a&&i<b);
let ok=true;const rapport=[];
const PAIRES=(()=>{const r=[];for(let j=0;j<A.length;j++)if(A[j]==='--paire')r.push(A[j+1]);return r;})();
const AUTO=opt('auto',null);
if(AUTO){const h=ids.indexOf(AUTO),Ph=CAM.voitures[h].poses;
  for(let k=0;k<ids.length;k++){if(k===h)continue;const Pk=CAM.voitures[k].poses;let avant=null;
    for(let i=0;i<N;i++){const a=Ph[i],b=Pk[i];if(!a||!b||!a[6]||!b[6]||(i>0&&Math.abs(tc[i]-tc[i-1]-1/60)>0.002)||(i>0&&Ph[i-1]&&Math.hypot(a[0]-Ph[i-1][0],a[1]-Ph[i-1][1],a[2]-Ph[i-1][2])>30)){avant=null;continue;}
      const av=nor(sub(Ph[Math.min(N-1,i+1)].slice(0,3),Ph[Math.max(0,i-1)].slice(0,3))),d=dot(sub(a.slice(0,3),b.slice(0,3)),av);
      if(avant!==null&&avant<0&&d>=0)PAIRES.push(AUTO+','+ids[k]+'@'+tc[i].toFixed(3));avant=d;}}}
for(const s of PAIRES){
  const [paire,t]=s.split('@'),[a,b]=paire.split(','),ka=ids.indexOf(a),kb=ids.indexOf(b),T=+t;
  if(ka<0||kb<0)throw new Error('voiture absente du plan : '+paire);
  const imgs=tc.map((x,i)=>[x,i]).filter(([x,i])=>Math.abs(x-T)<=MARGE&&montre(i)).map(([,i])=>i);
  let pire={larg:1e9},bon=0;const lignes=[];
  for(const i of imgs){const ma=mesure(i,ka),mb=mesure(i,kb),m=Math.min(ma.larg*(ma.dedans>=.8?1:0),mb.larg*(mb.dedans>=.8?1:0));
    if(m>=MIN)bon++;if(m<pire.larg)pire={larg:m,i,ma,mb};if(i%6===0)lignes.push([+tc[i].toFixed(2),ma.larg,ma.dedans,mb.larg,mb.dedans]);}
  const passe=imgs.length>0&&bon===imgs.length;if(!passe)ok=false;
  rapport.push({paire,instant:T,images:imgs.length,bonnes:bon,passe,pire:{tc:pire.i!=null?+tc[pire.i].toFixed(2):null,a:pire.ma,b:pire.mb},
    toutes_les_6_images:'[tc, larg a, part dans le cadre a, larg b, part b]',lignes});}
const TJ=opt('toujours',null),MINT=+opt('min-toujours',MIN),TOIT=+opt('toit',60);let toujours=null;
if(TJ){const k=ids.indexOf(TJ);if(k<0)throw new Error('voiture absente du plan : '+TJ);
  const larg=[],envers=[];for(let i=0;i<N;i++){const m=mesure(i,k);larg.push(!montre(i)?1e9:m.dedans>=.8?m.larg:0);if(montre(i)&&Math.abs(m.toit)>TOIT)envers.push(i);}
  const trous=[];let d=-1;for(let i=0;i<=N;i++){const mal=i<N&&larg[i]<MINT;/* images non montrees : 1e9, jamais trop petites */if(mal&&d<0)d=i;if(!mal&&d>=0){const sl=larg.slice(d,i);
    trous.push({de:+(d/60).toFixed(2),a:+(i/60).toFixed(2),tc:[+tc[d].toFixed(2),+tc[i-1].toFixed(2)],images:i-d,min:Math.min(...sl),montre:[+tc[d].toFixed(2)]});d=-1;}}
  const tri=larg.filter(x=>x<1e9).sort((a,b)=>a-b);toujours={voiture:TJ,min:MINT,images:tri.length,bonnes:tri.filter(x=>x>=MINT).length,plusPetite:tri[0],mediane:tri[N>>1],trous};
  /* les tranches ou le toit penche de plus de TOIT degres a l'ecran (caisse vue a l'envers ou sur le flanc) */
  const tr=[];for(const i of envers){const d=tr[tr.length-1];if(d&&d[1]===i-1)d[1]=i;else tr.push([i,i]);}
  toujours.toit={max:TOIT,images:envers.length,tranches:tr.map(([a,b])=>({de:a,a:b,images:b-a+1,pire:Math.max(...envers.filter(x=>x>=a&&x<=b).map(x=>Math.abs(mesure(x,k).toit)))}))};
  if(trous.length||envers.length)ok=false;
  if(opt('boites',null)){const B={aide:'par image du film : [x0,y0,x1,y1,toit en degres] de la boite projetee de '+TJ+' (1920 x 1080 ; null si derriere la camera) ; cadrage.js',voiture:TJ,images:[]};
    for(let i=0;i<N;i++){const m=mesure(i,k);B.images.push(m.boite?m.boite.concat([m.toit]):null);}fs.writeFileSync(opt('boites',null),JSON.stringify(B));}}
console.log(JSON.stringify({film:DOS,toujours,critere:'chaque voiture >= '+MIN+' px de large et >= 80 % de sa boite dans le cadre, a +-'+MARGE+' s',rapport},null,1));
process.exit(ok?0:1);
