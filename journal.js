import {readSave,writeSave} from './saves.js?v=82'
import {sites} from './fieldNotes.js?v=92'

export const journalKey='otter-field-notes'
export function openJournal({entries=sites,read=readSave,write=writeSave,render=()=>{}}={}){
 const raw=read(journalKey)
 const future=raw?.version>1
 const ids=Array.isArray(raw)?raw:raw?.version===1?raw.found:[]
 const found=new Set(Array.isArray(ids)?ids.filter(id=>typeof id==='string'):[])
 // Completing the world action and taking a page are separate decisions.
 const pending=[...new Set(Array.isArray(raw?.pending)?raw.pending:[])]
  .filter(id=>!found.has(id)&&entries.some(e=>e.id===id))
 const earned=new Set([...found,...pending])
 const valid=n=>Number.isInteger(n)&&n>=1&&n<=20
 const counts=earned.has('listening')&&Array.isArray(raw?.counts)?raw.counts.filter(valid).slice(-2):[]
 const shown=new Set()
 function takePage(id){
  if(!found.has(id))return
  shown.add(id)
  return entries.find(e=>e.id===id)
 }
 function collect(id=pending[0]){
  const i=pending.indexOf(id)
  if(i<0)return
  pending.splice(i,1)
  found.add(id)
  persist()
  refresh()
  return takePage(id)
 }
 let nearby
 function cue(){
  if(!found.has(nearby?.id)||!nearby?.cue||shown.has(nearby.id))return
  shown.add(nearby.id)
  return nearby.title+' · '+nearby.cue
 }
 let next=0, saved=!future
 function refresh(){render(entries,found,saved,pending,earned)}
 function reset(){
  if(future||read(journalKey)?.version>1)return 'Newer journal detected. Update the game before resetting.'
  if(!write(journalKey,{version:1,found:[]}))return 'Storage unavailable. Your journal is unchanged.'
  found.clear()
  earned.clear()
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
  if(pending.length)data.pending=pending.slice()
  if(counts.length)data.counts=counts.slice()
  saved=!future&&write(journalKey,data)
 }
 function recordCount(count){
  if(!valid(count))return
  counts.push(count)
  if(counts.length>2)counts.shift()
  const id=earned.has('listening')?'rollcall':'listening'
  if(!unlock(id)){persist();refresh()}
 }
 function unlock(id){
  if(earned.has(id))return false
  const entry=entries.find(e=>e.id===id)
  if(!entry)return false
  pending.push(id)
  earned.add(id)
  persist()
  refresh()
  return true
 }
 function nextPage(accept){
  for(let i=pending.length-1;i>=0;i--){
   const entry=entries.find(e=>e.id===pending[i])
   if(!accept||accept(entry))return entry
  }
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
 return {collect,nextPage,visit,cue,unlock,reset,takePage,recordCount,counts:()=>counts.slice(),queued:id=>pending.includes(id),waiting:()=>pending.length,firstRun:raw==null,has:id=>earned.has(id),complete:()=>entries.every(e=>found.has(e.id))}
}

// Each trail offers one lead at a time. Discovery order is always free.
const trails=[
 ['Resting Cove',['resting','homecoming']],
 ['Wildlife',['octopus','seal','skate']],
 ['Cedar Inlet',['riverFriends','leafRun','cedarSign']],
 ['Breakwater Station',['starter','hydrophone']],
 ['Driftwood Yard',['stowaways']],
 ['Starfall Deep',['mica','deepLog','bloom']],
 ['Lost fishing gear',['wreckPot','inletPot','deepPot']],
 ['Nagi Village',['hana','nagi']],
 ['Frozen Frontier',['winter']],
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
  const available=steps.filter(e=>!found.has(e.id)&&(!e.needs||found.has(e.needs))&&
   (!e.needsAll||e.needsAll.every(id=>found.has(id)))&&(!e.revisit||grown))
  const has=id=>found.has(id)
  const next=available.find(e=>!e.guide?.(has))??available[0]
  if(!next)return []
  const progress=steps.filter(e=>found.has(e.id)).length
  const guide=next.guide?.(has)
  const target=guide?entries.find(e=>e.id===guide.id):next.revisit&&!next.surface?grown:next
  return [{name,next,target:target??next,guide,progress,total:steps.length}]
 })
}

