'use strict';
(() => {
 const root=document.querySelector('.vp-page')
 if(!root) return
 const find=s=>root.querySelector(s)
 const clips=Array.from(root.querySelectorAll('.vp-cut video'))
 const both=find('.vp-compare'), label=both.querySelector('span'), edits=find('.vp-edits')
 const goals=[...root.querySelectorAll('[data-scene]')]
 const scenes=[...root.querySelectorAll('.vp-scene-frame')]
 function select(index){
   goals.forEach((button,i)=>{
     button.setAttribute('aria-expanded',String(i===index))
     find('#'+button.getAttribute('aria-controls')).hidden=i!==index
     scenes[i].classList.toggle('vp-current',i===index)
   })
 }
 goals.forEach((button,i)=>button.onclick=()=>select(i))
 select(location.hash==='#six-words'?2:0)
 window.addEventListener('hashchange',()=>{if(location.hash==='#six-words')select(2)})
 const dialog=find('.vp-dialog'), movie=dialog.querySelector('video')
 const preview=find('[data-vp-loop]'), motion=find('.vp-motion')
 const strip=find('.vp-track')
 const still=()=>document.documentElement.classList.contains('still')
 let pair=false, frozen=false, visible=false
 // The silent reel is optional. Never force it on a data-saving or motion-reduced browser.
 function updateLoop(){
   const allowed=!still() && !navigator.connection?.saveData && !["slow-2g","2g","3g"].includes(navigator.connection?.effectiveType)
   motion.hidden=!allowed
   if(!allowed || frozen || !visible || dialog.open || document.hidden) {
     preview.pause()
     return
   }
   preview.muted=true
   if(!preview.hasAttribute('src')) preview.src=preview.dataset.vpLoop
   preview.play().catch(()=>{})
 }
 function setMotion(){
   motion.toggleAttribute('data-paused',preview.paused)
   motion.setAttribute('aria-label',preview.paused?'Play reel':'Pause reel')
 }
 preview.onplay=preview.onpause=setMotion
 preview.ontimeupdate=()=>{if(preview.duration)strip.style.setProperty('--head',(2+96*preview.currentTime/preview.duration)+'%')}
 motion.onclick=()=>{frozen=!preview.paused;updateLoop()}
 new MutationObserver(updateLoop).observe(document.documentElement,{attributeFilter:['class']})
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;updateLoop()}).observe(preview)
 document.addEventListener('visibilitychange',updateLoop)
 let resumeBoth=false
 function cutState(v){
   const button=v.nextElementSibling
   button.hidden=pair
   button.classList.toggle('vp-playing',!v.paused)
   button.setAttribute('aria-label',(v.paused?'Play ':'Pause ')+v.getAttribute('aria-label'))
 }
 function stop(reset=false){
   pair=false
   resumeBoth=!reset && (edits.classList.contains('vp-sync') || resumeBoth)
   edits.classList.toggle('vp-paused',resumeBoth)
   edits.classList.remove('vp-sync')
   clips.forEach(v=>{
     v.pause()
     if(reset){v.load();v.parentNode.style.removeProperty('--time')}
     cutState(v)
   })
   label.textContent=resumeBoth?'Resume both ads':'Play both ads'
 }
 function playCut(v){
   v.muted=true
   v.play().catch(err=>{
     if(err.name==='AbortError')return
     stop()
     find('.vp-error').textContent='Use the controls on each video to play it separately.'
     clips.forEach(c=>{c.controls=true;c.nextElementSibling.hidden=true})
   })
 }
 for(const v of clips){
   const button=v.nextElementSibling
   v.controls=false
   button.onclick=()=>{
     const paused=v.paused
     if(resumeBoth)stop(true)
     else stop()
     if(paused)playCut(v)
   }
   v.onplay=v.onpause=()=>cutState(v)
   v.onended=()=>{
     if(pair && !clips.every(c=>c.ended))return
     if(pair){stop(true);label.textContent='Replay both ads'}
     else {v.load();v.parentNode.style.removeProperty('--time');cutState(v)}
   }
   v.ontimeupdate=()=>{
     if(v.duration)v.parentNode.style.setProperty('--time',(100*v.currentTime/v.duration)+'%')
     if(pair && v===clips[0] && !v.ended && !v.seeking && !clips[1].seeking && Math.abs(v.currentTime-clips[1].currentTime)>.25) clips[1].currentTime=v.currentTime
   }
 }
 both.onclick=()=>{
   if(pair){stop();return}
   find('.vp-error').textContent=''
   pair=true
   label.textContent='Pause both ads'
   edits.classList.remove('vp-paused')
   edits.classList.add('vp-sync')
   const bounds=edits.querySelector('.vp-pair').getBoundingClientRect()
   if(bounds.bottom>innerHeight || both.getBoundingClientRect().top<84) {
     both.scrollIntoView({block:'start',behavior:'instant'})
   }
   const start=resumeBoth?Math.min(...clips.map(c=>c.currentTime)):0
   clips.forEach(v=>{v.currentTime=start;playCut(v);cutState(v)})
 }
 const compareView=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting && (pair || resumeBoth || clips.some(c=>!c.paused)))stop(true)})
 compareView.observe(find('.vp-edits'))
 // Prepare one requested film only. Do not start the entire gallery.
 function prepareFilm(a){
   if(dialog.open || movie.src || navigator.connection?.saveData ||
     ['slow-2g','2g','3g'].includes(navigator.connection?.effectiveType))return
   movie.preload='metadata'
   movie.src=a.href
 }
 for(const a of root.querySelectorAll('[data-vp-film]')){
   for(const type of ['pointerenter','focus','pointerdown'])a.addEventListener(type,()=>prepareFilm(a))
   a.addEventListener('click',e=>{
     if(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !dialog.showModal)return
     e.preventDefault()
     stop()
     preview.pause()
     movie.replaceChildren()
     dialog.querySelector('p').textContent=''
     find('#vp-title').textContent=a.dataset.vpTitle
     dialog.classList.toggle('vp-portrait',a.dataset.vpOrientation==='portrait')
     movie.setAttribute('aria-label',a.dataset.vpTitle)
     movie.poster=a.dataset.vpPoster
     if(movie.src!==a.href || movie.error)movie.src=a.href
     if(a.dataset.vpCc){
       const track=document.createElement('track')
       Object.assign(track,{kind:'captions',src:a.dataset.vpCc,srclang:'en',label:'English'})
       movie.append(track)
     }
     dialog.showModal()
     movie.play().catch(()=>{})
   })
 }
 movie.onerror=()=>{if(dialog.open)dialog.querySelector('p').textContent='This video couldn’t load. Close the player and try again.'}
 dialog.querySelector('button').onclick=()=>dialog.close()
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
 dialog.onclose=()=>{movie.pause();movie.removeAttribute('src');movie.replaceChildren();movie.load();updateLoop()}
})()
