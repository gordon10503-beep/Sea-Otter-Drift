import {V} from './math.js?v=83'
import {seaGarden} from './seagarden.js?v=400'
import {reefOctopus} from './reefOctopus.js?v=400'
import {harborSeal} from './harborSeal.js?v=400'
import {starSkate} from './starSkate.js?v=400'
import {restingCove,coveDecor} from './restingCove.js?v=400'

const visits=[
 {id:'wreckPot',x:-28,z:59,make:reefOctopus,help:'Restore a Kelp Forest bed or open the wreck pot.',
  quiet:has=>has('fronds')||has('shelter'),reply:'One arm lifts. Seven stay very still.',
  page:{id:'octopus',title:'Eight hands',place:'Wreck Reef',x:-28,z:60.9,
   goal:'Call by the old brass diving helmet, west of the wreck pot. Watch the window.',
   text:'A giant Pacific octopus took up residence in the old diving helmet. I waved. One long arm uncurled, then tucked itself neatly under the rim again.'}},
 {id:'inletPot',x:131,y:-.34,z:4.5,make:harborSeal,help:'Finish the leaf swim with Reed and Pip or open the inlet trap.',
  quiet:has=>has('leafRun'),reply:'A spotted nose rises to meet yours.',
  page:{id:'seal',after:'eelgrass',title:'A curious neighbour',place:'Cedar Inlet',x:131,z:6.5,
   goal:'Call at the surface just east of the inlet trap. Wait for the harbour seal to lift its head.',
   text:'I showed the spotted visitor how to float. The harbour seal hung upright instead, nose high, studying my stone. When I tilted my head, it tilted too.'}},
 {id:'deepPot',x:-113,z:117,make:starSkate,help:'Wake Mica and the receiver or open the survey cage.',
  quiet:has=>has('deepLog')&&has('mica'),reply:'The skate banks over the new sea fans.',
  page:{id:'skate',title:'Wings in the dark',place:'Starfall Deep',x:-113,z:119.6,
   goal:'Dive south of the survey cage and Call by the orange sea fans. Look for two pale spots.',
   text:'A pair of stars slipped out of the dark. Then a wing lifted, and I saw the whole skate glide over the fans. Those bright spots fooled me. Its eyes were much closer together.'}}
]
const home={id:'resting',title:'Room for two',kind:'Finds',x:0,z:151,maxY:0,place:'Resting Cove',
 goal:'Swim south past Driftwood Keys. Float in the kelp ring outside the watch hut.',
 text:'Three unlit lamps on a low pier. A little paw print beside a bigger one. I rolled over to rest in the kelp. Almost at once, someone rolled over next to me.'}
const ending={id:'homecoming',title:'An answer at last',kind:'History',x:0,z:151,maxY:0,place:home.place,
 needsAll:visits.map(s=>s.page.id),
 goal:'Return to the kelp ring in Resting Cove. Call with all three lamps lit.',
 text:'Project Drift · New recording. Three small splashes. A pup calling over the top of my voice. Then two taps from somewhere far below. On the old sheet, beside “Last sighting”, there is room to write “Today”.'}
const distance=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2
const atHome=p=>p.y>=-.14&&distance(p,home)<2.48**2
const nearby=(p,e)=>distance(p,e)<3.12**2&&Math.abs(p.y-e.maxY)<(e.id==='seal'?.55:2.12)

export function covePages(floor){
 const pages=visits.map(s=>({...s.page,kind:'Wildlife',before:s.page.id+'Before',
  maxY:s.id==='inletPot'?0:floor(s.x,s.z)+(s.id==='deepPot'?2.62:1.12),
  // Wildlife points at the quiet route. Lost fishing gear keeps the
  // separate pins for the three latches. Either action brings life back.
  guide:has=>has(s.id)||s.quiet(has)?null:{
   id:s.id==='wreckPot'?'fronds':s.id==='inletPot'?'leafRun':has('mica')?'deepLog':'mica',
   goal:s.help}}))
 return [home,...pages,ending]
}

