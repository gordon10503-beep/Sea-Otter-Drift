import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
const root=new URL(existsSync(new URL('../dist/bay.js',import.meta.url))?'../dist/':'../',import.meta.url)
const {openJournal,journalView}=await import(new URL('journal.js',root))
const {sites}=await import(new URL('fieldNotes.js',root))

test('every authored landmark can be found once and read after reload',()=>{
 let data,writes=0
 const opts={read:()=>data,write:(_,v)=>{data=v;writes++;return true}}
 const book=openJournal(opts)
 let t=0
 for(const e of sites){
  const p={x:e.x,z:e.z,y:e.maxY??0}
  assert.equal(book.visit(p,t++),e.title)
  assert.equal(book.visit(p,t++),undefined)
 }
 assert.equal(writes,sites.length)
 for(const e of sites)book.collect(e.id)
 const nodes={fieldCount:{},fieldPages:{}}
 const reloaded=openJournal({...opts,render:journalView(id=>nodes[id])})
 for(const e of sites){
  assert.ok(reloaded.has(e.id))
  assert.ok(nodes.fieldPages.innerHTML.includes(e.text))
 }
})
test('a flyover misses submerged records and a burst of physics steps checks once',()=>{
 const b=openJournal({read:()=>null,write:()=>false})
 const p={x:19,z:34,y:0}
 assert.equal(b.visit(p,0),undefined)
 p.y=-4
 assert.equal(b.visit(p,.01),undefined)
 assert.match(b.visit(p,.16),/Drift/)
 assert.ok(b.has('berth'))
})
test('legacy ID arrays migrate, malformed entries stay inert, future data stays untouched',()=>{
 let value=['quay',42,'<svg>']
 const opts={read:()=>value,write:(_,v)=>{value=v;return true}}
 const b=openJournal(opts)
 assert.ok(b.has('quay'))
 assert.ok(!b.unlock('bad'))
 b.unlock('gate')
 assert.deepEqual(value,{version:1,found:['quay','<svg>'],pending:['gate']})
 value={version:99,found:[]}
 const future=openJournal(opts)
 future.unlock('gate')
 assert.equal(value.version,99)
 value={version:1,found:7}
 assert.equal(openJournal(opts).has('gate'),false)
})

const moduleAt=name=>import(new URL(name+'.js',root))
const {Vector3,Scene,MeshBasicMaterial}=await moduleAt('three')
const {interactions,finds}=await moduleAt('finds')
const {restoreForage,recordPickup}=await moduleAt('forage')
const {observations,nursery}=await moduleAt('nursery')
const {geometryKit}=await moduleAt('geometry')

test('a stale target, locked recorder or second pickup cannot grant a find',()=>{
 let data,feedback=0
 const opts={entries:finds,read:()=>data,write:(_,v)=>{data=v;return true}}
 const point=new Vector3()
 const list=finds.map((e,i)=>({...e,point:new Vector3(i,0,0),hint:'locked',onCollect:()=>feedback++}))
 const api=interactions(list,openJournal(opts))
 assert.equal(api.nearest(point),list[0])
 assert.equal(api.use(list[2],point),'locked')
 assert.equal(api.use(list[0],new Vector3(0,-4,0)),undefined)
 for(const o of list){
  assert.equal(api.use(o,point),o.title)
  assert.equal(api.use(o,point),undefined)
 }
 assert.equal(feedback,3)
 assert.equal(interactions(list,openJournal(opts)).nearest(point),null)
})

test('cooldowns and held meal origin survive reload, expire and ignore unrelated sites',()=>{
 const food=type=>({type,bed:type?'fronds':undefined,model:{position:new Vector3(14,-4,0),visible:true},until:0})
 const stats={}
 recordPickup(stats,food(1),76,1000)
 recordPickup(stats,food(0),62,1000)
 const restored={holding:true},items=[food(0),food(1)]
 restoreForage(items,restored,stats,4000)
 assert.deepEqual(items.map(o=>o.until),[59,73])
 assert.equal(restored.bed,'fronds')
 assert.ok(items.every(o=>!o.model.visible))
 const late=food(1)
 restoreForage([late],{},stats,78000)
 assert.equal(late.until,0)
 const other=food(1)
 other.model.position.x++
 restoreForage([other],{},stats,4000)
 assert.ok(other.model.visible)
})

