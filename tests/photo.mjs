import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
const root=new URL(existsSync(new URL('../dist/bay.js',import.meta.url))?'../dist/':'../',import.meta.url)
const {photoMode}=await import(new URL('photo.js',root))
const {Vector3,PerspectiveCamera}=await import(new URL('three.js',root))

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
 globalThis.requestAnimationFrame=fn=>{fn();return 0}
 t.after(()=>{delete globalThis.document;delete globalThis.window;delete globalThis.requestAnimationFrame})
 const cam=new PerspectiveCamera(),pos=new Vector3(1,0,2),sky={},canvas={width:640,height:320}
 cam.position.set(1,.8,4)
 const point=cam.position.clone(),rot=cam.quaternion.clone()
 let ready=false
 const panel=photoMode({$,cam,pos,canvas,sky,ready:()=>ready,clear(){},floor:()=>-5,paint:()=>events.push('render')})
 $('camera').onclick()
 assert.ok(!panel.open)
 ready=true
 $('camera').onclick()
 assert.ok(panel.open)
 $('compose').onpointerdown({pointerId:1,clientX:20,clientY:33})
 $('compose').onpointermove({pointerId:1,clientX:160,clientY:90})
 assert.ok(cam.position.distanceTo(point)>1)
 $('distance').value=5
 $('lift').value=.5
 $('panShot').value=1
 $('shutter').onclick()
 assert.ok(Math.abs(cam.position.distanceTo(pos)-5)<1e-6)
 assert.deepEqual(events.slice(-4),['render',sky,canvas,'download'])
 $('leavePhoto').onclick()
 assert.ok(cam.position.equals(point)&&cam.quaternion.equals(rot))
 assert.deepEqual(pos.toArray(),[1,0,2])
 assert.equal(doc.body.dataset.photo,undefined)
})
