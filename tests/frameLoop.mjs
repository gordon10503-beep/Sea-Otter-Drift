import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
const root=new URL(existsSync(new URL('../dist/frameLoop.js',import.meta.url))?'../dist/':'../',import.meta.url)
const {createFrameLoop}=await import(new URL('frameLoop.js',root))

function fixture(){
 const log=[], mode={}
 const tick=createFrameLoop({
   revealing:()=>mode.reveal, paused:()=>mode.pause,
   bursting:()=>mode.dash, boarding:()=>mode.board,
   advance:(dt,pose)=>log.push(['step',dt,pose]),
   balanceFrameTime:dt=>log.push(['balance',dt]),
   revealFrame:dt=>log.push(['reveal',dt]),
   draw:dt=>log.push(['draw',dt]),
   schedule:fn=>assert.equal(fn,tick)
 })
 return {log,mode,tick}
}

test('dashes, boards and swimming keep their step sizes and pose only once',()=>{
 for (const [travel,count] of [['swim',3],['board',4],['dash',6]]){
  const {log,mode,tick}=fixture()
  mode[travel]=true
  tick(48)
  assert.deepEqual(log,[
    ['balance',.048], ...Array.from({length:count},(_,i)=>['step',.048/count,i===count-1]), ['draw',.048]
  ])
 }
})

test('reveals take priority, pauses consume time and long frames stay capped',()=>{
 const {mode,tick,log}=fixture()
 mode.pause=mode.reveal=true
 tick(40)
 mode.reveal=false
 tick(900)
 mode.pause=false
 tick(910)
 assert.deepEqual(log,[['reveal',.04],['balance',.01],['step',.01,true],['draw',.01]])
 tick(1900)
 assert.deepEqual(log.at(-1),['draw',.21])
})
