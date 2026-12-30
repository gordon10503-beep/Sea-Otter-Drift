// Run with node --test tests/patrol.mjs on Node 22.7 or later.
// The Site keeps the game under dist/. The standalone copy serves it from root.
import {existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
const root=new URL(existsSync(new URL('../dist/harbor.js',import.meta.url))?'../dist/':'../',import.meta.url)
const {LIMIT}=await import(new URL('world.js',root))
const {harbor}=await import(new URL('harbor.js',root))
const {Vector3,Group}=await import(new URL('three.js',root))

// Run the real pursuit logic with an empty seabed, a solid rectangular quay,
// and no graphics, browser or sound hardware.
class Shape{box(){} ball(){} grid(){} pole(){} mesh(){}}
const noop=()=>{}
function fixture(points=()=>0,pursuitRate=()=>1,{floor=()=>-6,blocked=()=>false}={}){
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
   return blocked(p,r)||Math.hypot(Math.max(0,Math.abs(p.x-12)-8),Math.max(0,Math.abs(p.z+17)-5))<r
  }
 }
 const patrol=harbor({Shape,scene,group,coast,ferryContact:noop,floor,wave:()=>0,$,
  sound:{whistle:noop,bubble:noop,collect:noop},notify:noop,award:(pts,event)=>events.push([pts,event]),
  points,pursuitRate,marker:key=>(x,z,visible)=>{markers[key]={x,z,visible}}})
 const p=new Vector3(-2.2,0,7)
 let t=0
 function tick(seconds){
  for(let i=0;i<Math.round(seconds*60);i++){
   const before=patrol.boat.position.clone()
   t+=1/60
   patrol.tick(1/60,t,p,0,false)
   const b=patrol.boat
   assert.ok(b.position.distanceTo(before)<=20/60+1e-6,'patrol jumped during a tick')
   assert.ok(b.visible&&b.parent===scene&&markers.patrol.visible)
   assert.equal(ui.watch.hidden,false)
   assert.equal(markers.patrol.x,b.position.x)
   assert.equal(markers.patrol.z,b.position.z)
   assert.ok(!coast.nearest(b.position,1.31))
   assert.ok(b.position.length()<LIMIT)
  }
 }
 function alert(a=0){
  const at=patrol.boat.position.clone()
  patrol.alert(1,p,t,a)
  assert.ok(patrol.boat.position.equals(at),'an alert moved the hull')
 }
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
 for(const [x,z] of [[11,-11.2],[4,-23],[76,1],[-77,0],[0,-78],[0,78],[LIMIT-2,0],[0,2-LIMIT],[2-LIMIT,0],[0,LIMIT-2]]){
  for(let j=0;j<12;j++){
   const {p,tick,patrol,alert}=fixture()
   p.set(x,0,z)
   alert(j*Math.PI/6)
   for(let i=0;i<42&&!patrol.canPlead;i++)tick(.5)
   assert.ok(patrol.canPlead,'missed dispatch at '+[x,z,j])
  }
 }
})
test('submerging deploys a diver who closes in, then hands off to the boat',()=>{
 const {p,alert,tick,patrol,markers,ui}=fixture()
 alert();tick(.78)
 p.y=-2.3;tick(.25)
 const launch=patrol.boat.position,diver=patrol.diver.position
 assert.equal(launch.x,diver.x)
 assert.equal(launch.z,diver.z)
 assert.ok(diver.y<launch.y)
 const firstDepth=diver.y
 tick(.2)
 assert.ok(diver.y<firstDepth)
 assert.equal(launch.x,diver.x)
 assert.equal(launch.z,diver.z)
 assert.ok(patrol.diver.visible&&markers.diver.visible)
 assert.equal(patrol.focus,patrol.diver)
 const d=patrol.diver.position.distanceTo(p)
 tick(1)
 assert.ok(patrol.diver.position.distanceTo(p)<d)
 assert.ok(!patrol.canPlead&&ui.plead.hidden)
 p.y=0;tick(.034)
 assert.ok(!patrol.diver.visible&&patrol.swimmers[0].returning)
 assert.ok(patrol.swimmers[0].root.visible)
 tick(2)
 assert.ok(!patrol.swimmers[0].root.visible&&!markers.diver.visible)
 assert.equal(patrol.focus,patrol.boat)
 assert.ok(patrol.canPlead&&!ui.plead.hidden)
})
test('hiding in kelp clears pursuit and removes the diver marker',()=>{
 const {p,alert,tick,patrol,markers,events}=fixture()
 p.set(16,0,1);alert();tick(3.3)
 p.y=-2;tick(.55)
 assert.ok(patrol.diver.visible)
 tick(3.8)
 assert.deepEqual(events,[[10,'escape']])
 assert.ok(!patrol.heat&&!patrol.diver.visible&&!markers.diver.visible)
})

