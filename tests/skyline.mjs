import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
const root=new URL(existsSync(new URL('../dist/bay.js',import.meta.url))?'../dist/':'../',import.meta.url)
const T=await import(new URL('three.js',root))
const {geometryKit}=await import(new URL('geometry.js',root))
const {northQuay}=await import(new URL('skyline.js',root))

test('promenade detail switches with distance without rebuilding meshes or changing contacts',()=>{
 const scene=new T.Scene(),kit=geometryKit(scene,new T.MeshBasicMaterial())
 const contacts=[],coast={add:(shape,kind)=>contacts.push(kind)}
 const relics={knockGoal:30,register:(id,label,x,z,models)=>({
  count:0,other:{count:0},parts:models.map(m=>({mesh:m.mesh()}))
 })}
 const city=northQuay({...kit,T,coast,relics})
 const count=scene.children.length
 const move=z=>city.spin(.5,new T.Vector3(22,1,z))
 move(20)
 const lod=scene.children.filter(m=>m.geometry.drawRange.count<m.geometry.index.count)
 assert.equal(lod.length,1)
 const {geometry}=lod[0],far=geometry.drawRange.count
 assert.ok(far>0&&far%3===0)
 assert.ok(geometry.attributes.position.array.every(Number.isFinite))
 assert.ok(geometry.index.array.every(v=>v<geometry.attributes.position.count))
 move(-25)
 assert.ok(geometry.drawRange.count>=geometry.index.count)
 // The same boundary position retains the previous state to prevent flicker.
 move(3)
 assert.ok(geometry.drawRange.count>=geometry.index.count)
 move(10)
 move(3)
 assert.equal(geometry.drawRange.count,far)
 move(-55)
 assert.ok(geometry.drawRange.count>=geometry.index.count)
 assert.equal(scene.children.length,count)
 assert.deepEqual(contacts,['office','wood'])
})
