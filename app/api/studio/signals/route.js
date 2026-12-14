import {z} from 'zod'
import {preview,active,key,db} from '@/studio/inbox.mjs'
import {signed,eventTimeValid} from '@/studio/delivery.mjs'
const signal=z.object({op:z.enum(['replied','booked']),email:z.string().trim().toLowerCase().email().max(160),happenedAt:z.string().datetime().refine(t=>eventTimeValid(t))}).strict()
export async function POST(req){
 const secret=process.env.STUDIO_EVENT_SECRET
 if(preview||!active||!secret)return new Response(null,{status:404})
 if(+(req.headers.get('content-length')||0)>1024)return new Response(null,{status:413})
 const raw=await req.text()
 if(!signed(raw,req.headers.get('x-studio-time'),req.headers.get('x-studio-signature'),secret))return new Response(null,{status:403})
 let event
 try{event=signal.parse(JSON.parse(raw))}catch{return new Response(null,{status:422})}
 try{
  const {op,email,happenedAt}=event
  const result=await db({op,contactKey:key('contact:'+email),happenedAt})
  return new Response(null,{status:result?.ok?204:503})
 }catch{return new Response(null,{status:503})}
}
