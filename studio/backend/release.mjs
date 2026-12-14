// Prepare private deployment artifacts. Does not run SQL or enable delivery.
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
const dir=fileURLToPath(new URL('.',import.meta.url))
if(!process.env.STUDIO_INGRESS_KEY||process.env.STUDIO_INGRESS_KEY.length<48)throw Error('Use a separate random live key')
if(!process.env.STUDIO_CHECK_KEY || process.env.STUDIO_CHECK_KEY.length<48||process.env.STUDIO_CHECK_KEY===process.env.STUDIO_INGRESS_KEY)throw Error('Use an independent check key')
const check=createHash('sha256').update(process.env.STUDIO_CHECK_KEY).digest('hex')
const digest=createHash('sha256').update(process.env.STUDIO_INGRESS_KEY).digest('hex')
const insert=`insert into public.relevaint_inquiries(id,name,email,company,service,message)
    values(uid,v->>'name',v->>'email',v->>'company',case
      when v->>'service' in ('web','shop','care') then 'Websites & landing pages'
      when v->>'service' in ('creative','attract') then 'Video & ad creative'
      when v->>'service' in ('sales','close') then 'Funnels & follow-up'
      when v->>'service' in ('custom','operations','simplify') then 'Sales tools & integrations'
      when v->>'service' in ('system','partner') then 'Connected system' else 'Not sure yet' end,
      concat_ws(chr(10), v->>'message', 'Topic · '||(v->>'service'), nullif(v->>'context',''), 'Source · '||(v->>'source'), nullif(v->>'ref',''), nullif(v->>'project',''), nullif(v->>'experience','')));`
const rename=s=>s.replaceAll('relevaint_stage','relevaint_studio')
const sql=rename(fs.readFileSync(dir+'preview.sql','utf8')).replace(/^--.*/,'-- Release migration. Only for the approved production change.').replace('hold boolean:=true','hold boolean:=false').replace('-- LIVE_INSERT',insert)
const js=rename(fs.readFileSync(dir+'gateway.js','utf8')).replace('__SHA256__',digest).replace('__CHECK_SHA256__',check)
fs.mkdirSync('release',{recursive:true})
fs.writeFileSync('release/production.sql',sql)
fs.writeFileSync('release/index.js',js)
