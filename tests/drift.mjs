import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'

const root=new URL(existsSync(new URL('../dist/bay.js',import.meta.url))?'../dist/':'../',import.meta.url)
const {Vector3}=await import(new URL('three.js',root))
const {openJournal}=await import(new URL('journal.js',root))
const {listeningBuoy,stationNotes}=await import(new URL('drift.js',root))

test('buoy samples the local group once per visit and retains two readings',()=>{
 let value={version:1,found:['quay']}
 const options={entries:stationNotes,read:()=>value,write:(_,data)=>{value=data;return true}}
 const book=openJournal(options)
 const family=[{body:new Vector3()},{body:new Vector3(),following:true},{body:new Vector3()}]
 const buoy=listeningBuoy({book,family})
 const at=(x,y=0)=>buoy.point.clone().add(new Vector3(x,y,0))
 family[0].body.copy(at(8))
 family[1].body.copy(at(9))
 family[2].body.copy(at(0,-8.1))
 assert.equal(buoy.sample(at(0,-1)),undefined)
 assert.equal(buoy.sample(at(2.6)),undefined)
 assert.equal(buoy.sample(at(2)),'listening')
 assert.deepEqual(book.counts(),[2])
 family[0].body.copy(at(11))
 buoy.approach(at(9.99))
 assert.equal(buoy.sample(at(0)),'listening')
 assert.deepEqual(book.counts(),[2])
 buoy.approach(at(10))
 assert.equal(buoy.sample(at(0)),'rollcall')
 assert.deepEqual(book.counts(),[2,1])
 for(const o of family)o.body.copy(at(3,-1))
 buoy.approach(at(-12))
 buoy.sample(at(1))
 assert.deepEqual(openJournal(options).counts(),[1,4])
 assert.deepEqual(value.found,['quay'])
 assert.deepEqual(value.pending,['listening','rollcall'])
 assert.equal(book.reset(),null)
 buoy.reset()
 assert.deepEqual(book.counts(),[])
 assert.equal(buoy.sample(at(1)),'listening')
 assert.deepEqual(value.counts,[4])
})

test('old, damaged, denied and newer journal slots tolerate a new reading',()=>{
 const guarded=read=>openJournal({entries:stationNotes,read,write:()=>false})
 const b=guarded(()=>({version:1,found:['listening'],counts:[1,3,NaN,-1,2.5,20,21]}))
 assert.deepEqual(b.counts(),[3,20])
 b.recordCount(2)
 assert.deepEqual(b.counts(),[20,2])
 assert.ok(b.has('rollcall'))
 const legacy=guarded(()=>['quay'])
 assert.deepEqual(legacy.counts(),[])
 const future=openJournal({entries:stationNotes,read:()=>({version:2}),write:()=>assert.fail()})
 future.recordCount(1)
 assert.ok(future.has('listening'))
 assert.match(future.reset(),/Newer/)
})

test('both takes use the same ping, with three extra calls, mutual stop and mute',async t=>{
 const sounds=[]
 function node(){
  const tones=[]
  const param={setValueAtTime:f=>tones.push(f),exponentialRampToValueAtTime(){},linearRampToValueAtTime(){},setTargetAtTime(){}}
  return {connect(){},start(){},stop(time){this.stopped=time===undefined},tones,
   frequency:param,gain:param,Q:{},threshold:{},ratio:{},attack:{}}
 }
 class AudioContext {
  currentTime=0
  sampleRate=10
  createBuffer(){return {getChannelData:()=>new Float32Array(30)}}
  createGain(){return node()}
  createBiquadFilter(){return node()}
  createDynamicsCompressor(){return node()}
  createBufferSource(){const n=node();sounds.push(n);return n}
  createOscillator(){return this.createBufferSource()}
 }
 const icon={setAttribute(){},style:{}}
 globalThis.window={AudioContext,addEventListener(){}}
 globalThis.document={getElementById:()=>icon,addEventListener(){}}
 t.after(()=>{delete globalThis.window;delete globalThis.document})
 const {fieldTake,stopTake}=await import(new URL('sound.js',root))
 assert.ok(fieldTake(false))
 const archive=sounds.filter(n=>!n.loop)
 const start=sounds.length
 assert.ok(fieldTake(true))
 assert.ok(archive.every(n=>n.stopped))
 const recent=sounds.slice(start)
 const tones=take=>take.flatMap(n=>n.tones)
 assert.equal(tones(archive).at(-1),538)
 assert.deepEqual(tones(recent),[...tones(archive),406,750,750])
 stopTake()
 assert.ok(recent.every(n=>n.stopped))
 assert.ok(sounds.filter(n=>n.loop).every(n=>!n.stopped))
 icon.onclick()
 assert.equal(fieldTake(false),false)
})
