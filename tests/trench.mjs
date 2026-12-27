import test from 'node:test'
import assert from 'node:assert/strict'
import {trenchDepth,trenchTile} from '../trench.js'

test('Starfall Deep has a continuous rim, a diveable basin and no overlap with the old shelf',()=>{
 for(let i=0;i<72;i++){
  const a=i*Math.PI/36
  let previous=-35.6
  for(let n=0;n<=120;n++){
   const r=n/4,x=-118+r*Math.cos(a),z=116+r*Math.sin(a)
   const h=trenchDepth(x,z,-16)
   assert.ok(Math.abs(h-previous)<1.35)
   if(r<=15)assert.ok(h<-35&&h> -36.1)
   if(r>28)assert.equal(h,-16)
   if(h!==-16){
    assert.ok(Math.hypot(x,z)>131&&Math.hypot(x,z)<200)
    assert.equal(trenchTile(Math.floor(x/10)*10,Math.floor(z/10)*10),true)
   }
   previous=h
  }
 }
 assert.equal(trenchDepth(0,0,-7),-7)
})