test('a distant call accelerates the same boat, then eases back to chase speed',()=>{
 const {p,alert,tick,patrol,ui}=fixture()
 p.set(-74,0,1)
 alert();tick(2)
 const b=patrol.boat.position
 assert.match(ui.watchText.textContent,/Boost/)
 const first=b.clone()
 tick(.5)
 assert.ok(first.distanceTo(b)>7,'expected the boat to sprint in open water')
 alert();tick(.1)
 for(let i=0;i<100&&p.distanceTo(b)>8;i++)tick(.1)
 assert.ok(patrol.canPlead)
 const next=b.clone()
 tick(.5)
 assert.ok(next.distanceTo(b)<2.2)
})
test('a blocked route never teleports the boat to the other side of the quay',()=>{
 const {p,alert,tick,patrol}=fixture()
 p.set(12,0,-27);alert()
 tick(1.2)
 patrol.boat.visible=false
 tick(.05)
 alert()
 for(let i=0;i<120&&!patrol.canPlead;i++)tick(.1)
 assert.ok(patrol.canPlead)
})
test('the second launch sails from Blue Channel at 1000 and closes from the other side',()=>{
 let n=999
 const {patrol,tick,p,alert,markers,ui,finish}=fixture(()=>n)
 const wing=patrol.escort.boat.position
 const mooring=wing.clone()
 alert();tick(1)
 assert.ok(!markers.backup.visible&&!patrol.escort.active)
 assert.ok(wing.equals(mooring))
 n++
 const lead=patrol.boat.position
 for(let i=0;i<44;i++){
  const last=wing.clone()
  tick(.1)
  assert.ok(markers.backup.visible&&patrol.escort.active)
  assert.ok(last.distanceTo(wing)<=2)
  assert.ok(lead.distanceTo(wing)>=2.64)
 }
 assert.match(ui.watchText.textContent,/×2/)
 assert.ok(wing.distanceTo(p)<4.5&&lead.distanceTo(p)<4)
 assert.ok(wing.clone().sub(p).dot(lead.clone().sub(p))<0)
 finish('cute');tick(.3)
 assert.ok(!patrol.escort.active&&!patrol.heat)
 assert.ok(wing.distanceTo(mooring)>10)
})

test('help from nearby otters reduces launch and diver travel over the same interval',()=>{
 function distances(rate){
  const {patrol,p,tick,alert}=fixture(()=>0,()=>rate)
  p.set(-34,0,34)
  alert()
  const from=patrol.boat.position.clone()
  tick(1.6)
  const launch=patrol.boat.position.distanceTo(from)
  p.copy(patrol.boat.position)
  p.y=-4;p.z+=5
  tick(1.18)
  assert.ok(patrol.diver.visible)
  const start=patrol.diver.position.clone()
  tick(.42)
  return [launch,patrol.diver.position.distanceTo(start)]
 }
 const solo=distances(1),crew=distances(.88)
 for(let k=0;k<2;k++)assert.ok(crew[k]>0&&crew[k]<solo[k],JSON.stringify({solo,crew}))
})

test('backup overtakes a moving swimmer on a wide arc and closes opposite the lead',()=>{
 const {p,patrol,tick,alert,ui,finish}=fixture(()=>1000)
 p.set(-20,0,15)
 alert()
 const wing=patrol.escort.boat.position,lead=patrol.boat.position
 assert.ok(wing.x>p.x&&lead.x>p.x)
 for(let i=0;i<600&&!patrol.boxed;i++){
  const prev=wing.clone()
  p.x-=2.4/60
  tick(1/60)
  assert.ok(wing.distanceTo(prev)<=20/60+1e-6)
  assert.ok(wing.distanceTo(lead)>=2.64)
  assert.ok(wing.distanceTo(p)>2,'backup cut straight through the swimmer')
 }
 assert.ok(patrol.boxed&&wing.x<p.x&&lead.x>p.x)
 assert.ok(wing.clone().sub(p).normalize().dot(lead.clone().sub(p).normalize())<-.5)
 assert.match(ui.watchText.textContent,/Boxed/)
 p.y=-1.4
 tick(.1)
 assert.ok(!patrol.boxed)
 assert.doesNotMatch(ui.watchText.textContent,/Boxed/)
 finish('escape')
 assert.ok(!patrol.escort.active)
})

