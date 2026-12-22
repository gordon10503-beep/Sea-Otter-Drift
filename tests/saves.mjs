import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
const root=new URL(existsSync(new URL('../dist/saves.js',import.meta.url))?'../dist/':'../',import.meta.url)
const {slots,readText,writeText,readSave,writeSave,loadStats,loadMischief}=await import(new URL('saves.js',root))

function useStorage(t,storage){
  const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  Object.defineProperty(globalThis,'localStorage',{value:storage,configurable:true})
  t.after(()=>old ? Object.defineProperty(globalThis,'localStorage',old) : delete globalThis.localStorage)
}

test('existing storage names and payloads survive a damaged neighbouring slot',t=>{
  const items=new Map([
    ['otter-forage-v1','{"points":-3,"shells":9,"holding":true}'],
    ['otter-gear-v1','{broken'],
    ['otter-mischief-v1','{"n":2501,"done":["bells"]}']
  ])
  useStorage(t,{getItem:k=>items.get(k)??null,setItem:(k,v)=>items.set(k,v)})
  const stats=loadStats()
  assert.ok(loadMischief(stats).has('bells'))
  assert.deepEqual(stats,{points:0,naughty:2501,shells:9,holding:true,hulls:0,cracked:0})
  assert.equal(readSave(slots.gear),null)
  writeText(slots.audio,'off')
  assert.equal(items.get('otterAudio'),'off')
  writeSave(slots.camera,{smooth:true})
  assert.equal(items.get('otter-camera-v1'),'{"smooth":true}')
})

test('storage restrictions never block play',t=>{
  function denied(){throw Error('Storage unavailable')}
  useStorage(t,{getItem:denied,setItem:denied})
  assert.equal(readText(slots.audio),null)
  assert.equal(loadStats().points,0)
  assert.equal(writeSave(slots.gear,{}),false)
})
