import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync, readFileSync} from 'node:fs'
import pages from '../studio/pages.mjs'
const page = pages['services/creative'].html
const body = page.split('<main id="main">')[1].split('</main>')[0]

test('The video guide offers direct examples, plus a separate pricing and contact route',()=>{
 const films = new Set([...body.matchAll(/data-vp-film="([\w-]+)"/g)].map(m=>m[1]))
 for(const id of ['story','animated','cinema','follow','cast']) assert.ok(films.has(id),id)
 for(const to of ['pricing#video','pricing#monthly','pricing#commercials','services/animated-promo-explainer',
   'services/cinematic-commercials','services/monthly-content','contact?service=creative']){
   assert.ok(body.includes('href="/'+to+'"'),to)
 }
 assert.ok(body.includes('id="six-words"'))
 assert.equal((body.match(/class="vp-cut"/g)||[]).length,2)
 assert.doesNotMatch(body,/\$\d|<video[^>]*autoplay/i)
})

test('The two ways to open each example match the stated customer goal',()=>{
 const goals=body.split('class="vp-goals paper"')[1].split('</section>')[0]
 assert.match(goals,/Build the Value/)
 assert.doesNotMatch(goals,/Explain the price|gym\.mp4|home gym/i)
 for (const file of ['vp-cookies.mp4','vp-coating.mp4','six-words.mp4']){
   assert.equal(goals.split('href="/media/'+file+'"').length-1,2)
 }
 assert.equal(goals.split('data-vp-cc="/media/video/cookies.vtt"').length-1,2)
 assert.equal(goals.split('data-vp-orientation="portrait"').length-1,4)
 assert.ok(goals.includes('src="/media/video/cookies.webp"'))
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
