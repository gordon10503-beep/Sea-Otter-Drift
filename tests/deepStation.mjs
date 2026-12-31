import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../three.js'
import {geometryKit} from '../geometry.js'
import {Surfaces} from '../contacts.js'
import {createCameraRig} from '../cameraRig.js'
import {deepStation} from '../deepStation.js'
import {deepNotes} from '../abyss.js'

const V=(...xyz)=>new T.Vector3(...xyz)
const floor=(x,z)=>-35.6+.35*Math.cos(x*.64)*Math.sin(z*.43)
function fixture(){
 const {x,maxY,z}=deepNotes.find(e=>e.id==='deepLog')
 const scene=new T.Scene(),coast=new Surfaces(),pos=V(x,maxY,z)
 const kit=geometryKit(scene,new T.MeshBasicMaterial())
 const station=deepStation({...kit,scene,coast,floor})
 const tick=(t,active,p=pos)=>station.tick(t,active,p)
 const contact=(p,r)=>coast.nearest(p,r)
 const visible=()=>{
  const meshes=[]
  scene.traverseVisible(m=>{if(m.isMesh)meshes.push(m)})
  return meshes
 }
 return {scene,pos,tick,contact,visible,coast}
}

test('deep hydrophone, direct ascent and the lower slip stay accessible before and after activation',()=>{
 const {tick,contact}=fixture()
 for(const active of [false,true]){
  tick(12,active)
  assert.equal(contact(V(-119,-30,121.2),.09)?.kind,'wreck')
  for(let y=-34;y<=0;y+=.25)assert.ok(!contact(V(-119,y,120),1))
  for(let z=119;z<130;z+=.25)assert.ok(!contact(V(-119,-33.5,z),1.14))
  for(let x=-124;x<=-114;x+=.25)assert.ok(!contact(V(x,-30,120),.91))
  for(const x of [-123.41,-114.59])for(const z of [122.07,125.93]){
   assert.ok(contact(V(x+.33,floor(x,z),z),.11),'a foundation reaches the seabed')
  }
 }
})

test('the tracked recorder position permits a full orbit on small phones',()=>{
 const {tick,pos,contact,coast}=fixture()
 tick(1,true)
 const otter=new T.Group()
 otter.position.copy(pos)
 for(const [W,H] of [[320,568],[568,320]]){
  const cam=new T.PerspectiveCamera(55,W/H,.035,323)
  const uniforms={towerFade:{},sight:{value:new T.Vector2()},spine:{value:new T.Vector4()}}
  const rig=createCameraRig({cam,floor,coast,contact,otter,pos,uniforms,byDeck:()=>false,
   ferryContact:()=>false,family:[],tram:{aboard:false,body:new T.Group()}})
  const state={dt:1/60,bob:0,riding:false,diveMode:true,manual:true,tiltBias:0,detour:0,
   yaw:0,frameScale:1,autoFrame:false,zoom:3,prefs:{fx:false},kick:0,speed:0,lensKick:0,baseFov:55,W,H}
  for(let i=0;i<72;i++){
   const orbit=i*Math.PI/36,pitch=.13+.21*Math.sin(orbit)
   for(let j=0;j<15;j++){
    Object.assign(state,rig.place({...state,orbit,pitch}))
    assert.equal(state.orbit,orbit)
    assert.equal(state.pitch,pitch)
    assert.ok(cam.position.toArray().every(Number.isFinite))
    assert.ok(!contact(cam.position,.07))
   }
  }
 }
})

test('the survey dish and meter animate on the simulation clock with bounded reusable geometry',()=>{
 const {tick,visible,scene}=fixture()
 tick(0,false)
 const cold=visible()
 tick(1,true)
 const awake=visible()
 assert.ok(awake.length>cold.length&&awake.length<=5)
 const dish=awake.find(m=>m.position.y>2),meter=awake.at(-1)
 const angle=dish.rotation.x,signal=meter.geometry.attributes.position.array.slice()
 let triangles=0
 for(const m of awake){
  const {index,attributes}=m.geometry
  assert.ok(m.userData.submerged)
  assert.ok(attributes.position.array.every(Number.isFinite))
  assert.equal(attributes.color.count,attributes.position.count)
  assert.ok(index.array.every(n=>n<attributes.position.count))
  triangles+=index.count/3
 }
 assert.ok(triangles<16000)
 for(let i=0;i<=90;i++){
  tick(1+i/6,true)
  const {min,max}=new T.Box3().setFromObject(scene,true)
  assert.ok(min.x>=-125&&max.x<=-113&&min.z>=121&&max.z<=129.5)
 }
 assert.ok(dish.rotation.x>angle+.65)
 assert.notDeepEqual(meter.geometry.attributes.position.array,signal)
 const restored=fixture()
 restored.tick(16,true)
 assert.deepEqual(restored.visible().find(m=>m.position.y>2).rotation.toArray(),dish.rotation.toArray())
 tick(17,true,V(-119,-30,88))
 assert.equal(visible().length,awake.length)
 tick(17,true,V(-119,-30,64))
 assert.ok(visible().length<awake.length)
 tick(18,true,V(0,0,0))
 assert.equal(visible().length,0)
 tick(19,true)
 assert.deepEqual(visible(),awake)
 tick(20,false)
 assert.deepEqual(visible(),cold)
 assert.equal(dish.rotation.x,angle)
})
