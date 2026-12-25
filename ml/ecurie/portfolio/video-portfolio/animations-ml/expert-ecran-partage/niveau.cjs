/* ===== ECRAN PARTAGE : LE SON A -14 LUFS (25/12/2026, coordination : « remonte le son a -14 LUFS des l'assemblage ») =====
   Le son du jeu est tres inegal (nitro et pieces, puis route calme). Un gain seul oblige le limiteur a ecraser 5 a 6 dB de pointes, et le film sort a
   -15 ou -17. Ici : une compression lente et legere, puis le gain qu'il faut, puis le limiteur de crete (il ne
   touche plus que des pointes de 10 ms, les pieces) ; le gain est recale jusqu'a -14 (a 0,2 pres).
   Refuse d'ecrire si la cible n'est pas tenue ou si la duree change.
   usage : node niveau.cjs <mixe.wav> <sortie.wav> [--cible -14] [--seuil -30] [--taux 2.5] */
'use strict';
const {spawnSync,execFileSync}=require('child_process');
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?+A[i+1]:d;},[ENTREE,SORTIE]=A;
if(!SORTIE||SORTIE.startsWith('--')){console.error('usage : node niveau.cjs <mixe.wav> <sortie.wav>');process.exit(1);}
const CIBLE=opt('cible',-14),SEUIL=opt('seuil',-30),TAUX=opt('taux',2.5);
const duree=f=>+execFileSync('ffprobe',['-v','error','-show_entries','stream=duration_ts','-of','csv=p=0',f]);
const comp=`acompressor=threshold=${SEUIL}dB:ratio=${TAUX}:attack=5:release=400:knee=6:detection=rms`;
const lim=`aresample=192000,alimiter=limit=${Math.pow(10,-1.5/20).toFixed(6)}:attack=2:release=80:level=disabled:asc=1:latency=1,aresample=48000`;
const mesure=(entree,chaine)=>{const r=spawnSync('ffmpeg',['-nostdin','-nostats','-hide_banner','-i',entree,'-af',(chaine?chaine+',':'')+'ebur128=peak=true:framelog=quiet','-f','null','-'],{maxBuffer:2**28});
  const t=String(r.stderr),s=t.slice(t.lastIndexOf('Summary:')),n=x=>+(s.match(x)||[0,NaN])[1];return {i:n(/I:\s+(-?[\d.]+) LUFS/),lra:n(/LRA:\s+(-?[\d.]+) LU/),crete:n(/Peak:\s+(-?[\d.]+) dBFS/)};};
const avant=mesure(ENTREE),c0=mesure(ENTREE,comp);if(!(c0.i>-60)){console.error('son vide');process.exit(1);}
let g=CIBLE-c0.i,m=null;
for(let k=0;k<8;k++){m=mesure(ENTREE,comp+`,volume=${g.toFixed(2)}dB,`+lim);if(Math.abs(m.i-CIBLE)<=.15)break;g+=(CIBLE-m.i)*1.2;}
const brut=mesure(ENTREE,comp+`,volume=${g.toFixed(2)}dB`),n=duree(ENTREE);
execFileSync('ffmpeg',['-nostdin','-v','error','-y','-i',ENTREE,'-af',comp+`,volume=${g.toFixed(2)}dB,`+lim+`,apad,atrim=end_sample=${n}`,'-ar','48000','-c:a','pcm_s24le',SORTIE]);
const fin=mesure(SORTIE),d=duree(SORTIE);
console.log(`son : ${avant.i} -> ${fin.i} LUFS, plage ${avant.lra} -> ${fin.lra} LU, crete vraie ${fin.crete} dBTP, gain ${g.toFixed(1)} dB, limiteur ${(brut.crete-fin.crete).toFixed(1)} dB`);
if(d!==n||Math.abs(fin.i-CIBLE)>.3||fin.crete>-1){console.error('refuse : cible non tenue ('+d+' echantillons pour '+n+')');process.exit(1);}
