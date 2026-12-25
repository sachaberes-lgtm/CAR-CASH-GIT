/* ===== LE MODELE 3D DE LA VOITURE DU JEU, POSE A PLAT DANS UN FICHIER (25/12/2026, animations ML) =====
   Lit la caisse du vrai jeu (carGroup, celle que conduit le bot) dans le jeu sans ecran et garde ses triangles : positions, normales, couleur et
   lumiere propre de chaque piece. Sert au rendu des animations (moteur-lumiere.js). usage : node …/modele-voiture.js <sortie.json> */
'use strict';
const fs=require('fs'),path=require('path'),RACINE=path.resolve(__dirname,'..','..','..','..','..','..');
process.env.LABO_DIR=process.env.LABO_DIR||require('os').tmpdir();
const L=require(path.join(RACINE,'ml/labo/labo')),{ouvrir}=require(path.join(RACINE,'ml/bot/piloter'));
const LIRE=`(function(){const out=[],inv=new THREE.Matrix4().copy(carGroup.matrixWorld).invert(),v=new THREE.Vector3(),M=new THREE.Matrix4(),NM=new THREE.Matrix3();
  const vu=function(o){for(let q=o;q&&q!==carGroup;q=q.parent)if(!q.visible)return false;return true;},a4=function(x){return Math.round(x*1e4)/1e4;};
  carGroup.traverse(function(o){if(!o.isMesh||!vu(o)||!o.geometry||!o.geometry.attributes.position)return;const m=Array.isArray(o.material)?o.material[0]:o.material,g=o.geometry,P=g.attributes.position,N=g.attributes.normal,C=g.attributes.color,I=g.index,n=I?I.count:P.count;
    M.multiplyMatrices(inv,o.matrixWorld);NM.getNormalMatrix(M);const p=[],q=[],c=[];
    for(let t=0;t<n;t++){const i=I?I.getX(t):t;v.set(P.getX(i),P.getY(i),P.getZ(i)).applyMatrix4(M);p.push(a4(v.x),a4(v.y),a4(v.z));
      if(N){v.set(N.getX(i),N.getY(i),N.getZ(i)).applyMatrix3(NM).normalize();q.push(a4(v.x),a4(v.y),a4(v.z));}if(C)c.push(a4(C.getX(i)),a4(C.getY(i)),a4(C.getZ(i)));}
    out.push({type:m&&m.type,add:!!(m&&m.blending===THREE.AdditiveBlending),op:m?m.opacity:1,couleur:m&&m.color?m.color.getHex():null,emi:m&&m.emissive?m.emissive.getHex():null,emiF:m&&m.emissiveIntensity,vc:!!(m&&m.vertexColors),p:p,n:q,c:c});});
  return JSON.stringify({nom:(CARS[level]||{}).name,pieces:out});})()`;
const R=L.ensilence(()=>{const J=ouvrir({regime:'max'});J.lancer(901,{carte:'nuages',meteo:'nuit'});for(let i=0;i<40;i++)J.image();J.ev('(carGroup.updateMatrixWorld(true),1)');return J.ev(LIRE);});
fs.writeFileSync(process.argv[2],R);const o=JSON.parse(R);
console.log(o.nom,o.pieces.length+' pieces',o.pieces.reduce((a,b)=>a+b.p.length/9,0)+' triangles');o.pieces.forEach((q,i)=>console.log(i,q.type,q.p.length/9,q.add?'ADD':'',(q.couleur||0).toString(16),(q.emi||0).toString(16),q.vc,q.c.slice(0,3).join(','),'n'+q.n.length));process.exit(0);
