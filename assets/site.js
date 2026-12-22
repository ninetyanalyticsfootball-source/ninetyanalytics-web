document.documentElement.classList.add('js');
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
  /* Header shadow once the page scrolls */
  var hd=document.querySelector('header.nav');
  if(hd){var onS=function(){hd.classList.toggle('scrolled',scrollY>8)};addEventListener('scroll',onS,{passive:true});onS()}
  /* Reveal blocks as they enter the screen */
  var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!rm&&'IntersectionObserver' in window){
    var sel='.sec-head,.card,.principles>div,.steps li,.price,.post,.report,.faq details,.sheet,.split>div,.preview>div,.cta-band .wrap>*,.facts-strip>div,.phead .wrap>*';
    var els=[].slice.call(document.querySelectorAll(sel));
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px',threshold:.08});
    els.forEach(function(el){
      var sib=el.parentNode?[].indexOf.call(el.parentNode.children,el):0;
      el.classList.add('rv');el.style.transitionDelay=Math.min(sib,5)*70+'ms';io.observe(el)});
  }
})();
