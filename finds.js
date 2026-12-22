import {V} from './math.js?v=83'
// Model centres above the seabed. These objects are small, non-solid and
// optional. The old guidance circuit and its unlock state stay independent.
export const finds=[
 {id:'token',kind:'Finds',model:'coin',cue:'A gate on one side. A wheel on the other. One fare for both shores.',x:-3,z:-99,label:'Lift ferry token',title:'Brass crossing token',
  goal:'Search the seabed just north of Lantern Gate.',
  text:'The worn side shows the gate. The other shows North Quay’s wheel. One ticket once paid for the whole crossing.'},
 {id:'receiver',kind:'Finds',model:'radio',cue:'Three pings. The receiver points to the old submarine berth. Check the journal.',x:-36,z:56,label:'Fetch receiver',title:'Lost hydrophone receiver',
  goal:'Look for an orange case south of the trawler at Wreck Reef.',
  text:'Sand pours out of the speaker. Three green bars flicker towards the submarine’s old berth in Blue Channel.'},
 {id:'tape',kind:'History',model:'deck',cue:'Tape 06 · “Leave the lights on the old circuit. If we lose contact, she still knows her way home.”',x:17,z:37,needs:'receiver',label:'Play survey tape',locked:'Inspect recorder',title:'Project Drift • Tape 06',
  goal:'Use the receiver at the striped recorder just southwest of the submarine’s original berth.',
  text:'[Three rising pings. A fourth answers.] “Leave the lights on the old circuit. If we lose contact, she still knows her way home.”'}
]

export function interactions(objects,book){
 function eligible(o,p){
  return !book.has(o.id)&&p.distanceToSquared(o.point)<(o.range??2.25)**2
 }
 const locked=o=>o.needs&&!book.has(o.needs)
 function nearest(p){
  let best=null,d=Infinity
  for(const o of objects){
   if(!eligible(o,p))continue
   const next=p.distanceToSquared(o.point)
   if(next<d){best=o;d=next}
  }
  return best
 }
 function use(o,p){
  if(!o||!objects.includes(o)||!eligible(o,p))return
  if(locked(o))return o.hint
  if(!book.unlock(o.id))return
  o.onCollect?.()
  return o.title
 }
 return {nearest,use,label:o=>locked(o)?o.locked:o.label}
}

export function surveyObjects({Shape,floor,book,sound}){
 const ink=0x133c49,brass=0xffbb50,mint=0x92ffea
 function build(f){
  const s=new Shape()
  if(f.model==='coin'){
   s.pole(0,0,0,.31,.11,brass,.31,24)
   s.pole(0,.06,0,.245,.02,ink,.245,24)
   for(const x of [-.11,.11])s.box(x,.082,0,.035,.025,.24,brass)
   s.box(0,.084,-.10,.38,.024,.05,brass)
  }else{
   const radio=f.model==='radio'
   s.box(0,0,0,.69,.42,.44,radio?0xf07632:ink)
   for(const x of [-.28,.28])s.box(x,0,0,.058,.45,.47,radio?ink:brass)
   s.box(0,.09,.226,.42,.15,.016,ink)
   for(const x of [-.12,0,.12])s.box(x,.09,.24,.065,.066,.02,mint)
   if(radio){
    s.pole(-.22,.41,0,.018,.62,ink)
    s.ball(-.22,.72,0,.048,.048,.048,mint)
   }else for(const x of [-.125,.125])s.pole(x,.22,0,.10,.05,brass)
  }
  if(f.model==='deck'){
   // Striped survey staff with a caged lantern above the reel deck.
   s.pole(0,.74,-.18,.055,1.1,ink)
   for(const y of [.43,.73,1.03])s.pole(0,y,-.18,.06,.13,brass)
   s.pole(0,1.48,-.18,.14,.36,mint)
   for(const y of [1.28,1.68])s.pole(0,y,-.18,.21,.075,brass)
   for(const x of [-.135,.135])s.pole(x,1.48,-.18,.024,.4,ink)
  }
  const mesh=s.mesh()
  mesh.layers.set(1)
  mesh.userData.submerged=true
  mesh.position.copy(f.point)
  mesh.rotation.x=f.model==='coin'?1.08:.08
  return mesh
 }
 const objects=finds.map(f=>{
  const point=V(f.x,floor(f.x,f.z)+(f.model==='coin' ? .39 : .24),f.z)
  return {...f,point,hint:'Receiver missing · Search Wreck Reef',
   onCollect(){
    if(this.mesh)this.mesh.visible=false
    if(f.model==='deck')sound.surveySignal()
    else sound.collect()
   }}
 })
 function draw(p,t){
  for(const o of objects){
   const d=p.distanceToSquared(o.point)
   if(d>=24**2||book.has(o.id)){
    if(o.mesh)o.mesh.visible=false
    continue
   }
   o.mesh??=build(o)
   o.mesh.visible=true
   const k=Math.min(1,(24-Math.sqrt(d))/6)
   o.mesh.scale.setScalar(k)
   if(o.model==='coin')o.mesh.rotation.y=.35*Math.sin(1.6*t)
  }
 }
 return {...interactions(objects,book),objects,draw}
}
