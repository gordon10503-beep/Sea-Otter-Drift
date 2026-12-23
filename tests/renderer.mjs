import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
const root=new URL(existsSync(new URL('../dist/renderer.js',import.meta.url))?'../dist/':'../',import.meta.url)
const T=await import(new URL('three.js',root))
const {createRenderer}=await import(new URL('renderer.js',root))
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
