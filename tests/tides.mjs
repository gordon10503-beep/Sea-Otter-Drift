import assert from 'node:assert/strict'
import {test} from 'node:test'
import {shelter,swell} from '../tides.js'

test('inlet shelter eases across the mouths and leaves the open sea undamped',()=>{
 for(const [x,z] of [[162,0],[-55,-25],[0,-96],[0,153]]){
  assert.ok(shelter(x,z)>.8)
  for(const [a,b] of [[1,0],[0,1]]){
   let last=0
   for(let i=-72;i<=72;i+=.2){
    const v=shelter(x+i*a,z+i*b)
    assert.ok(v>=0&&v<=1&&Math.abs(v-last)<.04)
    last=v
   }
  }
 }
 for(const [x,z] of [[-118,116],[20,33],[-2,7],[114,0]])assert.equal(shelter(x,z),0)
})

test('the same swell holds floating props and water together in still and storm conditions',()=>{
 for(const wind of [0,1]){
  let sheltered=0,open=0
  for(let i=0;i<720;i++){
   const t=i/30,y=swell(165,1,t,wind)
   assert.equal(y,swell(165,1,t,wind,shelter(165,1)))
   sheltered+=y*y
   open+=swell(165,1,t,wind,0)**2
  }
  assert.ok(sheltered<open*.23)
 }
})
