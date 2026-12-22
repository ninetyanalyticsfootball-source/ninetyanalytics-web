(function(){
  var b=document.querySelector('.burger'), m=document.querySelector('.menu');
  if(b&&m){b.addEventListener('click',function(){var o=m.classList.toggle('open');b.setAttribute('aria-expanded',o)});
    m.addEventListener('click',function(e){if(e.target.tagName==='A'){m.classList.remove('open');b.setAttribute('aria-expanded','false')}})}
  var f=document.getElementById('form');
  if(f){
    var q=new URLSearchParams(location.search).get('servicio'), s=document.getElementById('service');
    if(q&&s){for(var i=0;i<s.options.length;i++){if(s.options[i].value===q){s.selectedIndex=i}}}
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var v=function(i){var el=document.getElementById(i);return el?(el.value||'').trim():''};
      var body='Nombre: '+v('name')+'\nOrganización: '+v('org')+'\nPerfil: '+v('role')+'\nEmail: '+v('email')+'\nTeléfono: '+v('phone')+
        '\nServicio: '+v('service')+'\n\n'+v('goal');
      location.href='mailto:contacto@ninetyanalytics.com?subject='+
        encodeURIComponent(v('service')+' · '+(v('org')||v('name')))+'&body='+encodeURIComponent(body);
      document.getElementById('sent').style.display='block';
    });
  }
  var y=document.getElementById('yr'); if(y) y.textContent=new Date().getFullYear();
})();