// These CSS pictures are game captures. One deferred import, no network work
// per discovery. Text and waypoint selection work if images are unavailable.
let pictures
export function loadPictures(panel){
 if(panel.dataset.photos)return
 pictures??=import('./postcards.js?v=400')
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
 return (entries,found,saved,pending=[],earned=found)=>{
  const unlocked=entries.filter(e=>found.has(e.id))
  $('fieldCount').textContent=unlocked.length+' / '+entries.length
  if($('recordCount'))$('recordCount').textContent=$('fieldCount').textContent
  const groups=[...new Set(entries.map(e=>e.kind))]
  const cards=leads(entries,earned).map(({name,next,target,progress,total,guide})=>
   '<article>'+photo(next.id)+'<div><small>'+name+' · '+progress+'/'+total+'</small><strong>'+next.title+'</strong><p data-lead="'+(guide?'':next.id)+'">'+(guide?.goal||next.goal||directions[next.id])+'</p>'+button(target)+'</div></article>'
  ).join('')
  const records=groups.map(kind=>{
   const all=entries.filter(e=>e.kind===kind),seen=all.filter(e=>found.has(e.id))
   return '<section><h3>'+kind+' · '+seen.length+'/'+all.length+'</h3><div class="cards">'+
    (seen.map(e=>'<article>'+photo(e.id)+'<div><strong>'+e.title+'</strong><p>'+e.text+'</p>'+
     '<div class="noteButtons"><button class="readNote" data-read="'+e.id+'">Read</button>'+
     (e.place||e.id==='winter'||e.id==='hana'||e.id==='nagi'||e.r||e.surface||e.station||e.id==='fronds'||e.id==='shelter'?button(e):'')+'</div></div></article>').join('')||'<p>Follow a lead to add notes here.</p>')+'</div></section>'
  }).join('')
  const ready=pending.map(id=>'<button type="button" data-collect="'+id+'">Collect · '+entries.find(e=>e.id===id).title+'</button>').join('')
  $('fieldPages').innerHTML=ready+(saved?'':'<p>New notes are available this session only.</p>')+
   '<div class="cards leads">'+(cards||'<p>All trails explored. Collect any remaining pages above or revisit your journal.</p>')+'</div><div class="records">'+records+'</div>'
 }
}

export function showPage($,dialog,entry,number,counts,fresh){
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
 const place=entry.place||(['hana','nagi'].includes(entry.id)?'Nagi Village':entry.id==='winter'?'Lantern Strait':entry.station?'Kelp Forest':entry.id==='quay'?'North Quay':'Ferry Cove')
 $('noteCaption').textContent=place+'  /  Plate '+String(number).padStart(2,'0')
 $('folio').textContent='Sea Otter Drift   ·   '+number
 $('noteImage').style.backgroundImage='var(--photo-'+entry.id+')'

 const species=$('compareOtters')
 species.hidden=entry.id!=='riverFriends'
 if(!species.hidden){
  const view=sea=>{
   const key=sea?'seaProfile':'riverProfile'
   $('noteImage').style.backgroundImage='var(--photo-'+key+',var(--photo-riverFriends))'
   $('noteCaption').textContent=sea?'Sea otter · Short, flat tail. Often rests belly up.':'North American river otter · Long tapered tail. Swims belly down.'
   species.textContent=sea?'Switch to river otter':'Switch to sea otter'
   species.onclick=()=>view(!sea)
  }
  view(false)
 }
 const compare=$('compareLanding')
 compare.hidden=!entry.before&&!['hana','nagi'].includes(entry.id)
 if(entry.before){
  const view=index=>{
   const id=index===1?entry.before:index===2?entry.after:entry.id
   $('noteImage').style.backgroundImage='var(--photo-'+id+')'
   $('noteCaption').textContent=place+[' · A new neighbour',' · Before the return',' · A new neighbour below'][index]
   compare.textContent=['See the old reef','See the return','Back to the seal'][index]
   compare.onclick=()=>view((index+1)%(entry.after?3:2))
  }
  view(0)
 }else if(!compare.hidden){
  const panel=$('notePicture')
  const restored=entry.id==='nagi'
  const view=old=>{
   const id=old?'archive':restored?'ribbon':'silence'
   $('noteImage').style.backgroundImage='var(--album-'+id+',var(--photo-'+entry.id+'))'
   $('noteCaption').textContent=old?'Hana’s childhood · Two full racks and three otters':restored?'The return · Kelp on the eastern rack':'The silence · Both racks empty'
   compare.textContent=old?'Back to the landing':'See Hana’s old photo'
   compare.onclick=()=>view(!old)
  }
  view(false)
  import('./album.js?v=104').then(({default:plates})=>{
   for(const [key,url] of Object.entries(plates))panel.style.setProperty('--album-'+key,'url("'+url+'")')
  }).catch(()=>{if(dialog.dataset.view==='entry'&&$('noteTitle').textContent===entry.title)compare.hidden=true})
 }
 loadPictures($('notePicture'))
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 $('close').focus?.({preventScroll:true})
}
