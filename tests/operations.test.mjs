import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import pages from '../studio/pages.mjs'
import {timeSaved} from '../public/operations.mjs'

test('The workflow film is an on-demand choice next to the original demo and calculator',()=>{
  const page=pages['services/automation'].html
  assert.match(page,/class="op-ticket" href="\/media\/workflow-automation\.mp4"[^>]*aria-controls="op-film"/)
  assert.match(page,/id="op-film"[^>]*vp-dialog/)
  const video=page.match(/<video\b[^>]*>/)[0]
  assert.match(video,/playsinline controls preload="none" poster="\/media\/workflow-automation\.webp"/)
  assert.doesNotMatch(video,/\b(?:autoplay|src|muted)\b/)
  assert.match(page,/<track kind="captions" src="\/media\/workflow-automation\.vtt" srclang="en"/)
  const captions=readFileSync('public/media/workflow-automation.vtt','utf8')
  assert.match(captions,/^WEBVTT/)
  assert.equal((captions.match(/-->/g)||[]).length,32)
  assert.match(page,/href="#overview"/)
  assert.match(page,/href="#time"/)
  assert.doesNotMatch(pages['services/consulting'].html,/id="op-film"|workflow-automation\.mp4/)
})

test('Time estimates retain review work and handle zero volume and fractional minutes',()=>{
  assert.deepEqual(timeSaved(40,8,2),{now:320,later:80,saved:240})
  assert.deepEqual(timeSaved(0,10,1),{now:0,later:0,saved:0})
  assert.equal(timeSaved(60,10,2.5).saved,450)
  assert.equal(timeSaved(5,12,12).saved,0)
  for(const args of [[1.5,1,1],[-1,1,0],[1,1,2],[1,Infinity,0],[1,NaN,0],[1,2,-1],[1,1441,0],[100001,6,3]]){
    assert.ok(timeSaved(...args).error,args.toString())
  }
})

test('Each automated order exception can be resolved and replayed',()=>{
  const markup=pages['services/automation'].html
  for(const key of ['1','2']){
    assert.ok(markup.includes('data-op-fix="'+key+'"'))
    assert.ok(markup.includes('data-op-state="'+key+'-done"'))
  }
  assert.ok(markup.includes('href="/work/relevaint-os#approval"'))
  assert.ok(markup.includes('service=operations&amp;offer=automation'))
})
test('Advice and training connect four needs to the corresponding inquiry and existing rates',()=>{
  const markup=pages['services/consulting'].html
  for(const id of ['hourly','review','workshop','partnership','consultation']){
    assert.ok(markup.includes('&amp;offer='+id+'"'),id)
  }
  assert.equal((markup.match(/data-op-pick=/g)||[]).length,4)
  assert.ok(markup.includes('href="/pricing#consulting"'))
  assert.ok(markup.includes('data-op-check'))
  assert.ok(markup.includes('href="/services/automation"'))
})
