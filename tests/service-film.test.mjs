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

test('Founder and service pages share the on-demand player',()=>{
  const active=Object.keys(pages).filter(key=>pages[key].html.includes('data-service-film'))
  assert.deepEqual(active.sort(),['','about','services/automation','services/websites'])
  for(const key of active){
    const {html}=pages[key]
    const id=html.match(/aria-controls="([^"]+)" data-service-film/)[1]
    assert.ok(html.includes('<dialog id="'+id+'" class="service-film vp-dialog"'))
    assert.ok(html.includes('src="/studio.js"'))
    assert.equal((html.match(/data-service-film/g)||[]).length,1)
  }
})

test('About pairs the biography with the captioned 47-second founder film',()=>{
  const {html}=pages.about
  const intro=html.match(/<section class="bio [\s\S]*?<\/section>/)[0]
  assert.match(intro,/class="portrait founder-film" href="\/media\/half-my-job.mp4"/)
  assert.match(intro,/Watch video: Meet Clay Mallory, founder of RelevAInt, 47 seconds/)
  assert.match(intro,/Watch video <span>0:47<\/span>/)
  assert.match(intro,/16 years in sales and operations/)
  assert.match(intro,/href="\/contact".*Talk to Clay/)
  assert.match(intro,/data-book/)
  const video=html.match(/<video\b[^>]*>/)[0]
  assert.match(video,/playsinline controls preload="none" poster="\/media\/half-my-job.webp"/)
  assert.doesNotMatch(video,/\b(?:src|autoplay|muted)\b/)
  assert.match(html,/kind="captions" src="\/media\/half-my-job.vtt" srclang="en"/)
  const captions=readFileSync('public/media/half-my-job.vtt','utf8')
  assert.match(captions,/^WEBVTT/)
  assert.match(captions,/I’ve only done half my job\./)
  assert.equal((captions.match(/-->/g)||[]).length,20)
})

test('Every closing on both launch and service pages uses the blended glass mark',()=>{
  const withClosing=[]
  for (const [route,{html}] of Object.entries(pages)) {
    const closing=html.match(/<section class="closing\b[\s\S]*?<\/section>/g) || []
    if(closing.length) withClosing.push(route)
    assert.equal((html.match(/class="signature"/g)||[]).length,closing.length,route)
    for (const block of closing) {
      assert.match(block,/class="closing glassScene" data-sc-act="flow"/,route)
      assert.match(block,/<span class="glassMark" aria-hidden="true"><img class="signature" src="\/media\/mark.webp"/,route)
      assert.match(block,/<h2>/,route)
      assert.match(block,/class="actions"/,route)
    }
  }
  assert.ok(withClosing.includes('') && withClosing.includes('about') && withClosing.includes('services/websites'))
})

test('Homepage offers the captioned overview, booking and the original short film',()=>{
  const {html}=pages['']
  assert.ok(html.includes('class="movieLink" href="/media/overview.mp4"'))
  const hero=html.split('</section>')[0]
  assert.match(hero,/<div class="actions"><a class="movieLink"/)
  assert.ok(hero.includes('Watch how RelevAInt helps</span><small>4:00</small>'))
  assert.match(hero,/overview-links.*Explore services.*See our work/)
  const player=html.split('<dialog id="overview-film"')[1].split('</dialog>')[0]
  assert.ok(player.includes('preload="none" poster="/media/overview.webp"'))
  assert.ok(player.includes('kind="captions" src="/media/overview.vtt"'))
  assert.ok(player.includes('data-book>Book a free 30-minute call'))
  assert.ok(html.includes('/media/six-words.mp4'))
  assert.ok(html.includes('href="/experience"'))
})
