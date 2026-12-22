import {existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
const root=new URL(existsSync(new URL('../dist/secrets.js',import.meta.url))?'../dist/':'../',import.meta.url)
const {oldHarbour}=await import(new URL('secrets.js',root))
const {Vector3,Mesh,BoxGeometry}=await import(new URL('three.js',root))
const {Surfaces}=await import(new URL('contacts.js',root))
const V=(...args)=>new Vector3(...args)
const noop=()=>{}
class Shape{
 constructor(){this.p=[]}
 box(){} grid(){} pole(){} ball(){} tri(){}
 mesh(){return new Mesh()}
}
test('each joint needs 30 local hits, persists independently and can be rebuilt',()=>{
 const memory=new Map(),button={}
 globalThis.localStorage={getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)}
 const setup=()=>oldHarbour({Shape,beam:noop,hoop:noop,floor:()=>-7,V,button,coast:{revision:0,attach:noop}})
 const one=setup(),tug=one.seams[0],player=tug.point.clone().add(V(0,0,.7))
 assert.equal(one.strike(tug,V(),0),false)
 for(let i=0;i<29;i++)assert.ok(one.strike(tug,player,i))
 const two=setup(),[boat,house]=two.seams
 assert.equal(boat.count,29)
 assert.equal(house.count,0)
 assert.ok(two.strike(boat,player,60))
 assert.ok(!two.strike(boat,player,61))
 two.update(70,{impulse:noop},{tap:noop,knock:noop})
 assert.ok(boat.parts[0].mesh.position.y< -5)
 assert.equal(two.target(player),undefined)
 assert.equal(house.parts[0].mesh.position.y,0)
 const three=setup()
 assert.ok(three.seams[0].parts[0].mesh.position.y< -5)
 assert.equal(button.hidden,false)
 button.onclick()
 assert.equal(setup().seams[0].count,0)
 memory.set('otter-cove-salvage-v1',JSON.stringify({tug:48,shed:50}))
 const old=setup()
 assert.deepEqual(old.seams.map(s=>s.count),[29,30,0,0,0])
 assert.ok(old.strike(old.seams[0],player,77))
 assert.deepEqual(setup().seams.map(s=>s.count),[30,30,0,0,0])
 delete globalThis.localStorage
})
test('surface collisions travel and rotate with a sinking section',()=>{
 const grid=new Surfaces(),mesh=new Mesh(new BoxGeometry(2,1,1))
 grid.attach(mesh,{p:mesh.geometry.attributes.position.array,i:mesh.geometry.index.array},'wreck')
 assert.ok(grid.nearest(V(1,0,0),.02))
 mesh.position.y=-6
 mesh.rotation.z=Math.PI/2
 assert.ok(!grid.nearest(V(1,0,0),.02))
 assert.ok(grid.nearest(V(0,-5,0),.02).point.distanceTo(V(0,-5,0))<1e-5)
})
test('a destroyed span and a partially damaged shop reload and repair independently',t=>{
 const button={}
 let saved
 globalThis.localStorage={getItem:()=>saved,setItem:(_,value)=>saved=value}
 t.after(()=>delete globalThis.localStorage)
 function load(){
  const port=oldHarbour({Shape,beam:noop,hoop:noop,floor:()=>-16,V,button,coast:{revision:0,attach:noop}})
  const half=()=>Object.assign(new Shape(),{p:[21,1,-13]})
  const left=half()
  const span=port.register('arch','Canal Bridge',20,-13,[left,half()],'span')
  assert.deepEqual(left.p,[1,1,0])
  const shop=port.register('stall','West Fish Shop',7,-12,[half(),half()],'shop')
  return {port,span,shop}
 }
 const {port,span,shop}=load()
 for(let i=0;i<6;i++)assert.ok(port.strike(shop,shop.point,i))
 for(let i=0;i<30;i++)assert.ok(port.strike(span,span.point,i+6))
 const state=load()
 assert.ok(state.span.parts.every(p=>p.mesh.position.y< -10))
 assert.equal(state.port.target(span.point),undefined)
 assert.equal(state.shop.splits.filter(m=>m.visible).length,2)
 button.onclick()
 const restored=load()
 assert.equal(restored.span.count,0)
 assert.equal(restored.shop.count,6)
})
test('north pier seams face open water and the wheel and clock survive a save and repair cycle',()=>{
 const memory=new Map(),button={}
 globalThis.localStorage={getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)}
 function load(){
  const port=oldHarbour({Shape,beam:noop,hoop:noop,floor:()=>-12,V,button,coast:{revision:0,attach:noop}})
  const sites=['wheel','clock'].map((style,i)=>port.register('test'+i,style,20+15*i,-57,
   Array.from({length:i?2:3},()=>new Shape()),style))
  return {port,sites}
 }
 const {port,sites}=load()
 for(const site of sites){
  assert.equal(port.target(site.point.clone().add(V(0,0,.6))),undefined)
  const outside=site.point.clone().add(V(0,0,-.72))
  for(let i=0;i<30;i++)assert.ok(port.strike(site,outside,i))
  assert.equal(port.target(outside),undefined)
 }
 port.update(36,{impulse:noop},{tap:noop,knock:noop})
 const saved=load()
 for(const [i,site] of saved.sites.entries()){
  assert.equal(site.count,30)
  assert.ok(site.parts.every(p=>p.mesh.position.y<0))
  assert.ok(site.parts.at(-1).mesh.position.equals(sites[i].parts.at(-1).mesh.position))
 }
 button.onclick()
 assert.deepEqual(load().sites.map(s=>s.count),[0,0])
})
test('the wheel needs 30 hits on each footing in either order, with a surviving rim',()=>{
 for(const eastFirst of [true,false]){
  const memory=new Map(),button={}
  globalThis.localStorage={getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)}
  function load(){
   const port=oldHarbour({Shape,beam:noop,hoop:noop,floor:()=>-12,V,button,coast:{revision:0,attach:noop}})
   const wheel=port.register('quayWheel','Wheel',19.5,-57.4,Array.from({length:4},()=>new Shape()),'wheel')
   return {port,wheel}
  }
  let {port,wheel}=load()
  const hit=site=>port.strike(site,site.point.clone().add(V(0,0,-.7)),1)
  const first=eastFirst?wheel.other:wheel
  for(let i=0;i<30;i++)assert.ok(hit(first))
  assert.equal(hit(first),false)
  assert.equal(wheel.at,null)
  ;({port,wheel}=load())
  const second=eastFirst?wheel:wheel.other
  for(let i=0;i<29;i++)assert.ok(hit(second))
  assert.equal(wheel.at,null)
  assert.ok(hit(second))
  assert.ok(wheel.at>1)
  port.update(8,{impulse:noop},{tap:noop,knock:noop})
  for(const w of [wheel,load().wheel]){
   assert.ok(w.parts[2].mesh.position.y<0)
   assert.ok(w.parts[3].mesh.visible&&w.parts[3].mesh.position.y>0)
  }
  button.onclick()
  const fresh=load().wheel
  assert.equal(fresh.count+fresh.other.count,0)
 }
})
