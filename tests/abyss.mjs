import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../three.js'
import {V} from '../math.js'
import {geometryKit} from '../geometry.js'
import {Surfaces} from '../contacts.js'
import {trenchDepth} from '../trench.js'
import {littleSub} from '../littleSub.js'
import {createAbyss,deepNotes,lostGear} from '../abyss.js'
import {openJournal} from '../journal.js'
import photos from '../postcards.js'

function kit(){
 const scene=new T.Scene()
 return {...geometryKit(scene),scene,coast:new Surfaces(),floor:(x,z)=>trenchDepth(x,z,-16),wave:()=>0}
}

test('Mica pauses her circuit for an otter, resumes without jumping and retires the moving contact',()=>{
 const k=kit(),{body,tick}=littleSub(k)
 const player=V(-119,-30,120)
 tick(0,false,player)
 assert.deepEqual(body.position.toArray(),[-109,-31,114])
 assert.ok(k.coast.nearest(body.position,1.1)?.moving)
 tick(1,true,player)
 tick(7,true,player)
 const held=body.position.clone()
 for(let i=1;i<=360;i++)tick(7+i/60,true,held)
 assert.ok(body.position.distanceTo(held)<.11)
 tick(13.016,true,player)
 assert.ok(body.position.distanceTo(held)<.14)
 for(let i=1;i<=1440;i++){
  tick(13+i/60,true,player)
  const {x,y,z}=body.position
  assert.ok(y>k.floor(x,z)+2&&y< -25&&x>=-118.21&&x<=-109&&z>108&&z<118)
 }
 assert.ok(body.position.distanceTo(held)<.11)
 tick(38,true,V(0,0,0))
 assert.ok(!body.visible&&!k.coast.nearest(body.position,1.1))
})

test('the station can wake first, both repairs survive reload, and the tram gains light only nearby',()=>{
 const entries=[...deepNotes,...lostGear(kit().floor).map(q=>q.page)]
 for(const e of entries)assert.ok(photos[e.id]?.startsWith('data:image/webp;base64,'))
 let save,builds=0
 const load=()=>openJournal({entries,read:()=>save,write:(_,s)=>{save=s;return true}})
 const build=book=>createAbyss({book,makeKit(){builds++;return kit()},notice(){},
  sound:{surveySignal(){},bubble(){},tap(){},call(){}}})
 const book=load(),a=build(book)
 const p=V(-119,-30,119.55),tour=V(19,-6,34)
 const tram={active:true,body:new T.Group()}
 tram.body.position.copy(tour)
 const uniforms={lit:{value:0},lamp:{value:V()},lampDir:{value:V()}}
 a.tick(0,tour);assert.equal(builds,0)
 a.tick(1,V(-64,0,116));assert.equal(builds,1)
 a.tick(2,p);assert.equal(builds,4)
 assert.ok(a.perform(p)&&book.queued('deepLog'))
 a.light(uniforms,tram,tour)
 assert.equal(uniforms.lit.value,0)
 assert.equal(a.perform(V(-109,0,111.45)),false)
 assert.ok(a.perform(V(-109,-31,111.45)))
 const copy=load(),b=build(copy)
 assert.ok(copy.queued('mica')&&copy.queued('deepLog'))
 b.light(uniforms,tram,V(80,-3,51));assert.equal(uniforms.lit.value,0)
 b.light(uniforms,tram,tour);assert.equal(uniforms.lit.value,1)
 assert.equal(uniforms.lampDir.value.z,-1)
 assert.deepEqual(tram.body.position.toArray(),tour.toArray())
})