test('one meal per patch grows a bounded canopy and reload restores only that patch',()=>{
 let data
 const opts={entries:observations,read:()=>data,write:(_,v)=>{data=v;return true}}
 const build=()=>nursery({...geometryKit(new Scene(),new MeshBasicMaterial()),floor:()=>-8,book:openJournal(opts),picks:[]})
 const n=build(),p=new Vector3(14,-7,-2)
 assert.equal(n.eat('unknown',1),false)
 assert.equal(n.eat('fronds',2),true)
 assert.equal(n.eat('fronds',3),false)
 n.draw(p,3)
 const h=n.patches[0].plant.scale.y
 n.draw(p,8)
 assert.ok(n.patches[0].plant.scale.y>h)
 assert.ok(n.draw(p,14))
 const saved=build()
 saved.draw(p,0)
 assert.equal(saved.patches[0].plant.scale.y,1)
 assert.equal(saved.patches[1].start,null)
 assert.equal(saved.eat('fronds',0),false)
})

test('story cues wait for a free notice, stay local and work on existing saves',()=>{
 const book=openJournal({read:()=>({version:1,found:['pier']}),write:()=>true})
 const p={x:-6,z:-8,y:0}
 assert.equal(book.visit(p,1),undefined)
 book.visit({x:100,z:100,y:0},2)
 assert.equal(book.cue(),undefined)
 book.visit(p,3)
 assert.match(book.cue(),/survey boats/)
 book.visit(p,4)
 assert.equal(book.cue(),undefined)
 book.visit({x:37,z:-53,y:0},5)
 assert.equal(book.cue(),undefined)
 assert.match(book.collect('clock').title,/Clockmaker/)
})

test('the six mission trails cover every record and respect prerequisites',async()=>{
 const {leads}=await moduleAt('journal')
 const {default:photos}=await moduleAt('postcards')
 const {stationNotes}=await moduleAt('drift')
 const {villageNotes}=await moduleAt('nagi')
 const all=[...sites,...finds,...observations,...stationNotes,...villageNotes]
 const saved=new Set()
 const next=()=>leads(all,saved)
 assert.equal(next().length,6)
 assert.ok(!next().some(c=>c.next.id==='tape'))
 for(let n=0;n<all.length;n++){
  const lead=next()[0]
  assert.ok(lead)
  const {next:e,target}=lead
  if(e.needs)assert.ok(saved.has(e.needs))
  if(e.revisit)assert.ok(saved.has('fronds')||saved.has('shelter'))
  assert.ok(target.x!==undefined||target.id==='gift'||target.surface)
  assert.match(photos[e.id],/^data:image\/webp;base64,UklGR/)
  saved.add(e.id)
 }
 assert.equal(saved.size,20)
 assert.deepEqual(next(),[])
})

test('debug reset persists an empty slot, preserves unrelated saves and retries cues',()=>{
 let raw={version:1,found:['gift','gate']}
 const opts={read:()=>raw,write:(id,value)=>{assert.equal(id,'otter-field-notes');raw=value;return true}}
 const b=openJournal(opts),p={x:0,y:0,z:-96}
 b.visit(p,1);assert.ok(b.cue())
 assert.equal(b.reset(),null)
 assert.equal(openJournal(opts).firstRun,false)
 assert.ok(!openJournal(opts).has('gift'))
 assert.ok(b.visit(p,1.01));assert.ok(b.queued('gate'))
 assert.ok(openJournal({...opts,write:()=>false}).reset())
 raw={version:2,found:['future']}
 assert.ok(b.reset())
 assert.equal(raw.version,2)
})

