import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../three.js'
import {geometryKit} from '../geometry.js'
import {Surfaces} from '../contacts.js'
import {V} from '../math.js'
import {trenchDepth} from '../trench.js'
import {starGrotto} from '../starGrotto.js'
import {createCameraRig} from '../cameraRig.js'

const floor=(x,z)=>trenchDepth(x,z,-16)
const centre=V(-126,-30,114)
function fixture(){
 const scene=new T.Scene(),coast=new Surfaces()
 const {tick}=starGrotto({...geometryKit(scene),scene,coast,floor})
 const meshes=()=>{
  const all=[]
  scene.traverseVisible(m=>{if(m.isMesh)all.push(m)})
  return all
 }
 return {scene,coast,tick,meshes}
}

test('the grotto has open ends, an unobstructed 4.6 m swim and an open chimney between its two roofs',()=>{
 const {coast}=fixture()
 for(let z=104;z<=123;z+=.125){
  assert.equal(coast.nearest(V(-126,-30,z),2.3),undefined)
  for(let x=-128.3;x<=-123.7;x+=.2){
   assert.ok(floor(x,z)<-32.3)
   for(const y of [-32.3,-30,-27.7])assert.equal(coast.nearest(V(x,y,z),.03),undefined)
  }
 }
 for(let y=-30;y<0;y+=.2)for(const z of [105,114,122]){
  assert.equal(coast.nearest(V(-126,y,z),1.7),undefined)
 }
 for(const z of [110,118])assert.equal(coast.nearest(V(-126,-26,z),1.4)?.kind,'rock')
})

test('phone orbits at both spans and the exit remain outside the rock',()=>{
 const {coast}=fixture()
 const contact=(p,r)=>coast.nearest(p,r)
 for(const [W,H] of [[320,568],[568,320]])for(const z of [110,114,118]){
  const pos=V(-126,-30,z),cam=new T.PerspectiveCamera(55,W/H,.035,323),otter=new T.Group()
  otter.position.copy(pos)
  const uniforms={towerFade:{},sight:{value:new T.Vector2()},spine:{value:new T.Vector4()}}
  const rig=createCameraRig({coast,cam,floor,contact,otter,pos,uniforms,byDeck:()=>false,
   ferryContact:()=>false,family:[],tram:{aboard:false,body:new T.Group()}})
  const state={dt:1/60,bob:0,riding:false,diveMode:true,manual:true,tiltBias:0,detour:0,
   yaw:0,frameScale:1,autoFrame:false,zoom:3,prefs:{fx:false},kick:0,speed:0,lensKick:0,baseFov:55,W,H}
  for(let i=0;i<36;i++){
   const orbit=i*Math.PI/18
   for(let j=0;j<4;j++)Object.assign(state,rig.place({...state,orbit,pitch:.24+.53*Math.sin(orbit)}))
   assert.equal(state.orbit,orbit)
   assert.ok(cam.position.toArray().every(Number.isFinite)&&!contact(cam.position,.07))
  }
 }
})

test('comb jellies drift on simulation time, plumes answer the swimmer and all buffers survive culling',()=>{
 const {scene,meshes,tick}=fixture()
 tick(3,false,centre)
 const all=meshes(),geometries=all.map(m=>m.geometry)
 const energy=()=>all.reduce((sum,m)=>sum+m.geometry.attributes.color.array.reduce((s,c)=>s+c,0),0)
 const near=energy()
 tick(3,false,V(-110,-30,114))
 assert.ok(energy()<near)
 tick(3,true,centre)
 assert.ok(energy()>near)
 assert.ok(geometries.reduce((n,g)=>n+g.index.count/3,0)<21000&&all.length<=10)
 for(const m of all){
  const {attributes,index}=m.geometry
  assert.ok(attributes.position.array.every(Number.isFinite))
  assert.ok(attributes.color.array.every(Number.isFinite))
  assert.ok(index.array.every(i=>i<attributes.position.count))
  assert.ok(m.userData.submerged&&m.layers.isEnabled(1))
 }
 const before=all.map(m=>m.position.clone())
 for(let i=0;i<=90;i++){
  tick(3+i/30,true,centre)
  const {min,max}=new T.Box3().setFromObject(scene,true)
  assert.ok(min.x>=-133&&max.x<=-122&&min.z>=107&&max.z<=120,JSON.stringify({min,max}))
 }
 assert.ok(all.some((m,i)=>m.position.distanceTo(before[i])>.1))
 tick(7,true,V(-80,-20,100))
 assert.equal(meshes().length,all.length)
 tick(7,true,V(-60,-20,100))
 assert.equal(meshes().length,1)
 tick(8,true,V(0,0,0))
 assert.equal(meshes().length,0)
 tick(3,true,centre)
 assert.ok(meshes().every((m,i)=>m.geometry===geometries[i]&&m.position.equals(before[i])))
})
