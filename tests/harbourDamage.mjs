import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../three.js'
import {V} from '../math.js'
import {geometryKit} from '../geometry.js'
import {Surfaces} from '../contacts.js'
import {slots} from '../saves.js'
import {harbourDamage} from '../harbourDamage.js'
import {fixtureSites} from '../fittings.js'
import {shedSite} from '../drydock.js'

const sites=[shedSite,...fixtureSites],key='otter-harbour-hardware-v1'
const approach=s=>s.id==='drydock'?V(127.39,0,54.6):V(s.x,0,s.z+.72)
const pad=s=>V(s.x,s.y,s.z)
const home=V(0,0,0)

function storage(t,denied=false){
 const previous=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
 const writes=[],data=new Map([[slots.damage,'{"shed":12}'],[slots.trails,'{"record":2}']])
 const value={
  getItem(k){if(denied)throw Error('private mode');return data.get(k)??null},
  setItem(k,v){if(denied)throw Error('private mode');data.set(k,v);writes.push(k)}
 }
 Object.defineProperty(globalThis,'localStorage',{value,configurable:true})
 t.after(()=>previous?Object.defineProperty(globalThis,'localStorage',previous):delete globalThis.localStorage)
 return {writes,data}
}
function fixture(){
 const coast=new Surfaces(),roots=[],button={textContent:'Rebuild outer docks'}
 const knocks=[],finished=[]
 const game=harbourDamage({button,makeKit(){
  const scene=new T.Group()
  roots.push(scene)
  return {...geometryKit(scene,new T.MeshBasicMaterial()),scene,coast,floor:()=>-15,wave:()=>0}
 },onHit(q,p){knocks.push([q.site.id,q.count,p])},
 onFinish(q,p){finished.push([q.site.id,q.count,p])}})
 return {...game,coast,roots,button,knocks,finished}
}

test('harbour hardware streams once, verifies the front face on each blow and leaves other saves alone',t=>{
 const {writes,data}=storage(t)
 const {tick,target,strike,button,fallen,roots,coast,knocks,finished}=fixture()
 tick(1/30,0,home)
 assert.equal(roots.length,0)
 assert.equal(button.hidden,true)
 assert.equal(writes.length,0)
 for(const s of sites){
  const p=approach(s)
  tick(1/30,0,p)
  const hit=target(p),back=pad(s).add(s.id==='drydock'?V(.16,0,0):V(0,0,-.16))
  assert.equal(hit.kind,s.kind)
  assert.equal(hit.fitting.site.id,s.id)
  assert.deepEqual(hit.point,pad(s))
  hit.point.set(0,0,0)
  assert.deepEqual(target(p).point,pad(s))
  assert.equal(target(back),null)
  assert.equal(target(p.clone().setY(-1.3)),null)
  assert.equal(strike(hit.fitting,back,1),false)
  assert.equal(strike(hit.fitting,home,1),false)
  assert.equal(strike(hit.fitting,p,NaN),false)
  assert.equal(strike({...hit.fitting},p,1),false)
  const rev=coast.revision
  assert.equal(fallen(s.id),false)
  for(let i=1;i<=s.hits;i++){
   assert.equal(strike(hit.fitting,p,i),true)
   assert.deepEqual(knocks.at(-1),[s.id,i,pad(s)])
   assert.equal(button.hidden,false)
   assert.equal(button.disabled,i===s.hits)
   assert.equal(fallen(s.id),i===s.hits)
  }
  assert.equal(strike(hit.fitting,p,60),false)
  assert.equal(target(p),null)
  assert.equal(coast.revision,rev+1)
  assert.ok(!coast.nearest(pad(s),.12))
  tick(1/30,61,home)
  assert.ok(roots.every(r=>!r.visible))
  assert.equal(coast.moving[0].mesh.visible,false)
 }
 assert.equal(roots.length,sites.length)
 assert.deepEqual(finished,sites.map(s=>[s.id,s.hits,pad(s)]))
 assert.equal(knocks.length,sites.reduce((n,s)=>n+s.hits,0))
 assert.equal(writes.length,knocks.length)
 assert.ok(writes.every(k=>k===key))
 assert.equal(data.get(slots.damage),'{"shed":12}')
 assert.equal(data.get(slots.trails),'{"record":2}')
})

