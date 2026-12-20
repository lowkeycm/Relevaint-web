'use strict';
(()=>{
 const sent=new Set();
 function track(event){
  if(sent.has(event))return;
  sent.add(event);
  fetch('/api/studio',{method:'POST',headers:{'Content-Type':'application/json'},keepalive:true,body:JSON.stringify({op:'event',page:route||'home',event,source:sourceTag||'direct',ref})}).catch(()=>{});
 }
 const player=$('.vp-dialog video');
 if(player){
   player.addEventListener('play',()=>track('film_play'));
   player.addEventListener('ended',()=>track('film_complete'));
 }
 // Keep the native video link for modified clicks and browsers without dialog support.
 const trigger=$('[data-service-film]');
 const film=trigger && document.getElementById(trigger.getAttribute('aria-controls'));
 if(film?.showModal){
   const video=film.querySelector('video');
   trigger.addEventListener('click',event=>{
     if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
     event.preventDefault();
     if(!video.src)video.src=trigger.href;
     film.showModal();
     video.play().catch(()=>{if(film.open)video.focus()});
   });
   film.querySelector('[data-book]')?.addEventListener('click',()=>film.close(),true);
   film.querySelector('button').addEventListener('click',()=>film.close());
   film.addEventListener('click',event=>{if(event.target===film)film.close()});
   film.addEventListener('close',()=>video.pause());
 }
 const movie=$('.cinema video');
 if(movie){
  $('[data-watch]').onclick=()=>{if(!movie.paused){movie.pause();return}movie.scrollIntoView({block:'center'});movie.focus({preventScroll:true});movie.play().catch(()=>{})};
  movie.onpause=()=>{if(!movie.ended)text('[data-watch]','Continue watching')};
  movie.onplay=()=>{text('[data-watch]','Pause film');track('film_play')};
  movie.onended=()=>{text('[data-watch]','Watch again');track('film_complete')};
 }
 if($('#inquiry'))all('#inquiry input,#inquiry select,#inquiry textarea').forEach(el=>el.addEventListener('change',()=>track('inquiry_started'),{once:true}));
 if(route.startsWith('work/'))track('project_view');
 if(route.startsWith('experience/')){
   track('demo_open');
   $('video').addEventListener('ended',()=>track('ad_complete'));
   $('#submitDemo').addEventListener('click',()=>track('demo_request'));
   all('[data-path],#advance').forEach(el=>el.addEventListener('click',()=>{if($('[data-path][aria-pressed="true"]')===all('[data-path]')[2])track('demo_complete')}));
 }
 $('#inquiry')?.addEventListener('input',()=>track('inquiry_started'),{once:true});
 $('#schedule a')?.addEventListener('click',()=>track('booking_clicked'));
})();

