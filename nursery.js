import {ease} from './math.js?v=83'
import {makeBed,makeSchool,makeWrap} from './kelp.js?v=91'

export const beds=[
 {id:'fronds',kind:'Nature',x:14,z:-2,goal:'Gather the glowing purple urchin in the north bed. Rise and crack it.',title:'A little more light',
  text:'With fewer mouths grazing here, young kelp can grow alongside the remaining urchins. What takes weeks in nature takes seconds in this bay.'},
 {id:'shelter',kind:'Nature',x:17,z:6,goal:'Try a meal from the south bed in Kelp Forest.',title:'The southern bed',
  text:'New fronds break up the current. They can shelter little fish. The water still needs to be cool and clear enough for kelp.'}
]
export const observations=[
 {id:'gift',kind:'Finds',goal:'Swim over an orange scallop to collect a gift.',title:'Scallop shell',text:'One for the collection. A shell gift may also persuade a pursuit diver to let you go.'},
 ...beds,
 {id:'return',kind:'Nature',revisit:true,goal:'Dive among the golden fish once the kelp reaches the surface.',title:'Room for both',
  text:'Eight flashes of orange slip between the stems. Under the new canopy, the first urchin is already on its way back.'},
 {id:'raft',kind:'Nature',revisit:true,surface:true,goal:'At the surface above a grown bed, Float for a moment among the floating blades.',title:'A blanket of kelp',
  text:'The tide pulls at the loose end. One turn of a blade around my belly and I can shut my eyes. The fish can keep watch.'}
]
const duration=12
const growth=(b,t)=>.035+.965*ease((t-b.start)/duration)
const range2=(p,b)=>(p.x-b.x)**2+(p.z-b.z)**2

export function nursery({Shape,floor,book,picks,otter,material,extra=[],wave=()=>0}){
 const patches=[...beds,...extra].map(b=>{
  const item=picks.find(q=>q.type&&q.model.position.x===b.x&&Math.abs(q.model.position.z-b.z)<.2)
  if(item)item.bed=b.id
  return {...b,item,y:floor(b.x,b.z),start:book.has(b.id)?-duration:null}
 })
 function eat(id,time){
  const patch=patches.find(o=>o.id===id)
  if(!patch||!book.unlock(id))return false
  patch.start=time
  return true
 }
 function near(p){
  return patches.find(b=>b.start!==null&&range2(p,b)<3.5**2)
 }
 function label(b,t){
  const age=t-b.start
  const stage=age<4?'Shoots':age<duration?'Growing':'Canopy'
  return stage+' · '+(-b.y*growth(b,t)).toFixed(1)+' m'
 }
 function draw(p,t){
  let seen=false
  for(const b of patches){
   if(b.start===null)continue
   const d=range2(p,b),age=t-b.start
   if(d<40**2&&!b.plant)Object.assign(b,makeBed(Shape,b.x,b.y,b.z))
   if(!b.plant)continue
   const {plant,crown}=b
   plant.visible=d<40**2
   crown.visible=plant.visible&&age>10
   if(b.school)b.school.mesh.visible=false
   if(!plant.visible)continue
   const k=ease((40-Math.sqrt(d))/6),f=growth(b,t)
   const width=k*(.09+.91*Math.sqrt(f))
   plant.scale.set(width,f*k,width)
   plant.rotation.z=.037*Math.sin(t*1.4+b.z)
   plant.rotation.x=.023*Math.cos(t+b.x)
   if(crown.visible){
    crown.position.set(b.x,b.y*(1-f)+wave(b.x,b.z),b.z)
    crown.scale.setScalar(k*ease((age-10)/2))
    crown.rotation.y=.08*Math.sin(t+b.z)
   }
   if(age>7&&d<24**2){
    const school=b.school??=makeSchool(Shape)
    school.mesh.visible=true
    school.mesh.position.set(b.x,b.y,b.z)
    school.swim(p,t,age,-b.y,ease((age-7)/.6)*ease((24-Math.sqrt(d))/4))
   }
   if(age>=duration&&p.y< -1&&d<3.5**2&&book.unlock('return'))seen=true
  }
  return seen
 }
 let wrap,since
 function mature(b,t){return !!b&&b.start!==null&&t-b.start>=duration}
 function rest(b,t,ready){
  if(!ready||!mature(b,t)){
   since=undefined
   if(wrap)wrap.visible=false
   return 0
  }
  since??=t
  const snug=ease((t-since)/1.2)
  wrap??=makeWrap(Shape,otter,material)
  wrap.visible=true
  wrap.scale.setScalar(snug)
  return snug
 }
 function reset(){
  rest(null,0,false)
  for(const b of patches){
   b.start=null
   if(b.plant)b.plant.visible=b.crown.visible=false
   if(b.school)b.school.mesh.visible=false
  }
 }
 return {eat,draw,patches,reset,near,label,rest,mature}
}
