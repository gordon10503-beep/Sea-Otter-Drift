import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
const root=new URL(existsSync(new URL('../dist/renderer.js',import.meta.url))?'../dist/':'../',import.meta.url)
const T=await import(new URL('three.js',root))
const {createRenderer,soften}=await import(new URL('renderer.js',root))
const {createMaterials}=await import(new URL('materials.js',root))

test('surface reflections refresh on movement, resize or resurfacing and restore the main scene',()=>{
 const cam=new T.PerspectiveCamera(),scene=new T.Scene(),water=new T.Group()
 const {uniforms,liquid,solid}=createMaterials({grainMap:{},ripples:{},undercoat:{}})
 assert.equal(liquid.uniforms,solid.uniforms)
 let target=null
 const passes=[]
 const gpu={
  setClearColor(){},
  setRenderTarget(rt){target=rt},
  render(obj,camera){
   assert.equal(obj,scene)
   assert.equal(camera===cam,!target)
   assert.equal(water.visible,!target)
   assert.equal(uniforms.mirror.value,Number(!!target))
   if(target)assert.equal(uniforms.reflection.value,null)
   passes.push(target?'reflection':'main')
  }
 }
 const halo=new T.Group()
 const tile={geometry:{boundingSphere:new T.Sphere(new T.Vector3(0,-8,42),1)},userData:{top:-5}}
 const {hardware}=createRenderer({gl:true,gpu,scene,cam,uniforms,water,
  pearls:[{halo,model:{visible:true}}],seabedTiles:[tile]})
 function draw(time,under=false,W=320){
  cam.updateMatrixWorld()
  hardware({time,under,W,H:480})
  assert.deepEqual(uniforms.screenSize.value.toArray(),[W,480])
  return passes.splice(0)
 }
 const both=['reflection','main']
 assert.deepEqual(draw(0),both)
 assert.ok(uniforms.reflection.value.isTexture)
 assert.ok(!halo.visible&&!tile.visible)
 assert.deepEqual(draw(.01),['main'])
 cam.zoom=2;cam.updateProjectionMatrix()
 assert.deepEqual(draw(.01),both)
 assert.deepEqual(draw(.01),['main'])
 cam.position.z=1
 assert.deepEqual(draw(.02),both)
 assert.deepEqual(draw(.03,false,640),both)
 assert.deepEqual(draw(.04,true),['main'])
 assert.ok(halo.visible&&tile.visible)
 assert.deepEqual(draw(.05),both)
})

test('photo blur preserves the focal plane and softens distant pixels',()=>{
 const W=160,H=8,pix=new Uint8ClampedArray(W*H*4),z=new Float32Array(W*H)
 for(let i=0;i<z.length;i++){z[i]=i%W<80?.5:.05;pix[i*4]=i%2?255:0;pix[i*4+3]=255}
 soften(pix,z,W,H,{strength:1,distance:2,band:.5},pix.slice())
 assert.equal(pix[4*79],255)
 assert.equal(pix[4*78],0)
 assert.ok(pix[4*102]>0&&pix[4*103]<255)
})

test('hardware optics use a depth texture and return to the screen after each pass',()=>{
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(),water=new T.Group()
 const {uniforms}=createMaterials({grainMap:{},ripples:{},undercoat:{}})
 const targets=[]
 const gpu={setClearColor(){},setRenderTarget(t){targets.push(t)},render(){}}
 const renderer=createRenderer({gl:true,gpu,scene,cam,uniforms,water,pearls:[],seabedTiles:[]})
 renderer.hardware({time:1,W:240,H:320,under:true,focus:{distance:3,band:.5,strength:.7}})
 assert.ok(targets[0].depthTexture.isDepthTexture)
 assert.equal(targets[1].width,240)
 assert.equal(targets[2],null)
 renderer.releaseLens()
})
