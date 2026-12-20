'use strict';
(()=>{
 const sent=new Set();
 function track(event){
  if(sent.has(event))return;
  sent.add(event);
  fetch('/api/studio',{method:'POST',headers:{'Content-Type':'application/json'},keepalive:true,body:JSON.stringify({op:'event',page:route||'home',event,source:sourceTag||'direct',ref})}).catch(()=>{});
 }
 // Record timings locally in the browser performance timeline. No customer data.
 for(const v of all('video[controls]')){
   if(!v.closest('.vp-dialog,.cinema,.wideReel'))continue;
   const hint=document.createElement('span');
   hint.className='film-status';
   hint.setAttribute('role','status');
   hint.hidden=true;
   v.after(hint);
   let started=null,buffering=null,timer,frames=0;
   const clear=()=>{clearTimeout(timer);hint.hidden=true};
   const show=msg=>{hint.textContent=msg;hint.hidden=false};
   const wait=()=>{
     clear();
     timer=setTimeout(()=>{if(!v.paused)show('Loading video…')},220);
   };
   const metric=(name,start)=>{
     if(start!=null)performance.measure('film:'+name,{start,end:performance.now()});
   };
   v.addEventListener('play',()=>{started=performance.now();wait()});
   v.addEventListener('waiting',()=>{
     if(v.currentTime>0 && !v.seeking && started===null)buffering??=performance.now();
     wait();
   });
   v.addEventListener('playing',()=>{
     const first=started,stall=buffering,id=++frames;
     started=buffering=null;
     const ready=()=>{
       if(id!==frames)return;
       clear();metric('start',first);metric('stall',stall);
     };
     if(v.requestVideoFrameCallback)v.requestVideoFrameCallback(ready);
     else ready();
   });
   for(const name of ['pause','ended','emptied'])v.addEventListener(name,()=>{
     frames++;started=buffering=null;clear();
   });
   v.addEventListener('error',()=>{
     clear();
     if(v.closest('.service-film') && v.src && !v.src.endsWith('-720.mp4'))show('Video unavailable. Please try again.');
   });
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
   const connection=navigator.connection;
   const limited=connection?.saveData || ['slow-2g','2g','3g'].includes(connection?.effectiveType);
   const mobile=matchMedia('(max-width: 740px)').matches;
   const light=limited || mobile || (connection?.downlink>0 && connection.downlink<5);
   const hasSmall=/\/(half-my-job|websites|workflow-automation)\.mp4$/.test(trigger.href);
   const small=trigger.href.replace(/\.mp4$/,'-720.mp4');
   let source=light && hasSmall ? small : trigger.href;
   function prepare(){
     if(video.src || document.hidden || limited || video.error)return;
     video.preload='metadata';
     video.src=source;
   }
   // Never preload every film. Only prepare the featured clip when visible or intended.
   for(const name of ['pointerenter','focus','pointerdown'])trigger.addEventListener(name,prepare);
   if(!limited && 'IntersectionObserver' in window){
     const observer=new IntersectionObserver(entries=>{
       if(entries.some(e=>e.isIntersecting)){
         observer.disconnect();
         if('requestIdleCallback' in window)requestIdleCallback(prepare,{timeout:1200});
         else setTimeout(prepare,300);
       }
     });
     observer.observe(trigger);
   }
   if(hasSmall){
     const quality=document.createElement('button');
     quality.type='button';
     const label=()=>{
       quality.textContent=source===small?'720p':'1080p';
       quality.setAttribute('aria-label','Switch to '+(source===small?'1080p':'720p'));
     };
     label();
     film.querySelector('button').before(quality);
     quality.className='film-resolution';
     function switchTo(next){
       const time=video.currentTime,playing=!video.paused;
       source=next;label();video.src=source;
       if(time)video.currentTime=time;
       if(playing)video.play().catch(()=>video.focus());
     }
     quality.onclick=()=>switchTo(source===small?trigger.href:small);
     video.addEventListener('error',()=>{
       if(video.src!==small)return;
       switchTo(trigger.href);
       if(film.open)video.play().catch(()=>video.focus());
     });
   }
   trigger.addEventListener('click',event=>{
     if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
     event.preventDefault();
     if(!video.src || video.error)video.src=source;
     film.showModal();
     video.play().catch(()=>{if(film.open)video.focus()});
   });
   film.querySelector('[data-book]')?.addEventListener('click',()=>film.close(),true);
   film.querySelector('button[aria-label="Close video"]').addEventListener('click',()=>film.close());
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

