import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
const root=new URL(existsSync(new URL('../dist/controls.js',import.meta.url))?'../dist/':'../',import.meta.url)
const {keyboardControls,bindDepth}=await import(new URL('controls.js',root))
const noop=()=>{}

function makePad(){
 const listeners={},target={addEventListener:(name,cb)=>listeners[name]=cb}
 const buttons={},$=id=>buttons[id]??={
  classList:{toggle:noop},setPointerCapture:()=>{throw Error('capture unavailable')},
  getBoundingClientRect:()=>({x:0,width:100})
 }
 let keys={},rests=0
 const pos={y:0}
 const release=bindDepth({$,getKeys:()=>keys,window:target,document:target,pos,hint:noop,
   rest:()=>rests++,clearControls:()=>{release();keys={}}})
 const press=(name,pointerId)=>$(name).onpointerdown({button:0,pointerId,preventDefault:noop})
 return {listeners,$,press,target,pos,get rests(){return rests},get keys(){return keys}}
}

test('depth keeps the latest thumb, survives other releases and clears when the final touch ends',()=>{
 const p=makePad()
 p.press('down',1)
 p.press('down',2)
 p.listeners.pointerup({pointerId:1})
 p.listeners.touchend({touches:[{}]})
 assert.equal(p.keys.down,true)
 p.$('down').onpointermove({pointerId:2,clientX:10})
 assert.deepEqual(p.keys,{up:true,down:false})
 p.listeners.touchcancel({touches:[]})
 assert.deepEqual(p.keys,{up:false,down:false})
})

test('surface rest, hidden tabs, fresh key maps and lost pointer capture',()=>{
 const p=makePad()
 p.press('up',1)
 assert.equal(p.rests,1)
 p.target.hidden=true
 p.listeners.visibilitychange()
 p.pos.y=-2
 p.press('up',3)
 assert.equal(p.rests,1)
 assert.equal(p.keys.up,true)
 p.$('up').onlostpointercapture({pointerId:3})
 assert.equal(p.keys.up,false)
 p.press('down',4)
 p.listeners.pagehide()
 assert.equal(p.keys.down,false)
})

test('keyboard actions fire once per press, held state persists, pause and reveal take priority',()=>{
 let count=0,paused=false,reveal=false,keys={}
 const keyboard=keyboardControls({getKeys:()=>keys,document:{},hint:noop,
   isRevealing:()=>reveal,isPaused:()=>paused,endReveal:()=>reveal=false,
   actions:Object.fromEntries(['c','r','p','f','k','Shift',' '].map(k=>[k,()=>count++]))})
 for(const key of ['C','r','P','f','K','Shift',' ']){
  keyboard.down({key,preventDefault:noop})
  keyboard.down({key,repeat:true})
  assert.equal(keys[key.toLowerCase()],true)
  keyboard.up({key})
  assert.equal(keys[key.toLowerCase()],false)
 }
 keys={}
 paused=true
 keyboard.down({key:'w'})
 reveal=true
 keyboard.down({key:' ',preventDefault:noop})
 assert.equal(reveal,false)
 assert.deepEqual(keys,{})
 assert.equal(count,7)
})
