import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../three.js'
import {geometryKit} from '../geometry.js'
import {Surfaces} from '../contacts.js'
import {createCameraRig} from '../cameraRig.js'
import {openJournal} from '../journal.js'
import {researchIsland,stationPages} from '../researchIsland.js'

const point=(x,y,z)=>new T.Vector3(x,y,z)
const [starter,cage]=stationPages.map(e=>point(e.x,e.maxY,e.z))
function fixture(saved){
 const scene=new T.Scene(),coast=new Surfaces(),floor=()=>-13
 const kit=geometryKit(scene,new T.MeshBasicMaterial())
 const book=openJournal({entries:stationPages,read:()=>saved,write:(_,value)=>{saved=value;return true}})
 const log=[]
 const sound={surveySignal:()=>log.push('ping'),collect:()=>log.push('repair')}
 const station=researchIsland({...kit,book,coast,floor,sound,notice:()=>{}})
 const tick=(t,p=starter)=>station.tick(1/60,t,p)
 return {scene,coast,book,log,station,tick,save:()=>saved,floor}
}

test('both Breakwater repairs work independently and persist through collection and reload',()=>{
 for(const [first,second] of [[starter,cage],[cage,starter]]){
  const {station,book,tick,save,log}=fixture()
  tick(12,first)
  assert.equal(book.waiting(),0)
  assert.equal(station.prompt(starter),'Tug starter ring')
  assert.equal(station.prompt(cage),'Free hydrophone')
  assert.ok(station.perform(first))
  assert.equal(station.perform(first),false)
  assert.deepEqual(log,['repair'])
  assert.equal(book.waiting(),1)
  const entry=book.nextPage()
  assert.ok(station.inReach(entry,first))
  assert.ok(!station.inReach(entry,second))
  assert.ok(!station.inReach(entry,point(first.x,first.y,-93)))
  assert.equal(station.prompt(point(first.x,first.y,-85)),null)
  assert.equal(station.perform(point(first.x,first.y,-85)),false)
  assert.deepEqual(save().found,[])
  const reload=fixture(save())
  reload.tick(1,second)
  assert.equal(reload.station.prompt(first),null)
  assert.ok(reload.station.perform(second))
  reload.tick(6,cage)
  assert.equal(reload.book.waiting(),2)
  assert.equal(reload.station.prompt(cage),null)
  for(const {id} of stationPages)assert.equal(reload.book.collect(id).id,id)
  assert.equal(reload.station.prompt(cage),'Ping the bay')
  assert.ok(reload.station.perform(cage))
  assert.equal(reload.station.perform(cage),false)
  assert.deepEqual(reload.log,['ping','ping'])
  assert.equal(reload.book.waiting(),0)
  reload.tick(9,cage)
  assert.equal(reload.station.prompt(cage),'Ping the bay')
  assert.equal(reload.book.reset(),null)
  reload.tick(10)
  assert.equal(reload.station.prompt(starter),'Tug starter ring')
  assert.equal(reload.station.prompt(cage),'Free hydrophone')
 }
})

test('the station has an open channel and camera clearance around its interaction points',()=>{
 const {coast,floor}=fixture()
 const contact=(p,r)=>coast.nearest(p,r)
 for(let z=-100;z<=-88;z+=.25){
  assert.ok(!contact(point(-122,0,z),1.46))
  assert.ok(!contact(point(-122,-4.2,z),1.46))
 }
 assert.equal(contact(point(-118,0,-92.52),.35)?.kind,'wood')
 assert.equal(contact(point(-124.65,-.36,-91.85),.1)?.kind,'ladder')
 assert.equal(contact(point(-126,-4.2,-91.59),.12)?.kind,'ladder')
 for(const [W,H] of [[320,568],[568,320]])for(const pos of [starter,cage,point(-122,0,-96)]){
  assert.ok(!contact(pos,.33))
  const cam=new T.PerspectiveCamera(55,W/H,.035,323),otter=new T.Group()
  otter.position.copy(pos)
  const uniforms={towerFade:{},sight:{value:new T.Vector2()},spine:{value:new T.Vector4()}}
  const rig=createCameraRig({coast,cam,floor,contact,otter,pos,uniforms,byDeck:()=>false,
   ferryContact:()=>false,family:[],tram:{aboard:false,body:new T.Group()}})
  const state={dt:1/60,bob:0,riding:false,diveMode:pos.y<0,manual:true,tiltBias:0,detour:0,
   yaw:0,frameScale:1,autoFrame:false,zoom:3,prefs:{fx:false},kick:0,speed:0,lensKick:0,baseFov:55,W,H}
  // A fast drag can cross a pile while the boom contracts. The underwater
  // mask protects those frames. A held photograph must clear the pile.
  for(const hold of [1,15])for(let i=0;i<90;i++){
   const orbit=i*Math.PI/45
   for(let j=0;j<hold;j++)Object.assign(state,rig.place({...state,orbit,pitch:.27+.18*Math.cos(orbit)}))
   assert.equal(state.orbit,orbit)
   assert.ok(cam.position.toArray().every(Number.isFinite))
   if(contact(cam.position,.07)){
    assert.ok(hold===1&&pos.y<0)
    assert.ok(uniforms.sight.value.x>1&&uniforms.sight.value.y>0)
   }
  }
 }
})

test('station mechanisms animate, reuse geometry, and disappear out of range',()=>{
 const {station,scene,tick}=fixture()
 const meshes=[...scene.children]
 const visible=()=>meshes.filter(m=>m.visible)
 for(const mesh of meshes){
  const {attributes,index}=mesh.geometry
  assert.ok(attributes.position.array.every(Number.isFinite))
  assert.ok(index.array.every(v=>v<attributes.position.count))
 }
 const handle=meshes.find(m=>m.position.x===-116)
 const net=meshes.find(m=>m.position.x===-126&&m.visible)
 const radar=meshes.find(m=>m.position.y>8)
 const y=handle.position.y,angle=radar.rotation.y
 station.perform(starter)
 tick(.5)
 assert.ok(handle.position.y<y-.25)
 tick(1)
 assert.equal(handle.position.y,y)
 station.perform(cage)
 tick(1.6,cage)
 assert.ok(net.visible&&net.position.y>cage.y)
 tick(4,cage)
 assert.ok(!net.visible)
 assert.notEqual(radar.rotation.y,angle)
 tick(5,point(-122,0,-36))
 assert.ok(visible().length<=4)
 tick(6,point(0,0,0))
 assert.equal(visible().length,0)
 tick(7,cage)
 assert.deepEqual(scene.children,meshes)
 assert.ok(visible().length>4&&!net.visible)
})
