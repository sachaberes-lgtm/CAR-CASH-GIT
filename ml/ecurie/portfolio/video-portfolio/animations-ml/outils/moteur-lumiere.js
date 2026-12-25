/* ===== LE MOTEUR DE LUMIERE (25/12/2026, animations ML de la video portfolio) =====
   Un petit rendu en Node, sans navigateur ni carte graphique : une toile en lumiere lineaire (nombres a virgule), des traits, halos et neurones
   qui S'AJOUTENT, un masque pour ce qui cache (route, caisse), un halo de plusieurs tailles, puis la mise en couleurs 8 bits avec un grain fin
   contre les marches. Chaque image est une fonction du temps seul : on la rend dans le desordre, sur plusieurs coeurs. */
'use strict';
const lin=c=>{c/=255;return c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4);};
const hex=h=>{const n=parseInt(h.replace('#',''),16);return [lin(n>>16&255),lin(n>>8&255),lin(n&255)];};
const NG=2048,GA=new Float32Array(NG+2);for(let i=0;i<=NG;i++)GA[i]=Math.exp(-i/NG*9);      /* GA[x2/9*NG] = exp(-x2), x2 de 0 a 9 */
const GM=NG/9;
/* les etapes lourdes en C (vite.c), compilees une fois dans le dossier temporaire ; sinon la version JavaScript ci-dessous (meme image) */
const VITE=(function(){if(process.env.LUMIERE_JS)return null;try{const fs=require('fs'),path=require('path'),os=require('os'),cr=require('crypto'),src=path.join(__dirname,'vite.c'),so=path.join(os.tmpdir(),'lumiere-'+cr.createHash('sha1').update(fs.readFileSync(src)).update(process.version+process.arch).digest('hex').slice(0,12)+'.node');
  if(!fs.existsSync(so)){const t=so+'.'+process.pid;require('child_process').execFileSync('cc',['-O3','-ffast-math','-shared','-fPIC',...(process.platform==='darwin'?['-undefined','dynamic_lookup']:[]),'-I',path.resolve(process.execPath,'..','..','include','node'),src,'-o',t],{stdio:'ignore'});fs.renameSync(t,so);}
  return require(so);}catch(e){return null;}})();
