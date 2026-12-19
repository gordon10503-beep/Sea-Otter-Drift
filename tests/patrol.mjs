// Run with node --test tests/patrol.mjs on Node 22.7 or later.
// The Site keeps the game under dist/. The standalone copy serves it from root.
import {existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
const root=new URL(existsSync(new URL('../dist/harbor.js',import.meta.url))?'../dist/':'../',import.meta.url)
const {harbor}=await import(new URL('harbor.js',root))
const {Vector3,Group}=await import(new URL('three.js',root))

// Run the real pursuit logic with an empty seabed, a solid rectangular quay,
// and no graphics, browser or sound hardware.
class Shape{box(){} ball(){} grid(){} pole(){} mesh(){}}
const noop=()=>{}
function fixture(){
 const scene=new Group(),markers={},ui={},events=[]
 const $=id=>ui[id]??={style:{},classList:{add:noop},setAttribute(k,v){this[k]=v}}
 function group(parent,x=0,y=0,z=0){
  const node=new Group()
  parent.add(node)
  node.position.set(x,y,z)
  return node
 }
 const coast={
  nearest(p,r){
   return Math.hypot(Math.max(0,Math.abs(p.x-12)-8),Math.max(0,Math.abs(p.z+17)-5))<r
  }
 }
 const patrol=harbor({Shape,scene,group,coast,ferryContact:noop,floor:()=>-6,wave:()=>0,$,
  sound:{whistle:noop,bubble:noop},notify:noop,award:(pts,event)=>events.push([pts,event]),
  marker:key=>(x,z,visible)=>{markers[key]={x,z,visible}}})
 const p=new Vector3(-2.2,0,7)
 let t=0
 function tick(seconds){
  for(let i=0;i<Math.round(seconds*60);i++){
   t+=1/60
   patrol.tick(1/60,t,p,0,false)
   const b=patrol.boat
   assert.ok(b.visible&&b.parent===scene&&markers.patrol.visible)
   assert.equal(ui.watch.hidden,false)
   assert.equal(markers.patrol.x,b.position.x)
   assert.equal(markers.patrol.z,b.position.z)
   assert.ok(!coast.nearest(b.position,1.31))
   assert.ok(b.position.length()<80)
  }
 }
 const alert=(a=0)=>patrol.alert(1,p,t,a)
 const finish=reason=>patrol.finish(t,reason)
 return {p,patrol,tick,alert,finish,ui,events,markers}
}
test('boat and watch stay active across launch, forgiveness and re-dispatch',()=>{
 const {patrol,tick,alert,finish,ui,events}=fixture()
 const start=patrol.boat.position.clone()
 tick(2)
 assert.match(ui.watchText.textContent,/^Patrol/)
 assert.ok(patrol.boat.position.distanceTo(start)>.5)
 alert();tick(1)
 assert.ok(patrol.canPlead)
 finish('cute');tick(6)
 assert.deepEqual(events,[[15,'cute']])
 assert.equal(patrol.heat,0)
 alert();tick(3)
 assert.ok(patrol.canPlead)
})
test('dispatch stays in navigable water beside a seawall and at the map limits',()=>{
 for(const [x,z] of [[11,-11.2],[4,-23],[76,1],[-77,0],[0,-78],[0,78]]){
  for(let j=0;j<12;j++){
   const {p,tick,patrol,alert}=fixture()
   p.set(x,0,z)
   alert(j*Math.PI/6);tick(4)
   assert.ok(patrol.canPlead,'missed dispatch at '+[x,z,j])
  }
 }
})
test('submerging deploys a diver who closes in, then hands off to the boat',()=>{
 const {p,alert,tick,patrol,markers,ui}=fixture()
 alert();tick(.78)
 p.y=-2.3;tick(.45)
 assert.ok(patrol.diver.visible&&markers.diver.visible)
 assert.equal(patrol.focus,patrol.diver)
 const d=patrol.diver.position.distanceTo(p)
 tick(1)
 assert.ok(patrol.diver.position.distanceTo(p)<d)
 assert.ok(!patrol.canPlead&&ui.plead.hidden)
 p.y=0;tick(.3)
 assert.ok(!patrol.diver.visible&&!markers.diver.visible)
 assert.equal(patrol.focus,patrol.boat)
 assert.ok(patrol.canPlead&&!ui.plead.hidden)
})
test('hiding in kelp clears pursuit and removes the diver marker',()=>{
 const {p,alert,tick,patrol,markers,events}=fixture()
 p.set(16,-2,1);alert();tick(.55)
 assert.ok(patrol.diver.visible)
 tick(3.8)
 assert.deepEqual(events,[[10,'escape']])
 assert.ok(!patrol.heat&&!patrol.diver.visible&&!markers.diver.visible)
})
