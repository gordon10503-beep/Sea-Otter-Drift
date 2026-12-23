// Project Drift • a repeatable local observation at the edge of Kelp Forest.
import {V,ease} from './math.js?v=83'

const site={x:22,z:7,station:true,kind:'History'}
export const stationNotes=[
 {...site,id:'listening',title:'The listening buoy',
  goal:'Swim to the striped buoy east of the kelp. Take a reading at the surface.',
  text:'Two takes, years apart. The old tape carries the thrum of a ferry. On the newer tape, something calls back. A pencil note says, “Count only the otters you can see from here.”'},
 {...site,id:'rollcall',needs:'listening',title:'Who came back?',
  goal:'Swim 10 m away, call nearby otters and return for a second reading. A solo return counts too.',
  text:'A second line appears in the ledger. “Different tide, different company. Yesterday a pup slept beneath the float. Today I saw her halfway down the channel.”'}
]

export function listeningBuoy({Shape,beam,book,family,wave}){
 const point=V(site.x,0,site.z)
 let hull,lamp,armed=true
 function build(){
  const s=new Shape(),navy=0x183747,brass=0xd69a44,ivory=0xf7e4bd,red=0xe75926
  // Mooring float and submerged hydrophone in a guard cage.
  s.pole(0,.015,0,.79,.32,red,.69,32)
  s.pole(0,.2,0,.69,.08,ivory,.65,32)
  s.pole(0,-.19,0,.75,.12,navy,.79,32)
  s.pole(0,-.54,0,.1,.64,brass)
  s.pole(0,-1.09,0,.23,.58,navy)
  for(let i=0;i<6;i++){
   const a=Math.PI*i/3
   s.pole(.28*Math.sin(a),-1.1,.28*Math.cos(a),.022,.8,brass)
   s.pole(0,-.9-.079*i,0,.235,.022,0x67ede0)
  }
  for(const y of [-.72,-1.49])s.pole(0,y,0,.32,.07,red)
  s.pole(0,-2.32,0,.024,1.64,navy)
  s.ball(0,-3.15,0,.13,.21,.13,brass)
  // A-frame, two old tape reels and a solar panel under the signal lamp.
  for(const sign of [-1,1]){
   beam(s,[.46*sign,.23,0],[.16*sign,1.38,0],.055,navy)
   s.box(0,.72,.12*sign,.74,.55,.15,brass)
   s.box(0,.72,.2*sign,.64,.45,.025,navy)
   for(const x of [-.148,.148]){
    s.ball(x,.77,.22*sign,.122,.122,.024,ivory)
    s.ball(x,.77,.244*sign,.046,.046,.019,red)
   }
   s.box(0,.59,.223*sign,.33,.047,.022,0x8decb9)
  }
  s.box(0,1.38,0,.88,.066,.58,ivory)
  for(let i=-2;i<=2;i++)s.box(i*.163,1.423,0,.145,.023,.49,0x255277)
  s.pole(0,1.56,0,.084,.3,red)
  s.pole(0,1.71,0,.15,.085,navy)
  s.pole(0,2,0,.136,.06,navy)
  hull=s.mesh()
  const light=new Shape()
  light.pole(0,0,0,.113,.24,0x86ffcf)
  lamp=light.mesh(hull)
  lamp.position.y=1.86
 }
 function draw(p,t){
  const d=p.distanceTo(point)
  if(d>=18){if(hull)hull.visible=false;return}
  if(!hull)build()
  hull.visible=true
  hull.scale.setScalar(ease((18-d)/3))
  hull.position.set(site.x,wave(site.x,site.z),site.z)
  hull.rotation.z=.036*Math.sin(t*1.7)
  hull.rotation.x=.025*Math.cos(t*2.1)
  lamp.scale.setScalar(armed?1+.15*Math.sin(4*t):.52)
 }
 function nearby(p){return p.y>=-.65&&p.distanceToSquared(point)<=2.55**2}
 function approach(p){
  if(p.distanceToSquared(point)>=100)armed=true
  return nearby(p)
 }
 function sample(p){
  if(!nearby(p))return
  if(armed){
   // Actual positions include resting and roaming otters, even at lower detail.
   const count=1+family.filter(o=>o.body.distanceToSquared(point)<=8**2).length
   book.recordCount(count)
   armed=false
  }
  return book.has('rollcall')?'rollcall':'listening'
 }
 return {point,nearby,approach,sample,draw,reset(){armed=true},
  prompt:()=>armed?'Read listening buoy':'Review buoy log'}
}
