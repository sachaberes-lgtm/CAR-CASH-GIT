/* LE COÛT D'UN RÉGLAGE (25/12/2026) : dans la même page et la même course, des blocs de 12 images alternés (A B B A…), chaque image terminée par une lecture d'un pixel (la carte a vraiment fini).
   L'alternance rend la mesure insensible aux autres programmes du PC. window.__ab=[['avant','expr'],['après','expr']] ; rend la médiane en ms par image, et l'écart apparié bloc à bloc. */
(async function(){
  const gl=dbgScene().rdr.getContext(),px=new Uint8Array(4),AB=window.__ab,R=AB.map(()=>[]),fin=performance.timeOrigin,vrai=Performance.prototype.now.bind(performance);
  const med=a=>{const b=a.slice().sort((x,y)=>x-y);return b[b.length>>1];};const bloc=async i=>{__ev(AB[i][1]);__film.pas(3);const T=[];for(let k=0;k<12;k++){const t=vrai();__film.rend();gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);T.push(vrai()-t);}R[i].push(med(T));await new Promise(r=>setTimeout(r,0));};
  for(let b=0;b<(window.__blocs||14);b++){const o=b%2?[1,0]:[0,1];for(const i of o)await bloc(i);}
  const D=R[0].map((v,k)=>R[1][k]-v);return JSON.stringify({[AB[0][0]]:+med(R[0]).toFixed(2),[AB[1][0]]:+med(R[1]).toFixed(2),ecartMedian:+med(D).toFixed(2),blocs:D.length,mode:__ev('mode')});})()
