import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera} from '../three.js'
import {geometryKit} from '../geometry.js'
import {climate,showers} from '../climate.js'

test('the automatic cycle clears again and manual transitions start from the current blend',()=>{
 const a=climate()
 const seen=new Set()
 for(let i=0;i<2700;i++){
  a.tick(.1,0,0)
  seen.add(a.name)
  assert.ok(a.mist>=0&&a.mist<=1)
 }
 assert.equal(seen.size,5)
 assert.equal(a.name,'Clear')
 assert.equal(a.mist,0)
 a.choose('Storm')
 a.tick(1.5,0,0)
 assert.equal(a.storm,.5)
 a.choose('Snow')
 a.tick(0,0,0)
 assert.equal(a.storm,.5)
 a.tick(3,0,0)
 assert.equal(a.snow,1)
 a.choose('Auto')
 a.tick(10,0,0)
 assert.equal(a.snow,0)
})

test('the northern islands are colder and exposed water has stronger currents across frame rates',()=>{
 function sample(hz,z){
  const a=climate()
  a.choose('Snow')
  for(let i=0;i<6*hz;i++)a.tick(1/hz,0,z)
  return a
 }
 const bay=sample(60,0),north=sample(60,-90),slow=sample(30,-90)
 assert.ok(north.cold>bay.cold&&north.wind>bay.wind)
 assert.ok(Math.abs(slow.cold-north.cold)<.001)
})

test('switching to Auto during the same rain front keeps the current intensity',()=>{
 const a=climate()
 for(let i=0;i<430;i++)a.tick(.1,0,0)
 a.choose('Rain')
 const before=a.tick(2,0,0).rain
 a.choose('Auto')
 assert.equal(a.tick(0,0,0).rain,before)
 assert.ok(a.tick(.1,0,0).rain>=before)
})

test('snow has six tips, keeps rain streaks separate and disappears underwater',()=>{
 const scene=new Group(),draw=showers(geometryKit(scene).Shape)
 const cam=new PerspectiveCamera(),air={snow:.5,rain:.5}
 cam.position.x=4
 draw(cam,1,air,true,false)
 const [rain,snow]=scene.children
 assert.equal(rain.geometry.drawRange.count,105*6)
 assert.equal(snow.geometry.drawRange.count,105*36)
 const p=snow.geometry.attributes.position
 for(let j=1;j<=12;j++){
  const radius=Math.hypot(p.getX(j)-p.getX(0),p.getY(j)-p.getY(0))
  assert.ok(Math.abs(radius-.034*(j%2?1:.46))<1e-5)
 }
 draw(cam,2,air,false,true)
 assert.ok(!rain.visible&&!snow.visible)
})

test('showers taper, lean further in storms and freeze with the photo clock',()=>{
 const scene=new Group(),draw=showers(geometryKit(scene).Shape)
 const cam=new PerspectiveCamera(),air=climate()
 const [rain]=scene.children,p=rain.geometry.attributes.position
 function streak(mode){
  air.choose(mode)
  air.tick(3,0,0)
  draw(cam,5,air,false,false)
  let i=0
  while(i<p.count&&p.getX(i)===p.getX(i+1))i+=4
  assert.ok(i<p.count)
  const width=p.getX(i+1)-p.getX(i),tail=p.getX(i+2)-p.getX(i+3)
  assert.ok(tail>0&&tail<width*.4)
  return (p.getX(i)+p.getX(i+1)-p.getX(i+2)-p.getX(i+3))/(2*(p.getY(i+2)-p.getY(i)))
 }
 const light=streak('Rain')
 assert.ok(light>0&&streak('Storm')>light*3)
 const frozen=p.array.slice()
 draw(cam,5,air,false,false)
 assert.deepEqual(p.array,frozen)
 air.choose('Fog')
 air.tick(3,0,0)
 draw(cam,8,air,false,false)
 assert.equal(air.fog,1)
 assert.ok(!rain.visible)
})
