import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../three.js'
import {geometryKit} from '../geometry.js'
import {seaGarden} from '../seagarden.js'
import {trenchDepth} from '../trench.js'

const sites=[
 {id:'wreckPot',x:-28,z:59,gate:[-25,60]},
 {id:'inletPot',x:131,z:4.5,gate:[128,6]},
 {id:'deepPot',x:-113,z:117,gate:[-115,112]}
]
const floor=(x,z)=>trenchDepth(x,z,-12+.26*Math.sin(x)+.17*Math.cos(z))
function fixture(site){
 const scene=new T.Scene(),p={x:site.x,y:floor(site.x,site.z)+1,z:site.z}
 const {tick}=seaGarden({T,scene,...geometryKit(scene),floor},site)
 const root=scene.children[0]
 const visible=()=>root.visible?root.children.filter(m=>m.visible):[]
 return {root,p,tick,visible}
}
const coords=m=>m.geometry.attributes.position.array

test('empty gardens grow for eight seconds and a return visit restores the same habitat',()=>{
 for(const site of sites){
  const {root,tick,visible,p}=fixture(site)
  tick(1,-1,p)
  const [rocks,urchins]=visible()
  assert.equal(visible().length,2)
  tick(1,2,p)
  assert.equal(visible().length,3)
  const plants=visible().at(-1),young=coords(plants).slice()
  tick(1,8,p)
  assert.ok(rocks.visible&&!urchins.visible&&plants.visible)
  assert.notDeepEqual(coords(plants),young)
  const full=coords(plants).slice()
  tick(1,-1,p)
  assert.ok(urchins.visible&&!plants.visible)
  tick(1,Infinity,p)
  assert.deepEqual(coords(plants),full)
  tick(1,Infinity,{...p,x:p.x+46})
  assert.equal(visible().length,0)
  assert.equal(root.children.length,4)
  assert.ok(root.children.every(m=>m.layers.mask===2&&m.userData.submerged))
  assert.ok(root.children.reduce((s,m)=>s+m.geometry.index.count/3,0)<11500)
 }
})

test('reef clearances, Mica route and the school’s response to Call remain distinct',()=>{
 for(const site of sites){
  const {root,tick,visible,p}=fixture(site)
  tick(5,Infinity,p)
  const fish=visible().at(-1),rest=coords(fish).slice()
  tick(5,Infinity,p,2)
  assert.notDeepEqual(coords(fish),rest)
  for(const m of root.children){
   const points=coords(m)
   assert.ok(points.every(Number.isFinite))
   for(let i=0;i<points.length;i+=3){
    const X=points[i]+site.x,Y=points[i+1]+root.position.y,Z=points[i+2]+site.z
    if(m!==fish){
     assert.ok(Math.hypot(X-site.x,Z-site.z)>1.1)
     assert.ok(Math.hypot(X-site.gate[0],Z-site.gate[1])>1.2)
    }
    if(site.id==='deepPot')assert.ok(Y-floor(X,Z)<2.5)
   }
  }
  tick(5,Infinity,p,9)
  assert.deepEqual(coords(fish),rest)
 }
})
