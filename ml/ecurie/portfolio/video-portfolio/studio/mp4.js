/* ===== LE STUDIO : L'ECRIVAIN MP4 (6/12/2026) =====
   Pas de ffmpeg sur cette machine : le navigateur encode (WebCodecs, H.264 High) et ce module range les images dans un MP4, AU FIL DE L'EAU :
   les images codees vont directement dans le fichier (rien d'autre sur le disque), l'index (moov) s'ecrit a la fin. Une piste video, 60 i/s
   constantes (CFR), dates exactes n / ips, marquee BT.709 en plage limitee (boite colr nclx), pixels carres (pasp).
   Le meme rangement que video-mosaique/mosaique.html, avec co64 (fichiers de plus de 4 Go) et la couleur declaree.
   usage : const M=require('./mp4').ouvrir(fichier,{w,h,ips}); M.ajoute(octets,cle); ... M.fermer(avcC) */
'use strict';
const fs=require('fs');
const u32=n=>[(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255],u16=n=>[(n>>>8)&255,n&255],txt=s=>Array.from(s).map(c=>c.charCodeAt(0));
const u64=n=>{const h=Math.floor(n/4294967296),l=n>>>0;return u32(h).concat(u32(l));};
function boite(type,...parts){parts=parts.map(p=>Buffer.from(p));const n=8+parts.reduce((s,p)=>s+p.length,0);return Buffer.concat([Buffer.from(u32(n)),Buffer.from(txt(type))].concat(parts));}
exports.ouvrir=function(fichier,o){
  const W=o.w,H=o.h,IPS=o.ips||60,fd=fs.openSync(fichier,'w');
  const ftyp=boite('ftyp',[].concat(txt('isom'),u32(0x200),txt('isom'),txt('iso2'),txt('avc1'),txt('mp41')));
  /* mdat en 64 bits : sa taille se recrit a la fin */
  const tete=Buffer.concat([ftyp,Buffer.from(u32(1)),Buffer.from(txt('mdat')),Buffer.alloc(8)]);fs.writeSync(fd,tete);
  let pos=tete.length;const tailles=[],decal=[],cles=[];
  return {
    images:()=>tailles.length,
    ajoute(d,cle){d=Buffer.from(d);decal.push(pos);tailles.push(d.length);if(cle)cles.push(tailles.length);fs.writeSync(fd,d,0,d.length,pos);pos+=d.length;},
    fermer(avcC){
      const N=tailles.length,MAT=[].concat(u32(0x10000),u32(0),u32(0),u32(0),u32(0x10000),u32(0),u32(0),u32(0),u32(0x40000000));
      const mdatTaille=pos-ftyp.length;const b=Buffer.from(u64(mdatTaille));fs.writeSync(fd,b,0,8,ftyp.length+8);
      const dureeMs=Math.round(N*1000/IPS);
      const mvhd=boite('mvhd',[].concat(u32(0),u32(0),u32(0),u32(1000),u32(dureeMs),u32(0x10000),u16(0x100),u16(0),u32(0),u32(0),MAT,u32(0),u32(0),u32(0),u32(0),u32(0),u32(0),u32(2)));
      const tkhd=boite('tkhd',[].concat(u32(3),u32(0),u32(0),u32(1),u32(0),u32(dureeMs),u32(0),u32(0),u16(0),u16(0),u16(0),u16(0),MAT,u32(W*65536),u32(H*65536)));
      const mdhd=boite('mdhd',[].concat(u32(0),u32(0),u32(0),u32(IPS),u32(N),u16(0x55c4),u16(0)));
      const hdlr=boite('hdlr',[].concat(u32(0),u32(0),txt('vide'),u32(0),u32(0),u32(0),txt('VideoHandler'),[0]));
      const vmhd=boite('vmhd',[].concat(u32(1),u16(0),u16(0),u16(0),u16(0)));
      const dinf=boite('dinf',boite('dref',[].concat(u32(0),u32(1)),boite('url ',u32(1))));
      /* colr nclx : primaires 1 (BT.709), transfert 1 (BT.709), matrice 1 (BT.709), plage limitee */
      const colr=boite('colr',[].concat(txt('nclx'),u16(1),u16(1),u16(1),[0]));
      const pasp=boite('pasp',[].concat(u32(1),u32(1)));
      const avc1=boite('avc1',[].concat([0,0,0,0,0,0],u16(1),u16(0),u16(0),u32(0),u32(0),u32(0),u16(W),u16(H),u32(0x480000),u32(0x480000),u32(0),u16(1),new Array(32).fill(0),u16(0x18),u16(0xffff)),boite('avcC',avcC),colr,pasp);
      const stsd=boite('stsd',[].concat(u32(0),u32(1)),avc1);
      const stts=boite('stts',[].concat(u32(0),u32(1),u32(N),u32(1)));
      const stss=boite('stss',[].concat(u32(0),u32(cles.length)),cles.flatMap(u32));
      const stsc=boite('stsc',[].concat(u32(0),u32(1),u32(1),u32(1),u32(1)));
      const stsz=boite('stsz',[].concat(u32(0),u32(0),u32(N)),tailles.flatMap(u32));
      const co64=boite('co64',[].concat(u32(0),u32(N)),decal.flatMap(u64));
      const stbl=boite('stbl',stsd,stts,stss,stsc,stsz,co64);
      const moov=boite('moov',mvhd,boite('trak',tkhd,boite('mdia',mdhd,hdlr,boite('minf',vmhd,dinf,stbl))));
      fs.writeSync(fd,moov,0,moov.length,pos);fs.closeSync(fd);
      return {images:N,duree_s:+(N/IPS).toFixed(3),octets:pos+moov.length,cles:cles.length};
    }
  };
};
