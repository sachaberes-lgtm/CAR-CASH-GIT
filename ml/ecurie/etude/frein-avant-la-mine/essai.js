#!/usr/bin/env node
/* ===== L'ESSAI « FREINER AVANT LA MINE » (30/11/2026, session principale) — le pari est dans prediction.md =====
   Fabrique des pilotes = le texte du pilote d'elite (handicap-essai/pilotes/machine.js) + UNE regle de plus a la fin de la conduite au sol, puis
   les joue a l'epreuve « palier 30, grotte tenue » (../entree-de-la-grotte/epreuve-grotte.js, inchangee), DEUX a la fois, et compte les mines passees.
   Rien n'est modifie ailleurs. Une epreuve deja jouee (fichier present) n'est pas rejouee.
   usage (depuis la racine du depot) :
     node ml/ecurie/etude/frein-avant-la-mine/essai.js fabriquer                       ecrit pilotes/<variante>.js, ne joue rien
     node ml/ecurie/etude/frein-avant-la-mine/essai.js jouer --variantes a,b --de 0 --n 8 [--carte grotte]
     node ml/ecurie/etude/frein-avant-la-mine/essai.js compter [--carte grotte]       le tableau, sans jouer (lit aussi le repere « machine » de l'autre etude) */
'use strict';
const fs=require('fs'),path=require('path'),cp=require('child_process');
const ICI=__dirname,RACINE=path.resolve(ICI,'..','..','..','..'),GROTTE=path.join(RACINE,'ml','ecurie','etude','entree-de-la-grotte');
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:d;},CMD=A[0]||'compter',CARTE=opt('carte','grotte');
const MACHINE=path.join(RACINE,'ml','ecurie','etude','echelle-de-bots','handicap-essai','pilotes','machine.js');
/* la fin de la conduite au sol du pilote : la ligne visee et la nitro. La regle s'y greffe (elle ne change rien d'autre). */
const CHERCHE="  return regarde?{ligne:ligne,nitro:m.nitro,regarder:'sorties'}:{ligne:ligne,nitro:m.nitro};";
const regle=(T,KN,KF)=>"  /* RETOUCHE « frein » (30/11/2026, etude frein-avant-la-mine) : sur les maps a decor, quand un virage serre est a moins de "+T+" s devant, la nitro\n"+
  "     est levee au-dessus de "+KN+" x sa vitesse sure"+(KF==null?"":" et le frein (fleche du bas, volant presque droit, hors drift) est tenu au-dessus de "+KF+" x")+". */\n"+
  "  {const g9=v.virage,o9=regarde?{ligne:ligne,nitro:m.nitro,regarder:'sorties'}:{ligne:ligne,nitro:m.nitro};\n"+
  "    if(DECOR[v.carte]&&g9&&g9.vSure>0&&g9.d<v.vitesse*"+T+"){\n"+
  "      if(v.vitesse>"+KN+"*g9.vSure)o9.nitro=false;\n"+
  (KF==null?"":"      if(v.vitesse>"+KF+"*g9.vSure&&Math.abs(+v.volant||0)<.2&&!v.drift)o9.manche=1;\n")+
  "    }\n    return o9;}";