class Toile{
  constructor(w,h){this.w=w;this.h=h;this.d=new Float32Array(w*h*3);this.niv=[];let a=w,b=h;this.gw=w>>2;this.gh=h>>2;this.gros=new Float32Array(this.gw*this.gh*3);for(let i=0;i<6;i++){a=(a+1)>>1;b=(b+1)>>1;this.niv.push({w:a,h:b,d:new Float32Array(a*b*3),t:new Float32Array(a*b*3)});}}
  vider(){this.d.fill(0);this.gros.fill(0);}
  /* un segment lumineux, profil en cloche d'ecart s (px), bouts nets ; i0,i1 : intensite aux deux bouts */
  seg(x0,y0,x1,y1,s,c,i0,i1){
    if(i1===undefined)i1=i0;const {w,h,d}=this;let k=1;if(s<.62){k=s/.62;s=.62;}
    const dx=x1-x0,dy=y1-y0,l2=dx*dx+dy*dy;if(l2<1e-6)return;const m=s*3.4+1,L=Math.sqrt(l2),q=1/(2*s*s);
    if(Math.max(x0,x1)<-m||Math.min(x0,x1)>w+m||Math.max(y0,y1)<-m||Math.min(y0,y1)>h+m)return;
    const r=c[0]*k,g=c[1]*k,b=c[2]*k,R2=9/q;
    if(Math.abs(dx)>=Math.abs(dy)){
      const hv=m*L/Math.abs(dx),xa=Math.max(0,Math.ceil(Math.min(x0,x1)-m)),xb=Math.min(w-1,Math.floor(Math.max(x0,x1)+m)),p=dy/dx;
      for(let x=xa;x<=xb;x++){const yc=y0+(x-x0)*p,ya=Math.max(0,Math.ceil(yc-hv)),yb=Math.min(h-1,Math.floor(yc+hv));
        for(let y=ya;y<=yb;y++){const t=((x-x0)*dx+(y-y0)*dy)/l2;if(t<0||t>=1)continue;const e=((x-x0)*dy-(y-y0)*dx),d2=e*e/l2;if(d2>R2)continue;
          const v=GA[(d2*q*GM)|0]*(i0+(i1-i0)*t),o=(y*w+x)*3;d[o]+=r*v;d[o+1]+=g*v;d[o+2]+=b*v;}}
    }else{
      const hv=m*L/Math.abs(dy),ya=Math.max(0,Math.ceil(Math.min(y0,y1)-m)),yb=Math.min(h-1,Math.floor(Math.max(y0,y1)+m)),p=dx/dy;
      for(let y=ya;y<=yb;y++){const xc=x0+(y-y0)*p,xa=Math.max(0,Math.ceil(xc-hv)),xb=Math.min(w-1,Math.floor(xc+hv));
        for(let x=xa;x<=xb;x++){const t=((x-x0)*dx+(y-y0)*dy)/l2;if(t<0||t>=1)continue;const e=((x-x0)*dy-(y-y0)*dx),d2=e*e/l2;if(d2>R2)continue;
          const v=GA[(d2*q*GM)|0]*(i0+(i1-i0)*t),o=(y*w+x)*3;d[o]+=r*v;d[o+1]+=g*v;d[o+2]+=b*v;}}
    }
  }
  /* une liaison du reseau : une courbe en S de (x0,y0) a (x1,y1), dessinee colonne par colonne. f(u,sortie) remplit [r,v,b,epaisseur] a la fraction u du trajet */
  liaison(x0,y0,x1,y1,f,droit){
    const {w,h,d}=this,D=x1-x0,H=y1-y0,o4=[0,0,0,1],xa=Math.max(0,Math.ceil(x0)),xb=Math.min(w-1,Math.floor(x1));
    for(let x=xa;x<=xb;x++){const u=(x-x0)/D;f(u,o4);const r=o4[0],g=o4[1],b=o4[2];if(r+g+b<.0006)continue;
      const y=droit?y0+H*u:y0+H*u*u*(3-2*u),pe=droit?H/D:H*6*u*(1-u)/D,ec=Math.sqrt(1+pe*pe);let s=o4[3],k=1;if(s<.62){k=s/.62;s=.62;}s*=ec;
      const m=s*3.1,q=GM/(2*s*s),ya=Math.max(0,Math.ceil(y-m)),yb=Math.min(h-1,Math.floor(y+m));
      for(let Y=ya;Y<=yb;Y++){const e=Y-y,v=k*GA[(e*e*q)|0],o=(Y*w+x)*3;d[o]+=r*v;d[o+1]+=g*v;d[o+2]+=b*v;}}
  }
  lueur(x,y,R,c,i,plein){ /* halo rond en cloche, rayon R = ecart */
    let {w,h,d}=this;if(R>=13&&!plein){x=(x+.5)/4-.5;y=(y+.5)/4-.5;R/=4;w=this.gw;h=this.gh;d=this.gros;}  /* les grands halos : sur une toile 4 fois plus petite, rajoutee avec le halo general */
    const m=R*3.6,q=GM/(2*R*R),ya=Math.max(0,Math.ceil(y-m)),yb=Math.min(h-1,Math.floor(y+m)),xa=Math.max(0,Math.ceil(x-m)),xb=Math.min(w-1,Math.floor(x+m));
    const r=c[0]*i,g=c[1]*i,b=c[2]*i;if(r+g+b<1e-5)return;
    for(let Y=ya;Y<=yb;Y++){const e=(Y-y)*(Y-y);for(let X=xa;X<=xb;X++){const z=((X-x)*(X-x)+e)*q;if(z>=NG)continue;const v=GA[z|0],o=(Y*w+X)*3;d[o]+=r*v;d[o+1]+=g*v;d[o+2]+=b*v;}}
  }
  /* un disque plein a bord doux : a = part cachee du fond (0..1), c*i ajoute */
  disque(x,y,R,c,i,a){
    const {w,h,d}=this,m=R+1.5,ya=Math.max(0,Math.ceil(y-m)),yb=Math.min(h-1,Math.floor(y+m)),xa=Math.max(0,Math.ceil(x-m)),xb=Math.min(w-1,Math.floor(x+m));
    for(let Y=ya;Y<=yb;Y++)for(let X=xa;X<=xb;X++){const e=Math.hypot(X-x,Y-y),k=Math.min(1,Math.max(0,R+.5-e));if(!k)continue;const o=(Y*w+X)*3,A=1-a*k,z=e/R,f=k*i*(1-.45*z*z);
      d[o]=d[o]*A+c[0]*f;d[o+1]=d[o+1]*A+c[1]*f;d[o+2]=d[o+2]*A+c[2]*f;}
  }
  anneau(x,y,R,s,c,i){
    const {w,h,d}=this,m=R+s*2.8,q=GM/(2*s*s),ya=Math.max(0,Math.ceil(y-m)),yb=Math.min(h-1,Math.floor(y+m)),xa=Math.max(0,Math.ceil(x-m)),xb=Math.min(w-1,Math.floor(x+m));
    for(let Y=ya;Y<=yb;Y++)for(let X=xa;X<=xb;X++){const e=Math.hypot(X-x,Y-y)-R,z=e*e*q;if(z>=NG)continue;const v=GA[z|0]*i,o=(Y*w+X)*3;d[o]+=c[0]*v;d[o+1]+=c[1]*v;d[o+2]+=c[2]*v;}
  }
  /* un dessin au trait (liste de segments [x0,y0,x1,y1], en px) : distance au trait le plus proche, donc des raccords propres */
  dessin(L,s,c,i){
    if(!L.length||i<=0)return;const {w,h,d}=this,m=s*2.8+1,q=GM/(2*s*s);let xa=1e9,xb=-1e9,ya=1e9,yb=-1e9;
    for(const l of L){xa=Math.min(xa,l[0],l[2]);xb=Math.max(xb,l[0],l[2]);ya=Math.min(ya,l[1],l[3]);yb=Math.max(yb,l[1],l[3]);}
    xa=Math.max(0,Math.floor(xa-m));xb=Math.min(w-1,Math.ceil(xb+m));ya=Math.max(0,Math.floor(ya-m));yb=Math.min(h-1,Math.ceil(yb+m));
    const P=L.map(l=>{const dx=l[2]-l[0],dy=l[3]-l[1];return [l[0],l[1],dx,dy,1/(dx*dx+dy*dy||1)];});
    for(let y=ya;y<=yb;y++)for(let x=xa;x<=xb;x++){let b=1e9;for(const p of P){const ax=x-p[0],ay=y-p[1];let t=(ax*p[2]+ay*p[3])*p[4];t=t<0?0:t>1?1:t;const ex=ax-p[2]*t,ey=ay-p[3]*t,e=ex*ex+ey*ey;if(e<b)b=e;}
      const z=b*q;if(z>=NG)continue;const v=GA[z|0]*i,o=(y*w+x)*3;d[o]+=c[0]*v;d[o+1]+=c[1]*v;d[o+2]+=c[2]*v;}
  }
  /* un quadrilatere convexe : cache le fond (a) et ajoute c */
  quad(p,c,a){
    const {w,h,d}=this;let xa=1e9,xb=-1e9,ya=1e9,yb=-1e9;for(let i=0;i<8;i+=2){xa=Math.min(xa,p[i]);xb=Math.max(xb,p[i]);ya=Math.min(ya,p[i+1]);yb=Math.max(yb,p[i+1]);}
    ya=Math.max(0,Math.ceil(ya));yb=Math.min(h-1,Math.floor(yb));if(ya>yb||xb<0||xa>w)return;
    for(let y=ya;y<=yb;y++){let l=1e9,r=-1e9;for(let i=0;i<8;i+=2){const j=(i+2)%8,y0=p[i+1],y1=p[j+1];if((y0<=y&&y1>y)||(y1<=y&&y0>y)){const x=p[i]+(y-y0)/(y1-y0)*(p[j]-p[i]);if(x<l)l=x;if(x>r)r=x;}}
      if(r<l)continue;const X0=Math.max(0,Math.ceil(l)),X1=Math.min(w-1,Math.ceil(r)-1);for(let x=X0,o=(y*w+X0)*3;x<=X1;x++,o+=3){d[o]=d[o]*(1-a)+c[0];d[o+1]=d[o+1]*(1-a)+c[1];d[o+2]=d[o+2]*(1-a)+c[2];}}
  }
  /* LE HALO : la toile reduite de moitie en moitie, adoucie, puis rajoutee a chaque taille */
  halo(poids){
    if(VITE)return VITE.halo(this.d,this.w,this.h,this.gros,this.gw,this.gh,Float64Array.from(poids));
    let src={w:this.w,h:this.h,d:this.d};
    for(const n of this.niv){const s=src.d,sw=src.w,sh=src.h,D=n.d;
      for(let y=0;y<n.h;y++){const y0=Math.min(sh-1,2*y)*sw,y1=Math.min(sh-1,2*y+1)*sw;for(let x=0;x<n.w;x++){const x0=Math.min(sw-1,2*x),x1=Math.min(sw-1,2*x+1),a=(y0+x0)*3,b=(y0+x1)*3,c=(y1+x0)*3,e=(y1+x1)*3,o=(y*n.w+x)*3;
        D[o]=.25*(s[a]+s[b]+s[c]+s[e]);D[o+1]=.25*(s[a+1]+s[b+1]+s[c+1]+s[e+1]);D[o+2]=.25*(s[a+2]+s[b+2]+s[c+2]+s[e+2]);}}
      flou(n);src=n;}
    {const n=this.niv[1],k=1/(poids[0]*poids[1]),G=this.gros,L=Math.min(n.d.length,G.length);if(n.w===this.gw)for(let i=0;i<L;i++)n.d[i]+=G[i]*k;}
    for(let i=this.niv.length-1;i>=0;i--){const n=this.niv[i],p=poids[i],bas=i?this.niv[i-1]:{w:this.w,h:this.h,d:this.d},k=i?1:1;
      if(i===this.niv.length-1)for(let z=0;z<n.d.length;z++)n.d[z]*=p;
      const q=i?poids[i-1]:1,B=bas.d,S=n.d,sw=n.w,sh=n.h;
      for(let y=0;y<bas.h;y++){let fy=(y+.5)/2-.5;if(fy<0)fy=0;const y0=Math.min(sh-1,fy|0),y1=Math.min(sh-1,y0+1),ty=fy-y0;
        for(let x=0;x<bas.w;x++){let fx=(x+.5)/2-.5;if(fx<0)fx=0;const x0=Math.min(sw-1,fx|0),x1=Math.min(sw-1,x0+1),tx=fx-x0,a=(y0*sw+x0)*3,b=(y0*sw+x1)*3,c=(y1*sw+x0)*3,e=(y1*sw+x1)*3,o=(y*bas.w+x)*3,wa=(1-tx)*(1-ty),wb=tx*(1-ty),wc=(1-tx)*ty,we=tx*ty;
          B[o]=B[o]*q+S[a]*wa+S[b]*wb+S[c]*wc+S[e]*we;B[o+1]=B[o+1]*q+S[a+1]*wa+S[b+1]*wb+S[c+1]*wc+S[e+1]*we;B[o+2]=B[o+2]*q+S[a+2]*wa+S[b+2]*wb+S[c+2]*wc+S[e+2]*we;}}}
  }
  /* la mise en 8 bits : exposition, epaule douce, le trop-plein tourne au blanc, courbe sRGB, grain */
  octets(expo,graine){
    const {w,h,d}=this,out=this.out||(this.out=Buffer.allocUnsafeSlow(w*h*3));let s=(graine*2654435761)>>>0||1;
    if(VITE){VITE.octets(d,w*h*3,expo,s,EN,NE,out);return out;}
    for(let i=0,n=w*h*3;i<n;i+=3){let r=d[i]*expo,g=d[i+1]*expo,b=d[i+2]*expo;const m=r>g?(r>b?r:b):(g>b?g:b);if(m>.8){const t=(m-.8)*.22;r+=t;g+=t;b+=t;}
      s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;const gr=((s&1023)+((s>>>10)&1023))/1023-1;
      out[i]=enc(r,gr);out[i+1]=enc(g,gr);out[i+2]=enc(b,gr);}
    return out;
  }
}
const mel9=(a,b,t)=>a+(b-a)*t,NE=4096,EN=new Float32Array(NE+2);for(let i=0;i<=NE+1;i++){const x=1-Math.exp(-1.25*(i/NE)*(i/NE)*8);const y=x<=.0031308?12.92*x:1.055*Math.pow(x,1/2.4)-.055;EN[i]=255*mel9(y,y*y*(3-2*y),.34);}   /* pas en racine : precis dans les noirs */
function enc(v,g){if(!(v>0))v=0;let k=Math.sqrt(v/8)*NE;if(k>NE)k=NE;const j=k|0,z=EN[j]+(EN[j+1]-EN[j])*(k-j)+g*1.1+.5;return z<0?0:z>255?255:z|0;}
function flou(n){const {w,h,d,t}=n;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const o=(y*w+x)*3,a=x>1?-6:-3*x,b=x>0?-3:0,c=x<w-1?3:0,e=x<w-2?6:c;for(let k=0;k<3;k++)t[o+k]=.0625*(d[o+a+k]+d[o+e+k])+.25*(d[o+b+k]+d[o+c+k])+.375*d[o+k];}
  const W=w*3;for(let y=0;y<h;y++){const a=y>1?-2*W:-y*W,b=y>0?-W:0,c=y<h-1?W:0,e=y<h-2?2*W:c;for(let x=0,o=y*W;x<W;x++,o++)d[o]=.0625*(t[o+a]+t[o+e])+.25*(t[o+b]+t[o+c])+.375*t[o];}}

