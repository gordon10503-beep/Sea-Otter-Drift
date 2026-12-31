import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../three.js'
import {geometryKit} from '../geometry.js'
import {coastlines} from '../coastlines.js'

const net=new T.Vector3(123,-14,71),bed=new T.Vector3(123,-14,65.25)
const buoy=new T.Vector3(-113,0,-78),away=new T.Vector3()
function fixture(raw){
 const roots=[],writes=[]
 const game=coastlines({makeKit(){
  const scene=new T.Group()
  roots.push(scene)
  return {...geometryKit(scene,new T.MeshBasicMaterial()),scene,floor:()=>-15}
 },read:()=>raw,write:(key,data)=>writes.push([key,data]),notice(){},sound:{salvage(){},bubble(){},collect(){}}})
 return {...game,roots,writes}
}

test('both coastal sites require explicit input and independently restore on the next swim',()=>{
 const f=fixture()
 f.tick(away,0)
 assert.equal(f.roots.length,0)
 f.tick(net,1)
 assert.equal(f.prompt(net,1),'Roll up net')
 assert.equal(f.prompt(bed,1),undefined)
 assert.equal(f.writes.length,0)
 assert.ok(f.perform(net,1))
 assert.ok(!f.perform(net,2))
 assert.equal(f.prompt(bed,7),'Wave at anemones')
 assert.ok(f.perform(bed,7))
 assert.ok(!f.perform(bed,8))
 assert.equal(f.writes.length,1)
 assert.equal(f.photo(bed,1).label,'Sea star')
 f.tick(buoy,10)
 assert.equal(f.prompt(buoy,10),'Untangle buoy')
 assert.ok(f.perform(buoy,10))
 assert.deepEqual(f.writes[1],['otter-coastlines-v1',{version:1,done:['net','bird']}])
 const again=fixture(f.writes[1][1])
 again.tick(net,0);again.tick(buoy,1)
 assert.equal(again.prompt(bed,1),'Wave at anemones')
 assert.equal(again.prompt(buoy,1),undefined)
 assert.equal(again.writes.length,0)
})

test('the puffin dives and returns on the simulation clock and a frozen portrait stays put',()=>{
 const f=fixture({version:2,done:[]})
 f.tick(buoy,0);f.perform(buoy,0)
 const shot=f.photo(buoy,.5),p=shot.point.clone()
 assert.equal(shot.label,'Puffin')
 f.tick(buoy,8)
 assert.ok(!f.photo(buoy,1))
 assert.ok(f.photo(new T.Vector3(-115,-12,-78),1).point.y< -10)
 assert.deepEqual(shot.point,p)
 f.tick(buoy,23)
 assert.ok(f.photo(buoy,1).point.distanceTo(p)<.2)
 f.tick(away,24)
 assert.equal(f.roots[0].visible,false)
 f.tick(buoy,25)
 assert.equal(f.roots.length,1)
 assert.equal(f.writes.length,0)
})
