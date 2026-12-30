import {test} from 'node:test'
import assert from 'node:assert/strict'
import {frontier} from '../frontier.js'
import {geometryKit} from '../geometry.js'
import {Group} from '../three.js'
import {V} from '../math.js'

function setup(hz,reduced){
 const scene=new Group(),{Shape}=geometryKit(scene)
 const events=[]
 let t=0
 const ice=frontier({Shape,reduced,onBreak:(...args)=>events.push(args)})
 const advance=(seconds,p=V(0,0,-108),snow=1)=>{
  for(let i=0;i<seconds*hz;i++)ice.tick(1/hz,snow,p,t+=1/hz)
 }
 return {ice,advance,scene,events,count:()=>events.length}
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
 ice.clearPath(p,2,12)
 const poolSize=scene.children.length
 assert.ok(poolSize>11&&poolSize<=29)
 assert.equal(count(),0)
 assert.ok(ice.target(p)?.floe.x!==7)
 advance(15)
 for(let i=0;i<3;i++){
  const q=V(7,0,-108)
  ice.resolve(q,V(),-.5,false,27+i*30)
  assert.equal(count(),i+1)
  assert.equal(scene.children.length,poolSize)
  advance(30)
 }
 advance(10,p,0)
 assert.ok(scene.children.every(m=>!m.visible))
})

test('the first blow travels in from the struck rim, then matching pieces tumble and melt at any frame rate',()=>{
 let reference
 for(const hz of [30,60,120]){
  const {ice,advance,scene,events}=setup(hz)
  advance(12)
  const {floe:f,point}=ice.target(V(7.8,0,-106))
  const toward=V(point.x-f.x,0,point.z-f.z).normalize()
  const plates=scene.children.length,thickness=f.mesh.scale.y
  assert.equal(ice.strike(f,12,point),false)
  const {drawRange,index,attributes:{position}}=f.lines.geometry
  const start=V(position.getX(0)+position.getX(1),0,position.getZ(0)+position.getZ(1)).normalize()
  assert.ok(start.distanceTo(toward)<1e-6)
  const first=drawRange.count
  advance(.2)
  assert.ok(first>0&&first<drawRange.count&&drawRange.count<index.count)
  advance(.3)
  assert.equal(drawRange.count,index.count)
  assert.equal(f.mesh.scale.y,thickness)
  assert.equal(events.length,0)
  assert.equal(ice.strike(f,12.5,point),true)
  assert.equal(f.mesh.visible,false)
  assert.equal(f.size,0)
  assert.equal(events[0][2],'knock')
  assert.ok(events[0][1].dot(toward)<-.999)
  const pieces=scene.children.slice(plates)
  assert.equal(pieces.length,6)
  assert.ok(pieces.every(m=>m.visible&&m.scale.y===thickness))
  advance(.2)
  assert.ok(pieces.some(m=>Math.abs(m.rotation.x)>.1&&m.position.y>.12))
  const pose=pieces.flatMap(m=>[...m.position.toArray(),...m.quaternion.toArray(),...m.scale.toArray()])
  reference??=pose
  assert.ok(pose.every((n,i)=>Math.abs(n-reference[i])<1e-8))
  advance(3.5)
  assert.ok(pieces.some(m=>m.visible&&m.scale.x<.6))
  advance(1)
  assert.ok(pieces.every(m=>!m.visible))
 }
})

test('reduced motion reveals cracks at once, dash and rise still open holes and the debris pool stays bounded',()=>{
 const {ice,advance,scene,events}=setup(60,()=>true)
 advance(12)
 const {floe:f,point}=ice.target(V(7,0,-106))
 const plates=scene.children.slice()
 ice.strike(f,12,point)
 assert.equal(f.lines.geometry.drawRange.count,f.lines.geometry.index.count)
 const p=V(7,0,-106.3)
 ice.resolve(p,V(),0,true,12)
 assert.equal(events[0][2],'dash')
 assert.equal(f.size,0)
 const chip=scene.children.at(-1),origin=chip.position.clone()
 advance(.5)
 assert.deepEqual(chip.position,origin)
 assert.equal(chip.quaternion.w,1)
 for(const plate of plates.slice(1,6)){
  const swimmer=plate.position.clone()
  ice.resolve(swimmer,V(),-.4,false,12.5)
  assert.deepEqual(swimmer,plate.position)
  assert.equal(plate.visible,false)
  const [,direction,kind]=events.at(-1)
  assert.equal(kind,'rise')
  assert.deepEqual(direction,V(0,1,0))
 }
 assert.equal(events.length,6)
 assert.equal(scene.children.length,plates.length+18)
})

test('paired otters and sharks scatter six moving pieces without collecting the page',()=>{
 for(const r of [.46,.74]){
  const {ice,advance,scene,count}=setup(60)
  advance(12)
  const p=V(7,-.5,-106.1),plates=scene.children.length
  ice.clearPath(p,r,12)
  assert.equal(scene.children.length,plates)
  p.y=0
  ice.clearPath(p,r,12)
  const pieces=scene.children.slice(plates),start=pieces.map(m=>m.position.clone())
  assert.equal(pieces.length,6)
  advance(.15)
  assert.ok(pieces.every((m,i)=>m.visible&&m.position.y>start[i].y))
  assert.equal(count(),0)
  advance(4.5)
  assert.ok(pieces.every(m=>!m.visible))
 }
})
