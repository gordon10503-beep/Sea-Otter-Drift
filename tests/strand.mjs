import {test} from 'node:test'
import assert from 'node:assert/strict'
import {allIsles,groundHeight,shore} from '../coast.js'
import {geometryKit} from '../geometry.js'
import {strand} from '../strand.js'

const kit=geometryKit(),floor=(x,z)=>groundHeight(x,z,-16)
function build(index){
 const g=new kit.Shape()
 strand(g,{...kit,shore,floor},allIsles[index],index)
 return g
}

test('tide pockets stay local to the waterline and out of the shortcuts and working docks',()=>{
 let decorated=0
 for(const [i,isle] of allIsles.entries()){
  const {p,c,i:faces}=build(i)
  if([0,4,5,6].includes(i))assert.equal(p.length,0)
  if(!p.length)continue
  decorated++
  assert.ok(faces.length<=3000&&faces.every(k=>k<p.length/3))
  assert.ok(p.length===c.length&&c.every(Number.isFinite))
  let embedded=false
  for(let j=0;j<p.length;j+=3){
   const x=p[j],y=p[j+1],z=p[j+2],h=floor(x,z)
   const dx=x-isle[0],dz=z-isle[1]
   assert.ok(Math.abs(Math.hypot(dx,dz)-shore(isle,dx,dz))<1.1)
   assert.ok(y>-.5&&y<.75&&y-h<.94)
   if(y<h)embedded=true
   assert.ok(x<130||Math.abs(z)>10)
   assert.ok(x> -90||z> -80||z< -108)
  }
  assert.ok(embedded)
 }
 assert.ok(decorated>=16)
})

test('building the outer banks first leaves the home beach unchanged',()=>{
 const home=build(1)
 assert.ok(home.p.length>0)
 for(let i=allIsles.length-1;i>1;i--)build(i)
 assert.deepEqual(build(1),home)
})
