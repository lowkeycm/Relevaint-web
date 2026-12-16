// Count whole additional sales only. Basis points and cents keep boundaries exact.
export function calculate(inquiries,percent,value,desired){
  const points=Math.round(percent*100)
  const current=inquiries*points/10000
  const capacity=Math.floor(inquiries*(10000-points)/10000)
  const extra=Math.min(desired,capacity)
  const cents=Math.round(value*100)*extra
  return {current,possible:current+extra,rate:inquiries?percent+extra*100/inquiries:0,
    capacity,extra,monthly:cents/100,annual:cents*12/100}
}

export function readValue(key,text){
  let raw=text.trim()
  if(key==='value')raw=raw.replace(/^\$\s*/,'')
  if(key==='rate')raw=raw.replace(/\s*%$/,'')
  const decimal=key==='value'||key==='rate'
  if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{0,2})?$/.test(raw)||(!decimal&&raw.includes('.')))return null
  const n=Number(raw.replaceAll(',',''))
  const max=key==='value'?9999999.99:key==='rate'?100:999999
  return n<=max?n:null
}

function calculator(root){
  const get=name=>root.querySelector('#sf-'+name)
  const inputs=[...root.querySelectorAll('[data-sf-input]')]
  const buttons=[...root.querySelectorAll('[data-sf-step]')]
  const number=new Intl.NumberFormat('en-US',{maximumFractionDigits:2})
  const dollars=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:Number.isInteger(n)?0:2})
  const sales=n=>number.format(n)+(n===1?' sale':' sales')
  const set=(key,text)=>{ get(key).textContent=text }
  // Keep the scenario while the owner retypes a rate or inquiry count one digit at a time.
  let desired=Number(get('extra').defaultValue)
  function update(){
    const data={}
    for(const input of inputs){
      const key=input.dataset.sfInput
      data[key]=readValue(key,input.value)
      get(key+'-error').hidden=data[key]!==null
      input.setAttribute('aria-invalid',String(data[key]===null))
    }
    const invalid=Object.values(data).includes(null)
    get('incomplete').hidden=!invalid
    get('estimate').hidden=invalid
    set('limit','')
    if(invalid){
      buttons.forEach(button=>{button.disabled=true})
      return
    }
    const {inquiries,rate,value}=data
    const result=calculate(inquiries,rate,value,desired)
    if(data.extra!==result.extra)get('extra').value=result.extra
    if(!inquiries)set('limit','Enter your monthly inquiries to try a scenario.')
    else if(!result.capacity)set('limit','There’s no room for another full sale at this close rate.')
    else if(desired>=result.capacity)set('limit',`At this rate, you can add up to ${sales(result.capacity)} from the same inquiries.`)
    buttons[0].disabled=result.extra===0
    buttons[1].disabled=result.extra===result.capacity
    const comparison=(n,p)=>sales(n)+' · '+number.format(p)+'%'
    set('now',comparison(result.current,inquiries?rate:0))
    set('then',comparison(result.possible,result.rate))
    get('base').style.width=(inquiries?rate:0)+'%'
    get('potential').style.width=result.rate+'%'
    set('formula',sales(result.extra)+' × '+dollars(value))
    set('month',dollars(result.monthly))
    get('month').style.setProperty('--digits',Math.max(8,get('month').textContent.length))
    set('year',dollars(result.annual))
  }
  for(const input of inputs){
    input.addEventListener('input',()=>{
      // The field already displays its unit, including when a formatted amount is pasted.
      const key=input.dataset.sfInput
      if(key==='extra')desired=readValue(key,input.value)??0
      if(key==='value' && input.value.includes('$'))input.value=input.value.replace(/^\s*\$\s*/,'')
      if(key==='rate' && input.value.includes('%'))input.value=input.value.replace(/\s*%\s*$/,'')
      update()
    })
    input.addEventListener('blur',()=>{
      const n=readValue(input.dataset.sfInput,input.value)
      if(n!==null)input.value=number.format(n)
    })
  }
  for(const button of buttons)button.addEventListener('click',()=>{
    desired=readValue('extra',get('extra').value)+Number(button.dataset.sfStep)
    get('extra').value=desired
    update()
  })
  get('reset').addEventListener('click',()=>{
    inputs.forEach(input=>{input.value=input.defaultValue})
    desired=Number(get('extra').defaultValue)
    update()
  })
  update()
  root.hidden=false
}

function customerJourney(root){
  const choices=[...root.querySelectorAll('[data-sf-choice]')]
  const stages=[...root.querySelectorAll('[data-sf-stage]')]
  const panels=root.querySelectorAll('.sf-case')
  const next=root.querySelector('[data-sf-next]')
  const prev=root.querySelector('[data-sf-prev]')
  let customer=0,step=0
  function show(person,index){
    customer=person
    step=index
    choices.forEach((choice,i)=>choice.setAttribute('aria-pressed',String(i===customer)))
    stages.forEach((button,i)=>{
      if(i===step)button.setAttribute('aria-current','step')
      else button.removeAttribute('aria-current')
      button.classList.toggle('complete',i<step)
    })
    panels.forEach(panel=>{panel.hidden=panel.id!=='sf-story-'+customer+'-'+step})
    prev.disabled=step===0
    next.querySelector('span').textContent=step===stages.length-1?'Replay':'Next step'
    root.querySelector('[data-sf-count]').textContent=(step+1)+' of '+stages.length
  }
  choices.forEach((choice,i)=>choice.addEventListener('click',()=>show(i,0)))
  stages.forEach((button,i)=>button.addEventListener('click',()=>show(customer,i)))
  prev.addEventListener('click',()=>show(customer,Math.max(0,step-1)))
  next.addEventListener('click',()=>show(customer,(step+1)%stages.length))
}

function init(root){
  const dialog=root.querySelector('.sf-film')
  const player=dialog.querySelector('video')
  if(dialog.showModal){
    for(const trigger of root.querySelectorAll('[data-sf-play]')){
      trigger.addEventListener('click',event=>{
        if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
        event.preventDefault()
        trigger.focus({preventScroll:true})
        dialog.showModal()
        player.play().catch(()=>player.focus())
      })
    }
    dialog.querySelector('button').addEventListener('click',()=>dialog.close())
    dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()})
    dialog.addEventListener('close',()=>player.pause())
  }
  customerJourney(root)
  calculator(root.querySelector('.sf-model'))
}
if(typeof document!=='undefined'){
  const root=document.querySelector('.sf-page')
  if(root)init(root)
}
