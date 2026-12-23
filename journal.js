import {readSave,writeSave} from './saves.js?v=82'
import {sites} from './fieldNotes.js?v=92'

export const journalKey='otter-field-notes'
export function openJournal({entries=sites,read=readSave,write=writeSave,render=()=>{}}={}){
 const raw=read(journalKey)
 const future=raw?.version>1
 const ids=Array.isArray(raw)?raw:raw?.version===1?raw.found:[]
 const found=new Set(Array.isArray(ids)?ids.filter(id=>typeof id==='string'):[])
 const valid=n=>Number.isInteger(n)&&n>=1&&n<=20
 const counts=found.has('listening')&&Array.isArray(raw?.counts)?raw.counts.filter(valid).slice(-2):[]
 const shown=new Set(),pending=[]
 function takePage(id=pending[0]){
  if(!found.has(id))return
  const i=pending.indexOf(id)
  if(i>=0)pending.splice(i,1)
  shown.add(id)
  return entries.find(e=>e.id===id)
 }
 let nearby
 function cue(){
  if(!nearby?.cue||shown.has(nearby.id))return
  shown.add(nearby.id)
  return nearby.title+' · '+nearby.cue
 }
 let next=0, saved=!future
 function refresh(){render(entries,found,saved)}
 function reset(){
  if(future||read(journalKey)?.version>1)return 'Newer journal detected. Update the game before resetting.'
  if(!write(journalKey,{version:1,found:[]}))return 'Storage unavailable. Your journal is unchanged.'
  found.clear()
  counts.length=0
  shown.clear()
  pending.length=0
  nearby=undefined
  next=0
  saved=true
  refresh()
  return null
 }
 function persist(){
  const data={version:1,found:[...found]}
  if(counts.length)data.counts=counts.slice()
  saved=!future&&write(journalKey,data)
 }
 function recordCount(count){
  if(!valid(count))return
  counts.push(count)
  if(counts.length>2)counts.shift()
  const id=found.has('listening')?'rollcall':'listening'
  if(!unlock(id)){persist();refresh()}
 }
 function unlock(id){
  if(found.has(id))return false
  const entry=entries.find(e=>e.id===id)
  if(!entry)return false
  if(entry.kind==='History'||entry.kind==='Places'||entry.model)pending.push(id)
  found.add(id)
  persist()
  refresh()
  return true
 }
 function visit(p,time){
  if(time<next)return
  next=time+.15
  nearby=undefined
  for(const e of entries){
   if(!e.r||p.y<e.minY||p.y>e.maxY)continue
   if((p.x-e.x)**2+(p.z-e.z)**2>e.r**2)continue
   if(!shown.has(e.id)&&(!nearby||e.r<nearby.r))nearby=e
   if(unlock(e.id))return e.title
  }
 }
 refresh()
 return {visit,cue,unlock,reset,takePage,recordCount,counts:()=>counts.slice(),queued:id=>pending.includes(id),waiting:()=>pending.length,firstRun:raw==null,has:id=>found.has(id),complete:()=>entries.every(e=>found.has(e.id))}
}

// Each trail offers one lead at a time. Discovery order is always free.
const trails=[
 ['The lost crossing',['token','gate','quay','clock']],
 ['Project Drift',['receiver','tape','berth','lamps']],
 ['A forest returns',['fronds','return','raft','shelter','kelp']],
 ['Along the shore',['pier','gift','coral']],
 ['Project Drift · Fieldwork',['listening','rollcall']]
]
const directions={
 pier:'Swim up to Ferry Pier. Which boats are missing from the timetable?',
 gate:'Pass beneath the red gate in Lantern Strait.',
 quay:'Swim to the wheel at North Quay. Look for the old shipyards.',
 lamps:'Dive beside the first survey lights south of Ferry Cove.',
 berth:'Dive below three metres at the original submarine berth.',
 kelp:'Swim beneath the kelp canopy east of Ferry Cove.',
 coral:'Find the branching fans between the underwater lights.'
}
export function leads(entries,found){
 const grown=entries.find(e=>['fronds','shelter'].includes(e.id)&&found.has(e.id))
 return trails.flatMap(([name,ids])=>{
  const steps=ids.map(id=>entries.find(e=>e.id===id)).filter(Boolean)
  if(!steps.length)return []
  const next=steps.find(e=>!found.has(e.id)&&(!e.needs||found.has(e.needs))&&(!e.revisit||grown))
  if(!next)return []
  const progress=steps.filter(e=>found.has(e.id)).length
  return [{name,next,target:next.revisit&&!next.surface?grown:next,progress,total:steps.length}]
 })
}

