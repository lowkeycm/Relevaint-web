import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync, readFileSync} from 'node:fs'
import pages from '../studio/pages.mjs'
const page = pages['services/creative'].html
const body = page.split('<main id="main">')[1].split('</main>')[0]

test('The video guide offers direct examples, plus a separate pricing and contact route',()=>{
 const films = new Set([...body.matchAll(/data-vp-film="([\w-]+)"/g)].map(m=>m[1]))
 for(const id of ['story','animated','cinema','follow','cast']) assert.ok(films.has(id),id)
 for(const to of ['pricing#video','pricing#monthly','pricing#series','services/animated-promo-explainer',
   'services/cinematic-commercials','services/monthly-content','contact?service=creative']){
   assert.ok(body.includes('href="/'+to+'"'),to)
 }
 assert.ok(body.includes('id="six-words"'))
 assert.equal((body.match(/class="vp-cut"/g)||[]).length,2)
 assert.doesNotMatch(body,/\$\d|<video[^>]*autoplay/i)
})

test('The player opens local films with valid posters and caption tracks',()=>{
 for(const [,path] of body.matchAll(/(?:href|data-vp-loop|data-vp-cc|data-vp-poster)="(\/media\/[^"]+)"/g)){
   assert.ok(existsSync('public'+path),path)
   if(path.endsWith('.vtt'))assert.match(readFileSync('public'+path,'utf8'),/^WEBVTT[\s\S]*-->/)
 }
 for(const path of ['production','coach','comfort'])assert.ok(body.includes('data-vp-cc="/media/video/'+path+'.vtt"'))
 assert.ok(body.includes('data-vp-cc="/media/six-words.vtt"'))
 assert.deepEqual(Object.keys(pages).filter(key=>pages[key].html.includes('/video-production.js')),['services/creative'])
})
