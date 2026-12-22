import {existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
const root=new URL(existsSync(new URL('../dist/depths.js',import.meta.url))?'../dist/':'../',import.meta.url)
const {circuit}=await import(new URL('depths.js',root))
test('garden progress is independent and repeated rings pay only once per round',()=>{
 const a=circuit(),b=circuit()
 assert.equal(a(3,1),1)
 assert.equal(a(3,2),0)
 assert.equal(b(3,2),1)
 assert.equal(a(1,3),2)
 assert.equal(a(0,4),3)
 assert.equal(a(2,5),4)
 assert.equal(a(0,49),0)
 assert.equal(a(0,50),1)
 assert.equal(b(0,50),2)
})

test('bent trails have reversible boosts, clear approaches and sufficient spacing',async()=>{
 const {courses,gateExit,laneDistance}=await import(new URL('depths.js',root))
 for(const {rings} of courses){
  assert.ok(Math.abs(rings[0].angle-rings[1].angle)>.1)
  for(let i=0;i<4;i++){
   const g=rings[i]
   for(const sign of [-1,1]){
    const next=gateExit(rings,i,sign*Math.sin(g.angle),sign*Math.cos(g.angle))
    if(rings[i+sign])assert.equal(next,rings[i+sign])
    assert.ok(Math.hypot(next.x-g.x,next.z-g.z)>=7.99)
    assert.ok(laneDistance((g.x+next.x)/2,(g.z+next.z)/2)<.001)
   }
  }
 }
})