test('loading completed and partial sites skips effects and repair waits for swimmers to clear solid parts',t=>{
 const {writes,data}=storage(t)
 const [jib,fender,gauge]=fixtureSites
 const first=fixture()
 for(const s of sites){
  const p=approach(s)
  const n=s===gauge?3:s.hits
  for(let i=1;i<=n;i++)first.strike(first.target(p).fitting,p,i)
 }
 const saved=writes.length
 const {button,tick,target,fallen,repair,knocks,finished,coast,roots}=fixture()
 assert.equal(button.hidden,false)
 assert.equal(fallen('drydock'),true)
 assert.equal(fallen(jib.id),true)
 assert.equal(fallen(fender.id),true)
 assert.equal(fallen(gauge.id),false)
 assert.equal(target(approach(gauge)).fitting.count,3)
 for(const s of sites){
  if(s===gauge)continue
  tick(1/30,0,pad(s))
  assert.equal(button.disabled,true)
  assert.equal(repair(),false)
  assert.ok(!coast.nearest(pad(s),.12))
  if(s===shedSite)assert.ok(coast.moving[0].mesh.position.distanceTo(V(123.7,0,60.4))<.05)
 }
 assert.equal(writes.length,saved)
 assert.equal(knocks.length+finished.length,0)
 tick(1/30,2,home)
 assert.equal(button.disabled,false)
 assert.equal(button.textContent,'Rebuild outer docks')
 const before=coast.revision
 assert.equal(button.onclick(),true)
 assert.equal(button.hidden,true)
 assert.equal(coast.revision,before+3)
 assert.equal(writes.length,saved+1)
 assert.equal(repair(),false)
 assert.equal(writes.length,saved+1)
 assert.ok(roots.every(r=>!r.visible))
 for(const s of sites){
  if(s!==gauge)assert.equal(coast.nearest(pad(s),.025)?.kind,s.kind)
  assert.equal(target(approach(s)).fitting.count,0)
  assert.equal(JSON.parse(data.get(key)).hits[s.id],0)
 }
 assert.equal(fixture().button.hidden,true)
})

test('invalid counts cannot destroy a dock and unreadable or newer saves survive a local repair',t=>{
 const {data,writes}=storage(t)
 data.set(key,JSON.stringify({version:1,hits:{drydock:-1,cedarJib:9,bridgeFender:2.5,stationGauge:'10'}}))
 const game=fixture()
 assert.equal(game.button.hidden,true)
 for(const s of sites)assert.equal(game.target(approach(s)).fitting.count,0)
 const jib=fixtureSites[0],p=approach(jib)
 for(const raw of ['{','null','{"version":2,"hits":{"cedarJib":8}}','{"version":1,"hits":[]}']){
  data.set(key,raw)
  const {strike,target,repair}=fixture()
  assert.equal(strike(target(p).fitting,p,2),true)
  assert.equal(repair(),true)
  assert.equal(data.get(key),raw)
 }
 assert.equal(writes.length,0)
})

test('play and repair still work if private storage throws',t=>{
 storage(t,true)
 const {strike,target,repair}=fixture(),p=approach(fixtureSites[0])
 assert.ok(strike(target(p).fitting,p,10))
 assert.equal(target(p).fitting.count,1)
 assert.equal(repair(),true)
 assert.equal(target(p).fitting.count,0)
})

test('the dory lead follows the two carvings through release, reload and rebuilding',t=>{
 storage(t)
 const game=fixture(),slip=V(132,0,57),mooring=V(123.7,0,60.4)
 const check=(game,p,want)=>{
  const {x,z}=game.boatGoal()
  assert.equal(x,want.x)
  assert.equal(z,want.z)
  game.tick(1/30,32,p)
  assert.equal(game.nearBoat(p),p===want)
 }
 check(game,slip,slip)
 assert.equal(game.nearBoat(slip.clone().setY(-2)),false)
 const p=approach(shedSite)
 for(let i=1;i<=shedSite.hits;i++)game.strike(game.target(p).fitting,p,32+i*.7)
 game.tick(1/30,32+shedSite.hits*.7+.1,p)
 assert.equal(game.nearBoat(slip),false)
 game.tick(1/30,55,mooring)
 assert.ok(game.nearBoat(mooring))
 const restored=fixture()
 check(restored,slip,mooring)
 check(restored,mooring,mooring)
 assert.ok(restored.repair())
 check(restored,mooring,slip)
 check(restored,slip,slip)
})
