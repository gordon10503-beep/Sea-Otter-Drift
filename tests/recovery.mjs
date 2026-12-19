import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
const root=new URL(existsSync(new URL('../dist/recovery.js',import.meta.url))?'../dist/':'../',import.meta.url)
const {LIMIT}=await import(new URL('world.js',root))
const {restore,inspect,spend,findBed,welcome,perks,prize}=await import(new URL('recovery.js',root))
test('the first third succeeds, the next stone has two thirds odds, then a guaranteed fit',()=>{
 for(const [roll,want] of [[.32,1],[.34,2],[.66,2],[.67,3],[.999,3]]){
  const gear=restore({missing:true},0)
  let count=0
  do{count++;assert.ok(count<=3)}while(!inspect(gear,roll))
  assert.equal(count,want);assert.ok(!gear.missing)
 }
})
test('a saved empty pouch stays empty even after 30 lifetime collections',()=>{
 const gear=restore(null,30)
 assert.equal(gear.gifts,3)
 for(let i=0;i<3;i++)assert.ok(spend(gear))
 assert.ok(!spend(restore(gear,30)))
 assert.equal(restore({missing:true,trial:2},5).trial,2)
})
test('a stone search near the boundary stays within swimming range',()=>{
 for(let a=0;a<6.28;a+=.17){
  const p={x:LIMIT*Math.cos(a),z:LIMIT*Math.sin(a)}
  const target=findBed(p,0,()=>-6,()=>true,a)
  assert.ok(Math.hypot(target.x,target.z)<=LIMIT-3)
  assert.ok(Math.hypot(target.x-p.x,target.z-p.z)>13.99)
 }
})

test('welcome gift rolls are saved once per friend and rewards respect capacity',()=>{
 const kit=restore(null,0)
 assert.equal(welcome(kit,'1,0',()=>.149),true)
 assert.equal(welcome(kit,'2,0',()=>.15),false)
 const saved=restore(JSON.parse(JSON.stringify(kit)),0)
 assert.equal(welcome(saved,'2,0',()=>0),false)
 assert.equal(welcome(saved,'1,0',()=>0),false)
 assert.equal(saved.gifts,1)
 assert.equal(prize(saved),400)
 assert.equal(welcome(saved,'3,0',()=>0),false)
 assert.equal(saved.gifts,3)
})
test('only close friends distract pursuers and both bonuses have limits',()=>{
 assert.deepEqual(perks(0,0),{swim:0,slow:0})
 assert.deepEqual(perks(3,1),{swim:6,slow:3})
 assert.deepEqual(perks(19,19),{swim:10,slow:12})
})
