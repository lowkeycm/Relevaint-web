import {StudioLink} from '@/app/studio-link'
import {preview,active,db} from '@/studio/inbox.mjs'
import {notFound} from 'next/navigation'
export const dynamic='force-dynamic'
export const metadata={title:'Review | RelevAInt',robots:{index:false,follow:false}}
export default async function Review({searchParams}){
 if(!preview)notFound()
 if((await searchParams).view==='mobile')return <main style={{maxWidth:420,margin:'0 auto',padding:12}}>
  <div style={{display:'flex',justifyContent:'space-between',padding:'8px 0 16px'}}><StudioLink href="/review">← Review</StudioLink><span className="teal">Phone layout</span><StudioLink href="/">Full screen ↗</StudioLink></div>
  <iframe title="Phone layout" src="/" style={{border:'1px solid #385056',width:'100%',height:'calc(100dvh - 85px)',borderRadius:22,background:'#071516'}}/></main>
 const data=active?await db({op:'summary'}).catch(()=>null):null
 const launch=process.env.STUDIO_LAUNCH_CHECK?await fetch('https://ohqsziwcvvzxryfgzkvx.supabase.co/functions/v1/relevaint-studio',{method:'POST',headers:{'Content-Type':'application/json','x-review-key':process.env.STUDIO_LAUNCH_CHECK},body:'{"op":"health"}',cache:'no-store',signal:AbortSignal.timeout(8500)}).then(r=>r.ok?r.json():null).catch(()=>null):null
 return <main className="policy wrap"><StudioLink href="/">← RelevAInt</StudioLink><h1 style={{marginTop:36}}>Staging <em>review.</em></h1>
 <p style={{marginTop:20}}>{data?'Test inbox connected. All outgoing messages and tasks stay in this preview.':active?'Test inbox connection unavailable. No live deliveries are enabled.':'The preview has no test inbox configuration. No live deliveries are enabled.'}</p>
 <p style={{marginTop:18}}>{launch?.ok&&launch.channel==='release'?'Launch inbox reachable. This check cannot read or write inquiries.':'Launch inbox verification pending.'}</p>
 <div className="actions"><StudioLink href="/experience/projects?film=six-words" className="btn">Try the estimate</StudioLink><StudioLink className="line" href="/contact?project=total&service=sales">Test an inquiry</StudioLink><StudioLink href="/review?view=mobile" className="line">Phone layout</StudioLink></div>
 <h2>Last 30 days</h2><p>Activity counts from the review build include site checks. A calendar click and a confirmed booking are counted separately.</p>
 <div style={{overflowX:'auto',marginTop:28}}><table style={{width:'100%',whiteSpace:'nowrap',textAlign:'left',borderSpacing:'16px 10px'}}><thead><tr><th>Action</th><th>Page</th><th>Source</th><th>Count</th></tr></thead>
 <tbody>{data?.counts.map((row,n)=><tr key={n}><td>{row.event.replaceAll('_',' ')}</td><td>{row.page}</td><td>{[row.source,row.ref].filter(Boolean).join(' / ')}</td><td>{row.total}</td></tr>)}</tbody></table></div>
 <p>No contact details are displayed here. The full receipt is available after submitting a test inquiry.</p></main>
}
