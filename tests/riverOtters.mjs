import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
const root=new URL(existsSync(new URL('../dist/riverOtters.js',import.meta.url))?'../dist/':'../',import.meta.url)
const {riverOtters,riverCourse}=await import(new URL('riverOtters.js',root))
const {geometryKit}=await import(new URL('geometry.js',root))
const T=await import(new URL('three.js',root))
const V=(x=143,y=0,z=0)=>new T.Vector3(x,y,z)

function inlet(){
 const scene=new T.Scene(),coat=new T.MeshBasicMaterial(),pos=V()
 let finishes=0,time=0
 const river=riverOtters({...geometryKit(scene,new T.MeshBasicMaterial()),T,scene,coat,
  wave:(x,z)=>.021*Math.sin(time+x+z),floor:()=>-8,
  onFinish:()=>finishes++})
 const {friends}=river
 const leaves=()=>scene.children.filter(m=>m.isMesh&&m.visible&&m.children[0].visible)
 function step(dt=1/60,pose=true,yaw=0){
  time+=dt
  river.tick(dt,time,pos,pose,yaw)
 }
 function wait(seconds,yaw=0){
  for(let i=0;i<seconds*60;i++)step(1/60,true,yaw)
 }
 step()
 return {scene,coat,pos,river,friends,leaves,step,wait,get finishes(){return finishes}}
}

test('only Call near the surface and near a friend starts the swim, and Roam or leaving stops it',()=>{
 const {pos,river,leaves,step}=inlet()
 for(const [x,y,z] of [[111,0,0],[143,-3,0],[143,0,12]]){
  pos.set(x,y,z)
  assert.equal(river.canCall(pos),false)
  assert.equal(river.call(pos),false)
 }
 pos.set(143,0,0)
 assert.equal(river.stage,-1)
 assert.equal(leaves().length,0)
 assert.ok(river.canCall(pos))
 assert.ok(river.call(pos))
 step()
 assert.equal(river.stage,0)
 assert.equal(leaves().length,1)
 assert.equal(leaves()[0].position.x,riverCourse[0].x)
 river.release();step()
 assert.equal(river.stage,-1)
 assert.equal(leaves().length,0)
 assert.ok(river.canCall(pos))
 assert.ok(river.call(pos))
 pos.x=120
 step()
 assert.equal(river.stage,-1)
 assert.equal(leaves().length,0)
})

test('leaves require the right order and depth, wait for the player, and finish once per invitation',()=>{
 const i=inlet(),{river,pos,leaves,step,wait}=i
 const reach=(n,y=0)=>{const {x,z}=riverCourse[n];pos.set(x,y,z);step()}
 river.call(pos)
 reach(1)
 assert.equal(river.stage,0)
 reach(0,-2)
 assert.equal(river.stage,0)
 reach(0)
 assert.equal(river.stage,1)
 assert.equal(leaves()[0].position.x,riverCourse[1].x)
 wait(6)
 assert.ok(river.call(pos))
 assert.equal(river.stage,1)
 reach(1)
 assert.equal(river.stage,2)
 assert.equal(leaves()[0].position.x,riverCourse[2].x)
 reach(2);wait(3)
 assert.equal(river.stage,3)
 assert.equal(i.finishes,1)
 assert.equal(leaves().length,0)
 river.call(pos)
 reach(0);reach(1);reach(2)
 assert.equal(i.finishes,2)
})

test('Reed and Pip travel along the clear corridor, turn and settle beside the sea otter for photos',()=>{
 const i=inlet(),{river,pos,friends,step,wait}=i
 const before=friends.map(f=>f.body.clone())
 river.call(pos)
 for(const goal of riverCourse){
  const start=pos.clone()
  for(let n=1;n<=300;n++){
   pos.lerpVectors(start,V(goal.x,0,goal.z),n/300)
   step()
   for(const [j,f] of friends.entries()){
    assert.ok(f.body.x>=139&&f.body.x<=177&&Math.abs(f.body.z)<=3)
    assert.ok(f.body.distanceTo(before[j])<8/60)
    before[j].copy(f.body)
   }
  }
 }
 assert.equal(i.finishes,1)
 for(const yaw of [0,Math.PI/2,Math.PI]){
  wait(4,yaw)
  const right=V(Math.cos(yaw),0,-Math.sin(yaw))
  for(const [j,f] of friends.entries()){
   const delta=f.body.clone().sub(pos)
   assert.ok(delta.length()<.85&&delta.dot(right)*(j?1:-1)>.55)
   assert.ok(Math.cos(f.root.rotation.y-yaw)>.96)
   assert.ok(f.body.y>-.1)
  }
 }
})

test('river coats provide the shader and software attributes and keep a tapered animated tail',()=>{
 const {friends,coat,wait}=inlet()
 assert.deepEqual(friends.map(o=>o.name),['Reed','Pip'])
 assert.ok(friends[0].root.scale.x>friends[1].root.scale.x)
 for(const {root} of friends){
  const fur=[]
  root.traverse(o=>{if(o.material===coat)fur.push(o)})
  assert.equal(fur.length,2)
  for(const mesh of fur){
   const {position,strand,coatNormal}=mesh.geometry.attributes
   assert.equal(strand.count,position.count)
   assert.equal(coatNormal.count,position.count)
   assert.equal(coatNormal.normalized,true)
   assert.ok(mesh.userData.skin>0&&mesh.userData.skin<mesh.geometry.index.count)
   assert.ok(mesh.userData.underfur>0&&mesh.userData.underfur<position.array.length)
   assert.ok(position.array.every(Number.isFinite))
  }
  const body=fur.find(m=>m.parent===root).geometry.attributes.position
  // Measure each cross section relative to its moving centreline.
  const sections=new Map()
  let tip=0
  for(let k=0;k<body.count;k++){
   if(body.getZ(k)>body.getZ(tip))tip=k
   const z=body.getZ(k)
   if(!sections.has(z))sections.set(z,[])
   sections.get(z).push(body.getX(k))
  }
  const tail=[...sections].filter(([z])=>z>.24)
  const widths=tail.map(([,x])=>Math.max(...x)-Math.min(...x))
  assert.ok(tail.length>5&&body.getZ(tip)>.54)
  assert.ok(widths.every((w,n)=>!n||w<widths[n-1]))
  const length=body.array.length,y=body.getY(tip)
  wait(.35)
  assert.equal(body.array.length,length)
  assert.notEqual(y,body.getY(tip))
 }
})

test('physics substeps advance the tail even when only the last step poses a frame',()=>{
 function sample(skip){
  const {friends,step}=inlet()
  for(let i=0;i<120;i++)step(1/120,!skip||i%4===3)
  const body=friends[0].root.children.find(o=>o.isMesh)
  return body.geometry.attributes.position.array
 }
 assert.deepEqual(sample(true),sample(false))
})
