import {test} from 'node:test'
import assert from 'node:assert/strict'
import {climate} from '../climate.js'

test('the automatic cycle clears again and manual transitions start from the current blend',()=>{
 const a=climate()
 const seen=new Set()
 for(let i=0;i<2700;i++){
  a.tick(.1,0,0)
  seen.add(a.name)
  assert.ok(a.mist>=0&&a.mist<=1)
 }
 assert.equal(seen.size,5)
 assert.equal(a.name,'Clear')
 assert.equal(a.mist,0)
 a.choose('Storm')
 a.tick(1.5,0,0)
 assert.equal(a.storm,.5)
 a.choose('Snow')
 a.tick(0,0,0)
 assert.equal(a.storm,.5)
 a.tick(3,0,0)
 assert.equal(a.snow,1)
 a.choose('Auto')
 a.tick(10,0,0)
 assert.equal(a.snow,0)
})

test('the northern islands are colder and exposed water has stronger currents across frame rates',()=>{
 function sample(hz,z){
  const a=climate()
  a.choose('Snow')
  for(let i=0;i<6*hz;i++)a.tick(1/hz,0,z)
  return a
 }
 const bay=sample(60,0),north=sample(60,-90),slow=sample(30,-90)
 assert.ok(north.cold>bay.cold&&north.wind>bay.wind)
 assert.ok(Math.abs(slow.cold-north.cold)<.001)
})

test('switching to Auto during the same rain front keeps the current intensity',()=>{
 const a=climate()
 for(let i=0;i<430;i++)a.tick(.1,0,0)
 a.choose('Rain')
 const before=a.tick(2,0,0).rain
 a.choose('Auto')
 assert.equal(a.tick(0,0,0).rain,before)
 assert.ok(a.tick(.1,0,0).rain>=before)
})
