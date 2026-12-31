import {readSave,writeSave} from './saves.js?v=82'

const key='otter-companions-v1'
// The starter pup has no shell-gift ID. Keep that rule independent of saving.
const id=o=>o.friendId??'starter-pup'

export function companionSave(family,read=readSave,write=writeSave){
 const saved=read(key)
 const ids=saved?.version===1&&Array.isArray(saved.ids)&&saved.ids.every(v=>typeof v==='string')
  ?new Set(saved.ids):null
 function restore(place){
  if(!ids)return
  const members=new Map(family.map(o=>[id(o),o]))
  const joined=[]
  for(const name of ids){
   const o=members.get(name)
   if(o)joined.push(o)
  }
  // An explicitly empty list means Roam. Unknown-only data keeps the starter.
  if(ids.size&&!joined.length)return
  for(const o of family)o.following=false
  joined.forEach((o,rank)=>{
   o.following=true
   o.rank=rank
   place(o,rank)
  })
 }
 function save(){
  if(saved?.version>1)return false
  const ids=family.filter(o=>o.following).sort((a,b)=>a.rank-b.rank).map(id)
  return write(key,{version:1,ids})
 }
 return {restore,save,includes:name=>ids?.has(name)}
}
