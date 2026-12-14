import {active,preview,same} from '@/studio/inbox.mjs'
import {drain,enabledKinds} from '@/studio/delivery.mjs'
export const maxDuration=60
export async function GET(req){
 const secret=process.env.CRON_SECRET
 if(preview||!active||!secret||!same(req.headers.get('authorization'),'Bearer '+secret))return new Response(null,{status:404})
 const kinds=enabledKinds()
 if(!kinds.length)return new Response(null,{status:204})
 try{
  const result=await drain(kinds)
  return Response.json(result,{status:result.failed?503:200,headers:{'Cache-Control':'no-store'}})
 }catch{return new Response(null,{status:503})}
}
