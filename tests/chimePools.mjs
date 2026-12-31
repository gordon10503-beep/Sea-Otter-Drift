import test from 'node:test'
import assert from 'node:assert/strict'
import {channel,tideLevel,drift,poolBed,swell} from '../tides.js'
import {chimePools} from '../chimePools.js'
import {geometryKit} from '../geometry.js'
import {Surfaces} from '../contacts.js'
import {Group,Vector3} from '../three.js'

const {x,z}=channel
test('a flood carries a floating otter north and the ebb returns it without crossing the ends',()=>{
 for(const hz of [30,60,120]){
  const p=new Vector3(x,0,z+15)
  for(let i=0;i<36*hz;i++)drift(p,i/hz,1/hz)
  assert.ok(p.z<z-15&&p.z>=z-16)
  for(let i=36*hz;i<72*hz;i++)drift(p,i/hz,1/hz)
  assert.ok(p.z>z+15&&p.z<=z+16)
 }
 for(const p of [new Vector3(x,-1,z),new Vector3(x+3,0,z),new Vector3(0,0,0)]){
  const before=p.clone()
  drift(p,18,1)
  assert.deepEqual(p,before)
 }
})

test('the tide submerges the low shelves and leaves existing passages at their prior level',()=>{
 assert.ok(swell(x,z,0,1)<-.12)
 assert.ok(swell(x,z,36,1)>.12)
 for(const [u,v] of [[-94,1],[-119,106],[0,151],[-2,7],[-116,-91]]){
  assert.equal(tideLevel(u,v,0),0)
  assert.equal(poolBed(u,v,-16),-16)
 }
})

test('all three pools have open centre lanes, side access and repeatable crab replies',()=>{
 const scene=new Group(),coast=new Surfaces(),events=[]
 const pools=chimePools({...geometryKit(scene),coast,floor:(a,b)=>poolBed(a,b,-18),wave:()=>0,
  reduced:()=>false,sound:{tap:k=>events.push(k),bubble:()=>events.push('reply')},notice(){}})
 const p=new Vector3()
 pools.tick(p,0)
 assert.equal(scene.children.length,0)
 p.set(x,0,z)
 pools.tick(p,10)
 const count=scene.children.length
 for(let v=z-16;v<=z+16;v+=.25)for(const u of [x-1,x,x+1]){
  assert.ok(!coast.nearest(new Vector3(u,0,v),.55))
 }
 for(const v of [z-10,z+10])for(let u=x-9;u<x;u+=.25){
  assert.ok(!coast.nearest(new Vector3(u,0,v),.43))
 }
 assert.equal(pools.call(p,11),false)
 for(const j of [-1,0,1])assert.ok(pools.call(new Vector3(x+(j?1:-1)*2,0,z+j*10),12))
 pools.tick(p,36);pools.tick(p,36.1)
 assert.equal(events.filter(k=>k==='bell').length,1)
 assert.equal(events.filter(k=>k==='reply').length,9)
 pools.tick(new Vector3(),40)
 assert.ok(scene.children.every(m=>!m.visible))
 pools.tick(p,45)
 assert.equal(scene.children.length,count)
})
