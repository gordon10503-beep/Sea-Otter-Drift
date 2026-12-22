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

export function surveyObjects({Shape,floor,book,sound,glow}){
 const ink=0x133c49,brass=0xffbb50,mint=0x92ffea
 // A small piece of the old crossing or research network stays after the
 // portable object leaves. The supports follow the local seabed.
 function relic(f){
  const s=new Shape(),wood=0x9d5939,ivory=0xffe6a7
  const post=(x,z,h,r=.065)=>{
   const y=floor(f.x+x,f.z+z)-f.point.y-.24
   if(y<h)s.pole(x,(h+y)*.5,z,r,h-y,ink)
  }
  if(f.model==='coin'){
   // Broken ferry landing. A vermilion gate and wheel on a porcelain sign.
   for(const x of [-.64,.64]){
    post(x,-.67,1.46,.097)
    for(const y of [.3,1.4])s.pole(x,y,-.67,.107,.08,brass)
   }
   s.box(0,.88,-.67,1.32,.78,.115,wood)
   for(const side of [-1,1]){
    const z=-.67+.084*side
    s.box(0,.88,z,1.16,.63,.068,ink)
    const face=z+.05*side
    for(const dx of [-.129,.129])s.box(-.29+dx,.86,face,.046,.37,.05,0xff7040)
    for(const y of [.95,1.045])s.box(-.29,y,face,y>.99?.48:.36,.04,.05,0xff7040)
    for(let i=0;i<16;i++){
     const a=i*Math.PI/8
     s.box(.28+.204*Math.cos(a),.88+.204*Math.sin(a),face,.033,.088,.04,ivory,0,a)
     if(i<4)s.box(.28,.88,face,.39,.016,.04,brass,0,a*2)
    }
   }
   s.box(0,1.32,-.67,1.76,.08,.32,wood)
  }else if(f.model==='radio'){
   // Brass listening horn and the ceramic insulators of a snapped antenna.
   const x=.65,z=.23
   post(x,z,1.02,.09)
   for(let i=0;i<4;i++)s.pole(x,.5+i*.12,z,.137,.055,ivory)
   s.pole(x,.99,z,.14,.33,brass,.35,18)
   s.pole(x,1.16,z,.3,.02,ink,.3,18)
   s.ball(x,1.21,z,.105,.1,.105,mint)
   for(let i=0;i<3;i++)s.box(x-.23-i*.13,.73-i*.13,z,.24,.05,.065,wood,0,.75)
  }else{
   // Striped survey staff with a caged lantern above the reel deck.
   s.pole(0,.74,-.18,.055,1.1,ink)
   for(const y of [.43,.73,1.03])s.pole(0,y,-.18,.06,.13,brass)
   s.pole(0,1.48,-.18,.14,.36,mint)
   for(const y of [1.28,1.68])s.pole(0,y,-.18,.21,.075,brass)
   for(const x of [-.135,.135])s.pole(x,1.48,-.18,.024,.4,ink)
   // Berth 03. Three signal bars beside the paired tape reels.
   for(const x of [-.43,.43])post(x,-.3,.51)
   s.box(0,.46,-.32,1.07,.36,.09,ink)
   for(const x of [-.32,.32]){
    s.ball(x,.46,-.255,.145,.145,.034,brass)
    s.ball(x,.46,-.21,.048,.048,.018,ink)
   }
   for(let i=0;i<3;i++)s.box(-.095+i*.095,.405+i*.033,-.24,.055,.075+i*.064,.05,mint)
  }
  const m=s.mesh()
  m.position.copy(f.point)
  m.layers.set(1)
  m.userData.submerged=true
  return m
 }
 function build(f){
  const s=new Shape()
  if(f.model==='coin'){
   s.pole(0,0,0,.31,.11,brass,.31,24)
   s.pole(0,.06,0,.245,.02,ink,.245,24)
   for(const x of [-.11,.11])s.box(x,.082,0,.035,.025,.24,brass)
   s.box(0,.084,-.10,.38,.024,.05,brass)
   s.box(0,.084,-.03,.29,.024,.026,brass)
   s.pole(0,-.06,0,.245,.02,ink,.245,24)
   for(let i=0;i<12;i++){
    const a=i*Math.PI/6
    s.box(.18*Math.cos(a),-.08,.18*Math.sin(a),.025,.02,.098,brass,-a)
    if(i<6)s.box(0,-.08,0,.36,.02,.015,0xffe6a7,-a)
   }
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
  const mesh=s.mesh()
  mesh.layers.set(1)
  mesh.userData.submerged=true
  mesh.position.copy(f.point)
  mesh.rotation.x=f.model==='coin'?1.08:.08
  glow?.(mesh,f.model==='deck' ? 1.87 : .49)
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
   if(d>=24**2){
    if(o.relic)o.relic.visible=false
    if(o.mesh)o.mesh.visible=false
    continue
   }
   const k=Math.min(1,(24-Math.sqrt(d))/6)
   o.relic??=relic(o)
   o.relic.visible=true
   o.relic.scale.setScalar(k)
   if(book.has(o.id))continue
   o.mesh??=build(o)
   o.mesh.visible=true
   o.mesh.scale.setScalar(k)
   if(o.model==='coin')o.mesh.rotation.y=.35*Math.sin(1.6*t)
  }
 }
 return {...interactions(objects,book),objects,draw}
}
