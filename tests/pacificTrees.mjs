import {test} from 'node:test'
import assert from 'node:assert/strict'
import {geometryKit} from '../geometry.js'
import {pacificTrees} from '../pacificTrees.js'

const {Shape,tint}=geometryKit()
const floor=(x,z)=>1.14+.32*x-.17*z
const trees=pacificTrees({floor,tint})
const cases=[['fir','pine',32816],['fir','crag',982173],['windPine','beach',162890601]]

function tree([model,kind,seed],detail,g=new Shape()){
 let samples=0
 function draw(){
  samples++
  return (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
 }
 trees[model](g,0,1,0,4,draw,detail,kind)
 assert.equal(samples,model==='fir'?4:1)
 return g
}

test('tree detail preserves the grove stream and can be built in any order',()=>{
 const stand=new Shape()
 for(const entry of cases){
  const near=tree(entry,true),far=tree(entry,false)
  const n=stand.p.length,k=stand.i.length
  tree(entry,true,stand)
  assert.deepEqual(stand.p.slice(n),near.p)
  assert.deepEqual(stand.c.slice(n),near.c)
  assert.deepEqual(stand.i.slice(k),near.i.map(i=>i+n/3))
  assert.deepEqual(tree(entry,false),far)
 }
 assert.notDeepEqual(tree(cases[0],true).p,tree(['fir','pine',32817],true).p)
})

test('distant stands retain the trunk, branch tips and crown location within a mobile mesh budget',()=>{
 for(const entry of cases){
  const near=tree(entry,true),far=tree(entry,false)
  for(const g of [near,far]){
   assert.equal(g.p.length,g.c.length)
   assert.ok(g.p.every(Number.isFinite)&&g.c.every(Number.isFinite))
   assert.ok(g.i.every(i=>Number.isInteger(i)&&i>=0&&3*i<g.p.length))
  }
  assert.ok(near.i.length/3<=430&&near.i.length>far.i.length)
  assert.ok(far.i.length/3<=80)
  const points=g=>Array.from({length:g.p.length/3},(_,i)=>g.p.slice(i*3,i*3+3))
  const close=points(near),distant=points(far)
  const key=p=>p.map(Math.fround).join(',')
  const model=new Set(close.map(key))
  assert.ok(distant.filter(p=>model.has(key(p))).length>=.89*distant.length)
  const top=rows=>Math.max(...rows.map(p=>p[1]))
  assert.ok(Math.abs(top(close)-top(distant))<.14)
  assert.ok(top(close)>4.7&&top(close)<5.3)
  const roots=close.filter(([x,y,z])=>Math.hypot(x,z)>.35&&Math.abs(y-floor(x,z))<.05)
  assert.ok(roots.length>=3)
 }
})

test('the broken leader on an exposed crag stays bare at both distances',()=>{
 const green=g=>g.c.some((v,i)=>i%3===1&&v>g.c[i-1])
 for(const detail of [true,false]){
  const snag=tree(['fir','crag',11],detail),sheltered=tree(['fir','pine',11],detail)
  assert.equal(green(snag),false)
  assert.equal(green(sheltered),true)
  assert.ok(snag.i.length<sheltered.i.length)
  assert.ok(snag.p.some((v,i)=>i%3===1&&v>4.7))
 }
})
