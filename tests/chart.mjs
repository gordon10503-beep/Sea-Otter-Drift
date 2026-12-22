import {existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
const root=new URL(existsSync(new URL('../dist/chart.js',import.meta.url))?'../dist/':'../',import.meta.url)
const {makeChart}=await import(new URL('chart.js',root))
test('quiet radar, timed directional replies, independent chart layers and tracking',()=>{
 const nodes={}
 const $=id=>nodes[id]??={setAttribute(k,v){this[k]=v}}
 globalThis.document={querySelector:$}
 const family=[[1,1],[11,0],[14,1],[0,18],[-21,-1],[0,-32]].map(([x,z])=>({body:{x,z}}))
 const picks=family.map(({body},site)=>({site,type:site%2,model:{position:{x:body.x*.6,z:body.z*.6}}}))
 const pos={x:0,y:0,z:0}
 const chart=makeChart({$,pos,picks,family,notice(){},callRadius:10,moorings:[]})
 const radar=()=>$('nearby').innerHTML
 const map=()=>$('baymap').innerHTML
 chart.marker('patrol')(23,5,true)
 chart.update(0,0)
 assert.match(radar(),/crew0/)
 assert.doesNotMatch(radar(),/data-echo|food/)
 family[0].invite={start:0}
 chart.update(.1,0)
 assert.match(radar(),/crew0/)
 family[0].invite=null
 family[0].following=true
 chart.ping(.2)
 chart.update(.2,0)
 assert.equal(radar().match(/data-echo/g).length,3)
 assert.match(radar(),/crew1/)
 assert.doesNotMatch(radar(),/crew2/)
 chart.update(8.3,0)
 assert.doesNotMatch(radar(),/data-echo|crew/)
 pos.y=-2
 chart.update(9,0)
 assert.equal(radar().match(/data-blip/g).length,3)
 assert.match(radar(),/food/)
 chart.update(10,0,true)
 assert.doesNotMatch(radar(),/food/)
 assert.match(radar(),/patrol/)
 chart.open()
 assert.doesNotMatch(map(),/data-key="(crew|food)/)
 $('otters').onclick()
 assert.match(map(),/data-key="crew1"/)
 assert.doesNotMatch(map(),/data-key="food/)
 $('baymap').onkeydown({key:'Enter',target:{closest:()=>({getAttribute:()=> 'crew1'})},preventDefault(){}})
 $('food').onclick()
 assert.match(map(),/data-key="food/)
 chart.update(11,0)
 assert.match(radar(),/crew1/)
 assert.ok(!$('destination').hidden)
 delete globalThis.document
})

test('submarine can be pinned at the berth and followed through activation',()=>{
 const nodes={}
 const $=id=>nodes[id]??={setAttribute(k,v){this[k]=v}}
 globalThis.document={querySelector:$}
 const pos={x:0,y:0,z:0}
 const chart=makeChart({$,pos,picks:[],family:[],notice(){},callRadius:10,moorings:[]})
 const move=chart.marker('tram')
 move(19,34,false,-13.1)
 chart.update(0,0);chart.open()
 assert.match($('baymap').innerHTML,/data-key="tram"/)
 $('trails').onclick()
 assert.match($('baymap').innerHTML,/Submarine · Dormant/)
 $('baymap').onkeydown({key:'Enter',target:{closest:()=>({getAttribute:()=> 'tram'})},preventDefault(){}})
 chart.update(1,0)
 assert.match($('destination').textContent,/Dormant · 13.1 m deep/)
 assert.match($('nearby').innerHTML,/tram/)
 Object.assign(pos,{x:19,z:34,y:-13.1})
 chart.update(2,0)
 move(21,30,true,-8)
 chart.update(3,0)
 assert.match($('destination').textContent,/Online · 8.0 m deep · 4 m/)
 $('unpin').onclick()
 assert.ok($('destination').hidden)
 delete globalThis.document
})
