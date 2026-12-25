/* ===== LES ETAPES LOURDES DU MOTEUR DE LUMIERE, EN C (25/12/2026) ===== ciel, voile, halo, mise en 8 bits : memes formules que moteur-lumiere.js.
   Compile tout seul au premier lancement (moteur-lumiere.js, natif()) ; sans compilateur, le moteur garde sa version JavaScript. */
#include <node_api.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <stdint.h>
typedef struct {int w,h;float*d;} Niv;
static __thread Niv N[7];static __thread float*tmp=0;static __thread int tw=0,th=0;
static void*ptr(napi_env e,napi_value v){napi_typedarray_type t;size_t n;void*p;napi_value b;size_t o;napi_get_typedarray_info(e,v,&t,&n,&p,&b,&o);return p;}
static double num(napi_env e,napi_value v){double x=0;napi_get_value_double(e,v,&x);return x;}
static void flou(Niv n){int w=n.w,h=n.h,W=w*3;float*d=n.d;
  for(int y=0;y<h;y++){float*s=d+(size_t)y*W,*t=tmp+(size_t)y*W;for(int x=0;x<w;x++){int a=x>1?-6:-3*x,b=x>0?-3:0,c=x<w-1?3:0,e=x<w-2?6:c;for(int k=0;k<3;k++){int o=x*3+k;t[o]=.0625f*(s[o+a]+s[o+e])+.25f*(s[o+b]+s[o+c])+.375f*s[o];}}}
  for(int y=0;y<h;y++){float*t=tmp+(size_t)y*W,*A=tmp+(size_t)(y>1?y-2:0)*W,*B=tmp+(size_t)(y>0?y-1:0)*W,*C=tmp+(size_t)(y<h-1?y+1:y)*W,*E=tmp+(size_t)(y<h-2?y+2:(y<h-1?y+1:y))*W,*s=d+(size_t)y*W;for(int x=0;x<W;x++)s[x]=.0625f*(A[x]+E[x])+.25f*(B[x]+C[x])+.375f*t[x];}}
/* halo(d,w,h,gros,gw,gh,poids) */
static napi_value halo(napi_env e,napi_callback_info i){size_t c=7;napi_value a[7];napi_get_cb_info(e,i,&c,a,0,0);float*d=ptr(e,a[0]);int w=num(e,a[1]),h=num(e,a[2]);float*G=ptr(e,a[3]);int gw=num(e,a[4]),gh=num(e,a[5]);double*P=ptr(e,a[6]);
  if(tw!=w||th!=h){int x=w,y=h;for(int k=1;k<7;k++){x=(x+1)>>1;y=(y+1)>>1;free(N[k].d);N[k].w=x;N[k].h=y;N[k].d=malloc((size_t)x*y*12);}free(tmp);tmp=malloc((size_t)N[1].w*N[1].h*12+(size_t)w*24);tw=w;th=h;}
  N[0].w=w;N[0].h=h;N[0].d=d;
  for(int k=1;k<7;k++){Niv s=N[k-1],n=N[k];for(int y=0;y<n.h;y++){int y0=2*y<s.h?2*y:s.h-1,y1=2*y+1<s.h?2*y+1:s.h-1;float*p=s.d+(size_t)y0*s.w*3,*q=s.d+(size_t)y1*s.w*3,*D=n.d+(size_t)y*n.w*3;
      for(int x=0;x<n.w;x++){int x0=(2*x<s.w?2*x:s.w-1)*3,x1=(2*x+1<s.w?2*x+1:s.w-1)*3;for(int z=0;z<3;z++)D[x*3+z]=.25f*(p[x0+z]+p[x1+z]+q[x0+z]+q[x1+z]);}}flou(n);}
  if(N[2].w==gw){float k=1./(P[0]*P[1]);size_t L=(size_t)gw*(gh<N[2].h?gh:N[2].h)*3;for(size_t x=0;x<L;x++)N[2].d[x]+=G[x]*k;}
  {float p=P[5];size_t L=(size_t)N[6].w*N[6].h*3;for(size_t x=0;x<L;x++)N[6].d[x]*=p;}
  float*r=malloc((size_t)(w+4)*12);
  for(int k=6;k>=1;k--){Niv n=N[k],b=N[k-1];float q=k>1?P[k-2]:1;for(int y=0;y<b.h;y++){float fy=(y+.5f)/2-.5f;if(fy<0)fy=0;int y0=(int)fy;if(y0>n.h-1)y0=n.h-1;int y1=y0+1<n.h?y0+1:n.h-1;float ty=fy-y0,*A=n.d+(size_t)y0*n.w*3,*C=n.d+(size_t)y1*n.w*3,*B=b.d+(size_t)y*b.w*3;
      for(int x=0;x<n.w*3;x++)r[x]=A[x]*(1-ty)+C[x]*ty;
      for(int x=0;x<b.w;x++){int x0=x?(x-1)>>1:0;float tx=x?((x&1)?.25f:.75f):0;if(x&1)x0=x>>1;if(x0>n.w-1)x0=n.w-1;int x1=x0+1<n.w?x0+1:n.w-1;for(int z=0;z<3;z++)B[x*3+z]=B[x*3+z]*q+r[x0*3+z]*(1-tx)+r[x1*3+z]*tx;}}}
  free(r);return 0;}
