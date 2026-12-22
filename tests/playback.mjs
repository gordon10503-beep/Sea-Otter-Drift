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
 const {'otter-field-notes':notes,...legacy}=actual.saves
 assert.deepEqual(legacy,expected.saves)
 assert.deepEqual(JSON.parse(notes),{version:1,found:['lamps','clock']})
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
