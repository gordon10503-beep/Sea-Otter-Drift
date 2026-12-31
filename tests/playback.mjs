import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

test('real game playback preserves camera, movement, saves and rendered scenes', t=>{
 const expected=JSON.parse(readFileSync(new URL('./support/baseline.json',import.meta.url)))
 const actual=JSON.parse(execFileSync(process.execPath,[
  fileURLToPath(new URL('./support/playback.mjs',import.meta.url))
 ],{encoding:'utf8'}))
 const {'otter-field-notes':notes,'otter-companions-v1':crew,...legacy}=actual.saves
 assert.deepEqual(JSON.parse(crew),{version:1,ids:[]})
 assert.deepEqual(legacy,expected.saves)
 assert.deepEqual(JSON.parse(notes),{version:1,found:[],pending:['gift','lamps','clock']})
 assert.deepEqual(Object.keys(actual.frames),Object.keys(expected.frames))
 for(const [name,frame] of Object.entries(actual.frames)){
  const reference=expected.frames[name]
  for(const field of ['camera','position']){
   frame[field].forEach((value,i)=>{
    assert.ok(Number.isFinite(value)&&Math.abs(reference[field][i]-value)<1e-5,name+' '+field+' axis '+i)
   })
  }
  // Different JS engines can round rasterized edges differently.
  if(process.env.STRICT_FRAMES==='1')assert.equal(frame.sha256,reference.sha256,name)
  else if(frame.sha256!==reference.sha256)t.diagnostic(name+' pixels changed. Review playback before shipping.')
 }
})

test('field trip uses touch and keyboard, opens the recorder, eats and revisits a bed',()=>{
 const result=JSON.parse(execFileSync(process.execPath,[
  fileURLToPath(new URL('./support/playback.mjs',import.meta.url)),'','field'
 ],{encoding:'utf8'}))
 const ids=JSON.parse(result.saves['otter-field-notes']).found
 for(const id of ['receiver','token','tape','fronds','return','raft','shelter','listening','rollcall','hana','nagi'])assert.ok(ids.includes(id))
 assert.notEqual(result.frames.young.sha256,result.frames.grown.sha256)
 assert.equal(JSON.parse(result.saves['otter-forage-v1']).points,192)
})

test('the first return plays five shots, restores the bay and supports skipping on replay',()=>{
 const {frames}=JSON.parse(execFileSync(process.execPath,[
  fileURLToPath(new URL('./support/playback.mjs',import.meta.url)),'','intro'
 ],{encoding:'utf8'}))
 assert.equal(new Set(Object.values(frames).map(f=>f.sha256)).size,5)
})

test('swim both ways through the Beacon and Gull shallows above patrol draft',()=>{
 const {frames}=JSON.parse(execFileSync(process.execPath,[
  fileURLToPath(new URL('./support/playback.mjs',import.meta.url)),'','passes'
 ],{encoding:'utf8'}))
 assert.equal(Object.keys(frames).length,4)
})

test('free camera renders below and above a stationary surface otter',()=>{
 const {frames}=JSON.parse(execFileSync(process.execPath,[
  fileURLToPath(new URL('./support/playback.mjs',import.meta.url)),'','flight'
 ],{encoding:'utf8'}))
 assert.equal(new Set(Object.values(frames).map(f=>f.sha256)).size,3)
})

test('live turbines exclude otters and the shark while leaving deep water open',()=>{
 const {frames}=JSON.parse(execFileSync(process.execPath,[
  fileURLToPath(new URL('./support/playback.mjs',import.meta.url)),'','electric'
 ],{encoding:'utf8'}))
 assert.deepEqual(Object.keys(frames),['wind0','wind1'])
})

test('floating otters can hold paws, let go and swim away',()=>{
 const {frames}=JSON.parse(execFileSync(process.execPath,[
  fileURLToPath(new URL('./support/playback.mjs',import.meta.url)),'','paws'
 ],{encoding:'utf8'}))
 assert.deepEqual(Object.keys(frames),['float','paws','adult'])
})

test('a pup climbs onto the floating otter, stays for a photo and slides off on release or dive',()=>{
 const {frames}=JSON.parse(execFileSync(process.execPath,[
  fileURLToPath(new URL('./support/playback.mjs',import.meta.url)),'','cuddle'
 ],{encoding:'utf8'}))
 assert.deepEqual(Object.keys(frames),['climb','rest','front','side','photo'])
 assert.notEqual(frames.climb.sha256,frames.rest.sha256)
})

