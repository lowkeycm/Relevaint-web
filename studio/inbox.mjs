import {createHmac,timingSafeEqual} from 'node:crypto'
export const preview=process.env.VERCEL_ENV==='preview'
const prod=process.env.VERCEL_ENV==='production'&&process.env.RELEVAINT_REVIEW!=='1'
const secret=preview?process.env.STUDIO_REVIEW_KEY:prod?process.env.STUDIO_INGRESS_KEY:null
export const active=Boolean(secret)
export const key=value=>createHmac('sha256',secret).update(value).digest('hex')
export const same=(a,b)=>!!a&&!!b&&Buffer.byteLength(a)===Buffer.byteLength(b)&&timingSafeEqual(Buffer.from(a),Buffer.from(b))
export const tags=['web','creative','shop','sales','operations','custom','care','system','partner','attract','close','simplify','other']
const titles=['Website','Creative and video','Online store','Sales Process & Lead Management','AI and automation','Custom software','Website care','Connected project','Ongoing partnership','Attract more customers','Close more sales','Simplify operations','Project conversation']
export function plan(b,id){
 const topic=titles[tags.indexOf(b.service)]
 const details=[b.name+' · '+b.company,b.email,topic,b.context,b.message,'Source · '+[b.source,b.ref].filter(Boolean).join(' / ')].filter(Boolean).join('\n\n')
 const first=b.name.split(/\s+/)[0]
 const recipient=process.env.STUDIO_OWNER||'clay@relevaint.io'
 return [
  {kind:'owner',to:recipient,subject:'New inquiry · '+b.company+' · '+topic,text:details,reply:b.email},
  {kind:'confirmation',to:b.email,reply:recipient,subject:'I received your note about '+b.company,text:'Hi '+first+',\n\nThanks for telling me about '+b.company+'. I’ll review your note and follow up about '+topic.toLowerCase()+'.'+(b.context?'\n\nI’ve included the example you selected with your request.':'')+'\n\nIf you want to add anything, just reply here.\n\nClay Mallory\nRelevAInt'},
  {kind:'task',subject:'Follow up with '+b.company,text:details+'\n\nAssigned to Clay · Review the request and agree on the next step.\nReference '+id},
  {kind:'reminder',to:recipient,reply:b.email,subject:'Follow-up due · '+b.company,text:'No reply or booking has been recorded. Check the conversation before following up.\n\n'+details}
 ]
}
export async function db(payload){
 if(!active)throw Error('Unavailable')
 const url=preview?'https://ohqsziwcvvzxryfgzkvx.supabase.co/functions/v1/relevaint-review':process.env.STUDIO_INGRESS_URL
 const res=await fetch(url,{method:'POST',cache:'no-store',signal:AbortSignal.timeout(12000),headers:{'Content-Type':'application/json','x-review-key':secret},body:JSON.stringify(payload)})
 if(!res.ok)throw Error('Inbox unreachable')
 return res.json()
}
