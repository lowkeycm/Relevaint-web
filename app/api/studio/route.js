import {z} from 'zod'
import {after} from 'next/server'
import {enabledKinds,drain} from '@/studio/delivery.mjs'
export const maxDuration=60
import {preview,active,key,same,db,plan,tags} from '@/studio/inbox.mjs'
import pages from '@/studio/content.json'
const id=z.string().uuid()
const field=(min,max)=>z.string().trim().min(min).max(max).regex(/^[^\r\n\u0000-\u001f]+$/)
const src={ref:z.enum(['','r7kf32','m4qp91']),source:z.enum(['email','search','direct','portfolio','website','social','paid','referral'])}
const shape=z.discriminatedUnion('op',[
 z.object({op:z.literal('create'),id,brief:z.object({...src,
  name:field(2,80),company:field(2,100),email:z.string().trim().email().max(160).toLowerCase(),
  message:z.string().trim().min(10).max(900).refine(t=>!t.includes('\0')),website:z.literal(''),
  service:z.enum(tags),project:z.enum(['','song','total','rtv','heritage','os']),experience:z.enum(['','appointments','projects','ecommerce']),context:z.string().max(450).regex(/^[^\r\n\x00]*$/)
 }).strict()}),
 z.object({op:z.literal('event'),...src,page:z.string().refine(p=>p==='home'||Object.hasOwn(pages,p)),event:z.enum(['demo_open','ad_complete','demo_request','demo_complete','project_view','inquiry_started','booking_clicked','film_play','film_complete'])}),
 ...['replied','booked','advance'].map(op=>z.object({op:z.literal(op),id,token:z.string().length(64)}))
])
const send=(obj,status=200)=>Response.json(obj,{status,headers:{'Cache-Control':'no-store'}})
const fail=(error,status)=>send({error},status)
export async function POST(req){
 const origin=req.headers.get('origin')
 if(!origin||origin!==new URL(req.url).origin)return fail('Use the project form on this website.',403)
 if(!req.headers.get('content-type')?.includes('application/json'))return fail('Unsupported form.',415)
 if(Number(req.headers.get('content-length')||0)>15000)return fail('Please shorten your note.',413)
 let input
 try{
  const raw=await req.text()
  if(raw.length>15000)return fail('Please shorten your note.',413)
  input=shape.parse(JSON.parse(raw))
 }catch{return fail('Check your email, name and business. Include at least ten characters in your message.',400)}
 try{
  if(!active)throw Error('Configuration')
  if(input.op==='event'){await db(input);return send({ok:true})}
  const token=key('receipt:'+input.id)
  if(input.op!=='create'){
   if(!preview||!same(input.token,token))return fail('Invalid receipt.',403)
   const result=await db({id:input.id,op:input.op})
   return result.error?fail('Receipt unavailable.',404):send(result)
  }
  const b=input.brief
  const ip=(req.headers.get('x-vercel-forwarded-for')||req.headers.get('x-forwarded-for')||'local').split(',')[0].trim()
  const result=await db({...input,contactKey:key('contact:'+b.email),clientKey:key('client:'+ip),jobs:plan(b,input.id)})
  if(result.error==='limited')return fail('Several requests came in recently. Please wait 15 minutes or book a call.',429)
  if(result.error==='conflict')return fail('Please start a new inquiry.',409)
  if(!result||result.error||!(result.ok||result.jobs?.length===4))throw Error('Storage')
  if(enabledKinds().length)after(async()=>{
   try{await drain()}catch{console.error('Studio delivery deferred to next scheduled run')}
  })
  return send(preview?{...result,test:true,token,saved:true}:{saved:true},201)
 }catch{return fail('We couldn’t confirm receipt. Your details are still here. Please retry or email clay@relevaint.io.',503)}
}