test('a surface pincer speeds up capture only in two-boat mode',()=>{
 const pair=fixture(()=>1000),solo=fixture(()=>999)
 for(const f of [pair,solo]){
  f.alert()
  f.tick(5)
 }
 assert.ok(pair.patrol.boxed&&!solo.patrol.boxed)
 for(const f of [pair,solo])f.tick(3)
 assert.equal(pair.patrol.heat,0)
 assert.ok(solo.patrol.heat>0)
 assert.ok(!pair.patrol.boxed)
})

test('both divers descend from their own boats and clear together after a gift',()=>{
 const {patrol,alert,tick,p,markers}=fixture(()=>1000)
 alert();tick(4.4)
 p.y=-5.2;tick(.27)
 const [first,second]=patrol.swimmers
 for(const [unit,hull] of [[first,patrol.boat],[second,patrol.escort.boat]]){
  assert.ok(unit.root.visible&&unit.entering)
  assert.equal(unit.root.position.x,hull.position.x)
  assert.equal(unit.root.position.z,hull.position.z)
 }
 assert.ok(markers.diver.visible&&markers.diver2.visible)
 for(let i=0;i<150;i++){
  const before=patrol.swimmers.map(u=>u.root.position.clone())
  tick(1/60)
  patrol.swimmers.forEach((u,j)=>assert.ok(u.root.position.distanceTo(before[j])<.12))
 }
 assert.ok(second.root.position.distanceTo(p)<3)
 assert.ok(patrol.canGift(p))
 patrol.finish(8,'gift')
 assert.ok(!markers.diver.visible&&!markers.diver2.visible)
})

test('a diver keeps up on a deep descent and closes faster than normal swimming',()=>{
 const {patrol,alert,tick,p}=fixture()
 alert();tick(2.4)
 p.y=-5;tick(.8)
 for(let i=0;i<180;i++){p.z+=3.2/60;tick(1/60)}
 assert.ok(patrol.diver.visible&&patrol.diver.position.distanceTo(p)<3)
})

test('a deep knock brings a cutter and swimmer all the way down to the wreck',()=>{
 const {patrol,alert,tick,p,ui,events}=fixture(()=>0,()=>.88,{floor:()=>-39})
 p.set(-115,-34.58,112);alert()
 for(let i=0;i<60&&!patrol.diver.visible;i++)tick(.25)
 assert.ok(patrol.diver.visible)
 assert.match(ui.watchText.textContent,/Search/)
 const diver=patrol.diver.position
 assert.ok(diver.y> -1.6&&diver.distanceTo(p)>33,'descent starts at the boat')
 for(let i=0;i<720&&!patrol.canGift(p);i++){
  const prev=diver.clone()
  tick(1/60)
  assert.ok(patrol.heat>0&&prev.distanceTo(diver)<.11)
 }
 assert.ok(diver.y< -29&&patrol.canGift(p))
 tick(6)
 assert.equal(patrol.heat,0)
 assert.deepEqual(events,[],'the waiting otter was caught, not awarded an escape')
})

test('a submerged report is fixed for every boat and diver after the otter swims away',()=>{
 function dispatch(direction){
  const {patrol,p,tick,alert,events}=fixture(()=>2500,()=>1,{floor:()=>-39})
  p.set(-25,-31,60);alert()
  p.x+=direction*34
  tick(8)
  assert.ok(patrol.swimmers.every(u=>u.root.visible&&u.searching))
  const positions=[patrol.boat,patrol.escort.boat,patrol.reserve.boat,...patrol.swimmers.map(u=>u.root)]
   .map(node=>node.position.clone())
  tick(13)
  assert.deepEqual(events,[[10,'escape']])
  return positions
 }
 assert.deepEqual(dispatch(1),dispatch(-1))
})

test('the first diver intercepts directly and the second cuts across the swimming lane',()=>{
 const {patrol,p,tick,alert}=fixture(()=>1000,()=>1,{floor:()=>-25})
 alert();tick(4.4);p.y=-14;tick(.7)
 const [lead,wing]=patrol.swimmers
 const aim=[]
 for(const unit of [lead,wing]){
  const swim=unit.swim
  unit.swim=(dt,t,goal,...args)=>{
   aim[unit===lead?0:1]=goal.clone()
   swim(dt,t,goal,...args)
  }
 }
 tick(.15)
 assert.ok(aim[0].distanceTo(p)<.01)
 assert.ok(aim[1].distanceTo(p)>1.7)
 for(let i=0;i<48;i++){p.x+=.04;tick(1/60)}
 assert.ok(aim[0].x>p.x+.3,'intercept leads a moving swimmer')
 assert.ok(aim[1].distanceTo(aim[0])>1.5)
})

