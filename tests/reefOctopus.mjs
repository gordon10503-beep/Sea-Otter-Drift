import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../three.js'
import {geometryKit} from '../geometry.js'
import {Surfaces} from '../contacts.js'
import {reefOctopus} from '../reefOctopus.js'

const site={x:-28,z:59},bed=-15.36
// Wreck Reef rises sharply eastward, then levels out toward the swimmer.
const floor=(x,z)=>bed+.48*(x-site.x)+.335*(z-site.z)-.115*(z-site.z)**2
const swimmer=new T.Vector3(site.x,bed+1.12,site.z+1.9)
function fixture(){
 const scene=new T.Scene(),coast=new Surfaces()
 const {tick,body}=reefOctopus({...geometryKit(scene,new T.MeshBasicMaterial()),T,scene,floor,coast},site)
 function visible(){
  const list=[]
  scene.traverseVisible(m=>{if(m.isMesh)list.push(m)})
  return list
 }
 const arms=body.getObjectByName('arms')
 const pose=(t,age,call=Infinity)=>{
  tick(t,age,swimmer,call)
  scene.updateMatrixWorld()
  return [body.matrixWorld.toArray(),arms.geometry.attributes.position.array.slice()]
 }
 return {scene,coast,body,tick,visible,arms,pose}
}

test('the buried helmet stays on the slope and leaves the rescue route free',()=>{
 const {scene,coast,body,tick,visible}=fixture()
 tick(11,-1,swimmer,Infinity)
 assert.equal(body.visible,false)
 const relic=visible()
 assert.equal(relic.length,2)
 assert.equal(relic[0].parent.position.y,floor(site.x,site.z))
 scene.updateMatrixWorld()
 const {min,max}=new T.Box3().setFromObject(relic[0],true)
 assert.ok(min.y<bed&&max.y>bed+.9)
 tick(12,Infinity,swimmer,1.3)
 assert.ok(body.visible)
 const meshes=visible()
 assert.ok(meshes.length<=5)
 assert.ok(meshes.reduce((sum,m)=>sum+m.geometry.index.count/3,0)<16000)
 for(const m of meshes){
  const {attributes,index}=m.geometry
  assert.ok(m.layers.isEnabled(1)&&m.userData.submerged)
  assert.ok(attributes.position.array.every(Number.isFinite)&&attributes.color.array.every(Number.isFinite))
  assert.equal(attributes.color.count,attributes.position.count)
  assert.ok(index.array.every(k=>k<attributes.position.count))
 }
 for(let i=0;i<=100;i++){
  tick(i/6,Infinity,swimmer,i/6)
  const {min,max}=new T.Box3().setFromObject(scene,true)
  assert.ok(min.x>=site.x-1.5&&max.x<=site.x+1.5)
  assert.ok(min.z>=site.z-1.5&&max.z<=site.z+1.5)
 }
 assert.equal(coast.grid.size,0)
 assert.equal(coast.moving.length,0)
 tick(20,Infinity,new T.Vector3(-28,bed,89),Infinity)
 assert.deepEqual(visible(),relic)
 tick(21,Infinity,new T.Vector3(),Infinity)
 assert.equal(visible().length,0)
 tick(22,Infinity,swimmer,Infinity)
 assert.deepEqual(visible(),meshes)
})

test('the octopus unfurls once, lifts a curling arm on Call and holds still for photos',()=>{
 const {pose,body,arms}=fixture()
 const attr=arms.geometry.attributes.position
 const reach=()=>new T.Box3().setFromBufferAttribute(attr)
 pose(1,1)
 const tucked=reach(),start=body.position.z
 pose(7,7)
 const rest=reach()
 assert.ok(body.position.z>start+.23&&rest.max.x>tucked.max.x+.38)
 const idle=pose(8,Infinity)
 assert.deepEqual(pose(8,8),idle)
 assert.notDeepEqual(pose(9,Infinity)[1],idle[1])
 const photo=pose(8,Infinity,1.4)
 assert.ok(reach().max.y>rest.max.y+.38)
 const version=attr.version
 assert.deepEqual(pose(8,Infinity,1.4),photo)
 assert.equal(attr.version,version)
 assert.notDeepEqual(pose(8.5,Infinity,1.9)[1],photo[1])
 for(let i=0;i<90;i++)pose(8+i/30,Infinity,1.4+i/30)
 assert.deepEqual(pose(8,Infinity,1.4),photo)
 assert.deepEqual(pose(8,Infinity,7),idle)
 assert.equal(arms.geometry.attributes.position,attr)
})
