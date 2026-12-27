import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../three.js'
import {geometryKit} from '../geometry.js'
import {Surfaces} from '../contacts.js'
import {outerShelf} from '../shelf.js'
import {offshoreNotes} from '../outerWaters.js'
import {yardNote} from '../drydock.js'
import {HOME_RADIUS,LIMIT} from '../world.js'
import photos from '../postcards.js'

test('both otter profiles and each offshore page have separate gameplay photographs',()=>{
 const ids=[...offshoreNotes.map(e=>e.id),yardNote.id,'riverProfile','seaProfile']
 assert.equal(new Set(ids.map(id=>photos[id])).size,ids.length)
 for(const id of ids){
  assert.match(photos[id],/^data:image\/webp;base64,/)
  const b=Buffer.from(photos[id].split(',')[1],'base64')
  assert.equal(b.toString('ascii',8,12),'WEBP')
  assert.equal(b.readUInt32LE(4)+8,b.length)
 }
})

test('crossing the extended shelf releases departed geometry and collision batches on every return',()=>{
 const scene=new T.Scene(),coast=new Surfaces(),seabedTiles=[]
 const kit=geometryKit(scene,new T.MeshBasicMaterial())
 let disposed=0
 const shelf=outerShelf({...kit,coast,nature:{grove(){}},floor:()=>-10,seabedTiles,
  prepareBed(mesh){seabedTiles.push(mesh);mesh.geometry.addEventListener('dispose',()=>disposed++)}})
 for(let trip=0;trip<2;trip++){
  for(let i=0;i<220;i++)shelf.stream({x:(LIMIT+HOME_RADIUS)/2,z:0})
  const n=shelf.count
  assert.ok(n>50&&n<320)
  assert.equal(seabedTiles.length,n)
  assert.ok(coast.grid.size>0)
  shelf.stream({x:0,z:0})
  assert.equal(shelf.count,0)
  assert.equal(coast.grid.size,0)
  assert.equal(seabedTiles.length,0)
  assert.equal(disposed,n*(trip+1))
  assert.equal(scene.children.length,0)
 }
})
