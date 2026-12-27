import {test} from 'node:test'
import assert from 'node:assert/strict'
import {climate} from '../climate.js'
import {weatherHud} from '../weatherHud.js'

const modes=['Auto','Clear','Rain','Storm','Fog','Snow']
function fixture(){
 const nodes=new Map(),events=[],air=climate()
 let writes=0
 const watch=target=>new Proxy(target,{
  set(obj,key,value){writes++;obj[key]=value;return true}
 })
 function $(id){
  if(!nodes.has(id))nodes.set(id,watch({
   dataset:watch({}),
   setAttribute(name,value){this[name]=value}
  }))
  return nodes.get(id)
 }
 const refresh=weatherHud({$,air,open:()=>events.push('open'),close:()=>events.push('close')})
 function tick(dt){
  air.tick(dt,0,-86)
  refresh()
 }
 function check(mode){
  assert.equal($('forecast').value,mode)
  assert.equal($('weatherAuto').hidden,mode!=='Auto')
  for(const name of modes){
   const choice=$('pick'+name)
   assert.equal(choice['aria-pressed'],String(name===mode))
   assert.equal(choice.dataset.selected,String(name===mode))
  }
  assert.match($('weather')['aria-label'],new RegExp(air.name))
 }
 return {$,events,air,tick,check,writes:()=>writes}
}

test('Auto follows the changing sky without rewriting the toolbar every simulation frame',()=>{
 const {$,check,writes,tick}=fixture()
 check('Auto')
 assert.equal($('weatherAuto').textContent,'A')
 assert.match($('weather')['aria-label'],/Auto.*Clear/)
 const clear=$('skyIcon').innerHTML,start=writes()
 for(let i=0;i<90;i++)tick(1/60)
 assert.equal(writes(),start)
 tick(41)
 check('Auto')
 assert.match($('weather')['aria-label'],/Auto.*Rain/)
 assert.notEqual($('skyIcon').innerHTML,clear)
 const icons=modes.map(name=>{
  const html=$('pick'+name).innerHTML
  assert.ok(html.includes('aria-hidden="true"')&&html.includes(name))
  return html.match(/<svg.*<\/svg>/)[0]
 })
 assert.equal(new Set(icons).size,modes.length)
})

test('quick choices close the picker, Settings stays open and a new front preserves the previous blend',()=>{
 const {$,air,events,tick,check}=fixture()
 $('weather').onclick()
 $('pickStorm').onclick()
 assert.deepEqual(events,['open','close'])
 check('Storm')
 assert.match($('weather')['aria-label'],/Storm.*Clear/)
 tick(1.5)
 assert.equal(air.storm,.5)
 $('forecast').value='Snow'
 $('forecast').onchange()
 assert.deepEqual(events,['open','close'])
 check('Snow')
 tick(0)
 assert.equal(air.storm,.5)
 tick(3)
 assert.equal(air.snow,1)
 check('Snow')
 assert.match($('weather')['aria-label'],/Manual.*Snow/)
 $('weather').onclick()
 $('pickAuto').onclick()
 check('Auto')
 tick(10)
 assert.equal(air.name,'Clear')
 assert.equal(air.snow,0)
 assert.deepEqual(events,['open','close','open','close'])
 fixture().check('Auto')
})
