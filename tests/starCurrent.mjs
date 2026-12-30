import test from 'node:test'
import assert from 'node:assert/strict'
import {movementRules} from '../tuning.js'
import {ringSpeed,currentRide,currentGates,starCurrent} from '../starCurrent.js'
import * as T from '../three.js'
import {geometryKit} from '../geometry.js'

test('Starfall boosts link both ways without touching trail awards at different frame rates',()=>{
 for(const hz of [30,60,120])for(const sign of [1,-1]){
  const fired=[],ride=currentRide(j=>fired.push(j))
  const order=currentGates.map((_,j)=>j)
  if(sign<0)order.reverse()
  const pos=new T.Vector3().copy(currentGates[order[0]]),vel=new T.Vector3()
  for(let i=0;i<11*hz;i++){
   const input=new T.Vector3(-2.4*sign,0,2.2*sign)
   ride.swim(pos,input,i/hz)
   vel.lerp(input,1-Math.exp(-6/hz))
   pos.addScaledVector(vel,1/hz)
  }
  assert.deepEqual(fired,order)
 }
})

test('no current from rest or across a gate, release and turning away cancel the flow',()=>{
 const ride=currentRide(()=>{}),p=new T.Vector3().copy(currentGates[0])
 const v=new T.Vector3()
 ride.swim(p,v,0)
 assert.equal(v.length(),0)
 v.set(1,0,4);ride.swim(p,v,.1)
 assert.equal(v.z,4)
 ride.swim(p,v.set(-3,0,1),.2)
 assert.ok(v.length()>movementRules.dash)
 assert.ok(Math.abs(v.length()-ringSpeed)<1e-6)
 ride.swim(p,v.set(0,0,0),.3)
 ride.swim(p,v.set(-3,0,1),.4)
 assert.equal(v.x,-3)
 ride.stop()
 ride.swim(p,v,.5)
 ride.swim(p,v.set(3,0,-1),.6)
 assert.equal(v.x,3)
})

test('lost machines answer only nearby calls, share gate geometry and disappear at distance',()=>{
 const scene=new T.Scene(),notes=[]
 const route=starCurrent({...geometryKit(scene),T,floor:()=>-16},{surveySignal(){}},s=>notes.push(s),()=>true)
 const p=new T.Vector3()
 for(const [x,z] of [[-52,33],[-78,62],[-97,80]]){
  p.set(x,-4.5,z)
  route.draw(p,0,true)
  assert.equal(route.call(p,0),false)
  p.y=-14
  assert.ok(route.call(p,1))
 }
 assert.equal(new Set(notes).size,3)
 assert.ok(scene.children.slice(0,12).every(m=>m.geometry===scene.children[0].geometry))
 assert.ok(scene.children.slice(12).every(m=>m.children.length===0))
 route.draw(p,2,false)
 assert.ok(scene.children.every(m=>!m.visible))
})
