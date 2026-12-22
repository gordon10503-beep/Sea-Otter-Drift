import {readSave,writeSave} from './saves.js?v=82'
import {sites} from './fieldNotes.js?v=87'

export const journalKey='otter-field-notes'
export function openJournal({entries=sites,read=readSave,write=writeSave,render=()=>{}}={}){
 const raw=read(journalKey)
 const future=raw?.version>1
 const ids=Array.isArray(raw)?raw:raw?.version===1?raw.found:[]
 const found=new Set(Array.isArray(ids)?ids.filter(id=>typeof id==='string'):[])
 const shown=new Set()
 let nearby
 function cue(){
  if(!nearby?.cue||shown.has(nearby.id))return
  shown.add(nearby.id)
  return nearby.title+' · '+nearby.cue
 }
 let next=0, saved=!future
 function refresh(){render(entries,found,saved)}
 function unlock(id){
  if(found.has(id)||!entries.some(e=>e.id===id))return false
  found.add(id)
  saved=!future&&write(journalKey,{version:1,found:[...found]})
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
 return {visit,cue,unlock,has:id=>found.has(id)}
}

// Only authored catalogue text becomes HTML. Persisted IDs never enter markup.
export function journalView($){
 return (entries,found,saved)=>{
  const unlocked=entries.filter(e=>found.has(e.id))
  $('fieldCount').textContent=unlocked.length+' / '+entries.length
  const groups=[...new Set(entries.map(e=>e.kind))]
  const grown=entries.find(e=>e.goal&&e.kind==='Nature'&&e.x!==undefined&&found.has(e.id))
  const goals=entries.filter(e=>e.goal&&!found.has(e.id)&&(!e.needs||found.has(e.needs))&&(!e.revisit||grown))
  function goalRow(e){
   const target=e.revisit?grown:e
   const track=target.x===undefined?'':' <button type="button" data-field="'+target.id+'" aria-label="Track '+target.title+'">Track</button>'
   return '<li>'+e.goal+track+'</li>'
  }
  $('fieldPages').innerHTML=(goals.length?'<section><h3>Explore at your pace</h3><ul>'+goals.map(goalRow).join('')+'</ul></section>':'')+(saved?'':'<p>New notes are available this session only.</p>')+
   groups.map(kind=>{
    const all=entries.filter(e=>e.kind===kind),seen=all.filter(e=>found.has(e.id))
    return '<section><h3>'+kind+' · '+seen.length+'/'+all.length+'</h3>'+
     (seen.map(e=>'<article><strong>'+e.title+'</strong><p>'+e.text+'</p></article>').join('')||
     '<p>'+({Places:'Swim near the ferry pier.',History:'Look for the clock at North Quay.',Nature:'Dive east of Ferry Cove.'}[kind]||'Keep exploring.')+'</p>')+'</section>'
   }).join('')
 }
}
