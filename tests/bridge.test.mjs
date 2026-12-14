import test from 'node:test'
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import fs from 'node:fs'
import {createHmac} from 'node:crypto'
import {signed} from '../studio/delivery.mjs'
const owner='owner@example.com',now=Date.now(),since=now-900000
const sandbox={CalendarApp:{GuestStatus:{NO:'No'}},Utilities:{Charset:{UTF_8:'utf8'},computeHmacSha256Signature:(value,key)=>Array.from(new Int8Array(createHmac('sha256',key).update(value).digest()))}}
runInNewContext(fs.readFileSync('studio/backend/Workspace.gs','utf8'),sandbox)
test('Only actual replies qualify for follow-up suppression',()=>{
 const m={isDraft:()=>false,getDate:()=>new Date(now),getHeader:h=>h==='In-Reply-To'?'parent':'',getSubject:()=>'Re: I received your note about Alex',getFrom:()=>'Alex <A@EXAMPLE.COM>'}
 assert.equal(sandbox.studioReply(m,owner,since).email,'a@example.com')
 for(const override of [{getHeader:()=>''},{getHeader:()=> 'auto-replied'},{getSubject:()=>'Newsletter'},{getFrom:()=>owner},{getDate:()=>new Date(0)},{isDraft:()=>true}])assert.equal(sandbox.studioReply({...m,...override},owner,since),null)
})
test('Unrelated or declined calendar appointments do not count',()=>{
 const guest=(email,status)=>({getEmail:()=>email,getGuestStatus:()=>status})
 const event={isOwnedByMe:()=>true,getTitle:()=>'AI Consultation with Alex',getDateCreated:()=>new Date(now),getGuestList:()=>[guest(owner),guest('declined@example.com','No'),guest('alex@example.com','Yes')]}
 const list=sandbox.studioBookings(event,owner,since)
 assert.equal(list.length,1)
 assert.equal(list[0].email,'alex@example.com')
 for(const override of [{isOwnedByMe:()=>false},{getTitle:()=>'Meeting'},{getDateCreated:()=>new Date(0)}])assert.equal(sandbox.studioBookings({...event,...override},owner,since).length,0)
})
test('Workspace signs exactly what the server verifies, with no mailbox text',()=>{
 const secret='offline-test'
 sandbox.UrlFetchApp={fetch:(url,opts)=>{
  assert.equal(url,'https://www.relevaint.io/api/studio/signals')
  assert.ok(signed(opts.payload,opts.headers['x-studio-time'],opts.headers['x-studio-signature'],secret))
  assert.deepEqual(Object.keys(JSON.parse(opts.payload)).sort(),['email','happenedAt','op'])
  return {getResponseCode:()=>204}
 }}
 sandbox.studioRequest({op:'booked',email:'alex@example.com',happenedAt:new Date(now).toISOString()},secret)
})
