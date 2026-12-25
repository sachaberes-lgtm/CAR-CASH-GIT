/* Joué DANS le jeu par l'essai `carte` : ce que chaque programme de la carte graphique demande, comparé à ce que WebGL2 GARANTIT partout
   (16 textures par étage, 15 liaisons, 224 uniformes au pixel, 256 au sommet, 16 attributs). Au-dessus, un autre navigateur ou une autre carte peut refuser le programme.
   `window.__pg` (posé avant la 1re ligne du jeu) : chaque programme lié, avec son contexte. Les liaisons se comptent dans le texte traduit pour Direct3D. */
(function(){
  var R={n:0,rates:[],pire:{}};
  function max(k,v,q){if(!R.pire[k]||v>R.pire[k][0])R.pire[k]=[v,q];}
  (window.__pg||[]).forEach(function(a){
    var g=a[0],p=a[1];if(g.isContextLost()||!g.isProgram(p))return;R.n++;
    var fs='',tr='',x=g.getExtension('WEBGL_debug_shaders'),J='';
    (g.getAttachedShaders(p)||[]).forEach(function(s){if(g.getShaderParameter(s,g.SHADER_TYPE)===g.FRAGMENT_SHADER){fs=g.getShaderSource(s)||'';if(x)tr=x.getTranslatedShaderSource(s)||'';}J+=(g.getShaderInfoLog(s)||'').slice(0,200);});
    var q=(/#define SHADER_NAME (\S+)/.exec(fs)||[])[1]||fs.replace(/\s+/g,' ').slice(0,60);
    if(!g.getProgramParameter(p,g.LINK_STATUS)){R.rates.push(q+' : '+(g.getProgramInfoLog(p)||'').slice(0,300)+J);return;}
    var t=0,u=0,n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);
    for(var i=0;i<n;i++){var b=g.getActiveUniform(p,i),y=b.type,tex=(y>=0x8B5E&&y<=0x8B62)||(y>=0x8DC1&&y<=0x8DD7&&(y<0x8DC6||y>0x8DC8));
      if(tex)t+=b.size;else u+=b.size*(y===0x8B5C?4:y===0x8B5B?3:1);}
    max('textures',t,q);max('uniformes',u,q);max('attributs',g.getProgramParameter(p,g.ACTIVE_ATTRIBUTES),q);
    var L={},m,re=/ : TEXCOORD(\d+)/g;while((m=re.exec(tr)))L[m[1]]=1;max('liaisons',Object.keys(L).length,q);
  });
  var g0=dbgScene().rdr.getContext();
  R.ici={textures:g0.getParameter(g0.MAX_TEXTURE_IMAGE_UNITS),liaisons:g0.getParameter(g0.MAX_VARYING_VECTORS),uniformes:g0.getParameter(g0.MAX_FRAGMENT_UNIFORM_VECTORS)};
  return R;
})()
