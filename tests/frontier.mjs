import {test} from 'node:test'
import assert from 'node:assert/strict'
import {frontier} from '../frontier.js'
import {geometryKit} from '../geometry.js'
import {Group} from '../three.js'
import {V} from '../math.js'

function setup(hz){
 const scene=new Group(),{Shape}=geometryKit(scene)
 let count=0,t=0
 const ice=frontier({Shape,onBreak:()=>count++})
 const advance=(seconds,p=V(0,0,-108),snow=1)=>{
  for(let i=0;i<seconds*hz;i++)ice.tick(1/hz,snow,p,t+=1/hz)
 }
 return {ice,advance,scene,count:()=>count}
}

test('ice grows consistently, leaves the middle open and never forms around a resting otter',()=>{
 for(const hz of [30,60,120]){
  const {ice,advance}=setup(hz)
  const p=V(7,0,-108)
  advance(12,p)
  assert.ok(ice.target(V(7,0,-106))?.floe.x!==7)
  advance(4)
  assert.ok(ice.target(V(7,0,-106)).floe.thick===false)
  advance(4)
  assert.ok(ice.target(V(7,0,-106)).floe.thick)
  for(let z=-115;z<=-100;z+=.25){
   const center=V(0,0,z)
   ice.resolve(center,V(),0,true,21)
   assert.deepEqual(center.toArray(),[0,0,z])
  }
 }
})

test('thick ice stops a dash, traffic earns no page, and reopened holes reuse their pieces',()=>{
 const {ice,advance,scene,count}=setup(60)
 advance(12)
 const p=V(7,0,-106.3),v=V(0,0,-6)
 ice.resolve(p,v,0,true,12)
 assert.ok(p.z> -106.3&&Math.abs(v.z)<1e-10)
 ice.clearPath(p,2)
 assert.equal(count(),0)
 assert.ok(ice.target(p)?.floe.x!==7)
 advance(15)
 for(let i=0;i<3;i++){
  const q=V(7,0,-108)
  ice.resolve(q,V(),-.5,false,27+i*30)
  assert.equal(count(),i+1)
  assert.equal(scene.children.length,17)
  advance(30)
 }
 advance(10,p,0)
 assert.ok(scene.children.every(m=>!m.visible))
})
