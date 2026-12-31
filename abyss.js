import {deepStation} from './deepStation.js?v=421'
import {littleSub} from './littleSub.js?v=331'
import {starGrotto} from './starGrotto.js?v=421'

const {sin,cos,PI}=Math
const range2=(p,e)=>(p.x-e.x)**2+(p.z-e.z)**2+(p.y-e.maxY)**2
const deep=[
 {id:'mica',title:'A light of her own',kind:'History',x:-109,z:111.45,maxY:-31,
  goal:'Dive down the striped bell line southwest of the bay. Follow the blue lamps east to a tiny submarine.',
  text:'The net floated up. For a moment the little sub hung there, blinking. Under a coat of rust, a child had painted MICA on her side. Then she switched on her lamp and set off on her rounds.'},
 {id:'deepLog',title:'The last watch',kind:'History',x:-119,z:119.55,maxY:-30,
  goal:'Follow the amber lights south to the listening room. Wake the receiver under the big round window.',
  text:'Project Drift · Last watch. “They’ve sent a boat for us. I left Mica’s channel open. If you hear two little taps, stay a minute. She used to get an answer.”'},
 {id:'bloom',title:'A sea of stars',kind:'Nature',x:-126,z:114,maxY:-30,
  goal:'Follow the violet lamps west. Swim between the two arches and call among the comb jellies.',
  text:'From above, the old charts show nothing here. From below, a window full of stars. A little wave of light passed from one sea pen to the next, all the way out of the cave.'}
].map(e=>({...e,place:'Starfall Deep'}))

// Keep the golden catch a fixed distance above the actual streamed bed.
export function lostGear(floor){
 return [
  {id:'wreckPot',x:-25,z:60,hits:3,name:'Wreck pot',place:'Wreck Reef',title:'A door in the net',
   text:'A wrasse turned sideways, thought better of it, then shot out through the open door. Two more followed. The old pot had kept fishing for years without a boat.'},
  {id:'inletPot',x:128,z:6,hits:3,name:'Inlet trap',place:'Cedar Inlet',title:'The missing float',
   text:'Three painted rings, the same as the floats by Jo’s landing. From up there the line had looked empty. A last silver tail slipped into the current.'},
  {id:'deepPot',x:-115,z:112,hits:4,name:'Survey cage',place:'Starfall Deep',title:'After the count',
   text:'The survey tag reads “Release after count”. Someone crossed out the date twice. At last the little school went home together.'}
 ].map(e=>{
  const y=floor(e.x,e.z)+1.03
  return {...e,y,kind:'wreck',region:'deep',page:{...e,z:e.z+.76,maxY:y,kind:'Nature',
   goal:'Dive to '+Math.round(-y)+' m at '+e.place+'. Swim up to the gold latch from the south and hold Knock. Listen for divers.'}}
 })
}
export const deepNotes=deep

// The float is visible from the surface. A separate, submerged draw carries
// the plumb line and three sets of survey lights, clear of the descent lane.
// One soft point per bulb, batched across the three cables. Opaque
// bulbs still mark the route in software and behind the glow.
function cableGlow(T,scene,points,colours){
 const g=new T.BufferGeometry(),clock={value:0}
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colours,3))
 const mat=new T.ShaderMaterial({
  uniforms:{clock},vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`uniform float clock;
  varying vec3 tint;
  void main(){
   vec4 p=modelViewMatrix*vec4(position,1.);
   float pulse=.88+.12*sin(clock*1.6+position.z);
   tint=color*pulse*(1.-smoothstep(11.,27.,-p.z));
   gl_PointSize=clamp(470.*pulse/max(.5,-p.z),2.,100.);
   gl_Position=projectionMatrix*p;
  }`,
  fragmentShader:`varying vec3 tint;
  void main(){
   vec2 q=gl_PointCoord-.5;
   float d=dot(q,q);
   gl_FragColor=vec4(tint,.33*exp(-22.*d)+.42*exp(-150.*d));
  }`
 })
 const lamps=new T.Points(g,mat)
 lamps.layers.set(1)
 scene.add(lamps)
 return clock
}
function bell({scene,Shape,coast,beam,hoop,wave,floor,T,gl}){
 const bulbs=[],hues=[]
 const x=-119,z=106,iron=0x27384b,rust=0xe95323,cream=0xffe9ba,gold=0xf4b346
 const g=new Shape(),line=new Shape()
 g.pole(0,-.09,0,.51,.53,rust,.82,16)
 g.pole(0,.19,0,.83,.12,cream,.77,16)
 g.pole(0,.29,0,.78,.12,rust,.56,16)
 for(let i=0;i<4;i++){
  const a=PI*(.25+i/2),u=sin(a),v=cos(a)
  beam(g,[.6*u,.33,.6*v],[.27*u,1.65,.27*v],.046,iron)
  g.pole(.6*u,.4,.6*v,.084,.13,gold)
 }
 g.pole(0,1.61,0,.39,.11,rust,.33)
 g.pole(0,1.75,0,.17,.23,[2,1.35,.37])
 g.pole(0,1.9,0,.19,.07,iron)
 hoop(g,0,2.04,0,.096,iron)
 g.pole(0,1.37,0,.043,.49,iron)
 g.pole(0,1.11,0,.26,.39,gold,.13,14)
 g.pole(0,.9,0,.32,.08,gold,.25,14)
 g.ball(0,.82,0,.074,.095,.074,iron)
 const bob=g.mesh(scene),contact=new Shape()
 contact.pole(x,.1,z,.77,.79,iron,.68)
 contact.pole(x,1.05,z,.47,1.45,iron,.27)
 coast.add(contact,'buoy')
 const bottom=floor(x,z)
 line.pole(x,bottom+.23,z,.85,.71,iron,.57)
 line.pole(x,bottom*.5,z,.035,-bottom,cream,.035,6)
 for(let j=1;j<=10;j++){
  line.pole(x,-3*j,z,.114,.52,j%2?rust:iron)
  line.pole(x,.03-3*j,z,.12,.17,[1.64,1.67,1.29])
 }
 const colours=[[.22,1.76,2.18],[2.38,1.27,.31],[1.42,.69,2.39]]
 // Route the violet cable to the open north mouth, never into solid basalt.
 for(const [i,to] of [deep[0],deep[1],{x:-126,z:106,maxY:-30}].entries()){
  let a=[x,-30,z]
  for(let j=1;j<=6;j++){
   const t=j/6
   const b=[x+(to.x-x)*t,-30+(to.maxY+30)*t-.76*sin(PI*t),z+(to.z-z)*t]
   beam(line,a,b,.026,iron)
   bulbs.push(...b);hues.push(...colours[i])
   line.ball(...b,.117,.128,.117,colours[i],0,0,0,6)
   a=b
  }
 }
 const clock=gl&&cableGlow(T,scene,bulbs,hues)
 const cable=line.mesh(scene)
 cable.userData.submerged=true
 cable.layers.set(1)
 return {tick(time){
  if(clock)clock.value=time
  bob.position.set(x,wave(x,z),z)
  bob.rotation.z=.065*sin(time*1.32)
 }}
}