test('the shoots reach the local waterline before resting, and fish stay local through reset',()=>{
 const scene=new Scene(),otter=new Scene()
 let data
 const book=openJournal({entries:observations,read:()=>data,write:(_,v)=>{data=v;return true}})
 const n=nursery({...geometryKit(scene,new MeshBasicMaterial()),floor:x=>x===14?-12:-9,book,picks:[],otter})
 const [north,south]=n.patches,p=new Vector3(14,0,-2)
 assert.equal(n.near(p),undefined)
 n.eat('fronds',1)
 n.draw(p,1)
 assert.equal(n.near(p),north)
 assert.match(n.label(north,1),/Shoots/)
 assert.ok(north.plant.scale.y*12<.5)
 assert.ok(!north.school&&!north.crown.visible&&!south.plant)
 n.draw(p,7)
 assert.match(n.label(north,7),/Growing/)
 assert.ok(north.plant.scale.y*12>6)
 assert.equal(n.rest(north,7,true),0)
 n.draw(p,13)
 assert.equal(n.label(north,13),'Canopy · 12.0 m')
 assert.ok(north.school.mesh.visible&&north.crown.visible)
 assert.ok(!book.has('return'))
 const vertices=north.school.mesh.geometry.attributes.position.array
 const initial=vertices.slice()
 n.draw(p,13.5)
 assert.ok(vertices.every(Number.isFinite))
 assert.notDeepEqual(vertices,initial)
 n.rest(north,14,true)
 n.rest(north,14.8,false)
 assert.ok(!book.has('raft')&&!otter.children[0].visible)
 n.rest(north,15,true)
 assert.equal(n.rest(north,16.3,true),1)
 assert.ok(otter.children[0].visible)
 n.rest(north,16.4,false)
 assert.ok(!otter.children[0].visible)
 n.draw(new Vector3(70,0,0),17)
 assert.ok(!north.plant.visible&&!north.school.mesh.visible&&!north.crown.visible)
 n.draw(p,19)
 n.rest(north,19,true)
 const count=scene.children.length
 assert.equal(book.reset(),null)
 n.reset()
 assert.ok(!north.plant.visible&&!north.school.mesh.visible&&!north.crown.visible&&!otter.children[0].visible)
 assert.equal(n.near(p),undefined)
 n.eat('fronds',20)
 n.draw(p,32)
 assert.equal(scene.children.length,count)
 assert.ok(north.school.mesh.visible)
 assert.ok(!book.has('raft'))
})

test('a completed 2.2 journal leads to the surface without disturbing old notes',async()=>{
 const {leads}=await moduleAt('journal')
 const all=[...sites,...finds,...observations]
 const old=new Set(all.map(e=>e.id).filter(id=>id!=='raft'))
 const [last]=leads(all,old)
 assert.equal(last.next.id,'raft')
 assert.ok(last.target.surface)
 assert.equal(old.size,15)
 assert.equal(last.progress,last.total-1)
})

test('story pages queue once, support rereading, and clear on discovery reset',()=>{
 let data
 const opts={entries:[...sites,...finds,...observations],read:()=>data,write:(_,v)=>{data=v;return true}}
 const b=openJournal(opts)
 b.unlock('gift');b.unlock('kelp')
 assert.equal(b.waiting(),2)
 b.visit({x:37,y:0,z:-53},1)
 b.unlock('token');b.unlock('token')
 assert.equal(b.waiting(),4)
 assert.equal(b.takePage('token'),undefined)
 assert.deepEqual(data.found,[])
 assert.equal(b.collect('clock').id,'clock')
 assert.equal(b.collect('clock'),undefined)
 assert.equal(b.collect('tape'),undefined)
 const old=openJournal(opts)
 assert.equal(old.waiting(),3)
 assert.ok(old.takePage('clock').text.includes('last ferry'))
 assert.equal(old.collect().id,'gift')
 assert.equal(old.collect().id,'kelp')
 assert.equal(old.collect().id,'token')
 old.unlock('tape')
 old.reset()
 assert.equal(old.waiting(),0)
})

test('every journal category requires an explicit collection, including after reload',async()=>{
 const {stationNotes}=await moduleAt('drift')
 const {villageNotes}=await moduleAt('nagi')
 const entries=[...sites,...finds,...observations,...stationNotes,...villageNotes]
 let raw
 const opts={entries,read:()=>raw,write:(_,data)=>{raw=data;return true}}
 const started=openJournal(opts)
 for(const e of entries){
  started.unlock(e.id)
  assert.equal(started.nextPage().id,e.id)
  assert.equal(started.takePage(e.id),undefined)
 }
 assert.deepEqual(raw.found,[])
 const back=openJournal(opts)
 assert.equal(back.waiting(),20)
 assert.equal(back.complete(),false)
 for(const e of entries){
  assert.equal(back.collect(e.id).title,e.title)
  assert.equal(back.collect(e.id),undefined)
 }
 assert.ok(back.complete())
 assert.equal(raw.pending,undefined)
 assert.equal(raw.found.length,20)
})