test('a bulkhead blocks capture and gifts, and divers search the last sighting',()=>{
 let shut=false
 const blocked=(q,r)=>shut&&Math.abs(q.y+4.5)<r+.08
 function hide(direction){
  shut=false
  const {patrol,p,tick,alert,events}=fixture(()=>0,()=>1,{floor:()=>-10,blocked})
  p.copy(patrol.boat.position);p.y=-5.6;alert()
  tick(1.55)
  const diver=patrol.diver.position
  assert.ok(patrol.canGift(p)&&diver.distanceTo(p)<2.55)
  shut=true
  assert.ok(!patrol.canGift(p))
  p.z+=direction*7
  tick(1.4)
  const position=diver.clone()
  assert.ok(position.y> -4.5)
  tick(2.3)
  assert.deepEqual(events,[[10,'escape']])
  return position
 }
 assert.deepEqual(hide(1),hide(-1))
 hide(0) // Even waiting within grabbing distance is safe behind steel.
})

test('a diver swims through an offset hatch in a solid deck without jumping',()=>{
 let z
 const blocked=(q,r)=>Math.abs(q.y+6)<.16+r&&Math.abs(q.z-z)>1.8-r
 const {patrol,p,tick,alert}=fixture(()=>0,()=>1,{floor:()=>-18,blocked})
 p.copy(patrol.boat.position);p.y=-13
 z=p.z+3.3;alert();tick(.5)
 const diver=patrol.diver.position
 let crossed=false
 for(let i=0;i<380&&patrol.heat&&!patrol.canGift(p);i++){
  const prev=diver.clone()
  tick(1/60)
  assert.ok(!blocked(diver,.36)&&diver.distanceTo(prev)<.11)
  if(Math.abs(diver.y+6)<.16)crossed=true
 }
 assert.ok(crossed&&patrol.canGift(p),JSON.stringify(diver))
})

test('a visible but impassable shaft limits repeated steering and eventually clears the call',()=>{
 let x,z,blockedStrokes=0
 const blocked=(q,r)=>{
  const radius=Math.hypot(q.x-x,q.z-z)
  if(q.y>=-1.8+r||radius>=4||radius+r<=.29)return false
  if(r>.2)blockedStrokes++
  return true
 }
 const {patrol,p,tick,alert,events}=fixture(()=>0,()=>1,{floor:()=>-13,blocked})
 p.copy(patrol.boat.position);x=p.x;z=p.z;p.y=-10;alert()
 tick(2)
 assert.ok(patrol.swimmer.line(p)&&patrol.diver.position.y> -1.8)
 tick(5)
 assert.deepEqual(events,[[10,'escape']])
 assert.ok(blockedStrokes>0&&blockedStrokes<1000,'blocked strokes need a cooldown')
})

test('an underwater call directly below a blocked keel cannot turn into a surface capture',()=>{
 const blocked=(q,r)=>q.y<-.4&&q.y> -1.25
 const {patrol,p,tick,alert,events}=fixture(()=>0,()=>1,{floor:()=>-16,blocked})
 p.copy(patrol.boat.position);p.y=-12;alert();tick(9)
 assert.deepEqual(events,[[10,'escape']])
 assert.equal(patrol.heat,0)
})

test('third cutter sails from its mooring only at 2500 and carries a diver',()=>{
 let n=2499
 const {patrol,tick,p,alert,markers}=fixture(()=>n)
 alert();tick(.2)
 assert.ok(!patrol.reserve.active)
 n++;tick(4)
 assert.ok(patrol.reserve.active&&markers.backup3.visible)
 p.y=-4;tick(.9)
 assert.ok(patrol.swimmers[2].root.visible)
})
test('captain accelerates from astern and closes the opposite lane without crossing the swimmer',()=>{
 const {p,patrol,tick,alert}=fixture(()=>2500)
 p.set(0,0,15);alert()
 const cap=patrol.reserve.boat.position
 const allies=[patrol.boat.position,patrol.escort.boat.position]
 let top=0,closed=false
 for(let i=0;i<480&&patrol.heat;i++){
  const start=cap.clone()
  p.x-=3/60;tick(1/60)
  top=Math.max(top,cap.distanceTo(start)*60)
  assert.ok(cap.distanceTo(p)>2)
  for(const mate of allies){
   assert.ok(cap.distanceTo(mate)>=2.64)
   if(mate.distanceTo(p)<5.6&&cap.distanceTo(p)<5.6&&
      cap.clone().sub(p).normalize().dot(mate.clone().sub(p).normalize())<-.5)closed=true
  }
 }
 assert.ok(top>16&&top<=21.001)
 assert.ok(closed)
})
