import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
import pages from '../studio/pages.mjs'

test('The website explainer keeps package and pricing links in the hero',()=>{
  const page=pages['services/websites'].html
  const hero=page.split('</section>')[0]
  assert.match(hero,/href="#options"/)
  assert.match(hero,/href="\/pricing#websites"/)
  assert.match(hero,/href="\/media\/websites\.mp4"[^>]*aria-controls="website-film"/)
  assert.match(hero,/Watch video <span>1:20<\/span>/)
  assert.match(page,/<dialog id="website-film"[^>]*vp-dialog/)
  const video=page.match(/<video\b[^>]*>/)[0]
  assert.match(video,/playsinline controls preload="none" poster="\/media\/websites\.webp"/)
  assert.doesNotMatch(video,/\b(?:autoplay|src|muted)\b/)
  assert.match(page,/<track kind="captions" src="\/media\/websites\.vtt" srclang="en"/)
  const cues=readFileSync('public/media/websites.vtt','utf8')
  assert.match(cues,/^WEBVTT/)
  assert.equal((cues.match(/-->/g)||[]).length,35)
})

test('Only the website and automation pages have service film triggers',()=>{
  const active=Object.keys(pages).filter(key=>pages[key].html.includes('data-service-film'))
  assert.deepEqual(active.sort(),['services/automation','services/websites'])
  for(const key of active){
    const {html}=pages[key]
    const id=html.match(/aria-controls="([^"]+)" data-service-film/)[1]
    assert.ok(html.includes('<dialog id="'+id+'" class="service-film vp-dialog"'))
    assert.ok(html.includes('src="/studio.js"'))
    assert.equal((html.match(/data-service-film/g)||[]).length,1)
  }
})
