import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
const root=new URL(existsSync(new URL('../dist/bay.js',import.meta.url))?'../dist/':'../',import.meta.url)
const {photoMode,portraitMotion}=await import(new URL('photo.js',root))
const {Vector3,PerspectiveCamera,Object3D}=await import(new URL('three.js',root))

test('photo orbit and framing freeze the swimmer and export the two live layers without HUD',t=>{
 const events=[],nodes={},doc={addEventListener(){},body:{dataset:{}},createElement(tag){
  if(tag==='canvas')return {
   getContext:()=>({drawImage:image=>events.push(image)}),
   toDataURL(type){assert.equal(this.width,640);assert.equal(this.height,320);return 'data:'+type}
  }
  return {click(){assert.match(this.download,/\.png$/);assert.equal(this.href,'data:image/png');events.push('download')}}
 }}
 const $=id=>nodes[id]??={style:{},classList:{add(){},remove(){}},setPointerCapture(){},showModal(){this.open=true},close(){this.open=false;this.closed()},addEventListener(_,fn){this.closed=fn}}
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
 let ready=false,depth,subject
 const settings={invertX:false}
 const panel=photoMode({settings,motion,$,cam,pos,canvas,sky,subject:()=>subject,ready:()=>ready,clear(){},floor:()=>-5,paint:(_,focus)=>{depth=focus;events.push('render')}})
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
 const view=$('compose'),lens=$('photoZoom')
 const projection=cam.projectionMatrix.elements[5]
 assert.ok(Math.abs(Math.atan2(cam.position.x-pos.x,cam.position.z-pos.z)+.882)<1e-6)
 view.onpointerdown({pointerId:6,clientX:260,clientY:90})
 view.onpointermove({pointerId:6,clientX:360,clientY:90})
 tick(2)
 assert.equal(cam.zoom,2)
 assert.ok(Math.abs(cam.projectionMatrix.elements[5]-2*projection)<1e-6)
 assert.ok(cam.position.equals(framed))
 view.onpointercancel({pointerId:6})
 view.onpointerup({pointerId:1})
 view.onwheel({deltaY:5000,preventDefault(){}})
 assert.equal(cam.zoom,.6)
 lens.value=1.5;lens.oninput()
 assert.equal(cam.zoom,1.5)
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
 // One finger steers, a second dives and a third adjusts the lens.
 $('reframe').onclick()
 assert.equal(cam.zoom,1)
 const pad=$('photoStick'),down=$('photoDive'),up=$('photoRise')
 pad.getBoundingClientRect=()=>({left:0,top:0,width:100,height:100})
 pad.onpointerdown({pointerId:2,clientX:83,clientY:50})
 down.onpointerdown({pointerId:3})
 tick(200);tick(260)
 assert.ok(cam.position.x>point.x&&cam.position.y<point.y)
 pad.onpointercancel({pointerId:2})
 const x=cam.position.x
 for(let i=1;i<=36;i++)tick(260+i*60)
 assert.equal(cam.position.x,x)
 assert.ok(Math.abs(cam.position.y+4.82)<1e-6)
 down.onlostpointercapture({pointerId:3})
 tick(2500)
 const bottom=cam.position.clone()
 $('compose').onpointerdown({pointerId:4,clientX:10,clientY:10})
 $('compose').onpointermove({pointerId:4,clientX:10,clientY:270})
 tick(2600)
 assert.ok(cam.position.equals(bottom)&&cam.getWorldDirection(new Vector3()).y>.8)
 up.onpointerdown({pointerId:5})
 for(let i=0;i<=40;i++)tick(2700+i*60)
 up.onpointerup({pointerId:5})
 assert.ok(cam.position.y>1)
 assert.equal(head.rotation.y,frozen)
 $('reframe').onclick()
 assert.ok(cam.position.distanceTo(point)<1e-6)
 panel.onkeydown({key:'w',preventDefault(){}})
 tick(5200);tick(5260)
 panel.onkeyup({key:'w'})
 assert.ok(cam.position.z<point.z)
 toggle.onclick()
 tick(6000)
 assert.equal(head.rotation.y,frozen)
 tick(6040)
 assert.notEqual(head.rotation.y,frozen)
 settings.invertX=true
 const beforeLook=cam.getWorldDirection(new Vector3())
 view.onpointerdown({pointerId:7,clientX:20,clientY:10})
 view.onpointermove({pointerId:7,clientX:50,clientY:10})
 tick(6060)
 assert.ok(cam.getWorldDirection(new Vector3()).x<beforeLook.x)
 view.onpointerup({pointerId:7})
 lens.value=4;lens.oninput()
 assert.equal(depth,null)
 $('aperture').value=70;$('aperture').oninput()
 tick(6080)
 assert.equal(depth.strength,.7)
 assert.equal($('focusLabel').textContent,'Auto')
 $('focusPlane').value=85;$('focusPlane').oninput()
 const flightPoint=cam.position.clone()
 $('shutter').onclick()
 assert.ok(depth.distance>30)
 assert.equal(cam.zoom,4)
 assert.ok(cam.position.equals(flightPoint))
 $('leavePhoto').onclick()
 assert.equal(cam.zoom,1)
 assert.equal(cam.projectionMatrix.elements[5],projection)
 assert.equal(tick,null)
 assert.equal(head.rotation.y,0)
 assert.match(toggle.textContent,/Play/)
 assert.ok(cam.position.equals(point)&&cam.quaternion.equals(rot))
 assert.deepEqual(pos.toArray(),[1,0,2])
 assert.equal(doc.body.dataset.photo,undefined)
 assert.equal($('frameGuest').hidden,true)
 subject={label:'Seal',point:new Vector3(3,0,4),offset:new Vector3(1,.47,1.9)}
 $('camera').onclick()
 assert.equal($('frameGuest').textContent,'Seal')
 $('frameGuest').onclick()
 assert.equal($('frameGuest').textContent,'Adjust')
 assert.ok(cam.position.distanceTo(new Vector3(4,.47,5.9))<1e-5)
 const atGuest=cam.position.clone()
 $('frameGuest').onclick()
 assert.equal($('frameGuest').textContent,'Seal')
 assert.ok(cam.position.equals(atGuest))
 $('reframe').onclick()
 assert.ok(cam.position.distanceTo(point)<1e-5)
 $('leavePhoto').onclick()
 assert.ok(cam.position.equals(point)&&cam.quaternion.equals(rot))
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

test('Camera follows the game canvases in the same HUD layer as Missions',()=>{
 const html=readFileSync(new URL('index.html',root),'utf8')
 const order=['sky','world','missions','camera','destination'].map(id=>html.indexOf('id="'+id+'"'))
 assert.ok(order.every((n,i)=>n>=0&&(!i||n>order[i-1])))
 assert.match(html,/#missions,#camera\{[^}]*z-index:[1-9]/)
})