const VARIANTES={'leve':[1.5,.8,null],'frein-80':[1.5,.8,.8],'frein-60':[2,.6,.6]};
function fabriquer(){
  const t=fs.readFileSync(MACHINE,'utf8');if(t.split(CHERCHE).length!==2)throw new Error('la ligne de fin de conduite au sol n\'est pas presente une fois et une seule dans machine.js');
  fs.mkdirSync(path.join(ICI,'pilotes'),{recursive:true});
  for(const n of Object.keys(VARIANTES)){const x=t.replace(CHERCHE,()=>regle.apply(null,VARIANTES[n]));new Function(x.replace(/^#!.*\n/,''));   /* la syntaxe au moins */
    fs.writeFileSync(path.join(ICI,'pilotes',n+'.js'),x);console.log(n+' : '+JSON.stringify(VARIANTES[n])+' ; '+x.length+' caracteres ('+(x.length-t.length)+' de plus que le pilote d\'elite)');}
}
const dossier=n=>n==='machine'?path.join(GROTTE,'sorties','essai-'+CARTE+'-p30','machine'):path.join(ICI,'sorties',CARTE,n);
const graine=i=>7000000+43*i;
function lire(n,g){try{return JSON.parse(fs.readFileSync(path.join(dossier(n),g+'.json'),'utf8'));}catch(e){return null;}}
/* la premiere mine est-elle passee ? mort au-dela de 3 000 m, ou sur une route suivante, ou pas de mort (epreuve valide seulement) */
function bilan(j){if(!j||!j.imposition||!j.entree)return null;
  const routes=(j.routes||[]).filter(r=>r.t>=j.entree.t).length,s=j.mort&&j.mort.etat?j.mort.etat.s:null;
  return {passe:!j.morte||routes>=2||(s!=null&&s>3000),s:s,cause:j.cause,routes:routes,tenu:j.tenu_s,mort:!!j.morte,valide:!!j.valide,v:j.mort&&j.mort.etat?j.mort.etat.v:null};}
function compter(noms){
  for(const n of noms){const L=[];for(let i=0;i<16;i++){const b=bilan(lire(n,graine(i)));if(b)L.push(Object.assign({i:i},b));}
    if(!L.length){console.log(n+' : rien de joue');continue;}
    const part=(a,b)=>{const X=L.filter(x=>x.i>=a&&x.i<b);return X.filter(x=>x.passe).length+' sur '+X.length;};
    console.log(n.padEnd(9)+' mines passees : '+part(0,16)+' (i 0-7 : '+part(0,8)+' ; i 8-15 : '+part(8,16)+') ; vie moyenne au palier '+(L.reduce((s,x)=>s+(x.tenu||0),0)/L.length).toFixed(1)+' s ; non valides '+L.filter(x=>!x.valide).length);
    console.log('          '+L.map(x=>x.i+':'+(x.mort?x.cause+'@'+x.s+(x.routes>1?'(route '+x.routes+')':''):'vie')+(x.passe?'✓':'')).join(' '));}
}
if(CMD==='fabriquer')fabriquer();
else if(CMD==='compter')compter(['machine'].concat(Object.keys(VARIANTES)));
else if(CMD==='jouer'){
  const noms=opt('variantes','').split(',').filter(Boolean),DE=+opt('de',0),NB=+opt('n',8);
  for(const n of noms)if(!fs.existsSync(path.join(ICI,'pilotes',n+'.js')))throw new Error('pilote absent : '+n+' (node essai.js fabriquer)');
  const file=[];for(let i=DE;i<DE+NB;i++)for(const n of noms)if(!lire(n,graine(i)))file.push({n,g:graine(i)});
  console.log(new Date().toISOString()+' '+file.length+' epreuve(s) a jouer, 2 a la fois');
  let en=0;
  const suivant=()=>{
    while(en<2&&file.length){const t=file.shift();en++;fs.mkdirSync(dossier(t.n),{recursive:true});
      const err=fs.openSync(path.join(dossier(t.n),'err-'+t.g+'.txt'),'w');
      const p=cp.spawn(process.execPath,[path.join(GROTTE,'epreuve-grotte.js'),'--graine',String(t.g),'--palier','30','--carte',CARTE,'--pilote',path.relative(RACINE,path.join(ICI,'pilotes',t.n+'.js')),
        '--sortie',path.join(dossier(t.n),t.g+'.json')],{cwd:RACINE,stdio:['ignore','ignore',err]});
      p.on('exit',code=>{fs.closeSync(err);en--;const b=bilan(lire(t.n,t.g));
        console.log(new Date().toISOString()+' '+t.n+'@'+t.g+' : '+(b?(b.mort?b.cause+' a s='+b.s+' (route '+b.routes+', '+b.v+' m/s)':'en vie')+', tenu '+b.tenu+' s'+(b.passe?' PASSE':''):'ECHEC code '+code));suivant();});}
    if(!en&&!file.length){console.log(new Date().toISOString()+' fini');compter(['machine'].concat(noms));}};
  suivant();
}else{console.log('commande inconnue : fabriquer, jouer ou compter');process.exit(2);}
