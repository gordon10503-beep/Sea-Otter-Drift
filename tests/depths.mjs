import {existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
const root=new URL(existsSync(new URL('../dist/depths.js',import.meta.url))?'../dist/':'../',import.meta.url)
const {circuit,depths,courses,gateExit,laneDistance}=await import(new URL('depths.js',root))
const {geometryKit}=await import(new URL('geometry.js',root))
const T=await import(new URL('three.js',root))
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

test('bent trails have reversible boosts, clear approaches and sufficient spacing',()=>{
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

function reef(floor=()=>-14){
 const scene=new T.Group(),awards=[],contacts=[]
 const dive=depths({...geometryKit(scene),T,floor,
  coast:{add(g,kind){contacts.push(kind)}},award:(...args)=>awards.push(args)})
 const schools=()=>scene.children.filter(m=>!m.frustumCulled)
 return {scene,dive,awards,contacts,schools}
}

test('surface preparation makes one hidden batch per frame and all six schools share one swim update',()=>{
 const {scene,dive,awards,contacts,schools}=reef()
 const p=new T.Vector3(),eye=new T.Vector3(1,1,1)
 dive(p,0,false,eye)
 for(let i=1;i<=6;i++){
  dive.prepare(p,eye)
  assert.equal(schools().length,i)
  assert.ok(scene.children.every(m=>!m.visible))
 }
 const prepared=scene.children.length
 p.y=eye.y=-2
 dive(p,1,true,eye)
 assert.equal(scene.children.length,prepared)
 const group=schools(),attr=group[0].geometry.attributes.position
 assert.ok(group.every(m=>m.visible&&m.geometry.attributes.position===attr))
 assert.equal(new Set(group.map(m=>m.position.x)).size,6)
 assert.equal(attr.version,1)
 const first=attr.array.slice(0,9)
 dive(p,1,true,eye,true)
 assert.equal(attr.version,1)
 dive(p,2,true,eye)
 assert.equal(attr.version,2)
 assert.notDeepEqual(attr.array.slice(0,9),first)
 p.set(90,0,1);eye.set(90,1,1)
 dive(p,3,false,eye)
 for(let i=0;i<6;i++)dive.prepare(p,eye)
 const moved=scene.children.length
 assert.ok(moved>prepared&&scene.children.every(m=>!m.visible))
 p.y=eye.y=-2
 dive(p,4,true,eye)
 assert.equal(scene.children.length,moved)
 assert.deepEqual(contacts,['reef','reef','reef'])
 assert.deepEqual(awards,[])
})

test('a cold photo dive shows the gardens without entering, completing or resetting a gate',()=>{
 const {dive,scene,schools,awards}=reef()
 const {rings,name}=courses[0],before=rings.map(r=>r.lit)
 const eye=new T.Vector3(2,-3,2),surface=new T.Vector3()
 for(let i=0;i<6;i++)dive(surface,4,true,eye,true)
 assert.equal(schools().filter(m=>m.visible).length,6)
 for(const {x,y,z} of rings)dive(new T.Vector3(x,y,z),4,true,eye,true)
 assert.deepEqual(rings.map(r=>r.lit),before)
 assert.deepEqual(awards,[])
 const {x,y,z}=rings[0],player=new T.Vector3(x,y,z)
 dive(player,4,true,eye)
 assert.deepEqual(awards,[[name,1,0,false]])
 dive(surface,4,false,new T.Vector3(0,2,0),true)
 assert.ok(scene.children.every(m=>!m.visible))
 dive(player,5,true,eye)
 assert.equal(awards.length,1)
 assert.equal(rings[0].lit,true)
})

test('the Starfall approach shares the swim cycle and only draws nearby schools',()=>{
 const {dive,schools}=reef()
 const p=new T.Vector3(-73,-4,65)
 for(let i=0;i<7;i++)dive(p,i,true,p)
 const route=schools().filter(m=>m.userData.route)
 assert.equal(route.length,7)
 assert.ok(route.some(m=>m.visible)&&route.some(m=>!m.visible))
 for(const m of route){
  assert.equal(m.geometry.attributes.position,schools()[0].geometry.attributes.position)
  assert.ok(m.geometry.drawRange.count<m.geometry.index.count)
 }
 p.set(0,0,0)
 dive(p,8,false,p)
 assert.ok(route.every(m=>!m.visible))
})

test('outer shelf plants and fish return in place and reuse their meshes after travel',()=>{
 const {scene,dive,schools,contacts}=reef()
 const p=new T.Vector3(135,-8,78)
 for(let i=0;i<6;i++)dive(p,i,true,p)
 const plants=()=>scene.children.filter(m=>m.visible&&m.userData.phase!=null).map(m=>m.position.toArray())
 const fish=()=>schools().filter(m=>m.visible&&m.userData.spot)
 const first=plants()
 assert.ok(first.length>15)
 assert.ok(first.some(([x,,z])=>Math.hypot(x-p.x,z-p.z)>39))
 assert.ok(fish().length>0&&fish().length<=6)
 assert.ok(fish().every(m=>m.geometry.attributes.position===schools()[0].geometry.attributes.position))
 p.set(-156,-9,25)
 dive(p,7,true,p)
 assert.notDeepEqual(plants(),first)
 const allocated=scene.children.length
 p.set(135,-8,78)
 dive(p,8,true,p)
 assert.deepEqual(plants(),first)
 assert.equal(scene.children.length,allocated)
 p.set(0,0,0)
 dive(p,9,false,p)
 assert.equal(plants().length+fish().length,0)
 assert.equal(contacts.length,3)
})

test('shelf terrain samples survive short swims and expire after distant travel',()=>{
 let calls=0
 const {dive,scene}=reef(()=>{calls++;return -14})
 const eye=new T.Vector3(145,-8,30)
 for(let i=0;i<6;i++)dive(eye,i,true,eye)
 const plants=()=>scene.children.filter(m=>m.visible&&m.userData.phase!=null).map(m=>m.position.toArray())
 const initial=plants()
 assert.ok(initial.length>0)
 calls=0
 eye.x+=5
 dive(eye,7,true,eye)
 const short=calls
 calls=0
 eye.x-=5
 dive(eye,8,true,eye)
 assert.equal(calls,0)
 assert.deepEqual(plants(),initial)
 eye.x=-145
 dive(eye,9,true,eye)
 calls=0
 eye.x=145
 dive(eye,10,true,eye)
 assert.ok(calls>short*3)
 assert.deepEqual(plants(),initial)
})