/* ===== la caisse du jeu, dessinee avec sa profondeur (tampon 3 fois plus fin), sombre, soulignee de lumiere ===== */
class Caisse{
  constructor(modele){this.t=[];for(const m of modele.pieces){if(m.add)continue;const base=hex('#'+(m.couleur||0).toString(16).padStart(6,'0')),lum=/Basic/.test(m.type)?1:0;
      for(let i=0;i<m.p.length;i+=9){const T={p:m.p.slice(i,i+9),n:m.n.length?m.n.slice(i,i+9):null,c:base.slice(),e:lum};if(m.vc&&m.c.length){T.c=[0,1,2].map(k=>base[k]*(m.c[i+k]+m.c[i+3+k]+m.c[i+6+k])/3);}
        if(!T.n){const p=T.p,a=[p[3]-p[0],p[4]-p[1],p[5]-p[2]],b=[p[6]-p[0],p[7]-p[1],p[8]-p[2]],n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],l=Math.hypot(...n)||1;T.n=[0,1,2].flatMap(()=>n.map(x=>x/l));}
        this.t.push(T);}}}
  /* proj(x,y,z)->[X,Y,profondeur] en monde ; mat : la pose de la caisse ; ombrer(normale monde, vers l'oeil, couleur, lumiere propre)->[r,v,b] */
  dessiner(T,mat,proj,oeil,ombrer){
    const S=2,P=new Array(this.t.length);let xa=1e9,xb=-1e9,ya=1e9,yb=-1e9;const m=mat,tx=(p,i)=>[m[0]*p[i]+m[4]*p[i+1]+m[8]*p[i+2]+m[12],m[1]*p[i]+m[5]*p[i+1]+m[9]*p[i+2]+m[13],m[2]*p[i]+m[6]*p[i+1]+m[10]*p[i+2]+m[14]],tn=(n,i)=>[m[0]*n[i]+m[4]*n[i+1]+m[8]*n[i+2],m[1]*n[i]+m[5]*n[i+1]+m[9]*n[i+2],m[2]*n[i]+m[6]*n[i+1]+m[10]*n[i+2]];
    for(let k=0;k<this.t.length;k++){const q=this.t[k],w=[tx(q.p,0),tx(q.p,3),tx(q.p,6)],s=w.map(v=>proj(v[0],v[1],v[2]));if(s.some(v=>!v)){P[k]=null;continue;}P[k]={w,s,q};for(const v of s){if(v[0]<xa)xa=v[0];if(v[0]>xb)xb=v[0];if(v[1]<ya)ya=v[1];if(v[1]>yb)yb=v[1];}}
    xa=Math.max(0,Math.floor(xa)-1);ya=Math.max(0,Math.floor(ya)-1);xb=Math.min(T.w-1,Math.ceil(xb)+1);yb=Math.min(T.h-1,Math.ceil(yb)+1);const W=(xb-xa+1)*S,H=(yb-ya+1)*S;if(W<=0||H<=0)return null;
    const Z=new Float32Array(W*H).fill(1e9),C=new Float32Array(W*H*3);
    for(const o of P){if(!o)continue;const a=o.s[0],b=o.s[1],c=o.s[2],x0=(a[0]-xa)*S,y0=(a[1]-ya)*S,x1=(b[0]-xa)*S,y1=(b[1]-ya)*S,x2=(c[0]-xa)*S,y2=(c[1]-ya)*S,A=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(Math.abs(A)<1e-6)continue;
      const col=[0,3,6].map((i,j)=>{const n=tn(o.q.n,i),v=[oeil[0]-o.w[j][0],oeil[1]-o.w[j][1],oeil[2]-o.w[j][2]],l=Math.hypot(...v);const d=v.map(x=>x/l);if(n[0]*d[0]+n[1]*d[1]+n[2]*d[2]<0){n[0]=-n[0];n[1]=-n[1];n[2]=-n[2];}return ombrer(n,d,o.q.c,o.q.e,o.q.p[i+2]);});
      const X0=Math.max(0,Math.ceil(Math.min(x0,x1,x2))),X1=Math.min(W-1,Math.floor(Math.max(x0,x1,x2))),Y0=Math.max(0,Math.ceil(Math.min(y0,y1,y2))),Y1=Math.min(H-1,Math.floor(Math.max(y0,y1,y2)));
      for(let y=Y0;y<=Y1;y++)for(let x=X0;x<=X1;x++){const u=((x1-x)*(y2-y)-(x2-x)*(y1-y))/A,v=((x2-x)*(y0-y)-(x0-x)*(y2-y))/A,w=1-u-v;if(u<-1e-4||v<-1e-4||w<-1e-4)continue;const z=1/(u/a[2]+v/b[2]+w/c[2]),i=y*W+x;if(z>=Z[i])continue;Z[i]=z;
        for(let k=0;k<3;k++)C[i*3+k]=u*col[0][k]+v*col[1][k]+w*col[2][k];}}
    for(let y=0;y<H/S;y++)for(let x=0;x<W/S;x++){let n=0,r=0,g=0,b=0;for(let j=0;j<S;j++)for(let i=0;i<S;i++){const k=(y*S+j)*W+x*S+i;if(Z[k]<1e8){n++;r+=C[k*3];g+=C[k*3+1];b+=C[k*3+2];}}
      if(!n)continue;const f=1/(S*S),o=((ya+y)*T.w+xa+x)*3,A=1-n*f;T.d[o]=T.d[o]*A+r*f;T.d[o+1]=T.d[o+1]*A+g*f;T.d[o+2]=T.d[o+2]*A+b*f;}
    return [xa,ya,xb,yb];
  }
}
module.exports={VITE,Toile,Caisse,hex,lin};
