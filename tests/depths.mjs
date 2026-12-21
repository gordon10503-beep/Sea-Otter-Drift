import {existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
const root=new URL(existsSync(new URL('../dist/depths.js',import.meta.url))?'../dist/':'../',import.meta.url)
const {circuit}=await import(new URL('depths.js',root))
test('garden progress is independent and repeated rings pay only once per round',()=>{
 const a=circuit(),b=circuit()
 assert.equal(a(3,1),1)
 assert.equal(a(3,2),0)
 assert.equal(b(3,2),1)
 assert.equal(a(1,3),2)
 assert.equal(a(0,4),3)
 assert.equal(a(2,5),4)
 assert.equal(a(0,49),0)
 assert.equal(a(0,50),1)
 assert.equal(b(0,50),2)
})
