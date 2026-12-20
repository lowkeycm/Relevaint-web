import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import test from 'node:test'
import pages from '../studio/pages.mjs'
import manifest from '../studio/media.json' with {type:'json'}

test('Only one image gets high priority per route and responsive sources resolve',()=>{
  for(const [route,{html}] of Object.entries(pages)){
    assert.ok((html.match(/fetchpriority="high"/g)||[]).length<=1,route)
    for(const [,src] of html.matchAll(/srcset="([^"]+)"/g)){
      for(const entry of src.split(', '))assert.ok(existsSync('public'+entry.split(' ')[0]),entry)
    }
  }
  const home=pages[''].html
  assert.match(home,/<img [^>]*storefront.webp[^>]*fetchpriority="high"[^>]*srcset=/)
  assert.match(home,/<img [^>]*house1.webp[^>]*loading="lazy"/)
})
test('Web copies retain originals, captions, smaller file size and fast-start metadata',()=>{
  for(const name of ['half-my-job','workflow-automation','websites']){
    const small=name+'-720.mp4'
    assert.ok(manifest[small].size<manifest[name+'.mp4'].size)
    assert.ok(existsSync('public/media/'+name+'.vtt'))
    const data=readFileSync('public/media/'+small)
    assert.ok(data.indexOf('moov')>0 && data.indexOf('moov')<data.indexOf('mdat'))
  }
})
