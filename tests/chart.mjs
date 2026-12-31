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
 chart.pinField("Brass token",{x:-3,y:-5,z:-99})
 chart.update(12,0)
 chart.open()
 assert.equal($('food')['aria-pressed'],'true')
 assert.equal($('baymap')['data-zoom'],'1')
 $('mapRoute').onclick()
 assert.match(map(),/fieldPin/)
 chart.open(true)
 assert.match(map(),/fieldPin/)
 assert.match($("destination").textContent,/Brass token · 5.0 m deep/)
 let dory={x:132,z:57}
 chart.pinField('Two stowaways',dory,()=>dory)
 chart.update(13,0)
 assert.match($('destination').textContent,/Two stowaways · 144 m/)
 dory={x:123.7,z:60.4}
 chart.update(14,0)
 assert.match($('destination').textContent,/Two stowaways · 138 m/)
 $("unpin").onclick()
 assert.ok($("destination").hidden)
 $('nagiMap').onclick()
 assert.equal($('baymap')['data-zoom'],'3')
 assert.match(map(),/Nagi Village/)
 assert.match(map(),/Hana’s reef/)
 // Pinch around a stationary landmark, then release both fingers without selecting it.
 const svg=$('baymap')
 svg.setPointerCapture=()=>{}
 svg.getBoundingClientRect=()=>({width:400,height:400,left:0,top:0})
 pos.y=0
 chart.open()
 pos.x=-188
 chart.open()
 const centred=()=>assert.match(map(),/translate\(200 200\) rotate\([^)]*\) scale\(1.1/)
 centred()
 $('mapPlus').onclick()
 centred()
 $('trails').onclick()
 centred()
 $('mapHome').onclick()
 centred()
 assert.equal(svg['data-zoom'],'2')
 assert.equal($('mapRoute').disabled,true)
 pos.x=0
 $('mapAll').onclick()
 const event=(pointerId,clientX)=>({pointerId,clientX,clientY:200,button:0,
  target:{closest:()=>({getAttribute:()=> 'place0'})}})
 svg.onpointerdown(event(1,140));svg.onpointerdown(event(2,220))
 svg.onpointermove(event(1,100));svg.onpointermove(event(2,260))
 const zoom=Number(svg['data-zoom'])
 assert.ok(zoom>0&&zoom<1)
 svg.onpointerup({...event(2,260),type:'pointerup'})
 svg.onpointerup({...event(1,100),type:'pointerup'})
 assert.ok($('destination').hidden)
 $('mapMinus').onclick()
 assert.equal(svg['data-zoom'],'0')
 // The live radar has its own scale and cannot select a destination.
 const mini=$('chart')
 mini.setPointerCapture=()=>{}
 mini.onpointerdown(event(1,40));mini.onpointerdown(event(2,80))
 mini.onpointermove(event(2,120))
 assert.equal(Number($('callCircle').r),60)
 mini.onpointercancel({...event(1,40),type:'pointercancel'})
 mini.onpointerup({...event(2,120),type:'pointerup'})
 mini.onwheel({deltaY:120,preventDefault(){}})
 assert.ok(Number($('callCircle').r)<60)
 assert.equal(svg['data-zoom'],'0')
 svg.onwheel({clientX:200,clientY:200,deltaY:-100,preventDefault(){}})
 assert.ok(Number(svg['data-zoom'])>0)
 assert.ok($('destination').hidden)
 delete globalThis.document
})
