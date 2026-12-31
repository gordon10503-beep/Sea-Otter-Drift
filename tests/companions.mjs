import test from 'node:test'
import assert from 'node:assert/strict'
import {companionSave} from '../companions.js'
import {station} from '../formation.js'

const family=()=>[{friendId:null,following:true},{friendId:'a'},{friendId:'b'}]

test('only joined otters return, in formation order, and Roam survives refresh',()=>{
 let saved
 const group=family()
 group[0].rank=1
 group[1].invite={start:1}
 Object.assign(group[2],{following:true,rank:0})
 const open=members=>companionSave(members,()=>saved,(key,value)=>{
  assert.equal(key,'otter-companions-v1')
  saved=value
  return true
 })
 open(group).save()
 const again=family(),placed=[]
 const session=open(again)
 session.restore(o=>placed.push(o.friendId))
 assert.deepEqual(placed,['b',null])
 assert.equal(again[0].rank,1)
 for(const o of again)o.following=false
 session.save()
 const solo=family()
 open(solo).restore(()=>assert.fail())
 assert.ok(!solo.some(o=>o.following))
})

test('unavailable or unknown saves keep the starter, and a future save is protected',()=>{
 for(const data of [null,{version:1,ids:[null]},{version:1,ids:['missing']},{version:2,ids:[]}]){
  const group=family(),session=companionSave(group,()=>data,()=>assert.fail())
  session.restore(()=>assert.fail())
  assert.ok(group[0].following)
  if(data?.version===2)assert.equal(session.save(),false)
 }
})

test('all 21 sea otters can return once each including lazy cove residents',()=>{
 const group=Array.from({length:19},(_,i)=>({friendId:String(i)}))
 const ids=[...group.map(o=>o.friendId),'mother','pup','mother','unknown']
 const session=companionSave(group,()=>({version:1,ids}))
 if(session.includes('mother'))group.push({friendId:'mother'},{friendId:'pup'})
 const ranks=[]
 session.restore((o,rank)=>{
  assert.ok(Object.values(station(rank,0,0,0,0,false)).every(Number.isFinite))
  ranks.push(rank)
 })
 assert.equal(ranks.length,21)
 assert.equal(new Set(ranks).size,21)
})
