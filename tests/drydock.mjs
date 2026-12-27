import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../three.js'
import {V} from '../math.js'
import {geometryKit} from '../geometry.js'
import {Surfaces} from '../contacts.js'
import {createCameraRig} from '../cameraRig.js'
import {buildYard,shedSite} from '../drydock.js'

const approach=V(127.39,0,54.6)
function fixture(){
 const scene=new T.Scene(),coast=new Surfaces(),floor=()=>-15
 const kit={...geometryKit(scene,new T.MeshBasicMaterial()),scene,T,coast,floor,
  wave:(x,z)=>.014*Math.sin(x+z)}
 const {tick}=buildYard(kit)
 const boat=coast.moving[0].mesh
 const snapshot=()=>{
  let triangles=0,draws=0
  scene.traverseVisible(m=>{
   if(!m.geometry)return
   triangles+=m.geometry.index.count/3
   draws++
  })
  return {triangles,draws}
 }
 return {scene,coast,floor,boat,tick,snapshot}
}

test('Driftwood Yard has a clear through-slip and a reachable split timber, with or without the roof',()=>{
 const {coast,boat,tick,snapshot}=fixture()
 const contact=(p,r)=>coast.nearest(p,r)
 const checkSlip=()=>{
  for(let x=124;x<=140;x+=.25)for(const y of [0,-3.2]){
   assert.ok(!contact(V(x,y,57),1.25))
  }
 }
 checkSlip()
 assert.ok(!contact(approach,.35))
 const face=contact(approach.clone().setY(shedSite.y),.72)
 assert.equal(face.kind,'wood')
 assert.ok(face.point.distanceTo(shedSite)<.01)
 const initial=boat.position.clone(),normal=snapshot()
 tick(5,16,4,approach)
 assert.ok(boat.position.y<initial.y)
 assert.ok(snapshot().triangles>normal.triangles)
 assert.equal(coast.revision,0)
 tick(8.5,18,8,approach)
 assert.ok(boat.position.y>0&&boat.position.y<1.5)
 assert.equal(contact(approach,.72),undefined)
 assert.equal(coast.revision,1)
 tick(16,18,8,approach)
 checkSlip()
 assert.ok(Math.abs(boat.position.y)<.05)
 assert.ok(boat.position.distanceTo(V(123.7,0,60.4))<.05)
 assert.equal(contact(boat.position.clone().add(V(0,.42,0)),.08)?.moving,boat)
 assert.equal(contact(V(128.48,-2,54.4),.08)?.kind,'wood')
 assert.equal(coast.revision,1)
 tick(21,0,-Infinity,approach)
 assert.equal(coast.revision,2)
 assert.equal(contact(approach,.72)?.kind,'wood')
 assert.deepEqual(boat.position,initial)
 assert.deepEqual(snapshot(),normal)
})

test('the dory falls, rights itself and drifts at the same rate across frame rates and save restores',()=>{
 function sample(rate){
  const {tick,boat}=fixture(),path=[]
  for(let n=0;n<=8*rate;n++){
   tick(7+n/rate,shedSite.hits,7,approach)
   if(n%(rate/10)===0)path.push([...boat.position.toArray(),...boat.quaternion.toArray()])
  }
  tick(38,shedSite.hits,7,approach)
  boat.updateMatrixWorld()
  const settled=boat.matrixWorld.clone()
  tick(38,shedSite.hits,-Infinity,approach)
  boat.updateMatrixWorld()
  assert.deepEqual(boat.matrixWorld,settled)
  return path
 }
 const slow=sample(30)
 assert.deepEqual(sample(120),slow)
 assert.ok(slow.some(([x,y])=>y<-.2&&x>131))
 assert.ok(slow.some(([x,y])=>y>.1&&x<131.99))
})

test('the yard reuses its parts, drops detail at distance and hides the moving hull when culled',()=>{
 const {scene,coast,boat,tick,snapshot}=fixture()
 const meshes=[]
 scene.traverse(m=>{
  if(!m.geometry)return
  const {attributes,index}=m.geometry
  assert.ok(attributes.position.array.every(Number.isFinite))
  assert.ok(index.array.every(i=>i<attributes.position.count))
  meshes.push(m.geometry)
 })
 for(let i=0;i<120;i++){
  tick(11+i/30,18,11,approach)
  const {draws,triangles}=snapshot()
  assert.ok(draws<25&&triangles<25000)
 }
 tick(19,0,-Infinity,V(70,0,57))
 assert.ok(snapshot().triangles<7000)
 tick(20,0,-Infinity,V(0,0,0))
 assert.equal(snapshot().draws,0)
 assert.equal(boat.visible,false)
 tick(21,0,-Infinity,approach)
 const active=[]
 scene.traverse(m=>{if(m.geometry)active.push(m.geometry)})
 assert.deepEqual(active,meshes)
 assert.equal(coast.moving.length,1)
})

test('a held photograph clears the wheel, the cradle and the resurfaced boat in both phone orientations',()=>{
 const {coast,floor,tick}=fixture()
 const contact=(p,r)=>coast.nearest(p,r)
 for(const [pos,count] of [[approach,0],[V(132,0,57),17],[V(121,0,61.4),18]]){
  tick(32,count,-Infinity,pos)
  for(const [W,H] of [[320,568],[568,320]]){
   const cam=new T.PerspectiveCamera(55,W/H,.035,323),otter=new T.Group()
   otter.position.copy(pos)
   const uniforms={towerFade:{},sight:{value:new T.Vector2()},spine:{value:new T.Vector4()}}
   const rig=createCameraRig({coast,cam,floor,contact,otter,pos,uniforms,byDeck:()=>false,
    ferryContact:()=>false,family:[],tram:{aboard:false,body:new T.Group()}})
   const state={dt:1/60,bob:0,riding:false,diveMode:false,manual:true,tiltBias:0,detour:0,
    yaw:0,frameScale:1,autoFrame:false,zoom:3,prefs:{fx:false},kick:0,speed:0,lensKick:0,baseFov:55,W,H}
   for(let i=0;i<48;i++){
    const orbit=i*Math.PI/24
    for(let j=0;j<6;j++)Object.assign(state,rig.place({...state,orbit,pitch:.27+.18*Math.cos(orbit)}))
    assert.equal(state.orbit,orbit)
    assert.ok(cam.position.toArray().every(Number.isFinite))
    assert.ok(!contact(cam.position,.07))
   }
  }
 }
})
