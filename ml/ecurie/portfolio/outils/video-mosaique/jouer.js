/* (5/12/2026) LA MOSAIQUE, etape 1 : rejoue les courses d'une liste (main humaine, ou --robot D,A), 3 a la fois, et les garde comme REJEUX dans un
   labo a part (rien ne s'ecrit dans ml/labo). Si la liste donne « garde » (la course deja jouee, parties/<pilote>/<graine>.json.gz), le palier et
   la duree rejoues sont compares a ceux du fichier : une course qui ne se rejoue pas pareil ne se filme pas.
   usage (racine du depot) : node ml/ecurie/portfolio/outils/video-mosaique/jouer.js <liste.json> <labo> [--a-la-fois 3] [--robot 3,2]
   Le journal est <labo>/jouer.log ; sa derniere ligne est « FINI : n pareilles sur m ». */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib'),{spawn}=require('child_process');
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
if(A.length<2){console.error('usage : jouer.js <liste.json> <labo>');process.exit(1);}
const LISTE=JSON.parse(fs.readFileSync(A[0],'utf8')),LABO=path.resolve(A[1]),N=+opt('a-la-fois',3),ROBOT=opt('robot',null);
fs.mkdirSync(LABO,{recursive:true});
const OUTIL=path.join('ml','ecurie','etude','trajectoire-dans-le-s','video','faire-rejeu-robot.js');
const journal=path.join(LABO,'jouer.log'),dire=s=>{fs.appendFileSync(journal,s+'\n');console.log(s);};
const sansChemin=s=>s.replace(/[A-Za-z]:[\\/][^ ]*[\\/]/g,'').replace(/\s+/g,' ').trim();
let i=0,enCours=0,finis=0,pareilles=0;
function suivant(){
  while(enCours<N&&i<LISTE.bots.length){const b=LISTE.bots[i++];enCours++;
    const garde=b.garde?JSON.parse(zlib.gunzipSync(fs.readFileSync(b.garde)).toString('utf8')).resultat:null;
    const args=[OUTIL,b.pilote,String(b.graine),'--labo',LABO,'--id',b.id,'--tmax','900'];if(ROBOT)args.push('--robot',ROBOT);
    const p=spawn(process.execPath,args,{stdio:['ignore','pipe','pipe']});
    let s='';p.stdout.on('data',d=>s+=d);p.stderr.on('data',d=>s+=d);
    p.on('close',c=>{enCours--;finis++;
      const m=/palier (\d+), ([\d.]+) s/.exec(s);
      const pareil=!!(c===0&&m&&(!garde||(+m[1]===garde.palier&&Math.abs(+m[2]-garde.survie_s)<0.2)));if(pareil)pareilles++;
      dire(b.id+' '+b.nom+' graine '+b.graine+' : '+(m?'palier '+m[1]+', '+m[2]+' s':'pas de resultat (code '+c+')')
        +(garde?' ; garde : palier '+garde.palier+', '+garde.survie_s+' s ; '+(pareil?'PAREIL':'DIFFERENT'):'')+' ; '+sansChemin(s).slice(0,240));
      if(finis===LISTE.bots.length)dire('FINI : '+pareilles+' pareilles sur '+finis);else suivant();});
  }
}
dire('depart : '+LISTE.bots.length+' courses, '+N+' a la fois'+(ROBOT?', main de robot '+ROBOT:', main humaine'));suivant();