export function homecoming({pages,makeKit,book,notice,sound,residents}){
 const gardens=visits.map((s,i)=>({...s,page:pages[i+1],called:-Infinity}))
 const decor=coveDecor(),lit=[false,false,false]
 let hut,root,party=-Infinity,clock=0
 const ready=s=>book.has(s.id)||s.quiet(book.has)||book.has(s.page.id)
 function reset(){
  for(const s of gardens){
   s.since=ready(s)?-Infinity:null
   s.called=-Infinity
  }
  party=-Infinity
 }
 reset()
 function tick(time,p,yaw){
  clock=time
  for(const [i,s] of gardens.entries()){
   lit[i]=book.has(s.page.id)
   if(s.since===null&&ready(s))s.since=time
   const close=distance(s,p)<43**2
   if(!close){if(s.root)s.root.visible=false;continue}
   if(!s.root){
    const kit=makeKit()
    s.root=kit.scene
    s.bed=seaGarden(kit,s)
    s.animal=s.make(kit,s)
   }
   const age=s.since===null?-1:time-s.since
   s.root.visible=true
   s.bed.tick(time,age,p,time-s.called)
   s.animal.tick(time,age,p,time-s.called,yaw)
  }
  const d=distance(p,home)
  if(d>79**2){if(root)root.visible=false;return}
  if(!hut){
   const kit=makeKit()
   root=kit.scene
   hut=restingCove(kit)
   kit.coast.revision++
   residents()
  }
  root.visible=true
  hut.tick(time,d,decor.style,lit,time-party)
 }
 function rest(p){
  if(atHome(p)&&book.unlock(home.id))notice('A quiet place to float. Call to gather the family.',3)
 }
 function guest(p){
  return gardens.find(s=>nearby(p,s.page))
 }
 function call(p){
  if(atHome(p)){
   const n=lit.filter(Boolean).length
   if(n===3&&book.has(home.id)){
    party=clock
    sound.tap('wreck');sound.call(true,.87)
    book.unlock(ending.id)
    notice('Two taps back. The cove is full of voices!',4)
   }else notice(n===3?'Float in the kelp, then Call again.':n+' / 3 lamps · Meet the neighbours in Missions → Wildlife.',4)
   return true
  }
  const s=guest(p)
  if(!s)return false
  if(s.since===null){notice(s.help,4);return true}
  s.called=clock
  book.unlock(s.page.id)
  sound.bubble(.23)
  notice(s.reply,3)
  return true
 }
 function prompt(p){
  if(p.y>=-.14&&Math.abs(p.x+3.11)<1.56&&Math.abs(p.z-153.17)<.99)return 'Change garland'
  const s=guest(p)
  if(s&&s.since!==null&&!book.queued(s.page.id))return 'Call · '+s.page.title
 }
 function perform(p){
  const label=prompt(p)
  if(!label)return false
  if(guest(p)){sound.call(false);return call(p)}
  const choice=decor.next()
  sound.bubble()
  notice(choice+' · Change again to cycle',2.5)
  return true
 }
 function hint(p){
  if(atHome(p))return !book.has(home.id)?'Float in the kelp ring':lit.every(Boolean)?'Call for a family photo':'Change the garland at the west post'
  if(distance(p,home)<12**2&&p.y>-.3)return 'Float in the ring · Decorate by the west post'
  const s=guest(p)
  if(s&&s.since===null)return s.help
 }
 // Freeze a second orbit centre for the viewfinder. The swimming rig
 // never tracks the animal and the player can fly away or reset at will.
 function photo(p,aspect){
  const portrait=aspect<.83
  if(atHome(p))return {label:'Family',point:V(0,.46,151),offset:V(-1.84,1.12,portrait?-7.57:-4.67)}
  const s=guest(p)
  if(!s?.animal?.body.visible||!book.has(s.page.id))return
  const body=s.animal.body,point=body.position.clone()
  if(s.id==='inletPot'){
   const offset=V(-1.05,.28,-1.26).applyAxisAngle(V(0,1,0),body.rotation.y)
   point.y+=.092
   return {label:'Seal',point,offset:offset.multiplyScalar(portrait?1.48:1)}
  }
  const side=p.x<point.x?1:-1
  if(s.id==='deepPot')return {label:'Skate',point,offset:V(side*2.45,1.55,2.53).multiplyScalar(portrait?1.56:1)}
  return {label:'Octopus',point,offset:V(side*1.92,.43,1.78).multiplyScalar(portrait?1.53:1)}
 }
 return {tick,reset,call,rest,hint,prompt,perform,photo,inReach:(e,p)=>e===home||e===ending?atHome(p):nearby(p,e)}
}
