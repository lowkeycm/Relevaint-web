'use strict';
(()=>{
 const root=document.querySelector('.pr-shell')
 if(!root)return
 const tabs=[...root.querySelectorAll('.pr-tab')]
 const panels=[...root.querySelectorAll('.pr-panel')]
 function update(group){
   const key=Array.from(group.querySelectorAll('[aria-pressed="true"]'),b=>b.dataset.value).join('-')
   for(const rate of group.querySelectorAll('[data-rate]'))rate.hidden=rate.dataset.rate!==key
 }
 for(const group of root.querySelectorAll('#websites, #video article')){
   update(group)
   group.addEventListener('click',event=>{
     const button=event.target.closest('[data-value]')
     if(!button)return
     for(const b of button.parentElement.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===button))
     update(group)
   })
 }
 const examples=root.querySelectorAll('video')
 for(const example of examples)example.addEventListener('play',()=>{
   examples.forEach(other=>{if(other!==example)other.pause()})
 })
 function show(){
   const id=location.hash.slice(1)
   const target=document.getElementById(id==='series'?'video':id)
   const active=target?.closest('.pr-panel')||panels[0]
   panels.forEach(panel=>panel.hidden=panel!==active)
   tabs.forEach(tab=>{
     if(tab.hash==='#'+active.id)tab.setAttribute('aria-current','location')
     else tab.removeAttribute('aria-current')
   })
   if(active.id!=='video')examples.forEach(v=>v.pause())
   if(target?.matches('details'))target.open=true
   if(target?.matches('#video article'))target.querySelector('details').open=true
   if(target && active.contains(target))target.scrollIntoView({behavior:'instant',block:'start'})
 }
 window.addEventListener('hashchange',show)
 tabs.forEach(tab=>tab.addEventListener('click',()=>{if(tab.hash===location.hash)show()}))
 root.dataset.ready=""
 show()
})()