/* octets(d,n,expo,graine,table,NE,sortie) */
static napi_value octets(napi_env e,napi_callback_info i){size_t c=7;napi_value a[7];napi_get_cb_info(e,i,&c,a,0,0);float*d=ptr(e,a[0]);size_t n=num(e,a[1]);float ex=num(e,a[2]);uint32_t s=(uint32_t)num(e,a[3]);float*T=ptr(e,a[4]);int NE=num(e,a[5]);uint8_t*o=ptr(e,a[6]);if(!s)s=1;
  for(size_t x=0;x<n;x+=3){float v[3]={d[x]*ex,d[x+1]*ex,d[x+2]*ex},m=v[0]>v[1]?(v[0]>v[2]?v[0]:v[2]):(v[1]>v[2]?v[1]:v[2]);if(m>.8f){float t=(m-.8f)*.22f;v[0]+=t;v[1]+=t;v[2]+=t;}
    s^=s<<13;s^=s>>17;s^=s<<5;float g=((s&1023)+((s>>10)&1023))/1023.f-1;
    for(int k=0;k<3;k++){float q=v[k]>0?v[k]:0,j=sqrtf(q*.125f)*NE;if(j>NE)j=NE;int J=(int)j;float z=T[J]+(T[J+1]-T[J])*(j-J)+g*1.1f+.5f;o[x+k]=z<0?0:z>255?255:(uint8_t)z;}}
  return 0;}
/* voile(d,W,masque,x0,y0,larg,haut,force) */
static napi_value voile(napi_env e,napi_callback_info i){size_t c=8;napi_value a[8];napi_get_cb_info(e,i,&c,a,0,0);float*d=ptr(e,a[0]);int W=num(e,a[1]);float*M=ptr(e,a[2]);int x0=num(e,a[3]),y0=num(e,a[4]),l=num(e,a[5]),h=num(e,a[6]);float f=num(e,a[7]);
  for(int y=0;y<h;y++){float*p=d+((size_t)(y+y0)*W+x0)*3,*m=M+(size_t)y*l;for(int x=0;x<l;x++){float v=1-m[x]*f;p[x*3]*=v;p[x*3+1]*=v;p[x*3+2]*=v;}}return 0;}
/* ciel(d,W,H,CX,CY,foc,ux,uy,uz,monde) */
static napi_value ciel(napi_env e,napi_callback_info i){size_t c=10;napi_value a[10];napi_get_cb_info(e,i,&c,a,0,0);float*d=ptr(e,a[0]);int W=num(e,a[1]),H=num(e,a[2]);float CX=num(e,a[3]),CY=num(e,a[4]),foc=num(e,a[5]),ux=num(e,a[6]),uy=num(e,a[7]),uz=num(e,a[8]),mo=num(e,a[9]);
  for(int y=0;y<H;y+=2){float v=-(y-CY)/foc,*L=d+(size_t)y*W*3;for(int x=0;x<W;x+=2){float u=(x-CX)/foc,E=(ux*u+uy*v+uz)/sqrtf(1+u*u+v*v),g=E>0?expf(-E*7.5f):expf(E*3.2f),k=1-fabsf(E),b=.0013f+.0016f*(k>0?k:0);
      float r=(b*.75f+g*.019f)*mo,G=(b*.38f+g*.0030f)*mo,B=(b*2.3f+g*.031f)*mo;float*o=L+x*3;o[0]=o[3]=r;o[1]=o[4]=G;o[2]=o[5]=B;}
    if(y+1<H)memcpy(L+W*3,L,(size_t)W*12);}return 0;}
NAPI_MODULE_INIT(){napi_property_descriptor p[]={{"halo",0,halo,0,0,0,napi_default,0},{"octets",0,octets,0,0,0,napi_default,0},{"voile",0,voile,0,0,0,napi_default,0},{"ciel",0,ciel,0,0,0,napi_default,0}};napi_define_properties(env,exports,4,p);return exports;}
