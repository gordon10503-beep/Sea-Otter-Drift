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

const {invite,reached,approachSpeed,callRadius}=await import(new URL('formation.js',root))
test('Call accepts the 10 m boundary, preserves an existing reply and waits for arrival',()=>{
 const pup={pup:true}
 assert.equal(callRadius,10)
 assert.equal(invite(pup,10.01,0,0),false)
 assert.ok(invite(pup,10,0,0))
 const ticket=pup.invite
 assert.equal(invite(pup,7,1,1),false)
 assert.equal(pup.invite,ticket)
 assert.equal(reached(pup,0,1),false)
 assert.equal(reached(pup,3,4),false)
 assert.ok(reached(pup,3,2))
 assert.equal(invite({following:true},1,1,0),false)
})
test('responders turn first and paddle continuously even when the leader swims away',()=>{
 for(const fps of [15,30,60,120]){
  const o={pup:true}
  invite(o,8,0,0)
  assert.equal(approachSpeed(o,0,8,0),0)
  assert.equal(approachSpeed(o,1,8,Math.PI),0)
  let distance=8,t=0
  for(;t<10&&!reached(o,t,distance);t+=1/fps){
   const pace=approachSpeed(o,t,distance,0,3.52)
   assert.ok(pace>=0&&pace<=5.1)
   distance+=(3.52-pace)/fps
  }
  assert.ok(t>4&&t<10)
 }
})
test('floating neighbours settle side by side with clear space for their tails',()=>{
 const raft=[{side:0,lead:0}]
 for(let i=0;i<19;i++){
  const p=station(i,1,0,0,1,false)
  for(const q of raft)assert.ok(Math.abs(p.side-q.side)>.48||Math.abs(p.lead-q.lead)>1.5)
  raft.push(p)
 }
 assert.ok(Math.abs(raft[1].side)<.6)
})
