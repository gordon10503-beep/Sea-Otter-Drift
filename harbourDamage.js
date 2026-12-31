import {V} from './math.js?v=83'
import {readSave,readText,writeSave} from './saves.js?v=82'
import {buildYard,shedSite,yardNote,doryLanding} from './drydock.js?v=323'
import {buildPot} from './salvagePots.js?v=331'
import {buildFitting,fixtureSites} from './fittings.js?v=420'

const key='otter-harbour-hardware-v1'
const dist2=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2

// Only restore solid timber when the whole swimmer has cleared it. The
// permanent deep piles, posts and brackets never switch their contacts off.
function inside(site,p){
 if(!p)return false
 if(site.region==='deep')return Math.abs(p.y-site.y)<2.1&&dist2(site,p)<3.3**2
 if(p.y< -2.3)return false
 if(site.id===shedSite.id)return Math.abs(p.x-132)<5.9&&Math.abs(p.z-57)<7.4
 return dist2(site,p)<3.5**2
}

export function harbourDamage({makeKit,button,onHit,onFinish,pots=[],extra=[]}){
 const saved=readSave(key)
 const valid=saved?.version===1&&saved.hits&&typeof saved.hits==='object'&&!Array.isArray(saved.hits)
 // Leave an unreadable or newer slot untouched, even after a local knock.
 const writable=valid||readText(key)==null
 const parts=[shedSite,...fixtureSites,...extra,...pots].map(site=>{
  const n=valid?saved.hits[site.id]:0
  const count=Number.isSafeInteger(n)&&n>=0&&n<=site.hits?n:0
  return {site,point:V(site.x,site.y,site.z),count,lastHit:-Infinity}
 })
 const label=button.textContent||'Rebuild outer docks'
 let player,now=0,dirty=parts.some(q=>q.count)
 function save(){
  if(!writable)return
  const hits=valid?{...saved.hits}:{}
  for(const {site,count} of parts){
   if(count||site.region!=='deep')hits[site.id]=count
   else delete hits[site.id]
  }
  writeSave(key,{version:1,hits})
 }
 const blocked=()=>parts.some(q=>q.count===q.site.hits&&inside(q.site,player))
 function refresh(){
  const wait=dirty&&blocked()
  if(button.hidden!==!dirty)button.hidden=!dirty
  if(button.disabled!==wait)button.disabled=wait
  const text=wait?'Swim clear to rebuild':label
  if(button.textContent!==text)button.textContent=text
 }
 function show(q,time,p){
  const yard=q.site===shedSite
  const deep=q.site.region==='deep'
  const near=deep?dist2(q.site,p)+(q.site.y-p.y)**2<44**2:dist2(q.site,p)<(yard?110:47)**2
  if(!q.root){
   if(!near)return
   const kit=makeKit(q.site)
   q.root=kit.scene
   q.model=(yard?buildYard:deep?buildPot:buildFitting)(kit,q.site)
   kit.coast.revision++
  }
  // Also tick once on exit to hide the dory's moving contact.
  if(near||q.root.visible)q.model.tick(time,q.count,q.lastHit,p)
  q.root.visible=near
 }
 function tick(dt,time,pos){
  player=pos
  now=time
  for(const q of parts)show(q,time,pos)
  if(dirty)refresh()
 }
 function inReach(p){
  for(const fitting of parts){
   const {site,point,count}=fitting
   if(count===site.hits||!(dist2(p,point)+(p.y-point.y)**2<1.25**2))continue
   // Approach the split timber from the west and the three brass faces
   // from the south. A paw can't reach back through the supporting post.
   if((site===shedSite?point.x-p.x:p.z-point.z)<-.035)continue
   return fitting
  }
  return null
 }
 function target(p){
  const fitting=inReach(p)
  return fitting&&{fitting,kind:fitting.site.kind,point:fitting.point.clone()}
 }
 // The hanging boat can be discovered without breaking the building. Once
 // launched, follow its actual position through the swing and drift.
 const yard=parts.find(q=>q.site===shedSite)
 function nearBoat(p){
  if(!yard.root?.visible||p.y<-.55)return false
  if(yard.count<shedSite.hits)return Math.abs(p.x-yardNote.x)<2.2&&Math.abs(p.z-yardNote.z)<1.48
  const boat=yard.model.boatPosition
  return boat.y<.5&&dist2(p,boat)<3.1**2
 }
 function boatGoal(){
  if(yard.count<shedSite.hits)return yardNote
  return yard.root?.visible?yard.model.boatPosition:doryLanding
 }
 function strike(fitting,pos,time){
  const hit=target(pos)
  if(!hit||hit.fitting!==fitting||!Number.isFinite(time))return false
  player=pos
  now=fitting.lastHit=time
  fitting.count++
  dirty=true
  show(fitting,time,pos)
  save()
  refresh()
  onHit?.(fitting,hit.point)
  if(fitting.count===fitting.site.hits)onFinish?.(fitting,hit.point)
  return true
 }
 function fallen(id){
  return parts.some(q=>q.site.id===id&&q.count===q.site.hits)
 }
 function repair(){
  if(!dirty||blocked())return false
  for(const q of parts){
   if(!q.count)continue
   q.count=0
   q.lastHit=-Infinity
   // Restore contacts now, even for already built roots outside view.
   q.model?.tick(now,0,-Infinity,player)
  }
  dirty=false
  save()
  refresh()
  return true
 }
 button.onclick=repair
 refresh()
 return {tick,inReach,target,strike,fallen,repair,nearBoat,boatGoal}
}
