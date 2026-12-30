import test from 'node:test'
import assert from 'node:assert/strict'
import {studio} from '../tools/studio.mjs'
import {tune,startScene} from '../tools/panel.mjs'
import {once} from 'node:events'
import {existsSync} from 'node:fs'
const root=new URL(existsSync(new URL('../dist/bay.js',import.meta.url))?'../dist/':'../',import.meta.url)
const {movementRules}=await import(new URL('tuning.js',root))

test('local settings stay bounded and preserve the original rules',()=>{
 const result=tune('movementRules',movementRules,new URLSearchParams('swim=4.2&dash=400&vertical=NaN&board=4'))
 assert.deepEqual(result,{...movementRules,swim:4.2})
 assert.ok(Object.isFrozen(result))
 assert.equal(movementRules.swim,3.2)
})

test('the arcade preview starts four metres before the first gate, facing through it',async()=>{
 const {courses}=await import(new URL('depths.js',root))
 const {Vector3}=await import(new URL('three.js',root))
 const pos=new Vector3(),vel=new Vector3(1,2,3)
 let bearing
 startScene('rings',{pos,vel,courses,look:a=>bearing=a})
 const {x,y,z}=courses[0].rings[0]
 assert.ok(pos.addScaledVector(new Vector3(-Math.sin(bearing),0,-Math.cos(bearing)),4)
   .distanceTo(new Vector3(x,y,z))<1e-7)
 assert.equal(vel.length(),0)
})

test('startup loads one URL per module, reuses preloads and isolates preview saves and tooling',async t=>{
 const server=studio().listen(0,'127.0.0.1')
 t.after(()=>server.close())
 await once(server,'listening')
 const url='http://127.0.0.1:'+server.address().port
 const entry=await (await fetch(url)).text()
 const pending=new Set([entry.match(/src="\.\/([^"]*bay\.js[^"]*)"/)[1]])
 const files={}
 for(const path of pending){
  const response=await fetch(url+'/'+path)
  assert.equal(response.status,200,path)
  const src=files[path.split('?')[0]]=await response.text()
  for(const [,dep] of src.matchAll(/from\s*['"]\.\/([^'"]+)['"]/g))pending.add(dep)
 }
 // Browsers cache the complete URL. A stale query can fetch a module twice.
 const preloads=Array.from(entry.matchAll(/rel="modulepreload" href="\.\/([^"]+)"/g),m=>m[1])
 assert.ok(preloads.length)
 assert.deepEqual(preloads.filter(path=>!pending.has(path)),[],'unused module preloads')
 assert.equal(pending.size,Object.keys(files).length,'multiple versions of one module')
 assert.ok(files['panel.mjs'])
 assert.match(files['saves.js'],/const localStorage=/)
 assert.match(files['tuning.js'],/export const movementRules=tune/)
 assert.equal((await fetch(url+'/tests/support/baseline.json')).status,404)
})

test('the kelp presets start at the pickup and above its recovered canopy',async()=>{
 const {Vector3}=await import(new URL('three.js',root))
 const pos=new Vector3(),vel=new Vector3(1,2,3)
 const bed={id:'fronds',x:14,y:-12,z:-2}
 const meals=[]
 const game={pos,vel,look(){},forest:{patches:[bed],eat:(...args)=>meals.push(args)}}
 startScene('bed',game)
 assert.ok(pos.distanceTo(new Vector3(bed.x,bed.y+.392,bed.z+.1))<1.94)
 assert.equal(meals.length,0)
 startScene('canopy',game)
 assert.equal(pos.y,0)
 assert.equal(vel.length(),0)
 assert.deepEqual(meals,[['fronds',-12]])
})
