/* LES CAPTURES DE LA FICHE APP STORE, EN COURSE (25/12/2026) : le vrai jeu (le même code que l'app), format iPhone 6,9 pouces (440 × 956 points × 3 = 1320 × 2868), marges d'encoche comprises, conduit par le pilote automatique du banc ;
   une photo toutes les `pas` ms, on choisit ensuite. Rien n'est retouché.
   node outils/banc-routes/canyon-final/pilote.mjs outils/captures-fiche/courses.mjs vues=nuages:matin:1:67,canyon:soir:3:4 langue=fr n=8 pas=1500 out=<dossier>
   vues : carte:temps:graine:voiture (index dans CARS) */
import fs from 'node:fs';
export default async function(api,a){const out=a.out,L=a.langue||'fr';fs.mkdirSync(out,{recursive:true});
 for(const v of String(a.vues).split(',')){const [c,m,g,car]=v.split(':');
  const graine={v:2,tuto:1,permis:1,bienv:1,plq:{m:L,x:'SKY',ok:1},bank:48250,gamme:3,owned:[+car||4],equipped:+car||4,bestCar:+car||4,ex:{runs:30},sfx:false,mus:false,vox:false};
  const id=(await api.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`try{localStorage.setItem('cashcarSave',${JSON.stringify(JSON.stringify(graine))});localStorage.setItem('ccLang','${L}');addEventListener('DOMContentLoaded',function(){var s=document.documentElement.style;s.setProperty('--ccT','62px');s.setProperty('--ccB','34px');s.setProperty('--ccL','0px');s.setProperty('--ccR','0px');});}catch(e){}`})).identifier;
  try{await api.charger({carte:c,meteo:m,graine:+g||1,q:'app=1',taille:String(a.taille||'440x956x3').split('x').map(Number),attente:+(a.attente||3),vraiDepart:1});
   await api.ev("window.dbgImmortel&&dbgImmortel(true)");
   if(a.vol)await api.ev("dbgAuto(1,0,{vol:1,nit:1,saut:"+(+a.vol||4)+",imp:"+(+(a.imp||16))+"})"); /* vol=4 : il décolle toutes les 4 s, nitro tenue */
   for(let k=0;k<+(a.n||8);k++){const r=await api.cdp('Page.captureScreenshot',{format:'jpeg',quality:92});fs.writeFileSync(`${out}/${L}-${c}-${m}-g${g}-v${car}-${k}.jpg`,Buffer.from(r.data,'base64'));
    await api.dort(+(a.pas||1500));}
   api.log(v,'voiture',await api.ev('(function(){try{return dbgEquipe(SAVE.d.equipped)}catch(e){return document.documentElement.lang}})()'),'erreurs',JSON.stringify(api.erreurs.slice(0,3)));
  }catch(e){api.log(v,'ÉCHEC',String(e&&e.message||e).slice(0,200));}
  await api.cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier:id});}}
