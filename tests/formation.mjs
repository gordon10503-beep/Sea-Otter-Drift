import {existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
const root=new URL(existsSync(new URL('../dist/formation.js',import.meta.url))?'../dist/':'../',import.meta.url)
const {station,groupFrame}=await import(new URL('formation.js',root))
test('group framing increases with size, leaving the starter pup at normal zoom',()=>{
 for(const aspect of [.46,1,1.7]){
  assert.equal(groupFrame(0,aspect),1)
  assert.equal(groupFrame(1,aspect),1)
  for(let i=2;i<=19;i++)assert.ok(groupFrame(i,aspect)>groupFrame(i-1,aspect))
 }
 assert.ok(groupFrame(4,.5)>groupFrame(4,1.5))
})
test('swim lanes vary in depth, leave the centre open and come up to rest',()=>{
 for(let t=0;t<30;t+=.5){
  const group=Array.from({length:19},(_,i)=>station(i,t,1,-3,0,i%3===0))
  const y=group.slice(0,4).map(o=>o.y)
  assert.ok(Math.max(...y)-Math.min(...y)>.8)
  for(const [i,o] of group.entries()){
   const r=Math.hypot(o.side,o.lead)
   assert.ok(r>.72&&r<5)
   assert.ok(station(i,t,0,0,0,false).y<=0)
   assert.ok(station(i,t,0,0,1,false).y===0)
  }
 }
})
