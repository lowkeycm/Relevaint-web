import assert from 'node:assert/strict'
import test from 'node:test'
import {calculate,readValue} from '../public/sales-follow-up.mjs'

test('Monthly and annual additional revenue are based on extra sales, with rates from the same pool',()=>{
 const sample=calculate(40,25,2500,2)
 assert.deepEqual(sample,{current:10,possible:12,rate:30,capacity:30,extra:2,monthly:5000,annual:60000})
 assert.deepEqual(calculate(80,12.5,750,3),{current:10,possible:13,rate:16.25,capacity:70,extra:3,monthly:2250,annual:27000})
 assert.equal(calculate(30,0,19.99,4).annual,959.52)
 assert.equal(calculate(40,75,350,0).monthly,0)
})
test('No extra wins from nonexistent inquiries or a full close rate',()=>{
 for (const [n,p] of [[0,0],[0,33.33],[12,100],[3,90]]) {
   const result=calculate(n,p,1000,8)
   assert.equal(result.capacity,0)
   assert.equal(result.monthly,0)
   assert.ok(Number.isFinite(result.rate))
 }
 assert.equal(calculate(10,80,2500,8).monthly,5000)
 assert.equal(calculate(100,99,999,4).rate,100)
 for (const n of [1,27,100,305,99999]) for (const rate of [0,20,27.5,92.12,100]) {
   const m=calculate(n,rate,555,100)
   assert.ok(m.possible<=n&&m.rate<=100&&m.current<=m.possible)
 }
})
test('Calculator accepts formatted dollar amounts and percentages and rejects invalid entries',()=>{
 assert.equal(readValue('value','$1,200.50'),1200.5)
 assert.equal(readValue('inquiries','1,000'),1000)
 assert.equal(readValue('rate','25%'),25)
 for(const [key,input] of [['inquiries','2.3'],['inquiries','-1'],['value',''],['value','12,34'],['value','$5.004'],['rate','1e2'],['rate','100.01'],['rate','NaN'],['extra','1.5']]) assert.equal(readValue(key,input),null)
})
