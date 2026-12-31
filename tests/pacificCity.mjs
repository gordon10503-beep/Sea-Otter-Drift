import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../three.js'
import {V} from '../math.js'
import {geometryKit} from '../geometry.js'
import {Surfaces} from '../contacts.js'
import {harbourDamage} from '../harbourDamage.js'
import {pacificCity,cityFittings} from '../pacificCity.js'

function build(){
 const coast=new Surfaces(),roots=[],events=[]
 function makeKit(){
  const scene=new T.Group()
  roots.push(scene)
  return {...geometryKit(scene),scene,T,coast,floor:()=>-16,wave:()=>0}
 }
 const city=pacificCity({makeKit,sound:{tap:k=>events.push(k),collect:()=>events.push('gift')},
  give:()=>true,notice(){}})
 return {city,coast,roots,events,makeKit}
}

test('canals clear the swimmer, with a submerged bypass under the moving launch',()=>{
 const {city,coast,roots}=build()
 city.tick(V(),0)
 assert.equal(roots.length,0)
 const p=V(100,0,-121)
 city.tick(p,0)
 for(let z=-143;z<=-99;z+=.25){
  assert.ok(!coast.nearest(V(100,-2,z),.9))
  if(Math.abs(z+121)>3)assert.ok(!coast.nearest(V(100,0,z),.9))
 }
 for(let x=73;x<=127;x+=.25)assert.ok(!coast.nearest(V(x,-2,-121),.9))
 const boat=coast.moving[0].mesh,first=boat.position.clone()
 city.tick(p,8)
 assert.ok(boat.position.distanceTo(first)>15)
 assert.equal(coast.nearest(boat.position,.9)?.moving,boat)
 city.tick(V(),9)
 assert.ok(!boat.visible&&!roots[0].visible)
 city.tick(p,10)
 assert.equal(roots.length,1)
})

test('a delivery requires a second action by the basket, then cools down independently of the fare bell',()=>{
 const {city,events}=build(),p=V(99.6,0,-126.6)
 city.tick(p,1)
 assert.equal(city.prompt(p),'Lower basket')
 assert.ok(city.perform(p))
 assert.ok(!city.perform(p))
 city.tick(p,5)
 assert.equal(city.prompt(p),'Take shell')
 assert.ok(!city.perform(V(99.6,-1,-128)))
 assert.ok(city.perform(p))
 assert.ok(!city.perform(p))
 assert.equal(events.filter(e=>e==='gift').length,1)
 const stop=V(89,-13.67,-107)
 city.tick(stop,10)
 assert.equal(city.prompt(stop),'Ring fare bell')
 assert.ok(city.perform(stop))
 assert.ok(!city.perform(stop))
 city.tick(p,20)
 assert.equal(city.prompt(p),'Lower basket')
})

test('the two city fittings have reachable strike plates and rebuild only after swimming clear',()=>{
 const {makeKit,city,coast}=build()
 const docks=harbourDamage({extra:cityFittings,button:{},makeKit})
 for(const site of cityFittings){
  const p=V(site.x,0,site.z+.72)
  city.tick(p,0)
  docks.tick(0,0,p)
  assert.ok(!coast.nearest(p,.55))
  const {fitting}=docks.target(p)
  for(let j=1;j<=site.hits;j++)assert.ok(docks.strike(fitting,p,j))
  assert.ok(docks.fallen(site.id))
  assert.ok(!docks.repair())
 }
 docks.tick(0,25,V())
 assert.ok(docks.repair())
 assert.ok(cityFittings.every(s=>!docks.fallen(s.id)))
})
