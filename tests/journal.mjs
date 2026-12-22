import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
const root=new URL(existsSync(new URL('../dist/bay.js',import.meta.url))?'../dist/':'../',import.meta.url)
const {openJournal,journalView}=await import(new URL('journal.js',root))
const {sites}=await import(new URL('fieldNotes.js',root))

test('every authored landmark can be found once and read after reload',()=>{
 let data,writes=0
 const opts={read:()=>data,write:(_,v)=>{data=v;writes++;return true}}
 const book=openJournal(opts)
 let t=0
 for(const e of sites){
  const p={x:e.x,z:e.z,y:e.maxY??0}
  assert.equal(book.visit(p,t++),e.title)
  assert.equal(book.visit(p,t++),undefined)
 }
 assert.equal(writes,sites.length)
 const nodes={fieldCount:{},fieldPages:{}}
 const reloaded=openJournal({...opts,render:journalView(id=>nodes[id])})
 for(const e of sites){
  assert.ok(reloaded.has(e.id))
  assert.ok(nodes.fieldPages.innerHTML.includes(e.text))
 }
})
test('a flyover misses submerged records and a burst of physics steps checks once',()=>{
 const b=openJournal({read:()=>null,write:()=>false})
 const p={x:19,z:34,y:0}
 assert.equal(b.visit(p,0),undefined)
 p.y=-4
 assert.equal(b.visit(p,.01),undefined)
 assert.match(b.visit(p,.16),/Drift/)
 assert.ok(b.has('berth'))
})
test('legacy ID arrays migrate, malformed entries stay inert, future data stays untouched',()=>{
 let value=['quay',42,'<svg>']
 const opts={read:()=>value,write:(_,v)=>{value=v;return true}}
 const b=openJournal(opts)
 assert.ok(b.has('quay'))
 assert.ok(!b.unlock('bad'))
 b.unlock('gate')
 assert.deepEqual(value,{version:1,found:['quay','<svg>','gate']})
 value={version:99,found:[]}
 const future=openJournal(opts)
 future.unlock('gate')
 assert.equal(value.version,99)
 value={version:1,found:7}
 assert.equal(openJournal(opts).has('gate'),false)
})
