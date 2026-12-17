import test from 'node:test'
import assert from 'node:assert/strict'
import pages from '../studio/pages.mjs'
import {timeSaved} from '../public/operations.mjs'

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
