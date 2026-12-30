// Run in its own process. No production test hooks, browser, or real saves.
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
import assert from 'node:assert/strict'

const root = new URL(existsSync(new URL('../../dist/bay.js', import.meta.url)) ? '../../dist/' : '../../', import.meta.url)
const noop = () => {}
const gradient=()=>({addColorStop:noop})
const ctx = {createLinearGradient:gradient,createRadialGradient:gradient,fillRect:noop, putImageData: noop, createImageData: (w,h) => ({data:new Uint8ClampedArray(w*h*4)}) }
function element() {
  return {
    getContext: t => t === 'webgl2' ? null : ctx,
    focus:noop,showModal(){this.open=true},close(){this.open=false;for(const fn of this.handlers??[])fn()},cloneNode: element, querySelector: element, setAttribute: noop, removeAttribute: noop,
    replaceChildren: noop, before: noop, after: noop, lastElementChild: {setAttribute:noop},
    lastChild: {}, style: {setProperty:noop}, classList: {add:noop,remove:noop,toggle:noop},
    addEventListener(type,fn){if(type==="close")(this.handlers??=[]).push(fn)}, append: noop, dataset: {}, children: []
  }
}
const nodes = new Map()
const saves = new Map([
  ['otter-forage-v1','{"points":27,"shells":7}'],
  ['otter-gear-v1','{"gifts":2,"missing":false,"trial":1}'],
  ['otter-mischief-v1','{"n":127,"done":["canal"]}']
])
let nextFrame
let seed = 217
Math.random = () => ((seed = Math.imul(seed,1664525)+1013904223 >>> 0) / 4294967296)
Object.assign(globalThis,{
  window:{addEventListener:noop}, document:{body:element(),
    getElementById(id){ if(!nodes.has(id))nodes.set(id,element()); return nodes.get(id) },
    querySelector:element, createElementNS:element, addEventListener:noop
  },
  cancelAnimationFrame:noop,innerWidth:180,innerHeight:320,devicePixelRatio:1,location:{search:''},requestAnimationFrame:fn=>{nextFrame=fn;return 1},
  localStorage:{getItem:k=>saves.get(k)??null,setItem:(k,v)=>saves.set(k,v)},
  onresize:noop,onblur:noop,onkeydown:noop,onkeyup:noop
})

// Resolve from either hosting layout and expose internals only in this in-memory copy.
const entry = readFileSync(new URL('bay.js',root),'utf8').replace(
  /from (['"])(\.\/[^'"]+)\1/g, (_,q,path) => 'from '+JSON.stringify(new URL(path,root).href))
const expose = 'export {update,pos,cam,tram,courses,relics,patrol,stats,gear,boost,mischief,clearControls,releaseFamily,confiscate};'
const script = entry+'\n'+expose+readFileSync(new URL('./scenarios.txt',import.meta.url),'utf8')
let game
try {
  game = await import('data:text/javascript;base64,'+Buffer.from(script).toString('base64'))
} catch(e) {
  console.error(e.stack.replace(/data:text\/javascript;base64,[^: )]+/g,'bay.js'))
  process.exit(1)
}
const output=process.argv[2]
if(output)mkdirSync(output,{recursive:true})
const frames={}
function record(name) {
  const {data,width,height,position,camera}=game.capture()
  const rgb=Buffer.alloc(width*height*3)
  for(let i=0;i<width*height;i++)rgb.set(data.subarray(i*4,i*4+3),i*3)
  if(output)writeFileSync(join(output,name+'.ppm'),Buffer.concat([Buffer.from('P6\n'+width+' '+height+'\n255\n'),rgb]))
  frames[name]={position,camera,sha256:createHash('sha256').update(rgb).digest('hex')}
}
try {
  assert.deepEqual([game.stats.points,game.stats.shells,game.gear.gifts,game.stats.naughty],[27,7,2,127])
  if(process.argv[3]==='home')game.homeScenes(record,assert)
  else if(process.argv[3]==='abyss')game.abyssScenes(record,assert)
  else if(process.argv[3]==='yard')game.yardScenes(record,assert)
  else if(process.argv[3]==='horizon')game.horizonScenes(record,assert)
  else if(process.argv[3]==='winter')game.winterScenes(record,assert)
  else if(process.argv[3]==='weather')game.weatherScenes(record,assert)
  else if(process.argv[3]==='album')game.albumScenes(record)
  else if(process.argv[3]==='cuddle')game.cuddleScenes(record,assert,ms=>nextFrame(ms))
  else if(process.argv[3]==='paws')game.pawScenes(record,assert)
  else if(process.argv[3]==='electric')game.electricScenes(record,assert)
  else if(process.argv[3]==='flight')game.flightScenes(record,assert,ms=>nextFrame(ms))
  else if(process.argv[3]==='passes')game.passScenes(record,assert)
  else if(process.argv[3]==='intro'){
    const before=new Map(saves)
    game.openingScenes(record,assert,()=>nextFrame(16))
    before.set('otter-first-return-v1','seen')
    assert.deepEqual(saves,before)
  }else if(process.argv[3]==='field'){game.fieldScenes(record,assert)}
  else {
    game.runScenes(record,assert)
    assert.equal(JSON.parse(saves.get('otter-gear-v1')).missing,true)
  }
  const report=JSON.stringify({frames,saves:Object.fromEntries(saves)},null,2)
  if(output)writeFileSync(join(output,'report.json'),report+'\n')
  if(process.argv[3]==='field')game.retryScene(assert)
  console.log(report)
} catch(e) {
  console.error(e.stack.replace(/data:text\/javascript;base64,[^: )]+/g,'bay.js'))
  process.exit(1)
}