export function createAbyss({makeKit,book,sound,notice}){
 const sites=[bell,littleSub,deepStation,starGrotto].map((build,i)=>({build,id:deep[i-1]?.id}))
 const [mica,station,arch]=deep
 const here=p=>(p.x+118)**2+(p.z-116)**2
 const inside=p=>Math.abs(p.x+126)<1.68&&Math.abs(p.z-114)<1.88&&Math.abs(p.y+30)<1.94
 const linked=()=>book.has(mica.id)&&book.has(station.id)
 function tick(time,p){
  const d=here(p)
  let created=false
  for(const q of sites){
   // Stage the expensive hulls on approach. On a direct arrival (including
   // a restored camera) register every solid before resolving movement.
   if(!q.root){
    if(d>96**2||created&&d>38**2)continue
    const kit=makeKit()
    q.root=kit.scene
    q.model=q.build(kit)
    kit.coast.revision++
    created=true
   }
   if(q.root.visible||d<98**2)q.model.tick(time,q.id&&book.has(q.id),p)
   q.root.visible=d<98**2
  }
 }
 function prompt(p){
  if(here(p)>20**2)return
  if(range2(p,mica)<1.97**2&&!book.has(mica.id))return 'Free Mica'
  if(range2(p,station)<2.24**2&&p.z<121&&!book.queued(station.id))return book.has(station.id)?'Replay last watch':'Wake receiver'
  if(inside(p)&&!book.has(arch.id))return 'Call into the dark'
 }
 function call(p){
  if(!inside(p))return false
  book.unlock(arch.id)
  sound.bubble(.32);sound.bubble(.53)
  notice('A wave of light runs through the sea pens.',3)
  return true
 }
 function perform(p){
  if(!prompt(p))return false
  if(inside(p)){sound.call(false);return call(p)}
  const sub=range2(p,mica)<1.97**2
  const fresh=book.unlock(sub?mica.id:station.id)
  if(sub){sound.bubble();sound.bubble(.37);sound.bubble(.79)}
  else sound.surveySignal()
  if(fresh&&linked()){
   sound.tap('wreck')
   notice('Two taps back! The survey lamp is online on both submarines.',5)
  }
  else notice(sub?'The net lifts. Mica is swimming again!':'Last watch · “I left Mica’s channel open. Listen for two taps.”',5)
  return true
 }
 function hint(p){
  if(here(p)>19**2)return
  if(p.y> -24)return 'Starfall Deep · Follow the bell line to 30 m'
  if((p.x+119)**2+(p.z-106)**2<24)return 'Blue · Sub     Gold · Receiver     Violet · Grotto'
 }
 // Reuse the single searchlight. A pursuing diver always takes priority.
 function light(uniforms,tram,p){
  if(!book.has(mica.id))return
  const body=sites[1].model?.body
  const lamp=body?.visible&&body.position.distanceToSquared(p)<25**2?body:
   linked()&&tram.active&&tram.body.position.y<-.9&&tram.body.position.distanceToSquared(p)<18**2?tram.body:null
  if(!lamp)return
  const dir=uniforms.lampDir.value.set(0,0,-1).applyQuaternion(lamp.quaternion)
  uniforms.lamp.value.copy(lamp.position).addScaledVector(dir,lamp===body?1.45:2.1)
  uniforms.lit.value=1
 }
 return {tick,prompt,perform,hint,call,light,inReach:(entry,p)=>range2(p,entry)<3.4**2}
}
