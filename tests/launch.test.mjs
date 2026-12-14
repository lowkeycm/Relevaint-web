import test from 'node:test'
import assert from 'node:assert/strict'
import {createHmac} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

process.env.VERCEL_ENV='preview'
process.env.STUDIO_REVIEW_KEY='preview only test'
process.env.STUDIO_OWNER='owner@example.com'
const {tags,plan,key,same,active,preview}=await import('../studio/inbox.mjs')
const {signed,eventTimeValid,drain,enabledKinds,deliveryKinds}=await import('../studio/delivery.mjs')
const config={STUDIO_SEND:'enabled',STUDIO_OWNER:'owner@example.com',STUDIO_FROM:'company@example.com',STUDIO_RESEND_KEY:'test-mail',STUDIO_CLICKUP_TOKEN:'test-task',STUDIO_LIST_ID:'12',STUDIO_ASSIGNEE:'34',STUDIO_EVENT_SECRET:'test-event',STUDIO_SIGNALS_READY:'1'}
const expected=['owner','confirmation','reminder','task']
test('Review mode isolates the receipt, even with providers configured',async()=>{
 Object.assign(process.env,config)
 assert.ok(active&&preview)
 assert.deepEqual(enabledKinds(),[])
 assert.deepEqual(deliveryKinds(config,false),[])
 assert.ok(same(key('receipt:1'),key('receipt:1')))
 assert.ok(!same(key('receipt:2'),key('receipt:1')))
 assert.deepEqual(await drain([],()=>assert.fail('Unexpected network')), {sent:0,failed:0})
})
test('Every inquiry carries its selected project and preserves reply-to',()=>{
 assert.equal(tags.length,13)
 for(const service of tags){
  const [owner,receipt,task,reminder]=plan({name:'Pat D',company:'Example',email:'pat@example.com',service,context:'Warm lighting',message:'Please quote our project.',source:'social'},'project-id')
  assert.equal(owner.to,config.STUDIO_OWNER)
  assert.equal(receipt.to,owner.reply)
  assert.equal(receipt.reply,owner.to)
  assert.equal(reminder.to,owner.to)
  assert.ok(!receipt.text.includes('undefined'))
  assert.match(task.text,/Warm lighting[\s\S]+social[\s\S]+project-id/)
 }
})
test('One provider can run alone and reminders wait for verified signals',()=>{
 assert.deepEqual(deliveryKinds(config,true),expected)
 assert.deepEqual(deliveryKinds({...config,STUDIO_SEND:'off'},true),[])
 assert.deepEqual(deliveryKinds({...config,STUDIO_FROM:''},true),['task'])
 assert.deepEqual(deliveryKinds({...config,STUDIO_CLICKUP_TOKEN:'',STUDIO_SIGNALS_READY:''},true),['owner','confirmation'])
})
test('A cancelled reminder stays cancelled and a failed provider does not block the others',async()=>{
 const settled=[],sent=[]
 async function store(job){
  if(job.op==='claim')return {jobs:job.kinds.map(kind=>({kind,id:kind}))}
  if(job.op==='check')return {send:job.id!=='reminder'}
  if(job.op==='settle')settled.push(job)
 }
 const res=await drain(expected,store,async job=>{
  sent.push(job.kind)
  if(job.kind==='task')throw Error('simulated')
  return 'ok'
 })
 assert.deepEqual(res,{sent:2,failed:1})
 assert.ok(!sent.includes('reminder'))
 assert.equal(settled.length,3)
 assert.equal(settled.find(j=>j.id==='task').provider,null)
})
test('Trusted events require a fresh signature and the original event date',()=>{
 const now=Date.UTC(2026,11,13,15),time=String(now/1000)
 const raw=JSON.stringify({op:'booked',email:'customer@example.com',happenedAt:new Date(now-5000).toISOString()})
 const secret='sample only'
 const sig=createHmac('sha256',secret).update(time+'.'+raw).digest('hex')
 assert.ok(signed(raw,time,sig,secret,now))
 assert.equal(signed(raw+' ',time,sig,secret,now),false)
 assert.equal(signed(raw,time,sig,secret,now+301000),false)
 assert.equal(signed(raw,time,sig,'different',now),false)
 assert.ok(eventTimeValid(JSON.parse(raw).happenedAt,now))
 for(const bad of ['yesterday',null,new Date(now+5000).toISOString(),new Date(now-31*86400000).toISOString()])assert.equal(eventTimeValid(bad,now),false)
})
test('Preview and production use separate configuration',()=>{
 const config=readFileSync('studio/config.ts','utf8').replaceAll('export const','var')
 const probe=env=>runInNewContext(config+'\nlive',{process:{env}})
 assert.equal(probe({VERCEL_ENV:'production'}),true)
 assert.equal(probe({VERCEL_ENV:'production',RELEVAINT_REVIEW:'1'}),false)
 assert.equal(probe({VERCEL_ENV:'preview'}),false)
 assert.equal(probe({}),false)
})
