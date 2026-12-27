import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../three.js'
import {geometryKit} from '../geometry.js'
import {Surfaces} from '../contacts.js'
import {createCameraRig} from '../cameraRig.js'
import {coastModels} from '../coast.js'
import {estuary,joSite} from '../estuary.js'
import {researchIsland,stationPages} from '../researchIsland.js'
import {fixtureSites,buildFitting} from '../fittings.js'

const point=(x,y,z)=>new T.Vector3(x,y,z)
function fixture(scenery=false){
 const scene=new T.Scene(),coast=new Surfaces(),floor=()=>-12
 const kit={...geometryKit(scene,new T.MeshBasicMaterial()),scene,coast,floor,wave:()=>.042}
 if(scenery){
  estuary({...kit,nature:coastModels({...kit,gl:false})})
  researchIsland({...kit,book:{has:()=>false}})
 }
 const fittings=fixtureSites.map(site=>{
  const model=buildFitting(kit,site),root=scene.children.at(-1)
  const {x,y,z}=site
  return {...site,root,tick:model.tick,pad:point(x,y,z),swimmer:point(x,0,z+.72)}
 })
 return {scene,coast,floor,fittings}
}

test('the three strike plates are reachable in place, release contacts and reset independently',()=>{
 const {coast,fittings}=fixture(true)
 assert.equal(fittings.length,3)
 for(const f of fittings){
  const {hits,pad,swimmer,tick}=f
  const revision=coast.revision
  tick(1,hits-1,1,swimmer)
  assert.equal(coast.nearest(pad,.025)?.kind,f.kind)
  assert.ok(!coast.nearest(swimmer,.64))
  assert.equal(coast.revision,revision)
  tick(2,hits,2,swimmer)
  assert.equal(coast.revision,revision+1)
  assert.ok(!coast.nearest(pad,.15))
  for(const other of fittings)if(f!==other)assert.equal(coast.nearest(other.pad,.025)?.kind,other.kind)
  tick(2.43,hits,2,swimmer)
  tick(2.77,hits,2,swimmer)
  assert.ok(!coast.nearest(swimmer,.64))
  assert.equal(coast.revision,revision+1)
  tick(3,0,null,point(0,0,0))
  assert.equal(coast.revision,revision+2)
  assert.equal(coast.nearest(pad,.025)?.kind,f.kind)
  assert.equal(f.root.visible,false)
 }
 // Leaf run, flooded slip, truss, naturalist and both research actions.
 const clear=(x,y,z,r)=>assert.ok(!coast.nearest(point(x,y,z),r))
 for(let x=138;x<=178;x+=.25)for(const z of [-4.5,0,4.5])clear(x,0,z,.88)
 for(let z=-4;z>=-11.5;z-=.2)clear(160.5,0,z,.46)
 for(let z=-4;z<=4;z+=.2)clear(171,2.46,z,.77)
 clear(joSite.x,0,joSite.z,.91)
 for(const {x,z,maxY} of stationPages)clear(x,maxY,z,.33)
 for(let z=-100;z<=-88;z+=.25)for(const y of [0,-4.2])clear(-122,y,z,1.46)
})

test('fittings reuse geometry through recoil, fall, splash and floating debris with no replay on reload',()=>{
 const {scene,fittings}=fixture()
 for(const {root,tick,swimmer,hits} of fittings){
  const meshes=[]
  root.traverse(m=>{if(m.isMesh)meshes.push(m)})
  assert.ok(meshes.length<=10)
  const buffers=meshes.map(m=>m.geometry.attributes.position)
  const pose=(t,n,last)=>{
   tick(t,n,last,swimmer)
   scene.updateMatrixWorld()
   const result=[]
   root.traverseVisible(m=>{
    if(m.isMesh){
     assert.ok(m.matrixWorld.elements.every(Number.isFinite))
     result.push([...m.matrixWorld.elements])
    }
   })
   return result
  }
  const whole=pose(1,0,null)
  assert.ok(pose(1.05,1,1).length>whole.length)
  const strained=pose(2,hits-1,1)
  assert.notDeepEqual(whole,strained)
  const splash=pose(3.67,hits,3)
  assert.ok(splash.length>pose(4.46,hits,3).length)
  assert.notDeepEqual(pose(4.46,hits,3),pose(4.86,hits,3))
  for(let i=0;i<40;i++)pose(3+i/60,hits,3)
  assert.deepEqual(pose(3.67,hits,3),splash)
  const bare=pose(10,hits,3)
  assert.equal(bare.length,1)
  assert.deepEqual(pose(0,hits,null),bare)
  assert.deepEqual(pose(1,0,null),whole)
  for(const [i,m] of meshes.entries()){
   assert.equal(m.geometry.attributes.position,buffers[i])
   assert.ok(buffers[i].array.every(Number.isFinite))
   assert.ok(m.geometry.index.array.every(v=>v<buffers[i].count))
  }
 }
})

test('both phone orientations retain manual camera clearance at every fitting',()=>{
 const {coast,floor,fittings}=fixture(true)
 const contact=(p,r)=>coast.nearest(p,r)
 for(const {swimmer:pos} of fittings)for(const [W,H] of [[320,568],[568,320]]){
  const cam=new T.PerspectiveCamera(55,W/H,.035,323),otter=new T.Group()
  otter.position.copy(pos)
  const uniforms={towerFade:{},sight:{value:new T.Vector2()},spine:{value:new T.Vector4()}}
  const rig=createCameraRig({coast,cam,floor,contact,otter,pos,uniforms,byDeck:()=>false,
   ferryContact:()=>false,family:[],tram:{aboard:false,body:new T.Group()}})
  const state={dt:1/60,bob:0,riding:false,diveMode:false,manual:true,tiltBias:0,detour:0,
   yaw:0,frameScale:1,autoFrame:false,zoom:3,prefs:{fx:false},kick:0,speed:0,lensKick:0,baseFov:55,W,H}
  for(let i=0;i<36;i++){
   const orbit=i*Math.PI/18
   for(let j=0;j<15;j++)Object.assign(state,rig.place({...state,orbit,pitch:.27+.18*Math.cos(orbit)}))
   assert.equal(state.orbit,orbit)
   assert.ok(cam.position.toArray().every(Number.isFinite))
   assert.ok(!contact(cam.position,.07))
  }
 }
})
