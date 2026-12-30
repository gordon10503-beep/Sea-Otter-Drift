import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../three.js'
import {V} from '../math.js'
import {geometryKit} from '../geometry.js'
import {Surfaces} from '../contacts.js'
import {groundHeight,allIsles} from '../coast.js'
import {swell} from '../tides.js'
import {openJournal,leads} from '../journal.js'
import {covePages,homecoming} from '../homecoming.js'
import {coveDecor} from '../restingCove.js'
import {starSkate} from '../starSkate.js'
import photos from '../postcards.js'

const floor=(x,z)=>z>140?groundHeight(x,z,-12):x< -90?-35.48:-14
const pages=covePages(floor),noop=()=>{}
function fixture(found=[],pending=[]){
 const scene=new T.Scene(),coast=new Surfaces()
 let saves=0,arrivals=0
 const book=openJournal({entries:pages,read:()=>({version:1,found,pending}),write:()=>{saves++;return true}})
 const cove=homecoming({pages,book,notice:noop,residents:()=>{arrivals++},
  sound:{tap:noop,bubble:noop,call:noop},makeKit(){
   const root=new T.Group()
   scene.add(root)
   return {...geometryKit(root),scene:root,T,coast,floor,wave:(x,z)=>swell(x,z,0,0)}
  }})
 return {scene,coast,book,cove,get saves(){return saves},get arrivals(){return arrivals}}
}

test('a prior release at each fishing latch restores its own reef and Call still awaits explicit collection',()=>{
 const f=fixture(['wreckPot','inletPot','deepPot'])
 for(const [i,page] of pages.slice(1,4).entries()){
  const p=V(page.x,page.maxY,page.z)
  f.cove.tick(i*10,p,0)
  assert.ok(f.cove.prompt(p))
  assert.equal(f.cove.photo(p,1),undefined)
  assert.equal(f.saves,i)
  assert.equal(f.cove.call(p),true)
  f.cove.tick(i*10+4,p,0)
  assert.ok(f.cove.photo(p,.6))
  assert.equal(f.cove.call(p),true)
  assert.equal(f.book.waiting(),i+1)
  assert.ok(f.book.queued(page.id))
  assert.ok(!f.cove.inReach(page,V(page.x+4,page.maxY,page.z)))
 }
 assert.equal(f.saves,3)
 assert.ok(!f.book.has('homecoming'))
 f.book.reset();f.cove.reset()
 const p=V(131,0,6.5)
 f.cove.tick(49,p,0)
 assert.ok(!f.cove.prompt(p)&&!f.cove.photo(p,1))
})

test('the cove respects an open northern approach, stable islands and a single resident pair on return',()=>{
 assert.equal(allIsles.length,32)
 const f=fixture(['resting','octopus','seal'],['skate'])
 const p=V(0,0,151)
 f.cove.tick(1,V(0,0,0),0)
 assert.equal(f.scene.children.length,0)
 f.cove.tick(4,p,0)
 for(let z=129;z<=153;z+=.25)for(let x=-1.4;x<=1.4;x+=.35){
  assert.ok(floor(x,z)<-.82)
  assert.ok(!f.coast.nearest(V(x,0,z),.68))
 }
 assert.ok(f.coast.nearest(V(3.43,0,154.55),.24))
 const count=f.scene.children.length
 f.cove.tick(8,V(0,0,0),0);f.cove.tick(11,p,0)
 assert.equal(f.arrivals,1)
 assert.equal(f.scene.children.length,count)
 assert.ok(f.cove.call(p)&&f.book.queued('homecoming'))
 assert.ok(!f.cove.call(V(0,-2,151)))
 assert.ok(!f.cove.prompt(p))
 assert.equal(f.cove.prompt(V(-3.1,0,153.2)),'Change garland')
})

test('wildlife leads point to peaceful routes until their habitat is ready and every plate is distinct',()=>{
 const ids=['fronds','leafRun','mica','deepLog']
 const entries=[...pages,...ids.map(id=>({id}))]
 const found=new Set()
 const target=()=>leads(entries,found).find(g=>g.name==='Wildlife')?.target.id
 assert.equal(target(),'fronds')
 for(const id of ['fronds','octopus','leafRun','seal','mica','deepLog','skate']){
  assert.equal(target(),id)
  found.add(id)
 }
 assert.equal(target(),undefined)
 const pictures=pages.flatMap(e=>[e.id,e.before,e.after].filter(Boolean).map(id=>photos[id]))
 assert.ok(pictures.every(p=>p?.startsWith('data:image/webp;base64,')))
 assert.equal(new Set(pictures).size,9)
})

test('changing the garland survives a reload without overwriting unreadable or newer decorations',t=>{
 const previous=globalThis.localStorage
 t.after(()=>{if(previous)globalThis.localStorage=previous;else delete globalThis.localStorage})
 let raw=null
 globalThis.localStorage={getItem:()=>raw,setItem:(k,v)=>{raw=v}}
 const choice=coveDecor()
 assert.equal(choice.style,0)
 assert.equal(choice.next(),'Sea glass')
 assert.equal(coveDecor().style,1)
 for(const value of ['{broken','{"version":2,"style":1}']){
  raw=value
  assert.match(coveDecor().next(),/visit only/)
  assert.equal(raw,value)
 }
})

test('the skate glides clear of the fans and changing the pose reuses its existing skin',()=>{
 const scene=new T.Scene(),site={x:-113,z:117},p=V(-113,-33,119)
 const {body,tick}=starSkate({...geometryKit(scene),scene,floor},site)
 tick(0,-1,p)
 assert.equal(body.visible,false)
 const disc=body.children[0].geometry.attributes.position
 tick(1,Infinity,p,1)
 const start=disc.array.slice()
 for(let i=0;i<180;i++){
  tick(1+i/30,Infinity,p,1+i/30)
  assert.ok(body.visible)
  assert.ok(body.position.y-floor(site.x,site.z)>2)
 }
 assert.equal(disc,body.children[0].geometry.attributes.position)
 assert.ok(disc.array.every(Number.isFinite)&&disc.array.some((v,i)=>v!==start[i]))
 tick(20,Infinity,V(0,0,0))
 assert.equal(body.visible,false)
})
