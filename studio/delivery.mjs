import {createHmac} from 'node:crypto'
import {active,preview,same,db} from './inbox.mjs'

export function deliveryKinds(config,production){
 if(!production||config.STUDIO_SEND!=='enabled')return []
 const kinds=[]
 if(config.STUDIO_RESEND_KEY&&config.STUDIO_FROM&&config.STUDIO_OWNER){
  kinds.push('owner','confirmation')
  if(config.STUDIO_SIGNALS_READY==='1'&&config.STUDIO_EVENT_SECRET)kinds.push('reminder')
 }
 if(config.STUDIO_CLICKUP_TOKEN&&/^\d+$/.test(config.STUDIO_ASSIGNEE)&&/^\d+$/.test(config.STUDIO_LIST_ID))kinds.push('task')
 return kinds
}
export function signed(raw,time,signature,secret,now=Date.now()){
 if(!secret||!/^\d{10}$/.test(time)||Math.abs(now/1000-Number(time))>300||Buffer.byteLength(raw)>1024)return false
 return same(signature,createHmac('sha256',secret).update(time+'.'+raw).digest('hex'))
}
export function eventTimeValid(stamp,now=Date.now()){
 if(typeof stamp!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,3})?Z$/.test(stamp))return false
 const ms=Date.parse(stamp)
 return ms<=now&&ms>=now-30*86400000
}
const env=process.env
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
async function send(job){
 const c=job.content
 if(job.kind==='task'){
  const r=await fetch('https://api.clickup.com/api/v2/list/'+env.STUDIO_LIST_ID+'/task',{method:'POST',signal:AbortSignal.timeout(9300),headers:{Authorization:env.STUDIO_CLICKUP_TOKEN,'Content-Type':'application/json'},body:JSON.stringify({name:c.subject,description:c.text,assignees:[Number(env.STUDIO_ASSIGNEE)],due_date:Date.parse(job.due)+86400000,due_date_time:true,notify_all:false})})
  if(!r.ok)throw Error('Task')
  return (await r.json()).id
 }
 const html='<div style="background:#071516;color:#ecfffd;padding:36px 24px;font:16px/1.6 Arial,sans-serif"><div style="max-width:540px;margin:auto"><strong style="color:#65e4d7;font-size:22px">RelevAInt</strong><h2>'+escape(c.subject)+'</h2><p>'+escape(c.text).replaceAll('\n','<br>')+'</p></div></div>'
 const r=await fetch('https://api.resend.com/emails',{method:'POST',signal:AbortSignal.timeout(9300),headers:{Authorization:'Bearer '+env.STUDIO_RESEND_KEY,'Content-Type':'application/json','Idempotency-Key':'studio/'+job.id},body:JSON.stringify({from:env.STUDIO_FROM,to:[c.to],reply_to:c.reply,subject:c.subject,text:c.text,html})})
 if(!r.ok)throw Error('Delivery')
 return (await r.json()).id
}

export const enabledKinds=()=>deliveryKinds(env,active&&!preview)
export async function drain(kinds=enabledKinds(),store=db,deliver=send){
 if(!kinds.length)return {sent:0,failed:0}
 const {jobs}=await store({op:'claim',kinds})
 const outcomes=await Promise.allSettled(jobs.map(async job=>{
  if(!kinds.includes(job.kind)||!(await store({op:'check',id:job.id})).send)return 'cancelled'
  let provider=null
  try{provider=await deliver(job)||null}catch{ /* Provider errors may contain personal details. */ }
  if(!provider)console.error('Delivery needs review',job.id)
  await store({op:'settle',id:job.id,provider})
  return provider?'sent':'failed'
 }))
 return {sent:outcomes.filter(r=>r.value==='sent').length,failed:outcomes.filter(r=>r.status==='rejected'||r.value==='failed').length}
}
