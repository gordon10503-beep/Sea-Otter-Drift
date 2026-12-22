import {existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
const root=new URL(existsSync(new URL('../dist/tram.js',import.meta.url))?'../dist/':'../',import.meta.url)
const {seaTram}=await import(new URL('tram.js',root))
const {Vector3,Group}=await import(new URL('three.js',root))
class Shape {
 p=[]
 ball(){} box(){} grid(){} pole(){}
 mesh(parent=new Group()){const child=new Group();parent.add(child);return child}
}
test('lantern starts only after all trails, then windows, lights and lift',()=>{
 const courses=[{done:true},{done:true},{done:false}]
 const service=seaTram({Shape,V:(...v)=>new Vector3(...v),coast:{attach(){}},courses,marker:()=>()=>{},floor:()=>-15})
 const p=service.body.position,bed=p.y
 const lights=()=>service.stages.filter(m=>m.visible).length
 service.tick(42)
 assert.equal(lights(),0);assert.equal(service.age,0)
 courses[2].done=true
 service.tick(.72);assert.equal(lights(),1)
 service.tick(.8);assert.equal(lights(),3)
 service.tick(.6);assert.equal(lights(),5);assert.equal(p.y,bed)
 service.tick(4.88);assert.ok(p.y>bed)
 const start=p.clone()
 let distance=0,visits=0,above=false
 const passages=[[0,-96],[93,-1],[1,94],[-94,1]]
 for(let j=1;j<=2000;j++){
  const prev=p.clone()
  service.seek(7+j*service.travel/2000)
  distance+=prev.distanceTo(p)
  assert.ok(prev.distanceTo(p)<.31)
  if(!above&&service.seat.y>0)visits++
  above=service.seat.y>0
  for(const q of passages)if(Math.hypot(p.x-q[0],p.z-q[1])<19)q[2]=true
 }
 assert.ok(passages.every(q=>q[2]))
 assert.equal(visits,4)
 assert.ok(Math.abs(distance/service.travel-1.24*1.18)<.002)
 service.tick(6);assert.ok(p.distanceTo(start)<1e-6)
 assert.ok(service.seat.y>p.y+1.5)
})
