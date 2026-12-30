import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from '../three.js'
import {geometryKit} from '../geometry.js'
import {harborSeal} from '../harborSeal.js'

const site={x:131,y:-.34,z:4.5}
const player=new Vector3(site.x,0,site.z+2)
const range=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
function fixture(){
 const scene=new Scene()
 const seal=harborSeal({...geometryKit(scene),scene,wave:()=>.012},site)
 const meshes=[]
 seal.body.traverse(m=>{if(m.isMesh)meshes.push(m)})
 return {...seal,meshes}
}

test('the returning seal surfaces once recovered and swims locally with reusable geometry',()=>{
 const {tick,body,meshes}=fixture()
 tick(0,-1,player,Infinity)
 assert.equal(body.visible,false)
 tick(0,0,player,Infinity)
 assert.ok(body.position.y<-.7)
 let triangles=0,deep=0,high=-Infinity
 for(const mesh of meshes){
  const {index,attributes}=mesh.geometry
  triangles+=index.count/3
  assert.ok(attributes.position.array.every(Number.isFinite))
  assert.ok(index.array.every(i=>i<attributes.position.count))
  assert.equal(attributes.color.count,attributes.position.count)
  if(attributes.strand)assert.equal(attributes.coatNormal.count,attributes.position.count)
 }
 assert.ok(triangles<10000&&meshes.length<=10)
 const spine=meshes[0].geometry.attributes.position,rest=spine.array.slice()
 for(let j=0;j<360;j++){
  tick(1+j/20,Infinity,player,Infinity)
  assert.ok(body.visible&&range(body.position,site)<=3)
  deep=Math.min(deep,body.position.y);high=Math.max(high,body.position.y)
 }
 assert.ok(deep<-.5&&high>-.2)
 assert.equal(spine,meshes[0].geometry.attributes.position)
 assert.notDeepEqual(spine.array,rest)
 tick(20,Infinity,new Vector3(0,0,0),Infinity)
 assert.equal(body.visible,false)
})

test('an invitation brings the seal up to face the otter, with room for a photograph',()=>{
 for(const [p,yaw] of [[player,undefined],[player,Math.PI/2],[new Vector3(131,0,8.5),Math.PI]]){
  const {body,tick}=fixture()
  tick(0,Infinity,p,Infinity)
  for(let j=1;j<=300;j++){
   const before=body.position.clone()
   tick(j/60,Infinity,p,j/60,yaw)
   assert.ok(range(body.position,site)<=4&&range(body.position,before)<.046)
  }
  const nose=body.localToWorld(new Vector3(0,.05,-.38))
  assert.ok(nose.y>.15&&range(nose,p)<range(body.position,p))
  assert.ok(Math.abs(range(body.position,p)-1.73)<.01)
  if(yaw===Math.PI/2)assert.ok(body.position.x<p.x-1.7)
  tick(11,Infinity,p,11,yaw)
  assert.ok(range(body.position,site)<3)
 }
})
