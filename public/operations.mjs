function selectExample(root){
 const choices=[...root.querySelectorAll('[data-op-pick]')]
 const panels=root.querySelectorAll('[data-op-state]')
 const actions=root.querySelectorAll('[data-op-fix]')
 const hint=root.querySelector('[data-op-hint]')
 function show(key){
  for(const button of choices) button.setAttribute('aria-pressed',String(button.dataset.opPick===key))
  for(const panel of panels)panel.hidden=panel.dataset.opState!==key
  for(const button of actions){
   button.hidden=button.dataset.opFix!==key
   button.querySelector('span').textContent=button.dataset.label
  }
  if(hint)hint.hidden=key!=='0'
 }
 choices.forEach(button=>button.addEventListener('click',()=>show(button.dataset.opPick)))
 actions.forEach(button=>{
  button.dataset.label=button.querySelector('span').textContent
  button.addEventListener('click',()=>{
    const key=button.dataset.opFix
    const current=root.querySelector('[data-op-state="'+key+'"]')
    if(current.hidden)return show(key)
    current.hidden=true
    root.querySelector('[data-op-state="'+key+'-done"]').hidden=false
    button.querySelector('span').textContent='Replay this case'
  })
 })
}

export function timeSaved(count,before,after){
 if(!Number.isInteger(count)||count<0||count>100000)return {error:'Enter a whole number of tasks from 0 to 100,000.'}
 if(![before,after].every(n=>Number.isFinite(n)&&n>=0&&n<=1440))return {error:'Enter minutes between 0 and 1,440 for both times.'}
 if(after>before)return {error:'Checking would take longer than the task does now. There’s no time saving in this example.'}
 return {now:count*before,later:count*after,saved:count*(before-after)}
}
function duration(value){
 if(value>0&&value<1)return 'Under a minute'
 const minutes=Math.round(value),h=Math.floor(minutes/60),m=minutes%60
 if(!h)return m+(m===1?' minute':' minutes')
 const hour=h.toLocaleString('en-US')
 return m?hour+' hr '+m+' min':hour+(h===1?' hour':' hours')
}
function calculator(root){
 const inputs=[...root.querySelectorAll('input')]
 const get=id=>root.querySelector('#op-'+id)
 function calculate(){
  const [count,before,after]=inputs.map(i=>i.valueAsNumber)
  const result=timeSaved(count,before,after)
  root.querySelector('[data-hours]').hidden=!!result.error
  get('error').hidden=!result.error
  if(result.error){get('error').textContent=result.error;return}
  get('total').textContent=duration(result.saved)
  get('now').textContent=duration(result.now)
  get('later').textContent=duration(result.later)
  get('fill').style.width=(result.now?100*result.later/result.now:0)+'%'
  root.style.setProperty('--baseline',result.now?'100%':'0%')
  const per=Number((before-after).toFixed(4))
  get('math').textContent=count.toLocaleString('en-US')+(count===1?' task':' tasks')+' × '+per+(per===1?' minute':' minutes')+' saved per task'
 }
 inputs.forEach(i=>i.addEventListener('input',calculate))
 root.querySelector('[data-reset]').addEventListener('click',()=>{inputs.forEach(i=>{i.value=i.defaultValue});calculate()})
 calculate()
}
function setupFilm(dialog){
 if(!dialog?.showModal)return
 const link=document.querySelector('.op-ticket')
 const player=dialog.querySelector('video')
 link.addEventListener('click',event=>{
  if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
  event.preventDefault()
  if(!player.src)player.src=link.href
  dialog.showModal()
  player.play().catch(()=>{if(dialog.open)player.focus()})
 })
 dialog.querySelector('button').addEventListener('click',()=>dialog.close())
 dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()})
 dialog.addEventListener('close',()=>player.pause())
}
if(typeof document!=='undefined'){
 setupFilm(document.getElementById('op-film'))
 const check=document.querySelector('[data-op-check]')
 if(check)check.addEventListener('click',()=>{
  const expanded=check.getAttribute('aria-expanded')==='true'
  check.setAttribute('aria-expanded',String(!expanded))
  document.getElementById('op-reviewed').hidden=expanded
  check.querySelector('span').textContent=expanded?'Check the draft':'Try again'
 })
 document.querySelectorAll('[data-op-select]').forEach(selectExample)
 document.querySelectorAll('[data-op-time]').forEach(calculator)
}
