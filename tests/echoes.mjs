import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../three.js'
import {geometryKit} from '../geometry.js'
import {Surfaces} from '../contacts.js'
import {echoes} from '../echoes.js'
const p=(x,y,z)=>new T.Vector3(x,y,z)
function fixture(){
 const coast=new Surfaces(),root=new T.Group(),events=[]
 const game=echoes({makeKit:()=>({...geometryKit(root,new T.MeshBasicMaterial()),coast,
  scene:root,floor:()=>-18}),sound:{tap(){},bubble(){},salvage(){}},notice:s=>events.push(s)})
 game.tick(p(111,-14,-92),10)
 return {game,coast,root,events}
}
test('Old Drain has an open route, roof exit and boat entry with room for a swimmer',()=>{
 const {coast}=fixture()
 for(let z=-101;z<=-82;z+=.2)assert.ok(!coast.nearest(p(111,-14.5,z),1.25))
 for(let y=-16;y<0;y+=.2)assert.ok(!coast.nearest(p(111,y,-92),1.4))
 for(const z of [-97,-87])assert.equal(coast.nearest(p(111,-11.3,z),.3)?.kind,'wreck')
 for(let z=-86;z<=-77;z+=.2)assert.ok(!coast.nearest(p(118,-12,z),1.1))
 assert.equal(coast.nearest(p(118,-14.3,-80),.3)?.kind,'wreck')
})
test('the valve needs explicit input, opens once and keeps the grate open on return',()=>{
 const {game,events,root}=fixture()
 const valve=p(111,-15.4,-96.4),away=p(0,0,0)
 const before=root.children.map(m=>m.position.clone())
 game.tick(valve,45)
 assert.ok(root.children.every((m,i)=>m.position.equals(before[i])))
 assert.equal(game.prompt(valve,45),'Turn red valve')
 assert.equal(game.perform(away,45),false)
 assert.equal(game.perform(valve,45),true)
 assert.equal(game.perform(valve,46),false)
 game.tick(away,54)
 assert.equal(root.visible,false)
 game.tick(valve,61)
 assert.equal(game.prompt(valve,61),undefined)
 assert.equal(events.length,1)
 assert.equal(root.children.filter((m,i)=>m.position.distanceTo(before[i])>.5).length,4)
 for(const mesh of root.children){
  assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite))
  assert.ok(mesh.userData.submerged)
 }
})
test('the bell is repeatable from the cabin and cannot be rung from above the roof',()=>{
 const {game}=fixture(),deck=p(118,-12,-83)
 assert.equal(game.prompt(p(118,-9.45,-82),10),undefined)
 assert.equal(game.prompt(deck,10),'Ring ship bell')
 assert.ok(game.perform(deck,10))
 assert.ok(!game.perform(deck,11))
 assert.ok(game.perform(deck,14))
})
