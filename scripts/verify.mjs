import {readFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import data from '../studio/pages.mjs'
const pages=Object.keys(data)
const seen=new Set()
let links=0
for(const page of pages){
 const {title,description,html,pic}=data[page]
 assert(title&&description&&!seen.has(title),page+' metadata')
 seen.add(title)
 assert(existsSync('public'+pic),pic)
 assert.equal((html.match(/<h1[ >]/g)||[]).length,1,page)
 const ids=Array.from(html.matchAll(/\sid="([^"]+)"/g),m=>m[1])
 assert.equal(new Set(ids).size,ids.length,page+' duplicate ids')
 for(const [,url] of html.matchAll(/(?:src|poster)="(\/[^"]+)"/g))assert(existsSync('public'+url),url)
 for(const [,href] of html.matchAll(/href="([^"]+)"/g)){
  const u=new URL(href.replaceAll('&amp;','&'),'https://www.relevaint.io/'+page)
  if(u.origin!=='https://www.relevaint.io')continue
  const path=u.pathname.slice(1)
  if (path.startsWith('media/') && path.endsWith('.mp4')){
   assert(existsSync('public/'+path),page+' missing film '+path)
   continue
  }
  assert(pages.includes(path),page+' to '+path)
  if(u.hash)assert(data[path].html.includes('id="'+u.hash.slice(1)+'"'),u.hash)
  links++
 }
}
for(const path of ['services/animated-promo-explainer','services/cinematic-commercials','services/monthly-content','services/consulting','services/websites','services/creative','services/sales-process-lead-management','services/connected-system','services/custom-software','experience/appointments','experience/projects','experience/ecommerce','contact','privacy'])assert(pages.includes(path),path)
for(const file of ['main','story','contact','studio','scrollcraft','coupe','video-production'])execFileSync(process.execPath,['--check','public/'+file+'.js'])
execFileSync(process.execPath,['--check','public/sales-follow-up.mjs'])
execFileSync(process.execPath,['--check','public/operations.mjs'])
assert.equal((readFileSync('public/media/six-words.vtt','utf8').match(/-->/g)||[]).length,27)
console.log('Verified',pages.length,'pages and',links,'internal links, all media, captions, scripts and legacy service paths')
