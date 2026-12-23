(function(){
  var C=Object.assign({},window.SITE_CONFIG||{});
  try{Object.assign(C,JSON.parse(localStorage.getItem('cm-site')||'{}'))}catch(e){}
  try{var t=localStorage.getItem('cm-site-theme');if(t)document.documentElement.setAttribute('data-theme',t)}catch(e){}
  var up=location.pathname.indexOf('/legal/')>-1?'../':'';
  var h=document.getElementById('site-header');
  if(h)h.innerHTML='<nav class="top" aria-label="Navigation"><div class="in"><a class="logo" href="'+up+'index.html"><img src="'+up+'app/icons/icon-192.png" width="34" height="34" alt=""><span>Cahier Malin</span></a><div class="links"><a href="confidentialite.html">Confidentialité</a><a href="conditions.html">Conditions</a><a href="mentions-legales.html">Mentions légales</a></div><a class="btn p" href="'+up+'index.html">← Retour au site</a></div></nav>';
  var f=document.getElementById('site-footer');
  if(f)f.innerHTML='<footer><div class="wrap"><div class="copy"><span>© 2026 Cahier Malin</span><span><a href="confidentialite.html">Confidentialité</a> · <a href="conditions.html">Conditions</a> · <a href="mentions-legales.html">Mentions légales</a> · <a href="'+up+'index.html">Accueil</a></span></div></div></footer>';
  document.querySelectorAll('[data-cfg]').forEach(function(el){
    var k=el.getAttribute('data-cfg'),v=C[k];
    if(v===undefined||v===null||v===''){el.textContent='[à compléter]';el.classList.add('todo')}
    else el.textContent=v;
  });
})();
