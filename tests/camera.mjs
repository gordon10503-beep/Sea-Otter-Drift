import {existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
const root=new URL(existsSync(new URL('../dist/camera.js',import.meta.url))?'../dist/':'../',import.meta.url)
const {gestures,preferences,defaults}=await import(new URL('camera.js',root))

function fixture(options={}){
 let turn=0,tilt=0,zoom=0
 const g=gestures({...defaults,...options},(a,b)=>{turn+=a;tilt+=b},n=>zoom+=n)
 const move=(id,x,y=0,type='pointermove')=>g.move({pointerId:id,clientX:x,clientY:y,type})
 return {...g,move,down:(id,x)=>move(id,x,0,'pointerdown'),read:()=>[turn,tilt,zoom]}
}
test('settings survive reload with safe bounds and tolerate missing or damaged storage',()=>{
 assert.deepEqual(preferences('bad'),defaults)
 const prefs=preferences('{"look":12,"pinch":999,"fx":false,"smooth":"false"}')
 assert.deepEqual(prefs,{...defaults,look:20,pinch:120,fx:false})
 assert.deepEqual(preferences(JSON.stringify(prefs)),prefs)
})
test('tap jitter, interrupted drag and stale events do not rotate',()=>{
 const g=fixture()
 g.down(1,10);g.move(1,13);g.tick(.02)
 assert.deepEqual(g.read(),[0,0,0])
 g.move(1,60);g.reset();g.move(1,500);g.tick(.02)
 assert.deepEqual(g.read(),[0,0,0])
})
test('pinch changes zoom only, even across finger crossings and lift',()=>{
 const g=fixture()
 g.down(1,0);g.down(2,100);g.move(2,120)
 const z=g.read()[2]
 assert.ok(Math.abs(z-.75*Math.log(100/120))<1e-8)
 g.move(2,2);g.move(2,-15);g.end({pointerId:2});g.move(1,2);g.tick(.02)
 assert.deepEqual(g.read(),[0,0,z])
})
test('drag is consistent across frame rates, with bounded motion after a spike',()=>{
 for(const fps of [20,60,120]){
  const g=fixture()
  g.down(1,0);g.move(1,80,20)
  for(let i=0;i<fps;i++)g.tick(1/fps)
  const [turn,tilt]=g.read()
  assert.ok(Math.abs(turn+.432)<.0002&&Math.abs(tilt-.072)<.0002)
  g.move(1,2000);g.tick(1/fps)
  assert.ok(Math.abs(turn-g.read()[0])<=9/fps+.0001)
 }
})

const {signalPoint}=await import(new URL('camera.js',root))
test('pursuit marker follows the visible target or points along the correct screen edge',()=>{
 const p=(x,y,z,angle=0)=>signalPoint({x,y,z},{x,y},.5,angle)
 assert.equal(p(.2,.2,-2).x,.2)
 assert.ok(p(0,2,-1).y>0&&p(0,-2,-1).y<0)
 assert.ok(p(0,0,1,Math.PI).y<0)
 assert.ok(p(-2,1,-1).x<0&&p(2,1,-1).x>0)
 assert.ok(!p(0,1,0,Math.PI).onScreen)
})

const {swimVector,immersion}=await import(new URL('camera.js',root))
test('swim tracks camera yaw, deliberate pitch and depth override',()=>{
 const [x,y,z]=swimVector(0,-1,0,Math.PI/2,.23)
 assert.ok(x===-1&&y===0&&Math.abs(z)<1e-8)
 assert.ok(swimVector(0,-1,0,0,.88,-3)[1]<0)
 assert.ok(swimVector(0,-1,0,0,-.88,-3)[1]>0)
 assert.equal(swimVector(0,-1,1,0,.88)[1],1)
 assert.equal(swimVector(1,0,0,0,.88)[1],0)
})
test('water blend is continuous and monotone through the surface',()=>{
 let prev=1
 for(let i=-30;i<=30;i++){
  const next=immersion(i/100)
  assert.ok(next<=prev&&prev-next<.032);prev=next
 }
 assert.equal(prev,0)
})

test('underwater pitch gains 15% smoothly without reversing or overriding depth buttons',()=>{
 for(const sign of [-1,1]){
  const steer=(depth,p=.6,h=0)=>swimVector(0,-1,h,0,sign*p,-depth)
  for(const depth of [.12,.5,1,6]){
   const [,y,z]=steer(depth)
   const angle=(.6-.26)*1.14*(1+.15*Math.min(1,depth))
   assert.ok(Math.abs(Math.atan2(-sign*y,-z)-angle)<1e-10)
   assert.ok(steer(depth,1.548)[2]<=0)
   assert.ok(steer(depth,.25)[1]===0)
   assert.deepEqual(steer(depth,.88,sign),[0,sign,-1])
  }
 }
})

test('surface swimming stays level even at extreme camera angles until Dive',()=>{
 for(const y of [0,-.04,-.119])for(const pitch of [-1.548,1.548]){
  const [x,h,z]=swimVector(0,-1,0,1,pitch,y)
  assert.ok(h===0)
  assert.ok(Math.abs(x+Math.sin(1))<1e-9&&Math.abs(z+Math.cos(1))<1e-9)
  assert.equal(swimVector(0,-1,-1,1,pitch,y)[1],-1)
 }
})
const {followLens}=await import(new URL('camera.js',root))
test('submarine lantern produces a gradual sidestep and delayed return',()=>{
 const lens=followLens()
 let prev=0,arm=5.4,v
 for(let i=0;i<90;i++){
  v=lens.solve(1/60,5.4,.1,.24,(side)=>Math.abs(side)<.46?1.3:5.4,arm)
  assert.ok(Math.abs(v.side-prev)<=.049)
  assert.ok(v.arm>=1.48)
  prev=v.side;arm=v.arm
 }
 assert.ok(v.side>.46&&arm>5)
 for(let i=0;i<10;i++)v=lens.solve(1/60,5.4,.1,.24,()=>5.4,v.arm)
 assert.ok(v.side>.46)
 for(let i=0;i<90;i++)v=lens.solve(1/60,5.4,.1,.24,()=>5.4,v.arm)
 assert.equal(v.side,0)
})
test('reef clearance uses pitch first and respects the waterline',()=>{
 const lens=followLens()
 let view
 for(let i=0;i<50;i++)view=lens.solve(.02,3,0,.43,(_,a)=>a>.29?3:1,view?.arm)
 assert.ok(view.angle>.29&&view.angle<=.43)
 assert.equal(view.side,0)
 assert.ok(view.arm>2.8)
 lens.reset()
 assert.equal(lens.solve(.02,3,1,.15,()=>.1,0).arm,1.48)
})
test('manual orbit immediately takes over a detour and permits steep looks in both directions',()=>{
 const lens=followLens()
 let arm=5
 for(let i=0;i<40;i++)arm=lens.solve(.02,5,0,.1,side=>side?5:1,arm).arm
 for(const pitch of [-1.47,-.7,0,.65,1.48]){
  const view=lens.solve(.016,5,pitch,.1,()=>.3,arm,true)
  assert.equal(view.side,0)
  assert.equal(view.angle,pitch)
  assert.ok(view.arm>=1.42)
  arm=view.arm
 }
 const auto=lens.solve(.016,5,.8,.1,()=>5,arm)
 assert.equal(auto.side,0)
 assert.equal(auto.angle,.1)
})

test('swipe right can turn left without reversing pitch or zoom',()=>{
 const move=invertX=>{
  const g=fixture(preferences(JSON.stringify({...defaults,invertX})))
  g.down(1,10);g.move(1,30,12);g.tick(.1)
  g.down(2,140);g.move(2,178);g.tick(.1)
  return g.read()
 }
 const [yaw,pitch,zoom]=move(false)
 assert.ok(yaw<0&&pitch>0&&zoom!==0)
 assert.deepEqual(move(true),[-yaw,pitch,zoom])
})