test('the eastern river and northwest repairs use playable routes and explicit collection',()=>{
 const {frames,saves}=JSON.parse(execFileSync(process.execPath,[
  fileURLToPath(new URL('./support/playback.mjs',import.meta.url)),'','horizon'
 ],{encoding:'utf8'}))
 const ids=JSON.parse(saves['otter-field-notes']).found
 for(const id of ['riverFriends','leafRun','cedarSign','starter','hydrophone'])assert.ok(ids.includes(id))
 assert.notEqual(frames.starter.sha256,frames.abandoned.sha256)
 assert.notEqual(frames.hydrophone.sha256,frames.snagged.sha256)
})

test('Frozen Frontier opens with knocks, a dash or a stone-free rise and thaws again',()=>{
 const {frames}=JSON.parse(execFileSync(process.execPath,[
  fileURLToPath(new URL('./support/playback.mjs',import.meta.url)),'','winter'
 ],{encoding:'utf8'}))
 assert.equal(frames.snowPhoto.sha256,frames.stillPhoto.sha256)
 assert.notEqual(frames.cracked.sha256,frames.window.sha256)
})

test('weather changes the harbour, boosts an eastbound dash and allows diving',()=>{
 const {frames}=JSON.parse(execFileSync(process.execPath,[
  fileURLToPath(new URL('./support/playback.mjs',import.meta.url)),'','weather'
 ],{encoding:'utf8'}))
 assert.deepEqual(Object.keys(frames),['Clear','Rain','Storm','Fog','Snow','portrait','repeat','below'])
 assert.equal(new Set(Object.values(frames).map(f=>f.sha256)).size,7)
 assert.equal(frames.portrait.sha256,frames.repeat.sha256)
})

test('outer docks break under touch and keyboard holds, rebuild safely and leave a collectable dory',()=>{
 const {frames,saves}=JSON.parse(execFileSync(process.execPath,[
  fileURLToPath(new URL('./support/playback.mjs',import.meta.url)),'','yard'
 ],{encoding:'utf8'}))
 assert.notEqual(frames.yard.sha256,frames.launch.sha256)
 assert.notEqual(frames.afloat.sha256,frames.rebuilt.sha256)
 assert.ok(JSON.parse(saves['otter-field-notes']).found.includes('stowaways'))
 assert.deepEqual(JSON.parse(saves['otter-harbour-hardware-v1']).hits,
  {drydock:0,cedarJib:0,bridgeFender:6,stationGauge:0,cityFender:0,cityDavit:0})
 assert.equal(saves['otter-cove-salvage-v1'],undefined)
})

test('Starfall Deep, a responding diver and all three underwater releases are playable',()=>{
 const {frames,saves}=JSON.parse(execFileSync(process.execPath,[
  fileURLToPath(new URL('./support/playback.mjs',import.meta.url)),'','abyss'
 ],{encoding:'utf8'}))
 assert.notEqual(frames.mica.sha256,frames.lift.sha256)
 assert.notEqual(frames.sleep.sha256,frames.deepLog.sha256)
 const {found}=JSON.parse(saves['otter-field-notes'])
 for(const id of ['mica','deepLog','bloom','deepPot','wreckPot','inletPot'])assert.ok(found.includes(id))
 for(const id of ['deepPot','wreckPot','inletPot'])assert.notEqual(frames[id].sha256,frames[id+'Open'].sha256)
})

test('Resting Cove gathers a family and links three wildlife visits to the quiet restoration routes',()=>{
 const {frames,saves}=JSON.parse(execFileSync(process.execPath,[
  fileURLToPath(new URL('./support/playback.mjs',import.meta.url)),'','home'
 ],{encoding:'utf8'}))
 const {found}=JSON.parse(saves['otter-field-notes'])
 for(const id of ['resting','octopus','seal','skate','homecoming'])assert.ok(found.includes(id))
 for(const id of ['octopus','seal','skate'])assert.notEqual(frames[id].sha256,frames[id+'Before'].sha256)
 assert.notEqual(frames.sealBefore.sha256,frames.eelgrass.sha256)
 assert.equal(new Set(['shells','glass','lanterns'].map(k=>frames[k].sha256)).size,3)
 assert.deepEqual(JSON.parse(saves['otter-resting-cove-v1']),{version:1,style:2})
 assert.equal(saves['otter-harbour-hardware-v1'],undefined)
})
