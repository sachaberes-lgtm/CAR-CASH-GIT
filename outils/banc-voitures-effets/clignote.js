/* LE CLIGNOTEMENT AUTOUR DE LA CAISSE (25/12/2026) : roule 40 images par réglage, en alternant (A B A B), et compte dans un cadre autour de la caisse les pixels qui montent puis redescendent
   (ou l'inverse) de plus de 8 niveaux sur trois images de suite. À jouer par `banc.cjs js --f` après avoir posé window.__ab=[['nom','expression'],…] et window.__cadre=[x,y,l,h] (parts de l'image). */
(async function(){
  const cv=dbgScene().rdr.domElement,C=window.__cadre||[.3,.45,.4,.5],w=Math.round(C[2]*cv.width/2),h=Math.round(C[3]*cv.height/2),k=document.createElement('canvas');k.width=w;k.height=h;const g=k.getContext('2d',{willReadFrequently:true}),R={};
  for(let tour=0;tour<(window.__tours||2);tour++)for(const [nom,ex] of window.__ab){__ev(ex);__film.pas(6);let a=null,b=null,n=0,e=0,im=0;
    for(let i=0;i<34;i++){__film.rend();g.drawImage(cv,C[0]*cv.width,C[1]*cv.height,w,h,0,0,w,h);const d=g.getImageData(0,0,w,h).data,L=new Uint8Array(w*h);for(let j=0,q=0;j<L.length;j++,q+=4)L[j]=(d[q]*54+d[q+1]*183+d[q+2]*19)>>8;
      if(a&&b){im++;for(let j=0;j<L.length;j++){const u=b[j]-a[j],v=L[j]-b[j];if((u>8&&v<-8)||(u<-8&&v>8)){n++;e+=Math.min(Math.abs(u),Math.abs(v));}}}a=b;b=L;if(i%6===5)await new Promise(r=>setTimeout(r,0));}
    (R[nom]=R[nom]||[]).push([+(n/im/(w*h)*1000).toFixed(2),+(e/im/(w*h)).toFixed(3)]);}
  return JSON.stringify({cadre:[w,h],mode:__ev('mode'),pourMille_force:R});})()
