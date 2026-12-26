/* ===== LA PUCE TRAVAILLE DÈS LA LECTURE (26/12/2026, Sacha : « le temps de chargement de lancement… essaye de le réduire au maximum » ; app iPhone seulement) =====
   MESURÉ (banc à 781 ms par programme) : la page est lue à 2,7 s, mais le premier programme ne partait à la puce qu'à 4,6 s, une fois toutes les étapes finies (la piste, la caisse, l'atelier) : deux
   secondes pendant lesquelles elle ne faisait rien. Au lancement suivant (tout en cache), même chose : elle attendait la fin des étapes, puis le guichet apprenait sa vitesse, écran déjà prêt.
   Or tout ce que l'écran titre dessine est connu dès la lecture : les deux passes de l'image, les deux passe-partout (rendu/passe-partout.js), les nuages, l'ombre de contact, le portail du bout,
   le ciel en deux temps, la passe d'ombre. À la toute première image de la boucle, avant les étapes, leurs programmes partent donc à la puce (rang 0), sur des objets d'emprunt posés une seconde dans
   la scène, sous SES lumières (leur nombre est écrit dans les programmes). Rien n'est dessiné. Les étapes tournent pendant qu'elle travaille ; `lierDemarrage` retrouve tout en route.
   Ce qui manquerait à la liste (une autre caisse équipée, un réglage) naît comme avant, au dessin. `?sans=vitelecture` : comme avant. `dbgLecture()` : ce qui est parti, quand, et le calcul pris. */
const LECT={on:VITE.lecture&&PAQ.on,fait:false,n:0,ms:0,t:0,M:[],err:''};
function lectLance(){ /* (loop, une fois) */
  LECT.fait=true;if(!LECT.on)return;
  const t0=LECT.t=performance.now(),n0=GUI.n,r9=GUI.rang,rt=renderer.getRenderTarget(),kids=scene.children;
  try{
    lierInit();if(!LIER.X)return;
    if(POST_ON)lierPasses(); /* le halo, l'image finale : sans eux aucune image */
    const g=new THREE.BoxGeometry(1,1,1),L=[],un=function(m){const o=new THREE.Mesh(g,m);LECT.M.push(m);L.push(o);};
    if(PPA.on){un(new THREE.MeshPhongMaterial());un(new THREE.MeshBasicMaterial());}
    const R=VITE.oeil; /* (26/12/2026, moteur/oeil-menu.js) sept programmes suffisent : les cinq autres ne changent pas un point de l'écran titre, ils naissent derrière (paqCachesG) */
    if(!R){const m=new THREE.SpriteMaterial({map:PPA.blanc||lampTex});LECT.M.push(m);L.push(new THREE.Sprite(m));}
    try{un(nuage8Solo());if(!R){nuCasseInit();if(NCB.mesh)L.push(NCB.mesh);}}catch(e){LECT.err+=' nuages';}
    try{if(!R){pcubeInit();if(PCUBE.cub)L.push(PCUBE.cub);}}catch(e){LECT.err+=' portail';}
    if(CONTACT.m&&!R)L.push(CONTACT.m);
    const C=skyDome.userData.ciel;if(CIEL2.on&&C){un(C.basN);un(C.netN);}
    const om=renderer.shadowMap.enabled?new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.BackSide}):null;if(om&&!R)un(om); /* le jumeau de la matière d'ombre de three (même programme) */
    GUI.rang=0;if(POST_ON&&composer&&composer.renderTarget1)renderer.setRenderTarget(composer.renderTarget1);
    if(!PORTAL.lum)L.push(new THREE.PointLight(0,0,1)); /* la lampe du portail naît avec la piste : elle compte déjà (le nombre de lampes est écrit dans la peinture) */
    scene.children=kids.filter(function(o){return o.isLight;}).concat(L);
    guichetPour('menu',function(){compileDoux(scene,camera);});
    if(om&&R){LECT.M.push(om);scene.children=kids.filter(function(o){return o.isLight;}).concat([new THREE.Mesh(g,om)],L.filter(function(o){return o.isLight;}));GUI.rang=1;guichetPour('monde',function(){compileDoux(scene,camera);});} /* l'ombre de la caisse : la première course la montre */
  }catch(e){LECT.err+=' '+e;console.warn('dès la lecture',e);}
  finally{scene.children=kids;GUI.rang=r9;renderer.setRenderTarget(rt);LECT.n=GUI.n-n0;LECT.ms=Math.round((performance.now()-t0)*10)/10;}}
window.dbgLecture=function(){return {on:LECT.on,programmes:LECT.n,t:Math.round(LECT.t),ms:LECT.ms,err:LECT.err};};