// These CSS pictures are game captures. One deferred import, no network work
// per discovery. Text and waypoint selection work if images are unavailable.
let pictures
export function loadPictures(panel){
 if(panel.dataset.photos)return
 pictures??=import('./postcards.js?v=92')
 pictures.then(({default:images})=>{
  panel.dataset.photos="ready"
  for(const [id,url] of Object.entries(images))panel.style.setProperty('--photo-'+id,'url("'+url+'")')
 }).catch(()=>{pictures=null})
}
function photo(id){
 return '<div class="still" aria-hidden="true" style="background-image:var(--photo-'+id+')"></div>'
}
function button(e){
 return '<button type="button" data-field="'+e.id+'" aria-label="Track '+e.title+'">Track ↗</button>'
}
// Only authored catalogue text becomes HTML. Persisted IDs never enter markup.
export function journalView($){
 return (entries,found,saved)=>{
  const unlocked=entries.filter(e=>found.has(e.id))
  $('fieldCount').textContent=unlocked.length+' / '+entries.length
  if($('recordCount'))$('recordCount').textContent=$('fieldCount').textContent
  const groups=[...new Set(entries.map(e=>e.kind))]
  const cards=leads(entries,found).map(({name,next,target,progress,total})=>
   '<article>'+photo(next.id)+'<div><small>'+name+' · '+progress+'/'+total+'</small><strong>'+next.title+'</strong><p>'+(next.goal||directions[next.id])+'</p>'+button(target)+'</div></article>'
  ).join('')
  const records=groups.map(kind=>{
   const all=entries.filter(e=>e.kind===kind),seen=all.filter(e=>found.has(e.id))
   return '<section><h3>'+kind+' · '+seen.length+'/'+all.length+'</h3><div class="cards">'+
    (seen.map(e=>'<article>'+photo(e.id)+'<div><strong>'+e.title+'</strong><p>'+e.text+'</p>'+
     '<div class="noteButtons"><button class="readNote" data-read="'+e.id+'">Read</button>'+
     (e.r||e.surface||e.station||e.id==='fronds'||e.id==='shelter'?button(e):'')+'</div></div></article>').join('')||'<p>Follow a lead to add notes here.</p>')+'</div></section>'
  }).join('')
  $('fieldPages').innerHTML=(saved?'':'<p>New notes are available this session only.</p>')+
   '<div class="cards leads">'+(cards||'<p>All trails explored. Revisit your discoveries in the journal.</p>')+'</div><div class="records">'+records+'</div>'
 }
}

export function showPage($,dialog,entry,number,more,review,counts,fresh){
 dialog.dataset.view='entry'
 dialog.setAttribute('aria-labelledby','noteTitle')
 $('close').setAttribute('aria-label','Close journal entry')
 $('noteKind').textContent=(fresh?'New discovery':'Field journal')+' · '+entry.kind
 $('noteTitle').textContent=entry.title
 $('stationLog').hidden=!entry.station
 if(entry.station){
  const last=counts.at(-1),previous=counts.at(-2)
  $('localCount').textContent=last?'Within 8 m · '+last+(last===1?' otter':' otters')+' including you'+(previous?' · Previously '+previous:''):'No reading saved'
  $('tapeCaption').textContent='A local sighting. Swim 10 m away and return to count again.'
  for(const id of ['oldTake','newTake'])$(id).setAttribute('aria-pressed','false')
 }
 $('noteText').textContent=entry.text
 $('noteCaption').textContent=(entry.station?'Kelp Forest':entry.id==='quay'?'North Quay':'Ferry Cove')+'  /  Plate '+String(number).padStart(2,'0')
 $('folio').textContent='Sea Otter Drift   ·   '+number
 $('noteImage').style.backgroundImage='var(--photo-'+entry.id+')'
 $('turnPage').textContent=review?'Back to journal':more?'Next entry →':'Keep swimming'
 loadPictures($('notePicture'))
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 $('turnPage').focus?.({preventScroll:true})
}
