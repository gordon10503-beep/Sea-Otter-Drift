import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../three.js'
import {geometryKit} from '../geometry.js'
import {Surfaces} from '../contacts.js'
import {groundHeight,coastModels,allIsles} from '../coast.js'
import {estuary,joSite} from '../estuary.js'

function fixture(){
 const scene=new T.Scene(),coast=new Surfaces()
 const kit=geometryKit(scene,new T.MeshBasicMaterial({side:T.DoubleSide}))
 // Use the real contours, including irregular rock overhangs at the falls.
 const floor=(x,z)=>groundHeight(x,z,-12)
 const nature=coastModels({...kit,coast,floor,gl:false})
 for(const [i,isle] of allIsles.entries()){
  if(isle[0]>130&&Math.abs(isle[1])<36)nature.grove(isle,i)
 }
 const first=scene.children.length
 const inlet=estuary({...kit,scene,coast,nature,floor,wave:()=>0})
 const models=scene.children.slice(first)
 function tick(x,z,time=1){
  inlet.tick(1/60,time,new T.Vector3(x,0,z))
  scene.updateMatrixWorld()
 }
 return {scene,coast,floor,tick,models}
}

test('Cedar Inlet keeps both directions of the leaf run, boat slip and through-truss bridge open',()=>{
 const {coast,floor}=fixture()
 const p=new T.Vector3()
 for(let x=138;x<=178;x+=.25)for(let z=-4.5;z<=4.5;z+=.5){
  assert.ok(floor(x,z)<-1.4)
  assert.ok(!coast.nearest(p.set(x,0,z),.88))
  assert.ok(!coast.nearest(p.set(x,-1,z),.44))
 }
 for(let z=-4;z<=4;z+=.2)assert.ok(!coast.nearest(p.set(171,2.46,z),.77))
 assert.equal(coast.nearest(p.set(171,3.62,0),.3)?.kind,'wood')
 assert.ok(!coast.nearest(p.set(joSite.x,0,joSite.z),.91))
 assert.equal(coast.nearest(p.set(156.145,0,-5.9),.13)?.kind,'ladder')
 for(let z=-4;z>=-11.5;z-=.2)assert.ok(!coast.nearest(p.set(160.5,0,z),.46))
})

test('the falling curtain leaves a swimmable recess with an unobstructed view of both carvings',()=>{
 const {scene,coast,tick}=fixture()
 const p=new T.Vector3()
 for(let x=177;x<183.6;x+=.1)assert.ok(!coast.nearest(p.set(x,0,0),.84))
 tick(183.5,0)
 const eye=p.set(182.67,.71,0)
 for(const y of [.6,1.05,1.45])for(const z of [-.79,0,.79]){
  const ray=new T.Raycaster(eye,new T.Vector3(184.36,y,z).sub(eye).normalize())
  const hit=ray.intersectObject(scene,true)[0]
  assert.ok(hit&&Math.abs(hit.point.x-184.36)<.085)
 }
})

test('Cedar scenery animates in place with bounded meshes and culls outside the inlet',()=>{
 const {models,tick}=fixture()
 const meshes=[]
 for(const model of models)model.traverse(m=>{if(m.isMesh)meshes.push(m)})
 const points=meshes.map(m=>m.geometry.attributes.position)
 assert.ok(meshes.length<=20)
 assert.ok(meshes.reduce((n,m)=>n+m.geometry.index.count/3,0)<30000)
 tick(162,0)
 const pose=meshes.map(m=>m.matrixWorld.clone())
 const vertices=points.map(a=>a.array.slice())
 for(let i=0;i<60;i++)tick(162,0,1+i/60)
 assert.ok(points.some((a,i)=>a.array.some((v,j)=>v!==vertices[i][j])))
 assert.ok(meshes.some((m,i)=>!m.matrixWorld.equals(pose[i])))
 for(const [i,m] of meshes.entries()){
  assert.equal(m.geometry.attributes.position,points[i])
  assert.ok(points[i].array.every(Number.isFinite))
 }
 tick(0,0)
 assert.ok(models.every(model=>!model.visible))
 tick(183,0)
 assert.ok(models.some(model=>model.visible))
})
