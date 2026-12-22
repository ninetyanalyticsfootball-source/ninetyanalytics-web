(function(){
  var b=document.querySelector('.burger'), m=document.querySelector('.menu');
  if(b&&m){b.addEventListener('click',function(){var o=m.classList.toggle('open');b.setAttribute('aria-expanded',o)});
    m.addEventListener('click',function(e){if(e.target.tagName==='A'){m.classList.remove('open');b.setAttribute('aria-expanded','false')}})}
  var f=document.getElementById('form');
  if(f){f.addEventListener('submit',function(e){
    e.preventDefault();
    var v=function(i){return (document.getElementById(i).value||'').trim()};
    var body='Nombre: '+v('name')+'\nAgencia: '+v('agency')+'\nEmail: '+v('email')+'\nTeléfono: '+v('phone')+
      '\nJugador: '+v('player')+'\nPosición: '+v('pos')+'\nLiga: '+v('league')+'\n\n'+v('goal');
    location.href='mailto:ninetyanalytics.football@gmail.com?subject='+
      encodeURIComponent('Solicitud de informe · '+(v('agency')||v('name')))+'&body='+encodeURIComponent(body);
    document.getElementById('sent').style.display='block';
  })}
  var y=document.getElementById('yr'); if(y) y.textContent=new Date().getFullYear();
})();
