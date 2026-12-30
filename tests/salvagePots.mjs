import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../three.js'
import {geometryKit} from '../geometry.js'
import {Surfaces} from '../contacts.js'
import {createCameraRig} from '../cameraRig.js'
import {buildPot} from '../salvagePots.js'

const V=(...args)=>new T.Vector3(...args)
const sites=[
 {id:'deepPot',x:-115,y:-34.58,z:112,hits:4},
 {id:'wreckPot',x:-25,y:-13.22,z:60,hits:3},
 {id:'inletPot',x:128,y:-13.54,z:6,hits:3}
]
function fixture(site){
 const {x,y,z}=site
 const scene=new T.Scene(),coast=new Surfaces()
 const floor=(u,v)=>y-1.03+.19*(u-x)+.12*(v-z)
 const {tick}=buildPot({...geometryKit(scene,new T.MeshBasicMaterial()),scene,coast,floor},site)
 const root=scene.children[0],swimmer=V(x,y,z+.76)
 return {root,coast,tick,swimmer,floor,contact:(p,r)=>coast.nearest(p,r)}
}

test('each submerged lock can be approached and its collision switches once, even off screen',()=>{
 for(const site of sites){
  const {root,coast,tick,swimmer,contact}=fixture(site)
  const {x,y,z,hits}=site,pad=V(x,y,z)
  tick(10,hits-1,-Infinity,swimmer)
  assert.equal(contact(pad,.017)?.kind,'wreck')
  assert.ok(contact(V(x,y,z-1.53),.03))
  for(let h=y;h<0;h+=.25)assert.ok(!contact(V(x,h,z+.76),.64))
  const before=coast.revision
  tick(11,hits,11,swimmer)
  tick(12,hits,11,swimmer)
  assert.equal(coast.revision,before+1)
  assert.ok(!contact(pad,2))
  tick(13,0,-Infinity,V())
  assert.equal(root.visible,false)
  assert.equal(contact(pad,.017)?.kind,'wreck')
  assert.equal(coast.revision,before+2)
  tick(14,hits,-Infinity,V())
  assert.ok(!contact(pad,2))
 }
})

test('the grille falls first, the fish clear the opening, then the lid settles without replay',()=>{
 for(const site of sites){
  const {root,tick,swimmer}=fixture(site)
  const fish=root.getObjectByName('school'),door=root.getObjectByName('grille'),lid=root.getObjectByName('lid')
  const p=fish.geometry.attributes.position
  const meshes=[]
  root.traverse(m=>{if(m.isMesh)meshes.push(m)})
  const buffers=meshes.map(m=>m.geometry.attributes.position)
  assert.ok(meshes.length<=7&&meshes.reduce((s,m)=>s+m.geometry.index.count/3,0)<6500)
  for(const m of meshes){
   const {attributes,index}=m.geometry
   assert.ok(m.userData.submerged&&m.layers.isEnabled(1))
   assert.ok(attributes.position.array.every(Number.isFinite))
   assert.ok(index.array.every(i=>i<attributes.position.count))
   assert.equal(attributes.color.count,attributes.position.count)
  }
  tick(10,0,-Infinity,swimmer)
  const whole=p.array.slice()
  assert.ok(new T.Box3().setFromBufferAttribute(p).max.z<-.15)
  tick(11,1,11,swimmer)
  assert.notDeepEqual(p.array,whole)
  const hit=t=>tick(12+t,site.hits,12,swimmer)
  hit(.56)
  assert.ok(door.rotation.x< -1.45&&lid.position.y===0)
  hit(1.05)
  assert.ok(new T.Box3().setFromBufferAttribute(p).min.z>0)
  hit(1.54)
  assert.ok(lid.position.y<-.62)
  const snapshot=()=>{
   root.updateMatrixWorld(true)
   const result=[p.array.slice()]
   root.traverseVisible(m=>{if(m.isMesh)result.push([...m.matrixWorld.elements])})
   return result
  }
  hit(4)
  const released=snapshot()
  assert.ok(new T.Box3().setFromBufferAttribute(p).min.y>.95)
  hit(5)
  assert.notDeepEqual(p.array,released[0])
  tick(16,site.hits,-Infinity,swimmer)
  assert.deepEqual(snapshot(),released)
  tick(17,site.hits,-Infinity,V(site.x,site.y,site.z+32))
  assert.ok(root.visible&&!fish.visible)
  tick(10,0,-Infinity,swimmer)
  assert.ok(fish.visible&&door.rotation.x===0&&lid.position.y===0)
  assert.deepEqual(p.array,whole)
  meshes.forEach((m,i)=>assert.equal(m.geometry.attributes.position,buffers[i]))
 }
})

test('manual phone cameras orbit the swimmer at the grate before and after release',()=>{
 for(const site of sites){
  const {coast,contact,swimmer:pos,floor,tick}=fixture(site)
  for(const count of [0,site.hits])for(const [W,H] of [[320,568],[568,320]]){
   tick(2,count,-Infinity,pos)
   const cam=new T.PerspectiveCamera(55,W/H,.035,323),otter=new T.Group()
   otter.position.copy(pos)
   const uniforms={towerFade:{},sight:{value:new T.Vector2()},spine:{value:new T.Vector4()}}
   const rig=createCameraRig({coast,cam,floor,contact,otter,pos,uniforms,byDeck:()=>false,
    ferryContact:()=>false,family:[],tram:{aboard:false,body:new T.Group()}})
   const state={dt:1/60,bob:0,riding:false,diveMode:true,manual:true,tiltBias:0,detour:0,
    yaw:0,frameScale:1,autoFrame:false,zoom:3,prefs:{fx:false},kick:0,speed:0,lensKick:0,baseFov:55,W,H}
   for(let i=0;i<36;i++){
    const orbit=i*Math.PI/18,pitch=.19+.31*Math.cos(orbit)
    for(let j=0;j<4;j++)Object.assign(state,rig.place({...state,orbit,pitch}))
    assert.equal(state.orbit,orbit)
    assert.equal(state.pitch,pitch)
    assert.ok(cam.position.toArray().every(Number.isFinite))
    // With the swimmer closer than the manual 1.42 m boom, the foreground
    // mask protects the otter on the inside portion of the orbit.
    assert.ok(uniforms.sight.value.x>=1.419&&uniforms.sight.value.y>0)
    assert.ok(uniforms.spine.value.toArray().every(Number.isFinite))
    if(count===site.hits)assert.ok(!contact(cam.position,.07))
   }
  }
 }
})
