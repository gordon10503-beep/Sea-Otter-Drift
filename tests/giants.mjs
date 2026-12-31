import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../three.js'
import {geometryKit} from '../geometry.js'
import {giants,passage,relics} from '../giants.js'

function setup(){
 const scene=new T.Scene(),events=[]
 const game=giants({makeKit(){
  const root=new T.Group()
  scene.add(root)
  return {...geometryKit(root,new T.MeshBasicMaterial()),scene:root,floor:()=>-15}
 },reduced:()=>false,notice(){},sound:{
  blow:()=>events.push('breath'),salvage:i=>events.push(i),
  whales:(_,reply)=>events.push(reply?'reply':'call')
 }})
 return {game,scene,events}
}
test('the pair stays in the western passage and surfaces together with a short delay',()=>{
 for(let i=0;i<880;i++){
  const a=passage(i/10),b=passage(i/10,true)
  assert.ok(Math.hypot(a.x,a.z)<180&&a.x<=-141&&a.y>=-6.1)
  const gap=Math.hypot(a.x-b.x,a.z-b.z)
  assert.ok(gap>2.5&&gap<9)
 }
 assert.ok(passage(22).y>-.9&&passage(23.3,true).y>-.5)
})
test('camera previews are quiet, underwater calls are spaced and the calf replies on Call',()=>{
 const {game,scene,events}=setup(),p={x:-156,z:0,y:-3}
 game.tick(p,22,false)
 assert.deepEqual(events,[])
 game.tick(p,22)
 game.tick(p,22.05)
 assert.ok(game.call(p,23))
 assert.ok(!game.call(p,24))
 assert.deepEqual(events,['breath','call','reply'])
 game.tick(p,25)
 assert.equal(scene.children.filter(m=>m.visible).length,1)
 scene.traverse(m=>{
  if(m.isMesh)assert.ok(m.geometry.attributes.position.array.every(Number.isFinite))
 })
 game.tick({x:0,z:0,y:0},30)
 assert.ok(scene.children.every(m=>!m.visible))
})
test('each seabed interaction requires a close dive, explicit input and its own cooldown',()=>{
 const {game,events,scene}=setup()
 relics.forEach(([x,z,label],i)=>{
  const p={x,y:-14,z:z+2}
  game.tick(p,1)
  assert.equal(game.prompt({...p,y:0},1),undefined)
  assert.equal(game.prompt(p,1),label)
  assert.equal(events.length,i)
  assert.ok(game.perform(p,1))
  assert.ok(!game.perform(p,2))
  game.tick(p,4)
  assert.equal(game.prompt(p,12),label)
 })
 assert.deepEqual(events,[0,1,2])
 assert.equal(scene.children.length,4)
})
