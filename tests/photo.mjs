import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
const root=new URL(existsSync(new URL('../dist/bay.js',import.meta.url))?'../dist/':'../',import.meta.url)
const {photoMode,portraitMotion}=await import(new URL('photo.js',root))
const {Vector3,PerspectiveCamera,Object3D}=await import(new URL('three.js',root))

test('photo orbit and framing freeze the swimmer and export the two live layers without HUD',t=>{
 const events=[],nodes={},doc={body:{dataset:{}},createElement(tag){
  if(tag==='canvas')return {
   getContext:()=>({drawImage:image=>events.push(image)}),
   toDataURL(type){assert.equal(this.width,640);assert.equal(this.height,320);return 'data:'+type}
  }
  return {click(){assert.match(this.download,/\.png$/);assert.equal(this.href,'data:image/png');events.push('download')}}
 }}
 const $=id=>nodes[id]??={setPointerCapture(){},showModal(){this.open=true},close(){this.open=false;this.closed()},addEventListener(_,fn){this.closed=fn}}
 globalThis.document=doc
 globalThis.window={addEventListener(){}}
 let tick
 globalThis.requestAnimationFrame=fn=>{tick=fn;return 1}
 globalThis.cancelAnimationFrame=()=>{tick=null}
 t.after(()=>{delete globalThis.document;delete globalThis.window;delete globalThis.requestAnimationFrame;delete globalThis.cancelAnimationFrame})
 const cam=new PerspectiveCamera(),pos=new Vector3(1,0,2),sky={},canvas={width:640,height:320}
 cam.position.set(1,.8,4)
 const point=cam.position.clone(),rot=cam.quaternion.clone()
 const otter=new Object3D(),head=new Object3D(),chin=new Object3D(),tail=new Object3D()
 const motion=()=>portraitMotion({otter,head,chin,tail,limbs:[],eyes:[]})
 let ready=false
 const panel=photoMode({motion,$,cam,pos,canvas,sky,ready:()=>ready,clear(){},floor:()=>-5,paint:()=>events.push('render')})
 $('camera').onclick()
 assert.ok(!panel.open)
 ready=true
 $('camera').onclick()
 assert.ok(panel.open)
 $('compose').onpointerdown({pointerId:1,clientX:20,clientY:33})
 $('compose').onpointermove({pointerId:1,clientX:160,clientY:90})
 tick(0)
 assert.ok(cam.position.distanceTo(point)>1)
 const framed=cam.position.clone()
 const toggle=$('playPose')
 assert.match(toggle.textContent,/Play/)
 toggle.onclick()
 tick(10);tick(70)
 assert.match(toggle.textContent,/Pause/)
 assert.notEqual(head.rotation.y,0)
 toggle.onclick()
 const frozen=head.rotation.y
 tick(130)
 assert.equal(head.rotation.y,frozen)
 assert.ok(cam.position.equals(framed))
 $('distance').value=5
 $('lift').value=.5
 $('panShot').value=1
 $('shutter').onclick()
 assert.ok(Math.abs(cam.position.distanceTo(pos)-5)<1e-6)
 assert.deepEqual(events.slice(-4),['render',sky,canvas,'download'])
 assert.equal(head.rotation.y,frozen)
 toggle.onclick()
 tick(5000)
 assert.equal(head.rotation.y,frozen)
 tick(5040)
 assert.notEqual(head.rotation.y,frozen)
 $('leavePhoto').onclick()
 assert.equal(tick,null)
 assert.equal(head.rotation.y,0)
 assert.match(toggle.textContent,/Play/)
 assert.ok(cam.position.equals(point)&&cam.quaternion.equals(rot))
 assert.deepEqual(pos.toArray(),[1,0,2])
 assert.equal(doc.body.dataset.photo,undefined)
})

test('a kelp nap keeps closed eyes and tucked paws, while the tail moves',()=>{
 const eye=new Object3D(),paw=new Object3D(),tail=new Object3D()
 eye.scale.y=.06
 paw.rotation.x=1.9
 const motion=portraitMotion({otter:new Object3D(),head:new Object3D(),chin:new Object3D(),tail,
  limbs:[{limb:paw,d:1,back:false}],eyes:[eye],resting:true})
 motion.pose(.5)
 assert.equal(eye.scale.y,.06)
 assert.equal(paw.rotation.x,1.9)
 assert.notEqual(tail.rotation.y,0)
 motion.restore()
 assert.equal(tail.rotation.y,0)
})
